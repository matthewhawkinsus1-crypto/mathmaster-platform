/*
 * Shared grader for the `radicalWorkshop` registry tool — run by the browser
 * tool for its feedback, by QuestionEngine for the recorded verdict, and by
 * the server as the authority. See ../toolGraderDefinition.mjs and
 * docs/platform/RADICAL_EXPRESSIONS_TOOL.md §4.
 *
 * Every key is recomputed from the question's own radicand, base, index and
 * power (radicalWorkshopModel.mjs); equality is exact (radicalMath.mjs), so
 * any way of writing an equal answer is equal, and "simplest" is a list of
 * named conditions, each with its own message.
 *
 *   simplify    factor (weight 1, unless factorStep is false) · result (2)
 *   toExponent  coefficient (1, only when the radical has one) · base (1) · exponent (2)
 *   toRadical   coefficient (1, only when it has one) · index (1) · radicand (1)
 *               · form (1, only when the question fixes where the power goes)
 *
 * Messages name the condition or the likely mistake, never the answer. Each
 * message is a fixed English template with its mathematics in $…$ slots, so the
 * Spanish pack (esSupport.js, radicalWorkshopFixes) can translate every one.
 */
import declaration from '../declarations/radicalWorkshop.mjs';
import { bindToolGrader } from '../toolGraderDefinition.mjs';
import { gradedResult, ungradedResult } from '../gradingResult.mjs';
import {
  extractablePiece,
  fromInteger,
  hasWholeExponents,
  integerOf,
  isPerfectPower,
  monomialLatex,
  monomialText,
  multipliedBack,
  multiply,
  numericPart,
  raise,
  radicalValue,
  rational,
  readMonomial,
  readWholeNumber,
  rootLatex,
  rootWord,
  sameValue,
  signedVariables,
  simplestRadical,
  variablePart,
  variablesOf,
} from '../../toolMath/radicalWorkshop/radicalMath.mjs';
import { coefficientBeside, readRadicalWorkshopQuestion } from '../../toolMath/radicalWorkshop/radicalWorkshopModel.mjs';

/* ---------------------------------------------------------------- messages */

const m = (value) => `$${value}$`;
const fill = (template, slots) => template.replace(/\{(\d)\}/g, (whole, n) => (slots[Number(n) - 1] === undefined ? whole : m(slots[Number(n) - 1])));

const perWord = (build) => Object.fromEntries(['square', 'cube'].map((word) => [word, build(word)]));

/**
 * Every sentence the grader can say, by key. `{n}` is a mathematics slot.
 * Keys that depend on the root's index ('square' | 'cube') are objects.
 * tests/platform/radicalWorkshopLanguage.test.mjs translates every one.
 */
export const RADICAL_WORKSHOP_MESSAGES = Object.freeze({
  factorWhole: 'Write each factor with whole-number exponents.',
  factorProduct: 'Your two factors do not multiply back to {1}.',
  negativeUnderEven: 'Use positive factors under a square root.',
  notPerfectNumber: perWord((word) => `The first factor must be a perfect ${word}, and {1} is not one.`),
  notPerfectVariable: perWord((word) => `The first factor must be a perfect ${word}: the exponent of {1} is not a multiple of {2}.`),
  notLargest: perWord((word) => `A larger perfect ${word} fits: the leftover {1} still holds one.`),
  resultWhole: 'Write the result with whole-number exponents: what stays under the root goes inside.',
  notReal: 'A square root of a negative number is not a real number.',
  coefficientDropped: 'The {1} that was already outside the root multiplies what comes out too.',
  cubeAsSquare: 'This is a cube root: look for a perfect cube factor, such as {1}, {2} or {3}.',
  dividedNotRooted: perWord((word) => `The ${word} root of a number is the number whose ${word} it is, not a part of it.`),
  numberMismatch: 'The number part is not equal yet. Multiply back to check: the number outside to the power {1}, times the number inside, should give {2}.',
  variableMismatch: perWord((word) => `For {1} under a ${word} root, divide the exponent by {2}: the whole-number quotient comes out, and the remainder stays inside.`),
  absMissing: 'An even root is never negative, but {1} can be. Write it in absolute value bars.',
  negativeInside: 'Not simplest yet: take the negative sign out of the cube root.',
  perfectFactorInside: perWord((word) => `Not simplest yet: {1} still has a perfect ${word} factor. Take it out too.`),
  variableInside: perWord((word) => `Not simplest yet: {1} under a ${word} root still holds {2}.`),
  absExtra: 'Not simplest yet: {1} needs no absolute value bars here.',
  coefficientChanged: 'The {1} in front stays in front: rewriting the root does not change it.',
  coefficientRaised: 'The {1} is outside the root, so it is not raised to the power. Keep it in front.',
  baseWrong: 'The base of the power is what is under the root.',
  zeroDenominator: 'An exponent cannot have a denominator of {1}.',
  notReduced: 'Not simplest yet: {1} is right, but it is not in lowest terms.',
  swapped: 'The index of the root is the denominator of the exponent, and the power is the numerator.',
  multiplied: 'A root is a fractional exponent: the index divides the power, it does not multiply it.',
  powerMissing: 'Keep the power: it is the numerator of the exponent.',
  indexMissing: 'The index of the root belongs in the denominator of the exponent.',
  exponentWrong: 'The exponent is the power over the index.',
  swappedRadical: 'The denominator of the exponent is the index of the root, and the numerator is the power.',
  radicalNotReduced: 'Not simplest yet: the index and the power share a factor. Use the exponent in lowest terms.',
  indexWrong: 'The index of the root is the denominator of the exponent.',
  coefficientInside: 'The {1} is not raised to the exponent, so it stays outside the root.',
  radicandWrong: 'Under the root goes the base, raised to the numerator of the exponent.',
  formInside: 'The question asks for the power inside the root.',
  formOutside: 'The question asks for the power outside the root, on the root.',
});

