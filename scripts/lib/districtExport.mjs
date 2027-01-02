// EXPORTING ONE DISTRICT'S DATA (priorities item 25; decision log Q11).
//
// A district may ask for all of its data at any time, and it is handed back
// before it is deleted when a contract ends. This module is the walk that
// finds a district's records and the writer that puts them in files:
//
//   planDistrictExport(...)     what would be read and what would be skipped. Reads nothing.
//   walkDistrictData(...)       every record of one district, in a fixed order. READS ONLY.
//   exportDistrictData(...)     the walk, written to a directory with a manifest.
//
// The purge (districtPurge.mjs) uses the same walk, so what is deleted is
// what was exported, found the same way.
//
// WHICH RECORDS ARE A DISTRICT'S. The tenancy inventory
// (tests/platform/tenancy/tenancyInventory.mjs) says whose every collection
// is. Inside a district's collection, a document says whose it is with its
// `district` field (functions/shared/districtScope.mjs, DISTRICT_FIELD; it is
// NOT `districtId`, which is a student's number). A subcollection document
// carries no field of its own: it is its parent's.
//
// NO RECORD IS STAMPED YET. Until the backfill, `assumeSingleDistrict` says
// "every record of a district's collection belongs to the one current
// district", and the manifest says that this was assumed. Without it an
// unstamped record is nobody's: it is counted, left out, and the export is
// marked incomplete. A record stamped with ANOTHER district is never taken,
// and under the assumption it proves the assumption false (incomplete).
//
// NOBODY'S BY DESIGN. A few collections hold records that carry no district
// on purpose (districtCompleteness.mjs EXPECTED_WITHOUT_DISTRICT, the one
// list). Without the assumption such a record is never taken for any
// district, so never deleted; it is counted apart, and the export is
// complete beside it (see isNobodysByDesign). Unless it is named for one of
// the district's own people: then it may be theirs, and the export is not
// complete, as it was not before (see namesOneOfTheDistricts).
//
// WHAT IS NEVER READ: a platform collection (the shared question bank, the
// platform's health counters), and the platform's own `settings` documents.
// WHAT IS REPORTED AND NOT TAKEN: a top-level collection the inventory does
// not list. Nobody has said whose it is, so the export is incomplete until
// the inventory says.
//
// THE FILES (schema version 1):
//
//   manifest.json                              counts, checksums, what was skipped and why
//   collections/<collection>.jsonl             one line per document of a top-level collection
//   collections/<parent>/<name>.jsonl          one line per document of a subcollection
//
// A line is one JSON object with sorted keys:
//   { "createTime", "data", "id", "path", "updateTime" }
// `data` is the document. Values JSON cannot say are written as
// { "__type": "timestamp" | "reference" | "bytes" | "geopoint" | "double" | "integer" | "vector" | "map", ... }
// (see encodeFirestoreValue). The same database always gives the same bytes:
// documents are in the order of their path, and keys are sorted.
//
// `db` is the Admin SDK's Firestore, or anything with listCollections(),
// collection(name).listDocuments(), getAll(...refs) and doc(path); a document
// reference has listCollections(). Nothing here writes to it.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { DISTRICT_FIELD, DISTRICT_MATCH, districtMatch } from '../../functions/shared/districtScope.mjs';
import {
  DISTRICT_SETTINGS_DOCS, PLATFORM_COLLECTION_REASONS, PLATFORM_SETTINGS_DOCS, TENANCY_COLLECTIONS, TENANCY_SCOPES,
} from '../../tests/platform/tenancy/tenancyInventory.mjs';
import { SHARED_SETTINGS_DOCS } from '../../functions/shared/sharedSettingsDocs.mjs';
import { namesNoDistrict } from '../../functions/shared/districtTenancy.mjs';
import { EXPECTED_WITHOUT_DISTRICT } from './districtCompleteness.mjs';
import { decideBackend } from './districtDataCli.mjs';
import { DEMO_DISTRICT_ID, DISTRICT_RECORDS_COLLECTION, DISTRICT_SETTINGS_DOC, DISTRICT_SETTINGS_SUBCOLLECTION } from './districtRecordWriter.mjs';

export const DISTRICT_EXPORT_KIND = 'mathmaster-district-export';
export const DISTRICT_EXPORT_SCHEMA_VERSION = 1;
export const EXPORT_MANIFEST_FILE = 'manifest.json';
export const EXPORT_COLLECTIONS_DIR = 'collections';

