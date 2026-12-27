/*
 * THE BALANCE BOARD'S WORK HISTORY, FOR THE DEMO SCHOOL'S SEED (preview only).
 *
 * On the working branch the board and the seed share these functions from
 * src/platform/algebra/committedWorkSteps.js. On main they are still inside
 * the board (src/StepByStepAlgebraCore.jsx: balancedStep and
 * pushCommittedEquation), and this preview changes nothing under src/, so the
 * seed reads this copy of them. Delete this file when that module reaches main.
 */
import { expressionToLatex } from '../../../src/algebraAstEngine.js';
import { MAX_WORK_STEPS } from '../../../src/algebraDraftState.js';

export const mathPart = (expression) => {
  try { return { latex: expressionToLatex(expression) }; } catch { return String(expression ?? ''); }
};
const partsText = (parts) => parts.map((part) => (typeof part === 'string' ? part : String(part.text ?? part.latex ?? ''))).join('');
export const describedStep = (kind, parts, after) => ({ kind, parts, description: partsText(parts), after });
const BALANCED_STEP_WORDS = {
  add: ['Added ', ' to both sides'],
  subtract: ['Subtracted ', ' from both sides'],
  multiply: ['Multiplied both sides by ', ''],
  divide: ['Divided both sides by ', ''],
};
export const balancedStep = (move, after) => {
  const [before, trailing] = BALANCED_STEP_WORDS[move.operation] || [`${move.operation} `, ' on both sides'];
  const operand = mathPart(move.operandExpression);
  return {
    ...describedStep('balanced-operation', [before, operand, trailing].filter((part) => part !== ''), after),
    description: `${before}${String(move.operandExpression).replace(/\s+/g, '')}${trailing}`,
  };
};

/**
 * The work history after a step is committed from `snapshot` (the equation
 * the step was made on): `current` with the step's entry added, or `current`
 * unchanged when the step carries no complete equation after it.
 */
export const appendCommittedWorkStep = (current, snapshot, step = null) => {
  const after = step?.after?.left && step?.after?.right ? { left: step.after.left, right: step.after.right } : null;
  if (!after) return current;
  return [...current, {
    kind: step.kind || 'step',
    description: step.description || 'Algebra step',
    parts: Array.isArray(step.parts) ? step.parts : [step.description || 'Algebra step'],
    before: { left: snapshot.left, right: snapshot.right },
    after,
  }].slice(-MAX_WORK_STEPS);
};
