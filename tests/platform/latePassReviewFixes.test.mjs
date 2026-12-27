// The Late Pass review findings of 2026-12-05 (PR #695, "Fixes from review"),
// each against the server code that decides it: functions/shared/latePass.mjs,
// latePassStore.mjs, sectionDeadline.mjs, studentAssignmentOverrides.mjs and
// the callable's facts in functions/rewardsFunctions.js. The rules-level
// cases (S2, S3, S9) are also in latePassRules.test.mjs; the two-at-once case
// is latePassConcurrency.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  LATE_PASS_USES_COLLECTION,
  latePassInCurrentMarkingPeriod,
  latePassIsAssessment,
  latePassQuestionLimits,
  latePassUseId,
  pickLatePassToSpend,
  restoredLatePassExpiry,
  sectionAtFullCredit,
  spendLatePass,
  teamsCurrentPeriodStart,
  undoLatePassUse,
} from '../../functions/shared/latePassStore.mjs';
import { LATE_PASS_FALLBACK_PERIOD_START } from '../../functions/shared/latePass.mjs';
import { cutoffWithoutLatePass, resolveAuthoritativeClose } from '../../functions/shared/sectionDeadline.mjs';
import {
  OVERRIDE_CHANGE,
  latePassMarkerFor,
  planStudentOverrideChange,
  studentAssignmentOverrideId,
} from '../../functions/shared/studentAssignmentOverrides.mjs';
import { memoryDb } from './helpers/latePassMemoryDb.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const NOW = Date.parse('2026-12-09T16:00:00Z'); // Wed 10:00 am Chicago
const TEACHER = 'teacher@school.org';
// Fri Dec 18, 2026, 11:59:59.999 pm Chicago: the owner's grant expiry.
const MP3_END = '2026-12-19T05:59:59.999Z';

const LESSON = {
  title: 'Lesson 4.3',
  assignedClassIds: ['c1'],
  dueAt: '2026-12-07T23:59:00-06:00',
};
const QUESTIONS = [{ activityRole: 'warmup' }, { activityRole: 'classwork' }, { activityRole: 'practice' }, { activityRole: 'dol' }];
const assess = ({ assignment }) => ({
  assignedToClass: (assignment.assignedClassIds || []).includes('c1'),
  isAssessment: latePassIsAssessment(assignment),
  indicesByRole: { warmup: [0], classwork: [1], practice: [2], dol: [3] },
  questions: assignment.runtimeQuestions || QUESTIONS,
  manuallyClosedRoles: [],
});
const programPass = (id, extra = {}) => ({
  grantId: id, rewardCode: 'latePass', category: 'pass', studentId: 's1', classId: 'c1', status: 'available',
  source: { type: 'program', id: 'late-pass-2026-27-mp3' },
  expiresAt: MP3_END, awardedAt: '2026-12-07T15:00:00.000Z', history: [], ...extra,
});
const world = (extra = {}) => ({
  'grades/s1': { classId: 'c1', assignedTeacherEmail: TEACHER, gradesByAssignment: {} },
  'classes/c1': { teacherOfRecord: TEACHER, status: 'active' },
  'assignments/a1': LESSON,
  'assignments/a2': { ...LESSON, title: 'Lesson 4.4' },
  'rewardGrants/lp1': programPass('lp1'),
  'rewardGrants/lp2': programPass('lp2'),
  ...extra,
});
const spend = (db, assignmentId = 'a1', options = {}) => spendLatePass(db, { studentId: 's1', assignmentId, assess, nowMs: NOW, ...options });
const reason = (code) => (error) => error?.name === 'LatePassError' && error.detail?.reason === code;
const overrideOf = (db, assignmentId = 'a1') => db.store.get(`studentAssignmentOverrides/${studentAssignmentOverrideId('s1', assignmentId)}`);

/* ------------------------------------------------------------------- S1 */