/** How the export decided whose a record is. */
export const OWNERSHIP_MODES = Object.freeze({
  /** Every record of a district's collection is the one current district's. Until the backfill. */
  ASSUMED_SINGLE_DISTRICT: 'assumed-single-district',
  /** Only records whose `district` field names the district. */
  STAMPED: 'stamped',
});

/** Why a record or a collection was left out. */
export const SKIP_REASONS = Object.freeze({
  PLATFORM: 'platform-collection',
  PLATFORM_SETTINGS_DOC: 'platform-settings-document',
  UNCLASSIFIED_SETTINGS_DOC: 'unclassified-settings-document',
  UNCLASSIFIED_COLLECTION: 'unclassified-collection',
  SHARED_DOCUMENT: 'one-document-for-the-whole-deployment',
  SHARED_DOCUMENT_UNCLEAR: 'one-document-for-the-whole-deployment-that-says-a-district-or-holds-records',
  UNSTAMPED: 'no-district-on-record',
  EXPECTED_WITHOUT_DISTRICT: 'no-district-on-record-by-design',
  UNSTAMPED_NAMING_THE_DISTRICTS_OWN: 'no-district-on-record-and-named-for-one-of-the-districts-own',
  PARENT_MISSING_UNSTAMPED: 'parent-missing-and-no-district-on-record',
  OTHER_DISTRICT: 'another-districts-record',
});

/** What each reason means, in the words the manifest and the owner's document use. */
export const SKIP_REASON_TEXT = Object.freeze({
  [SKIP_REASONS.PLATFORM]: 'A platform collection: the same for every district, and no district\'s to take. Not read.',
  [SKIP_REASONS.PLATFORM_SETTINGS_DOC]: 'A settings document of the platform itself, not of a district. Not read.',
  [SKIP_REASONS.UNCLASSIFIED_SETTINGS_DOC]: 'A settings document nobody has classified as a district\'s or the platform\'s. Left out until it is classified.',
  [SKIP_REASONS.UNCLASSIFIED_COLLECTION]: 'A collection the tenancy inventory does not list: nobody has said whose it is. Left out until it is classified.',
  [SKIP_REASONS.SHARED_DOCUMENT]: 'One document for the whole deployment, which never says a district: the settings the real districts use. The demo district leaves it as it is; its own copies sit under its own record and are taken.',
  [SKIP_REASONS.SHARED_DOCUMENT_UNCLEAR]: 'One document for the whole deployment that says a district, or has records under it, which it never should. Left where it is: look at it by hand.',
  [SKIP_REASONS.UNSTAMPED]: 'The record does not say which district it belongs to, and the export was not told to assume one district.',
  [SKIP_REASONS.EXPECTED_WITHOUT_DISTRICT]: 'The record carries no district by design: it is no district\'s, so it is in no district\'s export and no deletion of a district touches it. Left where it is.',
  [SKIP_REASONS.UNSTAMPED_NAMING_THE_DISTRICTS_OWN]: 'The record carries no district, as its kind may by design, but it is named for one of this district\'s own people, so it may be the district\'s. Left out, and the export is not complete beside it. It goes when that person next signs in (one named googleLink_: when that account is linked to its student ID), or, for a student, when a teacher resets the PIN (the student then chooses a new one); a wrong guess for that person now writes the district on it. Export again after any of them.',
  [SKIP_REASONS.PARENT_MISSING_UNSTAMPED]: 'The record sits under a document that no longer exists, and does not itself say which district it belongs to.',
  [SKIP_REASONS.OTHER_DISTRICT]: 'The record says it belongs to another district.',
});

/** Reasons that mean "this export cannot claim to hold all of the district's data". */
const INCOMPLETE_ALWAYS = Object.freeze([
  SKIP_REASONS.UNCLASSIFIED_SETTINGS_DOC, SKIP_REASONS.UNCLASSIFIED_COLLECTION, SKIP_REASONS.UNSTAMPED, SKIP_REASONS.PARENT_MISSING_UNSTAMPED,
  SKIP_REASONS.UNSTAMPED_NAMING_THE_DISTRICTS_OWN,
  SKIP_REASONS.SHARED_DOCUMENT_UNCLEAR,
]);

/**
 * Whether a document is one of the single documents the whole deployment shares, by its own path (SHARED_SETTINGS_DOCS),
 * asked for THE DEMO DISTRICT ONLY. Such a document should carry no district, so counting it as "may be the demo's"
 * would call every export of the demo incomplete and its purge would refuse for ever. It is never taken for the demo,
 * whatever it says, so never deleted; and the export is complete beside it only while it says no district and holds
 * nothing under it. Any other document of those collections is judged as every record is. For any other district
 * the answer stays "not known": its own settings may be in there, until each district has its own
 * (readDistrictSettings and the browser's half of it).
 */
