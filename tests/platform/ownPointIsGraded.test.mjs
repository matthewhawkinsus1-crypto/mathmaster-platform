// "CHOOSE A POINT OF YOUR OWN THAT IS A SOLUTION" IS GRADED.
//
// Content review, row 7 (Algebra I, Module 3 Topic 2 Lesson 5, regular and
// Honors): work with no point of the student's own scored full marks, and so
// did a point that is not a solution, judged "no, no, no". Every question here
// is graded by the server's own grader.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import systemsWorkspaceGrader from '../../functions/shared/serverGrading/tools/systemsWorkspace.mjs';
import {
  classifyFeasibleRegion, feasibleRegionVertices, isQuestionsOwnPoint, pointMembership, satisfiesBoundary,
  studentBuildInequalityTask, vertexInclusionExpected,
} from '../../functions/shared/toolMath/systemsWorkspace/inequalityBuilderAdapter.mjs';
import { componentSource, executableSource, region } from './helpers/sourceContract.mjs';

const questionsOf = (node) => (Array.isArray(node) ? node.flatMap(questionsOf)
  : !node || typeof node !== 'object' ? []
    : [...(node.allowStudentTestPoint ? [node] : []), ...Object.values(node).flatMap(questionsOf)]);
const questions = ['', '_Honors'].flatMap((suffix) => questionsOf(JSON.parse(readFileSync(
  new URL(`../../teacher-import-jsons/algebra1-module3/T2_L5_Systems_of_Linear_Inequalities${suffix}.json`, import.meta.url), 'utf8',
)))).map((question) => ({ ...question, type: 'systemsWorkspace' }));

const yesNo = (value) => (value ? 'yes' : 'no');
const judged = (task, point) => {
  const inside = pointMembership(task.expectedConstraints, point);
  return { studentTestPoint: point, studentPointResponse: { perInequality: inside.map(yesNo), overall: yesNo(inside.every(Boolean)) } };
};
const grid = (task) => {
  const { xMin, xMax, yMin, yMax } = task.bounds;
  return Array.from({ length: 21 }, (_, a) => Array.from({ length: 21 }, (_u, b) => [xMin + ((xMax - xMin) * a) / 20, yMin + ((yMax - yMin) * b) / 20])).flat();
};
const partsOf = (question, work) => {
  const { parts, isCorrect } = systemsWorkspaceGrader.grade(question, work);
  const own = parts.filter((part) => part.id.startsWith('student-point'));
  assert.equal(own.length, 2, `${question.questionId} grades the point it asks for`);
  return { isCorrect, right: own.every((part) => part.isCorrect), complete: own.every((part) => part.isComplete) };
};

test('sixteen questions ask for a point of the student’s own; fourteen ask for a solution', () => {
  assert.equal(questions.length, 16);
  assert.deepEqual(questions.filter((question) => !question.reasoning.ownPointIsSolution).map((question) => question.questionId), ['m3t2l5-cw-5', 'm3t2l5h-cw-5']);
});

questions.forEach((question) => {
  const task = studentBuildInequalityTask(question);
  const isSolution = (point) => pointMembership(task.expectedConstraints, point).every(Boolean);
  const inside = grid(task).find(isSolution);
  const outside = grid(task).find((point) => !isSolution(point));

  test(`${question.questionId}: a solution judged rightly is right`, () => {
    assert.deepEqual(partsOf(question, judged(task, inside)), { isCorrect: false, right: true, complete: true });
  });

  test(`${question.questionId}: no point, or a point judged wrongly, is not right`, () => {
    assert.deepEqual(partsOf(question, {}), { isCorrect: false, right: false, complete: false });
    const wrong = judged(task, inside);
    wrong.studentPointResponse.overall = 'no';
    assert.equal(partsOf(question, wrong).right, false);
  });

  test(`${question.questionId}: a point that is not a solution counts only where any point may be tested`, () => {
    assert.equal(partsOf(question, judged(task, outside)).right, !question.reasoning.ownPointIsSolution);
  });
});

// ------------------------------------------ the question's own point is not one
// The question's own point is the ONE it marks for the student to test. Used
// again as "a point of your own" it took full marks, "another solution" in
// cw-14 among them. No other point is refused.
const lineEnds = ({ A, B, C }, { xMin, xMax, yMin, yMax }) => (B
  ? [xMin, xMax].map((x) => [x, (-C - A * x) / B])
  : [yMin, yMax].map((y) => [-C / A, y]));
