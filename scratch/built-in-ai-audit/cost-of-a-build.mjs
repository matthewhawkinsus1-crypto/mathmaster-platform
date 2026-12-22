// AUDIT SCRIPT (docs/handoffs/lanes/built-in-ai-audit.md, section 5). Arithmetic only; calls no AI.
// What one request can cost at the platform's own planning figures. These are NOT a provider's price list.
import { LARGE_MODEL_MICROS, LESSON_DRAFT_LIMITS } from '../../functions/shared/aiLessonImportPolicy.mjs';
import { buildAssignmentCreatorRequest } from '../../src/components/teacher/assignmentCreatorPlan.js';
const dollars = (micros) => `$${(micros / 1e6).toFixed(2)}`;
for (const courseId of ['algebra1', 'algebra2', 'grade6']) {
  const characters = buildAssignmentCreatorRequest({ courseId, topic: 'Solving equations' }).length;
  const input = [4, 3].map((each) => Math.round(characters / each));
  const inCost = input.map((tokens) => tokens * LARGE_MODEL_MICROS.inputPerToken);
  const reserve = (Math.ceil(characters / 3) + LESSON_DRAFT_LIMITS.instructionTokens) * LARGE_MODEL_MICROS.inputPerToken + 30000 * LARGE_MODEL_MICROS.outputPerToken;
  console.log(courseId, characters, 'characters;', input.join(' to '), 'tokens in =', inCost.map(dollars).join(' to '), '; with 10,000 out', inCost.map((c) => dollars(c + 10000 * LARGE_MODEL_MICROS.outputPerToken)).join(' to '), '; the most it can cost', dollars(reserve), '; 50 a day', dollars(reserve * 50));
}