const SHARED_PATHS = new Set(Object.values(SHARED_SETTINGS_DOCS).map((place) => place.join('/')));
const isSharedForTheDemo = (district, documentPath) => district === DEMO_DISTRICT_ID && SHARED_PATHS.has(documentPath);

/**
 * Whether a record is nobody's by design: a document of a top-level collection that EXPECTED_WITHOUT_DISTRICT names
 * (the one list, which readiness and the backfill read too), that carries no district (none, null or an empty
 * text, as the count of that list has it) and holds nothing under it. Asked only where the record would otherwise
 * be "no district on record": it is then never taken, for any district, so never deleted, and the export is
 * complete beside it UNLESS it is named for one of the district's own (namesOneOfTheDistricts). A record of such
 * a collection that names a district, or whose district is something else than a district's name, or that holds
 * records under it, is judged as every record is; so is every other collection.
 */
const isNobodysByDesign = (collectionPath, data, subcollections) => Object.hasOwn(EXPECTED_WITHOUT_DISTRICT, collectionPath)
  && namesNoDistrict(data?.[DISTRICT_FIELD]) && subcollections.length === 0;

/**
 * Whether a record that is nobody's by design is named for one of the district's own PEOPLE. Such a record is
 * named for what was typed or for the account that typed it, after a word and an underscore (`student_<ID>`,
 * `googleLink_<uid>`): if what follows the first underscore is one of the district's people, it may be about
 * that person. `own` is the people, gathered as the walk takes the district's records (personNamesOf).
 */
const namesOneOfTheDistricts = (id, own) => {
  const whole = personName(id);
  const cut = whole.indexOf('_');
  return cut >= 0 && own.has(whole.slice(cut + 1));
};
/** A name as the sign-in compares it: without the spaces around it, whatever the letters' case. */
const personName = (value) => String(value).trim().toLowerCase();
/**
 * The people a taken top-level record says: a student by the name of their `grades` record, of an alias or of
 * their credentials (each is named by a student ID), and an account by the `uid` a directory record holds.
 * People's records only: a class, a class code or an assignment is no person, and a counter named for one (a
 * class code typed where the ID goes) is about nobody; no sign-in would ever clear it.
 */
const STUDENT_ID_NAMED = Object.freeze(['grades', 'studentAliases', 'studentCredentials']);
const UID_HOLDING = Object.freeze(['teacherDirectory', 'studentDirectory']);
const personNamesOf = ({ collectionPath, id, data }) => [
  ...(STUDENT_ID_NAMED.includes(collectionPath) ? [personName(id)] : []),
  ...(UID_HOLDING.includes(collectionPath) && isText(data?.uid) ? [personName(data.uid)] : []),
];

/** A line for each collection with records left where they are because they are nobody's by design, from a manifest. */
export const expectedWithoutDistrictLines = (manifest) => (manifest?.skipped ?? [])
  .filter((entry) => entry.reason === SKIP_REASONS.EXPECTED_WITHOUT_DISTRICT)
  .map((entry) => `${entry.collection}: ${entry.documents} record(s) with no district, left where they are and in no district's export: ${entry.detail}.`);

/**
 * What a Firestore export of this kind does NOT hold, whatever it is run on.
 * Each needs its own step, and the owner's document
 * (docs/commercial/data-export-and-deletion.md) says so.
 */
export const NOT_COVERED_BY_EXPORT = Object.freeze([
  { what: 'Sign-in accounts (Firebase Authentication)', detail: 'The account list of teachers and students who sign in with Google or an ID and PIN lives outside the database. The records ABOUT each person are in this export; the sign-in accounts themselves are not.' },
  { what: 'Stored files (Cloud Storage)', detail: 'Files the platform stores as files, such as lesson-notes PDFs published to Google Classroom, are not database records and are not in this export.' },
  { what: 'Database backups', detail: 'Backups of the whole database are made and kept by the hosting provider\'s settings, not by this tool.' },
  { what: 'Data in the district\'s own systems', detail: 'Grades already posted to the district\'s gradebook, coursework in Google Classroom and messages already sent stay in those systems.' },
  { what: 'Server logs', detail: 'Operational logs of the hosting provider expire by that provider\'s log retention setting.' },
]);

