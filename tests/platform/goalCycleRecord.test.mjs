// THE RECORD OF A CLASS GOAL CYCLE: the pure rule (functions/shared/goalCycleRecord.mjs). What the class's teacher
// prints or saves: the process and the outcomes, in plain words, counted from what the server sent.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as record from '../../functions/shared/goalCycleRecord.mjs';
import { readFileSync } from 'node:fs';
import { CYCLE_GOAL_KIND, FIGURE_SOURCE } from '../../functions/shared/goalKinds.mjs';
import { GOAL_KINDS_OFFERED } from '../../functions/shared/goalCycles.mjs';
import { reflectionChoices } from '../../functions/shared/goalConferring.mjs';
import { WEEK_TIME_ZONE } from '../../functions/shared/weeklyPathGrade.mjs';
import { WHEN_WORDS, WILL_WORDS, planSentence } from '../../src/platform/student/studentGoalModel.js';

const DAY = 86_400_000;
const START = Date.UTC(2026, 8, 14, 15); // a made-up Monday morning, Central
const goal = (over = {}) => ({
  id: 'g', kind: 'onTime', aim: 'all', plan: { when: 'feelStuck', will: 'askMyTeacher' }, startsAt: START + DAY, endsAt: START + 28 * DAY,
  status: 'active', figure: { kind: 'onTime', due: 3, onTime: 2, late: 1, notFinished: 0, source: FIGURE_SOURCE.onTime }, conferences: [], lookBack: null, ...over,
});
const conference = (number, at, over = {}) => ({ number, at, agreed: 'keepGoing', agreedLabel: 'Keep going with this goal', plan: null, note: null, figure: null, ...over });
const lookBack = (at, over = {}) => ({ at, helped: { value: 'corrections', label: 'Doing my corrections' }, gotInTheWay: { value: 'gotStuck', label: 'I got stuck' }, next: { value: 'newGoal', label: 'Set a new goal' }, ...over });
const student = (n, goals) => ({ studentId: `s${n}`, name: `Made-up Student${n}`, goals });
const cycle = { id: 'c__1', number: 1, startsAt: START, endsAt: START + 28 * DAY, closedAt: null, state: 'ended', settings: { weeks: 4, kinds: ['skill', 'onTime', 'pathWeeks'] } };
const classOf = (students, studentsInClass = 12) => ({ cycle, studentsInClass, students });

const TWELVE = classOf([
  student(1, [goal({ status: 'reached', conferences: [conference(1, START + 3 * DAY), conference(2, START + 10 * DAY, { agreed: 'changePlan', agreedLabel: 'Change the plan', note: 'A private note.' })], lookBack: lookBack(START + 27 * DAY) })]),
  student(2, [goal({ status: 'reached', conferences: [conference(1, START + 3 * DAY)], lookBack: lookBack(START + 27 * DAY) })]),
  student(3, [goal({ status: 'notYet', conferences: [conference(1, START + 4 * DAY)], lookBack: lookBack(START + 28 * DAY, { gotInTheWay: { value: 'wantTeacherHelp', label: 'I want help from my teacher' } }) })]),
  student(4, [
    goal({ id: 'g-old', status: 'ended', endedBy: 'teacher', conferences: [conference(1, START + 5 * DAY, { agreed: 'newGoal', agreedLabel: 'Set a new goal' })] }),
    goal({ id: 'g-new', kind: 'pathWeeks', aim: 'allButOne', startsAt: START + 6 * DAY, status: 'reached', figure: { kind: 'pathWeeks', weeks: 3, hit: 2, source: FIGURE_SOURCE.pathWeeks } }),
  ]),
  student(5, [goal({ kind: 'skill', aim: undefined, standard: 'A.3C', target: 'oneLevel', start: { status: 'Developing', estimate: 60 }, status: 'notYet', figure: { kind: 'skill', started: 'Developing', now: 'Developing', source: FIGURE_SOURCE.skill } })]),
  student(6, [goal({ kind: 'testScore', aim: 80, status: 'nothingToCount', figure: { kind: 'testScore', score: null, source: FIGURE_SOURCE.testScore } })]),
  ...[7, 8, 9, 10, 11, 12].map((n) => student(n, [])),
]);

