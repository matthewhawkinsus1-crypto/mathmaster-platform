// The invented school: one teacher, one class, eight made-up students, each with a Digital SAT practice test under way.
// The sessions are made and started by the real server functions; the first seven questions are then replaced with
// seven shapes (short, long, graph, wide table, multi-part with a regression panel, a graphing tool, a wide tool), stored through the server's own item pipeline.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../../../../..');
Object.assign(process.env, { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8180', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099', GCLOUD_PROJECT: 'demo-first-hour' });
const need = createRequire(`${root}/functions/package.json`);
need('firebase-admin/app').initializeApp({ projectId: 'demo-first-hour' });
const auth = need('firebase-admin/auth').getAuth();
const db = need('firebase-admin/firestore').getFirestore();
const { ROOT_ADMIN_EMAIL } = need('./shared/rolePolicyIdentity.cjs');
const mathPath = need('./lib/mathPath.js'); const secureItems = need('./lib/secureItems.js'); const secureExamItems = need('./lib/secureExamItems.js');
const PASSWORD = 'emulator-only-password';
const post = async (url, body, token) => (await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) })).json();
const account = (email, extra = {}) => auth.createUser({ email, password: PASSWORD, emailVerified: true, ...extra }).catch(() => auth.getUserByEmail(email));
const token = async (email) => (await post('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo', { email, password: PASSWORD, returnSecureToken: true })).idToken;
const call = async (name, data, as) => { const { result, error } = await post(`http://127.0.0.1:5001/demo-first-hour/us-central1/${name}`, { data }, as); if (error) throw new Error(`${name}: ${error.message}`); return result; };

// A clean start: the emulators' own data only.
await fetch('http://127.0.0.1:8180/emulator/v1/projects/demo-first-hour/databases/(default)/documents', { method: 'DELETE' });
await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-first-hour/accounts', { method: 'DELETE' });
const teacher = 'pat.newton@school.example';
await account(ROOT_ADMIN_EMAIL); await account(teacher, { displayName: 'Pat Newton' });
await call('resolveSignedInRole', {}, await token(ROOT_ADMIN_EMAIL));
const admin = await token(ROOT_ADMIN_EMAIL);
await call('setTeacherAccess', { email: teacher, active: true }, admin);
const { classId } = await call('saveClass', { name: 'Algebra I — 3rd Period', period: '3rd Period', course: 'algebra1', teacherOfRecord: teacher }, admin);

const number = (id, label, answer) => ({ id, label, answer, inputProfile: 'number' });
const base = { questionType: 'response', alignmentKeys: ['texas:A.5A'], calculatorPolicy: 'inherit' };
export const QUESTIONS = {
  short: { ...base, prompt: 'Which expression is equivalent to $3(x+2)$?', questionType: 'multipleChoice', choices: [{ id: 'a', label: '$3x+2$' }, { id: 'b', label: '$3x+6$' }, { id: 'c', label: '$x+6$' }, { id: 'd', label: '$3x+5$' }], responseFields: [{ id: 'answer', label: 'Choose one', answer: 'b' }] },
  long: { ...base, prompt: 'A community garden rents plots by the season. The first plot a family rents costs 45 dollars, and every additional plot costs 28 dollars. The garden also charges each family one 15 dollar fee for water and tools, however many plots the family rents. A family paid 172 dollars altogether for the season, including the fee. How many plots did the family rent altogether, counting the first one?', responseFields: [number('answer', 'Number of plots', '5')] },
  graph: { ...base, prompt: 'The graph shows a line. What is its slope?', stimulus: { kind: 'graph', graph: { xMin: -6, xMax: 6, yMin: -6, yMax: 6, points: [{ x: 0, y: 1 }, { x: 2, y: 5 }], lines: [{ label: 'Line 1', points: [{ x: 0, y: 1 }, { x: 2, y: 5 }] }] } }, responseFields: [number('answer', 'Slope', '2')] },
  table: { ...base, prompt: 'The table shows the number of tickets sold each day. What is the total for the week?', stimulus: { kind: 'table', table: { headers: ['Day', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], rows: [['Adult tickets', '112', '98', '134', '120', '205', '310', '276'], ['Student tickets', '64', '71', '58', '80', '143', '188', '152']].map((cells) => ({ cells })) } }, responseFields: [number('answer', 'Total', '2011')] },
  parts: { ...base, permittedTools: ['linearRegression'], prompt: 'A line passes through $(0, 3)$ and $(2, 7)$. Enter its slope, its $y$-intercept and its $x$-intercept.', responseFields: [number('slope', 'Slope', '2'), number('intercept', 'The y-intercept', '3'), number('zero', 'The x-intercept', '-1.5')] },
  tool: (await import(`${root}/tests/platform/fixtures/pathToolQuestions.mjs`)).PATH_TOOL_QUESTIONS.graphing2,
  wide: (await import(`${root}/tests/platform/fixtures/pathToolQuestions.mjs`)).PATH_TOOL_QUESTIONS.dataModelingLab,
};
const students = ['Ada Reed', 'Ben Stone', 'Cal Frost', 'Dee Marsh', 'Eli Brook', 'Fay Dunes', 'Gus Heath', 'Hal Glenn'].map((name, index) => ({ studentId: String(910001 + index), firstName: name.split(' ')[0], lastName: name.split(' ')[1] }));
await call('resolveSignedInRole', {}, await token(teacher));
const teacherToken = await token(teacher);
await Promise.all(students.map(async (student) => {
  await call('createStudentAccount', { ...student, displayName: `${student.firstName} ${student.lastName}`, classId, classPeriod: '3rd Period', teacherEmail: teacher }, admin);
  const { session } = await call('createSecureExamSession', { studentId: student.studentId, examType: 'digitalSAT', questionCount: 14 }, teacherToken);
  const ref = db.collection('examSessions').doc(session.examSessionId);
  const navigation = (await ref.get()).data().navigation;
  let position = 0;
  for (const [name, authored] of Object.entries(QUESTIONS)) {
    const plan = await mathPath.buildIssuePlan(authored); if (!plan.issuable) throw new Error(`${name}: ${plan.reason}`);
    const certified = await secureItems.certifyItem(authored, { mode: 'secureTest' }); if (!certified.compatible) throw new Error(`${name}: ${certified.reason}`);
    const questionInstanceId = mathPath.runtimeId('examq');
    const item = secureItems.storableItem({ ...authored, bankQuestionId: `made-up-${name}`, questionInstanceId, attemptsAllowed: 1, attemptsUsed: 0, privateGrading: plan.privateGrading, ...(plan.toolPayload || {}) });
    navigation.itemOrder.push(questionInstanceId); navigation.items[questionInstanceId] = secureExamItems.navigationEntryFor(item, position);
    await secureExamItems.itemRef(ref, questionInstanceId).set({ item, draftResponse: null, issuedAt: Date.now() }); position += 1;
  }
  await ref.update({ navigation, addedTimeSeconds: 36000 });
}));
const { code } = await call('issueClassJoinCode', { classId }, admin);
fs.writeFileSync('/tmp/local-rig-school.json', JSON.stringify({ teacher, password: PASSWORD, classCode: code, students: students.map(({ studentId }) => studentId), questions: Object.keys(QUESTIONS) }));
console.log('school ready'); process.exit(0);
