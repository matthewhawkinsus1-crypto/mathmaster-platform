// ONE LOOKUP FOR OUTSIDE IDS (functions/shared/outsideIds.mjs;
// docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, section 4;
// decision log 2026-12-09, Q5).
//
// An id another system issued is looked up. It is never what our record is
// called, and it is never in a document's path: the lookup's own key is a
// fingerprint of district, system, kind and id.
//
// Nothing here touches a database, and no collection exists: this is the
// shape for the day one does.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  OUR_RECORD_KINDS, OUTSIDE_ID_KEY_VERSION, OUTSIDE_ID_KINDS, OUTSIDE_ID_MAX_LENGTH, OUTSIDE_ID_STATUSES, OutsideIdError,
  indexOutsideIds, isOutsideIdKey, outsideIdEntry, outsideIdEntryProblems, outsideIdKey, outsideIdParts, outsideIdProblems, outsideIdRef,
  retireOutsideIdEntry,
} from '../../functions/shared/outsideIds.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtScope.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const PARTS = Object.freeze({ district: 'north-district', system: 'sis', kind: 'user', id: '9877728989-ABF-0001' });
const withPart = (change) => ({ ...PARTS, ...change });
const LINK = Object.freeze({ record: { kind: 'student', id: 's-4f0c2a9d7e1b3c5a6f80' }, linkedAt: '2026-12-10T15:00:00.000Z', linkedBy: 'roster sync' });

/* ------------------------------------------------------------- the four parts */

test('an outside id is four parts: our district, our label for the system, the kind of thing, and the id', () => {
  assert.deepEqual(outsideIdParts(PARTS), PARTS);
  assert.ok(Object.isFrozen(outsideIdParts(PARTS)));
  assert.deepEqual(outsideIdProblems(PARTS), []);
  assert.deepEqual(OUTSIDE_ID_KINDS, ['org', 'academicSession', 'course', 'class', 'user', 'enrollment'], 'the rostering standard\'s own nouns');
  // Whatever else is handed over is not carried.
  assert.deepEqual(outsideIdParts({ ...PARTS, name: 'Ada Lovelace' }), PARTS);
});

test('district and system are our own labels, never text another system sent', () => {
  for (const [what, value] of [['capitals', 'North-District'], ['a space', 'north district'], ['an address', 'https://sis.example.org'], ['nothing', ''], ['a number', 7], ['too long', 'a'.repeat(41)], ['a double hyphen', 'north--district']]) {
    assert.match(outsideIdProblems(withPart({ district: value })).join(' '), /district must be one of our own labels/, `district: ${what}`);
    assert.match(outsideIdProblems(withPart({ system: value })).join(' '), /system must be one of our own labels/, `system: ${what}`);
    assert.throws(() => outsideIdParts(withPart({ system: value })), OutsideIdError);
  }
  assert.deepEqual(outsideIdProblems(withPart({ system: 'clever' })), []);
  assert.match(outsideIdProblems(withPart({ kind: 'student' })).join(' '), /kind must be one of: org, academicSession, course, class, user, enrollment/, 'a kind is the outside system\'s kind, not ours');
  assert.deepEqual(outsideIdProblems(null), ['An outside id is { district, system, kind, id }.']);
});

test('an id is kept exactly as issued, and one that would need cleaning is refused, not cleaned', () => {
  // Any character the standard allows, and its full length.
  for (const id of ['9877728989-ABF-0001', 'a/b@c.d_e-f', 'ALLCAPS', 'allcaps', '0042', 'x'.repeat(OUTSIDE_ID_MAX_LENGTH), 'José-Ñ']) {
    assert.equal(outsideIdParts(withPart({ id })).id, id);
  }
  for (const [what, id, expected] of [
    ['empty', '', /The outside id is empty/],
    ['a space in front', ' 1001', /has a space at one end/],
    ['a space behind', '1001 ', /has a space at one end/],
    ['a line break', '10\n01', /holds a line break or another control character/],
    ['a tab', '10\t01', /control character/],
    ['256 characters', 'x'.repeat(OUTSIDE_ID_MAX_LENGTH + 1), /is longer than 255 characters/],
    ['a number', 1001, /The outside id must be text/],
    ['nothing', undefined, /The outside id must be text/],
  ]) {
    assert.match(outsideIdProblems(withPart({ id })).join(' '), expected, what);
    assert.throws(() => outsideIdParts(withPart({ id })), OutsideIdError, what);
  }
});

/* -------------------------------------------------------------------- the key */

test('the key is a fingerprint of the four parts: the same parts give the same key, and it has one safe form', async () => {
  const key = await outsideIdKey(PARTS);
  assert.equal(key, await outsideIdKey({ ...PARTS }));
  assert.match(key, /^o1-[0-9a-f]{64}$/);
  assert.equal(OUTSIDE_ID_KEY_VERSION, 1);
  assert.ok(isOutsideIdKey(key));
  assert.equal(isOutsideIdKey(PARTS.id), false);
  assert.equal(isOutsideIdKey(`o2-${'a'.repeat(64)}`), false, 'another version of the format is not this one');
  // It is exactly SHA-256 of the four parts written one way, so any other program can check an entry.
  assert.equal(key, `o1-${createHash('sha256').update(JSON.stringify([PARTS.district, PARTS.system, PARTS.kind, PARTS.id])).digest('hex')}`);
  assert.equal(outsideIdRef(PARTS), '["north-district","sis","user","9877728989-ABF-0001"]');
});

