// THE BACKFILL, EACH RECORD'S DISTRICT FROM ITS ANCHORS (--district-from-anchors; the design:
// docs/plans/2026-12-13-backfill-district-from-anchors-design.md, accepted by the lead 2026-12-13, built on
// the lead's decision of the same day).
//
// With a second district's teachers in the same database, one district typed for a whole collection would
// stamp the other district's unstamped records wrongly: the typed run (scripts/lib/districtBackfill.mjs) now
// refuses once a second district has a record. This mode finds each record's district from records the
// browser cannot write (scripts/lib/districtAnchors.mjs), and stamps only that.
//
//   anchorsDryRun({ ... })          READS ONLY: what a run would do, per district, and every record it would
//                                   leave, with why. Its findings go to a new, private directory.
//   backfillFromAnchors({ ... })    WRITES, and refuses unless every condition below holds
//
// EACH RECORD gets one outcome; every outcome but `stamped` writes nothing:
//   stamped              every anchor present gives one district D, D's record is sound and active, D is one of
//                        the districts the operator expected, and the record carries no district. Written with
//                        today's condition: the record exactly as read (its update time)
//   alreadyStamped       the record carries a district, and its anchors give that one
//   recordDisagrees      the record carries a district and its anchors give another: never overwritten, listed
//   missingAnchor        an anchor it must have is absent, or gives no district (by reason), listed; a record
//                        that carries a district is listed with what it carries (K2)
//   anchorsDisagree      two anchors give different districts, listed with both; a record that carries a
//                        district is listed with what it carries (K2: never counted alreadyStamped)
//   unknownDistrict      the anchors agree on a district with no sound, active record, listed
//   unexpectedDistrict   the anchors agree on a sound district the operator did not name, listed
//   ownerOnly            (counted as well as stamped) a screenshot whose assignment does not exist yet,
//                        stamped from its owner alone (the lead's decision, 2026-12-13)
//   assignmentGone       (counted as well as stamped) a record whose assignment is a library one with no district
//                        of its own, or deleted, decided by its student and other anchors (D4)
//   libraryOwnDistrict   (counted as well as stamped) a record decided by a library assignment's own district, a
//                        rules-held value that also rests on F1: the rules pin the writer's district, not the
//                        owner's, so it holds only while no second district's records exist (D4, the lead's option 2)
//   labWithoutClasses    (counted, and every path kept in `labWithoutClasses`) a modeling lab whose assignment is a
//                        library one with no district of its own, or deleted: never stamped and listed apart; each
//                        still blocks the completeness count before a second district. To clear one, delete the lab,
//                        or give its library assignment a district and re-run (D4)
//   classOnlyStamped,    (counted as well as classOnly) a classOnly record whose assignment carries the same
//   classOnlyUnstamped   district itself (a rules-held value), or carries none (the audit, 2026-12-16)
//   unplacedClassOnly    (counted as well as missingAnchor, and noted on its line) a record of a student in no class
//                        whose only other anchor is an assignment with no teacher named and no district of its own
//   studentUnplaced      (counted as well as stamped) a record whose student is in no class (the roster row
//                        exists but names none), decided by its row's other anchors (the real-shape sweep's D5;
//                        scripts/lib/districtAnchors.mjs says which may decide alone)
//   classOnly            (counted as well as stamped, and every path kept in `classOnly`) an assignment with
//                        classes and no teacher named, or a record that rests on one alone (a modeling lab):
//                        its district rests on assignedClassIds, a field a teacher's browser can write (the
//                        lead's decision F1, 2026-12-14). An assignment that names a teacher is stamped only
//                        when every teacher named gives its classes' district.
// A record that carries `district: null` is never stamped: its anchors giving a district, it is listed as
// recordDisagrees (carries null); missing one, or disagreeing, it is listed as above (carries null).
// A run with any listed record ends NOT COMPLETE. Nothing stops it: every record is read, counted and listed.
//
// THE WRITTEN RUN REFUSES, before anything is written, unless: the project, the collection, the operator's
// name, a new directory, "I understand this writes" and --expect-districts are typed; stamping of new records
// is on; every expected district has a sound, active record; and the collection is one the backfill may
// stamp (the typed run's own rule) with an anchor row.
//
// ITS LIST of what it stamped holds the district of each line, so the undo
// (scripts/lib/districtBackfillUndo.mjs) takes each record's district from its own line.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { districtRecordProblems } from '../../functions/shared/districtRecord.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { ANCHOR_ROWS, MISSING, UNPLACED_CLASS_ONLY, accountsNamed, anchorResolver, anchorRowProblem, resolveRecord } from './districtAnchors.mjs';
import {
  BACKFILL_JOURNAL_FILE, BACKFILL_REPORT_FILE, BACKFILL_REPORT_KIND, BACKFILL_REPORT_TEXT_FILE, BACKFILL_STAMPED_LIST_FILE, DISTRICT_RECORDS_COLLECTION,
  DistrictBackfillRefused, collectionProblem, committedDespiteError, pacingFor, writeTimeText,
} from './districtBackfill.mjs';

