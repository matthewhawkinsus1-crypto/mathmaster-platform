// "THE PREVIEW MUST USE THE REAL ADAPTATION ENGINE. DO NOT HARD-CODE A
//  DEMONSTRATION."
//
// That instruction is in the brief because the hard-coded version is so easy
// and so tempting. A preview that says "a developing student would see an
// easier question" is three lines, always looks right, and is a lie the moment
// the engine changes — a lie in the worst direction, because a teacher who has
// seen the preview publishes the assignment believing they know what will
// happen.
//
// These tests check two different things: that the preview reports what the
// engine actually does, and that it reports honestly when the engine does
// NOTHING, which is the case a demonstration would paper over.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { buildAdaptivePreview, previewProfiles, PREVIEW_STUDENTS } from '../../src/platform/assignments/adaptivePreview.js';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { resolveAdaptedTarget } from '../../src/platform/assignments/assignmentAdaptation.js';
import { generateQuestion } from '../../src/problemGenerator.js';
import { INSTRUCTIONAL_BAND } from '../../src/platform/profile/studentLearningProfile.js';

const question = (overrides = {}) => ({
  id: 'q1',
  type: 'algebra',
  prompt: 'Solve the system for x.',
  activityRole: 'practice',
  dok: 2,
  difficultyBand: 3,
  alignments: [{ framework: 'teks', code: 'A.5C', role: 'primary', evidenceLevel: 'assessed' }],
  ...overrides,
});

const adaptiveAssignment = {
  id: 'asn-1',
  schemaVersion: 5,
  variantPolicy: {
    mode: 'adaptive',
    sectionModes: { practice: 'adaptive', dol: 'shared' },
  },
};

// --- the simulated students are real profiles ----------------------------------

test('the preview students are built by the real profile builder, not hand-written', () => {
  // A profile that could not exist in the product must not appear in a preview
  // of it. Each of these is subject to every rule a real profile is, including
  // the baseline requirement.
  const profiles = previewProfiles({ courseId: 'algebra1' });
  assert.equal(profiles.length, 3);
  profiles.forEach((entry) => {
    assert.equal(entry.profile.baseline.established, true, `${entry.label} would not exist`);
  });
});

test('the three students actually land in three different bands', () => {
  // If they did not, the preview would be three copies of one student and every
  // assertion below would be vacuous.
  const [developing, onLevel, advanced] = previewProfiles({ courseId: 'algebra1' });
  assert.equal(developing.profile.instructionalBand, INSTRUCTIONAL_BAND.BELOW);
  assert.equal(onLevel.profile.instructionalBand, INSTRUCTIONAL_BAND.ON);
  assert.equal(advanced.profile.instructionalBand, INSTRUCTIONAL_BAND.ABOVE);
});

// --- the engine, not a model of it ---------------------------------------------

test('every previewed delivery matches what the engine returns for that student', () => {
  // The whole point. Re-run the engine independently and compare — if the
  // preview ever grows its own logic, this fails.
  const preview = buildAdaptivePreview({
    assignment: adaptiveAssignment,
    questions: [question(), question({ id: 'q2', difficultyBand: 2, dok: 1 })],
  });

  preview.rows.forEach((row, index) => {
    const source = [question(), question({ id: 'q2', difficultyBand: 2, dok: 1 })][index];
    row.deliveries.forEach((delivery) => {
      const student = preview.students.find((entry) => entry.id === delivery.studentId);
      const independent = resolveAdaptedTarget({
        question: source,
        profile: student.profile,
        activityRole: 'practice',
        variationMode: 'adaptive',
      });
      assert.equal(delivery.dok, independent.dok);
      assert.equal(delivery.difficultyBand, independent.difficultyBand);
      assert.equal(delivery.adapted, independent.adapted);
    });
  });
});