test('S1: a pass from the owner\'s grant comes back from an undo with its own expiry, never past the marking period', async () => {
  // Undone on Thursday Dec 17: "7 days from now" would be Dec 24, past MP3.
  const db = memoryDb(world({ 'rewardGrants/lp2': programPass('lp2', { status: 'redeemed' }) }));
  const thursday = Date.parse('2026-12-17T16:00:00Z');
  const used = await spend(db, 'a1', { nowMs: thursday });
  const undone = await undoLatePassUse(db, { useId: used.useId, reason: 'Wrong one', teacher: { email: TEACHER }, nowMs: thursday + HOUR });
  const restored = db.store.get(`rewardGrants/${undone.restoredGrantId}`);
  assert.equal(restored.expiresAt, MP3_END);
  assert.equal(restored.source.expiryFixed, true);
  // A pass given back for THAT pass keeps the date too.
  assert.equal(restoredLatePassExpiry(restored, thursday + 2 * HOUR), MP3_END);
  // Any other pass (a teacher's) still gets at least 7 days.
  const teacherPass = { expiresAt: '2026-12-11T05:59:59.999Z', source: { type: 'teacher' } };
  assert.equal(restoredLatePassExpiry(teacherPass, NOW), new Date(NOW + 7 * DAY).toISOString());
  assert.equal(restoredLatePassExpiry({ expiresAt: null, source: { type: 'program' } }, NOW), null);
});

/* ------------------------------------------------------------------- S2 */

test('S2: an undo in the middle of a window does not let the student open a second window beside it', async () => {
  const db = memoryDb(world());
  const first = await spend(db, 'a1');
  await undoLatePassUse(db, { useId: first.useId, reason: 'Wrong one', teacher: { email: TEACHER }, nowMs: NOW + HOUR });
  // The pass came back, but the a1 window still runs until NOW + 24h.
  await assert.rejects(spend(db, 'a2', { nowMs: NOW + 2 * HOUR }), reason('window-open'));
  // Nothing was spent by the refusal: two passes are available (lp1 and the restored one).
  const available = [...db.store.entries()].filter(([path, grant]) => path.startsWith('rewardGrants/') && grant.status === 'available');
  assert.equal(available.length, 2);
  // Once the undone window ends, a new use is fine.
  const later = await spend(db, 'a2', { nowMs: NOW + DAY + 1 });
  assert.equal(later.outcome, 'used');
});

/* ------------------------------------------------------------------- S4 */

test('S4: unstamped work due before the current marking period started is refused; TEAMS\'s start date is used when stored', async () => {
  // An unstamped lesson from MP1 (due Sept 15), no TEAMS read-back: refused by the fallback date.
  const mp1 = memoryDb(world({ 'assignments/a1': { ...LESSON, dueAt: '2026-09-15T23:59:00-05:00' } }));
  const before = JSON.stringify([...mp1.store]);
  await assert.rejects(spend(mp1), reason('earlier-marking-period'));
  assert.equal(JSON.stringify([...mp1.store]), before);
  // Due the day before the fallback date (Nov 1), refused; on it (Nov 2), allowed.
  const onDay = (dueAt, extra = {}) => spend(memoryDb(world({ 'assignments/a1': { ...LESSON, dueAt }, ...extra })), 'a1', { check: true });
  assert.equal((await onDay('2026-11-01T23:59:00-05:00')).reason, 'earlier-marking-period');
  assert.equal((await onDay('2026-11-02T23:59:00-06:00')).allowed, true);
  // With TEAMS's marking periods stored for the class, its start is the line (here MP3 starts Nov 9).
  const teams = { 'teamsSyncClasses/c1': { teamsColumns: { sec1: { markingPeriods: [
    { id: 'MP2', start: '2026-09-28', end: '2026-11-06' }, { id: 'MP3', start: '2026-11-09', end: '2026-12-18' },
  ] } } } };
  assert.equal((await onDay('2026-11-05T23:59:00-06:00', teams)).reason, 'earlier-marking-period');
  assert.equal((await onDay('2026-11-10T23:59:00-06:00', teams)).allowed, true);
  // The helpers.
  assert.equal(teamsCurrentPeriodStart(teams['teamsSyncClasses/c1'], '2026-12-09'), '2026-11-09');
  assert.equal(teamsCurrentPeriodStart(teams['teamsSyncClasses/c1'], '2026-10-01'), '2026-09-28');
  assert.equal(teamsCurrentPeriodStart(null, '2026-12-09'), null);
  assert.equal(LATE_PASS_FALLBACK_PERIOD_START, '2026-11-02');
  assert.equal(latePassInCurrentMarkingPeriod({}, null, { dueAtMs: Date.parse('2026-10-30T12:00:00Z') }), false);
  assert.equal(latePassInCurrentMarkingPeriod({}, null, { dueAtMs: null }), true);
  // A stamped assignment still follows its stamp, whatever its date.
  const settings = { periods: [{ id: 'mp3', order: 3 }], currentPeriodId: 'mp3' };
  assert.equal(latePassInCurrentMarkingPeriod({ gradingPeriod: { id: 'mp3' } }, settings, { dueAtMs: Date.parse('2026-09-01T12:00:00Z') }), true);
});

