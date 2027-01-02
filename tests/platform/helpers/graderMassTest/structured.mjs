/*
 * THE GRADER MASS TEST: THE FIVE CORPORA WHOSE ANSWER IS NOT ONE TYPED BOX.
 *
 *   stepAlgebra  lesson Step Algebra items, the demo bank's, and the Path rows:
 *                the final line `x = 4`, `x < 3`, "No solution"
 *   systems      lesson Systems Workspace items (two lines; two equations
 *                solved by hand) and the ordinary `system` question
 *   solverRace   every Solver Race structure, drawn from several seeds
 *   lineGraph    Graph the Line: two points placed, a choice tapped, the boxes
 *                of an equation filled
 *   scalar       the ordinary one-box types: literal, fraction, ordered pair,
 *                system
 *
 * Each corpus is real questions x variants x every grader that reads that
 * answer, recorded through the run's own `record` (run.mjs).
 *
 * WHAT IS RIGHT IS DECIDED HERE, NOT BY A GRADER. A key is recomputed from
 * the question with the exact arithmetic below (BigInt fractions, a small
 * reader of plain linear algebra, nothing of the platform's answer layer) and
 * compared with the stored key; a question whose stored key and recomputed
 * key differ, or whose own key the screen does not mark right, is set aside
 * and counted, never judged. A variant is 'right' only where that arithmetic
 * (or the exact number reader, or the run's own confirmed reading) shows the
 * same value, 'wrong' only where it shows another, 'open' where the value is
 * the same and the form is a rule.
 *
 * Read only. Deterministic: no randomness; seeds are fixed text.
 */
import { readFileSync } from 'node:fs';

import {
  gradeFractionResponse,
  gradeLiteralResponse,
  gradeOrderedPairResponse,
  gradeSystemResponse,
  normalizeOrdinaryResponse,
  systemSolutionKey,
} from '../../../../functions/shared/ordinaryResponseGrading.mjs';
import { checkChoiceAnswer, checkEquationAnswer, checkLineAnswer } from '../../../../functions/shared/lineGraphGrading.mjs';
import { generateLineQuestionForSlot, listLineSlots } from '../../../../functions/shared/lineGraphGenerator.mjs';
import { LINE_VERDICT } from '../../../../functions/shared/lineGraphRules.mjs';
import { buildPrivateToolGrading, gradePathResponse, isPathEligible } from '../../../../functions/shared/pathToolContracts.mjs';
import { QUESTION_TYPE_CATALOG } from '../../../../functions/shared/questionTypeCatalog.mjs';
import { withPromptRelationSource } from '../../../../functions/shared/runtime/stepAlgebraRelationRouting.mjs';
import { deliveredQuestionForGrading } from '../../../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { gradeServerResponse, gradeToolWork } from '../../../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { gradeStepAlgebraFinalAnswer } from '../../../../functions/shared/serverGrading/stepAlgebraFinalAnswer.mjs';
import {
  equationWorkspaceWork,
  relationWorkspaceWork,
  resolveStepAlgebraMode,
  stepAlgebraWorkGrader,
} from '../../../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { gradeWorkWithGrader } from '../../../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { SOLVER_RACE_CATALOG, generateSolverRaceQuestion } from '../../../../functions/shared/solverRace.mjs';
import { gradeSolverRaceRelation } from '../../../../functions/shared/solverRaceEquivalence.mjs';
import { inequalitySolutionRepresentationStages } from '../../../../functions/shared/toolMath/algebra-relations/inequalityRepresentationPolicy.mjs';
import { generateQuestion } from '../../../../src/problemGenerator.js';
import { familyQuestionCorpus, pathBankQuestions } from '../../../../scripts/lib/graderFuzz/corpus.mjs';
import { realItems } from '../../../../scripts/lib/gradingParityAudit/realItems.mjs';
import { add, approximate, fraction, isWhole, multiply, negate, readNumber, sameFraction, terminatingDecimal } from './exactNumber.mjs';
import { REFUSED, confirmedVariants, factsOf, timedCall, yes } from './run.mjs';
import { readBack, readKey, variantsFor } from './variants.mjs';

const text = (value) => String(value ?? '');
const plain = (value) => JSON.parse(JSON.stringify(value));
const list = (value) => (Array.isArray(value) ? value : []);

/* ------------------------------------------------------------------ exact arithmetic of our own */

const ZERO = fraction(0n);
const ONE = fraction(1n);
const whole = (value) => fraction(BigInt(value));
const subtract = (a, b) => add(a, negate(b));
const divide = (a, b) => (b.n === 0n ? null : fraction(a.n * b.d, a.d * b.n));
const isZero = (a) => a.n === 0n;
/** A number of the question (3, -0.5, "7/3") as an exact fraction, or null. */
const exact = (value) => {
  if (typeof value === 'number' && !Number.isFinite(value)) return null;
  const read = readNumber(text(value));
  return read && !read.unit && !read.percent ? fraction(read.n, read.d) : null;
};
/** How a value is written as a key: a whole number, else a fraction (or a decimal where asked). */
const numberText = (value, { decimal = false } = {}) => {
  if (isWhole(value)) return value.n.toString();
  const ended = decimal ? terminatingDecimal(value) : null;
  return ended || `${value.n}/${value.d}`;
};

class Unread extends Error {}

/** Plain algebra as this reader takes it: digits, one-letter names, + - * / and brackets. */
const plainAlgebra = (source) => {
  let out = text(source)
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/\\left|\\right/g, '')
    .replace(/\\cdot|\\times|[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/\\[dt]?frac/g, '\\frac');
  for (let guard = 0; guard < 12 && out.includes('\\frac'); guard += 1) {
    const next = out.replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/, '(($1)/($2))');
    if (next === out) break;
    out = next;
  }
  out = out.replace(/\s+/g, '');
  if (!/^[0-9A-Za-z.+\-*/()]*$/.test(out) || /[A-Za-z]{2}/.test(out)) throw new Unread('not plain algebra');
  return out;
};

/**
 * The exact value of plain algebra at `env` (letter -> fraction). Throws
 * Unread for anything it does not read, for a division by zero and for a
 * product written after a division sign with no sign of its own (1/2x), which
 * two readers read two ways.
 */
