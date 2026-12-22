// ONE PLANE SPACE ITEM, mounted through the real QuestionEngine the way
// App.jsx mounts a student's question, in a dev server whose build constant
// has the Plane Space switch ON (tests/browser/planeSpaceOn.vite.config.mjs).
// Driven by tests/browser/planeSpace.mjs.
//
//   ?item=onePoint|throughPoint|noSolutionNoParallel|sharedLine|turn   which item (default onePoint)
//   ?role=<role>      the activity role (default practice)
//   ?theme=dark       the dark theme
//   ?contrast=high    the high-contrast support
//
// Every graded submission lands in window.__mmGraded.
import React from 'react';
import { MathfieldElement } from 'mathlive';
import { createRoot } from 'react-dom/client';
import QuestionEngine from '../../src/QuestionEngine.jsx';
import '../../src/index.css';
import '../../src/App.css';

MathfieldElement.fontsDirectory = '/node_modules/mathlive/fonts';
MathfieldElement.soundsDirectory = null;

const params = new URLSearchParams(window.location.search);
const item = params.get('item') || 'onePoint';
const role = params.get('role') || 'practice';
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
    system: [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]],
  },
};
const question = ITEMS[item] || ITEMS.onePoint;

window.__mmGraded = [];

function Harness() {
  return (
    <div className={`app-container mathmaster-assignment-screen${params.get('contrast') === 'high' ? ' mathmaster-support-high-contrast' : ''}`} data-plane-space-harness={`${item}|${role}`} style={{ height: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <main className="mathmaster-question-stage" style={{ flex: '1 1 0' }}>
        <QuestionEngine
          question={question}
          questionRecord={{ status: 'unattempted', attemptCount: 0 }}
          generationKey={`planes|${item}|${role}`}
          activityRole={role}
          maximumAttempts={3}
          assignmentId="assignment-plane-space"
          assignmentCalculatorMode={null}
          executionScope="student"
          studentProfile={{}}
          onGrade={async (isCorrect, details, parts, supportUsage) => {
            window.__mmGraded.push({ isCorrect, details: JSON.parse(JSON.stringify(details ?? null)), parts: JSON.parse(JSON.stringify(parts ?? null)), supportUsage: JSON.parse(JSON.stringify(supportUsage ?? null)) });
            return { isCorrect, status: isCorrect ? 'correct' : 'attempted', attemptCount: 1, remainingAttempts: 2 };
          }}
        />
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<Harness />);
