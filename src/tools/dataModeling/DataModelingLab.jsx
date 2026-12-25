import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import { draftNormalizer, draftShape as s } from '../shared/toolDraftShape.js';
import ToolShell, { Panel, ResultPill, ToolGrid, TaskCard, HintPanel, controlStep } from '../shared/ToolShell';
import CoordinatePlane from '../shared/CoordinatePlane';
import { questionAxisLabels } from '../shared/planeAxisTitles.js';
import { residualTable } from '../shared/toolTableReading.js';
import { PublishFigureReading } from '../../platform/language/figureReadings.js';
import { correlation, linearRegression, parseNumericAnswer, round } from '../shared/toolMath';
import {
  buildCandidateModels,
  chooseBestModel,
  formatCorrelation,
  modelMetrics,
} from './dataModelingMath';
import useToolSubmission from '../shared/useToolSubmission';
import { OWN_CHOICES, UNANSWERED } from '../shared/judgmentChoices.js';
import useReportToolWork from '../shared/useReportToolWork.js';
import useFieldUndoHistory from '../shared/useFieldUndoHistory.js';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import dataModelingGrader, { dataModelingMissReasons } from '../../../functions/shared/serverGrading/tools/dataModelingLab.mjs';
import {
  FIT_PREDICTION_MODELS,
  FORCED_FIT_MODELS,
  dataModelingFixedPredictionTarget,
  dataModelingPoints,
  dataModelingRequiredParts,
  dataModelingStartingLine,
  lineFitNamesPrediction,
  lineFitUsesRegressionTechnology,
  numberVisiblePanels,
} from './dataModelingPlan.js';
import { fitAdjustmentPlan, fitDataBounds, interactionIncrements, residualScale, stepFitControl } from '../../platform/graph/graphScaleService.js';
import { withTeachingNotes } from './dataModelingTeachingNotes.js';
import usePhoneWidth from '../../platform/layout/usePhoneWidth.js';
import { useHostSubmitLabel, useMethodWithheld, useRevealAnswers, useSubmitLabel, useToolRuntimeContext, SubmitButton, SubmitText } from '../shared/ToolRuntimeContext';

// The estimate kept beside a regression run is the line the student had set,
// { m, b } as its boxes held them (toolDraftShape.js); anything else is not
// kept, so the run shows no estimate.
// Every number box of the lab is an <input type="number">, which holds a number
// or text that reads as one; other text drew NaN into the line it describes.
const normalizeNumberBox = draftNormalizer(s.numberBox());
// Said beside "Run linear regression" until the student has moved the line.
const ESTIMATE_FIRST = 'Move the slope or the intercept first to make your own estimate.';

const normalizeRegressionEstimate = draftNormalizer(s.nullable(s.record({ m: s.required(s.cell()), b: s.required(s.cell()) })));

const Field = ({ label, children }) => (
  <label style={{ display:'block', fontSize:'calc(13 * var(--mm-px))', color:'var(--mm-text-muted)', fontWeight:700 }}>
    {label}
    <div style={{ marginTop:5 }}>{children}</div>
  </label>
);

const inputStyle = { width:'100%', boxSizing:'border-box', padding:'9px 10px', border:'1px solid var(--mm-tint-border)', borderRadius:8, background:'var(--mm-surface)' };

const decimalsForStep = (step) => {
  const value = Math.abs(Number(step));
  if (!Number.isFinite(value) || value <= 0) return 2;
  return Math.max(0, Math.min(6, Math.ceil(-Math.log10(value)) + (value < 1 ? 0 : 0)));
};

// What one press does is each button's description (its `title`): it was a
// sentence under every stepper, read twice on one screen. The buttons keep
// their names ("Increase Slope m"), which the keyboard drivers find them by.
const FitStepper = ({ label, value, control, onChange }) => {
  const decimals = decimalsForStep(control?.step);
  const pressNote = `Each press changes the value by ${Number(control?.step).toFixed(decimals)}.`;
  const display = Number(value).toFixed(decimals);
  const lowerDisabled = Number(value) <= Number(control?.min) + Number(control?.step) * 0.25;
  const upperDisabled = Number(value) >= Number(control?.max) - Number(control?.step) * 0.25;
  const change = (direction) => onChange(stepFitControl(value, direction, control));
  return (
    <div role="group" aria-label={label} style={{ border:'1px solid var(--mm-tint-border)', borderRadius:10, padding:10, background:'var(--mm-surface)' }}>
      <div style={{ fontSize:'calc(13 * var(--mm-px))', color:'var(--mm-text-muted)', fontWeight:800, marginBottom:7 }}>{label}</div>
      <div style={{ display:'grid', gridTemplateColumns:'52px minmax(86px,1fr) 52px', gap:8, alignItems:'center' }}>
        <button type="button" aria-label={`Decrease ${label}`} title={pressNote} disabled={lowerDisabled} onClick={() => change(-1)}
          style={{ minHeight:48, border:'1px solid var(--mm-primary-border)', borderRadius:9, background:'var(--mm-primary-subtle)', color:'var(--mm-primary-text)', fontSize:'calc(24 * var(--mm-px))', fontWeight:900 }}>−</button>
        <output aria-live="polite" style={{ minHeight:48, display:'grid', placeItems:'center', borderRadius:9, background:'var(--mm-surface-sunken)', color:'var(--mm-text-strong)', fontWeight:900, fontVariantNumeric:'tabular-nums', fontSize:'calc(18 * var(--mm-px))' }}>
          {display}
        </output>
        <button type="button" aria-label={`Increase ${label}`} title={pressNote} disabled={upperDisabled} onClick={() => change(1)}
          style={{ minHeight:48, border:'1px solid var(--mm-primary-border)', borderRadius:9, background:'var(--mm-primary-subtle)', color:'var(--mm-primary-text)', fontSize:'calc(24 * var(--mm-px))', fontWeight:900 }}>+</button>
      </div>
    </div>
  );
};