export const DEFAULT_INVENTORY = Object.freeze({
  collections: TENANCY_COLLECTIONS,
  districtSettingsDocs: DISTRICT_SETTINGS_DOCS,
  platformSettingsDocs: PLATFORM_SETTINGS_DOCS,
  platformReasons: PLATFORM_COLLECTION_REASONS,
});

const isText = (value) => typeof value === 'string' && value !== '';
const isPlainObject = (value) => {
  if (!value || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};
const byCodePoint = (left, right) => (left < right ? -1 : left > right ? 1 : 0);

export const sha256 = (text) => createHash('sha256').update(text).digest('hex');

/** JSON with every object's keys sorted, so the same value is always the same bytes. */
export const canonicalJson = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort(byCodePoint).map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
};

/** A Firestore timestamp as text, to the nanosecond: 2026-12-10T08:00:00.000000000Z. */
export const timestampText = (value) => {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return `${value.toISOString().slice(0, 19)}.${String(value.getUTCMilliseconds()).padStart(3, '0')}000000Z`;
  const seconds = Number(value.seconds ?? value._seconds);
  const nanoseconds = Number(value.nanoseconds ?? value._nanoseconds ?? 0);
  if (!Number.isFinite(seconds) || !Number.isInteger(nanoseconds) || nanoseconds < 0 || nanoseconds > 999999999) throw new Error('Not a timestamp.');
  return `${new Date(seconds * 1000).toISOString().slice(0, 19)}.${String(nanoseconds).padStart(9, '0')}Z`;
};

const looksLikeTimestamp = (value) => typeof value.toDate === 'function' && Number.isFinite(Number(value.seconds ?? value._seconds));
const looksLikeReference = (value) => isText(value.path) && isText(value.id) && (value.firestore !== undefined || value.parent !== undefined);
const looksLikeGeoPoint = (value) => typeof value.latitude === 'number' && typeof value.longitude === 'number' && !isPlainObject(value);

/**
 * A document value as JSON. What JSON can say is itself; the rest is a small
 * tagged object. A value of a kind this does not know stops the export: a
 * silent "[object Object]" in a district's data is worse than a stop.
 */
