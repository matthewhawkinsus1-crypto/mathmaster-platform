/*
 * THE ASSIGNMENT A STUDENT WORKS IN, AS A CHUNK OF ITS OWN (with
 * NEW_STUDENT_VIEW on: assignmentWorkspaceOnDemand.js). It draws what App
 * drew itself, from the same arguments, on each of App's renders.
 */
import { createAssignmentWorkspaceView } from '../assignmentWorkspaceView.jsx';

export default function AssignmentWorkspaceScreen({ args, preview }) {
  const [renderAssignmentWorkspace] = createAssignmentWorkspaceView(...args);
  return renderAssignmentWorkspace(preview);
}
