import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import {
  SPOTLIGHT_FRAME_DEBOUNCE_MS,
  buildSpotlightFrame,
  createSpotlightPublisher,
  isActiveSpotlightRequest,
  publicStudentLabel,
  scheduleSpotlightExpiry,
  SPOTLIGHT_MAX_FRAME_BYTES,
} from '../../src/platform/liveSpotlight.js';
import { spotlightWatchableStudents } from '../../src/platform/liveSpotlightQueries.js';

import { appFactorySeam, appFactorySource, appHookSource, positionalHookSource } from './helpers/appScreens.mjs';
import { ISOLATION_TABLES, decision } from './helpers/isolationTables.mjs';

const require = createRequire(import.meta.url);
const spotlightCleanup = require('../../functions/lib/liveSpotlight.js');

test('Spotlight frame contains current sanitized work but no grading secrets or URLs', () => {
  const frame = buildSpotlightFrame({
    assignmentId: 'A1', assignmentTitle: 'Linear Functions', questionIndex: 2,
    studentLabel: 'Jordan H.',
    question: { type: 'graph', prompt: 'Graph y=2x+1', answerKey: 'secret', solution: 'secret', url: 'https://other-tab.example', graph: { points: [[0, 1]], expectedPoints: [[2, 5]] } },
    answerState: { response: 'y=2x+1', isCorrect: true, score: 100, parts: [{ id: 'line', value: 'y=2x+1', correctAnswer: 'secret' }], questionDetails: { plottedPoints: [[0, 1]], browserHistory: ['private'] } },
  });
  const serialized = JSON.stringify(frame);
  assert.match(serialized, /Graph y=2x\+1/);
  assert.match(serialized, /plottedPoints/);
  assert.doesNotMatch(serialized, /secret|other-tab|browserHistory|isCorrect|score|expectedPoints/);
  assert.equal(frame.studentLabel, 'Jordan H.');
});

test('final Spotlight payload remains within the byte cap for huge permitted table and graph data', () => {
  const huge = 'x'.repeat(4000);
  const frame = buildSpotlightFrame({
    assignmentId: 'A1', assignmentTitle: 'Large representations', questionIndex: 0, studentLabel: 'Jordan H.',
    question: {
      prompt: huge,
      directions: huge,
      table: Array.from({ length: 20 }, (_, row) => Array.from({ length: 10 }, (_, column) => `${row}:${column}:${huge}`)),
      graph: { functions: Array.from({ length: 20 }, (_, index) => ({ label: huge, expression: `${index}x+${huge}` })) },
    },
    answerState: { questionDetails: { points: Array.from({ length: 120 }, (_, index) => [index, huge]) } },
  });
  assert.ok(new TextEncoder().encode(JSON.stringify(frame)).length <= SPOTLIGHT_MAX_FRAME_BYTES);
  assert.equal(frame.schemaVersion, 1);
  assert.equal(frame.assignmentId, 'A1');
  assert.equal(frame.truncated, true);
});

test('every Spotlight session requires a current accepted request', () => {
  const accepted = { status: 'accepted', expiresAtMs: 2000 };
  assert.equal(isActiveSpotlightRequest(accepted, 1000), true);
  assert.equal(isActiveSpotlightRequest({ ...accepted, status: 'requested' }, 1000), false);
  assert.equal(isActiveSpotlightRequest({ ...accepted, status: 'declined' }, 1000), false);
  assert.equal(isActiveSpotlightRequest({ ...accepted, status: 'stopped' }, 1000), false);
  assert.equal(isActiveSpotlightRequest(accepted, 2000), false);
  assert.equal(isActiveSpotlightRequest({ status: 'accepted' }, 1000), false);
});

test('publisher coalesces typing and the typing path does not await Firestore', async () => {
  const timers = [];
  const writes = [];
  const publisher = createSpotlightPublisher({
    publish: async (value) => writes.push(value),
    setTimer: (callback, delay) => { timers.push({ callback, delay, cleared: false }); return timers.length; },
    clearTimer: (id) => { if (timers[id - 1]) timers[id - 1].cleared = true; },
  });
  assert.equal(publisher.schedule({ text: 'a' }), undefined);
  assert.equal(publisher.schedule({ text: 'ab' }), undefined);
  assert.equal(publisher.schedule({ text: 'abc' }), undefined);
  assert.equal(timers.at(-1).delay, SPOTLIGHT_FRAME_DEBOUNCE_MS);
  assert.equal(writes.length, 0);
  timers.at(-1).callback();
  await Promise.resolve();
  await Promise.resolve();
  assert.deepEqual(writes, [{ text: 'abc' }]);
  publisher.stop();
  publisher.schedule({ text: 'must not publish' });
  assert.equal(writes.length, 1);
});

