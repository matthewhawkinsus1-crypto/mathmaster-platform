// The page of ownNumbersKeepAnswer.mjs: the real QuestionEngine on a question that gives each student their own
// numbers, with the app's own two functions around it (App.jsx handleFamilyDelivery, assignmentWorkspaceView.jsx):
// the question shown is recorded when it is reported, and `familyContext` is read on each render.
import React from 'react';
import { MathfieldElement } from 'mathlive';
import { createRoot } from 'react-dom/client';
import QuestionEngine from '../../src/QuestionEngine.jsx';
import { buildStudentFamilyContext } from '../../src/platform/generation/familyDelivery.js';
import { writeLocalDeliveryPin } from '../../src/platform/generation/familyDeliveryPins.js';
import '../../src/index.css';
import '../../src/App.css';

MathfieldElement.fontsDirectory = '/node_modules/mathlive/fonts';
MathfieldElement.soundsDirectory = null;

// ?plain: the same words in every problem, so that a new one can be told from the last by nothing it says.
// ?other: other numbers.
const asked = new URLSearchParams(window.location.search);
const plain = asked.has('plain');
const other = asked.has('other');
const ownNumbers = {
  questionId: 'own-numbers', activityRole: 'practice', type: 'multiAnswer', prompt: 'For what x is {{m}}x > {{t}}? Write an inequality.',
  generator: { parameters: { m: { type: 'int', min: 3, max: 6 }, h: { type: 'int', min: 3, max: other ? 5 : 9 } }, derived: { t: 'm*h' } },
  questionFamily: { scope: 'assignment' }, answerFields: [{ id: 'w', label: 'Answer', answer: 'x > {{h}}', inputProfile: 'inequality' }],
  hints: ['Divide both sides by the number beside x.'], calculatorPolicy: 'scientific', referenceSheet: 'staarAlgebra1',
};
const firstQuestion = plain ? { questionId: 'plain', activityRole: 'practice', type: 'multiAnswer', prompt: 'For what x is 3x > 12? Write an inequality.', answerFields: [{ id: 'w', label: 'Answer', answer: 'x > 4', inputProfile: 'inequality' }] } : ownNumbers;
const assignment = { id: 'own-numbers-lesson', schemaVersion: 5, sections: [{ id: 'pr', role: 'practice', questions: [firstQuestion] }] };
const kept = new Map();
const store = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, String(value)), removeItem: (key) => kept.delete(key) };
const studentId = other ? 'made-up-student-1' : 'made-up-student';
window.__deliveries = 0;

const Page = () => {
  const [, render] = React.useReducer((count) => count + 1, 0);
  const [question, setQuestion] = React.useState(firstQuestion);
  const [variantIndex, setVariant] = React.useState(0);
  window.__renderAgain = render;
  window.__newProblem = () => setVariant((now) => now + 1);
  window.__teacherEdits = () => setQuestion((now) => ({ ...now, prompt: `${now.prompt} Use the sign > or <.` }));
  const record = { variantIndex };
  const familyContext = buildStudentFamilyContext({ assignment, question, storageIndex: 0, studentId, classId: 'made-up-class', record, store });
  window.__versionNoted = Boolean(familyContext?.pin);
  return (
    <QuestionEngine
      question={question}
      questionRecord={record}
      generationKey={`${assignment.id}|${studentId}|0|variant:${variantIndex}`}
      familyContext={familyContext}
      onFamilyDelivery={(delivery, rendered) => { window.__deliveries += 1; window.__wrapped = delivery?.wrapped === true; writeLocalDeliveryPin({ studentId, delivery, store, devicePinDropped: Boolean(rendered?.familyPinNotice) }); }}
      onGrade={() => null}
      onStepGrade={() => {}}
      studentProfile={{}}
      activityRole="practice"
      maximumAttempts={3}
      draftKey={`mathmaster:draft:own-numbers:${variantIndex}`}
      assignmentId={assignment.id}
      executionScope="student"
    />
  );
};
createRoot(document.getElementById('root')).render(<main style={{ maxWidth: 1000, margin: 'auto', padding: 12 }}><Page /></main>);
