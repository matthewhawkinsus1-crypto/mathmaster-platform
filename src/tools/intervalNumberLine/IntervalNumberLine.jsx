import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useHostSubmitLabel, useMethodWithheld, useSubmitLabel } from '../shared/ToolRuntimeContext';
import usePersistentToolState, { TOOL_DRAFT_COALESCE_MS, flushToolDrafts } from '../shared/usePersistentToolState.js';
import { draftNormalizer, draftShape as s } from '../shared/toolDraftShape.js';
import EnlargeableFigure from '../../components/common/EnlargeableFigure.jsx';
import { figureDismissalKey, shouldOpenFigureEnlarged } from '../../platform/student/figurePresentation.js';
import useViewportWidth from '../../platform/mobile/useViewportWidth.js';
import MathInput from '../../MathInput';
import { keysForConstants, useKeypadConstants } from '../../platform/interaction/keypadConstants.js';
import ToolShell, { Panel, ToolSplit, ResultPill, TaskCard, HintPanel } from '../shared/ToolShell';
import useToolSubmission from '../shared/useToolSubmission';
import useReportToolWork from '../shared/useReportToolWork.js';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import intervalNumberLineGrader from '../../../functions/shared/serverGrading/tools/intervalNumberLine.mjs';
import useMathUndoHistory, { questionUndoResetKey } from '../../platform/workView/useMathUndoHistory.js';
import { clientPointToViewBox } from '../../utils/responsiveCoordinates.js';
import { describeNumberLinePiece, numberLineReading } from '../../platform/language/numberLineDescription.js';
import { isAlgebraOneQuestion } from '../../platform/curriculum/inequalityRepresentationPolicy.js';
import { PublishFigureReading, describedContent, describedIn, useFigureWords } from '../../platform/language/figureReadings.js';
import { FIGURE_NAME_WORDS, nameFrom, namedIn } from '../../platform/language/figureNames.js';
import { say } from '../../platform/language/figureSay.js';
import { intervalTickSteps, niceTickStep } from './intervalTicks.js';
import { intervalGraphMissMessage } from './intervalFeedback.js';
import {
  INFINITY_BRACKET_MESSAGE,
  intervalsToNotation,
  normalizeIntervals,
  parseExactNumberLineValue,
  resolveIntervalAsk,
  squareBracketOnInfinity,
} from './intervalMath';
import {
  NUMBER_LINE_GEOMETRY,
  applyEndpointEdit,
  endpointKeyIntent,
  endpointValue,
  initialLineCursor,
  lineKeyIntent,
  lineValueAtViewBoxX,
  moveBuiltEndpoint,
  movePendingEndpoint,
  placementOutcome,
  toggleBuiltEndpoint as toggledBuiltEndpoints,
  togglePendingEndpoint,
} from './endpointEditing.js';

/*
 * WHAT A SAVED NUMBER LINE MAY RESTORE (toolDraftShape.js). A built interval is
 * { min, max, minClosed, maxClosed }, a missing or null end being infinite;
 * the endpoint still waiting for its partner is { value, closed }. An entry
 * that is not an interval (null, a number) threw on every load, because every
 * interval is read for its ends; it is dropped, an end that is not a value is
 * read as infinite, and the other intervals come back as drawn.
 */
const INTERVAL_END = s.nullable(s.cell());
const normalizeBuiltIntervals = draftNormalizer(s.list(s.record({
  min: INTERVAL_END,
  max: INTERVAL_END,
  minClosed: s.boolean(),
  maxClosed: s.boolean(),
})));
const normalizePendingEndpoint = draftNormalizer(s.nullable(s.record({ value: s.required(s.number()), closed: s.boolean() })));

const INF = Number.POSITIVE_INFINITY;
const { WIDTH, HEIGHT, PAD } = NUMBER_LINE_GEOMETRY;

// Visually hidden, still read by a screen reader.
const srOnly = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

const primaryButton = {
  padding: '9px 14px',
  background: '#1a73e8',
  color: '#fff',
  border: 0,
  borderRadius: 9,
  fontWeight: 800,
  cursor: 'pointer',
  minHeight: 40,
};

const secondaryButton = {
  ...primaryButton,
  background: 'var(--mm-surface)',
  color: 'var(--mm-primary-text)',
  border: '1px solid var(--mm-primary-border)',
};

// A typed endpoint is a number, a root or π (parseExactNumberLineValue, and
// the words under the box), so its number pad has √, and π where the item's
// mathematics uses it, as every pad does (TL23).
const ENDPOINT_KEYS = Object.freeze([
  { label: '√', command: '\\sqrt{#0}', ariaLabel: 'Insert square root' },
  { label: 'π', command: '\\pi', ariaLabel: 'Insert pi', constant: 'pi' },
]);

const tidyNumber = (value) => Number(Number(value).toFixed(10));

const gcd = (a, b) => {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) [x, y] = [y, x % y];
  return x || 1;
};

// The ends of the drawn line, read as the tick labels read them (−7.5, not −15/2).
const lineEndLabel = (value) => String(Number(Number(value).toFixed(6))).replace('-', '−');

const rationalLabel = (value, maxDenominator = 16) => {
  if (!Number.isFinite(value)) return value < 0 ? '−∞' : '∞';
  const rounded = tidyNumber(value);
  if (Number.isInteger(rounded)) return String(rounded).replace('-', '−');

  for (let denominator = 2; denominator <= maxDenominator; denominator += 1) {
    const numerator = Math.round(rounded * denominator);
    if (Math.abs((numerator / denominator) - rounded) < 1e-9) {
      const common = gcd(numerator, denominator);
      const n = numerator / common;
      const d = denominator / common;
      return `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`;
    }
  }

  return String(Number(rounded.toFixed(4))).replace('-', '−');
};

