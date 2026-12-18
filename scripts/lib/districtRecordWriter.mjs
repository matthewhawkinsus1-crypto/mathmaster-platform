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
// NOT A SECOND ACTIVE DISTRICT WHILE EVERY WRITE IS STAMPED AS THE CURRENT ONE (D2 of the real-shape sweep).
// With stampNewWrites on and requestDistrictFromAccount off, the server stamps every record it creates with the
// current district, whoever asked: a second district's people would write into the first. So while another
// district has a record, an ACTIVE record is refused while this checkout's switches say so; a record written
// with another status ("setup") is not, since nobody signs in to it.
//
// `db` is the Admin SDK's Firestore (or anything with collection/doc/get/batch).

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { districtRecordFromProfile, districtRecordProblems } from '../../functions/shared/districtRecord.mjs';
import { programDistrictIds, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { districtTenancy } from '../../functions/shared/districtTenancy.mjs';
import { completenessProblems } from './districtCompleteness.mjs';
import { READ_AGAIN_NOTE } from './readAgainNote.mjs';

export const DISTRICT_RECORDS_COLLECTION = 'districts';
export const DISTRICT_SETTINGS_SUBCOLLECTION = 'settings';
export const DISTRICT_SETTINGS_DOC = 'policy';

const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

/** The paths and contents for a district's record. */
export const districtRecordWrites = (profile, options = {}) => {
  const { demo, ...recordOptions } = options;
  const built = districtRecordFromProfile(profile, recordOptions);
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
  switches = districtTenancy(),
} = {}) => {
  const writes = districtRecordWrites(profile, options);
  if (!execute) return { executed: false, outcome: 'dry-run', writes };
  if (!db) throw new Error('writeDistrictRecord needs a database to execute.');
  // Gap 8: while another district has a record, only with the current district complete.
  const others = (await db.collection(DISTRICT_RECORDS_COLLECTION).listDocuments()).map((ref) => ref.id).filter((id) => id !== profile.id).sort();
  if (others.length) {
    // D2: never a second active district while every server write is stamped as the current one.
    if (writes[0].data.status === 'active' && switches?.stampNewWrites === true && switches?.requestDistrictFromAccount !== true) {
      throw new DistrictRecordRefused(`Another district already has a record (${others.join(', ')}), and in this checkout stampNewWrites is on while requestDistrictFromAccount is off: the server would stamp every new record as the current district, the people of "${profile.id}" included. An active record of "${profile.id}" is written only once requestDistrictFromAccount is on (or stamping is off).`);
    }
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

/*
 * THE RESTROOM PASS FOR ONE DISTRICT (docs/plans/2026-12-16-restroom-pass-district-design.md, 6.4): the one change
 * this writer makes to a record that exists, for scripts/set-district-restroom-pass.mjs. It changes exactly four
 * things and nothing else: `features.restroomPass` and `entitlements.restroomPass` on the record, and
 * `restroomPass.schoolsOn` and `restroomPass.keepRecords` in its settings. The safeguards are the end mark's
 * (scripts/lib/districtEndMark.mjs): a dry run that prints the change and a plan fingerprint; --execute only with
 * that fingerprint and the project typed back; a receipt written before the write; the plan worked out again inside
 * the transaction that writes; and, after an error from a commit, the record read again before saying what happened.
 *
 * Refused before anything is written: a record that is missing or not valid; a record the change would make not
 * valid (for example the switch on with no entitlement, once the pass is offered as paid); a school list or a
 * retention while the pass is off for the district; and no change.
 *
 * TURNING OFF ALWAYS WORKS (the lead's ruling B on audit three's read of the turning-on page, 2026-12-18). The
 * record's own check refuses a district that stores its pass settings with the switch off (districtProfile.mjs,
 * design 6.2), so off removes `settings.restroomPass` as before. The whole stored object goes into the receipt,
 * exactly, as `removedSettings`, including the district-wide rules this tool does not set. `--on --restore <receipt>`
 * puts that object back exactly, only for the receipt's own district and project, only where the district stores
 * no pass settings now, and only if the record's own check still accepts it. Design 6.2 and functions/shared are
 * unchanged.
 */
export const RESTROOM_PASS_RECEIPT_FILE = 'district-restroom-pass-receipt.json';
export const RESTROOM_PASS_RECEIPT_KIND = 'mathmaster-district-restroom-pass';
const RESTROOM_PASS_TOOL_FIELDS = Object.freeze(['schoolsOn', 'keepRecords']);

export class RestroomPassChangeRefused extends Error {
  constructor(reasons) {
    super(reasons.join(' '));
    this.name = 'RestroomPassChangeRefused';
    this.reasons = reasons;
  }
}

/** Reads a district's record and settings, through a transaction when given one. */
export const readDistrictRecord = async (db, district, transaction = null) => {
  const refs = [db.doc(`${DISTRICT_RECORDS_COLLECTION}/${district}`), db.doc(`${DISTRICT_RECORDS_COLLECTION}/${district}/${DISTRICT_SETTINGS_SUBCOLLECTION}/${DISTRICT_SETTINGS_DOC}`)];
  const [record, settings] = transaction ? await transaction.getAll(...refs) : await db.getAll(...refs);
  return { record: record.exists ? record.data() : null, settings: settings.exists ? settings.data() : null };
};

/** The four fields as a record and its settings hold them (null where they hold none). */
const restroomPassFields = ({ record, settings }) => ({
  on: record?.features?.restroomPass === true,
  entitled: typeof record?.entitlements?.restroomPass === 'boolean' ? record.entitlements.restroomPass : null,
  schoolsOn: settings?.values?.restroomPass?.schoolsOn ?? null,
  keepRecords: settings?.values?.restroomPass?.keepRecords ?? null,
});

const restroomPassFingerprint = ({ project, district, before, after, removed = null, restored = null }) => createHash('sha256')
  .update(JSON.stringify({ kind: RESTROOM_PASS_RECEIPT_KIND, project, district, before, after, removed, restored }))
  .digest('hex').slice(0, 16);

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/** Why a receipt cannot be restored to `district` of `project`, or []. */
const restoreProblems = (receipt, { project, district }) => {
  if (!isPlainObject(receipt)) return ['The receipt to restore from could not be read as a receipt.'];
  const problems = [];
  if (receipt.kind !== RESTROOM_PASS_RECEIPT_KIND) problems.push(`The file is not a restroom pass receipt (its kind is ${JSON.stringify(receipt.kind ?? null)}).`);
  if (receipt.status !== 'written') problems.push(`The receipt says "${receipt.status}", not "written": that change was not made, so there is nothing to restore.`);
  if (receipt.district !== district) problems.push(`The receipt is for the district "${receipt.district}", not "${district}".`);
  if (receipt.project !== project) problems.push(`The receipt is for the project "${receipt.project}", not "${project}".`);
  if (!isPlainObject(receipt.removedSettings)) problems.push('The receipt holds no pass settings that were removed (it was not a receipt for turning the pass off with settings).');
  return problems;
};

/**
 * What a change would do. `change` holds what the operator typed, each optional: `on` (true or false),
 * `entitled` (true or false), `schoolsOn` ('all' or a list of school ids), `keepRecords` ({ mode: 'schoolYear',
 * deleteOn: 'MM-DD' } or { mode: 'days', days }). Answers { reasons, before, after, next, fingerprint }; `next` is
 * the record and settings as they would be.
 */
/**
 * Why this tool cannot change `district`, or null. A district of the program's own list (districtProfileData.mjs,
 * the current one included) is read by the server from that file, never from its record, so a change to its record
 * would change nothing: its switch, schools and retention change only by a reviewed release (audit two, finding A).
 */
export const restroomPassDistrictProblem = (district, programIds = programDistrictIds()) => (programIds.includes(district)
  ? `The district "${district}" is in the program's own list (functions/shared/districtProfileData.mjs). The server reads its restroom pass switch, schools and retention from that file, never from its record, so they change only by a reviewed release of that file. This tool changes a district kept as a record. Nothing was written.`
  : null);

export const planRestroomPassChange = ({ project = '', district = '', found = null, change = {}, programIds = programDistrictIds() } = {}) => {
  const reasons = [];
  const isText = (value) => typeof value === 'string' && value.trim() !== '';
  if (!isText(project)) reasons.push('The project id is needed, typed out (--project).');
  if (!isText(district)) reasons.push('The district is needed, typed out (--district).');
  else if (restroomPassDistrictProblem(district, programIds)) reasons.push(restroomPassDistrictProblem(district, programIds));
  const given = Object.entries(change).filter(([, value]) => value !== undefined);
  if (!given.length) reasons.push('Say what to change: --on or --off, --schools, --keep, --entitled, --restore.');
  const restoring = change.restore !== undefined;
  if (restoring) {
    if (change.on !== true) reasons.push('--restore puts the pass\'s settings back while turning it on: give --on with it.');
    if (change.schoolsOn !== undefined || change.keepRecords !== undefined) reasons.push('--restore puts back exactly what the receipt holds: leave out --schools and --keep.');
    if (isText(district) && isText(project)) reasons.push(...restoreProblems(change.restore, { project, district }));
  }
  if (!reasons.length && !found?.record) reasons.push(`There is no record for the district "${district}".`);
  if (!reasons.length && found.record.id !== district) reasons.push(`The record names a different district ("${found.record.id}").`);
  if (!reasons.length && !found.settings) reasons.push(`The district "${district}" has no settings document.`);
  if (!reasons.length) {
    const problems = districtRecordProblems({ record: found.record, settings: found.settings });
    if (problems.length) reasons.push(`The district's record is not valid as it stands: ${problems.join(' ')}`);
  }
  if (reasons.length) return { reasons, before: null, after: null, next: null, fingerprint: null };

  const before = restroomPassFields(found);
  const on = change.on ?? before.on;
  const stored = found.settings.values?.restroomPass ?? null;
  let restroomPass = stored === null ? null : { ...stored };
  // Off removes the whole stored object; the receipt keeps it exactly (`removed`). On with --restore puts one back.
  let removed = null;
  let restored = null;
  if (!on) {
    if (change.schoolsOn !== undefined || change.keepRecords !== undefined) {
      reasons.push('The school list and how long records are kept are set only while the pass is on for the district: turn it on in the same command (--on), or leave them out.');
    }
    removed = stored === null ? null : structuredClone(stored);
    restroomPass = null;
  } else if (restoring) {
    if (stored !== null) reasons.push(`The district stores pass settings now (${Object.keys(stored).join(', ')}): --restore puts settings back only where there are none. Nothing was changed.`);
    restored = structuredClone(change.restore.removedSettings);
    restroomPass = structuredClone(restored);
  } else {
    restroomPass = { ...restroomPass };
    if (change.schoolsOn !== undefined) restroomPass.schoolsOn = change.schoolsOn;
    if (change.keepRecords !== undefined) restroomPass.keepRecords = change.keepRecords;
  }
  const values = { ...found.settings.values };
  if (restroomPass === null) delete values.restroomPass;
  else values.restroomPass = restroomPass;
  const record = { ...found.record, features: { ...found.record.features, restroomPass: on } };
  const entitled = change.entitled ?? before.entitled;
  if (entitled !== null) record.entitlements = { ...found.record.entitlements, restroomPass: entitled };
  const next = { record, settings: { ...found.settings, values } };
  const after = restroomPassFields(next);
  if (!reasons.length) {
    const problems = districtRecordProblems(next);
    if (problems.length) reasons.push(`The record would not be valid after the change: ${problems.join(' ')}`);
  }
  // A restore is a change even when the four fields read the same (the district-wide rules are not among them).
  if (!reasons.length && restored === null && JSON.stringify(before) === JSON.stringify(after)) reasons.push('The district is already as asked. Nothing to change.');
  if (reasons.length) return { reasons, before, after, next: null, fingerprint: null };
  return {
    reasons: [], before, after, next, hadSettings: stored !== null, removed, restored,
    fingerprint: restroomPassFingerprint({ project, district, before, after, removed, restored }),
  };
};

/**
 * Writes a planned change: refuses unless every confirmation is given and the plan, worked out again inside the
 * transaction, has the fingerprint the dry run printed. `deleteField` is FieldValue.delete() (scripts read it
 * through districtDataCli's firestoreValues): the settings' `restroomPass` is removed, not set to null, when the
 * pass is turned off. Only the four fields are written, by their paths.
 */
export const applyRestroomPassChange = async ({
  db = null, deleteField = null, project = '', district = '', change = {}, operator = '', outDir = '', fingerprint = '', confirmWrites = false,
  now = () => new Date(), tool = {},
} = {}) => {
  const reasons = [];
  if (!confirmWrites) reasons.push('This writes to a district\'s record. It runs only with --i-understand-this-writes typed out.');
  if (typeof operator !== 'string' || !operator.trim()) reasons.push('The name of the person running it is needed (--operator): the receipt says by whom.');
  if (typeof fingerprint !== 'string' || !fingerprint.trim()) reasons.push('The plan fingerprint the dry run printed is needed (--plan).');
  if (typeof outDir !== 'string' || !outDir.trim()) reasons.push('A new directory for the receipt is needed (--out).');
  else if (fs.existsSync(outDir) && fs.readdirSync(outDir).length) reasons.push(`"${outDir}" is not empty. The receipt is written to a new directory.`);
  if (!db || deleteField === null) reasons.push('There is no database.');
  if (reasons.length) throw new RestroomPassChangeRefused(reasons);

  const read = planRestroomPassChange({ project, district, found: await readDistrictRecord(db, district), change });
  if (read.reasons.length) throw new RestroomPassChangeRefused(read.reasons);
  const notThePlan = (worked) => `The plan fingerprint is ${worked}, not ${fingerprint}: the record is not what the dry run read, or the dry run was for something else. Run the dry run again and read it.`;
  if (read.fingerprint !== fingerprint) throw new RestroomPassChangeRefused([notThePlan(read.fingerprint)]);
  const receiptFile = path.join(outDir, RESTROOM_PASS_RECEIPT_FILE);
  const receiptOf = (status, extra = {}) => ({
    kind: RESTROOM_PASS_RECEIPT_KIND, schemaVersion: 1, status, project, district, operator, tool, at: now().toISOString(),
    fingerprint: read.fingerprint, before: read.before, after: read.after,
    // The district's whole pass settings as they were, exactly, when this turns the pass off: what --restore puts back.
    ...(read.removed !== null ? { removedSettings: read.removed } : {}),
    ...(read.restored !== null ? { restoredFrom: change.restore.fingerprint ?? null, restoredSettings: read.restored } : {}),
    ...extra,
  });
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  fs.writeFileSync(receiptFile, `${JSON.stringify(receiptOf('pending'), null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  const recordPath = `${DISTRICT_RECORDS_COLLECTION}/${district}`;
  const settingsPath = `${recordPath}/${DISTRICT_SETTINGS_SUBCOLLECTION}/${DISTRICT_SETTINGS_DOC}`;
  try {
    await db.runTransaction(async (transaction) => {
      const worked = planRestroomPassChange({ project, district, found: await readDistrictRecord(db, district, transaction), change });
      if (worked.reasons.length) throw new RestroomPassChangeRefused(worked.reasons);
      if (worked.fingerprint !== fingerprint) throw new RestroomPassChangeRefused([notThePlan(worked.fingerprint)]);
      const { record, settings } = worked.next;
      transaction.update(db.doc(recordPath), {
        'features.restroomPass': record.features.restroomPass,
        ...(record.entitlements && Object.hasOwn(record.entitlements, 'restroomPass') ? { 'entitlements.restroomPass': record.entitlements.restroomPass } : {}),
      });
      const passSettings = settings.values.restroomPass;
      let settingsUpdate;
      if (passSettings === undefined) settingsUpdate = worked.hadSettings ? { 'values.restroomPass': deleteField } : {};
      // A restore writes the receipt's whole object, exactly; anything else only the tool's own two fields.
      else if (worked.restored !== null) settingsUpdate = { 'values.restroomPass': worked.restored };
      else settingsUpdate = Object.fromEntries(RESTROOM_PASS_TOOL_FIELDS.filter((field) => Object.hasOwn(passSettings, field)).map((field) => [`values.restroomPass.${field}`, passSettings[field]]));
      // Turning the pass on with no school list or retention changes nothing in the settings.
      if (Object.keys(settingsUpdate).length) transaction.update(db.doc(settingsPath), settingsUpdate);
    });
  } catch (error) {
    // As the end mark: a refusal is certain; anything else is settled by reading the record again.
    let status = 'not-written';
    if (!(error instanceof RestroomPassChangeRefused)) {
      try {
        const nowFields = JSON.stringify(restroomPassFields(await readDistrictRecord(db, district)));
        status = nowFields === JSON.stringify(read.after) ? 'written' : nowFields === JSON.stringify(read.before) ? 'not-written' : 'unknown';
      } catch {
        status = 'unknown';
      }
    }
    fs.writeFileSync(receiptFile, `${JSON.stringify(receiptOf(status, { failure: error.message, ...(error instanceof RestroomPassChangeRefused ? {} : { decidedBy: READ_AGAIN_NOTE }) }), null, 2)}\n`, { mode: 0o600 });
    if (status === 'written') throw new RecordWrittenButReceiptFailed(`The change WAS written: the commit answered "${error.message}", and reading the record again shows it. The receipt says "written".`);
    if (status === 'unknown') throw new RecordWrittenButReceiptFailed(`It is NOT KNOWN whether the change was written: the commit answered "${error.message}". The receipt says "unknown". Run the dry run before anything else.`);
    throw error;
  }
  const written = receiptOf('written');
  try {
    fs.writeFileSync(receiptFile, `${JSON.stringify(written, null, 2)}\n`, { mode: 0o600 });
  } catch (error) {
    throw new RecordWrittenButReceiptFailed(`The change WAS written, but its receipt could not be completed: ${error.message}. The receipt in ${outDir} still says "pending" and holds what the record was before.`);
  }
  return { ...written, receiptFile };
};
