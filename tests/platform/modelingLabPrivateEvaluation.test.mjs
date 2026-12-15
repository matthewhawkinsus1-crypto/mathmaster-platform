// A MODELING LAB'S TARGET IS KEPT, PRIVATELY, AND GRADES THE MODEL.
//
// docs/plans/2026-12-13-modeling-lab-evaluation-lost.md, option (a), the
// owner's decision 74. Since ec8b192cd the compile dropped a lab's private
// evaluation (its target) so the package shown to the teacher and handed to an
// AI never carries the answer, and publish rebuilt the lab definition from
// that public half: modelingLabDefinitions/<labId> was written with no
// target, and the grader gave every model full marks for accuracy.
//
// Now the compile hands the evaluations back beside the package, publish
// writes them to modelingLabDefinitions in its batch, and every copy (a
// library item given to classes, a class added to an assignment, Duplicate)
// carries the source's own definition over through one helper
// (src/platform/labs/privateLabDefinitions.js).
//
// Everything here runs as written: the teacher's intake, compile, review and
// publish (helpers/teacherAssignmentActions.mjs, which loads them through Vite
// with Firebase replaced by a recorder), and the server's grader
// (functions/lib/labEvaluation.js) on the definition publish wrote.
//
// Labs published before the fix keep grading as they do: their stored
// definitions and recorded grades are not touched (no regrade, no backfill),
// and a copy of one carries its definition as it is.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import {
  LAB_ANSWER_NOT_EDITABLE, LAB_CHANGED_AFTER_IMPORT, LAB_ID_MAX_LENGTH, holdLabEvaluation, labAnswerNotFound, labIdForCopy, labsShareAnId,
  staleFlatQuestionsWithoutPrivateHalves,
} from '../../src/platform/labs/privateLabDefinitions.js';
import { carryCallerDistrict } from '../../src/platform/district/browserCarriesDistrict.js';
import { storedAssignmentToV5 } from '../../src/platform/contract/storedAssignmentV5.js';
import { startTeacherActions } from './helpers/teacherAssignmentActions.mjs';

const require = createRequire(import.meta.url);
const { evaluateLabSubmission } = require('../../functions/lib/labEvaluation.js');


const TARGETED = {
  title: 'Find the growth constant',
  labType: 'optimization',
  teksAlignments: ['A.5A'],
  dokLevel: 3,
  guidingQuestion: 'Which value of k makes the model match the data?',
  parameters: [{ id: 'k', label: 'k', min: 0, max: 10, step: 1, defaultValue: 0 }],
  evaluation: { targetParameters: { k: 5 } },
};
const UNTARGETED = {
  title: 'Explore the constant',
  labType: 'optimization',
  teksAlignments: ['A.5A'],
  dokLevel: 3,
  guidingQuestion: 'How does k change the model?',
  parameters: [{ id: 'm', label: 'm', min: 0, max: 10, step: 1, defaultValue: 0 }],
};
const LESSON = {
  schemaVersion: 5,
  assignment: { title: 'Modeling lab lesson', courseId: 'algebra1' },
  sections: [{
    role: 'classwork',
    questions: [
      { standard: 'A.5A', prompt: 'Investigate k and justify the best model.', studentActions: ['modelingLab'], labDefinition: TARGETED },
      { standard: 'A.5A', prompt: 'Explore m and describe what you notice.', studentActions: ['modelingLab'], labDefinition: UNTARGETED },
    ],
  }],
};
const PRIVATE_KEYS = ['evaluation', 'targetParameters', 'objectiveExpression', 'targetValue', 'targetTolerance'];
const CLASSES = [{ classId: 'class-a', period: '1', name: 'Period 1', course: 'algebra1', courseLevel: 'standard', status: 'active' }];

let h;
let recording;
let kit;
let repairHelpers;
let repairRequest;
let state;
let actions;
let confirmReview;
let refusedReview;

before(async () => {
  h = await startTeacherActions({ classes: CLASSES });
  ({ recording, kit, state, actions, confirmReview, refusedReview } = h);
  repairHelpers = await h.loadModule('/src/platform/preflight/preflightQuestionRepair.js');
  repairRequest = await h.loadModule('/src/platform/contract/questionRepairRequest.js');
});

