// "Under review" (owner 2026-12-03): a teacher marked a student's work on an
// assignment for academic-integrity review and has not closed the review.
// While it is open, the TEAMS sync does not raise a lower grade typed into
// TEAMS for that student and assignment. It changes no grade.
//
//   functions/shared/integrityReviewHolds.mjs   which reviews are open, and
//                                               which target rows they hold
//   functions/lib/teamsSyncReviewHolds.js       the class's review events
//   functions/gradingFunctions.js               writeTeamsSyncTargets: both
//                                               ways of publishing pass here
//   src/platform/teacher/openIntegrityReviewList.js, StudentSupportDashboard
//                                               the teacher closes a review
// Synthetic students, on the synthetic TEAMS gradebook.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

import { INTEGRITY_REVIEW_EVENT_KINDS, applyIntegrityReviewHolds, openIntegrityReviews } from '../../functions/shared/integrityReviewHolds.mjs';
import * as server from '../../functions/shared/teamsSyncServer.mjs';
import { TEAMS_CELL_STATUS, TEAMS_EXCEPTION, runTeamsSync } from '../../src/platform/gradeTransfer/teamsSync.js';
import { groupTeamsExceptions } from '../../src/platform/gradeTransfer/teamsSyncPanelModel.js';
import { closeIntegrityReviewEvent, openIntegrityReviewList } from '../../src/platform/teacher/openIntegrityReviewList.js';
import { hasDismissedSignal } from '../../src/platform/teacher/studentSupportSignals.js';
import { createTeamsTestGradebook } from './helpers/teamsTestGradebook.mjs';
import { functionsDeclaration } from './helpers/functionsBackendSource.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const require = createRequire(import.meta.url);
const { REVIEW_EVENT_FIELDS, readClassIntegrityReviewEvents } = require('../../functions/lib/teamsSyncReviewHolds.js');

const CLASS = 'alg2p2';
const at = (minute) => `2026-12-03T15:${String(minute).padStart(2, '0')}:00.000Z`;
let nextId = 1;
const event = (kind, stage, minute, extra = {}) => ({ id: `e${nextId++}`, kind, stage, classId: CLASS, studentId: 'u-ben', assignmentId: 'nth-roots', sessionKey: 'u-ben|nth-roots|1', createdAt: at(minute), ...extra });
const mark = (minute, extra) => event('integrityReview', 'teacherConfirmed', minute, extra);
const dismissal = (minute, extra) => event('signalDismissed', 'dismissed', minute, extra);
const BEN_ROOTS = [{ studentId: 'u-ben', assignmentId: 'nth-roots' }];

test('a review is open from the teacher\'s mark until it is dismissed, resolved or decided', () => {
  assert.deepEqual(openIntegrityReviews([]), []);
  assert.deepEqual(openIntegrityReviews([mark(1)]), BEN_ROOTS);
  // Dismissed: the same work session, at or after the mark.
  assert.deepEqual(openIntegrityReviews([mark(1), dismissal(2)]), []);
  assert.deepEqual(openIntegrityReviews([mark(1), dismissal(1)]), [], 'in the same minute');
  assert.deepEqual(openIntegrityReviews([dismissal(1), mark(2)]), BEN_ROOTS, 'a dismissal before the mark closes nothing: the teacher looked again');
  assert.deepEqual(openIntegrityReviews([mark(1), dismissal(2, { sessionKey: 'u-ben|nth-roots|2' })]), BEN_ROOTS, 'another session\'s dismissal');
  // ...or the assignment, when either names no session.
  assert.deepEqual(openIntegrityReviews([mark(1), dismissal(2, { sessionKey: null })]), []);
  assert.deepEqual(openIntegrityReviews([mark(1, { sessionKey: null }), dismissal(2)]), []);
  assert.deepEqual(openIntegrityReviews([mark(1), dismissal(2, { sessionKey: null, assignmentId: 'lines' })]), BEN_ROOTS, 'another assignment\'s');
  assert.deepEqual(openIntegrityReviews([mark(1), dismissal(2, { sessionKey: null, assignmentId: null })]), BEN_ROOTS, 'one that names no work');
  assert.deepEqual(openIntegrityReviews([mark(1), dismissal(2, { studentId: 'u-ada' })]), BEN_ROOTS, 'another student\'s');
  assert.deepEqual(openIntegrityReviews([mark(1), event('signalDismissed', 'teacherConfirmed', 2)]), BEN_ROOTS, 'only a dismissal dismisses');
  // Resolved: a resolution that points at the mark.
  const marked = mark(1);
  assert.deepEqual(openIntegrityReviews([marked, event('resolved', 'resolved', 2, { resolvesEventId: marked.id })]), []);
  assert.deepEqual(openIntegrityReviews([marked, event('resolved', 'resolved', 2, { evidence: { sourceEventId: marked.id } })]), []);
  assert.deepEqual(openIntegrityReviews([marked, event('resolved', 'resolved', 2, { resolvesEventId: 'another' })]), BEN_ROOTS);
  // Decided: a confirmed consequence for that student and assignment.
  assert.deepEqual(openIntegrityReviews([mark(1), event('academicIntegrityIncident', 'teacherConfirmed', 5, { sessionKey: null })]), []);
  assert.deepEqual(openIntegrityReviews([mark(1), event('academicIntegrityIncident', 'teacherConfirmed', 5, { assignmentId: 'lines' })]), BEN_ROOTS);
  assert.deepEqual(openIntegrityReviews([event('academicIntegrityIncident', 'teacherConfirmed', 1), mark(5)]), BEN_ROOTS, 'marked again after an earlier decision');
});

