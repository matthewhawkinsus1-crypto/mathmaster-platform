/*
 * THE RELATION WORKSPACE'S SQUARE ROOT, IN A REAL BROWSER (lane relation-square-root).
 *
 * The real QuestionEngine and the real Step Algebra relation workspace, no
 * Firebase. One question per page, chosen by ?q=:
 *   plain        b^2 = 64                 (control: the square is plain text)
 *   latexSource  b^{2} = 64               (the question's equation carries LaTeX braces)
 *   parenBase    (b)^{2} = 64
 *   pythagorean  6^2 + b^2 = 10^2         (plain; a student may rewrite a side by typing)
 *   shifted      (x+1)^{2} = 9
 * window.__mmSquare is read-only: what was submitted.
 */
import React, { useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import QuestionEngine from '../../src/QuestionEngine.jsx';
import { buildQuestionDraftKey } from '../../src/questionDraftStorage.js';
import { MathfieldElement } from 'mathlive';
import '../../src/index.css';
import '../../src/App.css';

MathfieldElement.fontsDirectory = '/node_modules/mathlive/fonts';

const params = new URLSearchParams(window.location.search);
const base = { type: 'stepAlgebra', prompt: 'Solve the equation.' };
const QUESTIONS = {
  plain: { ...base, questionId: 'sq-plain', equation: 'b^2 = 64', solveFor: 'b', answer: 'b = 8 OR b = -8' },
  latexSource: { ...base, questionId: 'sq-latex', equation: 'b^{2} = 64', solveFor: 'b', answer: 'b = 8 OR b = -8' },
  parenBase: { ...base, questionId: 'sq-paren', equation: '(b)^{2} = 64', solveFor: 'b', answer: 'b = 8 OR b = -8' },
  pythagorean: { ...base, questionId: 'sq-pyth', equation: '6^2 + b^2 = 10^2', solveFor: 'b', answer: 'b = 8 OR b = -8' },
  shifted: { ...base, questionId: 'sq-shift', equation: '(x+1)^{2} = 9', solveFor: 'x', answer: 'x = 2 OR x = -4' },
};
const QUESTION = QUESTIONS[params.get('q') || 'plain'] || QUESTIONS.plain;
const calls = [];

function Harness() {
  const draftKey = useMemo(() => buildQuestionDraftKey({ studentId: `sq-${params.get('run') || 'a'}`, assignmentId: 'sq', questionIndex: 0, variantIndex: 0, sessionMode: 'graded' }), []);
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <QuestionEngine
        question={QUESTION}
        questionRecord={null}
        generationKey={`sq|${QUESTION.questionId}`}
        onGrade={(result) => { calls.push(result?.isCorrect ?? null); return null; }}
        onStepGrade={() => {}}
        studentProfile={{}}
        activityRole="practice"
        maximumAttempts={3}
        draftKey={draftKey}
        assignmentId="sq"
        executionScope="student"
        onResponseStateChange={() => {}}
      />
    </div>
  );
}
window.__mmSquare = { calls: () => [...calls], clearStorage: () => { window.localStorage.clear(); return true; } };
createRoot(document.getElementById('root')).render(<Harness />);