/* ------------------------------------------------------------------- S5 */

test('S5: a section whose questions are all used up, with no new variant to ask for, is finished: no pass is spent on it', async () => {
  const usedUp = { status: 'expired', attemptCount: 3, totalAttempts: 3, bestPartialCredit: 30 };
  const grades = { classId: 'c1', assignedTeacherEmail: TEACHER, gradesByAssignment: { a1: { 1: usedUp, 2: usedUp } } };
  const db = memoryDb(world({ 'grades/s1': grades }));
  const before = JSON.stringify([...db.store]);
  await assert.rejects(spend(db), reason('nothing-reopens'));
  assert.equal(JSON.stringify([...db.store]), before);
  // A question that can give a new variant ("Request New Question") is not finished.
  const variable = [...QUESTIONS];
  variable[2] = { activityRole: 'practice', generator: { kind: 'stepLinearEquation' } };
  const open = memoryDb(world({ 'grades/s1': grades, 'assignments/a1': { ...LESSON, runtimeQuestions: variable } }));
  const answer = await spend(open);
  assert.equal(answer.outcome, 'used');
  assert.deepEqual(answer.reopens, ['practice']);
  // An expired question with tries left is not finished.
  assert.equal(sectionAtFullCredit({ 1: { status: 'expired', attemptCount: 2 } }, [1], { 1: { maximumAttempts: 3, canReplace: false } }), false);
  // With unlimited attempts declared, nothing is final until it is correct.
  const limits = latePassQuestionLimits({ assignment: { gradingPolicy: { attemptPolicy: 'unlimited' } }, questions: QUESTIONS, role: 'classwork', indices: [1] });
  assert.ok(limits[1].maximumAttempts >= 500000);
  assert.equal(sectionAtFullCredit({ 1: usedUp }, [1], limits), false);
  // No limits known: only full credit finishes a question (the old rule).
  assert.equal(sectionAtFullCredit({ 1: usedUp }, [1]), false);
});

/* ------------------------------------------------------------------- S9 */

test('S9: a window used Friday afternoon ends with the marking period, the confirm says so, and under 2 hours is refused', async () => {
  const friday3pm = Date.parse('2026-12-18T21:00:00Z');
  const db = memoryDb(world());
  const check = await spend(db, 'a1', { check: true, nowMs: friday3pm });
  assert.equal(check.allowed, true);
  assert.equal(check.windowEndsAt, MP3_END);
  assert.equal(check.windowEndsWords, 'Fri 11:59 pm');
  assert.equal(check.windowCutShort, true);
  const used = await spend(db, 'a1', { nowMs: friday3pm });
  assert.equal(used.use.windowEndsAt, MP3_END);
  assert.equal(overrideOf(db).lateDueAt, MP3_END);
  // 10:30 pm Friday: an hour and a half left. Refused, nothing spent.
  const late = memoryDb(world());
  const before = JSON.stringify([...late.store]);
  await assert.rejects(spend(late, 'a1', { nowMs: Date.parse('2026-12-19T04:30:00Z') }), reason('window-too-short'));
  assert.equal(JSON.stringify([...late.store]), before);
  // A pass that expires later (a teacher's) is preferred over one that would leave under 2 hours.
  const soon = { grantId: 'soon', rewardCode: 'latePass', status: 'available', expiresAt: new Date(NOW + HOUR).toISOString() };
  const later = { grantId: 'later', rewardCode: 'latePass', status: 'available', expiresAt: new Date(NOW + 5 * DAY).toISOString() };
  assert.equal(pickLatePassToSpend([soon, later], NOW).grantId, 'later');
  assert.equal(pickLatePassToSpend([soon], NOW).grantId, 'soon');
});

