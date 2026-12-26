/*
 * THE GRAPH ON A SORT CARD, as the lines a plane draws. The board and the
 * printed worksheet (assignmentWorksheetCards.js) both draw from here.
 */
import { evaluateFunctionSpec } from '../shared/toolMath.js';
const functionFor = (spec) => (x) => evaluateFunctionSpec(spec || {}, x);

// A circle or a sideways parabola is ONE relation, drawn as one curve in one
// style. Passed as two functions, the plane drew the upper branch solid blue and
// the lower dashed red — two relations, or a part left out — and gave away the
// "two outputs" idea the card is sorted on (walkthrough 2026-10-22, DOL #3 PR 12).
const SAME_CURVE = { stroke: '#1a73e8', strokeWidth: 3 };
export const previewLayers = (spec = {}, bounds = {}) => {
  const type = spec.type || 'linear';
  if (type === 'verticalLine') return { functions: [], verticalLines: [Number(spec.x ?? spec.verticalX ?? 0)] };
  if (type === 'circle') {
    const h = Number(spec.h ?? 0);
    const k = Number(spec.k ?? 0);
    const radius = Math.max(0.1, Number(spec.radius ?? spec.r ?? 3));
    const points = Array.from({ length: 121 }, (_, index) => {
      const angle = (index / 120) * 2 * Math.PI;
      return [h + radius * Math.cos(angle), k + radius * Math.sin(angle)];
    });
    return { functions: [], verticalLines: [], polylines: [{ points, ...SAME_CURVE }] };
  }
  if (type === 'sidewaysParabola') {
    const a = Number(spec.a ?? 1);
    const h = Number(spec.h ?? 0);
    const k = Number(spec.k ?? 0);
    // x = a(y − k)² + h, traced along y across the visible window.
    const yMin = Number(bounds.yMin ?? -6);
    const yMax = Number(bounds.yMax ?? 6);
    const points = Array.from({ length: 121 }, (_, index) => {
      const y = yMin + ((yMax - yMin) * index) / 120;
      return [a * (y - k) ** 2 + h, y];
    });
    return { functions: [], verticalLines: [], polylines: [{ points, ...SAME_CURVE }] };
  }
  return { functions: [functionFor(spec)], verticalLines: [] };
};
