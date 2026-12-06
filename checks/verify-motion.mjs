import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
for(const mode of ['native','fallback','reduced','skipped']){
 let updates=0,removed=false;const classes=new Set(),button={getBoundingClientRect:()=>({left:60,top:30,width:40,height:40}),setAttribute(){},focus(){}};
 const root={dataset:{theme:'dark'},classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x)},animate:(frames,opts)=>{assert.ok(frames.clipPath[1].includes('circle('));assert.equal(opts.pseudoElement,'::view-transition-new(root)');return {finished:Promise.resolve()}}};
 const curtain={style:{},remove(){removed=true},animate:()=>({finished:Promise.resolve()})};
 const document={documentElement:root,querySelector:()=>({content:''}),body:{append(){}},createElement:()=>curtain};
 if(mode==='native'||mode==='skipped')document.startViewTransition=apply=>{const done=Promise.resolve().then(apply);return{ready:mode==='skipped'?done.then(()=>{throw Error('skip')}):done,finished:done,updateCallbackDone:done,skipTransition(){}}};
 const c=vm.createContext({document,innerWidth:800,innerHeight:600,scrollY:100,$$:()=>[],$:()=>button,state:{lang:'ar',theme:'dark'},save:()=>updates++,icon:()=>'',tr:a=>a,getComputedStyle:()=>({getPropertyValue:()=>'#fff'}),matchMedia:()=>({matches:mode==='reduced'}),window:{gsap:null},animatePage(){},Promise,Math});
 vm.runInContext(fs.readFileSync('motion.js','utf8'),c);await vm.runInContext("switchAppearance('theme',$(null))",c);
 assert.equal(c.state.theme,'light',mode);assert.equal(updates,1,mode);assert.equal(classes.size,0,mode);if(mode==='fallback')assert.ok(removed);
}
console.log('PASS: native reveal, fallback, reduced motion, skipped transition; exactly one update and complete cleanup.');
