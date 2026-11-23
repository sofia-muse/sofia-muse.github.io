'use strict';
// Run with: node scripts/test-drone-flight.cjs
// Exercise the shipped controller without a browser-only debug API.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','guide.js'),'utf8');
function functionSource(name){
 const start=source.indexOf(' function '+name+'(');
 assert(start>=0,'Missing controller function: '+name);
 const firstLineEnd=source.indexOf('\n',start);
 const firstLine=source.slice(start,firstLineEnd).trim();
 if(firstLine.endsWith('}'))return firstLine;
 const end=source.indexOf('\n }',firstLineEnd);
 assert(end>start,'Missing function end: '+name);
 return source.slice(start,end+3);
}
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
function context(values,names){
 const scope=vm.createContext({clamp,...values});
 for(const name of names)vm.runInContext(functionSource(name),scope);
 return scope;
}
function style(){return{removeProperty(name){delete this[name];},setProperty(name,value){this[name]=value;}};}
function clock(){
 let now=0,sequence=0;const timers=new Map();
 return{performance:{now:()=>now},setTimeout(callback,delay){const id=++sequence;timers.set(id,{at:now+delay,callback});return id;},clearTimeout(id){timers.delete(id);},advance(ms){const until=now+ms;for(;;){const next=[...timers].filter(([,timer])=>timer.at<=until).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;now=next[1].at;timers.delete(next[0]);next[1].callback();}now=until;},get now(){return now;},get pending(){return timers.size;}};
}

const physics=context({},['stepFlightAxis']);
function simulate(hz,duration){
 let position=0,velocity=0,peakSpeed=0,peakAcceleration=0;
 for(let index=0;index<hz*duration;index++){
  const next=physics.stepFlightAxis(position,velocity,900,1/hz,64,48);
  peakSpeed=Math.max(peakSpeed,Math.abs(next.velocity));
  peakAcceleration=Math.max(peakAcceleration,Math.abs(next.velocity-velocity)*hz);
  assert(Math.abs(next.position-position)<=64/hz+.000001,'One frame must not teleport');
  position=next.position;velocity=next.velocity;
 }
 return{position,velocity,peakSpeed,peakAcceleration};
}
const results=[30,60,120].map(hz=>simulate(hz,25));
for(const result of results){
 assert(result.peakSpeed<=64);
 assert(result.peakAcceleration<=48.000001);
 assert(Math.abs(result.position-900)<.3);
 assert(Math.abs(result.velocity)<.6);
}
assert(Math.abs(results[0].position-results[2].position)<.3,'Arrival must be independent of refresh rate');
let position=0,velocity=0;
for(let frame=0;frame<180;frame++){
 const next=physics.stepFlightAxis(position,velocity,frame<90?900:0,1/60,64,48);
 assert(Math.abs(next.velocity-velocity)<=.800001,'Reversing a destination must brake smoothly');
 position=next.position;velocity=next.velocity;
}
for(const start of [-50,0,1000]){
 let y=start,speed=0;
 for(let frame=0;frame<1800;frame++){const next=physics.stepFlightAxis(y,speed,80,1/60,42,36);y=next.position;speed=next.velocity;}
 assert(Math.abs(y-80)<.21,'Vertical steering must reach a stable position');
}

const corridor=context({innerHeight:900,scrollY:1000,occupiedBands:[[1100,1300],[1500,1750]],positionY:350,collectFlightGeometry(){}},['laneIsClear','findFlightLane']);
const bounds={top:100,bottom:780,size:96};
const lane=corridor.findFlightLane(bounds);
assert(lane!==null&&corridor.laneIsClear(lane,bounds));
assert.equal(corridor.laneIsClear(200,bounds),false,'Do not cross readable content');
assert.equal(corridor.laneIsClear(20,bounds),false,'Do not cross above the safe viewport');
corridor.occupiedBands=[[900,2100]];
assert.equal(corridor.findFlightLane(bounds),null,'A crowded viewport must defer crossing');
corridor.occupiedBands=[[1100,1300],[1500,1750]];corridor.scrollY=1200;
assert.equal(corridor.laneIsClear(340,bounds),false,'Scrolling can invalidate a previously safe corridor');

