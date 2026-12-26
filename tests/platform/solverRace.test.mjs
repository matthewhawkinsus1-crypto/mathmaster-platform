import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SOLVER_RACE_CATALOG, SOLVER_RACE_FOCUS, SOLVER_RACE_DIFFICULTIES, generateDistinctSolverRaceQuestion, generateSolverRaceQuestion, planSolverRace, solverRaceCatalogCounts,
  solverRaceEquationKey, solverRaceFamilyPlan,
} from '../../functions/shared/solverRace.mjs';
import { buildPrivateToolGrading, buildPublicToolPayload, gradePathResponse } from '../../functions/shared/pathToolContracts.mjs';
import { buildRawPathResponse, hasMeaningfulRawPathResponse } from '../../src/platform/path/pathToolResponses.js';
import { questionFromToolPayload } from '../../src/platform/path/pathToolResponses.js';
import { needsMultiRelationWorkspace } from '../../src/algebraRelationFoundation.js';
import mathPath from '../../functions/lib/mathPath.js';
import { relationWorkspaceWork, stepAlgebraWorkGrader } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { parseRelationSource } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import { gradeToolCheck } from '../../src/tools/shared/sharedToolGrading.js';
import { sameSimpleInequality, sameValue } from '../../functions/shared/answerEquivalence.mjs';
import { sameLinearInequality } from '../../functions/shared/linearInequalityEquivalence.mjs';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';

test('catalog provides at least eight explicit structural families per solver family', () => {
  assert.deepEqual(solverRaceCatalogCounts(), {
    linearEquation: 14,
    literalEquation: 10,
    // 9 since SOLVER-RACE-DEPTH: a second Challenge structure (distributed_flip) so the level fills a race.
    linearInequality: 9,
    absoluteValueEquation: 8,
    absoluteValueInequality: 8,
  });
  for (const question of SOLVER_RACE_CATALOG) {
    assert.ok(question.difficultyBand);
    assert.ok(question.solutionDepth > 0);
    assert.ok(question.operationTags.length);
    assert.ok(Array.isArray(question.complexityTags));
  }
});

test('mixed ten-round race preserves the intended family progression', () => {
  assert.deepEqual(solverRaceFamilyPlan(10, 'mixed'), [
    'linearEquation', 'linearEquation',
    'literalEquation', 'literalEquation',
    'linearInequality', 'linearInequality',
    'absoluteValueEquation', 'absoluteValueEquation',
    'absoluteValueInequality', 'absoluteValueInequality',
  ]);
  for (const count of [3, 5, 10, 15, 20]) assert.equal(solverRaceFamilyPlan(count).length, count);
});

test('focused progression stays in family, rises, varies, and schedules invisible -1 late', () => {
  const race = planSolverRace({ roundCount: 10, focus: 'literalEquation', seed: 'class-a' });
  assert.ok(race.every((question) => question.challengeFamily === 'literalEquation'));
  assert.deepEqual(race.map((question) => question.operationTags), [
    ['subtract'], ['add'], ['divide'], ['multiply'], ['subtract', 'divide'],
    ['divide', 'subtract'], ['subtract', 'divide'], ['subtract', 'divide'],
    ['subtract', 'divide'], ['multiply', 'add', 'divide'],
  ]);
  assert.ok(race.slice(0, 4).every((question) => !question.complexityTags.includes('negativeUnitCoefficient')));
  assert.ok(race.slice(7).some((question) => question.complexityTags.length > 0));
  assert.notDeepEqual(
    planSolverRace({ roundCount: 10, focus: 'literalEquation', seed: 'class-a' }).map((q) => q.equation),
    planSolverRace({ roundCount: 10, focus: 'literalEquation', seed: 'class-b' }).map((q) => q.equation),
  );
});

test('every catalog question passes the real secure Path issue plan', async () => {
  for (const question of SOLVER_RACE_CATALOG) {
    const plan = await mathPath.buildIssuePlan(question);
    assert.equal(plan.issuable, true, `${question.id}: ${plan.reason}`);
    assert.ok(plan.toolPayload, question.id);
    assert.doesNotMatch(JSON.stringify(plan.toolPayload), /expectedFinalRelation|solverGrader/);
  }
});

test('room and dry-run planning cannot bypass real secure issuance', () => {
  const server = functionsBackendSource();
  const helperStart = server.indexOf('async function securelyPlanSolverRace(');
  const helperEnd = server.indexOf('\nfunction selectChallengeQuestions', helperStart);
  const helper = server.slice(helperStart, helperEnd);
  assert.match(helper, /mathPath\.buildIssuePlan\(question\)/);
  assert.match(helper, /challengeFamily[\s\S]*difficultyBand/);
  assert.doesNotMatch(server, /plan:\s*\{\s*issuable:\s*true\s*\}/);
});

test('mixed and all focused dry-run plans securely build every round', async () => {
  for (const [focus, count] of [['mixed', 10], ['linearEquation', 3], ['literalEquation', 3], ['linearInequality', 3], ['absoluteValueEquation', 3], ['absoluteValueInequality', 3]]) {
    const race = planSolverRace({ roundCount: count, focus, seed: `dry-${focus}` });
    assert.equal(race.length, count);
    for (const question of race) assert.equal((await mathPath.buildIssuePlan(question)).issuable, true, `${focus}: ${question.id}`);
  }
});