const ticksFor = (min, max, step, limit = 30) => {
  if (!(step > 0) || !(max > min)) return [];
  const start = Math.ceil((min - 1e-10) / step) * step;
  const out = [];

  for (let value = start; value <= max + 1e-10 && out.length < limit; value += step) {
    out.push(tidyNumber(value));
  }

  return out;
};

const deriveInitialViewport = (questionData, expected, snapStep) => {
  const authoredMin = Number.isFinite(Number(questionData.min)) ? Number(questionData.min) : -10;
  const authoredMax = Number.isFinite(Number(questionData.max)) ? Number(questionData.max) : 10;

  if (questionData.autoViewport === false) {
    return authoredMax > authoredMin
      ? { min: authoredMin, max: authoredMax }
      : { min: -10, max: 10 };
  }

  const finite = expected.flatMap((interval) => [interval.min, interval.max]).filter(Number.isFinite);
  if (!finite.length) {
    return authoredMax > authoredMin
      ? { min: authoredMin, max: authoredMax }
      : { min: -10, max: 10 };
  }

  const low = Math.min(...finite);
  const high = Math.max(...finite);
  const spread = high - low;
  const padding = spread > 0
    ? Math.max(1, spread * 0.35, snapStep * 3)
    : Math.max(2, Math.abs(low) * 0.2, snapStep * 5);

  let rawMin = low - padding;
  let rawMax = high + padding;
  if (!(rawMax > rawMin)) {
    rawMin = low - 2;
    rawMax = high + 2;
  }

  const major = niceTickStep(rawMax - rawMin);
  const min = tidyNumber(Math.floor(rawMin / major) * major);
  const max = tidyNumber(Math.ceil(rawMax / major) * major);

  return max > min ? { min, max } : { min: low - 2, max: high + 2 };
};

// Only the number line that IS the question reports its live work. Embedded
// copies (a workflow stage, the Step Algebra representation check — which can
// sit inside another registry tool) must not overwrite their host's work.
const isIntervalNumberLineQuestion = (questionData) => (
  questionData?.toolId === 'intervalNumberLine' || questionData?.type === 'intervalNumberLine'
);