test('no outside id is in a key: not a student number, not a slash, however long the id', async () => {
  for (const id of ['1500123', 'school/7/class/3', 'x'.repeat(OUTSIDE_ID_MAX_LENGTH), 'ada.lovelace@students.example.org']) {
    const key = await outsideIdKey(withPart({ id }));
    assert.equal(key.length, 67, 'every key is the same length');
    assert.equal(key.includes(id), false);
    assert.doesNotMatch(key, /[/.@ ]/);
  }
});

test('a different district, system, kind or id is a different key; and case and leading zeros are not folded', async () => {
  const base = await outsideIdKey(PARTS);
  const others = await Promise.all([
    outsideIdKey(withPart({ district: 'south-district' })),
    outsideIdKey(withPart({ system: 'clever' })),
    // The standard promises an id is unique among records of its own kind only: a class may carry a user's id.
    outsideIdKey(withPart({ kind: 'class' })),
    outsideIdKey(withPart({ id: '9877728989-abf-0001' })),
    outsideIdKey(withPart({ id: '09877728989-ABF-0001' })),
    // Parts that would run together if they were only joined.
    outsideIdKey({ district: 'north', system: 'district-sis', kind: 'user', id: PARTS.id }),
    outsideIdKey(withPart({ system: 'sis-user', kind: 'user' })),
  ]);
  assert.equal(new Set([base, ...others]).size, others.length + 1);
  // And the id cannot be made to look like the other parts.
  assert.notEqual(await outsideIdKey(withPart({ id: 'a","user","b' })), await outsideIdKey(withPart({ id: 'a' })));
});

test('a key is refused for parts that are not an outside id, so nothing is ever filed under a guess', async () => {
  await assert.rejects(() => outsideIdKey(withPart({ id: ' 1001' })), OutsideIdError);
  await assert.rejects(() => outsideIdKey(withPart({ kind: 'student' })), OutsideIdError);
  await assert.rejects(() => outsideIdKey({}), OutsideIdError);
  assert.throws(() => outsideIdRef(withPart({ district: '' })), OutsideIdError);
});

/* ------------------------------------------------------------------ an entry */

test('an entry holds the four parts as plain fields and points at our record by its kind and id', () => {
  const entry = outsideIdEntry({ ...PARTS, ...LINK });
  assert.deepEqual(entry, {
    district: 'north-district', system: 'sis', kind: 'user', outsideId: '9877728989-ABF-0001',
    record: { kind: 'student', id: 's-4f0c2a9d7e1b3c5a6f80' },
    status: 'active', linkedAt: '2026-12-10T15:00:00.000Z', linkedBy: 'roster sync',
  });
  assert.ok(Object.isFrozen(entry) && Object.isFrozen(entry.record));
  assert.deepEqual(outsideIdEntryProblems(entry), []);
  // The field that says whose it is, is the field every district record carries.
  assert.equal(DISTRICT_FIELD, 'district');
  assert.equal(entry[DISTRICT_FIELD], PARTS.district);
  assert.deepEqual(OUR_RECORD_KINDS, ['district', 'school', 'term', 'course', 'class', 'student', 'teacher', 'membership']);
  assert.deepEqual(OUTSIDE_ID_STATUSES, ['active', 'retired']);
});

test('an entry that is not whole is refused: no record, a path where an id belongs, no author, an unknown field', () => {
  const problems = (change) => { try { outsideIdEntry({ ...PARTS, ...LINK, ...change }); return ''; } catch (error) { assert.ok(error instanceof OutsideIdError); return error.message; } };
  assert.equal(problems({}), '');
  assert.match(problems({ record: null }), /record\.kind must be one of/);
  assert.match(problems({ record: { kind: 'user', id: 'x' } }), /record\.kind must be one of/, 'our record is named by our kind');
  assert.match(problems({ record: { kind: 'student', id: '' } }), /record\.id is empty/);
  assert.match(problems({ record: { kind: 'student', id: 's-1', path: 'grades/s-1' } }), /record\.path is not a field of an entry: our record is named by its kind and id alone/);
  assert.match(problems({ linkedBy: '' }), /linkedBy must say who/);
  assert.match(problems({ linkedAt: undefined }), /linkedAt must say when/);
  assert.match(problems({ status: 'deleted' }), /status must be one of: active, retired/);
  assert.match(problems({ id: 'x'.repeat(300) }), /longer than 255 characters/);
  assert.match(outsideIdEntryProblems({ ...outsideIdEntry({ ...PARTS, ...LINK }), sisStudentId: '1001' }).join(' '), /sisStudentId is not a field of an entry/);
  assert.deepEqual(outsideIdEntryProblems('entry'), ['An entry is an object.']);
});

