// Drawn question figures (questionFigure.js) in the real QuestionEngine, the
// way App.jsx mounts a student's question. Driven by
// tests/browser/questionFigures.mjs.
//
//   ?q=triangle|angles|rectangle   a question of tests/platform/fixtures/questionFiguresSample.json
//                                  (the triangle is one student's Question Family version)
//   ?theme=dark                    the dark theme
//   ?print=1                       the printed worksheet's rendering of all three
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MathfieldElement } from 'mathlive';
import QuestionEngine from '../../src/QuestionEngine.jsx';
import { emptyQuestionRecord, recordQuestionAttempt } from '../../src/attemptPolicy.js';
import { getEffectiveActivityPolicy } from '../../src/platform/policies/activityPolicies.js';
import { compileAuthoringIntentV5 } from '../../src/platform/contract/authoringIntentV5.js';
import { generatePathInstance } from '../../functions/shared/pathQuestionGeneration.mjs';
import { printableVisualsFromResolvedQuestion } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { renderWorksheetVisual } from '../../src/platform/resources/assignmentWorksheetVisuals.js';
import sample from '../platform/fixtures/questionFiguresSample.json';
import '../../src/index.css';
import '../../src/App.css';

MathfieldElement.fontsDirectory = '/node_modules/mathlive/fonts';
MathfieldElement.soundsDirectory = null;

const params = new URLSearchParams(window.location.search);
if (params.get('theme') === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
const ids = { triangle: 'figures-q01', angles: 'figures-q02', rectangle: 'figures-q03' };
const compiled = compileAuthoringIntentV5(sample).package.sections.flatMap((section) => section.questions);
// One student's version of the family question, as the generator issues it
// (the family opt-in removed, so the engine shows this version as is).
const resolve = (question) => {
  if (!question.generator) return question;
  const issued = { ...generatePathInstance(question, 'student-a').question };
  delete issued.questionFamily;
  return issued;
};
const question = resolve(compiled.find((entry) => entry.questionId === (ids[params.get('q')] || ids.triangle)));
const policy = getEffectiveActivityPolicy('practice', null);

function Harness() {
  const [record, setRecord] = useState(emptyQuestionRecord);
  const onGrade = async (isCorrect, details, parts, supportUsage, responseKey) => {
    const outcome = recordQuestionAttempt({ record, isCorrect, questionDetails: details, parts, supportUsage, responseKey, maximumAttempts: 3 });
    setRecord(outcome.record);
    return outcome.result;
  };
  return (
    // A screen-high column, as the assignment shell gives a phone's question
    // stage: the question's work area takes a definite height from it.
    <div className="mathmaster-assignment-screen" style={{ height: '100dvh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', padding: 12, background: 'var(--mm-bg, var(--mm-surface))' }}>
      <main className="mathmaster-question-stage" style={{ flex: '1 1 auto', minHeight: 0, width: '100%', maxWidth: 1120, margin: '0 auto', background: 'var(--mm-surface)', borderRadius: 12, padding: 10, boxSizing: 'border-box' }}>
        <QuestionEngine
          question={question}
          questionRecord={record}
          maximumAttempts={3}
          activityRole="practice"
          activityPolicy={policy}
          generationKey="question-figures|student-a|0|variant:0"
          draftKey={`question-figures-${params.get('q')}`}
          assignmentId="question-figures"
          executionScope="student"
          onGrade={onGrade}
        />
      </main>
    </div>
  );
}

function PrintPreview() {
  const ref = React.useRef(null);
  React.useEffect(() => {
    compiled.map(resolve).forEach((entry) => {
      printableVisualsFromResolvedQuestion(entry).forEach((visual) => {
        const node = renderWorksheetVisual(visual);
        if (node) ref.current.appendChild(node);
      });
    });
  }, []);
  return <div ref={ref} data-print-preview="" style={{ width: 640, margin: '0 auto', background: '#fff', color: '#000', padding: 20 }} />;
}

createRoot(document.getElementById('root')).render(params.get('print') === '1' ? <PrintPreview /> : <Harness />);
