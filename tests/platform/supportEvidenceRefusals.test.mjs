// A REFUSED SUPPORT RECORD IS NOT "ALREADY RECORDED"
// (src/platform/supportEvidence/supportEvidenceStore.js recordStudentSupportEvidence).
//
// The rules refuse the second write of a record with a fixed id, and refuse a
// record they do not accept, with the same words. Until 27 December every
// refusal was read as the first kind, so a record the rules would not accept
// was lost and nothing said so. Synthetic identities only.

import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

import { recordStudentSupportEvidence } from '../../src/platform/supportEvidence/supportEvidenceStore.js';
import { region } from './helpers/sourceContract.mjs';

const db = getFirestore(initializeApp({ projectId: 'demo-support-evidence-refusals', apiKey: 'none' }));
const REFUSED = Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
let stored;
beforeEach(() => {
  stored = new Map();
  globalThis.window = { localStorage: { getItem: (key) => stored.get(key) ?? null, setItem: (key, value) => { stored.set(key, value); } } };
});

let nextAssignment = 0;
/** Answers each write in turn: an error to throw, or null to accept. */
const send = async (answers, { deterministic = true, assignmentId = `A${nextAssignment += 1}`, supportId = 'text-to-speech' } = {}) => {
  const writes = []; const waits = []; const said = [];
  const result = await recordStudentSupportEvidence({
    db, deterministic,
    event: { studentId: 'S_ONE', classId: 'class-a', assignmentId, supportId, eventType: deterministic ? 'available' : 'used', profileRevisionId: 'r1', assignedTeacherEmail: 'teacher.a@example.test' },
    answer: async (ref, data) => { writes.push({ path: ref.path, data }); const refusal = answers[writes.length - 1]; if (refusal) throw refusal; },
    wait: async (ms) => { waits.push(ms); },
    log: { warn: (line) => { said.push(line); } },
  }).catch((error) => ({ thrown: error }));
  return { result, writes, waits, said, assignmentId };
};

test('a record this device saved, refused the second time, is already recorded: no second try and nothing said', async () => {
  const first = await send([null]);
  assert.equal(first.result.recorded, true);
  const again = await send([REFUSED], { assignmentId: first.assignmentId });
  assert.equal(again.result.alreadyRecorded, true);
  assert.equal(again.result.recorded, false);
  assert.deepEqual([again.writes.length, again.waits, again.said], [1, [], []]);
});

test('a refused record nobody saved is kept: said, sent once more after a minute, and answered as refused', async () => {
  const { result, writes, waits, said } = await send([REFUSED, REFUSED]);
  assert.equal(result.refused, true);
  assert.equal(result.alreadyRecorded, undefined);
  assert.equal(result.recorded, false);
  assert.deepEqual(waits, [60000]);
  assert.equal(writes.length, 2);
  assert.equal(writes[0].path, writes[1].path);
  assert.deepEqual(writes[0].data, writes[1].data);
  assert.equal(said.length, 2);
});

test('accepted the second time, it is recorded, and known from then on', async () => {
  const late = await send([REFUSED, null]);
  assert.equal(late.result.recorded, true);
  assert.equal((await send([REFUSED], { assignmentId: late.assignmentId })).result.alreadyRecorded, true);
});

test('every record one opening saves is known, not only the newest', async () => {
  const { assignmentId } = await send([null]);
  await send([null], { assignmentId, supportId: 'calculator' });
  await send([null], { assignmentId, supportId: 'high-contrast' });
  for (const supportId of ['text-to-speech', 'calculator', 'high-contrast']) {
    assert.equal((await send([REFUSED], { assignmentId, supportId })).result.alreadyRecorded, true, supportId);
  }
  // Read from the device, too, not only from this page: another tab saved it.
  const kept = JSON.parse([...stored.values()][0]);
  assert.equal(new Set(kept).size >= 3, true);
});

test('one support\'s saved record does not answer for another\'s', async () => {
  const { assignmentId } = await send([null]);
  assert.equal((await send([REFUSED, REFUSED], { assignmentId, supportId: 'calculator' })).result.refused, true);
});

test('a "used" record has an id of its own, so its refusal is never "already recorded"', async () => {
  const { result, said } = await send([REFUSED, REFUSED], { deterministic: false });
  assert.equal(result.refused, true);
  assert.doesNotMatch(said[0], /another device/);
  assert.equal(stored.size, 0);
});

test('any other failure is thrown as before', async () => {
  const offline = Object.assign(new Error('unavailable'), { code: 'unavailable' });
  const { result, writes } = await send([offline]);
  assert.equal(result.thrown, offline);
  assert.equal(writes.length, 1);
});

test('without storage the page remembers for itself; broken storage breaks nothing', async () => {
  globalThis.window.localStorage = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
  const { result, assignmentId } = await send([null]);
  assert.equal(result.recorded, true);
  assert.equal((await send([REFUSED], { assignmentId })).result.alreadyRecorded, true);
  globalThis.window.localStorage = { getItem: () => '{"not":"a list"}', setItem: () => {} };
  assert.equal((await send([REFUSED, REFUSED])).result.refused, true);
});

test('the device and the console hold no student, assignment or support', async () => {
  const { assignmentId } = await send([null]);
  const { said } = await send([REFUSED, REFUSED]);
  const kept = [...stored.values()].join('');
  assert.match(kept, /^\["[0-9a-z]+"(,"[0-9a-z]+")*\]$/);
  for (const text of [kept, ...said]) for (const word of ['S_ONE', assignmentId, 'text-to-speech', 'teacher.a']) assert.ok(!text.includes(word), `${word} in ${text}`);
});

test('App asks again for a refused record the next time the assignment is opened, and tells the student nothing', () => {
  const app = readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8');
  const recorder = region(app, 'const recordStudentSupportEvidence = (', '\n  };', 'student recorder');
  assert.match(recorder, /\.catch\(\(\) => \(\{ refused: true \}\)\)\.then\(\(\{ refused \}\) => \{\s*if \(!refused\) return;\s*supportEvidenceSeenRef\.current\.delete\(key\);\s*if \(deterministic\) launchedSupportKeyRef\.current = '';/);
  assert.doesNotMatch(recorder, /toast|setMessage|alert\(/i);
});