test('all five families survive issue, sanitization, reconstruction, and workspace routing', async () => {
  for (const family of ['linearEquation', 'literalEquation', 'linearInequality', 'absoluteValueEquation', 'absoluteValueInequality']) {
    const question = SOLVER_RACE_CATALOG.find((entry) => entry.challengeFamily === family);
    const plan = await mathPath.buildIssuePlan(question);
    const publicQuestion = mathPath.buildSanitizedQuestion(question, {
      questionInstanceId: `solver-${family}`, attemptsAllowed: 1, attemptsUsed: 0, toolPayload: plan.toolPayload,
    });
    const renderable = questionFromToolPayload(publicQuestion);
    assert.equal(renderable.type, 'stepAlgebra');
    assert.equal(needsMultiRelationWorkspace(renderable), !['linearEquation', 'literalEquation'].includes(family));
    assert.equal(renderable.responseFields, undefined, 'no typed-answer fallback');
    assert.equal(renderable.choices, undefined, 'no multiple-choice fallback');
    assert.doesNotMatch(JSON.stringify(publicQuestion), /expectedFinalRelation|solverGrader/);
  }
});

test('every linear-equation structure is securely graded and rejects a wrong solution', () => {
  const structures = SOLVER_RACE_CATALOG.filter((entry) => entry.challengeFamily === 'linearEquation');
  assert.ok(structures.length >= 10);
  for (const question of structures) {
    assert.equal(grade(question, question.expectedFinalRelation).isCorrect, true, question.id);
    const answer = Number(question.expectedFinalRelation.split('=')[1]);
    assert.equal(grade(question, `x = ${answer + 1}`).isCorrect, false, question.id);
  }
});

test('the secure grader awards unfinished credit across every Solver Race family', () => {
  const cases = [
    ['linearEquation_two_step', '3*x = 15'],
    ['literalEquation_two_step', 'y-b = a*x'],
    ['linearInequality_two_step', '2*x > 8'],
    ['absoluteValueEquation_outside_coefficient', '|x-2| = 4'],
    ['absoluteValueInequality_isolate_and', '|x-3| < 4'],
  ];
  for (const [suffix, unfinished] of cases) {
    const question = SOLVER_RACE_CATALOG.find((entry) => entry.id.endsWith(suffix));
    const partial = grade(question, unfinished, { score: 1, provisionalPoints: 1000 });
    // Every family, linear inequalities included, stays unfinished until the
    // variable is isolated. (Linear inequalities used to count any equivalent
    // inequality as a full answer, "the established full-answer contract"; the
    // owner decided on 17 Dec 2026 to require the solved form, as the other
    // families do, so this pin was rewritten to the new rule.)
    assert.equal(partial.isCorrect, false, suffix);
    assert.equal(partial.score, 1 / question.solutionDepth, `${suffix} authoritative score`);
    assert.equal(grade(question, question.equation).score, 0, `${suffix} untouched`);
    assert.equal(grade(question, question.expectedFinalRelation).score, 1, `${suffix} full answer`);
  }
});

test('secure absolute-value progress accepts correct splits and negative-direction reversals', () => {
  const equation = SOLVER_RACE_CATALOG.find((entry) => entry.id.endsWith('absoluteValueEquation_inside_coefficient'));
  assert.equal(grade(equation, '2*x+1 = 7 OR 2*x+1 = -7').score, .5);

  const between = SOLVER_RACE_CATALOG.find((entry) => entry.id.endsWith('absoluteValueInequality_isolate_and'));
  assert.equal(grade(between, '-4 < x-3 < 4').score, 1 / 3);

  const outside = SOLVER_RACE_CATALOG.find((entry) => entry.id.endsWith('absoluteValueInequality_or_closed'));
  // Both branches solved: full credit. Equivalent but with work still in each branch: progress only
  // (the owner's solved-form rule, 17 Dec 2026, rewrote the old pin that gave this full credit).
  assert.equal(grade(outside, 'x <= -2 OR x >= 3').score, 1, 'solved branches');
  assert.equal(grade(outside, '2*x-1 <= -5 OR 2*x-1 >= 5').score, .5, 'the unsolved branches earn progress, not the full answer');
  assert.equal(grade(outside, '2*x-1 >= -5 OR 2*x-1 >= 5').score, 0, 'the negative branch must reverse direction');
});

test('invalid transformations and branch structures earn zero despite client claims', () => {
  const cases = [
    ['linearEquation_two_step', '3*x = 14'],
    ['literalEquation_two_step', 'y+b = a*x'],
    ['linearInequality_negative_flip', 'x <= -4'],
    ['absoluteValueEquation_inside_coefficient', '2*x+1 = 7 OR 2*x+1 = 7'],
    ['absoluteValueInequality_or_closed', '2*x-1 >= -5 OR 2*x-1 >= 5'],
  ];
  for (const [suffix, invalid] of cases) {
    const question = SOLVER_RACE_CATALOG.find((entry) => entry.id.endsWith(suffix));
    assert.equal(grade(question, invalid, { score: 1, provisionalPoints: 1000 }).score, 0, suffix);
  }
});

