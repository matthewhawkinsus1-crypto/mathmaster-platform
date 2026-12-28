// ADDING THE DISTRICT TO RECORDS THAT ALREADY EXIST (priorities item 9, first
// half; design: docs/plans/2026-12-10-district-backfill-design.md).
//
// It adds one field, `district` (DISTRICT_FIELD), to records that have none (null or an empty text is none).
// Nothing else on a record changes. One collection per run (B1).
//
//   backfillPlan()                 the plan, from the inventory: no database (B2)
//   countCollection({ ... })       reads only: how many, how many already carry the district (B2)
//   backfillCollection({ ... })    writes; refuses unless every condition below holds
//
// IT REFUSES, before anything is written, unless:
//   - the operator typed the project, the district, the collection, their
//     name, a new directory for the report, and "I understand this writes" (B2);
//   - stamping of NEW records is on (B3): a backfill with it off would leave
//     every record written afterwards without a district;
//   - the district's own record exists and says status "active" (B4), and
//     no OTHER district has a record (the lead's decision of 2026-12-13: with a
//     second district, --district-from-anchors finds each record's district
//     from its anchors, scripts/lib/districtBackfillAnchors.mjs; gap 16 had let
//     the typed run go on past a second district's sound record);
//   - the collection is one whose top-level documents a writer stamps
//     (placeIsStamped, the writers' own rule), the tenancy inventory lists it
//     as a district's, and, for the four the browser writes whole, the
//     operator typed --browser-carries-district (B7, B8).
//
// WHILE IT RUNS (B5, B6, B10, B11):
//   - in order of document id, in batches, with a pause between batches;
//   - a record already of this district is counted and left; a record
//     naming any other district stops the run, with its path (with no other
//     district's record, it is a broken record, not a second district);
//   - each write is conditional on the record being exactly as read (its
//     update time). A record that changed in between is read again once and
//     tried again; one that was deleted is counted as gone;
//   - a write that is rejected (a record at the database's size limit) is
//     counted with its path and reason and left; the run is then NOT complete;
//   - after each batch a journal records the last id done and the counters,
//     so --resume continues from there. Running a finished collection again
//     changes nothing: every record is already stamped.
//
// EVERY RUN THAT WRITES ends with a report (B12): JSON and a short text.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { districtRecordProblems } from '../../functions/shared/districtRecord.mjs';
import { COLLECTIONS_NOT_STAMPED, DISTRICT_FIELD, namesNoDistrict, placeIsStamped } from '../../functions/shared/districtTenancy.mjs';
import { TENANCY_COLLECTIONS, TENANCY_SCOPES } from '../../tests/platform/tenancy/tenancyInventory.mjs';

export const DISTRICT_RECORDS_COLLECTION = 'districts';

// The answer-key shadow copy's own module (functions/lib/assignmentKeyShadow.js). Its one-read short cut on a
// write covers only a version-5 assignment with sections; --count tallies the others for `assignments`
// (finding 8, accepted by the lead). The test is the module's own: planAssignmentKeys, given no copy, answers
// NOT_V5 exactly when the short cut would not apply. It is imported, never copied.
const assignmentKeyShadow = createRequire(import.meta.url)('../../functions/lib/assignmentKeyShadow.js');
/** Whether the answer-key shadow's short cut does NOT cover this assignment (a legacy, not version-5, record). */
export const isLegacyAssignment = async (assignment) => (await assignmentKeyShadow.planAssignmentKeys({ assignment, existing: null })).outcome === assignmentKeyShadow.SHADOW_OUTCOME.NOT_V5;
export const BACKFILL_JOURNAL_FILE = 'backfill-journal.json';
export const BACKFILL_REPORT_FILE = 'backfill-report.json';
export const BACKFILL_REPORT_TEXT_FILE = 'backfill-report.md';
export const BACKFILL_REPORT_KIND = 'mathmaster-district-backfill-report';
/**
 * WHAT A RUN STAMPED, so it can be undone (docs/plans/2026-12-11-backfill-undo-note.md): one JSON line per
 * record, written before its batch (`{"path", "intent": true}`) and after its write (`{"path", "stampedAt"}`,
 * the write's own time as "<seconds>.<nanoseconds>"). Paths and times only. Its line count and SHA-256 are in
 * the report; scripts/undo-district-backfill.mjs reads it.
 */
