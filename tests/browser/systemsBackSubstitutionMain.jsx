/*
 * A SYSTEM WHOSE BACK-SUBSTITUTION ENDS ON A NEGATIVE FRACTION, IN A REAL
 * BROWSER, THROUGH THE REAL QUESTION ENGINE.
 *
 *   x − 5y = 0
 *   −3x − y = 20          solution (−25/4, −5/4)
 *
 * An exit ticket (DOL) delivered this system from the Honors substitution
 * lesson's `systems.algebraic2x2` fraction slot. The student isolated x,
 * substituted, solved y = −5/4, back-substituted, and reached x = −25/4 — and
 * the step never completed, so Verify never opened and the question could not
 * be finished. The driver (systemsBackSubstitution.mjs) works it with the
 * workspace's own controls and requires Verify and Submit.
 *
 * The question is the one the family builds for this instance (the same
 * fields, the same exact key), mounted the way App.jsx mounts a DOL question:
 * hints withheld, one attempt, in Student View or Teacher Preview.
 *
 *   ?scope=student|teacherPreview&q=<index>
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MathfieldElement } from 'mathlive';
import QuestionEngine from '../../src/QuestionEngine.jsx';
import { buildQuestionDraftKey } from '../../src/questionDraftStorage.js';
import { SYSTEMS_BACK_SUBSTITUTION_QUESTIONS } from './systemsBackSubstitutionQuestions.mjs';
import '../../src/index.css';
import '../../src/App.css';

MathfieldElement.fontsDirectory = '/node_modules/mathlive/fonts';
MathfieldElement.soundsDirectory = null;

const ASSIGNMENT = 'systems-back-substitution';
const SCOPES = {
  student: { studentId: 'back-sub-student', sessionMode: 'graded', executionScope: 'student', keySuffix: 'open' },
  teacherPreview: { studentId: 'teacher-preview', sessionMode: 'preview', executionScope: 'teacherPreview', keySuffix: 'preview-session-1' },
};

const params = new URLSearchParams(window.location.search);
const scopeName = SCOPES[params.get('scope')] ? params.get('scope') : 'student';
const scope = SCOPES[scopeName];
const questionIndex = Math.max(0, Math.min(SYSTEMS_BACK_SUBSTITUTION_QUESTIONS.length - 1, Number(params.get('q')) || 0));
const question = SYSTEMS_BACK_SUBSTITUTION_QUESTIONS[questionIndex];

const errors = [];
window.addEventListener('error', (event) => errors.push(String(event.error?.message || event.message)));
window.addEventListener('unhandledrejection', (event) => errors.push(String(event.reason?.message || event.reason)));
const record = { scope: scopeName, questionIndex, question, grades: [], errors };
window.__backSub = record;

function Harness() {
  return (
    <div style={{ maxWidth: 1180, margin: '0 auto', padding: '12px 16px' }} data-back-sub-question={question.questionId}>
      <QuestionEngine
        key={`${ASSIGNMENT}-${questionIndex}-0-${scope.keySuffix}`}
        question={question}
        questionRecord={null}
        generationKey={`${ASSIGNMENT}|${scope.studentId}|${questionIndex}|variant:0`}
        onGrade={(isCorrect, questionDetails, parts, supportUsage, responseKey, meta) => {
          record.grades.push(JSON.parse(JSON.stringify({
            isCorrect,
            parts: parts || null,
            responseKey: responseKey ?? null,
            toolResponse: meta?.toolResponse ?? null,
          })));
          return null;
        }}
        onStepGrade={() => null}
        studentProfile={scopeName === 'teacherPreview' ? null : {}}
        activityRole="dol"
        maximumAttempts={1}
        draftKey={buildQuestionDraftKey({ studentId: scope.studentId, assignmentId: ASSIGNMENT, questionIndex, variantIndex: 0, sessionMode: scope.sessionMode })}
        assignmentId={ASSIGNMENT}
        executionScope={scope.executionScope}
      />
    </div>
  );
}

createRoot(document.getElementById('root')).render(<Harness />);