test('canonical response meaningfulness decides only whether there is work to send', () => {
  assert.equal(hasMeaningfulRawPathResponse({ finalRelation: '4*x = 20', candidateVerification: '' }), true);
  assert.equal(hasMeaningfulRawPathResponse({ finalRelation: '   ', candidateVerification: '' }), false);
  assert.equal(hasMeaningfulRawPathResponse(null), false);
});

test('difficulty can ramp or remain fixed while long races retain structural variety', () => {
  const ramp = planSolverRace({ roundCount: 10, focus: 'linearEquation', difficulty: 'ramp', seed: 'room' });
  assert.deepEqual([...new Set(ramp.map((question) => question.difficultyBand))], ['foundation', 'developing', 'advanced', 'challenge']);
  for (const difficulty of ['foundation', 'developing', 'advanced', 'challenge']) {
    const race = planSolverRace({ roundCount: 20, focus: 'linearEquation', difficulty, seed: 'room' });
    assert.ok(race.every((question) => question.difficultyBand === difficulty));
    assert.ok(new Set(race.map((question) => question.familyId)).size > 1, difficulty);
  }
});

test('a room seed gives every student the same mathematics and different rooms vary', () => {
  const options = { roundCount: 20, focus: 'linearEquation', difficulty: 'advanced', seed: 'room-a' };
  assert.deepEqual(planSolverRace(options), planSolverRace(options));
  assert.notDeepEqual(
    planSolverRace(options).map((question) => question.equation),
    planSolverRace({ ...options, seed: 'room-b' }).map((question) => question.equation),
  );
});

const grade = (question, actual, clientClaims = {}) => gradePathResponse({
  privateGrading: buildPrivateToolGrading(question),
  raw: { finalRelation: actual, ...clientClaims },
});

test('literal isolation is bounded symbolic grading, not exact authored steps or strings', () => {
  const perimeter = SOLVER_RACE_CATALOG.find((q) => q.id.endsWith('_perimeter'));
  assert.equal(grade(perimeter, 'W=(P-2L)/2').isCorrect, true);
  assert.equal(grade(perimeter, 'W=P/2-L').isCorrect, true);
  assert.equal(grade(perimeter, 'P=2L+2W').isCorrect, false, 'unfinished original relation is not isolation');
  assert.equal(grade(perimeter, 'W=P/2+L', { isCorrect: true }).isCorrect, false, 'client correctness is ignored');
});

test('literal grading accepts MathLive implicit multiplication in rendered fractions', () => {
  const question = SOLVER_RACE_CATALOG.find((q) => q.id.endsWith('literalEquation_fraction_group'));
  assert.ok(question);
  assert.equal(
    grade(question, '\\frac{cy+b}{a}=x').isCorrect,
    true,
    'MathLive renders c*y as adjacent single-letter variables inside the fraction',
  );
  assert.equal(
    grade(question, '\\frac{c y+b}{a}=x').isCorrect,
    true,
    'spacing from a rendered math field must not change the literal isolation',
  );
});

test('every literal structure accepts its expected isolation and rejects a nearby wrong one', () => {
  const equivalents = {
    subtract_a: 'x=-a+y', add_a: 'x=a+y', divide_a: 'x=(1/a)*y', multiply_a: 'x=y*a',
    two_step: 'x=y/a-b/a', grouped: 'x=(y-a*b)/a', invisible_negative: 'x=-y+b',
    negative_multi: 'x=b/a-y/a', perimeter: 'W=P/2-L', fraction_group: 'x=c*y/a+b/a',
  };
  for (const question of SOLVER_RACE_CATALOG.filter((entry) => entry.challengeFamily === 'literalEquation')) {
    const key = question.id.split('literalEquation_')[1];
    assert.equal(grade(question, question.expectedFinalRelation).isCorrect, true, `${key} exact`);
    assert.equal(grade(question, equivalents[key]).isCorrect, true, `${key} equivalent`);
    const [head, tail] = question.expectedFinalRelation.split('=');
    assert.equal(grade(question, `${head}=(${tail})+1`).isCorrect, false, `${key} incorrect`);
  }
});

test('inequality grading accepts orientation and rejects a missed negative flip', () => {
  const negative = SOLVER_RACE_CATALOG.find((q) => q.id.endsWith('linearInequality_negative_flip'));
  assert.equal(grade(negative, '-4 <= x').isCorrect, true);
  assert.equal(grade(negative, 'x <= -4', { representationCorrect: true }).isCorrect, false);
});

test('absolute equation sets are order-independent and reject an extraneous candidate', () => {
  const basic = SOLVER_RACE_CATALOG.find((q) => q.id.endsWith('absoluteValueEquation_basic'));
  assert.equal(grade(basic, 'x=6 OR x=-6').isCorrect, true);
  assert.equal(grade(basic, 'x=-6 OR x=6 OR x=0').isCorrect, false);
  const none = SOLVER_RACE_CATALOG.find((q) => q.id.endsWith('absoluteValueEquation_no_solution'));
  assert.equal(grade(none, 'no solution').isCorrect, true);
});

