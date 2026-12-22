import React, { useCallback, useId, useMemo, useState } from 'react';
import intervalNumberLineGrader from '../../../functions/shared/serverGrading/tools/intervalNumberLine.mjs';
import { lineInWords, placeInWords, publicPlacePoint } from '../../../functions/shared/toolMath/intervalNumberLine/placePoint.mjs';
import useViewportWidth from '../../platform/mobile/useViewportWidth.js';
import useMathUndoHistory, { questionUndoResetKey } from '../../platform/workView/useMathUndoHistory.js';
import { clientPointToViewBox } from '../../utils/responsiveCoordinates.js';
import ToolShell, { HintPanel, Panel, ResultPill, TaskCard, ToolSplit } from '../shared/ToolShell';
import { useSubmitLabel } from '../shared/ToolRuntimeContext';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import { draftNormalizer, draftShape as s } from '../shared/toolDraftShape.js';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import useReportToolWork from '../shared/useReportToolWork.js';
import useToolSubmission from '../shared/useToolSubmission';
import { NUMBER_LINE_GEOMETRY, keyboardEndpointValue, lineKeyIntent, lineValueAtViewBoxX, viewBoxXForValue } from './endpointEditing.js';
import { ticksFor } from './intervalTicks.js';
import { tickLabelLayout } from './intervalViewport.js';

/*
 * PLACE A POINT (Number Line and Intervals, `mode: 'placePoint'`), behind
 * functions/shared/placePointSwitch.mjs.
 *
 * One marker, always on the line. The arrow keys move it mark by mark and
 * Enter puts the chosen point there; the buttons under the line do the same;
 * so does a click. Nothing says the value of a place that has no printed
 * number, on the screen or to a screen reader: reading it is the question.
 */
const { WIDTH, HEIGHT } = NUMBER_LINE_GEOMETRY;
const MIDDLE = HEIGHT / 2 + 6;
const normalizePlaced = draftNormalizer(s.list(s.record({ label: s.required(s.text()), value: s.required(s.number()) })));

const button = (on) => ({
  minHeight: 44, padding: '9px 14px', borderRadius: 9, fontWeight: 800, cursor: 'pointer', fontSize: 'calc(14 * var(--mm-px))',
  background: on ? '#1a73e8' : 'var(--mm-surface)', color: on ? '#fff' : 'var(--mm-primary-text)', border: `1px solid ${on ? '#1a73e8' : 'var(--mm-primary-border)'}`,
});
const srOnly = { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 };
const minus = (value) => String(Number(value.toFixed(6))).replace('-', '−');

const HINTS = [
  'Read the printed numbers on each side. Then count the equal spaces between them.',
  'On a number line, numbers get greater as you go right.',
];

