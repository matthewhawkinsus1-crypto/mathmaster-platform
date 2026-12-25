/*
 * "LARGER TEXT", THE ACCOMMODATION, AS ONE ROOT SIZE.
 *
 * Every text size in the app is written calc(N * var(--mm-px)), and --mm-px is
 * a fraction of the root's own size. The accommodation used to be 120% on a
 * wrapper inside the page, which those sizes never read: the toolbar's buttons
 * grew and the question, its mathematics, the answer box and Submit did not.
 *
 * So it is the ROOT that grows: <html data-mm-larger-text="true"> (index.css),
 * 120% of what it is, once. The browser's own text size and the STAAR view's
 * zoom still multiply it. Labels drawn inside a graph are SVG and keep the
 * drawing's size (docs/STUDENT_PUSH_N_LARGE_TEXT.md).
 *
 * More than one screen may ask at a time (the app, for the signed-in student;
 * My Math Path, for what its server allowed), so requests are counted: the
 * text goes back when the last one ends, and two never make it larger twice.
 */
import { useLayoutEffect } from 'react';

export const LARGER_TEXT_ATTRIBUTE = 'data-mm-larger-text';
const requests = new WeakMap();
const pageRoot = () => (typeof document === 'undefined' ? null : document.documentElement);

/** Ask for larger text. Returns the function that stops asking. */
export const requestLargerText = (root = pageRoot()) => {
  if (!root) return () => {};
  requests.set(root, (requests.get(root) || 0) + 1);
  root.setAttribute(LARGER_TEXT_ATTRIBUTE, 'true');
  let asking = true;
  return () => {
    if (!asking) return;
    asking = false;
    const left = requests.get(root) - 1;
    requests.set(root, left);
    if (left === 0) root.removeAttribute(LARGER_TEXT_ATTRIBUTE);
  };
};

/** Is the page's text larger now? What a record may say, read from the page itself. */
export const largerTextIsOn = (root = pageRoot()) => root?.getAttribute(LARGER_TEXT_ATTRIBUTE) === 'true';

/** Larger text for as long as this component is on the page and `on` is true. */
export const useLargerText = (on) => {
  useLayoutEffect(() => (on ? requestLargerText() : undefined), [on]);
};
