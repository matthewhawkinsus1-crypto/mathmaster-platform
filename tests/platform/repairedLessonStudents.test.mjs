import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { freshAttemptsSentence, questionRepairLines } from '../../src/platform/assignments/repairedLessonStudents.js';

// "Repair Corrupted Question from Original" is the server's work (repairCollapsedQuestions, proved on the
// emulator by tests/integration/repairCollapsedQuestions.test.mjs). The screen keeps its own check, asks once,
// writes nothing itself, and says the server's count. tests/browser/teacherWorkflow/repairFromOriginalJourneys.mjs
// shows it in the invented school.

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => readFileSync(path.join(repo, file), 'utf8');
const squeezed = (text) => text.replace(/\s+/g, ' ').trim();

test('the screen checks, asks the server once with the lesson and its source only, and writes nothing itself', () => {
  const source = read('src/app/teacher/workspaceAssignmentActions.js');
  const start = source.indexOf('const handleRepairAssignmentFromLibrary = async (assignment) => {');
  const end = source.indexOf('const handleSaveAssignmentDates', start);
  assert.ok(start > 0 && end > start);
  const handler = squeezed(source.slice(start, end));
  // Its own check first, then the one call.
  const check = handler.indexOf('buildSafeLibraryContentRepair(assignment, inspection.source);');
  const call = handler.indexOf('await teacherAdmin.repairCollapsedQuestions({ assignmentId: assignment.id, sourceAssignmentId: inspection.source.id, });');
  assert.ok(check > 0 && call > check, 'the check runs before the server is asked');
  assert.equal(handler.split('teacherAdmin.').length - 1, 1, 'one call');
  // No list of questions, no stamp and no record leaves the browser; nothing is written from here.
  assert.doesNotMatch(handler, /writeBatch|updateDoc|setDoc|runTransaction|batch\.|emptyQuestionRecord|gradesByAssignment|contentRepair|repairedQuestionIndices/);
  // What is said is the server's count.
  assert.match(handler, /freshAttemptsSentence\(Number\(result\?\.affectedStudentCount\) \|\| 0, repaired\)/);
  assert.match(read('src/auth/authService.js'), /repairCollapsedQuestions: \(payload\) =>\s+callable\('repairCollapsedQuestions'\)\(payload\)/);
});

test('what the teacher is told: the server\'s count, in the owner\'s words', () => {
  assert.equal(freshAttemptsSentence(1), '1 student in this lesson’s classes had work on this assignment and has fresh attempts on the repaired question. Their other work is kept.');
  assert.equal(freshAttemptsSentence(3), '3 students in this lesson’s classes had work on this assignment and have fresh attempts on the repaired question. Their other work is kept.');
  assert.equal(freshAttemptsSentence(3, 2), '3 students in this lesson’s classes had work on this assignment and have fresh attempts on the repaired questions. Their other work is kept.');
  assert.equal(freshAttemptsSentence(0), 'No student in this lesson’s classes had work on this assignment, so no student record was changed.');
  for (const words of [freshAttemptsSentence(0), freshAttemptsSentence(2)]) assert.doesNotMatch(words, /Firestore|permission|undefined|NaN|\bnull\b/i);
});

test('the module is fetched with the lesson actions and the Assignments screen, both asked for on demand, and by nothing a first load fetches', () => {
  const importers = [];
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(js|jsx)$/.test(entry.name) && readFileSync(full, 'utf8').includes('repairedLessonStudents')) importers.push(path.relative(repo, full));
  });
  walk(path.join(repo, 'src'));
  assert.deepEqual(importers.sort(), ['src/app/teacher/assignmentsTabView.jsx', 'src/app/teacher/workspaceAssignmentActions.js']);
  // The Assignments screen's JSX is itself code asked for on demand (src/app/teacher/teacherPanels.js).
  assert.match(readFileSync(path.join(repo, 'src/app/teacher/teacherPanels.js'), 'utf8'), /assignmentsView = onDemandCode\(\(\) => import\('\.\/assignmentsTabView\.jsx'\)\)/);
});

test('the lesson\'s other teacher reads who ran a repair, when and for how many students (Q415)', () => {
  const record = { eventId: 'e1', at: '2026-12-20T15:04:00.000Z', byUid: 'uid-1', byName: 'Ms. Lee', questionIds: ['g1'], questionIndices: [1], students: 3 };
  const when = new Date('2026-12-20T15:04:00.000Z').toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  const say = (lesson) => questionRepairLines(lesson, { locale: 'en-US' });
  assert.deepEqual(say({ questionRepairs: [record] }), [{ key: 'e1', text: `A question was repaired from the original on ${when} by Ms. Lee. 3 students had work on this assignment and got fresh attempts on that question.` }]);
  // One student, no student, two questions.
  assert.match(say({ questionRepairs: [{ ...record, students: 1 }] })[0].text, /by Ms\. Lee\. 1 student had work on this assignment and got fresh attempts on that question\.$/);
  assert.match(say({ questionRepairs: [{ ...record, students: 0 }] })[0].text, /by Ms\. Lee\. No student had work on this assignment\.$/);
  assert.match(say({ questionRepairs: [{ ...record, questionIds: ['g1', 'g2'], students: 2 }] })[0].text, /^2 questions were repaired from the original on .+ by Ms\. Lee\. 2 students had work on this assignment and got fresh attempts on those questions\.$/);
  // No name on the record, or an address where a name should be: never an address, never the sign-in id.
  for (const byName of [undefined, null, '', '   ', 'lee@school.example']) {
    const text = say({ questionRepairs: [{ ...record, byName }] })[0].text;
    assert.match(text, / by a teacher of this lesson\. /);
    assert.doesNotMatch(text, /@|uid-1/);
  }
  // A time that cannot be read says no time; a count that is no count says no count.
  assert.equal(say({ questionRepairs: [{ ...record, at: 'soon', students: 'many' }] })[0].text, 'A question was repaired from the original by Ms. Lee.');
  // The newest first; a lesson with none, or with something that is no record, says nothing.
  assert.deepEqual(say({ questionRepairs: [record, { ...record, eventId: 'e2', at: '2026-12-21T15:04:00.000Z' }] }).map((line) => line.key), ['e2', 'e1']);
  for (const lesson of [undefined, {}, { questionRepairs: 'yes' }, { questionRepairs: [null, 'x', { at: record.at }] }]) assert.deepEqual(say(lesson), []);
});
