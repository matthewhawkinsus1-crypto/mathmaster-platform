import React, { useEffect, useRef, useState } from 'react';
import ToolShell, { ResultPill, TaskCard } from '../shared/ToolShell';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import useFieldUndoHistory from '../shared/useFieldUndoHistory.js';
import useToolSubmission from '../shared/useToolSubmission';
import useReportToolWork from '../shared/useReportToolWork.js';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import { SubmitText, useToolRuntimeContext } from '../shared/ToolRuntimeContext';
import { planeSpaceGrader, PLANE_SPACE_EVIDENCE_PART } from '../../../functions/shared/serverGrading/tools/planeSpace.mjs';
import { resolvePlaneSpaceMode } from '../../../functions/shared/serverGrading/declarations/planeSpace.mjs';
import {
  BUILD_LIMITS,
  PLANE_NAMES,
  PLANE_VARIABLES,
  axisNote,
  buildGoalOf,
  buildStartOf,
  copyPlanes,
  describeMeeting,
  equationText,
  isBuildablePlane,
  isPlaneTriple,
  meetingSentences,
  samePlaneNumbers,
  throughPointOf,
} from '../../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs';
import { createPlaneSpaceScene, snapDirection } from './planeSpaceScene.js';
import './planeSpace.css';

/*
 * PLANE SPACE (docs/plans/2026-12-22-tools-reimagined.md, concept 1).
 *
 * BUILD IT. Three planes in a box. The student tilts and slides them until
 * they meet the way the task asks. The work is twelve whole numbers and
 * nothing else; the shared grader (which the server runs as the authority)
 * works out from those numbers how the planes meet. There is no answer to
 * compare against, here or anywhere: many builds are right.
 *
 * Two equal routes to every action. By mouse: press a plane to choose it,
 * drag it to slide it, drag its knob to tilt it, drag the empty box to turn
 * the view. By keyboard or switch: every one of those is a real button beside
 * the picture. The picture is also said in words, in a live region, each time
 * it changes.
 *
 * The point where all three meet is a dot with no numbers on it, and is not
 * drawn at all where the activity withholds verdicts.
 */

const BUILD_TASKS = {
  onePoint: 'Tilt and slide the planes until all three meet in exactly one point.',
  throughPoint: 'Tilt and slide the planes until all three pass through the starred point, and meet only there.',
  noSolutionNoParallel: 'Tilt and slide the planes so that no point is on all three, with no two planes parallel.',
  sharedLine: 'Tilt and slide the planes until all three share one whole line.',
};
const BUILD_STEPS = [
  'Choose a plane: press its equation, or press the plane in the picture.',
  'Tilt it with the x, y and z buttons, or drag its knob. Slide it with the "equals" buttons, or drag the plane.',
  'Read how the planes meet under the equations. Turn the view with the arrow buttons to look from another side.',
];
const COLUMN_NAMES = ['x number', 'y number', 'z number', 'equals'];

const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
const limitOf = (column) => (column === 3 ? BUILD_LIMITS.constant : BUILD_LIMITS.coefficient);

/** One plane with one of its four numbers moved by `delta`, or null when the controls cannot reach that. */
const nudged = (plane, column, delta) => {
  const next = plane.slice(0, 4);
  next[column] += delta;
  return isBuildablePlane(next) ? next : null;
};

// A saved draft comes back only if it is three planes the controls can reach.
const restorePlanes = (start) => (value) => (
  isPlaneTriple(value) && value.every(isBuildablePlane) ? { value, issues: [] } : { value: start, issues: ['unreadable-planes'] }
);

const readPalette = (element) => {
  const style = getComputedStyle(element);
  const read = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
  const ink = read('--ps-ink', 'CanvasText');
  return {
    planes: [read('--ps-plane-a', ink), read('--ps-plane-b', ink), read('--ps-plane-c', ink)],
    onPlane: read('--ps-on-plane', 'Canvas'),
    fillAlpha: Number(read('--ps-fill-alpha', '0')) || 0,
    box: read('--ps-box', 'GrayText'),
    axis: read('--ps-axis', ink),
    text: ink,
    meet: read('--ps-meet', ink),
    hinge: read('--ps-hinge', 'Highlight'),
    dot: read('--ps-dot', 'Canvas'),
    star: read('--ps-star', 'Highlight'),
  };
};

