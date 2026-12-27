/*
 * SOLVER RACE DEPTH (SOLVER-RACE-DEPTH, the owner's Q63: Live Challenge's
 * borrowing from a neighbouring level stays; its cause, a level with too few
 * equations, is fixed).
 *
 * Literal equations dealt one equation per structure by key (letters only
 * rename), so a literal race left its level within 2 to 5 rounds; each
 * structure is now also dealt with one parameter a whole number 2..9. Linear
 * inequalities at Challenge gain a second structure (distribute, x on both
 * sides, divide by a negative: A.5B). Absolute-value equations and
 * inequalities are Algebra II in the repository's own TEKS mapping
 * (A2.6E, A2.6F, functions/shared/texasStandards.mjs), so no absolute-value
 * structure is added: their Challenge levels still deal one equation a race
 * and borrowing covers the rest.
 *
 * These tests prove:
 *   - every focus and level fills a 10- and a 20-round race from its own
 *     level, except the two absolute-value Challenge levels;
 *   - the unchanged literal grader credits every reasonable spelling of a
 *     numbered form and refuses a flipped sign or order, and the round
 *     screen agrees;
 *   - every dealt question of every structure (VERIFY_SEEDS per structure;
 *     the delivery ran 300, 14,700 questions) is issuable, credits its own
 *     answer, has an answer that satisfies the dealt relation, keeps every
 *     fraction in lowest terms, and has a worked solution that starts from
 *     the equation as dealt, whose every step holds at the answer, and whose
 *     last line is the answer.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { create, all } from 'mathjs';

import {
  DIFFICULTY_BANDS,
  SOLVER_RACE_CATALOG,
  SOLVER_RACE_FAMILIES,
  generateSolverRaceQuestion,
  planSolverRace,
  solverRaceEquationKey,
} from '../../functions/shared/solverRace.mjs';
import { buildPublicToolPayload, getPathToolContract } from '../../functions/shared/pathToolContracts.mjs';
import { gradeEquationWorkspace, equationWorkspaceWork } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { equationLatexOrText } from '../../functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs';
import { latexToExpression } from '../../functions/shared/algebra/latexToExpression.mjs';
import { issuedScreenQuestion } from './helpers/solverRaceBoards.mjs';

const math = create(all);
const contract = getPathToolContract('stepAlgebra');
const VERIFY_SEEDS = Number(process.env.SOLVER_RACE_VERIFY_SEEDS || 40);
const keyOf = (id) => id.replace(/^solverRace_[A-Za-z]+_/, '');
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));

// ---- Every level fills its races ---------------------------------------------------------

const THIN_BY_TEKS = new Set(['absoluteValueEquation/challenge', 'absoluteValueInequality/challenge']);

test('every focus and level fills 10- and 20-round races from its own level, except the two absolute-value Challenge levels', () => {
  const borrowed = [];
  for (const family of SOLVER_RACE_FAMILIES) {
    for (const band of DIFFICULTY_BANDS) {
      for (const roundCount of [10, 20]) {
        for (let seed = 0; seed < 60; seed += 1) {
          const race = planSolverRace({ roundCount, focus: family, difficulty: band, seed: `depth-${seed}` });
          const outside = race.findIndex((question) => question.difficultyBand !== band);
          if (outside >= 0 && !THIN_BY_TEKS.has(`${family}/${band}`)) borrowed.push(`${family}/${band}/${roundCount}/depth-${seed}: round ${outside + 1}`);
        }
      }
    }
  }
  assert.deepEqual(borrowed.slice(0, 10), [], `${borrowed.length} races borrowed`);
  // Mixed races: Foundation, Developing and Advanced fill from their level; Challenge borrows only for its absolute-value rounds.
  for (const band of ['foundation', 'developing', 'advanced']) {
    for (let seed = 0; seed < 40; seed += 1) {
      const race = planSolverRace({ roundCount: 20, focus: 'mixed', difficulty: band, seed: `depth-mixed-${seed}` });
      assert.ok(race.every((question) => question.difficultyBand === band), `mixed/${band}/depth-mixed-${seed}`);
    }
  }
  for (let seed = 0; seed < 40; seed += 1) {
    const race = planSolverRace({ roundCount: 20, focus: 'mixed', difficulty: 'challenge', seed: `depth-mixed-${seed}` });
    const outside = race.filter((question) => question.difficultyBand !== 'challenge');
    assert.ok(outside.every((question) => question.challengeFamily.startsWith('absoluteValue')), `mixed/challenge/depth-mixed-${seed}: only absolute-value rounds borrow`);
  }
});

test('each literal level and linear inequalities at Challenge can deal at least 20 distinct equations', () => {
  for (const [family, band] of [['literalEquation', 'foundation'], ['literalEquation', 'developing'], ['literalEquation', 'advanced'], ['literalEquation', 'challenge'], ['linearInequality', 'challenge']]) {
    const keys = new Set();
    for (const structure of SOLVER_RACE_CATALOG.filter((entry) => entry.challengeFamily === family && entry.difficultyBand === band)) {
      for (let index = 0; index < 1500; index += 1) keys.add(solverRaceEquationKey(generateSolverRaceQuestion(structure, `count-${index}`)));
    }
    assert.ok(keys.size >= 20, `${family}/${band}: ${keys.size}`);
  }
});

// ---- Literal numbered forms: the unchanged grader reads them ---------------------------------

const literal = (suffix) => SOLVER_RACE_CATALOG.find((entry) => entry.id === `solverRace_literalEquation_${suffix}`);
const numbered = (suffix, equation, solveFor, expected) => ({
  ...literal(suffix), equation, equationLatex: equation, solveFor, variable: solveFor,
  objective: { ...literal(suffix).objective, variable: solveFor }, expectedFinalRelation: expected,
});
const serverSays = (question, left, right) => contract.gradeStudentResponse(contract.buildPrivateGradingDefinition(question), { finalEquation: equationLatexOrText({ left, right }) }).isCorrect === true;
const screenSays = (question, left, right) => {
  const part = gradeEquationWorkspace(issuedScreenQuestion(question), equationWorkspaceWork({ equation: { left, right } })).parts.find((entry) => entry.id === 'algebra-objective');
  return Boolean(part?.isComplete && part?.isCorrect === true);
};
const SPELLINGS = [
  [numbered('two_step', 'y = 3*x + b', 'x', 'x = (y-b)/3'), 'x', ['(y - b) / 3', '(y-b)/3', 'y/3 - b/3', '(1/3) * (y - b)'], ['(b - y) / 3', '(y + b) / 3']],
  [numbered('two_step', 'y = a*x + 5', 'x', 'x = (y-5)/a'), 'x', ['(y - 5) / a', 'y/a - 5/a'], ['(5 - y) / a']],
  [numbered('grouped', 'y = 3*(x+b)', 'x', 'x = y/3-b'), 'x', ['y / 3 - b', '(y - 3*b) / 3'], ['b - y/3']],
  [numbered('invisible_negative', 'y = 9-x', 'x', 'x = 9-y'), 'x', ['9 - y', '-y + 9'], ['y - 9']],
  [numbered('negative_multi', 'y = b-4*x', 'x', 'x = (b-y)/4'), 'x', ['(b - y) / 4', 'b/4 - y/4'], ['(y - b) / 4']],
  [numbered('perimeter', 'P = 12+2*W', 'W', 'W = (P-12)/2'), 'W', ['(P - 12) / 2', '(P - 2*6) / 2', 'P/2 - 6'], ['(12 - P) / 2']],
  [numbered('subtract_a', 'y = x + 7', 'x', 'x = y-7'), 'x', ['y - 7', '-7 + y'], ['7 - y']],
  [numbered('add_a', 'y = x - 4', 'x', 'x = y+4'), 'x', ['y + 4', '4 + y'], ['y - 4']],
  [numbered('divide_a', 'y = 4*x', 'x', 'x = y/4'), 'x', ['y / 4', '(1/4) * y'], ['4 / y']],
  [numbered('multiply_a', 'y = x/3', 'x', 'x = 3*y'), 'x', ['3 * y', 'y * 3'], ['y / 3']],
  [numbered('fraction_group', 'y = (3*x-b)/c', 'x', 'x = (c*y+b)/3'), 'x', ['(c*y + b) / 3', '(y*c + b)/3', 'c*y/3 + b/3'], ['(c*y - b) / 3']],
  [numbered('fraction_group', 'y = (4*x-5)/c', 'x', 'x = (c*y+5)/4'), 'x', ['(c*y + 5) / 4', 'c*y/4 + 5/4'], ['(c*y - 5) / 4']],
];

test('a numbered literal form: every reasonable spelling credited by the server and the screen, a flipped sign or order refused', () => {
  const problems = [];
  for (const [question, variable, right, wrong] of SPELLINGS) {
    for (const spelling of right) {
      if (!serverSays(question, variable, spelling) || !screenSays(question, variable, spelling)) problems.push(`${question.equation}: ${variable} = ${spelling} refused`);
    }
    for (const spelling of wrong) {
      if (serverSays(question, variable, spelling) || screenSays(question, variable, spelling)) problems.push(`${question.equation}: ${variable} = ${spelling} credited`);
    }
  }
  assert.deepEqual(problems, []);
});

// ---- The verification run ----------------------------------------------------------------------

const asMath = (text) => latexToExpression(String(text))
  .replace(/\\le\b|≤/g, '<=').replace(/\\ge\b|≥/g, '>=')
  .replace(/\\text\{[^}]*\}/g, ' ')
  .replace(/\|([^|]+)\|/g, 'abs($1)');
// Literal LaTeX writes a product by juxtaposition (kn, cy): read each run of single letters as their product.
// A letter before a bracket is a product too (k(x + d)): literal formulas here have no functions.
const asLiteralMath = (text) => asMath(text).replace(/[A-Za-z]{2,}/g, (run) => run.split('').join('*')).replace(/([A-Za-z0-9)])\s*\(/g, '$1*(');
const RELATION = /(<=|>=|<|>|=)/;
const holds = (text, scope, read = asMath) => {
  const pieces = read(text).split(RELATION).map((piece) => piece.trim());
  const expressions = pieces.filter((_, index) => index % 2 === 0);
  const relations = pieces.filter((_, index) => index % 2 === 1);
  const values = expressions.map((expression) => math.evaluate(expression, scope));
  return relations.every((relation, index) => {
    const [a, b] = [values[index], values[index + 1]];
    return { '=': Math.abs(a - b) < 1e-7, '<': a < b - 1e-9, '<=': a <= b + 1e-9, '>': a > b + 1e-9, '>=': a >= b - 1e-9 }[relation];
  });
};
// The truth set of a relation (or an OR of relations, or a special answer) on a fine grid.
const truthAt = (text, variable, value) => {
  if (/^no solution$/i.test(text.trim())) return false;
  if (/^all real numbers$/i.test(text.trim())) return true;
  return text.split(/\s+OR\s+/).some((branch) => holds(branch, { [variable]: value }));
};
const GRID = Array.from({ length: 4 * 90 + 1 }, (_, index) => -90 + index / 2);
const sameTruthSet = (a, b, variable) => GRID.every((value) => truthAt(a, variable, value) === truthAt(b, variable, value));
const fractionsInLowestTerms = (text) => [...String(text).matchAll(/\\frac\{(-?\d+)\}\{(\d+)\}|(?<![\w.])(-?\d+)\/(\d+)(?![\w.])/g)]
  .every((match) => { const n = Number(match[1] ?? match[3]); const d = Number(match[2] ?? match[4]); return d > 1 && gcd(n, d) === 1; });
const stepRelations = (step) => [...String(step).matchAll(/\$([^$]+)\$/g)].map((match) => match[1]).filter((latex) => RELATION.test(asMath(latex)));

const verifyQuestion = (question) => {
  const problems = [];
  const where = `${keyOf(question.id)} ${question.equation}`;
  const payload = buildPublicToolPayload(question);
  if (!payload) return [`${where}: not issuable`];
  const variable = question.variable || 'x';
  const family = question.challengeFamily;
  const sent = ['linearEquation', 'literalEquation'].includes(family)
    ? { finalEquation: equationLatexOrText({ left: variable, right: question.expectedFinalRelation.split('=').slice(1).join('=').trim() }) }
    : { finalRelation: question.expectedFinalRelation };
  if (contract.gradeStudentResponse(contract.buildPrivateGradingDefinition(question), sent).isCorrect !== true) problems.push(`${where}: its own answer is not credited`);
  if (!fractionsInLowestTerms(question.equation)) problems.push(`${where}: a fraction not in lowest terms`);
  const review = question.solutionReview;
  if (!review?.reasoning?.length) return [...problems, `${where}: no worked solution`];
  const steps = review.reasoning;
  if (!steps[0].startsWith('Start with $')) problems.push(`${where}: the solution does not start from the equation`);
  if (!steps.every(fractionsInLowestTerms)) problems.push(`${where}: a step's fraction not in lowest terms`);
  if (family === 'literalEquation') {
    // The answer satisfies the dealt equation, and every step holds, for sampled values of the other letters.
    const answer = asLiteralMath(question.expectedFinalRelation.split('=')[1]);
    const holdsLiteral = (text, scope) => holds(text, scope, asLiteralMath);
    const letters = [...new Set(`${question.equation}`.match(/[A-Za-z]/g))].filter((letter) => letter !== variable);
    for (let sample = 0; sample < 4; sample += 1) {
      const scope = Object.fromEntries(letters.map((letter, index) => [letter, 2 + ((sample * 7 + index * 3) % 11)]));
      scope[variable] = math.evaluate(answer, scope);
      if (!holdsLiteral(question.equation, scope)) problems.push(`${where}: the answer does not satisfy the equation`);
      if (!holdsLiteral(steps[0].match(/\$([^$]+)\$/)[1], scope)) problems.push(`${where}: the start is not the dealt equation`);
      for (const relation of steps.flatMap(stepRelations)) if (!holdsLiteral(relation, scope)) problems.push(`${where}: a step does not hold: ${relation}`);
      const off = { ...scope, [variable]: scope[variable] + 1 };
      if (holdsLiteral(question.equation, off)) problems.push(`${where}: the equation also holds beside the answer`);
      const summary = review.answerSummary.replace(/\$/g, '');
      if (!holdsLiteral(summary.includes('=') ? summary : `${variable} = ${summary}`, scope)) problems.push(`${where}: the last line is not the answer`);
    }
    return problems;
  }
  // Numeric families: the dealt relation, its stated answer, the start and every step share one truth set.
  if (!sameTruthSet(question.equation.replace(/\bOR\b/g, ' OR '), question.expectedFinalRelation, variable)) problems.push(`${where}: the answer is not the dealt relation's solution set`);
  const start = steps[0].match(/\$([^$]+)\$/)?.[1];
  if (!start || !sameTruthSet(start, question.equation, variable)) problems.push(`${where}: the start is not the dealt equation`);
  for (const step of steps.slice(1)) {
    const relations = stepRelations(step);
    if (!relations.length) continue;
    const joined = relations.join(' OR ');
    if (!/\bor\b|split/i.test(step) && relations.length === 1 && !sameTruthSet(relations[0], question.equation, variable)) problems.push(`${where}: a step changes the solution set: ${relations[0]}`);
    if (/\bor\b|split/i.test(step) && !sameTruthSet(joined, question.equation, variable) && !/never|no number/i.test(step)) problems.push(`${where}: a split changes the solution set: ${joined}`);
  }
  const summary = review.answerSummary.split(/Check:/)[0].replace(/\$/g, '').replace(/\s+or\s+/gi, ' OR ').trim().replace(/\.$/, '');
  if (!sameTruthSet(summary, question.expectedFinalRelation, variable)) problems.push(`${where}: the last line is not the answer (${summary})`);
  return problems;
};

test(`every dealt question of every structure, ${VERIFY_SEEDS} seeds each: issuable, self-grading, its answer the dealt relation's, lowest terms, and its worked solution from the equation to the answer`, () => {
  const problems = [];
  let checked = 0;
  for (const structure of SOLVER_RACE_CATALOG) {
    for (let seed = 0; seed < VERIFY_SEEDS; seed += 1) {
      checked += 1;
      problems.push(...verifyQuestion(generateSolverRaceQuestion(structure, `verify-${seed}`)));
    }
  }
  assert.ok(checked >= SOLVER_RACE_CATALOG.length * VERIFY_SEEDS);
  assert.deepEqual([...new Set(problems)].slice(0, 12), [], `${problems.length} problems over ${checked} questions`);
});

test('the new Challenge inequality always flips to one ray, never all reals or the empty set', () => {
  const structure = SOLVER_RACE_CATALOG.find((entry) => entry.id === 'solverRace_linearInequality_distributed_flip');
  for (let seed = 0; seed < 400; seed += 1) {
    const question = generateSolverRaceQuestion(structure, `flip-${seed}`);
    const [, a, c] = question.equation.match(/^(\d+)\*\(.*?\)[+-]\d+ (?:<=|>=|<|>) (\d+)\*x/) || [];
    assert.ok(Number(c) > Number(a), `${question.equation}: x on both sides with the larger coefficient on the right`);
    assert.match(question.expectedFinalRelation, /^x (?:<=|>=|<|>) -?\d+$/, question.equation);
  }
});

/*
 * THE DEFAULT RAMP KEEPS ITS SHAPE (the lanes lead's ruling on the audit).
 * A focused ramp walks the family's catalogue, so a new structure would add
 * rounds at its band. Pinned here, per focus, at 10 and 20 rounds: the band
 * each round asks for, exactly as on #857's head 9c0d950c (read there with
 * the same walk), and the band each round is dealt. They are the same, except
 * where a level still runs out: the two absolute-value Challenge levels, whose
 * second Challenge round at 20 rounds borrows Advanced as on 9c0d950c. (On
 * 9c0d950c the 20-round literal ramp also borrowed, from round 5:
 * FFFFDDAAACDDAAAAAACA; with the numbered forms it is dealt as asked.)
 */
