// Read only. Does any reviewed question miss a field for which its tool substitutes a built-in sample (or a default number)?
// The list below was read from the graders on main d542afea7b2f (functions/shared/serverGrading/tools/*, toolMath/*).
//   node scratch/review-content-quality/sample_fallback.mjs [seats]
import { readFileSync, readdirSync } from 'node:fs';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { resolveFamilyPreviewInstance } from '../../functions/shared/questionFamilyInstance.mjs';
import { gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { BANKS, documents, draw, variants } from './pathlib.mjs';
import { effectivePathVariants, generatePathInstanceWithRetries, hasPathGenerator } from '../../functions/shared/pathQuestionGeneration.mjs';
const has = (q, k) => k.split('.').reduce((v, p) => v?.[p], q) != null;
// tool/mode -> each entry needs at least one of its names
export const NEEDS = {
  'polynomialWorkshop/factorZero': [['coefficients'], ['candidateRoot']], 'polynomialWorkshop/factorQuadratic': [['coefficients']],
  'polynomialWorkshop/multiplyArea': [['leftBinomial', 'leftFactor'], ['rightBinomial', 'rightFactor']], 'polynomialWorkshop/division': [['dividend'], ['divisor']],
  'polynomialWorkshop/synthetic': [['dividend'], ['candidateRoot', 'divisor']], 'polynomialWorkshop/syntheticDivision': [['dividend'], ['candidateRoot', 'divisor']],
  'polynomialWorkshop/longDivision': [['dividend'], ['divisor']], 'polynomialWorkshop/addSubtract': [['firstPolynomial'], ['secondPolynomial']],
  'polynomialWorkshop/graphConnection': [['roots'], ['leadingCoefficient']], 'polynomialWorkshop/rationalFeatures': [['numeratorRoots'], ['denominatorRoots']],
  'exponentialLogBridge/equivalentForms': [['base'], ['exponent']], 'exponentialLogBridge/solveExponential': [['equation.base', 'base'], ['equation.m'], ['equation.c'], ['equation.rhs']],
  'exponentialLogBridge/solveLogarithmic': [['equation.base', 'base'], ['equation.m'], ['equation.c'], ['equation.result']],
  'complexPlaneLab/features': [['z']], 'complexPlaneLab/operations': [['z'], ['w'], ['operation']], 'complexPlaneLab/division': [['z'], ['w']], 'complexPlaneLab/powers': [['z'], ['exponent']], 'complexPlaneLab/rotation': [['z'], ['quarterTurns']],
  'parabolaGeometryLab/features': [['h'], ['k'], ['p']], 'parabolaGeometryLab/equidistance': [['h'], ['k'], ['p']], 'parabolaGeometryLab/fromGeometry': [['focus'], ['directrix']],
  'sequenceExplorer/analyze': [['sequence', 'terms'], ['targetN']], 'sequenceExplorer/ruleBridge': [['sequence', 'terms']], 'sequenceExplorer/fullBridge': [['sequence', 'terms']],
  'sequenceExplorer/missingTerm': [['sequence', 'terms'], ['missingIndex']], 'sequenceExplorer/partialSum': [['sequence', 'terms'], ['sumN']], 'sequenceExplorer/compare': [['left'], ['right'], ['compareN']],
  'inverseCompositionLab/inverse': [['f']], 'inverseCompositionLab/deriveInverse': [['f']], 'inverseCompositionLab/composition': [['f'], ['g']],
  'signSolutionAnalyzer/polynomial': [['numeratorFactors', 'factors']], 'signSolutionAnalyzer/rational': [['numeratorFactors', 'factors'], ['denominatorFactors']],
  'signSolutionAnalyzer/radicalCheck': [['radicalEquation'], ['candidates']], 'signSolutionAnalyzer/radicalSolve': [['radicalEquation']],
  'systemsWorkspace/linear': [['system']], 'systemsWorkspace/matrix': [['matrix']], 'systemsWorkspace/matrix3': [['matrix', 'matrix3']], 'systemsWorkspace/linearQuadratic': [['linearQuadratic']],
  'systemsWorkspace/inequalities': [['inequalities', 'expectedConstraints', 'modeling']], 'systemsWorkspace/algebraic': [['equations', 'equationsLatex', 'system']],
  'transformationsLab/match': [['target', 'function']], 'transformationsLab/identify': [['function', 'target']], 'transformationsLab/describe': [['function', 'target']], 'transformationsLab/pointMap': [['function', 'target']], 'transformationsLab/plotTransform': [['function', 'target'], ['sourcePoints']],
  'graphing2/slopeIntercept': [['line']], 'graphing2/pointSlope': [['point'], ['slope', 'line']], 'graphing2/standardForm': [['standard']], 'graphing2/verticalHorizontal': [['line', 'value', 'orientation']],
  stepAlgebra: [['equation', 'equationLatex', 'inequalityText']], dataModelingLab: [['points']], regressionCalculator: [['points', 'sourceData']], functionOperationsLab: [['f'], ['g']], representationMatch: [['sets', 'spec', 'tableRows']],
};
const tally = {}; const bad = []; const unknown = {};
const look = (where, q, tool = q.type) => { const key = NEEDS[`${tool}/${q.mode}`] ? `${tool}/${q.mode}` : NEEDS[tool] ? tool : null; if (!key) { const u = `${tool}/${q.mode ?? '-'}`; unknown[u] = (unknown[u] || 0) + 1; return; }
  tally[key] = (tally[key] || 0) + 1; for (const names of NEEDS[key]) if (!names.some((n) => has(q, n))) bad.push(`${where} ${key} lacks ${names.join(' or ')}`); };
const seats = Number(process.argv[2] || 6); const ROOT = new URL('../../teacher-import-jsons/', import.meta.url); let n = 0;
for (const dir of readdirSync(ROOT)) for (const name of readdirSync(new URL(`${dir}/`, ROOT))) if (name.endsWith('.json')) for (const [i, a] of parseAssignmentBlueprintText(readFileSync(new URL(`${dir}/${name}`, ROOT), 'utf8')).questions.entries()) {
  n += 1; for (let s = 0; s < (a.questionFamily ? seats : 1); s += 1) look(`${name.slice(0, -5)}:${a.questionId || '#' + (i + 1)}@${s}`, a.questionFamily ? resolveFamilyPreviewInstance(a, { index: s }).question : a); }
console.log('LESSONS', n); console.log(JSON.stringify(tally)); console.log('no rule (no sample substitute known):', JSON.stringify(unknown)); console.log('MISSING', bad.length); bad.slice(0, 40).forEach((x) => console.log('  ', x));
for (const o of [tally, unknown]) Object.keys(o).forEach((k) => delete o[k]); bad.length = 0; n = 0;
for (const b of BANKS) for (const d of documents(b)) for (let v = 0; v < variants(d); v += 1) { n += 1; for (let s = 0; s < 3; s += 1) { const q = draw(d, v, s); if (q) look(`${b}:${d.id}|${v}@${s}`, q, q.toolId || q.type || (q.responseFields ? 'responseFields' : q.choices ? 'choices' : 'none')); } }
console.log('\nPATH versions', n); console.log(JSON.stringify(tally)); console.log('no rule:', JSON.stringify(unknown)); console.log('MISSING', bad.length); bad.slice(0, 40).forEach((x) => console.log('  ', x));
for (const o of [tally, unknown]) Object.keys(o).forEach((k) => delete o[k]); bad.length = 0; n = 0;
for (const f of ['algebra1_district_dol2', 'algebra2_honors_polynomials_radicals_test']) for (const d of JSON.parse(readFileSync(new URL(`../../functions/seeds/secureAssessments/${f}.json`, import.meta.url))).documents) for (const { template } of effectivePathVariants(d)) { n += 1; look(`${f}:${d.id}`, template, template.toolId || template.type || (template.responseFields ? 'responseFields' : 'none')); }
console.log('\nSECURE TEST versions', n); console.log(JSON.stringify(tally), JSON.stringify(unknown)); console.log('MISSING', bad.length);
