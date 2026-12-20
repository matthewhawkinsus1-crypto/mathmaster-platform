// READ-ONLY PROBE (lane relation-special-solutions): server verdicts for relations whose answer is
// NOT a constant-difference special, before and after a change: finite solution sets (values),
// interval answers, and "All real numbers" / "No solution" where the difference is not constant.
// Each relation is judged with its RIGHT answer and with a WRONG one. JSON lines.
import '../lib/operatorLoadGuard.mjs';
import { relationMatchesOriginal } from '../../functions/shared/serverGrading/stepAlgebraEquivalence.mjs';
import { parseRelationSource } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
// The final relation is the answer as the workspace would hold it (parsed from its text); the
// summary is what relationSolutionSummary says of it.
const judge = (source, final, summary) => {
  const original = parseRelationSource(source, 'x');
  const finalState = typeof final === 'string' ? parseRelationSource(final, 'x') : { ...original, ...final };
  return relationMatchesOriginal({ original, final: finalState, summary });
};
const values = (vals) => ({ kind: 'values', values: [...vals].sort((a, b) => a - b), solved: true });
const special = (name) => [{ branches: [], connective: null, special: name }, { kind: 'special', special: name, solved: true }];
const interval = (min, max, minClosed, maxClosed) => ({ kind: 'intervals', intervals: [{ min, max, minClosed, maxClosed }], solved: true });
const intervalText = (min, max, minClosed, maxClosed) => (min === -Infinity ? `x ${maxClosed ? '<=' : '<'} ${max}`
  : max === Infinity ? `x ${minClosed ? '>=' : '>'} ${min}` : `${min} ${minClosed ? '<=' : '<'} x ${maxClosed ? '<=' : '<'} ${max}`);
const answer = (min, max, minClosed, maxClosed) => [intervalText(min, max, minClosed, maxClosed), interval(min, max, minClosed, maxClosed)];
const out = [];
const emit = (family, source, answer, verdict) => out.push({ family, source, answer, verdict });
for (const r1 of [-5, -3, -1, 0, 2, 4]) for (const r2 of [-4, -2, 1, 3, 5]) {
  const b = -(r1 + r2), c = r1 * r2;
  const src = `x^2${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}x` : ''}${c ? ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}` : ''} = 0`;
  emit('quadratic roots', src, 'right', judge(src, `x = ${r1} OR x = ${r2}`, values([r1, r2])));
  emit('quadratic roots', src, 'wrong', judge(src, `x = ${r1} OR x = ${r2 + 1}`, values([r1, r2 + 1])));
}
for (const a of [-3, -2, 2, 5]) for (const k of [-7, 0, 9]) for (const op of ['<', '<=', '>', '>=']) {
  const src = `${a}x + 1 ${op} ${k + 1}`;
  const edge = k / a;
  const up = (op === '>' || op === '>=') === (a > 0);
  const closed = op.includes('=');
  const right = up ? answer(edge, Infinity, closed, false) : answer(-Infinity, edge, false, closed);
  const wrong = up ? answer(-Infinity, edge, false, closed) : answer(edge, Infinity, closed, false);
  emit('linear inequality', src, 'right', judge(src, ...right));
  emit('linear inequality', src, 'wrong', judge(src, ...wrong));
}
for (const k of [1, 4, 9]) {
  const s = Math.sqrt(k);
  emit('quadratic inequality', `x^2 < ${k}`, 'right', judge(`x^2 < ${k}`, ...answer(-s, s, false, false)));
  emit('quadratic inequality', `x^2 < ${k}`, 'wrong', judge(`x^2 < ${k}`, ...answer(-s, s, true, true)));
}
for (const src of ['x^2 + 1 > 0', 'x^2 >= 0', '(x-3)^2 + 2 > 0', '2^x > 0', '|x| >= 0', 'x^2 + 4 = 0', 'x^2 < -1', '(x+1)^2 < 0']) {
  for (const name of ['allReals', 'noSolution']) { const [f, s] = special(name); emit('special, not constant', src, name, judge(src, f, s)); }
}
out.forEach((row) => console.log(JSON.stringify(row)));
