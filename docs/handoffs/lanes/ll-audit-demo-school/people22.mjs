// node people22.mjs <checkout> <iso...>: prints what a visitor would read of families, questions, points; and looks for contradictions
process.env.TZ='America/Chicago';
const [root,...dates]=process.argv.slice(2);
const {makePreviewSchool}=await import(`${root}/tests/browser/teacherWorkflow/demoWork/school.mjs`);
const {FREE}=await import(`${root}/tests/browser/teacherWorkflow/demoWork/plan.js`);
const day=(v)=>new Date(v).toLocaleDateString('en-CA'); const t=(v)=>new Date(v?.__ts??v).toLocaleString('sv');
for (const d of dates) { const now=Date.parse(d);
 try {
 const {school}=await makePreviewSchool({now}); const all=(n)=>Object.entries(school).filter(([k])=>k.startsWith(n+'/')&&k.split('/').length===2).map(([k,v])=>({id:k.split('/')[1],...v}));
 const st=new Map(all('grades').map(s=>[s.id,s])); const nm=(id)=>{const s=st.get(id);return `${s.firstName} ${s.lastName} ${id} ${s.classId}${FREE.includes(id)?' FREE':''}`};
 const share=(s)=>{const m=Object.values(s.gradesByAssignment||{}).flatMap(x=>Object.values(x));return (100*m.filter(q=>q.status==='correct').length/m.length).toFixed(0)+'% of '+m.length};
 console.log('=====',d);
 const ev=all('studentSupportEvents'); const att=new Map(ev.filter(e=>e.kind==='liveAttendance').map(e=>[e.studentId+' '+e.evidence.dateKey,e.evidence.attendanceMark]));
 for(const c of all('parentContactLogs')) console.log(c.recordType,c.category||'',nm(c.studentId),share(st.get(c.studentId)),t(c.occurredAt),'follow',c.followUpDate||'-',c.outcome||'','| att',att.get(c.studentId+' '+day(c.occurredAt))||'');
 for(const q of all('askTeacherQuestions')){const m=st.get(q.studentId).gradesByAssignment[q.assignmentId][q.questionIndex];console.log('Q',nm(q.studentId),q.assignmentTitle,q.questionLabel,m.status,t(q.createdAt),q.status,t(q.answeredAt||0),q.text);}
 for(const p of all('classPointTransactions')) console.log('P',nm(p.studentId),p.amount,p.reasonCode||p.type||p.kind,t(p.createdAt),att.get(p.studentId+' '+day(p.createdAt))||'');
 for(const p of all('classRewardRequests')) console.log('R',nm(p.studentId),p.label||p.itemId,p.cost,p.status,t(p.requestedAt),p.resolvedAt?t(p.resolvedAt):'', att.get(p.studentId+' '+day(p.requestedAt))||'');
 const c={};for(const e of ev.filter(e=>e.kind==='liveAttendance')){const k=e.evidence.dateKey;c[k]??={};c[k][e.evidence.attendanceMark]=(c[k][e.evidence.attendanceMark]||0)+1}console.log(JSON.stringify(c));
 // absent, yet anything dated that day anywhere in the school
 for(const [k,m] of att) if(m==='absent'){const [id,dk]=k.split(' ');for(const [p,v] of Object.entries(school)){ if(!(p.includes(`/${id}/`)||v?.studentId===id)||p.startsWith('studentSupportEvents/')||p.startsWith('parentContactLogs/'))continue; const s=JSON.stringify(v); for(const f of s.matchAll(/"(\w+)":("20\d\d-\d\d-\d\dT[^"]+"|1[67]\d{11})/g)){const ms=Date.parse(f[2].replaceAll('"',''))||Number(f[2]); if(day(ms)===dk&&!/open|due|publish|start|close/i.test(f[1]))console.log('  ABSENT BUT',nm(id),dk,p.replace(id,'#').slice(0,90),f[1],t(ms));}}}
 for(const e of Object.entries(school).filter(([,v])=>v?.type==='tardy'))console.log('TARDY',e[0],nm(e[1].studentId),JSON.stringify(e[1]).slice(0,200));
 console.log('late before today',[...att].filter(([k,m])=>m==='late').map(([k])=>k).join('; '));
 console.log('PLAN',Object.keys(school).filter(k=>/support/i.test(k)&&!k.startsWith('studentSupportEvents')).slice(0,6).join(' '));
 console.log('future',Object.entries(school).filter(([p,v])=>/^(parentContactLogs|askTeacher|classPoint|classReward|studentSupportEvents)/.test(p)&&[...JSON.stringify(v).matchAll(/"(createdAt|requestedAt|resolvedAt|occurredAt|answeredAt)":"?([^",]+)/g)].some(m=>Date.parse(m[2])>now)).length);
 } catch(e){console.log('=====',d,'FAILS',e.message)}
}