export const ANCHORS_MODE = 'anchors';
export const ANCHORS_DRY_RUN_FILE = 'anchors-dry-run.json';
export const ANCHORS_DRY_RUN_KIND = 'mathmaster-district-backfill-anchors-dry-run';
/** The counters of both the dry run and the written run (the dry run's `stamped` is what it would stamp). */
export const ANCHOR_COUNTERS = Object.freeze([
  'seen', 'stamped', 'alreadyStamped', 'ownerOnly', 'classOnly', 'classOnlyStamped', 'classOnlyUnstamped', 'studentUnplaced', 'unplacedClassOnly', 'assignmentGone', 'libraryOwnDistrict', 'labWithoutClasses', 'recordDisagrees', 'missingAnchor', 'anchorsDisagree', 'unknownDistrict', 'unexpectedDistrict',
  'changedAndReread', 'gone', 'couldNotBeStamped',
]);
/** The outcomes that leave a record for a person, listed with their paths. */
export const LISTED_OUTCOMES = Object.freeze(['recordDisagrees', 'missingAnchor', 'anchorsDisagree', 'unknownDistrict', 'unexpectedDistrict', 'couldNotBeStamped']);
const ON_SCREEN = 20;

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const FAILED_PRECONDITION = new Set([9, 'failed-precondition', 'FAILED_PRECONDITION']);
const NOT_FOUND = new Set([5, 'not-found', 'NOT_FOUND']);

/** The districts whose record is sound (districtRecordProblems, record and policy) and says "active". */
export const soundActiveDistricts = async (db) => {
  const ids = (await db.collection(DISTRICT_RECORDS_COLLECTION).listDocuments()).map((ref) => ref.id).sort();
  if (!ids.length) return new Set();
  const snapshots = await db.getAll(...ids.flatMap((id) => [db.doc(`${DISTRICT_RECORDS_COLLECTION}/${id}`), db.doc(`${DISTRICT_RECORDS_COLLECTION}/${id}/settings/policy`)]));
  return new Set(ids.filter((id, index) => {
    const [record, settings] = [snapshots[index * 2], snapshots[index * 2 + 1]].map((snapshot) => (snapshot.exists ? snapshot.data() : null));
    return record && record.status === 'active' && districtRecordProblems({ record, settings }).length === 0;
  }));
};

/** --expect-districts, as typed: "a,b" -> ['a', 'b']. */
export const parseExpectedDistricts = (typed) => (isText(typed) ? [...new Set(typed.split(',').map((part) => part.trim()).filter(Boolean))].sort() : []);

/** The collection may be run in this mode: the typed run's own rule, and an anchor row. null when it may. */
export const anchorsCollectionProblem = (collection, { browserCarriesDistrict = false } = {}) => collectionProblem(collection, { browserCarriesDistrict })
  ?? anchorRowProblem(collection);

const emptyTally = () => ({
  counters: Object.fromEntries(ANCHOR_COUNTERS.map((name) => [name, 0])),
  byDistrict: {},
  missingByReason: Object.fromEntries(Object.values(MISSING).map((reason) => [reason, 0])),
  listed: Object.fromEntries(LISTED_OUTCOMES.map((name) => [name, []])),
  classOnly: [],
  labWithoutClasses: [],
});
const perDistrict = (tally, district, counter) => {
  tally.byDistrict[district] ??= { stamped: 0, alreadyStamped: 0, ownerOnly: 0, classOnly: 0, studentUnplaced: 0, assignmentGone: 0, libraryOwnDistrict: 0 };
  tally.byDistrict[district][counter] += 1;
};

