/*
 * ONE SCREEN OF THE NEW STUDENT VIEW, IN THE PLACE OF TODAY'S (the student
 * view build, slice 2b; every later slice's screens use the same way in).
 *
 * src/app/lazyScreens.js calls this only inside a fold:
 *
 *   export const StudentGradeCenter = globalThis.__NEW_STUDENT_VIEW__
 *     ? newStudentScreen(<today's screen>, () => import(<the new one>), 'Opening your grades…')
 *     : <today's screen>;
 *
 * so with the switch off the build drops this file and the new screen's, and
 * today's line is what it always was. App draws the same element with the same
 * props either way; nothing of App knows there is a choice.
 *
 * What it guarantees while on:
 * - One screen is drawn, never both: a hidden copy of today's would ask the
 *   server for the same TEAMS grades and read out twice.
 * - Which one is decided once per student per page load, by the same answer
 *   as the frame (studentViewOptedIn), so a screen never changes under a
 *   student, and the next student on a shared Chromebook has their own.
 * - If the new screen's file cannot load, or the screen throws while drawing,
 *   the student gets today's screen in its place, with the same props. The
 *   failure is recorded, and is not shown to the student.
 *
 * Plain JS (createElement, no JSX), so a node test can draw it.
 */
import { Component, Suspense, createElement, lazy } from 'react';
import { studentViewDecidedOn, studentViewOptedIn } from './studentFrameSlot.js';

class NewScreenBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    // Fetched here, and folded: see StudentFrameBoundary (studentFrameSlot.js).
    const diagnostics = globalThis.__NEW_STUDENT_VIEW__ ? import('../../../platform/runtime/clientDiagnostics.js') : null;
    diagnostics?.then(({ recordClientDiagnostic }) => recordClientDiagnostic({ kind: 'render-error', message: error?.message || String(error), source: 'student-new-screen' }))
      .catch(() => {});
  }

  render() {
    return this.state.failed ? this.props.today : this.props.children;
  }
}

/** `today`: today's screen (a studentScreen of lazyScreens.js). `load`: the new one's import. `opening`: its words while it loads. */
export function newStudentScreen(today, load, opening) {
  const Next = lazy(load);
  const Screen = (props) => {
    if (!studentViewOptedIn(props.studentId)) return createElement(today, props);
    const waiting = createElement('div', { 'aria-busy': 'true', 'data-student-screen-opening': '', className: 'sv-opening' }, createElement('p', { role: 'status' }, opening));
    return createElement(NewScreenBoundary, { today: createElement(today, props) }, createElement(Suspense, { fallback: waiting }, createElement(Next, props)));
  };
  // Home's idle prefetch fetches the one this student will be shown.
  Screen.prefetch = () => (studentViewDecidedOn() ? load().catch(() => {}) : today.prefetch());
  return Screen;
}
