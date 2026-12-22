// My Math Path's real screen (MyMathPathExperience) on its My Progress tab, with student goals on, as three people open
// it: the signed-in student, a teacher reading a student's Path, and a teacher in the Path Simulator. The student's
// name decides whose goals the stand-in service answers with. HOW TO RUN: tests/browser/studentGoalPanel.mjs.
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import '../../src/App.css';
import { MyMathPathExperience } from '../../src/components/student/MyMathPathApp.jsx';

const VIEWS = {
  student: {},
  readOnly: { readOnly: true },
  simulator: { sessionProvider: { listPathSessions: () => [], listWeeklyCompletions: () => [] } },
};
let notify = null;
window.__mmGoalStudent = 's1';
window.__mmGoalView = (view, studentId = 's1') => { window.__mmGoalStudent = studentId; notify({ view, studentId, at: Date.now() }); };

function Harness() {
  const [shown, setShown] = useState(null);
  useEffect(() => { notify = setShown; window.__mmGoalReady = true; }, []);
  if (!shown) return null;
  return (
    <div data-mm-view={shown.view}>
      <MyMathPathExperience key={shown.at} studentId={shown.studentId} studentName="Ava" initialTab="progress" coverageOverride={{}} {...VIEWS[shown.view]} />
    </div>
  );
}
createRoot(document.getElementById('root')).render(<Harness />);
