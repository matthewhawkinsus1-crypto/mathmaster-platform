// "MY TEAMS GRADE" DRAWN FROM THE REAL SERVER MODEL.
//
// The other tests of the card read a hand-written fixture. This one runs the
// server's own rules (functions/shared/myTeamsGrades.mjs planMyTeamsGrades,
// the module the live getMyTeamsGrades callable answers with) on a small
// synthetic class, reads the answer through the client
// (src/platform/student/myTeamsGrades.js) and builds the card's view from it
// (teamsGradebookModel.js). So what a student is shown is held to what the
// server really sends: its statuses, its keys, its sentences word for word,
// and nothing the server left out (a lesson that is "Not sent", a projection
// it withholds) added back by the client.
//
// Synthetic students and grades throughout.
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  MY_TEAMS_STATUS,
  PROJECTED_DISCLAIMER,
  SEND_REASONS,
  WHAT_IF_DISCLAIMER,
  planMyTeamsGrades,
} from '../../functions/shared/myTeamsGrades.mjs';
import { TEAMS_ROUTE_POSTS, applyTeamsSendRequest } from '../../functions/shared/teamsSyncServer.mjs';
import { TEAMS_COPY_VERSION } from '../../functions/shared/teamsGradebookCopy.mjs';
import { normalizeMyTeamsGrades } from '../../src/platform/student/myTeamsGrades.js';
import { TEAMS_FILTER, buildTeamsGradebook, buildWhatIfRequest, describeWhatIfAnswer, teamsItemsFor } from '../../src/platform/student/teamsGradebookModel.js';

const CLASS = 'alg1p1';
const SECTION = '15001/05';
const NOW = Date.parse('2026-12-03T18:00:00Z');
const ADA = { studentId: 'u-ada', sisStudentId: '150001', createdAt: '2026-08-13T14:00:00Z' };
const BEN = { studentId: 'u-ben', sisStudentId: '150002', createdAt: '2026-08-13T14:00:00Z' };
const DOL = `${CLASS}__a1__dol`;
const WARMUP = `${CLASS}__a1__warmup`;
const PRACTICE = `${CLASS}__a2__practice`;
const MAKEUP = `${CLASS}__a3__practice`;

const column = (id, name, category, dueDate, extra = {}) => ({
  id, name, category, markingPeriod: '3', assignedDate: dueDate, dueDate, count: 1, max: 100, source: 'teams', lessonKey: '', ...extra,
});
const copyOf = (ada = { average: 65, grades: { A: 60, B: 80, F: 'EX', I: 'INC', H: 50 } }) => ({
  version: TEAMS_COPY_VERSION,
  sectionRef: SECTION,
  readAt: '2026-12-03T12:00:00.000Z',
  markingPeriod: '3',
  averagesRead: true,
  columns: [
    column('A', 'Quiz 1', 'Daily', '2026-11-10'),
    column('B', 'Unit Test', 'Test', '2026-11-12'),
    column('C', 'Notebook check', 'Daily', '2026-11-14'),
    column('D', 'Not graded by anyone', 'Daily', '2026-11-15'),
    column('E', 'Project', 'Daily', '2026-12-20'),
    column('F', 'Field day', 'Daily', '2026-11-16'),
    column('I', 'Group poster', 'Daily', '2026-11-17'),
    column('G', 'Lesson 1 - DOL', 'Daily', '2026-11-13', { source: 'matched', lessonKey: DOL }),
    column('H', 'Lesson 1 - Warm-Up', 'Daily', '2026-11-13', { source: 'created', lessonKey: WARMUP }),
  ],
  students: [
    // Ada: Daily (60 + 50) / 200 = 55, Test 80 → 0.6 × 55 + 0.4 × 80 = 65.
    { sis: ADA.sisStudentId, ...ada },
    { sis: BEN.sisStudentId, average: 93, grades: { A: 90, B: 95, C: 100, G: 91, H: 92 } },
  ],
});
const row = (student, extra = {}) => ({ studentId: student.studentId, sisStudentId: student.sisStudentId, ...extra });
const target = (key, name, rows = [], extra = {}) => ({
  key, classId: CLASS, name, category: 'Daily', assignedDate: '2026-11-12', dueDate: '2026-11-13', closed: true, countedWeight: 1,
  rows, withheld: [], excused: [], unresolved: [], ...extra,
});
const targetsOf = () => [
  target(DOL, 'Lesson 1 - DOL', [row(ADA, { grade: 88 }), row(BEN, { grade: 91 })]),
  target(WARMUP, 'Lesson 1 - Warm-Up', [row(ADA, { grade: 50 }), row(BEN, { grade: 92 })]),
  target(PRACTICE, 'Lesson 2 - Practice', [row(ADA, { grade: 75 })], { dueDate: '2026-11-20' }),
  target(MAKEUP, 'Lesson 3 - Make-up', [row(ADA, { grade: 100 })], { dueDate: '2026-11-21' }),
];
const CAPS = { a1: { retest: null, recovery: { warmup: 85, dol: 90 } } };
const classStateOf = (extra = {}) => ({ sections: [{ sectionRef: SECTION, label: '' }], matchesReviewedAt: '2026-12-01T00:00:00Z', ...extra });

