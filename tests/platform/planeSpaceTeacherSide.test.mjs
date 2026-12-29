/*
 * PLANE SPACE, THE TEACHER'S SIDE — WITH THE SWITCH ON.
 *
 * Review before assigning: a lesson question that carries a `planeSpace` block
 * is compiled to the tool; Pre-Flight blocks one that cannot be given and says
 * why in words a teacher can act on. View Student Work: what the student
 * built, and every move with the equation it made.
 *
 * The build constant is set before anything is imported (this file is its own
 * process). The off side of each of these is in planeSpaceTeacherSideOff.test.mjs.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.__PLANE_SPACE__ = true;

const { parseAssignmentBlueprintText } = await import('../../src/assignmentBlueprint.js');
const { buildAssignmentV5PreflightModel } = await import('../../src/platform/preflight/assignmentV5PreflightModel.js');
const { buildPreflightReviewedAssignmentV5 } = await import('../../src/components/teacher/preflightV5Review.js');
// The app's own route for a pasted lesson: import it, then review it (LessonPreflightModal.jsx).
const reviewLesson = (lesson) => buildAssignmentV5PreflightModel(buildPreflightReviewedAssignmentV5(parseAssignmentBlueprintText(JSON.stringify(lesson)).assignmentV5, {}));
const { auditAssignmentPlaneSpace, isOneTryRole, planeSpaceQuestionErrors } = await import('../../src/platform/preflight/planeSpacePreflight.js');
const { ACTIVITY_POLICIES } = await import('../../functions/shared/activityPolicies.mjs');
const { buildResponseView } = await import('../../functions/shared/responseInspectorView.mjs');
const { planeSpaceWorkFacts } = await import('../../functions/shared/toolMath/planeSpace/planeSpaceView.mjs');
const { planeSpaceGrader } = await import('../../functions/shared/serverGrading/tools/planeSpace.mjs');
const { gradeToolCheck } = await import('../../src/tools/shared/sharedToolGrading.js');

const TEKS = [{ framework: 'teks', code: 'A2.3B', role: 'primary', evidenceLevel: 'assessed' }];
// As a stored question holds them: named, because Firestore holds no array inside an array.
const START = { A: [0, 0, 1, -3], B: [0, 0, 1, 0], C: [0, 0, 1, 3] };
const SYSTEM = { A: [1, 1, 1, 6], B: [2, -1, 1, 3], C: [1, 2, -1, 2] };
const named = (rows) => ({ A: rows[0], B: rows[1], C: rows[2] });
const BUILD = { type: 'planeSpace', toolId: 'planeSpace', mode: 'build', goal: 'onePoint', startPlanes: START, prompt: 'Tilt the planes until all three meet in exactly one point.' };
const TURN = { type: 'planeSpace', toolId: 'planeSpace', mode: 'turn', system: SYSTEM, prompt: 'Turn the planes until each is a flat wall.' };

const assignmentWith = (sections, extra = {}) => ({
  schemaVersion: 5,
  assignment: { title: 'Three planes', courseId: 'algebra2', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
  variantPolicy: { mode: 'shared' },
  toolPolicy: { calculator: 'inherit' },
  ...extra,
  sections: sections.map(([role, questions]) => ({
    id: role, role, title: role,
    questions: questions.map((question, index) => ({ questionId: `${role}-${index + 1}`, dok: 2, alignments: TEKS, ...question })),
  })),
});

/* --------------------------------------------------------- the authoring route */
const AUTHORED = {
  schemaVersion: 5,
  assignment: { title: 'Three planes', courseId: 'algebra2', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
  sections: [{
    id: 'classwork', role: 'classwork', title: 'Classwork',
    questions: [
      {
        questionId: 'planes-1', dok: 2, alignments: TEKS, studentActions: ['connectRepresentations'],
        equations: ['x + y + z = 6', '2x - y + z = 3', 'x + 2y - z = 2'], variables: ['x', 'y', 'z'], spatialModel: { kind: 'threePlanes' },
        prompt: 'What does a solution to all three equations represent?',
        answerFields: [{ id: 'meaning', type: 'choice', inputProfile: 'choice', label: 'A solution is', options: ['A point on all three planes.', 'A point on two planes.'], answer: 'A point on all three planes.' }],
        planeSpace: { activity: 'build', goal: 'onePoint', startPlanes: START, prompt: 'Build it: tilt the planes until all three meet in exactly one point.' },
      },
      {
        questionId: 'planes-2', dok: 3, alignments: TEKS, studentActions: ['connectRepresentations'],
        equations: ['x + y + z = 6', '2x - y + z = 3', 'x + 2y - z = 2'], variables: ['x', 'y', 'z'], spatialModel: { kind: 'threePlanes' },
        prompt: 'What does the model show?',
        answerFields: [{ id: 'kind', type: 'choice', inputProfile: 'choice', label: 'The model shows', options: ['One common point.', 'No common point.'], answer: 'One common point.' }],
        planeSpace: { activity: 'turn', system: SYSTEM, prompt: 'Turn the planes until each is a flat wall.' },
      },
    ],
  }],
};

test('a lesson question with a planeSpace block is compiled to the tool, with the block\'s own words and no answer', () => {
  const { questions } = parseAssignmentBlueprintText(JSON.stringify(AUTHORED));
  const [build, turn] = questions;
  assert.equal(build.type, 'planeSpace');
  assert.equal(build.toolId, 'planeSpace');
  assert.equal(build.mode, 'build');
  assert.equal(build.goal, 'onePoint');
  assert.deepEqual(build.startPlanes, START);
  assert.deepEqual(planeSpaceQuestionErrors(build), []);
  assert.deepEqual(planeSpaceQuestionErrors(turn), []);
  assert.equal(build.prompt, 'Build it: tilt the planes until all three meet in exactly one point.');
  assert.equal(build.questionId, 'planes-1');
  assert.equal(build.activityRole, 'classwork');
  assert.equal(turn.mode, 'turn');
  assert.deepEqual(turn.system, SYSTEM);
  assert.equal(turn.prompt, 'Turn the planes until each is a flat wall.');
  // Nothing of the multiple-choice form, and no key of any kind, travels with the compiled item.
  for (const question of questions) {
    for (const key of ['answerFields', 'answer', 'equations', 'spatialModel', 'planeSpace', 'expected', 'solution']) assert.equal(key in question, false, `${question.questionId} carries no ${key}`);
    assert.doesNotMatch(JSON.stringify(question), /A point on all three|One common point/);
  }
});

test('hints and reviews written for the multiple-choice form do not travel onto the tool\'s item; the block\'s own do', () => {
  const lesson = structuredClone(AUTHORED);
  const [first, second] = lesson.sections[0].questions;
  Object.assign(first, { supportHints: ['Look for the option about all three planes.'], solutionReview: { why: 'The first option is right.' }, misconceptions: [{ match: 'A point on two planes.', message: 'Two is not three.' }], translations: { es: { prompt: 'La pregunta de opciones.' } } });
  Object.assign(second, { supportHints: ['Hide and show one plane at a time.'] });
  second.planeSpace.supportHints = ['Find an equation where one letter has 1 in front of it.'];
  const [build, turn] = parseAssignmentBlueprintText(JSON.stringify(lesson)).questions;
  for (const key of ['supportHints', 'solutionReview', 'misconceptions', 'translations']) assert.equal(key in build, false, `the build item carries no ${key} from the multiple-choice form`);
  assert.doesNotMatch(JSON.stringify(build), /option|opciones/);
  assert.deepEqual(turn.supportHints, ['Find an equation where one letter has 1 in front of it.']);
  // What the item is and where it sits still comes from the question.
  assert.equal(build.dok, 2);
  assert.equal(build.questionId, 'planes-1');
  assert.deepEqual(build.alignments, TEKS);
});

/* ------------------------------------------------------------------ Pre-Flight */
test('Pre-Flight passes Plane Space items that can be given', () => {
  const model = buildAssignmentV5PreflightModel(assignmentWith([['classwork', [BUILD]], ['practice', [TURN]]]));
  assert.deepEqual(model.errors, [], model.errors.join(' | '));
  assert.equal(model.isValid, true);
});

test('a lesson that carries the blocks is imported, reviewed and passed, and what is stored is the tool\'s item', () => {
  const model = reviewLesson(AUTHORED);
  assert.deepEqual(model.errors, [], model.errors.join(' | '));
  assert.equal(model.isValid, true);
  const stored = parseAssignmentBlueprintText(JSON.stringify(AUTHORED)).assignmentV5.sections[0].questions;
  assert.deepEqual(stored.map((question) => question.type), ['planeSpace', 'planeSpace']);
  assert.deepEqual(stored[0].startPlanes, START);
  assert.deepEqual(stored[1].system, SYSTEM);
  assert.doesNotMatch(JSON.stringify(stored), /answerFields|A point on all three|One common point/);
  // Firestore holds no array inside an array: the stored item has none.
  const nested = (value) => (Array.isArray(value) ? value.some((item) => Array.isArray(item) || nested(item)) : Boolean(value) && typeof value === 'object' && Object.values(value).some(nested));
  assert.equal(nested(stored), false);
});

test('planes written as a list of lists cannot be stored, and Pre-Flight says so rather than guessing', () => {
  const listed = structuredClone(AUTHORED);
  listed.sections[0].questions[0].planeSpace.startPlanes = [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]];
  const refused = reviewLesson(listed);
  assert.equal(refused.isValid, false);
  assert.ok(refused.errors.some((error) => /^Question 1 \([^)]+\) cannot be saved: part of it is written in a way MathMaster cannot store\. Replace that question\.$/.test(error)), refused.errors.join(' | '));
});