/**
 * What one record is, from its anchors: { outcome, district?, entry? }. `entry` is what is listed for a person
 * (the path, and why: no names, only ids, districts and field names).
 */
const judge = async ({ collection, doc, resolver, sound, expected }) => {
  const data = doc.data() ?? {};
  const answer = await resolveRecord({ collection, id: doc.id, data, resolver });
  const carried = data[DISTRICT_FIELD];
  // A lab whose assignment is gone: neither stamped nor missing; listed apart, whatever it carries (D4).
  if (answer.labWithoutClasses) return { outcome: 'labWithoutClasses', entry: { path: doc.ref.path, reason: answer.reason, field: answer.field, ...(carried === undefined ? {} : { carries: carried }) } };
  if (carried !== undefined) {
    // What it carries is never taken as its anchors' answer: anchors that disagree, or one missing, are listed (K2).
    if (answer.disagree) return { outcome: 'anchorsDisagree', entry: { path: doc.ref.path, carries: carried, districts: answer.disagree, fields: answer.fields } };
    if (answer.missing) return { outcome: 'missingAnchor', reason: answer.missing, note: answer.note, entry: { path: doc.ref.path, carries: carried, reason: answer.missing, field: answer.field, ...(answer.note ? { note: answer.note } : {}) } };
    if (answer.district && answer.district !== carried) return { outcome: 'recordDisagrees', entry: { path: doc.ref.path, carries: carried, anchorsGive: answer.district } };
    return { outcome: 'alreadyStamped', district: String(carried), ownerOnly: answer.ownerOnly === true, classOnly: answer.classOnly === true, studentUnplaced: answer.studentUnplaced === true };
  }
  if (answer.missing) return { outcome: 'missingAnchor', reason: answer.missing, note: answer.note, entry: { path: doc.ref.path, reason: answer.missing, field: answer.field, ...(answer.note ? { note: answer.note } : {}) } };
  if (answer.disagree) return { outcome: 'anchorsDisagree', entry: { path: doc.ref.path, districts: answer.disagree, fields: answer.fields } };
  if (!sound.has(answer.district)) return { outcome: 'unknownDistrict', entry: { path: doc.ref.path, district: answer.district } };
  if (expected && !expected.includes(answer.district)) return { outcome: 'unexpectedDistrict', entry: { path: doc.ref.path, district: answer.district } };
  return { outcome: 'stamp', district: answer.district, ownerOnly: answer.ownerOnly, classOnly: answer.classOnly === true, classOnlyBacked: answer.classOnlyBacked === true, studentUnplaced: answer.studentUnplaced === true, assignmentGone: answer.assignmentGone === true, libraryOwnDistrict: answer.libraryOwnDistrict === true };
};

const count = (tally, verdict) => {
  if (verdict.outcome === 'stamp') return;
  tally.counters[verdict.outcome] += 1;
  if (verdict.outcome === 'alreadyStamped') perDistrict(tally, verdict.district, 'alreadyStamped');
  if (verdict.outcome === 'labWithoutClasses') { tally.labWithoutClasses.push(verdict.entry); return; }
  if (verdict.outcome === 'missingAnchor') tally.missingByReason[verdict.reason] += 1;
  if (verdict.outcome === 'missingAnchor' && verdict.note === UNPLACED_CLASS_ONLY) tally.counters.unplacedClassOnly += 1;
  if (verdict.entry) tally.listed[verdict.outcome].push(verdict.entry);
};
const counted = (tally, verdict, documentPath) => {
  tally.counters.stamped += 1;
  perDistrict(tally, verdict.district, 'stamped');
  if (verdict.ownerOnly) {
    tally.counters.ownerOnly += 1;
    perDistrict(tally, verdict.district, 'ownerOnly');
  }
  for (const fallback of ['studentUnplaced', 'assignmentGone', 'libraryOwnDistrict']) {
    if (!verdict[fallback]) continue;
    tally.counters[fallback] += 1;
    perDistrict(tally, verdict.district, fallback);
  }
  if (verdict.classOnly) {
    tally.counters.classOnly += 1;
    tally.counters[verdict.classOnlyBacked ? 'classOnlyStamped' : 'classOnlyUnstamped'] += 1;
    perDistrict(tally, verdict.district, 'classOnly');
    tally.classOnly.push({ path: documentPath, district: verdict.district });
  }
};

