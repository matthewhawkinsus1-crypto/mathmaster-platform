// THE TEACHER'S GOAL EVIDENCE PAGE (reached from the Standards dashboard; the goal-setting plan's slice E3, the owner's
// Q140). The reports here are the server rule's own answers (functions/shared/goalEvidence.mjs buildGoalEvidence) over
// made-up goals, never answers written by hand. The page is the real one, its hooks kept from render to render. What a
// printer really gets, in a real browser: tests/browser/goalEvidencePage.mjs. That goals off builds what was built
// before, and goals on adds nothing to a first load: studentGoalPanelFold.test.mjs, studentGoalPanelFirstLoad.test.mjs.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RERENDERING_SHIM, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';
import { assignmentEvidence, buildGoalEvidence } from '../../functions/shared/goalEvidence.mjs';
import { GOAL_STATUS, goalEndsAt, goalLastWeek } from '../../functions/shared/studentGoals.mjs';
import { MASTERY_STATUS_CODE } from '../../functions/shared/masteryHistory.mjs';
import {
  EVERY_STUDENT_ON_ONE_LINE, EVIDENCE_LINE, IN_ORDER, NOT_A_RATING, NO_NAME, SMALL_SKILLS, TOO_FEW_STUDENTS, classWorkLine, classesOfTeacher, datesLine, initialsOf, limitLines, printedCopy, studentRow,
} from '../../src/platform/teacher/goalEvidenceModel.js';

const at = (iso) => Date.parse(iso);
const NOW = at('2027-03-06T18:00:00Z');
const TEACHER = 'goals@example.test';
const START = at('2027-01-12T15:00:00Z');
const goalOf = (studentId, over = {}) => {
  const startsAt = over.startsAt ?? START;
  return { id: `g-${studentId}`, studentId, classId: 'c1', standard: '8.5I', target: 'oneLevel', start: { status: 'Developing', estimate: 61 }, startsAt, endsAt: goalEndsAt(startsAt), status: GOAL_STATUS.ACTIVE, ...over };
};
const historyAt = (goal, level) => ({ weeks: { [goalLastWeek(goal)]: { skills: { [goal.standard]: [72, MASTERY_STATUS_CODE[level]] } } } });
// Ids that look like district numbers: none may reach a copy.
const NAMES = { 2214501: 'Rosa Maria Lopez', 2214502: 'Dev Kapoor', 2214503: 'Ana Diaz', 2214504: 'Lee Park', 2214505: null };
const IDS = Object.keys(NAMES);
// Five more with no goal: ten in the class, the fewest whose numbers may be on a copy without students (Q186).
const NO_GOAL = Array.from({ length: 5 }, (_, index) => ({ id: `221451${index}`, displayName: `Classmate ${'VWXYZ'[index]}` }));
const students = [...IDS.map((id) => ({ id, ...(NAMES[id] ? { displayName: NAMES[id] } : {}) })), ...NO_GOAL];
const reportOf = ({ goals, levels = {}, ...over } = {}) => buildGoalEvidence({
  now: NOW, dates: { to: '2027-03-06' }, students, goals, teacherEmail: TEACHER,
  histories: Object.fromEntries(goals.map((goal) => [goal.studentId, historyAt(goal, levels[goal.studentId] || 'Developing')])), ...over,
});
const SLOPE = assignmentEvidence({ id: 'a1', assignment: { title: 'Slope from tables', releaseAt: '2027-01-14T15:00:00Z', sections: [{ questions: [{ standards: { primary: ['8.5I'] } }, { standards: { primary: ['8.7C'] } }] }] } });
const recommended = (studentId) => ({ studentId, teacherEmail: TEACHER, teksCode: '8.5I', action: 'recommend', createdAt: '2027-01-20T15:00:00Z' });
/** Three students on 8.5I, one alone on 8.7C, one goal ended by a combine. */
const full = () => reportOf({
  goals: [goalOf(IDS[0]), goalOf(IDS[1]), goalOf(IDS[2]), goalOf(IDS[3], { standard: '8.7C' }), goalOf(IDS[4], { status: GOAL_STATUS.SWITCHED })],
  levels: { [IDS[0]]: 'Secure' }, assignments: [SLOPE], recommendations: [recommended(IDS[0]), recommended(IDS[1])],
});
const copyOf = (report, over = {}) => printedCopy(report, { classLabel: 'Period 3, Grade 8 Math', ...over });
const PERCENT = /%|percent|average|estimate|score/i;