const say = (key, slots = [], word = null) => {
  const entry = RADICAL_WORKSHOP_MESSAGES[key];
  const template = typeof entry === 'string' ? entry : entry[word || 'square'];
  return { key, text: fill(template, slots.map(String)) };
};

/* ----------------------------------------------------------------- helpers */

const slot = (value) => (typeof value === 'string' ? value.slice(0, 60) : (typeof value === 'number' && Number.isFinite(value) ? String(value) : ''));
const read = (value) => readMonomial(slot(value));
const whole = (value) => readWholeNumber(slot(value));
const part = (id, label, weight, fields) => ({ id, label, weight, ...fields });
const incomplete = (id, label, weight, response = '') => part(id, label, weight, { isComplete: false, isCorrect: false, response, message: null });
const verdict = (id, label, weight, response, message) => part(id, label, weight, { isComplete: true, isCorrect: !message, response, message: message || null });
const latex = (monomial) => monomialLatex(monomial);
const powerLatex = (letter, exponent) => (exponent === 1 ? letter : `${letter}^{${exponent}}`);

/* ---------------------------------------------------------------- simplify */

const factorDiagnosis = (model, perfectText, leftoverText) => {
  const n = model.index;
  const word = rootWord(n);
  const perfect = read(perfectText);
  const leftover = read(leftoverText);
  if (!perfect.ok || !leftover.ok) return { complete: false };
  const P = perfect.value;
  const L = leftover.value;
  if (!hasWholeExponents(P) || !hasWholeExponents(L)) return { complete: true, message: say('factorWhole') };
  if (!sameValue(multiply(P, L), model.radicand)) return { complete: true, message: say('factorProduct', [latex(model.radicand)]) };
  if (P.sign < 0 && n % 2 === 0) return { complete: true, message: say('negativeUnderEven') };
  if (!isPerfectPower(P, n)) {
    const number = numericPart(P);
    if (!isPerfectPower({ ...number, sign: 1 }, n)) return { complete: true, message: say('notPerfectNumber', [Math.abs(integerOf(number))], word) };
    const letter = Object.keys(P.vars).sort().find((key) => P.vars[key][0] % n !== 0);
    return { complete: true, message: say('notPerfectVariable', [letter, n], word) };
  }
  if (extractablePiece(L, n)) return { complete: true, message: say('notLargest', [latex(L)], word) };
  return { complete: true, message: null };
};