export const BACKFILL_STAMPED_LIST_FILE = 'backfill-stamped.jsonl';
/** A write's time, exactly, as the list holds it: "<seconds>.<nanoseconds, nine digits>". null when not told. */
export const writeTimeText = (time) => (time && Number.isInteger(time.seconds) && Number.isInteger(time.nanoseconds)
  ? `${time.seconds}.${String(time.nanoseconds).padStart(9, '0')}`
  : null);

/**
 * Two stored values the same: Firestore's own types (Timestamp, GeoPoint, a reference) by their isEqual, a date
 * by its time, bytes by their content, lists and maps entry by entry.
 */
export const sameStoredValue = (a, b) => {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return Number.isNaN(a) && Number.isNaN(b);
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (typeof a.isEqual === 'function') return a.isEqual(b);
  if (a instanceof Date) return a.getTime() === b.getTime();
  if (ArrayBuffer.isView(a)) return Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.byteLength), Buffer.from(b.buffer, b.byteOffset, b.byteLength)) === 0;
  if (Array.isArray(a)) return a.length === b.length && a.every((value, index) => sameStoredValue(value, b[index]));
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => Object.hasOwn(b, key) && sameStoredValue(a[key], b[key]));
};

/**
 * A stamp write that failed with an error other than failed-precondition or not-found may have committed with its
 * answer lost (DEADLINE_EXCEEDED, UNAVAILABLE). The record is read again: this write committed only if it now
 * carries `district`, its update time is newer than the time it was read at, AND, with `district` taken off, it
 * is exactly the record as read (K2: a record someone else changed afterwards, or one another writer gave the
 * same district with a change of its own, is not shown to be this write's). Answers the new update time (the
 * stamp line's stampedAt, which the undo matches), or null when that cannot be shown: then it is
 * couldNotBeStamped, and listed. What it cannot tell apart: another writer that added this same district and
 * nothing else, after the read; then the record carries the district it would have been given.
 */
export const committedDespiteError = async (doc, district) => {
  const before = doc.updateTime;
  if (!before || !Number.isInteger(before.seconds) || !Number.isInteger(before.nanoseconds)) return null;
  let again;
  try {
    again = await doc.ref.get();
  } catch {
    return null;
  }
  if (!again?.exists || again.data()?.[DISTRICT_FIELD] !== district) return null;
  const { [DISTRICT_FIELD]: _stamped, ...rest } = again.data();
  // (The district it had is left out of both: none, or an empty one the write replaced.)
  const { [DISTRICT_FIELD]: _before, ...asRead } = doc.data() ?? {};
  if (!sameStoredValue(rest, asRead)) return null;
  const after = again.updateTime;
  if (!after || !Number.isInteger(after.seconds) || !Number.isInteger(after.nanoseconds)) return null;
  const newer = after.seconds > before.seconds || (after.seconds === before.seconds && after.nanoseconds > before.nanoseconds);
  return newer ? after : null;
};

/**
 * The district collections the browser rewrites whole at a fixed id (B8): a
 * merge-less set replaces the record with exactly the fields the browser
 * sends, so a `district` the backfill put there is gone at the next save.
 * tests/platform/districtBrowserWholeWrites.test.mjs finds every such write in
 * src/ by reading the code and holds this list equal to what it finds (less
 * the create-only writes of a new id); tests/platform/districtStamping.test.mjs
 * holds that every rule that lists a document's keys is one of these.
 * askTeacherQuestions is a create in normal use, but its id is fixed: on the
 * list, fail safe (the lead, 2026-12-10).
 */
