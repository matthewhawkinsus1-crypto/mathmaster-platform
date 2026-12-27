/*
 * WHERE A CARD'S ⋮ MENU OPENS, so that all of it is on the screen.
 *
 * An assignment's menu has up to sixteen actions. On a school laptop
 * (1366 x 768) it used to open under or over its button wherever 260 px were
 * free: it ran past the bottom of the window, or its last actions, Delete
 * among them, were cut off inside it. Now, in this order:
 *
 *   below    under the button, when all of it fits there;
 *   above    over the button, when all of it fits there;
 *   beside   to the left of the button, moved up as far as it must be to fit;
 *   scroll   no place shows all of it: the roomiest one, and it scrolls.
 *
 * `top` and `bottom` are measured from the button's own box, which the menu
 * is positioned in (AssignmentCardMenu.jsx).
 */
import { MOBILE_VIEWPORT_MARGIN_PX as MARGIN } from '../mobile/mobileInteractionFoundation.js';

const GAP = 4;

export const cardMenuPlacement = ({ anchor, menuHeight, menuWidth, viewportHeight }) => {
  const below = viewportHeight - MARGIN - (anchor.bottom + GAP);
  const above = anchor.top - GAP - MARGIN;
  const whole = viewportHeight - MARGIN * 2;
  const under = { side: 'below', top: anchor.height + GAP, maxHeight: below };
  const over = { side: 'above', bottom: anchor.height + GAP, maxHeight: above };

  if (menuHeight <= below) return under;
  if (menuHeight <= above) return over;
  if (anchor.left - GAP - menuWidth >= MARGIN) {
    const height = Math.min(menuHeight, whole);
    const top = Math.max(MARGIN, Math.min(anchor.top, viewportHeight - MARGIN - height));
    return { side: 'beside', right: anchor.width + GAP, top: top - anchor.top, maxHeight: height };
  }
  return above > below ? over : under;
};
