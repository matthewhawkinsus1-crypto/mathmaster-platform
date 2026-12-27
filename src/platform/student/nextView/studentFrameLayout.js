/*
 * WHICH LAYOUT THE NEW STUDENT VIEW DRAWS (docs/plans/2026-12-14-student-view-design.md,
 * "Which layout a screen gets"; the design check, section 5; the build's slice 1b).
 *
 * Read only by the new view's later files, so with the build's switch off
 * nothing imports this.
 *
 *   phone   under 600 px wide, or a phone turned sideways (under 500 px tall
 *           on a touch screen): the bottom bar, the phone's own design
 *   tablet  600 to 1023 px: the rail, in one column
 *   wide    1024 px and wider: the laptop and Chromebook design
 *
 * The widths are written in em, 37.5em and 64em, never px. A media query's em
 * is the browser's own text size, so a student who sets 200% text on a
 * 1366-px Chromebook (42.7em wide) gets the tablet layout, not the wide one
 * with its text spilling out. The height is in px: it says what the device
 * is (a phone on its side), not how much text fits.
 *
 * One answer for the whole frame, chosen here and written on the page as
 * <html data-student-layout="…">, so the stylesheet and the components never
 * disagree about which layout is drawn.
 */
import { useSyncExternalStore } from 'react';

export const STUDENT_LAYOUT = Object.freeze({ PHONE: 'phone', TABLET: 'tablet', WIDE: 'wide' });

export const STUDENT_LAYOUT_TABLET_FROM_EM = 37.5;
export const STUDENT_LAYOUT_WIDE_FROM_EM = 64;
export const STUDENT_LAYOUT_SIDEWAYS_BELOW_PX = 500;

export const STUDENT_LAYOUT_QUERIES = Object.freeze({
  tabletUp: `(min-width: ${STUDENT_LAYOUT_TABLET_FROM_EM}em)`,
  wide: `(min-width: ${STUDENT_LAYOUT_WIDE_FROM_EM}em)`,
  sidewaysPhone: `(max-height: ${STUDENT_LAYOUT_SIDEWAYS_BELOW_PX - 0.02}px) and (pointer: coarse)`,
});

/** The layout for what the three queries answer. */
export const studentLayoutFromQueries = ({ tabletUp = false, wide = false, sidewaysPhone = false } = {}) => {
  if (sidewaysPhone) return STUDENT_LAYOUT.PHONE;
  if (wide) return STUDENT_LAYOUT.WIDE;
  if (tabletUp) return STUDENT_LAYOUT.TABLET;
  return STUDENT_LAYOUT.PHONE;
};

/**
 * The same answer from a window's size, as the browser would give it: `textPx`
 * is the browser's text size (16 by default, 32 at 200%). For tests and for
 * reasoning; the page asks the browser (useStudentFrameLayout).
 */
export const studentLayoutForSize = ({ width, height, coarsePointer = false, textPx = 16 }) => studentLayoutFromQueries({
  tabletUp: width / textPx >= STUDENT_LAYOUT_TABLET_FROM_EM,
  wide: width / textPx >= STUDENT_LAYOUT_WIDE_FROM_EM,
  sidewaysPhone: coarsePointer && height < STUDENT_LAYOUT_SIDEWAYS_BELOW_PX,
});

const queryLists = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
  return Object.fromEntries(Object.entries(STUDENT_LAYOUT_QUERIES).map(([key, query]) => [key, window.matchMedia(query)]));
};

export const currentStudentLayout = () => {
  const lists = queryLists();
  if (!lists) return STUDENT_LAYOUT.WIDE;
  return studentLayoutFromQueries(Object.fromEntries(Object.entries(lists).map(([key, list]) => [key, list.matches])));
};

const subscribe = (onChange) => {
  const lists = queryLists();
  if (!lists) return () => {};
  const all = Object.values(lists);
  all.forEach((list) => list.addEventListener?.('change', onChange));
  return () => all.forEach((list) => list.removeEventListener?.('change', onChange));
};

/** The layout now, redrawn when the window, the text size or the device's turn changes it. */
export const useStudentFrameLayout = () => useSyncExternalStore(subscribe, currentStudentLayout, () => STUDENT_LAYOUT.WIDE);
