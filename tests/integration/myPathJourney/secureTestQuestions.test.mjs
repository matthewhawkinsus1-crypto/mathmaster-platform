// Secure Test questions have a collection of their own, which no client reads
// (lib/testOnlyQuestions.js; firestore.rules). The real import and the real
// Test Cycle callables against a real Firestore.
//
// HOW TO RUN:  npm run test:my-path-journey:emulator
//
// The bundled secure families are loaded by file and never printed. "New
// numbers" here are the test's own stand-ins (withNewNumbers).

import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { db, emptyProject, fns, repo } from './journeyHarness.mjs';
import { TEST_ON_HOLD } from '../../../functions/shared/heldSecureQuestions.mjs';
import { certAssessmentPolicy, certAssignment } from '../../fixtures/testCycleCertificationFixture.mjs';
import { publishedSecureFiles, withNewNumbers } from '../support/testGivenBeforeTheHold.mjs';

const require = createRequire(import.meta.url);
const { ROOT_ADMIN_EMAIL } = require(path.join(repo, 'functions/lib/auth.js'));
const { compilePathRecordForStorage } = require(path.join(repo, 'functions/lib/pathFirestoreShape.js'));

const TEACHER = 'closed-teacher@example.com';
const CLASS_ID = 'closed-class';
const STUDENT = 'closed-student';
const ASSIGNMENT = 'closed-assignment';
const signedIn = (uid, token, data) => ({ auth: { uid, token: { email_verified: true, ...token } }, data, rawRequest: { headers: {} } });
const asRoot = (data) => signedIn('closed-root', { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL }, data);
const asAdministrator = (data) => signedIn('closed-admin', { role: 'teacher', admin: true, email: 'closed-admin@example.com' }, data);
const asTeacher = (data) => signedIn('closed-teacher', { role: 'teacher', email: TEACHER }, data);
const asStudent = (data) => signedIn('closed-student', { role: 'student', studentId: STUDENT, email: 'closed-student@example.com' }, data);
const importing = (items, options = {}) => fns.seedPathQuestionBank.run(asRoot({ items, ...options }));
const idsIn = async (name) => (await db.collection(name).get()).docs.map(({ id }) => id).sort();
const CLOSED = 'secureTestQuestions';
const BANK = 'pathQuestionBank';

// The smaller file: the emulator never answers a write over 4 MB.
const published = publishedSecureFiles().sort((a, b) => a.length - b.length)[0];
// Marked in their words too, so that a question can be told apart once it has reached a student.
const MARK = 'Imported question.';
const fresh = published.map(withNewNumbers).map((family) => ({
  ...family, variants: family.variants.map((variant) => ({ ...variant, prompt: `${MARK} ${variant.prompt ?? family.prompt}` })),
}));
const ids = published.map(({ id }) => id).sort();
const practice = {
  id: 'closed-practice', active: true, courseId: 'algebra1', alignmentKeys: ['texas:A.5A'], familyId: 'mathmaster:A.5A:closed:practice', familyVersion: 1,
  questionType: 'response', activityRole: 'practice', difficultyBand: 3, dok: 2, calculatorPolicy: 'inherit', prompt: 'Pick the number that is 1 more than 40.',
  responseFields: [{ id: 'answer', label: 'Answer', inputProfile: 'choice', expected: 'right', choices: [{ id: 'right', label: '41' }, { id: 'low', label: '39' }] }],
};
const assignment = {
  ...certAssignment({ classIds: [CLASS_ID], assignmentId: ASSIGNMENT, prefix: 'closed_' }),
  title: 'Closed',
  assessmentPolicy: { ...certAssessmentPolicy(), retest: { ...certAssessmentPolicy().retest, questionCount: published.length } },
  testBlueprint: {
    blueprintId: ASSIGNMENT, version: 1, title: 'Closed', courseId: published[0].courseId, timeLimitSeconds: 3600,
    targets: published.map((family, index) => ({
      targetId: `t${index}`, alignmentKey: family.alignmentKeys[0], label: `Target ${index + 1}`, dok: family.dok, difficultyBand: family.difficultyBand,
      representation: family.representation, questionCount: 1, anchor: index === 0, familyIds: [family.id],
    })),
  },
};
const errors = async () => (await fns.preflightTestCycleCandidate.run(asTeacher({ assignment }))).preflight.errors;
/** The bank as it is before anything is imported: it holds the published questions. */
const oldOnesInTheBank = async () => {
  const batch = db.batch();
  published.forEach((family) => batch.set(db.collection(BANK).doc(family.id), compilePathRecordForStorage(family).document));
  await batch.commit();
};

