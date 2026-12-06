'use strict';
import('/scene-grounding.js?v=floor-20261206').then(({groundScene})=>groundScene(document.querySelector('.bench-character'),'bench'));
(()=>{const host=document.querySelector('.bench-character');if(!host)return;let started=false;function start(){if(started)return;started=true;import('/character-rig.js?v=contact-shadows-20261206').then(({mount})=>mount(host,'bench')).catch(()=>{});}
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();start();}},{rootMargin:'150px'});observer.observe(host);}else start();})();