export const encodeFirestoreValue = (value, where = 'data') => {
  if (value === null) return null;
  if (value === undefined) throw new Error(`${where}: a document value cannot be undefined.`);
  if (typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : { __type: 'double', value: String(value) };
  if (typeof value === 'bigint') return { __type: 'integer', value: value.toString() };
  if (Array.isArray(value)) return value.map((entry, index) => encodeFirestoreValue(entry, `${where}[${index}]`));
  if (typeof value !== 'object') throw new Error(`${where}: a ${typeof value} cannot be exported.`);
  if (value instanceof Date || looksLikeTimestamp(value)) return { __type: 'timestamp', value: timestampText(value) };
  if (value instanceof Uint8Array) return { __type: 'bytes', base64: Buffer.from(value).toString('base64') };
  if (looksLikeReference(value)) return { __type: 'reference', path: value.path };
  if (looksLikeGeoPoint(value)) return { __type: 'geopoint', latitude: value.latitude, longitude: value.longitude };
  if (!isPlainObject(value) && typeof value.toArray === 'function') return { __type: 'vector', value: value.toArray().map(Number) };
  if (!isPlainObject(value)) throw new Error(`${where}: a value of kind "${value.constructor?.name ?? 'unknown'}" cannot be exported. Teach encodeFirestoreValue about it first.`);
  const encoded = Object.fromEntries(Object.keys(value).map((key) => [key, encodeFirestoreValue(value[key], `${where}.${key}`)]));
  // A document's own map with a `__type` key is wrapped, so it is never read back as one of the tags above.
  return Object.hasOwn(value, '__type') ? { __type: 'map', value: encoded } : encoded;
};

/** `grades/abc/attemptSignals/x` -> `grades/attemptSignals`: the collection path the inventory uses. */
export const collectionPathOf = (documentPath) => String(documentPath).split('/').filter((_, index) => index % 2 === 0).join('/');

/** The file a collection path is written to, relative to the export directory. */
export const exportFileFor = (collectionPath) => `${EXPORT_COLLECTIONS_DIR}/${collectionPath.split('/').map(encodeURIComponent).join('/')}.jsonl`;

/** One line of an export file, without its newline. */
export const exportLine = ({ path: documentPath, id, data, createTime = null, updateTime = null }) => canonicalJson({
  path: documentPath, id, createTime: timestampText(createTime), updateTime: timestampText(updateTime), data: encodeFirestoreValue(data, documentPath),
});

/** A fingerprint of the inventory an export was made against. */
export const inventoryFingerprint = (inventory = DEFAULT_INVENTORY) => sha256(canonicalJson({
  collections: inventory.collections, districtSettingsDocs: [...inventory.districtSettingsDocs].sort(), platformSettingsDocs: [...inventory.platformSettingsDocs].sort(),
}));

const topLevelNames = (inventory) => Object.keys(inventory.collections).filter((name) => !name.includes('/')).sort(byCodePoint);
const isDistrictScope = (scope) => scope === TENANCY_SCOPES.DISTRICT || scope === TENANCY_SCOPES.UNDECIDED;

const requireDistrict = (district) => {
  if (!isText(district) || district !== district.trim() || district.includes('/')) throw new Error('A district id is needed, typed out: the export is of ONE district.');
  return district;
};

/**
 * What an export of this district would read and what it would leave out,
 * from the inventory alone. Reads nothing.
 */
export const planDistrictExport = ({ district, assumeSingleDistrict = false, inventory = DEFAULT_INVENTORY, currentDistrictId = null } = {}) => {
  requireDistrict(district);
  // "One district" can only be assumed FOR that one district.
  if (assumeSingleDistrict && currentDistrictId && district !== currentDistrictId) {
    throw new Error(`"${district}" is not the current district ("${currentDistrictId}"). Assuming a single district means every record is the current district's, so it can only be used for that district.`);
  }
  const read = [];
  const skipped = [];
  topLevelNames(inventory).forEach((name) => {
    const scope = inventory.collections[name];
    const subcollections = Object.keys(inventory.collections).filter((entry) => entry.startsWith(`${name}/`)).sort(byCodePoint);
    if (scope === TENANCY_SCOPES.PLATFORM) {
      skipped.push({ collection: name, reason: SKIP_REASONS.PLATFORM, detail: inventory.platformReasons[name] ?? '' });
    } else if (scope === TENANCY_SCOPES.DISTRICT_SETTINGS) {
      read.push({ collection: name, scope, documents: [...inventory.districtSettingsDocs].sort(byCodePoint), subcollections });
      [...inventory.platformSettingsDocs].sort(byCodePoint).forEach((id) => skipped.push({ collection: name, document: id, reason: SKIP_REASONS.PLATFORM_SETTINGS_DOC, detail: '' }));
    } else if (isDistrictScope(scope)) {
      read.push({ collection: name, scope, subcollections });
    } else if (scope === TENANCY_SCOPES.DISTRICT_RECORD) {
      // The districts' own records: only this district's is read, by its id (below). Never the whole collection.
      if (name !== DISTRICT_RECORDS_COLLECTION) throw new Error(`The inventory lists "${name}" as a district's own record, and the export knows only "${DISTRICT_RECORDS_COLLECTION}".`);
    } else {
      throw new Error(`The inventory gives "${name}" the scope "${scope}", which the export does not know.`);
    }
  });
  // What sits under the district's record: every place the inventory gives as the district's own record under it
  // (its policy settings, its own copies of the platform's status documents).
  const recordPlaces = Object.keys(inventory.collections)
    .filter((path) => path.startsWith(`${DISTRICT_RECORDS_COLLECTION}/`) && inventory.collections[path] === TENANCY_SCOPES.DISTRICT_RECORD)
    .sort(byCodePoint);
  read.push({ collection: DISTRICT_RECORDS_COLLECTION, scope: TENANCY_SCOPES.DISTRICT_RECORD, documents: [district], subcollections: recordPlaces });
  return {
    district,
    ownership: assumeSingleDistrict ? OWNERSHIP_MODES.ASSUMED_SINGLE_DISTRICT : OWNERSHIP_MODES.STAMPED,
    ownershipNote: assumeSingleDistrict
      ? 'Every record of a district\'s collection is taken to belong to this district, whether or not it says so. Right only while the platform has one district.'
      : `Only records whose "${DISTRICT_FIELD}" field names this district are taken. A record with no "${DISTRICT_FIELD}" field is counted and left out.`,
    read,
    skipped,
    collectionsToRead: read.length,
    collectionPathsToRead: read.reduce((count, entry) => count + 1 + entry.subcollections.length, 0),
    notCovered: NOT_COVERED_BY_EXPORT,
  };
};

const GET_CHUNK = 50;
const chunksOf = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, index) => list.slice(index * size, (index + 1) * size));
const sortedById = (refs) => [...refs].sort((left, right) => byCodePoint(left.id, right.id));

