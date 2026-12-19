/**
 * A CLICK IS NOT A DRAG.
 *
 * Picking an operation up and dragging it onto the equation is one gesture; a
 * press that lets go without moving is a student trying the tile, not a wrong
 * answer, and must not be treated as a drop on nothing (the shake, the slip).
 * A press counts as a drag once the pointer has travelled this far, which a
 * finger's wobble or a trackpad's tap does not reach.
 */
export const TAP_TRAVEL_PX = 6;

export const pointerTravelledPastTap = ({ startX, startY, x, y } = {}) => {
  const values = [startX, startY, x, y];
  if (!values.every((value) => Number.isFinite(value))) return false;
  return Math.hypot(x - startX, y - startY) >= TAP_TRAVEL_PX;
};

export default pointerTravelledPastTap;
