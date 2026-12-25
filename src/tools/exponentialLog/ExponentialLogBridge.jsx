import React, { useMemo } from 'react';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import ToolShell, { Panel, ToolGrid, ResultPill, TaskCard, HintPanel } from '../shared/ToolShell';
import CoordinatePlane from '../shared/CoordinatePlane';
import { roundForScreen } from '../shared/toolMath';
import useToolSubmission from '../shared/useToolSubmission';
import useReportToolWork from '../shared/useReportToolWork.js';
import useFieldUndoHistory from '../shared/useFieldUndoHistory.js';
import NumberFormsLine from '../shared/NumberFormsLine.jsx';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import exponentialLogGrader from '../../../functions/shared/serverGrading/tools/exponentialLogBridge.mjs';
import {
  equivalentExpLogValues,
  inverseLogValue,
  inversePairFeatures,
  inversePoint,
  normalizeExponentialSpec,
  transformedExponentialValue,
} from './exponentialLogMath';
import { SubmitText } from '../shared/ToolRuntimeContext';

const inputStyle = { width: '100%', padding: 9, border: '1px solid var(--mm-tint-border)', borderRadius: 8, boxSizing: 'border-box' };
const actionStyle = { marginTop: 14, padding: '10px 16px', border: 0, borderRadius: 8, background: '#1a73e8', color: '#fff', fontWeight: 800, cursor: 'pointer' };
// 0.0000001, not the 1e-7 the language writes.
const plainDigits = (number) => Math.abs(number) < 1e-6 && number !== 0 ? number.toFixed(18).replace(/0+$/, '') : number;
const displayNumber = (value) => Number.isFinite(Number(value)) ? plainDigits(roundForScreen(value)) : 'undefined';

const expSpecFromQuestion = (questionData = {}) => normalizeExponentialSpec(questionData.function || questionData.exponential || {
  a: questionData.a ?? 1,
  base: questionData.base ?? 2,
  h: questionData.h ?? 0,
  k: questionData.k ?? 0,
});

function InversePairGraph({ spec, sampleX = 1 }) {
  const pointPair = inversePoint(spec, sampleX);
  const expFn = useMemo(() => (x) => transformedExponentialValue(spec, x), [spec.a, spec.base, spec.h, spec.k]);
  const logFn = useMemo(() => (x) => inverseLogValue(spec, x), [spec.a, spec.base, spec.h, spec.k]);
  const pointCoordinates = [...pointPair.exponential, ...pointPair.logarithm].filter(Number.isFinite);
  const boundMin = Math.max(-100, Math.floor(Math.min(-6, spec.k - 3, ...pointCoordinates) - 2));
  const boundMax = Math.min(100, Math.ceil(Math.max(10, spec.k + 6, ...pointCoordinates) + 2));
  return <Panel title="Inverse graphs + reflected point">
    <CoordinatePlane
      xMin={boundMin}
      xMax={boundMax}
      yMin={boundMin}
      yMax={boundMax}
      functions={[expFn, logFn]}
      // Each named on the plane (WCAG 1.4.1): f and the mirror line are both
      // solid. The mirror keeps its solid stroke, since a dash here says f⁻¹
      // or an asymptote.
      functionLabels={['f', 'f⁻¹']}
      lines={[{ m: 1, b: 0, stroke: '#667085', label: 'y = x' }]}
      verticalLines={[spec.k]}
      horizontalLines={[spec.k]}
      points={[
        { x: pointPair.exponential[0], y: pointPair.exponential[1], label: 'on f', fill: '#1a73e8' },
        { x: pointPair.logarithm[0], y: pointPair.logarithm[1], label: 'on f⁻¹', fill: '#d93025' },
      ]}
    />
  </Panel>;
}

