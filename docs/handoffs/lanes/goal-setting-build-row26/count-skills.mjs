// Counts the skills My Math Path cannot start, from the seeded bank, with the server's own code. Reads files only.
// node count-skills.mjs functions/shared/texasStandards.mjs <coverage.json>, with ROOT=<checkout with node_modules>/
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const R=process.env.ROOT; const req=createRequire(R+'functions/index.js');
const mp=req('./lib/mathPath.js'); const cov=await import(R+'functions/shared/pathCoverage.mjs'); const g=await import(R+'functions/shared/pathSkillGraph.mjs');
const reg=await import(R+process.argv[2]);
const D=R+'functions/seeds/pathQuestionBank/'; const items=[];
for(const f of readdirSync(D).filter(n=>n.endsWith('_seed.json'))){const j=JSON.parse(readFileSync(D+f)); items.push(...(j.documents||j.items||j.questions||[]));}
const course=items.filter(i=>String(i?.assessmentContext?.framework||'course')==='course'); console.log('bank',items.length,'course',course.length,'inactive',course.filter(i=>i.active===false).length);
const plans={}; for(const i of course) plans[i.id]=await mp.buildTemplateIssuePlan(i).catch(e=>({issuable:false,reason:e.message}));
console.log('not issuable',Object.entries(plans).filter(([,p])=>!p.issuable).length);
const out={}; let rec=0,bad=0;
for(const c of ['grade6','grade7','grade8','algebra1','algebra2']){
 const w=reg.getTexasStandardsForCourse(c).filter(s=>s.classification!=='process').map(s=>s.code);
 const ix=cov.buildCoverageIndex({courseId:c,wheelTeks:w,bankItems:course,plans,generatedAt:1}); out[c]=ix;
 const short=Object.values(ix.skills).filter(r=>!r.studentReady); const graph=g.getSkillGraph(c).map(s=>g.teksCodeFromSkillId(s.skillId)||s.skillId);
 const recBad=graph.filter(k=>!cov.isSkillLaunchable(ix,k)); rec+=graph.length; bad+=recBad.length;
 const n=Object.values(ix.skills).map(r=>r.issuableCount).sort((a,b)=>a-b);
 console.log(c,'standards',w.length,'below five:',short.map(r=>r.displayCode+':'+r.issuableCount).join(' ')||'none','| fewest',n[0],'| recommendable skills',graph.length,'cannot start:',recBad.join(' ')||'none');
}
console.log('TOTAL recommendable',rec,'cannot start',bad); writeFileSync(process.argv[3],JSON.stringify(out));
