import React from 'react';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import ToolShell, { Panel, ToolGrid, ResultPill, TaskCard, HintPanel } from '../shared/ToolShell';
import CoordinatePlane from '../shared/CoordinatePlane';
import { round } from '../shared/toolMath';
import useToolSubmission from '../shared/useToolSubmission';
import { useRevealAnswers, SubmitText } from '../shared/ToolRuntimeContext';
import NumberFormsLine from '../shared/NumberFormsLine.jsx';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import useReportToolWork from '../shared/useReportToolWork.js';
import useFieldUndoHistory from '../shared/useFieldUndoHistory.js';
import complexPlaneGrader from '../../../functions/shared/serverGrading/tools/complexPlaneLab.mjs';
import {
  complexAdd,
  complexArgumentDegrees,
  complexConjugateValue,
  complexDivide,
  complexMultiplyValues,
  complexPower,
  complexSubtract,
  formatComplex,
  quadraticRootsComplex,
  quarterTurnLabel,
  rotateByPowerOfI,
  toComplex,
} from './complexMath';

// As a student writes it: 3 + i, not 3 + 1i.
const complexText = (value) => formatComplex(value).replace(/(^|[^\d.])1i$/, '$1i');
// i, i², i³: the power as a raised number, as the hints write it, and no power on a plain i.
const powerOfI = (power) => (power === 1 ? 'i' : `i${String(power).replace(/[-\d]/g, (mark) => (mark === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(mark)]))}`);
const COMPLEX_AXES = { x: 'Re', y: 'Im' };

const inputStyle = { width: '100%', padding: 9, border: '1px solid var(--mm-tint-border)', borderRadius: 8, boxSizing: 'border-box' };
const actionStyle = { marginTop: 14, padding: '10px 16px', border: 0, borderRadius: 8, background: '#1a73e8', color: '#fff', fontWeight: 800, cursor: 'pointer' };
const hintProps = (onAction, hints) => ({ hints, onHintUsed: () => onAction?.('HINT_USED') });

// The blue and the purple a value is drawn in: its readout under the plane, its point and its arrow. On the dark
// background they were 3.7:1 and 3.3:1, under the 4.5:1 text needs; in the dark theme they are the theme's own lighter
// blue and purple (its primary and accent: 7.9:1 and 6.7:1), arrows and points with them so each still matches its
// readout. The owner's yes, 2026-12-10. The light theme keeps its colours. Plain colours, chosen here, because the plane
// sets them as SVG attributes.
// The red and green two modes add for a second value and a result (3.5:1 and 2.8:1 on the dark surface) take the theme's
// own danger and success (7.0:1 and 6.9:1) the same way, on the owner's yes (owner-review-2026-12-10, item 9).
export const DARK_PLANE_COLORS = Object.freeze({ '#1a73e8': '#8ab4f8', '#8a3ffc': '#c58af9', '#d93025': '#f28b82', '#137333': '#5bb974' });
export const planeColor = (color, theme) => (theme === 'dark' && DARK_PLANE_COLORS[color]) || color;
// The page's theme, followed as it changes: theme/mathMasterTheme.js installMathMasterTheme sets data-theme on <html>.
// Read here, not through that module, which would bring one more of its functions into the first load.
const pageTheme = () => globalThis.document?.documentElement?.dataset.theme || 'light';
function usePageTheme() {
  const [theme, setTheme] = React.useState(pageTheme);
  React.useEffect(() => {
    const root = globalThis.document?.documentElement;
    if (!root || typeof MutationObserver === 'undefined') return undefined;
    const follow = () => setTheme(pageTheme());
    const observer = new MutationObserver(follow);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    follow();
    return () => observer.disconnect();
  }, []);
  return theme;
}

