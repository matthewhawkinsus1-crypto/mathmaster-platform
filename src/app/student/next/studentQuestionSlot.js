/*
 * WHERE THE NEW STUDENT VIEW MEETS TODAY'S QUESTION (the build's slice 5;
 * docs/plans/2026-12-19-student-view-build-design-check.md, section 8): the
 * one file today's question screens import for it.
 *
 * Two folded places call it, and with the switch off the build drops this
 * file and everything it alone imports:
 * - assignmentWorkspaceView.jsx draws StudentQuestionSlot in an ordinary
 *   question's stage, just before the question, on a device opted in. A STAAR
 *   section keeps the STAAR test screen and never comes here;
 * - the upright phone's action bar (MobileViewportContainer.jsx) hands its
 *   tools to the component StudentQuestionSlot leaves it on globalThis. It
 *   does not import this file, nor this file it: the bar is in the question's
 *   later files and the slot in App's, so an import either way moves a file
 *   of the build, and with the switch off the build is not main's (`diff -r`).
 *
 * - both calculators ask calculatorPlace (questionCalculatorPlace.js), left on
 *   globalThis the same way, where to open.
 *
 * What it guarantees:
 * - The question itself is not touched and is not handed over: it is drawn
 *   after this, not in it. What is handed over (the teacher's answers, there)
 *   is drawn outside the boundary and the Suspense, so when the frame's file
 *   arrives or fails nothing remounts. No answer, check, hint or grade passes
 *   through this file or the frame.
 * - The tools are the question's own buttons. The frame adds none and names
 *   none, so what the calculator rules leave out here is what they leave out
 *   today.
 * - A frame that cannot load or draw leaves today's screen (StudentFrameBoundary).
 *
 * Plain JS (createElement, no JSX), so a node test can draw it.
 */
import { Fragment, Suspense, createElement, lazy, useEffect, useRef } from 'react';
import { StudentFrameBoundary } from './studentFrameSlot.js';
import { calculatorPlace } from './questionCalculatorPlace.js';
import { useQuestionFrame } from './questionFrameStore.js';

const StudentQuestionFrame = globalThis.__NEW_STUDENT_VIEW__ ? lazy(() => import('./StudentQuestionFrame.jsx')) : null;

/**
 * Has the student scrolled, typed or pressed since this question opened? The
 * signs are useQuestionReveal.js's. The frame's file may come late, and it
 * moves the page only for a student who has not.
 */
function useStudentTouched(question) {
  const touched = useRef(false);
  useEffect(() => {
    touched.current = false;
    const touch = () => { touched.current = true; };
    const signs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    signs.forEach((type) => window.addEventListener(type, touch, { passive: true }));
    return () => signs.forEach((type) => window.removeEventListener(type, touch, { passive: true }));
  }, [question]);
  return touched;
}

/** The question frame, and after it what it is given, as it is. `host` is what the workspace knows (StudentQuestionFrame.jsx). */
export function StudentQuestionSlot({ children, host, frame = StudentQuestionFrame }) {
  // Before the question after this draws its bar; the same component every time.
  globalThis.mathmasterQuestionWorkBar = QuestionWorkBar;
  globalThis.mathmasterCalculatorPlace = calculatorPlace;
  const touched = useStudentTouched(`${host.sectionLabel} ${host.number}`);
  return createElement(
    Fragment,
    null,
    createElement(StudentFrameBoundary, null, createElement(Suspense, { fallback: null }, frame ? createElement(frame, { host, touched }) : null)),
    children,
  );
}

/** The upright phone's tools: in the frame's dock while a question frame draws one, and as they are otherwise. */
export function QuestionWorkBar({ children }) {
  const Dock = useQuestionFrame()?.Dock;
  return Dock ? createElement(Dock, null, children) : children;
}
