import { solverRaceSolutionReview } from './solverRaceSolutions.mjs';

export const SOLVER_RACE_FAMILIES = Object.freeze([
  'linearEquation', 'literalEquation', 'linearInequality', 'absoluteValueEquation', 'absoluteValueInequality',
]);

export const SOLVER_RACE_FOCUS = Object.freeze(['mixed', ...SOLVER_RACE_FAMILIES]);
export const DIFFICULTY_BANDS = Object.freeze(['foundation', 'developing', 'advanced', 'challenge']);
export const SOLVER_RACE_DIFFICULTIES = Object.freeze(['ramp', ...DIFFICULTY_BANDS]);

export const canonicalChallengeMode = (value) => value === 'solverRace' ? 'solverRace' : 'standard';
export const canonicalSolverRaceFocus = (value) => SOLVER_RACE_FOCUS.includes(value) ? value : 'mixed';
export const canonicalSolverRaceDifficulty = (value) => SOLVER_RACE_DIFFICULTIES.includes(value) ? value : 'ramp';

const q = (id, family, band, depth, equation, solveFor, expectedFinalRelation, operationTags, complexityTags = []) => ({
  id: `solverRace_${family}_${id}`,
  familyId: `solverRace_${family}_${id}`,
  type: 'stepAlgebra', pathToolId: 'stepAlgebra', active: true, courseId: 'algebra1',
  prompt: `Solve for ${solveFor} using the algebra workspace.`, equation, equationLatex: equation,
  variable: solveFor, solveFor, objective: { kind: 'isolate', variable: solveFor, simplifyRequired: false },
  workspaceDifficulty: band === 'foundation' ? 2 : 3,
  challengeFamily: family, difficultyBand: band, solutionDepth: depth,
  operationTags, complexityTags, expectedFinalRelation,
  solverGrader: family,
  // Done at isolation: the round grades only the final relation, so the
  // relation workspace asks for no graph or interval notation and no candidate
  // check (inequalityRepresentationPolicy.mjs); the public payload carries
  // both (pathToolContracts.mjs stepAlgebra.sanitizePublicQuestion).
  representSolution: false,
  verifyCandidates: false,
});

