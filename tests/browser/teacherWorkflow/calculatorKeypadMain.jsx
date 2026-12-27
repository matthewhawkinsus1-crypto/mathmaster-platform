/*
 * THE REAL CALCULATOR, ONE MODE AT A TIME (driven by calculatorKeypadJourneys.mjs).
 *
 *   ?mode=basic|squareRoot|scientific|graphing   the calculator by itself
 *   &scene=path                                  in the real My Math Path player, on a
 *                                                question whose own setting is that mode
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MathfieldElement } from 'mathlive';
import '../../../src/index.css';
import '../../../src/App.css';
import CalculatorPanel from '../../../src/components/CalculatorPanel.jsx';
import PathSessionPlayer from '../../../src/components/student/PathSessionPlayer.jsx';

MathfieldElement.fontsDirectory = '/node_modules/mathlive/fonts';
MathfieldElement.soundsDirectory = null;

const params = new URLSearchParams(window.location.search);
const mode = params.get('mode') || 'scientific';

const path = (
  <PathSessionPlayer
    session={{ sessionId: 'keypad-session', status: 'active', sessionKind: 'practice', requiredQuestions: 5, summary: { completedQuestions: 1 }, target: { alignmentKey: 'texas:A.5A' } }}
    questionInstance={{
      questionInstanceId: 'keypad-1', questionType: 'multipleChoice', calculatorPolicy: mode,
      prompt: 'Which expression is equivalent to $3(x + 4)$?',
      choices: [{ id: 'a', label: '$3x + 4$' }, { id: 'b', label: '$3x + 12$' }, { id: 'c', label: '$x + 12$' }],
      attemptsAllowed: 3, attemptsUsed: 0, applicableSupports: [], teksCode: 'A.10D',
    }}
    lastGradingResult={null}
    isSubmitting={false}
    studentProfile={{}}
    onSubmitAnswer={async () => null}
  />
);

createRoot(document.getElementById('root')).render(
  params.get('scene') === 'path' ? path : <CalculatorPanel policy={{ available: true, mode, source: 'questionDesign' }} />,
);
