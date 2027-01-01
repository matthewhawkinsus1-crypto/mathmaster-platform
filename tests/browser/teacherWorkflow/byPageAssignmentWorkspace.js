// App.jsx's assignmentWorkspaceView in the harness: the page's own view decides (byPageStudentView.mjs).
import { createAssignmentWorkspaceView as today } from '../../../src/app/student/assignmentWorkspaceView.jsx';
import { createAssignmentWorkspaceView as onDemand } from '../../../src/app/student/next/assignmentWorkspaceOnDemand.js';

export const createAssignmentWorkspaceView = globalThis.__NEW_STUDENT_VIEW__ ? onDemand : today;