/**
 * Every record of one district, in the order of its path, handed to
 * `visit({ collectionPath, path, id, data, createTime, updateTime })`.
 * READS ONLY. Answers what was left out and why:
 *
 *   skipped   [{ collection, reason, documents, detail? }]   (documents is null for a collection that was not read)
 *   warnings  [text]   an unlisted subcollection under a district's document (taken, and said)
 *   complete  whether the walk can claim to have found all of the district's data
 */
export const walkDistrictData = async ({ db, district, assumeSingleDistrict = false, inventory = DEFAULT_INVENTORY, visit } = {}) => {
  requireDistrict(district);
  if (!db || typeof db.listCollections !== 'function' || typeof db.getAll !== 'function') throw new Error('The walk needs the database (the Admin SDK\'s Firestore).');
  if (typeof visit !== 'function') throw new Error('The walk needs somewhere to hand each record: visit(record).');

  const tally = new Map();
  const skip = (collection, reason, count = 1) => {
    const key = `${collection}\n${reason}`;
    tally.set(key, (tally.get(key) ?? 0) + count);
  };
  const warnings = new Set();
  // The district's own people (personNamesOf), and the records that are nobody's by design, judged against those
  // people once every collection has been walked.
  const own = new Set();
  const nobodys = [];
  const taken = async (record) => {
    personNamesOf(record).forEach((name) => own.add(name));
    await visit(record);
  };

  /** OWNED: the documents here are the district's. DECIDE: each document says for itself. */
  const walkCollection = async (collectionRef, collectionPath, mode, onlyIds = null) => {
    if (collectionPath.includes('/') && !Object.hasOwn(inventory.collections, collectionPath) && !collectionPath.startsWith(`${DISTRICT_RECORDS_COLLECTION}/`)) {
      warnings.add(`"${collectionPath}" is a subcollection the tenancy inventory does not list. It sits under the district's own documents, so it was taken. Add it to the inventory.`);
    }
    const refs = sortedById(await collectionRef.listDocuments());
    for (const chunk of chunksOf(refs, GET_CHUNK)) {
      const wanted = chunk.filter((ref) => !onlyIds || onlyIds.take(ref.id, collectionPath));
      if (!wanted.length) continue;
      const [snapshots, subcollections] = await Promise.all([
        db.getAll(...wanted),
        Promise.all(wanted.map((ref) => ref.listCollections())),
      ]);
      for (let index = 0; index < wanted.length; index += 1) {
        const ref = wanted[index];
        const snapshot = snapshots[index];
        const exists = snapshot.exists === true;
        const data = exists ? snapshot.data() : null;
        const match = districtMatch(data, district);
        let childMode = 'OWNED';
        if (isSharedForTheDemo(district, ref.path)) {
          skip(collectionPath, match === DISTRICT_MATCH.UNSTAMPED && !subcollections[index].length ? SKIP_REASONS.SHARED_DOCUMENT : SKIP_REASONS.SHARED_DOCUMENT_UNCLEAR);
          continue;
        }
        if (match === DISTRICT_MATCH.OTHER) {
          // Never taken, whatever was assumed, and nothing under it is looked at.
          skip(collectionPath, SKIP_REASONS.OTHER_DISTRICT);
          continue;
        }
        if (match === DISTRICT_MATCH.MISSING) {
          // No document here, only subcollections under where one was.
          childMode = mode === 'OWNED' || assumeSingleDistrict ? 'OWNED' : 'DECIDE';
        } else if (match === DISTRICT_MATCH.UNSTAMPED && mode !== 'OWNED' && !assumeSingleDistrict) {
          if (isNobodysByDesign(collectionPath, data, subcollections[index])) nobodys.push({ collectionPath, id: ref.id });
          else skip(collectionPath, collectionPath.includes('/') ? SKIP_REASONS.PARENT_MISSING_UNSTAMPED : SKIP_REASONS.UNSTAMPED);
          continue;
        }
        if (exists) await taken({ collectionPath, path: ref.path, id: ref.id, data, createTime: snapshot.createTime ?? null, updateTime: snapshot.updateTime ?? null });
        for (const sub of sortedById(subcollections[index])) await walkCollection(sub, `${collectionPath}/${sub.id}`, childMode);
      }
    }
  };

  const present = new Set((await db.listCollections()).map((ref) => ref.id));
  for (const name of topLevelNames(inventory)) {
    const scope = inventory.collections[name];
    if (scope === TENANCY_SCOPES.PLATFORM) continue;
    if (scope === TENANCY_SCOPES.DISTRICT_SETTINGS) {
      await walkCollection(db.collection(name), name, 'DECIDE', {
        take(id, collectionPath) {
          if (inventory.districtSettingsDocs.includes(id)) return true;
          skip(collectionPath, inventory.platformSettingsDocs.includes(id) ? SKIP_REASONS.PLATFORM_SETTINGS_DOC : SKIP_REASONS.UNCLASSIFIED_SETTINGS_DOC);
          return false;
        },
      });
    } else if (isDistrictScope(scope)) {
      await walkCollection(db.collection(name), name, 'DECIDE');
    } else if (scope === TENANCY_SCOPES.DISTRICT_RECORD && name === DISTRICT_RECORDS_COLLECTION) {
      // Walked below, this district's record only. Walking it here would take every district's.
      continue;
    } else {
      throw new Error(`The inventory gives "${name}" the scope "${scope}", which the export does not know.`);
    }
  }
  // The district's own record and what sits under it: the district's by its place, not by a field.
  await walkCollection(db.collection(DISTRICT_RECORDS_COLLECTION), DISTRICT_RECORDS_COLLECTION, 'OWNED', { take: (id) => id === district });

  nobodys.forEach(({ collectionPath, id }) => skip(collectionPath, namesOneOfTheDistricts(id, own) ? SKIP_REASONS.UNSTAMPED_NAMING_THE_DISTRICTS_OWN : SKIP_REASONS.EXPECTED_WITHOUT_DISTRICT));

  const skipped = [
    ...topLevelNames(inventory).filter((name) => inventory.collections[name] === TENANCY_SCOPES.PLATFORM)
      .map((name) => ({ collection: name, reason: SKIP_REASONS.PLATFORM, documents: null, detail: inventory.platformReasons[name] ?? '' })),
    ...[...present].filter((name) => !Object.hasOwn(inventory.collections, name) && name !== DISTRICT_RECORDS_COLLECTION).sort(byCodePoint)
      .map((name) => ({ collection: name, reason: SKIP_REASONS.UNCLASSIFIED_COLLECTION, documents: null, detail: '' })),
    ...[...tally.entries()].map(([key, documents]) => {
      const [collection, reason] = key.split('\n');
      return { collection, reason, documents, detail: reason === SKIP_REASONS.EXPECTED_WITHOUT_DISTRICT ? EXPECTED_WITHOUT_DISTRICT[collection] : '' };
    }),
  ].sort((left, right) => byCodePoint(left.collection, right.collection) || byCodePoint(left.reason, right.reason));

  const incompleteBecause = skipped
    .filter((entry) => INCOMPLETE_ALWAYS.includes(entry.reason) || (assumeSingleDistrict && entry.reason === SKIP_REASONS.OTHER_DISTRICT))
    .map((entry) => `${entry.collection}: ${entry.documents === null ? '' : `${entry.documents} record(s). `}${entry.reason === SKIP_REASONS.OTHER_DISTRICT
      ? 'A record says it belongs to another district, so "one district" cannot be assumed.'
      : SKIP_REASON_TEXT[entry.reason]}`);
  // What is left where it is as nobody's: for the deletion certificate, which says what it did not delete and why.
  const leftAsNobodys = skipped.filter((entry) => entry.reason === SKIP_REASONS.EXPECTED_WITHOUT_DISTRICT)
    .map((entry) => ({ collection: entry.collection, documents: entry.documents, why: `${SKIP_REASON_TEXT[entry.reason]} (${entry.detail})` }));
  return { skipped, warnings: [...warnings].sort(byCodePoint), complete: incompleteBecause.length === 0, incompleteBecause, leftAsNobodys };
};