// These are instructional structures, not a question bank.  The concrete relation is a
// readable exemplar used by authoring/tests; every issued race round is instantiated by
// generateSolverRaceQuestion below from its server-owned seed.
export const SOLVER_RACE_CATALOG = Object.freeze([
  q('add','linearEquation','foundation',1,'x+7 = 12','x','x = 5',['subtract']),
  q('subtract','linearEquation','foundation',1,'x-4 = 9','x','x = 13',['add']),
  q('multiply','linearEquation','foundation',1,'3*x = 18','x','x = 6',['divide']),
  q('divide','linearEquation','foundation',1,'x/4 = 3','x','x = 12',['multiply'],['fractionCoefficient']),
  q('two_step','linearEquation','developing',2,'3*x+5 = 20','x','x = 5',['subtract','divide']),
  q('negative_coefficient','linearEquation','developing',2,'-2*x+3 = 13','x','x = -5',['subtract','divide'],['negativeCoefficient']),
  q('both_sides','linearEquation','developing',2,'5*x-4 = 2*x+11','x','x = 5',['subtract','add','divide'],['variablesBothSides']),
  q('signed_both_sides','linearEquation','advanced',3,'7-3*x = 2*x-8','x','x = 3',['subtract','add','divide'],['variablesBothSides','negativeCoefficient']),
  q('distribution','linearEquation','advanced',3,'3*(x-2)+4 = 19','x','x = 7',['distribute','subtract','divide'],['parentheses']),
  q('negative_distribution','linearEquation','advanced',3,'-2*(x+3)+5 = 11','x','x = -6',['distribute','subtract','divide'],['parentheses','negativeCoefficient']),
  q('fraction','linearEquation','advanced',3,'(x-3)/4+2 = 5','x','x = 15',['subtract','multiply'],['fractionCoefficient']),
  q('multi_operation','linearEquation','challenge',4,'4*(2*x-3)+5 = 3*x+18','x','x = 5',['distribute','subtract','add','divide'],['variablesBothSides','parentheses']),
  q('distributed_both_sides','linearEquation','challenge',4,'3*(x+4)-2 = 2*(x-1)+17','x','x = 5',['distribute','subtract','add'],['variablesBothSides','parentheses']),
  q('fraction_both_sides','linearEquation','challenge',4,'(x+5)/3 = (x-1)/2','x','x = 13',['multiply','subtract','add'],['variablesBothSides','fractionCoefficient']),

  q('subtract_a','literalEquation','foundation',1,'y = x + a','x','x = y - a',['subtract']),
  q('add_a','literalEquation','foundation',1,'y = x - a','x','x = y + a',['add']),
  q('divide_a','literalEquation','foundation',1,'y = a*x','x','x = y/a',['divide']),
  q('multiply_a','literalEquation','foundation',1,'y = x/a','x','x = a*y',['multiply'],['fractionCoefficient']),
  q('two_step','literalEquation','developing',2,'y = a*x + b','x','x = (y-b)/a',['subtract','divide']),
  q('grouped','literalEquation','developing',2,'y = a*(x+b)','x','x = y/a-b',['divide','subtract'],['parentheses']),
  q('invisible_negative','literalEquation','advanced',2,'y = b-x','x','x = b-y',['subtract','divide'],['negativeUnitCoefficient']),
  q('negative_multi','literalEquation','advanced',2,'y = b-a*x','x','x = (b-y)/a',['subtract','divide'],['negativeCoefficient']),
  q('perimeter','literalEquation','advanced',2,'P = 2*L+2*W','W','W = (P-2*L)/2',['subtract','divide'],['multipleParameters']),
  q('fraction_group','literalEquation','challenge',3,'y = (a*x-b)/c','x','x = (c*y+b)/a',['multiply','add','divide'],['fractionCoefficient','multipleParameters']),

  q('one_add','linearInequality','foundation',1,'x+4 < 9','x','x < 5',['subtract']),
  q('one_subtract','linearInequality','foundation',1,'x-3 >= 5','x','x >= 8',['add']),
  q('positive_coefficient','linearInequality','foundation',1,'3*x <= 18','x','x <= 6',['divide']),
  q('two_step','linearInequality','developing',2,'2*x+3 > 11','x','x > 4',['subtract','divide']),
  q('negative_flip','linearInequality','developing',2,'-3*x+2 <= 14','x','x >= -4',['subtract','divide'],['negativeDivisionFlip']),
  q('both_sides','linearInequality','advanced',2,'5*x-7 > 2*x+8','x','x > 5',['subtract','divide'],['variablesBothSides']),
  q('compound','linearInequality','advanced',2,'-3 < 2*x+1 <= 9','x','-2 < x <= 4',['subtract','divide'],['compoundRelation']),
  q('fraction_negative','linearInequality','challenge',3,'(2-x)/3 >= 4','x','x <= -10',['multiply','subtract'],['fractionCoefficient','negativeDivisionFlip']),
  q('distributed_flip','linearInequality','challenge',4,'2*(x-1)+3 >= 5*x-8','x','x <= 3',['distribute','subtract','divide'],['parentheses','variablesBothSides','negativeDivisionFlip']),

  q('basic','absoluteValueEquation','foundation',1,'|x| = 6','x','x = -6 OR x = 6',['split'],['absoluteValueSplit']),
  q('translated','absoluteValueEquation','foundation',2,'|x-3| = 5','x','x = -2 OR x = 8',['split','add'],['absoluteValueSplit']),
  q('inside_coefficient','absoluteValueEquation','developing',2,'|2*x+1| = 7','x','x = -4 OR x = 3',['split','subtract','divide'],['absoluteValueSplit']),
  q('outside_coefficient','absoluteValueEquation','developing',3,'3*|x-2| = 12','x','x = -2 OR x = 6',['divide','split','add'],['absoluteValueSplit']),
  q('isolate_first','absoluteValueEquation','developing',3,'2*|x+1|-4 = 8','x','x = -7 OR x = 5',['add','divide','split'],['absoluteValueSplit']),
  q('negative_inside','absoluteValueEquation','advanced',3,'|3-2*x| = 9','x','x = -3 OR x = 6',['split','subtract','divide'],['absoluteValueSplit','negativeCoefficient']),
  q('fraction','absoluteValueEquation','advanced',3,'|(x-1)/2| = 4','x','x = -7 OR x = 9',['split','multiply','add'],['absoluteValueSplit','fractionCoefficient']),
  q('no_solution','absoluteValueEquation','challenge',2,'2*|x+3|+1 = -5','x','no solution',['subtract','divide'],['noSolution']),

  q('and_open','absoluteValueInequality','foundation',2,'|x| < 5','x','-5 < x < 5',['split'],['andBranching','compoundRelation']),
  q('and_closed','absoluteValueInequality','foundation',2,'|x-2| <= 4','x','-2 <= x <= 6',['split','add'],['andBranching','compoundRelation']),
  q('or_open','absoluteValueInequality','developing',2,'|x+1| > 3','x','x < -4 OR x > 2',['split','subtract'],['orBranching','unboundedSolution']),
  q('or_closed','absoluteValueInequality','developing',2,'|2*x-1| >= 5','x','x <= -2 OR x >= 3',['split','add','divide'],['orBranching','unboundedSolution']),
  q('isolate_and','absoluteValueInequality','developing',3,'2*|x-3|+1 < 9','x','-1 < x < 7',['subtract','divide','split'],['andBranching','compoundRelation']),
  q('isolate_or','absoluteValueInequality','advanced',3,'3*|x+2|-4 >= 8','x','x <= -6 OR x >= 2',['add','divide','split'],['orBranching','unboundedSolution']),
  q('all_real','absoluteValueInequality','advanced',2,'|x-4| >= -2','x','all real numbers',['classify'],['allRealNumbers']),
  q('none','absoluteValueInequality','challenge',2,'|2*x+1| < -3','x','no solution',['classify'],['noSolution']),
]);

export const solverRaceCatalogCounts = () => Object.fromEntries(SOLVER_RACE_FAMILIES.map((family) => [
  family, SOLVER_RACE_CATALOG.filter((entry) => entry.challengeFamily === family).length,
]));

