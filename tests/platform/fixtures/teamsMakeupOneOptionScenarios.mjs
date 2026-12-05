/*
 * ONE-OPTION MAKE-UP RULES, AS PHASE 1b BUILT THEM — the scenarios that pin
 * them (tests/platform/teamsMakeupRulesPhase3.test.mjs, "every one-option rule
 * behaves exactly as before").
 *
 * Each scenario is handed to the publish's rules (applyTeamsMakeupRules) and
 * to the student's card (planMyTeamsGrades, with and without a what-if). The
 * answers they gave on main before phase 3 (commit 1142d8b) are stored beside
 * this file (teamsMakeupOneOptionGolden.json). Phase 3 must give the same
 * answers, field for field.
 *
 * The modules are passed in, so the golden answers could be made by the code
 * on main and checked against the code of this branch. Synthetic students.
 */
const CLASS = 'alg1p1';
const SECTION = '15001/05';
const SECOND = '15001/55';
const NOW = Date.parse('2026-12-03T18:00:00Z');
const STUDENTS = [['u-ada', '150001'], ['u-ben', '150002'], ['u-cal', '150003'], ['u-dee', '150004'], ['u-eli', '150005']];
const ROSTER = new Map(STUDENTS);
const QUIZ = `${CLASS}__quiz1`;
const QUIZ2 = `${CLASS}__quiz2`;
const MAKEUP = `${CLASS}__mu1`;
const NO_GRADE = 'No finalized canonical grade';