export default function ExponentialLogBridge({ questionData = {}, onAction }) {
  const mode = questionData.mode || 'equivalentForms';
  const { feedback, submit } = useToolSubmission(onAction);
  if (mode === 'solveExponential') return <SolveExponential questionData={questionData} feedback={feedback} submit={submit} onAction={onAction} />;
  if (mode === 'solveLogarithmic') return <SolveLogarithmic questionData={questionData} feedback={feedback} submit={submit} onAction={onAction} />;
  if (mode === 'inverse') return <InverseMode questionData={questionData} feedback={feedback} submit={submit} onAction={onAction} />;
  if (mode === 'composition') return <CompositionMode questionData={questionData} feedback={feedback} submit={submit} onAction={onAction} />;
  return <EquivalentForms questionData={questionData} feedback={feedback} submit={submit} onAction={onAction} />;
}

function EquivalentForms({ questionData, feedback, submit, onAction }) {
  const values = equivalentExpLogValues({ base: Number(questionData.base ?? 2), exponent: Number(questionData.exponent ?? 3) });
  const [logAnswer, setLogAnswer] = usePersistentToolState('logAnswer', '');
  const [expAnswer, setExpAnswer] = usePersistentToolState('expAnswer', '');
  // The verdict comes from the shared grader the server runs; this view only
  // shows it. The same work is reported live so a deadline can finalize it.
  useFieldUndoHistory({ questionData, fields: { logAnswer: [logAnswer, setLogAnswer], expAnswer: [expAnswer, setExpAnswer] } });
  const work = { logAnswer, expAnswer };
  useReportToolWork(work);
  const check = () => {
    const result = gradeToolCheck(exponentialLogGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'equivalentForms', parts: result.parts });
  };
  const simpleSpec = normalizeExponentialSpec({ base: values.base, a: 1, h: 0, k: 0 });
  return <ToolShell title="Exponential ↔ Log Bridge" subtitle="Translate the same relationship between exponential and logarithmic notation." badge="Algebra II · Equivalent Forms">
    <TaskCard question={questionData} task={'Rewrite the same relationship in both exponential and logarithmic form.'} steps={['Identify the base, the exponent and the result.', 'Exponential form says base^exponent = result.', 'Logarithmic form asks: what exponent on this base gives the result?']} />
    <ToolGrid min={340}>
      <InversePairGraph spec={simpleSpec} sampleX={values.exponent} />
      <Panel title="One relationship, two statements">
        <p style={{ fontSize: 'calc(21 * var(--mm-px))', fontWeight: 900 }}>{values.base}<sup>{values.exponent}</sup> = {displayNumber(values.value)}</p>
        <p style={{ color: 'var(--mm-text-muted)' }}>A logarithm answers the inverse question: “what exponent on this base produces the value?”</p>
        <NumberFormsLine />
        <label>log<sub>{values.base}</sub>({displayNumber(values.value)}) =<input value={logAnswer} onChange={(event) => setLogAnswer(event.target.value)} style={inputStyle} /></label>
        <label style={{ display: 'block', marginTop: 10 }}>{values.base}<sup>{values.exponent}</sup> =<input value={expAnswer} onChange={(event) => setExpAnswer(event.target.value)} style={inputStyle} /></label>
        <button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check inverse forms</SubmitText></button>
        {feedback ? <div style={{ marginTop: 12 }}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? 'Both notations describe the same base–exponent–value relationship.' : 'Keep the base fixed: exponential output becomes logarithm input, and the exponent becomes logarithm output.'}</ResultPill></div> : null}
      <HintPanel hints={['An exponential statement and a logarithmic statement can say exactly the same thing in two notations.', 'b^e = r and log_b(r) = e carry identical information — the base stays the base in both.', 'A logarithm is the answer to a question about an exponent, so the log always equals the exponent.']} onHintUsed={() => onAction?.("HINT_USED")} /></Panel>
    </ToolGrid>
  </ToolShell>;
}

