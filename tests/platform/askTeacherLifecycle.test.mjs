// TT26: "Ask my teacher" after a class changes hands, while class is in
// session or projected, and over time.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  ASK_TEACHER_RETENTION_DAYS,
  askTeacherQuestionExpired,
  questionHandover,
} from '../../functions/shared/askTeacherLifecycle.mjs';
import { componentSource, executableSource, region } from './helpers/sourceContract.mjs';
import { functionsBackendSource, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';

const rawIndex = functionsBackendSource();
const index = executableSource(rawIndex);
const DAY = 24 * 60 * 60 * 1000;

test('a question follows the student to the new teacher of record, waiting or answered, and to nobody when there is none', () => {
  const asked = { teacherEmail: 'old@school.org', classId: 'c1' };
  for (const status of ['open', 'answered']) {
    const question = { ...asked, status, answeredBy: 'old@school.org' };
    assert.deepEqual(questionHandover(question, { teacherOfRecord: 'New@School.org', classId: 'c1' }), { teacherEmail: 'new@school.org', classId: 'c1' });
    assert.deepEqual(questionHandover(question, { teacherOfRecord: 'new@school.org', classId: 'c2' }), { teacherEmail: 'new@school.org', classId: 'c2' });
    assert.equal(questionHandover(question, { teacherOfRecord: 'old@school.org', classId: 'c1' }), null, 'nothing moved');
    assert.deepEqual(questionHandover(question, null), { teacherEmail: null, classId: null }, 'taken off every class');
    assert.deepEqual(questionHandover(question, { teacherOfRecord: '', classId: 'c1' }), { teacherEmail: null, classId: 'c1' });
  }
  assert.equal(questionHandover({ teacherEmail: null, classId: null }, null), null, 'nobody already');
});

test('the handover runs wherever a student\'s teacher of record changes', () => {
  const reauthorize = executableSource(region(rawIndex, 'async function reauthorizeStudentRecords(', '// Class Points accounts and transactions', 'reauthorizeStudentRecords'));
  assert.match(reauthorize, /counts\.askTeacherQuestions = await handOverTeacherQuestions\(db, studentId, classRecord, apply\);/);
  const handover = region(index, 'async function handOverTeacherQuestions(', '\n}\n', 'the handover');
  assert.match(handover, /\.where\("studentId", "==", studentId\)/);
  assert.doesNotMatch(handover, /"status"/, 'answered ones too');
  assert.match(handover, /lifecycle\.questionHandover\(entry\.data\(\) \|\| \{\}, classRecord\)/);
  // The older one-student path runs the same rewrite: tests/integration/accessMoves.test.mjs.
});

test('a question and its answer are kept one school year after their last change', () => {
  assert.equal(ASK_TEACHER_RETENTION_DAYS, 365);
  const now = Date.UTC(2027, 5, 1);
  const at = (daysAgo) => ({ toMillis: () => now - daysAgo * DAY });
  assert.equal(askTeacherQuestionExpired({ updatedAt: at(366) }, now), true);
  assert.equal(askTeacherQuestionExpired({ updatedAt: at(364) }, now), false);
  assert.equal(askTeacherQuestionExpired({ answeredAt: at(400) }, now), true, 'the latest change it has');
  assert.equal(askTeacherQuestionExpired({}, now), false, 'nothing to go by: kept');
  const job = topLevelDeclaration(index, 'exports.expireAskTeacherQuestions');
  assert.match(job, /invoker: "private"/);
  assert.match(job, /const cutoff = new Date\(Date\.now\(\) - lifecycle\.ASK_TEACHER_RETENTION_MS\);/);
  assert.match(job, /\.where\("updatedAt", "<", cutoff\)\.limit\(400\)/);
  assert.match(job, /batch\.delete\(entry\.ref\)/);
});

test('while a class is in session or the room tiles are projected, only the count shows', () => {
  const home = componentSource('src/TeacherHome.jsx');
  assert.match(home, /<StudentQuestionsPanel\s+withheld=\{teachingNow \|\| roomProjected\}/);
  // The monitor tells Home, whose handler sets what the panel is withheld by
  // (and tells the page: platform/teacher/roomProjection.js).
  assert.match(home, /onProjectingChange=\{reportRoomProjected\}/);
  assert.match(region(executableSource(home), 'const reportRoomProjected = useCallback(', '}, []);', 'reportRoomProjected'), /setRoomProjected\(Boolean\(projected\)\);/);
  const monitor = componentSource('src/components/teacher/LiveClassMonitor.jsx');
  assert.match(monitor, /onProjectingChange\?\.\(projecting\);/);
  const panel = executableSource(componentSource('src/components/teacher/StudentQuestionsPanel.jsx'));
  const withheld = region(panel, 'if (withheld) {', '\n  }\n', 'the withheld view');
  assert.doesNotMatch(withheld, /<details|QuestionRow|question\.text|studentName|resolveRosterStudentName/, 'no name, no words, nothing to open');
  assert.match(withheld, /waiting\.length/);
});
