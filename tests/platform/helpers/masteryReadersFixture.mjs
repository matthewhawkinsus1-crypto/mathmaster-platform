// The seeded district of the mastery readers measurement
// (scripts/report-mastery-readers-v5.mjs). Synthetic identities only. Used by
// tests/platform/masteryReadersReport.test.mjs and
// tests/rules/masteryReadersReportTool.test.mjs, so both pin the same figures.
//
//   class-1 (Period 1): one lesson of each shape and three students. The roster
//     draws "Establishing Baseline" for all three before and after (the audit's
//     case), while the older profile and the question band do move.
//   class-h (Period 2): Honors by the period's course setting; it shares the V5 lesson.
//   class-3 (Period 3): says Honors on its own record, but the period's course
//     setting says Standard, so Course & rigor by class shows no balance for it.
//     A student here leaves "Establishing Baseline" once today's lesson counts,
//     and a student with no class of their own is placed here by period.
//   class-4a and class-4b share Period 4: a student with no class of their own
//     in Period 4 is in no class, as is one in Period 7, which no class has.
const q = (id, code) => ({ questionId: id, type: 'numeric', prompt: `${id}?`, teks: code, standard: code, alignments: [{ framework: 'teks', role: 'primary', code }] });
const right = { status: 'correct', totalAttempts: 1, firstAttemptCorrect: true };
const wrong = { status: 'incorrect', totalAttempts: 2, firstAttemptCorrect: false };
const allRight = (count) => Object.fromEntries(Array.from({ length: count }, (_, index) => [index, right]));
const sixOf = (prefix) => ['A.7A', 'A.7A', 'A.7B', 'A.7B', 'A.7C', 'A.7C'].map((code, index) => q(`${prefix}${index}`, code));

export const ASSIGNMENTS = {
  // Saved today: sections only. The readers see nothing of it.
  'lesson-v5': { title: 'V5', schemaVersion: 5, assignedClassIds: ['class-1', 'class-h'], assignedClassPeriods: ['Period 1', 'Period 2'], sections: [{ role: 'classwork', questions: [q('v1', 'A.5A'), q('v2', 'A.5A')] }] },
  // Saved as V5 over an older lesson: its old flat copy (A.2A) beside its sections (A.3B).
  'lesson-stale': { title: 'Stale', schemaVersion: 5, assignedClassIds: ['class-1'], assignedClassPeriods: ['Period 1'], sections: [{ role: 'classwork', questions: [q('s1', 'A.3B')] }], questions: [q('old1', 'A.2A')] },
  // An older flat lesson.
  'lesson-old': { title: 'Old', assignedClassIds: ['class-1'], assignedClassPeriods: ['Period 1'], questions: [q('o1', 'A.6A')] },
  // An older flat lesson given to Period 2 by the older `classPeriods` field only: the Honors screen counts it.
  'lesson-period-only': { title: 'Period only', classPeriods: ['Period 2'], questions: [q('p1', 'A.4A')] },
  // Saved today, twelve questions over three skills in two sections: enough for a baseline.
  'lesson-big': { title: 'Big', schemaVersion: 5, assignedClassIds: ['class-3'], assignedClassPeriods: ['Period 3'], sections: [{ role: 'classwork', questions: sixOf('c') }, { role: 'quiz', questions: sixOf('z') }] },
};
export const STUDENT_NAME = 'Zephyrine Quillfeather';
export const STUDENT_EMAIL = 'zephyrine.q@example.test';
export const GRADES = {
  'student-7731': { classId: 'class-1', classPeriod: 'Period 1', studentName: STUDENT_NAME, email: STUDENT_EMAIL, gradesByAssignment: { 'lesson-v5': { 0: wrong, 1: wrong }, 'lesson-stale': { 0: right }, 'lesson-old': { 0: right } } },
  'student-8842': { classId: 'class-1', classPeriod: 'Period 1', studentName: 'Bartholomew Oxley', gradesByAssignment: { 'lesson-old': { 0: right } } },
  // Work only on today's lesson: no evidence at all before.
  'student-9953': { classId: 'class-1', classPeriod: 'Period 1', studentName: 'Cordelia Vantwest', gradesByAssignment: { 'lesson-v5': { 0: right, 1: right } } },
  // All twelve right on today's lesson, and the older lesson: one piece of evidence before, thirteen after.
  'student-6614': { classId: 'class-3', classPeriod: 'Period 3', studentName: 'Ignatius Pembleforth', gradesByAssignment: { 'lesson-big': allRight(12), 'lesson-old': { 0: right } } },
  // No class of their own: placed in class-3 by period, as the app places them.
  'student-5520': { classPeriod: 'Period 3', studentName: 'Wilhelmina Crabtree', gradesByAssignment: { 'lesson-big': { 0: right } } },
  // No class of their own, in a period two classes share: in no class.
  'student-4409': { classPeriod: 'Period 4', studentName: 'Octavian Huxtable', gradesByAssignment: {} },
  // No class of their own, in a period no class has: in no class.
  'student-3398': { classPeriod: 'Period 7', studentName: 'Philippa Grimsdottir', gradesByAssignment: {} },
};
export const STUDENT_NAMES = Object.values(GRADES).map((grade) => grade.studentName);
export const CLASSES = {
  'class-1': { period: 'Period 1', course: 'algebra1', courseLevel: 'standard', status: 'active', teacherOfRecord: 'teacher.one@example.test' },
  'class-h': { period: 'Period 2', course: 'algebra1', courseLevel: 'honors', status: 'active' },
  'class-3': { period: 'Period 3', course: 'algebra1', courseLevel: 'honors', status: 'active' },
  'class-4a': { period: 'Period 4', course: 'algebra2', courseLevel: 'standard', status: 'active' },
  'class-4b': { period: 'Period 4', course: 'algebra1', courseLevel: 'standard', status: 'active' },
};
// The period course setting (`settings/courseProfiles`): Period 2 is Honors; Period 3 is not.
export const SETTINGS = {
  courseProfiles: { profiles: { 'Period 2': { course: 'algebra1', courseLevel: 'honors' }, 'Period 3': { course: 'algebra1', courseLevel: 'standard' } } },
};