export const solverRaceFamilyPlan = (roundCount, focus = 'mixed') => {
  const count = Math.max(3, Math.min(20, Math.round(Number(roundCount) || 10)));
  const selected = canonicalSolverRaceFocus(focus);
  if (selected !== 'mixed') return Array(count).fill(selected);
  // Contiguous allocation preserves instructional family order, including for
  // short races, while largest remainders keep the distribution balanced.
  const weights = [1, 1, 1, 1, 1];
  const raw = weights.map((weight) => count * weight / weights.length);
  const allocations = raw.map(Math.floor);
  while (allocations.reduce((a, b) => a + b, 0) < count) {
    const index = raw.map((value, i) => value - allocations[i]).reduce((best, value, i, all) => value > all[best] ? i : best, 0);
    allocations[index] += 1;
  }
  return SOLVER_RACE_FAMILIES.flatMap((family, index) => Array(allocations[index]).fill(family));
};

export const difficultyPlan = (roundCount) => Array.from({ length: roundCount }, (_, index) => {
  const progress = (index + 1) / roundCount;
  if (progress <= .4) return 'foundation';
  if (progress <= .7) return 'developing';
  if (progress < 1) return 'advanced';
  return 'challenge';
});

const hash = (value) => [...String(value)].reduce((total, char) => ((total * 33) ^ char.charCodeAt(0)) >>> 0, 5381);
export const seededSolverRaceIndex = (seed, length) => length > 0 ? hash(seed) % length : 0;

/* Retired in favour of construct-from-solution generation.  Keep generation in this
 * server-shared module so issue, reconnect, grading, dry-run and replay cannot disagree. */
const seededDraw = (seedKey) => {
  let state = hash(seedKey) || 0x9e3779b9;
  const next = () => {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return state >>> 0;
  };
  const int = (low, high) => low + (next() % (high - low + 1));
  const pick = (values) => values[next() % values.length];
  const signed = (magnitudeLow = 1, magnitudeHigh = 9) => pick([-1, 1]) * int(magnitudeLow, magnitudeHigh);
  return { int, pick, signed };
};

const add = (left, value) => `${left}${value < 0 ? '' : '+'}${value}`;
/*
 * A coefficient as a student writes it (SOLVER-RACE-VARIETY): never `1*x` or
 * `1*|x+9|`, just the term. `times(3, 'x')` is `3*x`; `times(1, '(x+5)')` is
 * `(x+5)`.
 */
const times = (coefficient, term) => (coefficient === 1 ? term : coefficient === -1 ? `-${term}` : `${coefficient}*${term}`);
const gcdOf = (a, b) => (b === 0 ? Math.abs(a) : gcdOf(b, a % b));
/*
 * A number written as it would be in an answer: a whole number, or a fraction
 * in lowest terms (sign in front). Never the right side's own divisor copied
 * from the left (`x/6 = 9/6` gives the answer away: x = 9).
 */
const lowestTerms = (numerator, denominator) => {
  const divisor = gcdOf(numerator, denominator) || 1;
  const n = numerator / divisor;
  const d = denominator / divisor;
  if (d === 1 || d === -1) return `${n * d}`;
  return `${(n < 0) !== (d < 0) ? '-' : ''}${Math.abs(n)}/${Math.abs(d)}`;
};
const subCenter = (variable, center) => center < 0 ? `${variable}+${-center}` : `${variable}-${center}`;
const relation = (variable, operator, value) => `${variable} ${operator} ${value}`;
const reverseInequality = (operator) => ({ '<': '>', '<=': '>=', '>': '<', '>=': '<=' })[operator];

/*
 * LITERAL EQUATIONS WITH A NUMBER (SOLVER-RACE-DEPTH, the owner's Q63). By key
 * a literal structure is one equation (its letters are only renamed), so a
 * literal race ran out within 2 to 5 rounds and left its level. Each structure
 * is now also dealt with one parameter a whole number 2..9 (never 0 or 1):
 * still a formula solved for x with the other letters treated as numbers
 * (A.12E), y always kept, at most two letters besides x below Advanced (one
 * Challenge form has two numbers and two letters). The
 * literal grader reads these unchanged (the lane's probe: every equivalent
 * spelling credited, a flipped sign or order refused).
 *   [equation, answer, the numbered letter] for a drawn n, in the catalogue's letters.
 */
const LITERAL_NUMBERED = Object.freeze({
  subtract_a: [(n) => [`y = x + ${n}`, `x = y - ${n}`, { a: n }]],
  add_a: [(n) => [`y = x - ${n}`, `x = y + ${n}`, { a: n }]],
  divide_a: [(n) => [`y = ${n}*x`, `x = y/${n}`, { a: n }]],
  multiply_a: [(n) => [`y = x/${n}`, `x = ${n}*y`, { a: n }]],
  two_step: [(n) => [`y = ${n}*x + b`, `x = (y-b)/${n}`, { a: n }], (n) => [`y = a*x + ${n}`, `x = (y-${n})/a`, { b: n }]],
  grouped: [(n) => [`y = ${n}*(x+b)`, `x = y/${n}-b`, { a: n }], (n) => [`y = a*(x+${n})`, `x = y/a-${n}`, { b: n }]],
  invisible_negative: [(n) => [`y = ${n}-x`, `x = ${n}-y`, { b: n }]],
  negative_multi: [(n) => [`y = b-${n}*x`, `x = (b-y)/${n}`, { a: n }], (n) => [`y = ${n}-a*x`, `x = (${n}-y)/a`, { b: n }]],
  // L given as a number: the perimeter's known side, folded (P = 12 + 2W).
  perimeter: [(n) => [`P = ${2 * n}+2*W`, `W = (P-${2 * n})/2`, { L: n }]],
  fraction_group: [
    (n) => [`y = (${n}*x-b)/c`, `x = (c*y+b)/${n}`, { a: n }],
    (n) => [`y = (a*x-${n})/c`, `x = (c*y+${n})/a`, { b: n }],
    (n) => [`y = (a*x-b)/${n}`, `x = (${n}*y+b)/a`, { c: n }],
    // Challenge only: two numbers, two letters still (y and c).
    (n, m) => [`y = (${n}*x-${m})/c`, `x = (c*y+${m})/${n}`, { a: n, b: m }],
  ],
});