const MODE_TASKS = {'full': 'Fit a line to the data, describe the association, choose the best model family, and make a prediction you can defend.', 'lineFit': 'Find the slope and intercept of a line that fits this data well.', 'linearFit': 'Use linear regression technology to write the line of best fit for the complete data set.', 'quadraticFit': 'Use quadratic regression technology to write a quadratic function that fits the complete data set.', 'exponentialFit': 'Use exponential regression technology to write an exponential function that fits the complete data set.', 'linearFitPrediction': 'Use regression technology to write a linear function that fits the data, then use your model to make the requested prediction.', 'quadraticFitPrediction': 'Use quadratic regression technology to write a quadratic function that fits the data, then use your model to make the requested prediction.', 'exponentialFitPrediction': 'Use exponential regression technology to write an exponential function that fits the data, then use your model to make the requested prediction.', 'squareRootFitPrediction': 'Use square-root regression technology to write y = a√(x-h)+k from the table, then use your model to make the requested prediction.', 'association': 'Describe the direction and strength of the association, and say what this data can justify.', 'correlation': 'Use statistical technology to calculate the correlation coefficient r, then interpret its direction and strength.', 'prediction': 'Use the model to predict a value, and say whether that prediction is interpolation or extrapolation.', 'modelCompare': 'Decide which model family fits this data best.'};
const MODE_STEPS = {'full': ['Adjust the slope and intercept until the residuals are small and evenly scattered.', 'Read the correlation to describe direction and strength.', 'Compare the model families, then predict and classify.'], 'lineFit': ['Move the slope until the line matches the overall trend.', 'Move the intercept until the line sits through the middle of the points.', 'Watch the residual plot — you want it scattered around zero with no pattern.'], 'linearFit': ['Run linear regression on all observations.', 'Enter the regression slope m and intercept b.', 'Use the residual display to confirm the entered regression line matches the data.'], 'quadraticFit': ['Run quadratic regression on all observations.', 'Enter a, b, and c in y = ax² + bx + c.', 'Use the residual display to confirm the entered regression model matches the data.'], 'exponentialFit': ['Run exponential regression on all observations.', 'Enter a and base b in y = a(b)^x.', 'Use the residual display to confirm the entered regression model matches the data.'], 'linearFitPrediction': ['Run a linear regression on the data.', 'Enter the regression coefficients to write y = mx + b.', 'Use that model at the requested x-value and classify the prediction as interpolation or extrapolation.'], 'quadraticFitPrediction': ['Run a quadratic regression on the data.', 'Enter the regression coefficients to write y = ax² + bx + c.', 'Use that model at the requested x-value and classify the prediction.'], 'exponentialFitPrediction': ['Run an exponential regression on the data.', 'Enter the regression coefficients to write y = a(b)^x.', 'Use that model at the requested x-value and classify the prediction.'], 'squareRootFitPrediction': ['Run the square-root fit on the full table.', 'Enter a, h, and k in y = a√(x-h)+k.', 'Use the fitted model at the requested x-value and classify the prediction.'], 'association': ['Look at whether the points rise or fall from left to right.', 'Look at how tightly they cluster around a line.', 'Decide whether this data could show cause and effect, or only a relationship.'], 'correlation': ['Run a correlation calculation on the x- and y-data using statistical technology.', 'Record r to at least the thousandths place.', 'Use the sign and magnitude of r to interpret direction and strength.'], 'prediction': ['Enter the x-value you are predicting at.', 'Use the model to compute the predicted y.', 'Decide whether that x is inside or outside the observed data.'], 'modelCompare': ['Compare the residual error of each candidate.', 'Check that the shape is reasonable for what the data describes.', 'Select the best model and check.']};
// Where hints are withheld (a secure Test or Retest), the steps say what to
// do, never how to judge it: the judging is what those parts grade. Each of
// these replaces a step that repeated a withheld teaching note — the residual
// plot's ideal, how to read r, what interpolation means, how to choose a model.
const SECURE_MODE_STEPS = {
  'full': ['Adjust the slope and intercept to fit a line to the data.', 'Read the correlation and describe the association.', 'Compare the model families, then predict and classify.'],
  'lineFit': ['Move the slope until the line matches the overall trend.', 'Move the intercept until the line sits through the middle of the points.', 'Use the residual plot to judge your line.'],
  // Box instructions since W6-4 (review S3): "Run a correlation calculation …
  // using statistical technology" and "Use the model to compute the predicted
  // y" named how the answer is found, and these lists are control steps.
  'correlation': ['Enter r, to at least the thousandths place, in the Correlation coefficient r box.', 'Classify the direction and strength of the association.'],
  'prediction': ['Enter the x-value you are predicting at.', 'Enter the predicted y in the Predicted y box.', 'Classify the prediction.'],
  'modelCompare': ['Look at each candidate model against the data.', 'Select the best model.'],
  // The regression modes (student pass 3, W6-4) had no list here, so a test
  // showed no steps at all. Each step names a box and what the screen does;
  // none says how the coefficients are found (the route the item measures:
  // the teaching list's "Run a linear regression" stays out), how to judge
  // the residuals, or which way to classify a prediction.
  ...Object.fromEntries([
    ['linearFit', 'Enter the slope and intercept of your model in the Slope m and Intercept b boxes.'],
    ['quadraticFit', 'Enter a, b and c of y = ax² + bx + c in the three boxes.'],
    ['exponentialFit', 'Enter a and the base b of y = a(b)^x in the two boxes.'],
    ['linearFitPrediction', 'Enter the slope and intercept of your model in the Slope m and Intercept b boxes.'],
    ['quadraticFitPrediction', 'Enter a, b and c of y = ax² + bx + c in the three boxes.'],
    ['exponentialFitPrediction', 'Enter a and the base b of y = a(b)^x in the two boxes.'],
    ['squareRootFitPrediction', 'Enter a, h and k of y = a√(x-h)+k in the three boxes.'],
  // (No "the residual table redraws from your numbers": that pointed at the
  // tune-against-the-residuals loop a test does not offer; review S3.)
  ].map(([mode, entry]) => [mode, [
    entry,
    ...(mode.endsWith('Prediction') ? ['Enter your predicted y in the Predicted y box, then classify the prediction.'] : []),
  ]])),
  'association': ['Choose the direction and the strength of the association.', 'Choose what this observational data can justify.'],
};
// A host that names the final action ("Record answer") is the only check.
const withoutCheckInvitation = (steps) => steps.map((step) => step.replace(/ and check\.$/, '.'));
const HINTS = {'full': ['Work through the panels in order — each one builds on the last.', 'A good fit has residuals scattered above and below zero with no curve or pattern in them.', 'Correlation describes how tightly the points follow a line. It never proves that one variable causes the other.'], 'lineFit': ['Get the slope roughly right first, then slide the intercept to centre the line.', 'Slope is rise over run: pick two points far apart on the trend and compare how much y changes to how much x changes.', 'If the residual plot curves, a straight line is the wrong shape for this data — that is information, not failure.'], 'linearFit': ['Use the linear-regression command on the full data list.', 'Record both m and b from technology.', 'Do not replace regression with a line through two hand-picked points.'], 'quadraticFit': ['Use the quadratic-regression command on the full data list.', 'Record all three coefficients a, b, and c from technology.', 'Do not replace regression with a hand-fit through only three selected points.'], 'exponentialFit': ['Use exponential regression on the full data list.', 'Record both a and the multiplicative base b.', 'For decay the base should be between 0 and 1; for growth it should exceed 1.'], 'linearFitPrediction': ['Use the linear-regression feature of your approved technology; the model coefficients should come from the full data set, not two hand-picked points.', 'Write the complete function before predicting.', 'Use the x-value named in the task; changing the prediction target changes the question.'], 'quadraticFitPrediction': ['Use quadratic regression and record all three coefficients a, b and c.', 'A quadratic model needs the x² term, x term and constant even when a coefficient is near zero.', 'Substitute the requested x into the fitted quadratic, then decide whether that x lies inside or outside the observed range.'], 'exponentialFitPrediction': ['Use exponential regression and record both the initial factor a and multiplicative base b.', 'For decay, the fitted base should be between 0 and 1; for growth it should be greater than 1.', 'Use the requested x-value rather than choosing one of the observed data points.'], 'squareRootFitPrediction': ['Use the square-root regression feature on the complete table rather than selecting two convenient points.', 'Record all three fitted parameters a, h, and k in y = a√(x-h)+k.', 'The endpoint-anchored fit uses the smallest x-value as h and the endpoint output as k, then fits a from all remaining observations.'], 'association': ['Direction is about which way the cloud of points tilts.', 'Strength is about how close the points sit to a single line, not how steep that line is.', 'Observational data can only establish an association. Only a controlled experiment can establish cause and effect.'], 'correlation': ['Use the statistical correlation or linear-regression feature of your approved technology; do not estimate r from the picture.', 'The sign of r gives direction. The size of |r| describes how tightly the points follow a line.', 'Correlation can support an association claim, but correlation alone cannot establish cause and effect.'], 'prediction': ['Substitute your x into the model and compute the y it gives.', 'Interpolation means predicting inside the range of x-values you actually observed.', 'Extrapolation goes beyond the data, where the pattern may not hold — treat those predictions cautiously.'], 'modelCompare': ['Smaller residual error means the model is closer to the points on average.', 'RMSE punishes large misses more than MAE does, so a model with one big error will look worse under RMSE.', 'Also ask whether the shape makes sense: a model that fits well but predicts a negative quantity is still wrong.']};