test('absolute inequality grading supports AND, OR, unbounded, all-real, and no-solution sets', () => {
  for (const suffix of ['and_open', 'and_closed', 'or_open', 'or_closed', 'all_real', 'none']) {
    const question = SOLVER_RACE_CATALOG.find((q) => q.id.endsWith(`absoluteValueInequality_${suffix}`));
    assert.equal(grade(question, question.expectedFinalRelation).isCorrect, true, suffix);
  }
});

test('absolute inequality special answers reject malformed prefix text', () => {
  const allReal = SOLVER_RACE_CATALOG.find((q) => q.id.endsWith('absoluteValueInequality_all_real'));
  const none = SOLVER_RACE_CATALOG.find((q) => q.id.endsWith('absoluteValueInequality_none'));
  assert.equal(grade(allReal, 'all real numbers').isCorrect, true);
  assert.equal(grade(allReal, 'all reals').isCorrect, true);
  assert.equal(grade(allReal, 'all real bananas').isCorrect, false);
  assert.equal(grade(allReal, 'all real x').isCorrect, false);
  assert.equal(grade(none, 'no solution').isCorrect, true);
  assert.equal(grade(none, 'no solution maybe').isCorrect, false);
});

test('absolute inequality unions use one-to-one branch matching', () => {
  const question = SOLVER_RACE_CATALOG.find((q) => q.id.endsWith('absoluteValueInequality_or_open'));
  assert.equal(grade(question, 'x > 2 OR x < -4').isCorrect, true, 'reversed order');
  assert.equal(grade(question, '2 < x OR -4 > x').isCorrect, true, 'equivalent orientation');
  assert.equal(grade(question, 'x < -4 OR x < -4').isCorrect, false, 'duplicate branch');
  assert.equal(grade(question, 'x < -4').isCorrect, false, 'missing branch');
  assert.equal(grade(question, 'x < -5 OR x > 2').isCorrect, false, 'wrong endpoint');
  assert.equal(grade(question, 'x <= -4 OR x > 2').isCorrect, false, 'open versus closed');
});

test('procedural OR branches derive both endpoints and keep them private', async () => {
  const structure = SOLVER_RACE_CATALOG.find((question) => question.id.endsWith('absoluteValueInequality_or_closed'));
  const variant = generateSolverRaceQuestion(structure, 'derived-or-branches');
  assert.equal((await mathPath.buildIssuePlan(variant)).issuable, true);
  assert.equal(grade(variant, variant.expectedFinalRelation).isCorrect, true);
  const [left, right] = variant.expectedFinalRelation.split(' OR ');
  assert.equal(grade(variant, `${right} OR ${left}`).isCorrect, true, 'branch order is irrelevant');
  assert.equal(grade(variant, left).isCorrect, false, 'a branch cannot be omitted');
  const publicPayload = buildPublicToolPayload(variant);
  assert.ok(publicPayload);
  assert.doesNotMatch(JSON.stringify(publicPayload), /expectedFinalRelation|solverGrader/);
});

test('20 focused rounds have procedural diversity rather than a two-variant cycle', () => {
  const race = planSolverRace({ roundCount: 20, focus: 'linearEquation', difficulty: 'foundation', seed: 'diversity-room' });
  assert.ok(new Set(race.map((question) => question.equation)).size >= 15);
  for (let index = 2; index < race.length; index += 1) {
    assert.notEqual(race[index].equation, race[index % 2].equation, 'must not repeat the legacy two-question pattern');
  }
});

test('30 deterministic samples of every structure issue and grade securely', async () => {
  for (const structure of SOLVER_RACE_CATALOG) {
    for (let sample = 0; sample < 30; sample += 1) {
      const seed = `certify-${structure.id}-${sample}`;
      const question = generateSolverRaceQuestion(structure, seed);
      assert.deepEqual(question, generateSolverRaceQuestion(structure, seed), `${structure.id} deterministic`);
      const issue = await mathPath.buildIssuePlan(question);
      assert.equal(issue.issuable, true, `${structure.id} sample ${sample}: ${issue.reason}`);
      assert.equal(grade(question, question.expectedFinalRelation).isCorrect, true, `${structure.id} sample ${sample}`);
      assert.doesNotMatch(JSON.stringify(buildPublicToolPayload(question)), /expectedFinalRelation|solverGrader|generationParameters/);
    }
  }
});