const renameLiteral = (question, draw) => {
  const sets = [
    { x: 'n', y: 'q', a: 'k', b: 'd', c: 'm', P: 'T', L: 'r', W: 's' },
    { x: 'u', y: 'v', a: 'p', b: 'h', c: 'j', P: 'C', L: 'd', W: 'w' },
    { x: 'z', y: 't', a: 'g', b: 'r', c: 'f', P: 'K', L: 'm', W: 'n' },
  ];
  const names = draw.pick(sets);
  const rename = (value) => String(value).replace(/[A-Za-z]+/g, (token) => names[token] || token);
  const solveFor = names[question.solveFor] || question.solveFor;
  const key = question.id.replace(`solverRace_${question.challengeFamily}_`, '');
  // The letter form, or one of the structure's numbered forms, each equally likely.
  const forms = LITERAL_NUMBERED[key] || [];
  const form = draw.int(0, forms.length);
  const [equation, expected, numbers] = form === 0
    ? [question.equation, question.expectedFinalRelation, {}]
    : forms[form - 1](draw.int(2, 9), draw.int(2, 9));
  return {
    ...question,
    solutionReview: solverRaceSolutionReview({ family: 'literalEquation', key, names, numbers }), equation: rename(equation), equationLatex: rename(equation),
    expectedFinalRelation: rename(expected), solveFor, variable: solveFor,
    prompt: `Solve for ${solveFor} using the algebra workspace.`,
    objective: { ...question.objective, variable: solveFor },
  };
};