function SolveExponential({ questionData, feedback, submit, onAction }) {
  const equation = {
    base: Number(questionData.equation?.base ?? questionData.base ?? 2),
    m: Number(questionData.equation?.m ?? 2),
    c: Number(questionData.equation?.c ?? -1),
    rhs: Number(questionData.equation?.rhs ?? 16),
  };
  const [xAnswer, setXAnswer] = usePersistentToolState('xAnswer', '');
  const [exponentAnswer, setExponentAnswer] = usePersistentToolState('exponentAnswer', '');
  useFieldUndoHistory({ questionData, fields: { xAnswer: [xAnswer, setXAnswer], exponentAnswer: [exponentAnswer, setExponentAnswer] } });
  const work = { xAnswer, exponentAnswer };
  useReportToolWork(work);
  const check = () => {
    const result = gradeToolCheck(exponentialLogGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'solveExponential', parts: result.parts });
  };
  const exponentText = `${equation.m}x ${equation.c >= 0 ? '+' : '−'} ${Math.abs(equation.c)}`;
  return <ToolShell title="Exponential ↔ Log Bridge" subtitle="Solve an equation with the unknown in an exponent." badge="Algebra II · Solve Exponential">
    <TaskCard question={questionData} task={'Solve the exponential equation for x.'} steps={['Get the power by itself on one side.', 'Take a logarithm of both sides to bring the exponent down.', 'Solve the resulting equation for x.']} />
    <ToolGrid min={330}>
      <Panel title="Equation bridge">
        <p style={{ fontSize: 'calc(22 * var(--mm-px))', fontWeight: 900 }}>{equation.base}<sup>{exponentText}</sup> = {equation.rhs}</p>
        <p style={{ fontSize: 'calc(18 * var(--mm-px))' }}>log<sub>{equation.base}</sub>({equation.rhs}) = {exponentText}</p>
        <p style={{ color: 'var(--mm-text-muted)' }}>The logarithm converts the exponential statement into an equation for the exponent.</p>
      </Panel>
      <Panel title="Solve and verify">
        <NumberFormsLine />
        <label>Exponent value log<sub>{equation.base}</sub>({equation.rhs})<input value={exponentAnswer} onChange={(event) => setExponentAnswer(event.target.value)} style={inputStyle} /></label>
        <label style={{ display: 'block', marginTop: 10 }}>x<input value={xAnswer} onChange={(event) => setXAnswer(event.target.value)} style={inputStyle} /></label>
        <button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check exponential solution</SubmitText></button>
        {feedback ? <div style={{ marginTop: 12 }}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? 'The logarithmic bridge isolates the exponent correctly.' : 'Find the exponent that produces the right side first, then solve the resulting linear equation.'}</ResultPill></div> : null}
      <HintPanel hints={['The unknown is stuck in the exponent, and a logarithm is the tool that brings it down.', 'Isolate the power first — anything multiplied by or added to it has to move across before you take logs.', 'log(b^x) = x·log(b), which turns the exponent into an ordinary coefficient you can divide by.']} onHintUsed={() => onAction?.("HINT_USED")} /></Panel>
    </ToolGrid>
  </ToolShell>;
}

