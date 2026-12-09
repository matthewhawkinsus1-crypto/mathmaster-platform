import QuestionEngine from './QuestionEngine.jsx';
import ClosedWorkLatePass from './components/student/ClosedWorkLatePass.jsx';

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
 */
export default function QuestionEngineGate(props) {
  if (props.executionScope !== 'postDuePractice' || !props.assignmentId) return <QuestionEngine {...props} />;
  return (
    <ClosedWorkLatePass assignmentId={props.assignmentId}>
      <QuestionEngine {...props} />
    </ClosedWorkLatePass>
  );
}