export const BROWSER_WRITES_WHOLE = Object.freeze([
  'askTeacherQuestions', 'assignmentQuestionReviews', 'helpAcknowledgements', 'liveSpotlightFrames', 'presence',
  'studentResponseCheckpoints', 'studentWorkspaceDrafts', 'teacherPreferences', 'walkthroughSessions',
]);

/** The two collections with triggers that run on every write (B9). Planned last, run slower, outside class hours. */
export const TRIGGERED_COLLECTIONS = Object.freeze(['assignments', 'grades']);

export const DEFAULT_PACING = Object.freeze({ batchSize: 200, pauseMs: 1000 });
export const TRIGGERED_PACING = Object.freeze({ batchSize: 25, pauseMs: 10000 });

/** The counters every report carries (B12). */
export const COUNTERS = Object.freeze(['seen', 'stamped', 'alreadyStamped', 'changedAndReread', 'gone', 'couldNotBeStamped']);

/** A run that was refused before anything was written. `reasons` is every reason found. */
export class DistrictBackfillRefused extends Error {
  constructor(reasons) {
    super(`The backfill was refused:\n${reasons.map((reason) => `  - ${reason}`).join('\n')}`);
    this.name = 'DistrictBackfillRefused';
    this.reasons = reasons;
  }
}

const isText = (value) => typeof value === 'string' && value.trim() !== '';

const NOT_STAMPED_WHY = {
  platform: 'It is a platform collection: the same for every district.',
  singleton: 'Its documents have fixed names, one for the whole deployment: each moves to a path of the district\'s own instead (priorities item 21).',
  record: 'It is the districts\' own records, not a district\'s data.',
};

/**
 * Why this collection may NOT be backfilled; null when it may (B7, B8).
 * `placeIsStamped` is the writers' own rule; the inventory check makes a
 * collection nobody has classified fail closed (a name it does not list is
 * refused, never assumed to be a district's).
 */
export const collectionProblem = (collection, { browserCarriesDistrict = false, inventory = TENANCY_COLLECTIONS } = {}) => {
  if (!isText(collection)) return 'A collection is needed, by name: one collection per run. There is no "all".';
  if (collection.includes('/')) return `"${collection}" is not a top-level collection. A subcollection's documents are never stamped.`;
  if (!placeIsStamped(collection)) return `"${collection}" is not stamped by any writer. ${NOT_STAMPED_WHY[COLLECTIONS_NOT_STAMPED[collection]] ?? ''}`.trim();
  if (inventory[collection] !== TENANCY_SCOPES.DISTRICT) {
    return Object.hasOwn(inventory, collection)
      ? `"${collection}" is not listed as a district's in the tenancy inventory (it says "${inventory[collection]}").`
      : `"${collection}" is not in the tenancy inventory. Nobody has said whose it is, so it is not stamped.`;
  }
  if (BROWSER_WRITES_WHOLE.includes(collection) && !browserCarriesDistrict) {
    return `"${collection}" is rewritten whole by the browser at a fixed id: a district put on its records now would be gone at the browser's next save. Backfill it only once the browser carries the district on its saves, with --browser-carries-district typed out.`;
  }
  return null;
};

/** How a collection is paced by default (B9). */
export const pacingFor = (collection) => (TRIGGERED_COLLECTIONS.includes(collection) ? TRIGGERED_PACING : DEFAULT_PACING);

