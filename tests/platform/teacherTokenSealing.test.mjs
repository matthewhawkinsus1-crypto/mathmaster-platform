// A TEACHER'S GOOGLE TOKENS: SEALED WHEN THE SWITCH IS ON, UNCHANGED WHILE IT
// IS OFF, AND READ IN EITHER FORM (functions/lib/classroom.js,
// SEAL_TEACHER_TOKENS; functions/shared/tokenSealing.mjs).
//
// Proven here, against an in-memory database:
//   - the switch ships off;
//   - off: saveTeacherTokens writes exactly what it wrote before, byte for
//     byte, and nothing asks for a key (with district stamping off, the undo
//     of R1; with stamping on as shipped, the same bytes and then `district`);
//   - on: it writes the sealed form, and the refresh token Google sends only
//     once is still kept across a refresh;
//   - either way, a read accepts plain and sealed tokens; a plain read never
//     asks for a key;
//   - the old single-teacher connection moves over in either form.

import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { isSealed, open, seal } from '../../functions/shared/tokenSealing.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { standInClaimNotRequired, standInOver } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const requireFromFunctions = createRequire(path.join(root, 'functions/lib/classroom.js'));

/* An in-memory Firestore: doc get/set (with merge) and a transaction. Every write is recorded as it was handed over. */
let documents = new Map();
let writes = [];
const snapshot = (docPath) => ({ exists: documents.has(docPath), data: () => (documents.has(docPath) ? structuredClone(documents.get(docPath)) : undefined) });
const write = (docPath, record, options) => {
  writes.push({ path: docPath, record, options });
  documents.set(docPath, options?.merge ? { ...(documents.get(docPath) || {}), ...structuredClone(record) } : structuredClone(record));
};
const docRef = (docPath) => ({ path: docPath, id: docPath.split('/').at(-1), get: async () => snapshot(docPath), set: async (record, options) => write(docPath, record, options) });
const db = {
  doc: docRef,
  collection: (name) => ({ doc: (id) => docRef(`${name}/${id}`) }),
  runTransaction: async (fn) => fn({ get: async (ref) => snapshot(ref.path), set: (ref, record, options) => write(ref.path, record, options) }),
};
requireFromFunctions('firebase-admin/firestore').getFirestore = () => db;
const classroom = requireFromFunctions('./classroom.js');

const KEY = randomBytes(32).toString('base64');
const keyRequests = [];
const provider = async () => { keyRequests.push('asked'); return { keyId: 'teacher-tokens-1', key: KEY, keysById: { 'teacher-tokens-1': KEY } }; };
const FIRST_CONSENT = Object.freeze({ access_token: 'ya29.first', refresh_token: '1//only-once', scope: 'classroom', token_type: 'Bearer', expiry_date: 1765400000000 });
const REFRESHED = Object.freeze({ access_token: 'ya29.second', expiry_date: 1765403600000 });
const NOW = '2026-12-10T15:00:00.000Z';
const CURRENT = resolveDistrictProfile().id;

/* Run with district stamping off (the undo of R1), restored after. */
const stampingOff = async (fn) => {
  const restore = standInOver({ stampNewWrites: false });
  try {
    return await fn();
  } finally {
    restore();
  }
};

const fresh = (t, { enabled = false, keyProvider = provider } = {}) => {
  documents = new Map();
  writes = [];
  keyRequests.length = 0;
  classroom.configureTokenSealing({ enabled, keyProvider });
  t.mock.timers.reset();
  t.mock.timers.enable({ apis: ['Date'], now: new Date(NOW) });
  t.after(() => classroom.configureTokenSealing());
};

test('the switch ships off', () => {
  assert.equal(classroom.SEAL_TEACHER_TOKENS, false);
  assert.match(executableSource(readFileSync(path.join(root, 'functions/lib/classroom.js'), 'utf8')), /^const SEAL_TEACHER_TOKENS = false;$/m);
});

test('off: a connect writes exactly what it wrote before, byte for byte, and no key is asked for (stamping off; as shipped, then its district)', async (t) => {
  // What saveTeacherTokens wrote before sealing existed, in its order.
  const before = { googleTokens: { ...FIRST_CONSENT }, connectionState: 'connected', lastError: null, googleAccountEmail: 'Teacher@School.example', updatedAt: NOW };
  for (const [stamping, expected] of [['off', before], ['on', { ...before, district: CURRENT }]]) {
    const connect = async () => {
      fresh(t);
      await classroom.saveTeacherTokens({ ...FIRST_CONSENT }, 'teacher-1', { googleAccountEmail: 'Teacher@School.example' });
    };
    // eslint-disable-next-line no-await-in-loop
    await (stamping === 'off' ? stampingOff(connect) : connect());
    assert.equal(writes.length, 1, `stamping ${stamping}`);
    assert.equal(writes[0].path, 'teacherIntegrations/teacher-1');
    assert.deepEqual(writes[0].options, { merge: true });
    assert.equal(JSON.stringify(writes[0].record), JSON.stringify(expected), `stamping ${stamping}`);
    assert.deepEqual(keyRequests, []);
  }
});

test('off: a refresh keeps the refresh token and writes it plain, byte for byte, with no key asked for (stamping off; as shipped, then its district)', async (t) => {
  const before = { googleTokens: { ...FIRST_CONSENT, ...REFRESHED }, connectionState: 'connected', lastError: null, updatedAt: NOW };
  for (const [stamping, expected] of [['off', before], ['on', { ...before, district: CURRENT }]]) {
    const refresh = async () => {
      fresh(t);
      await classroom.saveTeacherTokens({ ...FIRST_CONSENT }, 'teacher-1');
      await classroom.saveTeacherTokens({ ...REFRESHED }, 'teacher-1');
    };
    // eslint-disable-next-line no-await-in-loop
    await (stamping === 'off' ? stampingOff(refresh) : refresh());
    assert.equal(JSON.stringify(writes[1].record), JSON.stringify(expected), `stamping ${stamping}`);
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(await classroom.getStoredTokens('teacher-1'), { ...FIRST_CONSENT, ...REFRESHED });
    assert.deepEqual(keyRequests, []);
  }
});

