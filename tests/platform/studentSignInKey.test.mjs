// A student's sign-in key (functions/shared/studentSignInKey.mjs): the first
// step of docs/plans/2026-12-10-identity-keys-and-sign-in-address-design.md,
// decided by the lead on 2026-12-10. Pure; nothing imports it yet.

import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import authLib from '../../functions/lib/auth.js';
import {
  SIGN_IN_DISTRICT_SOURCES, SignInKeyError, isSignInKeyId, signInDistrict, signInKeyEntry, signInKeyEntryProblems,
  signInKeyId, signInKeyParts, signInKeyRef,
} from '../../functions/shared/studentSignInKey.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const ROOT = new URL('../../', import.meta.url);
const A = 'tx-desoto';
const B = 'made-up-district';

/** Ids shaped like the ones sign-in sees: district numbers, leading zeros, letters, dots, dashes, underscores, new-style ids, and what a phone keyboard does to them. */
const TYPED = [
  '101410', ' 101410', '101410 ', '\t101410\n', '0101410', '00101410',
  'ab-12', 'AB-12', 'Ab-12', ' aB-12 ', 'ab_12', 'ab.12',
  's-k3m9q2x7a1bz4c5d6e7f', 'S-K3M9Q2X7A1BZ4C5D6E7F',
  'X9', 'x9', 'student.one', 'STUDENT.ONE', 12345, '12345',
];
/** Ids sign-in refuses. */
const REFUSED = ['', ' ', '1', 'ab 12', 'ab/12', '-ab12', 'é12', 'a'.repeat(65), null, undefined];

test('a typed id makes exactly the key sign-in makes today: one key where sign-in sees one account, two where it sees two', () => {
  for (const typedId of TYPED) {
    assert.equal(signInKeyParts({ district: A, typedId }).key, authLib.studentIdKey(typedId), `the key of ${JSON.stringify(typedId)}`);
  }
  for (const first of TYPED) {
    for (const second of TYPED) {
      const same = authLib.studentIdKey(first) === authLib.studentIdKey(second);
      assert.equal(signInKeyRef({ district: A, typedId: first }) === signInKeyRef({ district: A, typedId: second }), same, `${JSON.stringify(first)} and ${JSON.stringify(second)}`);
    }
  }
  assert.notEqual(signInKeyRef({ district: A, typedId: '0101410' }), signInKeyRef({ district: A, typedId: '101410' }), 'leading zeros are not folded by sign-in, so not here either');
});

test('an id sign-in refuses is refused here, with sign-in\'s own words', () => {
  for (const typedId of REFUSED) {
    let signInMessage = null;
    try { authLib.studentIdKey(typedId); } catch (error) { signInMessage = error.message; }
    assert.ok(signInMessage, `sign-in refuses ${JSON.stringify(typedId)}`);
    assert.throws(() => signInKeyParts({ district: A, typedId }), (error) => error instanceof SignInKeyError && error.message === signInMessage);
  }
});

test('the same typed id in two districts gives two different ids; the same parts always give the same id', async () => {
  const inA = await signInKeyId({ district: A, typedId: '101410' });
  const inB = await signInKeyId({ district: B, typedId: '101410' });
  assert.notEqual(inA, inB);
  assert.equal(await signInKeyId({ district: A, typedId: ' 101410 ' }), inA, 'spacing makes no second id');
  assert.equal(await signInKeyId({ district: A, typedId: 'ab-12' }), await signInKeyId({ district: A, typedId: 'AB-12' }), 'case makes no second id');
  assert.ok(isSignInKeyId(inA) && isSignInKeyId(inB));
  assert.doesNotMatch(inA, /101410/, 'no student number in the id');
  assert.equal(isSignInKeyId('k1-abc'), false);
  assert.equal(isSignInKeyId(`k2-${'0'.repeat(64)}`), false, 'another version');
});

test('a district cannot run into a number: the parts are kept apart', async () => {
  assert.notEqual(await signInKeyId({ district: 'tx-a', typedId: '12-34' }), await signInKeyId({ district: 'tx-a-12', typedId: '34' }));
  assert.notEqual(signInKeyRef({ district: 'tx-a', typedId: '12-34' }), signInKeyRef({ district: 'tx-a-12', typedId: '34' }));
});

test('a district must be one of our labels', () => {
  for (const district of ['', 'TX-DESOTO', 'tx desoto', 'tx_desoto', '-tx', null, undefined, 7]) {
    assert.throws(() => signInKeyParts({ district, typedId: '101410' }), SignInKeyError, JSON.stringify(district));
  }
});