const resultDiagnosis = (model, outsideText, insideText) => {
  const n = model.index;
  const word = rootWord(n);
  const outside = read(outsideText);
  const inside = read(insideText);
  if (!outside.ok || !inside.ok) return { complete: false };
  const O = outside.value;
  const I = inside.value;
  if (!hasWholeExponents(O) || !hasWholeExponents(I)) return { complete: true, message: say('resultWhole') };
  const value = radicalValue(O, n, I);
  if (!value) return { complete: true, message: say('notReal') };
  const { expected } = model;
  const target = radicalValue(expected.outside, n, expected.inside);
  if (!sameValue(value, target)) {
    if (!sameValue(numericPart(value), numericPart(target))) {
      const c = model.coefficient;
      if (c !== 1 && sameValue(numericPart(multiply(value, fromInteger(c))), numericPart(target))) {
        return { complete: true, message: say('coefficientDropped', [c]) };
      }
      if (n === 3 && model.radicand.sign > 0) {
        const asSquare = simplestRadical({ index: 2, coefficient: c, radicand: model.radicand, assumePositive: true });
        if (asSquare && sameValue(numericPart(O), numericPart(asSquare.outside)) && sameValue(numericPart(I), numericPart(asSquare.inside))) {
          return { complete: true, message: say('cubeAsSquare', [8, 27, 64]) };
        }
      }
      const perfectNumber = integerOf(numericPart(expected.perfect));
      if (Number.isInteger(perfectNumber) && Math.abs(perfectNumber) > 1 && perfectNumber % n === 0
        && integerOf(numericPart(O)) === c * (perfectNumber / n) && sameValue(numericPart(I), numericPart(expected.inside))) {
        return { complete: true, message: say('dividedNotRooted', [], word) };
      }
      const back = integerOf(numericPart(multipliedBack(c, n, model.radicand)));
      return { complete: true, message: say('numberMismatch', [n, back]) };
    }
    const letter = variablesOf(value, target).find((key) => !sameValue(variablePart(value, key), variablePart(target, key)));
    const original = model.radicand.vars[letter]?.[0] || 0;
    return { complete: true, message: say('variableMismatch', [powerLatex(letter, original), n], word) };
  }
  // Equal on the map. Absolute value next: √(x²) is |x|, not x. The variables
  // left signed outside must be none, or exactly the radicand's odd-exponent
  // variables (simplestRadical): any other choice is negative somewhere the
  // radical is defined.
  const required = expected.absVars;
  const signed = signedVariables(O);
  const oddVars = expected.oddVars;
  const signedAllowed = !expected.signsMatter || signed.length === 0
    || (signed.length === oddVars.length && signed.every((letter) => oddVars.includes(letter)));
  if (!signedAllowed) {
    const missing = signed.find((letter) => !oddVars.includes(letter)) || signed[0];
    const q = expected.outside.vars[missing]?.[0] || 1;
    return { complete: true, message: say('absMissing', [powerLatex(missing, q)]) };
  }
  if (I.sign < 0) return { complete: true, message: say('negativeInside') };
  const piece = extractablePiece(I, n);
  if (piece?.kind === 'number') return { complete: true, message: say('perfectFactorInside', [latex(numericPart(I))], word) };
  if (piece?.kind === 'variable') {
    return { complete: true, message: say('variableInside', [powerLatex(piece.letter, piece.exponent[0]), powerLatex(piece.letter, n)], word) };
  }
  const extra = [...O.abs.filter((letter) => !required.includes(letter)), ...I.abs].sort()[0];
  if (extra) return { complete: true, message: say('absExtra', [extra]) };
  return { complete: true, message: null };
};

const simplifyParts = (model, work) => {
  const parts = [];
  if (model.factorStep) {
    const diagnosis = factorDiagnosis(model, work.perfect, work.leftover);
    const response = [slot(work.perfect), slot(work.leftover)].filter(Boolean).join(' · ');
    parts.push(diagnosis.complete ? verdict('factor', 'Factoring step', 1, response, diagnosis.message) : incomplete('factor', 'Factoring step', 1, response));
  }
  const diagnosis = resultDiagnosis(model, work.outside, work.inside);
  const response = slot(work.outside) || slot(work.inside) ? `${slot(work.outside)} ${rootWord(model.index)} root of (${slot(work.inside)})` : '';
  parts.push(diagnosis.complete ? verdict('result', 'Simplified radical', 2, response, diagnosis.message) : incomplete('result', 'Simplified radical', 2, response));
  return parts;
};

/* -------------------------------------------------------------- toExponent */

const coefficientPart = (model, value) => {
  const c = model.coefficient;
  const typed = read(value);
  if (!typed.ok) return incomplete('coefficient', 'Coefficient', 1, slot(value));
  return verdict('coefficient', 'Coefficient', 1, slot(value), sameValue(typed.value, fromInteger(c)) ? null : say('coefficientChanged', [c]));
};