/** The plan (B2, B9): every collection that may be backfilled, in the order to run them, with no database. */
export const backfillPlan = ({ inventory = TENANCY_COLLECTIONS } = {}) => {
  const candidates = Object.keys(inventory).filter((name) => collectionProblem(name, { browserCarriesDistrict: true, inventory }) === null).sort();
  const rank = (name) => (BROWSER_WRITES_WHOLE.includes(name) ? 2 : TRIGGERED_COLLECTIONS.includes(name) ? 1 : 0);
  const ordered = [...candidates].sort((left, right) => rank(left) - rank(right) || (left < right ? -1 : left > right ? 1 : 0));
  const notes = {
    0: '',
    1: 'Has triggers that run on every write: run it outside class hours, after every other collection.',
    3: 'Has triggers that run on every write: run it outside class hours, after every other collection. A legacy (not version-5) assignment costs the answer-key shadow a transaction, and a stale copy is rewritten: --count tallies them first.',
    2: 'Rewritten whole by the browser at a fixed id: a stamp now would be lost at the next save. Only with --browser-carries-district, once the browser carries the district on its saves.',
  };
  return ordered.map((collection) => ({ collection, ...pacingFor(collection), note: notes[collection === 'assignments' ? 3 : rank(collection)] }));
};

/** The listing the tool reads: one page of top-level documents in id order, after `cursor` (B10). */
const pageOf = async (db, collection, { cursor, limit, documentId }) => {
  let query = db.collection(collection).orderBy(documentId).limit(limit);
  if (cursor !== null && cursor !== undefined) query = query.startAfter(cursor);
  return (await query.get()).docs;
};

/**
 * Reads only (B2): how many records, how many already carry this district, how many none, how many another. Of those
 * with none, how many have the field, null or an empty text (`emptyDistrict`); of the others, how many are no text
 * (`notText`), and each district named (`named`: id to records).
 */
export const countCollection = async ({ db, collection, district, browserCarriesDistrict = true, documentId = '__name__', pageSize = 500 } = {}) => {
  const problem = collectionProblem(collection, { browserCarriesDistrict });
  if (problem) throw new DistrictBackfillRefused([problem]);
  const counts = { collection, records: 0, alreadyThisDistrict: 0, anotherDistrict: 0, none: 0, emptyDistrict: 0, notText: 0, named: {}, ...(collection === 'assignments' ? { legacyAssignments: 0 } : {}) };
  let cursor = null;
  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const docs = await pageOf(db, collection, { cursor, limit: pageSize, documentId });
    for (const doc of docs) {
      const value = doc.data()?.[DISTRICT_FIELD];
      counts.records += 1;
      if (namesNoDistrict(value)) {
        counts.none += 1;
        if (value !== undefined) counts.emptyDistrict += 1;
      }
      else if (value === district) counts.alreadyThisDistrict += 1;
      else {
        counts.anotherDistrict += 1;
        if (typeof value === 'string') counts.named[value] = (counts.named[value] ?? 0) + 1;
        else counts.notText += 1;
      }
      // eslint-disable-next-line no-await-in-loop
      if (collection === 'assignments' && await isLegacyAssignment(doc.data())) counts.legacyAssignments += 1;
    }
    if (docs.length < pageSize) return counts;
    cursor = docs.at(-1).id;
  }
};

/** Each district with a record, and the status it says (null: none): a Map. */
export const districtStatusById = async (db) => {
  const refs = await db.collection(DISTRICT_RECORDS_COLLECTION).listDocuments();
  const found = await Promise.all(refs.map((ref) => ref.get()));
  return new Map(refs.flatMap((ref, index) => (found[index].exists ? [[ref.id, found[index].data()?.status ?? null]] : [])));
};

/** The ids of the districts other than this one that have a record. */
export const otherDistrictIds = async (db, district) => (await db.collection(DISTRICT_RECORDS_COLLECTION).listDocuments()).map((ref) => ref.id).filter((id) => id !== district).sort();

/**
 * The district's record decides whether a backfill may write (B4). Answers the reasons it may not.
 *
 * `otherDistricts`: 'refuse' (the claims tool, and the backfill's rule until gap 16) refuses while any other
 * district has a record. 'count' (the backfill, gap 16 of the two-district rehearsal) accepts other districts'
 * records when each is sound (districtRecordProblems, on its record and its policy): the backfill then counts and
 * leaves their records instead of stopping, so it no longer depends on whose ids sort first.
 */