const serverAnswer = ({ copy = copyOf(), targets = targetsOf(), classState = classStateOf(), whatIfScores = null } = {}) => planMyTeamsGrades({
  student: ADA, classId: CLASS, className: 'Algebra 1, Period 1', classState, copies: [{ sectionRef: SECTION, copy }], targets, now: NOW,
}).finish(CAPS, whatIfScores ? { whatIfScores } : {});
const cardFor = (options) => {
  const answer = serverAnswer(options);
  const read = normalizeMyTeamsGrades(answer);
  return { answer: answer.classes[0], read, card: buildTeamsGradebook(read.classes[0], { now: new Date(NOW) }) };
};
const named = (card, name) => card.items.find((item) => item.name === name);

test('the card shows every grade the server sent, in its order, with the server\'s numbers and sentences', () => {
  const { answer, card } = cardFor();
  assert.deepEqual(card.items.map((item) => item.key), answer.items.map((item) => item.key));
  assert.ok(card.items.length >= 10);
  assert.equal(card.average, String(answer.average));
  assert.equal(answer.projected.shown, true);
  assert.deepEqual(card.projected, { text: String(answer.projected.value), disclaimer: PROJECTED_DISCLAIMER });
  // Every status the server can send has words; each of these is in the class.
  const statuses = new Set(answer.items.map((item) => item.status));
  // (Extra credit hides the projection this test reads, decision 15, so its
  // status has a class of its own: teamsExtraCreditCard.test.mjs.)
  for (const status of Object.values(MY_TEAMS_STATUS).filter((value) => value !== MY_TEAMS_STATUS.EXTRA_CREDIT)) assert.ok(statuses.has(status), `${status} is in the synthetic class`);
  card.items.forEach((item) => assert.ok(item.status && (item.statusLabel || item.scoreText !== null), `${item.name}: says where it stands`));
  // "What is lowering my grade" is the server's impact, largest first, and nothing else.
  assert.deepEqual(card.lowering.map((item) => item.key), answer.items.filter((item) => item.impact > 0).sort((a, b) => b.impact - a.impact).map((item) => item.key));
  assert.ok(card.lowering.length > 0);
  assert.equal(teamsItemsFor(card, TEAMS_FILTER.ALL).flatMap((group) => group.items).length, answer.items.length);
});