// Several modes plotted the expected result on the plane and printed its value
// in the legend, directly above the boxes asking for that value. Items flagged
// `isAnswer` are withheld unless the surface is allowed to reveal answers.
function ComplexVisual({ values = [], title = 'Complex plane' }) {
  const revealAnswers = useRevealAnswers();
  const theme = usePageTheme();
  const visible = values.filter((item) => revealAnswers || !item.isAnswer);
  const items = visible.map((item, index) => ({
    value: toComplex(item.value),
    label: item.label || `z${index + 1}`,
    color: planeColor(item.color || ['#1a73e8', '#d93025', '#137333', '#8a3ffc'][index % 4], theme),
  }));
  const largest = Math.max(5, ...items.flatMap((item) => [Math.abs(item.value.re), Math.abs(item.value.im)]));
  const bound = Math.min(20, Math.ceil(largest + 2));
  return <Panel title={title}>
    <CoordinatePlane
      axisNames={COMPLEX_AXES}
      xMin={-bound}
      xMax={bound}
      yMin={-bound}
      yMax={bound}
      points={items.map((item) => ({ x: item.value.re, y: item.value.im, label: item.label, fill: item.color }))}
      // The segments it draws below, said by the plane with its points.
      toolMarks={{ kinds: 'A segment joins the origin to each point.' }}
    >
      {({ sx, sy }) => <>{items.map((item) => <line key={item.label} x1={sx(0)} y1={sy(0)} x2={sx(item.value.re)} y2={sy(item.value.im)} stroke={item.color} strokeWidth="2" opacity="0.7" data-mm-plane-part="line" />)}</>}
    </CoordinatePlane>
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>{items.map((item) => <span key={item.label} style={{ color: item.color, fontWeight: 800 }}>{item.label} = {complexText(item.value)}</span>)}</div>
  </Panel>;
}

export default function ComplexPlaneLab({ questionData = {}, onAction }) {
  const mode = questionData.mode || 'features';
  const { feedback, submit } = useToolSubmission(onAction);
  if (mode === 'operations') return <Operations questionData={questionData} feedback={feedback} submit={submit} onAction={onAction} />;
  if (mode === 'division') return <Division questionData={questionData} feedback={feedback} submit={submit} onAction={onAction} />;
  if (mode === 'powers') return <Powers questionData={questionData} feedback={feedback} submit={submit} onAction={onAction} />;
  if (mode === 'rotation') return <Rotation questionData={questionData} feedback={feedback} submit={submit} onAction={onAction} />;
  if (mode === 'quadraticRoots') return <QuadraticRoots questionData={questionData} feedback={feedback} submit={submit} onAction={onAction} />;
  return <Features questionData={questionData} feedback={feedback} submit={submit} onAction={onAction} />;
}

function Features({ questionData, feedback, submit, onAction }) {
  const z = toComplex(questionData.z || { re: 3, im: -4 });
  const conjugate = complexConjugateValue(z);
  const angle = complexArgumentDegrees(z);
  const [magnitudeAnswer, setMagnitudeAnswer] = usePersistentToolState('magnitudeAnswer', '');
  const [conjugateRe, setConjugateRe] = usePersistentToolState('conjugateRe', '');
  const [conjugateIm, setConjugateIm] = usePersistentToolState('conjugateIm', '');
  useFieldUndoHistory({ questionData, fields: { magnitudeAnswer: [magnitudeAnswer, setMagnitudeAnswer], conjugateRe: [conjugateRe, setConjugateRe], conjugateIm: [conjugateIm, setConjugateIm] } });
  const work = { magnitudeAnswer, conjugateRe, conjugateIm };
  useReportToolWork(work);
  const check = () => {
    const result = gradeToolCheck(complexPlaneGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'features', parts: result.parts });
  };
  return <ToolShell title="Complex Plane Lab" subtitle="Treat a + bi as both a number and a vector from the origin." badge="Algebra II · Geometry of Complex Numbers">
    <TaskCard question={questionData} task='Find the magnitude of z and the real and imaginary parts of its conjugate.' steps={['Magnitude is the distance from the origin to the point — use the Pythagorean theorem.', 'The conjugate reflects the point across the real (horizontal) axis.', 'Enter |z| first, then the conjugate’s two parts.']} />
    <ToolGrid min={340}>
      <ComplexVisual values={[{ value: z, label: 'z' }, { value: conjugate, label: 'z̄', color: '#8a3ffc', isAnswer: true }]} title="z and its conjugate" />
      <Panel title="Analyze z">
        <p><strong>z = {complexText(z)}</strong></p>
        <p style={{ color: 'var(--mm-text-muted)' }}>Its direction angle is approximately {Number.isFinite(angle) ? `${round(angle, 1)}°` : 'undefined at the origin'}. The conjugate reflects z across the real axis.</p>
        <NumberFormsLine />
        <label>|z|<input value={magnitudeAnswer} onChange={(event) => setMagnitudeAnswer(event.target.value)} style={inputStyle} /></label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}><label>Re(z̄)<input value={conjugateRe} onChange={(event) => setConjugateRe(event.target.value)} style={inputStyle} /></label><label>Im(z̄)<input value={conjugateIm} onChange={(event) => setConjugateIm(event.target.value)} style={inputStyle} /></label></div>
        <button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check features</SubmitText></button>
        {feedback ? <div style={{ marginTop: 12 }}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? 'Magnitude and conjugate agree with the geometry.' : 'Magnitude is distance from the origin; conjugation changes only the sign of the imaginary part.'}</ResultPill></div> : null}
              <HintPanel {...hintProps(onAction, ['Plot z as the point (real part, imaginary part). Its magnitude is the length of the arrow from the origin.', '|a + bi| = √(a² + b²).', 'Conjugating changes only the sign of the imaginary part: the conjugate of a + bi is a − bi.'])} />
      </Panel>
    </ToolGrid>
  </ToolShell>;
}

