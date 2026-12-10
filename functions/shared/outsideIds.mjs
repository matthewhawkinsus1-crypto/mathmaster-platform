// OUTSIDE IDS: one lookup from an id another system issued to our own record.
//
// THE RULE (decision log 2026-12-09, Q5; strategy, habit b): an id another
// system issued is something we LOOK UP. It is never what our record is
// called, and nothing but this lookup is keyed by one. A roster feed brings
// six kinds of outside id and an outside sign-in brings a seventh; this is the
// one place all of them go
// (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, section 4).
//
// An entry says: in this DISTRICT, this SYSTEM's id for this KIND of thing
// means this record of ours.
//
//   outsideIdParts(parts)        the four parts, checked; nothing is cleaned
//   outsideIdRef(parts)          one text for the four, for a map in memory
//   outsideIdKey(parts)          the entry's key: a fingerprint of the four
//   outsideIdEntry(fields)       the entry itself, as it would be stored
//   indexOutsideIds(entries, …)  a set of entries, ready to be asked
//
// THE KEY IS A FINGERPRINT (SHA-256) of the four parts, not the parts
// themselves, so that:
//   - the same four parts always give the same key: a second create for one
//     outside id fails instead of making a second entry;
//   - no outside id is ever in a document's path (paths are written to logs
//     and error messages, and a student's number is often used as an id);
//   - an id may hold any character the standard allows ("/" among them) and
//     be up to 255 characters long, and the key is the same safe 67;
//   - keys are evenly spread, whatever order the ids were issued in.
// The four parts are kept as plain fields of the entry, so an entry can be
// read by eye and found by its fields.
//
// NOTHING HERE READS OR WRITES A DATABASE, and no collection exists yet. This
// is the shape for the day one does. Pure and shared. No Firestore, no React,
// no Node built-ins (the fingerprint is the platform's own Web Crypto, which
// the Cloud Functions runtime and every browser have).

export class OutsideIdError extends Error {
  constructor(message) {
    super(message);
    this.name = 'OutsideIdError';
  }
}
const refuse = (message) => { throw new OutsideIdError(message); };

/** The key format's version: the `1` in `o1-…`. A change of format gets a new number, so old and new keys can be told apart. */
export const OUTSIDE_ID_KEY_VERSION = 1;

/**
 * What kind of thing an outside id names, in the rostering standard's own
 * words. The standard promises an id is unique among records of its own kind
 * only ("unique across all users"), so the kind is part of the key: a user
 * and a class may carry the same id.
 */
export const OUTSIDE_ID_KINDS = Object.freeze(['org', 'academicSession', 'course', 'class', 'user', 'enrollment']);

/** What kind of record of OURS an entry points at. Named by kind, not by where it is stored. */
export const OUR_RECORD_KINDS = Object.freeze(['district', 'school', 'term', 'course', 'class', 'student', 'teacher', 'membership']);

/** An entry is retired, never deleted and never silently pointed elsewhere. */
export const OUTSIDE_ID_STATUSES = Object.freeze(['active', 'retired']);

/** The longest outside id kept (the rostering standard's own limit: fewer than 256 characters). */
export const OUTSIDE_ID_MAX_LENGTH = 255;

const LABEL = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LABEL_MAX = 40;
const OUR_ID_MAX = 200;
const hasControlCharacter = (text) => [...text].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127);
const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/**
 * What is wrong with an id as text, or '' when it can be kept. NOTHING IS
 * CLEANED: an id is kept exactly as issued (the standard says ids are
 * case-sensitive), and one that would need trimming is refused, because
 * guessing that two ids "really" match is how one child gets another's
 * record.
 */
const idProblem = (id, what, max) => {
  if (typeof id !== 'string') return `${what} must be text`;
  if (!id) return `${what} is empty`;
  if (id.length > max) return `${what} is longer than ${max} characters`;
  if (id !== id.trim()) return `${what} has a space at one end`;
  if (hasControlCharacter(id)) return `${what} holds a line break or another control character`;
  return '';
};

