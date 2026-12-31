import { createRoot } from 'react-dom/client';
import PlaneSpaceStudentWork from './PlaneSpaceStudentWork.jsx';

/*
 * DRAWS "WHAT THE STUDENT BUILT" INTO THE HOLDER THE GRADEBOOK'S DIALOG GIVES IT.
 *
 * The dialog (src/app/teacher/controls/teacherDialogViews.jsx) may import
 * nothing for Plane Space: an import there, even an unused one, changes a
 * chunk of a build with the switch off. So it puts an empty holder between
 * its heading and its scratchpad, asks for this file when the holder is on
 * the page, and this file draws the section
 * (./PlaneSpaceStudentWork.jsx) into it, as a small tree of its own. The
 * section needs nothing from the app around it: it asks the server and uses
 * the page's colours.
 *
 * Returns what takes it away again. The dialog calls that as React removes
 * the holder, and React refuses to take one tree down while it is busy with
 * another, so the taking down waits a moment.
 */
export const showPlaneSpaceStudentWork = (holder, { studentId, assignmentId, questionIndex }) => {
  const root = createRoot(holder);
  root.render(<PlaneSpaceStudentWork studentId={studentId} assignmentId={assignmentId} questionIndex={questionIndex} />);
  return () => { setTimeout(() => root.unmount(), 0); };
};
