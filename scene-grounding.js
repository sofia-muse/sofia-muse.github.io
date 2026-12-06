// Register the painted floor to the furniture, independently of translated text height.
export function groundScene(host,kind){
 if(!host)return;
 const surface=kind==='bench'?host.closest('.about-section'):host.closest('.primary-page');
 if(!surface)return;
 let frame=0;
 function update(){
  frame=0;
  const box=host.getBoundingClientRect(),base=surface.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const mobile=matchMedia('(max-width:760px)').matches;
  const sourceWidth=kind==='bench'?720:600;
  const scale=Math.min(box.width/sourceWidth,box.height/900);
  const inset=(box.height-900*scale)/2;
  const contact=box.top-base.top+inset+(kind==='bench'?812:790)*scale;
  const floor=contact-(kind==='bench'?36:90)*scale;
  const fraction=kind==='bench'?(mobile?.65:.74):(mobile?.64:.57);
  const ratio=mobile?800/1200:(kind==='bench'?1672:1671)/941;
  const imageHeight=Math.max(floor/fraction,base.width/ratio);
  surface.style.setProperty('--ground-image-height',imageHeight.toFixed(2)+'px');
  surface.style.setProperty('--ground-image-y',(floor-fraction*imageHeight).toFixed(2)+'px');
  surface.style.setProperty('--ground-scene-height',(contact+180).toFixed(2)+'px');
  surface.classList.add('grounded-scene');
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update);}
 if('ResizeObserver' in window){const observer=new ResizeObserver(schedule);observer.observe(surface);observer.observe(host);}
 window.addEventListener('resize',schedule,{passive:true});
 document.fonts?.ready.then(schedule);
 update();
}
