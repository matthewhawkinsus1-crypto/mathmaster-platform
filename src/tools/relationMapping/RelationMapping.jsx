import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import { draftNormalizer, draftShape as s } from '../shared/toolDraftShape.js';
import ToolShell, { Panel, ToolSplit, ResultPill, TaskCard, HintPanel } from '../shared/ToolShell';
import useToolSubmission from '../shared/useToolSubmission';
import MathDisplay from '../../MathDisplay';
import { choiceSeed, stableShuffleChoices, strengthenTwoChoiceSet } from '../../platform/interaction/choiceOptions.js';
import { ChoiceMark, useChoiceGroup } from '../../platform/interaction/choiceGroup.js';
import EnlargeableFigure from '../../components/common/EnlargeableFigure.jsx';
import useMathUndoHistory, { questionUndoResetKey } from '../../platform/workView/useMathUndoHistory.js';
import { clientPointToViewBox } from '../../utils/responsiveCoordinates.js';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import useReportToolWork from '../shared/useReportToolWork.js';
import relationMappingGrader, {
  parseList,
  relationAnalysisFieldsOf,
  relationAskOf,
  relationFieldWork,
  relationPairsOf,
  uniqueSorted,
} from '../../../functions/shared/serverGrading/tools/relationMapping.mjs';
import { givenRelationInstruction } from './relationMappingCopy.js';
import { arrowText, domainNodeName, mappingStatus, orderedArrows, rangeNodeName } from './arrowDescriptions.js';
import { FUNCTION_CHOICES } from '../../../functions/shared/relationFunctionChoice.mjs';
import { SubmitText, useSubmitLabel } from '../shared/ToolRuntimeContext';
import { SR_ONLY_STYLE } from '../../ui/srOnly.js';
import { useFocusSafeDisabled } from '../../components/common/useFocusSafeDisabled.js';
import {
  RELATION_PLOT_PAD,
  RELATION_PLOT_SIZE,
  initialRelationCrosshair,
  moveRelationCrosshair,
  relationCrosshairMessage,
  relationPlotBounds,
  relationPlotKeyboardHelp,
  relationPlotPointAtViewBox,
  relationPlotStep,
  relationPointIsPlotted,
  relationToggleMessage,
  toggleRelationPlottedPoint,
} from './relationPlotKeyboard.js';

/*
 * WHAT A SAVED RELATION MAY RESTORE (toolDraftShape.js). An arrow is a pair
 * [domain value, range value], a plotted point [x, y], and each analysis box
 * holds what was typed in it. An arrow that is not a pair (null, a number)
 * threw on every load, because the diagram reads each arrow's two ends; it is
 * dropped, as is a point that is not two numbers, and the rest comes back.
 */
const normalizeArrows = draftNormalizer(s.list(s.tuple([s.cell(), s.cell()])));
const normalizeFieldAnswers = draftNormalizer(s.map(s.cell()));
const normalizePlottedPoints = draftNormalizer(s.list(s.point()));