/* ------------------------------------------------------------- the copy */
test('a copy with no choice made has no student on it: no name, no initials, no id, whatever the screen shows', () => {
  const report = full();
  const text = JSON.stringify(copyOf(report));
  assert.deepEqual(copyOf(report).students, []);
  for (const id of IDS) assert.equal(text.includes(id), false, `id ${id}`);
  for (const name of Object.values(NAMES).filter(Boolean)) for (const part of name.split(' ')) assert.doesNotMatch(text, new RegExp(`\\b${part}\\b`), part);
});

test('with initials or names chosen, the copy has those and still never a student id; a student with no name on file is not named by it', () => {
  const report = full();
  const initials = copyOf(report, { include: 'initials' });
  assert.deepEqual(initials.students.map(({ who }) => who), ['R. M. L.', 'D. K.', 'A. D.', 'L. P.', NO_NAME]);
  assert.doesNotMatch(JSON.stringify(initials), /Rosa|Lopez|Kapoor/);
  const names = copyOf(report, { include: 'names' });
  assert.deepEqual(names.students.map(({ who }) => who), ['Rosa Maria Lopez', 'Dev Kapoor', 'Ana Diaz', 'Lee Park', NO_NAME]);
  for (const copy of [initials, names]) for (const id of IDS) assert.equal(JSON.stringify(copy).includes(id), false, `id ${id}`);
  assert.deepEqual(names.students[0], { who: 'Rosa Maria Lopez', skill: '8.5I', set: 'Jan 12', change: 'Developing to Secure', result: 'Reached' });
  assert.deepEqual([names.students[1].change, names.students[1].result], ['Developing, no change', 'Not yet']);
  assert.equal(names.students[4].result, 'Ended when two accounts were combined');
  assert.equal(names.skills.length, 2, 'with students on the copy every skill has its entry');
  assert.equal(initialsOf('Ñandú O’Brien-Smith'), 'Ñ. O. S.');
  assert.equal(copyOf(report, { include: 'anything else' }).students.length, 0, 'only the two choices put students on it');
});

test('on a copy without students, a skill fewer than 3 chose has no entry, level or code: one such skill, several, or every one', () => {
  const one = copyOf(full());
  assert.deepEqual([one.skills.map(({ standard }) => standard), one.smallSkills], [['8.5I'], SMALL_SKILLS]);
  assert.equal(JSON.stringify(one).includes('8.7C'), false);

  const several = copyOf(reportOf({ goals: [goalOf(IDS[0]), goalOf(IDS[1]), goalOf(IDS[2]), goalOf(IDS[3], { standard: '8.7C' }), goalOf(IDS[4], { standard: '8.4C' })] }));
  assert.equal(several.smallSkills, one.smallSkills, 'the same words however many there are');

  const every = copyOf(reportOf({ goals: [goalOf(IDS[0]), goalOf(IDS[1]), goalOf(IDS[3], { standard: '8.7C' })], levels: { [IDS[0]]: 'Secure' } }));
  assert.deepEqual([every.skills, every.smallSkills, every.inOrder], [[], SMALL_SKILLS, null]);
  assert.doesNotMatch(JSON.stringify(every), /8\.5I|8\.7C|Developing|Secure/, 'no level and no code');
  assert.equal(copyOf(reportOf({ goals: [goalOf(IDS[0]), goalOf(IDS[1]), goalOf(IDS[2])] })).smallSkills, null, 'nothing said when there are none');
});