test('hard expiry fires without a Firestore event and cancellation disarms stale sessions', () => {
  const timers = [];
  const cleared = [];
  let expired = 0;
  const cancel = scheduleSpotlightExpiry({
    request: { expiresAtMs: 1500 }, nowValue: 1000,
    onExpire: () => { expired += 1; },
    setTimer: (callback, delay) => { timers.push({ callback, delay }); return 41; },
    clearTimer: (id) => cleared.push(id),
  });
  assert.equal(timers[0].delay, 500);
  assert.equal(expired, 0);
  timers[0].callback();
  assert.equal(expired, 1);
  cancel();
  assert.deepEqual(cleared, [41]);

  const staleTimers = [];
  let staleExpired = false;
  const cancelStale = scheduleSpotlightExpiry({
    request: { expiresAtMs: 2000 }, nowValue: 1000,
    onExpire: () => { staleExpired = true; },
    setTimer: (callback) => { staleTimers.push(callback); return 9; },
    clearTimer: () => staleTimers.splice(0),
  });
  cancelStale();
  assert.equal(staleTimers.length, 0);
  assert.equal(staleExpired, false);
});

test('projector label defaults to first name and last initial', () => {
  assert.equal(publicStudentLabel({ firstName: 'Jordan', lastName: 'Hawkins' }), 'Jordan H.');
  assert.equal(publicStudentLabel({ displayName: 'Jordan Hawkins' }), 'Jordan H.');
});