/** Deterministically instantiate one authored structure from a server-owned seed. */
export const generateSolverRaceQuestion = (structure, seedKey) => {
  const draw = seededDraw(`${seedKey}|procedural-v1`);
  const key = structure.id.replace(`solverRace_${structure.challengeFamily}_`, '');
  if (structure.challengeFamily === 'literalEquation') return renameLiteral(structure, draw);

  // Every structure draws its solution here; Foundation divide alone redraws it
  // from its divisor and quotient below.
  let x = draw.signed(2, 12);
  let equation;
  let expectedFinalRelation;
  // The draw's own numbers, for the worked solution (solverRaceSolutions.mjs).
  let params = { x };
  const solved = () => { expectedFinalRelation = `x = ${x}`; };

  if (structure.challengeFamily === 'linearEquation') {
    solved();
    if (key === 'add') { const c = draw.int(2, 12); equation = `x+${c} = ${x + c}`; params = { x, c }; }
    if (key === 'subtract') { const c = draw.int(2, 12); equation = `x-${c} = ${x - c}`; params = { x, c: -c }; }
    if (key === 'multiply') { const a = draw.int(2, 9); equation = `${a}*x = ${a * x}`; params = { x, a }; }
    if (key === 'divide') {
      // A Foundation one-step with a whole-number right side: the divisor and
      // the quotient are drawn, x = d·k (the integrator's ruling of 20 Dec).
      // Never x over the divisor (x/6 = 9/6 reads off x = 9), never a new
      // fraction step, and never ±1, where x is the divisor printed on the left.
      const d = draw.int(2, 9), k = draw.signed(2, 9);
      x = d * k;
      solved();
      equation = `x/${d} = ${k}`;
      params = { x, d };
    }
    if (key === 'two_step') { const a = draw.int(2, 8), b = draw.signed(2, 10); equation = `${add(`${a}*x`, b)} = ${a * x + b}`; params = { x, a, b }; }
    if (key === 'negative_coefficient') { const a = -draw.int(2, 8), b = draw.signed(2, 10); equation = `${add(`${a}*x`, b)} = ${a * x + b}`; params = { x, a, b }; }
    if (key === 'both_sides') {
      const b = draw.int(1, 5), a = b + draw.int(2, 6), c = draw.signed(2, 12), d = (a - b) * x + c;
      equation = `${add(`${a}*x`, c)} = ${add(times(b, 'x'), d)}`;
      params = { x, a, b, c, d };
    }
    if (key === 'signed_both_sides') {
      // Preserve the authored challenge: a visible negative variable term on
      // one side and a positive variable term on the other. Neither side may
      // collapse to 0*x, and the coefficients can never cancel each other.
      const a = -draw.int(2, 7), b = draw.int(1, 5), c = draw.signed(2, 12), d = (a - b) * x + c;
      equation = `${add(`${a}*x`, c)} = ${add(times(b, 'x'), d)}`;
      params = { x, a, b, c, d };
    }
    if (key === 'distribution' || key === 'negative_distribution') {
      const a = (key === 'negative_distribution' ? -1 : 1) * draw.int(2, 6), h = draw.signed(2, 7), b = draw.signed(2, 9);
      equation = `${add(`${a}*(${subCenter('x', h)})`, b)} = ${a * (x - h) + b}`;
      params = { x, a, h, b };
    }
    if (key === 'fraction') {
      const h = draw.signed(1, 7), d = draw.int(2, 7), b = draw.signed(1, 6);
      // One number on the right, never the left side's pattern copied
      // ((x-1)/5-1 = 3/5-1 reads off x - 1 = 3).
      equation = `(${subCenter('x', h)})/${d}${b < 0 ? '' : '+'}${b} = ${lowestTerms(x - h + b * d, d)}`;
      params = { x, h, d, b };
    }
    if (key === 'multi_operation') {
      const outer = draw.int(2, 5), inner = draw.int(2, 4), h = draw.signed(1, 6), b = draw.signed(1, 7);
      let right = draw.int(1, 5);
      // If the distributed coefficient equals the right-side coefficient, the
      // constructed equation becomes an identity instead of having one solution.
      if (right === outer * inner) right = right === 5 ? 1 : right + 1;
      const constant = outer * (inner * x - h) + b - right * x;
      equation = `${add(`${outer}*(${add(`${inner}*x`, -h)})`, b)} = ${add(times(right, 'x'), constant)}`;
      params = { x, outer, inner, h, b, right, constant };
    }
    if (key === 'distributed_both_sides') {
      const a = draw.int(3, 6), b = draw.int(1, a - 1), h = draw.signed(1, 5), k = draw.signed(1, 5), c = draw.signed(1, 6);
      const d = a * (x + h) + c - b * (x + k);
      equation = `${add(`${a}*(x${h < 0 ? '' : '+'}${h})`, c)} = ${add(times(b, `(x${k < 0 ? '' : '+'}${k})`), d)}`;
      params = { x, a, b, h, k, c, d };
    }
    if (key === 'fraction_both_sides') {
      const p = draw.int(2, 6);
      let q = draw.int(2, 6);
      // Equal denominators with matching offsets reduce to an identity. Force
      // distinct denominators before constructing the second numerator.
      if (q === p) q = p === 6 ? 5 : p + 1;
      const h = draw.signed(1, 7);
      const k = q * (x + h) / p - x;
      if (Number.isInteger(k)) {
        equation = `(x${h < 0 ? '' : '+'}${h})/${p} = (x${k < 0 ? '' : '+'}${k})/${q}`;
        params = { x, h, p, m: 1, k2: k, q };
      } else {
        const qq = p + 1; const kk = qq * (x + h) - p * x;
        equation = `(x${h < 0 ? '' : '+'}${h})/${p} = (${p}*x${kk < 0 ? '' : '+'}${kk})/${p * qq}`;
        params = { x, h, p, m: p, k2: kk, q: p * qq };
      }
    }
  }

  if (structure.challengeFamily === 'linearInequality') {
    const op = draw.pick(['<', '<=', '>', '>=']);
    if (key === 'one_add' || key === 'one_subtract') { const c = draw.int(2, 10) * (key === 'one_add' ? 1 : -1); equation = `${add('x', c)} ${op} ${x + c}`; expectedFinalRelation = relation('x', op, x); params = { x, c, op }; }
    if (key === 'positive_coefficient' || key === 'two_step') {
      const a = draw.int(2, 7), b = key === 'two_step' ? draw.signed(2, 9) : 0;
      // One step: no "+0" on the left (the structure is a·x op c).
      equation = `${b === 0 ? `${a}*x` : add(`${a}*x`, b)} ${op} ${a * x + b}`;
      expectedFinalRelation = relation('x', op, x);
      params = { x, a, b, op };
    }
    if (key === 'negative_flip') { const a = -draw.int(2, 7), b = draw.signed(1, 9); equation = `${add(`${a}*x`, b)} ${op} ${a * x + b}`; expectedFinalRelation = relation('x', reverseInequality(op), x); params = { x, a, b, op }; }
    if (key === 'both_sides') { const b = draw.int(1, 5), a = b + draw.int(2, 6), c = draw.signed(1, 8), d = (a - b) * x + c; equation = `${add(`${a}*x`, c)} ${op} ${add(times(b, 'x'), d)}`; expectedFinalRelation = relation('x', op, x); params = { x, a, b, c, d, op }; }
    if (key === 'compound') { const low = x - draw.int(2, 7), high = x + draw.int(2, 7), a = draw.int(2, 5), b = draw.signed(1, 6); equation = `${a * low + b} < ${add(`${a}*x`, b)} <= ${a * high + b}`; expectedFinalRelation = `${low} < x <= ${high}`; params = { x, low, high, a, b }; }
    if (key === 'distributed_flip') {
      // a(x - h) + b op c·x + d with c > a: distribute, gather x on one side and
      // divide by a - c < 0, so the sign flips. Built from x and the numbers, the
      // coefficients can never cancel (c > a), and d is whatever keeps x the
      // boundary: one ray, never all reals or the empty set.
      const a = draw.int(2, 5), c = a + draw.int(1, 4), h = draw.signed(1, 6), b = draw.signed(1, 8);
      const d = a * (x - h) + b - c * x;
      equation = `${add(`${a}*(${subCenter('x', h)})`, b)} ${op} ${d === 0 ? `${c}*x` : add(`${c}*x`, d)}`;
      expectedFinalRelation = relation('x', reverseInequality(op), x);
      params = { x, a, b, c, d, h, op };
    }
    if (key === 'fraction_negative') {
      const d = draw.int(2, 6), rhs = draw.signed(2, 8), c = x + d * rhs;
      // Construct from an integer right-hand side so students never receive a
      // binary floating-point tail such as 1.3333333333333333.
      equation = `(${c}-x)/${d} >= ${rhs}`;
      expectedFinalRelation = `x <= ${x}`;
      params = { x, c, d, rhs };
    }
  }

  if (structure.challengeFamily === 'absoluteValueEquation' || structure.challengeFamily === 'absoluteValueInequality') {
    // The catalog's basic absolute-value equation and open AND inequality are
    // centered at zero. Other structures intentionally translate the center.
    const center = ['basic', 'and_open'].includes(key) ? 0 : draw.signed(1, 9);
    const radius = draw.int(2, 9), inner = draw.int(2, 5);
    params = { center, radius, inner };
    const innerText = `${inner}*x${-inner * center < 0 ? '' : '+'}${-inner * center}`;
    const endpoints = [`${center - radius}`, `${center + radius}`];
    const absolute = key === 'basic' || key === 'and_open' ? '|x|' : `|${key === 'negative_inside' ? `${inner * center}-${inner}*x` : (['inside_coefficient', 'or_closed', 'none'].includes(key) ? innerText : subCenter('x', center))}|`;
    if (structure.challengeFamily === 'absoluteValueEquation') {
      if (key === 'no_solution') {
        const outside = draw.int(1, 4), shift = draw.int(1, 5), target = draw.int(1, 8);
        equation = `${times(outside, `|${subCenter('x', center)}|`)}+${shift} = -${target}`;
        expectedFinalRelation = 'no solution';
        params = { ...params, outside, shift, target };
      }
      else {
        const effectiveRadius = ['inside_coefficient', 'negative_inside'].includes(key) ? inner * radius : radius;
        if (key === 'outside_coefficient') { const outside = draw.int(2, 5); equation = `${outside}*${absolute} = ${outside * radius}`; params = { ...params, outside }; }
        else if (key === 'isolate_first') { const outside = draw.int(2, 5), shift = draw.signed(1, 6); equation = `${add(`${outside}*${absolute}`, shift)} = ${outside * radius + shift}`; params = { ...params, outside, shift }; }
        else if (key === 'fraction') equation = `|(${subCenter('x', center)})/${inner}| = ${lowestTerms(radius, inner)}`;
        else equation = `${absolute} = ${effectiveRadius}`;
        expectedFinalRelation = `x = ${endpoints[0]} OR x = ${endpoints[1]}`;
      }
    } else {
      if (key === 'all_real') { const target = draw.int(1, 8); equation = `${absolute} >= -${target}`; expectedFinalRelation = 'all real numbers'; params = { ...params, target }; }
      else if (key === 'none') { const target = draw.int(1, 8); equation = `${absolute} < -${target}`; expectedFinalRelation = 'no solution'; params = { ...params, target }; }
      else {
        const isAnd = ['and_open', 'and_closed', 'isolate_and'].includes(key);
        const op = isAnd ? (key === 'and_closed' ? '<=' : '<') : (key === 'or_closed' || key === 'isolate_or' ? '>=' : '>');
        const effectiveRadius = key === 'or_closed' ? inner * radius : radius;
        if (key === 'isolate_and' || key === 'isolate_or') { const outside = draw.int(2, 5), shift = draw.signed(1, 6); equation = `${add(`${outside}*${absolute}`, shift)} ${op} ${outside * radius + shift}`; params = { ...params, outside, shift }; }
        else equation = `${absolute} ${op} ${effectiveRadius}`;
        const leftOp = isAnd ? op : reverseInequality(op);
        expectedFinalRelation = isAnd ? `${endpoints[0]} ${leftOp} x ${op} ${endpoints[1]}` : `x ${leftOp} ${endpoints[0]} OR x ${op} ${endpoints[1]}`;
      }
    }
  }
  if (!equation || !expectedFinalRelation) throw new Error(`Unsupported Solver Race structure: ${structure.id}`);
  const solutionReview = solverRaceSolutionReview({ family: structure.challengeFamily, key, params });
  return { ...structure, equation, equationLatex: equation, expectedFinalRelation, solutionReview };
};

