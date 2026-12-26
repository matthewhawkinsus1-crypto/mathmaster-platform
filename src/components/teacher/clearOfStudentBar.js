/*
 * How far up from the foot of the screen the "Teacher review" button stands so
 * that it covers no control of the student's own bar (Submit, Calculator, More),
 * on the page or in Work View. Where it covers nothing it keeps its corner.
 *
 * Measured, not a fixed height: the bar's height follows the text size, and at
 * the foot of the page the bar rides up with the page.
 */
import { useEffect, useState } from 'react';

const BAR_CONTROLS = ['.mathmaster-desktop-action-bar', '.portrait-action-bar', '.landscape-action-bar']
  .map((bar) => `${bar} button`)
  .concat('.mathmaster-mobile-numeric-keypad')
  .join(', ');
const EDGE = 12;
const AIR = 8;

/** `corner`: the button's { left, right, height }. `controls`: boxes on the screen. */
export const liftAbove = ({ corner, controls, screenHeight }) => {
  let lift = EDGE;
  // One pass for each row the bar may have wrapped to.
  for (let row = 0; row < 4; row += 1) {
    const bottom = screenHeight - lift;
    const covered = controls.filter((box) => box.left < corner.right + AIR && box.right > corner.left - AIR
      && box.top < bottom + AIR && box.bottom > bottom - corner.height - AIR);
    if (!covered.length) return lift;
    lift = screenHeight - Math.min(...covered.map((box) => box.top)) + AIR;
  }
  return lift;
};

export const useLiftAboveStudentBar = (buttonRef) => {
  const [lift, setLift] = useState(EDGE);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const corner = buttonRef.current?.getBoundingClientRect();
      if (!corner?.width) return;
      const panel = buttonRef.current.closest('[data-teacher-question-review]');
      // The panel previews a repaired question, with a bar of its own.
      const controls = [...document.querySelectorAll(BAR_CONTROLS)].filter((node) => !panel?.contains(node)).map((node) => node.getBoundingClientRect()).filter((box) => box.width > 0);
      setLift(Math.round(liftAbove({ corner, controls, screenHeight: window.innerHeight })));
    };
    const soon = () => { if (!frame) frame = window.requestAnimationFrame(measure); };
    soon();
    window.addEventListener('resize', soon);
    window.addEventListener('scroll', soon, true);
    // The next question, a keypad and the bar's own buttons come and go.
    const changes = new MutationObserver(soon);
    changes.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', soon);
      window.removeEventListener('scroll', soon, true);
      changes.disconnect();
    };
  }, [buttonRef]);
  return lift;
};
