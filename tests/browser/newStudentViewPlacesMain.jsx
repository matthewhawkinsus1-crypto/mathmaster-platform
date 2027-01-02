// A MY PATH SESSION IN THE NEW FRAME, for tests/browser/newStudentViewPlaces.mjs.
//
// The teacher-workflow harness has no question bank, so a session cannot be
// started there. This draws the real PathSessionPlayer, through the real
// placeScreen and inside the real frame, on made-up questions. What is graded
// and what is saved is not this page's: `window.__places` records what the
// session hands on.
//
//   ?kind=tool      a question drawn by the app's own question engine
//   ?kind=generic   one drawn by the session's own renderer
//   ?course=grade6  the student's course, for the calculator rule
//   ?today=1        today's view of the same session, to compare
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MathfieldElement } from 'mathlive';
import '../../src/index.css';
import '../../src/App.css';
import PathSessionPlayer from '../../src/components/student/PathSessionPlayer.jsx';
import { StudentFrameBoundary, StudentFrameSlot, studentViewOptedIn } from '../../src/app/student/next/studentFrameSlot.js';
import { StudentQuestionSlot } from '../../src/app/student/next/studentQuestionSlot.js';
import { placeScreen } from '../../src/app/student/next/studentPlaceSlot.js';
import { CourseRuleContext } from '../../src/platform/policies/courseRuleContext.js';
import { COURSE_CALCULATOR_RULE } from '../../src/platform/policies/courseCalculatorSwitch.js';
import { installMathMasterTheme } from '../../src/theme/mathMasterTheme.js';
import { observeThenPublish } from '../../src/platform/layout/publishAfterResize.js';

MathfieldElement.fontsDirectory = '/node_modules/mathlive/fonts';
// The build defines this from courseCalculatorSwitch.js; the harness does not.
globalThis.__COURSE_CALCULATOR_RULE__ = COURSE_CALCULATOR_RULE;
installMathMasterTheme();
const params = new URLSearchParams(window.location.search);
const kind = params.get('kind') || 'tool';
window.__places = { left: 0, sent: [], went: [] };

studentViewOptedIn('harness-student', { search: params.get('today') ? '?classic=1' : '?studentView=new' });
const session = { sessionId: 's', sessionKind: 'practice', requiredQuestions: 5, summary: { completedQuestions: 1 }, target: { alignmentKey: 'texas:A.5A' } };
const common = { questionInstanceId: `q-${kind}`, teksCode: 'A.5A', activityRole: 'practice', attemptsAllowed: 3, attemptCount: 0 };
const questionInstance = kind === 'generic'
  ? { ...common, prompt: 'Solve 3x + 4 = 19 for x.', responseFields: [{ id: 'answer', label: 'x', inputProfile: 'number' }] }
  : { ...common, canonicalQuestion: { id: 'c', questionId: 'c', type: 'multiAnswer', prompt: 'Solve for x. $2x-5=-3$', answerFields: [{ id: 'x', label: 'x', answer: '1', inputProfile: 'number' }] } };

const Session = (props) => <PathSessionPlayer {...props} />;
const Place = placeScreen(Session, 'path', { StudentFrameBoundary, StudentQuestionSlot });
const frame = {
  activeView: 'dashboard',
  routes: { studentDashboardMode: 'mathPath', assignmentResultRoute: null, activeTestCycleOrigin: null, navigateStudent: (level) => window.__places.went.push(level), openStudentOriginLevel: (level) => window.__places.went.push(level) },
  observeThenPublish,
  pathFor: () => '/',
};
const screen = (
  <div data-authenticated-student-shell="student">
    <Place
      session={session}
      questionInstance={questionInstance}
      studentProfile={{}}
      onSubmitAnswer={async (...args) => { window.__places.sent.push(JSON.parse(JSON.stringify(args))); }}
      onExit={() => { window.__places.left += 1; }}
    />
  </div>
);
createRoot(document.getElementById('root')).render(
  <CourseRuleContext.Provider value={params.get('course') || 'algebra1'}>
    {params.get('today') ? screen : <StudentFrameSlot frame={frame}>{screen}</StudentFrameSlot>}
  </CourseRuleContext.Provider>,
);
