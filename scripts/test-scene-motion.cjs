'use strict';
// Run: node scripts/test-scene-motion.cjs. Tests the shipped script with controlled browser events/time.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','scene-motion.js'),'utf8');
function harness(){
 let now=0,id=0,random=.5;const timers=new Map(),events={},documentEvents={},images=[],observers=[],mediaEvents={},mutations=[];
 const classes=new Set(),root={dataset:{theme:'day'},classList:{contains:name=>classes.has(name)}};
 function event(target,name,callback){(target[name]??=[]).push(callback);}
 function dispatch(target,name){for(const callback of target[name]||[])callback();}
 const figures=['rooftop','desk','bench'].map(kind=>{
  const log=[],art={dataset:{},style:new Proxy({}, {set(target,key,value){assert.equal(key,'backgroundPosition','Scenes must not blur, translate or fade the whole picture');target[key]=value;log.push({at:now,value});return true;}})};
  return{dataset:{scene:kind,...(kind==='rooftop'?{sceneReady:'true'}:{})},art,log,querySelector:()=>art};
 });
 const reduced={matches:false,addEventListener:(name,callback)=>event(mediaEvents,name,callback)};
 const document={documentElement:root,hidden:false,querySelectorAll:()=>figures,addEventListener:(name,callback)=>event(documentEvents,name,callback)};
 const window={matchMedia:()=>reduced,addEventListener:(name,callback)=>event(events,name,callback)};
 class Observer{constructor(callback,options){this.callback=callback;this.options=options;this.observed=new Set();observers.push(this);}observe(element){this.observed.add(element);}unobserve(element){this.observed.delete(element);}emit(figure,ratio=1){this.callback([{target:figure,isIntersecting:ratio>0,intersectionRatio:ratio}]);}}
 const scope={document,window,IntersectionObserver:Observer,MutationObserver:class{constructor(callback){mutations.push(callback);}observe(){}},Image:class{set src(value){this.url=value;images.push(this);}},Math:Object.assign(Object.create(Math),{random:()=>random}),performance:{now:()=>now},setTimeout(callback,delay){const token=++id;timers.set(token,{at:now+delay,callback});return token;},clearTimeout:token=>timers.delete(token)};
 vm.runInNewContext(source,scope);
 function advance(ms){const until=now+ms;for(;;){const next=[...timers].filter(([,timer])=>timer.at<=until).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;now=next[1].at;timers.delete(next[0]);next[1].callback();}now=until;}
 return{figures,root,document,reduced,images,observers,classes,timers,advance,windowEvent:name=>dispatch(events,name),documentEvent:name=>dispatch(documentEvents,name),mediaEvent:()=>dispatch(mediaEvents,'change'),mutation:()=>mutations.forEach(callback=>callback()),random(value){random=value;},get now(){return now;}};
}
let h=harness(),[roof,desk,bench]=h.figures;
assert.equal(h.timers.size,0,'No offscreen animation');
assert.equal(h.images.length,0,'No secondary image requests before approaching viewport');
for(const figure of h.figures)assert.equal(figure.art.dataset.sceneFrame,'0');
assert.equal(h.observers[0].options.rootMargin,'250px 0px');
h.observers[1].emit(roof,.34);assert.equal(h.timers.size,0);
h.observers[1].emit(roof,.35);assert.equal(h.timers.size,1);
h.advance(10999);assert.equal(roof.art.dataset.sceneFrame,'0');
let mark=roof.log.length;h.advance(1);h.advance(1800);
assert.deepEqual(roof.log.slice(mark).map(item=>item.value),['0% 0%','100% 0%','100% 100%','100% 0%','0% 0%']);
assert.equal(h.timers.size,1,'Exactly one timer owns an actor, including its next idle rest');
h.observers[1].emit(roof,0);assert.equal(h.timers.size,0);assert.equal(roof.art.dataset.sceneFrame,'0');

