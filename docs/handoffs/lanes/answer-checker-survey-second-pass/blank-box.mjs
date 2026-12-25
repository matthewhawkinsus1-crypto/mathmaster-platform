import {W,mp,issued} from './blank-path.mjs';import {createRequire} from 'node:module';const require=createRequire(W+'/x.js');const I=p=>import(`${W}/${p}`);
const {typedBoxesOf,screenVerdict,serverVerdict}=await I('scripts/lib/gradingParityAudit/audit.mjs');const {realItems}=await I('scripts/lib/gradingParityAudit/realItems.mjs');
const {deliveredQuestionForGrading}=await I('functions/shared/serverGrading/deliveredQuestion.mjs');const {serverResponseIsBlank,gradeServerResponse}=await I('functions/shared/serverGrading/serverResponseGrading.mjs');
const {gradeMultiAnswerResponse,normalizeOrdinaryResponse}=await I('functions/shared/ordinaryResponseGrading.mjs');const {isChoiceAnswerField}=await I('functions/shared/answerUtils.mjs');
const {blankResponseMessage}=require('./functions/lib/blankResponse.js');
const EMPTY={empty:'',space:'  ',nbsp:'\u00a0',zwsp:'\u200b',thin:'\u2009',placeholder:'\\placeholder{}',braces:'{}',textTex:'\\text{}',dollars:'$$',texspace:'\\ ',texthin:'\\,',quad:'\\quad',mathrm:'\\mathrm{}',fracEmpty:'\\frac{}{}',fracPH:'\\frac{\\placeholder{}}{\\placeholder{}}',supEmpty:'^{}',nl:'\n'};
const REAL=['0','-3','−3','0.0','no solution','No solution','∅','\\varnothing','\\emptyset','{ }','none','DNE','\\left\\{\\right\\}','(0,0)','(0, 0)','x=0','-','i','∞','\\infty','false','null','undefined','NaN'];
const T={};const add=(k,ex)=>{T[k]??={n:0,ex};T[k].n++};let boxes=0,choices=0;
for(const it of realItems({seats:2}).items){const q=deliveredQuestionForGrading(it.question);
 if(q.type==='multiAnswer')for(const f of q.answerFields||[]){if(!isChoiceAnswerField(f)||f.answer==null)continue;choices++;
  const blankAll=Object.fromEntries(q.answerFields.map(g=>[g.id,'']));const v=f.answer;const g=gradeMultiAnswerResponse(q,{...blankAll,[f.id]:v});const r=JSON.parse(JSON.stringify(normalizeOrdinaryResponse({question:q,answerState:{parts:g.parts}})));const s=gradeServerResponse({question:q,response:r});
  if(serverResponseIsBlank({question:q,response:r,grading:s}))add('CHOICE right alone called blank '+JSON.stringify(v),it.id+'/'+f.id)}
 for(const b of typedBoxesOf(q)){boxes++;const one={...b,others:Object.fromEntries(Object.keys(b.others).map(k=>[k,'']))};
  const run=v=>{const sc=screenVerdict(q,one,v);const sv=serverVerdict(q,sc,one);const r=JSON.parse(JSON.stringify(normalizeOrdinaryResponse({question:q,answerState:{parts:sc.graded.parts}})));return{sc:sc.verdict,sv:sv.verdict,blank:serverResponseIsBlank({question:q,response:r,grading:sv.result})}};
  for(const v of [b.key,...b.accepted]){const o=run(v);if(o.blank)add('KEY alone called blank',it.id+'/'+b.id+' '+v)}
  for(const[n,v]of Object.entries(EMPTY)){const o=run(v);add(`empty ${n}: box ${o.sc}, server ${o.sv}, blank ${o.blank}`,it.id+'/'+b.id)}
  for(const v of REAL){const o=run(v);if(o.blank)add('MEANT called blank '+v,it.id+'/'+b.id);if(o.sc==='incomplete')add('MEANT incomplete '+v,it.id+'/'+b.id)}}}
let pf=0;for await(const{doc,plan}of issued(1)){const g=plan.privateGrading;if(!g.fields)continue;pf++;const pay=(fn)=>({responses:Object.fromEntries(g.fields.map((f,i)=>[f.id,fn(f,i)]))});
 const ask=async p=>blankResponseMessage(g,p,await mp.gradePathToolResponse(g,p));
 for(const f of g.fields){const p=pay(h=>h.id===f.id?f.expected:'');if(await ask(p))add('PATH key alone blank',doc.id+'/'+f.id+' '+f.expected)}
 for(const v of REAL)if(await ask(pay((f,i)=>i?'':v)))add('PATH meant blank '+v,doc.id);
 if(!g.fields.every(f=>f.inputProfile==='choice'))for(const[n,v]of Object.entries(EMPTY))add(`PATH empty ${n}: ${await ask(pay(()=>v))?'refused':'A TRY'}`,doc.id)}
console.log({boxes,choices,pf});for(const[k,v]of Object.entries(T).sort())console.log(v.n,k,'| e.g.',v.ex);process.exit(0)