test('a block whose activity is not one the tool has is blocked, not quietly given as a build', () => {
  const odd = structuredClone(AUTHORED);
  odd.sections[0].questions[0].planeSpace.activity = 'spin';
  const refused = reviewLesson(odd);
  assert.equal(refused.isValid, false);
  assert.ok(refused.errors.some((error) => /^Question 1: planeSpace mode must be one of: build, turn\.$/.test(error)), refused.errors.join(' | '));
});

test('Pre-Flight refuses a Plane Space item in an Exit Ticket, a Quiz or a Test: any section with one try (the owner, Q226)', () => {
  for (const [role, words] of [['dol', 'an Exit Ticket'], ['quiz', 'a Quiz'], ['test', 'a Test']]) {
    for (const item of [BUILD, TURN]) {
      const found = planeSpaceQuestionErrors({ ...item, activityRole: role }, { questionNumber: 3 });
      assert.equal(found.length, 1, `${role} ${item.mode}`);
      assert.equal(found[0], `Question 3 is a Plane Space item in ${words} section, where a student has one try. Plane Space says how the planes meet as the student works, so it is given on Warm-Up, Classwork and Practice sections only. Move the question, or use the written question in its place.`);
    }
  }
  for (const role of ['warmup', 'classwork', 'practice']) {
    assert.deepEqual(planeSpaceQuestionErrors({ ...BUILD, activityRole: role }), [], role);
    assert.deepEqual(planeSpaceQuestionErrors({ ...TURN, activityRole: role }), [], role);
  }
  // The rule is the role's own number of tries, not a list kept here: every one-try role is refused, no other is.
  for (const [role, policy] of Object.entries(ACTIVITY_POLICIES)) {
    assert.equal(isOneTryRole(role), policy.attempts === 1, role);
    assert.equal(planeSpaceQuestionErrors({ ...BUILD, activityRole: role }).length, policy.attempts === 1 ? 1 : 0, role);
  }
  assert.deepEqual(Object.keys(ACTIVITY_POLICIES).filter(isOneTryRole).sort(), ['dol', 'quiz', 'test']);
  assert.match(planeSpaceQuestionErrors({ ...BUILD, activityRole: 'classwork', assessmentContext: { kind: 'unitTest' } })[0], /with an assessment context\. Plane Space is never on a secure test\.$/);
  // Through the whole of Pre-Flight: an exit ticket with the tool in it cannot be given.
  const blocked = buildAssignmentV5PreflightModel(assignmentWith([['classwork', [BUILD]], ['dol', [TURN]]]));
  assert.equal(blocked.isValid, false);
  assert.ok(blocked.errors.some((error) => error.startsWith('Question 2 is a Plane Space item in an Exit Ticket section, where a student has one try.')), blocked.errors.join(' | '));
  const quiz = buildAssignmentV5PreflightModel(assignmentWith([['quiz', [BUILD]]]));
  assert.equal(quiz.isValid, false);
  // And a lesson whose block sits on an exit ticket question is refused the same way after import.
  const lesson = structuredClone(AUTHORED);
  lesson.sections[0] = { ...lesson.sections[0], id: 'dol', role: 'dol', title: 'Exit Ticket' };
  const refused = reviewLesson(lesson);
  assert.equal(refused.isValid, false);
  assert.equal(refused.errors.filter((error) => /is a Plane Space item in an Exit Ticket section/.test(error)).length, 2, refused.errors.join(' | '));
});

