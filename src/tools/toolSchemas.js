import { validateSortQuestion } from './openSortBoard/openSortMath.js';
import { validateConstraintBuilderQuestion } from './constraintFunctionBuilder/constraintFunctionMath.js';
import { buildLinearConnectionCards, canonicalLineForSet, findLinearMismatch, inconsistentLinearCardKinds, LINEAR_CARD_KINDS, linearTableRows } from './representationMatch/representationMath.js';
import { SUPPORTED_TARGET_FORMS as REWRITE_LINEAR_FORM_TARGETS } from './stepAlgebra2/rewriteLinearFormMath.js';
import { INTERCEPT_FEEDBACK_TIMINGS, resolveStandardCoefficients } from './stepAlgebra2/linearInterceptsMath.js';
import { validateLinearTableWorkbenchQuestion } from './linearTableWorkbench/linearTableWorkbenchMath.js';
import { validateExpressionMeaningQuestion } from './expressionMeaning/expressionMeaningMath.js';
import { validateRepresentationBridgeQuestion } from './representationBridge/representationBridgeMath.js';
import { validateMatrixLabQuestion } from './matrixLab/matrixLabMath.js';
import { validateRadicalWorkshopQuestion } from '../../functions/shared/toolMath/radicalWorkshop/radicalWorkshopModel.mjs';
import { validateResponseFormatsQuestion } from '../../functions/shared/toolMath/responseFormats/responseFormatsModel.mjs';
import { DIVISION_LIMITS, POLYNOMIAL_TEXT_LIMITS, addSubtractKey, areaModelKey, longDivisionKey, syntheticDivisionKey, syntheticRemainderDivisor } from './polynomialWorkshop/polynomialMath.js';
import { normalizeLinearInequality } from './systemsWorkspace/linearInequalityEngine.js';
import { studentBuildInequalityEnabled } from './systemsWorkspace/inequalityBuilderAdapter.js';
import { linearEquationCoefficients, validateAlgebraicSystemAuthoring } from './systemsWorkspace/algebraicSystemsEngine.js';
import { resolveSystemsWorkspaceMode } from './systemsWorkspace/systemsWorkspaceMode.js';
import { axisLabelProblems } from './shared/planeAxisTitles.js';
import { GRAPHING2_DEFAULT_BOUNDS, referenceLineOf, referenceLineProblem, targetLineFromQuestion } from './graphing2/graphingMath.js';
import { formAwareAnchorsForMode, resolveConstructionPolicy } from './graphing2/constructionPolicy.js';
import { LINE_READOUT_VALUES } from './graphing2/lineReadoutPolicy.js';
import { radicalSolveKey } from './signSolutionAnalyzer/signSolutionMath.js';
import { SEQUENCE_NOTATIONS, sequenceWritesRules } from './sequenceExplorer/sequenceNotation.js';
import { CALCULATOR_TECHNIQUES, PLANE_SPACE } from '../../functions/shared/learningDesignSwitches.mjs';
import { calculatorTechniqueItemProblems } from '../../functions/shared/calculatorTechniques/catalog.mjs';
import { planeSpaceQuestionProblems } from '../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs';
const TOOL_IDS = new Set([
  'dataModelingLab','regressionCalculator','inverseCompositionLab','functionOperationsLab','systemsWorkspace','parabolaGeometryLab','polynomialWorkshop',
  'signSolutionAnalyzer','sequenceExplorer','complexPlaneLab','exponentialLogBridge','transformationsLab',
  'representationMatch','functionInvestigation2','graphing2','stepAlgebra2','solutionReview2',
  'intervalNumberLine','relationMapping','openSortBoard','constraintFunctionBuilder',
  'linearTableWorkbench','expressionMeaning','representationBridge','matrixLab','radicalWorkshop','responseFormats',
]);
// Calculator technique items: only in a build with the switch on (functions/shared/learningDesignSwitches.mjs).
if ((globalThis.__CALCULATOR_TECHNIQUES__ ?? CALCULATOR_TECHNIQUES)) TOOL_IDS.add('calculatorTechnique');
// Plane Space: only in a build with its switch on (the same module).
if ((globalThis.__PLANE_SPACE__ ?? PLANE_SPACE)) TOOL_IDS.add('planeSpace');

const isPositiveInteger = (value) => Number.isInteger(Number(value)) && Number(value) >= 1;
const isValidLogBase = (value) => Number.isFinite(Number(value)) && Number(value) > 0 && Math.abs(Number(value) - 1) > 1e-6;
const isFiniteComplex = (value) => value && Number.isFinite(Number(value.re)) && Number.isFinite(Number(value.im));
const FUNCTION_FAMILIES = ['linear','quadratic','absolute','cubic','cubeRoot','squareRoot','exponential','logarithmic','rational'];
const FUNCTION_OPERATION_FAMILIES = ['linear','line','quadratic','cubic','polynomial'];
const FUNCTION_OPERATION_NAMES = ['sum','difference','product','quotient','composition'];
/*
 * A student can place points only inside the window Graphing2 draws (its
 * graphBounds, else ±7). A line that never crosses that window — 5x + 10y =
 * 3000 on the default grid — or an intercept a formAware policy requires
 * outside it leaves the question with no answer that can be marked right.
 */
const graphing2WindowErrors = (question, mode) => {
  const target = targetLineFromQuestion(question);
  const bounds = question.graphBounds || GRAPHING2_DEFAULT_BOUNDS;
  const { xMin, xMax, yMin, yMax } = Object.fromEntries(['xMin', 'xMax', 'yMin', 'yMax'].map((key) => [key, Number(bounds?.[key])]));
  if (!target || ![xMin, xMax, yMin, yMax].every(Number.isFinite)) return [];
  const window = `x from ${xMin} to ${xMax}, y from ${yMin} to ${yMax}`;
  const ends = target.kind === 'vertical' ? null : [xMin, xMax].map((x) => target.m * x + target.b);
  const crosses = target.kind === 'vertical'
    ? target.x >= xMin && target.x <= xMax
    : Math.max(...ends) >= yMin && Math.min(...ends) <= yMax;
  if (!crosses) return [`graphing2 line never crosses the drawn window (${window}); add graphBounds that contain it.`];
  // The given line of a reference-line question is drawn too: one the window
  // misses leaves the student nothing to read the slope from.
  const reference = referenceLineOf(question);
  if (reference) {
    const [left, right] = [xMin, xMax].map((x) => reference.m * x + reference.b);
    if (Math.max(left, right) < yMin || Math.min(left, right) > yMax) return [`graphing2 referenceLine never crosses the drawn window (${window}); add graphBounds that show it.`];
  }
  if (resolveConstructionPolicy(question).strategy !== 'formAware') return [];
  const tolerance = 1e-9;
  const outside = formAwareAnchorsForMode(mode, question, target).anchors.filter(({ point: [x, y] }) => (
    x < xMin - tolerance || x > xMax + tolerance || y < yMin - tolerance || y > yMax + tolerance
  ));
  return outside.map(({ id, point: [x, y] }) => `graphing2 requires the student to plot the ${id === 'givenPoint' ? 'given point' : id === 'xIntercept' ? 'x-intercept' : 'y-intercept'} (${x}, ${y}), which is outside the drawn window (${window}); add graphBounds that contain it.`);
};

/*
 * Graph mode's construct form (`interaction: "construct"`): the student plots
 * two points on each line, so each line must cross the window the plane draws
 * (the graph's bounds, else the workspace's −6..8 by −6..12). Equations shown
 * as the question writes them (`equationLabels`) must be the very lines that
 * are graded, or a student would graph one line and be marked on another.
 */
