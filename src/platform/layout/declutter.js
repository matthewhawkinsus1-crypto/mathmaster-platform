/*
 * "DECLUTTERED INTERFACE", THE ACCOMMODATION, IN ONE PLACE.
 *
 * <html data-mm-declutter="true">, and index.css hides whatever an element
 * calls clutter: data-clutter="hide" (gone, for a screen reader too) or
 * data-clutter="name" (off the screen, still read: the lesson's own heading).
 * A new screen marks its own parts and is done.
 *
 * What it hides (the owner, 22 December 2026): on a question, the lesson's
 * header but its due times, the points, the number buttons, and the tools
 * other than Calculator and Hint, which move into More; on Home, the points
 * and Finished; on My Math Path, the reason lines and the topics.
 *
 * NEVER MARKED: the task, Submit, the tries left, the save status, a due time,
 * or any other support. And nothing goes out of reach: each hidden thing has
 * another way to it (the question list, More, Grades, My Rewards, Assignments,
 * Browse all topics).
 */
import { useLayoutEffect } from 'react';

export const DECLUTTER_ATTRIBUTE = 'data-mm-declutter';
const pageRoot = () => (typeof document === 'undefined' ? null : document.documentElement);

/** Is the page decluttered now? What a record may say, read from the page itself. */
export const declutterIsOn = (root = pageRoot()) => root?.getAttribute(DECLUTTER_ATTRIBUTE) === 'true';

/** Decluttered for as long as this component is on the page and `on` is true. */
export const useDeclutter = (on) => {
  useLayoutEffect(() => {
    const root = on ? pageRoot() : null;
    root?.setAttribute(DECLUTTER_ATTRIBUTE, 'true');
    return () => root?.removeAttribute(DECLUTTER_ATTRIBUTE);
  }, [on]);
};