const RAMP_BANDS_ON_9C0D950C = {
  mixed: { 10: 'FFFFDDDAAC', 20: 'FFFFFFFFDDDDDDAAAAAC' },
  linearEquation: { 10: 'FFFDDAAACC', 20: 'FFFFFFDDDDAAAAAACCCC' },
  literalEquation: { 10: 'FFFFDDAAAC', 20: 'FFFFFFFFDDDDAAAAAACC' },
  linearInequality: { 10: 'FFFFDDAAAC', 20: 'FFFFFFFDDDDDDAAAAACC' },
  absoluteValueEquation: { 10: 'FFDDDDAAAC', 20: 'FFFFFDDDDDDDDAAAAACC' },
  absoluteValueInequality: { 10: 'FFDDDDAAAC', 20: 'FFFFFDDDDDDDDAAAAACC' },
};
const STILL_BORROWS = { absoluteValueEquation: { 20: 'FFFFFDDDDDDDDAAAAACA' }, absoluteValueInequality: { 20: 'FFFFFDDDDDDDDAAAAACA' } };

test('a ramp of 10 and of 20 rounds deals, for every focus, the band sequence it dealt on 9c0d950c; the new structure only inside Challenge rounds', () => {
  assert.deepEqual(Object.keys(RAMP_BANDS_ON_9C0D950C).sort(), ['mixed', ...SOLVER_RACE_FAMILIES].sort());
  const letters = (plan) => plan.map((question) => question.difficultyBand[0].toUpperCase()).join('');
  for (const [focus, byCount] of Object.entries(RAMP_BANDS_ON_9C0D950C)) {
    for (const count of [10, 20]) {
      const expected = STILL_BORROWS[focus]?.[count] || byCount[count];
      let flipRaces = 0;
      for (let seed = 0; seed < 60; seed += 1) {
        const plan = planSolverRace({ roundCount: count, focus, difficulty: 'ramp', seed: `ramp-${seed}` });
        assert.equal(letters(plan), expected, `${focus}, ${count} rounds, seed ${seed}`);
        const flips = plan.filter((question) => question.familyId === 'solverRace_linearInequality_distributed_flip');
        flips.forEach((question) => assert.equal(question.difficultyBand, 'challenge'));
        if (flips.length) flipRaces += 1;
      }
      // The new structure takes its turn in Challenge rounds; it adds none.
      if (focus === 'linearInequality') assert.ok(flipRaces >= 20, `${count} rounds: the new inequality dealt in ${flipRaces}/60 ramps`);
    }
  }
});