function Operations({ questionData, feedback, submit, onAction }) {
  const z = toComplex(questionData.z || { re: 2, im: 3 });
  const w = toComplex(questionData.w || { re: -1, im: 2 });
  const operation = questionData.operation || 'multiply';
  const expected = operation === 'add' ? complexAdd(z, w) : operation === 'subtract' ? complexSubtract(z, w) : complexMultiplyValues(z, w);
  const symbol = operation === 'add' ? '+' : operation === 'subtract' ? '−' : '×';
  const [real, setReal] = usePersistentToolState('real', '');
  const [imaginary, setImaginary] = usePersistentToolState('imaginary', '');
  useFieldUndoHistory({ questionData, fields: { real: [real, setReal], imaginary: [imaginary, setImaginary] } });
  const work = { real, imaginary };
  useReportToolWork(work);
  const check = () => {
    const result = gradeToolCheck(complexPlaneGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'operations', operation, parts: result.parts });
  };
  return <ToolShell title="Complex Plane Lab" subtitle="Connect symbolic complex-number operations to points and vectors." badge="Algebra II · Operations">
    <TaskCard question={questionData} task='Carry out the operation and give the real and imaginary parts of the result.' steps={['Combine the real parts and the imaginary parts separately.', 'For multiplication, expand every product, then replace i² with −1.', 'Enter the result as a real part and an imaginary part.']} />
    <ToolGrid min={340}>
      <ComplexVisual values={[{ value: z, label: 'z' }, { value: w, label: 'w', color: '#d93025' }, { value: expected, label: 'result', color: '#137333', isAnswer: true }]} title="Operands + result geometry" />
      <Panel title="Compute the result">
        <p style={{ fontSize: 'calc(20 * var(--mm-px))', fontWeight: 900 }}>({complexText(z)}) {symbol} ({complexText(w)})</p>
        {operation === 'multiply' ? <p style={{ color: 'var(--mm-text-muted)' }}>Use i² = −1 when combining the cross-products.</p> : null}
        <NumberFormsLine />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}><label>Real part<input value={real} onChange={(event) => setReal(event.target.value)} style={inputStyle} /></label><label>Imaginary part<input value={imaginary} onChange={(event) => setImaginary(event.target.value)} style={inputStyle} /></label></div>
        <button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check operation</SubmitText></button>
        {feedback ? <div style={{ marginTop: 12 }}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? `Result: ${complexText(expected)}.` : 'Keep real terms and imaginary terms organized; replace i² with −1.'}</ResultPill></div> : null}
              <HintPanel {...hintProps(onAction, ['Treat i like a variable while you expand, and only afterwards use the fact that i² = −1.', 'For (a + bi)(c + di), the four products are ac, adi, bci and bd·i².', 'bd·i² becomes −bd, which moves into the real part.'])} />
      </Panel>
    </ToolGrid>
  </ToolShell>;
}

