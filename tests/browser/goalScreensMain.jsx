// The two real screens with goals on: the student's My Progress (MyMathPathExperience) and the teacher's Standards
// dashboard. The check says who is signed in and what the dashboard is given: window.__mmShow(person, props).
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import '../../src/App.css';
import { MyMathPathExperience } from '../../src/components/student/MyMathPathApp.jsx';
import TexasStandardsDashboard from '../../src/TexasStandardsDashboard.jsx';

let notify = null;
window.__mmShow = (person, props = {}) => { window.__mmSignedIn = person; notify({ person, props, at: Date.now() }); };
const noRecord = async () => [];

function Screens() {
  const [shown, setShown] = useState(null);
  useEffect(() => { notify = setShown; window.__mmReady = true; }, []);
  if (!shown) return null;
  const { person, props, at } = shown;
  return person.role === 'student'
    ? <MyMathPathExperience key={at} studentId={person.studentId} studentName="Ava" initialTab="progress" coverageOverride={{}} {...props} />
    : <main style={{ padding: 16 }}><TexasStandardsDashboard key={at} loadServerMastery={noRecord} {...props} /></main>;
}
createRoot(document.getElementById('root')).render(<Screens />);