after(async () => {
  delete globalThis.__BROWSER_CARRIES_DISTRICT__;
  await h?.close();
});

/** Import the lesson through the teacher's intake (paste), which opens the review. */
const importLesson = (lesson = LESSON) => h.importLesson(lesson);

/** Every key and value under `value`, as [path, key, leaf]. */
const walk = (value, at = '$', out = []) => {
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      out.push([`${at}.${key}`, key, child]);
      walk(child, `${at}.${key}`, out);
    }
  }
  return out;
};
/** What of the lab's private half a student-readable object carries: [] when nothing. */
const privateHalfIn = (value) => walk(value).filter(([, key]) => PRIVATE_KEYS.includes(key)).map(([at]) => at);
const labQuestions = (assignment) => (assignment.sections || []).flatMap((section) => section.questions || []).filter((question) => question.type === 'modelingLab');

/** A complete attempt: three distinct trials, a full hypothesis and justification, the final model `k`. */
const attempt = (definition, finalValue) => {
  const id = definition.parameters[0].id;
  return evaluateLabSubmission({
    labDefinition: definition,
    studentHypothesis: 'I think the constant controls how quickly the model grows over each step of time',
    trialHistory: [{ parameters: { [id]: 1 } }, { parameters: { [id]: 2 } }, { parameters: { [id]: 3 } }],
    finalParameterValues: { [id]: finalValue },
    studentJustification: Array.from({ length: 40 }, (_, index) => `word${index}`).join(' '),
  });
};

let published;

test('publish writes the teacher\'s target to modelingLabDefinitions, in the same batch as the assignment', async () => {
  const review = await importLesson();
  assert.ok(review.labEvaluations, 'the compile handed the evaluations back to the review');
  published = await confirmReview();
  assert.equal(published.commits.length, 1, 'the assignment and its labs are written in one commit');
  assert.notEqual(published.commits[0], undefined, 'by a batch, not a lone write');
  assert.equal(published.assignments.length, 1);
  const [assignment] = published.assignments;
  const questions = labQuestions(assignment);
  assert.equal(questions.length, 2);
  assert.equal(published.labs.length, 2, 'one private definition per lab');
  for (const question of questions) {
    const lab = published.labs.find((entry) => entry.id === question.labDefinition.labId);
    assert.ok(lab, `the definition of ${question.labDefinition.labId} is written under the question's lab id`);
    assert.equal(lab.labId, question.labDefinition.labId);
    assert.equal(lab.assignmentId, assignment.id);
  }
  const targeted = published.labs.find((lab) => lab.title === TARGETED.title);
  assert.deepEqual(targeted.evaluation.targetParameters, { k: 5 });
  const untargeted = published.labs.find((lab) => lab.title === UNTARGETED.title);
  assert.deepEqual(untargeted.evaluation.targetParameters, {});
  assert.equal(untargeted.evaluation.objectiveExpression, null);
});

test('a student reads no target: not on the assignment, the package, the review\'s questions or the grader\'s reply', async () => {
  const [assignment] = published.assignments;
  // The assignment document: what a student's get and listeners read.
  assert.deepEqual(privateHalfIn(assignment), []);
  assert.doesNotMatch(JSON.stringify(assignment), /"k":5\b/);
  // The package the teacher sees and can hand to an AI, through the same compile.
  const parsed = kit.parseAssignmentBlueprintText(JSON.stringify(LESSON));
  assert.deepEqual(privateHalfIn(parsed.assignmentV5), []);
  assert.deepEqual(privateHalfIn(parsed.questions), []);
  assert.doesNotMatch(parsed.normalizedText, /targetParameters|"evaluation"/);
  // The private half travels beside it, by lab id, and nowhere else.
  assert.deepEqual(Object.values(parsed.labEvaluations).map((evaluation) => evaluation.targetParameters), [{ k: 5 }, {}]);
  // The grader's reply (what submitModelingLab returns to the student).
  const definition = published.labs.find((lab) => lab.title === TARGETED.title);
  assert.deepEqual(privateHalfIn(attempt(definition, 0)), []);
  assert.deepEqual(privateHalfIn(attempt(definition, 5)), []);
});