test('an entry names the district, the key, the record and the sign-in account, and nothing else', () => {
  const entry = signInKeyEntry({ district: A, typedId: ' ab-12 ', studentId: 'Ab-12', uid: 'student:AB-12', createdAt: '2027-01-12T15:04:00Z', createdBy: 'key-backfill' });
  assert.deepEqual({ ...entry }, { district: A, key: 'AB-12', studentId: 'Ab-12', uid: 'student:AB-12', createdAt: '2027-01-12T15:04:00Z', createdBy: 'key-backfill' });
  assert.ok(Object.isFrozen(entry));
  const newStyle = signInKeyEntry({ district: B, typedId: '101410', studentId: 's-k3m9q2x7a1bz4c5d6e7f', uid: 'student:S-K3M9Q2X7A1BZ4C5D6E7F', createdAt: 't', createdBy: 'createStudentAccount' });
  assert.equal(newStyle.key, '101410', 'a new-style account is still found by the number the student types');

  const good = { ...entry };
  const problems = (change) => signInKeyEntryProblems({ ...good, ...change });
  assert.deepEqual(problems({}), []);
  assert.ok(problems({ name: 'Ana' }).some((line) => /name is not a field/.test(line)), 'no other field');
  assert.ok(problems({ key: 'ab-12' }).length, 'a key not folded');
  assert.ok(problems({ key: ' AB-12' }).length, 'a key not trimmed');
  assert.ok(problems({ district: 'TX' }).length, 'a district that is not a label');
  assert.ok(problems({ studentId: '' }).length && problems({ studentId: ' Ab-12' }).length, 'a record not named exactly');
  assert.ok(problems({ uid: 'AB-12' }).length, 'a uid that is not a student account');
  assert.ok(problems({ uid: 'student:ab-12' }).length, 'a student account whose key is not folded');
  assert.ok(problems({ uid: 'teacher:AB-12' }).length);
  assert.ok(problems({ createdAt: '' }).length && problems({ createdBy: undefined }).length, 'when and by whom');
  assert.throws(() => signInKeyEntry({ ...good, typedId: 'ab-12', uid: 'nobody' }), SignInKeyError);
});

const INPUT_SETS = [
  { currentDistrict: A, knownDistricts: [A] },
  { currentDistrict: A, knownDistricts: [A, B], secondDistrictLive: true },
  { currentDistrict: A, knownDistricts: [A, B], secondDistrictLive: true, deviceDistrict: B },
  { currentDistrict: A, knownDistricts: [A, B], secondDistrictLive: true, classCodeRecord: { district: B } },
  { currentDistrict: A, knownDistricts: [A, B], secondDistrictLive: false, classCodeRecord: {} },
  { currentDistrict: A, knownDistricts: [A, B], secondDistrictLive: true, classCodeRecord: {} },
  { currentDistrict: A, knownDistricts: [A, B], secondDistrictLive: true, deviceDistrict: 'gone-district' },
];
const ALIASES = { desoto: A, north: B, stale: 'gone-district' };

test('which district: the address, then the class code, then the device, then the current district', () => {
  const live = { currentDistrict: A, knownDistricts: [A, B], secondDistrictLive: true, aliases: ALIASES };
  assert.deepEqual({ ...signInDistrict({ ...live, alias: 'north', classCodeRecord: { district: A }, deviceDistrict: A }) }, { district: B, source: 'address' });
  assert.deepEqual({ ...signInDistrict({ ...live, alias: ' NORTH ' }) }, { district: B, source: 'address' }, 'case and spaces in the address');
  assert.deepEqual({ ...signInDistrict({ ...live, classCodeRecord: { district: B }, deviceDistrict: A }) }, { district: B, source: 'classCode' });
  assert.deepEqual({ ...signInDistrict({ ...live, deviceDistrict: B }) }, { district: B, source: 'device' });
  assert.deepEqual({ ...signInDistrict(live) }, { district: null, source: null }, 'nothing said with two districts live: ask for the class code');
  assert.deepEqual({ ...signInDistrict({ ...live, secondDistrictLive: false }) }, { district: A, source: 'current' }, 'the bare address keeps meaning the current district');
  assert.deepEqual({ ...signInDistrict({ ...live, secondDistrictLive: false, classCodeRecord: {} }) }, { district: A, source: 'classCode' }, 'a code written before stamping is the one district\'s');
  assert.deepEqual({ ...signInDistrict({ ...live, classCodeRecord: {} }) }, { district: null, source: null }, '...but not once a second district is live');
  assert.deepEqual({ ...signInDistrict({ ...live, deviceDistrict: 'gone-district' }) }, { district: null, source: null }, 'a remembered district that no longer exists is no answer');
  assert.deepEqual({ ...signInDistrict({ ...live, alias: 'stale' }) }, { district: null, source: null }, 'an alias whose district is gone is no answer');
  for (const answer of [signInDistrict(live), signInDistrict({ ...live, deviceDistrict: B })]) {
    assert.ok(answer.source === null || SIGN_IN_DISTRICT_SOURCES.includes(answer.source));
    assert.deepEqual(Object.keys(answer).sort(), ['district', 'source'], 'the answer says nothing more');
  }
});

test('an unknown alias is indistinguishable from none, whatever else the sign-in carries', () => {
  for (const inputs of INPUT_SETS) {
    const none = signInDistrict({ ...inputs, aliases: ALIASES });
    for (const alias of ['nowhere', 'NOWHERE', 'stale', 'not a label', '', '../x', 'desoto-typo', null, 42]) {
      assert.deepEqual({ ...signInDistrict({ ...inputs, aliases: ALIASES, alias }) }, { ...none }, `${JSON.stringify(alias)} with ${JSON.stringify(inputs)}`);
    }
  }
});

test('nothing under functions/ or src/ imports the module yet: no function loads it', () => {
  const walk = (dir) => readdirSync(new URL(`${dir}/`, ROOT), { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) return [];
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return walk(path);
    return /\.(?:js|mjs|cjs|jsx)$/.test(entry.name) && path !== 'functions/shared/studentSignInKey.mjs' ? [path] : [];
  });
  const importers = [...walk('functions'), ...walk('src')]
    .filter((path) => /studentSignInKey(?:\.mjs)?['"`]/.test(executableSource(readFileSync(new URL(path, ROOT), 'utf8'))));
  assert.deepEqual(importers, [], 'the first importer comes with the collection, its rules and the lead\'s go-ahead');
});