/*
 * ONE EQUATION, ONE ROUND (coordinator review of #464, B1). Each round's
 * worked solution is published when it closes, so a match must never ask the
 * same equation twice: the earlier solution would answer the later round.
 * Equations are compared by structure — spacing dropped, letters renamed in
 * order of first appearance (the solved-for letter marked) — so "q = k*n + d"
 * and "v = p*u + h" are the same question.
 */
export const solverRaceEquationKey = (question) => {
  const equation = String(question?.equation ?? '').replace(/\s+/g, '');
  if (!equation) return null;
  // The letter solved for keeps its role: y = x - a and y = b - x differ.
  const names = new Map([[String(question?.solveFor || question?.variable || 'x'), 's']]);
  const canonical = equation.replace(/[A-Za-z]+/g, (token) => {
    if (!names.has(token)) names.set(token, `v${names.size}`);
    return names.get(token);
  });
  return `${question?.challengeFamily || ''}|${canonical}`;
};

/*
 * THE SAME ANSWER (re-check of #464, B1). Two different equations of one
 * family can share a solution set: "4*|x-4|+6 = 22" and "|16-4*x| = 16" both
 * end at x = 0 OR x = 8, so the first round's published steps would answer
 * the second. Outside literal equations (whose answer is fixed by the
 * structure, already keyed above), a round is also keyed on its family and
 * its final relation, the parts of an OR in a fixed order.
 */