test('procedural structures preserve their actual algebra, not just their private answer key', () => {
  const basic = SOLVER_RACE_CATALOG.find((question) => question.id.endsWith('absoluteValueEquation_basic'));
  const andOpen = SOLVER_RACE_CATALOG.find((question) => question.id.endsWith('absoluteValueInequality_and_open'));
  const signedBoth = SOLVER_RACE_CATALOG.find((question) => question.id.endsWith('linearEquation_signed_both_sides'));
  const multi = SOLVER_RACE_CATALOG.find((question) => question.id.endsWith('linearEquation_multi_operation'));
  const fractionBoth = SOLVER_RACE_CATALOG.find((question) => question.id.endsWith('linearEquation_fraction_both_sides'));
  const fractionNegative = SOLVER_RACE_CATALOG.find((question) => question.id.endsWith('linearInequality_fraction_negative'));

  for (let sample = 0; sample < 400; sample += 1) {
    const basicQuestion = generateSolverRaceQuestion(basic, `semantic-basic-${sample}`);
    const basicRadius = Number(/^\|x\| = (\d+)$/.exec(basicQuestion.equation)?.[1]);
    assert.ok(Number.isFinite(basicRadius), basicQuestion.equation);
    assert.equal(basicQuestion.expectedFinalRelation, `x = ${-basicRadius} OR x = ${basicRadius}`);

    const andQuestion = generateSolverRaceQuestion(andOpen, `semantic-and-${sample}`);
    const andRadius = Number(/^\|x\| < (\d+)$/.exec(andQuestion.equation)?.[1]);
    assert.ok(Number.isFinite(andRadius), andQuestion.equation);
    assert.equal(andQuestion.expectedFinalRelation, `${-andRadius} < x < ${andRadius}`);

    const signedQuestion = generateSolverRaceQuestion(signedBoth, `semantic-signed-${sample}`);
    // A coefficient of 1 is written as the bare term (x, never 1*x: SOLVER-RACE-VARIETY).
    const signedMatch = /^(-\d+)\*x[+-]\d+ = (?:(\d+)\*)?x[+-]\d+$/.exec(signedQuestion.equation);
    assert.ok(signedMatch, `signed-both-sides must keep a nonzero variable term on both sides: ${signedQuestion.equation}`);
    assert.notEqual(Number(signedMatch[2] ?? 1), 0, `signed-both-sides must keep a nonzero variable term on both sides: ${signedQuestion.equation}`);

    const multiQuestion = generateSolverRaceQuestion(multi, `semantic-multi-${sample}`);
    const multiMatch = /^(\d+)\*\((\d+)\*x[+-]\d+\)[+-]\d+ = (?:(\d+)\*)?x[+-]\d+$/.exec(multiQuestion.equation);
    assert.ok(multiMatch, multiQuestion.equation);
    assert.notEqual(
      Number(multiMatch[1]) * Number(multiMatch[2]),
      Number(multiMatch[3] ?? 1),
      `multi-operation equation must not collapse to an identity: ${multiQuestion.equation}`,
    );

    const fractionQuestion = generateSolverRaceQuestion(fractionBoth, `semantic-fraction-both-${sample}`);
    const simpleFractionMatch = /^\(x[+-]\d+\)\/(\d+) = \(x[+-]\d+\)\/(\d+)$/.exec(fractionQuestion.equation);
    if (simpleFractionMatch) {
      assert.notEqual(
        Number(simpleFractionMatch[1]),
        Number(simpleFractionMatch[2]),
        `fraction-both-sides equation must not have equal x coefficients: ${fractionQuestion.equation}`,
      );
    }

    const negativeFraction = generateSolverRaceQuestion(fractionNegative, `semantic-fraction-negative-${sample}`);
    const fractionMatch = /^\((-?\d+)-x\)\/(\d+) >= (-?\d+)$/.exec(negativeFraction.equation);
    assert.ok(fractionMatch, `fraction-negative should use an integer RHS: ${negativeFraction.equation}`);
    const expectedBound = Number(/x <= (-?\d+)/.exec(negativeFraction.expectedFinalRelation)?.[1]);
    assert.equal(
      Number(fractionMatch[1]) - Number(fractionMatch[2]) * Number(fractionMatch[3]),
      expectedBound,
      `fraction-negative equation and answer must be derived from the same bound: ${negativeFraction.equation}`,
    );
  }
});

test('negative inequalities always flip and positive coefficients never flip', () => {
  const negative = SOLVER_RACE_CATALOG.find((question) => question.id.endsWith('linearInequality_negative_flip'));
  const positive = SOLVER_RACE_CATALOG.find((question) => question.id.endsWith('linearInequality_positive_coefficient'));
  for (let sample = 0; sample < 100; sample += 1) {
    const flipped = generateSolverRaceQuestion(negative, `negative-${sample}`);
    const notFlipped = generateSolverRaceQuestion(positive, `positive-${sample}`);
    assert.equal(grade(flipped, flipped.expectedFinalRelation).isCorrect, true);
    assert.equal(grade(notFlipped, notFlipped.expectedFinalRelation).isCorrect, true);
    const wrongDirection = flipped.expectedFinalRelation.replace(/<=|>=|<|>/, (operator) => ({ '<': '>', '<=': '>=', '>': '<', '>=': '<=' })[operator]);
    assert.equal(grade(flipped, wrongDirection).isCorrect, false);
  }
});

test('generated nearby answers are rejected in every Solver Race family', () => {
  for (const family of ['linearEquation', 'literalEquation', 'linearInequality', 'absoluteValueEquation', 'absoluteValueInequality']) {
    const structure = SOLVER_RACE_CATALOG.find((question) => question.challengeFamily === family && !question.complexityTags.includes('noSolution') && !question.complexityTags.includes('allRealNumbers'));
    const question = generateSolverRaceQuestion(structure, `nearby-${family}`);
    let wrong;
    if (family === 'literalEquation') wrong = `${question.expectedFinalRelation}+1`;
    else if (family === 'absoluteValueEquation') wrong = `${question.expectedFinalRelation} OR x = 999`;
    else wrong = question.expectedFinalRelation.replace(/-?\d+(?!.*\d)/, (value) => String(Number(value) + 1));
    assert.equal(grade(question, wrong).isCorrect, false, `${family}: ${wrong}`);
  }
});