const prefersReducedMotion = () => (
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
);

export default function PlaneSpace({ questionData = {}, onAction }) {
  const mode = resolvePlaneSpaceMode(questionData);
  const { verdictsWithheld, questionTerminal } = useToolRuntimeContext();
  const { feedback, submit, clearFeedback } = useToolSubmission(onAction);
  const start = buildStartOf(questionData);
  const [planes, setPlanes] = usePersistentToolState('planes', start, { normalize: restorePlanes(start) });
  const [selected, setSelected] = useState(0);
  // The planes while a drag is under way. Only the finished drag becomes work, so one drag is one Undo.
  const [dragPlanes, setDragPlanes] = useState(null);
  const [note, setNote] = useState('');
  const undo = useFieldUndoHistory({ questionData, fields: { planes: [planes, setPlanes] }, onRestore: clearFeedback });

  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const shown = dragPlanes || planes;
  const dragMade = useRef(null);
  const live = useRef({});
  live.current = { planes, shown, selected, locked: questionTerminal === true };

  const work = { planes };
  useReportToolWork(work, { enabled: mode === 'build' });

  const goal = buildGoalOf(questionData);
  const star = goal === 'throughPoint' ? throughPointOf(questionData) : null;
  const meeting = describeMeeting(shown);
  const sentences = meetingSentences(shown);
  const showMeetingPoint = !verdictsWithheld && meeting.all === 'point';
  const locked = questionTerminal === true;

  const change = (next) => {
    if (samePlaneNumbers(next, live.current.planes)) return;
    clearFeedback();
    setNote('');
    setPlanes(next);
  };
  live.current.change = change;

  // The scene: made once for the canvas, told whenever what it shows changes.
  useEffect(() => {
    if (mode !== 'build' || !canvasRef.current || !rootRef.current) return undefined;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const scene = createPlaneSpaceScene(canvas, { colors: () => readPalette(root), reducedMotion: prefersReducedMotion });
    sceneRef.current = scene;
    scene.set({ planes: live.current.shown, selected: live.current.selected, showHandle: !live.current.locked }, { jump: true });

    // A theme is a class or an attribute on something above the tool: redraw when one changes.
    const themeWatch = new MutationObserver(() => scene.redraw());
    for (let node = root; node; node = node.parentElement) themeWatch.observe(node, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    const media = ['(forced-colors: active)', '(prefers-color-scheme: dark)'].map((query) => window.matchMedia?.(query)).filter(Boolean);
    const onMedia = () => scene.redraw();
    media.forEach((list) => list.addEventListener?.('change', onMedia));

    let drag = null;
    const at = (event) => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
    const down = (event) => {
      if (event.button !== 0) return;
      const [x, y] = at(event);
      const hit = scene.hit(x, y);
      const state = live.current;
      canvas.setPointerCapture?.(event.pointerId);
      if (state.locked || (hit.plane < 0 && !hit.onKnob)) { drag = { kind: 'view', x, y }; return; }
      let index = state.selected;
      if (!hit.onKnob && !hit.onSelected) {
        index = hit.plane;
        setSelected(index);
        scene.set({ selected: index });
      }
      const base = state.planes[index];
      drag = hit.onKnob
        ? { kind: 'tilt', x, y, index, base, pivot: scene.pivot() }
        : { kind: 'slide', x, y, index, base };
    };
    const move = (event) => {
      if (!drag) return;
      const [x, y] = at(event);
      if (drag.kind === 'view') { scene.orbit(x - drag.x, y - drag.y); drag.x = x; drag.y = y; return; }
      let next = drag.base;
      if (drag.kind === 'slide') {
        const size = Math.hypot(drag.base[0], drag.base[1], drag.base[2]);
        const steps = Math.round(scene.slideAmount(x - drag.x, y - drag.y) * size);
        next = [...drag.base.slice(0, 3), clamp(drag.base[3] + steps, BUILD_LIMITS.constant)];
      } else if (Math.hypot(x - drag.x, y - drag.y) > 6) {
        const facing = snapDirection(scene.tiltDirection(drag.base.slice(0, 3), x - drag.x, y - drag.y), BUILD_LIMITS.coefficient);
        // The plane turns about the middle of its patch: its "equals" is the whole number that keeps it nearest there.
        const through = drag.pivot ? Math.round(facing[0] * drag.pivot[0] + facing[1] * drag.pivot[1] + facing[2] * drag.pivot[2]) : drag.base[3];
        next = [...facing, clamp(through, BUILD_LIMITS.constant)];
      }
      const all = copyPlanes(live.current.planes);
      all[drag.index] = next;
      dragMade.current = samePlaneNumbers(all, live.current.planes) ? null : all;
      setDragPlanes(dragMade.current);
    };
    const up = (event) => {
      canvas.releasePointerCapture?.(event.pointerId);
      const finished = drag;
      drag = null;
      if (!finished || finished.kind === 'view') return;
      const made = dragMade.current;
      dragMade.current = null;
      setDragPlanes(null);
      if (made) live.current.change(made);
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    return () => {
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      media.forEach((list) => list.removeEventListener?.('change', onMedia));
      themeWatch.disconnect();
      scene.destroy();
      sceneRef.current = null;
    };
    // Made once: everything that changes reaches the scene through the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const shownKey = JSON.stringify(shown);
  const starKey = star ? star.join(',') : '';
  useEffect(() => {
    sceneRef.current?.set({ planes: shown, selected, star, showMeetingPoint, showHandle: !locked });
    // `shown` and `star` are compared by their numbers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownKey, selected, starKey, showMeetingPoint, locked]);

  if (mode !== 'build') {
    return (
      <ToolShell title="Plane Space" subtitle="Three planes, and how they meet." badge="Algebra II · Systems in three variables">
        <TaskCard question={questionData} task="Turn the planes is being built." steps={[]} />
        <p role="status" data-plane-space-state="not-built">This activity is not ready yet. Nothing here is marked.</p>
      </ToolShell>
    );
  }

  const step = (column, delta) => {
    const next = nudged(planes[selected], column, delta);
    if (!next) return;
    const all = copyPlanes(planes);
    all[selected] = next;
    change(all);
  };

  const check = () => {
    const result = gradeToolCheck(planeSpaceGrader(), questionData, work);
    if (!result.graded) { setNote('This activity cannot be marked right now. Tell your teacher.'); return; }
    if (!result.isComplete) { setNote('Nothing has been moved yet. Tilt or slide a plane first.'); return; }
    setNote('');
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode, parts: result.parts });
  };

  const letter = PLANE_NAMES[selected];
  const chosen = planes[selected];
  const shownParts = (feedback?.metadata?.parts || []).filter((part) => part.id !== PLANE_SPACE_EVIDENCE_PART);
  const picture = `Three planes in a box. ${shown.map((plane, index) => `Plane ${PLANE_NAMES[index]}: ${equationText(plane)}.`).join(' ')} ${sentences.join(' ')}`;

  return (
    <ToolShell title="Plane Space" subtitle="Three planes in a box. Tilt and slide them, and watch how they meet." badge="Build it" widthProfile="wide">
      <TaskCard question={questionData} task={BUILD_TASKS[goal]} steps={BUILD_STEPS} stepsAreControls />
      <div ref={rootRef} className="mm-plane-space" data-plane-space-mode="build" data-plane-space-meeting={meeting.all} data-plane-space-planes={JSON.stringify(shown)}>
        <div className="ps-picture">
          <div className="ps-stage">
            <canvas ref={canvasRef} role="img" aria-label={picture} data-plane-space-canvas="" />
          </div>
          <div className="ps-row ps-view" role="group" aria-label="Turn the view">
            <span className="ps-label" aria-hidden="true">View</span>
            <button type="button" data-plane-space-view="left" aria-label="Turn the view left" onClick={() => sceneRef.current?.turn(-1, 0)}>←</button>
            <button type="button" data-plane-space-view="right" aria-label="Turn the view right" onClick={() => sceneRef.current?.turn(1, 0)}>→</button>
            <button type="button" data-plane-space-view="up" aria-label="Look from higher up" onClick={() => sceneRef.current?.turn(0, 1)}>↑</button>
            <button type="button" data-plane-space-view="down" aria-label="Look from lower down" onClick={() => sceneRef.current?.turn(0, -1)}>↓</button>
            <button type="button" data-plane-space-view="home" onClick={() => sceneRef.current?.home()}>Reset view</button>
          </div>
        </div>
        <div className="ps-controls">
          <div className="ps-planes" role="group" aria-label="Choose a plane">
            {shown.map((plane, index) => (
              <button key={PLANE_NAMES[index]} type="button" className="ps-plane" data-plane={index} data-plane-space-choose={PLANE_NAMES[index]} aria-pressed={index === selected} onClick={() => setSelected(index)}>
                <span className="ps-letter">Plane {PLANE_NAMES[index]}</span>
                <span className="ps-equation">{equationText(plane)}</span>
              </button>
            ))}
          </div>
          <fieldset disabled={locked}>
            <legend>Change plane {letter}</legend>
            <div className="ps-steppers">
              {COLUMN_NAMES.map((name, column) => {
                const spoken = column === 3 ? `Plane ${letter}, the number it equals` : `Plane ${letter}, the number with ${PLANE_VARIABLES[column]}`;
                return (
                  <div className="ps-stepper" key={name} data-plane-space-stepper={column === 3 ? 'd' : PLANE_VARIABLES[column]}>
                    <span className="ps-name" aria-hidden="true">{name}</span>
                    <button type="button" data-step="down" aria-label={`${spoken}: 1 less. It is ${chosen[column]}.`} disabled={!nudged(chosen, column, -1)} onClick={() => step(column, -1)}>−</button>
                    <output aria-hidden="true">{String(chosen[column]).replace('-', '\u2212')}</output>
                    <button type="button" data-step="up" aria-label={`${spoken}: 1 more. It is ${chosen[column]}.`} disabled={!nudged(chosen, column, 1)} onClick={() => step(column, 1)}>+</button>
                  </div>
                );
              })}
            </div>
            <p className="ps-note" data-plane-space-axis-note="">{axisNote(chosen) || `Numbers with x, y and z go from ${-limitOf(0)} to ${limitOf(0)}; "equals" from ${-limitOf(3)} to ${limitOf(3)}.`}</p>
          </fieldset>
          <div className="ps-meeting" role="status" aria-live="polite" data-plane-space-description="">
            <strong>How the planes meet</strong>
            {sentences.map((sentence) => <span key={sentence}>{sentence} </span>)}
          </div>
          <div className="ps-row">
            <button type="button" className="ps-submit" data-mm-enter-action="submit" data-plane-space-submit="" disabled={locked} onClick={check}><SubmitText>Submit</SubmitText></button>
            <button type="button" data-plane-space-undo="" disabled={locked || !undo.canUndo} onClick={() => undo.undo()}>Undo</button>
            <button type="button" data-plane-space-reset="" disabled={locked || samePlaneNumbers(planes, start)} onClick={() => change(copyPlanes(start))}>Start over</button>
          </div>
          <p className="ps-note" role="alert" data-plane-space-note="">{note}</p>
          {feedback ? (
            <div data-plane-space-result="">
              <ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? 'Your planes meet the way the task asks.' : 'Your planes do not meet the way the task asks yet.'}</ResultPill>
              <ul style={{ margin: '8px 0 0', paddingLeft: 22 }}>
                {shownParts.map((part) => <li key={part.id} data-plane-space-part={part.id} data-passed={String(part.isCorrect)}>{part.isCorrect ? '✓' : '✗'} {part.label}</li>)}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </ToolShell>
  );
}
