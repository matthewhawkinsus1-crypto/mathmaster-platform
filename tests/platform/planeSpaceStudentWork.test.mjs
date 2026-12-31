/*
 * PLANE SPACE IN THE GRADEBOOK'S "VIEW STUDENT WORK" (the owner's yes, Q722).
 *
 * The button opened the scratchpad alone, so a teacher met "No saved
 * scratchpad" for an answer that is three planes or a list of moves. Now the
 * same dialog shows what the student built, read from the Response Inspector's
 * own model. Held here:
 *   - a build is shown as its three equations and how the planes meet, a turn
 *     as where it started, each move and where it ended, from the very view the
 *     server builds for the Inspector;
 *   - a question that is not Plane Space, an answer not yet submitted and a
 *     model that is not one show nothing, so the scratchpad is the whole dialog;
 *   - the dialog mounts it only in a build with the switch on, lazily, so an
 *     off build has no chunk for it and no line of it.
 * tests/browser/teacherWorkflow/planeSpaceStudentWorkJourneys.mjs presses the
 * real button.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.__PLANE_SPACE__ = true;

const { buildResponseView } = await import('../../functions/shared/responseInspectorView.mjs');
const { planeSpaceGrader } = await import('../../functions/shared/serverGrading/tools/planeSpace.mjs');
const { gradeToolCheck } = await import('../../src/tools/shared/sharedToolGrading.js');
const { planeSpaceStudentWorkFacts } = await import('../../src/tools/planeSpace/planeSpaceStudentWorkFacts.js');

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const BUILD = { questionId: 'b', type: 'planeSpace', toolId: 'planeSpace', mode: 'build', goal: 'onePoint', startPlanes: { A: [0, 0, 1, -3], B: [0, 0, 1, 0], C: [0, 0, 1, 3] }, prompt: 'Tilt the planes until all three meet in exactly one point.' };
const TURN = { questionId: 't', type: 'planeSpace', toolId: 'planeSpace', mode: 'turn', system: { A: [1, 1, 1, 6], B: [2, -1, 1, 3], C: [1, 2, -1, 2] }, prompt: 'Turn the planes until each is a flat wall.' };

// The Inspector's model, as far as this reads it: the question's type and the server's view of the response.
const modelOf = (question, work) => {
  const result = gradeToolCheck(planeSpaceGrader(), question, work);
  return { question: { type: question.type }, view: buildResponseView({ question, response: result.toolResponse, result }) };
};

test('a build is shown as its three equations and how the planes meet', () => {
  const facts = planeSpaceStudentWorkFacts(modelOf(BUILD, { planes: [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]] }));
  assert.deepEqual(facts.slice(0, 3), [
    { label: 'Plane A', value: 'x = 1' },
    { label: 'Plane B', value: 'y = 2' },
    { label: 'Plane C', value: 'z = 3' },
  ]);
  assert.equal(facts[3].label, 'How the planes meet');
  assert.match(facts[3].value, /one point/);
});

test('a turn is shown as where it started, each move, and where it ended', () => {
  const facts = planeSpaceStudentWorkFacts(modelOf(TURN, { moves: [{ type: 'add', target: 1, source: 0, k: -2 }] }));
  assert.equal(facts[0].label, 'Started from');
  assert.equal(facts[1].label, 'Move 1');
  assert.match(facts[1].value, /which makes B:/);
  assert.ok(facts.length >= 3, 'the system it ended on follows the moves');
});

test('nothing is shown for a question that is not Plane Space, or with nothing to show', () => {
  const plane = modelOf(BUILD, { planes: [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]] });
  // Another tool's facts are not this dialog's to show: the Inspector shows them.
  assert.equal(planeSpaceStudentWorkFacts({ question: { type: 'coordinatePlane' }, view: { ...plane.view, surface: 'coordinatePlane' } }), null);
  // Not yet submitted: the server's view has no facts.
  assert.equal(planeSpaceStudentWorkFacts({ question: { type: 'planeSpace' }, view: { surface: 'planeSpace', facts: [] } }), null);
  for (const model of [null, undefined, {}, { view: null }, { question: { type: 'planeSpace' } }, { question: { type: 'planeSpace' }, view: { facts: 'x' } }, { question: { type: 'planeSpace' }, view: { facts: [null, { label: '', value: 'x' }, { label: 'x', value: '' }] } }]) {
    assert.equal(planeSpaceStudentWorkFacts(model), null);
  }
});

test('a fact that is not text is written as text, and nothing else of the model is passed on', () => {
  const facts = planeSpaceStudentWorkFacts({ question: { type: 'planeSpace' }, view: { facts: [{ label: 'Moves', value: 3, secret: 'x' }] } });
  assert.deepEqual(facts, [{ label: 'Moves', value: '3' }]);
});

test('the dialog draws it only in a build with the switch on, and is otherwise exactly what it was', () => {
  const dialog = read('src/app/teacher/controls/teacherDialogViews.jsx');
  // The dialog names one file, once in its note and once in the import() it makes when its holder is on the page.
  assert.equal(dialog.split('planeSpaceStudentWorkMount.jsx').length - 1, 2);
  assert.match(dialog, /const withPlaneSpaceStudentWork = globalThis\.__PLANE_SPACE__\s*\? \(shown, answer\) => \{/);
  assert.match(dialog, /import\('\.\.\/\.\.\/\.\.\/tools\/planeSpace\/planeSpaceStudentWorkMount\.jsx'\)\.then\(/);
  // No import line for it at all. An unused import is not dropped whole by the build: `import { lazy } from
  // 'react'` left 94 bytes in one teacher chunk of an off build, and an import of the app's own on-demand helper
  // moved that helper into a chunk of its own (both measured, both taken out).
  assert.doesNotMatch(dialog, /^import .*planeSpace/im);
  assert.doesNotMatch(dialog, /from 'react'|onDemandCode/);
  // The switch is read where the drawn dialog is handed back, and nowhere inside the dialog's own JSX: there a
  // child that is never drawn still leaves a `false` in the off build (measured: 3 bytes).
  assert.match(dialog, /\n {4}return globalThis\.__PLANE_SPACE__ \? withPlaneSpaceStudentWork\(shown, teacherScratchpadDialog\) : shown;\n {2}\};\n/);
  assert.equal(dialog.split('globalThis.__PLANE_SPACE__').length - 1, 2, 'read twice: the folded helper, and the hand-back');
  // What the factory returns is still the three names App takes, by position (tests/platform/helpers/appScreens.mjs).
  assert.match(dialog, /\n {2}return \[renderDeleteAssignmentDialog, renderExportJsonDialog, renderTeacherScratchpadDialog\];\n\}\n$/);
  // It is given the three things the scratchpad was opened with, and nothing else of the student's.
  assert.match(dialog, /module\.showPlaneSpaceStudentWork\(node, \{ studentId, assignmentId, questionIndex \}\)/);
  const mount = read('src/tools/planeSpace/planeSpaceStudentWorkMount.jsx');
  assert.match(mount, /<PlaneSpaceStudentWork studentId=\{studentId\} assignmentId=\{assignmentId\} questionIndex=\{questionIndex\} \/>/);
  assert.match(mount, /root\.unmount\(\)/, 'what it drew is taken away with the dialog');
});

test('it asks the server, which decides who may see the answer, and reads no student document itself', () => {
  const component = read('src/tools/planeSpace/PlaneSpaceStudentWork.jsx');
  assert.match(component, /inspectStudentResponse\(\{ studentId, assignmentId, questionIndex \}\)/);
  assert.doesNotMatch(component, /firebase\/firestore|getDoc|localStorage/);
});
