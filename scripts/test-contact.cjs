const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../freelance.js'), 'utf8');
function setup(search = '', clipboardFails = false) {
  const nodes = {};
  for (const id of ['project-enquiry','enquiry-service','enquiry-brief','enquiry-timing','brief-preview','brief-content','brief-email','enquiry-status','copy-brief']) {
    nodes[id] = {value:'',hidden:true,events:{},textContent:'', attrs:{}, addEventListener(k,f){this.events[k]=f;},setCustomValidity(v){this.validity=v;},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},focus(){this.focused=true;}};
  }
  const service=nodes['enquiry-service']; service.options=[{value:'api'},{value:'other'}];
  service.selectedOptions=[{textContent:'API & integration'}];
  nodes['project-enquiry'].reportValidity=()=>!nodes['enquiry-brief'].validity;
  let copied;
  vm.runInNewContext(source,{window:{portfolioI18n:{t:x=>x},location:{search}},document:{getElementById:id=>nodes[id],querySelectorAll:()=>[]},URLSearchParams,encodeURIComponent,navigator:{clipboard:{async writeText(v){if(clipboardFails)throw Error('denied');copied=v;}}}});
  return {nodes,copied:()=>copied,submit:()=>nodes['project-enquiry'].events.submit({preventDefault(){}})};
}
(async()=>{
  const a=setup('?service=api');const n=a.nodes;
  assert.equal(n['enquiry-service'].value,'api');
  n['enquiry-brief'].value='   ';a.submit();assert.equal(n['brief-preview'].hidden,true);
  n['enquiry-brief'].value='Привіт שלום <script> & ?#\nSecond line';n['enquiry-timing'].value='Next week & later';
  a.submit();
  const url=new URL(n['brief-email'].href);
  assert.equal(url.protocol,'mailto:');assert.equal(url.pathname,'sofia.museichuk@gmail.com');
  assert.equal(url.searchParams.get('subject'),'Project enquiry — API & integration');
  assert.ok(url.searchParams.get('body').includes(n['enquiry-brief'].value));
  assert.ok(url.searchParams.get('body').includes('Next week & later'));
  assert.equal(n['brief-preview'].hidden,false);assert.equal(n['brief-preview'].focused,true);
  assert.equal(n['brief-content'].textContent,url.searchParams.get('body'));
  await n['copy-brief'].events.click();assert.equal(a.copied(),n['brief-content'].textContent);
  n['project-enquiry'].events.input();assert.equal(n['brief-preview'].hidden,true);
  assert.equal(setup('?service=invalid').nodes['enquiry-service'].value,'');
  const b=setup('',true);b.nodes['enquiry-brief'].value='Task';await b.nodes['copy-brief'].events.click();
  assert.match(b.nodes['enquiry-status'].textContent,/manually/);
  assert.doesNotMatch(source,/\b(fetch|XMLHttpRequest|localStorage|sessionStorage)\b/);
  console.log('Contact: recipient, Unicode/encoding, validation, safe preview, focus, service selection, clipboard fallback and local-only flow PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