export default function PlacePointLine({ questionData = {}, onAction }) {
  const line = useMemo(() => publicPlacePoint(questionData), [questionData]);
  const { min, max, labelStep, snapStep, pointTolerance } = line;
  const labels = line.points.map((point) => point.label);
  const [placed, setPlaced] = usePersistentToolState('placed', [], { normalize: normalizePlaced });
  const [chosen, setChosen] = useState(null);
  const [marker, setMarker] = useState(min);
  const [spoken, setSpoken] = useState('');
  const { feedback, submit, clearFeedback } = useToolSubmission(onAction);
  const submitLabel = useSubmitLabel('Check');
  const viewportWidth = useViewportWidth();
  const descriptionId = useId();
  const restore = useCallback((state) => setPlaced(state.placed), []);
  useMathUndoHistory({ label: 'Undo the last point', state: { placed }, onRestore: restore, resetKey: questionUndoResetKey(questionData) });

  const placeOf = (label) => placed.find((point) => point.label === label)?.value;
  // The next point to place, until the student picks one; with all placed, the last one.
  const active = labels.includes(chosen) ? chosen : labels.find((label) => placeOf(label) === undefined) ?? placed.at(-1)?.label ?? labels[0];
  const work = useMemo(() => ({ points: placed }), [placed]);
  useReportToolWork(work, { enabled: true });

  const place = (value) => {
    clearFeedback();
    setMarker(value);
    setPlaced((current) => [...current.filter((point) => point.label !== active), { label: active, value }]);
    setChosen(null);
    const next = labels.find((label) => label !== active && placeOf(label) === undefined);
    setSpoken(`Point ${active} placed ${placeInWords(value, line)}.${next ? ` Next: point ${next}.` : ''}`);
  };
  const moveTo = (value) => {
    setMarker(value);
    setSpoken(`Marker ${placeInWords(value, line)}.`);
  };
  const step = (key) => { const value = keyboardEndpointValue(marker, key, line); if (value != null) moveTo(value); };
  const onKeyDown = (event) => {
    const intent = lineKeyIntent(event, marker, line);
    if (!intent) return;
    event.preventDefault();
    if (intent.type === 'place') place(intent.value);
    else moveTo(intent.value);
  };
  const onClick = (event) => {
    const point = clientPointToViewBox({ clientX: event.clientX, clientY: event.clientY, rect: event.currentTarget.getBoundingClientRect(), viewBoxWidth: WIDTH, viewBoxHeight: HEIGHT });
    const value = point && lineValueAtViewBoxX(point.x, line);
    if (value != null) place(value);
  };
  const reset = () => { clearFeedback(); setPlaced([]); setChosen(null); setMarker(min); setSpoken('All points taken off the line.'); };
  const check = () => {
    const result = gradeToolCheck(intervalNumberLineGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'placePoint', parts: result.parts });
  };

  const x = (value) => viewBoxXForValue(value, line);
  const numbered = ticksFor(min, max, labelStep);
  const marks = ticksFor(min, max, snapStep).filter((value) => !numbered.some((tick) => Math.abs(tick - value) < 1e-9));
  // In units of the drawing: on a phone it is drawn at half size, so its writing is larger.
  const text = tickLabelLayout(viewportWidth, numbered.length);
  const phone = text.fontSize > 12;
  const missing = labels.filter((label) => placeOf(label) === undefined);
  // Points at the same place share one dot: "A, B".
  const places = [...new Set(placed.map((point) => point.value))].map((value) => ({ value, names: placed.filter((point) => point.value === value).map((point) => point.label) }));
  const reading = `${lineInWords(line)} ${placed.length ? placed.map((point) => `Point ${point.label} is ${placeInWords(point.value, line)}.`).join(' ') : 'No point is placed yet.'} The marker is ${placeInWords(marker, line)}.`;

  return (
    <ToolShell title="Points on a Number Line" subtitle="Put each point where its number belongs." badge="Number line">
      <TaskCard
        question={questionData}
        task={questionData.prompt || 'Place each point on the number line.'}
        stepsAreControls
        steps={[
          'Move the marker with the left and right arrow keys, or with the buttons.',
          `Press Enter to put point ${labels.length > 1 ? 'A, then each other point,' : labels[0]} at the marker. You can also click the line.`,
        ]}
      />
      <ToolSplit>
        <Panel title="Place the points">
          {labels.length > 1 && (
            <div role="group" aria-label="Point to place" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              {labels.map((label) => (
                <button key={label} type="button" aria-pressed={label === active} onClick={() => setChosen(label)} style={button(label === active)}>
                  Point {label}{placeOf(label) === undefined ? '' : ' ✓'}
                  {placeOf(label) === undefined ? null : <span style={srOnly}> (placed)</span>}
                </button>
              ))}
            </div>
          )}
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="application"
            tabIndex={0}
            aria-label={`Number line from ${minus(min)} to ${minus(max)}`}
            aria-describedby={descriptionId}
            onKeyDown={onKeyDown}
            onClick={onClick}
            style={{ width: '100%', height: 'auto', border: '1px solid var(--mm-tint-border)', borderRadius: 12, background: 'var(--mm-surface)', cursor: 'crosshair', touchAction: 'manipulation', outline: 'none' }}
            data-mm-drawing=""
          >
            <line x1={x(min) - 20} x2={x(max) + 20} y1={MIDDLE} y2={MIDDLE} style={{ stroke: 'var(--mm-text-muted)' }} strokeWidth="2" data-mm-plane-part="axis" />
            {[[x(min) - 26, 9], [x(max) + 26, -9]].map(([tip, back]) => (
              <polygon key={back} points={`${tip},${MIDDLE} ${tip + back},${MIDDLE - 5} ${tip + back},${MIDDLE + 5}`} style={{ fill: 'var(--mm-text-muted)' }} data-mm-plane-part="closed" />
            ))}
            {marks.map((value) => <line key={value} data-place-mark="" x1={x(value)} x2={x(value)} y1={MIDDLE - 6} y2={MIDDLE + 6} style={{ stroke: 'var(--mm-text-muted)' }} strokeWidth="1.2" data-mm-plane-part="grid" />)}
            {numbered.map((value, index) => (
              <g key={value}>
                <line x1={x(value)} x2={x(value)} y1={MIDDLE - 11} y2={MIDDLE + 11} style={{ stroke: 'var(--mm-text-strong)' }} strokeWidth="2" data-mm-plane-part="axis" />
                {index % text.labelEvery === 0 && <text pointerEvents="none" x={x(value)} y={MIDDLE + (phone ? 42 : 32)} textAnchor="middle" fontSize={phone ? 26 : 14} style={{ fill: 'var(--mm-graph-label)' }}>{minus(value)}</text>}
              </g>
            ))}
            <g data-place-marker={marker} pointerEvents="none">
              <line x1={x(marker)} x2={x(marker)} y1={MIDDLE - 44} y2={MIDDLE + 14} style={{ stroke: 'var(--mm-focus, #1a73e8)' }} strokeWidth="2" strokeDasharray="4 3" />
              <polygon points={`${x(marker) - 7},${MIDDLE - 54} ${x(marker) + 7},${MIDDLE - 54} ${x(marker)},${MIDDLE - 44}`} style={{ fill: 'var(--mm-focus, #1a73e8)' }} />
            </g>
            {places.map(({ value, names }) => (
              <g key={value} data-placed-point={names.join(',')} pointerEvents="none">
                <circle cx={x(value)} cy={MIDDLE} r={phone ? 10 : 7} style={{ fill: 'var(--mm-primary-text)' }} data-mm-plane-part="closed" />
                <text x={x(value)} y={MIDDLE - 16} textAnchor="middle" fontSize={phone ? 28 : 16} fontWeight="800" stroke="var(--mm-surface)" strokeWidth="4" paintOrder="stroke" style={{ fill: 'var(--mm-primary-text)' }}>{names.join(', ')}</text>
              </g>
            ))}
          </svg>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            <button type="button" aria-label="Move the marker left" onClick={() => step('ArrowLeft')} style={button(false)}>←</button>
            <button type="button" aria-label="Move the marker right" onClick={() => step('ArrowRight')} style={button(false)}>→</button>
            <button type="button" onClick={() => place(marker)} style={button(true)}>Place point {active} here</button>
            <button type="button" onClick={reset} disabled={!placed.length} style={{ ...button(false), opacity: placed.length ? 1 : 0.5 }}>Start over</button>
          </div>
          <p style={{ margin: '10px 0 0', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
            Use the arrow keys and Enter, the buttons, or click the line.
            {pointTolerance > 0 ? ` A point within ${minus(pointTolerance)} of the exact place is right.` : ''}
          </p>
          <p id={descriptionId} aria-hidden="true" style={srOnly}>{reading} Use the left and right arrow keys to move the marker, Shift for bigger steps. Press Enter to place point {active}.</p>
          <p role="status" aria-live="polite" data-place-announcement="" style={srOnly}>{spoken}</p>
        </Panel>
        <Panel title="Your answer">
          <p style={{ margin: '0 0 12px', fontSize: 'calc(14 * var(--mm-px))', color: 'var(--mm-text)' }}>
            {missing.length ? `Still to place: ${missing.map((label) => `point ${label}`).join(', ')}.` : 'Every point is on the line.'}
          </p>
          <button data-mm-enter-action="submit" type="button" onClick={check} style={{ ...button(true), width: '100%' }}>{submitLabel}</button>
          {feedback ? (
            <div style={{ marginTop: 14 }}>
              <ResultPill ok={feedback.isCorrect} message={feedback.isCorrect ? 'Every point is in the right place.' : missing.length ? 'Place every point first.' : 'Count the equal spaces again. Check each point.'}>{feedback.isCorrect ? 'Correct' : 'Not yet'}</ResultPill>
            </div>
          ) : null}
          <HintPanel hints={HINTS} onHintUsed={() => onAction?.('HINT_USED')} />
        </Panel>
      </ToolSplit>
    </ToolShell>
  );
}