test('on: the tokens are written sealed, open to the same tokens, and keep the refresh token across a refresh', async (t) => {
  fresh(t, { enabled: true });
  await classroom.saveTeacherTokens({ ...FIRST_CONSENT }, 'teacher-1');
  const stored = documents.get('teacherIntegrations/teacher-1').googleTokens;
  assert.ok(isSealed(stored));
  assert.equal(stored.keyId, 'teacher-tokens-1');
  assert.ok(!JSON.stringify(documents.get('teacherIntegrations/teacher-1')).includes('1//only-once'), 'no token in the clear');
  assert.deepEqual(open(stored, { 'teacher-tokens-1': KEY }), FIRST_CONSENT);

  await classroom.saveTeacherTokens({ ...REFRESHED }, 'teacher-1');
  assert.deepEqual(await classroom.getStoredTokens('teacher-1'), { ...FIRST_CONSENT, ...REFRESHED });
  assert.ok(isSealed(documents.get('teacherIntegrations/teacher-1').googleTokens));
});

test('on: a plain record written before the switch is still read, without a key, and is sealed at its next write', async (t) => {
  fresh(t, { enabled: true });
  documents.set('teacherIntegrations/teacher-1', { googleTokens: { ...FIRST_CONSENT }, connectionState: 'connected' });
  assert.deepEqual(await classroom.getStoredTokens('teacher-1'), FIRST_CONSENT);
  assert.deepEqual(keyRequests, [], 'reading a plain record asks for no key');
  await classroom.saveTeacherTokens({ ...REFRESHED }, 'teacher-1');
  assert.ok(isSealed(documents.get('teacherIntegrations/teacher-1').googleTokens));
  assert.deepEqual(await classroom.getStoredTokens('teacher-1'), { ...FIRST_CONSENT, ...REFRESHED });
});

test('off: a sealed record (the switch was on once) is still read, and its refresh token kept', async (t) => {
  fresh(t);
  documents.set('teacherIntegrations/teacher-1', { googleTokens: seal({ ...FIRST_CONSENT }, KEY, 'teacher-tokens-1'), connectionState: 'connected' });
  assert.deepEqual(await classroom.getStoredTokens('teacher-1'), FIRST_CONSENT);
  assert.equal(await classroom.isConnected('teacher-1'), true);
  await classroom.saveTeacherTokens({ ...REFRESHED }, 'teacher-1');
  assert.deepEqual(documents.get('teacherIntegrations/teacher-1').googleTokens, { ...FIRST_CONSENT, ...REFRESHED });
});

test('a sealed record with no key to open it is an error, never a connection with garbage tokens', async (t) => {
  fresh(t, { keyProvider: null });
  documents.set('teacherIntegrations/teacher-1', { googleTokens: seal({ ...FIRST_CONSENT }, KEY, 'teacher-tokens-1') });
  await assert.rejects(classroom.getStoredTokens('teacher-1'), /no sealing key is available/);
  const wrong = randomBytes(32).toString('base64');
  classroom.configureTokenSealing({ enabled: false, keyProvider: async () => ({ keyId: 'teacher-tokens-1', key: wrong, keysById: { 'teacher-tokens-1': wrong } }) });
  await assert.rejects(classroom.getStoredTokens('teacher-1'), /does not open/);
});

test('the old single-teacher connection moves to a teacher in either form, and is written in the switch\'s form', async (t) => {
  for (const [legacyForm, enabled] of [['plain', false], ['sealed', false], ['plain', true], ['sealed', true]]) {
    fresh(t, { enabled });
    const tokens = legacyForm === 'sealed' ? seal({ ...FIRST_CONSENT }, KEY, 'teacher-tokens-1') : { ...FIRST_CONSENT };
    documents.set('teacherIntegrations/default', { googleTokens: tokens });
    assert.deepEqual(await classroom.getStoredTokens('teacher-1'), FIRST_CONSENT, `${legacyForm}, switch ${enabled ? 'on' : 'off'}`);
    const moved = documents.get('teacherIntegrations/teacher-1').googleTokens;
    assert.equal(isSealed(moved), enabled, `${legacyForm}, switch ${enabled ? 'on' : 'off'}`);
    assert.deepEqual(open(moved, { 'teacher-tokens-1': KEY }), FIRST_CONSENT);
    assert.equal(documents.get('teacherIntegrations/default').migratedToUid, 'teacher-1');
  }
});

test('off: a plain move from the old connection writes the tokens exactly as before (stamping off; as shipped, then its district)', async (t) => {
  const before = { googleTokens: { ...FIRST_CONSENT }, connectionState: 'connected', migratedFromLegacy: true, migratedAt: NOW };
  for (const [stamping, expected] of [['off', before], ['on', { ...before, district: CURRENT }]]) {
    const move = async () => {
      fresh(t);
      documents.set('teacherIntegrations/default', { googleTokens: { ...FIRST_CONSENT } });
      await classroom.getStoredTokens('teacher-1');
    };
    // eslint-disable-next-line no-await-in-loop
    await (stamping === 'off' ? stampingOff(move) : move());
    const moved = writes.find((entry) => entry.path === 'teacherIntegrations/teacher-1');
    assert.equal(JSON.stringify(moved.record), JSON.stringify(expected), `stamping ${stamping}`);
    assert.deepEqual(keyRequests, []);
  }
});
