/*
 * The page pathMarkedChoiceJourneys.mjs drives: the real My Math Path player on
 * a made-up question, with the server's answer given here. `?parts=2` adds a
 * number box, so the server's word is one for each box. `?send=fails` drops the
 * second send, as a lost connection does. `?keep=1` keeps what is chosen on
 * the device, as a student's own session does.
 */
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../../src/index.css';
import '../../../src/App.css';
import PathSessionPlayer from '../../../src/components/student/PathSessionPlayer.jsx';

const params = new URLSearchParams(window.location.search);
if (params.get('theme') === 'dark') document.documentElement.dataset.theme = 'dark';
const twoParts = params.get('parts') === '2';
const KEY = { pick: 'b', check: '5' };
const question = {
  questionInstanceId: 'marked-choice', questionType: 'multiPart', activityRole: 'practice', attemptsAllowed: 2, attemptsUsed: 0, applicableSupports: [],
  prompt: 'Which value of $x$ makes $x + 3 = 5$ true?',
  responseFields: [
    { id: 'pick', label: 'Choose one', inputProfile: 'choice', choices: [{ id: 'a', label: '$x = 8$' }, { id: 'b', label: '$x = 2$' }, { id: 'c', label: '$x = 3$' }] },
    ...(twoParts ? [{ id: 'check', label: 'Put your value in. What is $x + 3$?', inputProfile: 'number' }] : []),
  ],
};

function Session() {
  const [sends, setSends] = useState(0);
  const [grading, setGrading] = useState(null);
  const send = async ({ responses }) => {
    setSends(sends + 1);
    if (params.get('send') === 'fails' && sends > 0) return;
    const parts = question.responseFields.map(({ id }) => ({ id, isCorrect: String(responses[id]) === KEY[id] }));
    const attemptNumber = sends + 1;
    const isCorrect = parts.every((part) => part.isCorrect);
    setGrading({ isCorrect, score: isCorrect ? 1 : 0, parts, attemptNumber, attemptsRemaining: 2 - attemptNumber, questionFinalized: isCorrect || attemptNumber === 2 });
  };
  const closed = Boolean(grading?.questionFinalized);
  return (
    <PathSessionPlayer
      keepAnswers={params.get('keep') === '1'}
      session={{ sessionId: 'marked-choice', status: 'active', sessionKind: 'practice', requiredQuestions: 5, summary: { completedQuestions: 1 }, target: { alignmentKey: 'texas:A.5A' } }}
      questionInstance={{ ...question, attemptsUsed: sends }}
      lastGradingResult={grading}
      lastFeedback={grading ? { message: grading.isCorrect ? 'Correct.' : closed ? 'Not this time. Read how it works below.' : 'Not yet. Try again.' } : null}
      solutionReview={closed ? { headline: 'Undo the 3.', reasoning: ['Subtract 3 from both sides.'], answerSummary: 'The answer is $x = 2$.' } : null}
      isSubmitting={false}
      studentProfile={{}}
      onSubmitAnswer={send}
      onContinue={closed ? () => {} : null}
    />
  );
}

createRoot(document.getElementById('root')).render(<Session />);
