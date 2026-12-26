// The Assignments Center and the Assignment Result, reading the one "Today"
// rule, in a real browser.
//
// Both screens are mounted from tests/platform/fixtures/studentTodayScreens.mjs,
// which is built by the REAL buildStudentDashboardModel, buildStudentGradeCenter
// and resolveUpNext — the same fixture the node tests assert — so the browser
// measures rows and next steps the product actually produces: a lesson waiting
// on its DOL, a Practice the teacher has locked, actionable work, closed work,
// excused work, a Recovery.
//
// Every callback is recorded on window.__mmCalls so the driver can prove what
// a button press hands to App (assignment id AND question index).
//
// HOW TO RUN: see tests/browser/studentResultUpNext.mjs.
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
// The real theme tokens, so the cards are measured and shot as students see them.
import '../../src/theme/tokens.css';
import StudentAssignmentsCenter from '../../src/components/student/StudentAssignmentsCenter.jsx';
import StudentAssignmentResult from '../../src/components/student/StudentAssignmentResult.jsx';
import StudentGradeCenter from '../../src/components/student/StudentGradeCenter.jsx';
import { ASSIGNMENTS, NOW, buildScreens } from '../platform/fixtures/studentTodayScreens.mjs';
import { describeOpenNotice } from '../../src/platform/student/studentOpenGate.js';

const screens = buildScreens();
// The week with one more closed assignment, nothing recorded on it.
const lateWeek = buildScreens({ assignments: [...ASSIGNMENTS, { ...ASSIGNMENTS.find((item) => item.id === 'closed'), id: 'untouched', title: 'Rates of Change' }] });
window.__mmCalls = [];
const record = (type) => (...args) => {
  window.__mmCalls.push({ type, args: JSON.parse(JSON.stringify(args.map((value) => (
    value && typeof value === 'object' && value.assignment
      ? { kind: value.kind, assignmentId: value.assignment.id, questionIndex: value.questionIndex ?? null, opensResult: Boolean(value.opensResult) }
      : value ?? null
  )))) });
};

// A lesson My Math Path has a skill for, so "Practice this skill" is offered.
const TEACHES_A_SKILL = { id: 'closed', questions: [{ prompt: 'x', alignments: [{ framework: 'teks', code: 'A.5A', role: 'primary' }] }] };

const result = (id, extra = {}) => (
  <StudentAssignmentResult
    entry={screens.gradeEntryOf(id)}
    todayEntry={screens.todayEntryOf(id)}
    upNext={screens.upNextAfter(id)}
    nowValue={NOW}
    onContinue={record('continue')}
    onUpNext={record('upNext')}
    onPractice={record('practice')}
    onReviewWork={record('review')}
    onViewAllGrades={record('grades')}
    onViewAllAssignments={record('assignments')}
    onBackToHome={record('home')}
    {...extra}
  />
);

const threeWait = (_studentId, onCounts) => { onCounts({ closed: 3 }); return () => {}; };

const SCENES = {
  center: () => (
    <StudentAssignmentsCenter
      dashboard={screens.dashboard}
      gradeCenter={screens.gradeCenter}
      onNavigate={record('navigate')}
      onLogout={() => {}}
      onContinue={record('continue')}
      onOpenResult={record('openResult')}
      onPractice={record('practice')}
    />
  ),
  // Late answers wait for the teacher: nothing recorded, and a recorded grade.
  centerLateAnswers: () => (
    <StudentAssignmentsCenter
      dashboard={lateWeek.dashboard}
      gradeCenter={lateWeek.gradeCenter}
      studentId="student"
      watchLateAnswers={(_studentId, onCounts) => { onCounts({ untouched: 3, closed: 1 }); return () => {}; }}
      onNavigate={record('navigate')}
      onLogout={() => {}}
      onContinue={record('continue')}
      onOpenResult={record('openResult')}
      onPractice={record('practice')}
    />
  ),
  // Grades with the dashboard's entries: Start/Continue follows the same
  // "Today" rule as the Assignments Center.
  grades: () => (
    <StudentGradeCenter
      gradeCenter={screens.gradeCenter}
      todayByAssignment={Object.fromEntries(screens.dashboard.allEntries.map((entry) => [entry.assignment.id, entry]))}
      onNavigate={record('navigate')}
      onLogout={() => {}}
      onOpenResult={record('openResult')}
      onPractice={record('practice')}
      onStart={record('continue')}
    />
  ),
  resultWaiting: () => result('waiting-dol'),
  resultLocked: () => result('locked-practice', { origin: 'grades' }),
  resultActionable: () => result('actionable'),
  resultFinished: () => result('finished'),
  resultFinishedAlone: () => result('finished', { upNext: null }),
  resultClosed: () => result('closed', { sectionLabel: 'DOL' }),
  resultClosedReview: () => result('closed', {
    reviewPanel: <div data-test-review-panel style={{ padding: 12, border: '1px dashed var(--mm-border)' }}>Your recorded answers</div>,
  }),
  // Late answers wait for the teacher: nothing recorded, and a recorded grade.
  resultLateAnswers: () => result('closed', {
    entry: { ...screens.gradeEntryOf('closed'), displayGrade: null, statusLabel: 'Closed — not counted', exclusionText: 'Not counted — this closed with no recorded work, so it is practice only now.' },
    studentId: 'student', watchLateAnswers: threeWait,
  }),
  resultLateAnswersGraded: () => result('closed', { studentId: 'student', watchLateAnswers: threeWait }),
  resultExcused: () => result('excused'),
  // NAV-8 and NAV-9: opened from Home, a closed lesson that teaches a Path skill.
  resultClosedFromHome: () => result('closed', { origin: 'home', practiceSkillFor: { assignment: TEACHES_A_SKILL }, onPracticeSkill: record('practiceSkill') }),
  // NAV-4: a start on a paused lesson landed here.
  resultPaused: () => result('closed', { origin: 'grades', onPracticeSkill: null, notice: describeOpenNotice({ kind: 'paused' }) }),
  // Review fix 3: reached from Grades' View Results — no bounced start, only the entry says it is paused.
  resultPausedEntry: () => (
    <StudentAssignmentResult
      entry={{ ...screens.gradeEntryOf('closed'), closedByTeacher: 'paused' }}
      todayEntry={null}
      upNext={null}
      nowValue={NOW}
      onPractice={record('practice')}
      onReviewWork={record('review')}
      onViewAllGrades={record('grades')}
      onViewAllAssignments={record('assignments')}
      onBackToHome={record('home')}
      origin="grades"
    />
  ),
};

const listeners = new Set();
let current = 'center';
window.__mmScene = (name) => { current = name; window.__mmCalls = []; listeners.forEach((notify) => notify(name)); };
window.__mmScenes = Object.keys(SCENES);

class Boundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) return <div data-mm-crashed="1">CRASH: {String(this.state.error?.message || this.state.error)}</div>;
    return this.props.children;
  }
}

function Harness() {
  const [scene, setScene] = useState(current);
  useEffect(() => {
    listeners.add(setScene);
    return () => listeners.delete(setScene);
  }, []);
  const render = SCENES[scene];
  return (
    <div data-mm-scene={scene}>
      <Boundary key={scene}>{render ? render() : null}</Boundary>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<Harness />);