/**
 * The walk, with each collection path's count and checksum kept as it goes
 * (the same numbers an export's manifest holds). `write(collectionPath, line)`
 * is handed every line, newline included; leave it out to only count.
 */
export const digestDistrictData = async ({ write = null, onRecord = null, ...walk }) => {
  const digests = new Map();
  const result = await walkDistrictData({
    ...walk,
    visit: async (record) => {
      const line = `${exportLine(record)}\n`;
      if (!digests.has(record.collectionPath)) digests.set(record.collectionPath, { documents: 0, bytes: 0, hash: createHash('sha256') });
      const digest = digests.get(record.collectionPath);
      digest.documents += 1;
      digest.bytes += Buffer.byteLength(line);
      digest.hash.update(line);
      if (write) write(record.collectionPath, line);
      if (onRecord) onRecord(record, line);
    },
  });
  const collections = [...digests.entries()].sort(([left], [right]) => byCodePoint(left, right)).map(([collectionPath, digest]) => ({
    collection: collectionPath, file: exportFileFor(collectionPath), documents: digest.documents, bytes: digest.bytes, sha256: digest.hash.digest('hex'),
  }));
  return { ...result, collections };
};

/** The manifest's own checksum: of everything in it but the checksum. */
export const manifestChecksum = (manifest) => {
  const { manifestSha256: _left, ...rest } = manifest;
  return sha256(canonicalJson(rest));
};

