import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {assets,faces,regions} from '../rig-assets-hq-20261122-v2.mjs';
import {neutral,poseAt,durations,blinkAt} from '../rig-motion.mjs';

class Element {
 constructor(){this.attrs={};this.dataset={};this.events={};this.children=[];this.style={setProperty(){}};this.names=new Set();this.classList={add:n=>this.names.add(n),remove:n=>this.names.delete(n),contains:n=>this.names.has(n)};}
 setAttribute(k,v){this.attrs[k]=v;}
 append(el){this.children.push(el);}
 addEventListener(k,f){(this.events[k]??=[]).push(f);}
 emit(k,e={}){for(const f of this.events[k]??[])f(e);}
}
for(const kind of ['rooftop','desk','bench']){
 let now=0,id=0;const timers=new Map(),frames=new Map(),observers=[];
 const root=new Element();root.dataset.theme='night';
 const doc=new Element();doc.documentElement=root;doc.hidden=false;doc.createElementNS=()=>new Element();
 const win=new Element(),media=new Element();media.matches=false;
 const context={document:doc,window:win,matchMedia:()=>media,assets,faces,regions,neutral,poseAt,durations,blinkAt,Map,Math,performance:{now:()=>now},Image:class{set src(v){queueMicrotask(()=>this.onload());}},
 setTimeout(f,ms){const n=++id;timers.set(n,{f,time:now+ms});return n;},clearTimeout:n=>timers.delete(n),
 requestAnimationFrame(f){const n=++id;frames.set(n,f);return n;},cancelAnimationFrame:n=>frames.delete(n),
 IntersectionObserver:class{constructor(f){this.f=f;observers.push(this);}observe(){}}
 };
 win.IntersectionObserver=context.IntersectionObserver;
 vm.runInNewContext(fs.readFileSync(new URL('../character-rig.js',import.meta.url),'utf8').replace(/^import[^\n]*\n/gm,'').replace('export async function mount','async function mount'),context);
 const host=new Element();await context.mount(host,kind);
 const bodyTexture=host.children[0].children[0].children.find(n=>n.attrs.id?.endsWith('-body'));
 for(const key of ['x','y','width','height'])assert.equal(bodyTexture.attrs[key],regions[assets[kind].night.body][key],'Cropped texture must keep its original placement');
 if(kind==='bench'){
  const order=host.children[0].children.map(n=>n.attrs['data-joint']);
  assert.ok(order.indexOf('support-elbow')<order.indexOf('tablet'),'Tablet must cover the supporting elbow');
  assert.ok(order.indexOf('tablet')<order.indexOf('holding-wrist'),'Gripping fingers must cover the tablet');
 }
 assert.equal(host.dataset.layerOwner,'ready');assert.equal(timers.size,0,'Offscreen must not schedule timers');
 observers[0].f([{isIntersecting:true,intersectionRatio:1}]);assert.equal(timers.size,2);
 function advance(ms){const end=now+ms;while(now<end){now=Math.min(end,now+16);for(const [n,t]of [...timers])if(t.time<=now){timers.delete(n);t.f();}for(const[n,f]of [...frames]){frames.delete(n);f(now);}}}
 advance(3500);assert.equal(host.dataset.rigMotion,'action');
 assert.equal(host.dataset.rigCycle,'1','The initial timeout must start the action');
 host.emit('click',{type:'click',pointerType:'mouse'});assert.equal(host.dataset.rigReplay,'queued','Click during motion must request a clean replay');
 advance(durations[kind]-2100+300);assert.equal(host.dataset.rigCycle,'2');assert.equal(host.dataset.rigReplay,'none');
 const pose=host.dataset.rigPose;
 root.classList.add('motion-paused');win.emit('portfolio-motion-change');assert.equal(timers.size,0);assert.equal(frames.size,0);advance(1000);assert.equal(host.dataset.rigPose,pose);
 root.dataset.theme='day';win.emit('portfolio-theme-change');await new Promise(resolve=>setImmediate(resolve));assert.equal(host.dataset.rigTheme,'day');assert.equal(host.dataset.rigPose,pose,'Theme must preserve all joints/expressions');
 for(const key of ['x','y','width','height'])assert.equal(bodyTexture.attrs[key],regions[assets[kind].day.body][key],'Day crop must keep the same camera registration');
 root.classList.remove('motion-paused');win.emit('portfolio-motion-change');advance(200);assert.notEqual(host.dataset.rigPose,pose);
 doc.hidden=true;doc.emit('visibilitychange');assert.equal(timers.size,0);assert.equal(frames.size,0);assert.equal(host.dataset.rigMotion,'sleep');
 doc.hidden=false;doc.emit('visibilitychange');assert.ok(timers.size>0);media.matches=true;media.emit('change');assert.equal(timers.size,0);assert.equal(frames.size,0);
 assert.equal(JSON.parse(host.dataset.rigPose).blink,0);assert.equal(JSON.parse(host.dataset.rigPose).head,0);
 media.matches=false;media.emit('change');
 host.emit('pointerenter',{type:'pointerenter',pointerType:'mouse'});assert.equal(host.dataset.rigCycle,'3','Hover must start an idle action');
 host.emit('click',{type:'click',pointerType:'mouse'});assert.equal(host.dataset.rigReplay,'none','One enter-and-click gesture must not queue two actions');
 advance(400);host.emit('click',{type:'click',pointerType:'touch'});assert.equal(host.dataset.rigReplay,'queued','A later tap must request replay');
 doc.hidden=true;doc.emit('visibilitychange');assert.equal(host.dataset.rigReplay,'none');
 doc.hidden=false;doc.emit('visibilitychange');advance(29000);assert.ok(Number(host.dataset.rigCycle)>=4,'Idle timeout must repeat the action');
 doc.hidden=true;doc.emit('visibilitychange');assert.equal(timers.size,0);assert.equal(frames.size,0);
}
console.log('All three rigs: timed repeats, hover/click/tap replay, event coalescing, lifecycle cleanup, pause/resume and theme continuity passed.');