/*
 * THE ONE-TRY RULE CANNOT BE PASSED ROUND (found by the screen auditor, who ran both).
 */
const OTHER = { type: 'numeric', prompt: 'What is 2 + 2?', correctAnswer: '4' };

test('a question of another type whose variant is a Plane Space item is read as the question it becomes', () => {
  // The student's app lays one variant over the question when it opens (selectVariant), so some students get the tool.
  const hidden = { ...OTHER, variants: [{ prompt: 'What is 3 + 3?', correctAnswer: '6' }, { ...TURN }] };
  const exit = auditAssignmentPlaneSpace({}, [{ ...BUILD, activityRole: 'classwork' }, { ...hidden, activityRole: 'dol' }]);
  assert.deepEqual(exit.errors, ['Question 2, variant 2 is a Plane Space item in an Exit Ticket section, where a student has one try. Plane Space says how the planes meet as the student works, so it is given on Warm-Up, Classwork and Practice sections only. Move the question, or use the written question in its place.']);
  assert.deepEqual(exit.findings.map((finding) => finding.questionNumber), [2]);
  // The same question in Practice is fine, and a variant that could not be given is named.
  assert.deepEqual(auditAssignmentPlaneSpace({}, [{ ...hidden, activityRole: 'practice' }]).errors, []);
  const broken = auditAssignmentPlaneSpace({}, [{ ...OTHER, activityRole: 'practice', variants: [{ ...TURN, system: { A: [1, 1, 1, 1], B: [1, 1, 1, 2], C: [0, 0, 1, 3] } }] }]);
  assert.deepEqual(broken.errors, ['Question 1, variant 1: planeSpace system must have exactly one solution.']);
  // A Plane Space question's own variants are read too: one that moves it to a one-try role is caught.
  const moved = auditAssignmentPlaneSpace({}, [{ ...BUILD, activityRole: 'classwork', variants: [{ activityRole: 'quiz' }] }]);
  assert.equal(moved.errors.length, 1);
  assert.match(moved.errors[0], /^Question 1, variant 1 is a Plane Space item in a Quiz section/);
  // Through the whole of Pre-Flight.
  const model = buildAssignmentV5PreflightModel(assignmentWith([['classwork', [BUILD]], ['dol', [hidden]]]));
  assert.equal(model.isValid, false);
  assert.ok(model.errors.some((error) => error.startsWith('Question 2, variant 2 is a Plane Space item in an Exit Ticket section')), model.errors.join(' | '));
});