test('public payload omits private grading while relation-work sends raw mathematics', () => {
  const question = SOLVER_RACE_CATALOG[0];
  const payload = buildPublicToolPayload(question);
  assert.ok(payload);
  assert.doesNotMatch(JSON.stringify(payload), /expectedFinalRelation|solverGrader|y - a/);
  assert.deepEqual(buildRawPathResponse({
    pathToolId: 'stepAlgebra',
    answerState: { parts: [
      { id: 'relation-work', response: 'x = y-a', isCorrect: true },
      { id: 'candidate-verification', response: '4:valid', isCorrect: true },
    ] },
  }), { finalRelation: 'x = y-a', candidateVerification: '4:valid' });
});

// A correct solve counts however long the road: a student who leaves the
// arithmetic on the answer side as written (x = (20-5)/3, or an endpoint as
// 2-4) has isolated the variable and has the right answer. The shortest route
// would have simplified; the grade is about the answer, never the route.
test('an isolated answer with its arithmetic left unsimplified still counts as correct', () => {
  const byId = (suffix) => SOLVER_RACE_CATALOG.find((entry) => entry.id.endsWith(suffix));
  const twoStep = { ...byId('linearEquation_two_step'), expectedFinalRelation: 'x = 5' };
  assert.equal(grade(twoStep, 'x = (20-5)/3').isCorrect, true, 'equation, arithmetic left over');
  assert.equal(grade(twoStep, 'x = 15/3').isCorrect, true, 'equation, a fraction');
  assert.equal(grade(twoStep, 'x = (20-5)/4').isCorrect, false, 'a wrong unsimplified value is still wrong');
  const absolute = { ...byId('absoluteValueEquation_translated'), expectedFinalRelation: 'x = -2 OR x = 8' };
  assert.equal(grade(absolute, 'x = 3-5 OR x = 3+5').isCorrect, true, 'absolute equation, endpoints as sums');
  const compound = { ...byId('absoluteValueInequality_and_closed'), expectedFinalRelation: '-2 <= x <= 6' };
  assert.equal(grade(compound, '2-4 <= x <= 2+4').isCorrect, true, 'compound inequality, endpoints as sums');
  assert.equal(grade(compound, '2-5 <= x <= 2+4').isCorrect, false, 'a wrong endpoint is still wrong');
  // Folding must not round: a wrong value that rounds to the right one is wrong.
  assert.equal(grade(twoStep, 'x = 16/3').isCorrect, false, '16/3 is not 5');
  assert.equal(grade(twoStep, 'x = (20-4.6)/3').isCorrect, false, 'about 5.13 is not 5');
  // The fold keeps real precision: a near miss is wrong (two significant figures would call it 5).
  assert.equal(grade(twoStep, 'x = (20-4.988)/3').isCorrect, false, '5.0040 is not 5');
  assert.equal(grade(twoStep, 'x = (20-4.997)/3').isCorrect, false, '5.001 is not 5');
  assert.equal(grade(twoStep, 'x = (20-5)/3.0').isCorrect, true, 'but the same value written another way is');
  // Division by zero is not zero.
  const zero = { ...twoStep, expectedFinalRelation: 'x = 0' };
  assert.equal(grade(zero, 'x = 5/0').isCorrect, false, 'x = 5/0 is no answer');
  assert.equal(grade(zero, 'x = 0/5').isCorrect, true, 'x = 0/5 is 0');
  assert.equal(grade(zero, 'x = 0/(5/0)').isCorrect, false, 'a division by zero inside is not read as zero');
});

test('literal equations are never folded: arithmetic inside one is compared as the literal grader does', () => {
  const literal = SOLVER_RACE_CATALOG.find((entry) => entry.id.endsWith('literalEquation_two_step'));
  const { expectedFinalRelation } = literal;
  assert.equal(grade(literal, expectedFinalRelation).isCorrect, true);
  assert.equal(grade(literal, 'x = (y-2*3)/a').isCorrect, false, 'a different literal answer is wrong whatever its arithmetic');
  // Source-level: the fold is skipped for the literal family. Every other
  // family's board is read from the LaTeX the workspace sends before it is
  // folded (SOLVER-RACE-LATEX); a literal board is neither read nor folded.
  const source = readFileSync(new URL('../../functions/shared/solverRaceEquivalence.mjs', import.meta.url), 'utf8');
  assert.match(source, /family === 'literalEquation' \? submitted : foldNumericArithmetic\(readSentRelation\(submitted\)\)/);
});

