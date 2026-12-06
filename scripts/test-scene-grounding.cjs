const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('scene-grounding.js','utf8').replace('export function','function');
for(const kind of ['bench','desk'])for(const mobile of [false,true]){
 let top=300,width=mobile?260:300,height=kind==='bench'?width*1.5:width*1.5;
 const values={},surface={getBoundingClientRect:()=>({top:100,width:mobile?390:1440}),style:{setProperty:(k,v)=>values[k]=v},classList:{add:()=>{}}};
 const host={closest:()=>surface,getBoundingClientRect:()=>({top,width,height})};
 let resized,observed=0;const frames=[];
 const context={matchMedia:()=>({matches:mobile}),window:{addEventListener:(name,fn)=>{if(name==='resize')resized=fn;}},document:{},requestAnimationFrame:fn=>(frames.push(fn),frames.length),ResizeObserver:class{constructor(fn){this.fn=fn;}observe(){observed++;}}};
 context.window.ResizeObserver=context.ResizeObserver;vm.createContext(context);vm.runInContext(code,context);context.groundScene(host,kind);
 const before=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,parseFloat(v)]));
 assert.equal(observed,2);assert.ok(before['--ground-image-height']>0);assert.ok(before['--ground-image-y']<=.01);
 // A taller translated heading moves the floor by exactly the same distance.
 top+=150;resized();while(frames.length)frames.shift()();
 const after=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,parseFloat(v)]));
 const fraction=kind==='bench'?(mobile?.65:.74):(mobile?.64:.57);
 const floor=x=>fraction*x['--ground-image-height']+x['--ground-image-y'];
 assert.ok(Math.abs(floor(after)-floor(before)-150)<.02);
 assert.ok(Math.abs(after['--ground-scene-height']-before['--ground-scene-height']-150)<.02);
 for(const value of Object.values(after))assert.ok(Number.isFinite(value));
}
console.log('Ground registration: both furniture scenes, desktop/mobile, translated heading growth, finite geometry and resize PASS');
