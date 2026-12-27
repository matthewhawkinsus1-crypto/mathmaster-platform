// A completed Recovery counts for a student who answered nothing else on the
// lesson (the excused-absence make-up), with the figure Classroom passback
// records for the same records.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { buildSupportProjection } from '../../functions/shared/supportProfileModel.mjs';
import { studentOmittedIndices } from '../../functions/shared/reducedWorkload.mjs';
import { normalizeStudentProfile } from '../../src/studentSupport.js';
import { canonicalPresentedAssignmentGrade, canonicalPresentedSectionGrade } from '../../src/platform/grading/canonicalGradeProjection.js';
import { projectSectionRecoveriesForDisplay, projectSectionRecoveryForAssignment } from '../../src/platform/grading/sectionRecoveryGrades.js';
import { projectGradeTransferUnits } from '../../src/platform/gradeTransfer/gradeTransferProjection.js';
import { buildTeamsSyncTargets } from '../../src/platform/gradeTransfer/teamsSync.js';
import { buildStudentGradeCenter } from '../../src/platform/student/studentGradeCenterModel.js';
import { PROGRESS_STATE, studentAssignmentProgress } from '../../src/platform/teacher/assignmentProgress.js';

const require = createRequire(import.meta.url);
const serverRecovery = require('../../functions/lib/sectionRecoveryGrades.js');
const { assignmentGradeProgress } = require('../../functions/lib/classroomGradeRuntime.js');

let n = 0;
const q = () => { n += 1; return { questionId: `rq${n}`, type: 'multiAnswer', prompt: 'Find x.', answerFields: [{ id: 'a', answer: '1' }], standard: 'A.5A', dok: 2 }; };
const part = (role, count) => ({ id: role, role, questions: Array.from({ length: count }, q) });
const assignment = {
  id: 'R-LESSON',
  schemaVersion: 5,
  title: 'Synthetic',
  releaseAt: '2026-10-01T12:00:00Z',
  dueAt: '2026-10-06T23:00:00Z',
  lateDueAt: '2026-10-20T23:00:00Z',
  assignedClassIds: ['C1'],
  sections: [part('warmup', 4), part('classwork', 8), part('dol', 4)],
};
const questions = assignment.sections.flatMap((section) => section.questions);
const record = (section, rawScore, status = 'completed') => ({
  schemaVersion: 1, section, status, type: 'recovery', rawScore, cap: 90, opportunitiesUsed: 1,
});
const warmup = record('warmup', 80);
const dol = record('dol', 60);
const reducedProfile = normalizeStudentProfile(buildSupportProjection({
  revisions: [{
    id: 'r1', revisionId: 'r1', revision: 1, status: 'active', effectiveStart: '2026-08-17',
    accommodations: [{ id: 'reduced-item-count-same-rigor', params: { itemReduction: { mode: 'percent', value: 25 } }, appliesTo: [] }],
    modifications: [],
  }],
  todayKey: '2026-10-01',
}), { nowValue: Date.parse('2026-10-01T15:00:00Z') });

const studentWith = (recoveries, profile) => ({ id: 'S1', classId: 'C1', profile, sectionRecoveryByAssignment: { [assignment.id]: recoveries } });

const serverGrade = async (student) => {
  const omitted = studentOmittedIndices({ assignment, profile: student.profile });
  const inputs = await serverRecovery.projectRecoveredGradeInputs({
    assignment, tracker: {}, questions,
    recoveryForAssignment: student.sectionRecoveryByAssignment[assignment.id],
    gradeProgress: assignmentGradeProgress, omittedIndices: omitted,
  });
  const indices = questions.map((_, index) => index).filter((index) => !omitted.has(index));
  return assignmentGradeProgress(inputs.tracker, indices, questions);
};

const gradesRow = (student, now = '2026-10-09T15:00:00Z') => buildStudentGradeCenter({
  assignments: [assignment],
  tracker: projectSectionRecoveriesForDisplay({}, student.sectionRecoveryByAssignment, { [assignment.id]: assignment }, {}, student.profile || null),
  classId: 'C1',
  studentId: student.id,
  supportProfile: student.profile || null,
  sectionRecoveryByAssignment: student.sectionRecoveryByAssignment,
  nowValue: Date.parse(now),
}).entries[0];

