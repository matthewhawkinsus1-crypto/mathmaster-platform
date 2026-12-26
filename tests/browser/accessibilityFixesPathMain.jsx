/*
 * My Math Path's session player as a student meets it, one try gone wrong:
 * the page accessibilityFixes/cases/math-path.mjs reads for the fault "the result of a
 * try is under the button that asked for it". Synthetic question, no server.
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import '../../src/App.css';
import PathSessionPlayer from '../../src/components/student/PathSessionPlayer.jsx';

const session = {
  sessionId: 'review-probe', status: 'active', sessionKind: 'practice', requiredQuestions: 5,
  summary: { completedQuestions: 1 }, target: { alignmentKey: 'texas:A.10D' },
};
const questionInstance = {
  questionInstanceId: 'review-probe-1', questionType: 'multipleChoice', prompt: 'Which expression is equivalent to $3(x + 4)$?',
  choices: [{ id: 'a', label: '$3x + 4$' }, { id: 'b', label: '$3x + 12$' }, { id: 'c', label: '$x + 12$' }, { id: 'd', label: '$3x + 7$' }],
  attemptsAllowed: 3, attemptsUsed: 0, applicableSupports: new URLSearchParams(window.location.search).getAll('support'), teksCode: 'A.10D',
};

function Probe() {
  const [grading, setGrading] = React.useState(null);
  return (
    <PathSessionPlayer
      session={session}
      questionInstance={questionInstance}
      lastGradingResult={grading}
      isSubmitting={false}
      studentProfile={{}}
      onSubmitAnswer={async () => { setGrading({ isCorrect: false, questionFinalized: false, attemptNumber: 1, attemptsRemaining: 2 }); return null; }}
    />
  );
}

createRoot(document.getElementById('root')).render(<Probe />);