export const districtRecordReasons = async (db, district, { otherDistricts = 'refuse' } = {}) => {
  const reasons = [];
  const others = await otherDistrictIds(db, district);
  if (others.length && otherDistricts !== 'count') reasons.push(`Other districts have records (${others.join(', ')}). A backfill runs only while this district's record is the only one in "${DISTRICT_RECORDS_COLLECTION}".`);
  if (others.length && otherDistricts === 'count') {
    const snapshots = await db.getAll(...others.flatMap((id) => [db.doc(`${DISTRICT_RECORDS_COLLECTION}/${id}`), db.doc(`${DISTRICT_RECORDS_COLLECTION}/${id}/settings/policy`)]));
    others.forEach((id, index) => {
      const [record, settings] = [snapshots[index * 2], snapshots[index * 2 + 1]].map((snapshot) => (snapshot.exists ? snapshot.data() : null));
      const problems = record ? districtRecordProblems({ record, settings }) : ['It has no record, only documents beneath where one was.'];
      if (problems.length) reasons.push(`The record of the district "${id}" is not sound (${problems.join(' ')}). A backfill goes on past another district's records only when that district's record is sound.`);
    });
  }
  const [snapshot] = await db.getAll(db.doc(`${DISTRICT_RECORDS_COLLECTION}/${district}`));
  if (!snapshot.exists) reasons.push(`There is no record for the district "${district}" (${DISTRICT_RECORDS_COLLECTION}/${district}).`);
  else if (snapshot.data()?.status !== 'active') reasons.push(`The district's record says status "${snapshot.data()?.status}". A backfill runs only for an active district.`);
  return reasons;
};

const FAILED_PRECONDITION = new Set([9, 'failed-precondition', 'FAILED_PRECONDITION']);
const NOT_FOUND = new Set([5, 'not-found', 'NOT_FOUND']);
const zeroCounters = () => Object.fromEntries(COUNTERS.map((name) => [name, 0]));
const directoryEntries = (directory) => (fs.existsSync(directory) ? fs.readdirSync(directory) : []);

/** A record of another district: the run stops (B5). */
export class DistrictBackfillStopped extends Error {
  constructor(documentPath, found) {
    super(`Stopped: "${documentPath}" says it is the district "${found}". A backfill never touches another district's record, and one being here means the collection is not this district's alone.`);
    this.name = 'DistrictBackfillStopped';
    this.path = documentPath;
  }
}

const reportText = (report) => [
  `# District backfill: ${report.collection}`,
  '',
  report.outcome === 'complete'
    ? `Every record of "${report.collection}" now carries the district "${report.district}" (project "${report.project}").`
    : report.outcome === 'stopped'
      ? `**STOPPED** at \`${report.stoppedAt}\`, a record of another district. Nothing after it was read.`
      : '**NOT COMPLETE.** Some records could not be stamped; they are listed below.',
  '',
  `- Collection: ${report.collection}`,
  `- District: ${report.district}`,
  `- Project: ${report.project}`,
  `- Carried out by: ${report.operator}`,
  `- Tool: ${report.tool?.name ?? ''} ${report.tool?.gitSha ?? ''}`.trimEnd(),
  `- Started: ${report.startedAt}${report.resumed ? ' (resumed)' : ''}`,
  `- Finished: ${report.completedAt}`,
  `- Batches of ${report.pacing.batchSize}, ${report.pacing.pauseMs} ms apart`,
  `- What was stamped: ${report.stampedList.file}, ${report.stampedList.lines} lines, SHA-256 ${report.stampedList.sha256} (scripts/undo-district-backfill.mjs reads it; it holds document ids: keep and destroy it as an export)`,
  '',
  '| Counter | Records |',
  '| --- | ---: |',
  ...COUNTERS.map((name) => `| ${name} | ${report.counters[name]} |`),
  '',
  ...(Object.keys(report.otherDistricts).length ? ['## Records of other districts, counted and left', '', ...Object.entries(report.otherDistricts).sort().map(([id, number]) => `- ${id}: ${number}`), ''] : []),
  ...(report.couldNotBeStamped.length ? ['## Could not be stamped', '', ...report.couldNotBeStamped.map((entry) => `- \`${entry.path}\`: ${entry.reason}`), ''] : []),
].join('\n');

