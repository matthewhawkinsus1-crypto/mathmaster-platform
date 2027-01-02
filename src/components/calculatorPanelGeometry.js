const finiteOr = (value, fallback) => (Number.isFinite(Number(value)) ? Number(value) : fallback);

/**
 * Keep the draggable calculator panel inside the visible viewport.
 * `topInset`: how far down the student's pinned name bar reaches. The bar is
 * drawn over the panel, so a panel up there loses its handle and its ✕.
 */
export const clampCalculatorPosition = ({
  x,
  y,
  panelWidth,
  panelHeight,
  viewportWidth,
  viewportHeight,
  margin = 8,
  topInset = 0,
}) => {
  const safeMargin = Math.max(0, finiteOr(margin, 8));
  const width = Math.max(0, finiteOr(panelWidth, 0));
  const height = Math.max(0, finiteOr(panelHeight, 0));
  const viewportW = Math.max(0, finiteOr(viewportWidth, width + safeMargin * 2));
  const viewportH = Math.max(0, finiteOr(viewportHeight, height + safeMargin * 2));
  const maxX = Math.max(safeMargin, viewportW - width - safeMargin);
  const minY = safeMargin + Math.max(0, finiteOr(topInset, 0));
  const maxY = Math.max(minY, viewportH - height - safeMargin);

  return {
    x: Math.min(maxX, Math.max(safeMargin, finiteOr(x, safeMargin))),
    y: Math.min(maxY, Math.max(minY, finiteOr(y, minY))),
  };
};

/**
 * The position to store after a re-clamp: `current` itself when the clamp
 * moved nothing, so a state update with it is a no-op instead of a re-render
 * (and, in an effect that depends on the position, another re-clamp).
 */
export const settleCalculatorPosition = (current, next) => {
  if (!current || !next) return next ?? current;
  return Math.abs(current.x - next.x) < 0.5 && Math.abs(current.y - next.y) < 0.5 ? current : next;
};

/*
 * THE KEYBOARD ROUTE FOR MOVING THE CALCULATOR (WCAG 2.1.1; KEYBOARD_SWEEP S7).
 * The panel can sit over the very thing a student needs to read, and dragging
 * was the only way to move it. Its "Move calculator" button moves it with the
 * arrow keys (Shift = a bigger step) and sends it to the next corner on
 * Enter/Space. Every position goes through clampCalculatorPosition, exactly as
 * a drag does, so a keyboard move can never leave the panel off screen.
 */
export const CALCULATOR_CORNERS = Object.freeze(['bottom-right', 'bottom-left', 'top-left', 'top-right']);
export const CALCULATOR_KEY_STEP = 24;
export const CALCULATOR_KEY_BIG_STEP = 96;

export const nextCalculatorCorner = (corner) => {
  const index = CALCULATOR_CORNERS.indexOf(corner);
  return CALCULATOR_CORNERS[(index + 1) % CALCULATOR_CORNERS.length];
};

export const calculatorCornerPosition = (corner, { panelWidth, panelHeight, viewportWidth, viewportHeight, margin = 8, topInset = 0 }) => {
  const right = String(corner).endsWith('right');
  const bottom = String(corner).startsWith('bottom');
  return clampCalculatorPosition({
    // Past the far edge on purpose: the clamp pulls it back to the margin.
    x: right ? Number(viewportWidth) || 0 : 0,
    y: bottom ? Number(viewportHeight) || 0 : 0,
    panelWidth, panelHeight, viewportWidth, viewportHeight, margin, topInset,
  });
};

const ARROW_DELTAS = Object.freeze({
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
});

/** The position after an arrow key, or null for any other key. */
export const nudgeCalculatorPosition = (position, { key, shiftKey = false }, dimensions) => {
  const delta = ARROW_DELTAS[key];
  if (!delta || !position) return null;
  const step = shiftKey ? CALCULATOR_KEY_BIG_STEP : CALCULATOR_KEY_STEP;
  return clampCalculatorPosition({ ...dimensions, x: position.x + delta[0] * step, y: position.y + delta[1] * step });
};

/*
 * THE FLOATING GRAPHING CALCULATOR'S SIZE (Desmos-like calculator, phase 7).
 * On the STAAR test the calculator opens as a 604×604 panel that a student
 * resizes from its corner. Ours opens the same size, never smaller than it
 * can be used at, never larger than the window leaves room for.
 */
export const GRAPHING_PANEL_SIZE = Object.freeze({ width: 604, height: 604, minWidth: 360, minHeight: 420, margin: 8 });

