/*
 * WHAT A LESSON'S QUESTIONS STATE, IN EVERY VERSION A STUDENT COULD BE GIVEN:
 * the lines (equations and inequalities in two letters), and the points and
 * numbers that are answers. fixedExample.js asks it whether an example's line
 * or crossing point is one of them.
 *
 *   lessonFacts(questions)                 → facts, kept for the same list
 *   lineIsStated(facts, { a, b, c })       → a·x + b·y + c = 0 is, or may be, in a version
 *   pointIsAnswer(facts, [x, y])           → the point is, or may be, an answer
 *
 * A question whose numbers vary is read one of two ways:
 *   listed   every version it has, where they are few enough to list;
 *   ranged   otherwise, a template in the lesson: each blank is the RANGE of
 *            numbers it can hold, worked out from the template's own rules. A
 *            range holds every version and some that are none, so the answer
 *            can be "may be" for a line no student meets, never "no" for one
 *            a student does.
 * What can be read neither way states anything: every line and point "may be".
 *
 * Pure: no React, no I/O, no clock.
 */
import { buildFamilyQuestion, buildParameterSpace, decodeParameterIndex, evaluateFamilyCandidate, familyStrata } from '../../../../functions/shared/questionFamilyEngine.mjs';
import { resolveQuestionFamilyDefinition } from '../../../../functions/shared/questionFamilyInstance.mjs';
import { orderDerivedExpressions } from '../../../../functions/shared/pathQuestionGeneration.mjs';
import { describeQuestionVariability, VARIABILITY } from '../../../../functions/shared/questionVariability.mjs';
import { ANY, noFacts, range, readInto, readSide } from './lineReading.js';

export { lineIsStated, pointIsAnswer } from './lineReading.js';

// Candidates looked at for one question before it is read by ranges instead. A
// platform family refuses most of its candidates at once, a template works out each.
export const LISTED_CANDIDATES = /* @__PURE__ */ Object.freeze({ platform: 80000, template: 10000 });

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value : []);

/* ---------------------------------------------------------- the versions */

// A support that narrows a family's numbers for some students: its versions are versions too.
const NARROWING_SUPPORTS = /* @__PURE__ */ Object.freeze([null, 'reduce-complexity']);

// Every text and number a value holds. A version's own answer is read from its family's: working out what a tool accepts, version by version, takes many seconds.
const textsOf = (value) => (typeof value === 'string' || typeof value === 'number' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(textsOf) : []);

/**
 * Visits every version of one question, as (version, its answers), where they
 * are few enough to list; false, and none visited, where they are not. Visited
 * and not kept: one question can have 58,800.
 */
export const eachVersion = (question, visit, { limit = LISTED_CANDIDATES } = {}) => {
  let visited = 0;
  for (const support of NARROWING_SUPPORTS) {
    const definition = resolveQuestionFamilyDefinition(question, { slotKey: 'every-version', support });
    if (definition.error) return false;
    const { family, constraintValues, tool } = definition;
    if (support && !definition.support) continue;
    // Group by group, not as dealt: the dealt list ends with the shortest group, and what is past its end is still one of the family's.
    const spaces = (family.strata ? familyStrata(family, constraintValues) || [] : [undefined])
      .map((stratum) => buildParameterSpace(family, constraintValues, stratum));
    const size = spaces.reduce((sum, space) => sum + space.size, 0);
    if (!size || size > (definition.reference.scope === 'assignment' ? limit.template : limit.platform)) return false;
    for (const space of spaces) {
      for (let index = 0; index < space.size; index += 1) {
        const { valid, instance } = evaluateFamilyCandidate(family, constraintValues, decodeParameterIndex(space, index));
        if (!valid) continue;
        visited += 1;
        visit(buildFamilyQuestion({ family, instance, constraintValues, authored: question, tool }), textsOf(instance.answer));
      }
    }
  }
  return visited > 0;
};

/** The range of every blank of a template, or null. */
export const blankRanges = (question) => {
  const parameters = question?.generator?.parameters;
  if (!isObject(parameters) || !Object.keys(parameters).length || list(question.variants).length) return null;
  const scope = {};
  for (const [name, spec] of Object.entries(parameters)) {
    const values = list(spec?.values).map(Number);
    if (spec?.type === 'choice') scope[name] = values.length && values.every(Number.isFinite) ? range(Math.min(...values), Math.max(...values), values.every(Number.isInteger)) : ANY;
    else if (Number.isFinite(Number(spec?.min)) && Number.isFinite(Number(spec?.max))) scope[name] = range(Number(spec.min), Number(spec.max), spec.type !== 'decimal');
    else scope[name] = ANY;
  }
  for (const [name, expression] of orderDerivedExpressions(Object.keys(parameters), question.generator.derived).entries) {
    // Names, + − × ÷ and brackets; anything else (a remainder, a function, a power) can be any number.
    const named = String(expression).replace(/[A-Za-z_]\w*/g, (word) => `@${word}@`);
    const read = /@\s*\(/.test(named) ? null : readSide(named, ['', ''], scope);
    scope[name] = read ? read.one : ANY;
  }
  return scope;
};

// Two questions that draw from one platform family under the same settings have the same versions.
const sameVersionsAs = (question) => {
  const { error, reference, constraintValues, tool } = resolveQuestionFamilyDefinition(question, { slotKey: 'every-version' });
  return error || reference.scope === 'assignment' ? null : JSON.stringify([reference.id, reference.version, constraintValues, tool, question.prompt]);
};

const readQuestion = (facts, question, limit) => {
  if (!isObject(question)) return;
  const { mode, canVary } = describeQuestionVariability(question);
  if (!canVary) {
    // A broken family gives no student a question; anything else is the same for everyone.
    if (mode !== VARIABILITY.FAMILY_BROKEN) readInto(facts, question);
    return;
  }
  if (mode === VARIABILITY.FAMILY || mode === VARIABILITY.TEMPLATE) {
    const same = sameVersionsAs(question);
    if (same && facts.read.has(same)) { readInto(facts, question); return; }
    if (eachVersion(question, (version, answers) => readInto(facts, version, {}, answers), { limit })) {
      if (same) facts.read.add(same);
      return;
    }
    const scope = blankRanges(question);
    if (scope) { readInto(facts, question, scope); return; }
  }
  if (mode === VARIABILITY.VARIANTS) { question.variants.forEach((variant) => readInto(facts, { ...question, ...variant })); return; }
  facts.unknown = true;
};

const kept = /* @__PURE__ */ new WeakMap();

/** What every version of these questions states. Kept for as long as the same list is. `limit`: LISTED_CANDIDATES, or a test's own. */
export const lessonFacts = (questions, { limit = LISTED_CANDIDATES } = {}) => {
  const key = Array.isArray(questions) ? questions : [];
  if (limit === LISTED_CANDIDATES && kept.has(key)) return kept.get(key);
  const facts = noFacts();
  try {
    key.forEach((question) => readQuestion(facts, question, limit));
  } catch {
    facts.unknown = true;
  }
  if (limit === LISTED_CANDIDATES) kept.set(key, facts);
  return facts;
};
