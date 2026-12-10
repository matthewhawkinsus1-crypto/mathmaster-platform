// An invented class with one lesson (four section files) and one lesson with a
// quiz (one whole-assignment file), for the grade package's tests; and a
// reader for the store-only zip Grade Export writes. Every name and number is
// invented.

import { buildExportPlan } from '../../../src/platform/gradeTransfer/gradeTransferHistory.js';
import { projectGradeTransferUnits } from '../../../src/platform/gradeTransfer/gradeTransferProjection.js';

const TEACHER = 'teacher.rivera@school.example';
const klass = { classId: 'class-alg1', name: 'Algebra 1 — Period 2', period: 'Period 2', teacherOfRecord: TEACHER, status: 'active' };
const record = (status) => ({ status, totalAttempts: 1, variantIndex: 0, lastSubmissionId: `s-${status}`, partialCredit: status === 'correct' ? 100 : 0 });
const LESSON = {
  id: 'lesson-7',
  schemaVersion: 5,
  title: 'Lesson 7: Slope from Two Points',
  assignedClassIds: [klass.classId],
  lateDueAt: '2020-01-01T00:00:00Z',
  sections: [
    { id: 'wu', role: 'warmup', questions: [{ questionId: 'w1', activityRole: 'warmup' }] },
    { id: 'cw', role: 'classwork', questions: [{ questionId: 'c1', activityRole: 'classwork' }] },
    { id: 'pr', role: 'practice', questions: [{ questionId: 'p1', activityRole: 'practice' }] },
    { id: 'dl', role: 'dol', questions: [{ questionId: 'd1', activityRole: 'dol' }] },
  ],
};
// A lesson that also carries a quiz exports as one whole-assignment file.
const QUIZ_LESSON = { ...LESSON, id: 'lesson-8', title: 'Lesson 8 with Quiz', sections: [...LESSON.sections, { id: 'qz', role: 'quiz', questions: [{ questionId: 'q1', activityRole: 'quiz' }] }] };
const STUDENTS = [
  {
    id: 'acct-5501', sisStudentId: '222222', classId: klass.classId, firstName: 'Marisol', lastName: 'Testerling', displayName: 'Marisol Testerling',
    gradesByAssignment: {
      'lesson-7': { 0: record('correct'), 1: record('correct'), 2: record('expired'), 3: record('correct') },
      'lesson-8': { 0: record('correct'), 1: record('correct'), 2: record('correct'), 3: record('correct'), 4: record('expired') },
    },
  },
  {
    id: 'acct-5502', sisStudentId: '0444444', classId: klass.classId, firstName: 'Odile', lastName: 'Placeholder', displayName: 'Odile Placeholder',
    gradesByAssignment: {
      'lesson-7': { 0: record('expired'), 1: record('correct'), 2: record('correct'), 3: record('correct') },
      'lesson-8': { 0: record('correct'), 1: record('expired'), 2: record('correct'), 3: record('correct'), 4: record('correct') },
    },
  },
];
export const NAMES = ['Marisol', 'Testerling', 'Odile', 'Placeholder', 'acct-5501', 'acct-5502'];

/** The package units Grade Export would zip for this class: four section files and one whole-assignment file. */
export const packageUnits = () => {
  const units = projectGradeTransferUnits({ classes: [klass], assignments: [LESSON, QUIZ_LESSON], students: STUDENTS, teacherEmail: TEACHER, snapshots: [] }).units;
  return buildExportPlan({ entries: units.map((unit) => ({ unit, mode: 'full' })) }).packageUnits;
};

const ZIP_LOCAL_HEADER = 0x04034b50;
export const zipEntries = (bytes) => {
  const buffer = Buffer.from(bytes);
  const entries = new Map();
  let offset = 0;
  while (offset + 30 <= buffer.length && buffer.readUInt32LE(offset) === ZIP_LOCAL_HEADER) {
    const size = buffer.readUInt32LE(offset + 18);
    const nameLength = buffer.readUInt16LE(offset + 26);
    const extraLength = buffer.readUInt16LE(offset + 28);
    const name = buffer.toString('utf8', offset + 30, offset + 30 + nameLength);
    const start = offset + 30 + nameLength + extraLength;
    entries.set(name, buffer.toString('utf8', start, start + size));
    offset = start + size;
  }
  return entries;
};
