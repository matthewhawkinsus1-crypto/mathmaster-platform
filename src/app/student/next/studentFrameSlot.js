/*
 * WHERE THE NEW STUDENT VIEW MEETS TODAY'S SHELL: the one file the shell
 * imports for it (docs/plans/2026-12-19-student-view-build-design-check.md,
 * section 2).
 *
 * The shell calls it only inside its folded return (renderStudentIdentityShell,
 * studentShellViews.jsx):
 *
 *   return globalThis.__NEW_STUDENT_VIEW__ && !preview && studentViewOptedIn(user?.id)
 *     ? <StudentFrameSlot>{today}</StudentFrameSlot> : today;
 *
 * so with the switch off the build drops this file and everything it alone
 * imports. For that, every top-level statement here that is not a plain
 * declaration is itself folded (the chrome's lazy() below): an unfolded lazy()
 * is kept as a side effect, and then the chrome's file is emitted and named in
 * App's preload list. Every import() is folded too, and a module with side
 * effects of its own is fetched where it is used, never imported statically:
 * tried, each of those made the build differ from main's.
 * tests/platform/newStudentViewFold.test.mjs holds that shape.
 *
 * What it guarantees while on:
 * - Today's screen is drawn ONCE, in ONE place, from the first draw: the slot
 *   is a wrapper with two children, the chrome (lazy, in its own Suspense with
 *   no fallback, inside the boundary) and today's screen (outside both). When
 *   the chrome's file arrives, or fails, only the chrome's place changes, so
 *   nothing of today's screen remounts and a half-typed answer is kept.
 * - The boundary is here, outside the chrome's file: a boundary inside that
 *   file could not catch the file failing to load. If the chrome cannot load
 *   or draw, the boundary draws nothing in its place, and the student sees
 *   today's screen without the frame.
 * - A chrome that throws while drawing clears this device's opt-in, so the
 *   next load is today's view (the teacher view learned that a saved choice
 *   that crashes, crashes every reload: NewViewBoundary.js). A file that
 *   failed to download clears nothing: the next load may well fetch it.
 * - Whether a page draws the slot is decided once per student per page load,
 *   so the tree never changes mid-screen.
 *
 * Plain JS (createElement, no JSX), so a node test can draw it.
 */
import { Component, Suspense, createElement, lazy } from 'react';
import { isChunkLoadError } from '../../../platform/runtime/chunkLoadRecovery.js';
import { saveNewStudentView, startingNewStudentView } from '../../../platform/student/nextView/studentViewPreference.js';

const StudentFrameChrome = globalThis.__NEW_STUDENT_VIEW__ ? lazy(() => import('./StudentFrameChrome.js')) : null;

let decided = null;

/**
 * Whether this page load draws the new view for this student: the link
 * (?studentView=new, ?classic=1) or the saved opt-in, decided on the first
 * call for a student and kept for the rest of the page.
 */
export function studentViewOptedIn(studentId, options) {
  const id = String(studentId ?? '').trim();
  if (!id) return false;
  if (decided?.studentId !== id) decided = { studentId: id, on: startingNewStudentView(id, options) };
  return decided.on;
}

/** The answer already given on this page, for code that has no student to ask with. */
export function studentViewDecidedOn() {
  return decided?.on === true;
}

class StudentFrameBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    const chunk = isChunkLoadError(error);
    if (!chunk && decided) saveNewStudentView(decided.studentId, false);
    // Fetched here, and folded, not imported: a static import is kept for the
    // module's own side effects even with the switch off (App's file changed),
    // and an unfolded import() is still listed in the build's manifest.
    const diagnostics = globalThis.__NEW_STUDENT_VIEW__ ? import('../../../platform/runtime/clientDiagnostics.js') : null;
    diagnostics?.then(({ recordClientDiagnostic }) => recordClientDiagnostic({ kind: chunk ? 'chunk-load' : 'render-error', message: error?.message || String(error), source: 'student-frame' }))
      .catch(() => {});
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Today's screen, with the new view's chrome beside it once that has loaded.
 * `frame` is what the shell's fold hands the chrome (StudentFrameChrome.js):
 * it goes to the chrome only, so today's screen is drawn as it always is.
 */
export function StudentFrameSlot({ children, chrome = StudentFrameChrome, frame = null }) {
  return createElement(
    'div',
    { 'data-student-frame-slot': '' },
    createElement(StudentFrameBoundary, null, createElement(Suspense, { fallback: null }, chrome ? createElement(chrome, { frame }) : null)),
    children,
  );
}