test('the role is read as the student\'s app reads it: the assignment\'s when the question names none, and an unknown word is refused', async () => {
  const { resolveQuestionActivityRole } = await import('../../src/platform/policies/activityPolicies.js');
  // No role on the question: the app gives it the assignment's. A Quiz or Test assignment is one try.
  // The app works the assignment's type out from its sections' roles (getStoredAssignmentTypeProjection).
  const ofType = (role) => (role ? { schemaVersion: 5, sections: [{ role }] } : {});
  for (const [assignmentType, words] of [['quiz', 'a Quiz'], ['test', 'a Test']]) {
    const assignment = ofType(assignmentType);
    assert.equal(ACTIVITY_POLICIES[resolveQuestionActivityRole({ question: BUILD, assignment })].attempts, 1, assignmentType);
    const found = planeSpaceQuestionErrors(BUILD, { assignment });
    assert.equal(found.length, 1, assignmentType);
    assert.ok(found[0].startsWith(`Question 1 is a Plane Space item in ${words} section, where a student has one try.`), found[0]);
  }
  assert.deepEqual(planeSpaceQuestionErrors({ ...BUILD, isDOL: true }).length, 1, 'a question marked as the exit ticket');
  assert.deepEqual(planeSpaceQuestionErrors(BUILD, { assignment: ofType('classwork') }), []);
  // A role word the app does not know: it would be read as something else, so it is refused whatever the assignment is.
  for (const word of ['exit ticket', 'Exit Ticket', 'DOL ', 'assessment', 'homework']) {
    for (const assignment of [{}, ofType('classwork'), ofType('quiz')]) {
      const found = planeSpaceQuestionErrors({ ...TURN, activityRole: word }, { assignment, questionNumber: 5 });
      assert.deepEqual(found, [`Question 5 is a Plane Space item whose section role, "${word}", is not one the app knows. Plane Space is given on Warm-Up, Classwork and Practice sections only. Give the question one of those roles.`], `${word} in ${JSON.stringify(assignment)}`);
    }
  }
  // Whatever Pre-Flight allows, the app gives more than one try.
  for (const role of ['warmup', 'classwork', 'practice', 'review', 'corrections', undefined]) {
    for (const assignmentType of [undefined, 'classwork', 'practice', 'warmup', 'dol', 'quiz', 'test']) {
      const question = role ? { ...BUILD, activityRole: role } : BUILD;
      const assignment = ofType(assignmentType);
      if (planeSpaceQuestionErrors(question, { assignment }).length) continue;
      const tries = ACTIVITY_POLICIES[resolveQuestionActivityRole({ question, assignment })].attempts;
      assert.ok(tries > 1, `${role} in ${assignmentType}: allowed with ${tries} tries`);
    }
  }
});