test('the totals are counted from the rows: goals by kind, conferences, look backs, and each student\'s newest goal once', () => {
  assert.deepEqual(record.progressTotals(TWELVE), {
    studentsInClass: 12, withGoal: 6, goalsSet: 7,
    byKind: { skill: 1, onTime: 4, pathWeeks: 1, testScore: 1 },
    conferences: 5, studentsConferred: 4, planChanges: 1, newGoals: 1, lookBacks: 3,
    outcomes: { reached: 3, notYet: 2, nothingToCount: 1, running: 0 },
  });
});

test('a goal and its figure are said in plain words, and the figure names its source', () => {
  assert.equal(record.goalSentence(goal()), 'Turn in all my work on time');
  assert.equal(record.goalSentence(goal({ aim: 'allButOne' })), 'Turn in all my work on time, except one piece');
  assert.equal(record.goalSentence(goal({ kind: 'pathWeeks', aim: 'all' })), 'Finish my weekly Path every week');
  assert.equal(record.goalSentence(goal({ kind: 'pathWeeks', aim: 'allButOne' })), 'Finish my weekly Path every week but one');
  assert.equal(record.goalSentence(goal({ kind: 'testScore', aim: 80 })), 'Score 80 or more on my next Test');
  assert.equal(record.goalSentence(goal({ kind: 'skill', standard: 'A.3C', target: 'oneLevel' })), 'Move up one level on A.3C');
  assert.equal(record.goalSentence(goal({ kind: 'skill', standard: 'A.3C', target: 'mastered' })), 'Reach Mastered on A.3C');
  assert.equal(record.figureSentence(goal().figure), '2 of 3 pieces of work due were turned in on time.');
  assert.equal(record.figureSentence({ kind: 'onTime', due: 1, onTime: 1 }), '1 of 1 piece of work due was turned in on time.');
  assert.equal(record.figureSentence({ kind: 'onTime', due: 0, onTime: 0 }), 'No work has come due yet.');
  assert.equal(record.figureSentence({ kind: 'pathWeeks', weeks: 3, hit: 2 }), '2 of 3 weekly Paths were finished.');
  assert.equal(record.figureSentence({ kind: 'pathWeeks', weeks: 0, hit: 0 }), 'No weekly Path has come due yet.');
  assert.equal(record.figureSentence({ kind: 'testScore', score: null }), 'No Test has been given back yet.');
  assert.equal(record.figureSentence({ kind: 'testScore', score: 84 }), 'Scored 84 on the next Test.');
  assert.equal(record.figureSentence({ kind: 'skill', started: 'Developing', now: 'Secure' }), 'Started at Developing. Now at Secure.');
  assert.equal(record.figureSentence({ kind: 'onTime', due: 3, onTime: 2, incomplete: true }), 'There is more work on record than this page counts, so no figure is shown.');
  assert.equal(record.figureSentence(null), '');
});

test('the record without students: the process and the outcomes, the fixed sentences, no name and no note', () => {
  const page = record.cycleRecord(TWELVE, { classLabel: 'Algebra 1, period 3' });
  assert.equal(page.title, 'Goal cycle 1: Algebra 1, period 3');
  assert.equal(page.dates, 'Sep 14, 2026 to Oct 12, 2026');
  assert.equal(page.notARating, 'These are goals students chose for themselves. This page is not a rating, of a student or of a teacher.');
  assert.equal(page.evidence, 'I may use this page as my own evidence for my appraisal. It is not a rating.');
  assert.deepEqual(page.process, [
    'The cycle ran 4 weeks.',
    '6 of 12 students set a goal. 7 goals were set in all.',
    'Goals by kind: work turned in on time 4, a skill 1, weekly Path 1, the next Test 1.',
    'I held 5 conferences, with 4 students.',
    'At 1 conference we changed the plan. At 1 we agreed to set a new goal.',
    '3 students looked back on their goal.',
  ]);
  assert.deepEqual(page.outcomes, ['Reached: 3 students', 'Not yet: 2 students', 'Nothing to count yet: 1 student']);
  assert.equal(page.inOrder, 'Shown in the order things happened. It does not say one caused the other.');
  assert.deepEqual(page.timeline.slice(0, 3), [
    { day: 'Sep 14, 2026', text: 'The cycle started.' },
    { day: 'Sep 15, 2026', text: '6 goals set.' },
    { day: 'Sep 17, 2026', text: '2 conferences.' },
  ]);
  assert.deepEqual(page.timeline[page.timeline.length - 1], { day: 'Oct 12, 2026', text: 'The cycle ended. 1 look back.' });
  assert.deepEqual(page.students, []);
  assert.deepEqual(page.sources, [FIGURE_SOURCE.onTime, FIGURE_SOURCE.pathWeeks, FIGURE_SOURCE.skill, FIGURE_SOURCE.testScore].sort());
  const text = JSON.stringify(page);
  assert.equal(/Made-up|Student\d|private note/i.test(text), false);
});