const pageOf = async (db, collection, { cursor, limit, documentId }) => {
  let query = db.collection(collection).orderBy(documentId).limit(limit);
  if (cursor !== null && cursor !== undefined) query = query.startAfter(cursor);
  return (await query.get()).docs;
};
const resolverFor = (db, auth) => anchorResolver({
  auth,
  readDocument: async (documentPath) => {
    const snapshot = await db.doc(documentPath).get();
    return snapshot.exists ? snapshot.data() : null;
  },
});
const outcomeOf = (tally) => (LISTED_OUTCOMES.some((name) => tally.counters[name] > 0) ? 'not-complete' : 'complete');
const directoryProblem = (outDir) => {
  if (!isText(outDir)) return 'A new directory for what it finds is needed (--out): its list names records by id, so it is kept and destroyed as an export.';
  if (fs.existsSync(outDir) && fs.readdirSync(outDir).length) return `"${outDir}" is not empty: give a new directory.`;
  return null;
};

/**
 * READS ONLY. What a run would do, for one collection: per district what it would stamp and what is already
 * stamped, each listed outcome with its paths, and the anchor reads it took. Writes its findings to `outDir`
 * (new, private) and answers them.
 */
export const anchorsDryRun = async ({ db, auth = null, collection, project = '', outDir = '', expectDistricts = [], documentId = '__name__', pageSize = 500, now = () => new Date() } = {}) => {
  const reasons = [];
  if (!db) reasons.push('There is no database.');
  if (!isText(project)) reasons.push('The project id is needed, typed out (--project).');
  // A dry run reads only: a collection the browser rewrites whole may be counted (as --count does).
  const problem = anchorsCollectionProblem(collection, { browserCarriesDistrict: true });
  if (problem) reasons.push(problem);
  const outProblem = directoryProblem(outDir);
  if (outProblem) reasons.push(outProblem);
  if (reasons.length) throw new DistrictBackfillRefused(reasons);
  const sound = await soundActiveDistricts(db);
  const expected = expectDistricts.length ? expectDistricts : null;
  const resolver = resolverFor(db, auth);
  const tally = emptyTally();
  let cursor = null;
  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const docs = await pageOf(db, collection, { cursor, limit: pageSize, documentId });
    // eslint-disable-next-line no-await-in-loop
    await resolver.prefetchAccounts(accountsNamed(collection, docs));
    for (const doc of docs) {
      tally.counters.seen += 1;
      // eslint-disable-next-line no-await-in-loop
      const verdict = await judge({ collection, doc, resolver, sound, expected });
      if (verdict.outcome === 'stamp') counted(tally, verdict, doc.ref.path);
      else count(tally, verdict);
    }
    if (docs.length < pageSize) break;
    cursor = docs.at(-1).id;
  }
  const findings = {
    kind: ANCHORS_DRY_RUN_KIND, mode: ANCHORS_MODE, dryRun: true, project, collection, countedAt: now().toISOString(),
    soundActiveDistricts: [...sound].sort(), expectDistricts: expected ?? [],
    outcome: outcomeOf(tally), counters: tally.counters, byDistrict: tally.byDistrict, missingByReason: tally.missingByReason,
    anchorReads: { ...resolver.reads }, listed: tally.listed, classOnly: tally.classOnly, labWithoutClasses: tally.labWithoutClasses,
  };
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  fs.writeFileSync(path.join(outDir, ANCHORS_DRY_RUN_FILE), `${JSON.stringify(findings, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  return findings;
};

/** The records decided by a fallback (the owner alone, or the other anchors of a student in no class), in words. */
const FALLBACKS = Object.freeze({
  ownerOnly: 'from the owner alone', studentUnplaced: 'by the record\'s other anchors, its student in no class',
  assignmentGone: 'by the student, its assignment a library one with no district or deleted', libraryOwnDistrict: 'by a library assignment\'s own district',
});
export const fallbackWords = (report) => {
  const parts = Object.entries(FALLBACKS).filter(([name]) => report.counters?.[name]).map(([name, words]) => `${report.counters[name]} ${words}`);
  const total = Object.keys(FALLBACKS).reduce((sum, name) => sum + (report.counters?.[name] ?? 0), 0);
  const decided = total ? `${total} ${total === 1 ? 'record was' : 'records were'} decided by a fallback: ${parts.join('; ')}.` : 'No record was decided by a fallback.';
  const labs = report.counters?.labWithoutClasses ?? 0;
  return labs ? `${decided} ${labs} modeling ${labs === 1 ? 'lab was' : 'labs were'} left unstamped, listed apart: ${labs === 1 ? 'its' : 'their'} assignment has no classes and no district, or is deleted. Each still blocks the completeness count before a second district: delete the lab, or give its library assignment a district and re-run.` : decided;
};

/** What a person reads of a run or a dry run: the counts, and the first 20 paths of each listed outcome. */
export const anchorsSummaryLines = (report) => [
  ...Object.entries(report.byDistrict).sort().map(([district, numbers]) => `  ${district}: ${report.dryRun ? 'would stamp' : 'stamped'} ${numbers.stamped}${numbers.ownerOnly ? ` (${numbers.ownerOnly} from the owner alone)` : ''}${numbers.classOnly ? ` (${numbers.classOnly} from assignedClassIds alone, no teacher named)` : ''}${numbers.studentUnplaced ? ` (${numbers.studentUnplaced} with their student in no class, from the record's other anchors)` : ''}${numbers.assignmentGone ? ` (${numbers.assignmentGone} with their assignment library or deleted, from the student)` : ''}${numbers.libraryOwnDistrict ? ` (${numbers.libraryOwnDistrict} from a library assignment's own district)` : ''}, already stamped ${numbers.alreadyStamped}`),
  ...(report.classOnly?.length ? [
    `  classOnly: ${report.classOnly.length}, ${report.dryRun ? 'would be ' : ''}stamped from assignedClassIds alone (a field a teacher's browser can write; no teacher named on the assignment): ${report.counters?.classOnlyStamped ?? 0} from an assignment carrying that district itself, ${report.counters?.classOnlyUnstamped ?? 0} from one carrying none`,
    ...report.classOnly.slice(0, ON_SCREEN).map((entry) => `    ${entry.path}: ${entry.district}`),
    ...(report.classOnly.length > ON_SCREEN ? [`    ... and ${report.classOnly.length - ON_SCREEN} more, every one in the file`] : []),
  ] : []),
  ...(report.labWithoutClasses?.length ? [
    `  labWithoutClasses: ${report.labWithoutClasses.length}, modeling labs whose assignment has no classes and no district, or is deleted: listed apart; each still blocks the completeness count before a second district (delete the lab, or give its library assignment a district and re-run)`,
    ...report.labWithoutClasses.slice(0, ON_SCREEN).map((entry) => `    ${entry.path}: ${entry.reason} (${entry.field})`),
    ...(report.labWithoutClasses.length > ON_SCREEN ? [`    ... and ${report.labWithoutClasses.length - ON_SCREEN} more, every one in the file`] : []),
  ] : []),
  ...LISTED_OUTCOMES.filter((name) => report.counters[name] > 0).flatMap((name) => [
    `  ${name}: ${report.counters[name]}${name === 'missingAnchor' ? ` (${Object.entries(report.missingByReason).filter(([, number]) => number).map(([reason, number]) => `${reason} ${number}`).join(', ')}${report.counters.unplacedClassOnly ? `; ${report.counters.unplacedClassOnly} of them a student in no class on an assignment with no teacher and no district` : ''})` : ''}`,
    ...report.listed[name].slice(0, ON_SCREEN).map((entry) => `    ${entry.path}${entry.reason ? `: ${entry.reason}${entry.field ? ` (${entry.field})` : ''}${entry.note ? ` [${entry.note}]` : ''}` : ''}${entry.districts ? `: ${entry.districts.join(' and ')}` : ''}${entry.district ? `: ${entry.district}` : ''}${entry.anchorsGive ? `: carries ${entry.carries}, its anchors give ${entry.anchorsGive}` : ''}${!entry.anchorsGive && Object.hasOwn(entry, 'carries') ? ` (carries ${entry.carries})` : ''}`),
    ...(report.listed[name].length > ON_SCREEN ? [`    ... and ${report.listed[name].length - ON_SCREEN} more, every one in the file`] : []),
  ]),
  `  anchor reads: ${Object.entries(report.anchorReads).map(([kind, number]) => `${kind} ${number}`).join(', ')}`,
];

