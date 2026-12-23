// A SHARED CHROMEBOOK: what a Live Challenge keeps in the browser is one
// student's, and goes when they sign out. On main before this, no key named the
// student: the next student in the same round sent the first one's locked
// answer as their own. The whole journey, in a browser against the real server
// code, is tests/browser/liveChallengeSharedDeviceQa.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deviceRoomKey, isAnotherStudentsKey } from '../../src/platform/liveChallenge/challengeDeviceKeys.js';
import { LINE_QUEUE_KEY_PREFIX, lineQueueKey } from '../../src/platform/liveChallenge/lineGraphSession.js';
import { RUSH_QUEUE_KEY_PREFIX, rushQueueKey } from '../../src/platform/liveChallenge/rushSession.js';
import { missedRoundsStorageKey } from '../../src/platform/liveChallenge/challengeMissedRounds.js';
import { clearLiveChallengeWork } from '../../src/auth/deviceProgressStorage.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (file) => executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
const memoryStorage = (keys = []) => {
  const store = new Map(keys.map((key) => [key, '{}']));
  return {
    get length() { return store.size; },
    key: (index) => [...store.keys()][index] ?? null,
    getItem: (key) => store.get(key) ?? null,
    removeItem: (key) => store.delete(key),
    keys: () => [...store.keys()],
  };
};

const pendingKeyOf = (roomId, studentId) => `live-challenge-pending-${deviceRoomKey(roomId, studentId)}-0-1`;

test('two students in the same round never share a key, whatever their ids look like', () => {
  const ids = ['ana', 'Ana', 'ana-1', 'ana~1', 'ana-1-0', 'an', 'a b', 'ana%2D1', "o'neil", 'é', '1', '12'];
  assert.equal(new Set(ids.map((id) => deviceRoomKey('room', id))).size, ids.length);
  for (const mine of ids) {
    for (const other of ids) {
      assert.equal(isAnotherStudentsKey(pendingKeyOf('room', other), mine), other !== mine, `${other} read by ${mine}`);
    }
  }
  assert.equal(deviceRoomKey('room', 'ana'), deviceRoomKey('room', ' ana '), 'one student, one key');
});

test('with no student the key is the room\'s own, and a key that names nobody is nobody\'s', () => {
  for (const nobody of [null, undefined, '', '  ']) assert.equal(deviceRoomKey('dry-1', nobody), 'dry-1');
  assert.equal(isAnotherStudentsKey('live-challenge-pending-room-0-1', 'ana'), false, 'left from before keys named the student');
  assert.equal(isAnotherStudentsKey(pendingKeyOf('room', 'ana'), null), true, 'a screen with no student leaves a student\'s work alone');
  assert.equal(isAnotherStudentsKey(null, 'ana'), false);
});

test('opening a round forgets this student\'s other queues and any that name nobody, never another student\'s', () => {
  for (const [file, clearName, keyOf, prefix, prefixName] of [
    ['src/components/liveChallenge/GraphFeatureRushRound.jsx', 'clearStaleRushQueues', rushQueueKey, RUSH_QUEUE_KEY_PREFIX, 'RUSH_QUEUE_KEY_PREFIX'],
    ['src/components/liveChallenge/LineGraphRound.jsx', 'clearStaleLineQueues', lineQueueKey, LINE_QUEUE_KEY_PREFIX, 'LINE_QUEUE_KEY_PREFIX'],
  ]) {
    // The screen's own function, run as written.
    const source = region(read(file), `export const ${clearName} = `, '\n};', clearName).replace('export const', 'const');
    const clearStaleOn = new Function('window', prefixName, 'isAnotherStudentsKey', `${source}\n};\nreturn ${clearName};`);
    const now = keyOf(deviceRoomKey('room', 'ana'), 1, 1);
    const anasOld = keyOf(deviceRoomKey('room', 'ana'), 0, 1);
    const bens = keyOf(deviceRoomKey('room', 'ben'), 1, 1);
    const nobodys = keyOf('room', 1, 1);
    const storage = memoryStorage([now, anasOld, bens, nobodys, 'theme']);
    clearStaleOn({ localStorage: storage }, prefix, isAnotherStudentsKey)(now, 'ana');
    assert.deepEqual(storage.keys(), [now, bens, 'theme'], clearName);
  }
});

