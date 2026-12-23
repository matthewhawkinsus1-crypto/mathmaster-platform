// Adds to the rig's made-up school (seed.mjs has run): N students with a SAT practice test and a teacher's own Test
// under way, and an ordinary assignment whose question offers a reference sheet. FROM/COUNT choose the students.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const root = process.env.RIG_TREE, work = process.env.RIG_WORK, P = 'demo-browser-walk';
Object.assign(process.env, { GCLOUD_PROJECT: P, FIRESTORE_EMULATOR_HOST: '127.0.0.1:8382', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9399' });
const need = createRequire(`${root}/functions/package.json`); need('firebase-admin/app').initializeApp({ projectId: P });
const db = need('firebase-admin/firestore').getFirestore(); db.settings({ ignoreUndefinedProperties: true });
const { ROOT_ADMIN_EMAIL } = need('./shared/rolePolicyIdentity.cjs');
const mathPath = need('./lib/mathPath.js'), secureItems = need('./lib/secureItems.js'), secureExamItems = need('./lib/secureExamItems.js');
const { hashPasscode } = need('./lib/auth.js');
const { certAssignment, certFamilies } = await import(`${root}/tests/fixtures/testCycleCertificationFixture.mjs`);
const { PATH_TOOL_QUESTIONS } = await import(`${root}/tests/platform/fixtures/pathToolQuestions.mjs`);
const school = JSON.parse(fs.readFileSync(`${work}/school.json`));
const post = async (u, b, t) => (await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json', ...(t ? { authorization: `Bearer ${t}` } : {}) }, body: JSON.stringify(b) })).json();
const token = async (email) => (await post('http://127.0.0.1:9399/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo', { email, password: school.password, returnSecureToken: true })).idToken;
const call = async (n, data, t) => { const { result, error } = await post(`http://127.0.0.1:5301/${P}/us-central1/${n}`, { data }, t); if (error) throw new Error(`${n}: ${error.message}`); return result; };
const admin = await token(ROOT_ADMIN_EMAIL); await call('resolveSignedInRole', {}, await token(school.teacher)); const teacher = await token(school.teacher);
const [cls] = (await db.collection('classes').get()).docs; const classId = cls.id;
const num = (id, label, answer) => ({ id, label, answer, inputProfile: 'number' }); const base = { questionType: 'response', alignmentKeys: ['texas:A.5A'], calculatorPolicy: 'inherit' };
const DATA = { prompt: 'The table shows how far a cyclist had ridden after four different times. Use all four points to find the mean distance in miles, and round to the nearest tenth.', table: { headers: ['Hours', 'Miles'], rows: [['1.5', '18.7'], ['2.25', '29.3'], ['3.5', '44.8'], ['4.75', '61.6']] } };
const Q = {
  data: { ...base, prompt: DATA.prompt, stimulus: { kind: 'table', table: { headers: DATA.table.headers, rows: DATA.table.rows.map((cells) => ({ cells })) } }, responseFields: [num('answer', 'Mean distance (miles)', '38.6')] },
  tool: PATH_TOOL_QUESTIONS.graphing2,
};
const put = async (ref, navigation) => { let position = 0; for (const [name, authored] of Object.entries(Q)) {
  const plan = await mathPath.buildIssuePlan(authored); if (!plan.issuable) throw new Error(`${name}: ${plan.reason}`);
  const id = mathPath.runtimeId('examq'); const item = secureItems.storableItem({ ...authored, bankQuestionId: `made-up-${name}`, questionInstanceId: id, attemptsAllowed: 1, attemptsUsed: 0, privateGrading: plan.privateGrading, ...(plan.toolPayload || {}) });
  navigation.itemOrder.push(id); navigation.items[id] = secureExamItems.navigationEntryFor(item, position); await secureExamItems.itemRef(ref, id).set({ item, draftResponse: null, issuedAt: Date.now() }); position += 1; }
  await ref.update({ navigation, addedTimeSeconds: 36000 }); };
const from = Number(process.env.FROM || 0), count = Number(process.env.COUNT || 24); const ids = Array.from({ length: count }, (_, i) => String(920001 + from + i));
const ID = 'made-up-unit-test';
if (!(await db.doc('assignments/made-up-lesson').get()).exists) {
  await Promise.all(certFamilies().map(({ id, ...f }) => db.collection('pathQuestionBank').doc(id).set(f)));
  const a = certAssignment({ classIds: [classId], assignmentId: ID }); a.title = 'Unit 5 Test: Data'; a.testBlueprint.calculatorMode = 'graphing'; a.testBlueprint.title = a.title; await db.doc(`assignments/${ID}`).set(a);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());
  await db.doc('settings/classSchedule').set({ modifiedSchedules: { [today]: { periods: { 'Period 1': { enabled: true, start: '00:00', end: '23:59' } } } } }, { merge: true });
  await db.doc('assignments/made-up-lesson').set({ title: 'Data Lesson with References', schemaVersion: 5, assignmentType: 'practice', contentVersion: 1, assignedClassIds: [classId], assignedClassPeriods: ['Period 1'], releaseAt: Date.now() - 864e5, dueAt: Date.now() + 5 * 864e5, lateDueAt: Date.now() + 9 * 864e5, createdAt: new Date(Date.now() - 864e5).toISOString(), toolPolicy: { calculator: 'graphing' },
    sections: [{ id: 'cw', role: 'classwork', title: 'Classwork', questions: [{ questionId: 'data-1', type: 'multiAnswer', referenceSheet: 'staarAlgebra1', alignmentKeys: ['texas:A.5A'], prompt: DATA.prompt, stimulus: { kind: 'table', table: Q.data.stimulus.table }, answerFields: [{ id: 'answer', label: 'Mean distance (miles)', answer: '38.6', inputProfile: 'text' }] }] }] });
}
for (let i = 0; i < ids.length; i += 6) await Promise.all(ids.slice(i, i + 6).map(async (studentId, k) => {
  await call('createStudentAccount', { studentId, firstName: 'Sam', lastName: `Example${from + i + k}`, displayName: `Sam Example${from + i + k}`, classId, classPeriod: 'Period 1', teacherEmail: school.teacher }, admin);
  await db.doc(`studentCredentials/${studentId}`).set({ studentIdKey: studentId, ...hashPasscode('2580'), resetRequired: false });
  const { session } = await call('createSecureExamSession', { studentId, examType: 'digitalSAT', questionCount: 14 }, teacher);
  const ref = db.doc(`examSessions/${session.examSessionId}`); await put(ref, (await ref.get()).data().navigation);
  await db.doc(`grades/${studentId}`).set({ gradesByAssignment: { [ID]: { 0: { status: 'correct' }, 1: { status: 'correct' } } } }, { merge: true });
}));
const opened = await call('assignTestCycleSessions', { assignmentId: ID, classId }, teacher);
for (const d of (await db.collection('examSessions').where('examType', '==', 'courseTest').get()).docs) { const s = d.data(); if (!ids.includes(s.studentId)) continue; await put(d.ref, s.navigation || need('./lib/secureExamNavigation.js').initialNavigation(s)); }
console.log('seeded', ids[0], '..', ids.at(-1), JSON.stringify(opened).slice(0, 200)); process.exit(0);
