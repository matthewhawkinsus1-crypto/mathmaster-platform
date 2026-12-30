import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import CoordinatePlane from '../../shared/CoordinatePlane';
import { planeDotGrowth, planeFontSize } from '../../shared/planeTextScale.js';
import { HintPanel } from '../../shared/ToolShell';
import { SubmitText } from '../../shared/ToolRuntimeContext';
import { equalUnitBox, planeFrameStyle } from '../labPlaneShape.js';
import { evaluateTransformedFunction, normalizeTransformationSpec } from '../transformationsMath';
import {
  GRAB_STEP, armHandle, armsPath, arrowSteps, drawnValues, equationText, equationWords, gridPoint, moveArm, moveVertex, nudgeArm, nudgeVertex, pointWords,
} from '../grabTheGraphModel.js';

/*
 * GRAB THE GRAPH (behind GRAB_THE_GRAPH, grabTheGraphSwitch.js).
 *
 * The "match" panel for an absolute value graph whose target is on the grid
 * (grabTheGraphModel.js, canGrab): the same plane, the same boxes and the same
 * Check, and two handles on the student's own graph. The vertex slides it; the
 * arm changes a. The boxes and the equation rewrite as the student drags.
 *
 * THE PLANE IS NOT CHANGED. CoordinatePlane draws the picture read-only, as it
 * does today, and the handles are a second drawing of the same size laid over
 * it. Its own drag reports a point only when it is let go, so the equation
 * could not follow the hand; and it is the plane of fifteen other tools.
 *
 * ONE DRAG IS ONE EDIT. While a handle is held the new numbers live here; they
 * reach the lab's state when it is let go, so Undo takes back the whole drag
 * and a cancelled one leaves nothing behind. An arrow key is an edit at once.
 *
 * What is sent is what the boxes hold: a, h and k as text. Nothing about the
 * handles is saved or sent.
 *
 * In a folder of its own: the enlarged-view tests read a tool's folder as the
 * one file that draws its figure (enlargedToolPresentation.test.mjs).
 */

// The box the drawing is fitted into, with equal units (labPlaneShape.js), and
// the plane's own padding (CoordinatePlane.jsx, `pad`). A little shorter than
// the plane's default 380, so the boxes, the whole grid and the button are on a
// 768px-high screen together, between the pinned task and the bar. The browser
// check (tests/browser/grabTheGraph.mjs) holds each handle to its curve.
// Plain objects at the top of both files, never Object.freeze(…): a call there
// is code the build keeps even with the switch off.
export const PLANE_BOX = { width: 560, height: 340, pad: 42 };
// What the frame leaves for the equation, the boxes and the button.
const BESIDE = 180;

// How near a press must be to take hold, in drawing units: a handle, and an arm.
const HANDLE_REACH = 18;
const ARM_REACH = 9;
const YOURS = '#1a73e8';
const TARGET = '#d93025';

const LABEL = { fill: 'var(--mm-graph-label)', stroke: 'var(--mm-graph-bg)', strokeWidth: 3, strokeLinejoin: 'round', paintOrder: 'stroke' };

const legendLine = (stroke, dash) => (
  <svg width="26" height="8" style={{ verticalAlign: 'middle', marginRight: 5 }} aria-hidden="true" data-mm-plane-key="">
    <line x1="0" y1="4" x2="26" y2="4" stroke={stroke} strokeWidth="3" strokeDasharray={dash} />
  </svg>
);

