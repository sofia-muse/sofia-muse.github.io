'use strict';
(() => {
 const classes={contrast:'a11y-contrast',spacing:'a11y-spacing',links:'a11y-links',drone:'a11y-hide-drone'};
 let choice=null;
 try{
  const value=document.cookie.split('; ').find(item=>item.startsWith('sofia_portfolio_consent='));
  const parsed=value?JSON.parse(decodeURIComponent(value.split('=').slice(1).join('='))):null;
  if(parsed?.version===1&&typeof parsed.preferences==='boolean')choice=parsed;
 }catch{}
 window.portfolioConsent=choice;
 const allowed=()=>window.portfolioConsent?.preferences===true;
 function clear(){try{localStorage.removeItem('sofia-accessibility');localStorage.removeItem('sofia-motion-paused');localStorage.removeItem('sofia-theme');}catch{}}
 function set(key,value){if(allowed())try{localStorage.setItem(key,value);}catch{}}
 function persistCurrent(){
  const root=document.documentElement,settings={size:root.dataset.textSize||'normal'};
  for(const [key,name] of Object.entries(classes))settings[key]=root.classList.contains(name);
  set('sofia-accessibility',JSON.stringify(settings));
  set('sofia-motion-paused',String(root.classList.contains('motion-paused')));
  set('sofia-theme',root.dataset.themePreference||'system');
 }
 window.portfolioStorage={allowed,set,clear,persistCurrent};
 const root=document.documentElement;
 let preference='system';
 if(allowed())try{const saved=localStorage.getItem('sofia-theme');if(['system','day','night'].includes(saved))preference=saved;}catch{}
 // A navigation parameter carries the current choice without browser storage.
 try{const shared=new URLSearchParams(window.location.search).get('theme');if(shared==='day'||shared==='night')preference=shared;}catch{}
 function applyTheme(){
  const dark=typeof window.matchMedia==='function'&&window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme=preference==='system'?(dark?'night':'day'):preference;
  root.dataset.themePreference=preference;root.dataset.theme=theme;
  root.style.colorScheme=theme==='night'?'dark':'light';
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=theme==='day'?'#f4f3ef':'#060b18';
  window.dispatchEvent(new Event('portfolio-theme-change'));
 }
 function chooseTheme(value,persist=true){
  preference=['system','day','night'].includes(value)?value:'system';
  applyTheme();if(persist)set('sofia-theme',preference);
 }
 window.portfolioTheme={choose:chooseTheme,refresh:applyTheme};
 applyTheme();
 if(!allowed()){clear();return;}
 try{
  if(localStorage.getItem('sofia-motion-paused')==='true')document.documentElement.classList.add('motion-paused');
  const settings=JSON.parse(localStorage.getItem('sofia-accessibility')||'{}');
  if(['large','larger'].includes(settings.size))document.documentElement.dataset.textSize=settings.size;
  for(const [key,name] of Object.entries(classes))if(settings[key]===true)document.documentElement.classList.add(name);
 }catch{}
})();