test('graded against what publish wrote: a wrong model scores 0 on accuracy and 50 overall; a right one, as today', () => {
  const definition = published.labs.find((lab) => lab.title === TARGETED.title);
  const wrong = attempt(definition, 0);
  assert.equal(wrong.rubricBreakdown.modelAccuracy, 0);
  assert.equal(wrong.compositeScore, 0.5);
  assert.equal(wrong.isMastered, false);
  const right = attempt(definition, 5);
  assert.equal(right.rubricBreakdown.modelAccuracy, 100);
  assert.equal(right.compositeScore, 1);
  assert.equal(right.isMastered, true);
  // A lab authored with no target still scores full accuracy, as it always has.
  const open = attempt(published.labs.find((lab) => lab.title === UNTARGETED.title), 0);
  assert.equal(open.rubricBreakdown.modelAccuracy, 100);
});

test('a library item given to a class carries the source\'s own definitions to the new assignment', async () => {
  const [library] = published.assignments;
  state.dates = { dueAt: '2027-01-20T23:59', lateDueAt: '', assignedClassIds: ['class-a'] };
  await actions().handleSaveAssignmentDates(library.id);
  assert.equal(state.preflight?.labEvaluations ?? null, null, 'a stored assignment carries no fresh compile');
  assert.equal(state.preflight?.sourceAssignmentId, library.id);
  const given = await confirmReview();
  const [assignment] = given.assignments;
  assert.deepEqual(assignment.assignedClassIds, ['class-a']);
  assert.deepEqual(privateHalfIn(assignment), []);
  const targeted = given.labs.find((lab) => lab.title === TARGETED.title);
  assert.deepEqual(targeted.evaluation.targetParameters, { k: 5 }, 'the target came across from the library item\'s definition');
  assert.equal(targeted.assignmentId, assignment.id);
  for (const question of labQuestions(assignment)) {
    assert.ok(given.labs.some((lab) => lab.id === question.labDefinition.labId), 'each question names its own new definition');
    assert.ok(!published.labs.some((lab) => lab.id === question.labDefinition.labId), 'never the source\'s');
  }
  assert.equal(attempt(targeted, 0).compositeScore, 0.5);
  published.given = assignment;
});

test('a class added to an assignment gets its own copy, with the target carried over', async () => {
  const assignment = published.given;
  CLASSES.push({ classId: 'class-b', period: '2', name: 'Period 2', course: 'algebra1', courseLevel: 'standard', status: 'active' });
  state.dates = { dueAt: '2027-01-21T23:59', lateDueAt: '', assignedClassIds: ['class-a', 'class-b'] };
  await actions().handleSaveAssignmentDates(assignment.id);
  assert.equal(state.preflight?.sourceAssignmentId, assignment.id);
  const added = await confirmReview();
  const [copy] = added.assignments;
  assert.deepEqual(copy.assignedClassIds, ['class-b']);
  const targeted = added.labs.find((lab) => lab.title === TARGETED.title);
  assert.deepEqual(targeted.evaluation.targetParameters, { k: 5 });
  assert.equal(targeted.assignmentId, copy.id);
});

test('Duplicate writes the copy\'s definitions in the copy\'s batch, under ids of its own, with the caller\'s district', async () => {
  const source = published.given;
  for (const on of [false, true]) {
    globalThis.__BROWSER_CARRIES_DISTRICT__ = on;
    if (on) {
      const user = { uid: 'teacher-uid', getIdTokenResult: async () => ({ claims: { district: 'district-b' } }) };
      let listener;
      carryCallerDistrict(recording.db, { currentUser: user }, (_auth, next) => { listener = next; });
      listener(user);
      await recording.db.callerDistrictReady();
    }
    const before_ = recording.created.length;
    state.toasts = [];
    // eslint-disable-next-line no-await-in-loop
    await actions().handleDuplicateAssignment(source);
    assert.deepEqual(state.toasts, []);
    const written = recording.created.slice(before_);
    assert.equal(new Set(written.map(({ batch }) => batch)).size, 1, 'the copy and its labs are written in one commit');
    assert.notEqual(written[0].batch, undefined);
    const copy = written.find(({ path: p }) => p === 'assignments');
    const labs = written.filter(({ path: p }) => p === 'modelingLabDefinitions');
    assert.equal(labs.length, 2);
    const copyQuestions = labQuestions(copy.data);
    for (const question of copyQuestions) {
      const lab = labs.find(({ id }) => id === question.labDefinition.labId);
      assert.ok(lab, 'each question names a definition written with the copy');
      assert.equal(lab.data.assignmentId, copy.id);
      assert.equal(Object.hasOwn(lab.data, 'district'), on, `the district rides as the copy's does (switch ${on})`);
      if (on) assert.equal(lab.data.district, 'district-b');
    }
    assert.deepEqual(labs.find(({ data }) => data.title === TARGETED.title).data.evaluation.targetParameters, { k: 5 });
    assert.deepEqual(privateHalfIn(copy.data), []);
  }
  delete globalThis.__BROWSER_CARRIES_DISTRICT__;
});

