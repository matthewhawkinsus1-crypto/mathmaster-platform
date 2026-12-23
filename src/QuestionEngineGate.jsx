import { Suspense, lazy } from 'react';
import QuestionEngine from './QuestionEngine.jsx';

// Loaded only when a closed assignment's no-credit copy opens (2026-12-09).
// Imported statically, its own imports (the rewards client, the Late Pass
// words) were named in the preload lists of App and Home's idle prefetch,
// which the teacher's first load carries; with #769 and #770 that was over
// its limit (scripts/check-first-load-budget.mjs). Until it has loaded,
// nothing below it is drawn (fallback: nothing), so no question shows before
// the server's check.
const ClosedWorkLatePass = lazy(() => import('./components/student/ClosedWorkLatePass.jsx'));
// Classwork's note cards before its first question; not in the build with the switch off (CLASSWORK_NOTES). If they
// cannot load, the question is drawn.
const LazyClassworkNotesOpening = globalThis.__CLASSWORK_NOTES__ ? lazy(() => import('./platform/notes/ClassworkNotesOpening.jsx')
  .catch(() => ({ default: ({ children }) => children }))) : null;

/*
 * THE WORKSPACE'S QUESTION ENGINE (app/lazyScreens.js loads this, on demand,
 * where it loaded QuestionEngine.jsx itself).
 *
 * It is QuestionEngine, with the same props, for every question but one
 * kind: a closed assignment's no-credit copy (`executionScope:
 * 'postDuePractice'`, assignmentWorkspaceView.jsx). That copy shows the same
 * questions a Late Pass would reopen, with answers, so there the question
 * waits behind ClosedWorkLatePass: the server's check, and the student's
 * choice when a pass could still reopen the work (owner, 2026-12-09).
 *
 * Here, and not in the workspace view, so that nothing joins a first load:
 * the view is part of it, this file is not
 * (scripts/check-first-load-budget.mjs). Student Home prefetches this module
 * at idle, as it prefetched the engine (useStudentScreenPrefetch.js).
 *
 * With CLASSWORK_NOTES on, the first Classwork question waits too, behind its
 * note cards (ClassworkNotesOpening.jsx), which are never locked.
 */
export default function QuestionEngineGate(props) {
  if (globalThis.__CLASSWORK_NOTES__ && props.classworkNotes?.opening && props.executionScope !== 'postDuePractice') {
    return (
      <Suspense fallback={null}>
        <LazyClassworkNotesOpening notes={props.classworkNotes} studentProfile={props.studentProfile} skip={Boolean(props.assignmentLocked) || (Number(props.questionRecord?.totalAttempts) || 0) > 0}>
          <QuestionEngine {...props} />
        </LazyClassworkNotesOpening>
      </Suspense>
    );
  }
  if (props.executionScope !== 'postDuePractice' || !props.assignmentId) return <QuestionEngine {...props} />;
  return (
    <Suspense fallback={null}>
      <ClosedWorkLatePass assignmentId={props.assignmentId}>
        <QuestionEngine {...props} />
      </ClosedWorkLatePass>
    </Suspense>
  );
}