test('look back answers are tallied only for an answer three or more students gave', () => {
  const page = record.cycleRecord(TWELVE, { classLabel: 'A class' });
  assert.deepEqual(page.lookBacks, [
    { question: 'What helped?', lines: ['Doing my corrections: 3 students'], other: null },
    { question: 'What got in the way?', lines: [], other: 'Other answers, fewer than 3 students each' },
    { question: 'What next?', lines: ['Set a new goal: 3 students'], other: null },
  ]);
});

test('numbers are left out of a copy without students where they would point to a child', () => {
  const small = record.cycleRecord(classOf(TWELVE.students.slice(0, 6), 6), { classLabel: 'A class' });
  assert.equal(small.withoutNumbers, 'Too few students to show numbers without names.');
  assert.deepEqual([small.process, small.outcomes, small.lookBacks, small.timeline, small.sources], [['The cycle ran 4 weeks.'], [], [], [], []]);
  const two = record.cycleRecord(classOf([...TWELVE.students.slice(0, 2), ...TWELVE.students.slice(6)], 12), { classLabel: 'A class' });
  assert.equal(two.withoutNumbers, 'Too few students to show numbers without names.');
  const all = classOf(Array.from({ length: 10 }, (_, n) => student(n, [goal({ status: 'reached' })])), 10);
  const every = record.cycleRecord(all, { classLabel: 'A class' });
  assert.equal(every.withoutNumbers, 'Numbers are left out because they would describe every student.');
  assert.deepEqual(every.outcomes, []);
  // With students chosen, the teacher has chosen to name them: the numbers are shown.
  assert.equal(record.cycleRecord(all, { classLabel: 'A class', include: 'names' }).withoutNumbers, null);
});

test('students are on the record only when chosen: by name or by initials, with the teacher\'s notes only when asked', () => {
  const names = record.cycleRecord(TWELVE, { classLabel: 'A class', include: 'names' });
  assert.equal(names.students.length, 6, 'students with no goal are not listed');
  assert.deepEqual(names.students[0], {
    name: 'Made-up Student1',
    goals: [{
      goal: 'Turn in all my work on time', setOn: 'Sep 15, 2026', result: 'Reached',
      figure: '2 of 3 pieces of work due were turned in on time.',
      conferences: ['Sep 17, 2026: Keep going with this goal', 'Sep 24, 2026: Change the plan'],
      lookBack: 'Oct 11, 2026. What helped: Doing my corrections. What got in the way: I got stuck. What next: Set a new goal.',
    }],
  });
  assert.equal(JSON.stringify(names).includes('private note'), false);
  assert.deepEqual(names.students[3].goals.map((entry) => entry.result), ['Ended at a conference', 'Reached']);
  const initials = record.cycleRecord(TWELVE, { classLabel: 'A class', include: 'initials' });
  assert.equal(initials.students[0].name, 'M. S.');
  const notes = record.cycleRecord(TWELVE, { classLabel: 'A class', include: 'names', withNotes: true });
  assert.equal(notes.students[0].goals[0].conferences[1], 'Sep 24, 2026: Change the plan. Note: A private note.');
  assert.equal(record.cycleRecord(TWELVE, { classLabel: 'A class', include: 'no', withNotes: true }).students.length, 0);
  assert.equal(JSON.stringify(record.cycleRecord(TWELVE, { classLabel: 'A class', include: 'no', withNotes: true })).includes('private note'), false);
});

