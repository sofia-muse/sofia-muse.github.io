'use strict';
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const assert=require('node:assert/strict');
class Events {
 constructor(){this.listeners=new Map();}
 addEventListener(type,listener){this.listeners.set(type,[...(this.listeners.get(type)||[]),listener]);}
 emit(type){for(const listener of this.listeners.get(type)||[])listener();}
}
function fixture(reduce=false){
 let now=0,next=1,observer;
 const timers=new Map(),root={classList:new Set()};
 root.classList.contains=value=>root.classList.has(value);
 function element(kind){return Object.assign(new Events(),{dataset:{character:kind},style:{},classList:{toggle(){},remove(){}},animate(){const a={cancel(){a.cancelled=true;a.oncancel?.();}};return a;}});}
 const welcome=element('welcome'),about=element('about'),button=element(),aboutButton=element(),flash=element(),status={};
 const document=Object.assign(new Events(),{documentElement:root,hidden:false,querySelectorAll:()=>[welcome,about],querySelector:selector=>selector==='[data-wave-sofia]'?button:flash,getElementById:id=>id==='character-react'?aboutButton:status});
 const window=Object.assign(new Events(),{portfolioI18n:{t:x=>x}}),reduced=Object.assign(new Events(),{matches:reduce});
 const context={window,document,matchMedia:()=>reduced,performance:{now:()=>now},Math,
  setTimeout(callback,delay){const id=next++;timers.set(id,{callback,time:now+delay,delay});return id;},clearTimeout:id=>timers.delete(id),
  IntersectionObserver:class{constructor(callback){observer=callback;}observe(){}}
 };
 window.IntersectionObserver=context.IntersectionObserver;
 runInNewContext(readFileSync(require('node:path').join(__dirname,'../character-motion.js'),'utf8'),context);
 function visible(sprite,value){observer([{target:sprite,isIntersecting:value}]);}
 function advance(duration){const end=now+duration;while(true){const entry=[...timers].sort((a,b)=>a[1].time-b[1].time)[0];if(!entry||entry[1].time>end)break;timers.delete(entry[0]);now=entry[1].time;entry[1].callback();}now=end;}
 return {welcome,about,button,aboutButton,status,document,window,root,reduced,timers,visible,advance};
}
{
 const f=fixture();f.visible(f.welcome,true);assert.equal(f.welcome.dataset.motion,'wave');
 f.advance(600);assert.equal(f.welcome.dataset.animationFrame,'2');
 f.button.emit('click');assert.equal(f.welcome.dataset.animationFrame,'2','Repeated click cannot interrupt the current gesture');
 f.advance(1500);assert.equal(f.welcome.dataset.motion,'rest');
 assert.equal(f.timers.size,1);const idle=[...f.timers.values()][0];assert.ok(idle.delay>=8000&&idle.delay<=14000);
 f.visible(f.welcome,false);assert.equal(f.timers.size,0);assert.equal(f.welcome.dataset.animationFrame,'0');
 f.visible(f.welcome,true);assert.equal(f.welcome.dataset.motion,'rest','Re-entry does not repeat the greeting');
 f.advance(200);f.button.emit('click');assert.equal(f.welcome.dataset.motion,'wave');
 f.root.classList.add('motion-paused');f.window.emit('portfolio-motion-change');assert.equal(f.timers.size,0);assert.equal(f.welcome.dataset.motion,'rest');
 f.button.emit('click');assert.equal(f.status.textContent,'Hello from Sofia. Animation is off.');assert.equal(f.timers.size,0);
}
{
 const f=fixture(true);f.visible(f.welcome,true);assert.equal(f.timers.size,0);
 f.button.emit('click');assert.equal(f.status.textContent,'Hello from Sofia. Animation is off.');
 f.reduced.matches=false;f.reduced.emit('change');assert.equal(f.welcome.dataset.motion,'wave');
 f.document.hidden=true;f.document.emit('visibilitychange');assert.equal(f.timers.size,0);
}
{
 const f=fixture();f.visible(f.about,true);assert.equal(f.about.dataset.motion,'hello');
 f.aboutButton.emit('click');assert.equal(f.about.dataset.motion,'nod','Activation replaces the focus/entrance gesture');
 f.visible(f.about,false);assert.equal(f.timers.size,0);assert.equal(f.about.dataset.animationFrame,'0');
}
console.log('Character lifecycle: one greeting, replay, priority, idle intervals, visibility and reduced motion OK');