test('S9: the confirm step shows the server\'s end time and says when the marking period cuts it short', () => {
  const dialog = executableSource(readFileSync(new URL('../../src/components/student/rewards/UseLatePassDialog.jsx', import.meta.url), 'utf8'));
  assert.match(dialog, /until \$\{answer\.windowEndsWords\}/);
  assert.match(dialog, /answer\.windowCutShort \?/);
});

/* ------------------------------------------------------------------- N1 */

test('N1: every test shape is refused with the test reason: the older Test Cycle shape, a retest, corrections', async () => {
  const olderCycle = { gradingPurpose: 'test', deliveryPolicy: { sectionGating: 'rolePolicy' }, sections: [{ role: 'review' }, { role: 'test' }] };
  const olderCycleNoTestSection = { gradingPurpose: 'test', deliveryPolicy: { sectionGating: 'rolePolicy' }, sections: [{ role: 'review' }] };
  assert.equal(latePassIsAssessment(olderCycleNoTestSection), true);
  assert.equal(latePassIsAssessment(olderCycle), true);
  assert.equal(latePassIsAssessment({ sections: [{ role: 'retest' }] }), true);
  assert.equal(latePassIsAssessment({ sections: [{ role: 'classwork', questions: [{ activityRole: 'retest' }] }] }), true);
  assert.equal(latePassIsAssessment({ questions: [{ activityRole: 'corrections' }] }), true);
  assert.equal(latePassIsAssessment({ secure: true }), true);
  assert.equal(latePassIsAssessment({}, { secureMode: true }), true);
  assert.equal(latePassIsAssessment({ sections: [{ role: 'classwork' }, { role: 'practice' }] }), false);
  const db = memoryDb(world({ 'assignments/a1': { ...LESSON, ...olderCycleNoTestSection } }));
  await assert.rejects(spend(db), reason('test-assignment'));
  const retest = memoryDb(world({ 'assignments/a1': { ...LESSON, sections: [{ role: 'retest' }] } }));
  await assert.rejects(spend(retest), reason('test-assignment'));
  // The callables' facts come from the same helper (functions/lib/latePassFacts.js,
  // shared since phase 5 with the TEAMS card's step): run it, with the
  // runtime's helpers standing in.
  const { createLatePassAssessor } = createRequire(import.meta.url)('../../functions/lib/latePassFacts.js');
  const assessForReal = await createLatePassAssessor({
    studentMatchesAssignmentAudience: () => true,
    secureAssignmentMode: (assignment) => (assignment.examMode === true ? 'exam' : null),
    runtimeIncludedQuestionIndicesForSection: () => [],
    runtimeQuestionsFromAssignment: (assignment) => assignment.runtime || [],
  });
  const factsOf = (assignment) => assessForReal({ assignment, classId: 'c1' });
  assert.equal(factsOf(olderCycleNoTestSection).isAssessment, true);
  assert.equal(factsOf({ sections: [{ role: 'retest' }] }).isAssessment, true);
  assert.equal(factsOf({ examMode: true }).isAssessment, true, 'a secure assignment mode is a test');
  assert.equal(factsOf({ sections: [{ role: 'classwork' }] }).isAssessment, false);
  assert.deepEqual(factsOf({ runtime: [{ id: 'q1' }] }).questions, [{ id: 'q1' }], 'the runtime questions (S5)');
  // ...and both callables build their facts with it.
  const source = executableSource(readFileSync(new URL('../../functions/rewardsFunctions.js', import.meta.url), 'utf8'));
  assert.match(source, /const latePassFacts = \(\) => latePassFactsLib\.createLatePassAssessor\(\{\s*studentMatchesAssignmentAudience, secureAssignmentMode, runtimeIncludedQuestionIndicesForSection, runtimeQuestionsFromAssignment,\s*\}\);/);
  assert.match(source, /assess: await latePassFacts\(\),/);
});

