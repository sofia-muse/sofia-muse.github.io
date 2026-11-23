'use strict';
(() => {
 const figures=[...document.querySelectorAll('.sofia-scene[data-scene]')];
 if(!figures.length)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const frames=['0% 0%','100% 0%','0% 100%','100% 100%'];
 const policies={rooftop:{rest:[8000,14000],step:450,blink:.16},desk:{rest:[4000,8000],step:180,blink:.12},bench:{rest:[10000,18000],step:350,blink:.08}};
 let suspended=false;
 const randomBetween=(min,max)=>min+Math.random()*(max-min);
 const motionAllowed=()=>!suspended&&!document.hidden&&!reduced.matches&&!document.documentElement.classList.contains('motion-paused');
 function createActor(figure){
  const art=figure.querySelector('.scene-art'),kind=figure.dataset.scene,policy=policies[kind];
  if(!art||!policy)return null;
  let timer=null,generation=0,visible=false,running=false,lastBlink=-Infinity,near=false,preloadGeneration=0;
  function frame(index){art.style.backgroundPosition=frames[index];art.dataset.sceneFrame=String(index);}
  function canRun(){return visible&&figure.dataset.sceneReady==='true'&&motionAllowed();}
  function stop(){generation++;clearTimeout(timer);timer=null;running=false;frame(0);}
  function later(callback,delay){
   clearTimeout(timer);const owner=generation;
   timer=setTimeout(()=>{timer=null;if(owner!==generation||!canRun()){stop();return;}callback();},delay);
  }
  function idle(){later(perform,randomBetween(...policy.rest));}
  function play(sequence,step,complete){
   let index=0;frame(sequence[0]);
   function advance(){index++;frame(sequence[index]);if(index===sequence.length-1)complete();else later(advance,step);}
   later(advance,step);
  }
  function perform(){
   const now=performance.now();
   // A blink owns the actor just like a gesture; it can never overlap typing.
   if(now-lastBlink>12000&&Math.random()<policy.blink){lastBlink=now;frame(2);later(()=>{frame(0);idle();},120);return;}
   if(kind==='desk'){
    play([0,1,3,1,0],policy.step,()=>later(()=>play([0,1,3,1,0],policy.step,idle),randomBetween(360,620)));
   }else play([0,1,3,1,0],policy.step,idle);
  }
  function reconcile(){if(!canRun()){if(running||timer!==null)stop();return;}if(!running){running=true;generation++;frame(0);idle();}}
  function setVisible(value){visible=value;reconcile();}
  function prepare(){
   near=true;if(figure.dataset.sceneReady==='true'){reconcile();return;}
   const theme=document.documentElement.dataset.theme==='day'?'day':'night';
   const owner=++preloadGeneration,image=new Image();
   function ready(){
    if(owner!==preloadGeneration)return;
    const current=document.documentElement.dataset.theme==='day'?'day':'night';
    if(current!==theme){prepare();return;}
    figure.dataset.sceneReady='true';reconcile();
   }
   image.onload=ready;image.onerror=ready;
   image.src=`/assets/scenes/${kind}-${theme}.webp`;
  }
  frame(0);
  return{figure,stop,reconcile,setVisible,prepare,themeChanged(){if(near&&figure.dataset.sceneReady!=='true')prepare();}};
 }
 const actors=figures.map(createActor).filter(Boolean),byFigure=new Map(actors.map(actor=>[actor.figure,actor]));
 if(typeof IntersectionObserver==='function'){
  const nearObserver=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){byFigure.get(entry.target)?.prepare();nearObserver.unobserve(entry.target);}
  },{rootMargin:'250px 0px',threshold:0});
  const visibleObserver=new IntersectionObserver(entries=>{
   for(const entry of entries)byFigure.get(entry.target)?.setVisible(entry.isIntersecting&&entry.intersectionRatio>=.35);
  },{threshold:[0,.35]});
  for(const actor of actors){nearObserver.observe(actor.figure);visibleObserver.observe(actor.figure);}
 }else{
  function measure(){
   for(const actor of actors){const box=actor.figure.getBoundingClientRect(),visibleHeight=Math.max(0,Math.min(box.bottom,innerHeight)-Math.max(box.top,0));if(box.bottom>=-250&&box.top<=innerHeight+250)actor.prepare();actor.setVisible(box.height>0&&visibleHeight/box.height>=.35);}
  }
  window.addEventListener('scroll',measure,{passive:true});window.addEventListener('resize',measure);measure();
 }
 const reconcile=()=>actors.forEach(actor=>actor.reconcile());
 window.addEventListener('portfolio-motion-change',reconcile);
 window.addEventListener('portfolio-theme-change',()=>actors.forEach(actor=>actor.themeChanged()));
 if(reduced.addEventListener)reduced.addEventListener('change',reconcile);else reduced.addListener(reconcile);
 document.addEventListener('visibilitychange',reconcile);
 if(typeof MutationObserver==='function')new MutationObserver(reconcile).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 window.addEventListener('pagehide',()=>{suspended=true;actors.forEach(actor=>actor.stop());});
 window.addEventListener('pageshow',()=>{suspended=false;reconcile();});
})();