const linearConstructErrors = (question) => {
  const errors = [];
  const { m1, b1, m2, b2 } = question.system;
  const lines = [[Number(m1), Number(b1)], [Number(m2), Number(b2)]];
  if (question.equationLabels != null) {
    const labels = Array.isArray(question.equationLabels) ? question.equationLabels : [];
    if (labels.length !== 2 || labels.some((label) => typeof label !== 'string' || !label.trim())) {
      errors.push('systemsWorkspace equationLabels must be two equations, one for each line.');
    } else {
      const variables = Array.isArray(question.variables) && question.variables.length === 2 ? question.variables : ['x', 'y'];
      labels.forEach((label, index) => {
        const row = linearEquationCoefficients(label.replace(/[−–]/g, '-'), variables);
        const [m, b] = lines[index];
        const same = row && Math.abs(row.b) > 1e-9 && Math.abs(-row.a / row.b - m) <= 1e-9 && Math.abs(row.c / row.b - b) <= 1e-9;
        if (!same) errors.push(`systemsWorkspace equationLabels[${index}] ("${label}") is not the line ${variables[1]} = ${m}${variables[0]} + ${b} that the question grades as equation ${index + 1}.`);
      });
    }
  }
  if (question.interaction !== 'construct') return errors;
  const xMin = Number(question.graph?.xMin ?? -6);
  const xMax = Number(question.graph?.xMax ?? 8);
  const yMin = Number(question.graph?.yMin ?? -6);
  const yMax = Number(question.graph?.yMax ?? 12);
  lines.forEach(([m, b], index) => {
    const ends = [xMin, xMax].map((x) => m * x + b);
    if (Math.max(...ends) < yMin || Math.min(...ends) > yMax) {
      errors.push(`systemsWorkspace construct: equation ${index + 1} never crosses the drawn graph (x from ${xMin} to ${xMax}, y from ${yMin} to ${yMax}), so the student cannot plot it; widen \`graph\`.`);
    }
  });
  return errors;
};

const isFinitePoint = (value) => {
  if (Array.isArray(value)) return value.length === 2 && value.every((entry) => Number.isFinite(Number(entry)));
  return Boolean(value && typeof value === 'object'
    && Number.isFinite(Number(value.x))
    && Number.isFinite(Number(value.y)));
};

const validateFunctionSpec = (spec = {}, label = 'function') => {
  const errors = [];
  if (!FUNCTION_FAMILIES.includes(spec.type)) errors.push(`${label} type must be a supported function family.`);
  ['a','b','h','k'].forEach((key) => {
    if (spec[key] != null && !Number.isFinite(Number(spec[key]))) errors.push(`${label} ${key} must be finite.`);
  });
  if (Number.isFinite(Number(spec.a)) && Math.abs(Number(spec.a)) <= 1e-9) errors.push(`${label} vertical scale a cannot be 0.`);
  if (Number.isFinite(Number(spec.b)) && Math.abs(Number(spec.b)) <= 1e-9) errors.push(`${label} horizontal input scale b cannot be 0.`);
  if (['exponential','logarithmic'].includes(spec.type) && !isValidLogBase(spec.base ?? 2)) errors.push(`${label} base must be positive and not equal to 1.`);
  return errors;
};

const validateFunctionOperationSpec = (spec, label) => {
  const errors = [];
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) return [`functionOperationsLab requires ${label}.`];
  const type = String(spec.type || spec.family || '').trim();
  if (!FUNCTION_OPERATION_FAMILIES.includes(type)) errors.push(`${label} type must be linear, quadratic, cubic, or polynomial.`);
  if (type === 'polynomial') {
    if (!Array.isArray(spec.coefficients) || spec.coefficients.length < 1 || spec.coefficients.some((value) => !Number.isFinite(Number(value)))) {
      errors.push(`${label} polynomial requires a finite coefficients array.`);
    }
  } else {
    ['a','h','k'].forEach((key) => {
      if (spec[key] != null && !Number.isFinite(Number(spec[key]))) errors.push(`${label} ${key} must be finite.`);
    });
  }
  return errors;
};

const functionOperationPolynomialDegree = (spec = {}) => {
  const type = String(spec.type || spec.family || '').trim();
  if (['linear', 'line'].includes(type)) return Math.abs(Number(spec.a ?? spec.m ?? 1)) <= 1e-9 ? 0 : 1;
  if (type === 'quadratic') return Math.abs(Number(spec.a ?? 1)) <= 1e-9 ? 0 : 2;
  if (type === 'cubic') return Math.abs(Number(spec.a ?? 1)) <= 1e-9 ? 0 : 3;
  if (type !== 'polynomial' || !Array.isArray(spec.coefficients)) return null;
  const firstNonzero = spec.coefficients.findIndex((value) => Math.abs(Number(value)) > 1e-9);
  return firstNonzero < 0 ? 0 : spec.coefficients.length - firstNonzero - 1;
};

const hasAuthoredFunctionRestrictions = (restrictions) => (
  Array.isArray(restrictions) ? restrictions.length > 0 : Boolean(
    restrictions && typeof restrictions === 'object'
    && ['excludedValues', 'exclude', 'values'].some((key) => Array.isArray(restrictions[key]) && restrictions[key].length > 0)
  )
);

const validateSequenceSpec = (spec = {}, fallbackKind = 'arithmetic', label = 'sequence') => {
  const errors = [];
  const kind = spec.kind || fallbackKind;
  if (!['arithmetic','geometric'].includes(kind)) errors.push(`${label} kind must be arithmetic or geometric.`);
  if (spec.first != null && !Number.isFinite(Number(spec.first))) errors.push(`${label} first term must be finite.`);
  if (kind === 'arithmetic' && spec.difference != null && !Number.isFinite(Number(spec.difference))) errors.push(`${label} common difference must be finite.`);
  if (kind === 'geometric' && spec.ratio != null && !Number.isFinite(Number(spec.ratio))) errors.push(`${label} common ratio must be finite.`);
  return errors;
};

