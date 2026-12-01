/*
 * WHAT ONE RADICAL WORKSHOP QUESTION ASKS — read once, the same way, by the
 * tool, its shared grader (the server's authority), the schema validator and
 * the V5 compiler. docs/platform/RADICAL_EXPRESSIONS_TOOL.md §3.
 *
 * Compiled question fields (flat; the nested `radical` / `rationalExponent`
 * objects of a V5 intent are read too, so a hand-written bench item works):
 *
 *   simplify    index (2 | 3), coefficient (integer, default 1), radicand
 *               ("72x^5y^2"), assumePositive (bool), factorStep (default true)
 *   toExponent  index (2–6), coefficient, base (a letter or a positive integer),
 *               power (whole ≥ 1, not a multiple of the index), powerPlacement ('inside' | 'outside'),
 *               reduceExponent (default true)
 *   toRadical   coefficient, base, numerator (whole ≥ 1), denominator (2–6,
 *               lowest terms), radicalForm ('any' | 'inside' | 'outside')
 *
 * Pure.
 */
import {
  CONVERSION_INDICES,
  SLICE_INDICES,
  fromInteger,
  hasWholeExponents,
  monomialLatex,
  rational,
  readMonomial,
  rootLatex,
  simplestRadical,
} from './radicalMath.mjs';

export const RADICAL_WORKSHOP_MODES = Object.freeze(['simplify', 'toExponent', 'toRadical']);
export const RADICAL_FORMS = Object.freeze(['any', 'inside', 'outside']);
export const PLACEMENTS = Object.freeze(['inside', 'outside']);

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const pick = (...values) => values.find((value) => value !== undefined && value !== null && value !== '');
const integerOr = (value, fallback) => {
  if (value === undefined || value === null || value === '') return fallback;
  const number = typeof value === 'string' ? Number(value.trim()) : value;
  return Number.isInteger(number) ? number : Number.NaN;
};
const textOf = (value) => (typeof value === 'number' && Number.isFinite(value) ? String(value) : (typeof value === 'string' ? value.trim() : ''));

/** The mode the tool renders: an exact routed mode, otherwise 'simplify'. */
export const resolveRadicalWorkshopMode = (question) => {
  const mode = question?.mode;
  return RADICAL_WORKSHOP_MODES.includes(mode) ? mode : 'simplify';
};

const readBase = (value) => {
  const text = textOf(value);
  if (/^[A-Za-z]$/.test(text)) return { text, monomial: readMonomial(text).value, kind: 'variable' };
  if (/^\d{1,6}$/.test(text) && Number(text) >= 2) return { text, monomial: fromInteger(Number(text)), kind: 'number' };
  return null;
};

