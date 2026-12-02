'use strict';
(()=>{const host=document.querySelector('.desk-reading-scene');if(!host)return;let started=false;function start(){if(started)return;started=true;import('/character-rig.js?v=layer-rig-20261122-hq-greeting').then(({mount})=>mount(host,'desk')).catch(()=>{});}
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();start();}},{rootMargin:'150px'});observer.observe(host);}else start();})();
