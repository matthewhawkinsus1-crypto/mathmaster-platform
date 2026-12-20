// READ-ONLY PROBE (lane relation-square-root, job 2): the "All real numbers" verdict for every
// generated identity / non-identity, in ASCII and LaTeX, as JSON lines, so two runs (main, fixed)
// can be compared. Usage: node scripts/lane-probes/latexExponentVerdictChanges.mjs > out.jsonl
import '../lib/operatorLoadGuard.mjs';
import { relationMatchesOriginal } from '../../functions/shared/serverGrading/stepAlgebraEquivalence.mjs';
import { parseRelationSource } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import { latexExponentIdentities } from '../../tests/platform/helpers/latexExponentIdentities.mjs';
const v = (s) => { const o = parseRelationSource(s, 'x'); return relationMatchesOriginal({ original: o, final: { ...o, branches: [], connective: null, special: 'allReals' }, summary: { kind: 'special', special: 'allReals', solved: true } }); };
for (const item of latexExponentIdentities()) for (const form of ['ascii', 'latex']) console.log(JSON.stringify({ form, source: item[form], truth: item.identity, verdict: v(item[form]) }));