function SolveLogarithmic({ questionData, feedback, submit, onAction }) {
  const equation = {
    base: Number(questionData.equation?.base ?? questionData.base ?? 3),
    m: Number(questionData.equation?.m ?? 2),
    c: Number(questionData.equation?.c ?? 1),
    result: Number(questionData.equation?.result ?? 2),
  };
  const [argumentAnswer, setArgumentAnswer] = usePersistentToolState('argumentAnswer', '');
  const [xAnswer, setXAnswer] = usePersistentToolState('xAnswer', '');
  useFieldUndoHistory({ questionData, fields: { argumentAnswer: [argumentAnswer, setArgumentAnswer], xAnswer: [xAnswer, setXAnswer] } });
  const work = { argumentAnswer, xAnswer };
  useReportToolWork(work);
  const check = () => {
    const result = gradeToolCheck(exponentialLogGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'solveLogarithmic', parts: result.parts });
  };
  const argumentText = `${equation.m}x ${equation.c >= 0 ? '+' : '−'} ${Math.abs(equation.c)}`;
  return <ToolShell title="Exponential ↔ Log Bridge" subtitle="Solve a logarithmic equation, and decide which answers are allowed." badge="Algebra II · Solve Logarithmic">
    <TaskCard question={questionData} task={'Solve the logarithmic equation for x, and respect the domain.'} steps={['Get a single logarithm by itself.', 'Rewrite the statement in exponential form.', 'Check that the argument of the log is actually positive.']} />
    <ToolGrid min={330}>
      <Panel title="Equation bridge">
        <p style={{ fontSize: 'calc(21 * var(--mm-px))', fontWeight: 900 }}>log<sub>{equation.base}</sub>({argumentText}) = {equation.result}</p>
        <p style={{ fontSize: 'calc(18 * var(--mm-px))' }}>{equation.base}<sup>{equation.result}</sup> = {argumentText}</p>
        <p style={{ color: 'var(--mm-text-muted)' }}>The logarithm’s argument must stay positive. The exponential rewrite makes that required value explicit.</p>
      </Panel>
      <Panel title="Solve and check the domain">
        <NumberFormsLine />
        <label>Required argument value {equation.base}<sup>{equation.result}</sup><input value={argumentAnswer} onChange={(event) => setArgumentAnswer(event.target.value)} style={inputStyle} /></label>
        <label style={{ display: 'block', marginTop: 10 }}>x<input value={xAnswer} onChange={(event) => setXAnswer(event.target.value)} style={inputStyle} /></label>
        <button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check logarithmic solution</SubmitText></button>
        {feedback ? <div style={{ marginTop: 12 }}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? 'The exponential rewrite gives a valid positive logarithm input.' : 'Rewrite exponentially, solve the linear equation, then confirm the original log argument is positive.'}</ResultPill></div> : null}
      <HintPanel hints={['Rewriting a log equation exponentially removes the log entirely.', 'log_b(A) = c becomes A = b^c. Then solve for x inside A.', 'You must check your answer: a log is undefined for arguments that are zero or negative, so a value that makes the inside non-positive has to be rejected.']} onHintUsed={() => onAction?.("HINT_USED")} /></Panel>
    </ToolGrid>
  </ToolShell>;
}

function InverseMode({ questionData, feedback, submit, onAction }) {
  const spec = expSpecFromQuestion(questionData);
  const sampleX = Number(questionData.x ?? 2);
  const pair = inversePoint(spec, sampleX);
  const features = inversePairFeatures(spec);
  const [inverseAnswer, setInverseAnswer] = usePersistentToolState('inverseAnswer', '');
  const [asymptote, setAsymptote] = usePersistentToolState('asymptote', '');
  const [domainSide, setDomainSide] = usePersistentToolState('domainSide', '');
  useFieldUndoHistory({ questionData, fields: { inverseAnswer: [inverseAnswer, setInverseAnswer], asymptote: [asymptote, setAsymptote], domainSide: [domainSide, setDomainSide] } });
  const work = { inverseAnswer, asymptote, domainSide };
  useReportToolWork(work);
  const check = () => {
    const result = gradeToolCheck(exponentialLogGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'inverse', parts: result.parts });
  };
  return <ToolShell title="Exponential ↔ Log Bridge" subtitle="Connect a transformed exponential function to its logarithmic inverse, including domain, range and asymptotes." badge="Algebra II · Inverse Functions">
    <TaskCard question={questionData} task={'Give the features of the inverse of this exponential function.'} steps={['Swap the roles of input and output.', 'The horizontal asymptote becomes a vertical one.', 'Domain and range swap places too.']} />
    <ToolGrid min={340}>
      <InversePairGraph spec={spec} sampleX={sampleX} />
      <Panel title="Read the inverse structure">
        <p><strong>f({sampleX}) = {displayNumber(pair.exponential[1])}</strong>, so f⁻¹({displayNumber(pair.exponential[1])}) should return the original input.</p>
        <NumberFormsLine />
        <label>f⁻¹({displayNumber(pair.exponential[1])})<input value={inverseAnswer} onChange={(event) => setInverseAnswer(event.target.value)} style={inputStyle} /></label>
        <label style={{ display: 'block', marginTop: 10 }}>Inverse vertical asymptote x =<input value={asymptote} onChange={(event) => setAsymptote(event.target.value)} style={inputStyle} /></label>
        <label style={{ display: 'block', marginTop: 10 }}>Inverse domain relative to x = {features.logarithmDomainBoundary}<select value={domainSide} onChange={(event) => setDomainSide(event.target.value)} style={inputStyle}><option value="">Choose…</option><option value="greater">x &gt; {features.logarithmDomainBoundary}</option><option value="less">x &lt; {features.logarithmDomainBoundary}</option></select></label>
        <button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check inverse features</SubmitText></button>
        {feedback ? <div style={{ marginTop: 12 }}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? 'Point reflection, asymptote swap, and inverse domain all agree.' : 'Swap x/y roles: the exponential range becomes the logarithm domain, and y = k becomes x = k.'}</ResultPill></div> : null}
      <HintPanel hints={['Taking an inverse reflects the graph across the line y = x, and reflection swaps horizontal for vertical.', 'An exponential has a horizontal asymptote; its logarithmic inverse has a vertical asymptote in the mirrored position.', 'The domain of the inverse is the range of the original, and its range is the original’s domain.']} onHintUsed={() => onAction?.("HINT_USED")} /></Panel>
    </ToolGrid>
  </ToolShell>;
}