const valueAt = (source, env) => {
  const input = plainAlgebra(source);
  let at = 0;
  const peek = () => input[at];
  const atom = () => {
    const character = peek();
    if (character === '(') {
      at += 1;
      const inside = sum();
      if (peek() !== ')') throw new Unread('bracket');
      at += 1;
      return inside;
    }
    const number = /^(\d+\.?\d*|\.\d+)/.exec(input.slice(at));
    if (number) {
      at += number[0].length;
      const [head, tail = ''] = number[0].split('.');
      return fraction(BigInt(`${head || '0'}${tail}`), 10n ** BigInt(tail.length));
    }
    if (character && /[A-Za-z]/.test(character)) {
      at += 1;
      if (!Object.hasOwn(env, character)) throw new Unread(`letter ${character}`);
      return env[character];
    }
    throw new Unread('atom');
  };
  const signed = () => {
    if (peek() === '-') { at += 1; return negate(signed()); }
    if (peek() === '+') { at += 1; return signed(); }
    return atom();
  };
  const product = () => {
    let value = signed();
    let divided = false;
    for (;;) {
      const character = peek();
      if (character === '*') { at += 1; value = multiply(value, signed()); divided = false; continue; }
      if (character === '/') {
        at += 1;
        value = divide(value, signed());
        if (!value) throw new Unread('division by zero');
        divided = true;
        continue;
      }
      if (character && /[0-9A-Za-z(.]/.test(character)) {
        if (divided) throw new Unread('a product after a division');
        value = multiply(value, atom());
        continue;
      }
      return value;
    }
  };
  function sum() {
    let value = product();
    for (;;) {
      if (peek() === '+') { at += 1; value = add(value, product()); continue; }
      if (peek() === '-') { at += 1; value = subtract(value, product()); continue; }
      return value;
    }
  }
  const value = sum();
  if (at !== input.length) throw new Unread('trailing text');
  return value;
};

const lettersOf = (source) => [...new Set(text(source).replace(/\\[A-Za-z]+/g, '').match(/[A-Za-z]/g) || [])];

/**
 * Plain algebra as a linear form in `names`: { constant, by: { x: … } }, read
 * off its values at 0 and at each unit point and checked at two more points;
 * null when it is not linear in them (or not read).
 */
const linearForm = (source, names) => {
  try {
    if (lettersOf(source).some((letter) => !names.includes(letter))) return null;
    const env = (values) => Object.fromEntries(names.map((name, index) => [name, values[index]]));
    const zeros = names.map(() => ZERO);
    const constant = valueAt(source, env(zeros));
    const by = {};
    names.forEach((name, index) => { by[name] = subtract(valueAt(source, env(zeros.map((zero, other) => (other === index ? ONE : zero)))), constant); });
    for (const probe of [names.map((name, index) => whole(2 + 3 * index)), names.map((name, index) => fraction(BigInt(-5 - 2 * index), 3n))]) {
      const expected = names.reduce((total, name, index) => add(total, multiply(by[name], probe[index])), constant);
      if (!sameFraction(valueAt(source, env(probe)), expected)) return null;
    }
    return { constant, by };
  } catch (error) {
    if (error instanceof Unread) return null;
    throw error;
  }
};

const TURNED = { '<': '>', '>': '<', '<=': '>=', '>=': '<=', '=': '=' };
const OTHER_STRICTNESS = { '<': '<=', '>': '>=', '<=': '<', '>=': '>' };

/** One relation split at its one sign: { left, right, relation } with the sign in ASCII; or null. */
const splitRelation = (source) => {
  const line = text(source).replace(/≤|\\leq?(?![A-Za-z])/g, '<=').replace(/≥|\\geq?(?![A-Za-z])/g, '>=');
  const signs = [...line.matchAll(/<=|>=|<|>|=/g)];
  if (signs.length !== 1) return null;
  const left = line.slice(0, signs[0].index).trim();
  const right = line.slice(signs[0].index + signs[0][0].length).trim();
  return left && right ? { left, right, relation: signs[0][0] } : null;
};

/**
 * A linear equation or inequality in one letter, solved exactly:
 * { outcome: 'value' | 'inequality' | 'noSolution' | 'allReals', value, relation }; null when it is not one.
 */
const solveLinear = (source, letter) => {
  const parts = splitRelation(source);
  if (!parts) return null;
  const left = linearForm(parts.left, [letter]);
  const right = linearForm(parts.right, [letter]);
  if (!left || !right) return null;
  const slope = subtract(left.by[letter], right.by[letter]);
  const rest = subtract(left.constant, right.constant);
  if (isZero(slope)) {
    if (parts.relation !== '=') return null;
    return { outcome: isZero(rest) ? 'allReals' : 'noSolution' };
  }
  const value = divide(negate(rest), slope);
  if (parts.relation === '=') return { outcome: 'value', value };
  return { outcome: 'inequality', value, relation: slope.n < 0n ? TURNED[parts.relation] : parts.relation };
};

/** Two linear equations in two letters, solved exactly: { x, y } (one solution) or null. */
const solveTwoByTwo = (equations, names) => {
  if (equations.length !== 2 || names.length !== 2) return null;
  const rows = [];
  for (const equation of equations) {
    const parts = splitRelation(equation);
    if (!parts || parts.relation !== '=') return null;
    const left = linearForm(parts.left, names);
    const right = linearForm(parts.right, names);
    if (!left || !right) return null;
    rows.push({ a: subtract(left.by[names[0]], right.by[names[0]]), b: subtract(left.by[names[1]], right.by[names[1]]), c: subtract(right.constant, left.constant), parts });
  }
  const determinant = subtract(multiply(rows[0].a, rows[1].b), multiply(rows[1].a, rows[0].b));
  if (isZero(determinant)) return null;
  return {
    x: divide(subtract(multiply(rows[0].c, rows[1].b), multiply(rows[1].c, rows[0].b)), determinant),
    y: divide(subtract(multiply(rows[0].a, rows[1].c), multiply(rows[1].a, rows[0].c)), determinant),
    rows,
  };
};

/* ------------------------------------------------------------------ shared bookkeeping */

const SPECIAL_WORDS = { noSolution: 'No solution', allReals: 'All real numbers' };

/** A grading result as one word. */
const verdictOf = (result) => {
  if (!result || typeof result !== 'object') return 'ungraded:no-result';
  if (result.graded === false) return result.reason === 'incomplete-response' ? 'incomplete' : `ungraded:${result.reason}`;
  if (result.isComplete === false) return 'incomplete';
  return yes(result.isCorrect === true);
};
const pathVerdict = (result) => (result?.rejected ? `ungraded:${result.reason}` : yes(result?.isCorrect === true));
const ungraded = (verdict) => verdict === undefined || text(verdict).startsWith('ungraded');
/** The pairs of graders that both gave a verdict on this answer. */
const pairsOf = (verdicts, pairs) => pairs.filter(([left, right]) => !ungraded(verdicts[left]) && !ungraded(verdicts[right]));

const corpusStats = (run, corpus) => {
  run.counts.structured = run.counts.structured || {};
  const stats = { questions: 0, boxes: 0, variants: 0, verdicts: 0, skipped: {}, setAside: [] };
  run.counts.structured[corpus] = stats;
  return stats;
};
const skip = (stats, reason, example = null) => {
  stats.skipped[reason] = (stats.skipped[reason] || 0) + 1;
  if (example && stats.setAside.length < 12) stats.setAside.push({ reason, ...example });
};

/** Every variant of one box through its graders, recorded. `ask(variant)` returns the verdicts, or null for no grader. */
const fileBox = ({ run, stats, corpus, id, box, key, kind, variants, ask, names, student, pairs, screen }) => {
  run.box(corpus, kind, variants.length > 0);
  stats.boxes += 1;
  for (const variant of variants) {
    const verdicts = ask(variant);
    if (!verdicts || !names.some((name) => verdicts[name] !== undefined)) { skip(stats, 'a variant no grader of this answer can be sent'); continue; }
    stats.variants += 1;
    stats.verdicts += names.filter((name) => verdicts[name] !== undefined).length;
    run.record({ corpus, id, box, key, kind, variant, verdicts, names, student, pairs: pairsOf(verdicts, pairs), screen });
  }
};

const own = (textOf, cls, expect, note = '') => ({ text: textOf, cls, expect, note });
const distinct = (variants, key) => {
  const seen = new Set([key]);
  return variants.filter((variant) => typeof variant.text === 'string' && !seen.has(variant.text) && seen.add(variant.text));
};

/**
 * The spellings of a key's number, each put back into the answer by `wrap`,
 * and kept as right or wrong only where the exact reader reads it so.
 */
const numberSpellings = ({ valueText, facts, wrap, dropped }) => {
  const out = [];
  for (const variant of variantsFor({ key: valueText, facts }).variants) {
    if (variant.cls === 'the answer written with a letter') continue;
    if (variant.expect !== 'open') {
      const read = readBack(valueText, variant.text);
      if (read !== (variant.expect === 'right' ? 'same' : 'different')) { dropped.push({ ...variant, read }); continue; }
    }
    out.push({ ...variant, text: wrap(variant.text), cls: `value: ${variant.cls}` });
  }
  return out;
};

/** The variants of `letter relation number`: the confirmed ones of the whole line, then every spelling of its number. */
const lineVariants = ({ letter, relation, valueText, facts, seed }) => {
  const key = `${letter} ${relation} ${valueText}`;
  const confirmed = confirmedVariants({ key, facts, seed });
  const dropped = [...confirmed.dropped];
  const spelled = numberSpellings({ valueText, facts, wrap: (number) => `${letter} ${relation} ${number}`, dropped });
  return { key, kind: confirmed.kind || (relation === '=' ? 'solution' : 'bound'), variants: distinct([...confirmed.variants, ...spelled], key), dropped };
};

/* ------------------------------------------------------------------ 1. Step Algebra */

const STEP_NAMES = ['device', 'server', 'legacy', 'final', 'path'];

const stepSource = (question) => [question.equation, question.equationAscii, question.initialEquation, question.formula, question.equationLatex].map(text).find((value) => value.trim()) || '';
const stepLetter = (question) => text(question.solveFor || question.variable || question.objective?.variable || 'x').trim();

/** The number line a student who believes `typed` draws, as the relation workspace reports it. */
const representationFor = ({ stages, letter, parts, fallback }) => {
  if (!stages.length) return null;
  const letterLeft = parts.left === letter;
  const letterRight = parts.right === letter;
  const value = letterLeft ? exact(parts.right) : letterRight ? exact(parts.left) : null;
  const relation = letterLeft ? parts.relation : letterRight ? TURNED[parts.relation] : null;
  const bound = value && relation ? { value, relation } : fallback;
  if (!bound) return null;
  const at = approximate(bound.value);
  const closed = bound.relation.includes('=');
  const below = bound.relation.startsWith('<');
  const interval = below ? { min: null, max: at, minClosed: false, maxClosed: closed } : { min: at, max: null, minClosed: closed, maxClosed: false };
  const shown = numberText(bound.value, { decimal: true });
  return {
    intervals: [interval],
    notation: stages.includes('interval') ? (below ? `(-∞, ${shown}${closed ? ']' : ')'}` : `${closed ? '[' : '('}${shown}, ∞)`) : '',
    inequality: stages.includes('inequality') ? `${letter} ${bound.relation.replace('<=', '≤').replace('>=', '≥')} ${shown}` : '',
  };
};

/** The work a final line is sent as, in the workspace's own shape; null when the workspace has no such state. */
const stepWork = ({ mode, typed, letter, stages, keyBound }) => {
  const special = Object.keys(SPECIAL_WORDS).find((name) => SPECIAL_WORDS[name] === typed);
  if (special) return mode === 'relation' ? relationWorkspaceWork({ relationState: { special, branches: [] } }) : null;
  const parts = splitRelation(typed);
  // The workspace writes its four signs in ASCII or as ≤ and ≥, never another face.
  if (!parts || /\\[lg]eq?|=<|=>|[<>]\s+=/.test(typed)) return null;
  if (mode === 'equation') return parts.relation === '=' ? equationWorkspaceWork({ equation: { left: parts.left, right: parts.right }, promptAnswers: {} }) : null;
  return relationWorkspaceWork({
    relationState: { special: null, connective: null, branches: [{ expressions: [parts.left, parts.right], relations: [parts.relation] }] },
    representation: parts.relation === '=' ? null : representationFor({ stages, letter, parts, fallback: keyBound }),
  });
};

const stepVerdicts = ({ question, mode, letter, stages, keyBound, typed, timing, keyed }) => {
  const verdicts = {};
  const work = stepWork({ mode, typed, letter, stages, keyBound });
  if (work) {
    let device = null;
    verdicts.device = timedCall(timing, 'stepAlgebra.device', () => { device = gradeWorkWithGrader({ grader: stepAlgebraWorkGrader, question, work }); return verdictOf(device); }).verdict;
    if (device?.toolResponse) verdicts.server = timedCall(timing, 'stepAlgebra.server', () => verdictOf(gradeServerResponse({ question, response: plain(device.toolResponse) }))).verdict;
  }
  // The response key sent before the structured work: the final line, a bar, the prompt answers.
  if (!/[<>≤≥]/.test(typed)) {
    verdicts.legacy = timedCall(timing, 'stepAlgebra.legacy', () => verdictOf(gradeServerResponse({ question, response: { kind: 'scalar', value: `${typed}|{}` } }))).verdict;
    if (keyed) verdicts.final = timedCall(timing, 'stepAlgebra.final', () => verdictOf(gradeStepAlgebraFinalAnswer({ question, responseValue: typed }))).verdict;
  }
  return verdicts;
};

/** The lesson items and the demo bank's Step Algebra questions, each once per distinct question. */
const stepQuestions = (seats) => {
  const out = [];
  for (const item of realItems({ seats }).items) {
    if (!['stepAlgebra', 'algebra'].includes(item.surface)) continue;
    out.push({ id: item.id, question: deliveredQuestionForGrading(item.question), supported: item.supported });
  }
  for (const question of demoQuestions()) {
    if (question.type !== 'stepAlgebra') continue;
    const instance = generateQuestion(question, 'mass-0');
    if (instance) out.push({ id: `demo:${question.questionId}`, question: plain(instance), supported: true });
  }
  return out;
};

let demoBank = null;
const demoQuestions = () => {
  if (!demoBank) {
    const sets = JSON.parse(readFileSync(new URL('../../../../src/demo/demoAssignmentBank.json', import.meta.url), 'utf8'));
    demoBank = list(sets).flatMap((set) => list(set.questions));
  }
  return demoBank;
};

const runStepAlgebra = (run, { limit, seats }) => {
  const stats = corpusStats(run, 'stepAlgebra');
  const seen = new Set();
  let taken = 0;
  for (const { id, question, supported } of stepQuestions(seats)) {
    if (supported === false) { skip(stats, 'an item the audit does not support'); continue; }
    const source = stepSource(question);
    const letter = stepLetter(question);
    const mode = resolveStepAlgebraMode(question);
    const identity = JSON.stringify([source, letter, mode, question.solutionKey || null, question.generatedAnswer ?? null, question.objective || null, question.relationWorkspace ?? null, question.solutionRepresentations || null]);
    if (seen.has(identity)) { skip(stats, 'the same question as one already taken'); continue; }
    seen.add(identity);
    if (mode === 'linearIntercepts') { skip(stats, 'an intercepts item (two ordered pairs, not a final line)'); continue; }
    const solved = letter.length === 1 ? solveLinear(source, letter) : null;
    if (!solved) { skip(stats, 'not a linear relation in one letter this reader solves (absolute value, a root, a power, a compound relation)'); continue; }
    // The stored key, where there is one, must be the key recomputed here.
    const stored = question.solutionKey;
    if (stored) {
      const agrees = stored.outcome === solved.outcome
        && (!solved.value || sameFraction(exact(stored.value), solved.value))
        && (solved.outcome !== 'inequality' || text(stored.relation).replace('≤', '<=').replace('≥', '>=') === solved.relation);
      if (!agrees) { skip(stats, 'the stored key is not the key recomputed here', { id, stored: plain(stored), recomputed: solved.value ? `${solved.relation || '='} ${numberText(solved.value)}` : solved.outcome }); continue; }
    }
    const accepted = list(question.acceptedAnswers).map(exact).filter(Boolean);
    if (!stored && accepted.length && solved.value && !accepted.some((one) => sameFraction(one, solved.value))) {
      skip(stats, 'the stored key is not the key recomputed here', { id, stored: question.acceptedAnswers, recomputed: numberText(solved.value) });
      continue;
    }
    if (!run.mine()) continue;
    if (taken >= limit) break;
    taken += 1;
    stats.questions += 1;

    const facts = factsOf(question, {});
    const stages = mode === 'relation' ? inequalitySolutionRepresentationStages(withPromptRelationSource(question)) : [];
    const keyBound = solved.outcome === 'inequality' ? { value: solved.value, relation: solved.relation } : null;
    const keyed = Boolean(stored) || Number.isFinite(Number(question.generatedAnswer ?? NaN));
    const ask = (variant) => stepVerdicts({ question, mode, letter, stages, keyBound, typed: variant.text, timing: run.timing, keyed });
    const valueText = solved.value ? (stored?.value !== undefined && exact(stored.value) ? text(stored.value).trim() : numberText(solved.value, { decimal: /\d\.\d/.test(source) && !facts.fractionAsked })) : null;

    let key;
    let kind;
    let variants;
    if (solved.outcome === 'value' || solved.outcome === 'inequality') {
      const built = lineVariants({ letter, relation: solved.outcome === 'value' ? '=' : solved.relation, valueText, facts, seed: id });
      run.drop(built.dropped);
      ({ key, kind } = built);
      variants = built.variants;
      if (mode === 'relation' && solved.outcome === 'value') {
        variants.push(own(SPECIAL_WORDS.noSolution, 'a special outcome for a value', 'wrong'), own(SPECIAL_WORDS.allReals, 'a special outcome for a value', 'wrong'));
      }
    } else {
      key = SPECIAL_WORDS[solved.outcome];
      kind = 'outcome';
      variants = [
        own(key, 'the outcome as keyed', 'right'),
        own(SPECIAL_WORDS[solved.outcome === 'noSolution' ? 'allReals' : 'noSolution'], 'the other special outcome', 'wrong'),
        own(`${letter} = 0`, 'a value for a special outcome', 'wrong'),
        own(`${letter} = 1`, 'a value for a special outcome', 'wrong'),
      ];
    }
    // The key itself, typed as the key, must be right on the student's own screen.
    const keyVerdicts = stepVerdicts({ question, mode, letter, stages, keyBound, typed: key, timing: {}, keyed });
    if (keyVerdicts.device !== 'right') { skip(stats, 'the key itself is not marked right by the screen', { id, key, verdicts: keyVerdicts }); run.box('stepAlgebra', kind, false); stats.boxes += 1; continue; }
    fileBox({ run, stats, corpus: 'stepAlgebra', id, box: 'final line', key, kind, variants, ask, names: STEP_NAMES, student: ['device', 'server', 'legacy'], pairs: [['device', 'server'], ['device', 'legacy'], ['legacy', 'final']], screen: 'device' });
  }

  // The Path rows: the final equation, as the Path's own grader reads it.
  for (const { source, question } of pathBankQuestions()) {
    let grading = null;
    try { grading = buildPrivateToolGrading(question); } catch { grading = null; }
    if (grading?.pathToolId !== 'stepAlgebra' || grading.definition?.solverGrader) continue;
    if (!isPathEligible(question)) { skip(stats, 'a Path row that cannot be issued'); continue; }
    const letter = text(grading.definition.variable || 'x');
    const keyRead = readKey(text(grading.definition.expected ?? grading.definition.accepted?.[0] ?? ''));
    const keyValue = keyRead?.kind === 'number' || keyRead?.kind === 'solution' ? fraction(keyRead.value.n, keyRead.value.d) : null;
    if (!keyValue) { skip(stats, 'a Path row whose key is not one number'); continue; }
    const solved = solveLinear(stepSource(question), letter);
    if (solved && !(solved.outcome === 'value' && sameFraction(solved.value, keyValue))) { skip(stats, 'the stored key is not the key recomputed here', { id: source, stored: grading.definition.expected, recomputed: solved.value ? numberText(solved.value) : solved.outcome }); continue; }
    if (!solved) skip(stats, 'a Path row whose key could not be recomputed (taken on its stored key)');
    if (!run.mine()) continue;
    if (taken >= limit) break;
    taken += 1;
    stats.questions += 1;
    const built = lineVariants({ letter, relation: '=', valueText: numberText(keyValue, { decimal: /\./.test(text(grading.definition.expected)) }), facts: factsOf(question, {}), seed: source });
    run.drop(built.dropped);
    const ask = (variant) => ({ path: timedCall(run.timing, 'stepAlgebra.path', () => pathVerdict(gradePathResponse({ privateGrading: grading, raw: { finalEquation: variant.text } }))).verdict });
    if (ask({ text: built.key }).path !== 'right') { skip(stats, 'the key itself is not marked right by the screen', { id: source, key: built.key }); continue; }
    fileBox({ run, stats, corpus: 'stepAlgebra', id: source, box: 'final equation', key: built.key, kind: built.kind, variants: built.variants, ask, names: STEP_NAMES, student: ['path'], pairs: [], screen: 'path' });
  }
};

/* ------------------------------------------------------------------ 2. Systems */

const SYSTEM_NAMES = ['device', 'server', 'path'];
const SYSTEM_TOLERANCE = 0.05;
const far = (a, b) => Math.abs(approximate(a) - approximate(b)) > 4 * SYSTEM_TOLERANCE;

const toolVerdicts = (question, work, timing, pathRaw = null, grading = null) => {
  const verdicts = {};
  let device = null;
  verdicts.device = timedCall(timing, 'systems.device', () => { device = gradeToolWork({ toolId: 'systemsWorkspace', question, work }); return verdictOf(device); }).verdict;
  if (device?.toolResponse) verdicts.server = timedCall(timing, 'systems.server', () => verdictOf(gradeServerResponse({ question, response: plain(device.toolResponse) }))).verdict;
  if (grading && pathRaw) verdicts.path = timedCall(timing, 'systems.path', () => pathVerdict(gradePathResponse({ privateGrading: grading, raw: pathRaw }))).verdict;
  return verdicts;
};

/** Two lines y = m1 x + b1 and y = m2 x + b2: the typed intersection. */
const linearSystemBoxes = ({ run, stats, id, question }) => {
  const system = question.system || {};
  const [m1, b1, m2, b2] = [system.m1, system.b1, system.m2, system.b2].map(exact);
  if (![m1, b1, m2, b2].every(Boolean)) return skip(stats, 'a linear system with no coefficients to recompute');
  // A slope stored as a rounded decimal (0.3333333333333333) is not the number the item means.
  if ([system.m1, system.b1, system.m2, system.b2].some((value) => !/^-?\d+(\.\d{1,6})?$/.test(text(value)))) return skip(stats, 'a linear system whose coefficients are stored rounded (no exact key to recompute)', { id });
  if (sameFraction(m1, m2)) return skip(stats, 'a linear system with no single solution (nothing is typed)');
  const x = divide(subtract(b2, b1), subtract(m1, m2));
  const y = add(multiply(m1, x), b1);
  const keys = { x: numberText(x, { decimal: true }), y: numberText(y, { decimal: true }) };
  const construction = question.interaction === 'construct'
    ? [[system.m1, system.b1], [system.m2, system.b2]].map(([m, b]) => ({ points: [{ x: 0, y: Number(b) }, { x: 1, y: Number(m) + Number(b) }] }))
    : null;
  let grading = null;
  try { grading = isPathEligible(question) ? buildPrivateToolGrading(question) : null; } catch { grading = null; }
  const ask = (typed, classification = 'one') => toolVerdicts(
    question,
    { classification, x: typed.x, y: typed.y, ...(construction ? { construction } : {}) },
    run.timing,
    { classification, x: typed.x, y: typed.y },
    grading,
  );
  const keyVerdicts = ask(keys);
  if (keyVerdicts.device !== 'right') return skip(stats, 'the key itself is not marked right by the screen', { id, key: `(${keys.x}, ${keys.y})`, verdicts: keyVerdicts });
  stats.questions += 1;
  const common = { run, stats, corpus: 'systems', id, names: SYSTEM_NAMES, student: SYSTEM_NAMES, pairs: [['device', 'server'], ['device', 'path']], screen: 'device' };
  for (const name of ['x', 'y']) {
    const { kind, variants, dropped } = confirmedVariants({ key: keys[name], facts: { ...factsOf(question, {}), tolerance: SYSTEM_TOLERANCE }, seed: id });
    run.drop(dropped);
    fileBox({ ...common, box: `linear ${name}`, key: keys[name], kind, variants, ask: (variant) => ask({ ...keys, [name]: variant.text }) });
  }
  const points = [];
  if (far(x, y)) points.push({ ...own(`(${keys.y}, ${keys.x})`, 'the right numbers in the wrong boxes', 'wrong'), typed: { x: keys.y, y: keys.x } });
  points.push({ ...own(`(${keys.x}, ${keys.y}) with no solution chosen`, 'the point with the wrong number of solutions', 'wrong'), typed: keys, classification: 'none' });
  points.push({ ...own(`(${keys.x}, ${keys.y}) with infinitely many chosen`, 'the point with the wrong number of solutions', 'wrong'), typed: keys, classification: 'infinite' });
  fileBox({ ...common, box: 'linear point', key: `(${keys.x}, ${keys.y})`, kind: 'pair', variants: points, ask: (variant) => ask(variant.typed, variant.classification) });
  return null;
};

/** Two equations solved by hand: the two values (numbers, as the workspace holds them) and the typed sides of the check. */
const algebraicSystemBoxes = ({ run, stats, id, question }) => {
  const names = list(question.variables).length ? list(question.variables).map(text) : ['x', 'y'];
  const equations = list(question.equations).map(text);
  if (equations.length !== 2 || names.length !== 2) return skip(stats, 'a system of three equations (not recomputed here)');
  const solved = solveTwoByTwo(equations, names);
  if (!solved) return skip(stats, 'a two-equation system with no single solution, or not read');
  const stored = question.solutionKey;
  if (stored?.outcome === 'point' && !(sameFraction(exact(stored.x), solved.x) && sameFraction(exact(stored.y), solved.y))) {
    return skip(stats, 'the stored key is not the key recomputed here', { id, stored: plain(stored), recomputed: `(${numberText(solved.x)}, ${numberText(solved.y)})` });
  }
  const sidesAt = (x, y) => Object.fromEntries(solved.rows.map((row, index) => {
    const env = { [names[0]]: x, [names[1]]: y };
    return [`E${index + 1}`, { left: valueAt(row.parts.left, env), right: valueAt(row.parts.right, env) }];
  }));
  const written = (sides) => Object.fromEntries(Object.entries(sides).map(([name, side]) => [name, { left: numberText(side.left, { decimal: true }), right: numberText(side.right, { decimal: true }) }]));
  const keySides = written(sidesAt(solved.x, solved.y));
  const keyValues = { [names[0]]: approximate(solved.x), [names[1]]: approximate(solved.y) };
  const ask = (values, verification) => toolVerdicts(question, { values, verification, method: question.method === 'studentChoice' ? 'substitution' : undefined }, run.timing);
  const keyText = `(${numberText(solved.x)}, ${numberText(solved.y)})`;
  const keyVerdicts = ask(keyValues, keySides);
  if (keyVerdicts.device !== 'right') return skip(stats, 'the key itself is not marked right by the screen', { id, key: keyText, verdicts: keyVerdicts });
  stats.questions += 1;
  const common = { run, stats, corpus: 'systems', id, names: SYSTEM_NAMES, student: ['device', 'server'], pairs: [['device', 'server']], screen: 'device' };

  // The typed sides of the check: only a side that holds a letter is typed.
  solved.rows.forEach((row, index) => {
    for (const side of ['left', 'right']) {
      if (!lettersOf(row.parts[side]).length) continue;
      const equation = `E${index + 1}`;
      const key = keySides[equation][side];
      const { kind, variants, dropped } = confirmedVariants({ key, facts: { ...factsOf(question, {}), tolerance: SYSTEM_TOLERANCE }, seed: id });
      run.drop(dropped);
      const other = keySides[`E${2 - index}`][side];
      const otherValue = exact(other);
      if (otherValue && far(otherValue, exact(key))) variants.push(own(other, 'the right number in the wrong box', 'wrong', 'the same side of the other equation'));
      fileBox({ ...common, box: `check ${equation} ${side}`, key, kind, variants, ask: (variant) => ask(keyValues, { ...keySides, [equation]: { ...keySides[equation], [side]: variant.text } }) });
    }
  });

  // The two values. A student who holds other values checks those values.
  const values = [];
  const believed = (x, y, cls) => {
    if (!far(x, solved.x) && !far(y, solved.y)) return;
    let sides;
    try { sides = written(sidesAt(x, y)); } catch { return; }
    const typed = { [names[0]]: approximate(x), [names[1]]: approximate(y) };
    values.push({ ...own(`(${numberText(x)}, ${numberText(y)})`, cls, 'wrong', 'checked with its own sides'), values: typed, verification: sides });
    values.push({ ...own(`(${numberText(x)}, ${numberText(y)}) with the keyed sides`, `${cls}, the check as keyed`, 'wrong'), values: typed, verification: keySides });
  };
  if (far(solved.x, solved.y)) believed(solved.y, solved.x, 'the right numbers in the wrong boxes');
  believed(add(solved.x, ONE), solved.y, 'first value off by one');
  believed(solved.x, subtract(solved.y, ONE), 'second value off by one');
  believed(negate(solved.x), solved.y, 'first value: sign error');
  fileBox({ ...common, box: 'values', key: keyText, kind: 'pair', variants: values, ask: (variant) => ask(variant.values, variant.verification) });
  return null;
};

const pairKeyText = (pair) => (Array.isArray(pair) && pair.length === 2 ? `(${pair[0]}, ${pair[1]})` : null);

/** The ordinary `system` question: one typed ordered pair. */
const ordinaryVerdicts = (corpus, grade, question, typed, timing, grading = null) => {
  const verdicts = {};
  verdicts.device = timedCall(timing, `${corpus}.device`, () => verdictOf({ graded: true, ...grade(question, typed) })).verdict;
  verdicts.server = timedCall(timing, `${corpus}.server`, () => verdictOf(gradeServerResponse({ question, response: plain(normalizeOrdinaryResponse({ question, answerState: { responseKey: typed } })) }))).verdict;
  if (grading) verdicts.path = timedCall(timing, `${corpus}.path`, () => pathVerdict(gradePathResponse({ privateGrading: grading, raw: { value: typed } }))).verdict;
  return verdicts;
};

const runSystems = (run, { limit, seats }) => {
  const stats = corpusStats(run, 'systems');
  const seen = new Set();
  let taken = 0;
  const full = () => taken >= limit;
  for (const item of realItems({ seats }).items) {
    if (item.surface !== 'systemsWorkspace') continue;
    if (item.supported === false) { skip(stats, 'an item the audit does not support'); continue; }
    const question = deliveredQuestionForGrading(item.question);
    const mode = text(question.mode || 'linear');
    if (!['linear', 'algebraic'].includes(mode)) { skip(stats, `mode ${mode}: the answer is drawn or chosen, not typed`); continue; }
    const identity = JSON.stringify([mode, question.system || null, question.equations || null, question.variables || null, question.interaction || null, question.exactSolution || null, question.requireVerification ?? null, question.method || null]);
    if (seen.has(identity)) { skip(stats, 'the same question as one already taken'); continue; }
    seen.add(identity);
    if (!run.mine()) continue;
    if (full()) break;
    const before = stats.boxes;
    if (mode === 'linear') linearSystemBoxes({ run, stats, id: item.id, question });
    else algebraicSystemBoxes({ run, stats, id: item.id, question });
    taken += stats.boxes - before;
  }

  for (const { source, question } of familyQuestionCorpus({ perFamily: Math.max(1, seats) })) {
    if (question.type !== 'system' || Array.isArray(question.workflow)) continue;
    const key = pairKeyText(systemSolutionKey(question));
    if (!key) { skip(stats, 'a system question with no pair for a key'); continue; }
    const read = readKey(key);
    const equations = list(question.equationsLatex || question.equations).map(text);
    const solved = read?.kind === 'pair' ? solveTwoByTwo(equations, ['x', 'y']) : null;
    if (solved && !(sameFraction(solved.x, fraction(read.x.n, read.x.d)) && sameFraction(solved.y, fraction(read.y.n, read.y.d)))) {
      skip(stats, 'the stored key is not the key recomputed here', { id: source, stored: key, recomputed: `(${numberText(solved.x)}, ${numberText(solved.y)})` });
      continue;
    }
    if (!solved) skip(stats, 'a system whose key could not be recomputed (taken on its stored key)');
    if (!run.mine()) continue;
    if (full()) break;
    taken += 1;
    stats.questions += 1;
    let grading = null;
    try { grading = isPathEligible(question) ? buildPrivateToolGrading(question) : null; } catch { grading = null; }
    const { kind, variants, dropped } = confirmedVariants({ key, facts: factsOf(question, {}), seed: source });
    run.drop(dropped);
    fileBox({ run, stats, corpus: 'systems', id: source, box: 'ordered pair', key, kind, variants, ask: (variant) => ordinaryVerdicts('systems', gradeSystemResponse, question, variant.text, run.timing, grading), names: SYSTEM_NAMES, student: SYSTEM_NAMES, pairs: [['device', 'server'], ['device', 'path']], screen: 'device' });
  }
};

/* ------------------------------------------------------------------ 3. Solver Race */

const RACE_NAMES = ['race', 'path'];
const INNER_CLASSES = new Set([
  'trailing zero', 'leading plus', 'minus sign U+2212', 'no spaces', 'fraction not in lowest terms', 'unworked division that is a whole number',
  'sign error', 'off by one (up)', 'off by one (down)', 'wrong direction', 'strict and not strict swapped', 'read from the other side (sign)',
  'read from the other side (typed <=)', 'read from the other side (typed >=)', 'equals sign for the inequality', 'another letter',
]);

/** A compound key (`x = a OR x = b`, `x < a OR x > b`): its branches rewritten, one at a time and together. */
const branchVariants = (key, seed) => {
  const branches = key.split(/\s+OR\s+/);
  const reads = branches.map((branch) => readKey(branch));
  if (branches.length < 2 || reads.some((read) => !read || !['solution', 'bound'].includes(read.kind))) return null;
  const values = reads.map((read) => approximate(read.value));
  if (new Set(values).size !== values.length) return null;
  const out = [];
  const dropped = [];
  const join = (parts, word = ' OR ') => parts.join(word);
  out.push(own(join([...branches].reverse()), 'branches in the other order', 'right'));
  out.push(own(join(branches.map((branch) => branch.replace(/\s+/g, ''))), 'no spaces inside the branches', 'right'));
  out.push(own(join(branches, ' or '), 'OR in small letters', 'open'));
  out.push(own(join(branches, ', '), 'a comma for OR', 'open'));
  out.push(own(branches[0], 'one branch left out', 'wrong'));
  out.push(own(branches[branches.length - 1], 'one branch left out', 'wrong'));
  // Distinct values joined by AND hold for no number; two outward rays joined by AND hold for none either.
  const outward = reads.every((read) => read.kind === 'bound') && branches.length === 2 && reads[0].relation.startsWith('<') && reads[1].relation.startsWith('>') && values[0] < values[1];
  if (reads.every((read) => read.kind === 'solution') || outward) out.push(own(join(branches, ' AND '), 'AND for OR', 'wrong'));
  branches.forEach((branch, index) => {
    if (index !== 0 && index !== branches.length - 1) return;
    const confirmed = confirmedVariants({ key: branch, facts: {}, seed });
    dropped.push(...confirmed.dropped.filter((variant) => INNER_CLASSES.has(variant.cls)));
    for (const variant of confirmed.variants) {
      if (!INNER_CLASSES.has(variant.cls)) continue;
      out.push({ ...variant, text: join(branches.map((one, at) => (at === index ? variant.text : one))), cls: `${index === 0 ? 'first' : 'last'} branch: ${variant.cls}` });
    }
  });
  return { kind: 'compound', variants: distinct(out, key), dropped };
};

const CHAIN = /^\s*(-?\d+(?:[./]\d+)?)\s*(<=|<)\s*([A-Za-z])\s*(<=|<)\s*(-?\d+(?:[./]\d+)?)\s*$/;

/** A chain key (`a < x < b`): read from the other side, written as two inequalities, and one slip away. */
const chainVariants = (key) => {
  const chain = CHAIN.exec(key);
  if (!chain) return null;
  const [, low, first, letter, second, high] = chain;
  const lowValue = exact(low);
  const highValue = exact(high);
  if (!lowValue || !highValue || approximate(lowValue) >= approximate(highValue)) return null;
  const shape = /\//.test(low) ? {} : { decimal: true };
  const out = [
    own(`${low}${first}${letter}${second}${high}`, 'no spaces', 'right'),
    own(`${high} ${TURNED[second]} ${letter} ${TURNED[first]} ${low}`, 'chain read from the other side', 'right'),
    own(`${letter} ${TURNED[first]} ${low} AND ${letter} ${second} ${high}`, 'chain written as two inequalities joined by AND', 'right', 'the same numbers, each inequality solved'),
    own(`${letter} ${second} ${high} AND ${letter} ${TURNED[first]} ${low}`, 'chain written as two inequalities joined by AND, other order', 'right', 'the same numbers, each inequality solved'),
    own(`${low} ${first} ${letter} and ${letter} ${second} ${high}`, 'chain written as two inequalities joined by a small and', 'open'),
    own(`${letter} ${TURNED[first]} ${low}, ${letter} ${second} ${high}`, 'chain written as two inequalities with a comma', 'open'),
    ...(first === '<=' || second === '<=' ? [own(`${low} ${first.replace('<=', '≤')} ${letter} ${second.replace('<=', '≤')} ${high}`, '≤ signs', 'right')] : []),
    own(`${low} ${OTHER_STRICTNESS[first]} ${letter} ${second} ${high}`, 'strict and not strict swapped (lower end)', 'wrong'),
    own(`${low} ${first} ${letter} ${OTHER_STRICTNESS[second]} ${high}`, 'strict and not strict swapped (upper end)', 'wrong'),
    own(`${high} ${first} ${letter} ${second} ${low}`, 'ends swapped', 'wrong', 'holds for no number'),
    own(`${low} ${TURNED[first]} ${letter} ${TURNED[second]} ${high}`, 'both signs turned', 'wrong', 'holds for no number'),
    own(`${letter} ${second} ${high}`, 'one end left out', 'wrong'),
    own(`${letter} ${TURNED[first]} ${low}`, 'one end left out', 'wrong'),
    own(`${letter} ${first} ${low} OR ${letter} ${TURNED[second]} ${high}`, 'the outside for the inside', 'wrong'),
    own(`${letter} ${TURNED[first]} ${low} OR ${letter} ${second} ${high}`, 'OR for AND', 'wrong', 'holds for every number'),
    own(`${numberText(add(lowValue, ONE), shape)} ${first} ${letter} ${second} ${high}`, 'lower end off by one', 'wrong'),
    own(`${low} ${first} ${letter} ${second} ${numberText(add(highValue, ONE), shape)}`, 'upper end off by one', 'wrong'),
    own(`${letter} = ${low} OR ${letter} = ${high}`, 'the two ends as an equation', 'wrong'),
  ];
  return { kind: 'chain', variants: distinct(out, key), dropped: [] };
};

/** Whether two right sides are the same formula: their exact values at five points (one differing point is enough to differ). */
const sameFormula = (left, right, letters) => {
  const points = [[2, 3, 5, 7, 11, 13], [-3, 5, -7, 11, 2, 17], [7, -2, 3, 13, -5, 19], [5, 7, 2, -3, 13, -11], [11, 13, -17, 2, 3, 5]];
  let agree = 0;
  for (const point of points) {
    const env = Object.fromEntries(letters.map((letter, index) => [letter, fraction(BigInt(point[index % point.length]), BigInt(1 + (index % 3)))]));
    let a;
    let b;
    try { a = valueAt(left, env); b = valueAt(right, env); } catch (error) { if (error instanceof Unread) continue; throw error; }
    if (!sameFraction(a, b)) return 'different';
    agree += 1;
  }
  return agree >= 4 ? 'same' : 'unread';
};

/** A literal key `u = …`: the same formula written another way, and one slip away, each checked at exact points. */
const literalRewrites = (key) => {
  const sides = /^\s*([A-Za-z])\s*=\s*(.+?)\s*$/.exec(key);
  if (!sides) return { variants: [], dropped: [] };
  const [, letter, right] = sides;
  const body = right.replace(/\s+/g, '');
  const candidates = [];
  const put = (formula, cls, expect, note = '') => candidates.push(own(`${letter} = ${formula}`, cls, expect, note));
  const flip = (sign) => (sign === '+' ? '-' : '+');
  const atom = '([A-Za-z]|\\d+)';
  let match = new RegExp(`^\\(${atom}([+-])${atom}\\)/${atom}$`).exec(body);
  if (match) {
    const [, a, sign, b, c] = match;
    put(`${a}/${c} ${sign} ${b}/${c}`, 'quotient split into two fractions', 'open', 'the solved-form rule');
    put(`(1/${c})*(${a} ${sign} ${b})`, 'quotient written as a product with the reciprocal', 'open', 'the solved-form rule');
    put(sign === '+' ? `(${b} + ${a})/${c}` : `(-${b} + ${a})/${c}`, 'terms of the numerator in the other order', 'right');
    put(`${a} ${sign} ${b}/${c}`, 'brackets of the numerator left out', 'wrong');
    put(`(${a} ${flip(sign)} ${b})/${c}`, 'sign slip in the numerator', 'wrong');
    put(`${c}/(${a} ${sign} ${b})`, 'quotient upside down', 'wrong');
    put(`(${a} ${sign} ${b})*${c}`, 'product for the quotient', 'wrong');
  }
  match = new RegExp(`^${atom}([+-])${atom}$`).exec(body);
  if (match) {
    const [, a, sign, b] = match;
    put(sign === '+' ? `${b} + ${a}` : `-${b} + ${a}`, 'terms in the other order', 'right');
    put(`${a} ${flip(sign)} ${b}`, 'sign slip', 'wrong');
    if (sign === '-') put(`${b} - ${a}`, 'difference the other way round', 'wrong');
  }
  match = new RegExp(`^${atom}/${atom}$`).exec(body);
  if (match) {
    const [, a, b] = match;
    put(`(1/${b})*${a}`, 'quotient written as a product with the reciprocal', 'open', 'the solved-form rule');
    put(`${b}/${a}`, 'quotient upside down', 'wrong');
    put(`${a}*${b}`, 'product for the quotient', 'wrong');
    put(`${a} - ${b}`, 'difference for the quotient', 'wrong');
  }
  match = new RegExp(`^${atom}\\*${atom}$`).exec(body);
  if (match) {
    const [, a, b] = match;
    put(`${b}*${a}`, 'factors in the other order', 'right');
    put(`${a}/${b}`, 'quotient for the product', 'wrong');
    put(`${a} + ${b}`, 'sum for the product', 'wrong');
  }
  const letters = lettersOf(key).filter((one) => one !== letter).sort();
  const variants = [];
  const dropped = [];
  for (const candidate of candidates) {
    const read = sameFormula(right, candidate.text.slice(candidate.text.indexOf('=') + 1), letters);
    const wanted = candidate.expect === 'wrong' ? 'different' : 'same';
    if (read === wanted) variants.push(candidate); else dropped.push({ ...candidate, read });
  }
  return { variants, dropped };
};

const raceVariants = (question, seed) => {
  const key = text(question.expectedFinalRelation).trim();
  const special = Object.keys(SPECIAL_WORDS).find((name) => SPECIAL_WORDS[name].toLowerCase() === key.toLowerCase());
  if (special) {
    const letter = text(question.solveFor || question.variable || 'x');
    return { kind: 'outcome', dropped: [], variants: distinct([
      own(SPECIAL_WORDS[special], 'the outcome as keyed', 'right'),
      own(SPECIAL_WORDS[special].toLowerCase(), 'the outcome in small letters', 'open'),
      own(SPECIAL_WORDS[special === 'noSolution' ? 'allReals' : 'noSolution'], 'the other special outcome', 'wrong'),
      own(`${letter} = 0`, 'a value for a special outcome', 'wrong'),
    ], key) };
  }
  if (/\sOR\s/.test(key)) return branchVariants(key, seed);
  const chain = chainVariants(key);
  if (chain) return chain;
  const read = readKey(key);
  if (!read) return null;
  if (read.kind === 'solution' || read.kind === 'bound') {
    const relation = read.kind === 'solution' ? '=' : read.relation;
    const valueText = key.slice(key.search(/[=<>]=?/)).replace(/^[=<>]=?\s*/, '').trim();
    return lineVariants({ letter: read.letter, relation, valueText, facts: {}, seed });
  }
  const confirmed = confirmedVariants({ key, facts: {}, seed });
  const rewrites = literalRewrites(key);
  return { kind: confirmed.kind || 'math', variants: distinct([...confirmed.variants, ...rewrites.variants], key), dropped: [...confirmed.dropped, ...rewrites.dropped] };
};

const runSolverRace = (run, { limit, draws }) => {
  const stats = corpusStats(run, 'solverRace');
  const seen = new Set();
  let taken = 0;
  outer: for (const structure of SOLVER_RACE_CATALOG) {
    for (let draw = 0; draw < Math.max(1, draws) * 3; draw += 1) {
      let question = null;
      try { question = generateSolverRaceQuestion(structure, `mass-${draw}`); } catch { question = null; }
      if (!question) { skip(stats, 'a structure that did not generate'); continue; }
      const key = text(question.expectedFinalRelation).trim();
      const identity = `${question.equation} | ${key}`;
      if (seen.has(identity)) { skip(stats, 'the same question as one already taken'); continue; }
      seen.add(identity);
      if (!run.mine()) continue;
      if (taken >= limit) break outer;
      taken += 1;
      stats.questions += 1;
      const id = `${structure.id}#${draw}`;
      const letter = text(question.solveFor || question.variable || 'x');
      // A linear key is recomputed; the absolute-value and literal ones are taken as stored.
      const solved = ['linearEquation', 'linearInequality'].includes(question.challengeFamily) ? solveLinear(question.equation, letter) : null;
      if (solved?.value) {
        const stored = splitRelation(key);
        const agrees = stored && stored.left === letter && stored.relation === (solved.relation || '=') && sameFraction(exact(stored.right), solved.value);
        if (!agrees) { skip(stats, 'the stored key is not the key recomputed here', { id, stored: key, recomputed: `${letter} ${solved.relation || '='} ${numberText(solved.value)}` }); continue; }
      } else skip(stats, 'a key not recomputed here (taken as stored)');
      let grading = null;
      try { grading = buildPrivateToolGrading(question); } catch { grading = null; }
      const ask = (variant) => ({
        // The race's own check answers true or something falsy; a caller reads it as yes or no.
        race: timedCall(run.timing, 'solverRace.race', () => yes(gradeSolverRaceRelation({ family: question.challengeFamily, expected: question.expectedFinalRelation, variable: letter, actual: variant.text }) === true)).verdict,
        ...(grading ? { path: timedCall(run.timing, 'solverRace.path', () => pathVerdict(gradePathResponse({ privateGrading: grading, raw: { finalRelation: variant.text } }))).verdict } : {}),
      });
      const built = raceVariants(question, id);
      if (!built) { skip(stats, 'a key this generator writes no variants for'); run.box('solverRace', 'unread', false); stats.boxes += 1; continue; }
      run.drop(built.dropped);
      const keyVerdicts = ask({ text: key });
      if (keyVerdicts.race !== 'right' || (grading && keyVerdicts.path !== 'right')) { skip(stats, 'the key itself is not marked right by the screen', { id, key, verdicts: keyVerdicts }); continue; }
      fileBox({ run, stats, corpus: 'solverRace', id, box: 'final relation', key, kind: `${question.challengeFamily}/${built.kind}`, variants: built.variants, ask, names: RACE_NAMES, student: RACE_NAMES, pairs: [['race', 'path']], screen: 'race' });
    }
  }
};

/* ------------------------------------------------------------------ 4. Graph the Line */

const LINE_NAMES = ['line'];
const lineVerdict = (result) => {
  const verdict = result?.verdict;
  if (verdict === LINE_VERDICT.CORRECT) return 'right';
  if (verdict === LINE_VERDICT.INCORRECT) return 'wrong';
  // Nothing is recorded: the student is told what to fix, or the entry is not one.
  if (verdict === LINE_VERDICT.FORM || verdict === LINE_VERDICT.INVALID || verdict === LINE_VERDICT.METHOD) return REFUSED;
  return `ungraded:${verdict}`;
};

const onLine = (line, point) => line.a * point.x + line.b * point.y === line.c;
const inView = (view, point) => point.x >= view.xMin && point.x <= view.xMax && point.y >= view.yMin && point.y <= view.yMax;
const latticePoints = (line, view) => {
  const out = [];
  for (let x = view.xMin; x <= view.xMax; x += 1) for (let y = view.yMin; y <= view.yMax; y += 1) if (onLine(line, { x, y })) out.push({ x, y });
  return out;
};
const pointsText = (points) => points.map((point) => `(${point.x}, ${point.y})`).join(' ');

/** Two placed points, by our own arithmetic: the line, another line, or not two points at all. */
const placedIs = (line, view, points) => {
  const [first, second] = points;
  if (!points.every((point) => Number.isInteger(point.x) && Number.isInteger(point.y) && inView(view, point))) return 'not placed';
  if (first.x === second.x && first.y === second.y) return 'not placed';
  return onLine(line, first) && onLine(line, second) ? 'right' : 'wrong';
};

const graphVariants = (question, dropped) => {
  const { line, view } = question;
  const lattice = latticePoints(line, view);
  if (lattice.length < 2) return [];
  const out = [];
  const put = (points, cls, named) => {
    const is = placedIs(line, view, points);
    // A class named wrong that is the line after all (x + y = c with its coordinates swapped) is not typed.
    if (named === 'wrong' && is === 'right') { dropped.push({ cls, read: 'the same line' }); return; }
    if (named === 'right' && is !== 'right') { dropped.push({ cls, read: is }); return; }
    out.push({ ...own(pointsText(points), cls, named), points });
  };
  const first = lattice[0];
  const second = lattice[1];
  const last = lattice[lattice.length - 1];
  const middle = lattice[Math.floor(lattice.length / 2)];
  put([first, second], 'two neighbouring points of the line', 'right');
  put([second, first], 'two neighbouring points of the line, placed in the other order', 'right');
  put([first, last], 'the two farthest points of the line', 'right');
  put([last, first], 'the two farthest points of the line, placed in the other order', 'right');
  if (middle !== first && middle !== last) put([middle, last], 'a middle point and an end point of the line', 'right');
  for (const anchor of list(question.anchors)) {
    const other = lattice.find((point) => point.x !== anchor.x || point.y !== anchor.y);
    if (other && onLine(line, anchor)) put([anchor, other], 'a key point and another point of the line', 'right');
  }
  const moved = (point, dx, dy) => ({ x: point.x + dx, y: point.y + dy });
  const shift = (point) => [moved(point, 0, 1), moved(point, 0, -1), moved(point, 1, 0), moved(point, -1, 0)].find((one) => inView(view, one) && !onLine(line, one)) || moved(point, 0, 1);
  put([first, shift(last)], 'one point off the line by one', 'wrong');
  put([shift(first), last], 'one point off the line by one', 'wrong');
  const slide = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dx, dy]) => [moved(first, dx, dy), moved(last, dx, dy)]).find((pair) => pair.every((point) => inView(view, point)) && placedIs(line, view, pair) === 'wrong');
  if (slide) put(slide, 'the line moved over by one (intercept off by one)', 'wrong');
  put([{ x: -first.x, y: first.y }, { x: -last.x, y: last.y }], 'the line reflected (sign error in the slope)', 'wrong');
  put([{ x: first.y, y: first.x }, { x: last.y, y: last.x }], 'x and y swapped in both points', 'wrong');
  put([first, { ...first }], 'the same point twice', 'wrong');
  put([first, { x: first.x, y: view.yMax + 1 }], 'a point outside the grid', 'wrong');
  return out;
};