test('two marks and one dismissal: the review that was not dismissed still holds', () => {
  const second = { sessionKey: 'u-ben|nth-roots|2' };
  assert.deepEqual(openIntegrityReviews([mark(1), mark(3, second), dismissal(4)]), BEN_ROOTS, 'two work sessions marked, one dismissed');
  assert.deepEqual(openIntegrityReviews([mark(1), mark(3, second), dismissal(4), dismissal(5, second)]), []);
  assert.deepEqual(openIntegrityReviews([mark(1), mark(3), dismissal(4)]), [], 'the same session marked twice is one review');
  assert.deepEqual(openIntegrityReviews([mark(1), dismissal(2), mark(3)]), BEN_ROOTS, 'marked again after the dismissal');
  // "Close review" names the assignment and no session: it closes them all.
  assert.deepEqual(openIntegrityReviews([mark(1), mark(3, second), dismissal(4, { sessionKey: null })]), []);
});

test('only a teacher\'s mark that names a student and an assignment opens a review, and only ids come out', () => {
  assert.deepEqual(openIntegrityReviews([event('integrityReview', 'systemSignal', 1)]), [], 'the automatic signal opens nothing');
  assert.deepEqual(openIntegrityReviews([mark(1, { assignmentId: null })]), [], 'no assignment, nothing to hold');
  assert.deepEqual(openIntegrityReviews([mark(1, { studentId: '' })]), []);
  assert.deepEqual(openIntegrityReviews([event('offTaskConcern', 'teacherConfirmed', 1), event('parentFollowUp', 'teacherConfirmed', 1)]), []);
  assert.deepEqual(openIntegrityReviews([null, 'x', mark(1)]), BEN_ROOTS);
  const noisy = mark(1, { note: 'Copied from Ada', summary: 'Teacher marked…', studentName: 'Ben Ortiz', createdByEmail: 'teacher@example.org', evidence: { rapidCorrect: 9 } });
  assert.deepEqual(openIntegrityReviews([noisy, mark(2, { studentId: 'u-ada', assignmentId: 'lines' })]), [{ studentId: 'u-ada', assignmentId: 'lines' }, ...BEN_ROOTS]);
  // Times: the server's own stamp when there is one.
  const stamped = (minute) => ({ toMillis: () => Date.parse(at(minute)) });
  assert.deepEqual(openIntegrityReviews([mark(9, { createdAtServer: stamped(1) }), dismissal(0, { createdAtServer: stamped(2) })]), []);
  assert.deepEqual(INTEGRITY_REVIEW_EVENT_KINDS, ['integrityReview', 'signalDismissed', 'resolved', 'academicIntegrityIncident']);
});

