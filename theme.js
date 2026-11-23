'use strict';
(() => {
 const root=document.documentElement;
 const toggle=document.getElementById('theme-toggle');
 const status=document.getElementById('theme-status');
 const theme=window.portfolioTheme;
 if(!theme)return;
 const t=text=>window.portfolioI18n?.t(text)||text;
 function decorateLink(link){
  const href=link.getAttribute('href');
  if(!href||href.startsWith('#')||link.hasAttribute('download'))return;
  let destination;
  try{destination=new URL(href,document.baseURI);}catch{return;}
  if(!['http:','https:'].includes(destination.protocol)||destination.origin!==window.location.origin)return;
  // Images, documents and other assets must retain their original addresses.
  const extension=destination.pathname.match(/\.([a-z0-9]+)$/i)?.[1];
  if(extension&&!['html','htm'].includes(extension.toLowerCase()))return;
  if(destination.pathname===window.location.pathname&&destination.search===window.location.search&&destination.hash)return;
  const preference=root.dataset.themePreference;
  if(preference==='day'||preference==='night')destination.searchParams.set('theme',preference);
  else destination.searchParams.delete('theme');
  const next=destination.pathname+destination.search+destination.hash;
  if(next!==href)link.setAttribute('href',next);
 }
 function updateLinks(){document.querySelectorAll('a[href]').forEach(decorateLink);}
 function updateCurrentAddress(){
  try{
   const address=new URL(window.location.href);
   address.searchParams.set('theme',root.dataset.theme);
   window.history.replaceState(window.history.state,'',address.pathname+address.search+address.hash);
  }catch{}
 }
 function sync(announce=false){
  if(toggle)toggle.setAttribute('aria-checked',String(root.dataset.theme==='night'));
  document.querySelectorAll('img[data-day-src][data-night-src]').forEach(image=>{
   const source=root.dataset.theme==='day'?image.dataset.daySrc:image.dataset.nightSrc;
   if(source&&image.getAttribute('src')!==source)image.setAttribute('src',source);
  });
  if(status&&announce)status.textContent=t(root.dataset.theme==='day'?'Day theme is on.':'Night theme is on.');
 }
 if(toggle){
  toggle.hidden=false;
  toggle.addEventListener('click',()=>{theme.choose(root.dataset.theme==='night'?'day':'night');updateCurrentAddress();sync(true);});
 }
 const system=window.matchMedia('(prefers-color-scheme: dark)');
 const followSystem=()=>{if(root.dataset.themePreference==='system'){theme.refresh();sync();}};
 if(system.addEventListener)system.addEventListener('change',followSystem);
 else if(system.addListener)system.addListener(followSystem);
 window.addEventListener('portfolio-theme-change',()=>{sync();updateLinks();});
 window.addEventListener('portfolio-consent-change',()=>sync());
 // Language links and newly inserted content may be rewritten by other scripts.
 // Attribute changes are idempotent, so our own updates stop after one pass.
 if(typeof MutationObserver==='function'&&document.body)new MutationObserver(changes=>{
  for(const change of changes){
   if(change.type==='attributes')decorateLink(change.target);
   else for(const node of change.addedNodes){
    if(node.nodeType!==1)continue;
    if(node.matches('a[href]'))decorateLink(node);
    node.querySelectorAll('a[href]').forEach(decorateLink);
   }
  }
 }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']});
 updateLinks();
 sync();
})();
