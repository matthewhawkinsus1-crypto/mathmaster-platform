// TEKS & MASTERY FILLS FROM TODAY'S LESSONS, AND NOTHING ELSE MOVES (decision 69, (A)).
//
// masteryEngine.js reads an assignment's questions from the flat `questions`
// list, which a v5 assignment (every lesson published today) does not carry:
// TEKS & Mastery's Student Matrix and Item Analysis read "0 question records"
// however much TEKS-tagged work was graded. The screen now hands the engine
// its own copy of the assignments (src/platform/mastery/teksDashboardAssignments.js),
// with a v5 lesson's questions read from its sections.
//
// Checked here, with a TEKS-tagged v5 lesson graded for two students:
//   - the screen's copy fills the matrix, the item analysis and the export;
//   - an older assignment with a flat list is handed over untouched and fills
//     exactly as before;
//   - every other caller of the engine, given the assignments as the app holds
//     them, is byte-identical before and after the screen makes its copy, and
//     still counts nothing from the v5 lesson: the student's mastery profile,
//     the adaptive profile and learning profile built from it (App.jsx), the
//     teacher's learning paths (useTeacherLearningPaths.js) and My Path's
//     skill input (masteryAdapter.js buildMasteryBySkillForStudent). Changing
//     those is decision 69's (B), put to the owner separately.
import test from 'node:test';
import assert from 'node:assert/strict';

import { teksDashboardAssignments } from '../../src/platform/mastery/teksDashboardAssignments.js';
import {
  buildClassMasteryProfiles, buildItemAnalytics, buildStandardsExportPayload, buildStudentMasteryProfile, collectStudentEvidence,
} from '../../src/masteryEngine.js';
import { evidenceRowsToEvents } from '../../src/platform/profile/legacyEvidenceAdapter.js';
import { buildMasteryBySkillForStudent } from '../../src/platform/path/masteryAdapter.js';

const teks = (code) => ({ standard: code, alignments: [{ framework: 'teks', code, role: 'primary' }], dok: 2 });
const question = (questionId, code, prompt) => ({ questionId, type: 'literal', prompt, solveFor: 'x', acceptedAnswers: ['6'], ...teks(code) });

// A v5 lesson as published: questions in sections, no flat list.
const v5Lesson = () => ({
  id: 'v5-lesson',
  title: 'Two-Step Equations',
  schemaVersion: 5,
  sections: [
    { id: 'cw', role: 'classwork', title: 'Classwork', questions: [question('cw-1', 'A.5A', 'Solve 4x + 7 = 31.'), question('cw-2', 'A.5A', 'Solve 3x - 5 = 13.')] },
    { id: 'pr', role: 'practice', title: 'Practice', questions: [question('pr-1', 'A.3A', 'Find the slope of y = 6x.')] },
  ],
});
// An older assignment that carries its questions as a flat list.
const flatAssignment = () => ({
  id: 'flat-lesson',
  title: 'Older lesson',
  questions: [question('old-1', 'A.5A', 'Solve 2x = 12.'), question('old-2', 'A.3A', 'Find the slope of y = 6x.')],
});

const record = (status, attempts, credit) => ({ status, totalAttempts: attempts, attemptCount: attempts, partialCredit: credit, bestPartialCredit: credit });
const students = () => [
  { id: '1001', firstName: 'Ana', lastName: 'Diaz', classPeriod: 'Period 1', gradesByAssignment: {
    'v5-lesson': { 0: record('correct', 1, 100), 1: record('correct', 2, 100), 2: record('incorrect', 3, 40) },
    'flat-lesson': { 0: record('correct', 1, 100), 1: record('incorrect', 2, 50) },
  } },
  { id: '1002', firstName: 'Ben', lastName: 'Cole', classPeriod: 'Period 1', gradesByAssignment: {
    'v5-lesson': { 0: record('incorrect', 3, 50) },
  } },
];

