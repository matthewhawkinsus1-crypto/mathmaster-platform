import { recordQuestionStep, recordQuestionAttempt, normalizeQuestionRecord } from './src/attemptPolicy.js';
import { teksDashboardStudents } from './src/platform/mastery/teksDashboardStudents.js';
import { profilesWithExamStyleTransfer as f } from './src/platform/mastery/examStyleTransfer.js';
let sp={};try{sp=await import('./functions/shared/gradeEntryStorage.mjs')}catch(e){console.log(e.message)}
const NOW=Date.parse('2026-12-16T17:00:00Z');
const step=(r,earned=1)=>recordQuestionStep({record:r,occurredAt:NOW,maximumAttempts:3,stepGrade:{earned,possible:1,productive:!!earned,accepted:!!earned,expectedTotalPoints:3,equationBefore:'a',equationAfter:'b'}}).record;
const one=step(null),wrong=step(null,0),two=step(one);
const shapes={one,two,wrong,submitted:recordQuestionAttempt({record:two,isCorrect:true,occurredAt:NOW}).record,missed:recordQuestionAttempt({record:one,isCorrect:false,occurredAt:NOW}).record,
 summary:sp.splitQuestionRecord?.(one).summary, bareAttempted:{status:'attempted'}, attempted0:{status:'attempted',totalAttempts:0}, attempted0c:{status:'attempted',totalAttempts:0,attemptCount:0,partialCredit:33}, drafted:{status:'attempted',totalAttempts:0,attemptCount:0,stepGrades:[{step:1}],stepCreditVersion:1}, legacy:{status:'attempted',attemptCount:1}, correct0:{status:'correct'}, expired0:{status:'expired',totalAttempts:0}};
const q={questionId:'e',type:'stepAlgebra',prompt:'x',dok:2,alignments:[{framework:'teks',code:'A.5A',role:'primary'}],assessmentContext:{framework:'digitalSAT',examStyle:true}};
const run=(s)=>JSON.stringify(f({students:s,assignments:[{id:'l',questions:[q]}]}).s1?.ccmrTransfer||null);
for(const[n,r]of Object.entries(shapes)){if(!r)continue;const s=[{id:'s1',gradesByAssignment:{l:{0:r}}}];const a=run(s),b=run(teksDashboardStudents(s));const z=normalizeQuestionRecord(r);console.log(n.padEnd(14),[z.status,z.totalAttempts,z.attemptCount].join('/').padEnd(18),'as given',a,'| through TEKS copy',b,a===b?'':'  <<< DIFFER')}