const exponentMessage = ({ numerator: N, denominator: D }, { power: mPower, index: n, reduce }) => {
  if (D === 0) return say('zeroDenominator', [0]);
  const given = rational(N, D);
  const target = rational(mPower, n);
  if (given[0] === target[0] && given[1] === target[1]) return reduce && rational(N, D)[1] !== D ? say('notReduced', [`\\frac{${N}}{${D}}`]) : null;
  if (rational(n, mPower).every((value, i) => value === given[i])) return say('swapped');
  if (given[1] === 1 && given[0] === mPower * n) return say('multiplied');
  if (mPower > 1 && given[0] === 1 && given[1] === n) return say('powerMissing');
  if (given[1] === 1 && given[0] === mPower) return say('indexMissing');
  return say('exponentWrong');
};

const toExponentParts = (model, work) => {
  const parts = [];
  const c = model.coefficient;
  if (c !== 1) parts.push(coefficientPart(model, work.coefficient));
  const base = read(work.base);
  const N = whole(work.numerator);
  const D = whole(work.denominator);
  const expectedBase = model.base.monomial;
  const exponentDone = N.ok && D.ok;
  const studentValue = exponentDone && base.ok && D.value !== 0 ? raise(base.value, rational(N.value, D.value)) : null;
  const target = raise(expectedBase, model.exponent);
  const reduced = exponentDone && D.value !== 0 && rational(N.value, D.value)[1] === D.value;
  // A numeric base may be written another way with the same value (∜(9²) as
  // 9^(1/2), 3^(1/1) or 81^(1/4)); a letter base is that letter.
  const valueMatches = Boolean(studentValue) && sameValue(studentValue, target);
  if (!base.ok) parts.push(incomplete('base', 'Base', 1, slot(work.base)));
  else {
    let message = null;
    if (!sameValue(base.value, expectedBase) && !(model.base.kind === 'number' && valueMatches)) {
      message = c !== 1 && sameValue(base.value, multiply(fromInteger(c), expectedBase)) ? say('coefficientRaised', [c]) : say('baseWrong');
    }
    parts.push(verdict('base', 'Base', 1, slot(work.base), message));
  }
  const response = exponentDone ? `${N.value}/${D.value}` : '';
  if (!exponentDone) parts.push(incomplete('exponent', 'Exponent', 2, response));
  else if (base.ok && !sameValue(base.value, expectedBase) && model.base.kind === 'number' && valueMatches) {
    parts.push(verdict('exponent', 'Exponent', 2, response, model.reduceExponent && !reduced ? say('notReduced', [`\\frac{${N.value}}{${D.value}}`]) : null));
  } else {
    parts.push(verdict('exponent', 'Exponent', 2, response, exponentMessage(
      { numerator: N.value, denominator: D.value },
      { power: model.power, index: model.index, reduce: model.reduceExponent },
    )));
  }
  return parts;
};

/* --------------------------------------------------------------- toRadical */

const toRadicalParts = (model, work) => {
  const parts = [];
  const c = model.coefficient;
  if (c !== 1) parts.push(coefficientPart(model, work.coefficient));
  const index = whole(work.index);
  const base = read(work.base);
  // An empty power slot is the first power: ∛x, not ∛x¹.
  const powerText = slot(work.power).trim();
  const power = powerText ? whole(powerText) : (base.ok ? { ok: true, value: 1 } : { ok: false });
  const placement = ['inside', 'outside'].includes(work.placement) ? work.placement : '';
  const b = model.base.monomial;
  const radicand = base.ok && power.ok ? raise(base.value, rational(power.value, 1)) : null;
  const target = raise(b, rational(model.numerator, 1));
  const swapped = index.ok && power.ok && base.ok && index.value === model.numerator && power.value === model.denominator && sameValue(base.value, b);

  if (!index.ok) parts.push(incomplete('index', 'Index', 1, slot(work.index)));
  else {
    let message = null;
    const k = index.value / model.denominator;
    if (index.value < 2) message = say('indexWrong');
    else if (swapped) message = say('swappedRadical');
    else if (index.value !== model.denominator) {
      message = Number.isInteger(k) && radicand && sameValue(radicand, raise(b, rational(model.numerator * k, 1))) ? say('radicalNotReduced') : say('indexWrong');
    }
    parts.push(verdict('index', 'Index', 1, slot(work.index), message));
  }

  const radicandResponse = base.ok ? `${slot(work.base)}^${power.ok ? power.value : '?'}` : slot(work.base);
  if (!radicand || !placement) parts.push(incomplete('radicand', 'Radicand', 1, radicandResponse));
  else {
    let message = null;
    const k = index.ok ? index.value / model.denominator : 1;
    const scaledTarget = Number.isInteger(k) && k > 1 ? raise(b, rational(model.numerator * k, 1)) : target;
    if (swapped) message = say('swappedRadical');
    else if (!sameValue(radicand, target) && !sameValue(radicand, scaledTarget)) {
      const coefficientIn = c !== 1 && (
        sameValue(radicand, raise(multiply(fromInteger(c), b), rational(model.numerator, 1)))
        || sameValue(radicand, multiply(fromInteger(c), target))
      );
      message = coefficientIn ? say('coefficientInside', [c]) : say('radicandWrong');
    }
    parts.push(verdict('radicand', 'Radicand', 1, radicandResponse, message));
  }

  if (model.radicalForm !== 'any') {
    if (!placement) parts.push(incomplete('form', 'Where the power goes', 1, ''));
    else parts.push(verdict('form', 'Where the power goes', 1, placement, placement === model.radicalForm ? null : say(model.radicalForm === 'inside' ? 'formInside' : 'formOutside')));
  }
  return parts;
};