test('Section Recovery counts as one try: a Warm-Up Plane Space item that a Recovery could deal again is refused (the owner, Q237)', async () => {
  const { RECOVERY_SECTIONS } = await import('../../functions/shared/recoveryPolicy.mjs');
  const { assessRecoverySlot } = await import('../../functions/shared/sectionRecoveryReadiness.mjs');
  const { planeSpaceComesBackInRecovery } = await import('../../src/platform/preflight/planeSpacePreflight.js');
  // The sections a Recovery exists for. The Exit Ticket is refused as one try; the Warm-Up is the one this rule adds.
  assert.deepEqual(RECOVERY_SECTIONS, ['warmup', 'dol']);
  const FAMILY = { questionFamily: { id: 'planes.madeUp', version: 1 } };
  const fromFamily = { ...TURN, ...FAMILY, activityRole: 'warmup' };
  // Recovery reads such a question as a family slot: it is what would be dealt again.
  assert.equal(assessRecoverySlot({ assignmentId: 'a', question: fromFamily }).source, 'family');
  assert.equal(planeSpaceComesBackInRecovery(fromFamily, { role: 'warmup' }), true);
  assert.deepEqual(planeSpaceQuestionErrors(fromFamily, { questionNumber: 1 }), ['Question 1 is a Plane Space item that can come back in Section Recovery, where a student has one try. A Warm-Up question built from a question family is dealt again in a Recovery. Give the question fixed numbers (no questionFamily), or move it to Classwork or Practice.']);
  assert.equal(planeSpaceQuestionErrors({ ...BUILD, ...FAMILY, activityRole: 'warmup' }).length, 1);
  // The same family-backed item where no Recovery exists is not refused by this rule.
  for (const role of ['classwork', 'practice']) assert.deepEqual(planeSpaceQuestionErrors({ ...TURN, ...FAMILY, activityRole: role }), [], role);
  // A Warm-Up Plane Space question with fixed numbers is not dealt again, so it stays.
  const fixed = { ...TURN, activityRole: 'warmup' };
  assert.equal(assessRecoverySlot({ assignmentId: 'a', question: fixed }).recoveryQuestion, null);
  assert.equal(planeSpaceComesBackInRecovery(fixed, { role: 'warmup' }), false);
  assert.deepEqual(planeSpaceQuestionErrors(fixed), []);
  // An Exit Ticket one is refused as one try, family or not: one sentence, not two.
  assert.equal(planeSpaceQuestionErrors({ ...TURN, ...FAMILY, activityRole: 'dol' }).length, 1);
  // A variant that makes a Warm-Up question family-backed is read too, and so is the whole of Pre-Flight.
  const found = auditAssignmentPlaneSpace({}, [{ ...TURN, activityRole: 'warmup', variants: [{ ...FAMILY }] }]);
  assert.equal(found.errors.length, 1);
  assert.match(found.errors[0], /^Question 1, variant 1 is a Plane Space item that can come back in Section Recovery/);
  const model = buildAssignmentV5PreflightModel(assignmentWith([['warmup', [{ ...TURN, ...FAMILY }]], ['practice', [BUILD]]]));
  assert.equal(model.isValid, false);
  assert.ok(model.errors.some((error) => error.startsWith('Question 1 is a Plane Space item that can come back in Section Recovery')), model.errors.join(' | '));
});

