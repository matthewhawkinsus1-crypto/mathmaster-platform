// A STUDENT'S PAGE IN GRADES SHOWS EACH QUESTION'S TEXT, WHERE EVERY STUDENT HAD THE SAME ONE.
//
// "Question 1 · freeResponse" said nothing of what was asked. A question dealt in versions shows none: the stored text
// is not what this student read.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { sharedQuestionText } from '../../src/platform/teacher/sharedQuestionText.js';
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

// The student's page, drawn by the gradebook's own render function (src/app/teacher/gradebookTabView.jsx) with one
// made-up lesson. What it does not need here is left undefined.
const cards = async (questions, records) => {
  const { renderGradebookTab } = await loader.ssrLoadModule('/src/app/teacher/gradebookTabView.jsx');
  const lesson = { id: 'l1', title: 'Lesson', schemaVersion: 5, sections: [{ id: 'cw', role: 'classwork', title: 'Classwork', questions }] };
  const student = { id: 's1', firstName: 'Made', lastName: 'Up', gradesByAssignment: { l1: records } };
  const none = () => null;
  const tree = renderGradebookTab({
    AssignmentGradeOverrideControls: none, GradebookAssignmentBar: none, GradebookClassChooser: none, MarkingPeriodSettings: none,
    SectionRecoveryAuditTrail: none, StudentDolRecoveryRow: none, WeeklyPathGradePanel: none, activeClass: {}, allStudents: [student],
    assignmentsForSelectedClass: [lesson], calculateGrade: () => 0, classes: [], classesById: {}, formatTime: () => '0s',
    gradebookFilter: { student, assignmentId: 'l1' }, gradebookVisibleStudents: [], gradebookRigor: {}, gradingPeriodSettings: {},
    selectedAssignment: lesson, selectedClassStudents: [student], teacherLearningProfiles: {}, user: {}, now: 0, classEvidenceByStudentId: {}, teacherWeeklyGoalsByStudent: {}, weeklyPathCompletionsByStudent: {}, teacherWeeklyRoster: [],
  });
  return all(tree, (element) => element.type === 'article');
};

test('text is shown only where every student was shown the same', () => {
  assert.equal(sharedQuestionText({ prompt: ' Solve $x + 1 = 3$. ' }), 'Solve $x + 1 = 3$.');
  assert.equal(sharedQuestionText({ prompt: 'Solve {{a}}x = {{b}}.' }), '', 'blanks a version fills');
  assert.equal(sharedQuestionText({ prompt: 'Solve.', questionFamily: { familyId: 'f' } }), '', 'dealt by a family');
  assert.equal(sharedQuestionText({ prompt: 'Solve.', variants: [{ prompt: 'Another.' }] }), '', 'another version for the next try');
  for (const nothing of [null, {}, { prompt: '' }, { prompt: 7 }]) assert.equal(sharedQuestionText(nothing), '');
});

test('every card carries its own question', async () => {
  const drawn = await cards([{ type: 'freeResponse', prompt: 'First.' }, { type: 'freeResponse', prompt: 'Second.' }], {});
  const { default: GradesQuestionText } = await loader.ssrLoadModule('/src/components/teacher/GradesQuestionText.jsx');
  assert.deepEqual(drawn.map((card) => findElement(card, (element) => element.type === GradesQuestionText)?.props.question.prompt), ['First.', 'Second.']);
});

test('the text waits for the code that draws its mathematics, and never shows its $ signs meanwhile', async () => {
  const { default: GradesQuestionText } = await loader.ssrLoadModule('/src/components/teacher/GradesQuestionText.jsx');
  const { promptMath } = await loader.ssrLoadModule('/src/app/teacher/teacherPanels.js');
  const question = { prompt: 'Solve $x + 1 = 3$.' };
  assert.equal(mount(GradesQuestionText, { question }).output, null);
  const { default: MathText } = await promptMath.load();
  const { output } = mount(GradesQuestionText, { question });
  assert.equal(findElement(output, (element) => element.type === MathText).props.children, 'Solve $x + 1 = 3$.');
  assert.equal(mount(GradesQuestionText, { question: { prompt: '{{a}}' } }).output, null);
});