beforeEach(emptyProject);

test('an import puts a Test question in its own collection and a practice question in the bank', async () => {
  const items = [practice, ...fresh];
  const looked = await importing(items, { dryRun: true });
  assert.deepEqual([looked.imported, looked.wouldAccept, looked.rejected], [false, items.length, []]);
  assert.deepEqual([await idsIn(CLOSED), await idsIn(BANK)], [[], []], 'a dry run writes nothing');

  const answer = await importing(items);
  assert.deepEqual([answer.imported, answer.accepted], [true, items.length]);
  assert.deepEqual([await idsIn(CLOSED), await idsIn(BANK)], [ids, [practice.id]]);
  assert.ok(!JSON.stringify(answer).includes('responseFields') && !JSON.stringify(answer).includes(MARK), 'the answer says nothing of the questions');
  const stored = (await db.collection(CLOSED).doc(ids[0]).get()).data();
  assert.equal(stored.seededBy, 'closed-root');
  assert.equal('district' in stored, false, 'the platform\'s, no district\'s');
  const [entry] = (await db.collection('adminAuditLog').get()).docs.map((snapshot) => snapshot.data()).filter(({ action }) => action === 'path_bank_seeded');
  assert.equal(entry.details[CLOSED], ids.length);
});

test('all or nothing: one bad question and neither collection is written', async () => {
  const answer = await importing([practice, ...fresh.slice(0, 2), { ...fresh[2], alignmentKeys: [] }]);
  assert.equal(answer.imported, false);
  assert.equal(answer.rejected.length, 1);
  assert.deepEqual([await idsIn(CLOSED), await idsIn(BANK)], [[], []]);
});

test('only the root administrator imports', async () => {
  for (const request of [asAdministrator, asTeacher, asStudent]) {
    // eslint-disable-next-line no-await-in-loop
    const error = await fns.seedPathQuestionBank.run(request({ items: [fresh[0]] })).then(() => null, (caught) => caught);
    assert.equal(error?.code, 'permission-denied');
  }
  assert.deepEqual(await idsIn(CLOSED), []);
});

test('importing new numbers ends the hold though the old questions are still in the bank, and a student is given the new ones', async () => {
  await oldOnesInTheBank();
  assert.deepEqual(await errors(), [TEST_ON_HOLD]);
  await importing(fresh.slice(1));
  assert.deepEqual(await errors(), [TEST_ON_HOLD], 'one question still has only its old numbers');
  await importing(fresh.slice(0, 1));
  assert.deepEqual(await errors(), []);

  await db.collection('classes').doc(CLASS_ID).set({ name: 'Closed', course: 'algebra1', courseLevel: 'standard', period: 'Period 3', teacherOfRecord: TEACHER, status: 'active' });
  await db.collection('grades').doc(STUDENT).set({
    displayName: STUDENT, classId: CLASS_ID, classPeriod: 'Period 3', assignedTeacherEmail: TEACHER, status: 'active',
    gradesByAssignment: { [ASSIGNMENT]: { 0: { status: 'correct' }, 1: { status: 'correct' } } },
  });
  await db.collection('assignments').doc(ASSIGNMENT).set({ ...assignment, teacherOfRecord: TEACHER, teacherEmail: TEACHER });
  await fns.assignTestCycleSessions.run(asTeacher({ assignmentId: ASSIGNMENT, classId: CLASS_ID }));
  const [session] = (await db.collection('examSessions').get()).docs;
  const examSessionId = session.id;
  await fns.startSecureExamSession.run(asStudent({ examSessionId }));
  const { questionInstance } = await fns.issueSecureExamQuestion.run(asStudent({ examSessionId, position: 0 }));
  assert.ok(questionInstance.prompt.startsWith(MARK), 'the imported question, not the one in the bank');
});