// One student never sees the same equation twice in a row. A long literal-
// equation race (10 structures, three letter sets) used up every distinct
// equation and then handed back the first draw, which could repeat the round
// just played. Every focus, band and length is checked over many room seeds.
test('no race ever asks the same equation twice in a row', () => {
  const repeats = [];
  for (const focus of SOLVER_RACE_FOCUS) {
    for (const difficulty of SOLVER_RACE_DIFFICULTIES) {
      for (const roundCount of [3, 10, 15, 20]) {
        for (let seed = 0; seed < 12; seed += 1) {
          const race = planSolverRace({ roundCount, focus, difficulty, seed: `room${seed}` });
          race.forEach((question, index) => {
            if (index && solverRaceEquationKey(question) === solverRaceEquationKey(race[index - 1])) {
              repeats.push(`${focus}/${difficulty}/${roundCount}/room${seed} round ${index + 1}: ${question.equation}`);
            }
          });
        }
      }
    }
  }
  assert.deepEqual(repeats.slice(0, 5), []);
});

test('a swap\'s last resort never hands back a neighbour or the round it replaces', () => {
  const literal = SOLVER_RACE_CATALOG.filter((entry) => entry.challengeFamily === 'literalEquation');
  const structure = literal.find((entry) => entry.id.endsWith('perimeter'));
  // Every literal equation of this match is taken, so the draw can only be a repeat (the last resort).
  // Since SOLVER-RACE-DEPTH a literal structure also deals numbered forms, so "every" is every draw
  // over enough seeds to reach each form, not one draw per structure.
  const usedKeys = new Set(literal.flatMap((entry) => Array.from({ length: 2000 }, (_, index) => solverRaceEquationKey(generateSolverRaceQuestion(entry, `all-${index}`)))));
  const seedKey = 'swap-last-resort';
  const firstDraw = generateSolverRaceQuestion(structure, seedKey);
  assert.ok(solverRaceEquationKey(firstDraw), 'the first draw is a literal equation');
  // The first draw IS the neighbour: the old last resort (return first) hands it straight back.
  for (const previous of [firstDraw, [firstDraw], [null, firstDraw, firstDraw]]) {
    const swapped = generateDistinctSolverRaceQuestion({ structure, seedKey, usedKeys, previous });
    assert.notEqual(solverRaceEquationKey(swapped), solverRaceEquationKey(firstDraw), 'not the neighbour\'s equation');
  }
  // And the round being replaced is on the list the swap passes, with both neighbours.
  const source = functionsBackendSource();
  assert.match(source, /previous: \[roundQuestions\[roundIndex - 1\], roundQuestions\[roundIndex \+ 1\], current\]/);
});

test('the mixed race passes the round before to its draw, and cannot reach the last resort', () => {
  const source = readFileSync(new URL('../../functions/shared/solverRace.mjs', import.meta.url), 'utf8');
  const mixed = source.slice(source.indexOf('  return families.map((family, roundIndex) => {'));
  assert.match(mixed, /generateDistinctSolverRaceQuestion\(\{ structure: selected,[\s\S]*?usedKeys, previous \}\)/, 'the mixed branch passes previous');
  assert.match(mixed, /previous = question;/, 'and keeps it');
  // Why a behaviour case cannot be built: a mixed race of at most 20 rounds deals at most 4 rounds
  // of one family, and every family has 8 or more structures, so a new equation always exists and
  // the last resort (the only place `previous` is read) is never reached. Held over many seeds:
  for (let seed = 0; seed < 40; seed += 1) {
    const race = planSolverRace({ roundCount: 20, focus: 'mixed', difficulty: 'ramp', seed: `mixed${seed}` });
    const keys = race.map(solverRaceEquationKey);
    assert.equal(new Set(keys).size, keys.length, `mixed${seed}: every equation is new`);
  }
});

// The owner's decision (17 Dec 2026): in Solver Race an inequality answer counts
// only when the variable is isolated, as in the other families, the branches of
// an absolute-value OR answer included. Arithmetic left on the other side still
// counts; either side may hold the variable if the direction is right.
test('a linear inequality counts only when the variable is isolated', () => {
  const byId = (suffix) => SOLVER_RACE_CATALOG.find((entry) => entry.id.endsWith(suffix));
  const twoStep = { ...byId('linearInequality_two_step'), expectedFinalRelation: 'x < 5' };
  assert.equal(grade(twoStep, 'x < 5').isCorrect, true);
  assert.equal(grade(twoStep, '5 > x').isCorrect, true, 'the variable on the right, the direction right');
  assert.equal(grade(twoStep, '5 < x').isCorrect, false, 'the variable on the right, the direction wrong');
  assert.equal(grade(twoStep, 'x < (11-1)/2').isCorrect, true, 'arithmetic left on the other side still counts');
  assert.equal(grade(twoStep, 'x < 10/2').isCorrect, true);
  for (const unsolved of ['2*x < 10', 'x+1 < 6', '3*x-5 < 10', '2*x+1 < 11']) {
    assert.equal(grade(twoStep, unsolved).isCorrect, false, `${unsolved} is equivalent but not solved`);
  }
  const flip = { ...byId('linearInequality_negative_flip'), expectedFinalRelation: 'x >= -4' };
  assert.equal(grade(flip, 'x >= -4').isCorrect, true);
  assert.equal(grade(flip, '-4 <= x').isCorrect, true);
  assert.equal(grade(flip, '-3*x <= 12').isCorrect, false, 'the negative is not yet divided out');
  assert.equal(grade(twoStep, 'x < 10 - x').isCorrect, false, 'x on both sides is not solved');
  assert.equal(grade(twoStep, 'x < 5 + 0*x').isCorrect, false, 'a letter on the other side, even one that cancels');
  const compound = { ...byId('linearInequality_compound'), expectedFinalRelation: '-2 < x <= 4' };
  assert.equal(grade(compound, '-2 < x <= 4').isCorrect, true);
  assert.equal(grade(compound, '-4 < 2*x <= 8').isCorrect, false, 'a compound answer needs x alone in the middle');
  assert.equal(grade(compound, '-2 < x').isCorrect, false, 'half of a compound answer is not the answer');
});

