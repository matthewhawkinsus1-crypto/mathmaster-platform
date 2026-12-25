// THE STUDENTS LIST: HEADINGS THAT DO NOT TOUCH, AND "ESTABLISHING BASELINE" SAID ONCE A ROW.
//
// "Supports" and "Math Path" ran together, and a student with too little work yet was told so in both the Mastery and
// the Math Path columns. Math Path shows a dash until there is a posture to show.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

let loader;
let mount;
before(async () => {
  loader = await startRerenderingLoader();
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(async () => { await loader?.close(); });

// Every element `match` accepts, in the order drawn; and the words an element draws itself.
const all = (node, match, found = []) => {
  if (Array.isArray(node)) node.forEach((child) => all(child, match, found));
  else if (node && typeof node === 'object' && 'props' in node) {
    if (match(node)) found.push(node);
    all(node.props?.children, match, found);
  }
  return found;
};
const words = (node) => (Array.isArray(node) ? node.map(words).join('') : node && typeof node === 'object' ? words(node.props?.children) : typeof node === 'string' || typeof node === 'number' ? String(node) : '');

const TEKS = ['A.5A', 'A.3B', 'A.2C', 'A.7A'];
const lesson = (id, activityRole) => ({
  id, title: id, assignmentType: activityRole === 'dol' ? 'dol' : 'practice', evidencePolicy: { masteryEligible: true },
  questions: TEKS.flatMap((code) => [1, 2].map((dok) => ({
    questionId: `${id}-${code}-${dok}`, type: 'stepAlgebra', activityRole, prompt: 'Solve.', dok, difficultyBand: 3,
    alignments: [{ framework: 'teks', code, role: 'primary', evidenceLevel: 'assessed' }],
  }))),
});
const assignments = [lesson('one', 'practice'), lesson('two', 'dol')];
const right = { status: 'correct', attemptCount: 1, totalAttempts: 1, lastAttemptAt: '2026-12-01T15:00:00.000Z' };
const worked = Object.fromEntries(assignments.map((entry) => [entry.id, Object.fromEntries(entry.questions.map((_, index) => [index, right]))]));

const open = async () => {
  const Roster = (await loader.ssrLoadModule('/src/components/teacher/StudentsRoster.jsx')).default;
  const { output } = mount(Roster, {
    classes: [{ classId: 'a', name: 'Class A', course: 'algebra1' }], assignments,
    students: [{ id: 's1', firstName: 'New', lastName: 'Aa', classId: 'a' }, { id: 's2', firstName: 'Busy', lastName: 'Bb', classId: 'a', gradesByAssignment: worked }],
  });
  return findElement(output, (element) => element.props['aria-label'] === 'Students');
};

test('Mastery, Supports and Math Path each have space on both sides', async () => {
  const heads = all(await open(), (element) => element.type === 'th');
  for (const label of ['Mastery', 'Supports', 'Math Path']) {
    assert.match(heads.find((head) => words(head) === label).props.style?.padding || '', /^0 [1-9]\d*px$/, label);
  }
  assert.equal(heads.find((head) => words(head) === 'Math Path').props.style.whiteSpace, 'nowrap', 'over short cells it would break in two');
});

test('Math Path is a dash until there is enough work to say, and then it says it', async () => {
  const [, fresh, busy] = all(await open(), (element) => element.type === 'tr');
  const mathPath = (row) => words(all(row, (element) => element.type === 'td')[4]);
  assert.equal(mathPath(fresh), '—');
  assert.notEqual(mathPath(busy), '—');
  assert.doesNotMatch(mathPath(busy), /baseline/i);
});
