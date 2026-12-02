const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
class Element{
 constructor(text=''){this.hidden=false;this.textContent=text;this.disabled=false;this.events={};this.attrs={};}
 addEventListener(type,fn){(this.events[type]??=[]).push(fn);}
 emit(type,event={}){for(const fn of this.events[type]??[])fn(event);}
 setAttribute(key,value){this.attrs[key]=value;}
}
const slides=Array.from({length:4},(_,i)=>{const item=new Element();item.querySelector=()=>new Element('Step '+(i+1));return item;});
const root=new Element(),controls=new Element(),play=new Element(),previous=new Element(),next=new Element(),progress=new Element(),status=new Element();
root.querySelectorAll=()=>slides;
root.querySelector=s=>({'.walkthrough-controls':controls,'[data-tour-play]':play,'[data-tour-prev]':previous,'[data-tour-next]':next,'[data-tour-progress]':progress,'.walkthrough-status':status})[s];
const document=new Element();let paused=false;document.documentElement={classList:{contains:()=>paused}};document.querySelectorAll=()=>[root];
const reduced=new Element();reduced.matches=false;const window=new Element();window.portfolioI18n={t:x=>x};window.matchMedia=()=>reduced;window.IntersectionObserver=true;
let counter=0,observer;const timers=new Map();
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../project-walkthrough.js'),'utf8'),{document,window,setTimeout:fn=>{timers.set(++counter,fn);return counter;},clearTimeout:id=>timers.delete(id),IntersectionObserver:class{constructor(fn){observer=fn;}observe(){}}});
function tick(){assert.equal(timers.size,1);const [id,fn]=[...timers][0];timers.delete(id);fn();}
assert.equal(timers.size,0,'Never autoplay');assert.deepEqual(slides.map(s=>s.hidden),[false,true,true,true]);
next.emit('click');assert.equal(progress.textContent,'2 / 4');previous.emit('click');assert.equal(progress.textContent,'1 / 4');
play.emit('click');assert.equal(timers.size,1);for(let i=0;i<4;i++)tick();assert.equal(progress.textContent,'4 / 4');assert.equal(timers.size,0);assert.equal(play.attrs['aria-pressed'],'false');
play.emit('click');assert.equal(progress.textContent,'1 / 4');next.emit('click');assert.equal(timers.size,0);
play.emit('click');document.hidden=true;document.emit('visibilitychange');assert.equal(timers.size,0);document.hidden=false;document.emit('visibilitychange');assert.equal(timers.size,0);
play.emit('click');observer([{isIntersecting:false}]);assert.equal(timers.size,0);
play.emit('click');paused=true;window.emit('portfolio-motion-change');assert.equal(timers.size,0);assert.equal(play.disabled,true);
paused=false;window.emit('portfolio-motion-change');assert.equal(play.disabled,false);assert.equal(timers.size,0);
play.emit('click');root.emit('click',{target:{closest:()=>true}});assert.equal(timers.size,0);
reduced.matches=true;reduced.emit('change');assert.equal(play.disabled,true);next.emit('click');assert.ok(progress.textContent,'Manual steps remain available');
console.log('Walkthrough: no autoplay, four 5-second steps, manual controls, clean replay, pause, hidden/offscreen, gallery and reduced motion PASS');
