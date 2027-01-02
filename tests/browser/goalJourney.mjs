// ONE GOAL, THROUGH BOTH SCREENS AND THE REAL FUNCTIONS: a student sets a goal, does some work, and their teacher sees it
// and prints a copy (the goal-setting plan's slice E3).
//
// HOW TO RUN (Firestore emulator only; it serves the screens itself):
//   npx firebase emulators:exec --only firestore --project mathmaster-finish-harness --config tests/browser/emulator/firebase.json \
//     "node --import ./tests/integration/support/emulatorTransactions.mjs tests/browser/goalJourney.mjs"
//
// The screens' callables are answered by the deployed functions themselves (functions/platformEntry.js), with student
// goals and district stamping stood in as on; the shipped switches are not touched. The student's work is answers on
// record, scored by the real mastery trigger. The page is asked for as the student and as the teacher, and as two people
// who must be refused.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { checks, openScreens, printed, root, serveScreens } from './goalScreensSupport.mjs';

const { chromium } = await import('./guardedBrowser.mjs');

assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run it in the Firestore emulator (see the top of this file).');
const functionsRequire = createRequire(path.join(root, 'functions/index.js'));
const backend = functionsRequire('./platformEntry.js');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore();
const tenancy = await import('../../functions/shared/districtTenancy.mjs');
const { standInDistrictFeaturesForTest } = await import('../../functions/shared/districtFeatureGate.mjs');
const { currentDistrictFeatures } = await import('../../functions/shared/districtFeatures.mjs');
const { resolveDistrictProfile } = await import('../../functions/shared/districtProfile.mjs');
const { goalEndsAt } = await import('../../functions/shared/studentGoals.mjs');
const { goalDay } = await import('../../src/platform/student/studentGoalModel.js');
standInDistrictFeaturesForTest({ ...currentDistrictFeatures(), studentGoals: true });
tenancy.standInDistrictTenancyForTest({ ...tenancy.DISTRICT_TENANCY, stampNewWrites: true });

const DISTRICT = resolveDistrictProfile().id;
const DAY = 86400000;
const TEACHER = { role: 'teacher', email: 'gj.teacher@example.test' };
const STUDENT = { role: 'student', studentId: '9914501' };
const put = (at, data) => db.doc(at).set({ [tenancy.DISTRICT_FIELD]: DISTRICT, ...data });
let answers = 0;
/** One answer of the student's on 8.5I, as grading records it, then scored by the trigger. */
const answerQuestion = async ({ correct, at }) => {
  answers += 1;
  const ref = db.doc(`grades/${STUDENT.studentId}/evidenceEvents/gj-${answers}`);
  await ref.set({ eventKey: ref.id, studentId: STUDENT.studentId, occurredAt: at, alignmentKeys: ['texas:8.5I'], performance: { score: correct ? 1 : 0, isCorrect: correct, attemptNumber: 1, isMathematicallyIndependent: true }, source: { kind: 'assignment', activityRole: 'practice' }, rigor: { dok: 2 }, supportUsage: {}, [tenancy.DISTRICT_FIELD]: DISTRICT });
  await backend.updateMyMathPathMasteryFromEvidence.run({ params: { studentId: STUDENT.studentId, eventId: ref.id }, data: await ref.get() });
};
await put('classes/gj-class', { classId: 'gj-class', name: 'Grade 8 Math', period: 'Period 3', teacherOfRecord: TEACHER.email, status: 'active', course: 'grade8' });
await put(`grades/${STUDENT.studentId}`, { classId: 'gj-class', status: 'active', displayName: 'Rosa Maria Lopez', assignedTeacherEmail: TEACHER.email });
await put('assignments/gj-lesson', { title: 'Slope from tables', assignedClassIds: ['gj-class'], releaseAt: new Date(Date.now() - 60000).toISOString(), sections: [{ questions: [{ alignments: [{ framework: 'teks', code: '8.5I', role: 'primary' }] }, { alignments: [{ framework: 'teks', code: '8.5I', role: 'primary' }], teacherExcluded: true }] }] });
for (const [index, correct] of [true, false, true, false, true].entries()) await answerQuestion({ correct, at: Date.now() - (6 - index) * DAY }); // eslint-disable-line no-await-in-loop

