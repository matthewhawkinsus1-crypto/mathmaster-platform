import fs from 'node:fs';
const W=process.env.TREE.replace(/\/?$/,'/');
const S=await import(W+'scripts/lib/answerCheckerSurvey/sources.mjs');
const L=await import(W+'scripts/lib/answerCheckerSurvey/lessons.mjs');
const { wordsOf }=await import(W+'scripts/lib/answerCheckerSurvey/classify.mjs');
const { typedEntryNotice }=await import(W+'functions/shared/typedEntryGuard.mjs');
const { isChoiceAnswerField }=await import(W+'functions/shared/answerUtils.mjs');
const mathPath=(await import(W+'functions/lib/mathPath.js')).default;
const F=await import('./forms.mjs');
// What the My Math Path screen says before an entry is sent: held back, no try used.
const PE=await import(W+'src/platform/path/pathResponseEntry.js'); const AF=await import(W+'src/platform/interaction/useAnswerFormRules.js'); await AF.loadAnswerForms();
const out=process.argv[2]; const draws=Number(process.argv[3]||2);
const text=v=>String(v??'');
const lettersIn=(s)=>{const m=[...text(s).replace(/\\[a-zA-Z]+/g,' ').matchAll(/(?<![A-Za-z])([a-zA-Z])(?![A-Za-z])/g)].map(x=>x[1]).filter(c=>!'aAI'.includes(c)); return [...new Set(m)];};
export const formsFor=(key,profile,equivalence,words,label)=>{
  const ls=lettersIn(label).length===1?lettersIn(label):[lettersIn(words).includes('x')||!lettersIn(words).length?'x':lettersIn(words)[0]];
  const p=text(profile).toLowerCase(); const k=text(key).trim(); if(!k||/\{\{/.test(k))return {kind:'none',forms:[]};
  if(p==='orderedpair'||(/^\([^()]*,[^()]*\)$/.test(k)&&p!=='interval'))return {kind:'pair',forms:F.pairForms(k)};
  if(p==='interval'||(/^[[(].*(inf|∞).*[\])]$/i.test(k)))return {kind:'interval',forms:F.intervalForms(k,{letters:ls})};
  if(/^\\?\{[^|<>=]*\}$/.test(k)||p==='set'||p==='numericset'||equivalence==='numericSet')return {kind:'set',forms:F.setForms(k,{letters:ls})};
  if(F.readNumber(k)&&p!=='equation')return {kind:'number',forms:F.numberForms(k,{letters:ls})};
  if(['text','word','words'].includes(p)||/[A-Za-z]{5,}/.test(k.replace(/\\[a-zA-Z]+/g,'').replace(/sqrt|cbrt|infinity/g,'')))return {kind:'words',forms:[]};
  if(/[<>]|\\[lg]e|≤|≥/.test(k))return {kind:'inequality',forms:F.relationForms(k,{kind:'inequality'})};
  if(/=/.test(k))return {kind:'equation',forms:F.relationForms(k,{kind:'equation'})};
  const fn=(text(label).match(/([a-zA-Z])\s*\(\s*([a-z])\s*\)/)||[])[0]; return {kind:'expression',forms:F.relationForms(k,{kind:'expression',fn})};
};
const rows=[]; const counts={}; const inc=k=>counts[k]=(counts[k]||0)+1;
const asks=(w)=>({fraction:/fraction|\\frac\{a\}|p\/q|ratio/i.test(w),decimal:/decimal/i.test(w),round:(w.match(/(round|nearest|to (one|two|three|\d) (decimal )?places?|hundredth|tenth|thousandth|approximat|about how|estimate)[^.]{0,40}/i)||[])[0]||null,exact:/exact|simplest|lowest terms|simplif/i.test(w),percent:/percent|%/.test(w),money:/\$|dollar|cost|price|\\\$/i.test(w.replace(/\$[^$]*\$/g,' ')),mixed:/mixed number/i.test(w),name:/\bvalue of|solve/i.test(w)});
for(const gen of [S.pathItems({draws}),S.secureItems({draws:1})]) for(const item of gen){
  const q=item.question; if(!q){inc('fail');continue;} const fields=q.responseFields||[]; if(!fields.length)continue;
  const plan=await mathPath.buildIssuePlan(q); if(!plan?.issuable){inc('not issuable');continue;}
  const grading={...plan}.privateGrading; const shown=mathPath.buildSanitizedQuestion({...mathPath.buildSanitizedQuestion(q,{questionInstanceId:'qi',attemptsAllowed:3,toolPayload:plan.toolPayload}),privateGrading:grading},{questionInstanceId:'qi',attemptsAllowed:3,issued:true}).responseFields; inc(item.surface+' questions');
  for(const [i,f] of fields.entries()){ const key=f.expected??f.answer; const g=grading.fields?.[i]; if(!g){inc('no graded field');continue;}
    if(isChoiceAnswerField(f)||f.type==='choice'||f.inputProfile==='choice'||(Array.isArray(f.choices)&&f.choices.length)){inc('choice field');continue;}
    const words=wordsOf(q,f); const {kind,forms}=formsFor(key,f.inputProfile||f.type,f.equivalence||g.equivalence,words,f.label); inc(`${item.surface} ${kind}`); if(!forms.length)inc(`${item.surface} ${kind} noforms`);
    for(const x of forms){ const r=await mathPath.gradePathToolResponse(grading,{responses:{[g.id]:x.value}}); const ok=Boolean(r.fieldResults?.find(e=>e.id===g.id)?.isCorrect);
      const notice=(item.surface==='path'?PE.pathEntryProblem(shown?.[i]||f,x.value):typedEntryNotice(x.value,{keys:[text(key)]}))||null;
      rows.push({surface:item.surface,course:item.course,family:item.family,variant:item.variant,draw:item.draw,field:g.id,label:text(f.label),kind,profile:f.inputProfile||f.type||'',equivalence:f.equivalence||'',answerForm:f.answerForm||'',key:text(key),tol:f.numericTolerance??f.tolerance??null,accepted:(f.accepted||f.acceptedAnswers||[]).map(text),form:x.form,cls:x.cls,value:x.value,ok,notice,asks:asks(words),prompt:text(q.prompt).slice(0,500),one:fields.length===1});}
  }}
const {items}=await S.lessonItems({seats:draws});
for(const item of items){ const q=L.deliveredQuestionForGrading(item.question); for(const box of L.typedBoxesOf(q)){ const f=box.field; const words=wordsOf(q,f); const {kind,forms}=formsFor(box.key,f.inputProfile||f.type||f.inputMode,f.equivalence,words,f.label); inc(`lesson ${kind}`); if(!forms.length)inc(`lesson ${kind} noforms`);
  for(const x of forms){ let sc,sv; try{sc=L.screenVerdict(q,box,x.value);sv=L.serverVerdict(q,sc,box);}catch(e){inc('error');continue;} rows.push({surface:'lesson',course:item.course,lesson:item.source,family:item.family,variant:0,draw:item.draw,field:box.id,label:text(f.label||f.prompt),kind,profile:f.inputProfile||f.type||f.inputMode||'',equivalence:f.equivalence||'',answerForm:f.answerForm||'',key:box.key,tol:f.numericTolerance??f.tolerance??null,accepted:box.accepted,form:x.form,cls:x.cls,value:x.value,ok:sv.verdict==='right',server:sv.verdict,screen:sc.verdict,notice:sc.why||null,asks:asks(words),prompt:text(q.prompt||q.question||q.stem).slice(0,500),one:(q.answerFields||[]).length===1}); } }}
fs.writeFileSync(out,rows.map(r=>JSON.stringify(r)).join('\n')); console.log(rows.length,JSON.stringify(counts,null,0));