/** What is wrong with an outside id as text ('' when it can be kept): the rule every reader of outside ids shares. */
export const outsideIdTextProblem = (id) => idProblem(id, 'The outside id', OUTSIDE_ID_MAX_LENGTH);

/** Whether a text is one of our own labels (a district id, a system label): lowercase letters, digits and hyphens. */
export const isOurLabel = (value) => typeof value === 'string' && LABEL.test(value) && value.length <= LABEL_MAX;

/** Everything wrong with the four parts of an outside id, as sentences; [] when they can be used. */
export const outsideIdProblems = (parts) => {
  if (!isRecord(parts)) return ['An outside id is { district, system, kind, id }.'];
  const problems = [];
  const label = (value, name) => {
    if (!isOurLabel(value)) problems.push(`${name} must be one of our own labels: lowercase letters, digits and hyphens, at most ${LABEL_MAX} characters.`);
  };
  label(parts.district, 'district');
  label(parts.system, 'system');
  if (!OUTSIDE_ID_KINDS.includes(parts.kind)) problems.push(`kind must be one of: ${OUTSIDE_ID_KINDS.join(', ')}.`);
  const wrong = outsideIdTextProblem(parts.id);
  if (wrong) problems.push(`${wrong}.`);
  return problems;
};

/** The four parts, checked and frozen; an OutsideIdError naming every problem otherwise. */
export const outsideIdParts = (parts) => {
  const problems = outsideIdProblems(parts);
  if (problems.length) refuse(`Not an outside id: ${problems.join(' ')}`);
  return Object.freeze({ district: parts.district, system: parts.system, kind: parts.kind, id: parts.id });
};

/**
 * One text for the four parts, the same text for the same parts and a
 * different one for any other: for a map in memory, and what the key is a
 * fingerprint of. It is not a key: it holds the outside id.
 */
export const outsideIdRef = (parts) => {
  const { district, system, kind, id } = outsideIdParts(parts);
  return JSON.stringify([district, system, kind, id]);
};

const hex = (bytes) => [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');

/**
 * The key of the entry for an outside id: `o1-` and 64 hexadecimal
 * characters. No other code may build this key.
 */
export const outsideIdKey = async (parts) => {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(outsideIdRef(parts)));
  return `o${OUTSIDE_ID_KEY_VERSION}-${hex(digest)}`;
};

/** Whether a text has the form of a key this module makes. */
export const isOutsideIdKey = (value) => typeof value === 'string' && new RegExp(`^o${OUTSIDE_ID_KEY_VERSION}-[0-9a-f]{64}$`).test(value);

/** Everything wrong with an entry, as sentences; [] when it is valid. */
export const outsideIdEntryProblems = (entry) => {
  if (!isRecord(entry)) return ['An entry is an object.'];
  const problems = outsideIdProblems({ district: entry.district, system: entry.system, kind: entry.kind, id: entry.outsideId });
  const allowed = ['district', 'system', 'kind', 'outsideId', 'record', 'status', 'linkedAt', 'linkedBy', 'retiredAt'];
  Object.keys(entry).filter((key) => !allowed.includes(key)).forEach((key) => problems.push(`${key} is not a field of an entry.`));
  if (!isRecord(entry.record) || !OUR_RECORD_KINDS.includes(entry.record.kind)) problems.push(`record.kind must be one of: ${OUR_RECORD_KINDS.join(', ')}.`);
  else {
    const wrong = idProblem(entry.record.id, 'record.id', OUR_ID_MAX);
    if (wrong) problems.push(`${wrong}.`);
    Object.keys(entry.record).filter((key) => key !== 'kind' && key !== 'id').forEach((key) => problems.push(`record.${key} is not a field of an entry: our record is named by its kind and id alone.`));
  }
  if (!OUTSIDE_ID_STATUSES.includes(entry.status)) problems.push(`status must be one of: ${OUTSIDE_ID_STATUSES.join(', ')}.`);
  if (typeof entry.linkedAt !== 'string' || !entry.linkedAt) problems.push('linkedAt must say when the link was made.');
  if (typeof entry.linkedBy !== 'string' || !entry.linkedBy) problems.push('linkedBy must say who, or which sync, made the link.');
  if (entry.status === 'retired' && (typeof entry.retiredAt !== 'string' || !entry.retiredAt)) problems.push('A retired entry says when it was retired (retiredAt).');
  if (entry.status === 'active' && entry.retiredAt !== undefined) problems.push('An active entry has no retiredAt.');
  return problems;
};

