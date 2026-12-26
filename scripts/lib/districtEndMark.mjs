// MARKING A DISTRICT ENDED, AND ITS UNDO (the two-district rehearsal, gap 17:
// docs/plans/2026-12-11-two-district-rehearsal.md; draft runbook H).
//
// The purge refuses unless a district's record says status "ended" and the
// day its contract ended (`endedAt`), and the record script never changes a
// record that exists. This changes exactly those two fields of one district's
// record, and nothing else: not its settings, not any other field, not any
// other district's record.
//
//   planEnd({ project, district, found, endedAt, today })   what would change, and its fingerprint
//   planUndo({ project, district, found, receipt })         the same, back to what a receipt says it was
//   applyPlan({ db, ... })                                   writes; refuses unless every condition below holds
//
// THE PLAN FINGERPRINT. A dry run prints the change and a fingerprint of it
// (the project, the district, the two fields before and after). --execute
// needs that fingerprint typed back, and works the plan out again inside the
// transaction that writes: if the record changed since the dry run, the
// fingerprints differ and nothing is written.
//
// IT REFUSES, before anything is written, unless: the project, the district,
// the operator's name, a new directory for the receipt, "I understand this
// writes" and the fingerprint are all typed; the district's record exists, is
// valid, and would still be valid after the change; and, for the undo, the
// record is still exactly what the receipt says the mark made it.
//
// THE DAY (the owner's Q138). The purge counts the retention period from
// endedAt, so a day typed in the past shortens it. The day must be TODAY, the
// UTC calendar day of the run: a later day is refused (not ended yet) and so
// is an earlier one. Only the made-up demo district may be given an earlier
// day: its record says demo: true, its id is the demo's, and the program's own
// list does not hold it. There is no flag that sets this aside. The district's
// own time zone is not asked: a United States district's local day is the UTC
// day or the one before it, and typing the UTC day only counts the retention
// period from later, never from earlier.
//
// Every write leaves a receipt (JSON and a short text) in the new directory.
// The undo is given the mark's receipt; it restores the two fields to what
// they were. It is for a mark made by mistake, before any purge: it does not
// bring deleted data back.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { DISTRICT_STATUSES, districtRecordProblems } from '../../functions/shared/districtRecord.mjs';
import { programDistrictIds } from '../../functions/shared/districtProfile.mjs';
import {
  DEMO_DISTRICT_ID, DISTRICT_RECORDS_COLLECTION, DISTRICT_SETTINGS_DOC, DISTRICT_SETTINGS_SUBCOLLECTION,
} from './districtRecordWriter.mjs';
import { READ_AGAIN_NOTE } from './readAgainNote.mjs';
import { secondActiveDistrictProblem } from './districtSecondActive.mjs';

export const END_MARK_RECEIPT_FILE = 'district-end-receipt.json';
/** The commit answered an error, and the record, read again, shows the change: it was written. */
export class WrittenDespiteAnError extends Error {
  constructor(message) {
    super(message);
    this.name = 'WrittenDespiteAnError';
  }
}
/** The commit answered an error and the record could not be read again: whether it was written is not known. */
export class OutcomeUnknown extends Error {
  constructor(message) {
    super(message);
    this.name = 'OutcomeUnknown';
  }
}
/** The write was committed; only its receipt could not be completed. Never reported as "nothing was written". */
export class WrittenButReceiptFailed extends Error {
  constructor(message) {
    super(message);
    this.name = 'WrittenButReceiptFailed';
  }
}
export const END_MARK_RECEIPT_TEXT_FILE = 'district-end-receipt.md';
export const END_MARK_RECEIPT_KIND = 'mathmaster-district-end-mark';
export const END_MARK_ACTIONS = Object.freeze(['end', 'undo']);

/** A run refused before anything was written. `reasons` is every reason found. */
export class DistrictEndMarkRefused extends Error {
  constructor(reasons) {
    super(`Marking the district was refused:\n${reasons.map((reason) => `  - ${reason}`).join('\n')}`);
    this.name = 'DistrictEndMarkRefused';
    this.reasons = reasons;
  }
}

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const isDay = (value) => DAY.test(String(value)) && !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime())
  && new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value;
/** The two fields this tool changes, as stored (endedAt null when the record has none). */
const fieldsOf = (record) => ({ status: record?.status ?? null, endedAt: record?.endedAt ?? null });
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