function CompositionMode({ questionData, feedback, submit, onAction }) {
  const spec = expSpecFromQuestion(questionData);
  const x = Number(questionData.x ?? 1);
  const forwardAtX = transformedExponentialValue(spec, x);
  const defaultY = transformedExponentialValue(spec, Number(questionData.inverseSeedX ?? x + 1));
  const y = Number(questionData.y ?? defaultY);
  const [inverseAfterForward, setInverseAfterForward] = usePersistentToolState('inverseAfterForward', '');
  const [forwardAfterInverse, setForwardAfterInverse] = usePersistentToolState('forwardAfterInverse', '');
  useFieldUndoHistory({ questionData, fields: { inverseAfterForward: [inverseAfterForward, setInverseAfterForward], forwardAfterInverse: [forwardAfterInverse, setForwardAfterInverse] } });
  const work = { inverseAfterForward, forwardAfterInverse };
  useReportToolWork(work);
  const check = () => {
    const result = gradeToolCheck(exponentialLogGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'composition', parts: result.parts });
  };
  return <ToolShell title="Exponential ↔ Log Bridge" subtitle="See whether the exponential and logarithmic functions undo one another." badge="Algebra II · Inverse Composition">
    <TaskCard question={questionData} task={'Compose the function with its inverse both ways and give both results.'} steps={['Apply the function first, then its inverse.', 'Then do it in the other order.', 'Enter both results.']} />
    <ToolGrid min={340}>
      <InversePairGraph spec={spec} sampleX={x} />
      <Panel title="Test both compositions">
        <p><strong>f({x}) = {displayNumber(forwardAtX)}</strong></p>
        <NumberFormsLine />
        <label>f⁻¹(f({x})) =<input value={inverseAfterForward} onChange={(event) => setInverseAfterForward(event.target.value)} style={inputStyle} /></label>
        <p style={{ marginTop: 16 }}><strong>Use inverse-domain input y = {displayNumber(y)}</strong></p>
        <label>f(f⁻¹({displayNumber(y)})) =<input value={forwardAfterInverse} onChange={(event) => setForwardAfterInverse(event.target.value)} style={inputStyle} /></label>
        <button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check compositions</SubmitText></button>
        {feedback ? <div style={{ marginTop: 12 }}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? 'Both compositions return the starting input, confirming the inverse relationship.' : 'True inverses undo each other: f⁻¹(f(x)) = x and f(f⁻¹(y)) = y on the valid domains.'}</ResultPill></div> : null}
      <HintPanel hints={['Work from the inside out: evaluate the inner function at the given input first.', 'Then apply the outer function to that result, staying inside each function’s domain.', 'If a composition does not return the starting value, check the domain: the inverse may not be defined there.']} onHintUsed={() => onAction?.("HINT_USED")} /></Panel>
    </ToolGrid>
  </ToolShell>;
}
