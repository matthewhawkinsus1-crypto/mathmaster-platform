/*
 * THE CALCULATOR TECHNIQUE CATALOG
 * (docs/plans/2026-12-17-staar-calculator-technique-trainings.md, sections 3
 * and 4). An item names one technique; the author never writes a stage check.
 *
 * The first slice has G1 as a graded technique (Learn and Show modes) and G9,
 * "test the answer choices", as evidence only on a multiple-choice STAAR
 * review item (testTheAnswerChoices.mjs; never graded). Every other technique
 * of section 3 is not built. TEKS codes are from memory and are to be checked
 * against TEA's text (decision D6).
 *
 * An item:
 *
 *   {
 *     type: 'calculatorTechnique', toolId: 'calculatorTechnique',
 *     prompt, calculatorPolicy: 'graphing',
 *     calculatorTechnique: {
 *       id: 'solveByGraphingEachSide',
 *       mode: 'learn' | 'show',          learn: the checklist ticks and a coach names the next step (classwork, warm-up);
 *                                        show: the checklist names the routine, does not tick (practice only, decision D7)
 *       equation: '0.4x + 15 = 55',
 *       units: 'GB', requireUnits: false,
 *       weights: { 'answer-from-point': 2 }   optional; equal stages otherwise (decision D4)
 *     }
 *   }
 *
 * Pure.
 */
import {
  SOLVE_BY_GRAPHING_ALTERNATIVES,
  SOLVE_BY_GRAPHING_EACH_SIDE,
  SOLVE_BY_GRAPHING_STAGES,
  readSolveByGraphingItem,
  solveByGraphingReferenceWork,
  solveByGraphingStages,
} from './solveByGraphingEachSide.mjs';

export const CALCULATOR_TECHNIQUE_TOOL_ID = 'calculatorTechnique';
export const TECHNIQUE_MODES = /* @__PURE__ */ Object.freeze(['learn', 'show']);

/** Where each mode may be given (decision D7: Show on practice only at first; never DOL, quiz or test). */
export const TECHNIQUE_MODE_ROLES = /* @__PURE__ */ Object.freeze({
  learn: /* @__PURE__ */ Object.freeze(['classwork', 'warmup', 'practice']),
  show: /* @__PURE__ */ Object.freeze(['practice']),
});

export const TEKS_NOTE = 'to be checked against TEA\'s text';

export const CALCULATOR_TECHNIQUE_CATALOG = /* @__PURE__ */ Object.freeze({
  [SOLVE_BY_GRAPHING_EACH_SIDE]: /* @__PURE__ */ Object.freeze({
    id: SOLVE_BY_GRAPHING_EACH_SIDE,
    label: 'Solve by graphing each side',
    catalogNumber: 'G1',
    calculator: 'graphing',
    courses: /* @__PURE__ */ Object.freeze(['Algebra I']),
    // The same courses as Pre-Flight reads them from an assignment's courseId.
    courseIds: /* @__PURE__ */ Object.freeze(['algebra1']),
    teks: /* @__PURE__ */ Object.freeze(['A.5A']),
    teksNote: TEKS_NOTE,
    stages: SOLVE_BY_GRAPHING_STAGES,
    alternatives: SOLVE_BY_GRAPHING_ALTERNATIVES,
    // The gray points this technique reads. They are shown only where the
    // calculator policy already shows them (practice and classwork: crossings
    // are on there today, calculatorPolicy.js solutionHintsAllowedFor); the
    // technique never opens them.
    pointsRead: /* @__PURE__ */ Object.freeze(['intersection', 'solution']),
    readItem: readSolveByGraphingItem,
    stagesFor: solveByGraphingStages,
    referenceWork: solveByGraphingReferenceWork,
  }),
});

export const CALCULATOR_TECHNIQUE_IDS = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.keys(CALCULATOR_TECHNIQUE_CATALOG));

const text = (value) => String(value ?? '');
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** The item's technique spec, its catalog entry and its mode. */
export const techniqueOf = (question = {}) => {
  const spec = isObject(question?.calculatorTechnique) ? question.calculatorTechnique : {};
  const entry = CALCULATOR_TECHNIQUE_CATALOG[text(spec.id)] || null;
  const mode = TECHNIQUE_MODES.includes(spec.mode) ? spec.mode : 'learn';
  return { spec, entry, mode };
};

/** A stage's weight: the author's, when it is a positive number up to 20, else 1. */
export const stageWeight = (spec, stageId) => {
  const weight = Number(isObject(spec?.weights) ? spec.weights[stageId] : null);
  return Number.isFinite(weight) && weight > 0 ? Math.min(20, weight) : 1;
};

/**
 * What is wrong with an item on its own (the tool schema's check, on every
 * import path). The roles, the course and the calculator setting are
 * Pre-Flight's (calculatorTechniquePreflight.js).
 */
export const calculatorTechniqueItemProblems = (question = {}) => {
  const problems = [];
  const { spec, entry } = techniqueOf(question);
  if (!isObject(question?.calculatorTechnique)) return ['A calculator technique item needs a calculatorTechnique object naming its technique.'];
  if (!entry) return [`Unknown calculator technique: ${text(spec.id) || '(missing)'}. Known: ${CALCULATOR_TECHNIQUE_IDS.join(', ')}.`];
  if (spec.mode !== undefined && !TECHNIQUE_MODES.includes(spec.mode)) problems.push(`calculatorTechnique.mode must be one of ${TECHNIQUE_MODES.join(', ')}.`);
  if (isObject(spec.weights)) {
    Object.keys(spec.weights).forEach((stageId) => {
      if (!entry.stages.some((stage) => stage.id === stageId)) problems.push(`calculatorTechnique.weights names a stage this technique does not have: ${stageId}.`);
    });
  }
  const item = entry.readItem(question);
  if (!item.ok) problems.push(item.reason);
  const policy = text(question?.calculatorPolicy || question?.calculatorMode).trim();
  if (policy !== entry.calculator) problems.push(`A "${entry.label}" item must offer the ${entry.calculator} calculator: set calculatorPolicy to "${entry.calculator}". Whether a student gets it is still the calculator policy's decision.`);
  return problems;
};
