// WHAT THE TEACHER'S IMPORT AND PUBLISH DO, RUN AS WRITTEN.
//
// Three promises the source-text tests held by matching lines of
// workspaceAssignmentActions.js, held here by what the actions do
// (helpers/teacherAssignmentActions.mjs: the real intake, compile, review and
// publish, with Firebase replaced by a recorder):
//
// - publish runs Preflight again on the V5 the teacher reviewed, and creates
//   nothing from one that no longer passes (assignmentV5AuthoringBoundary);
// - a file the compile refuses, but can still read, opens the review for a
//   student preview while publishing stays blocked (incompleteAssignmentRepairCenter);
// - what the compiler noticed reaches the review's authoring notes, on a file
//   that opens and on one held for repair (importCompileWarnings, TT08).
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

import { startTeacherActions } from './helpers/teacherAssignmentActions.mjs';

let h;
before(async () => { h = await startTeacherActions(); });
after(async () => { await h?.close(); });

const solve = (prompt, equation, answer) => ({ standard: 'A.5A', prompt, studentActions: ['solveEquation'], equation, answer });
const lesson = (title, questions) => ({
  schemaVersion: 5,
  assignment: { title, courseId: 'algebra1' },
  sections: [{ role: 'classwork', questions }],
});
// The compile refuses a question with no studentActions: the commonest V5 failure.
const UNREADY = { standard: 'A.5A', prompt: 'Think about it.' };
// The compiler notes a lesson that allows modifications, and the lesson still opens.
const MODIFICATIONS_ALLOWED = { supportPolicy: { modificationsAllowed: true } };
const MODIFICATIONS_NOTE = /supportPolicy\.modificationsAllowed is true/;
// The compiler warns that it cannot grade an exponential bridge of base 1, and the file is held for repair.
const UNGRADABLE_BRIDGE = {
  standard: 'A.5A',
  prompt: 'Use f to find the inverse.',
  studentActions: ['exponentialLogBridge'],
  mode: 'inverse',
  function: { type: 'exponential', a: 2, base: 1 },
};
const BRIDGE_WARNING = /exponentialLogBridge function base 1 must be positive and not 1/;
const prompts = (assignmentV5) => assignmentV5.sections.flatMap((section) => section.questions.map((question) => question.prompt));
const withPrompt = (assignmentV5, change) => ({
  ...assignmentV5,
  sections: assignmentV5.sections.map((section) => ({ ...section, questions: section.questions.map(change) })),
});

test('publish creates the assignment from the V5 the teacher reviewed, not the one first imported', async () => {
  const review = await h.importLesson(lesson('Reviewed', [solve('Solve 2x + 3 = 11 for x.', '2x + 3 = 11', '4')]));
  const edited = withPrompt(review.assignmentV5, (question) => ({ ...question, prompt: 'Solve 2x + 3 = 11. Show each step.' }));
  const { assignments } = await h.confirmReview(edited);
  assert.equal(assignments.length, 1);
  assert.deepEqual(prompts(assignments[0]), ['Solve 2x + 3 = 11. Show each step.']);
});

test('publish runs Preflight again on the reviewed V5, and creates nothing from one that no longer passes', async () => {
  const review = await h.importLesson(lesson('Rechecked', [solve('Solve 2x + 3 = 11 for x.', '2x + 3 = 11', '4')]));
  // A review that passed when it opened, then lost what Preflight requires.
  const broken = withPrompt(review.assignmentV5, (question) => ({ ...question, prompt: '' }));
  const refusal = await h.refusedReview(broken);
  assert.match(refusal, /This assignment is no longer ready to create/);
  assert.match(refusal, /needs a prompt/);
});

test('a file the compile refuses but can read opens the review for a student preview, and publishing stays blocked', async () => {
  const result = await h.paste(lesson('Held for repair', [solve('Solve 2x + 3 = 11 for x.', '2x + 3 = 11', '4'), UNREADY]));
  assert.equal(result.ok, false, 'the import is not ready');
  assert.equal(result.previewOpened, true, (result.errors || []).join('\n'));
  const review = h.state.preflight;
  assert.ok(review, 'the review opened');
  assert.deepEqual(prompts(review.assignmentV5), ['Solve 2x + 3 = 11 for x.', 'Think about it.'], 'the preview shows the file as written');
  await h.refusedReview();
});

test('what the compiler noticed reaches the review\'s authoring notes, on a file that opens', async () => {
  const review = await h.importLesson({ ...lesson('Modifications', [solve('Solve 2x + 3 = 11 for x.', '2x + 3 = 11', '4')]), ...MODIFICATIONS_ALLOWED });
  const notes = review.authoringWarnings || [];
  assert.equal(notes.filter((note) => MODIFICATIONS_NOTE.test(note)).length, 1, notes.join('\n'));
});

test('what the compiler noticed reaches the review\'s authoring notes, on a file held for repair', async () => {
  const result = await h.paste(lesson('Bridge held', [UNGRADABLE_BRIDGE]));
  assert.equal(result.ok, false, 'the bridge is held for repair');
  assert.equal(result.previewOpened, true, (result.errors || []).join('\n'));
  const notes = h.state.preflight.authoringWarnings || [];
  assert.equal(notes.filter((note) => BRIDGE_WARNING.test(note)).length, 1, notes.join('\n'));
});