export const readRadicalWorkshopQuestion = (question = {}) => {
  const q = isObject(question) ? question : {};
  const radical = isObject(q.radical) ? q.radical : {};
  const exponent = isObject(q.rationalExponent) ? q.rationalExponent : {};
  const mode = resolveRadicalWorkshopMode(q);
  const coefficient = integerOr(pick(q.coefficient, radical.coefficient, exponent.coefficient), 1);
  const model = { mode, coefficient, errors: [] };
  if (!Number.isInteger(coefficient) || coefficient === 0 || Math.abs(coefficient) > 1000) model.errors.push('radicalWorkshop coefficient must be a nonzero integer between −1000 and 1000.');

  if (mode === 'simplify') {
    model.index = integerOr(pick(q.index, radical.index), 2);
    model.radicandText = textOf(pick(q.radicand, radical.radicand));
    model.assumePositive = pick(q.assumePositive, radical.assumePositive) === true;
    model.factorStep = pick(q.factorStep, radical.factorStep) !== false;
    if (!SLICE_INDICES.includes(model.index)) model.errors.push('radicalWorkshop simplify needs index 2 (square root) or 3 (cube root).');
    const read = readMonomial(model.radicandText);
    if (!read.ok || !hasWholeExponents(read.value) || read.value.sign === 0 || read.value.abs.length) {
      model.errors.push('radicalWorkshop radicand must be a nonzero monomial: an integer times letters with whole-number exponents, such as 72x^5y^2.');
    } else {
      model.radicand = read.value;
      if (read.value.sign < 0 && model.index % 2 === 0) model.errors.push('radicalWorkshop: an even root of a negative radicand is not a real number.');
    }
    if (!model.errors.length) {
      model.expected = simplestRadical({ index: model.index, coefficient: model.coefficient, radicand: model.radicand, assumePositive: model.assumePositive });
      if (!model.expected) model.errors.push('radicalWorkshop could not simplify this radical.');
    }
    model.givenLatex = model.radicand ? `${coefficientLatex(model.coefficient)}${rootLatex(model.index, monomialLatex(model.radicand))}` : '';
    return model;
  }

  if (mode === 'toExponent') {
    model.index = integerOr(pick(q.index, radical.index), 2);
    model.base = readBase(pick(q.base, radical.base));
    model.power = integerOr(pick(q.power, radical.power), 1);
    model.powerPlacement = pick(q.powerPlacement, radical.powerPlacement) === 'outside' ? 'outside' : 'inside';
    model.reduceExponent = pick(q.reduceExponent, radical.reduceExponent) !== false;
    if (!CONVERSION_INDICES.includes(model.index)) model.errors.push('radicalWorkshop toExponent needs an index from 2 to 6.');
    if (!model.base) model.errors.push('radicalWorkshop base must be one letter or a whole number 2 or more.');
    if (!Number.isInteger(model.power) || model.power < 1 || model.power > 20) model.errors.push('radicalWorkshop power must be a whole number from 1 to 20.');
    else if (Number.isInteger(model.index) && model.power % model.index === 0) model.errors.push('radicalWorkshop toExponent needs a power that is not a multiple of the index (the exponent would be a whole number).');
    // ∜(x²) is defined for every x and equals |x|^(1/2); x^(1/2) is defined only
    // for x ≥ 0. An even power under an even root whose exponent reduces to an
    // even denominator changes the domain, so a letter base needs the prompt's
    // "every variable is positive" (assumePositive) there.
    model.assumePositive = pick(q.assumePositive, radical.assumePositive) === true;
    if (!model.errors.length && model.base?.kind === 'variable' && !model.assumePositive
      && model.power % 2 === 0 && model.index % 2 === 0 && rational(model.power, model.index)[1] % 2 === 0) {
      model.errors.push('radicalWorkshop toExponent: an even power of a variable under an even root changes the domain when the exponent is reduced (the fourth root of x² is |x|^(1/2)). Set "assumePositive": true when the prompt says the variable is positive.');
    }
    if (!model.errors.length) {
      model.exponent = rational(model.power, model.index);
      const baseLatex = model.base.text;
      const radicalLatex = model.powerPlacement === 'outside'
        ? `\\left(${rootLatex(model.index, baseLatex)}\\right)^{${model.power}}`
        : rootLatex(model.index, model.power === 1 ? baseLatex : `${baseLatex}^{${model.power}}`);
      model.givenLatex = `${coefficientLatex(model.coefficient)}${model.power === 1 && model.powerPlacement === 'outside' ? rootLatex(model.index, baseLatex) : radicalLatex}`;
    }
    return model;
  }

  // toRadical
  model.base = readBase(pick(q.base, exponent.base));
  model.numerator = integerOr(pick(q.numerator, exponent.numerator), Number.NaN);
  model.denominator = integerOr(pick(q.denominator, exponent.denominator), Number.NaN);
  model.radicalForm = RADICAL_FORMS.includes(pick(q.radicalForm, exponent.radicalForm)) ? pick(q.radicalForm, exponent.radicalForm) : 'any';
  if (!model.base) model.errors.push('radicalWorkshop base must be one letter or a whole number 2 or more.');
  if (!Number.isInteger(model.numerator) || model.numerator < 1 || model.numerator > 20) model.errors.push('radicalWorkshop numerator must be a whole number from 1 to 20.');
  if (!CONVERSION_INDICES.includes(model.denominator)) model.errors.push('radicalWorkshop toRadical needs a denominator from 2 to 6.');
  if (!model.errors.length) {
    const reduced = rational(model.numerator, model.denominator);
    if (reduced[1] !== model.denominator) model.errors.push('radicalWorkshop toRadical needs the exponent in lowest terms (its denominator is the index).');
    else if (reduced[1] === 1) model.errors.push('radicalWorkshop toRadical needs a fractional exponent.');
  }
  if (!model.errors.length) {
    model.index = model.denominator;
    model.exponent = rational(model.numerator, model.denominator);
    model.givenLatex = `${coefficientBeside(model.coefficient, model.base)}${model.base.text}^{${model.numerator}/${model.denominator}}`;
  }
  return model;
};

/**
 * A coefficient written before a base: a numeric base needs a dot, or 5·9^(3/4)
 * would read as 59^(3/4).
 */
export function coefficientBeside(coefficient, base) {
  const lead = coefficientLatex(coefficient);
  return lead && lead !== '-' && base?.kind === 'number' ? `${lead} \\cdot ` : lead;
}

export function coefficientLatex(coefficient) {
  if (coefficient === 1) return '';
  if (coefficient === -1) return '-';
  return String(coefficient);
}

/** Schema errors for an authored or compiled question (toolSchemas.js, Pre-Flight). */
export const validateRadicalWorkshopQuestion = (question = {}) => {
  const errors = [];
  const raw = question?.mode;
  if (raw !== undefined && raw !== null && raw !== '' && !RADICAL_WORKSHOP_MODES.includes(raw)) errors.push(`Unsupported radicalWorkshop mode: ${raw}.`);
  return [...errors, ...readRadicalWorkshopQuestion(question).errors];
};

/** The empty work each mode starts from (the tool opens with every slot blank). */
export const emptyRadicalWork = (mode) => {
  if (mode === 'toExponent') return { coefficient: '', base: '', numerator: '', denominator: '' };
  if (mode === 'toRadical') return { coefficient: '', index: '', base: '', power: '', placement: '' };
  return { perfect: '', leftover: '', outside: '', inside: '' };
};
