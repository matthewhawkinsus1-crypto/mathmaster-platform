// ONE PLANE SPACE ITEM, mounted through the real QuestionEngine the way
// App.jsx mounts a student's question, in a dev server whose build constant
// has the Plane Space switch ON (tests/browser/planeSpaceOn.vite.config.mjs).
// Driven by tests/browser/planeSpace.mjs.
//
//   ?item=onePoint|throughPoint|noSolutionNoParallel|sharedLine|turn   which item (default onePoint)
//   ?next=1   the question has a next one, as in an assignment: the app's own Next button is drawn when it closes
//   ?lesson=<questionId>   that question of the real lesson "3×3 Systems: Planes & Elimination"
//                     (docs/assignments), imported the way a teacher's paste is, with its own role
//   ?role=<role>      the activity role (default practice)
//   ?view=teacher     the teacher's preview of the item, as before assigning
//   ?theme=dark       the dark theme
//   ?contrast=high    the high-contrast support
//   ?shell=app        the assignment's own bars around the question, as
//                     src/app/student/assignmentWorkspaceView.jsx draws them:
//                     its header, its sticky navigator (section tabs and the
//                     question numbers) and its stage, with the app's own
//                     style sheet. The page scrolls, as the app's does.
//
// Every graded submission lands in window.__mmGraded.
import React from 'react';
import { MathfieldElement } from 'mathlive';
import { createRoot } from 'react-dom/client';
import QuestionEngine from '../../src/QuestionEngine.jsx';
import { ASSIGNMENT_NAV_HEIGHT_VAR, stickyHeightRef } from '../../src/platform/layout/stickyHeightRef.js';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import day1Lesson from '../../docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json';
import '../../src/index.css';
import '../../src/App.css';

MathfieldElement.fontsDirectory = '/node_modules/mathlive/fonts';
MathfieldElement.soundsDirectory = null;

const params = new URLSearchParams(window.location.search);
const item = params.get('item') || 'onePoint';
const lessonQuestion = params.get('lesson')
  ? parseAssignmentBlueprintText(JSON.stringify(day1Lesson)).questions.find((entry) => entry.questionId === params.get('lesson'))
  : null;
const role = lessonQuestion?.activityRole || params.get('role') || 'practice';
if (params.get('theme') === 'dark') document.documentElement.setAttribute('data-theme', 'dark');

const FLOORS = [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]];
const build = (goal, prompt, extra = {}) => ({
  questionId: `planes-${goal}`, type: 'planeSpace', toolId: 'planeSpace', mode: 'build', goal, prompt, startPlanes: FLOORS, ...extra,
});
const ITEMS = {
  onePoint: build('onePoint', 'These three planes never meet. Build a system with exactly one solution: tilt the planes until all three meet in exactly one point.'),
  throughPoint: build('throughPoint', 'Build three planes that all pass through the point (2, 1, 3), and meet only there.', { throughPoint: [2, 1, 3] }),
  noSolutionNoParallel: build('noSolutionNoParallel', 'Build a system with no solution in which no two planes are parallel.'),
  sharedLine: build('sharedLine', 'Build a system with infinitely many solutions: three different planes that share one line.'),
  turn: {
    questionId: 'planes-turn', type: 'planeSpace', toolId: 'planeSpace', mode: 'turn',
    prompt: 'Turn the planes, one move at a time, until each equation names one letter alone.',
    // Named, as a stored question holds them (the build items above use a list, which is read the same).
    system: { A: [1, 1, 1, 6], B: [2, -1, 1, 3], C: [1, 2, -1, 2] },
  },
};
const question = lessonQuestion || ITEMS[item] || ITEMS.onePoint;
window.__mmQuestion = JSON.parse(JSON.stringify(question));

window.__mmGraded = [];

