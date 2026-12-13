/*
 * THE BALANCE BOARD'S WORK HISTORY: what each committed step did, in words
 * around classroom-notation math (never MathJS text), and the entry the
 * board keeps for it in its draft ("Steps the student took" in the Response
 * Inspector reads these entries back).
 *
 * The board (StepByStepAlgebraCore.jsx) writes every entry through these
 * functions. They live here, outside the component, so that anything else
 * that must produce exactly the board's entries reads the same definitions:
 * the demo school's seed (tests/browser/teacherWorkflow/demoSchoolSeed.js)
 * builds its student's history with them.
 */
import { expressionToLatex } from '../../algebraAstEngine.js';
import { MAX_WORK_STEPS } from '../../algebraDraftState.js';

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