test('a lab id stays within 120 characters however often it is copied, and its question and lab still match', () => {
  let labId = 'a-lab-authored-with-a-long-id-of-its-own_0123456789';
  const seen = new Set();
  for (let copy = 0; copy < 12; copy += 1) {
    labId = labIdForCopy(labId, `algebra1-standard-${String(copy).padStart(8, '0')}`);
    assert.ok(labId.length <= LAB_ID_MAX_LENGTH, labId);
    assert.match(labId, /^[A-Za-z0-9_-]{1,120}$/);
    assert.ok(!seen.has(labId), 'each copy\'s id is new');
    seen.add(labId);
    // The question keeps exactly this id through the public normalizer.
    assert.equal(kit.modelingLabsOf({ sections: [{ questions: [{ type: 'modelingLab', labDefinition: { labId } }] }] })[0].labId, labId);
  }
  assert.equal(labIdForCopy('lab-1', 'algebra1-standard-abcd1234'), 'lab-1-algebra1-standard-abcd1234', 'a short id is the plain join, as before');
});

test('a lab published before the fix is copied as it is: no target is made up, and it grades as it does today', async () => {
  const [library] = published.assignments;
  const legacy = { ...library, id: 'legacy-lab-lesson' };
  // Its definitions as the broken publish wrote them: the target lost.
  for (const question of labQuestions(legacy)) {
    const stored = recording.stored.get(`modelingLabDefinitions/${question.labDefinition.labId}`);
    recording.stored.set(`modelingLabDefinitions/${question.labDefinition.labId}`, {
      ...stored,
      evaluation: { objectiveExpression: null, targetValue: null, targetTolerance: 0, targetParameters: {} },
    });
  }
  const before_ = recording.created.length;
  await actions().handleDuplicateAssignment(legacy);
  const labs = recording.created.slice(before_).filter(({ path: p }) => p === 'modelingLabDefinitions');
  const targeted = labs.find(({ data }) => data.title === TARGETED.title).data;
  assert.deepEqual(targeted.evaluation.targetParameters, {});
  assert.equal(attempt(targeted, 0).rubricBreakdown.modelAccuracy, 100, 'graded as today until it is authored again');
});

// ---- The audit's routes (2026-12-15): every way a review opens holds the answer, or the publish refuses ----

const withLab = (assignmentV5, change) => ({
  ...assignmentV5,
  sections: assignmentV5.sections.map((section) => ({
    ...section,
    questions: section.questions.map((question) => (question.type === 'modelingLab' && question.labDefinition?.title === TARGETED.title
      ? { ...question, labDefinition: change(question.labDefinition) } : question)),
  })),
});
const SALVAGE = {
  schemaVersion: 5,
  assignment: { title: 'Salvaged lab lesson', courseId: 'algebra1' },
  sections: [{
    role: 'classwork',
    questions: [
      { type: 'modelingLab', standard: 'A.5A', prompt: 'Investigate k and justify the best model.', studentActions: ['modelingLab'], labDefinition: TARGETED },
      // The compile refuses this one (no studentActions): the commonest V5 failure, and the review opens as written.
      { standard: 'A.5A', prompt: 'Think about it.' },
    ],
  }],
};
const REPLACEMENT = {
  schemaVersion: 5,
  assignment: { title: 'Replacement', courseId: 'algebra1' },
  sections: [{ role: 'classwork', questions: [{ standard: 'A.5A', prompt: 'Solve 2x + 3 = 11 for x.', studentActions: ['solveEquation'], equation: '2x + 3 = 11', answer: '4' }] }],
};