test('every key a live round keeps names the student, and each screen is told who that is', () => {
  const student = read('src/components/liveChallenge/LiveChallengeStudent.jsx');
  assert.match(student, /const deviceRoom = deviceRoomKey\(room\.roomId, studentId\);/);
  assert.match(student, /const pendingKey = `live-challenge-pending-\$\{deviceRoom\}-/);
  assert.match(student, /challengeResultKey\(deviceRoom, roundIndex, room\.roundVersion\)/);
  assert.match(student, /draftKey=\{`live-challenge-\$\{deviceRoom\}-\$\{roundIndex\}`\}/);
  // The one place that walks the store: another student's key is passed over first.
  assert.match(student, /const key = window\.localStorage\.key\(index\);\s*if \(isAnotherStudentsKey\(key, studentId\)\) continue;/);
  assert.doesNotMatch(student, /(?:read|write)LaunchDiagnostics\(roomId\b(?!\) => |, report\) => )/);
  for (const screen of ['GraphFeatureRushRound', 'LineGraphRound', 'ChallengeRound']) {
    const at = student.indexOf(`<${screen}\n`);
    assert.ok(at > 0, screen);
    assert.match(student.slice(at, student.indexOf('/>', at)), /\n\s*studentId=\{studentId\}\n/, screen);
  }
  assert.match(read('src/components/liveChallenge/GraphFeatureRushRound.jsx'), /persist \? rushQueueKey\(deviceRoomKey\(roomId, studentId\), /);
  assert.match(read('src/components/liveChallenge/LineGraphRound.jsx'), /persist \? lineQueueKey\(deviceRoomKey\(roomId, studentId\), /);
});

test('signing out, or another account taking over, clears every student\'s Live Challenge work and nothing else', () => {
  const kept = ['mathmaster.theme', 'mathmaster.liveChallenge.ownAnswers.v1', 'mathmaster:draft:v2:a1'];
  const storage = memoryStorage([
    ...kept,
    pendingKeyOf('room', 'ana'),
    pendingKeyOf('room', 'ben'),
    'live-challenge-pending-room-0-1',
    `live-challenge-result-${deviceRoomKey('room', 'ana')}-0-1`,
    `live-challenge-${deviceRoomKey('room', 'ana')}-0:step-algebra`,
    rushQueueKey(deviceRoomKey('room', 'ana'), 0, 1),
    lineQueueKey(deviceRoomKey('room', 'ana'), 0, 1),
  ]);
  const tab = memoryStorage([missedRoundsStorageKey(deviceRoomKey('room', 'ana')), `mm-live-challenge-launch-${deviceRoomKey('room', 'ana')}`, 'mm-live-challenge-session']);
  assert.equal(clearLiveChallengeWork({ storage, tab }), 9);
  assert.deepEqual(storage.keys(), kept);
  assert.deepEqual(tab.keys(), ['mm-live-challenge-session'], 'the tab\'s own id is not a student\'s work');
  assert.equal(clearLiveChallengeWork({ storage: null, tab: null }), 0);
  assert.equal(clearLiveChallengeWork({ storage: { get length() { throw new Error('blocked'); } }, tab: null }), 0, 'never throws');

  assert.match(read('src/auth/authService.js'), /export async function signOutSession\(\) \{[^}]*clearLiveChallengeWork\(\);[^}]*await signOut\(auth\);/);
  const provider = read('src/auth/AuthProvider.jsx');
  assert.match(provider, /if \(!firebaseUser\) \{[^}]*clearLiveChallengeWork\(\);[^}]*status: 'signedOut'/);
  assert.match(provider, /sessionUidRef\.current !== firebaseUser\.uid\) \{[^}]*clearLiveChallengeWork\(\);/);
});