export const solverRaceAnswerKey = (question) => {
  const family = String(question?.challengeFamily || '');
  const relation = String(question?.expectedFinalRelation ?? '').replace(/\s+/g, '');
  if (!relation || family === 'literalEquation') return null;
  return `${family}|answer|${relation.split(/OR/i).sort().join('OR')}`;
};

/** Every key a round claims: its equation, and its answer where that is not fixed by the structure. */
export const solverRaceQuestionKeys = (question) => [solverRaceEquationKey(question), solverRaceAnswerKey(question)].filter(Boolean);

const DISTINCT_RESEEDS = 24;

const bandDistance = (entry, structure) => Math.abs(
  DIFFICULTY_BANDS.indexOf(entry.difficultyBand) - DIFFICULTY_BANDS.indexOf(structure.difficultyBand),
);

/** The family's structures nearest in difficulty first (catalog order within a band). */
const nearestBandFirst = (entries, structure) => entries
  .map((entry, index) => ({ entry, index, distance: bandDistance(entry, structure) }))
  .sort((a, b) => a.distance - b.distance || a.index - b.index)
  .map(({ entry }) => entry);

/**
 * A round that claims no key in `usedKeys` (solverRaceQuestionKeys): the
 * structure re-seeded first (new numbers), then the family's other structures,
 * nearest difficulty band first. Returns the question, or the first draw when
 * every option collides (the reveal then holds the earlier solution —
 * liveChallengeSolutionReveal.mjs `questionKeys`); then never the equation of
 * `previous` (the round before, and the one after on a swap; one question or a
 * list), so one student is never asked the same one twice in a row.
 */
export const generateDistinctSolverRaceQuestion = ({ structure, seedKey, usedKeys = new Set(), previous = null }) => {
  const isNew = (question) => !solverRaceQuestionKeys(question).some((key) => usedKeys.has(key));
  const first = generateSolverRaceQuestion(structure, seedKey);
  if (isNew(first)) return first;
  const tried = [first];
  for (let attempt = 1; attempt <= DISTINCT_RESEEDS; attempt += 1) {
    const candidate = generateSolverRaceQuestion(structure, `${seedKey}|distinct-${attempt}`);
    if (isNew(candidate)) return candidate;
    tried.push(candidate);
  }
  const family = SOLVER_RACE_CATALOG.filter((entry) => entry.challengeFamily === structure.challengeFamily && entry.id !== structure.id);
  // Within a band, the structure of the round before (and after, on a swap)
  // goes last, so a fallback does not deal the same kind of equation twice in
  // a row; the nearest band still comes first.
  const neighbourStructures = new Set([previous].flat().filter(Boolean).map((question) => question.familyId));
  const alternatives = nearestBandFirst(family, structure)
    .map((entry, order) => ({ entry, order, distance: bandDistance(entry, structure), last: neighbourStructures.has(entry.id) ? 1 : 0 }))
    .sort((a, b) => a.distance - b.distance || a.last - b.last || a.order - b.order)
    .map(({ entry }) => entry);
  for (const alternative of alternatives) {
    // A structure of the same band is re-drawn as often as the planned one
    // (its answers run out in a long race before its equations do); another
    // band, as before, a few times.
    const attempts = bandDistance(alternative, structure) === 0 ? DISTINCT_RESEEDS : 3;
    for (let attempt = 0; attempt <= attempts; attempt += 1) {
      const candidate = generateSolverRaceQuestion(alternative, `${seedKey}|alternative-${alternative.id}-${attempt}`);
      if (isNew(candidate)) return candidate;
      tried.push(candidate);
    }
  }
  // Every option repeats something this match has asked (a long literal-
  // equation race has only ten structures). Repeating an earlier round is
  // the lesser fault; asking the round just played again is never allowed:
  // the first draw that is not the previous round's equation.
  const neighbours = new Set([previous].flat().filter(Boolean).map(solverRaceEquationKey));
  return tried.find((candidate) => !neighbours.has(solverRaceEquationKey(candidate))) || first;
};

const compressedSequence = (pool, count) => Array.from({ length: count }, (_, index) => {
  if (count === 1) return pool[pool.length - 1];
  return pool[Math.round(index * (pool.length - 1) / (count - 1))];
});

/*
 * NEVER THE SAME KIND OF EQUATION TWICE IN A ROW (SOLVER-RACE-VARIETY, part 1).
 * Every student in a room still gets the same equation each round; what
 * changes is the order of the structures. A band the teacher chose is dealt in
 * turn, from a seeded starting point, so a structure never follows itself
 * while the band has another (the band is never left: borrowing from a
 * neighbouring band is the owner's question L7). A band with one structure
 * (linear inequalities, Challenge) still deals that one.
 */
const FIXED_ANSWER = /^(?:no solution|all real numbers)$/i;
const bandRotation = (pool, count, seed) => {
  let start = pool.length ? hash(`${seed}|rotation`) % pool.length : 0;
  // Round 1 is never a fixed-answer item ("No solution", "All real numbers")
  // while the band has another structure: nobody chose to open a race on the
  // trick question (the integrator's ruling of 20 Dec). It comes later, once.
  if (pool.some((entry) => !FIXED_ANSWER.test(entry.expectedFinalRelation))) {
    while (FIXED_ANSWER.test(pool[start].expectedFinalRelation)) start = (start + 1) % pool.length;
  }
  return Array.from({ length: count }, (_, index) => pool[(start + index) % pool.length]);
};

