// The teacher's TEKS dashboard with made-up students: two with assignment work, one of them also practising on My
// Path, and one with My Path practice only. The server's record is handed in as the dashboard's own read would load
// it (studentMasteryProfiles documents). Rendered by teksMathMasterRecord.mjs at laptop and phone width.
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
const allStudents = [
  { id: 'stu-avery', firstName: 'Avery', lastName: 'Okafor', classId: 'class-3', classPeriod: '3', gradesByAssignment: { 'linear-unit': { 0: record('correct'), 1: record('correct'), 2: record('incorrect', 2) } } },
  { id: 'stu-bianca', firstName: 'Bianca', lastName: 'Lindqvist', classId: 'class-3', classPeriod: '3', gradesByAssignment: { 'linear-unit': { 0: record('incorrect', 3), 1: record('correct', 2), 2: record('correct') } } },
  { id: 'stu-cyrus', firstName: 'Cyrus', lastName: 'Mbeki', classId: 'class-3', classPeriod: '3', gradesByAssignment: {} },
];
const profile = (estimate, status, events) => ({ mastery: { estimate, status }, accumulator: { eligibleEvents: events } });
const serverDocuments = [
  { id: 'stu-bianca', profiles: { 'A.5A': profile(78, 'Developing', 6), 'A.2C': profile(64, 'Developing', 5) } },
  { id: 'stu-cyrus', profiles: { 'A.5A': profile(92, 'Secure', 10), '8.8C': profile(100, 'Secure', 2) } },
];
const withRecord = new URLSearchParams(window.location.search).get('record') !== '0';

createRoot(document.getElementById('root')).render(
  <div style={{ padding: 16, background: 'var(--mm-surface-sunken, #f5f6f8)', minHeight: '100vh' }}>
    <TexasStandardsDashboard
      allStudents={allStudents}
      assignments={assignments}
      classes={[{ classId: 'class-3', name: 'Algebra I · Period 3', period: '3' }]}
      className="Algebra I · Period 3"
      loadServerMastery={async () => (withRecord ? serverDocuments : [])}
    />
  </div>,
);