function Division({ questionData, feedback, submit, onAction }) {
  const z = toComplex(questionData.z || { re: 4, im: 2 });
  const w = toComplex(questionData.w || { re: 1, im: -1 });
  const quotient = complexDivide(z, w);
  const [conjugateRe, setConjugateRe] = usePersistentToolState('conjugateRe', '');
  const [conjugateIm, setConjugateIm] = usePersistentToolState('conjugateIm', '');
  const [real, setReal] = usePersistentToolState('real', '');
  const [imaginary, setImaginary] = usePersistentToolState('imaginary', '');
  useFieldUndoHistory({ questionData, fields: { conjugateRe: [conjugateRe, setConjugateRe], conjugateIm: [conjugateIm, setConjugateIm], real: [real, setReal], imaginary: [imaginary, setImaginary] } });
  const work = { conjugateRe, conjugateIm, real, imaginary };
  useReportToolWork(work);
  const check = () => {
    const result = gradeToolCheck(complexPlaneGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'division', parts: result.parts });
  };
  return <ToolShell title="Complex Plane Lab" subtitle="Divide complex numbers and write the answer in a + bi form." badge="Algebra II · Division by Conjugates">
    <TaskCard question={questionData} task="Rationalize the denominator, then give the quotient's real and imaginary parts." steps={['Write down the conjugate of the denominator.', 'Multiply the top and the bottom by that conjugate.', 'The new denominator is a real number — divide both parts by it.']} />
    <ToolGrid min={330}>
      <ComplexVisual values={[{ value: z, label: 'numerator' }, { value: w, label: 'denominator', color: '#d93025' }, { value: quotient, label: 'quotient', color: '#137333', isAnswer: true }]} title="Division on the complex plane" />
      <Panel title="Rationalize and divide">
        <p style={{ fontSize: 'calc(19 * var(--mm-px))', fontWeight: 900 }}>({complexText(z)}) ÷ ({complexText(w)})</p>
        <p style={{ color: 'var(--mm-text-muted)' }}>Multiply numerator and denominator by the denominator’s conjugate. Then w·w̄ = |w|² is real.</p>
        <NumberFormsLine />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}><label>Re(w̄)<input value={conjugateRe} onChange={(event) => setConjugateRe(event.target.value)} style={inputStyle} /></label><label>Im(w̄)<input value={conjugateIm} onChange={(event) => setConjugateIm(event.target.value)} style={inputStyle} /></label><label>Quotient real part<input value={real} onChange={(event) => setReal(event.target.value)} style={inputStyle} /></label><label>Quotient imaginary part<input value={imaginary} onChange={(event) => setImaginary(event.target.value)} style={inputStyle} /></label></div>
        <button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check division</SubmitText></button>
        {feedback ? <div style={{ marginTop: 12 }}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? `The quotient is ${complexText(quotient)}.` : 'First conjugate the divisor correctly, then divide both real and imaginary numerator parts by |w|².'}</ResultPill></div> : null}
              <HintPanel {...hintProps(onAction, ['Dividing by a complex number is awkward, so we turn the denominator into a real number first.', 'Multiplying w by its own conjugate gives |w|², which has no i in it at all.', 'Whatever you multiply the bottom by, you must also multiply the top by, so the value does not change.'])} />
      </Panel>
    </ToolGrid>
  </ToolShell>;
}