/*
 * A STRUCTURE THAT JOINS ITS BAND'S RAMP ROUNDS (SOLVER-RACE-DEPTH, the
 * lanes lead's ruling on the audit). A focused ramp walks the family's
 * catalogue in order, so every structure added to a family would also add
 * ramp rounds at its band and reshape the default race. A structure listed
 * here adds no rounds: the ramp walks the catalogue without it (the band
 * sequence stays as it was before the structure existed), and the rounds of
 * its band are then dealt in turn, from a seeded start, from all of that
 * band's structures, so it appears only inside its own band's rounds.
 */
const RAMP_JOINS_BAND_ROUNDS = new Set(['solverRace_linearInequality_distributed_flip']);
const rampSequence = (familyCatalog, count, seed) => {
  const spine = familyCatalog.filter((entry) => !RAMP_JOINS_BAND_ROUNDS.has(entry.id));
  const walk = count === spine.length ? spine : compressedSequence(spine, count);
  const seen = new Map();
  return walk.map((planned) => {
    const band = familyCatalog.filter((entry) => entry.difficultyBand === planned.difficultyBand);
    if (!band.some((entry) => RAMP_JOINS_BAND_ROUNDS.has(entry.id))) return planned;
    const occurrence = seen.get(planned.difficultyBand) || 0;
    seen.set(planned.difficultyBand, occurrence + 1);
    return band[(hash(`${seed}|ramp|${planned.difficultyBand}`) + occurrence) % band.length];
  });
};

export const planSolverRace = ({ roundCount = 10, focus = 'mixed', difficulty = 'ramp', seed = '' } = {}) => {
  const families = solverRaceFamilyPlan(roundCount, focus);
  const selectedDifficulty = canonicalSolverRaceDifficulty(difficulty);
  const bands = selectedDifficulty === 'ramp'
    ? difficultyPlan(families.length)
    : Array(families.length).fill(selectedDifficulty);
  const selectedFocus = canonicalSolverRaceFocus(focus);
  if (selectedFocus !== 'mixed') {
    const familyCatalog = SOLVER_RACE_CATALOG.filter((entry) => entry.challengeFamily === selectedFocus);
    const ordered = selectedDifficulty === 'ramp'
      ? familyCatalog
      : familyCatalog.filter((entry) => entry.difficultyBand === selectedDifficulty);
    const sequence = selectedDifficulty === 'ramp'
      ? rampSequence(familyCatalog, families.length, seed)
      : bandRotation(ordered, families.length, seed);
    const usedKeys = new Set();
    let previous = null;
    return sequence.map((planned, roundIndex) => {
      // Never the round before's structure while the band has another: the
      // ramp repeats a structure once the race is longer than the family (20
      // rounds, 8 structures), and a distinct draw can move a round to another
      // structure. Another of the SAME band is dealt instead, never a
      // neighbouring band's.
      const peers = familyCatalog.filter((candidate) => candidate.difficultyBand === planned.difficultyBand && candidate.id !== previous?.familyId);
      const entry = planned.id === previous?.familyId && peers.length ? peers[hash(`${seed}|after-move|${roundIndex}`) % peers.length] : planned;
      const question = generateDistinctSolverRaceQuestion({ structure: entry, seedKey: `${seed}|${entry.id}|${roundIndex}`, usedKeys, previous });
      solverRaceQuestionKeys(question).forEach((key) => usedKeys.add(key));
      previous = question;
      return { ...question, id: `${question.familyId}_r${roundIndex + 1}`, solverRaceRound: roundIndex, solverRaceStage: question.difficultyBand };
    });
  }
  const usedKeys = new Set();
  let previous = null;
  const used = new Map();
  return families.map((family, roundIndex) => {
    const desired = bands[roundIndex];
    const familyPool = SOLVER_RACE_CATALOG.filter((entry) => entry.challengeFamily === family);
    const exact = familyPool.filter((entry) => entry.difficultyBand === desired);
    // No structure at the planned band: the nearest band, not the family's easiest.
    const planned = { difficultyBand: desired };
    const nearest = Math.min(...familyPool.map((entry) => bandDistance(entry, planned)));
    const pool = exact.length ? exact : familyPool.filter((entry) => bandDistance(entry, planned) === nearest);
    const occurrence = used.get(family) || 0;
    used.set(family, occurrence + 1);
    let index = (hash(`${seed}|${family}|${roundIndex}`) + occurrence) % pool.length;
    // Never the round before's structure while the band has another.
    if (pool.length > 1 && pool[index].id === previous?.familyId) index = (index + 1) % pool.length;
    const selected = pool[index];
    const question = generateDistinctSolverRaceQuestion({ structure: selected, seedKey: `${seed}|${selected.id}|${roundIndex}`, usedKeys, previous });
    solverRaceQuestionKeys(question).forEach((key) => usedKeys.add(key));
    previous = question;
    // The stage shown is the round's own band (a distinct draw may move it).
    return { ...question, id: `${question.id}_r${roundIndex + 1}`, solverRaceRound: roundIndex, solverRaceStage: question.difficultyBand };
  });
};
