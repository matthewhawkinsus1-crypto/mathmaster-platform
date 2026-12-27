// WRITING A DISTRICT'S RECORD (tenancy design, step 0).
//
// The two documents functions/shared/districtRecord.mjs describes, and where
// they live:
//
//   districts/{districtId}                    the record (the platform's to write)
//   districts/{districtId}/settings/policy    its settings (the district admin's, later)
//
// DRY RUN UNLESS TOLD OTHERWISE. With `execute` false this reads nothing and
// writes nothing: it answers with exactly what it would write. With `execute`
// true it reads the two documents, and then:
//
//   neither exists        writes both, in one batch
//   both exist, the same  writes nothing
//   anything else         refuses. A record that is already there is never
//                         overwritten by this script: changing a live
//                         district is a reviewed change of its own.
//
// A SECOND DISTRICT ONLY ONCE THE CURRENT ONE IS COMPLETE (gap 8 of the
// two-district rehearsal). When a record of ANOTHER district is already there,
// executing refuses unless it is handed a completeness report
// (districtCompleteness.mjs; scripts/backfill-district.mjs --count-all) for the
// current district, from this project, counted in the last 30 minutes, unedited,
// with no record without a district in any collection the backfill plans.
// Writing the current district's own record again is unaffected: with no
// other district's record there, nothing is asked, and it stays "unchanged".
//
// NO SECOND ACTIVE DISTRICT WHILE THE RULES' FLAG IS OFF (audit four's F1;
// scripts/lib/districtSecondActive.mjs). When it would CREATE an active record
// while another district's record is active, executing refuses unless
// platformFlags/districtTenancy says `enforced: true`: the browser rules keep
// districts apart only then. A record written with another status (set up,
// suspended, ended) is not refused by this, and neither is the one active
// district's own record, created or found "unchanged" (this script never
// updates a record).
//
// `db` is the Admin SDK's Firestore (or anything with collection/doc/get/batch).

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';
import { programDistrictIds, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { completenessProblems } from './districtCompleteness.mjs';
import { secondActiveDistrictProblem } from './districtSecondActive.mjs';
import { READ_AGAIN_NOTE } from './readAgainNote.mjs';

export const DISTRICT_RECORDS_COLLECTION = 'districts';
export const DISTRICT_SETTINGS_SUBCOLLECTION = 'settings';
export const DISTRICT_SETTINGS_DOC = 'policy';
/** The one demo district, of made-up people: not in the program's own list. */
export const DEMO_DISTRICT_ID = 'mathmaster-demo';

const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

/**
 * Why this record may not be written, or null (the owner's Q121). The demo district, and only it, is marked
 * `demo: true` and waits 0 days before its records may be deleted. Each condition is refused in words: nothing
 * falls back to another answer.
 */
const demoProblem = ({ id, demo, purgeAfterEndDays, programIds }) => {
  const isDemoId = id === DEMO_DISTRICT_ID;
  const listed = programIds.includes(id);
  if (demo === true && !isDemoId) return `Only the demo district "${DEMO_DISTRICT_ID}" may be marked demo: true, and "${id}" is not it.`;
  if ((demo === true || isDemoId) && listed) return `"${id}" is in the program's own list of districts: a real district, never the demo.`;
  if (isDemoId && demo !== true) return `"${DEMO_DISTRICT_ID}" is the demo district: its profile must say demo: true.`;
  if (purgeAfterEndDays === 0 && demo !== true) return `Only the demo district "${DEMO_DISTRICT_ID}" may wait 0 days before its records are deleted, and "${id}" is not it.`;
  return null;
};

/** The paths and contents for a district's record. `programIds` is the program's own list (a test stands in another). */
export const districtRecordWrites = (profile, options = {}, { programIds = programDistrictIds() } = {}) => {
  const { demo, ...recordOptions } = options;
  const problem = demoProblem({ id: profile.id, demo, purgeAfterEndDays: recordOptions.purgeAfterEndDays, programIds });
  if (problem) throw new DistrictRecordRefused(`${problem} Nothing was written.`);
  // Past the refusals, demo is the demo district alone: its wait is 0 days, written once, here, at creation.
  const built = districtRecordFromProfile(profile, demo === true ? { ...recordOptions, purgeAfterEndDays: 0 } : recordOptions);
  // A demo district of made-up people (a profile file's `demo: true`): marked on the record, and only when true,
  // so every other district's record is byte for byte what it was. Written once and never changed: a record that
  // is already there and differs is refused below.
  const record = demo === true ? { ...built.record, demo: true } : built.record;
  const { settings } = built;
  return [
    { path: `${DISTRICT_RECORDS_COLLECTION}/${record.id}`, data: record },
    { path: `${DISTRICT_RECORDS_COLLECTION}/${record.id}/${DISTRICT_SETTINGS_SUBCOLLECTION}/${DISTRICT_SETTINGS_DOC}`, data: settings },
  ];
};

/**
 * The plan fingerprint of a record from the program's own list: 16 hex
 * characters over the exact documents the dry run printed (the record, with
 * its id and aliases, and its settings). The write is made only with this
 * typed back, so what is written is what was read (operator tools safety
 * audit, finding 8), and the project, so a dry run for one project is never
 * the plan for another (finding 12).
 */
export const recordPlanFingerprint = (writes, project = '') => createHash('sha256')
  .update(JSON.stringify({ project, writes: writes.map((write) => ({ path: write.path, data: write.data })) }))
  .digest('hex')
  .slice(0, 16);

/** A refusal, made before anything was committed: certain that nothing was written. */
export class DistrictRecordRefused extends Error {
  constructor(message) {
    super(message);
    this.name = 'DistrictRecordRefused';
  }
}

export const writeDistrictRecord = async ({
  db = null, profile, options = {}, execute = false, project = '', completeness = null, currentDistrict = null, now = () => new Date(),
} = {}) => {
  const writes = districtRecordWrites(profile, options);
  if (!execute) return { executed: false, outcome: 'dry-run', writes };
  if (!db) throw new Error('writeDistrictRecord needs a database to execute.');
  // Gap 8: while another district has a record, only with the current district complete.
  const others = (await db.collection(DISTRICT_RECORDS_COLLECTION).listDocuments()).map((ref) => ref.id).filter((id) => id !== profile.id).sort();
  if (others.length) {
    const current = currentDistrict ?? resolveDistrictProfile().id;
    const problems = completeness
      ? completenessProblems(completeness, { district: current, project, now: now() })
      : ['No completeness report was given (--completeness <file>, written by scripts/backfill-district.mjs --count-all).'];
    if (problems.length) {
      throw new DistrictRecordRefused(`Another district already has a record (${others.join(', ')}). The record of "${profile.id}" is written only once the current district "${current}" is complete in every collection:\n  - ${problems.join('\n  - ')}`);
    }
  }
  const refs = writes.map((write) => db.doc(write.path));
  const found = await Promise.all(refs.map((ref) => ref.get()));
  const existing = found.map((snapshot) => (snapshot.exists ? snapshot.data() : null));
  if (existing.every((data) => data === null)) {
    // F1: a second active district only once the rules keep districts apart.
    const second = await secondActiveDistrictProblem({ db, district: profile.id, status: writes[0].data.status });
    if (second) throw new DistrictRecordRefused(second);
    const batch = db.batch();
    // create, not set: if a record appears between the read and the write, the write fails.
    writes.forEach((write, index) => batch.create(refs[index], write.data));
    await batch.commit();
    return { executed: true, outcome: 'written', writes };
  }
  if (existing.every((data, index) => data !== null && same(data, writes[index].data))) return { executed: true, outcome: 'unchanged', writes: [] };
  const differs = writes.filter((write, index) => !same(existing[index], write.data)).map((write) => write.path);
  throw new DistrictRecordRefused(`A record is already there and differs from the profile (${differs.join(', ')}). This script never overwrites a district's record.`);
};

/** The receipt a write leaves in its --out directory. */
export const RECORD_RECEIPT_FILE = 'district-record-receipt.json';
export const RECORD_RECEIPT_KIND = 'mathmaster-district-record-receipt';

/** The write was made (or found unchanged); only its receipt could not be completed. */
export class RecordWrittenButReceiptFailed extends Error {
  constructor(message) {
    super(message);
    this.name = 'RecordWrittenButReceiptFailed';
  }
}

/**
 * writeDistrictRecord with a RECEIPT (operator tools safety audit, finding 8,
 * with finding 7's receipts): written as "pending" before the write (wx, 0600,
 * in a 0700 directory), then its outcome ("written" or "unchanged"), or "not
 * written" with the reason, which is passed on. `fields` say who, which
 * project and plan; the receipt never holds a student or a teacher.
 */
export const writeDistrictRecordWithReceipt = async ({ outDir, fields = {}, now = () => new Date(), ...write }) => {
  const receiptFile = path.join(outDir, RECORD_RECEIPT_FILE);
  const receipt = {
    kind: RECORD_RECEIPT_KIND, status: 'pending', ...fields, district: write.profile.id,
    documents: districtRecordWrites(write.profile, write.options ?? {}).map((entry) => entry.path), startedAt: now().toISOString(), finishedAt: null,
  };
  const save = (extra, flag = 'w') => fs.writeFileSync(receiptFile, `${JSON.stringify({ ...receipt, ...extra }, null, 2)}\n`, { flag, mode: 0o600 });
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  save({}, 'wx');
  let result;
  try {
    result = await writeDistrictRecord({ ...write, execute: true, now });
  } catch (error) {
    // AN ERROR FROM A COMMIT IS NOT PROOF NOTHING WAS WRITTEN (the audit's N5). A refusal is certain: "not written".
    // Anything else, the two documents are read again: both exactly what was to be written, "written"; both still
    // absent, as they were before the write (it only ever creates), "not written"; anything else, or not readable,
    // "unknown" (the re-check of c64d500b).
    let status = 'not written';
    let unreadable = false;
    if (!(error instanceof DistrictRecordRefused)) {
      try {
        const writes = districtRecordWrites(write.profile, write.options ?? {});
        const found = await Promise.all(writes.map((entry) => write.db.doc(entry.path).get()));
        if (found.every((snapshot, index) => snapshot.exists && JSON.stringify(snapshot.data()) === JSON.stringify(writes[index].data))) status = 'written';
        else if (found.every((snapshot) => !snapshot.exists)) status = 'not written';
        else status = 'unknown';
      } catch {
        status = 'unknown';
        unreadable = true;
      }
    }
    save({ status, finishedAt: now().toISOString(), why: error.message, ...(error instanceof DistrictRecordRefused ? {} : { decidedBy: READ_AGAIN_NOTE }) });
    if (status === 'written') throw new RecordWrittenButReceiptFailed(`The record WAS written: the write answered "${error.message}", and reading it again shows both documents. The receipt says "written".`);
    if (status === 'unknown') throw new RecordWrittenButReceiptFailed(`It is NOT KNOWN whether the record was written: the write answered "${error.message}", and ${unreadable ? 'it could not be read again' : 'reading it again finds it neither written nor absent'}. The receipt says "unknown". Run the dry run before anything else.`);
    throw error;
  }
  try {
    save({ status: result.outcome, finishedAt: now().toISOString() });
  } catch (error) {
    throw new RecordWrittenButReceiptFailed(`The record was ${result.outcome}, but its receipt could not be completed: ${error.message}. The receipt in ${outDir} still says "pending".`);
  }
  return { ...result, receiptFile };
};