test('only EX is "Excused"; another code is the code itself; a teacher\'s assignment nobody has a grade in is "Not graded yet"', () => {
  const { card } = cardFor();
  assert.deepEqual([named(card, 'Field day').statusLabel, named(card, 'Field day').scoreText], ['Excused', 'EX']);
  const code = named(card, 'Group poster');
  assert.deepEqual([code.status, code.statusLabel, code.scoreText, code.lowering], ['teacherCode', null, 'INC', false]);
  assert.doesNotMatch(JSON.stringify(code), /[Ee]xcused/);
  const ungraded = named(card, 'Not graded by anyone');
  assert.deepEqual([ungraded.status, ungraded.statusLabel, ungraded.scoreText, ungraded.lowering], ['notCountedYet', 'Not graded yet', null, false]);
  // Blank, past due, and graded for someone else: that one is missing.
  assert.equal(named(card, 'Notebook check').statusLabel, 'Missing');
});

test('a make-up is named in the student\'s words, and opens the work the server named', () => {
  const { answer, card } = cardFor();
  const warmup = named(card, 'Lesson 1 - Warm-Up');
  assert.equal(answer.items.find((item) => item.name === 'Lesson 1 - Warm-Up').makeup.label, 'Warm-Up Recovery');
  assert.deepEqual(warmup.actions.map((action) => [action.label, action.target]), [
    ['Warm-Up Recovery', { assignmentId: 'a1', section: 'warmup', kind: 'recovery' }],
    ['Open this work', { assignmentId: 'a1', section: 'warmup', kind: null }],
  ]);
  assert.equal(warmup.raiseLine, 'You can raise this grade: Warm-Up Recovery.');
});

test('"lock it in": the button where the server says so, where a request stands, and its one neutral sentence', () => {
  // A final MathMaster grade TEAMS does not hold yet: it can be asked for.
  const { card } = cardFor();
  const dol = named(card, 'Lesson 1 - DOL');
  assert.deepEqual([dol.statusLabel, dol.send.button, dol.send.reason], ['Turned in, not in TEAMS yet', { label: 'Lock it in', disabled: false }, null]);
  // Asked for: the server's own record of the request.
  const { sendRequests } = applyTeamsSendRequest(null, { studentId: ADA.studentId, targetKey: DOL }, CLASS, NOW - 60_000);
  const asked = named(cardFor({ classState: classStateOf({ sendRequests }) }).card, 'Lesson 1 - DOL').send;
  assert.deepEqual([asked.status, asked.button.disabled], ['requested', true]);
  assert.match(asked.statusLine, /^Asked \d{1,2}:\d{2}\s[AP]M$/);
  // The teacher decided this grade, or is reviewing a raise: one sentence,
  // the same for both, no button, and no reason anywhere in what is drawn.
  const decided = targetsOf();
  decided[0] = target(DOL, 'Lesson 1 - DOL', [row(ADA, { grade: 0, verdict: true })]);
  const held = targetsOf();
  held[1] = target(WARMUP, 'Lesson 1 - Warm-Up', [row(ADA, { grade: 80, holdRaise: true })]);
  const views = [
    named(cardFor({ targets: decided, copy: copyOf({ average: 65, grades: { A: 60, B: 80, H: 50 } }) }).card, 'Lesson 1 - DOL'),
    named(cardFor({ targets: held }).card, 'Lesson 1 - Warm-Up'),
  ];
  for (const view of views) {
    assert.deepEqual([view.send?.button ?? null, view.send?.reason ?? null, view.send?.statusLine ?? null], [null, SEND_REASONS.NEEDS_REVIEW, null], view.name);
    assert.doesNotMatch(JSON.stringify(view), /verdict|holdRaise|integrity|decision/i);
  }
  assert.equal(SEND_REASONS.NEEDS_REVIEW, 'Your teacher needs to review this grade.');
});

