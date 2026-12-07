import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const elements=new Map();const element=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',disabled:false});return elements.get(id)};
const c=vm.createContext({console,Math,document:{addEventListener(){},querySelector:s=>element(s),querySelectorAll:()=>[]},window:{addEventListener(){}},localStorage:{getItem:()=>null},location:{hash:''}});
for(const f of ['course.js','training-data.js','app.js','labs.js','training-labs.js'])vm.runInContext(fs.readFileSync(''+f,'utf8'),c);
const data=JSON.parse(vm.runInContext('JSON.stringify({units:COURSE,traces:TRAINING_DATA,qs:allQuestions()})',c));
const {units,traces,qs}=data;assert.equal(units.length,9);assert.equal(qs.length,177);
assert.equal(units.slice(7).reduce((n,u)=>n+u.questions.length,0),58);
assert.equal(units.slice(7).flatMap(u=>u.questions).filter(q=>!q.id.startsWith('supp-')).length,48);
for(const u of units.slice(7)){assert.equal(u.sourceFile,'ART-SOM.pdf');assert.equal(u.topics.length,9);assert.equal(u.examples.length,4);for(const q of u.questions){assert.ok(!/[\u0600-\u06ff]/.test(q.prompt.en),q.id);if(!q.id.startsWith('supp-')){assert.deepEqual(q.options.ar,q.options.en);assert.equal(q.prompt.ar,q.prompt.en);}assert.ok(/[\u0600-\u06ff]/.test(q.explanation.ar))}}
const coverage=JSON.parse(fs.readFileSync('sources/coverage.json'));assert.deepEqual(coverage.filter(x=>x.source==='ART-SOM.pdf').map(x=>x.page),Array.from({length:56},(_,i)=>i+1));
for(let n=0;n<20;n++){const exam=JSON.parse(vm.runInContext('JSON.stringify(selectExamQuestions())',c));assert.equal(exam.length,40);assert.equal(new Set(exam.map(q=>q.id)).size,40);assert.equal(exam.filter(q=>q.numeric).length,10);assert.equal(new Set(exam.filter(q=>!q.numeric).map(q=>q.unit)).size,9)}
const close=(a,b)=>{if(Array.isArray(a)){assert.equal(a.length,b.length);a.forEach((x,i)=>close(x,b[i]))}else assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`)};
let T=[Array(7).fill(1)],B=[Array(7).fill(1/8)];
for(const step of traces.art){const x=traces.artInputs[step.sample-1],scores=B.map(b=>b.reduce((s,v,i)=>s+v*x[i],0));close(scores,step.scores);const order=scores.map((v,j)=>({v,j})).sort((a,b)=>b.v-a.v||a.j-b.j);let winner=-1;const trials=[];
 for(const {v,j}of order){const intersection=x.map((v,i)=>v*T[j][i]),match=intersection.reduce((a,b)=>a+b,0)/x.reduce((a,b)=>a+b,0);trials.push({j:j+1,score:v,match,accepted:match>=.7});if(match>=.7){winner=j;break}}
 assert.equal(trials.length,step.trials.length);trials.forEach((t,i)=>{assert.equal(t.j,step.trials[i].j);assert.equal(t.accepted,step.trials[i].accepted);close(t.match,step.trials[i].match)});
 if(winner<0){winner=T.length;T.push([...x]);B.push([]);assert.ok(step.created)}else T[winner]=x.map((v,i)=>v*T[winner][i]);B[winner]=T[winner].map(v=>v/(.5+T[winner].reduce((a,b)=>a+b,0)));assert.equal(winner+1,step.winner);close(T,step.templates);close(B,step.bottom)
}
assert.deepEqual(traces.art.slice(0,5).map(x=>x.winner),[1,2,2,2,3]);assert.deepEqual(traces.art[7].trials.map(x=>[x.j,x.accepted]),[[2,false],[3,true]]);assert.deepEqual(T,[[1,1,0,0,0,0,1],[0,0,0,1,1,1,0],[1,0,0,1,1,1,0]]);
let W=[[.2,.7,.3],[.1,.1,.9],[1,1,1]];const pos=[1,0,2];
for(const step of traces.som){const x=traces.somInputs[step.sample-1],distances=W.map(w=>w.reduce((s,v,i)=>s+(v-x[i])**2,0)),winner=distances.indexOf(Math.min(...distances)),eta=step.t<=6?.5:step.t<=12?.25:.1,D=step.t<=6?1:0,changed=W.map((_,i)=>i).filter(i=>Math.abs(pos[i]-pos[winner])<=D);close(distances,step.distances);assert.equal(winner,step.winner);assert.equal(eta,step.eta);assert.equal(D,step.D);assert.deepEqual(changed,step.changed);W=W.map((w,i)=>changed.includes(i)?w.map((v,j)=>v+eta*(x[j]-v)):w);close(W,step.weights)}
assert.deepEqual(traces.som.map(z=>'ABC'[z.winner]).join(''),'CBABACCB CBBACBCBBA'.replaceAll(' ',''));
assert.deepEqual(traces.som[14].weights.map(w=>w.map(v=>+v.toFixed(2))),[[.83,.77,.81],[.47,.23,.30],[.61,.95,1.34]]);
// Exercise every walkthrough state in both UI languages, including reset/back.
vm.runInContext('pulse=()=>{}',c);
for(const lang of ['ar','en'])for(const [name,max]of [['artTrainingLab',15],['somTrainingLab',18]]){vm.runInContext(`state.lang='${lang}';${name}()`,c);for(let t=0;t<max;t++){element('#train-next').onclick();assert.ok(element('#lab-display').innerHTML.includes('t = '+(t+1)));assert.ok(!element('#lab-display').innerHTML.includes('undefined'))}assert.equal(element('#train-next').disabled,true);element('#train-prev').onclick();assert.equal(vm.runInContext('labState.step',c),max-1);element('#train-reset').onclick();assert.equal(vm.runInContext('labState.step',c),0)}
console.log('PASS: all ART/SOM source computations independently reproduced; 56 new pages; 48 new English MCQs; 9-unit mock sampling; 70 bilingual training states and controls.');