const reportText = (report) => [
  `# District backfill from anchors: ${report.collection}`,
  '',
  report.outcome === 'complete'
    ? `Every record of "${report.collection}" carries the district its anchors give (project "${report.project}"). ${fallbackWords(report)}`
    : '**NOT COMPLETE.** Some records were left; they are listed below and in the report.',
  '',
  `- Mode: each record's district from its anchors; expected districts: ${report.expectDistricts.join(', ')}`,
  `- Project: ${report.project}`,
  `- Carried out by: ${report.operator}`,
  `- Tool: ${report.tool?.name ?? ''} ${report.tool?.gitSha ?? ''}`.trimEnd(),
  `- Started: ${report.startedAt}${report.resumed ? ' (resumed)' : ''}`,
  `- Finished: ${report.completedAt}`,
  `- What was stamped: ${report.stampedList.file}, ${report.stampedList.lines} lines, SHA-256 ${report.stampedList.sha256}; each line names its district (scripts/undo-district-backfill.mjs reads it; it holds document ids: keep and destroy it as an export)`,
  '',
  '| Counter | Records |',
  '| --- | ---: |',
  ...ANCHOR_COUNTERS.map((name) => `| ${name} | ${report.counters[name]} |`),
  '',
  '## Per district',
  '',
  ...anchorsSummaryLines(report).map((line) => line.replace(/^ {2}/, '- ')),
  '',
].join('\n');