test('an import the compile refused: the review holds the lab\'s answer and shows none; repaired and published, the answer is private and grades', async () => {
  state.preflight = null;
  const result = await actions().handleAssignmentJsonReady({ text: JSON.stringify(SALVAGE), sourceName: 'salvage.json' });
  assert.equal(result.ok, false);
  assert.equal(result.previewOpened, true, (result.errors || []).join('\n'));
  const review = state.preflight;
  assert.deepEqual(privateHalfIn(review.assignmentV5), [], 'the review shows no answer');
  assert.deepEqual(privateHalfIn(review.questions), []);
  assert.deepEqual(Object.values(review.labEvaluations).map((evaluation) => evaluation.targetParameters), [{ k: 5 }], 'it holds the answer');
  // The repair request the review hands an AI carries no answer either.
  const request = repairRequest.buildQuestionRepairRequest({ assignment: review.assignmentV5, question: review.questions[1], instruction: 'Fix it.', questionNumber: 2 });
  assert.doesNotMatch(request, /targetParameters|"evaluation"/);
  // The teacher's repair, as the review takes one (LessonPreflightModal, acceptQuestionRepairReplacement).
  const replacement = kit.parseAssignmentBlueprintText(JSON.stringify(REPLACEMENT)).questions[0];
  const repaired = kit.buildAssignmentV5PreflightModel(repairHelpers.replaceQuestionAtFlatIndex(review.assignmentV5, 1, replacement));
  assert.equal(repaired.isValid, true, repaired.errors.join('\n'));
  const salvaged = await confirmReview(repaired.assignmentV5);
  const [assignment] = salvaged.assignments;
  assert.deepEqual(privateHalfIn(assignment), [], 'the stored assignment carries no answer anywhere');
  assert.doesNotMatch(JSON.stringify(assignment), /"k":5\b/);
  const [lab] = salvaged.labs;
  assert.deepEqual(lab.evaluation.targetParameters, { k: 5 }, 'the definition carries the target');
  assert.equal(attempt(lab, 0).compositeScore, 0.5);
});

test('a lab changed in the review after its import is refused, in the owner\'s words, and the review stays open holding its answers', async () => {
  const review = await importLesson();
  const refusal = await refusedReview(withLab(review.assignmentV5, (lab) => ({ ...lab, labId: 'lab-edited-in-review' })));
  assert.ok(refusal.includes(LAB_CHANGED_AFTER_IMPORT), refusal);
  assert.ok(state.preflight?.labEvaluations, 'a retry finds the review as it was');
  assert.equal(state.preflight, review);
});

test('an answer pasted onto a lab in the review is taken off the question and kept as that lab\'s answer', async () => {
  const review = await importLesson();
  const pasted = await confirmReview(withLab(review.assignmentV5, (lab) => ({ ...lab, evaluation: { targetParameters: { k: 7 } } })));
  assert.deepEqual(privateHalfIn(pasted.assignments[0]), []);
  assert.deepEqual(pasted.labs.find((lab) => lab.title === TARGETED.title).evaluation.targetParameters, { k: 7 });
});

test('a stored lab whose definition is found nowhere is refused, never published without its answer', async () => {
  const [library] = published.assignments;
  const orphan = { ...library, id: 'orphan-lab-lesson' };
  state.assignments.push(orphan);
  const labIds = labQuestions(orphan).map((question) => question.labDefinition.labId);
  const kept = labIds.map((labId) => [labId, recording.stored.get(`modelingLabDefinitions/${labId}`)]);
  labIds.forEach((labId) => recording.stored.delete(`modelingLabDefinitions/${labId}`));
  try {
    state.dates = { dueAt: '2027-01-22T23:59', lateDueAt: '', assignedClassIds: ['class-a'] };
    await actions().handleSaveAssignmentDates(orphan.id);
    assert.equal(state.preflight?.labEvaluations ?? null, null);
    const refusal = await refusedReview();
    assert.ok(refusal.includes(labAnswerNotFound(TARGETED.title)) || refusal.includes(labAnswerNotFound(UNTARGETED.title)), refusal);
    // Duplicate refuses it the same way.
    const before_ = recording.created.length;
    state.toasts = [];
    await actions().handleDuplicateAssignment(orphan);
    assert.equal(recording.created.length, before_);
    assert.ok(state.toasts.some((toast) => toast.startsWith('error') && toast.includes('MathMaster cannot find the answer')), state.toasts.join('\n'));
  } finally {
    kept.forEach(([labId, data]) => recording.stored.set(`modelingLabDefinitions/${labId}`, data));
  }
});