const primaryButton = { padding: '11px 18px', background: '#1a73e8', color: '#fff', border: 0, borderRadius: 9, fontWeight: 800, cursor: 'pointer', minHeight: 44 };
const secondaryButton = { ...primaryButton, background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', border: '1px solid var(--mm-primary-border)' };
const inputStyle = { width: '100%', padding: '11px 12px', border: '1px solid var(--mm-tint-border)', borderRadius: 9, fontSize: 'calc(16 * var(--mm-px))', minHeight: 44, boxSizing: 'border-box' };

const WIDTH = 420;
const ROW = 46;
// Room above the first value for the "Domain (x)" and "Range (y)" titles (y = 18): at 34 the titles sat on the
// oval's top edge and the first value's circle, 1.1 to 1.5:1 against the stroke in both themes (the contrast review,
// the Math Tools Lab's scenes, student-keyboard-ci).
const PAD_Y = 46;
const LEFT_X = 118;
const RIGHT_X = WIDTH - 118;

const PLOT_SIZE = RELATION_PLOT_SIZE;
const PLOT_PAD = RELATION_PLOT_PAD;

function RelationCoordinatePlot({ bounds, points, onTogglePoint, snapStep = 1 }) {
  const { xMin, xMax, yMin, yMax } = bounds;
  const width = PLOT_SIZE - PLOT_PAD * 2;
  const height = PLOT_SIZE - PLOT_PAD * 2;
  const xToPx = (x) => PLOT_PAD + ((x - xMin) / (xMax - xMin)) * width;
  const yToPx = (y) => PLOT_PAD + ((yMax - y) / (yMax - yMin)) * height;
  const xTicks = Array.from({ length: Math.max(0, Math.floor(xMax) - Math.ceil(xMin) + 1) }, (_, i) => Math.ceil(xMin) + i);
  const yTicks = Array.from({ length: Math.max(0, Math.floor(yMax) - Math.ceil(yMin) + 1) }, (_, i) => Math.ceil(yMin) + i);
  const [hoverPoint, setHoverPoint] = useState(null);
  // KEYBOARD CROSSHAIR (KEYBOARD_SWEEP.md T1). null = not showing. The arrow
  // keys move it over the same grid points a tap can reach, and Enter/Space
  // calls the very onTogglePoint a click calls (relationPlotKeyboard.js).
  const [keyboardCursor, setKeyboardCursor] = useState(null);
  const [keyboardMessage, setKeyboardMessage] = useState('');
  const [keyboardHelpVisible, setKeyboardHelpVisible] = useState(false);
  const helpId = `mm-relation-plot-help-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const step = relationPlotStep(snapStep);

  const pointFromEvent = (event) => {
    // Where the tap is in the DRAWING, not in the box. A phone held sideways
    // caps this plot at 62dvh, so the square is drawn centred in a wider box,
    // and a straight stretch plotted a tap on the drawn (2, 1) at (0, 1)
    // (PQ-034).
    const point = clientPointToViewBox({
      clientX: event.clientX,
      clientY: event.clientY,
      rect: event.currentTarget.getBoundingClientRect(),
      viewBoxWidth: PLOT_SIZE,
      viewBoxHeight: PLOT_SIZE,
    });
    if (!point) return null;
    return relationPlotPointAtViewBox({ x: point.x, y: point.y }, bounds, step);
  };

  const handleClick = (event) => {
    const point = pointFromEvent(event);
    if (point) onTogglePoint?.(point[0], point[1]);
  };

  const handleMove = (event) => {
    setHoverPoint(pointFromEvent(event));
  };

  const handleKeyDown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const moved = moveRelationCrosshair(keyboardCursor, event.key, { bounds, snapStep: step, shift: event.shiftKey });
    if (moved) {
      event.preventDefault();
      setKeyboardCursor(moved);
      setKeyboardMessage(relationCrosshairMessage(moved, points));
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const target = keyboardCursor || initialRelationCrosshair(bounds, step);
      const wasPlotted = relationPointIsPlotted(points, target[0], target[1]);
      setKeyboardCursor(target);
      onTogglePoint?.(target[0], target[1]);
      setKeyboardMessage(relationToggleMessage(target, wasPlotted));
      return;
    }
    if (event.key === 'Escape' && keyboardCursor) {
      // Leave crosshair mode, and keep this Escape from also closing Work
      // View around the plot. With no crosshair showing, Escape passes on.
      event.preventDefault();
      event.stopPropagation();
      setKeyboardCursor(null);
      setKeyboardMessage('Crosshair hidden. Press an arrow key to show it again.');
    }
  };

  // The pointer's preview wins while the mouse is over the grid.
  const guidePoint = hoverPoint || keyboardCursor;
  const liveText = hoverPoint
    ? `Cursor: (${hoverPoint[0]}, ${hoverPoint[1]}) — click to plot this point.`
    : keyboardMessage || 'Move the pointer over the grid, or focus it and use the arrow keys, to see the exact coordinate before you plot.';

  return (
    <div>
      <svg
        viewBox={`0 0 ${PLOT_SIZE} ${PLOT_SIZE}`}
        onClick={handleClick}
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverPoint(null)}
        onKeyDown={handleKeyDown}
        onFocus={(event) => {
          let keyboard = false;
          try { keyboard = event.currentTarget.matches(':focus-visible'); } catch { keyboard = false; }
          if (keyboard) setKeyboardHelpVisible(true);
        }}
        // The keyboard sentence STAYS once shown, as on the shared plane:
        // hiding it on blur moved the page under the pointer (AX34).
        onBlur={() => { setKeyboardCursor(null); }}
        tabIndex={0}
        role="application"
        aria-label="Coordinate plane for plotting the relation"
        aria-describedby={helpId}
        style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto', background: 'var(--mm-surface)', border: '1px solid var(--mm-tint-border)', borderRadius: 12, cursor: 'crosshair' }}
        data-mm-plane=""
      >
        {/* The shared graph tokens (src/theme/tokens.css), as the coordinate
            plane uses: fixed colours failed dark-mode contrast (TL33, VH-27). */}
        {xTicks.map((x) => <line key={`gx${x}`} x1={xToPx(x)} x2={xToPx(x)} y1={PLOT_PAD} y2={PLOT_SIZE - PLOT_PAD} style={{ stroke: 'var(--mm-graph-grid)' }} strokeWidth="1" data-mm-plane-part="grid" />)}
        {yTicks.map((y) => <line key={`gy${y}`} x1={PLOT_PAD} x2={PLOT_SIZE - PLOT_PAD} y1={yToPx(y)} y2={yToPx(y)} style={{ stroke: 'var(--mm-graph-grid)' }} strokeWidth="1" data-mm-plane-part="grid" />)}
        {xMin <= 0 && xMax >= 0 ? <line x1={xToPx(0)} x2={xToPx(0)} y1={PLOT_PAD} y2={PLOT_SIZE - PLOT_PAD} style={{ stroke: 'var(--mm-graph-axis)' }} strokeWidth="2" data-mm-plane-part="axis" /> : null}
        {yMin <= 0 && yMax >= 0 ? <line x1={PLOT_PAD} x2={PLOT_SIZE - PLOT_PAD} y1={yToPx(0)} y2={yToPx(0)} style={{ stroke: 'var(--mm-graph-axis)' }} strokeWidth="2" data-mm-plane-part="axis" /> : null}
        {xTicks.map((x) => (x === 0 ? null : <text key={`tx${x}`} x={xToPx(x)} y={yToPx(0) + 17} textAnchor="middle" fontSize="10" style={{ fill: 'var(--mm-graph-label)' }}>{x}</text>))}
        {yTicks.map((y) => (y === 0 ? null : <text key={`ty${y}`} x={xToPx(0) - 9} y={yToPx(y) + 4} textAnchor="end" fontSize="10" style={{ fill: 'var(--mm-graph-label)' }}>{y}</text>))}

        {guidePoint ? (
          <g pointerEvents="none" data-relation-crosshair={keyboardCursor && !hoverPoint ? 'keyboard' : 'pointer'}>
            <line x1={xToPx(guidePoint[0])} x2={xToPx(guidePoint[0])} y1={PLOT_PAD} y2={PLOT_SIZE - PLOT_PAD} stroke="#f9ab00" strokeWidth="2" strokeDasharray="5 5" data-mm-plane-part="cursor" />
            <line x1={PLOT_PAD} x2={PLOT_SIZE - PLOT_PAD} y1={yToPx(guidePoint[1])} y2={yToPx(guidePoint[1])} stroke="#f9ab00" strokeWidth="2" strokeDasharray="5 5" data-mm-plane-part="cursor" />
            <circle cx={xToPx(guidePoint[0])} cy={yToPx(guidePoint[1])} r="9" fill="#fff4ce" stroke="#f9ab00" strokeWidth="3" data-mm-plane-part="cursor" />
            <rect x={Math.min(PLOT_SIZE - 112, xToPx(guidePoint[0]) + 12)} y={Math.max(PLOT_PAD, yToPx(guidePoint[1]) - 34)} width="96" height="27" rx="7" fill="#202124" opacity="0.9" data-mm-plane-part="chip" />
            <text x={Math.min(PLOT_SIZE - 64, xToPx(guidePoint[0]) + 60)} y={Math.max(PLOT_PAD + 18, yToPx(guidePoint[1]) - 16)} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">({guidePoint[0]}, {guidePoint[1]})</text>
          </g>
        ) : null}

        {points.map(([x, y]) => <circle key={`${x}|${y}`} cx={xToPx(x)} cy={yToPx(y)} r="7" fill="#1a73e8" stroke="#fff" strokeWidth="2" pointerEvents="none" data-mm-plane-part="point" />)}
        <text x={PLOT_SIZE - PLOT_PAD + 12} y={yMin <= 0 && yMax >= 0 ? yToPx(0) + 4 : PLOT_SIZE - PLOT_PAD + 18} fontSize="13" fontWeight="700" fill="#3c4756">x</text>
        <text x={xMin <= 0 && xMax >= 0 ? xToPx(0) + 8 : PLOT_PAD - 4} y={PLOT_PAD - 12} fontSize="13" fontWeight="700" fill="#3c4756">y</text>
      </svg>
      <p aria-live="polite" data-relation-plot-status="true" style={{ margin: '8px 0 0', minHeight: 20, textAlign: 'center', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>
        {liveText}
      </p>
      {/* The keyboard instruction: the plot's accessible description always,
          and on screen while the plot has KEYBOARD focus (a pointer user never
          sees it). aria-describedby reads it even while aria-hidden, so
          browse mode does not hear it a second time. */}
      <p
        id={helpId}
        aria-hidden="true"
        data-relation-plot-help="true"
        style={keyboardHelpVisible ? { margin: '4px 0 0', textAlign: 'center', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' } : SR_ONLY_STYLE}
      >
        {relationPlotKeyboardHelp(step)}
      </p>
    </div>
  );
}

/*
 * A "choose one" question about the relation — "Is this relation a function?"
 * and each analysis question that has choices — as one radio group
 * (choiceGroup.js): one Tab stop, the arrow keys move and select, and the
 * chosen option carries a ✓ as well as its colour. They were plain role="radio"
 * buttons: every option a Tab stop, no arrow keys, no radiogroup around them, and
 * the choice shown by a border and a fill alone (AX37). The fieldset is the
 * group, named by its legend, so the question is heard once. Choosing is not
 * checking: nothing here grades.
 */
function RelationChoiceGroup({ legend, options, value, onSelect }) {
  const optionProps = useChoiceGroup({ ids: options.map((option) => option.value), value, onSelect });
  return (
    <fieldset role="radiogroup" style={{ border: 0, padding: 0, margin: '0 0 14px' }}>
      <legend style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text)', marginBottom: 8 }}>
        {legend}
      </legend>
      <div style={{ display: 'grid', gap: 8 }}>
        {options.map((option, index) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              {...optionProps(index)}
              onClick={() => onSelect(option.value)}
              style={{
                ...secondaryButton,
                width: '100%',
                textAlign: 'left',
                border: `2px solid ${selected ? '#1a73e8' : 'var(--mm-tint-border)'}`,
                background: selected ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
                color: 'var(--mm-text-strong)',
              }}
            >
              <ChoiceMark selected={selected} />
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

// `coachingReplaced`: a composed question has marked this step wrong and the
// step shows the grader's reason (WorkflowRunner, FB06), so the step's own
// verdict and coaching from its Check stay out of the way: one message, not two.
export default function RelationMapping({ questionData = {}, onAction, coachingReplaced = false }) {
  const pairs = useMemo(() => relationPairsOf(questionData.pairs), [questionData.pairs]);

  const domainValues = useMemo(() => uniqueSorted(pairs.map(([x]) => x)), [pairs]);
  const rangeValues = useMemo(() => uniqueSorted(pairs.map(([, y]) => y)), [pairs]);
  const ask = useMemo(() => relationAskOf(questionData.ask), [questionData.ask]);
  const analysisFields = useMemo(() => relationAnalysisFieldsOf(questionData.answerFields), [questionData.answerFields]);
  const allowTypedPlot = questionData.plotEntryMode === 'typed' || questionData.plotEntryMode === 'clickOrType';

  const [arrows, setArrows] = usePersistentToolState('arrows', [], { normalize: normalizeArrows });
  const [selectedDomain, setSelectedDomain] = useState(null);
  // What the last arrow press did, said in the status line (TOOL-10).
  const [lastArrowChange, setLastArrowChange] = useState(null);
  const [domainAnswer, setDomainAnswer] = usePersistentToolState('domainAnswer', '');
  const [rangeAnswer, setRangeAnswer] = usePersistentToolState('rangeAnswer', '');
  const [functionAnswer, setFunctionAnswer] = usePersistentToolState('functionAnswer', '');
  const [fieldAnswers, setFieldAnswers] = usePersistentToolState('fieldAnswers', {}, { normalize: normalizeFieldAnswers });
  const [plottedPoints, setPlottedPoints] = usePersistentToolState('plottedPoints', [], { normalize: normalizePlottedPoints });
  const [plotX, setPlotX] = usePersistentToolState('plotX', '');
  const [plotY, setPlotY] = usePersistentToolState('plotY', '');
  const restoreMath = useCallback((state) => {
    setArrows(state.arrows); setDomainAnswer(state.domainAnswer); setRangeAnswer(state.rangeAnswer);
    setFunctionAnswer(state.functionAnswer); setFieldAnswers(state.fieldAnswers);
    setPlottedPoints(state.plottedPoints); setPlotX(state.plotX); setPlotY(state.plotY);
    setLastArrowChange(null);
  }, []);
  const undoHistory = useMathUndoHistory({
    label: 'Undo the latest mapping edit',
    state: { arrows, domainAnswer, rangeAnswer, functionAnswer, fieldAnswers, plottedPoints, plotX, plotY },
    onRestore: restoreMath,
    resetKey: questionUndoResetKey(questionData),
  });
  const { feedback, submit, clearFeedback } = useToolSubmission(onAction);
  // A secure host names the final action ("Record answer"); see ToolRuntimeContext.
  const submitActionLabel = useSubmitLabel('Check');

  const plotBounds = useMemo(() => relationPlotBounds(pairs), [pairs]);

  const height = Math.max(domainValues.length, rangeValues.length) * ROW + PAD_Y * 2;
  const yFor = (index, count) => PAD_Y + index * ROW + (Math.max(domainValues.length, rangeValues.length) - count) * ROW / 2;

  const toggleArrow = (x, y) => {
    clearFeedback();
    const exists = arrows.some((arrow) => arrow[0] === x && arrow[1] === y);
    setLastArrowChange({ kind: exists ? 'removed' : 'added', x, y });
    setArrows((current) => {
      const existing = current.findIndex((arrow) => arrow[0] === x && arrow[1] === y);
      if (existing >= 0) return current.filter((_, index) => index !== existing);
      return [...current, [x, y]];
    });
  };

  // Removing an arrow removes the button that was pressed: focus goes to the
  // arrow now in its place (or the one before), and after the last one to the
  // diagram's first value, where the next arrow starts — never to the top of
  // the page (A11Y-2).
  const arrowListRef = useRef(null);
  const diagramRef = useRef(null);
  const [arrowFocusIndex, setArrowFocusIndex] = useState(null);
  useEffect(() => {
    if (arrowFocusIndex == null) return;
    const buttons = arrowListRef.current?.querySelectorAll('button') || [];
    const target = buttons[Math.min(arrowFocusIndex, buttons.length - 1)] || diagramRef.current?.querySelector('[data-domain-node]');
    target?.focus?.();
    setArrowFocusIndex(null);
  }, [arrowFocusIndex, arrows]);
  // The next arrow's Remove slides under focus, so a double-press or a held
  // Enter would take two arrows: a second removal within 400 ms is ignored.
  const lastRemovalRef = useRef(0);
  const removeArrowAt = (x, y, index) => {
    const now = Date.now();
    if (now - lastRemovalRef.current < 400) return;
    lastRemovalRef.current = now;
    toggleArrow(x, y);
    setArrowFocusIndex(index);
  };
  const clearArrowsAvailability = useFocusSafeDisabled(arrows.length > 0);
  const listedArrows = orderedArrows(arrows, domainValues, rangeValues);

  const handleRangeClick = (y) => {
    if (selectedDomain == null) return;
    toggleArrow(selectedDomain, y);
    setSelectedDomain(null);
  };

  const togglePlottedPoint = (x, y) => {
    const nx = Number(x);
    const ny = Number(y);
    if (!Number.isFinite(nx) || !Number.isFinite(ny)) return;
    clearFeedback();
    // One reducer for a click, a keyboard Enter/Space and a "Remove" button.
    setPlottedPoints((current) => toggleRelationPlottedPoint(current, nx, ny));
  };

  const addTypedPoint = () => {
    const x = Number(String(plotX).replace(/[−–—]/g, '-'));
    const y = Number(String(plotY).replace(/[−–—]/g, '-'));
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    togglePlottedPoint(x, y);
    setPlotX('');
    setPlotY('');
  };

  // The choices and the rule are shared with the server's grader
  // (functions/shared/relationFunctionChoice.mjs), which grades what this sends.
  const functionChoiceOptions = useMemo(() => stableShuffleChoices(
    FUNCTION_CHOICES.map((choice) => ({ ...choice })),
    choiceSeed(questionData.questionId || questionData.prompt, 'relation-function-status'),
  ), [questionData.questionId, questionData.prompt]);

  const optionsForField = (field) => {
    const authored = Array.isArray(field?.options) ? field.options : [];
    return stableShuffleChoices(
      strengthenTwoChoiceSet(authored),
      choiceSeed(questionData.questionId || questionData.prompt, field.id),
    );
  };

  // The student's work, exactly as Check submits it and as a deadline would
  // checkpoint it. `domain`/`range` are the boxes parsed — the Path contract
  // reads those — while the shared grader parses the typed text itself.
  const work = {
    plottedPoints,
    arrows,
    domainText: domainAnswer,
    rangeText: rangeAnswer,
    domain: parseList(domainAnswer),
    range: parseList(rangeAnswer),
    isFunction: functionAnswer,
    fields: relationFieldWork(analysisFields, fieldAnswers),
  };
  // Nothing to report for a relation with no pairs: it renders no Check.
  useReportToolWork(work, { enabled: pairs.length > 0 });

  const check = () => {
    const result = gradeToolCheck(relationMappingGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'default', parts: result.parts });
  };

  const message = () => {
    if (feedback.isCorrect) return 'Correct — the diagram and your answers agree with the relation.';
    // Each graded part by id (plot, mapping, domain, range, isFunction,
    // field:<id>) — a part the question did not ask for is simply absent.
    const checks = Object.fromEntries((feedback.metadata?.parts || []).map((part) => [part.id, part.isCorrect]));
    if (checks.plot === false && !plottedPoints.length) return 'No points plotted yet. Plot each ordered pair on the coordinate plane.';
    if (checks.plot === false) return 'The coordinate plot does not match the relation yet. Check each ordered pair (x, y).';
    if (checks.mapping === false && !arrows.length) return 'No arrows drawn yet. Choose a value on the left, then the value on the right it maps to.';
    if (checks.mapping === false) return 'The arrows do not match the relation. Work through the ordered pairs one at a time — each pair is one arrow.';
    if (checks.domain === false) return 'The domain is not right. It is the set of every x-value that appears, listed once each.';
    if (checks.range === false) return 'The range is not right. It is the set of every y-value that appears, listed once each.';
    if (checks.isFunction === false) return 'Look again at the arrows. A relation fails to be a function only when one input points to more than one output.';
    const wrongField = analysisFields.find((field) => checks[`field:${field.id}`] === false);
    if (wrongField) return `Review “${wrongField.label || wrongField.id}” and use the plotted relation, not the order of the answer choices.`;
    return 'Not quite — compare each ordered pair against your diagram and then answer every requested part.';
  };

  if (!pairs.length) {
    return (
      <ToolShell title="Build the Mapping Diagram" subtitle="Represent a relation as a mapping between two sets." badge="Relations">
        <Panel title="Nothing to map">
          <p style={{ margin: 0, color: 'var(--mm-text-muted)' }}>This question has no ordered pairs to map. Let your teacher know.</p>
        </Panel>
      </ToolShell>
    );
  }

  return (
    <ToolShell
      title="Build the Mapping Diagram"
      subtitle="A relation drawn as two sets with arrows between them."
      badge="Relations and functions"
    >
      <TaskCard
        question={questionData}
        task={questionData.prompt || `Build the mapping diagram for {${pairs.map(([x, y]) => `(${x}, ${y})`).join(', ')}}.`}
        stepsAreControls
        steps={[
          ...(ask.includes('plot') ? ['Plot every ordered pair manually on the coordinate plane. Use the coordinate guide to line up x and y before you plot.'] : []),
          ...(ask.includes('mapping') ? ['Choose a value in the left column, then the value on the right it maps to (click or tap, or Tab to a value and press Enter).', 'To remove an arrow, choose its two values again or press its button under the diagram.'] : []),
          'Then answer the questions about the relation.',
        ]}
      />

      {questionData.showGivenRelation !== false ? (
        <Panel title="Given relation">
          <p style={{ margin: '0 0 8px', color: 'var(--mm-text-muted)' }}>{givenRelationInstruction(ask)}</p>
          <div role="group" aria-label="Given ordered pairs" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {pairs.map(([x, y]) => (
              <span key={`${x}|${y}`} style={{ display: 'inline-flex', alignItems: 'center', padding: '7px 10px', borderRadius: 999, border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface-tint)', fontWeight: 700 }}>
                <MathDisplay value={`(${x}, ${y})`} format="ascii-math" inline ariaLabel={`Ordered pair ${x}, ${y}`} />
              </span>
            ))}
          </div>
        </Panel>
      ) : null}

      {ask.includes('plot') ? (
        <Panel title="Coordinate plot">
          <RelationCoordinatePlot
            bounds={plotBounds}
            points={plottedPoints}
            onTogglePoint={togglePlottedPoint}
            snapStep={questionData.plotSnapStep || 1}
          />
          <p style={{ margin: '10px 0 8px', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
            The plane shows x- and y-guides as you move across it. Click or tap the intersection to plot or remove a point, or focus the plane and use the arrow keys and Enter.
          </p>
          {allowTypedPlot ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, alignItems: 'end' }}>
              <label style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text)' }}>x-coordinate<input inputMode="decimal" value={plotX} onChange={(event) => setPlotX(event.target.value)} style={inputStyle} /></label>
              <label style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text)' }}>y-coordinate<input inputMode="decimal" value={plotY} onChange={(event) => setPlotY(event.target.value)} style={inputStyle} /></label>
              <button type="button" onClick={addTypedPoint} style={primaryButton}>Plot point</button>
            </div>
          ) : null}
          {plottedPoints.length ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 10 }}>
              {plottedPoints.map(([x, y]) => (
                <button key={`${x}|${y}`} type="button" onClick={() => togglePlottedPoint(x, y)} style={{ ...secondaryButton, padding: '7px 10px', minHeight: 44 }} aria-label={`Remove plotted point ${x}, ${y}`}>
                  ({x}, {y}) ×
                </button>
              ))}
              <button type="button" onClick={() => { clearFeedback(); setPlottedPoints([]); }} style={{ ...secondaryButton, padding: '7px 10px', minHeight: 44 }}>Clear plot</button>
            </div>
          ) : null}
        </Panel>
      ) : null}

      <EnlargeableFigure label="Mapping workspace" style={{ width: '100%' }} capabilities={{
        undo: undoHistory.capability,
        pointEditing: { label: 'Edit mappings and plotted points', studentState: true },
        numericControls: { label: 'Relation controls', studentState: true },
        tableData: { label: 'Domain and range data' },
        instruction: { text: questionData.prompt || '' },
        task: { text: questionData.prompt || questionData.task || '' },
        primaryActions: [{ id: 'check-mapping', label: submitActionLabel, onAction: check }],
      }}>
      <ToolSplit>
        <Panel title="Mapping diagram">
          {/* Drawn in the theme's colours under a contrast theme: the chosen domain
              value Highlight, the range values faint (GrayText) until one is chosen
              (src/theme/forcedColors.css). */}
          <svg ref={diagramRef} viewBox={`0 0 ${WIDTH} ${height}`} role="group" aria-label="Mapping diagram" style={{ width: '100%', height: 'auto', border: '1px solid var(--mm-tint-border)', borderRadius: 12, background: 'var(--mm-surface)' }} data-mm-drawing="">
            <text x={LEFT_X} y={18} textAnchor="middle" fontSize="13" fontWeight="700" style={{ fill: 'var(--mm-text-muted)' }}>{questionData.domainLabel || 'Domain (x)'}</text>
            <text x={RIGHT_X} y={18} textAnchor="middle" fontSize="13" fontWeight="700" style={{ fill: 'var(--mm-text-muted)' }}>{questionData.rangeLabel || 'Range (y)'}</text>

            {/* The domain and range groupings, outlined at 3:1 or more in both
                themes (AX29: the border tokens were 1.65:1 and 2.0:1 in light). */}
            <ellipse cx={LEFT_X} cy={height / 2} rx="58" ry={domainValues.length * ROW / 2 + 18} style={{ fill: 'var(--mm-primary-subtle)', stroke: 'var(--mm-primary)' }} strokeWidth="2" data-mm-plane-part="ring" />
            <ellipse cx={RIGHT_X} cy={height / 2} rx="58" ry={rangeValues.length * ROW / 2 + 18} style={{ fill: 'var(--mm-accent-subtle)', stroke: 'var(--mm-accent)' }} strokeWidth="2" data-mm-plane-part="ring" />

            {arrows.map(([x, y], index) => {
              const from = domainValues.indexOf(x);
              const to = rangeValues.indexOf(y);
              if (from < 0 || to < 0) return null;
              return (
                <line
                  key={index}
                  x1={LEFT_X + 40} y1={yFor(from, domainValues.length)}
                  x2={RIGHT_X - 40} y2={yFor(to, rangeValues.length)}
                  style={{ stroke: 'var(--mm-primary)' }} strokeWidth="2.5" markerEnd="url(#arrowhead)"
                  data-mm-plane-part="line"
                />
              );
            })}
            <defs>
              <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 z" style={{ fill: 'var(--mm-primary)' }} />
              </marker>
            </defs>

            {domainValues.map((value, index) => (
              <g
                key={`d${value}`}
                data-domain-node={value}
                role="button"
                tabIndex={0}
                aria-pressed={selectedDomain === value}
                aria-label={domainNodeName(value, listedArrows, { selected: selectedDomain === value })}
                onClick={() => { clearFeedback(); setSelectedDomain(selectedDomain === value ? null : value); }}
                onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); clearFeedback(); setSelectedDomain(selectedDomain === value ? null : value); } }}
                style={{ cursor: 'pointer' }}
              >
                <circle cx={LEFT_X} cy={yFor(index, domainValues.length)} r="17" style={{ fill: selectedDomain === value ? 'var(--mm-primary)' : 'var(--mm-surface)', stroke: 'var(--mm-primary)' }} strokeWidth="2" data-mm-plane-part={selectedDomain === value ? 'held' : 'open'} />
                {/* The label must not swallow the click aimed at its circle. */}
                <text pointerEvents="none" x={LEFT_X} y={yFor(index, domainValues.length) + 5} textAnchor="middle" fontSize="14" fontWeight="700" style={{ fill: selectedDomain === value ? 'var(--mm-on-primary)' : 'var(--mm-primary-text)' }} data-mm-plane-part={selectedDomain === value ? 'held-text' : undefined}>{value}</text>
              </g>
            ))}

            {rangeValues.map((value, index) => (
              <g
                key={`r${value}`}
                data-range-node={value}
                role="button"
                tabIndex={0}
                aria-label={rangeNodeName(value, listedArrows)}
                onClick={() => handleRangeClick(value)}
                onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handleRangeClick(value); } }}
                style={{ cursor: selectedDomain == null ? 'default' : 'pointer' }}
              >
                <circle cx={RIGHT_X} cy={yFor(index, rangeValues.length)} r="17" style={{ fill: 'var(--mm-surface)', stroke: 'var(--mm-accent)' }} strokeWidth="2" opacity={selectedDomain == null ? 0.55 : 1} data-mm-plane-part={selectedDomain == null ? 'muted' : 'open'} />
                <text pointerEvents="none" x={RIGHT_X} y={yFor(index, rangeValues.length) + 5} textAnchor="middle" fontSize="14" fontWeight="700" style={{ fill: 'var(--mm-accent-text)' }}>{value}</text>
              </g>
            ))}
          </svg>

          <p aria-live="polite" data-mapping-status="" style={{ marginTop: 10, fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
            {mappingStatus({ selectedDomain, arrows, lastChange: lastArrowChange })}
          </p>
          {/* Every arrow in words, each with its own Remove: the diagram can be
              reviewed and corrected without seeing it (TOOL-10). */}
          {arrows.length ? (
            <ul ref={arrowListRef} aria-label="Arrows you drew" data-mapping-arrows="" style={{ listStyle: 'none', margin: '6px 0 0', padding: 0, display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {listedArrows.map(([x, y], index) => (
                <li key={`${x}|${y}`}>
                  <button
                    type="button"
                    onClick={() => removeArrowAt(x, y, index)}
                    aria-label={`Remove the arrow ${x} to ${y}`}
                    style={{ ...secondaryButton, padding: '7px 10px', minHeight: 44 }}
                  >
                    {arrowText([x, y])} <span aria-hidden="true">×</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button type="button" {...clearArrowsAvailability} onClick={() => { if (!arrows.length) return; clearFeedback(); setArrows([]); setSelectedDomain(null); setLastArrowChange({ kind: 'cleared' }); }} style={{ ...secondaryButton, opacity: arrows.length ? 1 : 0.5 }}>Clear arrows</button>
          </div>
        </Panel>

        <Panel title="Describe the relation">
          {ask.includes('domain') && (
            <label style={{ display: 'block', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text)', marginBottom: 12 }}>
              Domain (list the values, separated by commas)
              <input value={domainAnswer} onChange={(event) => { setDomainAnswer(event.target.value); clearFeedback(); }} placeholder="e.g. -4, -2, 1, 3" style={inputStyle} />
            </label>
          )}
          {ask.includes('range') && (
            <label style={{ display: 'block', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text)', marginBottom: 12 }}>
              Range (list the values, separated by commas)
              <input value={rangeAnswer} onChange={(event) => { setRangeAnswer(event.target.value); clearFeedback(); }} placeholder="e.g. -3, -1, 2, 3" style={inputStyle} />
            </label>
          )}
          {ask.includes('isFunction') && (
            <RelationChoiceGroup
              legend="Is this relation a function?"
              options={functionChoiceOptions}
              value={functionAnswer}
              onSelect={(value) => { setFunctionAnswer(value); clearFeedback(); }}
            />
          )}

          {analysisFields.map((field) => {
            const options = optionsForField(field);
            const current = String(fieldAnswers[field.id] ?? '');
            if (options.length) {
              return (
                <RelationChoiceGroup
                  key={field.id}
                  legend={field.label || field.id}
                  options={options.map((option) => ({ value: String(option), label: String(option) }))}
                  value={current}
                  onSelect={(value) => { setFieldAnswers((answers) => ({ ...answers, [field.id]: value })); clearFeedback(); }}
                />
              );
            }
            return (
              <fieldset key={field.id} style={{ border: 0, padding: 0, margin: '0 0 14px' }}>
                <legend style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text)', marginBottom: 8 }}>
                  {field.label || field.id}
                </legend>
                <input
                  value={current}
                  onChange={(event) => { setFieldAnswers((answers) => ({ ...answers, [field.id]: event.target.value })); clearFeedback(); }}
                  style={inputStyle}
                />
              </fieldset>
            );
          })}

          <button data-mm-enter-action="submit" type="button" onClick={check} style={{ ...primaryButton, width: '100%' }}><SubmitText>Check</SubmitText></button>

          {feedback && !coachingReplaced ? (
            <div style={{ marginTop: 14 }}>
              <ResultPill ok={feedback.isCorrect} message={message()}>{feedback.isCorrect ? 'Correct' : 'Not yet'}</ResultPill>
            </div>
          ) : null}

          <HintPanel
            hints={[
              'Each ordered pair (x, y) is one arrow: from x on the left to y on the right.',
              'The domain is every value that appears on the left; the range is every value on the right. List each one once, even if it appears in several pairs.',
              'A relation is a function when every left-hand value has exactly one arrow leaving it. Two arrows from the same left value to different right values means it is not.',
            ]}
            onHintUsed={() => onAction?.('HINT_USED')}
          />
        </Panel>
      </ToolSplit>
      </EnlargeableFigure>
    </ToolShell>
  );
}
