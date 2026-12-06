/*
 * "y = 4800 − 20m" IS A RULE IN m.
 *
 * A function-modelling question (relationshipModel / composed workflow) lets a
 * student write the function as f(b) = …, as a bare expression, or as y = ….
 * The equation stage accepts y = 3.75b + 25 for f(b) = 3.75b + 25, but the
 * model parser read a bare `y =` as a rule in x only. With the letter b (or m)
 * on the right, the model could not be evaluated, so:
 *
 *   - the table that follows "your function" was not checked at all
 *     (graded: false), and ANY table scored full marks;
 *   - the graph built from the table could not be drawn, so a fully right
 *     answer could not reach full credit.
 *
 * Found by the 2026-12-05 audit of Algebra I M3 T1 L3 (CW 1 popcorn and CW 12
 * hike, and their Honors twins), which students are using now.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { evaluateModelAt, parseFunctionModel } from '../../functions/shared/toolMath/graphWorkspace/modelExpression.mjs';
import { resolveComposedWorkflow, composedWorkflowWork } from '../../functions/shared/toolMath/workflow/composedWorkflowContract.mjs';
import { resolveWorkflowGraphStages, workflowTableArtifact } from '../../functions/shared/toolMath/workflow/workflowGraphStage.mjs';
import { workflowTableLayout } from '../../functions/shared/toolMath/workflow/workflowStageWork.mjs';
import { gradeComposedWorkflowCheck } from '../../functions/shared/serverGrading/questionGraders/composedWorkflow.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { readComposedQuestion } from '../../src/platform/workflow/questionWorkflow.js';
import { workflowStageWorkResponses } from '../../src/platform/workflow/workflowAnswerState.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const LESSON = 'teacher-import-jsons/algebra1-module3/T1_L3_Modeling_and_Solving_Linear_Inequalities.json';
const questions = compileTeacherImport(readFileSync(path.join(ROOT, LESSON), 'utf8')).questions;
const questionOf = (id) => questions.find((question) => question.questionId === id);

test('the student\'s own y = … evaluates as a rule in its one other letter; y = 2x + 1 is still a rule in x', () => {
  assert.equal(evaluateModelAt('y=4800-20m', 60), 3600);
  assert.equal(evaluateModelAt('y = 3.75b + 25', 100), 400);
  assert.equal(evaluateModelAt('y = 2x + 1', 3), 7);
  assert.equal(evaluateModelAt('y = 5', 3), 5);
  // Two input letters is not a function of one variable.
  assert.equal(evaluateModelAt('y = 2x + 3t', 1), null);
  // Which rules the model step accepts is not touched: the parser itself
  // still reads a bare y = … as a rule in x (tests/platform/modelStepBareY).
  assert.equal(parseFunctionModel('y=4800-20m'), null);
});

// The popcorn model (CW 1): quantities, f(b) = 3.75b + 25, then a table "using
// your function". The table must follow the function however it is named.
const popcorn = questionOf('m3l3-cw-1');
const gradePopcorn = (equation, cellOf) => {
  const { composed } = resolveComposedWorkflow(popcorn);
  const table = composed.workflow.find((stage) => stage.kind === 'tableInput');
  const { responseColumn, xValues } = workflowTableLayout(table);
  const responses = {
    quantities: { independent: 'boxes', dependent: 'sales' },
    equation,
    table: workflowTableArtifact({
      stage: table,
      cells: Object.fromEntries(xValues.map((x, row) => [`${row}:${responseColumn}`, cellOf(Number(x))])),
      isComplete: true,
      sourceModel: equation,
      content: composed.content,
    }),
  };
  const browser = gradeComposedWorkflowCheck(popcorn, composedWorkflowWork(responses));
  const server = gradeServerResponse({ question: popcorn, response: JSON.parse(JSON.stringify(browser.toolResponse)) });
  assert.equal(server.isCorrect, browser.isCorrect, `${equation}: the server and the screen agree`);
  return server;
};

for (const equation of ['y=3.75b+25', 'y = 25 + 3.75b', 'y = 3.75*b + 25', 'f(b)=3.75b+25']) {
  test(`popcorn: with "${equation}", a table that does not follow it is marked wrong, and one that does is right`, () => {
    const wrong = gradePopcorn(equation, () => '999');
    assert.equal(wrong.isCorrect, false, 'a table of 999s scores full marks');
    const tablePart = wrong.parts.find((part) => part.id === 'table');
    assert.notEqual(tablePart.graded, false, 'the table was not checked against the function');
    assert.equal(tablePart.isCorrect, false);
    assert.equal(gradePopcorn(equation, (b) => String(3.75 * b + 25)).isCorrect, true);
  });
}

// The hike model (CW 12): its graph is drawn from the student's own function.
test('hike: a correct y = 4800 − 20m builds its graph, as h(m) = 4800 − 20m does', () => {
  const hike = questionOf('m3l3-cw-12');
  const { workflow, content, grading } = readComposedQuestion(hike);
  const graph = workflow.find((stage) => stage.kind === 'functionGraph');
  assert.ok(graph, 'the hike model has a graph stage');
  for (const equation of ['y=4800-20m', 'h(m)=4800-20m']) {
    const responses = { equation };
    workflow.forEach((stage) => {
      if (stage.kind === 'quantityRoles') responses[stage.id] = { ...grading[stage.id] };
      if (stage.kind === 'tableInput') {
        const { responseColumn, xValues } = workflowTableLayout(stage);
        responses[stage.id] = workflowTableArtifact({
          stage,
          cells: Object.fromEntries(xValues.map((x, row) => [`${row}:${responseColumn}`, String(4800 - 20 * Number(x))])),
          isComplete: true,
          sourceModel: equation,
          content,
        });
      }
    });
    const resolved = resolveWorkflowGraphStages({ workflow, content, grading, responses: workflowStageWorkResponses(responses) }).get(graph.id);
    assert.equal(resolved?.status, 'ready', `${equation}: the graph could not be drawn (${resolved?.status})`);
  }
});
