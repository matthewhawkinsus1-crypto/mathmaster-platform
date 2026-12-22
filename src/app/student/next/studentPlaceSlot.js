/*
 * WHERE THE NEW STUDENT VIEW MEETS TODAY'S PLACES (the build's slice 6): My
 * Path, Recovery, the Test Cycle, Tests and Rewards, inside the new frame.
 *
 * src/app/lazyScreens.js calls this only inside a fold, so with the switch off
 * the build drops this file and today's line is what it always was.
 *
 * What it guarantees while on:
 * - Today's screen is the screen. It is drawn once, with the props App gave
 *   it, so what it reads, what it saves and what it grades are today's.
 * - The new look is a box around it (`svp`), a stylesheet that only reaches
 *   inside that box, and StudentPlace.jsx, drawn beside it, which tells the
 *   frame the way out and lays out an open question.
 * - While no frame is drawn (today's view, a secure Test in progress, a frame
 *   that failed) today's screen has no box, no style and nothing beside it.
 * - The new parts that cannot load or draw leave today's screen, with its own
 *   Back button (studentPlaces.css hides that only while the frame draws one).
 *
 * The screens do not import this: they read `globalThis.mathmasterPlace`,
 * inside the fold, because an import from a later file moves files of the
 * build (the question frame's slot has the same note).
 *
 * StudentPlace.jsx is handed the marks and the question slot, not left to import
 * them: a later file that shares a module with a first-load file splits it out.
 *
 * Plain JS (createElement, no JSX), so a node test can draw it.
 */
import { Suspense, createElement, lazy, useSyncExternalStore } from 'react';
import { StudentFrameBoundary } from './studentFrameSlot.js';
import { StudentQuestionSlot } from './studentQuestionSlot.js';
import * as marks from '../../../platform/student/nextView/studentPlaceState.js';

const StudentPlace = globalThis.__NEW_STUDENT_VIEW__ ? lazy(() => import('./StudentPlace.jsx')) : null;

// The frame marks the page while it is drawn (StudentFrameChrome.js): not for a student on today's view, a teacher's
// preview, a secure Test in progress, or a frame that failed.
const frameIsDrawn = () => typeof document !== 'undefined' && document.documentElement?.dataset?.studentFrame === 'drawn';
const watchFrame = (onChange) => {
  if (typeof MutationObserver !== 'function') return () => {};
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-student-frame'] });
  return () => observer.disconnect();
};

/** `today`: today's lazy screen. `place`: which one it is (StudentPlace.jsx, studentPlaces.css). */
export function placeScreen(today, place, { Beside = StudentPlace } = {}) {
  const Screen = (props) => {
    const framed = useSyncExternalStore(watchFrame, frameIsDrawn, () => false);
    globalThis.mathmasterPlace = marks;
    // The same element either way, so today's screen is never drawn afresh when the frame comes or goes. With no frame it has no box.
    return createElement(
      'div',
      framed ? { className: `svp svp--${place}`, 'data-student-place': place } : { style: { display: 'contents' } },
      framed && Beside ? createElement(StudentFrameBoundary, { key: 'beside' }, createElement(Suspense, { fallback: null }, createElement(Beside, { place, marks, StudentQuestionSlot }))) : null,
      createElement(today, { key: 'today', ...props }),
    );
  };
  if (today.prefetch) Screen.prefetch = today.prefetch;
  return Screen;
}
