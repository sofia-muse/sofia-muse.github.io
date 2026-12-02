'use strict';
(() => {
 const t=window.portfolioI18n.t;
 document.querySelectorAll('[data-walkthrough]').forEach(root=>{
  const slides=[...root.querySelectorAll('.walkthrough-step')];
  const controls=root.querySelector('.walkthrough-controls');
  const play=root.querySelector('[data-tour-play]');
  const previous=root.querySelector('[data-tour-prev]');
  const next=root.querySelector('[data-tour-next]');
  const progress=root.querySelector('[data-tour-progress]');
  const status=root.querySelector('.walkthrough-status');
  if(slides.length<2)return;
  let index=0,timer=null,running=false;
  function stop(){
   clearTimeout(timer);timer=null;running=false;
   play.textContent=t('Play 20-second walkthrough');
   play.setAttribute('aria-pressed','false');
  }
  function show(value,announce=true){
   index=(value+slides.length)%slides.length;
   slides.forEach((slide,i)=>{slide.hidden=i!==index;});
   progress.textContent=`${index+1} / ${slides.length}`;
   if(announce)status.textContent=slides[index].querySelector('h3').textContent;
  }
  function schedule(){
   timer=setTimeout(()=>{
    timer=null;
    if(index===slides.length-1){stop();return;}
    show(index+1);schedule();
   },5000);
  }
  play.addEventListener('click',()=>{
   if(running){stop();return;}
   // A replay starts at the first screen and never runs on page load.
   show(0);running=true;
   play.textContent=t('Pause walkthrough');play.setAttribute('aria-pressed','true');
   schedule();
  });
  previous.addEventListener('click',()=>{stop();show(index-1);});
  next.addEventListener('click',()=>{stop();show(index+1);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  function syncMotion(){
   play.disabled=reduced.matches||document.documentElement.classList.contains('motion-paused');
   if(play.disabled)stop();
  }
  window.addEventListener('portfolio-motion-change',syncMotion);
  reduced.addEventListener('change',syncMotion);
  root.addEventListener('click',event=>{if(event.target.closest('a[data-gallery]'))stop();});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
   if(!entries.some(entry=>entry.isIntersecting))stop();
  }).observe(root);
  show(0,false);syncMotion();controls.hidden=false;
 });
})();
