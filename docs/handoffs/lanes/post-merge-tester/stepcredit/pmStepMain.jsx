// The real question screen, keeping the question record the way the app does, so the
// credit each step earns can be read. Copied into tests/browser/ of a throwaway checkout.
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import QuestionEngine from '../../src/QuestionEngine.jsx';
import { emptyQuestionRecord, recordQuestionStep } from '../../functions/shared/attemptPolicy.mjs';
import '../../src/index.css';
import '../../src/App.css';

const equation = new URLSearchParams(window.location.search).get('eq') || '2x + 5 = 13';
const question = { questionId: 'pm-step', type: 'stepAlgebra', prompt: 'Solve for x.', equation, solveFor: 'x' };
const sent = [];
const plain = (value) => JSON.parse(JSON.stringify(value, (key, item) => (typeof item === 'function' ? undefined : item)));
let latest = emptyQuestionRecord();

function Harness() {
  const [record, setRecord] = useState(latest);
  const save = (payload) => {
    latest = recordQuestionStep({ record: latest, ...payload, maximumAttempts: 3 }).record;
    sent.push(plain({ payload, credit: latest.partialCredit, tries: latest.attemptCount }));
    setRecord(latest);
    return latest;
  };
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <QuestionEngine question={question} questionRecord={record} generationKey={`pm|${equation}`}
        onStepGrade={save} onGrade={(payload) => { sent.push(plain({ final: payload })); return null; }} studentProfile={{}} activityRole="classwork"
        maximumAttempts={3} draftKey={`pm-step-${equation}`} assignmentId="pm-step" executionScope="student" />
    </div>
  );
}
window.__pm = { sent: () => sent, record: () => plain(latest) };
window.localStorage.clear();
createRoot(document.getElementById('root')).render(<Harness />);
