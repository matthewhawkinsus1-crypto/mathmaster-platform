// THE GRADEBOOK SAYS WHEN A GROUP IS EMPTY, AND WHAT "CHECK DELIVERED RIGOR" FOUND (polish walk, rows 644 and 645).
//
// A number that is 0, pressed, left the table's headings with nothing under them. "Check delivered rigor", pressed where
// there was too little to compare, left the same words and the same button.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { rigorComparability } from '../../src/platform/teacher/gradeEvidence.js';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

let loader;
before(async () => { loader = await startRerenderingLoader(); });
after(async () => { await loader?.close(); });

const none = () => null;
const lesson = { id: 'l1', title: 'Lesson', schemaVersion: 5, sections: [{ id: 'cw', role: 'classwork', title: 'Classwork', questions: [{ type: 'freeResponse', prompt: 'First.' }] }] };
const students = ['s1', 's2', 's3'].map((id) => ({ id, firstName: 'Made', lastName: `Up ${id}`, gradesByAssignment: {} }));

// The class list, drawn by the gradebook's own render function (src/app/teacher/gradebookTabView.jsx).
const draw = async ({ visible = students, filter = 'all', read = {}, loading = false, ...scope } = {}) => {
  const { renderGradebookTab } = await loader.ssrLoadModule('/src/app/teacher/gradebookTabView.jsx');
  return renderGradebookTab({
    AssignmentGradeOverrideControls: none, GradebookAssignmentBar: none, GradebookClassChooser: none, MarkingPeriodSettings: none,
    SectionRecoveryAuditTrail: none, StudentDolRecoveryRow: none, WeeklyPathGradePanel: none, activeClass: {}, allStudents: students,
    assignmentsForSelectedClass: [lesson], calculateGrade: () => 0, classes: [], classesById: {}, formatTime: () => '0s',
    formatTimeStamp: () => '', gradebookFilter: { assignmentId: 'l1' }, gradebookHasPracticePass: () => false,
    gradebookProgressFilter: filter, gradebookVisibleStudents: visible, gradingPeriodSettings: {}, now: 0,
    classEvidenceByStudentId: read, classEvidenceLoading: loading, gradebookRigor: rigorComparability({ evidenceByStudentId: read, assignmentId: 'l1' }),
    selectedAssignment: lesson, selectedClassStudents: students, selectedGradebookPeriod: 'Period 1', teacherLearningProfiles: {}, user: {},
    teacherWeeklyGoalsByStudent: {}, weeklyPathCompletionsByStudent: {}, teacherWeeklyRoster: [], ...scope,
  });
};
const all = (node, match, found = []) => {
  if (Array.isArray(node)) node.forEach((child) => all(child, match, found));
  else if (node && typeof node === 'object' && 'props' in node) { if (match(node)) found.push(node); all(node.props?.children, match, found); }
  return found;
};
const words = (node) => (Array.isArray(node) ? node.map(words).join('') : node && typeof node === 'object' ? words(node.props?.children) : typeof node === 'string' || typeof node === 'number' ? String(node) : '');
const button = (tree, name) => all(tree, (element) => element.type === 'button' && words(element) === name)[0];
const examples = async (tree) => { const { WorkedExamplesBySkill } = await loader.ssrLoadModule('/src/app/teacher/teacherPanels.js'); return all(tree, (element) => element.type === WorkedExamplesBySkill).length; };
const EMPTY = 'No students in this group.';

test('an empty group says so under the headings, and one press shows everyone', async (t) => {
  let shown = null;
  let keyboard = null;
  globalThis.document = { getElementById: (id) => ({ focus: () => { keyboard = id; } }) };
  t.after(() => { delete globalThis.document; });
  const tree = await draw({ visible: [], filter: 'notStarted', setGradebookProgressFilter: (key) => { shown = key; } });
  assert.ok(words(tree).includes(EMPTY));
  button(tree, 'Show everyone').props.onClick();
  assert.equal(shown, 'all');
  assert.equal(keyboard, 'gradebook-scores', 'the button goes, so the keyboard is put on the table');
});

test('a group with a student in it, and the whole class, say nothing of the kind', async () => {
  for (const scope of [{ visible: students.slice(0, 1), filter: 'complete' }, {}, { visible: [], filter: 'all' }]) {
    assert.ok(!words(await draw(scope)).includes(EMPTY), JSON.stringify(scope.filter));
  }
});

test('worked examples are not said to be unopened when no student was looked at', async () => {
  assert.equal(await examples(await draw({ visible: [], filter: 'notStarted' })), 0);
  assert.equal(await examples(await draw()), 1);
});

const event = (difficultyBand) => ({ source: { assignmentId: 'l1' }, questionSnapshot: { difficultyBand, dok: 2 } });
const BEFORE = 'Not enough delivery history to say whether these scores came from the same rigor.';
const NOTHING = 'Checked. Fewer than two students have a recent delivery record for this lesson, so there is nothing to compare.';

test('before a press, the check reads as it did', async () => {
  const tree = await draw();
  assert.ok(words(tree).includes(BEFORE));
  assert.ok(button(tree, 'Check delivered rigor'));
});

test('a press that finds too little to compare says so', async () => {
  for (const read of [{ s1: [], s2: [], s3: [] }, { s1: [event(2)], s2: [], s3: [] }]) {
    const tree = await draw({ read });
    const said = all(tree, (element) => element.props?.role === 'status' && words(element) === NOTHING);
    assert.equal(said.length, 1);
    assert.ok(!words(tree).includes(BEFORE));
    assert.ok(button(tree, 'Check again'));
  }
});

test('a history that could not be read is never called an empty one', async () => {
  const one = words(await draw({ read: { s1: [], s2: undefined, s3: [] } }));
  assert.ok(one.includes('The delivery history could not be read for 1 student. Try again.'));
  assert.ok(!one.includes('Checked.'));
  assert.ok(words(await draw({ read: { s1: undefined, s2: undefined, s3: undefined } })).includes('could not be read for 3 students. Try again.'));
});

test('an answer is still the answer, with no button', async () => {
  const tree = await draw({ read: { s1: [event(2)], s2: [event(2)], s3: [] } });
  assert.ok(words(tree).includes('SAME RIGOR'));
  assert.ok(words(tree).includes('These scores are directly comparable.') && !words(tree).includes('Checked.'));
  assert.ok(!button(tree, 'Check again') && !button(tree, 'Check delivered rigor'));
});

test('while it reads, the button says so', async () => {
  for (const read of [{}, { s1: [], s2: [], s3: [] }]) assert.equal(button(await draw({ loading: true, read }), 'Reading delivery history…').props.disabled, true);
});

test('the press itself keeps a read that failed apart from an empty history', async (t) => {
  // With no Firebase behind it, every read fails (appModuleLoader.mjs).
  const app = await startAppModuleLoader();
  t.after(() => app.close());
  const { createGradebookNavigation } = await app.ssrLoadModule('/src/app/teacher/controls/gradebookNavigation.js');
  let kept = null;
  const nothing = () => {};
  const check = createGradebookNavigation(
    nothing, [], {}, nothing, students, nothing, nothing, nothing, nothing, (value) => { kept = value; }, false, nothing, nothing,
  )[6];
  await check(['s1', 's2']);
  assert.deepEqual(kept, { s1: undefined, s2: undefined });
});