test('the teacher\'s screens and the server pair a dismissal with a mark the same way', () => {
  // The screens hide a signal once it is dismissed (hasDismissedSignal); the same dismissal closes the review.
  for (const closing of [dismissal(2), dismissal(2, { sessionKey: null }), dismissal(2, { sessionKey: 'u-ben|nth-roots|2' }), dismissal(2, { studentId: 'u-ada' }), dismissal(2, { sessionKey: null, assignmentId: 'lines' })]) {
    const marked = mark(1);
    const hidden = hasDismissedSignal({ supportEvents: [closing], studentId: marked.studentId, assignmentId: marked.assignmentId, sessionKey: marked.sessionKey, afterMs: Date.parse(marked.createdAt) });
    assert.equal(openIntegrityReviews([marked, closing]).length === 0, hidden, JSON.stringify(closing));
  }
});

/* ───────────── which rows are held ───────────── */

const row = (studentId, grade, extra = {}) => ({ studentId, sisStudentId: `15${studentId.length}`, grade, ...extra });
const targetOf = (key, rows) => ({ key, name: key, rows });
const SECTIONS = ['warmup', 'classwork', 'practice', 'dol'];

test('a review holds that student\'s rows in every lesson section of that assignment, and nothing else', () => {
  const targets = [
    ...SECTIONS.map((section) => targetOf(`${CLASS}__nth-roots__${section}`, [row('u-ada', 90), row('u-ben', 80)])),
    targetOf(`${CLASS}__lines__dol`, [row('u-ben', 70)]),
    targetOf(`${CLASS}__unit-test`, [row('u-ben', 60), row('u-ada', 95)]),
    targetOf(`${CLASS}__nth-roots-2__dol`, [row('u-ben', 50)]),
  ];
  const held = applyIntegrityReviewHolds({ classId: CLASS, targets, reviews: [...BEN_ROOTS, { studentId: 'u-ada', assignmentId: 'unit-test' }] });
  assert.deepEqual(held.map((target) => [target.key, target.rows.filter((entry) => entry.holdRaise).map((entry) => entry.studentId)]), [
    ...SECTIONS.map((section) => [`${CLASS}__nth-roots__${section}`, ['u-ben']]),
    [`${CLASS}__lines__dol`, []],
    [`${CLASS}__unit-test`, ['u-ada']],
    [`${CLASS}__nth-roots-2__dol`, []],
  ]);
  assert.deepEqual(held[0].rows, [row('u-ada', 90), { ...row('u-ben', 80), holdRaise: true }], 'nothing else on a row changes');
  assert.deepEqual(applyIntegrityReviewHolds({ classId: CLASS, targets, reviews: [] }), targets);
  assert.deepEqual(applyIntegrityReviewHolds({ classId: 'another', targets, reviews: BEN_ROOTS }), targets, 'another class\'s targets');
});

test('only the log decides: a hold a browser sent is dropped, and a confirmed consequence is never held', () => {
  const targets = [targetOf(`${CLASS}__nth-roots__dol`, [row('u-ada', 90, { holdRaise: true }), row('u-ben', 0, { verdict: true, holdRaise: true }), row('u-cal', 0, { verdict: true })])];
  assert.deepEqual(applyIntegrityReviewHolds({ classId: CLASS, targets, reviews: [...BEN_ROOTS, { studentId: 'u-cal', assignmentId: 'nth-roots' }] })[0].rows, [
    row('u-ada', 90), row('u-ben', 0, { verdict: true }), row('u-cal', 0, { verdict: true }),
  ]);
});

/* ───────────── through the sync: mark, dismiss, resolve, decide ───────────── */

