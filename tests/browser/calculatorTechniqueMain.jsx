// ONE CALCULATOR TECHNIQUE ITEM (G1, solve by graphing each side), mounted
// through the real QuestionEngine the way App.jsx mounts a student's question,
// in a dev server whose build constant has the technique switch ON
// (tests/browser/calculatorTechniqueOn.vite.config.mjs). Driven by
// tests/browser/calculatorTechnique.mjs.
//
//   ?mode=learn|show   the item's mode (default learn)
//   ?role=<role>       the activity role (default practice)
//   ?course=<course>   the class's course for the no-calculator rule (default algebra1)
//   ?ctx=sat           an assessment context
//   ?item=mc           an ordinary multiple-choice item (G9, test the answer choices: evidence only)
//
// Every graded submission lands in window.__mmGraded.
import React from 'react';
import { MathfieldElement } from 'mathlive';
import { createRoot } from 'react-dom/client';
import QuestionEngine from '../../src/QuestionEngine.jsx';
import { CourseRuleContext } from '../../src/platform/policies/courseRuleContext.js';
import '../../src/index.css';
import '../../src/App.css';

MathfieldElement.fontsDirectory = '/node_modules/mathlive/fonts';
MathfieldElement.soundsDirectory = null;

const params = new URLSearchParams(window.location.search);
const mode = params.get('mode') || 'learn';
const role = params.get('role') || 'practice';
const course = params.get('course') || 'algebra1';

let question = {
  questionId: 'technique-g1',
  type: 'calculatorTechnique',
  toolId: 'calculatorTechnique',
  calculatorPolicy: 'graphing',
  prompt: 'A phone plan charges $15 a month plus $0.40 for each GB of data. One month the bill was $55. Solve 0.4x + 15 = 55 to find how many GB were used.',
  calculatorTechnique: { id: 'solveByGraphingEachSide', mode, equation: '0.4x + 15 = 55', units: 'GB' },
};

// G9: an ordinary multiple-choice STAAR review item with a graphing calculator.
const MC_ITEM = {
  questionId: 'staar-mc-1',
  type: 'multiAnswer',
  calculatorPolicy: 'graphing',
  prompt: 'Which value of x makes 3x + 2 = 14 true?',
  answerFields: [{ id: 'x', label: 'x', type: 'choice', inputProfile: 'choice', options: ['2', '4', '6', '8'], answer: '4' }],
};
if (params.get('item') === 'mc') question = MC_ITEM;

window.__mmGraded = [];

function Harness() {
  return (
    <CourseRuleContext.Provider value={course}>
      {/* A definite height for the stage, as the assignment shell gives it (App.css): without one a phone's
          question has no work area to scroll in. */}
      <div className="app-container mathmaster-assignment-screen" data-technique-harness={`${mode}|${role}|${course}`} style={{ height: '100dvh', display: 'flex', flexDirection: 'column' }}>
        <main className="mathmaster-question-stage" style={{ flex: '1 1 0' }}>
          <QuestionEngine
            question={question}
            questionRecord={{ status: 'unattempted', attemptCount: 0 }}
            generationKey={`technique|${mode}|${role}|${course}`}
            activityRole={role}
            maximumAttempts={3}
            assignmentId="assignment-calculator-technique"
            assignmentCalculatorMode={null}
            assessmentContext={params.get('ctx') || null}
            executionScope="student"
            studentProfile={{}}
            onGrade={async (isCorrect, details, parts, supportUsage) => {
              window.__mmGraded.push({ isCorrect, details: JSON.parse(JSON.stringify(details ?? null)), parts: JSON.parse(JSON.stringify(parts ?? null)), supportUsage: JSON.parse(JSON.stringify(supportUsage ?? null)) });
              return { isCorrect, status: isCorrect ? 'correct' : 'attempted', attemptCount: 1, remainingAttempts: 2 };
            }}
          />
        </main>
      </div>
    </CourseRuleContext.Provider>
  );
}

createRoot(document.getElementById('root')).render(<Harness />);
