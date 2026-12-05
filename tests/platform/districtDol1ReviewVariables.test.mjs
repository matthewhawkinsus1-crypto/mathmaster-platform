/*
 * ALGEBRA I · DISTRICT DOL #1 TECHNOLOGY GRAPH ANALYSIS REVIEW: A SITUATION THAT
 * ASKS FOR AN INEQUALITY NAMES ITS VARIABLES (content audit, 2026-12-05).
 *
 * A relationship-model question with a continuous domain or range asks the
 * student to "Describe a reasonable domain" in a box that reads "inequality".
 * The grader reads the key's letter, and accepts another letter only when it
 * is one the student was shown (workflowGrading.mjs matchesWithShownVariable:
 * x or y, or the names in an equation the student wrote). A situation without
 * a graph or an equation shows no letter at all, so the prompt has to name
 * one: the tank question did not, and `0 ≤ t ≤ 10` for its 10 minutes was
 * marked wrong while the worked solution read `0 ≤ x ≤ 10`.
 *
 * Every verdict here comes from the server grader, through the response the
 * browser sends.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { gradeComposedWorkflowCheck } from '../../functions/shared/serverGrading/questionGraders/composedWorkflow.mjs';
import { resolveComposedWorkflow } from '../../functions/shared/toolMath/workflow/composedWorkflowContract.mjs';

const FILE = fileURLToPath(new URL('../../teacher-import-jsons/algebra1-dol1/District_DOL1_Technology_Graph_Analysis_Review.json', import.meta.url));
const REVIEW = compileTeacherImport(readFileSync(FILE, 'utf8'));
const serverGrade = (question, responses) => gradeServerResponse({
  question,
  response: gradeComposedWorkflowCheck(question, { responses }).toolResponse,
});
const stageVerdict = (result, id) => result.parts.find((part) => part.id === id)?.isCorrect;

/** The letters a prompt defines: "Let x be …", "… and y be …". */
const lettersNamed = (prompt) => new Set([...String(prompt).matchAll(/\b([a-z])\s+(?:be|is|stands? for)\b/g)].map(([, letter]) => letter));

const INEQUALITY_STAGES = ['domainContinuous', 'rangeContinuous'];

test('every situation whose key is an inequality names the letter that inequality is written in', () => {
  const asked = REVIEW.questions.filter((question) => question.type === 'relationshipModel');
  assert.ok(asked.length >= 3, 'the review has its relationship-model situations');
  let checked = 0;
  for (const question of asked) {
    const { composed } = resolveComposedWorkflow(question);
    const named = lettersNamed(question.prompt);
    for (const stageId of INEQUALITY_STAGES) {
      const key = composed.grading[stageId];
      if (typeof key !== 'string') continue;
      checked += 1;
      const letters = new Set(key.match(/[a-z]/g));
      for (const letter of letters) {
        assert.ok(named.has(letter), `${question.questionId} grades ${stageId} as "${key}", but its prompt never says what ${letter} is: "${question.prompt}"`);
      }
    }
  }
  assert.ok(checked > 0, 'at least one situation asks for an inequality');
});

test('the tank: the domain and range in the letters the prompt names are right, and near misses are not', () => {
  const tank = REVIEW.questions.find((question) => question.prompt.startsWith('A tank fills steadily'));
  assert.ok(tank, 'the tank situation is in the review');
  // Worked out from the story: it fills for 10 minutes, from 0 to 60 gallons, steadily.
  const key = { continuity: 'continuous', domainContinuous: '0 ≤ x ≤ 10', rangeContinuous: '0 ≤ y ≤ 60' };
  assert.match(tank.prompt, /\bx\b[^.]*minutes/, 'x is the time');
  assert.match(tank.prompt, /\by\b[^.]*gallons/, 'y is the water');
  const right = serverGrade(tank, key);
  assert.equal(right.isCorrect, true, JSON.stringify(right.parts));
  assert.equal(serverGrade(tank, { ...key, domainContinuous: '10 >= x >= 0' }).isCorrect, true, 'the inequality read right to left');
  for (const [stage, wrong, why] of [
    ['domainContinuous', '0 < x ≤ 10', 'the start of filling is a time in the domain'],
    ['domainContinuous', '0 ≤ x ≤ 60', 'the gallons are not the minutes'],
    ['rangeContinuous', '0 ≤ y ≤ 10', 'the minutes are not the gallons'],
    ['domainContinuous', '{0, 1, 2, ..., 10}', 'time passes through every value in between'],
  ]) assert.equal(stageVerdict(serverGrade(tank, { ...key, [stage]: wrong }), stage), false, why);
  assert.equal(stageVerdict(serverGrade(tank, { ...key, continuity: 'discrete' }), 'continuity'), false, 'the tank fills steadily');
});
