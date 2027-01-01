// ONE QUESTION OF A MY MATH PATH SESSION, for tests/browser/keypadShortPhone.mjs.
//
// The real PathSessionPlayer on a made-up question: ?tool=<registry tool>&spec=<JSON over the Lab's sample>&run=<n>.
// Its header is above the question, so on a phone the page scrolls and the question scrolls inside it. No StrictMode,
// so the dev server and a built copy run each effect once, as a student's does. Nothing is graded or saved.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MathfieldElement } from 'mathlive';
import '../../src/index.css';
import '../../src/App.css';
import { SAMPLE_SPECS } from '../../src/dev/MathToolsLab.jsx';
import PathSessionPlayer from '../../src/components/student/PathSessionPlayer.jsx';
import { CourseRuleContext } from '../../src/platform/policies/courseRuleContext.js';
import { COURSE_CALCULATOR_RULE } from '../../src/platform/policies/courseCalculatorSwitch.js';
import { installMathMasterTheme } from '../../src/theme/mathMasterTheme.js';

MathfieldElement.fontsDirectory = '/node_modules/mathlive/fonts';
// The build defines this from courseCalculatorSwitch.js; the harness does not.
globalThis.__COURSE_CALCULATOR_RULE__ = COURSE_CALCULATOR_RULE;
installMathMasterTheme();
const params = new URLSearchParams(window.location.search);
const tool = params.get('tool');
const session = { sessionId: 's', sessionKind: 'practice', requiredQuestions: 5, summary: { completedQuestions: 1 }, target: { alignmentKey: 'texas:A.5A' } };
const questionInstance = {
  questionInstanceId: `q-${params.get('run')}`, teksCode: 'A.5A', activityRole: 'practice', attemptsAllowed: 3, attemptCount: 0,
  canonicalQuestion: { id: 'c', questionId: 'c', type: tool, prompt: `Complete the ${tool} activity.`, ...SAMPLE_SPECS[tool], ...JSON.parse(params.get('spec') || '{}') },
};
createRoot(document.getElementById('root')).render(
  <CourseRuleContext.Provider value="algebra1">
    <div data-authenticated-student-shell="student">
      <PathSessionPlayer session={session} questionInstance={questionInstance} studentProfile={{}} onSubmitAnswer={async () => {}} onExit={() => {}} />
    </div>
  </CourseRuleContext.Provider>,
);
