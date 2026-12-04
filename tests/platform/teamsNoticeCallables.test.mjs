// The TEAMS email callables (functions/parentNoticeFunctions.js) only
// authorize and translate: the rules are teamsNotices.test.mjs and the queue
// teamsNoticeOutbox.test.mjs. These pin what those cannot: who may call each,
// that queueing is the class's own teacher of record only (not even the root
// administrator), that the module is deployed, and that its collections are
// server-only with the indexes its queries need.

import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { functionsDeclaration, functionsModuleDefining } from './helpers/functionsBackendSource.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const CALLABLES = ['prepareTeamsNotices', 'saveTeamsNoticeDefault', 'queueTeamsNotices', 'listTeamsNotices', 'resolveTeamsNotice', 'teamsNoticeOutbox'];
const body = (name) => executableSource(functionsDeclaration(name));

test('every TEAMS email callable is in parentNoticeFunctions.js, for a signed-in teacher, checked first', () => {
  for (const name of CALLABLES) {
    assert.equal(functionsModuleDefining(name).path, 'functions/parentNoticeFunctions.js', `${name} is deployed from its domain module`);
    const source = body(name);
    const teacher = source.indexOf('await requireTeacher(request)');
    assert.ok(teacher > 0, `${name} requires a teacher`);
    const firstUse = source.search(/noticeOutbox\.|noticeClassAuthority\(/);
    assert.ok(firstUse > teacher, `${name} checks the teacher before anything else`);
  }
});

test('preparing and queueing a class\'s email is its teacher of record\'s alone', () => {
  const authority = executableSource(functionsDeclaration('noticeClassAuthority'));
  assert.match(authority, /if \(!email \|\| teacherOfRecord !== email\) \{\s*throw new HttpsError\("permission-denied"/);
  assert.doesNotMatch(authority, /rootAdmin/i, 'not even the root administrator: it goes out from the teacher\'s TEAMS');
  for (const name of ['prepareTeamsNotices', 'queueTeamsNotices']) {
    assert.match(body(name), /const authority = await noticeClassAuthority\(db, request, request\.data\?\.classId\);/, name);
    assert.match(body(name), /teacherEmail: authority\.email,\s*classId: authority\.classId,/, `${name} uses the checked class and teacher, not the browser's`);
  }
});

test('the queue takes from the browser only the ticked students, the text and the confirmed count', () => {
  const queue = body('queueTeamsNotices');
  assert.match(queue, /familyCount: Number\(request\.data\?\.familyCount\),/);
  assert.doesNotMatch(queue, /request\.data\?\.(average|students|sectionRef|mode|sis)/, 'averages, sections and the mode are the server\'s own');
});

test('the extension\'s door names itself and an attempt; only status needs neither', () => {
  const door = body('teamsNoticeOutbox');
  assert.ok(door.indexOf('RUNNER_ID.test(runnerId)') < door.indexOf('action === "claim"'));
  assert.ok(door.indexOf('ATTEMPT_ID.test(attemptId)') < door.indexOf('action === "start"'));
  assert.match(door, /teacherEmail: email/);
});

test('functions/index.js loads the module', () => {
  assert.match(readFileSync('functions/index.js', 'utf8'), /require\("\.\/parentNoticeFunctions"\),/);
});

test('the jobs and saved texts are server-only; Parent Contacts takes the new reason', () => {
  const rules = readFileSync('firestore.rules', 'utf8');
  assert.match(rules, /match \/teamsNoticeJobs\/\{jobId\} \{ allow read, write: if false; \}/);
  assert.match(rules, /match \/teamsNoticeSettings\/\{teacherEmail\} \{ allow read, write: if false; \}/);
  assert.match(rules, /request\.resource\.data\.category in \['academics', 'failingGrade', /);
});

test('the queries the queue makes have their indexes', () => {
  const indexes = JSON.parse(readFileSync('firestore.indexes.json', 'utf8')).indexes
    .filter((entry) => entry.collectionGroup === 'teamsNoticeJobs')
    .map((entry) => entry.fields.map((field) => field.fieldPath).join(','));
  assert.deepEqual(indexes.sort(), ['teacherOfRecord,queuedAtMs', 'teacherOfRecord,state']);
  const outbox = readFileSync('functions/lib/teamsNoticeOutbox.js', 'utf8');
  assert.match(outbox, /\.where\("teacherOfRecord", "==", teacher\)\.where\("state", "in", \["queued", "claimed"\]\)/);
  assert.match(outbox, /\.where\("teacherOfRecord", "==", lower\(teacherEmail\)\)\.where\("queuedAtMs", ">=", since\)/);
});