test('Spotlight wiring remains separate from presence, drafts, grades, attempts, and evidence', async () => {
  const [app, presence, rules, monitor, viewer] = await Promise.all([
    readFile(new URL('../../src/App.jsx', import.meta.url), 'utf8'),
    readFile(new URL('../../src/livePresence.js', import.meta.url), 'utf8'),
    readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'),
    readFile(new URL('../../src/components/teacher/LiveClassMonitor.jsx', import.meta.url), 'utf8'),
    readFile(new URL('../../src/components/teacher/StudentSpotlightView.jsx', import.meta.url), 'utf8'),
  ]);
  // Since the App split (slice 7), createStudentShellViews draws the
  // student's Spotlight notices (the only thing App read the module for), so
  // it is the module that imports it; createAssignmentWorkspaceView mounts
  // the question. App hands both the request, and the workspace the sender.
  const shellViews = appFactorySource('createStudentShellViews');
  const workspaceView = appFactorySource('createAssignmentWorkspaceView');
  for (const input of ['studentSpotlightRequest', 'respondToSpotlight']) {
    assert.ok(appFactorySeam('createStudentShellViews').parameters.includes(input), `App hands the shell views ${input}`);
  }
  for (const input of ['studentSpotlightRequest', 'publishSpotlightWork']) {
    assert.ok(appFactorySeam('createAssignmentWorkspaceView').parameters.includes(input), `App hands the workspace view ${input}`);
  }
  assert.match(shellViews, /from '\.\.\/\.\.\/platform\/liveSpotlight\.js'/);
  // The question's frames go to publishSpotlightWork, and only while a
  // request exists: its identity follows the request, so the question sends
  // the frame on screen the moment Present Now is pressed (a memoised
  // QuestionEngine is drawn again only for a new prop).
  assert.match(workspaceView, /onSpotlightFrame=\{preview \? null : studentSpotlightRequest && publishSpotlightWork\}/);
  // Since the App split the request, the publisher and publishSpotlightWork
  // are useStudentSpotlight's, which App calls with the student and the
  // question on screen, for the request and the frame sender used above.
  const spotlight = appHookSource('useStudentSpotlight');
  assert.match(spotlight, /from '\.\.\/\.\.\/platform\/liveSpotlight\.js'/);
  const spotlightCall = app.match(/const \{([^}]*)\} = useStudentSpotlight\(\{([^}]*)\}\);/);
  assert.ok(spotlightCall, 'App takes what the hook returns');
  for (const output of ['studentSpotlightRequest', 'publishSpotlightWork']) {
    assert.match(spotlightCall[1], new RegExp(`[{,\\s]${output}[,\\s}]`), output);
    assert.match(spotlight, new RegExp(`\\n  return \\{[^}]*[{,\\s]${output}[,\\s}][^}]*\\};\\n\\}`), output);
  }
  for (const input of ['user', 'activeAssignmentId', 'currentQuestionIndex', 'activeAssignmentData', 'studentRecord']) {
    assert.match(spotlightCall[2], new RegExp(`[{,\\s]${input}[,\\s}]`), input);
  }
  assert.match(spotlight, /const publishSpotlightWork = useCallback\([\s\S]*?\}, \[studentSpotlightRequest, /);
  assert.match(shellViews, /Present Now/);
  assert.match(shellViews, /Stop Presenting/);
  assert.doesNotMatch(presence, /liveSpotlightFrames|studentWorkspaceDrafts/);
  assert.match(rules, /match \/liveSpotlightFrames\/\{requestId\}/);
  // A workspace draft is read by its own student and (slice R) a district administrator of its district, never by
  // a teacher: Spotlight's frames are the only way a teacher sees work in progress. Asked of the measured decisions
  // (the isolation tables, held equal to the rules in the emulator by npm run test:rules), with the district switch
  // off and on, not of the read's wording: since the rules promotion it is also district-checked.
  for (const [name, table] of Object.entries(ISOLATION_TABLES)) {
    assert.equal(decision(table, 'studentWorkspaceDrafts', 'get', 'student'), 'allowed', `${name}: the student's own draft`);
    assert.equal(decision(table, 'studentWorkspaceDrafts', 'get', 'districtAdministrator'), 'allowed', `${name}: the district administrator`);
    assert.equal(decision(table, 'studentWorkspaceDrafts', 'get', 'teacher'), 'refused', `${name}: a teacher reads no draft`);
    assert.equal(decision(table, 'liveSpotlightFrames', 'get', 'teacher'), 'allowed', `${name}: the teacher reads the frames`);
  }
  const draftsRead = rules.slice(rules.indexOf('match /studentWorkspaceDrafts/{draftId}'));
  assert.match(draftsRead, /^match \/studentWorkspaceDrafts\/\{draftId\}[\s\S]*?allow read: if [^;]*\badminHere\(\)[^;]*\bownsStudent\(/);
  // The same region in the hook: from publishSpotlightWork to the hook's
  // return (in App it ran to the support-history comment that still follows
  // the hook's call).
  const publishStart = spotlight.indexOf('const publishSpotlightWork = useCallback(');
  const publishEnd = spotlight.indexOf('\n  return { studentSpotlightRequest', publishStart);
  assert.ok(publishStart !== -1 && publishEnd > publishStart, 'the publishing region');
  assert.doesNotMatch(spotlight.slice(publishStart, publishEnd), /gradesByAssignment|assignmentActivity|evidence|passback|attemptCount/);
  const callAt = app.indexOf('useStudentSpotlight({');
  // Since the App split the support-history effect and its comment are
  // useTeacherActionCenterData's first lines, so the region now ends at that
  // hook's call in App, which is where the comment was.
  const actionCenterData = positionalHookSource('useTeacherActionCenterData');
  assert.match(actionCenterData, /\n\) \{\n  \/\/ Persistent support\/intervention/, 'the support history opens the hook that follows');
  const supportAt = app.indexOf('useTeacherActionCenterData(', callAt);
  assert.ok(callAt !== -1 && supportAt > callAt, 'the hook is called where the code was');
  assert.doesNotMatch(app.slice(callAt, supportAt), /gradesByAssignment|assignmentActivity|evidence|passback|attemptCount/);
  assert.match(monitor, /activeTeacherSpotlightQueries\(db, \{[\s\S]*teacherEmail, classId: activeClassId, studentIds: spotlightStudentIds/);
  assert.match(monitor, /entry\.classId === activeClassId/);
  assert.match(monitor, /!row\.live\?\.assignmentId/);
  assert.doesNotMatch(viewer, /JSON\.stringify|QuestionEngine/);
});

test('active-class selection cannot project a Spotlight from another class', () => {
  const requests = [
    { id: 'a', classId: 'class-a', status: 'accepted', expiresAt: { toMillis: () => 3000 } },
    { id: 'b', classId: 'class-b', status: 'accepted', expiresAt: { toMillis: () => 4000 } },
  ];
  const select = (activeClassId) => requests.filter((entry) => entry.classId === activeClassId && entry.expiresAt.toMillis() > 2000);
  assert.deepEqual(select('class-a').map((entry) => entry.id), ['a']);
  assert.deepEqual(select('class-b').map((entry) => entry.id), ['b']);
});

test('expired frames alone are eligible for server cleanup', () => {
  assert.equal(spotlightCleanup.expiredSpotlightFrame({ expiresAt: { toMillis: () => 999 } }, 1000), true);
  assert.equal(spotlightCleanup.expiredSpotlightFrame({ expiresAt: { toMillis: () => 1001 } }, 1000), false);
  assert.equal(spotlightCleanup.expiredSpotlightFrame({}, 1000), false);
});

test('Spotlight subscriptions have the required bounded-query indexes', async () => {
  const indexes = JSON.parse(await readFile(new URL('../../firestore.indexes.json', import.meta.url), 'utf8'));
  const spotlight = indexes.indexes.filter((entry) => entry.collectionGroup === 'liveSpotlightRequests');
  const signatures = spotlight.map((entry) => entry.fields.map((field) => field.fieldPath).join(','));
  assert.ok(signatures.includes('teacherEmail,classId,studentId,status,expiresAt'));
  assert.ok(signatures.includes('studentId,status,expiresAt'));
});

test('the monitor watches only students whose own row holds the class id', async () => {
  const students = [{ id: 'a', classId: 'c1' }, { id: 'b', classPeriod: 'Period 1' }, { id: 'c', classId: 'c2' }, null];
  assert.deepEqual(spotlightWatchableStudents(students, 'c1'), [students[0]]);
  assert.deepEqual(spotlightWatchableStudents(students, ''), []);
  const monitor = await readFile(new URL('../../src/components/teacher/LiveClassMonitor.jsx', import.meta.url), 'utf8');
  assert.match(monitor, /const spotlightRosterKey = [^;]*?spotlightWatchableStudents\(studentsInClass\(\{ students, classes, classId: activeClassId \}\), activeClassId\)/);
});