test('each branch of an absolute-value inequality answer must be solved too', () => {
  const byId = (suffix) => SOLVER_RACE_CATALOG.find((entry) => entry.id.endsWith(suffix));
  const or = { ...byId('absoluteValueInequality_or_open'), expectedFinalRelation: 'x < -4 OR x > 2' };
  assert.equal(grade(or, 'x < -4 OR x > 2').isCorrect, true);
  assert.equal(grade(or, 'x > 2 OR x < -4').isCorrect, true, 'in either order');
  assert.equal(grade(or, '-4 > x OR x > 2').isCorrect, true, 'the variable on the right, the direction right');
  assert.equal(grade(or, 'x < (2-6) OR x > 2').isCorrect, true, 'arithmetic left on the other side still counts');
  for (const unsolved of ['2*x < -8 OR x > 2', 'x < -4 OR x+1 > 3', '2*x < -8 OR 2*x > 4']) {
    assert.equal(grade(or, unsolved).isCorrect, false, `${unsolved}: a branch with work in it`);
  }
  const and = { ...byId('absoluteValueInequality_and_closed'), expectedFinalRelation: '-2 <= x <= 6' };
  assert.equal(grade(and, '-2 <= x <= 6').isCorrect, true);
  assert.equal(grade(and, '-4 <= 2*x <= 12').isCorrect, false);
  // The variable must stand alone: a letter on the other side is work, not an answer (audit two).
  assert.equal(grade(or, 'x < -4 - 0*x OR x > 2').isCorrect, false, 'x on both sides of a branch');
  assert.equal(grade(or, 'x < -4 OR x > 2 + 0*x').isCorrect, false, 'the other branch too');
  // The special answers are unchanged.
  const none = { ...byId('absoluteValueInequality_none'), expectedFinalRelation: 'no solution' };
  assert.equal(grade(none, 'no solution').isCorrect, true);
});

test('the other inequality graders are untouched: Inequality Rush, assignments and Path keep accepting an equivalent inequality', () => {
  // The Solver Race rule is in gradeSolverRaceRelation only. The generic answer check (assignments,
  // answerEquivalence.mjs sameValue) and the Path notation check (sameSimpleInequality) still say an
  // equivalent inequality is the same answer.
  assert.equal(sameValue('2*x < 10', 'x < 5'), true);
  assert.equal(sameValue('x+1 < 6', 'x < 5'), true);
  assert.equal(sameSimpleInequality('5 > x', 'x < 5'), true);
  assert.equal(sameLinearInequality('2*x < 10', 'x < 5'), true);
  const source = readFileSync(new URL('../../functions/shared/solverRaceEquivalence.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(source.slice(0, source.indexOf('export const gradeSolverRaceRelation')).replace(/\/\*[\s\S]*?\*\//g, ''), /export const sameSimpleInequality|export const sameLinearInequality/);
  for (const other of ['functions/shared/inequalityRush.mjs', 'functions/shared/answerEquivalence.mjs']) {
    assert.doesNotMatch(readFileSync(new URL(`../../${other}`, import.meta.url), 'utf8'), /inequalityIsolated|solverRaceEquivalence/, `${other} does not read the Solver Race rule`);
  }
});

test('the workspace never calls an unisolated inequality finished, so auto-submit cannot fire on one', () => {
  const question = { ...SOLVER_RACE_CATALOG.find((entry) => entry.id.endsWith('linearInequality_two_step')), questionId: 'ineq-solved', representSolution: false };
  const done = (text) => gradeToolCheck(stepAlgebraWorkGrader, question, relationWorkspaceWork({ relationState: parseRelationSource(text, 'x'), representation: null }));
  assert.equal(done('2*x > 8').isComplete, false, '2x > 8 is not finished');
  assert.equal(done('x > 4').isComplete, true, 'x > 4 is');
  // An absolute-value OR answer with one branch still to solve.
  const abs = { ...SOLVER_RACE_CATALOG.find((entry) => entry.id.endsWith('absoluteValueInequality_or_closed')), questionId: 'abs-ineq-solved', representSolution: false };
  const absDone = (text) => gradeToolCheck(stepAlgebraWorkGrader, abs, relationWorkspaceWork({ relationState: parseRelationSource(text, 'x'), representation: null }));
  assert.equal(absDone('x <= -2 OR 2*x >= 6').isComplete, false, 'a branch with work in it is not finished');
});