/* ------------------------------------------------------------------- N3 */

test('N3: a Warm-Up or exit ticket with no instruction date stays closed through a Late Pass window; Classwork opens', async () => {
  const db = memoryDb(world());
  await spend(db);
  const record = overrideOf(db);
  assert.deepEqual(record.latePass, { lateDueAt: new Date(NOW + DAY).toISOString(), cutoffBefore: new Date(Date.parse(LESSON.dueAt)).toISOString() });
  const at = NOW + HOUR;
  const close = (activityRole) => resolveAuthoritativeClose({
    assignment: db.store.get('assignments/a1'), activityRole, schedule: null, classId: 'c1', nowValue: at,
    timeZone: 'America/Chicago', studentId: 's1', privateOverride: record,
  }).closesAtMs;
  assert.equal(close('classwork'), NOW + DAY);
  assert.equal(close('practice'), NOW + DAY);
  assert.equal(close('warmup'), Date.parse(LESSON.dueAt));
  assert.equal(close('dol'), Date.parse(LESSON.dueAt));
  assert.ok(close('warmup') < at && close('dol') < at);
});

test('N3: the marker lasts only while the cutoff is what the pass set; a teacher who moves the cutoff reopens every section', () => {
  const windowEnd = new Date(NOW + DAY).toISOString();
  const marker = { lateDueAt: windowEnd, cutoffBefore: new Date(NOW - 2 * DAY).toISOString() };
  assert.deepEqual(latePassMarkerFor(marker, windowEnd), marker);
  assert.equal(latePassMarkerFor(marker, new Date(NOW + 3 * DAY).toISOString()), null);
  assert.equal(cutoffWithoutLatePass({ finalCloseAtMs: NOW + DAY, privateOverride: { latePass: marker } }), NOW - 2 * DAY);
  assert.equal(cutoffWithoutLatePass({ finalCloseAtMs: NOW + 3 * DAY, privateOverride: { latePass: marker } }), NOW + 3 * DAY);
  assert.equal(cutoffWithoutLatePass({ finalCloseAtMs: NOW + DAY, privateOverride: null }), NOW + DAY);
  // Through the planner: a later teacher extension drops it; a change that leaves the cutoff (excused) keeps it.
  const plan = (existingPrivate, change) => planStudentOverrideChange({
    assignmentId: 'a1', assignment: LESSON, studentId: 's1', existingPrivate, change,
    authorization: { classId: 'c1' }, actor: { role: 'teacher' }, nowMs: NOW, storageMode: { mirrorShared: false, sharedRetired: true },
  }).record;
  const afterPass = plan(null, { kind: OVERRIDE_CHANGE.LATE_PASS, lateDueAt: windowEnd, cutoffBefore: marker.cutoffBefore });
  assert.deepEqual(afterPass.latePass, marker);
  assert.deepEqual(plan(afterPass, { kind: OVERRIDE_CHANGE.EXCUSED, excused: true }).latePass, marker);
  const extended = plan(afterPass, { kind: OVERRIDE_CHANGE.ATTENDANCE_EXTENSION, lateDueAt: new Date(NOW + 3 * DAY).toISOString(), dateKey: '2026-12-09' });
  assert.equal(extended.lateDueAt === windowEnd, false);
  assert.equal(extended.latePass, undefined);
});

/* ------------------------------------------- what the reviewers confirmed */

test('kept: use and undo stay idempotent, and the use document is the one per (student, class, assignment)', async () => {
  const db = memoryDb(world());
  const first = await spend(db);
  assert.equal((await spend(db)).outcome, 'alreadyUsed');
  assert.equal(first.useId, latePassUseId({ studentId: 's1', classId: 'c1', assignmentId: 'a1' }));
  assert.ok(db.store.has(`${LATE_PASS_USES_COLLECTION}/${first.useId}`));
  await undoLatePassUse(db, { useId: first.useId, reason: 'x', teacher: { email: TEACHER }, nowMs: NOW + HOUR });
  assert.equal((await undoLatePassUse(db, { useId: first.useId, reason: 'x', teacher: { email: TEACHER }, nowMs: NOW + HOUR })).outcome, 'alreadyUndone');
});