function Powers({ questionData, feedback, submit, onAction }) {
  const z = toComplex(questionData.z || { re: 1, im: 1 });
  const exponent = Number(questionData.exponent ?? 3);
  const expected = complexPower(z, exponent);
  const [real, setReal] = usePersistentToolState('real', '');
  const [imaginary, setImaginary] = usePersistentToolState('imaginary', '');
  const [magnitude, setMagnitude] = usePersistentToolState('magnitude', '');
  useFieldUndoHistory({ questionData, fields: { real: [real, setReal], imaginary: [imaginary, setImaginary], magnitude: [magnitude, setMagnitude] } });
  const work = { real, imaginary, magnitude };
  useReportToolWork(work);
  const check = () => {
    const result = gradeToolCheck(complexPlaneGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'powers', exponent, parts: result.parts });
  };
  return <ToolShell title="Complex Plane Lab" subtitle="Find integer powers of a complex number and watch how the size changes." badge="Algebra II · Powers">
    <TaskCard question={questionData} task='Compute the power and its magnitude.' steps={['Multiply z by itself the required number of times.', 'Replace i² with −1 each time it appears.', 'Then find the distance of the result from the origin.']} />
    <ToolGrid min={330}>
      <ComplexVisual values={[{ value: z, label: 'z' }, { value: expected, label: `z^${exponent}`, color: '#137333', isAnswer: true }]} title="Base and power" />
      <Panel title={`Compute z^${exponent}`}>
        <p style={{ fontSize: 'calc(20 * var(--mm-px))', fontWeight: 900 }}>z = {complexText(z)}</p>
        <p style={{ color: 'var(--mm-text-muted)' }}>For integer powers, multiply complex factors carefully. Magnitudes multiply too: |zⁿ| = |z|ⁿ.</p>
        <NumberFormsLine />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}><label>Real part<input value={real} onChange={(event) => setReal(event.target.value)} style={inputStyle} /></label><label>Imaginary part<input value={imaginary} onChange={(event) => setImaginary(event.target.value)} style={inputStyle} /></label></div>
        <label style={{ display: 'block', marginTop: 10 }}>|z<sup>{exponent}</sup>|<input value={magnitude} onChange={(event) => setMagnitude(event.target.value)} style={inputStyle} /></label>
        <button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check power</SubmitText></button>
        {feedback ? <div style={{ marginTop: 12 }}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? `Power and magnitude agree: ${complexText(expected)}.` : 'Check the repeated multiplication and then verify the result’s distance from the origin.'}</ResultPill></div> : null}
              <HintPanel {...hintProps(onAction, ['A power just means repeated multiplication — do it one step at a time rather than all at once.', 'After each multiplication, tidy the result back into a + bi form before multiplying again.', 'Magnitudes multiply: |zⁿ| = |z|ⁿ, so you can check your answer independently.'])} />
      </Panel>
    </ToolGrid>
  </ToolShell>;
}

function Rotation({ questionData, feedback, submit, onAction }) {
  const z = toComplex(questionData.z || { re: 3, im: 1 });
  const quarterTurns = Number(questionData.quarterTurns ?? 1);
  const expected = rotateByPowerOfI(z, quarterTurns);
  const [real, setReal] = usePersistentToolState('real', '');
  const [imaginary, setImaginary] = usePersistentToolState('imaginary', '');
  const [rotation, setRotation] = usePersistentToolState('rotation', '');
  useFieldUndoHistory({ questionData, fields: { real: [real, setReal], imaginary: [imaginary, setImaginary], rotation: [rotation, setRotation] } });
  const work = { real, imaginary, rotation };
  useReportToolWork(work);
  const check = () => {
    const result = gradeToolCheck(complexPlaneGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'rotation', quarterTurns, parts: result.parts });
  };
  return <ToolShell title="Complex Plane Lab" subtitle="Explore what multiplying by powers of i does to a point." badge="Algebra II · Multiplication as Rotation">
    <TaskCard question={questionData} task='Multiply by the power of i, give the result, and name the net rotation.' steps={['Reduce the exponent on i modulo 4.', 'Apply that many 90° counterclockwise quarter-turns to the point.', 'Enter the new coordinates and pick the matching rotation.']} />
    <ToolGrid min={330}>
      <ComplexVisual values={[{ value: z, label: 'z' }, { value: expected, label: `${powerOfI(quarterTurns)}z`, color: '#8a3ffc', isAnswer: true }]} title="Before and after rotation" />
      <Panel title={`Multiply by ${powerOfI(quarterTurns)}`}>
        <p><strong>Starting point:</strong> {complexText(z)}</p>
        {/* The rule the item measures ("powers of i cycle every four turns") is not
            written on the work: the task card's steps carry the method, and are
            withheld where the method is (R-10; owner decision 2026-12-03). */}
        <NumberFormsLine />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}><label>Result real part<input value={real} onChange={(event) => setReal(event.target.value)} style={inputStyle} /></label><label>Result imaginary part<input value={imaginary} onChange={(event) => setImaginary(event.target.value)} style={inputStyle} /></label></div>
        <label style={{ display: 'block', marginTop: 10 }}>Net rotation<select value={rotation} onChange={(event) => setRotation(event.target.value)} style={inputStyle}><option value="">Choose…</option><option value="0">No net rotation</option><option value="1">90° counterclockwise</option><option value="2">180°</option><option value="3">90° clockwise</option></select></label>
        <button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check rotation</SubmitText></button>
        {feedback ? <div style={{ marginTop: 12 }}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? `Correct: ${quarterTurnLabel(quarterTurns)}.` : 'Reduce the exponent modulo 4, then apply the corresponding quarter-turn.'}</ResultPill></div> : null}
              <HintPanel {...hintProps(onAction, ['Multiplying by i once rotates a point 90° counterclockwise about the origin — it does not change its distance from the origin.', 'Powers of i repeat every four: i¹ = i, i² = −1, i³ = −i, i⁴ = 1.', 'A quarter-turn counterclockwise sends (a, b) to (−b, a).'])} />
      </Panel>
    </ToolGrid>
  </ToolShell>;
}