const v5Rows = (rows) => rows.filter((row) => row.assignmentId === 'v5-lesson');
const withoutClock = (value) => JSON.parse(JSON.stringify(value, (key, entry) => (key === 'generatedAt' || key === 'computedAt' ? undefined : entry)));

test('the screen\'s copy fills the matrix and the item analysis from a TEKS-tagged, graded v5 lesson', () => {
  const assignments = [v5Lesson()];
  // As before the fix: the engine, handed the lesson as the app holds it, sees no questions.
  assert.deepEqual(v5Rows(buildItemAnalytics({ students: students(), assignments })), []);
  const screen = teksDashboardAssignments(assignments);
  const rows = v5Rows(buildItemAnalytics({ students: students(), assignments: screen }));
  assert.deepEqual(rows.map((row) => [row.questionId, row.primaryTeks, row.dok, row.responseCount]), [
    ['cw-1', ['A.5A'], 2, 2],
    ['cw-2', ['A.5A'], 2, 1],
    ['pr-1', ['A.3A'], 2, 1],
  ]);
  assert.ok(rows.every((row) => row.courseIds.includes('algebra1')), 'each row counts toward Algebra I');
  const [ana] = buildClassMasteryProfiles({ students: students(), assignments: screen });
  assert.ok(ana.evidenceCount >= 3, `Ana's matrix evidence: ${ana.evidenceCount}`);
  assert.equal(ana.metadataCoveragePercent, 100);
  const exported = buildStandardsExportPayload({ students: students(), assignments: screen });
  assert.equal(v5Rows(exported.itemAnalytics).length, 3);
});

test('an older assignment with a flat list is handed over untouched and fills exactly as before', () => {
  const flat = flatAssignment();
  const [handed] = teksDashboardAssignments([flat]);
  assert.equal(handed, flat, 'the same object, not a copy');
  assert.deepEqual(
    withoutClock(buildStandardsExportPayload({ students: students(), assignments: [handed] })),
    withoutClock(buildStandardsExportPayload({ students: students(), assignments: [flatAssignment()] })),
  );
  assert.equal(buildItemAnalytics({ students: students(), assignments: [handed] }).length, 2);
});

test('the screen\'s copy leaves the app\'s assignments as they were', () => {
  const lesson = v5Lesson();
  const before = JSON.stringify(lesson);
  teksDashboardAssignments([lesson]);
  assert.equal(JSON.stringify(lesson), before);
  assert.equal('questions' in lesson, false);
});

test('every other caller of the engine is byte-identical before and after, and still counts nothing from the v5 lesson', () => {
  const assignments = [v5Lesson(), flatAssignment()];
  const [ana] = students();
  const outputs = () => {
    const profile = buildStudentMasteryProfile({ student: ana, assignments });
    const rows = collectStudentEvidence({ student: ana, assignments });
    return withoutClock({
      // App.jsx: the student's mastery profile, the adaptive profile, the learning profile's events.
      studentMasteryProfile: profile,
      adaptiveInstruction: profile.adaptiveInstruction,
      learningProfileEvents: evidenceRowsToEvents(rows).events,
      // useTeacherLearningPaths.js: the rows a teacher's learning path is built from.
      teacherLearningPathRows: rows,
      // masteryAdapter.js: My Path's skill input.
      myPathMasteryBySkill: buildMasteryBySkillForStudent({ student: ana, assignments }),
    });
  };
  const before = JSON.stringify(outputs());
  teksDashboardAssignments(assignments);
  assert.equal(JSON.stringify(outputs()), before);
  // The v5 lesson still adds no evidence to any of them: that is (B), not this change.
  assert.deepEqual(collectStudentEvidence({ student: ana, assignments }).filter((row) => row.assignmentId === 'v5-lesson'), []);
  assert.ok(collectStudentEvidence({ student: ana, assignments }).some((row) => row.assignmentId === 'flat-lesson'), 'the flat lesson still counts, as before');
});
