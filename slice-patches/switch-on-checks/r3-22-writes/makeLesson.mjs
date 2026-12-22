const wt = process.env.WT;
import { readFileSync, writeFileSync } from 'node:fs';
const { compileTeacherImport } = await import(`${wt}/scripts/check-teacher-import.mjs`);
const { buildAssignmentV5PreflightModel } = await import(`${wt}/src/platform/preflight/assignmentV5PreflightModel.js`);
const c = compileTeacherImport(readFileSync(`${wt}/teacher-import-jsons/algebra1-dol3/Algebra1_DOL3_Review.json`,'utf8'));
const v5=structuredClone(c.model.assignmentV5);
const s=v5.sections.find(x=>x.role==='classwork')||v5.sections[0];
const like=s.questions[0];
s.questions.push({questionId:'q_lab_switchcheck1',activityRole:s.role,type:'modelingLab',prompt:'Model the savings plan and justify your choice.',dok:3,standards:like.standards,
 labDefinition:{labId:'lab-switch-check',title:'Savings lab',labType:'optimization',dokLevel:3,scenarioDescription:'Choose a weekly deposit.',guidingQuestion:'Which deposit reaches the goal?',parameters:[{id:'d',label:'Deposit',min:1,max:20,step:1,defaultValue:5}],constraints:[],evaluation:{objectiveExpression:'10*d',targetValue:100,targetTolerance:5,targetParameters:{d:10}}}});
const m=buildAssignmentV5PreflightModel(v5);
if (!m.isValid) { console.error(m.errors); process.exit(1); }
writeFileSync(process.argv[2],JSON.stringify(m.assignmentV5||v5));