/** The paths of a district's two documents. */
export const districtPaths = (district) => ({
  record: `${DISTRICT_RECORDS_COLLECTION}/${district}`,
  settings: `${DISTRICT_RECORDS_COLLECTION}/${district}/${DISTRICT_SETTINGS_SUBCOLLECTION}/${DISTRICT_SETTINGS_DOC}`,
});

/** The fingerprint of a change: what --execute must be given back. */
export const planFingerprint = ({ action, project, district, before, after }) => crypto.createHash('sha256')
  .update(JSON.stringify({ kind: END_MARK_RECEIPT_KIND, action, project, district, before, after }))
  .digest('hex').slice(0, 16);

/** The reasons the record, as found, cannot be changed at all. */
const recordReasons = (district, found) => {
  if (!found?.record) return [`There is no record for the district "${district}" (${districtPaths(district).record}).`];
  if (found.record.id !== district) return [`The record at ${districtPaths(district).record} names a different district ("${found.record.id}").`];
  const problems = districtRecordProblems({ record: found.record, settings: found.settings });
  return problems.length ? [`The district's record is not valid as it stands: ${problems.join(' ')}`] : [];
};

const finish = ({ action, project, district, found, after, reasons }) => {
  if (!reasons.length) {
    const next = { ...found.record, ...after };
    const problems = districtRecordProblems({ record: next, settings: found.settings });
    if (problems.length) reasons.push(`The record would not be valid after the change: ${problems.join(' ')}`);
  }
  if (reasons.length) return { action, project, district, reasons, before: found?.record ? fieldsOf(found.record) : null, after, fingerprint: null };
  const before = fieldsOf(found.record);
  return { action, project, district, reasons: [], before, after, fingerprint: planFingerprint({ action, project, district, before, after }) };
};

/** The one district that may be given an earlier end day: the made-up one, on all three counts. */
const isTheDemo = (district, record, programIds) => district === DEMO_DISTRICT_ID && record?.demo === true && !programIds.includes(district);

/**
 * What marking `district` ended on `endedAt` (YYYY-MM-DD: `today`, or earlier for the demo district alone)
 * would change. `found` is { record, settings } as read, or null. `programIds` is the program's own list
 * (a test stands in another).
 */
export const planEnd = ({
  project, district, found, endedAt, today = new Date().toISOString().slice(0, 10), programIds = programDistrictIds(),
}) => {
  const reasons = [];
  if (!isText(project)) reasons.push('The project id is needed, typed out (--project).');
  if (!isText(district)) reasons.push('The district is needed, typed out (--district).');
  if (!isDay(endedAt)) reasons.push('The day the contract ended is needed as YYYY-MM-DD (--ended-at).');
  else if (endedAt > today) reasons.push(`The day the contract ended (${endedAt}) is after today (${today}). A district is marked ended once it has ended.`);
  if (!reasons.length) reasons.push(...recordReasons(district, found));
  if (!reasons.length && found.record.status === 'ended') {
    reasons.push(`The district is already marked ended (on ${found.record.endedAt}). Nothing to change.`);
  }
  if (!reasons.length && endedAt < today && !isTheDemo(district, found.record, programIds)) {
    reasons.push(`The day the contract ended (${endedAt}) is earlier than today (${today}, UTC). A real district is marked ended with today's date: the retention period is counted from the day typed, and an earlier day would let its records be deleted sooner. Only the made-up demo district may be given an earlier day.`);
  }
  return finish({ action: 'end', project, district, found, after: { status: 'ended', endedAt }, reasons });
};

/** What undoing a mark would change: the two fields back to the receipt's `before`. */
export const planUndo = ({ project, district, found, receipt }) => {
  const reasons = [];
  if (!isText(project)) reasons.push('The project id is needed, typed out (--project).');
  if (!isText(district)) reasons.push('The district is needed, typed out (--district).');
  if (!receipt || receipt.kind !== END_MARK_RECEIPT_KIND || receipt.action !== 'end') {
    reasons.push('The receipt is not one this tool wrote when it marked a district ended (--receipt).');
  } else {
    if (receipt.status === 'not-written') reasons.push('The receipt says its mark was NOT written (the record was read again to be sure): there is nothing to undo.');
    if (receipt.project !== project || receipt.district !== district) reasons.push(`The receipt is for the district "${receipt.district}" of the project "${receipt.project}".`);
    if (!DISTRICT_STATUSES.includes(receipt.before?.status) || receipt.before.status === 'ended') reasons.push('The receipt does not say what the district was before it was marked ended.');
  }
  if (!reasons.length) reasons.push(...recordReasons(district, found));
  if (!reasons.length && !same(fieldsOf(found.record), receipt.after) && receipt.status === 'unknown') {
    reasons.push('The receipt says it was not known whether the mark was written, and the record is not what the mark would have made it: the mark was not written, so there is nothing to undo.');
  } else if (!reasons.length && !same(fieldsOf(found.record), receipt.after)) {
    reasons.push(`The record is no longer what the mark made it (it says ${JSON.stringify(fieldsOf(found.record))}). Nothing is undone over a change this tool did not make.`);
  }
  return finish({ action: 'undo', project, district, found, after: reasons.length ? null : { ...receipt.before }, reasons });
};