const REF = 'DESOTO-HS-ALG2-P2';
const BEN = '1500102'; const ADA = '1500101';
const NAME = 'Nth Roots - Classwork';
const KEY = `${CLASS}__nth-roots__classwork`;
const teams = () => {
  const gradebook = createTeamsTestGradebook({ sections: { [REF]: {
    markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18', locked: false }],
    categories: { Daily: 60, Test: 40 },
    roster: [ADA, BEN].map((sisStudentId) => ({ sisStudentId, enteredOn: '2026-08-13' })),
  } } });
  const lesson = gradebook.teacherCreateColumn(REF, { name: NAME, category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-12-01', dueDate: '2026-12-02' });
  // The teacher typed 65 for Ben and 60 for Ada; MathMaster has 80 and 90.
  gradebook.teacherEnter(lesson, BEN, 65);
  gradebook.teacherEnter(lesson, ADA, 60);
  return { gradebook, lesson };
};
const clock = () => { let tick = 0; return () => new Date(Date.UTC(2026, 11, 3, 16, 0, tick++)).toISOString(); };
// What the server stores for the class from what was published and the review log, then one sync.
const publishAndSync = async (gradebook, events, ledger = {}, rows = [{ studentId: 'u-ada', sisStudentId: ADA, grade: 90 }, { studentId: 'u-ben', sisStudentId: BEN, grade: 80 }]) => {
  const published = [{ key: KEY, classId: CLASS, teamsSectionRef: REF, name: NAME, category: 'Daily', assignedDate: '2026-12-01', dueDate: '2026-12-02', closed: true, countedWeight: 1, withheld: [], excused: [], rows }];
  const [target] = applyIntegrityReviewHolds({ classId: CLASS, targets: published, reviews: openIntegrityReviews(events) });
  return runTeamsSync({ targets: [target], ledger, adapter: gradebook, now: clock() });
};

test('mark → held; dismiss → raised by the next sync', async () => {
  const { gradebook, lesson } = teams();
  let result = await publishAndSync(gradebook, [mark(1)]);
  assert.equal(gradebook.cell(lesson, BEN), 65, 'held: TEAMS keeps the typed grade');
  assert.equal(gradebook.cell(lesson, ADA), 90, 'another student is raised as usual');
  const [held] = result.exceptions;
  assert.deepEqual([result.exceptions.length, held.code, held.studentId, held.teams, held.mathmaster], [1, TEAMS_EXCEPTION.RAISE_HELD_FOR_REVIEW, 'u-ben', 65, 80]);
  assert.equal(result.plans[0].cells.find((cell) => cell.sisStudentId === BEN).status, TEAMS_CELL_STATUS.PRESERVED);
  // The teacher is told it waits on their integrity review, and for which lesson.
  assert.match(held.message, /you marked this student's work on this assignment for integrity review/);
  const [group] = groupTeamsExceptions([{ ...held, lesson: NAME, sectionRef: REF }], () => 'Ben Ortiz');
  assert.equal(group.title, 'Raises waiting for your integrity review');
  assert.deepEqual([group.items[0].who, group.items[0].where, group.items[0].values], ['Ben Ortiz', `${NAME} · TEAMS ${REF}`, 'TEAMS 65 · MathMaster 80']);

  result = await publishAndSync(gradebook, [mark(1), dismissal(2)], result.ledger);
  assert.equal(gradebook.cell(lesson, BEN), 80, 'dismissed: raised');
  assert.deepEqual(result.exceptions, []);
});

test('resolve with a consequence → the 0 is written; resolve without one → raised', async () => {
  // With a consequence: MathMaster's grade is now a confirmed 0 (the row's verdict), and the incident closes the review.
  const first = teams();
  let result = await publishAndSync(first.gradebook, [mark(1)]);
  assert.equal(first.gradebook.cell(first.lesson, BEN), 65);
  const decided = [mark(1), event('academicIntegrityIncident', 'teacherConfirmed', 5, { sessionKey: null })];
  result = await publishAndSync(first.gradebook, decided, result.ledger, [{ studentId: 'u-ada', sisStudentId: ADA, grade: 90 }, { studentId: 'u-ben', sisStudentId: BEN, grade: 0, verdict: true }]);
  assert.equal(first.gradebook.cell(first.lesson, BEN), 0);
  assert.deepEqual(result.exceptions, []);
  // The consequence wins even if the review were still open.
  const still = teams();
  await publishAndSync(still.gradebook, [mark(1)], {}, [{ studentId: 'u-ben', sisStudentId: BEN, grade: 0, verdict: true }]);
  assert.equal(still.gradebook.cell(still.lesson, BEN), 0);

  // Without one: a resolution that points at the mark.
  const second = teams();
  const marked = mark(1);
  result = await publishAndSync(second.gradebook, [marked]);
  assert.equal(second.gradebook.cell(second.lesson, BEN), 65);
  await publishAndSync(second.gradebook, [marked, event('resolved', 'resolved', 3, { resolvesEventId: marked.id })], result.ledger);
  assert.equal(second.gradebook.cell(second.lesson, BEN), 80);
});

test('a review never lowers a grade, never stops a blank being filled, and another assignment is not held', async () => {
  const { gradebook, lesson } = teams();
  gradebook.teacherEnter(lesson, BEN, 95);
  gradebook.teacherClear(lesson, ADA);
  await publishAndSync(gradebook, [mark(1), mark(1, { studentId: 'u-ada' })]);
  assert.equal(gradebook.cell(lesson, BEN), 95);
  assert.equal(gradebook.cell(lesson, ADA), 90);
  const other = teams();
  await publishAndSync(other.gradebook, [mark(1, { assignmentId: 'lines' })]);
  assert.equal(other.gradebook.cell(other.lesson, BEN), 80, 'a review of other work holds nothing here');
});

/* ───────────── the server: what is read, and where it is applied ───────────── */

test('the server reads only the class\'s review events, and only the fields the pairing needs', async () => {
  const stored = [
    { ...mark(1), note: 'Copied from Ada', summary: 'Teacher marked…', studentName: 'Ben Ortiz', createdByEmail: 'teacher@example.org', evidence: { rapidCorrect: 9, resolvesEventId: '' } },
    dismissal(2, { studentId: 'u-ada' }),
    { ...mark(1), classId: 'another-class' },
    event('liveAttendance', 'teacherConfirmed', 1),
  ];
  const queries = [];
  const db = { collection: (name) => {
    const state = { name, filters: [], fields: null };
    const query = {
      where(field, op, value) { state.filters.push([field, op, value]); return query; },
      select(...fields) { state.fields = fields; return query; },
      async get() {
        queries.push(state);
        const pick = (record, path) => path.split('.').reduce((value, part) => value?.[part], record);
        const docs = stored.filter((record) => state.filters.every(([field, , value]) => record[field] === value));
        return { docs: docs.map((record) => ({ id: record.id, data: () => Object.fromEntries(state.fields.filter((field) => !field.includes('.') && record[field] !== undefined).map((field) => [field, pick(record, field)])) })) };
      },
    };
    return query;
  } };
  const events = await readClassIntegrityReviewEvents(db, CLASS, INTEGRITY_REVIEW_EVENT_KINDS);
  assert.deepEqual(queries.map((query) => [query.name, query.filters]), INTEGRITY_REVIEW_EVENT_KINDS.map((kind) => ['studentSupportEvents', [['classId', '==', CLASS], ['kind', '==', kind]]]), 'equality filters only: no index is added');
  assert.equal(events.length, 2, 'not another class\'s, and not attendance');
  assert.deepEqual(openIntegrityReviews(events), BEN_ROOTS);
  assert.doesNotMatch(JSON.stringify(events), /Copied|Teacher marked|Ben Ortiz|teacher@|rapidCorrect/);
  for (const field of ['note', 'summary', 'studentName', 'evidence', 'actor', 'createdByEmail', 'authorizedTeacherEmails', 'participantRole']) assert.ok(!REVIEW_EVENT_FIELDS.includes(field), field);
  assert.equal(events[0].id, stored[0].id, 'the document id, which a resolution points at');
});

test('both ways of publishing set the hold on the server, after the roster check, from the log alone', () => {
  const write = executableSource(functionsDeclaration('writeTeamsSyncTargets'));
  // The roster check, then a waived Unit Test Review excused from its Test
  // Cycle record (review of #739, teamsTestCycleReview.test.mjs): that
  // checked set is `normalized`, what the passes and holds below read.
  assert.match(write, /const \{ targets: categorized, droppedRows \} = teamsSyncInput\(module, \(\) => module\.normalizeTeamsTargets\(/);
  assert.match(write, /const normalized = module\.applyTeamsReviewWaivers\(\{ classId, targets: categorized, /);
  // Between the roster check and the holds, the class's Practice Passes are
  // applied to the checked set with the same reviews (teamsPracticePass.mjs,
  // tests/platform/teamsPracticePass.test.mjs), and the holds go on its result.
  assert.match(write, /const reviews = module\.openIntegrityReviews\(await readClassIntegrityReviewEvents\(db, classId, module\.INTEGRITY_REVIEW_EVENT_KINDS\)\);/);
  // (The uses the server read, `activeUses`, ride along: review of #690 (2).)
  assert.match(write, /const passes = module\.applyTeamsPracticePassGrades\(\{ classId, classState, targets: normalized, (?:activeUses, )?reviews, [^}]*\}\);\s*const held = module\.applyIntegrityReviewHolds\(\{ classId, targets: passes\.targets, reviews \}\);/);
  assert.ok(write.indexOf('const reviews =') < write.indexOf('const passes ='), 'the passes see the reviews');
  assert.ok(write.indexOf('applyIntegrityReviewHolds') < write.indexOf('collection("teamsSyncTargets")'), 'before anything is stored');
  const afterPasses = write.indexOf('const held = module.applyIntegrityReviewHolds(');
  assert.ok(afterPasses > 0);
  assert.doesNotMatch(write.slice(afterPasses), /normalized/, 'what is stored is the held set');
  assert.equal((write.match(/passes\.targets/g) || []).length, 1, 'the passed set is used once: handed to the holds');
  // The held set then goes through the class's make-up rules, which keep
  // every hold (tests/platform/teamsMakeupRules.test.mjs), and that is stored.
  assert.match(write, /module\.applyTeamsMakeupRules\(\{\s*classId,\s*classState,\s*targets: held,/);
  assert.match(write, /const targets = makeup\.targets;/);
  assert.equal((write.match(/\bheld\b/g) || []).length, 2, 'the held set is used once: handed to the rules');
  // The button and the schedule both write through it (teamsSyncCallables.test.mjs pins that).
  assert.match(executableSource(functionsDeclaration('publishTeamsSyncTargets')), /return writeTeamsSyncTargets\(/);
  assert.match(executableSource(functionsDeclaration('publishTeamsSyncTargetsOnSchedule')), /=> writeTeamsSyncTargets\(/);
  assert.equal(server.openIntegrityReviews, openIntegrityReviews);
  assert.equal(server.applyIntegrityReviewHolds, applyIntegrityReviewHolds);
  // A hold sent by a browser passes the roster check as before and is then replaced (above).
  const roster = server.teamsRosterIndex([{ id: 'u-ben', sisStudentId: BEN }]);
  const { targets: [kept] } = server.normalizeTeamsTargets({ classId: CLASS, roster, targets: [{ key: KEY, name: NAME, category: 'Daily', dueDate: '2026-12-02', closed: true, rows: [{ studentId: 'u-ben', sisStudentId: BEN, grade: 80, holdRaise: true }] }] });
  assert.deepEqual(applyIntegrityReviewHolds({ classId: CLASS, targets: [kept], reviews: [] })[0].rows, [{ studentId: 'u-ben', sisStudentId: BEN, grade: 80 }]);
});

/* ───────────── the teacher closes a review ───────────── */
// (What a student is told, "Your teacher needs to review this grade.", is
// myTeamsGrades.mjs's and is tested with it: it reads the same `holdRaise`.)

test('Student Support lists the open reviews, and "Close review" closes every mark of that work', () => {
  const second = { sessionKey: 'u-ben|nth-roots|2' };
  const events = [
    mark(1, { studentName: 'Ben Ortiz', assignmentTitle: 'Nth Roots' }), mark(3, { ...second, studentName: 'Ben Ortiz' }),
    mark(2, { studentId: 'u-ada', assignmentId: 'lines', assignmentTitle: 'Lines' }), dismissal(4, { studentId: 'u-ada', assignmentId: 'lines', sessionKey: null }),
  ];
  const list = openIntegrityReviewList(events);
  assert.deepEqual(list, [{ key: 'u-ben|nth-roots', studentId: 'u-ben', studentName: 'Ben Ortiz', assignmentId: 'nth-roots', assignmentTitle: 'Nth Roots', markedAt: at(3) }]);
  const closing = closeIntegrityReviewEvent(list[0]);
  assert.deepEqual(closing, { kind: 'signalDismissed', stage: 'dismissed', studentId: 'u-ben', studentName: 'Ben Ortiz', assignmentId: 'nth-roots', assignmentTitle: 'Nth Roots', sessionKey: null, summary: 'Teacher closed the integrity review with no consequence.' });
  assert.deepEqual(openIntegrityReviewList([...events, { ...closing, id: 'closed', classId: CLASS, createdAt: at(9) }]), []);
  assert.deepEqual(openIntegrityReviewList(null), []);
  const screen = readFileSync(new URL('../../src/components/teacher/StudentSupportDashboard.jsx', import.meta.url), 'utf8');
  assert.match(screen, /const openReviews = useMemo\(\(\) => openIntegrityReviewList\(namedClassEvents\), \[namedClassEvents\]\);/);
  assert.match(screen, /onClick=\{\(\) => record\(closeIntegrityReviewEvent\(review\)\)\}>Close review<\/button>/);
  assert.match(screen, /A review is not a finding\./);
});