export const validateToolQuestion = (question = {}) => {
  const errors = [];
  const warnings = [];
  const toolId = question.toolId || question.type;
  if (!TOOL_IDS.has(toolId)) errors.push(`Unknown missing-tool id: ${toolId || '(missing)'}.`);
  if (question.difficultyBand != null && (!Number.isInteger(Number(question.difficultyBand)) || Number(question.difficultyBand) < 1 || Number(question.difficultyBand) > 5)) errors.push('difficultyBand must be an integer from 1 to 5.');
  if (question.dok != null && (!Number.isInteger(Number(question.dok)) || Number(question.dok) < 1 || Number(question.dok) > 4)) errors.push('dok must be an integer from 1 to 4.');
  const hasStandardsAlignment = Array.isArray(question.alignments) && question.alignments.some((entry) => entry && String(entry.framework || 'teks') === 'teks' && entry.code);
  if (!question.masteryEvidenceKeys?.length && !hasStandardsAlignment) warnings.push('No standards alignment supplied; this item should not produce standards mastery until aligned.');

  // A calculator technique item, checked against its technique. While the switch is off the id is not
  // in TOOL_IDS, so the item is refused above as an unknown tool, on every import path.
  if ((globalThis.__CALCULATOR_TECHNIQUES__ ?? CALCULATOR_TECHNIQUES) && toolId === 'calculatorTechnique') {
    errors.push(...calculatorTechniqueItemProblems(question));
  }
  // A Plane Space item, checked against what the tool can show and the server can mark. Off, the id is
  // not in TOOL_IDS, so the item is refused above as an unknown tool.
  if ((globalThis.__PLANE_SPACE__ ?? PLANE_SPACE) && toolId === 'planeSpace') {
    errors.push(...planeSpaceQuestionProblems(question));
  }

  if (toolId === 'dataModelingLab') {
    if (question.points && (!Array.isArray(question.points) || question.points.length < 3)) errors.push('dataModelingLab requires at least 3 data points.');
    const modes = [
      'full','lineFit',
      'linearFit','quadraticFit','exponentialFit',
      'linearFitPrediction','quadraticFitPrediction','exponentialFitPrediction','squareRootFitPrediction',
      'association','correlation','prediction','modelCompare',
    ];
    if (question.mode && !modes.includes(question.mode)) errors.push(`Unsupported dataModelingLab mode: ${question.mode}.`);
    if (question.predictionTolerance != null && Number(question.predictionTolerance) <= 0) errors.push('predictionTolerance must be positive.');
  }
  if (toolId === 'regressionCalculator') {
    const points = question.sourceData || question.points;
    if (!Array.isArray(points) || points.length < 3 || points.some((point) => !isFinitePoint(point))) errors.push('regressionCalculator requires at least 3 finite source-data pairs.');
    if (question.sourceMode != null && !['data','scatterplot'].includes(String(question.sourceMode))) {
      errors.push('regressionCalculator sourceMode must be data or scatterplot.');
    }
    if (question.sourceGraphBounds != null) {
      const bounds = question.sourceGraphBounds;
      if (!bounds || typeof bounds !== 'object' || ['xMin','xMax','yMin','yMax'].some((key) => !Number.isFinite(Number(bounds[key])))) {
        errors.push('regressionCalculator sourceGraphBounds requires finite xMin, xMax, yMin, and yMax.');
      } else if (!(Number(bounds.xMin) < Number(bounds.xMax) && Number(bounds.yMin) < Number(bounds.yMax))) {
        errors.push('regressionCalculator sourceGraphBounds minimums must be less than maximums.');
      }
    }
  }
  if (toolId === 'systemsWorkspace') {
    const modes = ['linear','inequalities','linearQuadratic','matrix','matrix3','algebraic','spatial'];
    // Validate the mode the renderer will actually use, so content that routes
    // to the algebraic workspace is checked as an algebraic system (#341).
    const mode = resolveSystemsWorkspaceMode(question);
    if (!modes.includes(mode)) errors.push(`Unsupported systemsWorkspace mode: ${mode}.`);
    // Graph mode draws and grades `system`: the lines y = m1·x + b1 and
    // y = m2·x + b2. Without all four numbers it draws its own demo system
    // (y = 2x + 1, y = −x + 7) and grades the student against that instead.
    if (mode === 'linear' && !['m1', 'b1', 'm2', 'b2'].every((key) => question.system?.[key] != null && question.system[key] !== '' && Number.isFinite(Number(question.system[key])))) {
      errors.push('systemsWorkspace graph mode needs `system` with finite m1, b1, m2 and b2 (the lines y = m1x + b1 and y = m2x + b2); without them it shows and grades a demo system instead.');
    } else if (mode === 'linear') {
      errors.push(...linearConstructErrors(question));
    }
    // `interaction` picks the analyze form (the lines or boundaries are drawn)
    // or the construct form (the student graphs them). Any other spelling
    // would quietly be the analyze form.
    if (question.interaction != null && !['analyze', 'construct'].includes(question.interaction)) {
      errors.push(`systemsWorkspace interaction must be "analyze" or "construct", not "${question.interaction}".`);
    }
    if (mode === 'inequalities' && (question.inequalities || question.expectedConstraints)) {
      const gradingConstraints = question.expectedConstraints || question.inequalities;
      const minimumInequalities = question.studentBuild || question.reasoning || question.modeling ? 1 : 2;
      if (!Array.isArray(gradingConstraints) || gradingConstraints.length < minimumInequalities) {
        errors.push(`Inequality mode requires at least ${minimumInequalities} inequalit${minimumInequalities === 1 ? 'y' : 'ies'}.`);
      }
    }
    // The analyze form — no studentBuild, reasoning or modeling — draws, grades
    // and explains `inequalities` only (ClassicInequalityMode, the server's
    // legacyInequalities and its worked solution all read that one field).
    // Given only `expectedConstraints`, it drew and graded the built-in demo
    // system instead: a different question from the one authored, which
    // Pre-Flight passed with no warning.
    if (mode === 'inequalities' && !studentBuildInequalityEnabled(question)
      && !Array.isArray(question.inequalities) && Array.isArray(question.expectedConstraints)) {
      errors.push('systemsWorkspace inequality analyze form draws and grades `inequalities` ({ m, b, relation }); with only `expectedConstraints` it shows and grades a demo system instead. Give `inequalities`, or turn on `studentBuild` or `reasoning` so the workspace uses `expectedConstraints`.');
    }
    if (mode === 'inequalities' && question.sourceConstraints != null) {
      if (!Array.isArray(question.sourceConstraints) || question.sourceConstraints.length < 1
        || question.sourceConstraints.some((constraint) => !(typeof constraint === 'string' ? constraint.trim() : constraint && typeof constraint === 'object'))) {
        errors.push('systemsWorkspace sourceConstraints must contain student-facing inequality strings or objects.');
      }
      if (Array.isArray(question.expectedConstraints) && question.sourceConstraints.length !== question.expectedConstraints.length) {
        errors.push('systemsWorkspace sourceConstraints and expectedConstraints must have the same length.');
      }
    }
    if (mode === 'inequalities' && Array.isArray(question.expectedConstraints || question.inequalities)) {
      (question.expectedConstraints || question.inequalities).forEach((inequality, index) => {
        if (inequality?.orientation != null && !['vertical', 'horizontal'].includes(inequality.orientation)) {
          errors.push(`systemsWorkspace inequality ${index + 1} has an unsupported orientation: ${inequality.orientation}.`);
          return;
        }
        if (inequality?.orientation === 'vertical' && !Number.isFinite(Number(inequality.x))) {
          errors.push(`systemsWorkspace inequality ${index + 1} needs a finite x for a vertical orientation.`);
          return;
        }
        if (inequality?.orientation === 'horizontal' && !Number.isFinite(Number(inequality.y))) {
          errors.push(`systemsWorkspace inequality ${index + 1} needs a finite y for a horizontal orientation.`);
          return;
        }
        const canonicalInput = inequality?.orientation === 'vertical'
          ? { A: 1, B: 0, C: -Number(inequality.x), relation: inequality.relation }
          : inequality?.orientation === 'horizontal'
            ? { A: 0, B: 1, C: -Number(inequality.y), relation: inequality.relation }
            : inequality;
        try { normalizeLinearInequality(canonicalInput); }
        catch (error) { errors.push(`Inequality ${index + 1}: ${error.message}`); }
      });
    }
    if (mode === 'inequalities') {
      ['studentBuild', 'reasoning'].forEach((section) => {
        if (section === 'studentBuild' && question[section] === true) return;
        if (question[section] != null && (!question[section] || typeof question[section] !== 'object' || Array.isArray(question[section]))) {
          errors.push(`systemsWorkspace ${section} must be an object when supplied${section === 'studentBuild' ? ' (or true as a compatibility alias)' : ''}.`);
        } else {
          Object.entries(question[section] || {}).forEach(([key, value]) => {
            if (typeof value !== 'boolean') errors.push(`systemsWorkspace ${section}.${key} must be boolean.`);
          });
        }
      });
      if (question.reasoning?.boundaryProbe) {
        const point = question.testPoint;
        if (!point || !Number.isFinite(Number(point.x)) || !Number.isFinite(Number(point.y))) {
          errors.push('systemsWorkspace reasoning.boundaryProbe requires a finite teacher testPoint {x, y}.');
        }
      }
    }
    if (mode === 'inequalities' && (question.studentBuild || question.modeling)) {
      if (question.modeling) {
        const modeling = question.modeling;
        if (!Array.isArray(modeling.variables) || modeling.variables.length !== 2 || modeling.variables.some((v) => !v || typeof v.symbol !== 'string' || !v.symbol)) {
          errors.push('systemsWorkspace modeling requires exactly two variables, each with a non-empty symbol.');
        }
        if (!Array.isArray(modeling.expectedConstraints) || modeling.expectedConstraints.length < 1) {
          errors.push('systemsWorkspace modeling requires at least one expected constraint.');
        } else {
          modeling.expectedConstraints.forEach((constraint, index) => {
            if (!constraint || !['A', 'B', 'C'].every((key) => Number.isFinite(Number(constraint[key]))) || !['>', '>=', '<', '<='].includes(constraint.relation)) {
              errors.push(`systemsWorkspace modeling constraint ${index + 1} needs finite A, B, and C and a valid relation.`);
            } else {
              try { normalizeLinearInequality(constraint); }
              catch (error) { errors.push(`systemsWorkspace modeling constraint ${index + 1}: ${error.message}`); }
            }
          });
        }
      } else if ((!Array.isArray(question.inequalities) || question.inequalities.length < 1)
        && (!Array.isArray(question.expectedConstraints) || question.expectedConstraints.length < 1)) {
        errors.push('systemsWorkspace studentBuild requires at least one inequality, or a modeling config.');
      }
    }
    if (mode === 'linearQuadratic' && Number(question.linearQuadratic?.quadratic?.a ?? 1) === 0) errors.push('linearQuadratic mode requires a nonzero quadratic coefficient.');
    if (mode === 'algebraic') {
      // 2×2 and, since #341, 3×3. One validator decides what the workflow can
      // honestly run — counts, linearity and which methods exist at each size
      // (a dependent or inconsistent 3×3 works with every method since TL11) —
      // and the preflight reports it.
      const algebraic = validateAlgebraicSystemAuthoring(question);
      errors.push(...algebraic.errors);
      warnings.push(...algebraic.warnings);
    }
    if (mode === 'spatial') {
      // #359: the three-plane exploration needs exactly three linear
      // equations in exactly three variables — the same shape and linearity
      // rules as a 3×3 algebraic system (a spatial exploration may
      // intentionally show no solution or infinitely many, for Day 2
      // classification).
      //
      // Validated as an elimination system, which accepts a non-unique 3×3 —
      // never by filtering the uniqueness message out by its wording: #390
      // reworded it, the filter stopped matching, and every dependent/
      // inconsistent three-plane question was refused (#392). Every method
      // accepts one since TL11; the pin stays so a future method rule cannot
      // refuse a three-plane question again.
      const spatial = validateAlgebraicSystemAuthoring({ ...question, method: 'elimination' });
      errors.push(...spatial.errors);
      if (String(question.spatialModel?.kind || '').trim().toLowerCase() !== 'threeplanes') {
        errors.push('systemsWorkspace spatial mode requires spatialModel.kind "threePlanes".');
      }
    }
  }
  if (toolId === 'inverseCompositionLab') {
    const modes = ['full','composition','inverse','restriction','deriveInverse'];
    const mode = question.mode || 'full';
    if (question.mode && !modes.includes(question.mode)) errors.push(`Unsupported inverseCompositionLab mode: ${question.mode}.`);
    const f = question.f || {};
    if (mode === 'deriveInverse') {
      if (f.type !== 'linear') errors.push('inverseCompositionLab deriveInverse mode currently supports linear functions only.');
      const slope = Number(f.a ?? 1);
      if (!Number.isFinite(slope) || Math.abs(slope) <= 1e-9) errors.push('inverseCompositionLab deriveInverse mode requires a finite nonzero linear slope.');
      if (f.h != null && !Number.isFinite(Number(f.h))) errors.push('inverseCompositionLab deriveInverse mode requires finite h when supplied.');
      if (f.k != null && !Number.isFinite(Number(f.k))) errors.push('inverseCompositionLab deriveInverse mode requires finite k when supplied.');
    }
    // The lab draws, labels and grades a function from a, h, k (and base)
    // only. A line written as y = mx + b (m, slope, or b as its intercept), or
    // a horizontal scale b, was shown and marked as a different function than
    // the prompt states, and its worked review fell silent (FB14). Refused,
    // with how to write it.
    ['f', 'g'].forEach((key) => {
      const fn = question[key];
      if (!fn || typeof fn !== 'object') return;
      const ignored = ['m', 'slope'].filter((field) => fn[field] != null);
      if (fn.b != null && Number(fn.b) !== 1) ignored.push('b');
      if (ignored.length) errors.push(`inverseCompositionLab ${key} uses ${ignored.join(', ')}, which the lab ignores. Write it with a, h and k: for a line y = mx + c, use a = m, h = 0, k = c.`);
    });
    if (f.type === 'quadratic' && !f.inverseBranch && !question.inverseBranch && f.domain?.min == null && f.domain?.max == null) warnings.push('Quadratic inverse family should declare inverseBranch or a one-sided domain restriction.');
    if (['exponential','logarithmic'].includes(f.type)) {
      const base = Number(f.base ?? 2);
      if (!(base > 0) || base === 1) errors.push('Inverse/composition exponential or logarithmic base must be positive and not equal to 1.');
    }
  }
  if (toolId === 'functionOperationsLab') {
    errors.push(...validateFunctionOperationSpec(question.f, 'f'));
    errors.push(...validateFunctionOperationSpec(question.g, 'g'));
    const operations = Array.isArray(question.operations) ? question.operations : [];
    if (!operations.length) errors.push('functionOperationsLab requires at least one requested operation.');
    operations.forEach((operation) => {
      if (!FUNCTION_OPERATION_NAMES.includes(operation)) errors.push(`Unsupported functionOperationsLab operation: ${operation}.`);
    });
    if (question.composeOrder && !['fOfG','gOfF'].includes(question.composeOrder)) errors.push('functionOperationsLab composeOrder must be fOfG or gOfF.');
    if (operations.includes('quotient') && question.g) {
      const gType = String(question.g.type || question.g.family || '').trim();
      const coefficients = Array.isArray(question.g.coefficients) ? question.g.coefficients.map(Number) : null;
      const polynomialIsZero = gType === 'polynomial' && coefficients?.length && coefficients.every((value) => Number.isFinite(value) && Math.abs(value) <= 1e-9);
      const linearIsZero = ['linear','line'].includes(gType)
        && Math.abs(Number(question.g.a ?? question.g.m ?? 1)) <= 1e-9
        && Math.abs(Number(question.g.k ?? question.g.b ?? 0)) <= 1e-9;
      if (polynomialIsZero || linearIsZero) errors.push('functionOperationsLab quotient cannot divide by the zero function.');
      const denominatorDegree = functionOperationPolynomialDegree(question.g);
      if (denominatorDegree > 2 && !hasAuthoredFunctionRestrictions(question.restrictions)) {
        errors.push('functionOperationsLab nonlinear quotient denominators above degree 2 require explicitly authored restrictions/excluded values.');
      }
    }
  }
  if (toolId === 'parabolaGeometryLab') {
    const modes = ['features','equidistance','fromGeometry','equation'];
    if (question.mode && !modes.includes(question.mode)) errors.push(`Unsupported parabolaGeometryLab mode: ${question.mode}.`);
    if (question.mode !== 'fromGeometry' && Number(question.p) === 0) errors.push('Parabola parameter p cannot be 0.');
    if (question.orientation && !['vertical','horizontal'].includes(question.orientation)) errors.push('Parabola orientation must be vertical or horizontal.');
    if (question.mode === 'fromGeometry') {
      if (!Array.isArray(question.focus) || question.focus.length !== 2) errors.push('fromGeometry mode requires focus [x,y].');
      if (!['horizontal','vertical'].includes(question.directrix?.kind) || !Number.isFinite(Number(question.directrix?.value))) errors.push('fromGeometry mode requires a horizontal/vertical directrix with finite value.');
    }
  }
  if (toolId === 'polynomialWorkshop') {
    const modes = ['factorZero','multiplyArea','addSubtract','factorQuadratic','division','longDivision','syntheticDivision','graphConnection','rationalFeatures','synthetic'];
    if (question.mode && !modes.includes(question.mode)) errors.push(`Unsupported polynomialWorkshop mode: ${question.mode}.`);
    if (question.coefficients && (!Array.isArray(question.coefficients) || question.coefficients.length < 2)) errors.push('Polynomial must have degree at least 1.');
    // The area model takes two binomial coefficient lists (x only, 2 × 2), or
    // two factors written as polynomials in any letters (any size).
    const writesFactors = question.leftFactor !== undefined || question.rightFactor !== undefined;
    if (question.mode === 'multiplyArea' && writesFactors && !areaModelKey(question)) errors.push(`multiplyArea mode requires leftFactor and rightFactor written as polynomials in simplest form with no zero term, at most ${POLYNOMIAL_TEXT_LIMITS.terms} terms each and at most ${POLYNOMIAL_TEXT_LIMITS.cells} cells (for example leftFactor "n^2+3n-5", rightFactor "n-4").`);
    if (question.mode === 'multiplyArea' && !writesFactors && (!Array.isArray(question.leftBinomial) || question.leftBinomial.length !== 2 || !Array.isArray(question.rightBinomial) || question.rightBinomial.length !== 2)) errors.push('multiplyArea mode requires two binomial coefficient arrays of length 2.');
    if (question.mode === 'addSubtract' && !addSubtractKey(question)) errors.push(`addSubtract mode requires operation "add" or "subtract" and firstPolynomial and secondPolynomial written as polynomials in simplest form with no zero term (at most ${POLYNOMIAL_TEXT_LIMITS.terms} terms each, ${POLYNOMIAL_TEXT_LIMITS.columns} kinds of term in all).`);
    if (question.mode === 'division') {
      if (!Array.isArray(question.dividend) || question.dividend.length < 2) errors.push('division mode requires a dividend coefficient array.');
      if (!Array.isArray(question.divisor) || question.divisor.length < 1 || question.divisor.every((value) => Number(value) === 0)) errors.push('division mode requires a nonzero divisor coefficient array.');
    }
    // Long and synthetic division read the dividend and divisor written as
    // polynomials in one letter with whole-number coefficients.
    if (question.mode === 'longDivision' && !longDivisionKey(question)) errors.push(`longDivision mode requires dividend and divisor written as polynomials in one letter, in simplest form with whole-number coefficients: a divisor of degree 1 to ${DIVISION_LIMITS.divisorDegree} and a dividend of at least its degree and at most degree ${DIVISION_LIMITS.degree} (for example dividend "n^3+4n^2-10", divisor "n+3").`);
    if (question.mode === 'syntheticDivision' && !syntheticDivisionKey(question)) errors.push(`syntheticDivision mode requires a linear divisor (ax + b) and a dividend of degree 1 to ${DIVISION_LIMITS.degree}, written as polynomials in one letter in simplest form with whole-number coefficients (for example dividend "2x^3-7x^2-10x+24", divisor "x-4").`);
    if (question.mode === 'graphConnection' && (!Array.isArray(question.roots) || question.roots.length < 1)) errors.push('graphConnection mode requires at least one root/multiplicity entry.');
    if (question.mode === 'synthetic') {
      // Synthetic division divides by x − r: the dividend's full coefficient
      // list (a 0 for each missing power) and r, as candidateRoot (a number
      // or a fraction, "1/2") or a linear divisor [a, b] — 2x − 1 is
      // [2, -1], divided as x − 1/2 (TL49, syntheticRemainderDivisor).
      const dividend = Array.isArray(question.dividend) ? question.dividend.map(Number) : null;
      if (!dividend || dividend.length < 2 || !dividend.every(Number.isFinite) || dividend[0] === 0) errors.push('synthetic mode requires a dividend coefficient array of degree at least 1 with a nonzero leading coefficient.');
      const rootGiven = question.candidateRoot !== undefined && question.candidateRoot !== null && question.candidateRoot !== '';
      if (rootGiven && !syntheticRemainderDivisor({ candidateRoot: question.candidateRoot })) errors.push('synthetic mode candidateRoot must be a number or a fraction such as 1/2.');
      if (!rootGiven && !syntheticRemainderDivisor({ divisor: question.divisor })) errors.push('synthetic mode divides by x − r: give candidateRoot r (a number or a fraction such as 1/2) or a linear divisor [a, b] (2x − 1 is [2, -1], divided as x − 1/2).');
      if (question.ask !== undefined && (!Array.isArray(question.ask) || !question.ask.length || question.ask.some((entry) => !['value', 'quotient', 'factor'].includes(entry)))) errors.push('synthetic mode ask must list one or more of "value", "quotient", "factor".');
    }
    if (question.mode === 'rationalFeatures' && (!Array.isArray(question.denominatorRoots) || question.denominatorRoots.length < 1)) errors.push('rationalFeatures mode requires denominatorRoots.');
  }
  if (toolId === 'signSolutionAnalyzer') {
    const modes = ['polynomial','rational','radicalCheck','radicalSolve'];
    if (question.mode && !modes.includes(question.mode)) errors.push(`Unsupported signSolutionAnalyzer mode: ${question.mode}.`);
    if (question.relation && !['>','>=','<','<='].includes(question.relation)) errors.push('Sign analyzer relation must be >, >=, <, or <=.');
    if (question.mode === 'rational' && (!Array.isArray(question.denominatorFactors) || question.denominatorFactors.length < 1)) errors.push('rational mode requires denominatorFactors.');
    if (question.mode === 'radicalCheck') {
      if (!Array.isArray(question.candidates) || question.candidates.length < 1) errors.push('radicalCheck mode requires candidate values.');
      if (!question.radicalEquation?.radicand || !question.radicalEquation?.rhs) errors.push('radicalCheck mode requires radicand and rhs linear specs.');
    }
    if (question.mode === 'radicalSolve') {
      // a·ⁿ√(mx + b) + c = px + q, solved stage by stage (signSolutionMath.js
      // radicalSolveKey): its own equation, never the demonstration one.
      const spec = question.radicalEquation;
      if (!spec || typeof spec !== 'object' || !spec.radicand || !spec.rhs) {
        errors.push('radicalSolve mode requires radicalEquation with radicand { m, b } and rhs { m, b } (and optional index, coefficient, outside, variable, notation).');
      } else {
        // The numbers are shown to the student, so they are exact: a template
        // that draws √5 into the equation would print 2.2360679….
        const shown = [spec.index, spec.coefficient, spec.radicand?.m, spec.radicand?.b, spec.outside, spec.rhs?.m, spec.rhs?.b]
          .filter((value) => value !== undefined && value !== null && value !== '').map(Number);
        if (shown.some((value) => Number.isFinite(value) && Math.abs(value * 10000 - Math.round(value * 10000)) > 1e-6)) {
          errors.push('radicalSolve numbers must be exact: whole numbers, or decimals with at most 4 places.');
        }
        try {
          const key = radicalSolveKey(spec);
          // Every stage is typed, so its numbers should be ones a student writes exactly.
          const awkward = [...key.candidates, key.isolated.m, key.isolated.b].filter((value) => Math.abs(value * 12 - Math.round(value * 12)) > 1e-9);
          if (awkward.length) warnings.push(`radicalSolve: ${awkward.join(', ')} is not a whole number or a simple fraction; students type every stage exactly.`);
        } catch (error) {
          errors.push(`radicalSolve mode: ${error.message}`);
        }
        if (spec.notation !== undefined && !['radical', 'exponent'].includes(spec.notation)) errors.push('radicalSolve notation must be "radical" or "exponent".');
        if (spec.variable !== undefined && !/^[a-z]$/.test(String(spec.variable))) errors.push('radicalSolve variable must be one lowercase letter.');
      }
    }
  }
  if (toolId === 'sequenceExplorer') {
    const modes = ['analyze','ruleBridge','fullBridge','missingTerm','partialSum','compare'];
    const mode = question.mode || 'analyze';
    if (!modes.includes(mode)) errors.push(`Unsupported sequenceExplorer mode: ${mode}.`);
    if (mode === 'compare') {
      if (!question.left || !question.right) errors.push('compare mode requires left and right sequence specifications.');
      if (question.left) errors.push(...validateSequenceSpec(question.left, question.left.kind || 'arithmetic', 'left sequence'));
      if (question.right) errors.push(...validateSequenceSpec(question.right, question.right.kind || 'geometric', 'right sequence'));
      if (!isPositiveInteger(question.compareN)) errors.push('compare mode requires compareN as a positive integer.');
    } else {
      const spec = question.sequence || {};
      errors.push(...validateSequenceSpec(spec, spec.kind || question.kind || 'arithmetic'));
      if (question.kind && !['arithmetic','geometric'].includes(question.kind)) errors.push('sequenceExplorer kind must be arithmetic or geometric.');
      if (question.targetN != null && !isPositiveInteger(Number(question.targetN))) errors.push('sequenceExplorer targetN must be a positive integer.');
      if (mode === 'missingTerm' && !isPositiveInteger(question.missingIndex)) errors.push('missingTerm mode requires missingIndex as a positive integer.');
      if (mode === 'partialSum' && !isPositiveInteger(question.sumN)) errors.push('partialSum mode requires sumN as a positive integer.');
    }
    if (question.displayCount != null && (!isPositiveInteger(question.displayCount) || Number(question.displayCount) > 20)) errors.push('sequenceExplorer displayCount must be an integer from 1 to 20.');
    // How the terms are written (TL39): a label only. Where the student types a
    // rule the boxes read aₙ and the grader reads aₙ, so f(n) is refused there
    // instead of being ignored.
    if (question.notation != null) {
      if (!SEQUENCE_NOTATIONS.includes(question.notation)) errors.push('sequenceExplorer notation must be "a_n" or "f(n)".');
      else if (question.notation === 'f(n)' && sequenceWritesRules(question)) {
        errors.push('sequenceExplorer notation "f(n)" is for questions that do not have the student write a rule in the tool: the rule boxes read aₙ and the grader reads rules written with aₙ. Drop the notation, or the writeExplicit / writeRecursive actions (and the ruleBridge mode).');
      }
    }
    if (mode === 'analyze' && question.revealTargetTerm !== true && question.displayCount != null && question.targetN != null && Number(question.displayCount) >= Number(question.targetN)) {
      errors.push('sequenceExplorer analyze mode must not display the requested target term before the student answers. Use displayCount < targetN, or set revealTargetTerm: true only when intentionally showing the answer as worked evidence.');
    }
  }
  if (toolId === 'complexPlaneLab') {
    const modes = ['features','operations','division','powers','rotation','quadraticRoots'];
    const mode = question.mode || 'features';
    if (!modes.includes(mode)) errors.push(`Unsupported complexPlaneLab mode: ${mode}.`);
    if (question.z && !isFiniteComplex(question.z)) errors.push('complexPlaneLab z must contain finite re and im values.');
    if (['operations','division'].includes(mode)) {
      if (!isFiniteComplex(question.z) || !isFiniteComplex(question.w)) errors.push(`${mode} mode requires finite complex z and w values.`);
    }
    if (mode === 'operations' && !['add','subtract','multiply'].includes(question.operation || 'multiply')) errors.push('operations mode supports add, subtract, or multiply.');
    if (mode === 'division' && isFiniteComplex(question.w) && Number(question.w.re) ** 2 + Number(question.w.im) ** 2 <= 1e-6) errors.push('division mode divisor w cannot be 0 + 0i.');
    if (mode === 'powers') {
      if (!isFiniteComplex(question.z)) errors.push('powers mode requires a finite complex z value.');
      if (!Number.isInteger(Number(question.exponent)) || Math.abs(Number(question.exponent)) > 12) errors.push('powers mode exponent must be an integer from -12 to 12.');
      if (Number(question.exponent) < 0 && isFiniteComplex(question.z) && Number(question.z.re) === 0 && Number(question.z.im) === 0) errors.push('powers mode cannot use a negative exponent with z = 0 + 0i.');
    }
    if (mode === 'rotation') {
      if (!isFiniteComplex(question.z)) errors.push('rotation mode requires a finite complex z value.');
      if (!Number.isInteger(Number(question.quarterTurns))) errors.push('rotation mode quarterTurns must be an integer.');
    }
    if (mode === 'quadraticRoots') {
      const q = question.quadratic || {};
      if (![q.a,q.b,q.c].every((value) => Number.isFinite(Number(value)))) errors.push('quadraticRoots mode requires finite a, b, and c coefficients.');
      if (Number.isFinite(Number(q.a)) && Math.abs(Number(q.a)) <= 1e-6) errors.push('quadraticRoots mode requires a nonzero quadratic coefficient a.');
    }
  }
  if (toolId === 'exponentialLogBridge') {
    const modes = ['equivalentForms','solveExponential','solveLogarithmic','inverse','composition'];
    const mode = question.mode || 'equivalentForms';
    if (!modes.includes(mode)) errors.push(`Unsupported exponentialLogBridge mode: ${mode}.`);
    if (mode === 'equivalentForms') {
      if (!isValidLogBase(question.base ?? 2)) errors.push('Logarithm base must be positive and not equal to 1.');
      if (question.exponent != null && !Number.isFinite(Number(question.exponent))) errors.push('equivalentForms exponent must be finite.');
    }
    if (mode === 'solveExponential') {
      const eq = question.equation || {};
      if (!isValidLogBase(eq.base ?? question.base ?? 2)) errors.push('solveExponential requires a positive base not equal to 1.');
      if (!Number.isFinite(Number(eq.m)) || Math.abs(Number(eq.m)) <= 1e-6 || !Number.isFinite(Number(eq.c))) errors.push('solveExponential requires finite m/c and nonzero exponent coefficient m.');
      if (!(Number(eq.rhs) > 0) || !Number.isFinite(Number(eq.rhs))) errors.push('solveExponential rhs must be positive for this real-number bridge mode.');
    }
    if (mode === 'solveLogarithmic') {
      const eq = question.equation || {};
      if (!isValidLogBase(eq.base ?? question.base ?? 2)) errors.push('solveLogarithmic requires a positive base not equal to 1.');
      if (!Number.isFinite(Number(eq.m)) || Math.abs(Number(eq.m)) <= 1e-6 || !Number.isFinite(Number(eq.c)) || !Number.isFinite(Number(eq.result))) errors.push('solveLogarithmic requires finite m, c, result and nonzero argument coefficient m.');
    }
    if (['inverse','composition'].includes(mode)) {
      const spec = question.function || question.exponential || question;
      if (!isValidLogBase(spec.base ?? 2)) errors.push(`${mode} mode requires a positive exponential base not equal to 1.`);
      if (!Number.isFinite(Number(spec.a ?? 1)) || Math.abs(Number(spec.a ?? 1)) <= 1e-6 || !Number.isFinite(Number(spec.h ?? 0)) || !Number.isFinite(Number(spec.k ?? 0))) errors.push(`${mode} mode requires finite a/h/k and nonzero vertical scale a.`);
      if (question.x != null && !Number.isFinite(Number(question.x))) errors.push(`${mode} mode x must be finite.`);
      if (mode === 'composition' && question.y != null && Number.isFinite(Number(question.y))) {
        const a = Number(spec.a ?? 1); const k = Number(spec.k ?? 0);
        if (!((Number(question.y) - k) / a > 0)) errors.push('composition mode y must lie in the exponential range / logarithm domain.');
      }
    }
  }
  if (toolId === 'transformationsLab') {
    const modes = ['match','identify','pointMap','plotTransform','describe','anchor'];
    const mode = question.mode || 'match';
    if (!modes.includes(mode)) errors.push(`Unsupported transformationsLab mode: ${mode}.`);
    const requestedFamily = question.family || question.function?.type || (FUNCTION_FAMILIES.includes(question.type) ? question.type : 'quadratic');
    if (!FUNCTION_FAMILIES.includes(requestedFamily)) errors.push('transformationsLab family must be a supported function family.');
    const source = mode === 'match' ? { type: requestedFamily, ...question.target } : question.function;
    if (mode !== 'match' && !question.function) errors.push(`${mode} mode requires a function specification.`);
    if (source) errors.push(...validateFunctionSpec({ type: requestedFamily, ...source }, 'transformationsLab function'));
    if (mode === 'pointMap' && !isFinitePoint(question.parentPoint)) errors.push('pointMap mode requires a finite parentPoint [x,y].');
    if (mode === 'plotTransform') {
      if (!Array.isArray(question.sourcePoints) || question.sourcePoints.length < 2) errors.push('plotTransform mode requires at least two sourcePoints.');
      else if (question.sourcePoints.some((point) => !isFinitePoint(point))) errors.push('plotTransform sourcePoints must all be finite [x,y] points.');
      if (question.snapStep != null && (!Number.isFinite(Number(question.snapStep)) || Number(question.snapStep) <= 0)) errors.push('plotTransform snapStep must be positive when supplied.');
    }
  }
  if (toolId === 'representationMatch') {
    const modes = ['completeSet','findMismatch','tableAudit','graphMatch','linearConnections'];
    const mode = question.mode || 'completeSet';
    if (!modes.includes(mode)) errors.push(`Unsupported representationMatch mode: ${mode}.`);
    // Every mode reads `sets`. `findMismatch` builds its cards from them just
    // as `completeSet` does, so leaving it out of this rule would have kept one
    // mode quietly rendering the demo relationships instead of the authored
    // ones — the failure this rule exists to stop.
    if (['completeSet', 'findMismatch', 'graphMatch'].includes(mode) && (!Array.isArray(question.sets) || question.sets.length < 2)) {
      errors.push(`representationMatch ${mode} mode requires an explicit sets array with at least two relationships; do not rely on hidden fallback content.`);
    }
    // linearConnections has its own set-count rule below: its findMismatch
    // task legitimately authors a single set (one line, several equation
    // forms, one of them deliberately wrong), which this generic two-or-more
    // rule would otherwise reject.
    if (question.sets && mode !== 'linearConnections') {
      if (!Array.isArray(question.sets) || question.sets.length < 2) errors.push('representationMatch sets must contain at least two relationships.');
      else {
        const ids = question.sets.map((set) => set?.id);
        if (ids.some((id) => !id) || new Set(ids).size !== ids.length) errors.push('representationMatch set ids must be present and unique.');
        if (question.targetId && !ids.includes(question.targetId)) errors.push('representationMatch targetId must reference one of the provided sets.');
      }
    }
    if (mode === 'findMismatch') {
      if (!question.mixedSet) errors.push('findMismatch mode requires mixedSet source ids.');
      if (!question.targetId) errors.push('findMismatch mode requires targetId.');
      if (question.mixedSet && question.targetId) {
        const mixedIds = ['equationId','tableId','contextId'].map((key) => question.mixedSet[key]);
        if (mixedIds.some((id) => !id)) errors.push('findMismatch mixedSet requires equationId, tableId, and contextId.');
        if (mixedIds.filter((id) => id !== question.targetId).length !== 1) errors.push('findMismatch mode requires exactly one mismatched representation source.');
      }
    }
    if (mode === 'tableAudit') {
      if (!question.function) errors.push('tableAudit mode requires a function specification.');
      else errors.push(...validateFunctionSpec(question.function, 'tableAudit function'));
      if (!Array.isArray(question.rows) || question.rows.length < 3 || question.rows.some((row) => !isFinitePoint(row))) errors.push('tableAudit mode requires at least three finite [x,y] rows.');
    }
    if (mode === 'graphMatch') {
      if (Array.isArray(question.sets) && question.sets.length >= 2) question.sets.forEach((set, index) => errors.push(...validateFunctionSpec(set.graphSpec || {}, `graphMatch set ${index + 1} graphSpec`)));
      if (!question.targetId) errors.push('graphMatch mode requires targetId.');
    }
    if (mode === 'linearConnections') {
      const linearSets = Array.isArray(question.sets) ? question.sets : [];
      const linearTask = question.task === 'findMismatch' ? 'findMismatch' : 'group';
      // Explicit authored sets only — this mode must never silently fall back
      // to the tool's generic quadratic/exponential demo relationships.
      if (linearSets.length < (linearTask === 'group' ? 2 : 1)) {
        errors.push(`representationMatch linearConnections ${linearTask} task requires an explicit sets array with at least ${linearTask === 'group' ? 'two lines' : 'one line'}.`);
      } else {
        const ids = linearSets.map((set) => set?.id);
        if (ids.some((id) => !id) || new Set(ids).size !== ids.length) errors.push('representationMatch linearConnections set ids must be present and unique.');
        linearSets.forEach((set, index) => {
          // Optional student-facing extras (student UX pass, R-9): a group
          // name, and a compact x/y table card.
          if (set?.label != null && (typeof set.label !== 'string' || !set.label.trim() || set.label.length > 48)) {
            errors.push(`representationMatch linearConnections set ${index + 1} (${set?.id || 'unnamed'}) label must be a short name (1–48 characters) a student sees on the sorting button.`);
          }
          if (set?.table != null && !linearTableRows(set.table, set)) {
            errors.push(`representationMatch linearConnections set ${index + 1} (${set?.id || 'unnamed'}) table must list 2–6 rows with distinct x values, as [{ x, y }], { points: [...] } or { xValues: [...] } computed from the set's line.`);
          }
          const canonical = canonicalLineForSet(set);
          if (!canonical) errors.push(`representationMatch linearConnections set ${index + 1} (${set?.id || 'unnamed'}) does not supply enough explicit information to determine a line (an equation field, or a slope with a point, or a linear graphSpec).`);
          else if (linearTask === 'group') {
            const inconsistent = inconsistentLinearCardKinds(set, canonical);
            if (inconsistent.length) errors.push(`representationMatch linearConnections set ${index + 1} (${set?.id || 'unnamed'}) has cards inconsistent with its canonical line: ${inconsistent.join(', ')}.`);
          }
        });
        if (question.cardKinds != null) {
          if (!Array.isArray(question.cardKinds) || question.cardKinds.some((kind) => !LINEAR_CARD_KINDS.includes(kind))) errors.push(`representationMatch linearConnections cardKinds must only reference: ${LINEAR_CARD_KINDS.join(', ')}.`);
        }
        if (question.groupNoun != null && (typeof question.groupNoun !== 'string' || !question.groupNoun.trim() || question.groupNoun.length > 24)) {
          errors.push('representationMatch linearConnections groupNoun must be a short word (1–24 characters), such as "Situation" or "Plan".');
        }
      }
      if (linearTask === 'findMismatch') {
        const mismatchSet = linearSets.find((set) => set?.id === question.mismatchSetId);
        if (!question.mismatchSetId || !mismatchSet) {
          errors.push('representationMatch linearConnections findMismatch task requires mismatchSetId naming one of the provided sets.');
        } else {
          const equationCards = buildLinearConnectionCards([mismatchSet], ['slopeIntercept', 'factoredLinear', 'pointSlope', 'standard']);
          if (equationCards.length < 3) {
            errors.push('representationMatch linearConnections findMismatch task requires at least three equation-form cards so one can be the deliberate error.');
          } else {
            const { mismatchIndexes, majorityLine } = findLinearMismatch(equationCards);
            if (!majorityLine || mismatchIndexes.length !== 1) errors.push('representationMatch linearConnections findMismatch task requires a strict majority line and exactly one inconsistent equation card as the deliberate error.');
          }
        }
        if (question.correctionOptions != null) {
          if (!Array.isArray(question.correctionOptions) || question.correctionOptions.length < 2 || question.correctionOptions.some((option) => !option?.id || !option?.label)) {
            errors.push('representationMatch linearConnections correctionOptions must be an array of at least two { id, label } choices.');
          } else if (!question.correctionAnswerId || !question.correctionOptions.some((option) => option.id === question.correctionAnswerId)) {
            errors.push('representationMatch linearConnections correctionAnswerId must reference one of correctionOptions.');
          }
        }
      }
    }
  }
  if (toolId === 'functionInvestigation2') {
    const modes = ['features','domainRange','intercepts','behavior','compare'];
    const mode = question.mode || 'features';
    if (!modes.includes(mode)) errors.push(`Unsupported functionInvestigation2 mode: ${mode}.`);
    if (mode === 'compare') {
      if (!question.left || !question.right) errors.push('compare mode requires left and right function specifications.');
      if (question.left) errors.push(...validateFunctionSpec(question.left, 'compare left function'));
      if (question.right) errors.push(...validateFunctionSpec(question.right, 'compare right function'));
      if (!Number.isFinite(Number(question.x))) errors.push('compare mode requires a finite comparison x-value.');
    } else {
      if (!question.function) errors.push(`${mode} mode requires a function specification.`);
      else errors.push(...validateFunctionSpec(question.function, 'functionInvestigation2 function'));
    }
  }
  if (toolId === 'graphing2') {
    const modes = ['slopeIntercept','factoredLinear','throughPoints','pointSlope','standardForm','verticalHorizontal'];
    const mode = question.mode || 'slopeIntercept';
    if (!modes.includes(mode)) errors.push(`Unsupported graphing2 mode: ${mode}.`);
    if (mode === 'slopeIntercept') {
      if (!question.line || !Number.isFinite(Number(question.line.m)) || !Number.isFinite(Number(question.line.b))) errors.push('slopeIntercept mode requires finite line m and b values.');
    }
    if (mode === 'factoredLinear' && (!question.factored || !Number.isFinite(Number(question.factored.a)) || Math.abs(Number(question.factored.a)) <= 1e-12 || !Number.isFinite(Number(question.factored.c)))) errors.push('factoredLinear mode requires a nonzero finite a and finite c value.');
    if (mode === 'throughPoints') {
      if (!Array.isArray(question.givenPoints) || question.givenPoints.length !== 2 || question.givenPoints.some((point) => !isFinitePoint(point))) errors.push('throughPoints mode requires exactly two finite points.');
      else if (question.givenPoints[0][0] === question.givenPoints[1][0] && question.givenPoints[0][1] === question.givenPoints[1][1]) errors.push('throughPoints points must be distinct.');
    }
    if (mode === 'pointSlope') {
      if (!isFinitePoint(question.point) || !Number.isFinite(Number(question.slope))) errors.push('pointSlope mode requires a finite point and slope.');
    }
    // A reference line the slope does not agree with would ask for one line
    // and grade another; the tool would quietly fall back to printing the
    // slope (graphingMath referenceLineProblem, TL20).
    const referenceProblem = referenceLineProblem(question);
    if (referenceProblem) errors.push(`graphing2 referenceLine: ${referenceProblem}`);
    // The item's switch for the "Your line: y = …" readout (lineReadoutPolicy.js).
    if (question.lineReadout !== undefined && !LINE_READOUT_VALUES.includes(question.lineReadout)) errors.push(`graphing2 lineReadout must be ${LINE_READOUT_VALUES.map((value) => `"${value}"`).join(' or ')}.`);
    if (mode === 'standardForm') {
      const standard = question.standard || {};
      if (![standard.A,standard.B,standard.C].every((value) => Number.isFinite(Number(value)))) errors.push('standardForm mode requires finite A, B, and C coefficients.');
      else if (Math.abs(Number(standard.A)) <= 1e-9 && Math.abs(Number(standard.B)) <= 1e-9) errors.push('standardForm A and B cannot both be 0.');
    }
    if (mode === 'verticalHorizontal') {
      if (!['vertical','horizontal'].includes(question.orientation) || !Number.isFinite(Number(question.value))) errors.push('verticalHorizontal mode requires vertical/horizontal orientation and a finite value.');
    }
    if (question.constructionPolicy != null) {
      const policy = question.constructionPolicy;
      if (!['equivalentLine', 'formAware'].includes(policy.strategy)) errors.push('graphing2 constructionPolicy.strategy must be equivalentLine or formAware.');
      if (policy.requiredAnchor != null && !['auto', 'yIntercept', 'xIntercept', 'givenPoint', 'intercepts'].includes(policy.requiredAnchor)) errors.push('graphing2 constructionPolicy.requiredAnchor must be auto, yIntercept, xIntercept, givenPoint, or intercepts.');
      if (policy.minimumPoints != null && ![2, 3].includes(Number(policy.minimumPoints))) errors.push('graphing2 constructionPolicy.minimumPoints must be 2 or 3.');
      if (policy.strategy !== 'formAware' && policy.requiredAnchor != null && policy.requiredAnchor !== 'auto') errors.push('graphing2 requiredAnchor is only supported with strategy formAware.');
      if (policy.strategy === 'formAware' && mode === 'pointSlope' && !isFinitePoint(question.point)) errors.push('graphing2 formAware pointSlope construction requires a finite point to use as the required anchor.');
      const supportedAnchors = {
        slopeIntercept: ['auto', 'yIntercept'], factoredLinear: ['auto', 'xIntercept'], pointSlope: ['auto', 'givenPoint'],
        standardForm: ['auto', 'intercepts', 'xIntercept', 'yIntercept'], throughPoints: ['auto'], verticalHorizontal: ['auto'],
      };
      if (policy.strategy === 'formAware' && policy.requiredAnchor != null && !supportedAnchors[mode]?.includes(policy.requiredAnchor)) errors.push(`graphing2 ${mode} does not support requiredAnchor ${policy.requiredAnchor}.`);
      if (policy.strategy === 'formAware' && mode === 'standardForm' && policy.requiredAnchor === 'xIntercept' && Math.abs(Number(question.standard?.A)) <= 1e-9) errors.push('graphing2 horizontal standardForm has no unique x-intercept anchor.');
      if (policy.strategy === 'formAware' && mode === 'standardForm' && policy.requiredAnchor === 'yIntercept' && Math.abs(Number(question.standard?.B)) <= 1e-9) errors.push('graphing2 vertical standardForm has no y-intercept anchor.');
    }
    errors.push(...graphing2WindowErrors(question, mode));
  }
  // The quantity each axis or column measures in a real-world question.
  if (['dataModelingLab', 'linearTableWorkbench', 'representationBridge'].includes(toolId)) errors.push(...axisLabelProblems(question, toolId));
  if (toolId === 'openSortBoard') errors.push(...validateSortQuestion(question));
  if (toolId === 'constraintFunctionBuilder') errors.push(...validateConstraintBuilderQuestion(question));
  if (toolId === 'linearTableWorkbench') errors.push(...validateLinearTableWorkbenchQuestion(question));
  if (toolId === 'expressionMeaning') errors.push(...validateExpressionMeaningQuestion(question));
  if (toolId === 'representationBridge') errors.push(...validateRepresentationBridgeQuestion(question));
  if (toolId === 'matrixLab') errors.push(...validateMatrixLabQuestion(question));
  if (toolId === 'radicalWorkshop') errors.push(...validateRadicalWorkshopQuestion(question));
  if (toolId === 'responseFormats') errors.push(...validateResponseFormatsQuestion(question));
  if (toolId === 'relationMapping') {
    if (!Array.isArray(question.pairs) || question.pairs.length < 1) errors.push('relationMapping requires at least one pair.');
    else question.pairs.forEach((pair, index) => {
      const x = Array.isArray(pair) ? pair[0] : pair?.x;
      const y = Array.isArray(pair) ? pair[1] : pair?.y;
      if (!Number.isFinite(Number(x)) || !Number.isFinite(Number(y))) errors.push(`relationMapping pair ${index + 1} must have finite x and y values.`);
    });
  }
  if (toolId === 'stepAlgebra2') {
    if (question.mode === 'rewriteLinearForm') {
      const targetForm = question.targetForm || 'slopeIntercept';
      if (!REWRITE_LINEAR_FORM_TARGETS.includes(targetForm)) errors.push(`stepAlgebra2 rewriteLinearForm targetForm must be one of: ${REWRITE_LINEAR_FORM_TARGETS.join(', ')}.`);
      const hasEquationString = typeof question.equation === 'string' && question.equation.trim().split('=').length === 2;
      const hasSplitExpressions = typeof question.leftExpression === 'string' && question.leftExpression.trim() && typeof question.rightExpression === 'string' && question.rightExpression.trim();
      if (!hasEquationString && !hasSplitExpressions) errors.push('stepAlgebra2 rewriteLinearForm requires either a single "equation" string with exactly one = sign, or both leftExpression and rightExpression.');
    } else if (question.mode === 'linearIntercepts') {
      const standard = resolveStandardCoefficients(question);
      if (!standard) {
        errors.push('stepAlgebra2 linearIntercepts requires a valid two-variable linear equation, supplied as standard {A,B,C} or a parseable equation string.');
      } else if (Math.abs(Number(standard.A)) <= 1e-12 || Math.abs(Number(standard.B)) <= 1e-12) {
        errors.push('stepAlgebra2 linearIntercepts requires nonzero x- and y-coefficients; use the vertical/horizontal line workflow for one-variable lines.');
      }
      if (question.feedbackTiming != null && !INTERCEPT_FEEDBACK_TIMINGS.includes(String(question.feedbackTiming))) {
        errors.push(`stepAlgebra2 linearIntercepts feedbackTiming must be one of: ${INTERCEPT_FEEDBACK_TIMINGS.join(', ')}.`);
      }
    } else if (Number(question.equation?.a ?? 1) === 0) {
      errors.push('stepAlgebra2 linear coefficient a cannot be 0.');
    }
  }

  return { isValid: errors.length === 0, errors, warnings };
};

export const MISSING_TOOL_IDS = [...TOOL_IDS];