export default function IntervalNumberLine({ questionData = {}, onAction }) {
  const viewportWidth = useViewportWidth();
  const variable = questionData.variable || 'x';
  const expected = useMemo(
    () => normalizeIntervals(questionData.intervals),
    [questionData.intervals],
  );
  const methodWithheld = useMethodWithheld();

  const authoredStep = Number(questionData.snapStep ?? questionData.step);
  const snapStep = Number.isFinite(authoredStep) && authoredStep > 0 ? authoredStep : 1;

  const initialViewport = useMemo(
    () => deriveInitialViewport(questionData, expected, snapStep),
    // questionData is intentionally treated as the authored item envelope.
    [questionData, expected, snapStep],
  );

  const [viewport, setViewport] = useState(initialViewport);
  const min = viewport.min;
  const max = viewport.max;
  const span = max - min || 1;

  // The same stage resolution the shared grader marks against.
  const ask = useMemo(() => resolveIntervalAsk(questionData.ask), [questionData.ask]);
  const asksInterval = ask.includes('interval');
  const asksInequality = ask.includes('inequality');
  const asksNotation = asksInterval || asksInequality;
  // The readout of the student's own graph is in words when they are asked
  // to write its inequality (notation there would write it for them), and in
  // Algebra I, whose course does not teach interval notation
  // (inequalityRepresentationPolicy.mjs).
  const readsGraphAsNotation = !asksNotation && !isAlgebraOneQuestion(questionData);
  const toolTitle = asksInterval
    ? 'Number Line and Intervals'
    : asksInequality
      ? 'Number Line and Inequalities'
      : 'Graph an Inequality';
  const toolSubtitle = asksInterval
    ? 'Move between an inequality, its interval notation and the picture on a number line.'
    : asksInequality
      ? 'Connect the number-line graph to its inequality notation.'
      : 'Graph the solution using the correct endpoint and direction.';
  const toolBadge = asksInterval
    ? 'Inequalities and intervals'
    : asksInequality
      ? 'Inequality representation'
      : 'Open and closed endpoints';
  // On a secure item the panel's action records the one answer: it is not a check.
  const hostSubmitLabel = useHostSubmitLabel();
  const responsePanelTitle = asksNotation ? 'Write it in notation' : hostSubmitLabel ? 'Your graph' : 'Check your graph';
  const hints = [
    'A closed circle (●) means the endpoint is part of the solution. An open circle (○) means it is not.',
    'For awkward endpoints, type the exact value instead of trying to hit a tiny tick mark.',
    ...(asksInterval ? [
      'Interval notation accepts exact fractions such as [-13/8, 13/8).',
      'Infinity is never reached, so it always takes a round bracket.',
    ] : []),
    ...(asksInequality ? [
      'Read the shaded number line from left to right to write the matching inequality.',
    ] : []),
  ];

  /*
   * THE ONE PLACE IN THIS TOOL THAT WRITES AT DISPLAY RATE.
   *
   * Dragging an endpoint calls `updateDraggedValue` from `onPointerMove`, so
   * these two are re-serialised as fast as the browser reports the finger.
   * They coalesce inside a tight window rather than writing per frame, and
   * `endDrag` flushes the moment the finger lifts — so the persisted value is
   * always a real endpoint the student stopped on, and a sudden shutdown
   * mid-drag can cost at most a fraction of one gesture.
   */
  const [pending, setPending] = usePersistentToolState('pending', null, { coalesceMs: TOOL_DRAFT_COALESCE_MS, normalize: normalizePendingEndpoint });
  const [built, setBuilt] = usePersistentToolState('built', [], { coalesceMs: TOOL_DRAFT_COALESCE_MS, normalize: normalizeBuiltIntervals });
  const [closedEnd, setClosedEnd] = usePersistentToolState('closedEnd', true);
  const [notation, setNotation] = usePersistentToolState('notation', '');
  const [inequality, setInequality] = usePersistentToolState('inequality', '');
  const [exactEndpoint, setExactEndpoint] = usePersistentToolState('exactEndpoint', '');
  const [endpointError, setEndpointError] = useState('');
  const keypadConstants = useKeypadConstants();
  const endpointKeys = useMemo(() => keysForConstants(ENDPOINT_KEYS, keypadConstants), [keypadConstants]);
  // What the endpoint box holds, as last rendered. MathLive reports a key a
  // beat after it shows it, and Enter reports the box at once (MathInput), so
  // after "13/8x" and Enter the last key is reported again: that report
  // changes nothing, and must not clear the error Enter has just shown.
  const shownEndpointRef = useRef(exactEndpoint);
  shownEndpointRef.current = exactEndpoint;
  const endpointHelpId = useId();
  const lineDescriptionId = useId();
  const lineInstructionsId = useId();
  const [dragging, setDragging] = useState(null);
  const restoreMath = useCallback((state) => {
    setPending(state.pending); setBuilt(state.built); setClosedEnd(state.closedEnd);
    setNotation(state.notation); setInequality(state.inequality); setExactEndpoint(state.exactEndpoint);
  }, []);
  const undoHistory = useMathUndoHistory({
    label: 'Undo the latest number-line edit',
    state: { pending, built, closedEnd, notation, inequality, exactEndpoint },
    onRestore: restoreMath,
    resetKey: questionUndoResetKey(questionData),
  });
  const dragMovedRef = useRef(false);
  const suppressEndpointClickRef = useRef(false);

  const { feedback, submit, clearFeedback } = useToolSubmission(onAction);
  // A secure host names the final action ("Record answer"); see ToolRuntimeContext.
  const submitActionLabel = useSubmitLabel('Check');

  /*
   * THE STUDENT'S WORK — what Check submits and what a deadline can carry.
   * Exactly the response this tool has always sent (My Math Path's contract
   * reads the same three fields). The pending, unpaired endpoint is not part
   * of any answer and is not graded.
   */
  const work = useMemo(() => ({ intervals: built, notation, inequality }), [built, notation, inequality]);
  useReportToolWork(work, { enabled: isIntervalNumberLineQuestion(questionData) });

  const sx = (value) => PAD + ((Math.max(min, Math.min(max, value)) - min) / span) * (WIDTH - PAD * 2);

  // Ticks fall where a click or drag lands (intervalTicks.js).
  const { major: majorStep, minor: minorStep } = useMemo(
    () => intervalTickSteps(span, Number.isFinite(authoredStep) && authoredStep > 0 ? authoredStep : null),
    [span, authoredStep],
  );
  const majorTicks = useMemo(() => ticksFor(min, max, majorStep, 18), [min, max, majorStep]);
  const minorTicks = useMemo(
    () => ticksFor(min, max, minorStep, 40).filter(
      (value) => !majorTicks.some((major) => Math.abs(major - value) < 1e-9),
    ),
    [min, max, minorStep, majorTicks],
  );

  const ensureVisible = (value) => {
    if (value >= min && value <= max) return;

    setViewport((current) => {
      const nextLow = Math.min(current.min, value);
      const nextHigh = Math.max(current.max, value);
      const pad = Math.max(1, (nextHigh - nextLow) * 0.15);
      const roughMin = nextLow - pad;
      const roughMax = nextHigh + pad;
      const step = niceTickStep(roughMax - roughMin);

      return {
        min: tidyNumber(Math.floor(roughMin / step) * step),
        max: tidyNumber(Math.ceil(roughMax / step) * step),
      };
    });
  };

  const chooseEndpointMode = (closed) => {
    clearFeedback();
    setClosedEnd(closed);
  };

  const toggleBuiltEndpoint = (intervalIndex, endpoint) => {
    clearFeedback();
    setBuilt((current) => toggledBuiltEndpoints(current, intervalIndex, endpoint));
  };

  const placeEndpoint = (value, closed = closedEnd) => {
    if (!Number.isFinite(value)) return null;
    ensureVisible(value);
    clearFeedback();
    setEndpointError('');

    // The same outcome for a click, a typed value and Enter on the line.
    const outcome = placementOutcome(pending, value, closed);
    if (outcome.error) {
      setEndpointError(outcome.error);
      return outcome;
    }
    if (outcome.interval) setBuilt((current) => [...current, outcome.interval]);
    setPending(outcome.pending);
    return outcome;
  };

  const valueFromEvent = (event) => {
    // Where the tap is in the DRAWING, not in the box: capped to a shorter box,
    // the line is drawn centred and narrower than the box, and a straight
    // box-to-viewBox stretch put a tap on the drawn 5 at 3 (PQ-034).
    const point = clientPointToViewBox({
      clientX: event.clientX,
      clientY: event.clientY,
      rect: event.currentTarget.getBoundingClientRect(),
      viewBoxWidth: WIDTH,
      viewBoxHeight: HEIGHT,
    });
    if (!point) return null;

    return lineValueAtViewBoxX(point.x, { min, max, snapStep });
  };

  const handleLineClick = (event) => {
    if (dragging) return;
    const value = valueFromEvent(event);
    if (value == null) return;
    placeEndpoint(value);
  };

  const placeTypedEndpoint = () => {
    const parsed = parseExactNumberLineValue(exactEndpoint);
    if (parsed == null) {
      setEndpointError('Enter a number such as -13/8, 1.625, sqrt(5), or pi.');
      return;
    }

    placeEndpoint(parsed);
    setExactEndpoint('');
  };

  const addRay = (direction) => {
    if (pending == null) return;
    clearFeedback();

    setBuilt((current) => [...current, direction === 'left'
      ? {
        min: -INF,
        max: pending.value,
        minClosed: false,
        maxClosed: pending.closed,
      }
      : {
        min: pending.value,
        max: INF,
        minClosed: pending.closed,
        maxClosed: false,
      }]);

    setPending(null);
  };

  const beginDrag = (target, event) => {
    event.stopPropagation();
    dragMovedRef.current = false;
    suppressEndpointClickRef.current = false;
    setDragging(target);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const updateDraggedValue = (event) => {
    if (!dragging) return;
    const value = valueFromEvent(event);
    if (value == null) return;

    dragMovedRef.current = true;
    clearFeedback();

    if (dragging.kind === 'pending') {
      setPending((current) => movePendingEndpoint(current, value));
      return;
    }

    setBuilt((current) => moveBuiltEndpoint(current, dragging.intervalIndex, dragging.endpoint, value, snapStep));
  };

  const endDrag = () => {
    if (dragMovedRef.current) suppressEndpointClickRef.current = true;
    setDragging(null);
    // The endpoint the student actually chose. Persisted now rather than at the
    // end of the coalescing window.
    flushToolDrafts();
  };

  const handleEndpointClick = (action) => {
    if (suppressEndpointClickRef.current) {
      suppressEndpointClickRef.current = false;
      return;
    }
    action();
  };

  /*
   * THE KEYBOARD ROUTE ON A FOCUSED ENDPOINT. Enter/Space do what its click
   * does; an arrow does what a drag ending one snap step over does. Both go
   * through endpointEditing.js, the same functions the pointer uses, so the
   * recorded state is identical either way. The announcement says where the
   * endpoint now is and whether it is open or closed — never whether it is
   * right.
   */
  const [endpointAnnouncement, setEndpointAnnouncement] = useState('');
  const keyboardFlushRef = useRef(false);
  useEffect(() => {
    if (!keyboardFlushRef.current) return;
    keyboardFlushRef.current = false;
    // A finished keyboard move is a finished gesture: persist it now, as endDrag does.
    flushToolDrafts();
  }, [pending, built]);

  const handleEndpointKeyDown = (target, event) => {
    const state = { pending, built };
    const intent = endpointKeyIntent(event, endpointValue(state, target), { min, max, snapStep });
    if (!intent) return;
    event.preventDefault();
    event.stopPropagation();
    // A key is never the tail of a drag.
    suppressEndpointClickRef.current = false;
    clearFeedback();
    setEndpointError('');

    const next = applyEndpointEdit(state, target, intent, snapStep);
    keyboardFlushRef.current = true;
    if (target.kind === 'pending') setPending(next.pending);
    else setBuilt(next.built);

    // The pending endpoint is already read out by the status line under the
    // buttons; a placed one is announced here, value and open/closed only.
    if (target.kind === 'pending') return;
    const value = endpointValue(next, target);
    const closed = next.built[target.intervalIndex]?.[target.endpoint === 'min' ? 'minClosed' : 'maxClosed'];
    if (value != null) setEndpointAnnouncement(`${closed ? 'Closed' : 'Open'} endpoint at ${rationalLabel(value)}.`);
  };

  /*
   * THE LINE ITSELF BY KEYBOARD. Focused from the keyboard it shows a
   * placement marker: arrows move it by the snap step (Shift: bigger steps,
   * Home/End: the ends), Enter or Space places an endpoint there — the same
   * placeEndpoint a click at that value calls. The marker is not part of the
   * work and is never saved.
   */
  const [lineCursor, setLineCursor] = useState(null);
  const lineCursorValue = lineCursor == null ? null : Math.max(min, Math.min(max, lineCursor));

  const handleLineFocus = (event) => {
    if (event.target !== event.currentTarget) return;
    if (!event.currentTarget.matches?.(':focus-visible')) return;
    if (lineCursor == null) setLineCursor(pending?.value ?? initialLineCursor({ min, max, snapStep }));
  };

  const handleLineBlur = (event) => {
    if (event.target !== event.currentTarget) return;
    setLineCursor(null);
  };

  const handleLineKeyDown = (event) => {
    // Keys on an endpoint inside the line are the endpoint's own.
    if (event.target !== event.currentTarget) return;
    const intent = lineKeyIntent(event, lineCursorValue, { min, max, snapStep });
    if (!intent) return;
    event.preventDefault();
    if (intent.type === 'cursor') {
      setLineCursor(intent.value);
      setEndpointAnnouncement(`Marker at ${rationalLabel(intent.value)}. Press Enter to place ${closedEnd ? 'a closed' : 'an open'} endpoint here.`);
      return;
    }
    const outcome = placeEndpoint(intent.value);
    if (!outcome) return;
    // A first endpoint is read out by the status line under the buttons.
    if (outcome.error) setEndpointAnnouncement(outcome.error);
    else if (outcome.interval) setEndpointAnnouncement(`${closedEnd ? 'Closed' : 'Open'} endpoint placed at ${rationalLabel(intent.value)}. Graph piece from ${rationalLabel(outcome.interval.min)} to ${rationalLabel(outcome.interval.max)} added.`);
    else setEndpointAnnouncement('');
  };

  const endpointKeyHelp = 'Press Enter or Space to switch open or closed. Use the left and right arrow keys to move it, Shift for bigger steps.';

  const reset = () => {
    setEndpointAnnouncement('');
    clearFeedback();
    setPending(null);
    setBuilt([]);
    setNotation('');
    setInequality('');
    setExactEndpoint('');
    setEndpointError('');
    setViewport(initialViewport);
  };

  const check = () => {
    // The verdict is the shared grader's — the one the server runs — over the
    // same bounded bytes the server will read.
    const result = gradeToolCheck(intervalNumberLineGrader, questionData, work);
    submit(
      { isCorrect: result.isCorrect, score: result.score },
      work,
      { mode: 'numberLine', ask, parts: result.parts },
    );
  };

  const message = () => {
    if (feedback.isCorrect) {
      if (!asksNotation) return 'Correct — your graph matches the inequality.';
      return 'Correct — the graph and the notation agree.';
    }

    // One part per asked stage, from the shared grader.
    const parts = Array.isArray(feedback.metadata?.parts) ? feedback.metadata.parts : [];
    const stageMissed = (id) => parts.some((part) => part.id === id && part.isCorrect !== true);
    if (stageMissed('graph') && built.length === 0) {
      return 'Nothing is graphed yet. Click or tap the line (or Tab to it and use the arrow keys and Enter) or type an exact endpoint, then place the other endpoint or choose a ray.';
    }
    if (stageMissed('graph')) {
      return intervalGraphMissMessage({ built: feedback.response?.intervals ?? built, expected, methodWithheld });
    }
    if (stageMissed('interval')) {
      // `[-1, ∞]` (tgp-u1-2): a square bracket on ∞ is never right, so say
      // that first. Read from the notation the shared grader graded.
      if (squareBracketOnInfinity(feedback.response?.notation ?? notation)) return INFINITY_BRACKET_MESSAGE;
      return 'The graph is right but the interval notation is not. Fractions are allowed; square brackets include endpoints and round brackets exclude them.';
    }
    if (stageMissed('inequality')) {
      return 'The graph is right but the inequality is not. Read the graph from left to right.';
    }
    return 'Not quite. Compare each endpoint on your graph against the values in the question.';
  };

  const drawn = normalizeIntervals(built);
  const snapLabel = rationalLabel(snapStep);
  // WHAT IS DRAWN, NOT HOW TO DRAW (student pass 3, Q-8). The line's name is
  // short; its description reads the student's dots and shading first, then
  // the operating instructions. Never notation (numberLineDescription.js).
  // `lineSay` is the same reading as messages: Read aloud says it in Spanish
  // under an authored Spanish translation (AX05).
  const { text: lineDescription, say: lineSay } = numberLineReading({ min, max, labelStep: majorStep, pieces: drawn, pending });
  // A screen reader hears it in Spanish (lang="es") under a translation (AX05, slice 2).
  const figureWords = useFigureWords();
  const described = describedIn(figureWords, lineDescription, lineSay);
  // The line's name, from end to end, in the same language and marked with it
  // (AX05, slice 4). Its endpoint buttons keep their English names, marked so.
  const lineName = namedIn(figureWords, nameFrom(say('numberLineFromToName', lineEndLabel(min), lineEndLabel(max)), FIGURE_NAME_WORDS));
  const englishInside = lineName.lang ? 'en' : undefined;

  return (
    <ToolShell
      title={toolTitle}
      subtitle={toolSubtitle}
      badge={toolBadge}
    >
      <TaskCard
        question={questionData}
        task={questionData.prompt || `Graph the solution on the number line${asksInterval ? ' and write it in interval notation' : asksInequality ? ' and write the matching inequality' : ''}.`}
        stepsAreControls
        steps={[
          // The line is a tab stop: a marker moves with the arrow keys and Enter
          // places an endpoint there, or the exact value is typed (AX32).
          'Place an endpoint: click or tap the line, or Tab to it and use the arrow keys and Enter, or type its exact value. Fractions such as -13/8 are accepted.',
          'For a bounded interval, place a second endpoint. For a ray, choose shade left or shade right.',
          'Choose open or closed for each endpoint. Drag a plotted endpoint if you want to move it, or Tab to it and use the arrow keys.',
        ]}
      />

      <EnlargeableFigure
        label="Number line workspace"
        taskText={questionData.prompt || questionData.task || ''}
        style={{ width: '100%' }}
        openEnlarged={shouldOpenFigureEnlarged({ toolId: 'intervalNumberLine', question: questionData || {}, viewportWidth })}
        dismissKey={figureDismissalKey(questionData || {}, 'intervalNumberLine')}
        presentationKey={questionData?.questionId ?? questionData?.id ?? questionData?.prompt ?? null}
        capabilities={{
          undo: undoHistory.capability,
          pointEditing: { label: 'Edit endpoints', studentState: true },
          numericControls: { label: 'Endpoint controls', studentState: true },
          equationInput: asksNotation || asksInequality ? { label: 'Interval response', studentState: true } : false,
          instruction: { text: questionData.prompt || '' },
          task: { text: questionData.prompt || questionData.task || '' },
          primaryActions: [{ id: 'check-number-line', label: submitActionLabel, onAction: check }],
          secondaryActions: [{ id: 'reset-number-line', label: 'Start over', onAction: reset }],
        }}
      >
      <ToolSplit>
        <Panel title="Build the graph">
          <div
            style={{
              display: 'grid',
              gap: 10,
              padding: 10,
              marginBottom: 10,
              border: '1px solid var(--mm-tint-border)',
              borderRadius: 12,
              background: 'var(--mm-surface-tint)',
                        }}
          >
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => chooseEndpointMode(true)}
                aria-pressed={closedEnd}
                style={closedEnd ? primaryButton : secondaryButton}
              >
                ● Closed
              </button>

              <button
                type="button"
                onClick={() => chooseEndpointMode(false)}
                aria-pressed={!closedEnd}
                style={closedEnd ? secondaryButton : primaryButton}
              >
                ○ Open
              </button>

              <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>
                Next endpoint
              </span>
            </div>

            {/* The box takes the row it needs, so its keypad opens full width
                under it; "Place endpoint" stays beside the box's top, and on a
                phone goes under the box (in a 120px column the pad stood two
                keys wide, with the button halfway down it). */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                alignItems: 'flex-start',
              }}
            >
              {/* A math box, as the tool's notation boxes are: it was a plain
                  text box, with the phone's letter keyboard and no math keys
                  (2026-11-06 re-walk). Enter places the endpoint. */}
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <MathInput
                  value={exactEndpoint}
                  onChange={(value) => {
                    if (value === shownEndpointRef.current) return;
                    setExactEndpoint(value);
                    setEndpointError('');
                    clearFeedback();
                  }}
                  onSubmit={placeTypedEndpoint}
                  placeholder="Exact endpoint, e.g. -13/8"
                  ariaLabel="Exact endpoint value"
                  // The error (or the hint) under the box is its description, and
                  // a typed value it cannot read marks the box invalid (A11Y-8).
                  ariaInvalid={Boolean(endpointError)}
                  ariaDescribedBy={endpointHelpId}
                  inputStatus={endpointError ? 'incorrect' : 'neutral'}
                  toolProfile="number"
                  extraKeys={endpointKeys}
                  compact
                  showToolsInitially={false}
                />
              </div>

              <button
                type="button"
                onClick={placeTypedEndpoint}
                style={secondaryButton}
              >
                Place endpoint
              </button>
            </div>

            <div id={endpointHelpId} data-endpoint-help={endpointError ? 'error' : 'hint'} style={{ color: endpointError ? 'var(--mm-error-text)' : 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))' }}>
              {endpointError || `A click, a drag or an arrow key moves in steps of ${snapLabel}. Type an exact value for anything in between.`}
            </div>
            {/* Said when it appears: the typed value could not be placed. */}
            <span role="alert" data-endpoint-error-announcement="" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>{endpointError}</span>
          </div>

          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="application"
            tabIndex={0}
            aria-label={lineName.text}
            aria-describedby={`${lineDescriptionId} ${lineInstructionsId}`}
            lang={lineName.lang}
            onFocus={handleLineFocus}
            onBlur={handleLineBlur}
            onKeyDown={handleLineKeyDown}
            onClick={handleLineClick}
            onPointerMove={updateDraggedValue}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            style={{
              width: '100%',
              height: 'auto',
              border: '1px solid var(--mm-tint-border)',
              borderRadius: 12,
              background: 'var(--mm-surface)',
              cursor: dragging ? 'grabbing' : 'crosshair',
              touchAction: 'none',
              // The line is a tab stop, so a mouse or touch press focuses it.
              // Without this, the browser's default :focus ring would appear
              // on every click. Keyboard focus still gets the ring: the
              // global :focus-visible rule in index.css is !important.
              outline: 'none',
            }}
            // Drawn in the theme's colours under a contrast theme: an open end an
            // empty ring, a closed one solid, the end being placed Highlight
            // (src/theme/forcedColors.css).
            data-mm-drawing=""
          >
            <line
              x1={PAD - 14}
              x2={WIDTH - PAD + 14}
              y1={HEIGHT / 2}
              y2={HEIGHT / 2}
              stroke="#5f6b7a"
              strokeWidth="2"
              data-mm-plane-part="axis"
            />
            <polygon
              points={`${PAD - 14},${HEIGHT / 2} ${PAD - 4},${HEIGHT / 2 - 5} ${PAD - 4},${HEIGHT / 2 + 5}`}
              fill="#5f6b7a"
              data-mm-plane-part="closed"
            />
            <polygon
              points={`${WIDTH - PAD + 14},${HEIGHT / 2} ${WIDTH - PAD + 4},${HEIGHT / 2 - 5} ${WIDTH - PAD + 4},${HEIGHT / 2 + 5}`}
              fill="#5f6b7a"
              data-mm-plane-part="closed"
            />

            {minorTicks.map((value) => (
              <line
                key={`minor-${value}`}
                x1={sx(value)}
                x2={sx(value)}
                y1={HEIGHT / 2 - 4}
                y2={HEIGHT / 2 + 4}
                stroke="#c5ced9"
                strokeWidth="1"
                data-mm-plane-part="grid"
              />
            ))}

            {majorTicks.map((value) => (
              <g key={`major-${value}`}>
                <line
                  x1={sx(value)}
                  x2={sx(value)}
                  y1={HEIGHT / 2 - 8}
                  y2={HEIGHT / 2 + 8}
                  stroke="#8793a3"
                  strokeWidth="1.5"
                  data-mm-plane-part="axis"
                />
                {/* The graph's label colour in each theme: a fixed #4f5b6b read 2.4:1 on the dark
                    theme's plane (the contrast review, the Math Tools Lab's scenes, student-keyboard-ci). */}
                <text
                  pointerEvents="none"
                  x={sx(value)}
                  y={HEIGHT / 2 + 27}
                  textAnchor="middle"
                  fontSize="12"
                  style={{ fill: 'var(--mm-graph-label)' }}
                >
                  {String(Number(value.toFixed(6))).replace('-', '−')}
                </text>
              </g>
            ))}

            {lineCursorValue != null && (
              <g data-number-line-marker="true" pointerEvents="none" aria-hidden="true">
                <line
                  x1={sx(lineCursorValue)}
                  x2={sx(lineCursorValue)}
                  y1={HEIGHT / 2 - 30}
                  y2={HEIGHT / 2 + 14}
                  style={{ stroke: 'var(--mm-focus, #1a73e8)' }}
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <polygon
                  points={`${sx(lineCursorValue) - 6},${HEIGHT / 2 - 36} ${sx(lineCursorValue) + 6},${HEIGHT / 2 - 36} ${sx(lineCursorValue)},${HEIGHT / 2 - 28}`}
                  style={{ fill: 'var(--mm-focus, #1a73e8)' }}
                />
              </g>
            )}

            {drawn.map((interval, index) => {
              const left = interval.min === -INF ? PAD - 14 : sx(interval.min);
              const right = interval.max === INF ? WIDTH - PAD + 14 : sx(interval.max);

              return (
                <g key={`interval-${index}`}>
                  <line
                    x1={left}
                    x2={right}
                    y1={HEIGHT / 2}
                    y2={HEIGHT / 2}
                    stroke="#1a73e8"
                    strokeWidth="6"
                    opacity="0.85"
                    data-mm-plane-part="line"
                  />

                  {interval.min !== -INF && (
                    <g
                      role="button"
                      tabIndex="0"
                      lang={englishInside}
                      aria-label={`${interval.minClosed ? 'Closed' : 'Open'} endpoint at ${rationalLabel(interval.min)}. Click to switch open or closed. Drag to move it. ${endpointKeyHelp}`}
                      onPointerDown={(event) => beginDrag({ kind: 'built', intervalIndex: index, endpoint: 'min' }, event)}
                      onKeyDown={(event) => handleEndpointKeyDown({ kind: 'built', intervalIndex: index, endpoint: 'min' }, event)}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleEndpointClick(() => toggleBuiltEndpoint(index, 'min'));
                      }}
                      style={{ cursor: 'grab' }}
                    >
                      <circle cx={sx(interval.min)} cy={HEIGHT / 2} r="17" fill="transparent" />
                      <circle
                        pointerEvents="none"
                        cx={sx(interval.min)}
                        cy={HEIGHT / 2}
                        r="8"
                        fill={interval.minClosed ? '#1a73e8' : '#fff'}
                        stroke="#1a73e8"
                        strokeWidth="3"
                        data-mm-plane-part={interval.minClosed ? 'closed' : 'open'}
                      />
                      <text
                        pointerEvents="none"
                        x={sx(interval.min)}
                        y={HEIGHT / 2 - 18}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="800"
                        fill="#174ea6"
                      >
                        {rationalLabel(interval.min)}
                      </text>
                    </g>
                  )}

                  {interval.max !== INF && (
                    <g
                      role="button"
                      tabIndex="0"
                      lang={englishInside}
                      aria-label={`${interval.maxClosed ? 'Closed' : 'Open'} endpoint at ${rationalLabel(interval.max)}. Click to switch open or closed. Drag to move it. ${endpointKeyHelp}`}
                      onPointerDown={(event) => beginDrag({ kind: 'built', intervalIndex: index, endpoint: 'max' }, event)}
                      onKeyDown={(event) => handleEndpointKeyDown({ kind: 'built', intervalIndex: index, endpoint: 'max' }, event)}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleEndpointClick(() => toggleBuiltEndpoint(index, 'max'));
                      }}
                      style={{ cursor: 'grab' }}
                    >
                      <circle cx={sx(interval.max)} cy={HEIGHT / 2} r="17" fill="transparent" />
                      <circle
                        pointerEvents="none"
                        cx={sx(interval.max)}
                        cy={HEIGHT / 2}
                        r="8"
                        fill={interval.maxClosed ? '#1a73e8' : '#fff'}
                        stroke="#1a73e8"
                        strokeWidth="3"
                        data-mm-plane-part={interval.maxClosed ? 'closed' : 'open'}
                      />
                      <text
                        pointerEvents="none"
                        x={sx(interval.max)}
                        y={HEIGHT / 2 - 18}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="800"
                        fill="#174ea6"
                      >
                        {rationalLabel(interval.max)}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {pending != null && (
              <g
                role="button"
                tabIndex="0"
                lang={englishInside}
                aria-label={`${pending.closed ? 'Closed' : 'Open'} pending endpoint at ${rationalLabel(pending.value)}. Click to switch it. Drag to move it. ${endpointKeyHelp}`}
                onPointerDown={(event) => beginDrag({ kind: 'pending' }, event)}
                onKeyDown={(event) => handleEndpointKeyDown({ kind: 'pending' }, event)}
                onClick={(event) => {
                  event.stopPropagation();
                  handleEndpointClick(() => setPending((current) => togglePendingEndpoint(current)));
                }}
                style={{ cursor: 'grab' }}
              >
                <circle cx={sx(pending.value)} cy={HEIGHT / 2} r="17" fill="transparent" />
                <circle
                  pointerEvents="none"
                  cx={sx(pending.value)}
                  cy={HEIGHT / 2}
                  r="8"
                  fill={pending.closed ? '#8a3ffc' : '#fff'}
                  stroke="#8a3ffc"
                  strokeWidth="3"
                  data-mm-plane-part={pending.closed ? 'held' : 'held-open'}
                />
                <text
                  pointerEvents="none"
                  x={sx(pending.value)}
                  y={HEIGHT / 2 - 18}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="800"
                  fill="#6f2da8"
                >
                  {rationalLabel(pending.value)}
                </text>
              </g>
            )}
          </svg>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            <button
              type="button"
              onClick={() => addRay('left')}
              disabled={pending == null}
              style={{ ...secondaryButton, opacity: pending == null ? 0.5 : 1 }}
            >
              ← Shade left
            </button>

            <button
              type="button"
              onClick={() => addRay('right')}
              disabled={pending == null}
              style={{ ...secondaryButton, opacity: pending == null ? 0.5 : 1 }}
            >
              Shade right →
            </button>

            <button
              type="button"
              onClick={reset}
              disabled={!built.length && pending == null}
              style={{ ...secondaryButton, opacity: !built.length && pending == null ? 0.5 : 1 }}
            >
              Start over
            </button>
          </div>

          {/* Read through the line's aria-describedby, and hidden from browse
              mode so it is not heard a second time as a loose paragraph. */}
          <PublishFigureReading entry={{ kind: 'figure', label: 'Number line', text: lineDescription, say: lineSay }} />
          <p id={lineDescriptionId} data-number-line-description="" aria-hidden="true" style={srOnly} lang={described.lang}>{describedContent(described)}</p>
          <p id={lineInstructionsId} aria-hidden="true" style={srOnly}>
            {`Click anywhere on the line to place an endpoint, or drag an existing endpoint. From the keyboard, use the left and right arrow keys to move the marker by ${snapLabel}, Shift for bigger steps, and press Enter or Space to place an endpoint at the marker. You can also type an exact endpoint above.`}
          </p>
          <p role="status" aria-live="polite" data-number-line-endpoint-announcement="true" style={srOnly}>
            {endpointAnnouncement}
          </p>

          <p aria-live="polite" style={{ marginTop: 9, fontSize: 'calc(12.5 * var(--mm-px))', color: 'var(--mm-text-muted)', lineHeight: 1.4 }}>
            {pending != null
              ? `${pending.closed ? 'Closed' : 'Open'} endpoint at ${rationalLabel(pending.value)}. Place a second endpoint or choose a ray.`
              : drawn.length
                ? asksInterval
                  ? `${drawn.length} graph ${drawn.length === 1 ? 'piece' : 'pieces'} placed. Write the interval notation yourself.`
                  : readsGraphAsNotation
                    ? `Your graph: ${intervalsToNotation(drawn)}`
                    : `Your graph: ${drawn.map(describeNumberLinePiece).join(' ')}`
                : 'Click or tap the line for a quick placement, or Tab to it and use the arrow keys and Enter, or type an exact endpoint above.'}
          </p>
        </Panel>

        <Panel title={responsePanelTitle}>
          {asksInterval && (
            <div style={{ display: 'block', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text)', marginBottom: 12 }}>
              <div style={{ marginBottom: 6 }}>Interval notation</div>
              <MathInput
                value={notation}
                onChange={(value) => {
                  setNotation(value);
                  clearFeedback();
                }}
                placeholder="[-13/8, 13/8)"
                ariaLabel="Interval notation"
                toolProfile="interval"
                showToolsInitially={false}
              />
            </div>
          )}

          {asksInequality && (
            <div style={{ display: 'block', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text)', marginBottom: 12 }}>
              <div style={{ marginBottom: 6 }}>Inequality</div>
              <MathInput
                value={inequality}
                onChange={(value) => {
                  setInequality(value);
                  clearFeedback();
                }}
                placeholder={`-3 ≤ ${variable} < 5`}
                ariaLabel="Inequality"
                toolProfile="inequality"
                showToolsInitially={false}
              />
            </div>
          )}

          <button data-mm-enter-action="submit" type="button" onClick={check} style={{ ...primaryButton, width: '100%' }}>
            {submitActionLabel}
          </button>

          {feedback ? (
            <div style={{ marginTop: 14 }}>
              <ResultPill ok={feedback.isCorrect} message={message()}>
                {feedback.isCorrect ? 'Correct' : 'Not yet'}
              </ResultPill>
            </div>
          ) : null}

          <HintPanel
            hints={hints}
            onHintUsed={() => onAction?.('HINT_USED')}
          />
        </Panel>
      </ToolSplit>
      </EnlargeableFigure>
    </ToolShell>
  );
}