const calls = [];
const answer = async (name, { as, data }) => {
  calls.push(name);
  const token = as.role === 'student' ? { role: 'student', studentId: as.studentId } : { role: 'teacher', email: as.email, email_verified: true };
  try { return await backend[name].run({ auth: { uid: as.studentId || as.email, token: { ...token, [tenancy.DISTRICT_FIELD]: DISTRICT } }, data }); } catch (error) {
    throw Object.assign(new Error(error.message), { code: error.code, details: error.details });
  }
};
const { check, done } = checks();
const screens = await serveScreens(5233);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
try {
  const { page, errors, show, close } = await openScreens(browser, screens.origin, answer);
  await show(STUDENT);
  await page.getByRole('button', { name: 'Set a goal' }).click();
  const skill = page.getByRole('radio').first();
  await skill.waitFor();
  const offer = await page.locator('[data-goal-step]').innerText();
  check(/5 tries, 3 right/.test(offer), `the student is offered the skill they have worked on: ${/You are at.*right\./.exec(offer)?.[0]}`);
  await skill.check();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByLabel('get one wrong').check();
  await page.getByLabel('use Ask my teacher').check();
  await page.evaluate(() => { const button = [...document.querySelectorAll('button')].find((node) => node.textContent === 'Set my goal'); button.click(); button.click(); });
  await page.locator('[data-goal-running]').waitFor();
  const stored = (await db.collection('studentGoals').where('studentId', '==', STUDENT.studentId).get()).docs.map((doc) => doc.data());
  check(stored.length === 1 && stored[0].standard === '8.5I' && stored[0][tenancy.DISTRICT_FIELD] === DISTRICT, 'one goal is on record, with its district, though Set was pressed twice');
  const card = await page.locator('[data-goal-running]').innerText();
  check(card.includes(`You can set a new goal on ${goalDay(goalEndsAt(stored[0].startsAt))}.`) && stored[0].endsAt === goalEndsAt(stored[0].startsAt), 'the day on the card is the day on record');

  const start = stored[0].start.status;
  for (let count = 0; count < 8; count += 1) await answerQuestion({ correct: true, at: Date.now() }); // eslint-disable-line no-await-in-loop
  await show(STUDENT);
  await page.locator('[data-goal-running]').waitFor();
  const later = await page.locator('[data-goal-running]').innerText();
  const now = /Now: ([^.]+)\./.exec(later)[1];
  check(now !== start && /This week: \d+ tries/.test(later), `after eight right answers the student's card moved: ${start} to ${now}`);

  const dashboard = { classes: [{ classId: 'gj-class', name: 'Grade 8 Math', period: 'Period 3', teacherOfRecord: TEACHER.email }], allStudents: [{ id: STUDENT.studentId, displayName: 'Rosa Maria Lopez', classId: 'gj-class', status: 'active' }], assignments: [] };
  const before = JSON.stringify((await db.collection('studentGoals').get()).docs.map((doc) => doc.data()));
  await show(TEACHER, dashboard);
  await page.getByRole('button', { name: 'Goals', exact: true }).click();
  const report = page.locator('[data-goal-evidence]');
  await report.getByText('1 student in the class').waitFor();
  const seen = await report.innerText();
  check(seen.includes('Rosa Maria Lopez') && seen.includes(`${start} to ${now}`) && seen.includes('1 still running'), 'the teacher sees the same goal and the same levels');
  check(seen.includes('Slope from tables, opened (1 of 1 question)'), 'and the class work on it, without the question the teacher excluded');
  check(JSON.stringify((await db.collection('studentGoals').get()).docs.map((doc) => doc.data())) === before, 'opening the page changed no goal');
  let copy = await printed(page);
  check(!/Rosa|Lopez|9914501|8\.5I/.test(copy.text) && copy.text.includes('I may use this page as my own evidence for my appraisal. It is not a rating.') && copy.text.includes('Too few students to show numbers without names.') && !/in the class|still running/.test(copy.text), 'the copy: no student, no id, and no numbers for a class of one');
  await page.getByLabel('Initials').check();
  copy = await printed(page);
  check(copy.text.includes('R. M. L.') && !/Rosa|9914501/.test(copy.text), 'with Initials: initials only');

  const refused = async (who) => { try { await answer('getGoalEvidenceReport', { as: who, data: { classId: 'gj-class' } }); return false; } catch (error) { return error.code === 'permission-denied'; } };
  check(await refused({ role: 'teacher', email: 'another@example.test' }), 'another teacher is refused by the server');
  check(await refused(STUDENT), 'a student is refused by the server');
  check(!errors.length, `no page error ${errors.join(' | ')}`);
  await close();
} finally {
  await browser.close();
  await screens.close();
}
process.exit(done());