test('the refusal is one constant that Pre-Flight reads, held equal to the tool\'s declared capability', async () => {
  const { getToolCapabilities } = await import('../../src/tools/toolCapabilities.js');
  const { planeSpaceFitForGradedChecks } = await import('../../src/platform/preflight/planeSpacePreflight.js');
  const { PLANE_SPACE_FIT_FOR_GRADED_CHECKS } = await import('../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs');
  assert.equal(PLANE_SPACE_FIT_FOR_GRADED_CHECKS, false);
  assert.equal(getToolCapabilities('planeSpace').supportsAssessmentMode, PLANE_SPACE_FIT_FOR_GRADED_CHECKS, 'the declared capability and the constant change together');
  assert.equal(planeSpaceFitForGradedChecks(), false);
  const source = readFileSync(new URL('../../src/platform/preflight/planeSpacePreflight.js', import.meta.url), 'utf8');
  assert.match(source, /planeSpaceFitForGradedChecks = \(\) => PLANE_SPACE_FIT_FOR_GRADED_CHECKS === true/);
  // Pre-Flight is in the built app whatever the switch is, so it must not import a file that registers tools as it loads.
  assert.doesNotMatch(source, /^import [^\n]*toolCapabilities/m);
});

test('Pre-Flight blocks an item no student could do, in the item\'s own terms', () => {
  const cases = [
    [{ ...BUILD, goal: 'somethingElse' }, /goal/i],
    [{ ...BUILD, startPlanes: named([[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]]) }, /already/i],
    [{ ...BUILD, startPlanes: named([[9, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]]) }, /./],
    [{ ...TURN, system: named([[1, 1, 1, 6], [2, 2, 2, 12], [1, 2, -1, 2]]) }, /./],
    [{ ...TURN, system: named([[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]]) }, /already/i],
    [{ ...TURN, system: named([[2, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]]) }, /whole/i],
  ];
  for (const [item, words] of cases) {
    const { errors, findings } = auditAssignmentPlaneSpace({}, [{ ...item, questionId: 'q', activityRole: 'classwork' }]);
    assert.ok(errors.length >= 1, JSON.stringify(item));
    assert.match(errors[0], /^Question 1: /);
    assert.match(errors[0], words, errors[0]);
    assert.equal(findings[0].questionId, 'q');
  }
});