/** The typed boxes of a build item, as exact values: the keyed line's own numbers. */
const buildKeys = (question) => {
  const { a, b, c } = question.line;
  const form = question.build.form;
  if (form === 'standard') return { A: whole(a), B: whole(b), C: whole(c) };
  if (b === 0) return null;
  const slope = fraction(BigInt(-a), BigInt(b));
  if (form === 'slopeIntercept') return { m: slope, b: fraction(BigInt(c), BigInt(b)) };
  const point = question.marked || question.spec?.point;
  if (form === 'pointSlope' && point && Number.isInteger(point.x) && Number.isInteger(point.y) && onLine(question.line, point)) return { y1: whole(point.y), m: slope, x1: whole(point.x) };
  return null;
};

/** The line the typed boxes spell, by our own arithmetic, against the keyed line: 'same' | 'different' | 'unread'. */
const builtIs = (question, typed) => {
  const form = question.build.form;
  const values = Object.fromEntries(Object.entries(typed).map(([name, value]) => [name, exact(value)]));
  if (Object.values(values).some((value) => !value)) return 'unread';
  const spelled = form === 'standard' ? [values.A, values.B, values.C]
    : form === 'slopeIntercept' ? [values.m, whole(-1), negate(values.b)]
      : [values.m, whole(-1), subtract(multiply(values.m, values.x1), values.y1)];
  if (isZero(spelled[0]) && isZero(spelled[1])) return 'different';
  const keyed = [question.line.a, question.line.b, question.line.c].map(whole);
  const cross = (i, j) => subtract(multiply(spelled[i], keyed[j]), multiply(spelled[j], keyed[i]));
  return isZero(cross(0, 1)) && isZero(cross(0, 2)) && isZero(cross(1, 2)) ? 'same' : 'different';
};

