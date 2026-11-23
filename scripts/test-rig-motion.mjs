import assert from 'node:assert/strict';
import {neutral,poseAt,track,blinkAt} from '../rig-motion.mjs';

for(const kind of ['rooftop','desk','bench']){
 const rest=neutral(kind);
 assert.deepEqual(poseAt(kind,0),rest);
 assert.deepEqual(poseAt(kind,1),rest);
 let prev=rest;
 for(let i=1;i<=2000;i++){
  const p=poseAt(kind,i/2000);
  for(const [key,value] of Object.entries(p)){
   assert.ok(Number.isFinite(value));
   assert.ok(Math.abs(value-prev[key])<1.2,`${kind}/${key}: discontinuous motion`);
  }
  assert.ok(p.smile>=0&&p.smile<=1);
  if(kind==='rooftop'){
   assert.ok(Math.abs(p.elbow)<=3,'Greeting must keep the hand raised');
   assert.ok(p.wrist>=-10&&p.wrist<=5,'Raised palm must not fold sideways at the cuff');
   assert.ok(p.head>=-1.25&&p.head<=6,'Greeting tilt must stay at a bounded neck angle');
   assert.ok(p.headY>=0&&p.headY<=3,'Greeting nod must remain inside the collar overlap');
  }
  if(kind==='desk'){
   assert.equal(p.left,0,'The left hand must remain still');
   assert.equal(p.right,0,'The right hand must remain still');
   if((prev.gaze>=.5)!==(p.gaze>=.5))assert.ok(p.actionBlink>.99,'Gaze must change while eyes are closed');
  }
  prev=p;
 }
 const a=poseAt(kind,.00001),b=poseAt(kind,.99999);
 for(const key of Object.keys(rest)){
  assert.ok(Math.abs(a[key]-rest[key])<.001,'Nonzero entry velocity');
  assert.ok(Math.abs(b[key]-rest[key])<.001,'Nonzero exit velocity');
 }
}
assert.equal(poseAt('rooftop',.36).head,6,'Greeting must hold a visible head tilt');
assert.equal(poseAt('rooftop',.36).headY,3,'Greeting includes one visible nod');
for(const kind of ['rooftop','desk','bench'])assert.equal(poseAt(kind,.5).smile,1,'Held expression must not retain a second mouth underneath');
assert.equal(track(-1,[[0,2],[1,5]]),2);
assert.equal(track(2,[[0,2],[1,5]]),5);
assert.equal(blinkAt(0),0);assert.equal(blinkAt(90),1);assert.equal(blinkAt(205),0);
console.log('All three actions: bounded continuous joints, neutral endpoints, zero-speed entry/exit, blink timing passed.');
