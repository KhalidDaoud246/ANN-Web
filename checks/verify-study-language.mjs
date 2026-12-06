import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const c=vm.createContext({console,document:{addEventListener(){},querySelector(){},querySelectorAll(){return[]}},window:{addEventListener(){}},localStorage:{getItem(){return null}},location:{hash:''}});
for(const f of ['course.js','app.js','labs.js'])vm.runInContext(fs.readFileSync(''+f,'utf8'),c);
const questions=JSON.parse(vm.runInContext('JSON.stringify(allQuestions())',c));
for(const lang of ['ar','en']){
 vm.runInContext(`state.lang='${lang}'`,c);
 for(const q of questions){
  c.testQuestion=q;
  for(const mode of ['practice','exam']){
   vm.runInContext(`state.exam={choices:{},submitted:false}`,c);
   const html=vm.runInContext(`questionCard(testQuestion,0,${mode==='exam'})`,c);
   assert.equal(html.match(/<h3>([\s\S]*?)<\/h3>/)[1],q.prompt.en,q.id);
   assert.ok(html.includes('lang="en" dir="ltr"'),q.id);
   q.options.en.forEach(o=>assert.ok(html.includes(`<span>${o}</span>`),q.id));
  }
 }
}
vm.runInContext("state.lang='ar';state.answers[testQuestion.id]={selection:testQuestion.answer,checked:true,correct:true}",c);
assert.ok(vm.runInContext('questionCard(testQuestion,0)',c).includes('lang="ar" dir="rtl" class="answer-box'));
assert.ok(vm.runInContext('studyTitle(COURSE[3].title)',c).includes('Adaline'));
assert.ok(vm.runInContext('studyExample(COURSE[4].examples[0])',c).includes('Inputs are (0.35,0.9)'));
assert.ok(vm.runInContext('studyExample(COURSE[4].examples[0])',c).includes('lang="ar" dir="rtl"'));
console.log('PASS: 516 practice/exam renders use English prompts and choices; Arabic answer explanations; bilingual headings and worked examples.');
