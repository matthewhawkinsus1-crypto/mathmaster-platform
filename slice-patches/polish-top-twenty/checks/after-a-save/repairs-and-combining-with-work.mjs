// Repairs and combining on accounts that have WORK in them. The made-up work is written straight into the emulator first.
export default async ({asStaff,asStudent,inside,step,said,school,ROOT,TEACHER,shot,db,admin})=>{
 const K='9111366',R='9121366',C='9131366';const T=admin.firestore.Timestamp;const at=d=>T.fromMillis(Date.parse(`2026-12-${d}T16:00:00Z`));
 const klass=(await db.collection('classes').get()).docs[0].id;
 const qs=(p)=>Array.from({length:4},(_,i)=>({id:`${p}-q${i}`,questionId:`${p}-q${i}`,type:'numeric',prompt:`Solve x + ${i} = 7`,answer:7-i,standard:'A.5A'}));
 const lesson=(id,title,more={})=>({id,schemaVersion:5,title,assignedClassIds:[klass],assignedClassPeriods:['Period 1'],releaseAt:'2026-12-01T14:00:00Z',dueAt:'2027-01-15T18:00:00Z',sections:[{id:'classwork',role:'classwork',questions:qs(id)}],...more});
 const L={a:lesson('lesson-slope','Lesson 4: Slope',{studentOverrides:{[C]:{lateDueAt:'2027-01-20T18:00:00Z',extension:{dateKey:'2027-01-20',grantedAt:'2026-12-10T15:00:00Z',grantedByEmail:TEACHER,absenceDates:['2026-12-08'],reason:'absent'}},[K]:{excused:true}},excusedStudentIds:[K],dol:{attemptGrantsByStudentId:{[C]:{extraAttempts:1,grantedAt:'2026-12-10T15:00:00Z'}}}}),b:lesson('lesson-intercepts','Lesson 5: Intercepts'),c:lesson('lesson-variables','Lesson 1: Variables')};
 for(const l of Object.values(L))await db.collection('assignments').doc(l.id).set(l);
 const ok=()=>({status:'correct',totalAttempts:1,variantIndex:0,lastAttemptAt:at(10)}),no=()=>({status:'attempted',totalAttempts:1,variantIndex:0,bestPartialCredit:0,partialCredit:0});const tr=n=>Object.fromEntries([0,1,2,3].map(i=>[i,i<n?ok():no()]));
 const g=id=>db.collection('grades').doc(id);
 await g(K).set({gradesByAssignment:{'lesson-slope':tr(1),'lesson-intercepts':tr(4)},classworkGradesByAssignment:{'lesson-slope':{score:25},'lesson-intercepts':{score:100}}},{merge:true});
 await g(R).set({gradesByAssignment:{'lesson-slope':tr(4),'lesson-variables':tr(2),'lesson-intercepts':tr(1)},classworkGradesByAssignment:{'lesson-slope':{score:100},'lesson-variables':{score:50},'lesson-intercepts':{score:25}}},{merge:true});
 for(const [s,a,n] of [[K,'lesson-slope',1],[R,'lesson-slope',2],[R,'lesson-variables',3],[C,'lesson-slope',4]])await g(s).collection('evidenceEvents').doc(`ev-${n}`).set({studentId:s,source:{assignmentId:a,kind:'assignment'},verdict:'correct',occurredAt:at(10)});
 await g(C).collection('scratchpads').doc('pad-1').set({studentId:C,assignmentId:'lesson-slope',strokes:[]});
 const s0=await asStudent(C,'4826',school.classCode);await inside(s0);
 const p=await asStaff(ROOT);await p.getByRole('button',{name:'Administration',exact:true}).first().click();await p.waitForTimeout(3500);
 const tab=async t=>{await p.getByRole('tab',{name:t}).click();await p.waitForTimeout(2500);};
 const card=t=>p.locator('main section').filter({has:p.getByRole('heading',{name:t})}).last();
 for(const [t,b] of [['Evidence & mastery access','Check without changing anything'],['Evidence & mastery access','Backfill record access'],['Evidence & mastery access','Check without changing anything'],['Student privacy on assignments','Check without changing anything'],['Student privacy on assignments','Move extension details'],['Student privacy on assignments','Check without changing anything']])
  await step(p,`${t}: ${b}`,async()=>{await card(t).getByRole('button',{name:b}).first().click();await p.waitForTimeout(2500);return (await card(t).innerText()).replace(/\s+/g,' ').slice(380,900);});
 const o=()=>p.locator('[data-student-controls-migration]');const sc=async()=>`stage ${await o().getAttribute('data-student-controls-migration')}; ${(await o().locator('[role=status],[role=alert],table,[data-retirement-gate],[data-retire-unavailable]').allInnerTexts()).join(' / ').replace(/\s+/g,' ').slice(0,1500)}`;
 const press=async(name,nth=0)=>{await o().getByRole('button',{name}).nth(nth).click();await p.waitForTimeout(4000);return sc();};
 await step(p,'own controls 1: check',()=>press('Check without changing anything'));
 await step(p,'own controls 1: copy',()=>press('Copy into private records'));
 await step(p,'own controls 2: record this release as live',async()=>{const c=o().locator('input[type=checkbox]').first();if(await c.count()&&await o().getByText('could not read the live build').count())await c.check();return press(/Record this release as live/);});
 const mig=(await db.collection('platformMigrations').get()).docs.find(d=>JSON.stringify(d.data()).includes('confirmedAt'));
 if(mig){const walk=(v)=>{for(const k of Object.keys(v||{})){if(k==='confirmedAtMs')v[k]=Date.parse('2026-12-14T13:00:00Z');else if(k==='confirmedAt')v[k]=T.fromMillis(Date.parse('2026-12-14T13:00:00Z'));else if(v[k]&&typeof v[k]==='object'&&!v[k].toMillis)walk(v[k]);}return v;};await mig.ref.set(walk(mig.data()));console.log('\n[the emulator clock record was moved back to 14 December, so that the waiting day has passed]');}
 await step(p,'own controls: check status after the waiting day',()=>press('Check status'));
 await step(p,'own controls 3: retire',async()=>{await o().locator('label').filter({hasText:'Students used this release'}).locator('input').check();await o().getByLabel('Retirement confirmation').fill('RETIRE SHARED COPY');return press('Retire the shared copy');});
 await step(p,'own controls 4: strip dry run',()=>press(/dry run/i));
 await step(p,'own controls 4: strip',async()=>{await o().getByLabel('Strip confirmation').fill('STRIP SHARED COPIES');return press('Strip shared copies');});
 await step(p,'own controls 5: roll back',async()=>{await o().locator('label').filter({hasText:'Turn retirement off'}).locator('input').check();return press('Keep the shared copy in step again');});
 await step(p,'own controls 5: restore dry run',()=>press('Restore dry run'));
 await step(p,'own controls 5: restore',async()=>{await o().getByLabel('Restore confirmation').fill('RESTORE SHARED COPIES');return press('Restore shared copies');});
 const pr=card('Student privacy on assignments');const lists=pr.getByRole('button',{name:/^Turn o/});
 const st=async()=>`student ${C}: ${(await (async()=>{await s0.reload();await s0.waitForTimeout(7000);return s0.locator('body').innerText();})()).replace(/\s+/g,' ').slice(60,420)}`;
 await step(p,'class-scoped lists: press Turn on',async()=>{await lists.nth(0).click();});
 await step(p,'a student with lists on',st);
 await step(p,'class-scoped opening: press Turn on',async()=>{await lists.nth(1).click();});
 await step(p,'a student with both on',st);
 await step(p,'class-scoped lists: press Turn off while opening is on',async()=>{await lists.nth(0).click();});
 await step(p,'class-scoped opening: Turn off',async()=>{await lists.nth(1).click();});
 await step(p,'class-scoped lists: Turn off',async()=>{await lists.nth(0).click();});
 await tab(/Accounts/);
 const acct=id=>p.locator('main div').filter({hasText:`MathMaster ID ${id}`}).filter({has:p.getByRole('button',{name:'Reset PIN'})}).last();
 await step(p,'combine two accounts that both have work',async()=>{await acct(K).getByRole('button',{name:/Combine/}).click();await p.waitForTimeout(800);const d=p.getByRole('dialog');await d.locator('select').first().selectOption(R);await d.locator('input').first().fill(R);await d.locator('button[type=submit]').click();await p.waitForTimeout(3000);const t=(await d.innerText()).replace(/\s+/g,' ').slice(480,2600);await shot(p,'combine-work');await d.evaluate(e=>{e.scrollTop=700;});await p.waitForTimeout(300);await shot(p,'combine-work-2');await d.locator('input[type=checkbox]').last().check();await d.getByRole('button',{name:/^Combine/}).last().click();await p.waitForTimeout(5000);return t;});
};