test('the module contains no hard-coded delivery values', () => {
  // Structural, deliberately. The guarantee should be that there is no such
  // code, not that the cases I thought of happen to agree with the engine.
  const source = readFileSync('src/platform/assignments/adaptivePreview.js', 'utf8');
  const engineCalls = source.match(/resolveAdaptedTarget\(/g) || [];
  assert.equal(engineCalls.length, 1, 'exactly one engine call, and nothing beside it');
  // No band or DOK assigned to a delivery from a literal.
  assert.ok(!/dok:\s*\d+\s*,\s*difficultyBand:\s*\d+\s*,\s*adapted/.test(source));
});

// --- the honest negative case ---------------------------------------------------

test('an assignment where nothing adapts says so, in those words', () => {
  // The case a hard-coded demonstration always gets wrong, because it is built
  // to show adaptation working.
  const preview = buildAdaptivePreview({
    assignment: { id: 'asn-2', schemaVersion: 5, variantPolicy: { mode: 'shared', sectionModes: {} } },
    questions: [question(), question({ id: 'q2' })],
  });
  assert.equal(preview.summary.varying, 0);
  assert.match(preview.summary.headline, /Every student would receive identical questions/);
  preview.rows.forEach((row) => assert.equal(row.varies, false));
});

test('a shared assessment section inside an adaptive assignment does not vary', () => {
  // The rule that keeps two students' DOL scores meaning the same thing.
  const preview = buildAdaptivePreview({
    assignment: adaptiveAssignment,
    questions: [question({ id: 'dol1', activityRole: 'dol' })],
  });
  assert.equal(preview.rows[0].variationMode, 'shared');
  assert.equal(preview.rows[0].varies, false);
});

test('a question is marked as not varying even inside an adaptive section when it does not', () => {
  // A question can sit in an adaptive section and still be identical for
  // everyone — assessment role, policy disabled, or all three students landing
  // in the same place. A table of identical numbers with no explanation reads
  // as a bug.
  const preview = buildAdaptivePreview({
    assignment: adaptiveAssignment,
    questions: [question({ id: 'assess', activityRole: 'quiz' })],
  });
  assert.equal(preview.rows[0].varies, false);
});

// --- different versions, same difficulty ----------------------------------------

const inMode = (mode) => ({ id: 'asn-3', schemaVersion: 5, variantPolicy: { mode, sectionModes: { practice: mode } } });
const fixedQuestion = question({ id: 'fixed', type: 'multipleChoice', prompt: 'Which is a function?', options: ['A', 'B'], answer: 'A' });

test('"Different versions, same difficulty" is previewed as different versions, not as identical questions', () => {
  // What the student's screen does with these questions: a version per student
  // for the first, one for everyone for the second.
  const versions = (item) => new Set(['s1', 's2', 's3', 's4', 's5'].map((student) => JSON.stringify(generateQuestion(item, `asn-3|${student}|0|variant:0`)))).size;
  assert.ok(versions(question()) > 1);
  assert.equal(versions(fixedQuestion), 1);

  const all = buildAdaptivePreview({ assignment: inMode('personalized'), questions: [question(), question({ id: 'q2' })] });
  assert.equal(all.summary.varying, 0);
  all.rows.forEach((row) => assert.equal(row.ownVersion, true));
  assert.equal(all.summary.headline, 'All 2 questions would come in different versions, at the same difficulty for every student. Nothing in this assignment adapts to the student.');

  const some = buildAdaptivePreview({ assignment: inMode('personalized'), questions: [question(), fixedQuestion] });
  assert.deepEqual(some.rows.map((row) => row.ownVersion), [true, false]);
  assert.match(some.summary.headline, /^1 of 2 questions would come in different versions.*the same version of the rest/);

  // Chosen, but nothing here can vary: identical is the truth.
  const none = buildAdaptivePreview({ assignment: inMode('personalized'), questions: [fixedQuestion] });
  assert.match(none.summary.headline, /^Every student would receive identical questions/);
  // And "Same questions for all students" stays identical, whatever could vary.
  const shared = buildAdaptivePreview({ assignment: inMode('shared'), questions: [question()] });
  assert.equal(shared.rows[0].ownVersion, false);
  assert.match(shared.summary.headline, /^Every student would receive identical questions/);
});

test('beside questions that adapt, the ones that only change version are counted too', () => {
  const preview = buildAdaptivePreview({
    assignment: { id: 'asn-4', schemaVersion: 5, variantPolicy: { mode: 'adaptive', sectionModes: { practice: 'adaptive', dol: 'personalized' } } },
    questions: [question(), question({ id: 'dol1', activityRole: 'dol' })],
  });
  assert.equal(preview.summary.headline, '1 of 2 questions would change difficulty or depth between these three students. The assigned standard is preserved on all of them. 1 more stays at one difficulty, with a different version for each student.');
});

// --- what the teacher is told ---------------------------------------------------

test('adaptive practice does vary between the three students', () => {
  const preview = buildAdaptivePreview({ assignment: adaptiveAssignment, questions: [question()] });
  assert.equal(preview.rows[0].varies, true);
  assert.match(preview.summary.headline, /assigned standard is preserved/);
});

test('every row reports the authored values beside the delivered ones', () => {
  const preview = buildAdaptivePreview({ assignment: adaptiveAssignment, questions: [question()] });
  const row = preview.rows[0];
  assert.equal(row.assignedDok, 2);
  assert.equal(row.assignedBand, 3);
  row.deliveries.forEach((delivery) => {
    assert.ok(Number.isFinite(delivery.dok));
    assert.ok(Number.isFinite(delivery.difficultyBand));
  });
});

test('an adapted delivery carries the engine’s own reason, not a written one', () => {
  const preview = buildAdaptivePreview({ assignment: adaptiveAssignment, questions: [question()] });
  const adapted = preview.rows[0].deliveries.filter((delivery) => delivery.adapted);
  adapted.forEach((delivery) => {
    assert.ok(delivery.reason && delivery.reason.length > 10, 'no reason to show a teacher');
    assert.match(delivery.reason, /DOK|Band/, 'the engine states both axes');
  });
});

test('teacher-excluded questions are left out of the preview', () => {
  const preview = buildAdaptivePreview({
    assignment: adaptiveAssignment,
    questions: [question(), question({ id: 'q2', teacherExcluded: true })],
  });
  assert.equal(preview.rows.length, 1);
});

test('an empty assignment previews as empty rather than as adapting nothing', () => {
  const preview = buildAdaptivePreview({ assignment: adaptiveAssignment, questions: [] });
  assert.match(preview.summary.headline, /No questions to preview yet/);
});

test('the preview roster is frozen so a caller cannot quietly reshape it', () => {
  assert.ok(Object.isFrozen(PREVIEW_STUDENTS));
  PREVIEW_STUDENTS.forEach((student) => assert.ok(Object.isFrozen(student)));
});

// --- the question a teacher reads ------------------------------------------------

const solvingLinearEquations = () => {
  const lesson = JSON.parse(readFileSync('teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations.json', 'utf8'));
  return buildAssignmentV5PreflightModel(lesson, {});
};

test('a question written with blanks is previewed as a student would get it, and marked an example', () => {
  const { questions } = solvingLinearEquations();
  const { rows } = buildAdaptivePreview({ assignment: null, questions });
  const blanks = rows.filter((row) => /\{\{/.test(questions[row.index].prompt));
  assert.equal(blanks.length, 11);
  blanks.forEach((row) => {
    assert.equal(row.example, true, row.prompt);
    assert.match(row.prompt, /=/, 'an equation stands where the blank was');
    // The teacher's own words around the blanks are kept.
    questions[row.index].prompt.split(/\{\{[^{}]*\}\}/).forEach((words) => assert.ok(row.prompt.includes(words.slice(0, 20)), words));
  });
  rows.forEach((row) => assert.doesNotMatch(row.prompt, /[{]{2}|[}]{2}[^}]*$/, 'no blank is shown by its name'));
  rows.filter((row) => !blanks.includes(row)).forEach((row) => assert.equal(row.example, false));
});

test('a blank that cannot be filled is a blank, never its name', () => {
  const { rows } = buildAdaptivePreview({
    questions: [question({ prompt: 'Solve {{equation}}.', type: 'stepAlgebra' }), question({ prompt: 'Solve {{equation}}.', type: 'stepAlgebra', questionFamily: { id: 'no.such.family' } })],
  });
  rows.forEach((row) => assert.deepEqual([row.prompt, row.example], ['Solve ____.', false]));
});

test('a long prompt is cut between words, and never inside its mathematics', () => {
  const words = `${'Read this first. '.repeat(9)}Then solve`;
  const [prose, math] = buildAdaptivePreview({
    questions: [question({ prompt: `${words} the equation for x.` }), question({ prompt: `${'Read this now. '.repeat(10)}$3x + 12 = 45 - 8x$ for x.` })],
  }).rows;
  assert.ok(prose.prompt.length <= 161 && prose.prompt.endsWith('…'));
  assert.ok(`${words} the equation for x.`.startsWith(`${prose.prompt.slice(0, -1)} `), 'whole words');
  assert.doesNotMatch(math.prompt, /\$/, 'no half of an equation');
});

test('the preview and the Pre-Flight note count the same questions as different for each student', () => {
  const { questions, questionGeneration } = solvingLinearEquations();
  const lesson = JSON.parse(readFileSync('teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations.json', 'utf8'));
  assert.equal(lesson.variantPolicy.sectionModes.warmup, 'shared');
  const { summary } = buildAdaptivePreview({ assignment: lesson, questions });
  const note = questionGeneration.notes[0];
  assert.match(note, /^8 questions generate a different version for each student from a Question Family\. 3 more could, but are in a section set to the same questions for all students, so everyone sees one version\.$/);
  assert.equal(summary.versioned, 8);
  assert.match(summary.headline, /^8 of \d+ questions would come in different versions/);
});