const runLineGraph = (run, { limit, draws }) => {
  const stats = corpusStats(run, 'lineGraph');
  const seen = new Set();
  let taken = 0;
  const common = { run, stats, corpus: 'lineGraph', names: LINE_NAMES, student: LINE_NAMES, pairs: [], screen: 'line' };
  outer: for (const slot of listLineSlots()) {
    for (let draw = 0; draw < Math.max(1, draws) * 2; draw += 1) {
      for (const nameStyle of slot.itemType === 'graph' ? ['choice'] : ['choice', 'build']) {
        let question = null;
        try { question = generateLineQuestionForSlot({ slot, seedText: `mass-${draw}`, config: { nameStyle } }); } catch { question = null; }
        if (!question) { skip(stats, 'a slot that did not generate'); continue; }
        const id = `${slot.itemType}/${slot.form}/${slot.variant}/${slot.tier}#${draw}:${question.answerStyle}`;
        const identity = JSON.stringify([question.itemType, question.answerStyle, question.form, question.line, question.view, question.build?.form || null, question.marked || null, list(question.choices).map((choice) => choice.line)]);
        if (seen.has(identity)) { skip(stats, 'the same question as one already taken'); continue; }
        seen.add(identity);
        if (!run.mine()) continue;
        if (taken >= limit) break outer;
        stats.questions += 1;
        const dropped = [];
        const lineText = `${question.line.a}x + ${question.line.b}y = ${question.line.c}`;

        if (question.itemType === 'graph') {
          taken += 1;
          const variants = graphVariants(question, dropped);
          run.drop(dropped);
          fileBox({ ...common, id, box: 'two points', key: lineText, kind: 'graph', variants, ask: (variant) => ({ line: timedCall(run.timing, 'lineGraph.line', () => lineVerdict(checkLineAnswer({ question, points: variant.points }))).verdict }) });
          continue;
        }
        if (question.answerStyle === 'choice') {
          taken += 1;
          // A choice is right when its own line is the keyed line, whichever choice the key names.
          const sameAsKey = (line) => line && line.a * question.line.b === question.line.a * line.b && line.a * question.line.c === question.line.a * line.c && line.b * question.line.c === question.line.b * line.c && (line.a !== 0 || line.b !== 0);
          const variants = list(question.choices).map((choice) => ({ ...own(text(choice.equation?.text || choice.id), choice.id === question.answerChoice ? 'the keyed choice' : sameAsKey(choice.line) ? 'another choice that is the same line' : 'another choice', sameAsKey(choice.line) ? 'right' : 'wrong'), choiceId: choice.id }));
          fileBox({ ...common, id, box: 'choice', key: lineText, kind: 'choice', variants, ask: (variant) => ({ line: timedCall(run.timing, 'lineGraph.line', () => lineVerdict(checkChoiceAnswer({ question, choiceId: variant.choiceId }))).verdict }) });
          continue;
        }
        const keys = question.build ? buildKeys(question) : null;
        if (!keys) { skip(stats, 'a build item whose boxes could not be recomputed'); continue; }
        const keyTexts = Object.fromEntries(Object.entries(keys).map(([name, value]) => [name, numberText(value)]));
        const ask = (typed) => ({ line: timedCall(run.timing, 'lineGraph.line', () => lineVerdict(checkEquationAnswer({ question, fields: typed }))).verdict });
        if (ask(keyTexts).line !== 'right') { skip(stats, 'the key itself is not marked right by the screen', { id, key: keyTexts }); continue; }
        const form = question.build.form;
        for (const name of Object.keys(keyTexts)) {
          taken += 1;
          const confirmed = confirmedVariants({ key: keyTexts[name], facts: {}, seed: id });
          const variants = [];
          for (const variant of confirmed.variants) {
            const is = builtIs(question, { ...keyTexts, [name]: variant.text });
            // A slip in this box that leaves the line as it was (x1 on a level line) is not a slip.
            if (variant.expect === 'wrong' && is === 'same') { dropped.push({ ...variant, read: 'the same line' }); continue; }
            if (variant.expect === 'right' && is === 'different') { dropped.push({ ...variant, read: 'another line' }); continue; }
            variants.push({ ...variant, typed: { ...keyTexts, [name]: variant.text } });
          }
          run.drop([...confirmed.dropped, ...dropped.splice(0)]);
          fileBox({ ...common, id, box: `${form} ${name}`, key: keyTexts[name], kind: `build/${confirmed.kind}`, variants, ask: (variant) => ask(variant.typed) });
        }
        // The whole equation: the same line in another writing, and the right numbers in the wrong boxes.
        taken += 1;
        const whole3 = [];
        const put = (typed, cls, named, note = '') => {
          const is = builtIs(question, typed);
          const expect = named === 'wrong' ? (is === 'different' ? 'wrong' : null) : (is === 'same' ? named : null);
          if (!expect) { dropped.push({ cls, read: is }); return; }
          whole3.push({ ...own(Object.entries(typed).map(([name, value]) => `${name}=${value}`).join(' '), cls, expect, note), typed });
        };
        const scaled = (factor) => Object.fromEntries(Object.entries(keys).map(([name, value]) => [name, numberText(multiply(value, whole(factor)))]));
        if (form === 'standard') {
          put(scaled(2), 'every coefficient doubled', 'open', 'the same line, not in lowest whole numbers');
          put(scaled(-1), 'every sign turned', 'open', 'the same line');
          put({ A: keyTexts.B, B: keyTexts.A, C: keyTexts.C }, 'the right numbers in the wrong boxes', 'wrong');
          put({ A: keyTexts.A, B: keyTexts.C, C: keyTexts.B }, 'the right numbers in the wrong boxes', 'wrong');
        } else if (form === 'slopeIntercept') {
          put({ m: keyTexts.b, b: keyTexts.m }, 'the right numbers in the wrong boxes', 'wrong');
          put({ m: numberText(negate(keys.m)), b: keyTexts.b }, 'sign error in the slope', 'wrong');
          if (!isZero(keys.m)) put({ m: numberText(divide(ONE, keys.m)), b: keyTexts.b }, 'slope upside down', 'wrong');
        } else {
          put({ ...keyTexts, x1: keyTexts.y1, y1: keyTexts.x1 }, 'the right numbers in the wrong boxes', 'wrong');
          put({ ...keyTexts, x1: numberText(negate(keys.x1)), y1: numberText(negate(keys.y1)) }, 'the signs of the point turned', 'wrong');
          const another = latticePoints(question.line, question.view).find((point) => !sameFraction(whole(point.x), keys.x1));
          if (another) put({ ...keyTexts, x1: text(another.x), y1: text(another.y) }, 'another point of the line', 'open', 'the same line, not through the marked point');
        }
        run.drop(dropped);
        fileBox({ ...common, id, box: `${form} equation`, key: Object.entries(keyTexts).map(([name, value]) => `${name}=${value}`).join(' '), kind: 'build/equation', variants: whole3, ask: (variant) => ask(variant.typed) });
      }
    }
  }
};