/**
 * An entry as it would be stored: the four parts as plain fields, and our
 * record by its kind and id. `district` is the same field every district
 * record carries (districtScope.mjs DISTRICT_FIELD), so an entry is exported
 * and deleted with its district like any other record.
 */
export const outsideIdEntry = ({ district, system, kind, id, record, linkedAt, linkedBy, status = 'active', retiredAt } = {}) => {
  const entry = {
    district, system, kind, outsideId: id,
    record: isRecord(record) ? { ...record } : record,
    status, linkedAt, linkedBy,
    ...(retiredAt === undefined ? {} : { retiredAt }),
  };
  const problems = outsideIdEntryProblems(entry);
  if (problems.length) refuse(`Not an outside-id entry: ${problems.join(' ')}`);
  Object.freeze(entry.record);
  return Object.freeze(entry);
};

/** The same entry, retired. An entry is never deleted: a report can still say what an old id meant. */
export const retireOutsideIdEntry = (entry, { retiredAt } = {}) => outsideIdEntry({ ...entry, id: entry.outsideId, status: 'retired', retiredAt });

/**
 * A set of entries, ready to be asked: for the pure code that compares a
 * roster with our records. Only the ACTIVE entries of one district and one
 * system are kept; an entry of another district or system is not an error
 * here, it is simply not this roster's.
 *
 *   recordFor(kind, id)        our record ({ kind, id }) for an outside id, or null
 *   idsOf(recordKind, ourId)   the outside ids ([{ kind, id }]) that mean one record of ours
 *
 * Two active entries for one outside id cannot be stored (they have one key).
 * Handed two that disagree, this throws instead of choosing.
 */
export const indexOutsideIds = (entries, { district, system } = {}) => {
  const scope = outsideIdParts({ district, system, kind: OUTSIDE_ID_KINDS[0], id: 'x' });
  const byOutside = new Map();
  const byRecord = new Map();
  (Array.isArray(entries) ? entries : []).forEach((entry) => {
    const problems = outsideIdEntryProblems(entry);
    if (problems.length) refuse(`Not an outside-id entry: ${problems.join(' ')}`);
    if (entry.district !== scope.district || entry.system !== scope.system || entry.status !== 'active') return;
    const ref = JSON.stringify([entry.kind, entry.outsideId]);
    const known = byOutside.get(ref);
    if (known && (known.kind !== entry.record.kind || known.id !== entry.record.id)) refuse(`Two entries give the ${entry.kind} id "${entry.outsideId}" two different records.`);
    byOutside.set(ref, Object.freeze({ kind: entry.record.kind, id: entry.record.id }));
    const recordRef = JSON.stringify([entry.record.kind, entry.record.id]);
    if (!known) byRecord.set(recordRef, [...(byRecord.get(recordRef) || []), Object.freeze({ kind: entry.kind, id: entry.outsideId })]);
  });
  return Object.freeze({
    district: scope.district,
    system: scope.system,
    size: byOutside.size,
    recordFor: (kind, id) => byOutside.get(JSON.stringify([kind, id])) || null,
    idsOf: (recordKind, ourId) => Object.freeze([...(byRecord.get(JSON.stringify([recordKind, ourId])) || [])]),
  });
};
