// READ-ONLY PROBE (lane relation-square-root, job 2). "All real numbers" judged by the server's
// relationMatchesOriginal for an original authored in ASCII and in LaTeX (x^{2} -> x ^ (2)).
import '../lib/operatorLoadGuard.mjs';
import { relationMatchesOriginal } from '../../functions/shared/serverGrading/stepAlgebraEquivalence.mjs';
import { parseRelationSource } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
const allReals = { kind: 'special', special: 'allReals', solved: true };
const verdict = (source) => {
  const original = parseRelationSource(source, 'x');
  const final = { ...original, branches: [], connective: null, special: 'allReals' };
  return relationMatchesOriginal({ original, final, summary: allReals });
};
const rows = [
  ['(x+1)^2 = x^2+2x+1', '(x+1)^{2} = x^{2}+2x+1', true],
  ['(5/3)x^2 - (5/4)x^2 = (5/12)x^2', '\\frac{5}{3}x^{2} - \\frac{5}{4}x^{2} = \\frac{5}{12}x^{2}', true],
  ['(1/3)(x+1)^2 = (1/3)x^2 + (2/3)x + 1/3', '\\frac{1}{3}(x+1)^{2} = \\frac{1}{3}x^{2} + \\frac{2}{3}x + \\frac{1}{3}', true],
  ['x^2 = x^2+1', 'x^{2} = x^{2}+1', false],
  // Not polynomial equations: the far-probe scan judges them even in ASCII.
  ['(x+1)^2 >= x^2+2x+1', '(x+1)^{2} \\ge x^{2}+2x+1', true],
  ['(x+1)^2 <= x^2+2x+1', '(x+1)^{2} \\le x^{2}+2x+1', true],
  ['(x^2+1)/(x^2+1)*(x+1)^2 = x^2+2x+1', '\\frac{x^{2}+1}{x^{2}+1}(x+1)^{2} = x^{2}+2x+1', true],
  ['(x+3)^2 >= x^2+6x+9', '(x+3)^{2} \\ge x^{2}+6x+9', true],
  ['(x+1)^2 + 1 > x^2+2x+1', '(x+1)^{2} + 1 > x^{2}+2x+1', true],
].map(([ascii, latex, right]) => ({ ascii, right, asciiVerdict: verdict(ascii), latexVerdict: verdict(latex) }));
console.table(rows.map((r) => ({ ...r, asciiWrong: r.asciiVerdict !== r.right, latexWrong: r.latexVerdict !== r.right })));
