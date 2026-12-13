// "COMPLETE" MEANS WHAT THE GRADEBOOK SAYS
// (docs/plans/2026-12-11-pilot-results-report-design.md, measure 2).
//
// The pilot report works out completion on the server
// (functions/shared/pilotReport.mjs assignmentCompletionState), because the
// gradebook's own function (src/platform/teacher/assignmentProgress.js
// studentAssignmentProgress) lives in the browser's code, which the server
// cannot load. Here both are given the same made-up students and must agree,
// case by case: nothing answered, some, all, a whole-assignment override, a
// question the teacher left out, a repaired question and its replacement, a
// reduced-item accommodation, a section-zero override on an unanswered
// question, and an expired question.
//
// The two known differences (a Practice Pass and a held section recovery) are
// listed in assignmentCompletionState and on the report, and not tested as equal.
import test from 'node:test';
import assert from 'node:assert/strict';

import { assignmentCompletionState } from '../../functions/shared/pilotReport.mjs';
import { resolveStudentWorkload } from '../../functions/shared/reducedWorkload.mjs';
import { buildSupportProjection } from '../../functions/shared/supportProfileModel.mjs';
import { studentAssignmentProgress } from '../../src/platform/teacher/assignmentProgress.js';

const question = (questionId, extra = {}) => ({ questionId, type: 'numeric', prompt: 'Solve for x.', dok: 2, standard: 'A.5A', ...extra });
const assignmentOf = (sections, id = 'made-up-assignment') => ({
  id,
  schemaVersion: 5,
  title: 'Made-up lesson',
  sections: sections.map(([role, questions], index) => ({ id: `s${index}`, role, title: role, questions })),
});
const record = (status, extra = {}) => ({ status, attemptCount: status === 'unattempted' ? 0 : 1, totalAttempts: status === 'unattempted' ? 0 : 1, ...extra });
const trackerOf = (statuses) => Object.fromEntries(statuses.map((status, index) => [index, record(status)]));

const reducedProfile = buildSupportProjection({
  revisions: [{
    id: 'r1', revisionId: 'r1', revision: 1, status: 'active', effectiveStart: '2026-08-17', effectiveEnd: null, inclusionStatus: false,
    accommodations: [{ id: 'reduced-item-count-same-rigor', params: { itemReduction: { mode: 'percent', value: 50 } }, appliesTo: [] }],
    modifications: [],
  }],
  todayKey: '2026-10-01',
  updatedAt: '2026-10-01T12:00:00.000Z',
});

const six = assignmentOf([['warmup', [question('w1'), question('w2')]], ['practice', [question('p1'), question('p2'), question('p3'), question('p4')]]]);
const withExcluded = assignmentOf([['practice', [question('p1'), question('p2', { teacherExcluded: true }), question('p3')]]]);
const repaired = assignmentOf([['practice', [question('p1'), question('p2', { teacherExcluded: true }), question('p3'), question('p2-fixed', { supersedesQuestionId: 'p2' })]]]);
const sameStandard = assignmentOf([['practice', Array.from({ length: 8 }, (_, i) => question(`p${i}`))]]);

const keptBy50 = resolveStudentWorkload({ assignment: sameStandard, profile: reducedProfile }).indices;

const CASES = [
  ['nothing recorded', six, {}],
  ['nothing answered', six, { gradesByAssignment: { [six.id]: trackerOf(Array(6).fill('unattempted')) } }],
  ['some answered', six, { gradesByAssignment: { [six.id]: trackerOf(['correct', 'attempted', 'unattempted', 'unattempted', 'unattempted', 'unattempted']) } }],
  ['all answered', six, { gradesByAssignment: { [six.id]: trackerOf(['correct', 'attempted', 'correct', 'expired', 'attempted', 'correct']) } }],
  ['one left, expired counts as answered', six, { gradesByAssignment: { [six.id]: trackerOf(['expired', 'expired', 'expired', 'expired', 'expired', 'unattempted']) } }],
  ['a whole-assignment override, nothing answered', six, { teacherGradeOverridesByAssignment: { [six.id]: { __assignment: { active: true, score: 80 } } } }],
  ['an inactive whole-assignment override', six, {
    gradesByAssignment: { [six.id]: trackerOf(['correct', 'unattempted', 'unattempted', 'unattempted', 'unattempted', 'unattempted']) },
    teacherGradeOverridesByAssignment: { [six.id]: { __assignment: { active: false, score: 80 } } },
  }],
  ['a question the teacher left out is not required', withExcluded, { gradesByAssignment: { [withExcluded.id]: trackerOf(['correct', 'unattempted', 'correct']) } }],
  ['a repaired question: the replacement is required, the retired one is not', repaired, { gradesByAssignment: { [repaired.id]: trackerOf(['correct', 'correct', 'correct', 'unattempted']) } }],
  ['a repaired question, replacement answered', repaired, { gradesByAssignment: { [repaired.id]: trackerOf(['correct', 'unattempted', 'correct', 'attempted']) } }],
  ['a section-zero override on an unanswered question', assignmentOf([['practice', [question('p1'), question('p2')]]], 'zero'), {
    gradesByAssignment: { zero: { 0: record('correct'), 1: record('unattempted') } },
    teacherGradeOverridesByAssignment: { zero: { 1: { active: true, score: 0, persistent: true, source: 'teacher-section-zero' } } },
  }],
  ['a stale per-question override does not count', assignmentOf([['practice', [question('p1'), question('p2')]]], 'stale'), {
    gradesByAssignment: { stale: { 0: record('correct'), 1: record('unattempted') } },
    teacherGradeOverridesByAssignment: { stale: { 1: { active: true, score: 100, totalAttempts: 3, variantIndex: 0, lastAttemptAt: 'x' } } },
  }],
  // Only the questions the accommodation keeps are answered: complete only if the omitted ones are not required.
  ['a reduced-item accommodation: the omitted half is not required', sameStandard, { profile: reducedProfile, gradesByAssignment: { [sameStandard.id]: trackerOf(Array.from({ length: 8 }, (_, i) => (keptBy50.includes(i) ? 'correct' : 'unattempted'))) } }],
  ['a reduced-item accommodation, all answered', sameStandard, { profile: reducedProfile, gradesByAssignment: { [sameStandard.id]: trackerOf(Array(8).fill('correct')) } }],
];

for (const [name, assignment, fields] of CASES) {
  test(`completion agrees with the gradebook: ${name}`, () => {
    const student = { id: 'made-up-student', ...fields };
    const gradebook = studentAssignmentProgress({ student, assignment }).state;
    const server = assignmentCompletionState({ gradeRecord: student, assignment });
    assert.equal(server, gradebook);
  });
}

test('the accommodation case is a real one: half the questions are omitted, and the gradebook calls the kept half complete', () => {
  assert.equal(keptBy50.length, 4);
  const student = { id: 's', profile: reducedProfile, gradesByAssignment: { [sameStandard.id]: trackerOf(Array.from({ length: 8 }, (_, i) => (keptBy50.includes(i) ? 'correct' : 'unattempted'))) } };
  assert.equal(studentAssignmentProgress({ student, assignment: sameStandard }).state, 'complete');
  assert.equal(studentAssignmentProgress({ student: { ...student, profile: undefined }, assignment: sameStandard }).state, 'inProgress');
});

test('the cases cover every state the gradebook has', () => {
  const states = new Set(CASES.map(([, assignment, fields]) => studentAssignmentProgress({ student: { id: 's', ...fields }, assignment }).state));
  assert.deepEqual([...states].sort(), ['complete', 'inProgress', 'notStarted']);
});
