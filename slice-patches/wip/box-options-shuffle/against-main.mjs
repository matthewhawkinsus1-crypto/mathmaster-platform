// NOT FOR AUDIT, NOT A CUT. See README.md beside this file.
// main's own mathPath.js beside the cut: ids, private grading and public copies.
// Run it beside two checkouts, ./main and ./cut.
import {createRequire} from 'node:module';import {readFileSync,readdirSync} from 'node:fs';import assert from 'node:assert/strict';
const R=createRequire(import.meta.url);const O=R('./main/functions/lib/mathPath.js'),N=R('./cut/functions/lib/mathPath.js');
const g=await import('./cut/functions/shared/pathQuestionGeneration.mjs');let n=0,same=0,moved=0,cross=0;
for(const d of ['pathQuestionBank','secureAssessments'])for(const f of readdirSync(`cut/functions/seeds/${d}`)){const p=JSON.parse(readFileSync(`cut/functions/seeds/${d}/${f}`));for(const doc of (Array.isArray(p)?p:p.documents||[])){if(!doc?.id)continue;
 for(const {template} of (g.hasPathVariants(doc)?g.effectivePathVariants(doc):[{template:doc}])){const a=(await O.instantiateQuestion(template,'x|1')).question,b=(await N.instantiateQuestion(template,'x|1')).question;if(!a){assert.equal(b,null);continue}
 const pa=await O.buildIssuePlan(a),pb=await N.buildIssuePlan(b);assert.deepEqual(pb,pa);n++;
 const sa=O.buildSanitizedQuestion(a,{questionInstanceId:'q',toolPayload:pa.toolPayload}),sb=N.buildSanitizedQuestion(b,{questionInstanceId:'q',toolPayload:pb.toolPayload});
 if(JSON.stringify(sa)===JSON.stringify(sb))same++;else{moved++;const k=q=>JSON.stringify({...q,responseFields:q.responseFields.map(r=>r.choices?{...r,choices:[...r.choices].sort((x,y)=>x.id<y.id?-1:1)}:r)});assert.equal(k(sa),k(sb));
  if(!pa.toolPayload)for(const r of sa.responseFields.filter(r=>r.choices))for(const c of r.choices){const w=async(m,p)=>(await m.gradePathToolResponse(p.privateGrading,{responses:{[r.id]:c.id}})).fieldResults.find(z=>z.id===r.id).isCorrect;assert.equal(await w(N,pb),await w(O,pa));cross++}}
 assert.deepEqual(N.buildSanitizedQuestion(a,{questionInstanceId:'q',toolPayload:pa.toolPayload}),sa)}}}
console.log({versions:n,publicCopyIdentical:same,publicCopyReorderedOnly:moved,answersOpenedByMainGradedByTheCut:cross});
