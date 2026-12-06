import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const timers=new Map();let nextTimer=0;
const context=vm.createContext({console,localStorage:{getItem:()=>null,setItem:()=>{}},location:{hash:''},document:{addEventListener:()=>{},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null},window:{addEventListener:()=>{}},matchMedia:()=>({matches:true}),setInterval:f=>{timers.set(++nextTimer,f);return nextTimer},clearInterval:id=>timers.delete(id),Date});
for(const file of ['course.js','app.js','labs.js'])vm.runInContext(fs.readFileSync(''+file,'utf8'),context,{filename:file});
const data=vm.runInContext('JSON.stringify({units:COURSE,questions:allQuestions()})',context);
const {units,questions}=JSON.parse(data);
assert.equal(units.length,7);assert.equal(questions.length,129);assert.equal(new Set(questions.map(q=>q.id)).size,129);
for(const q of questions){assert.ok(['past','adapted','predicted'].includes(q.kind),q.id);assert.ok(q.ref);assert.equal(typeof q.numeric,'boolean');for(const lang of ['en','ar']){assert.ok(q.prompt[lang]);assert.ok(q.explanation[lang]);assert.equal(q.options[lang].length,4,q.id);assert.equal(new Set(q.options[lang]).size,4,q.id)}assert.ok(q.answer>=0&&q.answer<4,q.id)}
for(const lang of ['en','ar'])for(const unit of units)for(const tab of ['learn','examples','quiz',...(unit.id===7?['supplement']:[])]){const html=vm.runInContext(`state.lang='${lang}';unitPage({id:${unit.id},tab:'${tab}'})`,context);assert.ok(html.length>1000);assert.ok(!html.includes('undefined'),`${unit.id}/${tab}/${lang}`);assert.ok(!html.includes('<script'),`${unit.id}/${tab}/${lang}`)}
const coverage=JSON.parse(fs.readFileSync('sources/coverage.json','utf8'));
assert.equal(coverage.length,256);assert.deepEqual(coverage.map(x=>x.page),Array.from({length:256},(_,i)=>i+1));
const mock=[...questions.filter(q=>q.numeric).slice(0,10),...questions.filter(q=>!q.numeric).slice(0,30)];assert.equal(mock.length,40);assert.equal(mock.reduce((s,q)=>s+(q.numeric?2.5:1.5),0),70);
// Regression: loading an expired exam must not leave a repeating timer after submission.
vm.runInContext('render=()=>{clearInterval(timerId)};state.exam={start:Date.now()-121*60000,choices:{},ids:[],submitted:false};startTimer()',context);
assert.equal(vm.runInContext('state.exam.submitted',context),true);assert.equal(timers.size,0);
const audit=JSON.parse(fs.readFileSync('sources/exam-audit.json','utf8'));assert.equal(audit.items.length,80);
console.log('PASS: 7 units; 129 bilingual MCQs; 44 unit/tab/language renders; 256-page coverage; 80 exam items; mock scoring; expired-exam regression.');