test('two labs MathMaster cannot tell apart, with different answers, refuse the import and name both questions', async () => {
  const twin = (k) => ({ ...TARGETED, evaluation: { targetParameters: { k } } });
  const lesson = {
    ...LESSON,
    sections: [{ role: 'classwork', questions: [
      { standard: 'A.5A', prompt: 'Investigate k.', studentActions: ['modelingLab'], labDefinition: twin(5) },
      { standard: 'A.5A', prompt: 'Investigate k again.', studentActions: ['modelingLab'], labDefinition: twin(7) },
    ] }],
  };
  assert.throws(() => kit.parseAssignmentBlueprintText(JSON.stringify(lesson)), { message: new RegExp(labsShareAnId('Question 1', 'Question 2').replace(/[.*+?^${}()|[\]\\"]/g, '\\$&')) });
  state.preflight = null;
  const result = await actions().handleAssignmentJsonReady({ text: JSON.stringify(lesson), sourceName: 'twins.json' });
  assert.equal(result.ok, false);
  assert.ok(!result.previewOpened, 'no review opens');
  assert.equal(state.preflight, null);
  assert.deepEqual(result.errors.filter((message) => message.includes('cannot tell apart')), [labsShareAnId('Question 1', 'Question 2')]);
  // The same labs with the same answer are one lab, as before.
  assert.doesNotThrow(() => kit.parseAssignmentBlueprintText(JSON.stringify({ ...lesson, sections: [{ role: 'classwork', questions: lesson.sections[0].questions.map((question) => ({ ...question, labDefinition: twin(5) })) }] })));
});

test('an edit of a saved assignment that would put a lab\'s answer on it is refused; an edit that leaves the labs alone saves', async () => {
  const saved = published.given;
  const editor = actions({ questionEditorAssignment: saved });
  const questions = kit.buildAssignmentV5PreflightModel(saved).questions;
  const withAnswer = questions.map((question) => (question.type === 'modelingLab' && question.labDefinition.title === TARGETED.title
    ? { ...question, labDefinition: { ...question.labDefinition, evaluation: { targetParameters: { k: 5 } } } } : question));
  await assert.rejects(editor.saveQuestionEditor({ title: saved.title, questions: withAnswer }), { message: LAB_ANSWER_NOT_EDITABLE });
});

// A value with its keys in the reverse order, at every depth (arrays keep theirs).
const keysReversed = (value) => (value && typeof value === 'object'
  ? (Array.isArray(value) ? value.map(keysReversed) : Object.fromEntries(Object.keys(value).reverse().map((key) => [key, keysReversed(value[key])])))
  : value);

test('an edit of an assignment saved with a lab\'s answer on its question: the same lab with its keys in another order saves; a changed answer is refused', async () => {
  const saved = published.given;
  const withLegacyAnswer = (k) => (question) => (question.type === 'modelingLab' && question.labDefinition.title === TARGETED.title
    ? { ...question, labDefinition: { ...question.labDefinition, evaluation: { targetParameters: { k }, tolerance: 0.1 } } } : question);
  const legacy = { ...saved, sections: saved.sections.map((section) => ({ ...section, questions: section.questions.map(withLegacyAnswer(6)) })) };
  const editor = actions({ questionEditorAssignment: legacy });
  const questions = kit.buildAssignmentV5PreflightModel(legacy).questions;
  const reordered = questions.map((question) => (question.type === 'modelingLab' ? { ...question, labDefinition: keysReversed(question.labDefinition) } : question));
  assert.notEqual(JSON.stringify(reordered), JSON.stringify(questions), 'the keys really are in another order');
  const updates = recording.updated.length;
  await editor.saveQuestionEditor({ title: legacy.title, questions: reordered });
  assert.equal(recording.updated.length, updates + 1, 'the edit is saved');
  await assert.rejects(editor.saveQuestionEditor({ title: legacy.title, questions: questions.map(withLegacyAnswer(9)) }), { message: LAB_ANSWER_NOT_EDITABLE });
});

test('two labs that compile to one id with the same answer, its keys in another order, are one lab; a different answer is still refused', () => {
  const answer = { targetParameters: { k: 5, b: 2 }, tolerance: 0.1 };
  const hold = (map, evaluation, where) => holdLabEvaluation(map, 'lab-one', evaluation, where);
  const map = hold(new Map(), answer, 'Question 1');
  assert.doesNotThrow(() => hold(map, keysReversed(answer), 'Question 2'));
  assert.throws(() => hold(map, { ...answer, targetParameters: { k: 7, b: 2 } }, 'Question 3'), { message: labsShareAnId('Question 1', 'Question 3') });
});

test('Duplicate of an assignment saved with a lab\'s answer on its question (before 2026-08-29): the copy carries it privately, not on the question', async () => {
  const [library] = published.assignments;
  const legacy = {
    ...library,
    id: 'leaky-lab-lesson',
    sections: library.sections.map((section) => ({
      ...section,
      questions: section.questions.map((question) => (question.type === 'modelingLab' && question.labDefinition.title === TARGETED.title
        ? { ...question, labDefinition: { ...question.labDefinition, labId: 'leaky-lab', evaluation: { targetParameters: { k: 6 } } } }
        : question)),
    })),
  };
  const before_ = recording.created.length;
  state.toasts = [];
  await actions().handleDuplicateAssignment(legacy);
  const written = recording.created.slice(before_);
  const copy = written.find(({ path: p }) => p === 'assignments');
  assert.ok(copy, state.toasts.join('\n'));
  assert.deepEqual(privateHalfIn(copy.data), []);
  const lab = written.find(({ path: p, data }) => p === 'modelingLabDefinitions' && data.title === TARGETED.title);
  assert.deepEqual(lab.data.evaluation.targetParameters, { k: 6 });
});


// A flat assignment later saved as V5 keeps its old flat `questions` (a V5
// save never deletes it), with a lab's answer on it. A copy is a new record
// with no student work: it is a plain V5 document, with no flat copy at all.
const STALE_SECRET = 9137;
const withStaleFlatCopy = (assignment, id) => ({
  ...assignment,
  id,
  questions: assignment.sections.flatMap((section) => section.questions).map((question) => (question.type === 'modelingLab'
    ? { ...question, labDefinition: { ...question.labDefinition, labId: `${id}-lab`, evaluation: { targetParameters: { k: STALE_SECRET } } } }
    : question)),
});

test('Duplicate of an assignment with sections and a stale flat questions copy carrying a lab\'s answer: the copy has no flat copy, and no answer', async () => {
  const [library] = published.assignments;
  const source = withStaleFlatCopy(library, 'v5-with-stale-flat');
  const before_ = recording.created.length;
  state.toasts = [];
  await actions().handleDuplicateAssignment(source);
  const copy = recording.created.slice(before_).find(({ path: p }) => p === 'assignments');
  assert.ok(copy, state.toasts.join('\n'));
  assert.equal(Object.hasOwn(copy.data, 'questions'), false, 'a copy of an assignment with sections never carries the flat questions');
  assert.doesNotMatch(JSON.stringify(recording.created.slice(before_).filter(({ path: p }) => p === 'assignments')), new RegExp(String(STALE_SECRET)));
  assert.ok(copy.data.sections.length, 'its sections are its questions');
});

// An assignment with student work keeps its stale flat copy (today's mastery,
// late-pass and rigor readers still read it): an edit writes it back with only
// each lab's answer taken out, everything else as it was, in its order; and
// writes no `questions` at all when the copy carries no answer.
const staleCopyWithoutAnswers = (questions) => questions.map((question) => {
  if (question.type !== 'modelingLab') return question;
  const { evaluation: _evaluation, ...labDefinition } = question.labDefinition;
  return { ...question, labDefinition };
});

test('the question editor saves a stale flat copy back without its lab answer, and nothing else changed; a copy with no answer is not written', async () => {
  const saved = withStaleFlatCopy(published.given, published.given.id);
  const editor = actions({ questionEditorAssignment: saved });
  const updates = recording.updated.length;
  await editor.saveQuestionEditor({ title: saved.title, questions: kit.buildAssignmentV5PreflightModel(saved).questions });
  assert.equal(recording.updated.length, updates + 1, state.toasts.join('\n'));
  const { patch } = recording.updated.at(-1);
  assert.deepEqual(patch.questions, staleCopyWithoutAnswers(saved.questions), 'only the answer is gone');
  assert.equal(JSON.stringify(patch.questions), JSON.stringify(staleCopyWithoutAnswers(saved.questions)), 'in the same key order');
  assert.doesNotMatch(JSON.stringify(patch), new RegExp(String(STALE_SECRET)));

  const clean = { ...published.given, questions: staleCopyWithoutAnswers(saved.questions) };
  await actions({ questionEditorAssignment: clean }).saveQuestionEditor({ title: clean.title, questions: kit.buildAssignmentV5PreflightModel(clean).questions });
  assert.equal(Object.hasOwn(recording.updated.at(-1).patch, 'questions'), false, 'no answer on the copy: no write of questions');
});

test('the setup editor saves a stale flat copy back without its lab answer, and nothing else changed; a copy with no answer is not written', async () => {
  const saveSetup = async (stored) => {
    state.assignments = [stored];
    state.preflight = { mode: 'update', existingAssignmentId: stored.id };
    const updates = recording.updated.length;
    state.toasts = [];
    await actions().confirmAssignmentPreflight({
      draft: { assignedClassIds: stored.assignedClassIds || [], sectionAccessDefaults: {}, dueAt: '2099-01-15T23:59' },
      assignmentV5: storedAssignmentToV5(stored),
    });
    assert.equal(recording.updated.length, updates + 1, state.toasts.join('\n'));
    return recording.updated.at(-1).patch;
  };
  try {
    const saved = withStaleFlatCopy(published.given, published.given.id);
    const patch = await saveSetup(saved);
    assert.deepEqual(patch.questions, staleCopyWithoutAnswers(saved.questions));
    assert.equal(JSON.stringify(patch.questions), JSON.stringify(staleCopyWithoutAnswers(saved.questions)));
    assert.doesNotMatch(JSON.stringify(patch), new RegExp(String(STALE_SECRET)));
    const clean = { ...published.given, questions: staleCopyWithoutAnswers(saved.questions) };
    assert.equal(Object.hasOwn(await saveSetup(clean), 'questions'), false);
  } finally {
    state.assignments = [];
    state.preflight = null;
  }
});

test('a stale flat copy loses only the three private fields, wherever a lab keeps them; keys keep their order; no sections or no answer: nothing to write', () => {
  const lab = { labId: 'old', title: 'Old', rubric: { levels: 4, targetCriteria: ['k is 5'] }, modelEquations: { objectiveExpression: 'x - 5', display: 'y = kx' }, evaluation: { k: 5 }, parameters: [{ id: 'k' }] };
  const stored = { sections: [{ questions: [] }], questions: [{ type: 'numeric', prompt: '1 + 1' }, { type: 'modelingLab', prompt: 'p', lab }, { type: 'modelingLab', modeling: { ...lab, labId: 'm' } }] };
  const cleaned = staleFlatQuestionsWithoutPrivateHalves(stored);
  const expectedLab = { labId: 'old', title: 'Old', rubric: { levels: 4 }, modelEquations: { display: 'y = kx' }, parameters: [{ id: 'k' }] };
  assert.equal(JSON.stringify(cleaned), JSON.stringify([stored.questions[0], { type: 'modelingLab', prompt: 'p', lab: expectedLab }, { type: 'modelingLab', modeling: { ...expectedLab, labId: 'm' } }]));
  assert.equal(cleaned[0], stored.questions[0], 'a question with no lab is the same object');
  assert.equal(staleFlatQuestionsWithoutPrivateHalves({ questions: stored.questions }), null, 'no sections: the flat list is the assignment itself, not a stale copy');
  assert.equal(staleFlatQuestionsWithoutPrivateHalves({ sections: [{}], questions: cleaned }), null, 'no answer: nothing to write');
  assert.equal(staleFlatQuestionsWithoutPrivateHalves({ sections: [{}] }), null);
});
