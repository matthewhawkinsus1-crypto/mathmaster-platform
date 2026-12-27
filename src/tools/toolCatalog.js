// Label and course metadata for every interactive tool, kept free of React
// imports so Node-side consumers — the authoring contract generator, the
// validator and the test suites — can read the catalogue without pulling in
// the component tree. `toolRegistry.js` attaches the components to these.
import { CALCULATOR_TECHNIQUES, PLANE_SPACE } from '../../functions/shared/learningDesignSwitches.mjs';
export const TOOL_CATALOG = Object.freeze({
  dataModelingLab: { label: 'Data Modeling Lab', courses: ['Algebra I', 'Algebra II'] },
  regressionCalculator: { label: 'Regression Calculator', courses: ['Algebra I', 'Algebra II'] },
  inverseCompositionLab: { label: 'Inverse & Composition Lab', courses: ['Algebra II'] },
  functionOperationsLab: { label: 'Function Operations Workbench', courses: ['Algebra II'] },
  systemsWorkspace: { label: 'Systems Workspace', courses: ['Algebra I', 'Algebra II'] },
  parabolaGeometryLab: { label: 'Parabola Geometry Lab', courses: ['Algebra II'] },
  polynomialWorkshop: { label: 'Polynomial Workshop', courses: ['Algebra II'] },
  signSolutionAnalyzer: { label: 'Sign & Solution Analyzer', courses: ['Algebra II'] },
  sequenceExplorer: { label: 'Sequence Explorer', courses: ['Algebra I', 'Algebra II'] },
  complexPlaneLab: { label: 'Complex Plane Lab', courses: ['Algebra II'] },
  exponentialLogBridge: { label: 'Exponential ↔ Log Bridge', courses: ['Algebra II'] },
  transformationsLab: { label: 'Transformations Lab', courses: ['Algebra I', 'Algebra II'] },
  representationMatch: { label: 'Representation Match', courses: ['Algebra I', 'Algebra II'] },
  functionInvestigation2: { label: 'Function Investigation', courses: ['Algebra I', 'Algebra II'] },
  graphing2: { label: 'Graphing', courses: ['Algebra I', 'Algebra II'] },
  stepAlgebra2: { label: 'Solving Equations Step by Step', courses: ['Algebra I', 'Algebra II'] },
  solutionReview2: { label: 'Solution Review', courses: ['Shared'] },
  intervalNumberLine: { label: 'Number Line and Intervals', courses: ['Algebra I', 'Algebra II'] },
  // Algebra II uses mapping diagrams too — A2.7I and the Module 1 relations work
  // both call for one — and listing Algebra I alone made the tool look
  // unavailable to an Algebra II author.
  relationMapping: { label: 'Mapping Diagram', courses: ['Algebra I', 'Algebra II'] },
  openSortBoard: { label: 'Open Sort Board', courses: ['Algebra I', 'Algebra II'] },
  constraintFunctionBuilder: { label: 'Constraint-Based Function Builder', courses: ['Algebra I', 'Algebra II'] },
  linearTableWorkbench: { label: 'Linear Table Workbench', courses: ['Algebra I', 'Algebra II'] },
  expressionMeaning: { label: 'Expression Meaning', courses: ['Algebra I', 'Algebra II'] },
  representationBridge: { label: 'Representation Bridge', courses: ['Algebra I', 'Algebra II'] },
  matrixLab: { label: 'Matrix Lab', courses: ['Algebra II'] },
  // Radicals and rational exponents (docs/platform/RADICAL_EXPRESSIONS_TOOL.md).
  radicalWorkshop: { label: 'Radical Workshop', courses: ['Algebra I', 'Algebra II'] },
  // STAAR's non-multiple-choice answer types (docs/platform/RESPONSE_FORMATS_TOOL.md).
  responseFormats: { label: 'Answer Formats', courses: ['Algebra I', 'Algebra II'] },
  // Calculator technique items (functions/shared/learningDesignSwitches.mjs): only while the switch is on.
  ...((globalThis.__CALCULATOR_TECHNIQUES__ ?? CALCULATOR_TECHNIQUES) ? { calculatorTechnique: { label: 'Calculator Technique', courses: ['Algebra I'] } } : null),
  // Plane Space (the same module): only while its switch is on.
  ...((globalThis.__PLANE_SPACE__ ?? PLANE_SPACE) ? { planeSpace: { label: 'Plane Space', courses: ['Algebra II'] } } : null),
});

export const TOOL_CATALOG_IDS = Object.freeze(Object.keys(TOOL_CATALOG));

export const getToolCatalogEntry = (toolId) => TOOL_CATALOG[toolId] || null;