const lesson = (key, name, grades = {}, extra = {}, flags = {}) => ({
  key, classId: CLASS, name, category: 'Daily', assignedDate: '2026-11-10', dueDate: extra.closed === false ? '2026-12-10' : '2026-11-12', closed: true, countedWeight: 1,
  rows: Object.entries(grades).map(([studentId, grade]) => ({ studentId, sisStudentId: ROSTER.get(studentId), grade, ...flags[studentId] })),
  withheld: [], excused: [], unresolved: [], ...extra,
});
const rule = (extra = {}) => ({ options: [{ assignmentId: 'mu1', section: '', title: 'Quiz 1 make-up' }], need: 1, cap: 70, effect: 'raise', at: '2026-12-03T00:00:00Z', by: 'teacher@example.org', ...extra });
const stateOf = (extra = {}) => ({
  sections: [{ sectionRef: SECTION, label: '' }],
  matchesReviewedAt: '2026-12-01T00:00:00Z',
  columnMap: { [`${QUIZ}@${SECTION}`]: 'C1', [`${QUIZ2}@${SECTION}`]: 'C2' },
  makeupRules: { [`${SECTION}|C1`]: rule() },
  ...extra,
});
const column = (id, name, extra = {}) => ({ id, name, category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-11-10', dueDate: '2026-11-12', count: 1, max: 100, source: 'teams', lessonKey: '', ...extra });
const unresolved = (...ids) => ids.map((studentId) => ({ studentId, sisStudentId: ROSTER.get(studentId), reason: NO_GRADE }));

const base = () => [
  lesson(QUIZ, 'Quiz 1', { 'u-ada': 82, 'u-ben': 40, 'u-cal': 40, 'u-dee': 40 }, { unresolved: unresolved('u-eli') }),
  lesson(QUIZ2, 'Quiz 2', { 'u-ada': 30, 'u-ben': 50 }),
  lesson(MAKEUP, 'Quiz 1 make-up', { 'u-ada': 95, 'u-ben': 95, 'u-cal': 55, 'u-eli': 88 }),
];

/** The publish's scenarios: `{ name, classState, targets, copies?, previous? }`. */
export const publishScenarios = () => [
  { name: 'raise to the default cap', classState: stateOf(), targets: base() },
  { name: 'cap 85', classState: stateOf({ makeupRules: { [`${SECTION}|C1`]: rule({ cap: 85 }) } }), targets: base() },
  { name: 'link only', classState: stateOf({ makeupRules: { [`${SECTION}|C1`]: rule({ effect: 'link' }) } }), targets: base() },
  { name: 'an older makeups link', classState: stateOf({ makeupRules: {}, makeups: { [`${SECTION}|C1`]: { assignmentId: 'mu1', title: 'Old' } } }), targets: base() },
  { name: 'one make-up for two assignments', classState: stateOf({ makeupRules: { [`${SECTION}|C1`]: rule(), [`${SECTION}|C2`]: rule({ cap: 60 }) } }), targets: base() },
  { name: 'the make-up still open', classState: stateOf(), targets: [base()[0], lesson(MAKEUP, 'Quiz 1 make-up', { 'u-ben': 95 }, { closed: false })] },
  { name: 'the make-up under review', classState: stateOf(), targets: [base()[0], lesson(MAKEUP, 'Quiz 1 make-up', { 'u-ben': 95, 'u-cal': 90 }, {}, { 'u-ben': { holdRaise: true } })] },
  { name: 'the original under review, and a decided zero on it', classState: stateOf(), targets: [lesson(QUIZ, 'Quiz 1', { 'u-ben': 40, 'u-cal': 0 }, {}, { 'u-ben': { holdRaise: true }, 'u-cal': { verdict: true } }), base()[2]] },
  { name: 'a decided zero on the make-up takes the raise back', classState: stateOf({ makeupRaised: { [QUIZ]: { 'u-ben': 70, 'u-cal': 55 } }, makeupRaisedBy: { [QUIZ]: [MAKEUP] } }), targets: [base()[0], lesson(MAKEUP, 'Quiz 1 make-up', { 'u-ben': 0, 'u-cal': 55 }, {}, { 'u-ben': { verdict: true } })] },
  { name: 'a raise is kept after the rule is removed', classState: stateOf({ makeupRules: {}, makeupRaised: { [QUIZ]: { 'u-ben': 70 } }, makeupRaisedBy: { [QUIZ]: [MAKEUP] } }), targets: base() },
  { name: 'the record already says it all', classState: stateOf({ makeupRaised: { [QUIZ]: { 'u-ben': 70, 'u-cal': 55, 'u-eli': 70 } }, makeupRaisedBy: { [QUIZ]: [MAKEUP] } }), targets: base() },
  { name: 'two sections, the same rule', classState: stateOf({ sections: [{ sectionRef: SECTION }, { sectionRef: SECOND }], columnMap: { [`${QUIZ}@${SECTION}`]: 'C1', [`${QUIZ}@${SECOND}`]: 'D1' }, makeupRules: { [`${SECTION}|C1`]: rule(), [`${SECOND}|D1`]: rule() } }), targets: base() },
  { name: 'two sections, different rules', classState: stateOf({ sections: [{ sectionRef: SECTION }, { sectionRef: SECOND }], columnMap: { [`${QUIZ}@${SECTION}`]: 'C1', [`${QUIZ}@${SECOND}`]: 'D1' }, makeupRules: { [`${SECTION}|C1`]: rule(), [`${SECOND}|D1`]: rule({ cap: 80 }) } }), targets: base() },
  { name: 'a make-up of itself', classState: stateOf({ columnMap: { [`${MAKEUP}@${SECTION}`]: 'C1' } }), targets: base() },
  {
    name: 'a hand-made TEAMS assignment',
    classState: stateOf({ columnMap: {}, makeupRules: { [`${SECTION}|HAND`]: rule() } }),
    targets: base(),
    copies: { [SECTION]: { columns: [column('HAND', 'Paper test', { category: 'Test' })], students: [['150001', 60], ['150002', 40], ['150003', 'EX'], ['150005', 90]].map(([sis, value]) => ({ sis, average: null, grades: { HAND: value } })) } },
  },
];

/** The student card's scenarios: `{ name, classState, targets, copy, whatIfScores? }`. Ben is the student. */
export const cardScenarios = () => {
  const copy = (grades, extra = {}) => ({
    version: 1, sectionRef: SECTION, readAt: '2026-12-03T12:00:00.000Z', markingPeriod: 'MP3', averagesRead: true,
    columns: [column('C1', 'Quiz 1', { source: 'created', lessonKey: QUIZ }), column('C2', 'Quiz 2', { source: 'created', lessonKey: QUIZ2 }), column('HAND', 'Paper test', { category: 'Test' })],
    students: [{ sis: '150002', ...grades }],
    ...extra,
  });
  const quiz = (grade) => lesson(QUIZ, 'Quiz 1', { 'u-ben': grade });
  return [
    { name: 'final make-up raised in the published grade', classState: stateOf(), targets: [lesson(QUIZ, 'Quiz 1', { 'u-ben': 70 }), lesson(QUIZ2, 'Quiz 2', { 'u-ben': 50 }), lesson(MAKEUP, 'Quiz 1 make-up', { 'u-ben': 95 })], copy: copy({ average: 47, grades: { C1: 40, C2: 50, HAND: 50 } }) },
    { name: 'make-up still open: what-if up to the cap', classState: stateOf(), targets: [quiz(40), lesson(QUIZ2, 'Quiz 2', { 'u-ben': 50 }), lesson(MAKEUP, 'Quiz 1 make-up', {}, { closed: false })], copy: copy({ average: 47, grades: { C1: 40, C2: 50, HAND: 50 } }), whatIfScores: { [`teams|${SECTION}|C1`]: 95 } },
    { name: 'link only: no step, no cap', classState: stateOf({ makeupRules: { [`${SECTION}|C1`]: rule({ effect: 'link' }) } }), targets: [quiz(40), lesson(MAKEUP, 'Quiz 1 make-up', {}, { closed: false })], copy: copy({ average: 47, grades: { C1: 40, C2: 50, HAND: 50 } }) },
    { name: 'hand-made assignment raised in the estimate', classState: stateOf({ makeupRules: { [`${SECTION}|HAND`]: rule() } }), targets: [quiz(40), lesson(MAKEUP, 'Quiz 1 make-up', { 'u-ben': 90 })], copy: copy({ average: 47, grades: { C1: 40, C2: 50, HAND: 50 } }) },
    { name: 'one make-up on two grades, still open', classState: stateOf({ makeupRules: { [`${SECTION}|C1`]: rule(), [`${SECTION}|C2`]: rule() } }), targets: [quiz(40), lesson(QUIZ2, 'Quiz 2', { 'u-ben': 50 }), lesson(MAKEUP, 'Quiz 1 make-up', {}, { closed: false })], copy: copy({ average: 47, grades: { C1: 40, C2: 50, HAND: 50 } }), whatIfMoves: { 'assignment|mu1|': 100 } },
    { name: 'make-up shut and not done', classState: stateOf(), targets: [quiz(40), lesson(MAKEUP, 'Quiz 1 make-up', {})], copy: copy({ average: 47, grades: { C1: 40, C2: 50, HAND: 50 } }) },
    { name: 'make-up under review', classState: stateOf(), targets: [quiz(40), lesson(MAKEUP, 'Quiz 1 make-up', { 'u-ben': 95 }, {}, { 'u-ben': { holdRaise: true } })], copy: copy({ average: 47, grades: { C1: 40, C2: 50, HAND: 50 } }) },
  ];
};

export const SCENARIO_CONSTANTS = Object.freeze({ CLASS, SECTION, NOW, ROSTER });

/** Every answer, from the modules handed in: what the golden file holds. */
export const answerAll = ({ rules, card }) => {
  const publish = publishScenarios().map(({ name, classState, targets, copies = {}, previous = [] }) => {
    const result = rules.applyTeamsMakeupRules({ classId: CLASS, classState, targets, copies, roster: ROSTER, previous });
    return { name, result };
  });
  const cards = cardScenarios().map(({ name, classState, targets, copy, whatIfScores = null, whatIfMoves = null }) => {
    const plan = card.planMyTeamsGrades({
      student: { studentId: 'u-ben', sisStudentId: '150002', createdAt: '2026-08-13T14:00:00Z' },
      classId: CLASS, className: 'Algebra I', classState, copies: [{ sectionRef: SECTION, copy }], targets, now: NOW,
    });
    return { name, answer: plan.finish({}, { whatIfScores, whatIfMoves }) };
  });
  return JSON.parse(JSON.stringify({ publish, cards }));
};
