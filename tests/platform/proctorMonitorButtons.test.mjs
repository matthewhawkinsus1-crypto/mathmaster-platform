import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { SESSION_STATUS, proctorSessionControls } from '../../src/platform/assessment/secureExamNavigationModel.js';

// The live proctor monitor offered Pause for a test nobody had started and
// "+5 min" for a test with no time limit. The server refuses both
// (proctorExamAction), so a teacher pressed a button that could only fail.
const secureExam = createRequire(import.meta.url)('../../functions/lib/secureExam.js');
const row = (status, timeLimitSeconds = 3600) => secureExam.publicSession({ examSessionId: 's1', status, timeLimitSeconds }, { teacher: true });
const offered = (session) => Object.entries(proctorSessionControls(session)).filter(([, on]) => on).map(([name]) => name);

test('each status offers only what the server accepts, on the row the server sends', () => {
  const timed = Object.fromEntries(Object.values(SESSION_STATUS).map((status) => [status, offered(row(status))]));
  assert.deepEqual(timed, {
    not_started: ['canAddTime'],
    in_progress: ['canPause', 'canAddTime'],
    locked_proctor: ['canUnlock', 'canAddTime'],
    locked_integrity: ['canUnlock', 'canAddTime'],
    submitted: [],
    force_submitted: [],
    time_expired: [],
  });
});

test('a test with no time limit is never offered more time', () => {
  for (const status of Object.values(SESSION_STATUS)) {
    assert.equal(proctorSessionControls(row(status, null)).canAddTime, false, status);
  }
  assert.equal(proctorSessionControls({ status: 'in_progress' }).canAddTime, true, 'a row that does not say keeps the button');
});

test('the rules read are the server\'s own', () => {
  const server = readFileSync('functions/testCycleFunctions.js', 'utf8');
  const action = server.slice(server.indexOf('exports.proctorExamAction'), server.indexOf('const TEST_CYCLE_MAX_BATCH_STUDENTS'));
  assert.match(action, /action === "lock" && session\.status !== "in_progress"/);
  assert.match(action, /action === "extendTime" && secureExam\.timeLimitSecondsOf\(session\) === null/);
  assert.match(action, /action === "unlock" && !secureExam\.LOCKED_STATES\.has\(session\.status\)/);
});

test('each button stands behind its own rule', () => {
  const monitor = readFileSync('src/components/assessment/ProctorLiveMonitor.jsx', 'utf8');
  assert.match(monitor, /const \{ canUnlock, canPause, canAddTime \} = proctorSessionControls\(session\);/);
  for (const [rule, action] of [['canUnlock', 'unlock'], ['canPause', 'lock'], ['canAddTime', 'extendTime']]) {
    const uses = monitor.split(`act(session, '${action}'`).length - 1;
    assert.equal(uses, 1, `${action} is pressed from one place`);
    assert.match(monitor, new RegExp(`\\{${rule} && <button[^>]*disabled=\\{busyId === session\\.examSessionId\\} onClick=\\{\\(\\) => act\\(session, '${action}'`));
  }
});