/* ------------------------------------------------------------------ 5. The ordinary one-box types */

const SCALAR_NAMES = ['device', 'server'];
const SCALAR_GRADERS = { literal: gradeLiteralResponse, fraction: gradeFractionResponse, orderedPair: gradeOrderedPairResponse, system: gradeSystemResponse };

// Questions of each type in each shape its key is stored in (the shapes the fuzz harness's own list holds).
const AUTHORED_SCALARS = [
  { type: 'literal', prompt: 'Solve A = lw for w.', solveFor: 'w', acceptedAnswers: ['w = A/l', 'A/l'] },
  { type: 'literal', prompt: 'Solve I = Prt for r.', solveFor: 'r', acceptedAnswers: ['r = I/(Pt)', '\\frac{I}{Pt}'] },
  { type: 'literal', prompt: 'Solve C = 2πr for r.', solveFor: 'r', acceptedAnswers: ['r = C/(2π)', 'r=\\frac{C}{2\\pi}'] },
  { type: 'literal', prompt: 'Solve y = mx + b for x.', solveFor: 'x', acceptedAnswers: ['x = (y - b)/m', '(y - b)/m'] },
  { type: 'literal', prompt: 'How many are left?', acceptedAnswers: ['1,250'] },
  { type: 'orderedPair', prompt: 'Name the vertex.', answer: [2, -3] },
  { type: 'orderedPair', prompt: 'Name the intercept.', answer: '(1/2, 0)' },
  { type: 'orderedPair', prompt: 'Name the point.', solution: ['\\frac{3}{4}', '-1.5'] },
  { type: 'system', prompt: 'Solve the system.', equationsLatex: ['y = 2x + 1', 'y = -x + 4'], solution: [1, 3] },
  { type: 'system', prompt: 'Solve the system.', equationsLatex: ['2x + y = 9', 'x - y = 0'], answer: { x: 3, y: 3 } },
  { type: 'system', prompt: 'Solve the system.', equationsLatex: ['x + y = 1', 'x - y = 0'], answer: '(1/2, 1/2)' },
  { type: 'fraction', prompt: 'Write in lowest terms.', answer: '3/4' },
  { type: 'fraction', prompt: 'Add.', num1: 1, den1: 4, num2: 1, den2: 2, ansNum: 3, ansDen: 4 },
  { type: 'fraction', prompt: 'Add.', num1: 1, den1: 2, num2: 1, den2: 3, ansNum: 5, ansDen: 6 },
  { type: 'fraction', prompt: 'Add.', num1: 2, den1: 3, num2: 5, den2: 6, ansNum: 3, ansDen: 2 },
];