/**
 * Stamp one collection (B2-B12). `stampingOn` is whether the writers stamp
 * new records: the script passes the checkout's DISTRICT_TENANCY.stampNewWrites.
 */
export const backfillCollection = async ({
  db = null, collection, district, project = '', operator = '', outDir = '', confirmWrites = false, stampingOn = false,
  browserCarriesDistrict = false, batchSize = null, pauseMs = null, resume = false, documentId = '__name__',
  sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); }), now = () => new Date(), tool = {}, beforeStep = null,
} = {}) => {
  const reasons = [];
  if (!confirmWrites) reasons.push('A backfill writes to records. It runs only with --i-understand-this-writes typed out.');
  if (!isText(project)) reasons.push('The project id is needed, typed out (--project).');
  if (!isText(district)) reasons.push('The district is needed, typed out (--district).');
  if (!isText(operator)) reasons.push('The name of the person running it is needed (--operator): the report says by whom.');
  if (!isText(outDir)) reasons.push('A directory for the journal and the report is needed (--out).');
  if (!stampingOn) reasons.push('Stamping of new records is off (DISTRICT_TENANCY.stampNewWrites). Backfilling now would leave every record written afterwards without a district: turn stamping on first.');
  if (!db) reasons.push('There is no database.');
  const problem = collectionProblem(collection, { browserCarriesDistrict });
  if (problem) reasons.push(problem);
  const pacing = { ...pacingFor(collection) };
  if (batchSize !== null) pacing.batchSize = batchSize;
  if (pauseMs !== null) pacing.pauseMs = pauseMs;
  if (!Number.isInteger(pacing.batchSize) || pacing.batchSize < 1 || pacing.batchSize > 500) reasons.push('The batch size is a whole number from 1 to 500.');
  if (!Number.isInteger(pacing.pauseMs) || pacing.pauseMs < 0) reasons.push('The pause between batches is a whole number of milliseconds.');

  const journalFile = isText(outDir) ? path.join(outDir, BACKFILL_JOURNAL_FILE) : '';
  let journal = null;
  if (isText(outDir)) {
    const entries = directoryEntries(outDir);
    if (entries.includes(BACKFILL_REPORT_FILE)) reasons.push(`"${outDir}" already holds a report. A finished run is never run over: use a new directory (a second run of a finished collection changes nothing).`);
    else if (resume) {
      try {
        journal = JSON.parse(fs.readFileSync(journalFile, 'utf8'));
      } catch {
        journal = null;
      }
      if (!journal) reasons.push(`There is no journal in "${outDir}" to resume from.`);
      else if (journal.project !== project || journal.district !== district || journal.collection !== collection) reasons.push('The journal is for a different project, district or collection.');
    } else if (entries.length) {
      reasons.push(entries.includes(BACKFILL_JOURNAL_FILE)
        ? `"${outDir}" holds the journal of a run that did not finish. Finish it with --resume.`
        : `"${outDir}" is not empty. The journal and report are written to a new directory.`);
    }
  }
  if (reasons.length) throw new DistrictBackfillRefused(reasons);
  reasons.push(...await districtRecordReasons(db, district, { otherDistricts: 'count' }));
  // Once a second district has a record, one district typed for a whole collection would stamp the other's
  // unstamped records with it: the typed run refuses, and names the mode that finds each record's district
  // from its anchors (the lead's decision, 2026-12-13; scripts/lib/districtBackfillAnchors.mjs).
  const others = await otherDistrictIds(db, district);
  if (others.length) {
    reasons.push(`Another district has a record (${others.join(', ')}). With two districts in the database a typed --district would stamp every unstamped record with it, the other district's too: run --district-from-anchors instead, which finds each record's district from its class, its teacher or its student.`);
  }
  if (reasons.length) throw new DistrictBackfillRefused(reasons);
  // No other district has a record here; a record naming one still stops the run (B5).
  const recordedDistricts = new Set(others);

  // ---- The first write of any kind: the journal. ----
  const startedAt = now();
  fs.mkdirSync(outDir, { recursive: true });
  const counters = journal ? { ...zeroCounters(), ...journal.counters } : zeroCounters();
  const couldNotBeStamped = journal ? [...(journal.couldNotBeStamped ?? [])] : [];
  const otherDistricts = journal ? { ...(journal.otherDistricts ?? {}) } : {};
  let cursor = journal?.lastId ?? null;
  const writeJournal = () => {
    journal = { project, district, collection, operator, startedAt: journal?.startedAt ?? startedAt.toISOString(), lastId: cursor, counters, couldNotBeStamped, otherDistricts };
    // Never through a link planted at the journal's name: a new file (wx), then renamed over the journal; a rename
    // replaces a link, it does not follow it (the re-check of 1afd2ede).
    const next = `${journalFile}.next`;
    fs.rmSync(next, { force: true });
    fs.writeFileSync(next, `${JSON.stringify(journal, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
    fs.renameSync(next, journalFile);
  };
  writeJournal();
  // The list of what was stamped: appended and flushed to disk before the journal moves on.
  const listFile = path.join(outDir, BACKFILL_STAMPED_LIST_FILE);
  // A run killed inside a batch stamped records its journal never counted. On --resume they read as already of this
  // district; the list's stamp lines say this run stamped them, so they are counted as stamped (once each), and the
  // report's stamped equals the list's stamp lines and the dry run's count.
  const stampedBeforeResume = new Set();
  if (resume && journal && fs.existsSync(listFile)) {
    for (const line of fs.readFileSync(listFile, 'utf8').split('\n')) {
      let entry = null;
      try {
        entry = line ? JSON.parse(line) : null;
      } catch {
        entry = null;
      }
      if (entry && !entry.intent && typeof entry.path === 'string') stampedBeforeResume.add(entry.path);
    }
  }
  // Appended to, never through a link planted at its name (O_NOFOLLOW).
  const listHandle = fs.openSync(listFile, fs.constants.O_WRONLY | fs.constants.O_APPEND | fs.constants.O_CREAT | fs.constants.O_NOFOLLOW, 0o600);
  const list = (entries) => {
    if (!entries.length) return;
    fs.writeSync(listHandle, entries.map((entry) => `${JSON.stringify(entry)}\n`).join(''));
    fs.fsyncSync(listHandle);
  };

  /** One record: stamped, already, gone, or not stampable. Another district's stops the run. */
  const stampOne = async (doc, reread = false) => {
    const value = doc.data()?.[DISTRICT_FIELD];
    if (value === district) {
      if (stampedBeforeResume.delete(doc.ref.path)) counters.stamped += 1;
      else counters.alreadyStamped += 1;
      return;
    }
    if (recordedDistricts.has(value)) {
      otherDistricts[value] = (otherDistricts[value] ?? 0) + 1;
      return;
    }
    // Null or an empty text names no district: stamped. A text naming another, or a value that is no text, stops the run.
    if (!namesNoDistrict(value)) throw new DistrictBackfillStopped(doc.ref.path, value);
    try {
      const written = await doc.ref.update({ [DISTRICT_FIELD]: district }, { lastUpdateTime: doc.updateTime });
      counters.stamped += 1;
      list([{ path: doc.ref.path, stampedAt: writeTimeText(written?.writeTime) }]);
    } catch (error) {
      if (FAILED_PRECONDITION.has(error?.code)) {
        if (reread) {
          counters.couldNotBeStamped += 1;
          couldNotBeStamped.push({ path: doc.ref.path, reason: 'It changed again while being stamped. Run the collection again.' });
          return;
        }
        counters.changedAndReread += 1;
        const again = await doc.ref.get();
        if (!again.exists) {
          counters.gone += 1;
          return;
        }
        await stampOne(again, true);
        return;
      }
      if (NOT_FOUND.has(error?.code)) {
        counters.gone += 1;
        return;
      }
      // The answer may have been lost after the write committed: then it was stamped, and its stamp line is written.
      const committedAt = await committedDespiteError(doc, district);
      if (committedAt) {
        counters.stamped += 1;
        list([{ path: doc.ref.path, stampedAt: writeTimeText(committedAt) }]);
        return;
      }
      counters.couldNotBeStamped += 1;
      couldNotBeStamped.push({ path: doc.ref.path, reason: String(error?.message ?? error) });
    }
  };

  let outcome = 'complete';
  let stoppedAt = null;
  try {
    for (;;) {
      if (beforeStep) await beforeStep(); // eslint-disable-line no-await-in-loop
      // eslint-disable-next-line no-await-in-loop
      const docs = await pageOf(db, collection, { cursor, limit: pacing.batchSize, documentId });
      list(docs.filter((doc) => namesNoDistrict(doc.data()?.[DISTRICT_FIELD])).map((doc) => ({ path: doc.ref.path, intent: true })));
      for (const doc of docs) {
        counters.seen += 1;
        // eslint-disable-next-line no-await-in-loop
        await stampOne(doc);
      }
      if (docs.length) cursor = docs.at(-1).id;
      writeJournal();
      if (docs.length < pacing.batchSize) break;
      // eslint-disable-next-line no-await-in-loop
      await sleep(pacing.pauseMs);
    }
    if (counters.couldNotBeStamped > 0) outcome = 'not-complete';
  } catch (error) {
    if (!(error instanceof DistrictBackfillStopped)) throw error;
    outcome = 'stopped';
    stoppedAt = error.path;
    writeJournal();
  } finally {
    fs.closeSync(listHandle);
  }
  const listText = fs.readFileSync(listFile, 'utf8');

  const report = {
    kind: BACKFILL_REPORT_KIND, schemaVersion: 1, outcome, stoppedAt,
    project, district, collection, operator, tool, pacing,
    startedAt: journal.startedAt, completedAt: now().toISOString(), resumed: resume === true,
    counters: { ...counters }, couldNotBeStamped,
    otherDistricts: { ...otherDistricts },
    stampedList: { file: BACKFILL_STAMPED_LIST_FILE, lines: listText ? listText.split('\n').length - 1 : 0, sha256: createHash('sha256').update(listText).digest('hex') },
  };
  fs.writeFileSync(path.join(outDir, BACKFILL_REPORT_FILE), `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx' });
  fs.writeFileSync(path.join(outDir, BACKFILL_REPORT_TEXT_FILE), reportText(report), { flag: 'wx' });
  return report;
};

/**
 * Whether stamping counts as on for this run (B3). The checkout's switch
 * decides. In the emulator only, a test may stand it in as on or as off with
 * MATHMASTER_BACKFILL_EMULATOR_STAMPING=on or =off: either is refused anywhere
 * else (no emulator, or a project that is not a demo- project).
 */
export const EMULATOR_STAMPING_VARIABLE = 'MATHMASTER_BACKFILL_EMULATOR_STAMPING';
export const stampingForRun = ({ shipped, env = process.env, project = '' }) => {
  const asked = env[EMULATOR_STAMPING_VARIABLE];
  if (asked === undefined || asked === '') return { on: shipped === true, problem: null };
  if (asked !== 'on' && asked !== 'off') return { on: false, problem: `${EMULATOR_STAMPING_VARIABLE} may only be "on" or "off".` };
  if (!env.FIRESTORE_EMULATOR_HOST || !String(project).startsWith('demo-')) {
    return { on: false, problem: `${EMULATOR_STAMPING_VARIABLE} works only against the Firestore emulator with a demo- project. It is never a way to turn stamping on or off for a real project.` };
  }
  return { on: asked === 'on', problem: null };
};
