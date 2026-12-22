// AUDIT SCRIPT (docs/handoffs/lanes/built-in-ai-audit.md). Reads the product, changes nothing, calls no AI.
const R=new URL('../../',import.meta.url).href;
const {AUTHORING_INTENT_V5_ACTIONS:A,compileAuthoringIntentV5}=await import(R+'src/platform/contract/authoringIntentV5.js');
const {buildAssignmentV5PreflightModel}=await import(R+'src/platform/preflight/assignmentV5PreflightModel.js');
let silent=[],blocked=[],refused=[];
for(const a of A){let r;try{r=compileAuthoringIntentV5({schemaVersion:5,assignment:{title:'t',courseId:'algebra2',instructionalPurpose:'lesson',gradingPurpose:'classwork'},sections:[{role:'classwork',title:'C',questions:[{prompt:'Work the problem x^2 + 5x + 6.',standard:'A2.2A',dok:2,difficultyBand:2,studentActions:[a]}]}]});}catch(e){refused.push(a);continue}
 const q=r.package.sections[0].questions[0];const m=buildAssignmentV5PreflightModel(r.package);
 const own=Object.fromEntries(Object.entries(q).filter(([k])=>!['prompt','standard','dok','difficultyBand','studentActions','questionWeight','questionWeightBasis','activityRole','alignments','primaryStandard','questionId','sectionId'].includes(k)));
 (m.errors.length?blocked:silent).push(a+' -> '+q.type+(m.errors.length?' :: '+m.errors[0].slice(0,170):' :: warn='+((m.warnings||[]).length)+' :: '+JSON.stringify(own).slice(0,200)));
}
console.log('REFUSED BY COMPILER',refused.length,refused.join(', '));console.log('BLOCKED BY PREFLIGHT',blocked.length);blocked.forEach(x=>console.log(' ',x));console.log('PASSES WITH NO DATA',silent.length);silent.forEach(x=>console.log(' ',x));
