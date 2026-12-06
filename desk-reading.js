'use strict';
import('/scene-grounding.js?v=floor-20261206').then(({groundScene})=>groundScene(document.querySelector('.desk-reading-scene'),'desk'));
(()=>{const host=document.querySelector('.desk-reading-scene');if(!host)return;let started=false;function start(){if(started)return;started=true;import('/character-rig.js?v=contact-shadows-20261206').then(({mount})=>mount(host,'desk')).catch(()=>{});}
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();start();}},{rootMargin:'150px'});observer.observe(host);}else start();})();
