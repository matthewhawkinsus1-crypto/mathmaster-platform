/*
 * THE POINT A PARALLEL OR PERPENDICULAR LINE MUST PASS THROUGH, MARKED
 * (Thanksgiving packet check, 2026-11-21). The given line was drawn dashed,
 * but the point the new line goes through was only in the prompt.
 *
 * It is a ring with its name, not a plotted point: the student still plots it
 * themselves (it is their construction's evidence, and a preplotted point
 * could not be clicked on top of), and their blue dot lands inside the ring.
 * Its name sits below and to the left, clear of the student's own "P1" (above
 * and to the right of a point).
 *
 * Only on a reference-line item: on a plain point-slope item the point is the
 * anchor the form-aware policy asks the student to find and plot.
 *
 * No React here: tests/platform/graphingLineReadoutPolicy.test.mjs runs it in node.
 */
import { referenceLineOf } from './graphingMath.js';

export const GIVEN_POINT_LABEL_PLACE = Object.freeze({ dx: -12, dy: 22, anchor: 'end' });

const formatPoint = ([x, y]) => `(${x}, ${y})`;

/** { x, y, label } for the given point of a parallel or perpendicular item, or null. */
export const givenThroughPoint = (question = {}) => {
  if ((question?.mode || 'slopeIntercept') !== 'pointSlope' || !referenceLineOf(question)) return null;
  const point = Array.isArray(question.point) && question.point.length === 2 ? question.point.map(Number) : null;
  if (!point || !point.every(Number.isFinite)) return null;
  return { x: point[0], y: point[1], label: `given point ${formatPoint(point)}` };
};