const scalarQuestions = (seats) => {
  const out = [];
  for (const question of demoQuestions()) {
    if (question.type !== 'literal') continue;
    const instance = generateQuestion(question, 'mass-0');
    if (instance) out.push({ id: `demo:${question.questionId}`, question: plain(instance) });
  }
  for (const entry of Object.values(QUESTION_TYPE_CATALOG)) {
    if (entry?.example && Object.hasOwn(SCALAR_GRADERS, entry.example.type)) out.push({ id: `catalog:${entry.example.type}`, question: { questionId: `catalog-${entry.example.type}`, ...plain(entry.example) } });
  }
  AUTHORED_SCALARS.forEach((question, index) => out.push({ id: `authored:${question.type}:${index}`, question: { questionId: `authored-${index}`, ...question } }));
  for (const { source, question } of familyQuestionCorpus({ perFamily: Math.max(1, seats) })) {
    if (['literal', 'fraction', 'orderedPair'].includes(question.type) && !Array.isArray(question.workflow)) out.push({ id: source, question });
  }
  return out;
};

/** The key of a one-box question, and the other answers it lists. */
const scalarKey = (question) => {
  const scalar = (value) => typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value));
  const pair = (value) => (Array.isArray(value) ? pairKeyText(value) : value && typeof value === 'object' ? pairKeyText([value.x, value.y]) : scalar(value) ? text(value) : null);
  if (question.type === 'literal') {
    const accepted = list(question.acceptedAnswers).filter(scalar).map(text);
    return accepted.length ? { key: accepted[0], accepted: accepted.slice(1) } : null;
  }
  if (question.type === 'orderedPair') { const key = pair(question.answer || question.solution); return key ? { key, accepted: [] } : null; }
  if (question.type === 'system') { const key = pairKeyText(systemSolutionKey(question)); return key ? { key, accepted: [] } : null; }
  if (scalar(question.answer)) return { key: text(question.answer), accepted: [] };
  if (question.ansNum !== undefined && question.ansDen !== undefined) return { key: `${question.ansNum}/${question.ansDen}`, accepted: [] };
  return null;
};