test('the closed collection is read first: an old question there holds the Test, whatever the bank says', async () => {
  const batch = db.batch();
  fresh.forEach((family) => batch.set(db.collection(BANK).doc(family.id), compilePathRecordForStorage(family).document));
  await batch.commit();
  assert.deepEqual(await errors(), [], 'the bank alone still serves a Test');
  await importing([published[0]]);
  assert.deepEqual(await errors(), [TEST_ON_HOLD]);
});

/* --- withdrawing one ------------------------------------------------------- */

const readiness = async () => (await fns.preflightTestCycleCandidate.run(asTeacher({ assignment }))).preflight;
const activeIn = async (name) => (await db.collection(name).doc(fresh[0].id).get()).data()?.active;
const newOnesInTheBank = async () => {
  const batch = db.batch();
  fresh.forEach((family) => batch.set(db.collection(BANK).doc(family.id), compilePathRecordForStorage(family).document));
  await batch.commit();
};

for (const [where, put, bank, closed] of [
  ['the bank only, as today', newOnesInTheBank, false, undefined],
  ['its own place, with the old copy still in the bank', async () => { await newOnesInTheBank(); await importing(fresh); }, false, false],
  ['its own place only', () => importing(fresh), undefined, false],
]) {
  test(`a Test question is withdrawn from a Test wherever it is kept: ${where}`, async () => {
    await put();
    assert.deepEqual(await errors(), []);
    const answer = await fns.withdrawQuestionFromPathBank.run(asRoot({ bankId: fresh[0].id }));
    assert.deepEqual([answer.bankId, answer.active], [fresh[0].id, false]);
    assert.deepEqual([await activeIn(BANK), await activeIn(CLOSED)], [bank, closed]);
    const { blocked, unavailableFamilies } = await readiness();
    assert.equal(blocked, true, 'the Test cannot be given with it');
    assert.deepEqual(unavailableFamilies.map(({ familyId, status }) => [familyId, status]), [[fresh[0].id, 'retired']]);
    assert.equal((await db.collection(closed === undefined ? BANK : CLOSED).doc(fresh[1].id).get()).data().active, true, 'only the one named');
  });
}

test('My Math Path and Live Challenge never see the closed collection', async () => {
  await importing(fresh);
  const skill = published[0].alignmentKeys[0];
  await db.collection('classes').doc(CLASS_ID).set({ teacherOfRecord: TEACHER, status: 'active', course: 'algebra1', period: '2', name: 'Closed' });
  await db.collection('grades').doc(STUDENT).set({ studentId: STUDENT, assignedTeacherEmail: TEACHER, classId: CLASS_ID, classPeriod: '2' });
  const game = await fns.createLiveChallenge.run(asTeacher({ classId: CLASS_ID, roundCount: 1, roundSeconds: 60, questionIds: [ids[0]] })).then(() => null, (error) => error);
  assert.match(String(game?.message), /needs at least 3 usable questions/);
  const path = await fns.startMyMathPathSession.run(asStudent({ targetAlignmentKey: skill }))
    .then((started) => fns.issueNextQuestion.run(asStudent({ sessionId: started.sessionId || started.session.sessionId })))
    .then(() => null, (error) => error);
  assert.match(String(path?.message), /not published|No active secure question family/);
});
