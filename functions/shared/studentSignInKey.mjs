// A STUDENT'S SIGN-IN KEY: "this number, typed in this district, is this
// account" (docs/plans/2026-12-10-identity-keys-and-sign-in-address-design.md,
// the smallest first step; decided by the lead, 2026-12-10).
//
// Today everything a typed student id reaches is keyed by the id alone: the
// PIN (studentCredentials/{KEY}), the lockout counter, the alias to the
// student's record, and the sign-in account (`student:{KEY}`). Two districts
// that issue the same number would share all four. The decided answer is one
// server-only lookup keyed by the district AND the typed id, pointing at the
// student's record and sign-in account.
//
//   signInKeyParts({ district, typedId })   the two parts, checked; the typed id folded exactly as sign-in folds it
//   signInKeyRef(parts)                     one text for the two, for a map in memory
//   signInKeyId(parts)                      the entry's document id: `k1-` and a SHA-256 fingerprint
//   signInKeyEntry(fields)                  the entry, as it would be stored
//   signInDistrict(inputs)                  which district a sign-in is for, before anyone is signed in
//
// THE CASE FOLDING IS SIGN-IN'S OWN. The typed id becomes a key through
// `studentIdKey` of functions/lib/auth.js, imported, not copied: `ab-12`,
// `AB-12` and ` Ab-12 ` are one key here exactly as they are one account
// today, and an id sign-in refuses is refused here with the same words. This
// is why the module imports a server file, which the other modules of
// functions/shared do not: it is the server's, never the browser's, and a
// second copy of the folding rule is how two lookups come to disagree.
//
// THE DOCUMENT ID IS A FINGERPRINT, as the outside-ids key is: no student
// number in a document path or a log line, the same parts always the same id
// (a second create fails instead of duplicating), and parts written as a JSON
// list so a district id cannot run into a number. The collection is
// server-only and its ids are never handed to anyone outside MathMaster, so
// the outside-ids design's reason for NOT fingerprinting the ids a roster
// export carries (a fingerprint of a short number can be reversed by trying
// every number) does not apply here: nobody outside holds these ids to try.
//
// NOTHING IMPORTS THIS YET (tests/platform/studentSignInKey.test.mjs holds
// that), no collection exists, and nothing reads or writes a database here.

import authLib from '../lib/auth.js';
import { isOurLabel } from './outsideIds.mjs';

export class SignInKeyError extends Error {
  constructor(message) {
    super(message);
    this.name = 'SignInKeyError';
  }
}
const refuse = (message) => { throw new SignInKeyError(message); };

/** The key format's version: the `1` in `k1-…`. */
export const SIGN_IN_KEY_VERSION = 1;

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value !== '';
const RECORD_ID_MAX = 200;
const ACCOUNT_PREFIX = 'student:';

/** The typed id as sign-in keys it, or a SignInKeyError carrying sign-in's own sentence. */
const keyOf = (typedId) => {
  try {
    return authLib.studentIdKey(typedId);
  } catch (error) {
    return refuse(error?.message || 'That is not a student ID sign-in accepts.');
  }
};

/** The district and the key, checked and frozen. */
export const signInKeyParts = ({ district, typedId } = {}) => {
  if (!isOurLabel(district)) refuse('district must be one of our own labels: lowercase letters, digits and hyphens.');
  return Object.freeze({ district, key: keyOf(typedId) });
};

/** One text for the two parts: the same for the same parts and different for any other. Not an id: it holds the number. */
export const signInKeyRef = (parts) => {
  const { district, key } = signInKeyParts(parts);
  return JSON.stringify([district, key]);
};

const hex = (bytes) => [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');

/** The entry's document id: `k1-` and 64 hexadecimal characters. No other code may build it. */
export const signInKeyId = async (parts) => {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(signInKeyRef(parts)));
  return `k${SIGN_IN_KEY_VERSION}-${hex(digest)}`;
};

/** Whether a text has the form of an id this module makes. */
export const isSignInKeyId = (value) => typeof value === 'string' && new RegExp(`^k${SIGN_IN_KEY_VERSION}-[0-9a-f]{64}$`).test(value);

/** Whether a text is a student sign-in account's uid: `student:` and a key sign-in would make. */
const isStudentUid = (uid) => {
  if (typeof uid !== 'string' || !uid.startsWith(ACCOUNT_PREFIX)) return false;
  const rest = uid.slice(ACCOUNT_PREFIX.length);
  try {
    return authLib.studentIdKey(rest) === rest;
  } catch {
    return false;
  }
};

const ENTRY_FIELDS = Object.freeze(['district', 'key', 'studentId', 'uid', 'createdAt', 'createdBy']);

