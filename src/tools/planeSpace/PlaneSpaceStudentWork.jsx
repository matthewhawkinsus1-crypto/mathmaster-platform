/*
 * PLANE SPACE IN THE GRADEBOOK'S "VIEW STUDENT WORK".
 *
 * The button opens the student's scratchpad. A Plane Space answer is not on
 * the scratchpad: it is the three planes the student built, or the moves the
 * student made, and until this file a teacher met "No saved scratchpad" there
 * and had to know to open the Response Inspector instead.
 *
 * This draws, above the scratchpad, what the Inspector already reads for the
 * same question: the three equations and how the planes meet, or the system
 * the student started from, each move with the equation it made, and the
 * system it ended on (functions/shared/toolMath/planeSpace/planeSpaceView.mjs,
 * through the inspectStudentResponse callable, which decides who may see it).
 * It asks nothing of the student's device and holds no answer.
 *
 * For a question that is not Plane Space, and for work not yet submitted, it
 * draws nothing: the scratchpad below is then the whole dialog, as before.
 *
 * When the server cannot be asked it says so. The scratchpad below would
 * otherwise read "No saved scratchpad" over an answer that may well be there
 * (the grading audit of patch 9). This file cannot know then whether the
 * question is Plane Space, so the words say "if".
 *
 * Loaded only in a build with the Plane Space switch on
 * (src/app/teacher/controls/teacherDialogViews.jsx); an off build has no
 * chunk for it.
 */
import { useEffect, useState } from 'react';
import { inspectStudentResponse } from '../../services/responseInspectorService.js';
import { planeSpaceStudentWorkFacts } from './planeSpaceStudentWorkFacts.js';

export const PLANE_SPACE_STUDENT_WORK_NOT_OPENED = 'If this is a Plane Space question, what the student built could not be opened, so it is not known whether the student built anything. Close this and try again.';

export default function PlaneSpaceStudentWork({ studentId, assignmentId, questionIndex }) {
  // null: nothing to show (yet, or at all). 'failed': the server could not be asked. Otherwise the facts.
  const [facts, setFacts] = useState(null);
  useEffect(() => {
    let current = true;
    setFacts(null);
    inspectStudentResponse({ studentId, assignmentId, questionIndex })
      .then((model) => { if (current) setFacts(planeSpaceStudentWorkFacts(model)); })
      .catch(() => { if (current) setFacts('failed'); });
    return () => { current = false; };
  }, [studentId, assignmentId, questionIndex]);
  if (!facts) return null;
  if (facts === 'failed') {
    return (
      <p data-plane-space-student-work-not-opened="" role="status" style={{ margin: 0, padding: '18px 24px 0', textAlign: 'left', color: 'var(--mm-text-strong)', lineHeight: 1.55 }}>
        {PLANE_SPACE_STUDENT_WORK_NOT_OPENED}
      </p>
    );
  }
  return (
    <section data-plane-space-student-work="" aria-labelledby="plane-space-student-work-title" style={{ padding: '18px 24px 0', textAlign: 'left', color: 'var(--mm-text-strong)' }}>
      {/* A turn is moves made on a given system, not planes built. */}
      <h3 id="plane-space-student-work-title" style={{ margin: 0 }}>{facts[0].label === 'Started from' ? 'What the student did' : 'What the student built'}</h3>
      <dl style={{ display: 'grid', gridTemplateColumns: 'minmax(0, max-content) minmax(0, 1fr)', gap: '6px 14px', margin: '10px 0 0', overflowWrap: 'anywhere' }}>
        {facts.map((fact, index) => (
          <div key={index} style={{ display: 'contents' }}>
            <dt style={{ fontWeight: 700 }}>{fact.label}</dt>
            <dd style={{ margin: 0, minWidth: 0 }}>{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