const engine = (
  <QuestionEngine
    question={question}
    questionRecord={{ status: 'unattempted', attemptCount: 0 }}
    generationKey={`planes|${item}|${role}`}
    activityRole={role}
    maximumAttempts={3}
    assignmentId="assignment-plane-space"
    assignmentCalculatorMode={null}
    executionScope={params.get('view') === 'teacher' ? 'teacherPreview' : 'student'}
    onNextQuestion={params.get('next') ? () => { window.__mmNext = (window.__mmNext || 0) + 1; } : null}
    studentProfile={{}}
    onGrade={async (isCorrect, details, parts, supportUsage, responseKey, facts) => {
      window.__mmGraded.push({ isCorrect, details: JSON.parse(JSON.stringify(details ?? null)), parts: JSON.parse(JSON.stringify(parts ?? null)), supportUsage: JSON.parse(JSON.stringify(supportUsage ?? null)), responseKey: responseKey ?? null, toolResponse: JSON.parse(JSON.stringify(facts?.toolResponse ?? null)) });
      return { isCorrect, status: isCorrect ? 'correct' : 'attempted', attemptCount: 1, remainingAttempts: 2 };
    }}
  />
);
const contrast = params.get('contrast') === 'high' ? ' mathmaster-support-high-contrast' : '';

// The assignment's own bars (assignmentWorkspaceView.jsx): the same elements, class names and
// inline styles, with made-up words in them. The lesson's sections are 2, 3, 6 and 2 questions.
function AppShell() {
  const sections = ['Warm-Up', 'Classwork', 'Practice', 'Exit Ticket'];
  return (
    <div className={`mathmaster-assignment-screen${contrast}`} data-plane-space-harness={`${item}|${role}|app`} style={{ backgroundColor: 'var(--mm-page-bg)', minHeight: '100vh', padding: '20px', fontFamily: '"Segoe UI", sans-serif' }}>
      <div className="mathmaster-assignment-shell" style={{ maxWidth: '1120px', margin: '0 auto' }}>
        <header className="mathmaster-assignment-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--mm-surface)', padding: '18px 24px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', marginBottom: '22px', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'left', flex: '1 1 390px' }}>
            <h1 style={{ margin: 0, fontSize: 'calc(22 * var(--mm-px))' }}>3×3 Systems: Planes and Elimination</h1>
            <div style={{ color: 'var(--mm-text-muted)' }}>Algebra II · Period 3</div>
          </div>
        </header>
        <nav ref={stickyHeightRef(ASSIGNMENT_NAV_HEIGHT_VAR)} className="mathmaster-assignment-unified-nav" aria-label="Assignment navigation">
          <div className="mathmaster-assignment-unified-top">
            <button type="button" className="mathmaster-unified-nav-back" aria-label="Back to my assignments">←</button>
            <div className="mathmaster-section-tabs" role="group" aria-label="Assignment sections">
              {sections.map((label) => (
                <button key={label} type="button" className={`mathmaster-section-tab${label === 'Classwork' ? ' is-active' : ''}`}>
                  <span className="mathmaster-section-tab-copy"><span className="mathmaster-section-tab-label">{label}</span></span>
                </button>
              ))}
            </div>
          </div>
          <div className="mathmaster-assignment-unified-bottom">
            <div className="mathmaster-question-number-strip" role="group" aria-label="Classwork questions">
              {[1, 2, 3].map((number) => <button key={number} type="button" className={`mathmaster-question-number is-unattempted${number === 1 ? ' is-current' : ''}`}>{number}</button>)}
            </div>
            <div className="mathmaster-unified-question-controls"><button type="button" className="mathmaster-unified-next">Next →</button></div>
          </div>
        </nav>
        <main className="mathmaster-question-stage" style={{ background: 'var(--mm-surface)', borderRadius: '12px', padding: '10px', minHeight: '500px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          {engine}
        </main>
      </div>
    </div>
  );
}

function Harness() {
  if (params.get('shell') === 'app') return <AppShell />;
  return (
    <div className={`app-container mathmaster-assignment-screen${contrast}`} data-plane-space-harness={`${item}|${role}`} style={{ height: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <main className="mathmaster-question-stage" style={{ flex: '1 1 0' }}>
        {engine}
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<Harness />);