export const clampCalculatorSize = ({ width, height, viewportWidth, viewportHeight, margin = GRAPHING_PANEL_SIZE.margin } = {}) => {
  const roomW = Math.max(0, finiteOr(viewportWidth, GRAPHING_PANEL_SIZE.width + margin * 2) - margin * 2);
  const roomH = Math.max(0, finiteOr(viewportHeight, GRAPHING_PANEL_SIZE.height + margin * 2) - margin * 2);
  const fit = (value, fallback, least, room) => Math.round(Math.min(room, Math.max(Math.min(least, room), finiteOr(value, fallback))));
  return {
    width: fit(width, GRAPHING_PANEL_SIZE.width, GRAPHING_PANEL_SIZE.minWidth, roomW),
    height: fit(height, GRAPHING_PANEL_SIZE.height, GRAPHING_PANEL_SIZE.minHeight, roomH),
  };
};

/** The size after an arrow key on the resize handle (Shift: a bigger step), or null for any other key. */
export const resizeCalculatorByKey = (size, { key, shiftKey = false }, viewport) => {
  const delta = ARROW_DELTAS[key];
  if (!delta || !size) return null;
  const step = shiftKey ? CALCULATOR_KEY_BIG_STEP : CALCULATOR_KEY_STEP;
  return clampCalculatorSize({ ...viewport, width: size.width + delta[0] * step, height: size.height + delta[1] * step });
};

/*
 * A FOCUSED ANSWER BOX IS NEVER HIDDEN BEHIND THE CALCULATOR (WCAG 2.4.11,
 * focus not obscured). When focus lands on something outside the floating
 * panel that the panel covers, the panel moves: to the first corner (the
 * opposite side first) where it covers none of it, else to a place right
 * beside the box (left, right, above, below) that covers none of it. Where
 * nothing is clear (a wide box on a short window), it goes where it covers the
 * least, with `clear: false`, and the caller scrolls the box into the strip
 * the panel leaves (calculatorScrollToUncover). null when it covers nothing
 * now, or no place covers less.
 *
 * @param target  the focused element's box: { left, top, right, bottom }
 * @param placed  the panel's { x, y }; panelWidth/panelHeight/viewport* as elsewhere here
 * @returns {{ x, y, corner: string|null, clear: boolean } | null}
 */
const coveredArea = (target, { x, y }, width, height) => (
  Math.max(0, Math.min(target.right, x + width) - Math.max(target.left, x))
  * Math.max(0, Math.min(target.bottom, y + height) - Math.max(target.top, y))
);
const overlaps = (target, spot, width, height) => (
  target.left < spot.x + width && target.right > spot.x && target.top < spot.y + height && target.bottom > spot.y
);
export const uncoveringCalculatorPosition = (target, placed, { panelWidth, panelHeight, viewportWidth, viewportHeight, margin = 16 } = {}) => {
  if (!target || !placed || !overlaps(target, placed, panelWidth, panelHeight)) return null;
  const dims = { panelWidth, panelHeight, viewportWidth, viewportHeight, margin };
  const onRight = placed.x + panelWidth / 2 > (Number(viewportWidth) || 0) / 2;
  const order = onRight
    ? ['bottom-left', 'top-left', 'bottom-right', 'top-right']
    : ['bottom-right', 'top-right', 'bottom-left', 'top-left'];
  const corners = order.map((corner) => ({ ...calculatorCornerPosition(corner, dims), corner }));
  const beside = [
    { x: target.left - panelWidth - margin, y: placed.y },
    { x: target.right + margin, y: placed.y },
    { x: placed.x, y: target.top - panelHeight - margin },
    { x: placed.x, y: target.bottom + margin },
  ].map((spot) => ({ ...clampCalculatorPosition({ ...spot, ...dims }), corner: null }));
  const spots = [...corners, ...beside];
  const clear = spots.find((spot) => !overlaps(target, spot, panelWidth, panelHeight));
  if (clear) return { ...clear, clear: true };
  const area = (spot) => coveredArea(target, spot, panelWidth, panelHeight);
  const best = spots.reduce((least, spot) => (area(spot) < area(least) ? spot : least));
  return area(best) < area(placed) ? { ...best, clear: false } : null;
};

/**
 * How far to scroll the page (positive: down) so the box sits in the strip
 * above or below the panel at `spot`, or 0 when it fits in neither (or is
 * already clear of the panel).
 */
export const calculatorScrollToUncover = (target, spot, { panelWidth, panelHeight, viewportHeight, margin = 16 } = {}) => {
  if (!target || !spot || !overlaps(target, spot, panelWidth, panelHeight)) return 0;
  const height = target.bottom - target.top;
  const above = spot.y - margin;
  const below = spot.y + panelHeight + margin;
  if (above - margin >= height) return target.bottom - above;
  if ((Number(viewportHeight) || 0) - margin - below >= height) return target.top - below;
  return 0;
};