/** A class of `size`, the first `levels.length` of them with a goal on 8.5I that ended at that level (null: still running). */
const classOf = (size, levels, over = {}) => {
  const roster = Array.from({ length: size }, (_, index) => ({ id: `n${index}`, displayName: `Pupil ${index}` }));
  const goals = levels.map((level, index) => goalOf(`n${index}`, level ? {} : { startsAt: NOW - 3 * 86400000 }));
  return buildGoalEvidence({
    now: NOW, dates: { to: '2027-03-06' }, students: roster, goals, teacherEmail: TEACHER, assignments: [SLOPE],
    histories: Object.fromEntries(goals.map((goal, index) => [goal.studentId, historyAt(goal, levels[index] || 'Developing')])), ...over,
  });
};
const D = 'Developing'; const S = 'Secure';
/** No count, skill or level of the class: only the sentence, and the lines every copy has. */
const assertNoNumbers = (report, sentence, words) => {
  const copy = copyOf(report, { notes: 'mine' });
  assert.equal(copy.counts, sentence, words);
  assert.deepEqual([copy.totals, copy.skills, copy.smallSkills, copy.inOrder, copy.students, copy.limits], [[], [], null, null, [], []], words);
  assert.doesNotMatch(JSON.stringify({ ...copy, title: '', dates: '' }), /\d|Developing|Secure|Mastered|Slope|reached/, words);
  assert.deepEqual([copy.title, copy.notARating, copy.evidence, copy.notes], ['Goals: Period 3, Grade 8 Math', NOT_A_RATING, EVIDENCE_LINE, 'mine'], words);
};
const assertNumbers = (report, words) => {
  const copy = copyOf(report);
  assert.match(copy.counts, /^\d+ students in the class\. \d+ set a goal/, words);
  assert.deepEqual([copy.totals.length, copy.skills.length], [4, 1], words);
};

test('a copy without students has no numbers, skills or levels for a class of 9; a class of 10 has them', () => {
  assert.equal(TOO_FEW_STUDENTS, 'Too few students to show numbers without names.');
  assertNoNumbers(classOf(9, [S, S, D, D]), TOO_FEW_STUDENTS, 'nine');
  assertNoNumbers(classOf(9, [S, S, D, D], { assignments: [{ ...SLOPE, at: null }] }), TOO_FEW_STUDENTS, 'nine, with a limit to say');
  assertNumbers(classOf(10, [S, S, D, D]), 'ten');
});

test('nor when only 1 or 2 students set a goal, however large the class; 3 have them, and a class with no goal says 0', () => {
  assertNoNumbers(classOf(30, [S]), TOO_FEW_STUDENTS, 'one');
  assertNoNumbers(classOf(30, [S, D]), TOO_FEW_STUDENTS, 'two');
  assertNumbers(classOf(30, [S, D, D]), 'three');
  assert.equal(copyOf(classOf(30, [])).counts, '30 students in the class. 0 set a goal in these dates.');
});

test('nor when every student of a class of 10 or more is on the same line, whichever line; one on another line, and they are there', () => {
  assert.equal(EVERY_STUDENT_ON_ONE_LINE, 'Numbers are left out because they would describe every student.');
  const ten = (level) => Array(10).fill(level);
  const movedUp = classOf(10, ten(S));
  assertNoNumbers(movedUp, EVERY_STUDENT_ON_ONE_LINE, 'all reached');
  assertNoNumbers(classOf(10, ten(D)), EVERY_STUDENT_ON_ONE_LINE, 'all not yet');
  assertNoNumbers(classOf(10, ten(null)), EVERY_STUDENT_ON_ONE_LINE, 'all still running');
  assertNoNumbers({ ...movedUp, totals: { students: 10, reached: 0, movedUp: 10, notYet: 0, running: 0 } }, EVERY_STUDENT_ON_ONE_LINE, 'all moved up');
  assertNumbers(classOf(10, [...ten(D).slice(1), S]), 'nine and one');
  assertNoNumbers(classOf(9, Array(9).fill(D)), TOO_FEW_STUDENTS, 'a small class says it is small');
});