test('a running cycle says so, and the teacher\'s own closing words are kept as typed', () => {
  const running = record.cycleRecord({ ...TWELVE, cycle: { ...cycle, state: 'running' } }, { classLabel: 'A class', notes: '  We met on Mondays. ' });
  assert.equal(running.process[0], 'The cycle is planned for 4 weeks and is still running.');
  assert.equal(running.timeline.some((entry) => /ended/.test(entry.text)), false);
  assert.equal(running.notes, 'We met on Mondays.');
});

test('no cycle, or a class with no goals yet: a record with nothing to count says so', () => {
  assert.equal(record.cycleRecord({ cycle: null, studentsInClass: 12, students: [] }, { classLabel: 'A class' }), null);
  const empty = record.cycleRecord(classOf(TWELVE.students.slice(6), 12), { classLabel: 'A class' });
  assert.equal(empty.withoutNumbers, null);
  assert.deepEqual(empty.process.slice(1), ['No student has set a goal yet.']);
  assert.deepEqual(empty.outcomes, []);
});

test('saved as text: every line of the page in order, ending with the evidence line; and no word of cause', () => {
  const page = record.cycleRecord(TWELVE, { classLabel: 'Algebra 1, period 3', include: 'names', notes: 'My own words.' });
  const text = record.recordAsText(page);
  const lines = text.split('\n').filter(Boolean);
  assert.equal(lines[0], 'Goal cycle 1: Algebra 1, period 3');
  assert.equal(lines[lines.length - 1], 'I may use this page as my own evidence for my appraisal. It is not a rating.');
  for (const part of ['Sep 14, 2026 to Oct 12, 2026', 'I held 5 conferences, with 4 students.', 'Reached: 3 students', 'Made-up Student1', 'My own words.', FIGURE_SOURCE.onTime, page.inOrder, page.notARating]) {
    assert.ok(text.includes(part), part);
  }
  const fixed = record.recordAsText(record.cycleRecord(TWELVE, { classLabel: 'A class' }));
  assert.equal(/\b(because of|caused by|thanks to|led to|as a result|improved|growth|MathMaster)\b/i.test(fixed), false);
  assert.equal(/T-?TESS/i.test(fixed), false);
});

test('the record imports nothing, and its own copies of the kinds, the questions and the zone equal the originals', () => {
  const source = readFileSync(new URL('../../functions/shared/goalCycleRecord.mjs', import.meta.url), 'utf8');
  assert.equal(/^\s*import\s/m.test(source), false, 'no import: the first load must not come to share a file with it');
  assert.equal(record.RECORD_TIME_ZONE, WEEK_TIME_ZONE);
  assert.deepEqual(record.PLAN_WHEN_WORDS, WHEN_WORDS);
  assert.deepEqual(record.PLAN_WILL_WORDS, WILL_WORDS);
  assert.equal(record.planWords({ when: 'feelStuck', will: 'askMyTeacher' }), planSentence({ when: 'feelStuck', will: 'askMyTeacher' }));
  assert.equal(record.planWords({}), planSentence({}));
  assert.deepEqual(record.LOOK_BACK_QUESTIONS, Object.fromEntries(Object.entries(reflectionChoices()).map(([key, { question }]) => [key, question])));
  assert.deepEqual(Object.keys(record.KIND_NAME).sort(), [...GOAL_KINDS_OFFERED].sort());
  assert.deepEqual(Object.values(CYCLE_GOAL_KIND).sort(), [...GOAL_KINDS_OFFERED].sort());
  for (const kind of GOAL_KINDS_OFFERED) assert.ok(record.goalSentence({ kind, aim: 'all', standard: 'A.1A', target: 'oneLevel' }), kind);
});
