'use strict';
(() => {
 const root=document.getElementById('portfolio-guide');
 const launcher=document.getElementById('guide-launcher');
 const panel=document.getElementById('guide-panel');
 const motionToggle=document.getElementById('guide-motion');
 const t=window.portfolioI18n.t;
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let paused=document.documentElement.classList.contains("motion-paused");
 motionToggle.setAttribute("aria-pressed",String(paused));
 motionToggle.textContent=t(paused?"Resume motion":"Pause motion");
 const canMove=()=>!motion.matches&&!paused&&!document.hidden;
 window.addEventListener('portfolio-motion-change',()=>{
  paused=document.documentElement.classList.contains('motion-paused');
  motionToggle.setAttribute('aria-pressed',String(paused));
  motionToggle.textContent=t(paused?'Resume motion':'Pause motion');
 });
 motionToggle.addEventListener('click',()=>{
  paused=!paused;document.documentElement.classList.toggle('motion-paused',paused);
  window.portfolioStorage.set('sofia-motion-paused',String(paused));
  window.dispatchEvent(new Event('portfolio-motion-change'));
 });
 const title=document.getElementById('guide-title');
 const copy=document.getElementById('guide-copy');
 const reaction=document.getElementById('guide-reaction');
 const questions=document.getElementById('guide-questions');
 const explore=document.getElementById('guide-explore');
 const topics={
  services:{title:'How can I help your project?',copy:"Sofia works on .NET and Umbraco fixes, SQL improvements, API integrations and workflow automation. Describe what happens now and what you want to change; scope, timing and cost are agreed after reviewing the task.",target:'services',action:'Freelance services',questions:['projects','contact']},
  projects:{title:'Commercial work and personal projects.',copy:'Start with the client dashboard, Cartograph or Life RPG. Each case explains my contribution and its limitations.',questions:['dashboard','cartograph','life','api'],target:'work',action:'Show me the projects'},
  cartograph:{label:'Cartograph',title:'Understand a system before changing it.',copy:'Explore dependencies between C#, SQL and Umbraco in a local sample.',target:'cartograph-case',action:'Read the case study'},
  life:{label:'Life RPG',title:'Habits become quests.',copy:'See character creation, quests and progress in the local demo.',target:'life-rpg-case',action:'Read the case study'},
  dashboard:{title:'A dashboard worth buying.',copy:'Sofia independently improved SQL, server logic, automation and UI. The result was a dashboard the client wanted to buy, although buying it was not originally planned.',questions:['changes','value','technical'],target:'dashboard-overview',action:'Explore the dashboard'},
  challenge:{label:'What was difficult?',title:'Several layers. One workflow.',copy:'Stored procedures dated back to 2013. Server logic, API calls, manual changes, jobs, migrations and the interface all needed attention. Sofia worked across these layers herself.',questions:['changes','value'],target:'dashboard-overview',action:'Explore the dashboard'},
  changes:{label:'What changed?',title:'From manual changes to automation.',copy:'She rewrote stored procedures, improved server-side logic, reorganized API calls, automated manual changes, optimized jobs and migrations, and made the UI cleaner and easier to use.',questions:['challenge','value','technical'],target:'dashboard-overview',action:'Explore the dashboard'},
  value:{label:'Why does it matter?',title:'The client saw enough value to want ownership.',copy:'The client wanted to buy the entire dashboard, despite that not being part of the original plan. Sofia has no verified purchase outcome or measured performance figures to share.',questions:['challenge','changes','technical'],target:'dashboard-overview',action:'Explore the dashboard'},
  technical:{joke:'Let’s go deeper. Almost nobody reads this far.',label:'Show the technical part',title:'Engineering decisions',copy:'I reorganized API interactions and improved server-side logic so each layer had a clearer responsibility.',target:'dashboard-details',action:'Show the technical part',questions:['changes','value']},
  api:{title:'Reliable operations, explained.',copy:'The insurance API demonstrates how Sofia handles repeated requests, conflicting changes and clear business rules. Choose a situation to see why it matters.',questions:['retry','conflict'],target:'insurance-details',action:'Explore the API decisions'},
  retry:{label:'What if I click twice?',title:'A retry should not create a duplicate.',copy:'If the same request is sent again with the same key and information, the API returns the existing result. Reusing that key with different information produces a conflict.',questions:['conflict'],target:'api-demo',action:'Try the interactive example'},
  conflict:{label:'What if two people edit at once?',title:'Conflicting changes should be visible.',copy:'A version check detects when someone else has already changed a record. The API reports the conflict instead of silently overwriting the newer information.',questions:['retry'],target:'api-demo',action:'Try the interactive example'},
  skills:{title:'The tools behind the work.',copy:'C#, ASP.NET Core, SQL and JavaScript connect business rules, data and the interface. Pick a layer to see how Sofia uses it.',questions:['logic','data','interface'],target:'services',action:'Freelance services'},
  logic:{label:'Business logic',title:'Backend decisions, visible in code.',copy:'C# and ASP.NET Core power business rules, validation and API operations. The insurance project shows safe retries and explicit handling of conflicting changes.',target:'insurance-details',action:'Explore the API decisions',questions:['data','interface']},
  data:{label:'Data & reliability',title:'SQL that supports the workflow.',copy:'Sofia rewrote legacy stored procedures and optimized jobs and migrations in the client dashboard. Her API also uses SQL constraints and version checks to protect consistent records.',target:'dashboard-overview',action:'Explore the dashboard',questions:['logic','interface']},
  interface:{label:'The human interface',title:'Clearer screens. Easier everyday tasks.',copy:'JavaScript, Razor and Umbraco connect the interface to production systems. Sofia improved the dashboard UI and worked with Hebrew and English interfaces.',target:'production-platforms',action:'Read about production work',questions:['logic','data']},
  about:{title:'The person behind the code.',copy:'Sofia is a full-stack developer with production .NET experience. She connects business logic, data and usable interfaces, with room for art and curiosity outside code.',target:'about',action:'Read about Sofia',questions:['skills','contact']},
  contact:{title:'Let’s build something useful.',copy:'Share a task, or get in touch about a .NET role. The project brief prepares an email draft for you to review and send.',target:'contact',action:'View contact options',questions:['projects','skills']}
 };
 const menu=document.getElementById('guide-menu');
 const back=document.getElementById('guide-back');
 const homeButton=document.getElementById('guide-home');
 const location=document.getElementById('guide-location');
 const questionGroup=document.getElementById('guide-followup');
 const labels={services:'Freelance services',technical:'Client dashboard',projects:'Projects',dashboard:'Client dashboard',challenge:'Client dashboard',changes:'Client dashboard',value:'Client dashboard',api:'Insurance API',retry:'Insurance API',conflict:'Insurance API',skills:'Skills',logic:'Skills',data:'Skills',interface:'Skills',about:'About Sofia',contact:'Contact'};
 let current=null,currentEntry={key:null},history=[];
 let returnFocus=launcher;
 let flightContext=null;
 let droneHidden=false;
 let flightLayer=null;
 let flightFrame=0,positionY=null,positionX=null,targetY=0,lastFlightTime=0,velocityX=0,velocityY=0;
 let crossing=null,flightSide=null,scrollSettled=0,lastScrollAt=0,crossWakeTimer=0,recoveryTimer=0;
 function stopFlight(resetRecovery=true){cancelAnimationFrame(flightFrame);clearTimeout(crossWakeTimer);crossWakeTimer=0;if(resetRecovery){clearTimeout(recoveryTimer);recoveryTimer=0;for(const name of ['visibility','opacity','transition'])flightLayer?.style.removeProperty(name);}flightFrame=0;lastFlightTime=0;velocityX=0;velocityY=0;flightLayer?.style.setProperty('--flight-tilt','0deg');}
 function render(entry){
  currentEntry=entry;
  const topic=topics[entry.key];current=topic?{...topic}:null;
  const isHome=!topic;
  menu.hidden=!isHome;homeButton.hidden=isHome;back.hidden=!history.length;
  location.textContent=t(isHome?'Topics':labels[entry.key]||'This section');
  title.textContent=t(topic?.title||'Where shall we start?');
  copy.textContent=t(topic?.copy||'Choose a topic. I’ll explain Sofia’s work in plain language.');
  reaction.textContent=topic?.joke?t(topic.joke):'';reaction.hidden=!topic?.joke;
  if(entry.detail){
   const detail=document.getElementById(entry.detail);
   if(detail){
    const summary=(detail.querySelector('summary h3')||detail.querySelector('summary'))?.textContent.trim().replace(/\s+/g,' ');title.textContent=detail.querySelector('summary h3')?summary:`${t(labels[entry.key]||'This section')} · ${summary}`;
    const paragraph=[...detail.querySelectorAll('p')].find(p=>!p.closest('summary'))?.textContent.trim();
    if(paragraph)copy.textContent=paragraph.length>360?paragraph.slice(0,360).replace(/\s+\S*$/,'')+'…':paragraph;
    current={...current,target:detail.id,action:'Read this section'};reaction.hidden=true;location.textContent=t('This section');
   }
  }
  questions.replaceChildren();
  for(const child of topic?.questions||[]){
   const button=document.createElement('button');button.type='button';
   button.textContent=t(topics[child].label||labels[child]||topics[child].title);
   button.addEventListener('click',()=>navigate({key:child}));questions.append(button);
  }
  questionGroup.hidden=!questions.children.length;
  explore.hidden=!current?.target;explore.textContent=current?t(current.action||'Read this section'):'';
  panel.dataset.view=isHome?'menu':'topic';
 }
 function navigate(entry){if(entry.key===currentEntry.key&&entry.detail===currentEntry.detail)return;history.push(currentEntry);render(entry);title.focus({preventScroll:true});document.getElementById('guide-body').scrollTop=0;}
 function open(trigger=launcher,entry={key:null}){
  window.dispatchEvent(new CustomEvent('portfolio-drone-expression',{detail:{face:'think',duration:0}}));
  history=entry.key?[{key:null}]:[];render(entry);returnFocus=trigger;
  root.hidden=false;droneHidden=false;stopFlight();launcher.style.transform='none';panel.hidden=false;launcher.hidden=true;
  if(flightLayer)flightLayer.hidden=true;launcher.setAttribute('aria-expanded','true');
  document.getElementById('guide-body').scrollTop=0;document.getElementById('guide-settings').open=false;title.focus({preventScroll:true});
 }
 function close(focus=true){window.dispatchEvent(new CustomEvent('portfolio-drone-expression',{detail:{face:'neutral',duration:0}}));panel.hidden=true;launcher.hidden=false;if(flightLayer)flightLayer.hidden=false;launcher.setAttribute('aria-expanded','false');if(focus)returnFocus.focus({preventScroll:true});queueFlight();}
 launcher.addEventListener('click',()=>{const entry={key:launcher.dataset.context||null};if(flightContext?.detail?.open)entry.detail=flightContext.detail.id;open(launcher,entry);});
 document.getElementById('guide-close').addEventListener('click',()=>close());
 document.getElementById('guide-hide').addEventListener('click',()=>{close(false);droneHidden=true;launcher.hidden=true;if(flightLayer)flightLayer.hidden=true;root.hidden=true;stopFlight();if(flightContext){flightContext.element.setAttribute('tabindex','-1');flightContext.element.focus({preventScroll:true});}});
 homeButton.addEventListener('click',()=>{history=[];render({key:null});title.focus({preventScroll:true});document.getElementById('guide-body').scrollTop=0;});
 back.addEventListener('click',()=>{if(!history.length)return;render(history.pop());title.focus({preventScroll:true});document.getElementById('guide-body').scrollTop=0;});
 document.querySelectorAll('[data-guide-topic]').forEach(button=>button.addEventListener('click',()=>{const entry={key:button.dataset.guideTopic};if(panel.contains(button))navigate(entry);else open(button,entry);}));
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){event.preventDefault();close();}});
 explore.addEventListener('click',()=>{const target=document.getElementById(current?.target);if(!target){const routes={services:'/#services',work:'/projects/#work',about:'/about/#about',contact:'/contact/#contact','cartograph-case':'/projects/cartograph/#cartograph-case','life-rpg-case':'/projects/life-rpg/#life-rpg-case','dashboard-overview':'/projects/client-dashboard/#dashboard-overview','dashboard-details':'/projects/client-dashboard/#dashboard-details','production-platforms':'/projects/client-dashboard/#production-platforms','insurance-details':'/projects/insurance-api/#insurance-details','api-demo':'/projects/insurance-api/#api-demo'};const route=routes[current?.target];if(route){const lang=document.documentElement.lang;const destination=new URL((lang==='en'?'':'/'+lang)+route,window.location.href);const preference=document.documentElement.dataset.themePreference;if(preference==='day'||preference==='night')destination.searchParams.set('theme',preference);window.location.assign(destination.href);}return;}for(let node=target;node;node=node.parentElement){if(node.tagName==='DETAILS')node.open=true;}close(false);target.scrollIntoView({behavior:canMove()?'smooth':'auto',block:'start'});target.setAttribute('tabindex','-1');target.focus({preventScroll:true});});
 document.querySelectorAll('[data-skill]').forEach(button=>button.addEventListener('click',()=>{if(!panel.hidden)navigate({key:button.dataset.skill});}));
 render({key:null});
 // Fly inside the reserved side rail, with one continuous motion controller.
 flightLayer=document.createElement('div');flightLayer.className='drone-flight-layer';
 document.body.append(flightLayer);flightLayer.append(launcher);
 const chapters=[
  ['.hero','home'],['#services','services'],['#work','projects'],['#dashboard-title','dashboard'],
  ['#insurance-project','api'],['#skills-map','skills'],['#notes','projects'],
  ['#about','about'],['.stack-section','skills'],['#contact','contact']
 ].map(([selector,topic])=>({element:document.querySelector(selector),topic})).filter(stop=>stop.element);
 let flightQueued=false,lastCrossAt=performance.now(),geometryDirty=true,occupiedBands=[];
 let flightBounds=null,returningToRail=false;
 const flightLimits={edge:12,settle:1500,crossInterval:35000,maxX:64,maxY:42,accelX:48,accelY:36};
 const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
 const droneDisabled=()=>droneHidden||document.documentElement.classList.contains('a11y-hide-drone');
 const flightFrozen=()=>launcher.matches(':hover, :focus-visible')||document.activeElement===launcher;
 function readFlightBounds(){
  const width=document.documentElement.clientWidth,size=flightLayer.offsetWidth;
  const header=document.querySelector('.site-header')?.getBoundingClientRect();
  const banner=document.getElementById('cookie-banner');
  const bannerTop=banner&&!banner.hidden?banner.getBoundingClientRect().top:innerHeight;
  const top=Math.max(12,(header?.bottom||0)+20),bottom=Math.min(innerHeight,bannerTop)-size-20;
  const wrap=document.querySelector('.services-section.wrap')||document.querySelector('.work-section.wrap');
  const box=wrap?.getBoundingClientRect();
  const gutter=box?Math.min(box.left,width-box.right):0;
  return{size,width,top,bottom,left:flightLimits.edge,right:width-size-flightLimits.edge,docked:width<=760||gutter<size+24||bottom<top};
 }
 function collectFlightGeometry(){
  if(!geometryDirty)return;
  geometryDirty=false;occupiedBands=[];
  const main=document.querySelector('main');if(!main)return;
  const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT),range=document.createRange();
  function add(box){if(box.width&&box.height)occupiedBands.push([box.top+scrollY-12,box.bottom+scrollY+12]);}
  while(walker.nextNode()){
   const node=walker.currentNode,parent=node.parentElement;
   if(!node.textContent.trim()||!parent||!parent.checkVisibility())continue;
   if(parent.closest('details:not([open])')&&!parent.closest('summary'))continue;
   range.selectNodeContents(node);for(const box of range.getClientRects())add(box);
  }
  main.querySelectorAll('img,[role=img],button,input,select,textarea,video,canvas,svg').forEach(element=>{if(element.checkVisibility())add(element.getBoundingClientRect());});
  occupiedBands.sort((a,b)=>a[0]-b[0]);
  const merged=[];
  for(const band of occupiedBands){const previous=merged.at(-1);if(previous&&band[0]<=previous[1])previous[1]=Math.max(previous[1],band[1]);else merged.push([...band]);}
  occupiedBands=merged;
 }
 function laneIsClear(y,bounds){
  if(y<bounds.top||y+bounds.size>bounds.bottom+bounds.size)return false;
  const start=y+scrollY,end=start+bounds.size;
  return !occupiedBands.some(([top,bottom])=>top<end&&bottom>start);
 }
 function findFlightLane(bounds){
  collectFlightGeometry();
  const gaps=[];let cursor=bounds.top;
  for(const [docTop,docBottom] of occupiedBands){
   const top=docTop-scrollY,bottom=docBottom-scrollY;
   if(bottom<=cursor)continue;if(top>bounds.bottom+bounds.size)break;
   if(top-cursor>=bounds.size+12)gaps.push(cursor+(top-cursor-bounds.size)/2);
   cursor=Math.max(cursor,bottom);
  }
  if(bounds.bottom+bounds.size-cursor>=bounds.size+12)gaps.push(cursor+(bounds.bottom-cursor)/2);
  return gaps.filter(y=>laneIsClear(y,bounds)).sort((a,b)=>Math.abs(a-positionY)-Math.abs(b-positionY))[0]??null;
 }
 function cancelCrossing(bounds){
  if(!crossing)return;
  const nearest=Math.abs(positionX-bounds.left)<Math.abs(positionX-bounds.right)?'left':'right';
  flightSide=nearest;crossing=null;returningToRail=false;lastCrossAt=performance.now();
  // Hide the blocked crossing immediately, then fade back at a usable safe rail.
  // Recovery is bounded independently of the distance or a hovered/focused launcher.
  clearTimeout(recoveryTimer);flightLayer.style.visibility='hidden';flightLayer.style.opacity='0';
  positionX=nearest==='left'?bounds.left:bounds.right;velocityX=0;velocityY=0;lastFlightTime=0;
  flightLayer.style.left=`${positionX}px`;
  recoveryTimer=setTimeout(()=>{
   flightLayer.style.transition='opacity 120ms ease';flightLayer.style.removeProperty('visibility');flightLayer.style.removeProperty('opacity');
   recoveryTimer=setTimeout(()=>{flightLayer.style.removeProperty('transition');recoveryTimer=0;},130);
  },80);
 }
 function paintFlight(){
  flightLayer.style.top=`${positionY}px`;flightLayer.style.left=`${positionX}px`;flightLayer.style.right='auto';
  flightLayer.classList.toggle('is-left',positionX<flightBounds.width/2);
  const tilt=clamp(velocityX*.07+velocityY*.015,-4,4);
  flightLayer.style.setProperty('--flight-tilt',`${tilt.toFixed(2)}deg`);
 }
 function dockFlight(){
  stopFlight();crossing=null;returningToRail=false;positionY=null;positionX=null;flightSide=null;
  flightLayer.classList.add('is-docked');
  for(const property of ['top','left','right','bottom','visibility'])flightLayer.style.removeProperty(property);
 }
 function updateFlight(){
  flightQueued=false;
  if(droneDisabled()||!panel.hidden){stopFlight();if(droneDisabled())flightLayer.hidden=true;return;}
  if(flightFrozen()&&flightContext){stopFlight();return;}
  const checkpoint=Math.max((document.querySelector('.site-header')?.getBoundingClientRect().bottom||0)+40,innerHeight*.35);
  const reached=chapters.filter(stop=>stop.element.getBoundingClientRect().top<=checkpoint);
  flightContext=reached.at(-1)||chapters[0];
  if(!flightContext)return;
  launcher.dataset.context=flightContext.topic==='home'?'':flightContext.topic;
  launcher.setAttribute('aria-label',t('Open portfolio guide'));
  document.getElementById('drone-label').textContent=t('Open portfolio guide');
  launcher.hidden=false;flightLayer.hidden=false;
  flightBounds=readFlightBounds();
  if(flightBounds.docked||!canMove()){dockFlight();return;}
  flightLayer.classList.remove('is-docked');
  const {left,right,top,bottom}=flightBounds;
  const initialSide=document.documentElement.dir==='rtl'?'left':'right';
  if(positionX===null){flightSide=initialSide;positionX=flightSide==='left'?left:right;positionY=clamp(innerHeight*.65,top,bottom);targetY=positionY;}
  positionX=clamp(positionX,left,right);positionY=clamp(positionY,top,bottom);
  const settled=performance.now()-lastScrollAt>=flightLimits.settle;
  if(settled){
   const box=flightContext.element.getBoundingClientRect();
   const progress=clamp((checkpoint-box.top)/Math.max(1,box.height),0,1);
   targetY=clamp(innerHeight*(.28+progress*.4),top,bottom);
  }else{targetY=positionY;if(crossing)cancelCrossing(flightBounds);}
  if(crossing){collectFlightGeometry();const y=crossing.documentY-scrollY;if(!laneIsClear(y,flightBounds))cancelCrossing(flightBounds);}
  if(!crossing&&!returningToRail&&settled&&performance.now()-lastCrossAt>=flightLimits.crossInterval){
   const lane=findFlightLane(flightBounds);
   if(lane!==null){crossing={side:flightSide==='left'?'right':'left',documentY:lane+scrollY,stage:'lift'};lastCrossAt=performance.now();}
  }
  paintFlight();
  if(!flightFrame)flightFrame=requestAnimationFrame(fly);
 }
 // Time-based damped steering, with bounded acceleration and speed on each axis.
 function stepFlightAxis(position,velocity,target,dt,maxSpeed,maxAcceleration){
  const acceleration=clamp(4*(target-position)-4*velocity,-maxAcceleration,maxAcceleration);
  velocity=clamp(velocity+acceleration*dt,-maxSpeed,maxSpeed);
  position+=velocity*dt;
  if(Math.abs(target-position)<.2&&Math.abs(velocity)<.6)return{position:target,velocity:0};
  return{position,velocity};
 }
 function scheduleCrossWake(){
  clearTimeout(crossWakeTimer);
  if(canMove()&&!droneDisabled()&&panel.hidden&&!flightFrozen()&&!flightLayer.classList.contains('is-docked'))crossWakeTimer=setTimeout(queueFlight,Math.max(5000,flightLimits.crossInterval-(performance.now()-lastCrossAt)));
 }
 function fly(time){
  flightFrame=0;
  if(!canMove()||droneDisabled()||!panel.hidden||flightFrozen()||flightLayer.classList.contains('is-docked')){stopFlight();return;}
  const dt=clamp((time-(lastFlightTime||time))/1000,0,.032);lastFlightTime=time;
  const bounds=flightBounds;
  let destinationX=flightSide==='left'?bounds.left:bounds.right,destinationY=targetY;
  if(crossing){
   collectFlightGeometry();
   const lane=crossing.documentY-scrollY;
   if(performance.now()-lastScrollAt<flightLimits.settle||!laneIsClear(lane,bounds)){cancelCrossing(bounds);destinationX=flightSide==='left'?bounds.left:bounds.right;destinationY=positionY;}
   else{
    destinationY=lane;
    if(crossing.stage==='lift'&&Math.abs(positionY-lane)<.7&&Math.abs(velocityY)<1)crossing.stage='cross';
    if(crossing.stage==='cross')destinationX=crossing.side==='left'?bounds.left:bounds.right;
   }
  }
  if(returningToRail){destinationX=flightSide==='left'?bounds.left:bounds.right;destinationY=positionY;velocityY=0;}
  const nextX=stepFlightAxis(positionX,velocityX,destinationX,dt,flightLimits.maxX,flightLimits.accelX);
  const nextY=stepFlightAxis(positionY,velocityY,destinationY,dt,flightLimits.maxY,flightLimits.accelY);
  positionX=nextX.position;velocityX=nextX.velocity;positionY=nextY.position;velocityY=nextY.velocity;
  paintFlight();
  if(crossing?.stage==='cross'&&Math.abs(positionX-destinationX)<.3&&Math.abs(velocityX)<.6){flightSide=crossing.side;crossing=null;}
  if(returningToRail&&Math.abs(positionX-destinationX)<.3&&Math.abs(velocityX)<.6){returningToRail=false;flightLayer.style.removeProperty('visibility');}
  if(crossing||returningToRail||Math.abs(positionX-destinationX)>.2||Math.abs(positionY-destinationY)>.2||Math.abs(velocityX)>.1||Math.abs(velocityY)>.1)flightFrame=requestAnimationFrame(fly);
  else{stopFlight(false);scheduleCrossWake();}
 }
 function queueFlight(){if(!flightQueued){flightQueued=true;requestAnimationFrame(updateFlight);}}
 function invalidateFlightGeometry(){geometryDirty=true;queueFlight();}
 window.addEventListener('scroll',()=>{lastScrollAt=performance.now();clearTimeout(scrollSettled);scrollSettled=setTimeout(queueFlight,flightLimits.settle+20);if(crossing&&flightBounds)cancelCrossing(flightBounds);queueFlight();},{passive:true});
 window.addEventListener('resize',invalidateFlightGeometry);
 document.addEventListener('toggle',invalidateFlightGeometry,true);
 document.querySelector('main')?.addEventListener('load',invalidateFlightGeometry,true);
 if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(invalidateFlightGeometry);const main=document.querySelector('main');if(main)observer.observe(main);}
 document.fonts?.ready.then(invalidateFlightGeometry);
 launcher.addEventListener('pointerenter',stopFlight);launcher.addEventListener('focus',stopFlight);
 launcher.addEventListener('pointerleave',queueFlight);launcher.addEventListener('blur',queueFlight);
 window.addEventListener('portfolio-motion-change',()=>{stopFlight();queueFlight();});
 motion.addEventListener('change',()=>{stopFlight();queueFlight();});
 document.addEventListener('visibilitychange',()=>{stopFlight();clearTimeout(scrollSettled);if(!document.hidden)queueFlight();});
 if(typeof MutationObserver==='function')new MutationObserver(()=>{if(droneDisabled())stopFlight();queueFlight();}).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-text-size']});
 root.hidden=false;updateFlight();
})();
