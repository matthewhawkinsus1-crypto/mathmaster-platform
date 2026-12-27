// The proctor monitor's "Submit" ends a student's test for good, beside
// "+5 min". It asks first, and only a yes submits (first-hour review,
// finding 57). Driven by mouse and keyboard in
// tests/browser/teacherWorkflow/proctorSubmitJourneys.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { proctorSubmitQuestion } from '../../src/platform/assessment/proctorSubmitQuestion.js';

const SESSION = { title: 'Digital SAT Math', answeredQuestions: 3, requiredQuestions: 10, releasePolicy: 'automatic' };

test('the question names the test and the student, and says what happens', () => {
  const asked = proctorSubmitQuestion(SESSION, 'Parker Adler');
  assert.equal(asked.title, 'Submit Digital SAT Math for Parker Adler?');
  assert.deepEqual(asked.message.split('\n'), [
    'This ends the test now, and you cannot undo it.',
    'Answered so far: 3 of 10. A question with no answer earns no credit.',
    'The student sees the score, the answers and the worked solutions right away.',
  ]);
  assert.equal(asked.tone, 'danger');
  assert.deepEqual([asked.confirmLabel, asked.cancelLabel], ['Submit the test', 'Keep it open']);
});

test('it says who sees the results next, as the server will do it', () => {
  const last = (session) => proctorSubmitQuestion({ ...SESSION, ...session }, 'A').message.split('\n').pop();
  const waits = 'The student sees no results until you release them.';
  assert.equal(last({ releasePolicy: 'teacher' }), waits);
  assert.equal(last({ releasePolicy: undefined }), waits);
  // A course Test is never released by itself, whatever its policy says.
  assert.equal(last({ courseTest: { assignmentId: 'a' } }), waits);
  const server = readFileSync('functions/testCycleFunctions.js', 'utf8');
  assert.match(server, /if \(!session \|\| session\.releasePolicy !== "automatic" \|\| secureExam\.isCourseTestSession\(session\)\) return session;/, 'the server\'s own rule');
});

test('Submit asks, and only the question submits', () => {
  const monitor = readFileSync('src/components/assessment/ProctorLiveMonitor.jsx', 'utf8');
  assert.equal(monitor.match(/'forceSubmit'/g).length, 1, 'one place submits');
  assert.match(monitor, /if \(await confirm\(proctorSubmitQuestion\(session, rosterStudentLabel\(session\.studentId, students, session\.studentName\)\)\)\) await act\(session, 'forceSubmit'\);/);
  assert.match(monitor, /onClick=\{\(\) => submitAfterAsking\(session\)\}>Submit<\/button>/);
});
