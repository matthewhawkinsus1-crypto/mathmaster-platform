// THE TEACHER'S CLASS VIEW OF A CALCULATOR TECHNIQUE ITEM, mounted alone in a
// dev server whose build constant has the technique switch ON
// (tests/browser/calculatorTechniqueOn.vite.config.mjs). Driven by
// tests/browser/classTechniqueStages.mjs.
//
// The server is not called: `load` answers with what listClassTechniqueStages
// returns, counted by the same pure module
// (functions/shared/calculatorTechniques/classStageCounts.mjs) over records the
// real grader produced for a small class.
//
//   ?fail=1   the server refuses (the switch is off there, or the caller does not teach the class)
import React from 'react';
import { createRoot } from 'react-dom/client';
import ClassTechniqueStages from '../../src/components/teacher/ClassTechniqueStages.jsx';
import { classTechniqueStageCounts } from '../../functions/shared/calculatorTechniques/classStageCounts.mjs';
import { calculatorTechniqueGrader } from '../../functions/shared/serverGrading/tools/calculatorTechnique.mjs';
import { readSolveByGraphingItem, solveByGraphingReferenceWork } from '../../functions/shared/calculatorTechniques/solveByGraphingEachSide.mjs';
import '../../src/index.css';
import '../../src/App.css';

const params = new URLSearchParams(window.location.search);
const item = (id, mode, equation) => ({ questionId: id, type: 'calculatorTechnique', toolId: 'calculatorTechnique', calculatorPolicy: 'graphing', prompt: equation, calculatorTechnique: { id: 'solveByGraphingEachSide', mode, equation } });
const questions = [
  { questionId: 'warm', type: 'numeric', prompt: 'What is 2 + 3?', correctAnswer: '5' },
  item('g1-a', 'learn', '0.4x + 15 = 55'),
  item('g1-b', 'show', '3x - 4 = 2x + 13'),
];
const record = (question, work) => {
  const result = calculatorTechniqueGrader().grade(question, work);
  return { status: result.isCorrect ? 'correct' : 'attempted', attemptCount: 1, totalAttempts: 1, gradedBy: 'server', partGrades: result.parts.map((part) => ({ id: part.id, label: part.label, isComplete: true, isCorrect: part.isCorrect, graded: true, weight: 1, credit: part.isCorrect ? 1 : 0 })) };
};
const full = (question) => record(question, solveByGraphingReferenceWork(readSolveByGraphingItem(question)));
const notRead = (question) => {
  const work = structuredClone(solveByGraphingReferenceWork(readSolveByGraphingItem(question)));
  work.techniqueRecord.actions = work.techniqueRecord.actions.filter((action) => action.type === 'line-added' || action.type === 'line-split');
  return record(question, work);
};
const answerOnly = (question) => record(question, { answer: String(readSolveByGraphingItem(question).crossing.x), techniqueRecord: null });
const kinds = [full, full, full, notRead, answerOnly, full, notRead, full, answerOnly, full, full, full];
const gradeDocs = kinds.map((kind, position) => ({
  gradesByAssignment: { 'assignment-1': { 1: kind(questions[1]), ...(position < 9 ? { 2: kind(questions[2]) } : {}) } },
  ...(position === 4 ? { teacherGradeOverridesByAssignment: { 'assignment-1': { 1: { score: 100 } } } } : {}),
}));
const report = { assignmentId: 'assignment-1', classId: 'class-1', studentCount: gradeDocs.length, truncated: false, items: classTechniqueStageCounts({ assignmentId: 'assignment-1', questions, gradeDocs }).items };
const load = () => new Promise((resolve, reject) => setTimeout(() => (params.get('fail')
  ? reject(new Error('Calculator technique trainings are off.'))
  : resolve(report)), 150));

createRoot(document.getElementById('root')).render(
  <main style={{ padding: 16, maxWidth: 980, margin: '0 auto', background: 'var(--mm-bg)', minHeight: '100dvh', boxSizing: 'border-box' }}>
    <ClassTechniqueStages assignment={{ id: 'assignment-1', title: 'Solve by graphing' }} classId="class-1" load={load} />
  </main>,
);
