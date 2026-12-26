/*
 * THE LAB'S GRAPH, WITH ONE UNIT THE SAME LENGTH BOTH WAYS.
 *
 * The plane draws every window in a 560 by 380 box, so on the lab's usual
 * window a unit up was 65% of a unit across: y = |x| was not at 45 degrees, in
 * the one tool that asks a student to read steepness off the graph.
 *
 * The shared plane's own `equalUnits` keeps the width and grows the height, to
 * 586 for the usual window: taller than the room between a Chromebook's pinned
 * bars. This goes the other way. It is the largest drawing with equal units
 * INSIDE today's box, so the graph is never taller than its box was, and its
 * numbers keep their size.
 */
const BOX = { width: 560, height: 380, pad: 42 }; // CoordinatePlane.jsx's own

// Outside this range the axes measure different things (0 to 1,000 against 0
// to 5), and equal units would be a sliver. planeEqualUnits.js stops there too.
const FLATTEST = 1 / 3;
const TALLEST = 1.5;

/** The plane's width and height in viewBox units, or null to leave it as it is. */
export const equalUnitBox = ({ xMin, xMax, yMin, yMax } = {}, box = BOX) => {
  const across = Number(xMax) - Number(xMin);
  const up = Number(yMax) - Number(yMin);
  if (!(across > 0) || !(up > 0) || up / across < FLATTEST || up / across > TALLEST) return null;
  const unit = Math.min((box.width - box.pad * 2) / across, (box.height - box.pad * 2) / up);
  return { width: Math.round(unit * across + box.pad * 2), height: Math.round(unit * up + box.pad * 2) };
};

/*
 * HOW TALL IT MAY BE. The room is the window less the pinned task and the work
 * bar as they are measured (App.css, stickyHeightRef); where nothing publishes
 * them the pieces add up to the 240px every plane leaves. `beside` is what the
 * boxes next to the graph need, so a student sees a number and the whole graph
 * together: on a 1366 by 768 Chromebook the graph is as tall as it was. On a
 * shorter window the graph alone is whole instead. 240px is as tall as a phone
 * held sideways draws a plane.
 */
const ROOM = '(100dvh - var(--mm-sticky-task-top, 84px) - var(--mm-sticky-task-height, 84px) - var(--mm-action-bar-height, 72px))';

/** The box the plane sits in: as wide as that height allows, and in the middle. */
export const planeFrameStyle = ({ width, height }, beside = 140) => ({
  width: '100%',
  maxWidth: `calc(${(width / height).toFixed(4)} * max(240px, min(340px, ${ROOM} - 12px), ${ROOM} - ${beside}px))`,
  margin: '0 auto',
});