const everythingElseRight = (task) => {
  const { expectedConstraints: constraints, bounds, buildConfig, modeling, teacherTestPoint: marked } = task;
  const vertices = feasibleRegionVertices(constraints);
  return {
    build: constraints.map((constraint) => {
      const [[x1, y1], [x2, y2]] = lineEnds(constraint, bounds);
      return {
        method: 'points', x1, y1, x2, y2, point1Plotted: true, point2Plotted: true, boundaryAttempts: 1,
        style: constraint.relation.includes('=') ? 'solid' : 'dashed', styleAttempts: 1,
        shadePoint: grid(task).find(([x, y]) => satisfiesBoundary(constraint, x, y) && Math.abs(constraint.A * x + constraint.B * y + constraint.C) > 1), shadeAttempts: 1,
      };
    }),
    ...(buildConfig.rewrite ? { rewrite: constraints.map((graphingForm) => ({ graphingForm })) } : {}),
    ...(modeling ? { modelingSent: true, modelingEntries: constraints.map(({ A, B, C, relation }) => ({ coeffA: String(A), coeffB: String(B), relation, constant: String(-C) })) } : {}),
    regionClassification: classifyFeasibleRegion(constraints),
    vertices: task.askVertices ? vertices.map((vertex) => ({ x: vertex.x, y: vertex.y, includedAnswer: yesNo(vertexInclusionExpected(vertices, vertex)) })) : [],
    ...(marked ? { teacherPointResponse: judged(task, [marked.x, marked.y]).studentPointResponse } : {}),
  };
};
const gradedWith = (question, task, point) => systemsWorkspaceGrader.grade(question, { ...everythingElseRight(task), ...judged(task, point) });

questions.forEach((question) => {
  const task = studentBuildInequalityTask(question);
  const { teacherTestPoint: marked } = task;
  const solves = (point) => pointMembership(task.expectedConstraints, point).every(Boolean);
  const wanted = grid(task).filter((point) => (solves(point) || !question.reasoning.ownPointIsSolution)
    && !(marked && point[0] === marked.x && point[1] === marked.y));

  test(`${question.questionId}: with everything else right, every other point that fits the question earns full marks`, () => {
    assert.ok(wanted.length > 3);
    wanted.forEach((point) => assert.equal(gradedWith(question, task, point).isCorrect, true, String(point)));
  });

  if (!marked) return;
  test(`${question.questionId}: the marked point is not a point of the student's own`, () => {
    const graded = gradedWith(question, task, [marked.x, marked.y]);
    assert.equal(graded.isCorrect, false);
    assert.deepEqual(graded.parts.filter((part) => !part.isCorrect).map((part) => part.id), ['student-point-inequalities', 'student-point-system']);
    assert.equal(graded.isComplete, true, 'finished work, marked');
    assert.equal(isQuestionsOwnPoint(marked, [marked.x, marked.y]), true);
    // Only that exact point: a hair away is the student's own.
    assert.equal(isQuestionsOwnPoint(marked, [marked.x + 0.001, marked.y]), false);
    assert.equal(isQuestionsOwnPoint(marked, [marked.y, marked.x]), marked.x === marked.y);
  });
});

test('a question that marks no point refuses none', () => {
  assert.equal(questions.filter((question) => !question.testPoint).length, 4);
  assert.equal(isQuestionsOwnPoint(null, [0, 0]), false);
});

test('the step says which point not to use, on every item, before any check', () => {
  const mode = executableSource(componentSource('src/tools/systemsWorkspace/StudentBuildInequalityMode.jsx'));
  const step = region(mode, "phaseCard('studentPoint'", "phaseCard('vertices'", "the student's own point");
  assert.ok(step.includes('{teacherTestPoint ? <p className="mm-ineq-instruction">{`Do not use ${formatPoint(teacherTestPoint.x, teacherTestPoint.y)}, the point the question gave you.`}</p> : null}'));
  const report = region(mode, 'const pointReport = (', 'const vertexIncludedExpected', 'test point report');
  const refusal = report.indexOf('if (ownStep && isQuestionsOwnPoint(teacherTestPoint, point)) {');
  assert.ok(refusal > report.indexOf('if (!buildGate.verdictsShown) {') && refusal < report.indexOf('const worked = substitutions.map('), 'said before the student works the values out again');
  assert.equal((mode.match(/studentPointMustSolve, true\)/g) || []).length, 2, "both reports of the student's own point ask");
  assert.match(mode, /pointReport\(\[teacherTestPoint\.x, teacherTestPoint\.y\], teacherPointResponse\)/, 'the marked point is never refused in its own step');
});

test('where a solution is asked for, a point judged rightly that is not one is refused with the reason', () => {
  const mode = executableSource(componentSource('src/tools/systemsWorkspace/StudentBuildInequalityMode.jsx'));
  const report = region(mode, 'const pointReport = (', 'const vertexIncludedExpected', 'test point report');
  const refusal = report.search(/\n\s*if \(perInequalityCorrect && overallCorrect && boundaryProbeCorrect && mustSolve && !expectedMembership\.every\(Boolean\)\) \{\s*return \{ done: false, tone: 'revise', text: 'Your answers about this point are right, but it is not a solution\. Choose a point in the solution region\.' \};/);
  assert.ok(refusal > -1, 'the reason is said');
  assert.ok(refusal < report.indexOf("text: 'Correct"), 'before the line that says every part is right');
});
