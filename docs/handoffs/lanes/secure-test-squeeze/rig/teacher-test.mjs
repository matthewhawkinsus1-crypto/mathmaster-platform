// A made-up teacher's own Test, on the emulators: the certification's Test Cycle with a graphing calculator, opened for the
// class by the real server functions. Run after school.mjs. The student's first two questions are then an ordinary one and
// Data Modeling, stored through the server's own item pipeline. Prints the sessions made.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../../../../..');
Object.assign(process.env, { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8180', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099', GCLOUD_PROJECT: 'demo-first-hour' });
const need = createRequire(`${root}/functions/package.json`);
need('firebase-admin/app').initializeApp({ projectId: 'demo-first-hour' });
const db = need('firebase-admin/firestore').getFirestore();
const mathPath = need('./lib/mathPath.js'); const secureItems = need('./lib/secureItems.js'); const secureExamItems = need('./lib/secureExamItems.js');
const { certAssignment, certFamilies } = await import(`${root}/tests/fixtures/testCycleCertificationFixture.mjs`);
const { PATH_TOOL_QUESTIONS } = await import(`${root}/tests/platform/fixtures/pathToolQuestions.mjs`);
const school = JSON.parse(fs.readFileSync('/tmp/local-rig-school.json', 'utf8'));
const post = async (url, body, token) => (await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) })).json();
const { idToken } = await post('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo', { email: school.teacher, password: school.password, returnSecureToken: true });
const ID = 'made-up-unit-test';
const [classDoc] = (await db.collection('classes').get()).docs;
await Promise.all(certFamilies().map(({ id, ...fields }) => db.collection('pathQuestionBank').doc(id).set(fields)));
const assignment = certAssignment({ classIds: [classDoc.id], assignmentId: ID });
assignment.title = 'Unit 5 Test: Data'; assignment.testBlueprint.calculatorMode = 'graphing'; assignment.testBlueprint.title = 'Unit 5 Test: Data';
await db.collection('assignments').doc(ID).set(assignment);
// The class meets all day today, so the Test is open.
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());
await db.collection('settings').doc('classSchedule').set({ modifiedSchedules: { [today]: { periods: { '3rd Period': { enabled: true, start: '00:00', end: '23:59' } } } } }, { merge: true });
const takers = school.students.slice(0, 6);
for (const id of takers) await db.collection('grades').doc(id).set({ gradesByAssignment: { [ID]: { 0: { status: 'correct' }, 1: { status: 'correct' } } } }, { merge: true });
const opened = await post('http://127.0.0.1:5001/demo-first-hour/us-central1/assignTestCycleSessions', { data: { assignmentId: ID, classId: classDoc.id } }, idToken);
if (opened.error) throw new Error(opened.error.message);
const ordinary = { questionType: 'multipleChoice', alignmentKeys: ['texas:A.5A'], prompt: 'Which expression is equivalent to $3(x+2)$?', choices: [{ id: 'a', label: '$3x+2$' }, { id: 'b', label: '$3x+6$' }, { id: 'c', label: '$x+6$' }], responseFields: [{ id: 'answer', label: 'Choose one', answer: 'b' }] };
for (const ref of (await db.collection('examSessions').where('examType', '==', 'courseTest').get()).docs.filter((doc) => takers.includes(doc.data().studentId)).map((doc) => doc.ref)) {
  const session = (await ref.get()).data(); const navigation = session.navigation || need('./lib/secureExamNavigation.js').initialNavigation(session);
  for (const [position, authored] of [ordinary, PATH_TOOL_QUESTIONS.dataModelingLab].entries()) {
    const plan = await mathPath.buildIssuePlan(authored); const questionInstanceId = mathPath.runtimeId('examq');
    const item = secureItems.storableItem({ ...authored, bankQuestionId: `made-up-${position}`, questionInstanceId, attemptsAllowed: 1, attemptsUsed: 0, privateGrading: plan.privateGrading, ...(plan.toolPayload || {}) });
    navigation.itemOrder.push(questionInstanceId); navigation.items[questionInstanceId] = secureExamItems.navigationEntryFor(item, position);
    await secureExamItems.itemRef(ref, questionInstanceId).set({ item, draftResponse: null, issuedAt: Date.now() });
  }
  await ref.update({ navigation });
}
console.log(`teacher's Test ready: ${opened.result.createdSessions} sessions opened`); process.exit(0);
