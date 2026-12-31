import React, { useEffect, useId, useRef } from 'react';
import { BUILD_LIMITS, copyPlanes, samePlaneNumbers } from '../../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs';
import { createPlaneSpaceScene, snapDirection } from './planeSpaceScene.js';

/*
 * PLANE SPACE: THE PICTURE AND ITS VIEW BUTTONS.
 *
 * Owns the canvas and its scene (planeSpaceScene.js) and holds no answer: the
 * planes come in as numbers, and a drag goes out as numbers.
 *
 *   planes            the three planes to show
 *   selected          which plane the controls act on
 *   onSelect(index)   a plane was pressed in the picture
 *   editable          planes may be dragged (Build it): drag a plane to slide
 *                     it, drag its knob to tilt it
 *   onDrag(planes)    the planes while a drag is under way (null when it ends)
 *   onDragEnd(planes) the finished drag, when it changed something
 *   star              a point to mark, or null
 *   hinge             [i, j]: the line planes i and j share is drawn heavy
 *   showMeetingPoint  draw the dot where all three meet (never with numbers)
 *   renamed           { index, count }: plane `index` was renamed (multiplied or
 *                     divided); it flashes, and does not move
 *   label             the picture's name for a screen reader: one sentence
 *   pieces            the picture in words, one piece for each plane (and how they meet, where that is told): a list
 *                     beside the picture, not drawn, that a screen reader steps through one piece at a time
 *
 * Dragging the empty box turns the view; so do the buttons under the picture.
 */
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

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

export default function PlaneSpacePicture({ planes, selected, onSelect, editable = false, onDrag = null, onDragEnd = null, star = null, hinge = null, showMeetingPoint = false, renamed = null, label, pieces = [] }) {
  const piecesId = useId();
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const live = useRef({});
  live.current = { planes, selected, editable, onSelect, onDrag, onDragEnd };

  // The scene: made once for the canvas, told whenever what it shows changes (the effects below).
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const scene = createPlaneSpaceScene(canvas, { colors: () => readPalette(stage), reducedMotion: prefersReducedMotion });
    sceneRef.current = scene;
    scene.set({ planes: live.current.planes, selected: live.current.selected, showHandle: live.current.editable }, { jump: true });

    // A theme is a class or an attribute on something above the tool: redraw when one changes.
    const themeWatch = new MutationObserver(() => scene.redraw());
    for (let node = stage; node; node = node.parentElement) themeWatch.observe(node, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    const media = ['(forced-colors: active)', '(prefers-color-scheme: dark)'].map((query) => window.matchMedia?.(query)).filter(Boolean);
    const onMedia = () => scene.redraw();
    media.forEach((list) => list.addEventListener?.('change', onMedia));

    let drag = null;
    let made = null;
    const at = (event) => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
    const down = (event) => {
      if (event.button !== 0) return;
      const [x, y] = at(event);
      const hit = scene.hit(x, y);
      const state = live.current;
      canvas.setPointerCapture?.(event.pointerId);
      made = null;
      if (hit.plane < 0 && !(state.editable && hit.onKnob)) { drag = { kind: 'view', x, y }; return; }
      let index = state.selected;
      if (!(state.editable && (hit.onKnob || hit.onSelected))) {
        index = hit.plane;
        state.onSelect?.(index);
        scene.set({ selected: index });
      }
      if (!state.editable) { drag = { kind: 'view', x, y }; return; }
      const base = state.planes[index];
      // The planes as they were when the drag began. While it goes on, the planes handed in are the dragged ones,
      // so a move is measured against these, not against what is shown.
      const start = copyPlanes(state.planes);
      drag = hit.onKnob ? { kind: 'tilt', x, y, index, base, start, pivot: scene.pivot() } : { kind: 'slide', x, y, index, base, start };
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
      const all = copyPlanes(drag.start);
      all[drag.index] = next;
      made = samePlaneNumbers(all, drag.start) ? null : all;
      live.current.onDrag?.(made);
    };
    const up = (event) => {
      canvas.releasePointerCapture?.(event.pointerId);
      const finished = drag;
      drag = null;
      if (!finished || finished.kind === 'view') return;
      const result = made;
      made = null;
      live.current.onDrag?.(null);
      if (result) live.current.onDragEnd?.(result);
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
  }, []);

  // `planes`, `star` and `hinge` are compared by their numbers.
  const planesKey = JSON.stringify(planes);
  const starKey = star ? star.join(',') : '';
  const hingeKey = hinge ? hinge.join(',') : '';
  useEffect(() => {
    sceneRef.current?.set({ planes, selected, star, hinge, showMeetingPoint, showHandle: editable });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planesKey, selected, starKey, hingeKey, showMeetingPoint, editable]);

  const renamedCount = renamed ? renamed.count : 0;
  useEffect(() => {
    if (renamedCount > 0) sceneRef.current?.rename(renamed.index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [renamedCount]);

  const turn = (azimuth, elevation) => sceneRef.current?.turn(azimuth, elevation);
  return (
    <div className="ps-picture">
      <div className="ps-stage" ref={stageRef}>
        <canvas ref={canvasRef} role="img" aria-label={label} aria-details={pieces.length ? piecesId : undefined} data-plane-space-canvas="" />
      </div>
      {pieces.length ? (
        <ul id={piecesId} className="mm-visually-hidden" aria-label="The picture in words, one plane at a time" data-plane-space-picture-words="">
          {pieces.map((piece, index) => <li key={index}>{piece}</li>)}
        </ul>
      ) : null}
      <div className="ps-row ps-view" role="group" aria-label="Turn the view">
        <span className="ps-label" aria-hidden="true">View</span>
        <button type="button" data-plane-space-view="left" aria-label="Turn the view left" onClick={() => turn(-1, 0)}>←</button>
        <button type="button" data-plane-space-view="right" aria-label="Turn the view right" onClick={() => turn(1, 0)}>→</button>
        <button type="button" data-plane-space-view="up" aria-label="Look from higher up" onClick={() => turn(0, 1)}>↑</button>
        <button type="button" data-plane-space-view="down" aria-label="Look from lower down" onClick={() => turn(0, -1)}>↓</button>
        <button type="button" data-plane-space-view="home" onClick={() => sceneRef.current?.home()}>Reset view</button>
      </div>
    </div>
  );
}