// ONE SECTION AT A TIME ON A PHONE. The names the step indicator shows.
const STEP_NAMES = { model: 'Model', association: 'Association', residual: 'Residuals', compare: 'Compare', prediction: 'Prediction' };
const stepButtonStyle = {
  minHeight: 44, minWidth: 44, padding: '8px 14px', borderRadius: 9,
  border: '1px solid var(--mm-primary-border)', background: 'var(--mm-surface)',
  color: 'var(--mm-primary-text)', fontWeight: 800, fontSize: 'calc(15 * var(--mm-px))', cursor: 'pointer',
};

function ResidualPlot({ rows, xMin, xMax, xAxisTitle = '' }) {
  const scale = residualScale(rows.map((row) => row.residual));
  return (
    <CoordinatePlane xMin={xMin} xMax={xMax} yMin={scale.min} yMax={scale.max} height={250}
      points={rows.map((row) => ({ x:row.x, y:row.residual, label:'' }))}
      // The residual plot shares the scatter plot's x-axis quantity; its y-axis
      // is the residual, which the panel already names.
      xAxisTitle={xAxisTitle}
      horizontalLines={[0]} enlargeable={false} ariaLabel="Residual plot" />
  );
}

export default function DataModelingLab({ questionData = {}, onAction }) {
  const points = dataModelingPoints(questionData);
  // What the axes measure in a real-world data set ("Hours studied"), when the
  // question names them (planeAxisTitles.js).
  const axisLabels = questionAxisLabels(questionData);
  const mode = questionData.mode || 'full';
  // A hand fit that names a prediction target also asks for the prediction.
  const lineFitPrediction = lineFitNamesPrediction(mode, questionData);
  const lineFitRegressionTechnology = lineFitUsesRegressionTechnology(mode, questionData);
  const regression = useMemo(() => linearRegression(points), [points]);
  const candidateModels = useMemo(() => buildCandidateModels(points, regression), [points, regression]);
  const bestModel = useMemo(() => chooseBestModel(candidateModels, questionData.modelMetric || 'rmse'), [candidateModels, questionData.modelMetric]);
  const r = useMemo(() => correlation(points), [points]);
  const xs = points.map(([x]) => Number(x));
  const ys = points.map(([, y]) => Number(y));
  const dataXMin = Math.min(...xs);
  const dataXMax = Math.max(...xs);
  const dataYMin = Math.min(...ys);
  const dataYMax = Math.max(...ys);
  const xScale = fitDataBounds(xs, { include:[0] });
  const yScale = fitDataBounds(ys, { include:[0] });
  const { min:xMin, max:xMax } = xScale;
  const { min:yMin, max:yMax } = yScale;

  const startingModel = questionData.startingModel || {};
  const exploratoryLineFit = mode === 'lineFit' || mode === 'full';
  const fitControls = useMemo(() => fitAdjustmentPlan({
    targetSlope: regression.m,
    targetIntercept: regression.b,
    xMin: dataXMin,
    xMax: dataXMax,
    yMin: dataYMin,
    yMax: dataYMax,
    slopeTolerance: exploratoryLineFit ? questionData.slopeTolerance : undefined,
    interceptTolerance: exploratoryLineFit ? questionData.interceptTolerance : undefined,
    slopeStep: questionData.slopeStep,
    interceptStep: questionData.interceptStep,
    challengeClicks: questionData.fitChallengeClicks,
  }), [regression.m, regression.b, dataXMin, dataXMax, dataYMin, dataYMax, exploratoryLineFit, questionData.slopeTolerance, questionData.interceptTolerance, questionData.slopeStep, questionData.interceptStep, questionData.fitChallengeClicks]);

  // The starting line and choices come from the plan the shared grader reads,
  // so it can tell this untouched lab from finished work.
  const startingLine = dataModelingStartingLine(mode, questionData, { regression, stepperPlan: exploratoryLineFit ? fitControls : null });
  const [m, setM] = usePersistentToolState('m', startingLine.m, { normalize: normalizeNumberBox });
  const [b, setB] = usePersistentToolState('b', startingLine.b, { normalize: normalizeNumberBox });
  const slopeIncrements = interactionIncrements(regression.m);
  const interceptIncrements = interactionIncrements(Math.max(Math.abs(regression.b), yMax - yMin));
  // Every judgment starts unanswered ("Choose…", judgmentChoices.js). They
  // opened on "positive", "moderate", "association" and "linear", which credited
  // a student who never chose whenever the question's answer was the default.
  // DATA_MODELING_STARTING_CHOICES, the start the shared grader reads, says
  // the same (tests/tools/dataModelingLabSharedGrading.test.mjs holds the two
  // together).
  const [direction, setDirection] = usePersistentToolState('direction', UNANSWERED);
  const [strength, setStrength] = usePersistentToolState('strength', UNANSWERED);
  const [causation, setCausation] = usePersistentToolState('causation', UNANSWERED);
  const [modelChoice, setModelChoice] = usePersistentToolState('modelChoice', UNANSWERED);
  // Keep the default prediction target tied to the observed data, not to display/camera bounds.
  // Work View and graph fitting are presentation concerns and must not change submitted math state.
  const defaultPredictionX = Math.ceil(Math.max(...xs, 1) + 1);
  const [predictionX, setPredictionX] = usePersistentToolState('predictionX', questionData.predictionX ?? defaultPredictionX, { normalize: normalizeNumberBox });
  const [predictionY, setPredictionY] = usePersistentToolState('predictionY', '');
  const [predictionType, setPredictionType] = usePersistentToolState('predictionType', UNANSWERED);
  const [correlationEntry, setCorrelationEntry] = usePersistentToolState('correlationEntry', '');
  // Technology starts closed. The regression coefficients are not visible until
  // the student deliberately runs regression, preserving the estimate-first
  // portion of a lineFit task while keeping the calculator in this workspace.
  const [regressionTechnologyRun, setRegressionTechnologyRun] = usePersistentToolState('regressionTechnologyRun', false);
  // The student's own estimate, kept beside the regression line it is compared
  // with once running regression makes that line their model.
  const [regressionEstimate, setRegressionEstimate] = usePersistentToolState('regressionEstimate', null, { normalize: normalizeRegressionEstimate });
  // FIT BY HAND FIRST. A line-fit question that offers regression asks for an
  // estimate before it ("After making your estimate, run linear regression"),
  // and the lab ran regression on the untouched starting line, so the estimate
  // could be skipped. Regression now waits for one move of the slope or the
  // intercept. Only the button waits: what is graded is unchanged.
  const estimateMoved = Number(m) !== Number(startingLine.m) || Number(b) !== Number(startingLine.b);
  const regressionWaitsForEstimate = lineFitRegressionTechnology && !regressionTechnologyRun && !estimateMoved;
  const regressionGateId = useId();
  // Neutral defaults are deliberate. Initialising these fields from the
  // regression result would put most of the answer in the boxes before the
  // student used technology to calculate it.
  const [quadraticA, setQuadraticA] = usePersistentToolState('quadraticA', startingModel.a ?? '', { normalize: normalizeNumberBox });
  const [quadraticB, setQuadraticB] = usePersistentToolState('quadraticB', startingModel.b ?? '', { normalize: normalizeNumberBox });
  const [quadraticC, setQuadraticC] = usePersistentToolState('quadraticC', startingModel.c ?? '', { normalize: normalizeNumberBox });
  const [exponentialA, setExponentialA] = usePersistentToolState('exponentialA', startingModel.a ?? '', { normalize: normalizeNumberBox });
  const [exponentialBase, setExponentialBase] = usePersistentToolState('exponentialBase', startingModel.base ?? '', { normalize: normalizeNumberBox });
  const [squareRootA, setSquareRootA] = usePersistentToolState('squareRootA', startingModel.a ?? '', { normalize: normalizeNumberBox });
  const [squareRootH, setSquareRootH] = usePersistentToolState('squareRootH', startingModel.h ?? '', { normalize: normalizeNumberBox });
  const [squareRootK, setSquareRootK] = usePersistentToolState('squareRootK', startingModel.k ?? '', { normalize: normalizeNumberBox });
  const { feedback, submit, clearFeedback } = useToolSubmission(onAction);
  // Universal Undo over every answer in the lab (TOOL-2, useFieldUndoHistory.js):
  // a stepper press, a choice, a typed value, or running regression (which
  // writes the line and keeps the estimate) is one step. An Undo clears the
  // verdict as an edit does.
  useFieldUndoHistory({
    questionData,
    fields: {
      m: [m, setM],
      b: [b, setB],
      direction: [direction, setDirection],
      strength: [strength, setStrength],
      causation: [causation, setCausation],
      modelChoice: [modelChoice, setModelChoice],
      predictionX: [predictionX, setPredictionX],
      predictionY: [predictionY, setPredictionY],
      predictionType: [predictionType, setPredictionType],
      correlationEntry: [correlationEntry, setCorrelationEntry],
      regressionTechnologyRun: [regressionTechnologyRun, setRegressionTechnologyRun],
      regressionEstimate: [regressionEstimate, setRegressionEstimate],
      quadraticA: [quadraticA, setQuadraticA],
      quadraticB: [quadraticB, setQuadraticB],
      quadraticC: [quadraticC, setQuadraticC],
      exponentialA: [exponentialA, setExponentialA],
      exponentialBase: [exponentialBase, setExponentialBase],
      squareRootA: [squareRootA, setSquareRootA],
      squareRootH: [squareRootH, setSquareRootH],
      squareRootK: [squareRootK, setSquareRootK],
    },
    onRestore: () => clearFeedback(),
  });
  // A secure host names the final action ("Record answer"); see ToolRuntimeContext.
  const submitActionLabel = useSubmitLabel('Check data model');
  // The lab's teaching notes (how to read r, what a residual plot should look
  // like, how to choose a model) answer parts it asks. They are hints: shown
  // where hints are, withheld on a secure item.
  // Withheld wherever the method is (W6-4 review N3): hints off, or verdicts
  // withheld with hints on.
  const methodWithheld = useMethodWithheld();
  const teachingNotes = !methodWithheld;
  // THE ERROR READOUTS ARE A VERDICT (student pass 3, W6-4; found on the base).
  // The live MAE · RMSE under the student's model let them tune until the
  // numbers bottomed out, and each candidate's RMSE · MAE in modelCompare
  // ranks the candidates — nearly the answer to "Select the best model".
  // Where the activity withholds verdicts and the method (an exit ticket,
  // quiz or test before release) neither is shown; practice keeps both.
  const errorReadouts = !methodWithheld;
  const hostSubmitLabel = useHostSubmitLabel();
  // The notes that stood under the panels are rungs of the hint ladder, and
  // only where they were shown (dataModelingTeachingNotes.js).
  // The mode as authored: one the lab does not recognise draws no panel, so
  // it gains no panel's note.
  const hintRungs = withTeachingNotes(HINTS[mode] || HINTS.full, mode, {
    teachingNotes,
    classifiesPrediction: !lineFitNamesPrediction(mode, questionData),
  });
  const guideSteps = teachingNotes
    ? (MODE_STEPS[mode] || MODE_STEPS.full)
    : (SECURE_MODE_STEPS[mode] || MODE_STEPS[mode] || SECURE_MODE_STEPS.full);
  // A secure list says only how to work the boxes, so each of its steps is a
  // control step and stays on a test; the teaching list is the method and
  // goes wherever the method is withheld (W6-4). Marked step by step rather
  // than `stepsAreControls`, so the directions sentence ("Use linear
  // regression technology…", which names the route) never comes back with it.
  const secureSteps = !teachingNotes && Boolean(SECURE_MODE_STEPS[mode]);
  const wordedSteps = hostSubmitLabel ? withoutCheckInvitation(guideSteps) : guideSteps;
  const taskSteps = secureSteps ? wordedSteps.map(controlStep) : wordedSteps;

  const studentPredict = useMemo(() => {
    if ((mode === 'quadraticFitPrediction' || mode === 'quadraticFit')) {
      const values = [quadraticA, quadraticB, quadraticC].map(parseNumericAnswer);
      if (values.some((value) => value == null)) return () => Number.NaN;
      return (x) => values[0] * Number(x) ** 2 + values[1] * Number(x) + values[2];
    }
    if ((mode === 'exponentialFitPrediction' || mode === 'exponentialFit')) {
      const a = parseNumericAnswer(exponentialA);
      const base = parseNumericAnswer(exponentialBase);
      if (a == null || base == null) return () => Number.NaN;
      return (x) => a * base ** Number(x);
    }
    if (mode === 'squareRootFitPrediction') {
      const a = parseNumericAnswer(squareRootA);
      const h = parseNumericAnswer(squareRootH);
      const k = parseNumericAnswer(squareRootK);
      if (a == null || h == null || k == null) return () => Number.NaN;
      return (x) => Number(x) < h ? Number.NaN : a * Math.sqrt(Number(x) - h) + k;
    }
    const slope = parseNumericAnswer(m);
    const intercept = parseNumericAnswer(b);
    if (slope == null || intercept == null) return () => Number.NaN;
    return (x) => slope * Number(x) + intercept;
  }, [mode, m, b, quadraticA, quadraticB, quadraticC, exponentialA, exponentialBase, squareRootA, squareRootH, squareRootK]);
  const studentResiduals = useMemo(() => points.map(([x, y]) => {
    const predicted = Number(studentPredict(x));
    return { x:Number(x), y:Number(y), predicted, residual:Number(y) - predicted };
  }), [points, studentPredict]);
  const studentMetrics = useMemo(() => modelMetrics(points, studentPredict), [points, studentPredict]);

  // An authored prediction target is the question's own x, shown read-only —
  // the shared grader marks the prediction at that x.
  const fixedPredictionTarget = dataModelingFixedPredictionTarget(mode, questionData);
  const asksPredictionType = !lineFitPrediction;
  const showModelEntry = mode === 'full' || mode === 'lineFit' || Boolean(FORCED_FIT_MODELS[mode]);
  const showAssociationPanel = mode === 'full' || mode === 'association' || mode === 'correlation';
  const showResidualPanel = mode === 'full' || mode === 'lineFit' || Boolean(FORCED_FIT_MODELS[mode]);
  const showModelComparePanel = mode === 'full' || mode === 'modelCompare';
  // THE REFERENCE MODEL IS THE ANSWER. The regression line is what a line-fit
  // item asks the student to produce, and "best candidate" is what a compare
  // item asks them to choose: shown after the first wrong try, it gave both
  // away with two tries left (walkthrough 2026-10-22, DOL #3 PR 11). It now
  // waits until the question is over — right, or out of tries — or a surface
  // that reveals answers. "Best candidate" is named only where the item asks
  // for a model family: on a linear line-fit item it said "Quadratic".
  const { questionTerminal } = useToolRuntimeContext();
  const answersRevealed = useRevealAnswers();
  const showPredictionPanel = mode === 'full' || mode === 'prediction' || Boolean(FIT_PREDICTION_MODELS[mode]) || lineFitPrediction;
  const panelNumbers = numberVisiblePanels([
    ['model', true],
    ['association', showAssociationPanel],
    ['residual', showResidualPanel],
    ['compare', showModelComparePanel],
    ['prediction', showPredictionPanel],
  ]);
  const linearModelReady = parseNumericAnswer(m) != null && parseNumericAnswer(b) != null;
  const nonlinearModelReady = (mode === 'quadraticFitPrediction' || mode === 'quadraticFit')
    ? [quadraticA, quadraticB, quadraticC].every((value) => parseNumericAnswer(value) != null)
    : (mode === 'exponentialFitPrediction' || mode === 'exponentialFit')
      ? [exponentialA, exponentialBase].every((value) => parseNumericAnswer(value) != null)
      : mode === 'squareRootFitPrediction'
        ? [squareRootA, squareRootH, squareRootK].every((value) => parseNumericAnswer(value) != null)
        : false;
  const studentModelReady = ['quadraticFit', 'quadraticFitPrediction', 'exponentialFit', 'exponentialFitPrediction', 'squareRootFitPrediction'].includes(mode)
    ? nonlinearModelReady
    : linearModelReady;

  /*
   * THE STUDENT'S WORK, EXACTLY AS THE LAB HOLDS IT.
   *
   * Raw input values, never Number()-coerced: a cleared box stays blank ('' is
   * not 0) and the grader parses each one the way the lab always has. The
   * keys are the ones the lab has always sent — My Math Path's server grader
   * reads them too — and the fitted function is sent only when this mode
   * grades one. The SAME object is reported live (for a deadline) and
   * submitted on Check, and the verdict comes only from the shared grader the
   * server runs.
   */
  const fitWork = (mode === 'quadraticFitPrediction' || mode === 'quadraticFit')
    ? { a: quadraticA, b: quadraticB, c: quadraticC }
    : (mode === 'exponentialFitPrediction' || mode === 'exponentialFit')
      ? { a: exponentialA, base: exponentialBase }
      : mode === 'squareRootFitPrediction'
        ? { a: squareRootA, h: squareRootH, k: squareRootK }
        : { m, b };
  const work = {
    ...(dataModelingRequiredParts(mode, questionData).includes('fit') ? fitWork : {}),
    r: correlationEntry,
    direction,
    strength,
    causation,
    modelChoice,
    predictionX,
    predictionY,
    predictionType,
    // Every judgment here opens unanswered, so whatever one holds the student
    // chose (OWN_CHOICES) — even the options an earlier lab pre-selected.
    ...OWN_CHOICES,
  };
  useReportToolWork(work);

  // Every part the question asks for, before the final action (TL08): a lab
  // sent half done spent its try on parts never answered. The shared grader
  // says which parts are still empty, and that the untouched lab is no answer.
  const workKey = JSON.stringify(work);
  const completeness = useMemo(() => {
    const result = gradeToolCheck(dataModelingGrader, questionData, work);
    return {
      ready: result.graded && result.isComplete,
      pending: result.parts.filter((part) => !part.isComplete).map((part) => part.label),
    };
    // `work` is rebuilt every render; its contents are what decide.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionData, workKey]);

  // The shared grader marks exactly the parts this mode asks for, under the
  // names the gradebook shows, so the record carries nothing the question did
  // not ask (B-25).
  const check = () => {
    if (!completeness.ready) return;
    const result = gradeToolCheck(dataModelingGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode, parts: result.parts, missReasons: dataModelingMissReasons(questionData, work) });
  };

  // WIDE WHEN IT SAVES A ROW (platform quirks audit). The full lab is six
  // panels: in the standard 1180px shell that is three rows of two, and at
  // 1920x1080 or a Chromebook zoomed to ~67% the wide shell makes it two rows
  // of three — the tool 1715px -> 1313px tall, panels still ~450px wide. With
  // only two panels wide would just stretch each line to ~700px, so those
  // modes keep the standard width.
  // The steppers show a value to their step's precision ("1.13"), but their
  // starting value sits a whole number of steps from the regression line and
  // is NOT on that grid, so "Your model" printed y = 1.12571428571x −
  // 0.128571428571 under a stepper reading 1.13 — two different slopes on one
  // screen (platform quirks audit). Shown at the steppers' precision; the
  // model, residuals and grading still use the exact value.
  const steppersDriveModel = exploratoryLineFit;
  const shownSlope = steppersDriveModel ? Number(m).toFixed(decimalsForStep(fitControls.slope.step)) : m;
  const shownInterceptMagnitude = steppersDriveModel
    ? Math.abs(Number(b)).toFixed(decimalsForStep(fitControls.intercept.step))
    : Math.abs(Number(b));

  const visiblePanelCount = [true, showAssociationPanel, showResidualPanel, showModelComparePanel, showPredictionPanel]
    .filter(Boolean).length + 1;

  const scatterPlot = (
    <CoordinatePlane
      // Named for what it is (student pass 3, Q-8): it read "Coordinate plane".
      ariaLabel="Scatter plot of the data and your model"
      xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax}
      xAxisTitle={axisLabels?.x}
      yAxisTitle={axisLabels?.y}
      points={points.map(([x,y]) => ({ x, y }))}
      lines={showModelEntry && !['quadraticFit', 'quadraticFitPrediction', 'exponentialFit', 'exponentialFitPrediction', 'squareRootFitPrediction'].includes(mode) && linearModelReady ? [{ m:Number(m), b:Number(b) }] : []}
      functions={['quadraticFit', 'quadraticFitPrediction', 'exponentialFit', 'exponentialFitPrediction', 'squareRootFitPrediction'].includes(mode) && nonlinearModelReady ? [studentPredict] : []}
      enlargeable={false}
    />
  );

  /*
   * ONE SECTION AT A TIME ON A PHONE (owner request, 2026-12-03).
   *
   * At 390px the full lab was five panels and the Check panel in one column,
   * about 2,600px of scrolling. On a phone each panel that holds work is a
   * step: one is drawn at a time, a row of numbered buttons says where the
   * student is and goes to any of them (nothing is locked: every part can be
   * answered in any order), and Back / Next walk them. The Check panel stays
   * under every step, so "Still to do" and the verdict are always in reach.
   *
   * The scatter plot is the model step, and is drawn again at the top of the
   * steps that are answered by reading it (association, compare, prediction).
   * A first panel that holds only the plot is therefore not a step of its own.
   *
   * Presentation only: every answer lives in the tool's draft state above, so
   * leaving a step keeps its work, and what is graded, reported and undone is
   * the same at every width. Wider screens keep every panel on screen.
   */
  const phone = usePhoneWidth();
  const laterPanels = [
    ['association', showAssociationPanel],
    ['residual', showResidualPanel],
    ['compare', showModelComparePanel],
    ['prediction', showPredictionPanel],
  ].filter(([, shown]) => shown).map(([id]) => id);
  const plotRedrawnInLaterStep = laterPanels.some((id) => id !== 'residual');
  const phoneSteps = [
    ...(showModelEntry || !plotRedrawnInLaterStep ? ['model'] : []),
    ...laterPanels,
  ].map((id) => ({ id, name: mode === 'correlation' && id === 'association' ? 'Correlation' : STEP_NAMES[id] }));
  const [stepIndex, setStepIndex] = useState(0);
  const stepAt = Math.min(stepIndex, phoneSteps.length - 1);
  const stepped = phone && phoneSteps.length > 1;
  const inView = (id) => !phone || phoneSteps[stepAt].id === id;
  // The step's heading takes focus when the student moves, so a keyboard or
  // screen-reader student lands on the new step rather than on a button that
  // may have just gone (Next on the last step).
  const stepHeadingRef = useRef(null);
  const focusStepHeading = useRef(false);
  const goToStep = (index) => {
    if (index === stepAt || index < 0 || index >= phoneSteps.length) return;
    focusStepHeading.current = true;
    setStepIndex(index);
  };
  useEffect(() => {
    if (!focusStepHeading.current) return;
    focusStepHeading.current = false;
    stepHeadingRef.current?.focus();
  }, [stepAt]);
  // The indicator numbers the steps on a phone, so the panel is not numbered twice.
  const panelTitle = (id, name) => (phone ? name : `${panelNumbers[id]} · ${name}`);
  const stepHeading = phone ? { ref: stepHeadingRef, tabIndex: -1, 'data-dml-step-heading': '' } : null;
  const plotForStep = phone ? <div style={{ marginBottom:12 }}>{scatterPlot}</div> : null;

  return (
    <ToolShell
      title="Data Modeling Lab"
      subtitle="Fit a model to data, judge how well it fits, and make predictions you can defend."
      badge="Algebra I / II · Data Modeling"
      widthProfile={visiblePanelCount >= 3 ? 'wide' : 'standard'}
    >
      {/* The secure lists were written to say what to do, never how to judge
          it, so they are shown where the method is withheld (R-10). A mode
          with no secure list falls back to its teaching steps, which are not. */}
      <TaskCard question={questionData} task={MODE_TASKS[mode] || MODE_TASKS.full} steps={taskSteps} />
      {stepped ? (
        <nav aria-label="Lab steps" data-dml-steps="" style={{ marginBottom:12 }}>
          <div style={{ fontWeight:800, color:'var(--mm-text)', fontSize:'calc(14 * var(--mm-px))', marginBottom:6 }}>Step {stepAt + 1} of {phoneSteps.length}</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
            {phoneSteps.map((step, index) => {
              const current = index === stepAt;
              // The name is always in the button's accessible name ("Step 2:
              // Residuals"); only the current step draws it, and is marked by
              // its heavier border and its name as well as its colour.
              return (
                <button key={step.id} type="button" aria-label={`Step ${index + 1}: ${step.name}`} aria-current={current ? 'step' : undefined} onClick={() => goToStep(index)}
                  style={{ ...stepButtonStyle, padding:'8px 10px', borderWidth: current ? 3 : 1, background: current ? 'var(--mm-primary-subtle)' : 'var(--mm-surface)', textDecoration: current ? 'underline' : 'none' }}>
                  {current ? `${index + 1}: ${step.name}` : index + 1}
                </button>
              );
            })}
          </div>
        </nav>
      ) : null}
      <ToolGrid min={350}>
        {inView('model') ? <Panel title={panelTitle('model', 'Scatter plot and your model')} headingProps={stepHeading}>
          {scatterPlot}
          {showModelEntry ? (
            <>
              {(mode === 'quadraticFitPrediction' || mode === 'quadraticFit') ? (
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3, minmax(0, 1fr))', gap:10, marginTop:12 }}>
                  <Field label="a in y = ax² + bx + c"><input type="number" step="0.01" value={quadraticA} onChange={(e)=>{setQuadraticA(e.target.value);clearFeedback();}} style={inputStyle}/></Field>
                  <Field label="b"><input type="number" step="0.01" value={quadraticB} onChange={(e)=>{setQuadraticB(e.target.value);clearFeedback();}} style={inputStyle}/></Field>
                  <Field label="c"><input type="number" step="0.01" value={quadraticC} onChange={(e)=>{setQuadraticC(e.target.value);clearFeedback();}} style={inputStyle}/></Field>
                </div>
              ) : (mode === 'exponentialFitPrediction' || mode === 'exponentialFit') ? (
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginTop:12 }}>
                  <Field label="a in y = a(b)^x"><input type="number" step="0.01" value={exponentialA} onChange={(e)=>{setExponentialA(e.target.value);clearFeedback();}} style={inputStyle}/></Field>
                  <Field label="Base b"><input type="number" step="0.001" value={exponentialBase} onChange={(e)=>{setExponentialBase(e.target.value);clearFeedback();}} style={inputStyle}/></Field>
                </div>
              ) : mode === 'squareRootFitPrediction' ? (
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3, minmax(0, 1fr))', gap:10, marginTop:12 }}>
                  <Field label="a in y = a√(x-h)+k"><input type="number" step="0.01" value={squareRootA} onChange={(e)=>{setSquareRootA(e.target.value);clearFeedback();}} style={inputStyle}/></Field>
                  <Field label="h (endpoint x)"><input type="number" step="0.01" value={squareRootH} onChange={(e)=>{setSquareRootH(e.target.value);clearFeedback();}} style={inputStyle}/></Field>
                  <Field label="k (endpoint y)"><input type="number" step="0.01" value={squareRootK} onChange={(e)=>{setSquareRootK(e.target.value);clearFeedback();}} style={inputStyle}/></Field>
                </div>
              ) : exploratoryLineFit ? (
                <div className="mathmaster-line-fit-steppers" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 230px), 1fr))', gap:10, marginTop:12 }}>
                  {/* A stepper needs ~230px (−, value, +). Two to a row in a narrow
                      panel pushed the slope's + under the intercept card at 1366
                      (walkthrough 2026-10-22, DOL #3 PR 11): they wrap instead. */}
                  <FitStepper label="Slope m" value={m} control={fitControls.slope} onChange={(value)=>{setM(value);clearFeedback();}} />
                  <FitStepper label="Intercept b" value={b} control={fitControls.intercept} onChange={(value)=>{setB(value);clearFeedback();}} />
                  {lineFitRegressionTechnology ? (
                    <section
                      aria-label="Linear regression technology"
                      style={{ gridColumn:'1 / -1', border:'1px solid var(--mm-primary-border)', borderRadius:10, padding:11, background:'var(--mm-surface-tint)' }}
                    >
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:10, flexWrap:'wrap' }}>
                        <div>
                          <strong style={{ color:'var(--mm-primary-text)' }}>Regression technology</strong>
                          <div style={{ marginTop:3, color:'var(--mm-text-muted)', fontSize:'calc(12 * var(--mm-px))' }}>After making your estimate, run linear regression on the full data set. Its line becomes your model.</div>
                          {regressionWaitsForEstimate ? (
                            <div id={regressionGateId} data-line-fit-estimate-first="true" style={{ marginTop:4, color:'var(--mm-text)', fontSize:'calc(12 * var(--mm-px))', fontWeight:600 }}>{ESTIMATE_FIRST}</div>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          disabled={regressionWaitsForEstimate}
                          aria-describedby={regressionWaitsForEstimate ? regressionGateId : undefined}
                          // RUNNING REGRESSION IS USING IT. The result used to
                          // sit beside a separate "Use regression model" button,
                          // so a student who ran regression and predicted from
                          // its line still submitted the untouched starting
                          // line as their model and lost half the credit and a
                          // try (live QA, Algebra I DOL #2 Practice Q10). The
                          // estimate stays on screen for comparison.
                          onClick={() => {
                            if (!regressionTechnologyRun) setRegressionEstimate({ m, b });
                            setM(round(regression.m, 3));
                            setB(round(regression.b, 3));
                            setRegressionTechnologyRun(true);
                            clearFeedback();
                          }}
                          style={{ minHeight:42, border:'1px solid #174ea6', borderRadius:9, background:'#174ea6', color:'#fff', padding:'8px 12px', fontWeight:850, opacity: regressionWaitsForEstimate ? 0.55 : 1, cursor: regressionWaitsForEstimate ? 'not-allowed' : 'pointer' }}
                        >
                          Run linear regression
                        </button>
                      </div>
                      {regressionTechnologyRun ? (
                        <div data-line-fit-regression-result style={{ marginTop:10, display:'flex', alignItems:'center', justifyContent:'space-between', gap:10, flexWrap:'wrap' }}>
                          <output aria-live="polite" style={{ fontWeight:850, color:'var(--mm-text-strong)' }}>
                            y = {round(regression.m, 3)}x {regression.b >= 0 ? '+' : '−'} {Math.abs(round(regression.b, 3))}
                            <span style={{ marginLeft:10, color:'var(--mm-text-muted)', fontWeight:700 }}>r ≈ {formatCorrelation(r)}</span>
                          </output>
                          {regressionEstimate ? (
                            <span style={{ color:'var(--mm-text-muted)', fontSize:'calc(13 * var(--mm-px))' }}>
                              {/* Rounded as the steppers showed it: the raw value read "5.33333333333x". */}
                              Your estimate was y = {round(Number(regressionEstimate.m), 2)}x {Number(regressionEstimate.b) >= 0 ? '+' : '−'} {Math.abs(round(Number(regressionEstimate.b), 2))}
                            </span>
                          ) : null}
                          {Number(m) !== round(regression.m, 3) || Number(b) !== round(regression.b, 3) ? (
                            <button
                              type="button"
                              onClick={() => { setM(round(regression.m, 3)); setB(round(regression.b, 3)); clearFeedback(); }}
                              style={{ minHeight:40, border:'1px solid var(--mm-primary-border)', borderRadius:9, background:'var(--mm-surface)', color:'var(--mm-primary-text)', padding:'7px 11px', fontWeight:850 }}
                            >
                              Use regression model
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </section>
                  ) : null}
                </div>
              ) : (
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginTop:12 }}>
                  <Field label="Slope m"><input type="number" step={slopeIncrements.normal} data-fine-step={slopeIncrements.fine} data-coarse-step={slopeIncrements.coarse} value={m} onChange={(e)=>{setM(e.target.value);clearFeedback();}} style={inputStyle}/></Field>
                  <Field label="Intercept b"><input type="number" step={interceptIncrements.normal} data-fine-step={interceptIncrements.fine} data-coarse-step={interceptIncrements.coarse} value={b} onChange={(e)=>{setB(e.target.value);clearFeedback();}} style={inputStyle}/></Field>
                </div>
              )}
              {studentModelReady ? (
                <div style={{ marginTop:12, borderRadius:10, padding:11, background:'var(--mm-primary-subtle)', color:'var(--mm-primary-text)' }}>
                  <strong>Your model:</strong>{' '}
                  {(mode === 'quadraticFitPrediction' || mode === 'quadraticFit')
                    ? <>y = {quadraticA}x² {Number(quadraticB) >= 0 ? '+' : '−'} {Math.abs(Number(quadraticB))}x {Number(quadraticC) >= 0 ? '+' : '−'} {Math.abs(Number(quadraticC))}</>
                    : (mode === 'exponentialFitPrediction' || mode === 'exponentialFit')
                      ? <>y = {exponentialA}({exponentialBase})^x</>
                      : mode === 'squareRootFitPrediction'
                        ? <>y = {squareRootA}√(x − {squareRootH}) {Number(squareRootK) >= 0 ? '+' : '−'} {Math.abs(Number(squareRootK))}</>
                        : <>y = {shownSlope}x {Number(b) >= 0 ? '+' : '−'} {shownInterceptMagnitude}</>}
                  {/* The Algebra I hand fit (lineFit) says what the number means: "MAE ·
                      RMSE" was jargon there (walkthrough 2026-10-22, DOL #3 PR 11). */}
                  {errorReadouts ? <><br/><span data-model-error-readout="" style={{ fontSize:'calc(13 * var(--mm-px))' }}>{mode === 'lineFit'
                    ? <>Average distance from your line to the points: {Number.isFinite(studentMetrics.mae) ? round(studentMetrics.mae, 2) : '—'}</>
                    : <>Current MAE: {Number.isFinite(studentMetrics.mae) ? round(studentMetrics.mae, 2) : '—'} · RMSE: {Number.isFinite(studentMetrics.rmse) ? round(studentMetrics.rmse, 2) : '—'}</>}</span></> : null}
                </div>
              ) : (
                <p style={{margin:'10px 0 0',fontSize:'calc(13 * var(--mm-px))',color:'var(--mm-text-muted)'}}>Enter every coefficient from your regression result to draw and evaluate your model.</p>
              )}
            </>
          ) : (
            <p style={{margin:'12px 0 0',fontSize:'calc(13 * var(--mm-px))',color:'var(--mm-text-muted)'}}>Use the scatter plot and data values for the task. No fitted model is preloaded.</p>
          )}
        </Panel> : null}

        {showAssociationPanel && inView('association') ? <Panel title={panelTitle('association', mode === 'correlation' ? 'Correlation interpretation' : 'Association and causation')} headingProps={stepHeading}>
          {plotForStep}
          {mode === 'correlation' ? (
            <div style={{ marginBottom:12 }}>
              <Field label="Correlation coefficient r">
                <input
                  type="number"
                  step="0.001"
                  inputMode="decimal"
                  value={correlationEntry}
                  onChange={(e)=>{setCorrelationEntry(e.target.value);clearFeedback();}}
                  placeholder="Use statistical technology, then enter r"
                  style={inputStyle}
                />
              </Field>
              <p style={{ margin:'7px 0 0', color:'var(--mm-text-muted)', fontSize:'calc(13 * var(--mm-px))' }}>
                Calculate r from the x- and y-data using statistical technology.
              </p>
            </div>
          ) : (
            <p style={{ marginTop:0, color:'var(--mm-text-muted)' }}>Correlation coefficient: <strong>r ≈ {formatCorrelation(r)}</strong></p>
          )}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <Field label="Direction"><select value={direction} onChange={(e)=>setDirection(e.target.value)} style={inputStyle}><option value={UNANSWERED}>Choose…</option><option value="positive">Positive</option><option value="negative">Negative</option><option value="none">No clear direction</option></select></Field>
            <Field label="Strength"><select value={strength} onChange={(e)=>setStrength(e.target.value)} style={inputStyle}><option value={UNANSWERED}>Choose…</option><option value="strong">Strong</option><option value="moderate">Moderate</option><option value="weak">Weak</option><option value="none">None</option></select></Field>
          </div>
          {mode !== 'correlation' ? (
            <Field label="What can this observational data justify?">
              <select value={causation} onChange={(e)=>setCausation(e.target.value)} style={inputStyle}>
                <option value={UNANSWERED}>Choose…</option>
                <option value="association">An association / relationship</option>
                <option value="causation">A cause-and-effect conclusion</option>
              </select>
            </Field>
          ) : null}
        </Panel> : null}

        {showResidualPanel && inView('residual') ? <Panel title={panelTitle('residual', 'Residual evidence')} headingProps={stepHeading}>
          {studentModelReady ? (
            <div>
              <ResidualPlot rows={studentResiduals} xMin={xMin} xMax={xMax} xAxisTitle={axisLabels?.x} />
              {/* Read aloud reads the residual table below, only while it is
                  drawn: once the student's own model is complete (AX10). */}
              <PublishFigureReading entry={{ kind: 'table', label: 'Residual table', table: residualTable(studentResiduals, axisLabels) }} />
              {/* A scrolling box is a tab stop in Chrome whether or not it says
                  so; this one is named, so a keyboard or screen-reader student
                  lands on "Residual table" and scrolls it with the arrow keys
                  (keyboard sweep T6). */}
              <div role="region" aria-label="Residual table" tabIndex={0} data-residual-table-scroller="true" style={{ maxHeight:185, overflow:'auto', border:'1px solid var(--mm-border-soft)', borderRadius:8, marginTop:10 }}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'calc(12 * var(--mm-px))' }}>
                  <thead><tr style={{ background:'var(--mm-surface-sunken)' }}><th style={{padding:6}}>x</th><th>y</th><th>ŷ</th><th>residual</th></tr></thead>
                  <tbody>{studentResiduals.map((row, index)=><tr key={`${row.x}-${index}`}><td style={{padding:6,textAlign:'center'}}>{row.x}</td><td style={{textAlign:'center'}}>{row.y}</td><td style={{textAlign:'center'}}>{round(row.predicted,2)}</td><td style={{textAlign:'center'}}>{round(row.residual,2)}</td></tr>)}</tbody>
                </table>
              </div>
            </div>
          ) : (
            <p style={{margin:0,color:'var(--mm-text-muted)'}}>Enter the complete fitted function first. Residual evidence will appear after your model can be evaluated.</p>
          )}
        </Panel> : null}

        {showModelComparePanel && inView('compare') ? <Panel title={panelTitle('compare', 'Compare model families')} headingProps={stepHeading}>
          {plotForStep}
          <p style={{ margin:'0 0 10px', color:'var(--mm-text-muted)', fontSize:'calc(13 * var(--mm-px))' }}>Select the best model.</p>
          <div role="radiogroup" aria-label="Select the best model" style={{ display:'grid', gap:8 }}>
            {candidateModels.map((entry) => (
              <label key={entry.id} style={{ display:'grid', gridTemplateColumns:'auto 1fr', gap:10, alignItems:'center', padding:10, border:'1px solid var(--mm-tint-border)', borderRadius:10, background:modelChoice===entry.id?'var(--mm-primary-subtle)':'var(--mm-surface)' }}>
                <input type="radio" name="modelChoice" checked={modelChoice===entry.id} onChange={()=>setModelChoice(entry.id)} />
                <span><strong>{entry.label}</strong>{errorReadouts ? <><br/><span data-model-error-readout="" style={{fontSize:'calc(12 * var(--mm-px))',color:'var(--mm-text-muted)'}}>RMSE {round(entry.metrics.rmse,2)} · MAE {round(entry.metrics.mae,2)}</span></> : null}</span>
              </label>
            ))}
          </div>
        </Panel> : null}

        {showPredictionPanel && inView('prediction') ? <Panel title={panelTitle('prediction', asksPredictionType ? 'Prediction and reasonableness' : 'Prediction')} headingProps={stepHeading}>
          {plotForStep}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <Field label="Predict at x ="><input type="number" value={predictionX} readOnly={fixedPredictionTarget} aria-readonly={fixedPredictionTarget} onChange={(e)=>{if (!fixedPredictionTarget) setPredictionX(e.target.value);}} style={{...inputStyle, background:fixedPredictionTarget?'var(--mm-surface-control)':'var(--mm-surface)'}}/></Field>
            <Field label="Predicted y"><input type="number" step="0.1" value={predictionY} onChange={(e)=>setPredictionY(e.target.value)} style={inputStyle}/></Field>
          </div>
          {asksPredictionType ? <Field label="This prediction is..."><select value={predictionType} onChange={(e)=>setPredictionType(e.target.value)} style={inputStyle}><option value={UNANSWERED}>Choose…</option><option value="interpolation">Interpolation</option><option value="extrapolation">Extrapolation</option></select></Field> : null}
        </Panel> : null}

        {stepped ? (
          <div data-dml-step-nav="" style={{ display:'flex', justifyContent:'space-between', gap:10 }}>
            {stepAt > 0 ? <button type="button" onClick={() => goToStep(stepAt - 1)} style={stepButtonStyle}><span aria-hidden="true">‹ </span>Back</button> : <span />}
            {stepAt < phoneSteps.length - 1 ? <button type="button" onClick={() => goToStep(stepAt + 1)} style={stepButtonStyle}>Next<span aria-hidden="true"> ›</span></button> : null}
          </div>
        ) : null}

        <Panel title="Submit model reasoning">
          <p style={{ marginTop:0, color:'var(--mm-text-muted)' }}>Each part of your reasoning is graded separately, so getting some of it right still earns credit.</p>
          <SubmitButton data-mm-enter-action="submit" type="button" onClick={check} disabled={!completeness.ready} style={{ padding:'11px 18px', border:0, borderRadius:9, background:'#1a73e8', color:'#fff', fontWeight:800, cursor:completeness.ready ? 'pointer' : 'not-allowed', opacity:completeness.ready ? 1 : 0.5 }}><SubmitText>{submitActionLabel}</SubmitText></SubmitButton>
          {!completeness.ready ? (
            <p style={{ margin:'8px 0 0', color:'var(--mm-text-muted)', fontSize:'calc(13 * var(--mm-px))' }}>
              {completeness.pending.length ? `Still to do: ${completeness.pending.join(', ')}.` : 'Work the lab first: its starting values are not your answer yet.'}
            </p>
          ) : null}
          <HintPanel hints={hintRungs} onHintUsed={() => onAction?.('HINT_USED')} />
          {feedback ? (
            <div style={{ marginTop:14 }}>
              {(() => {
                const parts = Array.isArray(feedback.metadata?.parts) ? feedback.metadata.parts : [];
                const missed = parts.filter((part) => !part.isCorrect).map((part) => part.id);
                const label = { fit:'the fitted function', correlation:'the correlation coefficient', correlationInterpretation:'the direction/strength interpretation', association:'the association description', modelChoice:'the model family', prediction:'the requested prediction' };
                // Which half of a part held, where the grader can tell (wave 7).
                const reasons = feedback.metadata?.missReasons || {};
                const text = feedback.isCorrect
                  ? 'Every part of your modelling reasoning holds up.'
                  : `Still to fix: ${missed.map((part) => reasons[part] || label[part] || part).join('; ')}.${parts.length > missed.length ? ' Everything else is right.' : ''}`;
                return <ResultPill ok={feedback.isCorrect} message={text}>{feedback.isCorrect ? 'Correct' : 'Not yet'}</ResultPill>;
              })()}
              {feedback.isCorrect || questionTerminal || answersRevealed ? (
                <div data-dml-reference="" style={{ marginTop:12, padding:12, borderRadius:10, background:'var(--mm-surface-sunken)', fontSize:'calc(13 * var(--mm-px))', color:'var(--mm-text-muted)' }}>
                  <strong>Reference:</strong> linear regression y ≈ {round(regression.m,2)}x {regression.b>=0?'+':'−'} {Math.abs(round(regression.b,2))}{showModelComparePanel ? <>; best candidate by {questionData.modelMetric || 'RMSE'}: {bestModel?.label || '—'}</> : null}.
                </div>
              ) : null}
            </div>
          ) : null}
        </Panel>
      </ToolGrid>
    </ToolShell>
  );
}