/** Everything wrong with an entry, as sentences; [] when it is valid. */
export const signInKeyEntryProblems = (entry) => {
  if (!isRecord(entry)) return ['An entry is an object.'];
  const problems = [];
  Object.keys(entry).filter((field) => !ENTRY_FIELDS.includes(field)).forEach((field) => problems.push(`${field} is not a field of an entry.`));
  if (!isOurLabel(entry.district)) problems.push('district must be one of our own labels.');
  let folded = null;
  try { folded = authLib.studentIdKey(entry.key); } catch { folded = null; }
  if (folded === null || folded !== entry.key) problems.push('key must be a key sign-in makes: the typed id, trimmed and upper-cased.');
  if (!isText(entry.studentId) || entry.studentId.length > RECORD_ID_MAX || entry.studentId !== entry.studentId.trim()) problems.push('studentId must name the student\'s record exactly.');
  if (!isStudentUid(entry.uid)) problems.push('uid must be a student sign-in account: "student:" and a key sign-in makes.');
  if (!isText(entry.createdAt)) problems.push('createdAt must say when the entry was made.');
  if (!isText(entry.createdBy)) problems.push('createdBy must say who, or which step, made the entry.');
  return problems;
};

/**
 * An entry as it would be stored: the district, the key the typed id makes,
 * the student's record and the sign-in account. For a student whose account
 * id is their number (every student of the current district today), `uid` is
 * `student:` and that key; for a new-style account, `student:` and the key of
 * its opaque id. The record and the account are both named, because they can
 * differ (an alias already maps a key to a record whose id has other capitals).
 */
export const signInKeyEntry = ({ district, typedId, studentId, uid, createdAt, createdBy } = {}) => {
  const { key } = signInKeyParts({ district, typedId });
  const entry = { district, key, studentId, uid, createdAt, createdBy };
  const problems = signInKeyEntryProblems(entry);
  if (problems.length) refuse(`Not a sign-in key entry: ${problems.join(' ')}`);
  return Object.freeze(entry);
};

/** Where the district came from. `null`: nothing said, and a second district is live, so the student is asked for a class code. */
export const SIGN_IN_DISTRICT_SOURCES = Object.freeze(['address', 'classCode', 'device', 'current']);

/**
 * Which district a sign-in is for, before anyone is signed in (decision log
 * Q8; the identity design, section 3). In this order, each only when the one
 * before gave nothing:
 *
 *   1. the address: `/d/{alias}`, looked up in `aliases` ({ alias: districtId },
 *      from the districts' records). Case and surrounding spaces in what the
 *      address carries are ignored; an alias that is not a label, or not known,
 *      counts as no alias at all;
 *   2. the class code's record (`classJoinCodes/{CODE}`), when the sign-in
 *      carries one: its `district`. A record with none (written before
 *      stamping) is the current district's while there is only one;
 *   3. the device's memory: the district's id it kept after its last sign-in,
 *      if that district is known;
 *   4. the current district, while no second district is live.
 *
 * Answers { district, source }, or { district: null, source: null }. AN UNKNOWN
 * ALIAS IS INDISTINGUISHABLE FROM NONE: the answer is exactly what the same
 * inputs without an alias give, so guessing addresses tells nobody which
 * districts exist. A hint is never the last word: the server still checks
 * that the student is in the district it names.
 */
export const signInDistrict = ({
  alias = null,
  aliases = {},
  classCodeRecord = null,
  deviceDistrict = null,
  knownDistricts = [],
  currentDistrict = null,
  secondDistrictLive = false,
} = {}) => {
  const known = new Set((Array.isArray(knownDistricts) ? knownDistricts : []).filter(isOurLabel));
  if (isOurLabel(currentDistrict)) known.add(currentDistrict);
  const answer = (district, source) => Object.freeze({ district, source });

  const typedAlias = typeof alias === 'string' ? alias.trim().toLowerCase() : '';
  if (isOurLabel(typedAlias) && isRecord(aliases) && Object.hasOwn(aliases, typedAlias)) {
    const district = aliases[typedAlias];
    if (known.has(district)) return answer(district, 'address');
  }
  if (isRecord(classCodeRecord)) {
    if (known.has(classCodeRecord.district)) return answer(classCodeRecord.district, 'classCode');
    if (classCodeRecord.district === undefined && !secondDistrictLive && isOurLabel(currentDistrict)) return answer(currentDistrict, 'classCode');
  }
  if (known.has(deviceDistrict)) return answer(deviceDistrict, 'device');
  if (!secondDistrictLive && isOurLabel(currentDistrict)) return answer(currentDistrict, 'current');
  return answer(null, null);
};