test('an entry is retired with a date, never deleted; a retired entry keeps what it meant', () => {
  const entry = outsideIdEntry({ ...PARTS, ...LINK });
  const retired = retireOutsideIdEntry(entry, { retiredAt: '2027-06-01T00:00:00.000Z' });
  assert.deepEqual(retired, { ...entry, status: 'retired', retiredAt: '2027-06-01T00:00:00.000Z' });
  assert.equal(entry.status, 'active', 'the entry it was made from is not changed');
  assert.throws(() => retireOutsideIdEntry(entry), /A retired entry says when it was retired/);
  assert.throws(() => outsideIdEntry({ ...PARTS, ...LINK, retiredAt: '2027-06-01T00:00:00.000Z' }), /An active entry has no retiredAt/);
});

/* ------------------------------------------------------------- asking a set */

const entries = () => [
  outsideIdEntry({ ...PARTS, ...LINK }),
  outsideIdEntry({ ...withPart({ kind: 'class', id: 'C-77' }), ...LINK, record: { kind: 'class', id: 'class-3' } }),
  // The same student under a second id (the district re-issued it): two entries, one record.
  outsideIdEntry({ ...withPart({ id: 'NEW-0001' }), ...LINK }),
  // A class that carries a user's id: its own entry, its own record.
  outsideIdEntry({ ...withPart({ kind: 'class' }), ...LINK, record: { kind: 'class', id: 'class-9' } }),
  // Another district's, another system's and a retired one: not this roster's.
  outsideIdEntry({ ...withPart({ district: 'south-district', id: 'S-1' }), ...LINK, record: { kind: 'student', id: 's-other-district' } }),
  outsideIdEntry({ ...withPart({ system: 'clever', id: 'CL-1' }), ...LINK, record: { kind: 'student', id: 's-other-system' } }),
  retireOutsideIdEntry(outsideIdEntry({ ...withPart({ id: 'OLD-1' }), ...LINK, record: { kind: 'student', id: 's-retired' } }), { retiredAt: '2026-08-01T00:00:00.000Z' }),
];

test('a set of entries answers for one district and one system: an outside id to our record, and our record to its outside ids', () => {
  const index = indexOutsideIds(entries(), { district: 'north-district', system: 'sis' });
  assert.equal(index.size, 4);
  assert.deepEqual(index.recordFor('user', PARTS.id), LINK.record);
  assert.deepEqual(index.recordFor('class', PARTS.id), { kind: 'class', id: 'class-9' }, 'the same id, another kind, another record');
  assert.deepEqual(index.recordFor('class', 'C-77'), { kind: 'class', id: 'class-3' });
  assert.equal(index.recordFor('user', 'C-77'), null);
  assert.equal(index.recordFor('user', PARTS.id.toLowerCase()), null, 'case is not folded');
  for (const [kind, id] of [['user', 'S-1'], ['user', 'CL-1'], ['user', 'OLD-1']]) assert.equal(index.recordFor(kind, id), null, `${id} is another district's, another system's or retired`);
  assert.deepEqual(index.idsOf('student', LINK.record.id), [{ kind: 'user', id: PARTS.id }, { kind: 'user', id: 'NEW-0001' }]);
  assert.deepEqual(index.idsOf('student', 's-nobody'), []);
  assert.deepEqual(indexOutsideIds(entries(), { district: 'south-district', system: 'sis' }).recordFor('user', 'S-1'), { kind: 'student', id: 's-other-district' });
  assert.equal(indexOutsideIds([], { district: 'north-district', system: 'sis' }).size, 0);
});

test('a set that gives one outside id two records, or holds something that is not an entry, is refused instead of chosen from', () => {
  const twice = [...entries(), outsideIdEntry({ ...PARTS, ...LINK, record: { kind: 'student', id: 's-someone-else' } })];
  assert.throws(() => indexOutsideIds(twice, { district: 'north-district', system: 'sis' }), /Two entries give the user id "9877728989-ABF-0001" two different records/);
  // The same entry twice is not a disagreement.
  assert.equal(indexOutsideIds([...entries(), entries()[0]], { district: 'north-district', system: 'sis' }).size, 4);
  assert.throws(() => indexOutsideIds([{ district: 'north-district' }], { district: 'north-district', system: 'sis' }), OutsideIdError);
  assert.throws(() => indexOutsideIds(entries(), { district: 'north-district' }), OutsideIdError, 'which system must be said');
});

/* ------------------------------------------------------------ what it is not */

test('the module is the shape only: it names no collection and touches no database', () => {
  const source = executableSource(readFileSync(new URL('../../functions/shared/outsideIds.mjs', import.meta.url), 'utf8'));
  assert.doesNotMatch(source, /\bimport\b[^;]*\bfrom\b/, 'it imports nothing');
  assert.doesNotMatch(source, /\.collection\(|\.doc\(|getFirestore|firebase/i);
});
