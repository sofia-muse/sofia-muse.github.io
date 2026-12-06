import {assets,faces,regions} from './rig-assets-hq-20261122-v2.mjs';
import {neutral,poseAt,durations,blinkAt} from './rig-motion.mjs?v=greeting-20261122';

const NS='http://www.w3.org/2000/svg';
const DESK_ACCESSORIES='/assets/character-rig/desk-accessories-20261122.webp';
const COFFEE_CUP='/assets/character-rig/coffee-cup-detailed-20261122.webp';
const geometry=url=>regions[url]||{x:0,y:0,width:600,height:900};
const decoded=new Map();let count=0;
function preload(url){
 if(!decoded.has(url))decoded.set(url,new Promise((resolve,reject)=>{
  const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url;
 }));
 return decoded.get(url);
}
function node(tag,attributes,parent){
 const n=document.createElementNS(NS,tag);
 for(const [k,v] of Object.entries(attributes))n.setAttribute(k,v);
 parent.append(n);return n;
}

export async function mount(host,kind){
 if(!host||host.dataset.layerOwner)return;
 host.dataset.layerOwner='loading';
 const root=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const scene=assets[kind],id='sofia-rig-'+(++count),svg=node('svg',{viewBox:kind==='bench'?'-60 0 720 900':'0 0 600 900',class:'character-rig','aria-hidden':'true',focusable:'false'},host);
 const defs=node('defs',{},svg),textures={},textureImages={},themeMasks={};
 const matte=node('filter',{id:id+'-alpha',x:'-5%',y:'-5%',width:'110%',height:'110%','color-interpolation-filters':'sRGB'},defs);
 const transfer=node('feComponentTransfer',{},matte);node('feFuncA',{type:'linear',slope:2,intercept:-1},transfer);
 const soften=node('filter',{id:id+'-soft'},defs);node('feGaussianBlur',{stdDeviation:.6},soften);
 const group=(name,parent=svg)=>node('g',{'data-joint':name},parent);
 const clip=(name,shape)=>{const c=node('clipPath',{id:id+'-'+name},defs);node('rect',shape,c);return 'url(#'+id+'-'+name+')';};
 function texture(part){
  if(textures[part])return textures[part];
  const maskId=id+'-'+part+'-mask';
  const m=node('mask',{id:maskId,maskUnits:'userSpaceOnUse',x:0,y:0,width:600,height:900,style:'mask-type:alpha'},defs);
  // A shared night silhouette keeps day recolors from introducing luminous matte edges.
  node('image',{href:scene.night[part],...geometry(scene.night[part]),preserveAspectRatio:'none',filter:'url(#'+id+'-alpha)'},m);
  textureImages[part]=node('image',{id:id+'-'+part,...geometry(scene.night[part]),preserveAspectRatio:'none'},defs);
  textures[part]='#'+id+'-'+part;themeMasks[part]=maskId;return textures[part];
 }
 function use(part,parent=svg,attrs={}){
  return node('use',{href:texture(part),mask:'url(#'+themeMasks[part]+')',...attrs},parent);
 }
 if(kind==='desk'){
  const floor=node('filter',{id:id+'-floor',x:'-30%',y:'-150%',width:'160%',height:'400%'},defs);
  node('feGaussianBlur',{stdDeviation:9},floor);
  const contact=node('filter',{id:id+'-desk-contact',x:'-40%',y:'-150%',width:'180%',height:'400%'},defs);
  node('feGaussianBlur',{stdDeviation:1.4},contact);
  const shadows=group('desk-ground');
  node('ellipse',{cx:306,cy:839,rx:286,ry:39,fill:'#020912',opacity:.42,filter:'url(#'+id+'-floor)',style:'opacity:var(--desk-cast-opacity,.42)'},shadows);
  for(const [cx,cy,rx,ry] of [[22,791,24,5],[154,770,21,4],[227,822,26,5],[376,801,22,4],[561,838,37,7],[347,877,62,8],[489,862,58,7]]){
   node('ellipse',{cx,cy,rx,ry,fill:'#020912',opacity:.78,filter:'url(#'+id+'-desk-contact)'},shadows);
  }
 }
 if(kind==='bench'){
  // The old cutout ended both bench supports at y746, above the boot/floor.
  // Bench contacts recede behind the extended shoe: equalising their screen
  // baselines made the support columns too tall. Keep the character untouched.
  const ground=node('filter',{id:id+'-bench-ground',x:'-30%',y:'-100%',width:'160%',height:'300%'},defs);
  node('feGaussianBlur',{stdDeviation:10},ground);
  const contact=node('filter',{id:id+'-bench-contact',x:'-40%',y:'-150%',width:'180%',height:'400%'},defs);
  node('feGaussianBlur',{stdDeviation:1.5},contact);
  const shadows=group('bench-ground');
  node('path',{d:'M-51 808Q300 796 652 808L688 856Q350 895 -12 856Z',fill:'#030d18',opacity:.42,filter:'url(#'+id+'-bench-ground)',style:'opacity:var(--bench-cast-opacity,.42)'},shadows);
  node('ellipse',{cx:300,cy:816,rx:330,ry:18,opacity:.4,fill:'#030d18',filter:'url(#'+id+'-bench-ground)'},shadows);
  for(const [cx,cy,rx,ry,opacity] of [[-28,810,27,5,.82],[628,810,27,5,.82],[348,872,49,7,.6]]){
   node('ellipse',{cx,cy,rx,ry,opacity,fill:'#020b12',filter:'url(#'+id+'-bench-contact)'},shadows);
  }
  const metal=node('linearGradient',{id:id+'-bench-metal',x1:0,y1:0,x2:1,y2:0},defs);
  for(const [index,[offset,color]] of [[0,'#283940'],[.17,'#9ba7ae'],[.36,'#64727c'],[.59,'#263640'],[.82,'#81939b'],[1,'#34464c']].entries())node('stop',{offset,'stop-color':color,style:`stop-color:var(--bench-metal-${index},${color})`},metal);
  const supports=group('bench-supports');
  for(const mirror of [false,true]){
   const leg=node('g',mirror?{transform:'translate(660 0) scale(-1 1)'}:{transform:'translate(-60 0)'},supports);
   node('path',{d:'M21 541H47L62 560V640L43 675V788L64 792V801L31 812L14 805V671L33 637V568Z',fill:'url(#'+id+'-bench-metal)',stroke:'#17262f','stroke-width':2,'stroke-linejoin':'round'},leg);
   node('path',{d:'M43 675L33 672V791L21 801L31 808L60 799L43 795Z',fill:'#20353e',opacity:.75},leg);
   node('path',{d:'M23 548H44L54 563V638L35 673V789L21 800',fill:'none',stroke:'#c4e1e4','stroke-width':1.5,opacity:.62},leg);
   node('path',{d:'M41 578V628M23 687V777',fill:'none',stroke:'#123b48','stroke-width':6},leg);
   node('path',{d:'M41 578V628M23 687V777',fill:'none',stroke:'#75e6e3','stroke-width':2.5,opacity:.8},leg);
   node('path',{d:'M17 803L31 809L61 799',fill:'none',stroke:'#b6c7cb','stroke-width':1.5,opacity:.65},leg);
  }
  // Extend only the empty furniture strips. Character pixels and all joints
  // keep their original geometry; end posts and supports move out together.
  const extended=group('bench-extension');
  use('body',extended,{transform:'translate(-60 0)','clip-path':clip('left-end',{x:0,y:340,width:50,height:208})});
  use('body',extended,{transform:'matrix(3.7272727 0 0 1 -196.36363 0)','clip-path':clip('left-slats',{x:50,y:340,width:22,height:208})});
  use('body',extended,{transform:'matrix(4 0 0 1 -1590 0)','clip-path':clip('right-slats',{x:530,y:340,width:20,height:208})});
  use('body',extended,{transform:'translate(60 0)','clip-path':clip('right-end',{x:550,y:340,width:50,height:208})});
  const bodyClip=node('clipPath',{id:id+'-body-without-old-supports'},defs);
  node('path',{d:'M0 0H600V900H0Z M0 340H50V548H0Z M550 340H600V548H550Z M0 548H85V820H0Z M530 548H600V820H530Z','clip-rule':'evenodd'},bodyClip);
  use('body',svg,{'clip-path':'url(#'+id+'-body-without-old-supports)'});
 }else use('body');
 if(kind==='desk'){
  // A shaded illustrated prop layer follows the shallow tabletop perspective.
  // Keep its contact shadow alpha; do not run it through the cutout matte.
  const keyboard=group('keyboard');
  const register=node('g',{transform:'matrix(.412 0 0 .218 89 251)'},keyboard);
  node('image',{href:DESK_ACCESSORIES,width:1024,height:1536,preserveAspectRatio:'none','clip-path':clip('accessories',{x:135,y:690,width:630,height:105})},register);
 }
 const head=group('head');use('head',head);
 let elbow,wrist,left,right,tablet,holdingHand,foot,support;
 if(kind==='rooftop'){
  elbow=group('elbow');wrist=group('wrist',elbow);
  const handClip=clip('hand',{x:0,y:0,width:600,height:252});
  use('arm',wrist,{'clip-path':handClip});
  use('arm',elbow,{'clip-path':clip('sleeve',{x:0,y:243,width:600,height:657})});
 }else if(kind==='desk'){
  left=group('left-wrist');right=group('right-wrist');
  use('hands',group('left-register',left),{transform:'matrix(.87 0 0 .87 45 28)','clip-path':clip('left-hand',{x:0,y:0,width:338,height:900})});
  use('hands',group('right-register',right),{transform:'matrix(.78 0 0 .78 75 66)','clip-path':clip('right-hand',{x:338,y:0,width:262,height:900})});
 }else{
  foot=group('ankle');use('foot',foot);
  // The tablet occludes the supporting elbow; its gripping fingers remain
  // above the tablet. The cheek-supporting hand still stays above the face.
  support=group('support-elbow');use('support',support);
  tablet=group('tablet');
  // Paint the tablet in front of the lap, with its gripping fingers in front of it.
  // Do not repaint the body/bench over either the tablet or the free boot.
  // This clip is in the source texture coordinates; registration matches the tablet.
  const handClip=node('clipPath',{id:id+'-holding-hand'},defs);
  const gripContour='M170 432 Q165 416 171 398 L175 393 L220 388 Q234 380 243 372 L265 360 L291 351 Q298 348 295 355 L286 365 L323 368 Q333 364 335 370 Q337 374 327 377 L304 378 L331 377 Q339 377 337 383 Q337 386 328 388 L303 389 L326 388 Q334 390 329 395 L299 402 L312 402 Q319 405 314 410 L273 420 Q254 425 233 422 L175 432 Z';
  node('path',{d:gripContour},handClip);
  const rearClip=node('clipPath',{id:id+'-tablet-back'},defs);
  node('path',{d:'M0 0H600V900H0Z '+gripContour,'clip-rule':'evenodd'},rearClip);
  use('tablet',tablet,{transform:'matrix(.75 0 0 .75 89 82)','clip-path':'url(#'+id+'-tablet-back)'});
  holdingHand=group('holding-wrist');
  use('tablet',holdingHand,{transform:'matrix(.75 0 0 .75 89 82)','clip-path':'url(#'+id+'-holding-hand)'});
  // Cup rests on the unoccupied left end of the bench, outside the hand/tablet.
  const coffee=group('coffee');
  node('ellipse',{cx:61,cy:522,rx:28,ry:4,fill:'#081d29',opacity:.48,filter:'url(#'+id+'-soft)'},coffee);
  node('image',{href:COFFEE_CUP,x:26.06,y:455.46,width:77.67,height:70.98,preserveAspectRatio:'none'},coffee);
  const steam=node('linearGradient',{id:id+'-steam',x1:0,y1:0,x2:0,y2:1},defs);
  node('stop',{offset:0,'stop-color':'#d5ece8','stop-opacity':0},steam);
  node('stop',{offset:.4,'stop-color':'#d5ece8','stop-opacity':.45},steam);
  node('stop',{offset:1,'stop-color':'#d5ece8','stop-opacity':.7},steam);
  for(let i=0;i<2;i++)node('path',{d:`M${54+i*13} 458c-10-12 12-15 3-28s-7-16 2-22`,class:'park-steam',style:`--steam-delay:${-i*2.6}s`,fill:'none',stroke:'url(#'+id+'-steam)','stroke-width':2.2,'stroke-linecap':'round',filter:'url(#'+id+'-soft)'},coffee);
 }
 function facial(part){
  const spec=faces[kind][part],m=node('mask',{id:id+'-'+part,maskUnits:'userSpaceOnUse',x:0,y:0,width:600,height:900},defs);
  if(part==='blink'||part==='screen')for(const [cx,cy,rx,ry] of spec.eyes)node('ellipse',{cx,cy,rx,ry,transform:`rotate(19 ${cx} ${cy})`,fill:'white',filter:'url(#'+id+'-soft)'},m);
  else {const [x,y,width,height]=spec.box;node('rect',{x,y,width,height,rx:3,fill:'white',filter:'url(#'+id+'-soft)'},m);}
  const g=node('g',{'data-expression':part,opacity:0,mask:'url(#'+id+'-'+part+')'},head);
  const [s,x,y]=spec.transform;
  node('image',{href:scene.expressions[part],...geometry(scene.expressions[part]),preserveAspectRatio:'none',transform:`matrix(${s} 0 0 ${s} ${x} ${y})`},g);
  return g;
 }
 const gaze=kind==='desk'?facial('screen'):null;
 const eyes=facial('blink'),smile=facial('smile');
 let visible=false,ready=false,frame=null,timer=null,blinkTimer=null,first=true,active=false,blinking=false;
 let last=0,elapsed=0,blinkElapsed=0,lastInteraction=-Infinity,look=0,targetLook=0,themeVersion=0,replayRequested=false,cycles=0;
 let pose=neutral(kind),blink=0;
 const allowed=()=>ready&&visible&&!document.hidden&&!reduced.matches&&!root.classList.contains('motion-paused');
 const rotate=(g,a,x,y)=>g.setAttribute('transform',`rotate(${a.toFixed(3)} ${x} ${y})`);
 function draw(){
  if(kind==='rooftop')head.setAttribute('transform',`translate(0 ${pose.headY.toFixed(3)}) rotate(${(pose.head+look).toFixed(3)} 286 185)`);
  else rotate(head,pose.head+look,kind==='desk'?252:330,kind==='desk'?190:210);
  if(elbow){
   rotate(elbow,pose.elbow,168,366);rotate(wrist,pose.wrist,160,244);
  }
  if(left){rotate(left,pose.left,192,394);rotate(right,pose.right,355,382);}
  if(tablet){rotate(tablet,pose.tablet,220,390);rotate(holdingHand,pose.tablet,220,390);rotate(foot,pose.foot,455,585);rotate(support,(pose.head+look)*.10,464,321);}
  const lid=Math.max(blink,pose.actionBlink);
  if(gaze)gaze.setAttribute('opacity',pose.gaze>=.5?'1':'0');
  eyes.setAttribute('opacity',lid.toFixed(3));smile.setAttribute('opacity',pose.smile.toFixed(3));
  host.style.setProperty('--reading-highlight',pose.screen.toFixed(3));
  host.dataset.rigPose=JSON.stringify({...pose,look,blink:lid});
  if(gaze)host.dataset.rigGaze=pose.gaze>=.5?'screen':'visitor';
 }
 function cancelTimers(){clearTimeout(timer);clearTimeout(blinkTimer);timer=blinkTimer=null;}
 function sleep(reset){
  cancelTimers();cancelAnimationFrame(frame);frame=null;last=0;
  if(reset){active=blinking=false;replayRequested=false;host.dataset.rigReplay='none';elapsed=blinkElapsed=0;look=targetLook=0;pose=neutral(kind);blink=0;draw();}
  host.dataset.rigMotion=reset?'sleep':'paused';
 }
 function request(){if(frame===null&&allowed())frame=requestAnimationFrame(tick);}
 function schedule(){
  if(!allowed())return;
  if(!active&&timer===null){timer=setTimeout(()=>{timer=null;play();},first?1400:20000+Math.random()*8000);first=false;}
  if(!blinking&&blinkTimer===null)blinkTimer=setTimeout(()=>{blinkTimer=null;if(!allowed())return;blinking=true;blinkElapsed=0;request();},8000+Math.random()*6000);
 }
 function play(){
  if(!allowed()||active)return;
  clearTimeout(timer);timer=null;active=true;elapsed=0;host.dataset.rigMotion='action';host.dataset.rigReplay='none';host.dataset.rigCycle=String(++cycles);request();
 }
 function tick(now){
  frame=null;if(!allowed()){sync();return;}
  const dt=last?Math.min(50,now-last):0;last=now;
  if(active){elapsed+=dt;const t=Math.min(1,elapsed/durations[kind]);pose=poseAt(kind,t);host.dataset.rigPhase=t<.29?'prepare':t<.77?'action':'settle';
   if(t===1){active=false;pose=neutral(kind);host.dataset.rigMotion='idle';if(replayRequested){replayRequested=false;play();}}
  }
  if(blinking){blinkElapsed+=dt;blink=blinkAt(blinkElapsed);if(blinkElapsed>=205){blinking=false;blink=0;}}
  // A bounded glance follows pointer direction; movement never affects page geometry.
  look+=(targetLook-look)*(1-Math.exp(-dt/160));if(Math.abs(targetLook-look)<.005)look=targetLook;
  draw();schedule();
  if(active||blinking||Math.abs(targetLook-look)>.005)request();else last=0;
 }
 function sync(){
  if(!ready)return;
  if(!visible||document.hidden||reduced.matches){sleep(true);return;}
  if(root.classList.contains('motion-paused')){sleep(false);return;}
  last=0;if(active||blinking||look!==targetLook)request();schedule();
 }
 async function theme(){
  const version=++themeVersion,t=root.dataset.theme==='day'?'day':'night';
  try{
   await Promise.all([...new Set([...Object.values(scene[t]),...Object.values(scene.night),...Object.values(scene.expressions),...(kind==='desk'?[DESK_ACCESSORIES]:kind==='bench'?[COFFEE_CUP]:[])])].map(preload));
   if(version!==themeVersion)return;
   for(const [part,img] of Object.entries(textureImages)){
    img.setAttribute('href',scene[t][part]);
    for(const [key,value] of Object.entries(geometry(scene[t][part])))img.setAttribute(key,value);
   }
   ready=true;host.classList.add('layer-rig-ready');host.dataset.layerOwner='ready';host.dataset.rigTheme=t;draw();sync();
  }catch{if(version===themeVersion){host.classList.remove('layer-rig-ready');host.dataset.layerOwner='failed';sleep(true);}}
 }
 function react(event){
  if(!allowed()||(event.type==='pointerenter'&&event.pointerType==='touch'))return;
  const now=performance.now();
  // Enter + click can belong to one physical mouse gesture. Coalesce that pair.
  if(now-lastInteraction<350)return;
  lastInteraction=now;host.dataset.rigTrigger=event.type;
  if(active){replayRequested=true;host.dataset.rigReplay='queued';}else play();
 }
 host.addEventListener('pointerenter',react);host.addEventListener('click',react);
 host.addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse'||!allowed())return;
  const b=host.getBoundingClientRect();targetLook=Math.max(-1.2,Math.min(1.2,((event.clientX-b.left)/b.width-.5)*2.4));request();
 });
 host.addEventListener('pointerleave',()=>{targetLook=0;request();});
 document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
 window.addEventListener('portfolio-motion-change',sync);window.addEventListener('portfolio-theme-change',theme);
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting&&entries[0].intersectionRatio>=.35;sync();},{threshold:.35}).observe(host);
 else visible=true;
 draw();await theme();
 return {destroy(){sleep(true);svg.remove();host.classList.remove('layer-rig-ready');}};
}
