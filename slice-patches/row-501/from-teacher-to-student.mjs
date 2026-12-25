// Does what a teacher picks in Curriculum Pacing reach a student's week? One made-up student, a fresh week each time.
import { teacher, student, shot, body, browser, school, db } from './school.mjs';
const ID = '9200002'; const OV = 'settings/skillOverrides';
const clear = async () => { for (const c of ['weeklyPathGoalSnapshots']) for (const d of (await db.collection(c).get()).docs) await d.ref.delete(); };
const week = async (name) => {
  await clear(); const s = await student(ID, school.classCode2);
  await s.getByRole('button', { name: 'Open My Math Path' }).first().click();
  let docs = []; for (let i = 0; i < 40 && !docs.length; i += 1) { await s.waitForTimeout(500); docs = (await db.collection('weeklyPathGoalSnapshots').get()).docs; }
  await s.waitForTimeout(1500); await shot(s, name);
  const d = docs[0]?.data() || {}; const sessions = d.sessions || d.goal?.sessions || []; const codes = sessions.map((x) => x.teksCode || String(x.skillId || '').split(':').pop());
  const text = await body(s); console.log(`${name}: week set by the server = ${codes.join(' ') || 'NONE'} | seen on the page: ${codes.filter((c) => text.includes(c)).length} of ${codes.length} | errors ${s.problems.length} ${s.problems.slice(0, 1)}`);
  await s.context().close(); return codes;
};
await db.doc(OV).delete(); await db.doc('settings/weeklyPathGoals').delete(); await db.doc(`studentPathInterventions/${ID}`).delete();
const base = await week('1-nothing-chosen');
const t = await teacher(); const open = async (n) => { await t.getByRole('button', { name: new RegExp(`${n}$`) }).first().click(); await t.waitForTimeout(2500); };
const toP2 = async () => { const b = t.getByRole('button', { name: /Period \d/ }).first(); if (!/Period 2/.test(await b.innerText())) { await b.click(); await t.waitForTimeout(600); await t.getByText(/Period 2/).last().click(); await t.waitForTimeout(1500); } };
await open('Weekly Path'); await toP2(); await t.getByLabel(/Who selects the standards/).selectOption({ label: 'Your picks first, then MathMaster' }); await t.waitForTimeout(2500); await shot(t, 'teacher-picks-first');
console.log('stored choice:', Object.entries((await db.doc('settings/weeklyPathGoals').get()).data()?.byClass || {}).map(([k, v]) => `${k === school.classId2 ? 'Period 2' : k}=${v.selectionMode}`).join());
const second = await week('2-picks-first-chosen');
const pick = ['A.9D', 'A.12B', 'A.12C', 'A.3C'].find((c) => !base.includes(c));
await open('Curriculum Pacing'); await toP2(); await t.getByLabel('Filter skills').fill(pick); await t.waitForTimeout(800);
await t.getByRole('button', { name: 'Recommend', exact: true }).first().click(); await t.waitForTimeout(2500); await shot(t, 'teacher-recommends');
console.log(`the teacher recommends ${pick} for Period 2. stored:`, JSON.stringify((await db.doc(OV).get()).data()?.overrides?.map((o) => [o.classId === school.classId2 ? 'Period 2' : o.classId, o.skillId, o.action])));
const third = await week('3-and-recommended-in-pacing');
const skillId = (await db.doc(OV).get()).data().overrides[0].skillId; const now = Date.now();
await db.doc(`studentPathInterventions/${ID}`).set({ studentId: ID, skillId, action: 'recommend', status: 'active', active: true, createdAt: now, expiresAt: now + 7 * 86400000, teacherEmail: school.teacher });
const fourth = await week('4-recommended-to-this-one-student');
await db.doc(`studentPathInterventions/${ID}`).delete();
await db.doc(OV).set({ overrides: [{ classId: school.classId2, skillId: `teks:${base[0]}`, action: 'hide', createdAt: new Date().toISOString() }] });
const fifth = await week('5-hidden-for-the-class');
const same = (a, b) => a.length > 0 && a.join() === b.join();
console.log(`"Your picks first" alone changes the week: ${!same(base, second)}\n${pick} in the week after Curriculum Pacing: ${third.includes(pick)} (week same as before: ${same(base, third)})\ncontrol, ${pick} in the week after a recommendation to this one student: ${fourth.includes(pick)}`);
console.log(`${base[0]}, hidden for the class, is still in the week: ${fifth.includes(base[0])}`);
console.log('teacher errors', t.problems.length, t.problems.slice(0, 2)); await browser.close(); process.exit(0);
