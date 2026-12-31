// Classwork's note cards in the real QuestionEngineGate and QuestionEngine, and
// Pre-Flight's setup for them. Driven by tests/browser/classworkNotes.mjs.
//
//   ?role=classwork|practice|dol   the section
//   ?opening=1                     the first Classwork question
//   ?support=read                  a student whose plan has Read aloud
//   ?setup=1                       the teacher's side instead
//   ?watch=1                       with "Watch it" on the second card (notesWatchIt.mjs)
//   ?examples=1                    with a finish-the-example card last (notesExamples.mjs)
//
// What the assignment hands the question is worked out here with the same
// functions the workspace uses (classworkNotesFor). Any graded submission
// lands on window.__mmGrades.
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MathfieldElement } from 'mathlive';
import '../../src/index.css';
import '../../src/App.css';
import QuestionEngineGate from '../../src/QuestionEngineGate.jsx';
import ClassworkNotesSetup from '../../src/components/teacher/ClassworkNotesSetup.jsx';
import { emptyQuestionRecord, recordQuestionAttempt } from '../../src/attemptPolicy.js';
import { getEffectiveActivityPolicy } from '../../src/platform/policies/activityPolicies.js';
import { buildQuestionDraftKey } from '../../src/questionDraftStorage.js';
import { makeExample } from '../../src/platform/notes/makeExample.js';
import { classworkNotesFor, classworkNotesSetting, NOTES_DRAFT_INDEX, NOTES_DRAFT_SUFFIX } from '../../src/platform/notes/classworkNotes.js';

MathfieldElement.fontsDirectory = '/node_modules/mathlive/fonts';
MathfieldElement.soundsDirectory = null;
const params = new URLSearchParams(window.location.search);
const role = params.get('role') || 'classwork';
window.__mmGrades = [];
const key = (questionIndex) => buildQuestionDraftKey({ studentId: 'student-a', assignmentId: 'notes', questionIndex });
const assignment = { classworkNotes: classworkNotesSetting({ on: true, cards: [
  'An [[equation]] uses an equals sign to show that two [[expressions]] are equal.',
  'In $y = 2x + 3$, the number 2 is the [[slope]].',
  'A [[solution]] is a value that makes the equation true.',
], watch: ['', 'q2', 'gone'], ...(params.get('examples') === '1' ? { examples: [makeExample('5x + 3 = 2x - 9').example] } : {}) }) };
// The lesson the "Watch it" cards name a question of: one whose example moves (a balance), and one with none.
const lesson = { sections: [{ role: 'classwork', questions: [
  { questionId: 'q1', type: 'numeric', prompt: 'What is 2 + 2?', answer: '4', primaryStandard: 'A.5A' },
  { questionId: 'q2', toolId: 'stepAlgebra', type: 'stepAlgebra', prompt: 'Solve $4x + 7 = 31$ for $x$.', equation: '4x + 7 = 31', solveFor: 'x', primaryStandard: 'A.5A' },
] }] };
const lessonQuestions = lesson.sections[0].questions.map((question) => ({ ...question, activityRole: 'classwork' }));
const watch = params.get('watch') === '1' ? { watch: { ids: assignment.classworkNotes.watch, questions: lessonQuestions, lessonSupports: null } } : {};
const lines = classworkNotesFor({ assignment, sectionRole: role, activityRole: role });
const notes = lines && { lines, ...watch, generation: 0, opening: params.get('opening') === '1', draftKey: `${key(NOTES_DRAFT_INDEX)}:${NOTES_DRAFT_SUFFIX}` };
// ?ask=plain: a question answered with one number, for a check that submits a try.
const question = params.get('ask') === 'plain' ? { questionId: 'q1', activityRole: role, type: 'multiAnswer', prompt: 'What is 2 + 2?', answerFields: [{ id: 'sum', label: 'Sum', type: 'number', answer: '4' }] } : { questionId: 'q1', activityRole: role, type: 'algebra', prompt: 'Solve $2x + 3 = 11$ for $x$.', equation: '2x + 3 = 11', answer: '4' };
const profile = params.get('support') === 'read' ? { accommodations: ['text-to-speech'] } : null;

function Student() {
  const [record, setRecord] = useState(emptyQuestionRecord());
  return (
    <div className="mathmaster-assignment-screen" style={{ minHeight: '100vh', padding: 12 }}>
      <main className="mathmaster-question-stage" style={{ background: 'var(--mm-surface)', borderRadius: 12, padding: 10 }}>
        <QuestionEngineGate
          question={question}
          questionRecord={record}
          activityRole={role}
          activityPolicy={getEffectiveActivityPolicy({ activityRole: role })}
          dolMode={role === 'dol'}
          draftKey={key(0)}
          assignmentId="notes"
          executionScope="student"
          studentProfile={profile}
          classworkNotes={notes}
          onGrade={async (isCorrect, details, parts, supportUsage, responseKey) => {
            window.__mmGrades.push({ isCorrect, supportUsage });
            const outcome = recordQuestionAttempt({ record, isCorrect, questionDetails: details, parts, supportUsage, responseKey, maximumAttempts: 3 });
            setRecord(outcome.record);
            return outcome.result;
          }}
        />
      </main>
    </div>
  );
}

function Setup() {
  const [value, setValue] = useState(undefined);
  window.__mmSetup = value;
  // The question is moved out of Classwork after a card has picked it.
  const [taught, setTaught] = useState(lesson);
  window.__mmMoveToDol = () => setTaught({ ...lesson, sections: lesson.sections.map((section) => ({ ...section, role: 'dol' })) });
  // And an equation becomes a problem after an example was made of it.
  window.__mmMakeProblem = (equation) => setTaught({ ...lesson, sections: [...lesson.sections, { role: 'dol', questions: [{ questionId: 'q3', type: 'algebra', prompt: `Solve $${equation}$ for $x$.`, equation }] }] });
  return (
    <div style={{ padding: 12, maxWidth: 900 }}>
      <ClassworkNotesSetup
        value={value}
        onChange={setValue}
        questions={[{ guidedNotes: { steps: [{ title: 'Equation', instruction: 'An equation is a mathematical sentence that uses an equals sign to show that two expressions are equivalent.' }] } }]}
        lesson={taught}
        assignment={taught}
        inputStyle={{ padding: 8 }}
        buttonStyle={{ minHeight: 44 }}
      />
    </div>
  );
}

createRoot(document.getElementById('root')).render(params.get('setup') === '1' ? <Setup /> : <Student />);