/**
 * Stamp one collection, each record with the district its anchors give. `stampingOn` is whether the writers
 * stamp new records (the script passes the checkout's DISTRICT_TENANCY.stampNewWrites, or the emulator's
 * stand-in). `auth` is the Admin SDK's.
 */
export const backfillFromAnchors = async ({
  db = null, auth = null, collection, project = '', operator = '', outDir = '', confirmWrites = false, stampingOn = false,
  browserCarriesDistrict = false, expectDistricts = [], batchSize = null, pauseMs = null, resume = false, documentId = '__name__',
  sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); }), now = () => new Date(), tool = {},
} = {}) => {
  const reasons = [];
  if (!confirmWrites) reasons.push('A backfill writes to records. It runs only with --i-understand-this-writes typed out.');
  if (!isText(project)) reasons.push('The project id is needed, typed out (--project).');
  if (!isText(operator)) reasons.push('The name of the person running it is needed (--operator): the report says by whom.');
  if (!isText(outDir)) reasons.push('A directory for the journal and the report is needed (--out).');
  if (!expectDistricts.length) reasons.push('The districts it may stamp are needed, typed out (--expect-districts <a,b>): a district its anchors give that is not on the list is never stamped. Run the dry run first to see them.');
  if (!stampingOn) reasons.push('Stamping of new records is off (DISTRICT_TENANCY.stampNewWrites). Backfilling now would leave every record written afterwards without a district: turn stamping on first.');
  if (!db) reasons.push('There is no database.');
  const problem = anchorsCollectionProblem(collection, { browserCarriesDistrict });
  if (problem) reasons.push(problem);
  const pacing = { ...pacingFor(collection) };
  if (batchSize !== null) pacing.batchSize = batchSize;
  if (pauseMs !== null) pacing.pauseMs = pauseMs;
  if (!Number.isInteger(pacing.batchSize) || pacing.batchSize < 1 || pacing.batchSize > 500) reasons.push('The batch size is a whole number from 1 to 500.');
  if (!Number.isInteger(pacing.pauseMs) || pacing.pauseMs < 0) reasons.push('The pause between batches is a whole number of milliseconds.');

  const journalFile = isText(outDir) ? path.join(outDir, BACKFILL_JOURNAL_FILE) : '';
  let journal = null;
  if (isText(outDir)) {
    const entries = fs.existsSync(outDir) ? fs.readdirSync(outDir) : [];
    if (entries.includes(BACKFILL_REPORT_FILE)) reasons.push(`"${outDir}" already holds a report. A finished run is never run over: use a new directory.`);
    else if (resume) {
      try {
        journal = JSON.parse(fs.readFileSync(journalFile, 'utf8'));
      } catch {
        journal = null;
      }
      if (!journal) reasons.push(`There is no journal in "${outDir}" to resume from.`);
      else if (journal.mode !== ANCHORS_MODE || journal.project !== project || journal.collection !== collection || JSON.stringify(journal.expectDistricts) !== JSON.stringify(expectDistricts)) {
        reasons.push('The journal is for a different mode, project, collection or list of expected districts.');
      }
    } else if (entries.length) {
      reasons.push(entries.includes(BACKFILL_JOURNAL_FILE) ? `"${outDir}" holds the journal of a run that did not finish. Finish it with --resume.` : `"${outDir}" is not empty. The journal and report are written to a new directory.`);
    }
  }
  if (reasons.length) throw new DistrictBackfillRefused(reasons);
  const sound = await soundActiveDistricts(db);
  const unsound = expectDistricts.filter((district) => !sound.has(district));
  if (unsound.length) throw new DistrictBackfillRefused([`Each district it may stamp needs a sound record that says "active": ${unsound.join(', ')} ${unsound.length === 1 ? 'has' : 'have'} none.`]);

  // ---- The first write of any kind: the journal. ----
  const startedAt = now();
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  const tally = emptyTally();
  if (journal) {
    Object.assign(tally.counters, journal.counters);
    Object.assign(tally.missingByReason, journal.missingByReason);
    tally.byDistrict = { ...journal.byDistrict };
    LISTED_OUTCOMES.forEach((name) => { tally.listed[name] = [...(journal.listed?.[name] ?? [])]; });
    tally.classOnly = [...(journal.classOnly ?? [])];
    tally.labWithoutClasses = [...(journal.labWithoutClasses ?? [])];
  }
  let cursor = journal?.lastId ?? null;
  const resolver = resolverFor(db, auth);
  const writeJournal = () => {
    journal = {
      mode: ANCHORS_MODE, project, collection, expectDistricts, operator, startedAt: journal?.startedAt ?? startedAt.toISOString(), lastId: cursor,
      counters: tally.counters, byDistrict: tally.byDistrict, missingByReason: tally.missingByReason, listed: tally.listed, classOnly: tally.classOnly, labWithoutClasses: tally.labWithoutClasses,
    };
    // Never through a link planted at the journal's name: a new file (wx), then renamed over the journal.
    const next = `${journalFile}.next`;
    fs.rmSync(next, { force: true });
    fs.writeFileSync(next, `${JSON.stringify(journal, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
    fs.renameSync(next, journalFile);
  };
  writeJournal();
  const listFile = path.join(outDir, BACKFILL_STAMPED_LIST_FILE);
  // A resumed run walks again the batch it was stopped in (the journal is written after each batch). A record
  // stamped in that batch now carries its district; its stamp line, written as it was stamped, says this run
  // stamped it, so it is counted stamped, as the dry run counts it, not alreadyStamped. Only records after the
  // journal's cursor are walked, so only stamp lines of the batch that was stopped can be matched.
  const stampedBeforeResume = new Map();
  if (journal && fs.existsSync(listFile)) {
    for (const line of fs.readFileSync(listFile, 'utf8').split('\n')) {
      let entry = null;
      try {
        entry = line ? JSON.parse(line) : null;
      } catch {
        entry = null;
      }
      if (entry && !entry.intent && typeof entry.path === 'string' && typeof entry.district === 'string') stampedBeforeResume.set(entry.path, entry.district);
    }
  }
  const listHandle = fs.openSync(listFile, fs.constants.O_WRONLY | fs.constants.O_APPEND | fs.constants.O_CREAT | fs.constants.O_NOFOLLOW, 0o600);
  const list = (entries) => {
    if (!entries.length) return;
    fs.writeSync(listHandle, entries.map((entry) => `${JSON.stringify(entry)}\n`).join(''));
    fs.fsyncSync(listHandle);
  };

  /** One record, judged from its anchors as it is now; written only as `stamp`, as read. */
  const stampOne = async (doc, reread = false) => {
    const verdict = await judge({ collection, doc, resolver, sound, expected: expectDistricts });
    if (verdict.outcome === 'alreadyStamped' && stampedBeforeResume.get(doc.ref.path) === verdict.district) {
      stampedBeforeResume.delete(doc.ref.path);
      counted(tally, verdict, doc.ref.path);
      return;
    }
    if (verdict.outcome !== 'stamp') {
      count(tally, verdict);
      return;
    }
    try {
      const written = await doc.ref.update({ [DISTRICT_FIELD]: verdict.district }, { lastUpdateTime: doc.updateTime });
      counted(tally, verdict, doc.ref.path);
      list([{ path: doc.ref.path, district: verdict.district, stampedAt: writeTimeText(written?.writeTime) }]);
    } catch (error) {
      if (FAILED_PRECONDITION.has(error?.code)) {
        if (reread) {
          tally.counters.couldNotBeStamped += 1;
          tally.listed.couldNotBeStamped.push({ path: doc.ref.path, reason: 'It changed again while being stamped. Run the collection again.' });
          return;
        }
        tally.counters.changedAndReread += 1;
        const again = await doc.ref.get();
        if (!again.exists) {
          tally.counters.gone += 1;
          return;
        }
        // Its anchors are worked out again from the fields as they are now.
        await stampOne(again, true);
        return;
      }
      if (NOT_FOUND.has(error?.code)) {
        tally.counters.gone += 1;
        return;
      }
      // The answer may have been lost after the write committed: then it was stamped, and its stamp line is written.
      const committedAt = await committedDespiteError(doc, verdict.district);
      if (committedAt) {
        counted(tally, verdict, doc.ref.path);
        list([{ path: doc.ref.path, district: verdict.district, stampedAt: writeTimeText(committedAt) }]);
        return;
      }
      tally.counters.couldNotBeStamped += 1;
      tally.listed.couldNotBeStamped.push({ path: doc.ref.path, reason: String(error?.message ?? error) });
    }
  };

  try {
    for (;;) {
      // eslint-disable-next-line no-await-in-loop
      const docs = await pageOf(db, collection, { cursor, limit: pacing.batchSize, documentId });
      // eslint-disable-next-line no-await-in-loop
      await resolver.prefetchAccounts(accountsNamed(collection, docs));
      // The intent lines: the records of this batch with no district (the undo never touches one of these alone).
      list(docs.filter((doc) => doc.data()?.[DISTRICT_FIELD] === undefined).map((doc) => ({ path: doc.ref.path, intent: true })));
      for (const doc of docs) {
        tally.counters.seen += 1;
        // eslint-disable-next-line no-await-in-loop
        await stampOne(doc);
      }
      if (docs.length) cursor = docs.at(-1).id;
      writeJournal();
      if (docs.length < pacing.batchSize) break;
      // eslint-disable-next-line no-await-in-loop
      await sleep(pacing.pauseMs);
    }
  } finally {
    fs.closeSync(listHandle);
  }
  const listText = fs.readFileSync(listFile, 'utf8');
  const report = {
    kind: BACKFILL_REPORT_KIND, schemaVersion: 1, mode: ANCHORS_MODE, dryRun: false, outcome: outcomeOf(tally), stoppedAt: null,
    project, district: null, expectDistricts, collection, operator, tool, pacing,
    startedAt: journal.startedAt, completedAt: now().toISOString(), resumed: resume === true,
    counters: { ...tally.counters }, byDistrict: tally.byDistrict, missingByReason: tally.missingByReason, anchorReads: { ...resolver.reads }, listed: tally.listed, classOnly: tally.classOnly, labWithoutClasses: tally.labWithoutClasses,
    couldNotBeStamped: tally.listed.couldNotBeStamped, otherDistricts: {},
    stampedList: { file: BACKFILL_STAMPED_LIST_FILE, lines: listText ? listText.split('\n').length - 1 : 0, sha256: createHash('sha256').update(listText).digest('hex') },
  };
  fs.writeFileSync(path.join(outDir, BACKFILL_REPORT_FILE), `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  fs.writeFileSync(path.join(outDir, BACKFILL_REPORT_TEXT_FILE), reportText(report), { flag: 'wx', mode: 0o600 });
  return report;
};

export { ANCHOR_ROWS };
