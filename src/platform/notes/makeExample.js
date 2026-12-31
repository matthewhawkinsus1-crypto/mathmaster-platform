import {
  exampleLine, exampleOnAssignment, hideInLine, MAX_EXAMPLE_BLANKS, storedExamples,
} from '../../../functions/shared/notesExamples.mjs';
import { replayStepAlgebra, stepAlgebraMovesFor } from '../supports/workedExample/stepAlgebraReplay.js';

/*
 * FINISH THE EXAMPLE, THE TEACHER'S SIDE (NOTES_EXAMPLES): an equation the
 * teacher types, worked out by the step maker the platform's own examples play
 * (stepAlgebraReplay.js), written as a note card's lines (notesExamples.mjs).
 * No line is written here that the step maker did not give. Loaded in
 * Pre-Flight only: no student's page carries it.
 */
export const EXAMPLE_REFUSAL = Object.freeze({
  EMPTY: 'empty', KIND: 'kind', ON_ASSIGNMENT: 'onAssignment',
});

// The step maker's LaTeX as a teacher writes it: "3x+3 = -9" → "3x + 3 = -9", "\frac{7}{2}" → "7/2".
const plainText = (latex) => latex
  .replace(/(-?)\\frac\{(-?\d+)\}\{(\d+)\}/g, '$1$2/$3')
  .split('=')
  .map((side) => side.replace(/\s+/g, '').replace(/(?<=[^+\-/])([+-])/g, ' $1 '))
  .join(' = ');

const SENTENCE = {
  add: (amount) => `Add ${amount} to both sides.`,
  subtract: (amount) => `Subtract ${amount} from both sides.`,
  multiply: (amount) => `Multiply both sides by ${amount}.`,
  divide: (amount) => `Divide both sides by ${amount}.`,
};

/** What is hidden until the teacher says otherwise: the first amount, then each new line, up to the most a card has. */
const withFirstBlanks = (lines) => {
  let left = MAX_EXAMPLE_BLANKS;
  return lines.map((line, index) => {
    const hide = left > 0 && (index === 1 || (index > 2 && index % 2 === 0) || (lines.length === 3 && index === 2));
    if (hide) left -= 1;
    return hide ? hideInLine(line, true) : line;
  });
};

/** { example: { lines } }, or { refused } with why: the teacher is told which kinds it takes. */
export const makeExample = (typed, assignment = null) => {
  const equation = String(typed ?? '').toLowerCase().replace(/[−–]/g, '-').replace(/[\s$]+/g, ' ').trim();
  if (!equation) return { refused: EXAMPLE_REFUSAL.EMPTY };
  try {
    const moves = stepAlgebraMovesFor({ equation });
    const replay = moves ? replayStepAlgebra({ equation, moves }) : null;
    if (!replay?.ok) return { refused: EXAMPLE_REFUSAL.KIND };
    const played = replay.steps.filter((step) => step.board.kind === 'move');
    const lines = [plainText(played[0].board.before), ...played.flatMap((step, index) => [SENTENCE[moves[index].op](plainText(String(moves[index].operand))), plainText(step.board.after)])];
    if (exampleOnAssignment(lines[0], assignment)) return { refused: EXAMPLE_REFUSAL.ON_ASSIGNMENT };
    // Like terms on one side (2x + 3x = 10) are played by the step maker without a line that adds them: not a whole example, so not taken.
    const [example] = storedExamples([{ lines: withFirstBlanks(lines) }]);
    return example ? { example } : { refused: EXAMPLE_REFUSAL.KIND };
  } catch {
    return { refused: EXAMPLE_REFUSAL.KIND };
  }
};

export const blanksIn = (example) => example.lines.filter((line) => exampleLine(line).hidden).length;

/** The example with one line's part hidden, or shown. */
export const withLineHidden = (example, at, hidden) => ({ lines: example.lines.map((line, index) => (index === at ? hideInLine(line, hidden) : line)) });
