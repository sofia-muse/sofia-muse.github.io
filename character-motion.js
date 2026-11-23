'use strict';
(() => {
 const root=document.documentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const actors=[...document.querySelectorAll('[data-character]')].map(sprite=>({
  sprite,kind:sprite.dataset.character,visible:false,entered:false,busy:false,
  timers:new Set(),animations:new Set(),idle:null,lastAction:-Infinity
 }));
 const allowed=actor=>actor.visible&&!document.hidden&&!reduced.matches&&!root.classList.contains('motion-paused');
 function frame(actor,index){
  const columns=actor.kind==='welcome'?4:2;
  actor.sprite.style.backgroundPosition=`${index%columns*100/(columns-1)}% ${Math.floor(index/columns)*100}%`;
  actor.sprite.dataset.animationFrame=String(index);
 }
 function later(actor,callback,delay){
  const timer=setTimeout(()=>{actor.timers.delete(timer);if(allowed(actor))callback();},delay);
  actor.timers.add(timer);
 }
 function stop(actor){
  clearTimeout(actor.idle);actor.idle=null;
  actor.timers.forEach(clearTimeout);actor.timers.clear();
  actor.animations.forEach(animation=>animation.cancel());actor.animations.clear();
  actor.busy=false;frame(actor,0);
  actor.sprite.dataset.motion='rest';
 }
 function idle(actor){
  clearTimeout(actor.idle);actor.idle=null;
  if(!allowed(actor)||actor.busy)return;
  actor.idle=setTimeout(()=>gesture(actor,'blink'),8000+Math.random()*6000);
 }
 function movement(actor,element,keyframes,duration){
  if(!element?.animate)return;
  const animation=element.animate(keyframes,{duration,easing:'ease-in-out'});
  actor.animations.add(animation);
  animation.onfinish=()=>actor.animations.delete(animation);
  animation.oncancel=()=>actor.animations.delete(animation);
 }
 function gesture(actor,kind){
  if(!allowed(actor)||actor.busy)return;
  if(kind!=='blink'&&performance.now()-actor.lastAction<2200)return;
  clearTimeout(actor.idle);actor.idle=null;actor.busy=true;
  if(kind!=='blink')actor.lastAction=performance.now();
  actor.sprite.dataset.motion=kind;
  let duration=400;
  if(kind==='wave'){
   duration=2000;
   [0,1,2,3,2,1,0].forEach((index,i)=>later(actor,()=>frame(actor,index),i*280));
  }else if(kind==='blink'){
   // Each sprite sheet has one owner: no overlapping cross-faded silhouettes.
   const sequence=actor.kind==='welcome'?[4,5,6,7,0]:[1,2,1,0];
   sequence.forEach((index,i)=>later(actor,()=>frame(actor,index),i*80));
  }else{
   duration=kind==='listen'?1100:1000;
   const angle=kind==='listen'?-1.6:1.2;
   movement(actor,actor.sprite,[{transform:'rotate(0deg)'},{transform:`rotate(${angle}deg) translateY(1px)`,offset:.45},{transform:'rotate(0deg)'}],duration);
   if(kind==='nod')movement(actor,document.querySelector('#character-react .ar-flash'),[{opacity:0},{opacity:.45,offset:.35},{opacity:0}],800);
  }
  later(actor,()=>{actor.busy=false;frame(actor,0);actor.sprite.dataset.motion='rest';idle(actor);},duration);
 }
 const welcome=actors.find(actor=>actor.kind==='welcome');
 const about=actors.find(actor=>actor.kind==='about');
 document.querySelector('[data-wave-sofia]')?.addEventListener('click',()=>{
  const status=document.getElementById('sofia-wave-status');
  if(status)status.textContent=window.portfolioI18n.t(reduced.matches||root.classList.contains('motion-paused')?'Hello from Sofia. Animation is off.':'Sofia waves hello.');
  if(welcome)gesture(welcome,'wave');
 });
 const aboutButton=document.getElementById('character-react');
 aboutButton?.addEventListener('pointerenter',()=>{if(about)gesture(about,'listen');});
 aboutButton?.addEventListener('focus',()=>{if(about)gesture(about,'listen');});
 aboutButton?.addEventListener('click',()=>{
  if(!about)return;
  if(reduced.matches||root.classList.contains('motion-paused')){
   aboutButton.classList.toggle('ar-static-on');return;
  }
  // An explicit activation takes priority over a focus/hover gesture.
  if(allowed(about)){stop(about);about.lastAction=-Infinity;gesture(about,'nod');}
 });
 function appear(actor,isVisible){
  actor.visible=isVisible;
  if(!isVisible){stop(actor);return;}
  if(!actor.entered&&allowed(actor)){
   actor.entered=true;gesture(actor,actor.kind==='welcome'?'wave':'hello');
  }else idle(actor);
 }
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   const actor=actors.find(item=>item.sprite===entry.target);
   if(actor)appear(actor,entry.isIntersecting);
  }),{threshold:.35});
  actors.forEach(actor=>observer.observe(actor.sprite));
 }else actors.forEach(actor=>appear(actor,true));
 function sync(){aboutButton?.classList.remove('ar-static-on');actors.forEach(actor=>{if(!allowed(actor))stop(actor);else if(!actor.entered)appear(actor,true);else idle(actor);});}
 reduced.addEventListener('change',sync);
 window.addEventListener('portfolio-motion-change',sync);
 document.addEventListener('visibilitychange',sync);
})();