const runScalar = (run, { limit, seats }) => {
  const stats = corpusStats(run, 'scalar');
  const seen = new Set();
  let taken = 0;
  for (const { id, question } of scalarQuestions(seats)) {
    const keyed = scalarKey(question);
    if (!keyed) { skip(stats, `a ${question.type} question with no key this reads`, { id }); continue; }
    const identity = JSON.stringify([question.type, keyed, question.solveFor || null, question.prompt || null]);
    if (seen.has(identity)) { skip(stats, 'the same question as one already taken'); continue; }
    seen.add(identity);
    // A sum of two fractions carries its operands: the key must be their sum.
    if (question.type === 'fraction' && [question.num1, question.den1, question.num2, question.den2].every((value) => Number.isInteger(value)) && (question.operation === undefined || question.operation === '+')) {
      const sum = add(fraction(BigInt(question.num1), BigInt(question.den1)), fraction(BigInt(question.num2), BigInt(question.den2)));
      if (!sameFraction(sum, exact(keyed.key))) { skip(stats, 'the stored key is not the key recomputed here', { id, stored: keyed.key, recomputed: numberText(sum) }); continue; }
    }
    if (question.type === 'system') {
      const read = readKey(keyed.key);
      const solved = read?.kind === 'pair' ? solveTwoByTwo(list(question.equationsLatex || question.equations).map(text), ['x', 'y']) : null;
      if (solved && !(sameFraction(solved.x, fraction(read.x.n, read.x.d)) && sameFraction(solved.y, fraction(read.y.n, read.y.d)))) { skip(stats, 'the stored key is not the key recomputed here', { id, stored: keyed.key, recomputed: `(${numberText(solved.x)}, ${numberText(solved.y)})` }); continue; }
    }
    if (!run.mine()) continue;
    if (taken >= limit) break;
    taken += 1;
    stats.questions += 1;
    const grade = SCALAR_GRADERS[question.type];
    const ask = (variant) => ordinaryVerdicts('scalar', grade, question, variant.text, run.timing);
    // A fraction box asks for a fraction in lowest terms: any other writing of the value is a rule.
    const facts = { ...factsOf(question, {}), ...(question.type === 'fraction' ? { fractionAsked: true, simplestAsked: true, improperAsked: true } : {}) };
    const { kind, variants, dropped } = confirmedVariants({ key: keyed.key, accepted: keyed.accepted, field: question.solveFor ? { solveFor: question.solveFor } : {}, facts, seed: id });
    run.drop(dropped);
    const keyVerdicts = ask({ text: keyed.key });
    if (keyVerdicts.device !== 'right') { skip(stats, 'the key itself is not marked right by the screen', { id, key: keyed.key, verdicts: keyVerdicts }); run.box('scalar', `${question.type}/${kind}`, false); stats.boxes += 1; continue; }
    fileBox({ run, stats, corpus: 'scalar', id, box: question.type, key: keyed.key, kind: `${question.type}/${kind}`, variants, ask, names: SCALAR_NAMES, student: SCALAR_NAMES, pairs: [['device', 'server']], screen: 'device' });
  }
};

/* ------------------------------------------------------------------ the five, by name */

const CORPUS_RUNNERS = { stepAlgebra: runStepAlgebra, systems: runSystems, solverRace: runSolverRace, lineGraph: runLineGraph, scalar: runScalar };

/**
 * Run the structured corpora into `run` (run.mjs createRun).
 *
 *   corpora  any of stepAlgebra, systems, solverRace, lineGraph, scalar
 *   limit    stop after this many boxes of each corpus
 *   seats    Question Family seats drawn per lesson slot and per family
 *   draws    seeded draws: 3 x draws of each Solver Race structure, 2 x draws of each line slot
 *
 * What each corpus took, set aside and why is left in run.counts.structured.
 */
export const runStructured = async (run, { corpora = Object.keys(CORPUS_RUNNERS), limit = Infinity, seats = 2, draws = 1 } = {}) => {
  for (const corpus of corpora) {
    const runner = CORPUS_RUNNERS[corpus];
    if (runner) runner(run, { limit, seats, draws });
  }
};
