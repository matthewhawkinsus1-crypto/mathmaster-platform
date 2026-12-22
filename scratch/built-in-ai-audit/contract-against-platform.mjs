// AUDIT SCRIPT (docs/handoffs/lanes/built-in-ai-audit.md). Reads the product, changes nothing, calls no AI.
import fs from 'node:fs';
const R=new URL('../../',import.meta.url).href;
const S=process.argv[2];
const {TOOL_CATALOG_IDS,TOOL_CATALOG}=await import(R+'src/tools/toolCatalog.js');
const {QUESTION_TYPE_CATALOG}=await import(R+'src/platform/contract/questionTypeCatalog.js');
const {SUPPORTED_QUESTION_TYPES}=await import(R+'src/assignmentBlueprint.js');
const {AUTHORING_INTENT_V5_ACTIONS:A}=await import(R+'src/platform/contract/authoringIntentV5.js');
const {compileAuthoringIntentV5}=await import(R+'src/platform/contract/authoringIntentV5.js');
const text=['algebra1','algebra2','grade6','grade7','grade8'].map(c=>fs.readFileSync(`${S}/contract-${c}.txt`,'utf8'));
const T=text[1];
console.log('tools',TOOL_CATALOG_IDS.length,'types',SUPPORTED_QUESTION_TYPES.length,'catalog types',Object.keys(QUESTION_TYPE_CATALOG).length,'actions',A.length);
const has=(w)=>new RegExp(`(?<![A-Za-z0-9])${w}(?![A-Za-z0-9])`).test(T);
console.log('tool ids named in text:',TOOL_CATALOG_IDS.filter(has).join(', '));
console.log('tool ids NOT named:',TOOL_CATALOG_IDS.filter(t=>!has(t)).join(', '));
console.log('types not named:',SUPPORTED_QUESTION_TYPES.filter(t=>!has(t)).join(', '));
console.log('supported types:',SUPPORTED_QUESTION_TYPES.join(', '));
console.log('missing in type catalog:',SUPPORTED_QUESTION_TYPES.filter(t=>!QUESTION_TYPE_CATALOG[t]).join(', '));
const listLine=T.split('\n').find(l=>l.startsWith('solveEquation, '));
const rest=T.replace(listLine,'');
const only=A.filter(a=>!new RegExp(`(?<![A-Za-z0-9])${a}(?![A-Za-z0-9])`).test(rest));
console.log('actions named only in the list',only.length,only.join(', '));
// JSON examples
const ex=[...T.matchAll(/```json\n([\s\S]*?)```/g)].map(m=>m[1]);
console.log('actions in a worked JSON example:',A.filter(a=>ex.some(e=>e.includes(`"${a}"`))).join(', '));
const core=fs.readFileSync(new URL(R+'src/platform/contract/authoringIntentV5Core.js'),'utf8');
const alias=new Set([...core.slice(core.indexOf('ACTION_ALIASES = '),core.indexOf('Which Matrix Lab view')).matchAll(/: '([A-Za-z0-9]+)'/g)].map(m=>m[1]));
console.log('compiler accepts, not listed:',[...alias].filter(a=>!A.includes(a)).join(', '));
const m=core.match(/\['example','scaffold'[^\]]*\]/)[0];
const keys=[...m.matchAll(/'([^']+)'/g)].map(x=>x[1]);
console.log('common keys carried',keys.length,'\n in contract:',keys.filter(has).join(', '),'\n NOT:',keys.filter(k=>!has(k)).join(', '));
for(const k of ['lessonSupports','referenceCards','examples','followThrough','checkpoint','attemptPolicy','unlimited','calculatorPolicy','guidedNotes','misconceptions','translations','directionSteps','referenceSheet','hints','solutionReview','graphingCalculator','calculator','STAAR','squareRoot','supportsSolutionReview','presentation','lineReadout','partialCredit','variants','generator','parameters'])console.log(k,has(k));
// minimal compile per action
const min={};
for(const a of A){try{const r=compileAuthoringIntentV5({schemaVersion:5,assignment:{title:'t',courseId:'algebra2',instructionalPurpose:'lesson',gradingPurpose:'classwork'},sections:[{role:'classwork',title:'C',questions:[{prompt:'Do the task.',standard:'A2.2A',studentActions:[a]}]}]});min[a]='-> '+r.package.sections[0].questions[0].type}catch(e){min[a]='ERR '+e.message.replace(/\s+/g,' ').slice(0,230)}}
fs.writeFileSync(`${S}/min.json`,JSON.stringify(min,null,1));
for(const [k,v] of Object.entries(min))console.log(k,v);