h.observers[0].emit(desk);assert.equal(h.images[0].url,'/assets/scenes/desk-day.webp');
assert.equal(desk.dataset.sceneReady,undefined,'Lazy scene remains hidden until its selected asset loads');
h.observers[1].emit(desk,.8);assert.equal(h.timers.size,0);
h.images[0].onload();assert.equal(desk.dataset.sceneReady,'true');assert.equal(h.timers.size,1);
h.advance(6000);mark=desk.log.length-1;h.advance(720);assert.equal(desk.art.dataset.sceneFrame,'0');
h.advance(489);assert.equal(desk.art.dataset.sceneFrame,'0','Typing bursts need a quiet pause');
h.advance(1);h.advance(720);
assert.deepEqual(desk.log.slice(mark).map(item=>item.value),['0% 0%','100% 0%','100% 100%','100% 0%','0% 0%','0% 0%','100% 0%','100% 100%','100% 0%','0% 0%']);
assert.equal(h.timers.size,1,'Blink cannot create a second overlapping timer');
mark=desk.log.length;h.root.dataset.theme='night';h.windowEvent('portfolio-theme-change');
assert.equal(desk.log.length,mark,'Theme changes must not reset or crossfade sprite frames');

for(const stopMode of ['pause','hidden','reduced','offscreen','pagehide']){
 h=harness();[roof]=h.figures;h.observers[1].emit(roof,1);h.advance(11450);assert.equal(roof.art.dataset.sceneFrame,'1');
 if(stopMode==='pause'){h.classes.add('motion-paused');h.windowEvent('portfolio-motion-change');}
 if(stopMode==='hidden'){h.document.hidden=true;h.documentEvent('visibilitychange');}
 if(stopMode==='reduced'){h.reduced.matches=true;h.mediaEvent();}
 if(stopMode==='offscreen')h.observers[1].emit(roof,0);
 if(stopMode==='pagehide')h.windowEvent('pagehide');
 assert.equal(h.timers.size,0,stopMode+' must cancel the owning timer');
 assert.equal(roof.art.dataset.sceneFrame,'0',stopMode+' must leave an unblurred resting frame');
 mark=roof.log.length;h.advance(50000);assert.equal(roof.log.length,mark,stopMode+' must not run stale callbacks');
 if(stopMode==='pause'){h.classes.delete('motion-paused');h.mutation();}
 if(stopMode==='hidden'){h.document.hidden=false;h.documentEvent('visibilitychange');}
 if(stopMode==='reduced'){h.reduced.matches=false;h.mediaEvent();}
 if(stopMode==='offscreen')h.observers[1].emit(roof,1);
 if(stopMode==='pagehide')h.windowEvent('pageshow');
 assert.equal(h.timers.size,1);h.advance(1000);assert.equal(roof.art.dataset.sceneFrame,'0','Resume waits through idle rather than replaying an entrance');
}

h=harness();[roof,desk,bench]=h.figures;h.random(0);
h.observers[0].emit(bench);h.observers[1].emit(bench,1);h.images[0].onload();h.advance(10000);
assert.equal(bench.art.dataset.sceneFrame,'2','A rare blink has its own sequence');
assert.equal(h.timers.size,1);h.advance(119);assert.equal(bench.art.dataset.sceneFrame,'2');h.advance(1);assert.equal(bench.art.dataset.sceneFrame,'0');
h=harness();[,desk]=h.figures;h.observers[0].emit(desk);h.root.dataset.theme='night';h.windowEvent('portfolio-theme-change');
assert.equal(h.images[1].url,'/assets/scenes/desk-night.webp');h.images[0].onload();assert.equal(desk.dataset.sceneReady,undefined,'Stale day preload cannot expose the wrong theme');h.images[1].onload();assert.equal(desk.dataset.sceneReady,'true');
console.log('Scene motion tests passed: lazy selected-theme assets, 35% visibility, bounded frame sequences, two typing bursts, single timer ownership, independent rare blink, all motion cleanup/resume modes, no picture transforms/crossfades, stable theme frames.');