/* ------------------------------------------------------------------ public */

const PART_BUILDERS = { simplify: simplifyParts, toExponent: toExponentParts, toRadical: toRadicalParts };

/** Every part of the work, with the message for each one that is wrong. */
export const radicalWorkshopDiagnosis = (question, work = {}) => {
  const model = readRadicalWorkshopQuestion(question);
  if (model.errors.length) return { model, parts: null };
  const safeWork = work && typeof work === 'object' && !Array.isArray(work) ? work : {};
  return { model, parts: PART_BUILDERS[model.mode](model, safeWork) };
};

/** What to fix, read from checked work: [{ partId, label, key, text }]. */
export const radicalWorkshopFixList = (question, work) => {
  const { parts } = radicalWorkshopDiagnosis(question, work);
  return (parts || []).filter((entry) => entry.isComplete && !entry.isCorrect && entry.message)
    .map((entry) => ({ partId: entry.id, label: entry.label, key: entry.message.key, text: entry.message.text }));
};

/** The work this tool reports: the slot texts its mode reads, nothing else. */
export const radicalWorkshopWork = (mode, state = {}) => {
  const keys = {
    simplify: ['perfect', 'leftover', 'outside', 'inside'],
    toExponent: ['coefficient', 'base', 'numerator', 'denominator'],
    toRadical: ['coefficient', 'index', 'base', 'power', 'placement'],
  }[mode] || [];
  return Object.fromEntries(keys.map((key) => [key, slot(state?.[key])]));
};

/** The simplest answer for a teacher's solution review (never shown to a student before the item closes). */
export const radicalWorkshopAnswer = (question) => {
  const model = readRadicalWorkshopQuestion(question);
  if (model.errors.length) return null;
  if (model.mode === 'simplify') {
    const { outside, inside, perfect, leftover } = model.expected;
    const insideIsOne = sameValue(inside, fromInteger(1));
    return {
      latex: insideIsOne ? latex(outside) : `${latex(outside) === '1' ? '' : latex(outside) === '-1' ? '-' : latex(outside)}${rootLatex(model.index, latex(inside))}`,
      perfect: monomialText(perfect),
      leftover: monomialText(leftover),
      outside: monomialText(outside),
      inside: monomialText(inside),
    };
  }
  const c = model.coefficient === 1 ? '' : String(model.coefficient);
  if (model.mode === 'toExponent') {
    return { latex: `${coefficientBeside(model.coefficient, model.base)}${model.base.text}^{${model.exponent[0]}/${model.exponent[1]}}`, base: model.base.text, numerator: model.exponent[0], denominator: model.exponent[1] };
  }
  const inner = model.numerator === 1 ? model.base.text : `${model.base.text}^{${model.numerator}}`;
  return { latex: `${c}${rootLatex(model.denominator, inner)}`, index: model.denominator, base: model.base.text, power: model.numerator };
};

const gradeMode = (question, work) => {
  const { parts } = radicalWorkshopDiagnosis(question, work);
  if (!parts) return ungradedResult('question-not-gradable');
  return gradedResult({ parts: parts.map(({ message: _message, ...rest }) => rest) });
};

export default bindToolGrader(declaration, 'radicalWorkshop', {
  simplify: gradeMode,
  toExponent: gradeMode,
  toRadical: gradeMode,
});
