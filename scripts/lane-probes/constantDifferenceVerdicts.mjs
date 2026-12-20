// READ-ONLY PROBE (lane relation-special-solutions): the server's verdict on "All real numbers"
// and on "No solution" for every constant-difference relation, ASCII and LaTeX, as JSON lines.
import '../lib/operatorLoadGuard.mjs';
import { relationMatchesOriginal } from '../../functions/shared/serverGrading/stepAlgebraEquivalence.mjs';
import { parseRelationSource } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import { constantDifferenceRelations } from '../../tests/platform/helpers/constantDifferenceRelations.mjs';
const verdict = (source, special) => {
  const original = parseRelationSource(source, 'x');
  const final = { ...original, branches: [], connective: null, special };
  return relationMatchesOriginal({ original, final, summary: { kind: 'special', special, solved: true } });
};
for (const item of constantDifferenceRelations()) for (const form of ['ascii', 'latex']) {
  console.log(JSON.stringify({ form, op: item.op, k: item.k, source: item[form], allRealsTruth: item.allReals,
    allReals: verdict(item[form], 'allReals'), noSolution: verdict(item[form], 'noSolution') }));
}