const directoryIsEmptyOrAbsent = (directory) => !fs.existsSync(directory) || fs.readdirSync(directory).length === 0;

/**
 * Export one district to `outDir`.
 *
 * DRY RUN UNLESS `execute` IS TRUE: without it nothing is read and nothing
 * is written; the answer is the plan. With it, the database is read (never
 * written) and the files are written. The manifest is written LAST, so a
 * directory with no manifest is an export that did not finish.
 *
 * `outDir` must be new or empty: an export never overwrites another.
 */
/** The backend a Firestore-only tool on this project is on, as scripts/lib/districtDataCli.mjs decides it: 'emulator' or 'live'. */
export const firestoreBackendOf = (project) => decideBackend({ project, services: ['firestore'] }).backend;

export const exportDistrictData = async ({
  db = null, district, project = '', outDir = '', assumeSingleDistrict = false, execute = false,
  inventory = DEFAULT_INVENTORY, now = () => new Date(), operator = '', tool = {}, currentDistrictId = null, backend = null,
} = {}) => {
  const plan = planDistrictExport({ district, assumeSingleDistrict, inventory, currentDistrictId });
  if (!execute) return { executed: false, outcome: 'dry-run', plan };
  if (!db) throw new Error('exportDistrictData needs a database to execute.');
  if (!isText(project)) throw new Error('exportDistrictData needs the project id, typed out.');
  if (!isText(outDir)) throw new Error('exportDistrictData needs a directory to write to.');
  if (!directoryIsEmptyOrAbsent(outDir)) throw new Error(`"${outDir}" is not empty. An export is written to a new directory and never over another export.`);

  const startedAt = now().toISOString();
  fs.mkdirSync(outDir, { recursive: true });
  const open = new Map();
  const write = (collectionPath, line) => {
    if (!open.has(collectionPath)) {
      const file = path.join(outDir, exportFileFor(collectionPath));
      fs.mkdirSync(path.dirname(file), { recursive: true });
      open.set(collectionPath, fs.openSync(file, 'wx'));
    }
    fs.writeSync(open.get(collectionPath), line);
  };
  let walked;
  try {
    walked = await digestDistrictData({ db, district, assumeSingleDistrict, inventory, write });
  } finally {
    open.forEach((descriptor) => fs.closeSync(descriptor));
  }

  const manifest = {
    kind: DISTRICT_EXPORT_KIND,
    schemaVersion: DISTRICT_EXPORT_SCHEMA_VERSION,
    district,
    project,
    // Which backend the records were read from (operator tools safety audit, finding 6): a purge refuses an export from the other one.
    backend: backend ?? firestoreBackendOf(project),
    startedAt,
    completedAt: now().toISOString(),
    operator,
    tool,
    ownership: plan.ownership,
    ownershipNote: plan.ownershipNote,
    assumeSingleDistrict: assumeSingleDistrict === true,
    districtField: DISTRICT_FIELD,
    inventorySha256: inventoryFingerprint(inventory),
    complete: walked.complete,
    incompleteBecause: walked.incompleteBecause,
    totals: {
      collections: walked.collections.length,
      documents: walked.collections.reduce((sum, entry) => sum + entry.documents, 0),
      bytes: walked.collections.reduce((sum, entry) => sum + entry.bytes, 0),
    },
    collections: walked.collections,
    skipped: walked.skipped.map((entry) => ({ ...entry, why: SKIP_REASON_TEXT[entry.reason] })),
    warnings: walked.warnings,
    notCovered: NOT_COVERED_BY_EXPORT,
  };
  manifest.manifestSha256 = manifestChecksum(manifest);
  fs.writeFileSync(path.join(outDir, EXPORT_MANIFEST_FILE), `${JSON.stringify(manifest, null, 2)}\n`, { flag: 'wx' });
  return { executed: true, outcome: walked.complete ? 'exported' : 'exported-incomplete', manifest, plan };
};

export { DISTRICT_RECORDS_COLLECTION, DISTRICT_SETTINGS_DOC, DISTRICT_SETTINGS_SUBCOLLECTION };
