// Plans weeks for made-up students with the real planner. Reads files only.
// node plan-weeks.mjs <coverage.json from count-skills.mjs>, with ROOT=<checkout>/
import { readFileSync } from 'node:fs'; const R=process.env.ROOT+'src/platform/';
const o=await import(R+'path/studentPathOptions.js'),w=await import(R+'path/weeklyPathPlan.js'),gl=await import(R+'path/weeklyPathGoal.js'),pr=await import(R+'profile/studentLearningProfile.js'),pn=await import(R+'path/studentPanel.js'),g=await import(R+'path/skillGraph.js'),c=await import(R+'path/recommendedCoverage.js');
const ch=await import(R+'path/weeklyPathChoice.js'); const cov=JSON.parse(readFileSync(process.argv[2]));
const now0=Date.parse('2027-01-20T16:00:00Z');
const prof=(code,e,n)=>({teksCode:code,mastery:{estimate:e},estimate:e,accumulator:{effectiveWeight:n},dimensions:{eligibleGradeLevelEvents:n,independentSuccesses:n>4?4:0,dokRepresented:[2,3]},lastSuccessfulAt:now0-20*864e5,status:e>=85?'Mastered':e>=70?'Secure':'Developing'});
let first=null;
for (const course of ['grade6','grade7','grade8','algebra1','algebra2']) {
 const codes=g.getSkillGraph(course).map(s=>g.teksCodeFromSkillId(s.skillId)); let weeks=0,badW=0,badS=0,slots=0,quick=0,stuck=0,stuckW=0; const seen={};
 for (let win=1;win<=8;win++) for (const [who,f] of [['new',()=>null],['half',(i)=>i<codes.length*win/8-3?[90,10]:null],['strong',(i)=>i<codes.length*win/8?[92,12]:null],['mixed',(i)=>i<codes.length*win/8?(i%3===0?[45,8]:[88,10]):null]]) for (const sessions of [4,6]) {
  const profiles={}; codes.forEach((k,i)=>{const v=f(i); if(v) profiles[k]=prof(k,...v);});
  const now=['algebra1','algebra2'].includes(course)?Date.parse('2026-08-20T16:00:00Z')+win*33*864e5:now0;
  const pacing={currentWindow:win,windowCount:8};
  const options=o.buildStudentPathOptions({student:{id:'made-up',gradesByAssignment:{},supportUsageByAssignment:{}},assignments:[],courseId:course,pacing,teacherOverrides:[],serverMasteryProfiles:profiles,nowValue:now});
  const profile=pr.buildStudentLearningProfile({courseId:course,masteryProfilesByTeks:profiles,evidenceEvents:[],retentionSchedules:{}});
  const config={sessions}; const plan=w.buildWeeklyPathPlan({options,courseId:course,profile,masteryProfilesByTeks:profiles,retentionSchedules:{},evidenceEvents:[],...gl.weeklyPlanClassInputs({config,honors:false}),coverage:cov[course],now});
  const goal=gl.buildWeeklyGoal({plan,config,honors:false,studentId:'made-up',courseId:course,now}); weeks++;
  const bad=(goal?.sessions||[]).filter(s=>!c.skillIsPractisable(cov[course],'teks:'+s.teksCode)); slots+=(goal?.sessions||[]).length; badS+=bad.length; const applied=ch.applyWeeklySlotChoices({goal,choices:{},isLaunchable:(t,x)=>c.skillIsPractisable(cov[course],'teks:'+t)}); const st=bad.filter(b=>{const a=applied.sessions.find(x=>x.slot===b.slot); return !((a?.choice?.options||a?.alternatives||[]).some(z=>c.skillIsPractisable(cov[course],'teks:'+z.teksCode)));}); stuck+=st.length; if(st.length)stuckW++; if(bad.length&&!globalThis.k){globalThis.k=1;console.log(JSON.stringify(applied.sessions.find(x=>x.slot===bad[0].slot)).slice(0,900));}
  if(bad.length){badW++; first??={course,win,who,sessions,bad:bad.map(b=>b.teksCode)};} bad.forEach(b=>seen[b.teksCode]=(seen[b.teksCode]||0)+1);
  const p=pn.curateStudentPanel(options),q=p?.best?.skillId||p?.strengthen?.skillId; if(q&&!c.skillIsPractisable(cov[course],q)) quick++;
 }
 console.log(course,'weeks',weeks,'slots',slots,'| weeks with a skill that cannot start',badW,'slots',badS,'no swap offered',stuck,'in weeks',stuckW,JSON.stringify(seen),'| quick practice points at one',quick);
}
console.log(JSON.stringify(first));
