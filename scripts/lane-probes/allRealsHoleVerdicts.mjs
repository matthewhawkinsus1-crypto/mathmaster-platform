// READ-ONLY PROBE (lane relation-special-solutions, commit B): the server's "All real numbers"
// verdict for identities with and without holes, and for the generated sets, as JSON lines.
import '../lib/operatorLoadGuard.mjs';
import { relationMatchesOriginal } from '../../functions/shared/serverGrading/stepAlgebraEquivalence.mjs';
import { parseRelationSource } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import { latexExponentIdentities } from '../../tests/platform/helpers/latexExponentIdentities.mjs';
import { constantDifferenceRelations } from '../../tests/platform/helpers/constantDifferenceRelations.mjs';
const verdict = (source) => {
  const original = parseRelationSource(source, 'x');
  return relationMatchesOriginal({ original, final: { ...original, branches: [], connective: null, special: 'allReals' }, summary: { kind: 'special', special: 'allReals', solved: true } });
};
const rows = [
  ...['x^(1/2) = sqrt(x)', 'x^(-1) = 1/x', 'x/x = 1', '\\frac{x+3}{x+3} = 1', '\\frac{2x}{x} = 2', '\\frac{1}{x}\\cdot x = 1', '\\frac{x}{x} > 0',
    'x^{-2} = \\frac{1}{x^{2}}', '(x^2-1)/(x-1) = x+1', '\\sqrt{x}^{2} = x', 'sqrt(x)*sqrt(x) = x', '(x-2)/(x-2) >= 1', 'log(x^2) = 2*log(abs(x))']
    .map((source) => ({ set: 'hole', source, truth: false })),
  ...['\\sqrt{x^{2}} = |x|', 'x^0 = 1', '|x| >= 0', 'x^2 >= 0', '2^x = 2^x', '10^(x^2) = 10^(x^2)', 'x^2 + 1 > 0', '\\frac{x^{2}+1}{x^{2}+1} = 1',
    'abs(x)^2 = x^2', '(x^2+4)/(x^2+4) = 1', 'sqrt(x^2+1) > 0', 'exp(x) > 0', '2^x > 0']
    .map((source) => ({ set: 'defined everywhere', source, truth: true })),
  ...latexExponentIdentities().flatMap((item) => ['ascii', 'latex'].map((form) => ({ set: 'identity set', source: item[form], truth: item.identity }))),
  ...constantDifferenceRelations().flatMap((item) => ['ascii', 'latex'].map((form) => ({ set: 'constant difference set', source: item[form], truth: item.allReals }))),
];
for (const row of rows) console.log(JSON.stringify({ ...row, verdict: verdict(row.source) }));