function QuadraticRoots({ questionData, feedback, submit, onAction }) {
  const quadratic = { a: Number(questionData.quadratic?.a ?? 1), b: Number(questionData.quadratic?.b ?? 2), c: Number(questionData.quadratic?.c ?? 5) };
  const roots = quadraticRootsComplex(quadratic);
  const [r1Re, setR1Re] = usePersistentToolState('r1Re', ''); const [r1Im, setR1Im] = usePersistentToolState('r1Im', '');
  const [r2Re, setR2Re] = usePersistentToolState('r2Re', ''); const [r2Im, setR2Im] = usePersistentToolState('r2Im', '');
  useFieldUndoHistory({ questionData, fields: { r1Re: [r1Re, setR1Re], r1Im: [r1Im, setR1Im], r2Re: [r2Re, setR2Re], r2Im: [r2Im, setR2Im] } });
  const work = { r1Re, r1Im, r2Re, r2Im };
  useReportToolWork(work);
  const check = () => {
    const result = gradeToolCheck(complexPlaneGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'quadraticRoots', parts: result.parts });
  };
  const discriminant = quadratic.b ** 2 - 4 * quadratic.a * quadratic.c;
  return <ToolShell title="Complex Plane Lab" subtitle="Find the roots of a quadratic that has no real roots." badge="Algebra II · Complex Quadratic Roots">
    <TaskCard question={questionData} task='Solve the quadratic and give both complex roots.' steps={['Work out the discriminant b² − 4ac.', 'If it is negative, use √(−d) = i√d.', 'Enter both roots; their order does not matter.']} />
    <ToolGrid min={330}>
      <ComplexVisual values={roots.map((value, index) => ({ value, label: `root ${index + 1}`, color: index ? '#d93025' : '#1a73e8', isAnswer: true }))} title="Roots on the complex plane" />
      <Panel title="Solve the quadratic">
        <p style={{ fontSize: 'calc(20 * var(--mm-px))', fontWeight: 900 }}>{quadratic.a}x² {quadratic.b >= 0 ? '+' : '−'} {Math.abs(quadratic.b)}x {quadratic.c >= 0 ? '+' : '−'} {Math.abs(quadratic.c)} = 0</p>
        <p><strong>Discriminant:</strong> {discriminant}</p>
        <p style={{ color: 'var(--mm-text-muted)' }}>Enter both roots as a + bi. Their order does not matter.</p>
        <NumberFormsLine />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}><label>Root 1 real<input value={r1Re} onChange={(event) => setR1Re(event.target.value)} style={inputStyle} /></label><label>Root 1 imaginary<input value={r1Im} onChange={(event) => setR1Im(event.target.value)} style={inputStyle} /></label><label>Root 2 real<input value={r2Re} onChange={(event) => setR2Re(event.target.value)} style={inputStyle} /></label><label>Root 2 imaginary<input value={r2Im} onChange={(event) => setR2Im(event.target.value)} style={inputStyle} /></label></div>
        <button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check both roots</SubmitText></button>
        {feedback ? <div style={{ marginTop: 12 }}><ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? 'Both quadratic roots are correct.' : 'Use √(−d) = i√d and keep the ± pair; root order does not matter.'}</ResultPill></div> : null}
              <HintPanel {...hintProps(onAction, ['The quadratic formula still works when the discriminant is negative — the square root just becomes imaginary.', '√(−d) = i√d, so a negative discriminant produces a ± pair with the same real part.', 'Complex roots of a real quadratic always come in conjugate pairs: if a + bi is one root, a − bi is the other.'])} />
      </Panel>
    </ToolGrid>
  </ToolShell>;
}
