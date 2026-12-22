// AUDIT SCRIPT (docs/handoffs/lanes/built-in-ai-audit.md). Reads the product, changes nothing, calls no AI.
import fs from 'node:fs';
const S=process.argv[2]; const R=new URL('../../',import.meta.url).href;
const c=await import(R+'src/platform/contract/authoringContract.js');
const p=await import(R+'src/components/teacher/assignmentCreatorPlan.js');
const g=new Date('2026-12-22T00:00:00Z');
for(const id of ['algebra1','algebra2','geometry','precalculus','grade6','grade7','grade8',null]){
 let t; try{t=c.buildAuthoringContract({courseId:id,generatedAt:g});}catch(e){t='ERR '+e.message}
 fs.writeFileSync(`${S}/contract-${id}.txt`,t);
 let r;try{r=p.buildAssignmentCreatorRequest({courseId:id,topic:'x',generatedAt:g},{generatedAt:g})}catch(e){r='ERR '+e.message}
 fs.writeFileSync(`${S}/request-${id}.txt`,r);
 console.log(id,t.length,r.length);
}
for(const [k,s] of Object.entries(c.CONTRACT_SLICES)) console.log(k,c.buildContractSlice({sections:s,courseId:'algebra1'}).length);
console.log(c.authoringContractSections({courseId:'algebra1'}).map(s=>JSON.stringify([s.title||String(s).split('\n')[0],(s.text||s.body||String(s)).length])).join('\n'));