let width=1440,size=96,gutter=160,bannerHidden=true;
const document={documentElement:{get clientWidth(){return width;}},querySelector(selector){return selector==='.site-header'?{getBoundingClientRect:()=>({bottom:80})}:{getBoundingClientRect:()=>({left:gutter,right:width-gutter})};},getElementById(){return{get hidden(){return bannerHidden;},getBoundingClientRect:()=>({top:160})};}};
const docking=context({document,flightLayer:{get offsetWidth(){return size;}},innerHeight:900,flightLimits:{edge:12}},['readFlightBounds']);
assert.equal(docking.readFlightBounds().docked,false);
gutter=96;assert.equal(docking.readFlightBounds().docked,true,'A wide viewport can still lack a safe side rail');
width=760;size=56;gutter=100;assert.equal(docking.readFlightBounds().docked,true,'Mobile should dock');
width=1440;size=96;gutter=160;bannerHidden=false;
assert.equal(docking.readFlightBounds().docked,true,'Header and cookie banner must leave enough vertical room');

function recoveryContext(){
 const time=clock(),canceled=[];
 const scope=context({...time,performance:time.performance,setTimeout:time.setTimeout,clearTimeout:time.clearTimeout,cancelAnimationFrame:id=>canceled.push(id),flightLayer:{style:style(),classList:{contains:()=>false}},crossing:{side:'right',stage:'cross'},flightSide:'right',positionX:585,positionY:350,velocityX:64,velocityY:15,lastFlightTime:500,returningToRail:false,lastCrossAt:0,flightFrame:17,crossWakeTimer:0,recoveryTimer:0},['stopFlight','cancelCrossing']);
 return{scope,time,canceled};
}
let recovery=recoveryContext();
recovery.scope.cancelCrossing({left:12,right:1200});
assert.equal(recovery.scope.positionX,12,'Blocked crossing must return to nearest safe rail');
assert.equal(recovery.scope.crossing,null);
assert.equal(recovery.scope.velocityX,0);
assert.equal(recovery.scope.velocityY,0);
assert.equal(recovery.scope.flightLayer.style.visibility,'hidden');
recovery.time.advance(80);
assert.equal(recovery.scope.flightLayer.style.visibility,undefined,'The launcher must be visible in under 300 ms');
recovery.time.advance(130);
assert.equal(recovery.scope.flightLayer.style.opacity,undefined);
assert.equal(recovery.scope.flightLayer.style.transition,undefined);
assert.equal(recovery.time.pending,0);
for(const interruption of ['hover','focus','pause','reduced motion','hidden page']){
 recovery=recoveryContext();recovery.scope.cancelCrossing({left:12,right:1200});recovery.time.advance(40);recovery.scope.stopFlight();
 assert.equal(recovery.scope.flightLayer.style.visibility,undefined,interruption+' must not freeze an invisible launcher');
 assert.equal(recovery.scope.flightLayer.style.opacity,undefined);
 assert.equal(recovery.scope.positionX,12);
 assert.equal(recovery.time.pending,0);
 assert.deepEqual(recovery.canceled,[17]);
}

const wakeClock=clock();let wakes=0,frozen=false,disabled=false,canAnimate=true;
const limitsMatch=source.match(/const flightLimits=(\{[^;]+\});/);
assert(limitsMatch);
const limits=vm.runInNewContext('('+limitsMatch[1]+')');
assert.equal(limits.crossInterval,35000);
assert.equal(limits.settle,1500);
const waking=context({performance:wakeClock.performance,setTimeout:wakeClock.setTimeout,clearTimeout:wakeClock.clearTimeout,crossWakeTimer:0,flightLimits:limits,lastCrossAt:0,canMove:()=>canAnimate,droneDisabled:()=>disabled,panel:{hidden:true},flightFrozen:()=>frozen,flightLayer:{classList:{contains:()=>false}},queueFlight:()=>wakes++},['scheduleCrossWake']);
waking.scheduleCrossWake();wakeClock.advance(34999);assert.equal(wakes,0,'Never attempt an idle crossing before 35 seconds');wakeClock.advance(1);assert.equal(wakes,1);
waking.scheduleCrossWake();wakeClock.advance(4999);assert.equal(wakes,1,'Blocked corridors must use a backoff');wakeClock.advance(1);assert.equal(wakes,2);
frozen=true;waking.scheduleCrossWake();assert.equal(wakeClock.pending,0,'A hovered/focused helper should not keep waking');
frozen=false;disabled=true;waking.scheduleCrossWake();assert.equal(wakeClock.pending,0,'Hidden helper should not keep waking');
disabled=false;canAnimate=false;waking.scheduleCrossWake();assert.equal(wakeClock.pending,0,'Pause/reduced motion/hidden page should not keep waking');
console.log('Drone flight tests passed: variable frame rates, speed/acceleration, braking, whitespace, docking, 35 s cooldown, timer lifecycle, bounded cancellation recovery.');