/** Reads the district's two documents, through a transaction when given one. */
export const readDistrict = async (db, district, transaction = null) => {
  const paths = districtPaths(district);
  const refs = [db.doc(paths.record), db.doc(paths.settings)];
  const [record, settings] = transaction ? await transaction.getAll(...refs) : await db.getAll(...refs);
  return { record: record.exists ? record.data() : null, settings: settings.exists ? settings.data() : null };
};

const directoryEntries = (directory) => (fs.existsSync(directory) ? fs.readdirSync(directory) : []);

const receiptText = (receipt) => [
  receipt.action === 'end' ? `# District marked ended: ${receipt.district}` : `# District end mark undone: ${receipt.district}`,
  '',
  `- Project: ${receipt.project}`,
  `- Carried out by: ${receipt.operator}`,
  `- Tool: ${receipt.tool?.name ?? ''} ${receipt.tool?.gitSha ?? ''}`.trimEnd(),
  `- At: ${receipt.at}`,
  `- Plan fingerprint: ${receipt.fingerprint}`,
  '',
  '| Field | Before | After |',
  '| --- | --- | --- |',
  `| status | ${receipt.before.status} | ${receipt.after.status} |`,
  `| endedAt | ${receipt.before.endedAt ?? '(none)'} | ${receipt.after.endedAt ?? '(none)'} |`,
  '',
  receipt.action === 'end'
    ? 'Nothing else on the record, its settings or any other record was changed. To undo a mistaken mark, before any purge: the same tool with --undo and this receipt.'
    : 'The two fields are back to what they were before the mark. Nothing else was changed.',
  '',
].join('\n');

/**
 * Write the plan: `action` 'end' (with `endedAt`) or 'undo' (with `receipt`).
 * Every condition is checked again inside the transaction that writes.
 */