test('an excluded Plane Space item is not judged for delivery, and other items are not judged at all', () => {
  assert.deepEqual(auditAssignmentPlaneSpace({}, [{ ...BUILD, goal: 'nope', teacherExcluded: true }]).errors, []);
  assert.deepEqual(auditAssignmentPlaneSpace({}, [{ type: 'stepAlgebra2', toolId: 'stepAlgebra2', activityRole: 'test' }]).errors, []);
});

/* ---------------------------------------------------------- View Student Work */
const view = (question, work) => {
  const result = gradeToolCheck(planeSpaceGrader(), question, work);
  return buildResponseView({ question, response: result.toolResponse, result });
};

test('View Student Work shows a build as its three equations and how the planes meet', () => {
  const question = { ...BUILD, questionId: 'b' };
  const shown = view(question, { planes: [[1, 0, 0, 1], [0, 1, 0, 2], [1, 1, 0, 3]] });
  assert.equal(shown.kind, 'tool');
  assert.deepEqual(shown.facts.slice(0, 3), [
    { label: 'Plane A', value: 'x = 1' },
    { label: 'Plane B', value: 'y = 2' },
    { label: 'Plane C', value: 'x + y = 3' },
  ]);
  assert.equal(shown.facts[3].label, 'How the planes meet');
  assert.match(shown.facts[3].value, /A and B meet in a line\..*All three share a whole line\./);
  // The verdict rows are the grader's own parts, beside it.
  assert.ok(shown.rows.some((row) => row.result?.status === 'incorrect'));
});

test('View Student Work lists every move with the equation it made, and names a refused move', () => {
  const question = { ...TURN, questionId: 't' };
  const done = view(question, { moves: [{ type: 'add', target: 1, source: 0, k: -2 }, { type: 'scale', target: 1, k: -1 }] });
  assert.deepEqual(done.facts, [
    { label: 'Started from', value: 'A: x + y + z = 6; B: 2x \u2212 y + z = 3; C: x + 2y \u2212 z = 2' },
    { label: 'Move 1', value: 'B \u2192 B \u2212 2\u00b7A, which makes B: \u22123y \u2212 z = \u22129' },
    { label: 'Move 2', value: `${done.facts[2].value}` },
    { label: 'Ended on', value: 'A: x + y + z = 6; B: 3y + z = 9; C: x + 2y \u2212 z = 2' },
  ]);
  assert.match(done.facts[2].value, /which makes B: 3y \+ z = 9$/);

  const refused = view(question, { moves: [{ type: 'add', target: 1, source: 0, k: -2 }, { type: 'scale', target: 1, k: 0 }, { type: 'add', target: 2, source: 0, k: -1 }] });
  assert.equal(refused.facts.length, 4, 'nothing after the refused move is listed as done');
  assert.equal(refused.facts[2].value, 'Refused: an equation cannot be multiplied by 0. Nothing after it was done.');
  assert.equal(refused.facts[3].value, 'A: x + y + z = 6; B: \u22123y \u2212 z = \u22129; C: x + 2y \u2212 z = 2');

  const none = view(question, { moves: [] });
  assert.equal(none.facts.at(-1).value, 'No move was made.');
});

test('work that is not this tool\'s falls back to the plain reading, and nothing throws', () => {
  assert.equal(planeSpaceWorkFacts(BUILD, { planes: 'nonsense' }), null);
  assert.equal(planeSpaceWorkFacts(BUILD, null), null);
  assert.equal(planeSpaceWorkFacts(TURN, { moves: 'nonsense' }), null);
  assert.equal(planeSpaceWorkFacts({ ...TURN, system: null }, { moves: [] }), null);
  assert.equal(planeSpaceWorkFacts(null, null), null);
  // A question built in memory with a list of three is read the same as a stored one.
  assert.deepEqual(planeSpaceWorkFacts({ ...TURN, system: [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]] }, { moves: [] }), planeSpaceWorkFacts(TURN, { moves: [] }));
  const long = planeSpaceWorkFacts(TURN, { moves: Array.from({ length: 41 }, () => ({ type: 'scale', target: 0, k: -1 })) });
  assert.equal(long.length, 3);
  assert.match(long[1].value, /^Refused: .*\(41 were sent\)\.$/);
});
