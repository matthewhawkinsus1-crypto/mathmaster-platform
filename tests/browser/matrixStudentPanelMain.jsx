// The teacher's TEKS dashboard with a class of forty made-up students, so the Student Matrix is several screens
// tall. Rendered by matrixStudentPanel.mjs, which presses a name low in the list (polish row 665).
import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import TexasStandardsDashboard from '../../src/TexasStandardsDashboard.jsx';

const question = (id, code, dok = 2) => ({
  questionId: id, type: 'stepAlgebra', activityRole: 'practice', prompt: `A ${code} question.`, equation: '3x+4=40', dok, difficultyBand: 3,
  alignments: [{ framework: 'teks', code, role: 'primary', evidenceLevel: 'assessed' }],
});
const assignments = [{
  id: 'linear-unit', title: 'Linear equations check', assignmentType: 'practice', evidencePolicy: { masteryEligible: true },
  assignedClassIds: ['class-3'], questions: [question('q1', 'A.5A'), question('q2', 'A.5A', 3), question('q3', 'A.3B')],
}];
const record = (status, attempts = 1) => ({ status, attemptCount: attempts, totalAttempts: attempts, lastAttemptAt: '2026-12-01T15:00:00.000Z' });
const FIRST = ['Avery', 'Bianca', 'Cyrus', 'Dalia', 'Emeka', 'Farah', 'Goran', 'Hana'];
const LAST = ['Okafor', 'Lindqvist', 'Mbeki', 'Novak', 'Petrov'];
const allStudents = Array.from({ length: 40 }, (_, index) => ({
  id: `stu-${index + 1}`,
  firstName: FIRST[index % FIRST.length],
  // Two digits, so the list's own order by last name is the order they are made in.
  lastName: `${LAST[index % LAST.length]}-${String(index + 1).padStart(2, '0')}`,
  classId: 'class-3',
  classPeriod: '3',
  gradesByAssignment: { 'linear-unit': { 0: record('correct'), 1: record(index % 2 ? 'correct' : 'incorrect', 2), 2: record(index % 3 ? 'correct' : 'incorrect', 2) } },
}));

createRoot(document.getElementById('root')).render(
  <div style={{ padding: 16, background: 'var(--mm-surface-sunken, #f5f6f8)', minHeight: '100vh' }}>
    <TexasStandardsDashboard
      allStudents={allStudents}
      assignments={assignments}
      classes={[{ classId: 'class-3', name: 'Algebra I · Period 3', period: '3' }]}
      className="Algebra I · Period 3"
      loadServerMastery={async () => []}
    />
  </div>,
);