test('past the 500-goal limit the copy says that, as before, and not that the class is small', () => {
  const past = copyOf(classOf(9, [S, S, D], { tooMany: { goals: true } }));
  assert.deepEqual([past.counts, past.totals, past.skills], [null, [], []]);
  assert.match(past.limits[0], /more than 500 goals/);
});

test('a copy with initials or names is not changed by any of the three', () => {
  for (const report of [classOf(9, [S, S, D, D]), classOf(30, [S]), classOf(10, Array(10).fill(D))]) for (const include of ['initials', 'names']) {
    const copy = copyOf(report, { include });
    assert.match(copy.counts, /students in the class/);
    assert.deepEqual([copy.totals.length, copy.skills.length, copy.students.length], [4, 1, report.totals.students]);
  }
});

test('both "not a rating" lines and the one line about the teacher\'s own evidence are on the copy, with the teacher\'s notes; no student is in its title', () => {
  const copy = copyOf(full(), { include: 'names', notes: '  I regrouped them after this.  ' });
  assert.deepEqual([copy.notARating, copy.evidence, copy.notes], [NOT_A_RATING, EVIDENCE_LINE, 'I regrouped them after this.']);
  assert.match(NOT_A_RATING, /This page is not a rating, of a student or of a teacher\./);
  assert.equal(EVIDENCE_LINE, 'I may use this page as my own evidence for my appraisal. It is not a rating.');
  assert.equal(copy.title, 'Goals: Period 3, Grade 8 Math');
  assert.equal(copy.dates, 'Jan 12 to Mar 6, 2027', 'a copy is kept: the year is on it');
  assert.doesNotMatch(JSON.stringify(copy), PERCENT);
  assert.ok(copy.pageNotes.includes('Unpublished assignments are not listed.'));
  assert.doesNotMatch(JSON.stringify(copyOf(full())), /\byou\b/i, 'its reader may be someone else');
});

/* ------------------------------------------------------------- the words */
test('no assignment is described with "I"; a My Path recommendation of the teacher\'s own is; the day says opened or created', () => {
  const [skill] = full().skills;
  assert.deepEqual(copyOf(full()).skills[0].classWork, ['Jan 14: Slope from tables, opened (1 of 2 questions)', 'Jan 20: I recommended it on My Path to 2 students']);
  const [assignment] = skill.classWork;
  assert.doesNotMatch(classWorkLine(assignment), /\bI\b|gave|given/);
  assert.match(classWorkLine({ ...assignment, dated: 'created', title: '' }), /An assignment with no title, created/);
  assert.equal(datesLine({ from: '2026-10-05', to: '2027-03-06' }), 'Oct 5, 2026 to Mar 6, 2027');
  assert.equal(datesLine({ from: null, to: '2027-03-06' }), 'Up to Mar 6, 2027');
});

test('a level the history no longer keeps, and each limit, is said plainly', () => {
  assert.equal(studentRow({ name: 'A B', started: 'Developing', now: null, status: 'reached' }).change, 'Developing, level now no longer on record');
  assert.deepEqual(limitLines({ limits: {}, undatedClassWork: false }), []);
  assert.deepEqual(limitLines({ limits: { goals: true, recommendations: true, assignments: true }, undatedClassWork: true }).map((line) => /500 goals|500 My Path|200 assignments|no date/.exec(line)[0]), ['500 goals', '500 My Path', '200 assignments', 'no date']);
  const past = copyOf(reportOf({ goals: [goalOf(IDS[0])], tooMany: { goals: true } }), { include: 'names' });
  assert.deepEqual([past.totals, past.counts, past.skills, past.students, past.limits.length], [[], null, [], [], 1], 'past the limit no number is shown');
});