test('no TEAMS grades at all ("NG"): no projected average and no what-if, and the missing work is still listed', () => {
  const { answer, card } = cardFor({ copy: copyOf({ average: 'NG', grades: {} }) });
  assert.equal(answer.average, null);
  assert.equal(card.average, null);
  assert.equal(card.projected, null);
  assert.deepEqual(card.whatIfItems, []);
  assert.ok(card.lowering.length === 0, 'with no estimate there is no "lowering by"');
  const missing = card.items.filter((item) => item.statusLabel === 'Missing');
  assert.ok(missing.length > 0);
  assert.ok(card.filters.some((filter) => filter.id === TEAMS_FILTER.MISSING && filter.count === missing.length));
  missing.forEach((item) => assert.equal(item.notes[0], 'Past due, with no grade in TEAMS.'));
  assert.doesNotMatch(JSON.stringify(card), /projected average/);
});

test('when the server withholds the estimate (its numbers do not match TEAMS\'s), the card draws neither it nor a what-if', () => {
  const { answer, card } = cardFor({ copy: copyOf({ average: 71, grades: { A: 60, B: 80, F: 'EX', I: 'INC', H: 50 } }) });
  assert.equal(answer.projected.shown, false);
  assert.equal(card.average, '71');
  assert.equal(card.projected, null);
  assert.deepEqual(card.whatIfItems, []);
  assert.deepEqual(card.lowering, []);
});

test('lesson routes are the server\'s: a "Not sent" lesson is not on the card, and a "#Count 0" make-up is not in the estimate', () => {
  const plain = cardFor();
  assert.ok(named(plain.card, 'Lesson 2 - Practice'));
  const routes = { [PRACTICE]: { post: TEAMS_ROUTE_POSTS.NONE }, [MAKEUP]: { post: TEAMS_ROUTE_POSTS.ZERO } };
  const routed = cardFor({ classState: classStateOf({ routes }) });
  // Not sent: nowhere on the card, under any filter.
  assert.equal(named(routed.card, 'Lesson 2 - Practice'), undefined);
  assert.doesNotMatch(JSON.stringify(routed.card), /Lesson 2 - Practice/);
  // #Count 0: listed, no what-if box, costs nothing, and the projected
  // average the card shows is the server's, which leaves the make-up's 100 out.
  const makeup = named(routed.card, 'Lesson 3 - Make-up');
  assert.ok(makeup);
  assert.deepEqual([makeup.whatIf, makeup.lowering], [null, false]);
  assert.equal(routed.card.projected.text, String(routed.answer.projected.value));
  const without = cardFor({ targets: targetsOf().filter((entry) => entry.key !== MAKEUP && entry.key !== PRACTICE) });
  assert.equal(routed.answer.projected.value, without.answer.projected.value);
  // Before the teacher has reviewed the matches, lessons with no TEAMS assignment are not listed at all.
  const unreviewed = cardFor({ classState: { sections: [{ sectionRef: SECTION, label: '' }] } });
  assert.equal(named(unreviewed.card, 'Lesson 2 - Practice'), undefined);
  assert.equal(named(unreviewed.card, 'Lesson 3 - Make-up'), undefined);
});

test('a what-if sends the typed scores under the server\'s keys, and says the server\'s answer and disclaimer word for word', () => {
  const { card } = cardFor();
  const project = named(card, 'Project');
  assert.deepEqual(project.whatIf, { min: 0, max: 100 });
  assert.match(project.key, /^teams\|/, 'a real key: the section and the TEAMS assignment');
  const request = buildWhatIfRequest(card, { [project.key]: '90' });
  assert.deepEqual(request, { scores: { [project.key]: 90 }, errors: {}, ready: true });
  // The range is the server's: a score outside it is not sent.
  assert.equal(buildWhatIfRequest(card, { [project.key]: '140' }).ready, false);
  const answered = serverAnswer({ whatIfScores: request.scores });
  const said = describeWhatIfAnswer(normalizeMyTeamsGrades(answered), CLASS);
  assert.deepEqual(said, {
    average: String(answered.classes[0].whatIf.average),
    line: `With those scores, your average would be ${answered.classes[0].whatIf.average}.`,
    disclaimer: WHAT_IF_DISCLAIMER,
  });
  assert.ok(Number.isFinite(answered.classes[0].whatIf.average));
});