for (const [name, recoveries, profile] of [
  ['only the Warm-Up', { warmup }, undefined],
  ['only the DOL', { dol }, undefined],
  ['both', { warmup, dol }, undefined],
  ['both, with fewer questions', { warmup, dol }, reducedProfile],
]) {
  test(`${name}: the gradebook, Student Grades and Classroom agree`, async () => {
    const student = studentWith(recoveries, profile);
    const server = await serverGrade(student);
    const whole = canonicalPresentedAssignmentGrade({ student, assignment });
    assert.ok(whole > 0);
    assert.equal(whole, server.grade);
    const row = gradesRow(student);
    assert.equal(row.overall.score, server.grade);
    assert.equal(row.overall.attempted, server.attempted);
    assert.equal(row.overall.total, server.total);

    const progress = studentAssignmentProgress({ student, assignment });
    assert.equal(progress.state, PROGRESS_STATE.IN_PROGRESS);
    assert.equal(progress.score, server.grade);

    // A part with no answer is blank, not a zero, for Grade Export and TEAMS.
    assert.equal(canonicalPresentedSectionGrade({ student, assignment, sectionKey: 'warmup' }), recoveries.warmup ? 80 : null);
    assert.equal(canonicalPresentedSectionGrade({ student, assignment, sectionKey: 'classwork' }), null);
    assert.equal(canonicalPresentedSectionGrade({ student, assignment, sectionKey: 'dol' }), recoveries.dol ? 60 : null);
    assert.equal(row.sections.classwork.shape, 'notStarted');
  });
}

test('a Recovery not yet turned in counts for nothing and the lesson stays Missing', () => {
  for (const status of ['unlocked', 'inProgress']) {
    const student = studentWith({ dol: record('dol', null, status) });
    assert.equal(projectSectionRecoveryForAssignment({ assignment, recoveryByAssignment: student.sectionRecoveryByAssignment }).tracker, null);
    assert.equal(canonicalPresentedAssignmentGrade({ student, assignment }), null);
    assert.equal(studentAssignmentProgress({ student, assignment }).state, PROGRESS_STATE.NOT_STARTED);
    assert.equal(gradesRow(student).status, 'missing');
  }
});

test('a Recovery for a section the lesson no longer has leaves no tracker', () => {
  const without = { ...assignment, sections: assignment.sections.filter((section) => section.role !== 'dol') };
  const { tracker } = projectSectionRecoveryForAssignment({ assignment: without, recoveryByAssignment: { [assignment.id]: { dol } } });
  assert.equal(tracker, null);
});

// Grade Export's own list and the TEAMS publish (buildTeamsSyncTargets), after
// the final date: the recovered part goes out, the unanswered parts do not.
const klass = { classId: 'C1', name: 'Algebra I', period: '5', teacherOfRecord: 'teacher@school.org' };
const rosterRow = (extra) => ({ id: 'u1', sisStudentId: '1500101', classId: 'C1', ...extra });
const published = (student) => Object.fromEntries(buildTeamsSyncTargets({
  classId: 'C1', classes: [klass], assignments: [assignment], students: [student], teacherEmail: klass.teacherOfRecord,
  now: Date.parse('2026-10-25T12:00:00Z'),
}).map((target) => [target.name.split(' - ').at(-1), target.rows.map((row) => row.grade)]));

test('TEAMS publish and Grade Export: only the recovered part, no zeros sent by themselves', () => {
  const student = rosterRow({ sectionRecoveryByAssignment: { [assignment.id]: { dol } } });
  assert.deepEqual(published(student), { 'Warm-Up': [], Classwork: [], DOL: [60] });
  const { units } = projectGradeTransferUnits({
    classes: [klass], assignments: [assignment], students: [student], teacherEmail: klass.teacherOfRecord, now: Date.parse('2026-10-25T12:00:00Z'),
  });
  const parts = units.flatMap((unit) => unit.sectionUnits || [unit]);
  assert.equal(parts.length, 3);
  // The blank parts name the student for the teacher to look at.
  const toLookAt = parts.filter((part) => part.problems.length);
  assert.deepEqual(toLookAt.map((part) => part.sectionKey).sort(), ['classwork', 'warmup']);
  toLookAt.forEach((part) => assert.equal(part.problems[0].reason, 'Only a Recovery is on record: left blank, no zero sent'));
});

test('a student with an answer of their own is sent as before, zeros included', () => {
  const answered = { status: 'correct', partialCredit: 100, totalAttempts: 1, variantIndex: 0, lastSubmissionId: 's1' };
  const student = rosterRow({ gradesByAssignment: { [assignment.id]: { 4: answered } }, sectionRecoveryByAssignment: { [assignment.id]: { dol } } });
  assert.deepEqual(published(student), { 'Warm-Up': [0], Classwork: [13], DOL: [60] });
});