test('a teacher is offered their own classes only, root included: never another\'s, never one with no teacher, never with no address', () => {
  const classes = [{ classId: 'mine', teacherOfRecord: 'Goals@Example.test ' }, { classId: 'theirs', teacherOfRecord: 'other@example.test' }, { classId: 'none', teacherOfRecord: '' }, { classId: 'missing' }];
  assert.deepEqual(classesOfTeacher(classes, TEACHER).map(({ classId }) => classId), ['mine']);
  assert.deepEqual(classesOfTeacher(classes, ''), []);
  assert.deepEqual(classesOfTeacher(classes, undefined), []);
});

/* ------------------------------------------------------------- the page */
let loader = null;
let Page = null;
let mount = null;
const listeners = new Map();
before(async () => {
  globalThis.document = { body: {}, title: 'MathMaster' };
  globalThis.window = {
    addEventListener: (name, run) => listeners.set(name, run), removeEventListener: (name) => listeners.delete(name), print: () => { listeners.get('beforeprint')?.(); globalThis.window.printed.push(globalThis.document.title); listeners.get('afterprint')?.(); }, printed: [],
  };
  loader = await startRerenderingLoader();
  Page = (await loader.ssrLoadModule('/src/components/teacher/goals/GoalEvidencePage.jsx')).default;
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(async () => { await loader?.close(); delete globalThis.document; delete globalThis.window; });

const all = (node, match, found = []) => {
  if (Array.isArray(node)) node.forEach((child) => all(child, match, found));
  else if (node && typeof node === 'object') { if (match(node)) found.push(node); all(node.props?.children, match, found); }
  return found;
};
const drawn = (node) => {
  if (Array.isArray(node)) return node.map(drawn);
  if (!node || typeof node !== 'object') return node;
  if (typeof node.type === 'function') return drawn(node.type(node.props));
  return { ...node, props: { ...node.props, children: drawn(node.props?.children) } };
};
const textOf = (node) => (node == null || typeof node === 'boolean' ? '' : typeof node !== 'object' ? String(node) : Array.isArray(node) ? node.map(textOf).join(' ') : node.type === 'style' ? '' : textOf(node.props?.children));
const settle = () => new Promise((resolve) => { setTimeout(resolve, 0); });
const CLASSES = [{ classId: 'c1', name: 'Grade 8 Math', period: 'Period 3' }, { classId: 'c2', name: 'Grade 8 Math', period: 'Period 5' }];
/** The page, and the report component it draws, a new one for each class (its `key`, which the shim does not keep: held below). */
const openPage = (load, props = {}) => {
  const page = mount(Page, { classes: CLASSES, onClose: () => {}, load, ...props });
  let shown = null;
  const report = () => {
    const [element] = all(page.output, (node) => typeof node.type === 'function' && node.props.load === load);
    if (shown?.key !== element.props.classId) { shown?.view.unmount(); shown = { key: element.props.classId, view: mount(element.type, element.props) }; }
    return shown.view;
  };
  report();
  return {
    choose: (classId) => { all(page.output, (node) => node.type === 'select')[0].props.onChange({ target: { value: classId } }); report(); },
    get tree() { return drawn(report().output); },
    copy() { return textOf(all(this.tree, (node) => node.props?.className === 'goal-evidence-copy')).replace(/\s+/g, ' '); },
    get screen() { return textOf(all(this.tree, (node) => node.props?.['data-goal-evidence'])[0]?.props.children.filter((child) => !textOf(child).includes(EVIDENCE_LINE)) ?? this.tree).replace(/\s+/g, ' '); },
    include(words) { const label = all(this.tree, (node) => node.type === 'label' && textOf(node).trim() === words)[0]; all(label, (node) => node.type === 'input')[0].props.onChange(); },
    chosen() { return all(this.tree, (node) => node.props?.name === 'goal-copy-students' && node.props.checked).length === 1 && textOf(all(this.tree, (node) => node.type === 'label' && all(node, (input) => input.props?.checked).length)).trim(); },
    press(words) { all(this.tree, (node) => node.type === 'button' && textOf(node).trim() === words)[0].props.onClick(); },
  };
};

test('the page shows the report as the server gave it, says it is not a rating, and leaves the line about evidence to the copy', async () => {
  const asked = [];
  const page = openPage(async (request) => { asked.push(request); return full(); });
  await settle();
  assert.deepEqual(asked, [{ classId: 'c1', from: null, to: null }]);
  for (const words of ['10 students in the class. 4 set a goal in these dates.', '1 reached their goal', '3 not yet', 'Rosa Maria Lopez', '8.7C', IN_ORDER, 'Assignments you have unpublished are not listed.']) assert.ok(page.screen.includes(words), `${words} in ${page.screen}`);
  assert.doesNotMatch(page.screen, /T-TESS|appraisal|my own evidence/);
  assert.equal(textOf(page.tree).split(EVIDENCE_LINE).length - 1, 1, 'once on the whole page: on the copy');
  assert.doesNotMatch(page.screen, PERCENT);
  for (const id of IDS) assert.equal(page.screen.includes(id), false, 'not on the screen either');
  assert.ok(page.copy().includes(EVIDENCE_LINE));
  const outer = mount(Page, { classes: CLASSES, onClose: () => {}, load: async () => full() });
  assert.ok(textOf(outer.output).includes(NOT_A_RATING), 'on the screen');
});

test('the students choice starts at No, is on the copy before any print, and goes back to No after one; the printed title names the class only', async () => {
  const page = openPage(async () => full());
  await settle();
  assert.equal(page.chosen(), 'No');
  assert.equal(page.copy().includes('Rosa'), false);
  page.include('Names');
  assert.ok(page.copy().includes('Rosa Maria Lopez'), 'what the browser\'s own Print would print');
  globalThis.window.printed.length = 0;
  page.press('Print or save as PDF');
  assert.deepEqual(globalThis.window.printed, ['Goals: Period 3, Grade 8 Math']);
  assert.equal(globalThis.document.title, 'MathMaster', 'put back');
  assert.equal(page.chosen(), 'No');
  assert.equal(page.copy().includes('Rosa'), false);
});

test('while "No" is chosen, the screen says beside the choice that the copy will have no numbers, in the copy\'s own words; not with initials or names, nor when it has them', async () => {
  const beside = (page) => textOf(all(page.tree, (node) => node.props?.['data-goal-copy-without-numbers'] !== undefined));
  for (const [report, sentence] of [[classOf(9, [S, S, D]), TOO_FEW_STUDENTS], [classOf(30, [S]), TOO_FEW_STUDENTS], [classOf(10, Array(10).fill(D)), EVERY_STUDENT_ON_ONE_LINE]]) {
    const page = openPage(async () => report);
    await settle();
    assert.equal(beside(page), sentence);
    assert.ok(page.copy().includes(sentence), 'the same words on the copy');
    const [group] = all(page.tree, (node) => node.type === 'fieldset');
    assert.ok(textOf(group).includes('Include students') && textOf(group).includes(sentence), 'beside the choice');
    for (const words of ['Initials', 'Names']) {
      page.include(words);
      assert.equal(beside(page), '', words);
    }
    page.include('No');
    assert.equal(beside(page), sentence, 'and again at No');
  }
  const page = openPage(async () => classOf(10, [S, D, D]));
  await settle();
  assert.equal(beside(page), '');
});

test('each class has a report component of its own', () => {
  assert.match(readFileSync(new URL('../../src/components/teacher/goals/GoalEvidencePage.jsx', import.meta.url), 'utf8'), /<ClassGoals key=\{chosen\.classId\} classId=\{chosen\.classId\}/);
});

test('switching class while a report loads never shows the first class\'s students, whichever answer comes first', async () => {
  const waiting = {};
  const page = openPage(({ classId }) => new Promise((resolve) => { waiting[classId] = resolve; }));
  page.choose('c2');
  assert.match(textOf(page.tree), /Loading the goals of\s+Period 5, Grade 8 Math/);
  waiting.c1(full());
  await settle();
  assert.doesNotMatch(textOf(page.tree), /Rosa/, 'the first class\'s answer is dropped');
  waiting.c2(reportOf({ goals: [goalOf(IDS[1])] }));
  await settle();
  assert.ok(page.screen.includes('Dev Kapoor'));
  page.choose('c1');
  assert.doesNotMatch(textOf(page.tree), /Dev|Rosa/, 'nor while the next one loads: no screen and no copy of it');
});

test('changing the dates takes the old report away, screen and copy, until the new one is here; an earlier answer that comes late is dropped', async () => {
  const waiting = [];
  const page = openPage(() => new Promise((resolve) => { waiting.push(resolve); }));
  waiting[0](full());
  await settle();
  const change = all(page.tree, (node) => node.type === 'button' && textOf(node) === 'Change dates')[0].props.onClick;
  change();
  assert.match(textOf(page.tree), /Loading/);
  assert.doesNotMatch(textOf(page.tree), /Rosa|T-TESS|appraisal/, 'no screen and no copy of the old dates');
  change();
  waiting[2](reportOf({ goals: [goalOf(IDS[1])] }));
  await settle();
  waiting[1](full());
  await settle();
  assert.ok(page.screen.includes('Dev Kapoor') && !page.screen.includes('Rosa'), 'the last dates asked for');
});

test('changing the dates puts the students choice back to No, so names chosen for one copy are never on the next', async () => {
  const page = openPage(async () => full());
  await settle();
  page.include('Names');
  assert.ok(page.copy().includes('Rosa Maria Lopez'), 'chosen for the first dates');
  page.press('Change dates');
  await settle();
  assert.equal(page.chosen(), 'No');
  assert.doesNotMatch(page.copy(), /Rosa|Lopez|Kapoor|Diaz|Park/);
  assert.ok(page.copy().includes('Goals: Period 3, Grade 8 Math'), 'the copy itself is there');
});

test('dates are asked for as chosen; a refusal says the server\'s words; a dropped connection waits for Try again', async () => {
  const asked = [];
  let answer = async () => full();
  const page = openPage((request) => { asked.push(request); return answer(); });
  await settle();
  all(page.tree, (node) => node.props?.type === 'date')[0].props.onChange({ target: { value: '2027-02-01' } });
  page.press('Change dates');
  await settle();
  assert.deepEqual(asked[1], { classId: 'c1', from: '2027-02-01', to: '2027-03-06' });
  const warn = console.warn;
  console.warn = () => {};
  try {
    const refusal = 'Only the class\'s own teacher can see its students\' goals.';
    answer = async () => { throw Object.assign(new Error(refusal), { code: 'functions/permission-denied' }); };
    const refused = openPage(() => answer());
    await settle();
    assert.ok(textOf(refused.tree).includes(refusal));
    assert.equal(all(refused.tree, (node) => node.type === 'button').length, 0, 'nothing to press: asking again changes nothing');
    let calls = 0;
    const dropped = openPage(async () => { calls += 1; throw Object.assign(new Error('internal'), { code: 'functions/internal' }); });
    await settle();
    await settle();
    assert.equal(calls, 1, 'it does not ask again by itself');
    assert.match(textOf(dropped.tree), /could not be loaded/);
    dropped.press('Try again');
    await settle();
    assert.equal(calls, 2);
  } finally { console.warn = warn; }
});