export const applyPlan = async ({
  db = null, action, project = '', district = '', endedAt = '', receipt = null, operator = '', outDir = '', confirmWrites = false,
  fingerprint = '', today = new Date().toISOString().slice(0, 10), now = () => new Date(), tool = {},
} = {}) => {
  const reasons = [];
  if (!END_MARK_ACTIONS.includes(action)) reasons.push('The action is "end" or "undo".');
  if (!confirmWrites) reasons.push('This writes to a district\'s record. It runs only with --i-understand-this-writes typed out.');
  if (!isText(project)) reasons.push('The project id is needed, typed out (--project).');
  if (!isText(district)) reasons.push('The district is needed, typed out (--district).');
  if (!isText(operator)) reasons.push('The name of the person running it is needed (--operator): the receipt says by whom.');
  if (!isText(fingerprint)) reasons.push('The plan fingerprint the dry run printed is needed (--plan).');
  if (!isText(outDir)) reasons.push('A new directory for the receipt is needed (--out).');
  else if (directoryEntries(outDir).length) reasons.push(`"${outDir}" is not empty. The receipt is written to a new directory.`);
  if (!db) reasons.push('There is no database.');
  if (reasons.length) throw new DistrictEndMarkRefused(reasons);

  const paths = districtPaths(district);
  // THE RECEIPT EXISTS BEFORE THE WRITE (operator tools safety audit, finding 7): the plan is read and checked once
  // outside the transaction, its receipt written as "pending", and only then written (checked again inside). A run
  // cut off after the commit still leaves a receipt with what the record was, so the undo is always possible.
  const read = action === 'end'
    ? planEnd({ project, district, found: await readDistrict(db, district), endedAt, today })
    : planUndo({ project, district, found: await readDistrict(db, district), receipt });
  if (read.reasons.length) throw new DistrictEndMarkRefused(read.reasons);
  // F1 (scripts/lib/districtSecondActive.mjs): an undo that puts a district back to active is refused while another
  // district's record is active and the rules' flag is not enforced. Marking ended never makes a district active.
  const second = await secondActiveDistrictProblem({ db, district, status: read.after?.status });
  if (second) throw new DistrictEndMarkRefused([second]);
  if (read.fingerprint !== fingerprint) {
    throw new DistrictEndMarkRefused([`The plan fingerprint is ${read.fingerprint}, not ${fingerprint}: the record is not what the dry run read, or the dry run was for something else. Run the dry run again and read it.`]);
  }
  const receiptFile = path.join(outDir, END_MARK_RECEIPT_FILE);
  const receiptOf = (status, extra = {}) => ({
    kind: END_MARK_RECEIPT_KIND, schemaVersion: 1, status, action, project, district, operator, tool,
    at: now().toISOString(), fingerprint: read.fingerprint, before: read.before, after: read.after, ...extra,
  });
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  fs.writeFileSync(receiptFile, `${JSON.stringify(receiptOf('pending'), null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  let plan;
  try {
    plan = await db.runTransaction(async (transaction) => {
      const found = await readDistrict(db, district, transaction);
      const worked = action === 'end' ? planEnd({ project, district, found, endedAt, today }) : planUndo({ project, district, found, receipt });
      if (worked.reasons.length) throw new DistrictEndMarkRefused(worked.reasons);
      if (worked.fingerprint !== fingerprint) {
        throw new DistrictEndMarkRefused([`The plan fingerprint is ${worked.fingerprint}, not ${fingerprint}: the record is not what the dry run read, or the dry run was for something else. Run the dry run again and read it.`]);
      }
      // Exactly the two fields; an endedAt of null is written as null.
      transaction.update(db.doc(paths.record), { status: worked.after.status, endedAt: worked.after.endedAt ?? null });
      return worked;
    });
  } catch (error) {
    // AN ERROR FROM A COMMIT IS NOT PROOF NOTHING WAS WRITTEN (the audit's N5): a commit can land and still answer
    // DEADLINE_EXCEEDED. A refusal raised inside the transaction is certain (nothing was committed); anything else
    // is settled by reading the record again: exactly what the mark makes it, "written"; exactly what it was
    // before, "not-written"; anything else (someone else changed it), or not readable, "unknown". Never
    // "not-written" unless the record is read and found as it was (the re-check of c64d500b).
    let status = 'not-written';
    let unreadable = false;
    if (!(error instanceof DistrictEndMarkRefused)) {
      try {
        const now = fieldsOf((await readDistrict(db, district)).record);
        status = same(now, read.after) ? 'written' : same(now, read.before) ? 'not-written' : 'unknown';
      } catch {
        status = 'unknown';
        unreadable = true;
      }
    }
    const readAgain = !(error instanceof DistrictEndMarkRefused) ? { decidedBy: READ_AGAIN_NOTE } : {};
    fs.writeFileSync(receiptFile, `${JSON.stringify(receiptOf(status, { failure: error.message, ...readAgain }), null, 2)}\n`, { mode: 0o600 });
    if (status === 'written') {
      throw new WrittenDespiteAnError(`The record WAS written (status ${read.before.status} -> ${read.after.status}): the commit answered "${error.message}", and reading the record again shows the change. The receipt says "written", and the undo works from it.`);
    }
    if (status === 'unknown') {
      throw new OutcomeUnknown(`It is not known whether the record was written: the commit answered "${error.message}", and ${unreadable ? 'the record could not be read again' : 'reading it again finds it neither as it was nor as the mark makes it (something else changed it)'}. The receipt says "unknown". Read the record (the dry run does) before doing anything else.`);
    }
    throw error;
  }

  // Committed. Whatever fails from here on, the record WAS written: said so, never "nothing was written".
  const written = receiptOf('written', { fingerprint: plan.fingerprint, before: plan.before, after: plan.after });
  try {
    fs.writeFileSync(path.join(outDir, END_MARK_RECEIPT_TEXT_FILE), receiptText(written), { flag: 'wx', mode: 0o600 });
    fs.writeFileSync(receiptFile, `${JSON.stringify(written, null, 2)}\n`, { mode: 0o600 });
  } catch (error) {
    throw new WrittenButReceiptFailed(`The record WAS written (status ${plan.before.status} -> ${plan.after.status}), but its receipt could not be completed: ${error.message}. The receipt in ${outDir} still says "pending" and holds what the record was before, which is what the undo needs.`);
  }
  return written;
};