export default function GrabTheGraph({ values, setters, target, bounds, onCheck, buttonStyle, feedback, hints, onHintUsed }) {
  const uid = useId();
  const layerRef = useRef(null);
  // The hold: which handle, and the numbers while it is held. A ref beside the
  // state, so the release reads the last move and not the last drawing.
  const holdRef = useRef(null);
  const [held, setHeld] = useState(null);
  const [run, setRun] = useState(null);
  const [keyboardOn, setKeyboardOn] = useState(null);

  const shown = held ? { ...values, ...held.values } : values;
  const numbers = drawnValues(shown);
  const arm = armHandle(numbers, bounds, held?.run ?? run);
  const vertexAt = [Math.min(bounds.xMax, Math.max(bounds.xMin, numbers.h)), Math.min(bounds.yMax, Math.max(bounds.yMin, numbers.k))];
  const at = { vertex: vertexAt, arm: [arm.x, arm.y] };

  // The equation in words, said once the graph has stopped changing: not for
  // every grid line a drag crosses, nor for every key held down.
  const words = `${equationWords(shown)}. Vertex ${pointWords([numbers.h, numbers.k])}.`;
  const [said, setSaid] = useState('');
  const firstWords = useRef(words);
  useEffect(() => {
    if (firstWords.current === words && !said) return undefined;
    const timer = setTimeout(() => setSaid(words), 350);
    return () => clearTimeout(timer);
  }, [words, said]);

  const { pad } = PLANE_BOX;
  const drawing = equalUnitBox(bounds, PLANE_BOX);
  const { width, height } = drawing || PLANE_BOX;
  // On a narrow screen the handles and their names grow as the plane's own dots and text do.
  const [drawnWidth, setDrawnWidth] = useState(null);
  useLayoutEffect(() => {
    const layer = layerRef.current;
    const measure = () => { const next = layer?.getBoundingClientRect().width; if (next) setDrawnWidth(next); };
    measure();
    if (!layer || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(layer);
    return () => observer.disconnect();
  }, []);
  // A finger on a handle drags it and does not scroll the page. Browsers do not take `touch-action` from a part of a
  // drawing, and on the whole drawing it would stop a swipe on the empty grid; so the touch is claimed as it starts,
  // which React's own listener cannot do (it is passive).
  useEffect(() => {
    const layer = layerRef.current;
    const claim = (event) => { if (holdRef.current) event.preventDefault(); };
    layer?.addEventListener('touchstart', claim, { passive: false });
    return () => layer?.removeEventListener('touchstart', claim);
  }, []);
  const grow = planeDotGrowth(width, drawnWidth);
  const reach = HANDLE_REACH * grow;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const sx = (x) => pad + ((x - bounds.xMin) / (bounds.xMax - bounds.xMin)) * innerW;
  const sy = (y) => height - pad - ((y - bounds.yMin) / (bounds.yMax - bounds.yMin)) * innerH;

  // A press in the drawing's own units, whatever size the page draws it at.
  const drawingPoint = (event) => {
    const matrix = layerRef.current?.getScreenCTM?.();
    if (!matrix) return null;
    const spot = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return [spot.x, spot.y];
  };
  const graphPoint = ([px, py]) => [
    bounds.xMin + ((px - pad) / innerW) * (bounds.xMax - bounds.xMin),
    bounds.yMin + ((height - pad - py) / innerH) * (bounds.yMax - bounds.yMin),
  ];

  const save = (next) => ['a', 'h', 'k'].forEach((key) => { if (next[key] !== undefined && next[key] !== values[key]) setters[key](next[key]); });

  const takeHold = (event) => {
    if (event.button > 0 || holdRef.current) return;
    const spot = drawingPoint(event);
    if (!spot) return;
    // The nearer handle: with the arm half a unit from the vertex they overlap.
    const away = (name) => Math.hypot(spot[0] - sx(at[name][0]), spot[1] - sy(at[name][1]));
    const nearer = away('arm') < away('vertex') ? 'arm' : 'vertex';
    const onHandle = away(nearer) <= reach;
    const name = onHandle ? nearer : 'arm';
    const [px, py] = onHandle ? [sx(at[name][0]) - spot[0], sy(at[name][1]) - spot[1]] : [0, 0];
    holdRef.current = { name, pointerId: event.pointerId, offset: [px, py], from: gridPoint(graphPoint([spot[0] + px, spot[1] + py]), bounds), run: arm.run, moved: false };
    try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch { /* the drag still works inside the grid */ }
    event.preventDefault();
    setKeyboardOn(null);
    layerRef.current.querySelector(`[data-grab-handle="${name}"]`)?.focus({ preventScroll: true });
    setHeld({ name, values: {}, run: null });
  };

  const drag = (event) => {
    const hold = holdRef.current;
    if (!hold || hold.pointerId !== event.pointerId) return;
    const spot = drawingPoint(event);
    if (!spot) return;
    const point = graphPoint([spot[0] + hold.offset[0], spot[1] + hold.offset[1]]);
    // A press that has not reached another grid point has moved nothing.
    if (!hold.moved && gridPoint(point, bounds).every((value, index) => value === hold.from[index])) return;
    hold.moved = true;
    if (hold.name === 'vertex') hold.values = moveVertex(point, bounds);
    else {
      const next = moveArm(point, values, bounds, hold.run);
      hold.values = { a: next.a };
      hold.run = next.run;
    }
    setHeld({ name: hold.name, values: hold.values, run: hold.name === 'arm' ? hold.run : null });
  };

  const letGo = (event) => {
    const hold = holdRef.current;
    if (!hold || hold.pointerId !== event.pointerId) return;
    holdRef.current = null;
    setHeld(null);
    if (!hold.moved || event.type === 'pointercancel') return;
    if (hold.name === 'arm') setRun(hold.run);
    save(hold.values);
  };

  const press = (name) => (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    // Escape puts a held handle back, and only that: Work View stays open.
    if (event.key === 'Escape' && holdRef.current) {
      event.preventDefault();
      event.stopPropagation();
      holdRef.current = null;
      setHeld(null);
      return;
    }
    const steps = arrowSteps(event.key, event.shiftKey);
    if (!steps) return;
    event.preventDefault();
    if (holdRef.current) return;
    setKeyboardOn(name);
    if (name === 'vertex') { save(nudgeVertex(values, steps, bounds)); return; }
    const next = nudgeArm(values, steps, bounds, run);
    setRun(next.run);
    save({ a: next.a });
  };

  const handle = (name, label, help) => {
    const [x, y] = [sx(at[name][0]), sy(at[name][1])];
    const holding = held?.name === name;
    const keyed = keyboardOn === name;
    const size = (holding ? 9 : 7) * grow;
    // Outside the V, where the student's own graph never runs: below it, or above it upside down.
    const left = (name === 'arm' ? arm.run < 0 : false) || x > width - pad - 40;
    const place = { x: x + (left ? -12 : 12) * grow, y: y + (numbers.a < 0 ? -12 : 22) * grow, textAnchor: left ? 'end' : 'start' };
    return (
      <g
        data-grab-handle={name}
        data-focus-ring="own"
        role="application"
        tabIndex={0}
        aria-label={label}
        aria-describedby={`${uid}-${name}`}
        onKeyDown={press(name)}
        onFocus={(event) => { if (!holdRef.current && event.currentTarget.matches(':focus-visible')) setKeyboardOn(name); }}
        onBlur={() => setKeyboardOn((current) => (current === name ? null : current))}
        style={{ cursor: holding ? 'grabbing' : 'grab', outline: 'none' }}
      >
        <desc id={`${uid}-${name}`}>{`Now at ${pointWords(at[name])}. ${help}`}</desc>
        {holding || keyed ? (
          <g pointerEvents="none">
            <line x1={x} x2={x} y1={pad} y2={height - pad} stroke={YOURS} strokeDasharray="4 4" strokeWidth="1.5" opacity="0.55" data-mm-plane-part="cursor" />
            <line x1={pad} x2={width - pad} y1={y} y2={y} stroke={YOURS} strokeDasharray="4 4" strokeWidth="1.5" opacity="0.55" data-mm-plane-part="cursor" />
          </g>
        ) : null}
        <circle cx={x} cy={y} r={reach} fill="transparent" stroke="none" />
        {keyed ? <circle data-grab-focus="" cx={x} cy={y} r={14 * grow} fill="none" stroke="var(--mm-focus)" strokeWidth="3" pointerEvents="none" data-mm-plane-part="cursor" /> : null}
        {name === 'vertex'
          ? <circle cx={x} cy={y} r={size + 1} fill={YOURS} stroke="var(--mm-graph-bg)" strokeWidth="2" data-mm-plane-part={holding || keyed ? 'held' : 'point'} />
          : <rect x={x - size} y={y - size} width={size * 2} height={size * 2} rx="2" transform={`rotate(45 ${x} ${y})`} fill={YOURS} stroke="var(--mm-graph-bg)" strokeWidth="2" data-mm-plane-part={holding || keyed ? 'held' : 'point'} />}
        <text {...place} fontSize={planeFontSize(12, width, drawnWidth)} fontWeight="700" style={LABEL} aria-hidden="true" pointerEvents="none">{name}</text>
      </g>
    );
  };

  const mine = normalizeTransformationSpec({ type: 'absolute', ...numbers }, 'absolute');
  const clipId = `mm-grab-clip-${uid.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <div data-grab-the-graph="">
      <p style={{ margin: '0 0 8px', fontSize: 'calc(16 * var(--mm-px))' }}>
        Drag the <strong>vertex</strong> or an <strong>arm</strong> onto the target, or type in the boxes.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '6px 12px', marginBottom: 8 }}>
        <div data-grab-equation="" aria-hidden="true" style={{ margin: 0, flex: '1 1 200px', textAlign: 'center', fontSize: 'calc(20 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-strong)', fontVariantNumeric: 'tabular-nums' }}>{equationText(shown)}</div>
        {/* a has the wider box: 1/3 is 0.3333 in it. */}
        <div style={{ display: 'flex', flex: '1 1 290px', gap: 10 }}>
          {['a', 'h', 'k'].map((key) => (
            <label key={key} style={{ display: 'flex', flex: key === 'a' ? '1.35 1 0' : '1 1 0', minWidth: 0, alignItems: 'center', gap: 6 }}>
              <strong>{key}</strong>
              <input type="number" step="0.5" value={shown[key]} onChange={(event) => setters[key](event.target.value)} style={{ flex: '1 1 0', width: '100%', minWidth: 0, minHeight: 44, padding: '4px 8px', border: '1px solid var(--mm-tint-border)', borderRadius: 8, boxSizing: 'border-box' }} />
            </label>
          ))}
        </div>
      </div>
      <p className="mm-sr-only">Your equation: {words}</p>
      <p className="mm-sr-only" aria-live="polite" data-grab-said="">{said}</p>
      <div style={{ position: 'relative', ...(drawing && planeFrameStyle(drawing, BESIDE)) }}>
        <CoordinatePlane
          {...bounds}
          width={width}
          height={height}
          functions={[(x) => evaluateTransformedFunction(mine, x), (x) => evaluateTransformedFunction(target, x)]}
          snapStep={GRAB_STEP}
          readableGrid
          enlargeable={false}
        />
        {/* The same class, view box and border as the plane's own drawing, so
            every rule that sizes one sizes the other. */}
        <svg
          ref={layerRef}
          className="mathmaster-responsive-canvas"
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          role="group"
          aria-label="Handles on your graph"
          onPointerDown={(event) => { if (event.target !== event.currentTarget) takeHold(event); }}
          onPointerMove={drag}
          onPointerUp={letGo}
          onPointerCancel={letGo}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 'auto', maxWidth: '100%', border: '1px solid transparent', userSelect: 'none' }}
          data-mm-drawing="overlay"
        >
          <defs><clipPath id={clipId}><rect x={pad} y={pad} width={innerW} height={innerH} /></clipPath></defs>
          <polyline
            data-grab-arms=""
            points={armsPath(numbers, bounds).map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')}
            clipPath={`url(#${clipId})`}
            fill="none"
            stroke="transparent"
            strokeWidth={ARM_REACH * 2 * grow}
            style={{ cursor: held ? 'grabbing' : 'grab' }}
          />
          {handle('vertex', 'Vertex', 'Use the arrow keys to slide your graph.')}
          {handle('arm', 'Arm', 'Use the arrow keys to change a: how steep your graph is, and which way it opens.')}
        </svg>
      </div>
      <div style={{ display: 'flex', gap: '6px 16px', flexWrap: 'wrap', alignItems: 'center', marginTop: 8, fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text)' }}>
        {/* One above the other: Submit's longest words, "enter an answer first", then stay on this line. */}
        <div style={{ textAlign: 'left' }}>
          <div>{legendLine(YOURS)}<strong>Your graph</strong> — blue</div>
          <div>{legendLine(TARGET, '8 5')}<strong>Target</strong> — red dashes</div>
        </div>
        <button type="button" onClick={onCheck} style={{ ...buttonStyle, marginInlineStart: 'auto' }}><SubmitText>Check transformation</SubmitText></button>
      </div>
      {/* The lab's own, as under each of its modes: what it says after Submit, and its hints. */}
      {feedback}
      <HintPanel hints={hints} onHintUsed={onHintUsed} />
    </div>
  );
}
