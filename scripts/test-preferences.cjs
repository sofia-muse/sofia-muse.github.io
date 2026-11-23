const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../preferences.js'),'utf8');
function load(consent,query=''){
 const data=new Map([['sofia-theme','night'],['sofia-motion-paused','true'],['sofia-accessibility',JSON.stringify({size:'larger',contrast:true})]]);
 const names=new Set();const root={dataset:{},style:{},classList:{add:n=>names.add(n),contains:n=>names.has(n)}};
 const window={location:{search:query},dispatchEvent(){},matchMedia:()=>({matches:false})};
 const document={cookie:consent===undefined?'':`sofia_portfolio_consent=${encodeURIComponent(JSON.stringify(consent))}`,documentElement:root,querySelector:()=>null};
 vm.runInNewContext(source,{window,document,URLSearchParams,Event:class{},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}});
 return {window,root,data,names};
}
for(const consent of [undefined,{version:1,preferences:false},{version:9,preferences:true}]){
 const a=load(consent,'?theme=night');assert.equal(a.root.dataset.theme,'night');assert.equal(a.data.size,0);
 a.window.portfolioStorage.set('sofia-theme','day');assert.equal(a.data.size,0);
}
const b=load({version:1,preferences:true});assert.equal(b.root.dataset.theme,'night');assert.equal(b.root.dataset.textSize,'larger');assert.ok(b.names.has('motion-paused'));assert.ok(b.names.has('a11y-contrast'));
b.window.portfolioTheme.choose('day');assert.equal(b.data.get('sofia-theme'),'day');
const c=load({version:1,preferences:true},'?theme=day');assert.equal(c.root.dataset.theme,'day');
console.log('Preferences: opt-in storage, withdrawal cleanup, theme navigation, restored accessibility and motion pause PASS');
