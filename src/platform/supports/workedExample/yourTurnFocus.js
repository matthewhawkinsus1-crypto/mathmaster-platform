/*
 * WHERE THE CURSOR GOES ON "YOUR TURN" (WE-A).
 *
 * "Your turn" folds the example away, and the button the student pressed goes
 * with it. Focus must land somewhere they can act, never on the page body:
 *
 *   1. the first answer control of the question, where it takes a cursor;
 *   2. else the next empty answer field (a part-by-part question on its
 *      "Review all parts" screen, or one whose first control is read-only);
 *   3. else the heading of the work (`data-work-heading`, or the tool's own title): Graph a line and
 *      Step by step have nothing to type in, and one Tab from the heading is
 *      their first control;
 *   4. else the Hint control, which brought the example and is always a
 *      button (the Work View Help drawer's copy of the panel lands here too,
 *      when the work behind the drawer takes no cursor).
 *
 * ON A PHONE, THE HEADING FIRST (owner decision Q905, 2026-12-31). A cursor in
 * the first box opens the number keypad over half the screen before the student
 * has read the step, and on a 320x568 phone the box was not in sight above it.
 * So where the screen is laid out as a phone's (`onPhone`, the same question
 * that decides the keypad) the cursor goes to the heading of the step, else
 * the heading the first box is under ("Part 1 of 2"), else the first heading
 * of the work, else the task's own words. A laptop and a Chromebook go by the
 * list above, as before; so does a phone with none of these.
 *
 * Plain DOM logic, so a node test can run it.
 */
import { visibleAnswerControls } from '../../interaction/answerFocusPosition.js';
import { answerControlAcceptsFocus, focusFirstAnswerControl, nextEmptyAnswerField } from '../../interaction/answerEntryUx.js';

const within = (root, element) => Boolean(root && element && element !== root && typeof root.contains === 'function' && root.contains(element));

const STEP_HEADING = '.workflow-focus__workspace-heading h4';
const HEADINGS = 'h1, h2, h3, h4, h5, h6, [role="heading"]';
const FOLLOWING = 4; // Node.DOCUMENT_POSITION_FOLLOWING
// Drawn, and not kept for a screen reader alone (a tool's title on a phone is 1px wide): the cursor must be seen.
const drawn = (element) => [...(element?.getClientRects?.() || [])].some(({ width, height }) => width > 2 && height > 2);
const all = (root, selector) => [...(root?.querySelectorAll?.(selector) || [])].filter(drawn);

/** Where a phone's student starts reading: the step's heading, or what stands for one. Null if there is nothing. */
export const phoneStartOfWork = (root, { firstControl = (work) => visibleAnswerControls(work).find(drawn) || null } = {}) => {
  const step = all(root, STEP_HEADING)[0];
  if (step) return step;
  const work = root?.querySelector?.('.mathmaster-question-tool-workspace') || null;
  const headings = all(work, HEADINGS);
  const control = headings.length ? firstControl(work) : null;
  const above = control ? headings.filter((heading) => heading.compareDocumentPosition(control) & FOLLOWING).pop() : null;
  return above || headings[0] || all(root, '.mathmaster-question-prompt')[0] || null;
};

/** Returns where focus went: 'work-start' (a phone), 'answer', 'empty-field', 'work-heading', 'hint-control' or null. */
export const focusAfterYourTurn = (root, {
  doc = typeof document !== 'undefined' ? document : null,
  focusFirst = focusFirstAnswerControl,
  nextEmpty = nextEmptyAnswerField,
  acceptsFocus = answerControlAcceptsFocus,
  onPhone = false,
  startOfWork = phoneStartOfWork,
} = {}) => {
  if (!root) return null;
  const start = onPhone ? startOfWork(root) : null;
  if (start) {
    start.tabIndex = -1;
    start.focus({ preventScroll: false });
    if (!doc || doc.activeElement === start) return 'work-start';
  }
  if (focusFirst(root) && (!doc || within(root, doc.activeElement))) return 'answer';
  const empty = nextEmpty(root, null);
  if (empty && acceptsFocus(empty, doc) && typeof empty.focus === 'function') {
    empty.focus({ preventScroll: false });
    if (!doc || doc.activeElement === empty) return 'empty-field';
  }
  const heading = root.querySelector?.('[data-work-heading]') || root.querySelector?.('.mathmaster-tool-shell-header h2');
  if (heading && typeof heading.focus === 'function') {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: false });
    if (!doc || doc.activeElement === heading) return 'work-heading';
  }
  const hint = root.querySelector?.('[data-hint-control]') || doc?.querySelector?.('[data-hint-control]') || null;
  if (hint && typeof hint.focus === 'function') {
    hint.focus({ preventScroll: false });
    return 'hint-control';
  }
  return null;
};
