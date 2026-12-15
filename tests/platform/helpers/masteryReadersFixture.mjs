// The seeded district of the mastery readers measurement
// (scripts/report-mastery-readers-v5.mjs): one class with each lesson shape,
// and an Honors class sharing the V5 lesson. Synthetic identities only. Used by
// tests/platform/masteryReadersReport.test.mjs and
// tests/rules/masteryReadersReportTool.test.mjs, so both pin the same figures.
const q = (id, code) => ({ questionId: id, type: 'numeric', prompt: `${id}?`, teks: code, standard: code, alignments: [{ framework: 'teks', role: 'primary', code }] });
const right = { status: 'correct', totalAttempts: 1, firstAttemptCorrect: true };
const wrong = { status: 'incorrect', totalAttempts: 2, firstAttemptCorrect: false };

// One class with each lesson shape, and an Honors class sharing the V5 lesson.
export const ASSIGNMENTS = {
  // Saved today: sections only. The readers see nothing of it.
  'lesson-v5': { title: 'V5', schemaVersion: 5, assignedClassIds: ['class-1', 'class-h'], assignedClassPeriods: ['1', '2'], sections: [{ role: 'classwork', questions: [q('v1', 'A.5A'), q('v2', 'A.5A')] }] },
  // Saved as V5 over an older lesson: its old flat copy (A.2A) beside its sections (A.3B).
  'lesson-stale': { title: 'Stale', schemaVersion: 5, assignedClassIds: ['class-1'], assignedClassPeriods: ['1'], sections: [{ role: 'classwork', questions: [q('s1', 'A.3B')] }], questions: [q('old1', 'A.2A')] },
  // An older flat lesson.
  'lesson-old': { title: 'Old', assignedClassIds: ['class-1'], assignedClassPeriods: ['1'], questions: [q('o1', 'A.6A')] },
};
export const STUDENT_NAME = 'Zephyrine Quillfeather';
export const STUDENT_EMAIL = 'zephyrine.q@example.test';
export const GRADES = {
  'student-7731': { classId: 'class-1', classPeriod: '1', studentName: STUDENT_NAME, email: STUDENT_EMAIL, gradesByAssignment: { 'lesson-v5': { 0: wrong, 1: wrong }, 'lesson-stale': { 0: right }, 'lesson-old': { 0: right } } },
  'student-8842': { classId: 'class-1', classPeriod: '1', studentName: 'Bartholomew Oxley', gradesByAssignment: { 'lesson-old': { 0: right } } },
  // Work only on today's lesson: no evidence at all before.
  'student-9953': { classId: 'class-1', classPeriod: '1', studentName: 'Cordelia Vantwest', gradesByAssignment: { 'lesson-v5': { 0: right, 1: right } } },
};
export const CLASSES = { 'class-1': { period: '1', courseLevel: 'standard', status: 'active', teacherOfRecord: 'teacher.one@example.test' }, 'class-h': { period: '2', courseLevel: 'honors', status: 'active' } };

