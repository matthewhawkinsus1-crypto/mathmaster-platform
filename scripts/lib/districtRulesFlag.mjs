// THE RULES' DISTRICT FLAG, WRITTEN, AND TURNED BACK (the break rehearsal's
// KG12 (1): docs/plans/2026-12-13-break-rehearsal-findings.md; the January
// switch order, step 6: docs/plans/2026-12-14-january-switch-order.md).
//
// The two-district rules (firestore.rules, `districtEnforced()`)
// keep districts apart only while the document platformFlags/districtTenancy
// exists with `enforced` exactly true. Absent, or anything else: every rule
// decides as it did before the district check existed. No browser may write
// platformFlags (the rules refuse every write); the Admin SDK is not bound by
// the rules, so an operator's credentials write it, as the server's do. No
// function of the server reads this document: the rules alone do.
//
// The same write names the one district the shared settings documents belong
// to (`sharedSettingsDistrict`: the bell schedule, the marking periods and the
// rest at settings/{name}). With the flag on, the rules refuse those documents
// to everyone of another district, and to everyone while none is named, so the
// flag is never turned on without it: the only district with a record, or,
// with more than one, the one typed out (--shared-settings-district).
//
//   planEnable({ project, district, found, reports, districtRecords, sharedSettingsDistrict, now })   what turning it on would write, and its fingerprint
//   planTurnBack({ project, found, receipt })                the document back to what an enable's receipt says it was
//   readFlag(db)                                              the document as it is: { exists, data, updateTime }
//   readDistrictRecords(db)                                   { records, leftovers }: the districts with a record, and
//                                                             the ids under districts/ with documents but no record
//   applyFlagPlan({ db, values, ... })                        writes; refuses unless every condition below holds
//
// THE READINESS REPORT IS HANDED IN, NOT WORKED OUT AGAIN. Turning it on needs
// the JSON report of scripts/district-readiness.mjs (--json), for this project
// and district, under 30 minutes old, with lines 1, 3 and 6 READY: the
// district's record is active (1), every record carries a district (3: an
// unstamped record is refused to everyone once the rules enforce), and every
// account carries the district's label (6, judged only when the report was run
// with --expect issueDistrictClaim=true: a sign-in without the label is
// refused everything). The flag is one for the whole project: once it is on,
// every district is kept apart, so it also needs a report for EACH other
// district with a record (--readiness given once per district). Refusing to
// turn enforcement on is the unsafe direction, so an other district asks less:
// its record valid, whatever its status (setup, active, suspended, ended: the
// status is shown in the dry run and the receipt, not refused); line 3 READY;
// line 6 READY, or NOTED only because it has no accounts. Documents under
// districts/<id> with no record document are refused, by name. Turning back
// needs no report: it must always be possible.
//
// ONE TOOL AT A TIME. The list of districts is read at the dry run and again
// just before the write; a record written between that read and the write is
// not seen. Nothing else that writes district records runs meanwhile.
//
// WHAT IT CANNOT SEE. The tool writes the flag; it cannot see which rules are
// deployed. Only rules that read the flag (firestore.rules from the rules
// promotion on) keep districts apart when it is on, so its receipt says that the flag is
// set, never that the rules now keep districts apart. A readiness report is a
// check against accidents, not proof.
//
// THE PRECONDITION. The dry run reads the document and prints a fingerprint of
// it as found (whether it exists, its fields, and its update time) and of what
// would be written. --execute needs that fingerprint typed back, reads the
// document again, and writes only with the update time it read as the write's
// precondition (create when it was absent): a change made between the read and
// the write fails the write, and nothing is written over it.
//
// THE RECEIPT. Every write leaves, in a new directory, a JSON receipt (0600)
// holding the document before and after, written as "pending" before the write
// and completed after it. --turn-back takes that receipt and restores the
// document it recorded before, exactly: deleted if it did not exist, its
// fields as they were if it did. It refuses unless the document is still what
// the enable wrote.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import {
  ACCOUNTS_CODES, READINESS, READINESS_REPORT_KIND, RECORD_CODES, RULES_FLAG_PATH, accountsTopic,
} from './districtReadiness.mjs';
import { DISTRICT_RECORDS_COLLECTION } from './districtRecordWriter.mjs';
import { READ_AGAIN_NOTE } from './readAgainNote.mjs';

export { RULES_FLAG_PATH };
export const RULES_FLAG_RECEIPT_FILE = 'rules-flag-receipt.json';
export const RULES_FLAG_RECEIPT_TEXT_FILE = 'rules-flag-receipt.md';
export const RULES_FLAG_RECEIPT_KIND = 'mathmaster-district-rules-flag';
/** The field that names the one district the shared settings documents belong to: the rules refuse them to every other. */
export const SHARED_SETTINGS_DISTRICT_FIELD = 'sharedSettingsDistrict';
export const RULES_FLAG_ACTIONS = Object.freeze(['enable', 'turn-back']);
/** The readiness lines step 6 of the January order names: the record, every record stamped, every account labelled. */
export const ENABLE_NEEDS_LINES = Object.freeze([1, 3, 6]);
/** For every other district with a record: every record stamped, every account labelled (or none yet); its record valid, read from the report's `record`. */
export const OTHER_DISTRICT_NEEDS_LINES = Object.freeze([3, 6]);
export const ACCOUNT_KINDS = Object.freeze(['staff', 'students']);
/** How old a readiness report may be: the completeness count's own limit (scripts/lib/districtCompleteness.mjs). */
export const READINESS_MAX_AGE_MS = 30 * 60 * 1000;

/** Refused before anything was written. `reasons` is every reason found. */
export class RulesFlagRefused extends Error {
  constructor(reasons) {
    super(`Writing the rules' flag was refused:\n${reasons.map((reason) => `  - ${reason}`).join('\n')}`);
    this.name = 'RulesFlagRefused';
    this.reasons = reasons;
  }
}
/** The write answered an error, and the document, read again, shows the change: it was written. */
export class WrittenDespiteAnError extends Error {
  constructor(message) {
    super(message);
    this.name = 'WrittenDespiteAnError';
  }
}
/** The write answered an error and the document could not be settled: whether it was written is not known. */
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

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isPlainObject = (value) => value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;
/** Only values a receipt can hold and give back exactly: text, numbers, true/false, null, lists and maps of them. */
const isPlainValue = (value) => value === null || ['string', 'boolean'].includes(typeof value)
  || (typeof value === 'number' && Number.isFinite(value))
  || (Array.isArray(value) && value.every(isPlainValue))
  || (isPlainObject(value) && Object.values(value).every(isPlainValue));
/** The same value, whatever order its keys were read in. */
const canonical = (value) => {
  if (Array.isArray(value)) return value.map(canonical);
  if (isPlainObject(value)) return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]));
  return value;
};
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));

/** An update time as text that keeps its nanoseconds: "<seconds>.<nine digits>". */
export const updateTimeText = (timestamp) => (timestamp ? `${timestamp.seconds}.${String(timestamp.nanoseconds).padStart(9, '0')}` : null);
const timestampOf = (text, Timestamp) => {
  const [seconds, nanoseconds] = text.split('.');
  return new Timestamp(Number(seconds), Number(nanoseconds));
};
/** What a state says, for a person: the document's fields, or that it does not exist. */
export const describeState = (state) => (state?.exists
  ? `${JSON.stringify(canonical(state.data))}${state.updateTime ? ` (updated ${state.updateTime})` : ''}`
  : 'does not exist (rules that read it do not enforce districts)');

/** The document as it is now. */
export const readFlag = async (db) => {
  const snapshot = await db.doc(RULES_FLAG_PATH).get();
  return snapshot.exists
    ? { exists: true, data: snapshot.data(), updateTime: updateTimeText(snapshot.updateTime) }
    : { exists: false, data: null, updateTime: null };
};

/**
 * The ids under districts/, as the other operator tools list them
 * (scripts/lib/districtBackfill.mjs, otherDistrictIds), split: `records`, the
 * districts whose record document exists; `leftovers`, ids with documents
 * under them (a settings document, say) but no record document.
 */
export const readDistrictRecords = async (db) => {
  const refs = (await db.collection(DISTRICT_RECORDS_COLLECTION).listDocuments()).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const found = await Promise.all(refs.map(async (ref) => (await ref.get()).exists));
  return { records: refs.filter((_, index) => found[index]).map((ref) => ref.id), leftovers: refs.filter((_, index) => !found[index]).map((ref) => ref.id) };
};

/** The fingerprint of a change: what --execute must be given back. */
export const flagPlanFingerprint = ({ action, project, district, districts = [], before, after }) => crypto.createHash('sha256')
  .update(JSON.stringify(canonical({ kind: RULES_FLAG_RECEIPT_KIND, action, project, district, districts, before, after })))
  .digest('hex').slice(0, 16);

const foundReasons = (found) => {
  if (!found || typeof found.exists !== 'boolean') return ['The flag document could not be read.'];
  if (found.exists && !isPlainValue(found.data)) {
    return [`${RULES_FLAG_PATH} holds a value a receipt cannot give back exactly (a time, a reference or the like): it is left as it is. Look at it in the console.`];
  }
  return [];
};

const kindOfTopic = (topic) => ACCOUNT_KINDS.find((kind) => accountsTopic(kind) === topic) ?? null;
const HINT = ' (line 6 is judged only when the report is run with --expect issueDistrictClaim=true)';

/**
 * Where a report's facts (`record`, `accounts`) and its own lines' codes
 * (line 1, each line 6) disagree. Both are made from the same facts, so they
 * cannot, unless something is wrong: such a report is refused, never read one
 * way or the other. Compared as values: line 1's code against the record's
 * found, valid and active; each line 6's "no-accounts" against its counts,
 * and its READY against its accounts that have neither a label nor a record
 * (a report of before line 6 judged those says READY beside them).
 */
export const reportFactsReasons = (report) => {
  const older = 'The readiness report holds no `record` and `accounts` facts, or no `code` on line 1 and line 6 (an older scripts/district-readiness.mjs made it): run it again.';
  const { record, accounts } = report;
  const line1 = report.lines.filter((entry) => entry.number === 1);
  const line6 = report.lines.filter((entry) => entry.number === 6);
  if (!line1.length) return ['The readiness report has no line 1.'];
  if (!isPlainObject(record) || !isPlainObject(accounts) || line1.length !== 1 || !isText(line1[0].code) || line6.some((entry) => !isText(entry.code))) return [older];
  const disagree = [];
  const { code, status } = line1[0];
  if (record.found !== (code !== RECORD_CODES.NO_RECORD)) disagree.push(`record.found is ${record.found}, line 1 says "${code}"`);
  if (record.valid !== (code === RECORD_CODES.NOT_ACTIVE || code === RECORD_CODES.ACTIVE)) disagree.push(`record.valid is ${record.valid}, line 1 says "${code}"`);
  if (record.active !== (code === RECORD_CODES.ACTIVE) || record.active !== (status === READINESS.READY)) disagree.push(`record.active is ${record.active}, line 1 is ${String(status).toUpperCase()} "${code}"`);
  for (const entry of line6) {
    const kind = kindOfTopic(entry.topic);
    const counts = accounts[kind];
    const noRecord = (counts?.noRecord ?? NaN) - (counts?.noRecordDisabled ?? 0);
    if (!kind || !isPlainObject(counts) || !Number.isInteger(counts.carryLabel) || !Number.isInteger(counts.lackLabel) || !Number.isInteger(noRecord) || noRecord < 0) {
      disagree.push(`line 6 (${entry.topic}) has no counts`);
    } else if ((entry.code === ACCOUNTS_CODES.NO_ACCOUNTS) !== (counts.carryLabel + counts.lackLabel + noRecord === 0)) {
      disagree.push(`line 6 (${entry.topic}) says "${entry.code}", its counts are ${counts.carryLabel} with the label and ${counts.lackLabel} without${noRecord ? `, and ${noRecord} with no record` : ''}`);
    } else if (noRecord > 0 && entry.status === READINESS.READY) {
      disagree.push(`line 6 (${entry.topic}) is READY, and ${noRecord} have neither a label nor a record`);
    }
  }
  return disagree.length ? [`The readiness report's facts and its own lines disagree (${disagree.join('; ')}): it is refused. Run it again; if it repeats, the readiness tool is wrong.`] : [];
};

/**
 * Why a readiness report does not allow turning the flag on: none when it is
 * this project's and district's, under READINESS_MAX_AGE_MS old, its facts
 * agree with its lines (reportFactsReasons), and
 *   - for the district named (`named` true): every line of ENABLE_NEEDS_LINES
 *     there and READY;
 *   - for another district with a record: its record valid (any status),
 *     line 3 READY, and, only when its record is active, line 6 READY or
 *     NOTED for having no accounts. A district that is not active cannot have
 *     its accounts labelled (the claims tool refuses it, and the server does
 *     not sign them in): its counts are shown, never refused.
 */
export const readinessReasons = ({ report, project, district, now = new Date(), named = true }) => {
  if (!report || report.kind !== READINESS_REPORT_KIND || !Array.isArray(report.lines)) {
    return ['--readiness is not a readiness report: give the file `node scripts/district-readiness.mjs ... --json` wrote.'];
  }
  const reasons = [];
  if (report.project !== project) reasons.push(`The readiness report is for the project "${report.project}", not "${project}".`);
  if (report.district !== district) reasons.push(`The readiness report is for the district "${report.district}", not "${district}".`);
  const checkedAt = new Date(report.checkedAt).getTime();
  if (!Number.isFinite(checkedAt)) reasons.push('The readiness report says no time it was made.');
  else if (now.getTime() - checkedAt > READINESS_MAX_AGE_MS) reasons.push(`The readiness report was made at ${report.checkedAt}, more than 30 minutes ago: run it again.`);
  else if (checkedAt - now.getTime() > 60 * 1000) reasons.push(`The readiness report says it was made at ${report.checkedAt}, in the future.`);
  const factsReasons = reportFactsReasons(report);
  if (factsReasons.length) return [...reasons, ...factsReasons];
  if (!named) {
    if (!report.record.found) reasons.push('The readiness report finds no record for it.');
    else if (!report.record.valid) reasons.push(`Its record is not valid (readiness line 1: ${report.lines.find((entry) => entry.number === 1).why}).`);
  }
  const numbers = named ? ENABLE_NEEDS_LINES : OTHER_DISTRICT_NEEDS_LINES.filter((number) => number !== 6 || report.record.active);
  for (const number of numbers) {
    const lines = report.lines.filter((entry) => entry.number === number);
    if (!lines.length) reasons.push(`The readiness report has no line ${number}.`);
    for (const entry of lines.filter((line) => line.status !== READINESS.READY)) {
      if (!named && number === 6 && entry.code === ACCOUNTS_CODES.NO_ACCOUNTS) continue;
      // The hint only when line 6 was not judged: the report run without --expect issueDistrictClaim=true, with accounts to judge.
      reasons.push(`Readiness line ${number} (${entry.topic}) is ${String(entry.status).toUpperCase()}: ${entry.why}${number === 6 && entry.code === ACCOUNTS_CODES.NOT_JUDGED ? HINT : ''}.`);
    }
  }
  return reasons;
};

/**
 * Why the readiness reports handed in do not allow turning the flag on: one
 * report, of the kind, for the district named and for every other district
 * with a record, each allowed by readinessReasons; no report for any other
 * district, nor two for one; and no leftover documents under districts/
 * (each named once: a report for it, or it being the district named, adds no
 * second reason).
 */
export const readinessReasonsForAll = ({ reports, project, district, districtRecords, now = new Date() }) => {
  const { records, leftovers } = districtRecords ?? {};
  if (!Array.isArray(records) || !records.every(isText) || !Array.isArray(leftovers) || !leftovers.every(isText)) return ['The districts with a record could not be listed.'];
  const districts = [...new Set([district, ...records])].sort();
  const many = districts.length > 1;
  const given = Array.isArray(reports) ? reports : [];
  const real = given.filter((report) => report?.kind === READINESS_REPORT_KIND);
  const reasons = leftovers.map((id) => `There are documents under ${DISTRICT_RECORDS_COLLECTION}/${id} with no record; remove them or write the record.`);
  if (real.length < given.length) reasons.push(readinessReasons({ report: null, project, district, now })[0]);
  for (const report of real.filter((entry) => !districts.includes(entry.district) && !leftovers.includes(entry.district))) {
    reasons.push(`A readiness report is for the district "${report.district}", which is not "${district}" and has no record: give one report for each of ${districts.map((id) => `"${id}"`).join(', ')}.`);
  }
  for (const id of districts.filter((entry) => !leftovers.includes(entry))) {
    const mine = real.filter((report) => report.district === id);
    if (mine.length > 1) reasons.push(`${mine.length} readiness reports are for the district "${id}": give one.`);
    else if (!mine.length) {
      reasons.push(many
        ? `More than one district has a record (${districts.join(', ')}), and the flag keeps every one of them apart: a readiness report is needed for each (--readiness once per district). None was given for "${id}".`
        : `No readiness report was given for the district "${id}" (--readiness).`);
    } else {
      reasons.push(...readinessReasons({ report: mine[0], project, district: id, now, named: id === district }).map((reason) => (many ? `District "${id}": ${reason}` : reason)));
    }
  }
  return reasons;
};

/** Each district's record status, as its report says: shown in the dry run and the receipt. */
export const districtStatuses = ({ reports, districts }) => districts.map((id) => {
  const report = (reports ?? []).find((entry) => entry?.kind === READINESS_REPORT_KIND && entry.district === id);
  const note = (report?.lines ?? []).find((entry) => entry?.number === 1)?.info ?? null;
  return { district: id, status: report?.record?.status ?? null, active: report?.record?.active === true, accounts: report?.accounts ?? null, note };
});

/** Line 6's counts, for a person: shown for a district that is not active, whose accounts nothing can label. */
export const accountsText = (accounts) => ACCOUNT_KINDS.filter((kind) => accounts?.[kind]).map((kind) => {
  const { carryLabel, lackLabel, anotherDistrict, noRecord } = accounts[kind];
  return `${kind}: ${carryLabel} with its label, ${lackLabel} without, ${anotherDistrict} with another district's, ${noRecord} with no record`;
}).join('; ');

// The dry run's line for one district's readiness report. A district other
// than the named one that is not active has line 6 not judged, so the line
// says so before its counts.
// A note on the record's line 1 (features it does not store, read as off) is shown, never refused.
export const dryRunReadinessLine = ({ district, made, named, status, active, accounts, note = null }) => {
  const head = `The readiness report for district "${district}" (made ${made})`;
  const noted = note ? ` Note on its record: ${note}` : '';
  if (named) return `${head} has lines 1, 3 and 6 READY.${noted}`;
  if (active) return `${head}: its record is valid, lines 3 and 6 allow it. Its record is "${status}".${noted}`;
  return `${head}: its record is valid, line 3 allows it; line 6 not judged (not active). Its record is "${status}": NOT ACTIVE (shown, not refused). Its accounts, which nothing can label while it is not active: ${accountsText(accounts)}.${noted}`;
};

const finish = ({ action, project, district, districts = [], found, after, reasons }) => {
  const before = found && typeof found.exists === 'boolean' ? { exists: found.exists, data: found.data ?? null, updateTime: found.updateTime ?? null } : null;
  if (reasons.length) return { action, project, district, districts, reasons, before, after: null, fingerprint: null };
  return { action, project, district, districts, reasons: [], before, after, fingerprint: flagPlanFingerprint({ action, project, district, districts, before, after }) };
};

/** What turning the flag on would write: the document as found, with `enforced` true and the shared settings' district named. */
export const planEnable = ({ project, district, found, reports, districtRecords, sharedSettingsDistrict = '', now = new Date() }) => {
  const reasons = [];
  if (!isText(project)) reasons.push('The project id is needed, typed out (--project).');
  if (!isText(district)) reasons.push('The district the readiness report is for is needed, typed out (--district).');
  reasons.push(...foundReasons(found));
  if (!reasons.length && found.exists && found.data?.enforced === true) reasons.push(`${RULES_FLAG_PATH}.enforced is already true. Nothing to change.`);
  if (isText(project) && isText(district)) reasons.push(...readinessReasonsForAll({ reports, project, district, districtRecords, now }));
  const districts = Array.isArray(districtRecords?.records) ? [...new Set([district, ...districtRecords.records])].sort() : [district];
  // Whose the shared settings documents are: the only district there is, or, with more than one, the one typed out.
  const settingsOf = isText(sharedSettingsDistrict) ? sharedSettingsDistrict : districts.length === 1 ? districts[0] : null;
  if (isText(project) && isText(district)) {
    if (!settingsOf) reasons.push(`More than one district has a record (${districts.join(', ')}): say which one the shared settings documents (the bell schedule and the rest) belong to (--shared-settings-district <id>). The rules refuse them to every other district.`);
    else if (!districts.includes(settingsOf)) reasons.push(`The shared settings documents cannot belong to "${settingsOf}": it is not a district with a record (${districts.join(', ')}).`);
  }
  const data = { ...(found?.exists ? found.data : {}), enforced: true, [SHARED_SETTINGS_DISTRICT_FIELD]: settingsOf };
  return finish({ action: 'enable', project, district, districts, found, after: { exists: true, data }, reasons });
};

/** What turning back would write: the document as an enable's receipt says it was before. */
export const planTurnBack = ({ project, found, receipt }) => {
  const reasons = [];
  if (!isText(project)) reasons.push('The project id is needed, typed out (--project).');
  const recorded = receipt?.kind === RULES_FLAG_RECEIPT_KIND && receipt.action === 'enable'
    && typeof receipt.before?.exists === 'boolean' && receipt.after?.exists === true && isPlainValue(receipt.after?.data)
    && (receipt.before.exists ? isPlainObject(receipt.before.data) && isPlainValue(receipt.before.data) : receipt.before.data === null);
  if (!recorded) {
    reasons.push('The receipt is not one this tool wrote when it turned the flag on (--receipt).');
  } else {
    if (receipt.project !== project) reasons.push(`The receipt is for the project "${receipt.project}", not "${project}".`);
    if (receipt.status === 'not-written') reasons.push('The receipt says the flag was NOT written (the document was read again to be sure): there is nothing to turn back.');
  }
  reasons.push(...foundReasons(found));
  if (!reasons.length) {
    const asWritten = found.exists && same(found.data, receipt.after.data);
    if (!asWritten) {
      reasons.push(`${RULES_FLAG_PATH} is no longer what this receipt's run wrote (it ${describeState(found)}). Nothing is turned back over a change this tool did not make.`);
    } else if (receipt.after.updateTime && receipt.after.updateTime !== found.updateTime) {
      reasons.push(`${RULES_FLAG_PATH} was written again after this receipt's run (updated ${found.updateTime}, not ${receipt.after.updateTime}). Nothing is turned back over a change this tool did not make.`);
    }
  }
  const after = recorded ? { exists: receipt.before.exists, data: receipt.before.exists ? receipt.before.data : null } : null;
  return finish({ action: 'turn-back', project, district: recorded ? receipt.district ?? '' : '', districts: recorded && Array.isArray(receipt.districts) ? receipt.districts : [], found, after, reasons });
};

/** What a receipt says after turning it on: the tool cannot see which rules are deployed. */
export const RULES_FLAG_SET_NOTE = 'The flag is set; the rules keep districts apart only if the deployed rules read it.';
/** What a receipt says after turning it back. */
export const RULES_FLAG_BACK_NOTE = 'The flag is back to what it was before it was turned on; rules that read it decide as they did before.';

const directoryEntries = (directory) => (fs.existsSync(directory) ? fs.readdirSync(directory) : []);

const receiptText = (receipt) => [
  receipt.action === 'enable' ? '# The rules\' district flag turned on' : '# The rules\' district flag turned back',
  '',
  `- Project: ${receipt.project}`,
  `- Document: ${RULES_FLAG_PATH}`,
  ...(receipt.action === 'enable' ? (receipt.readiness ?? []).map((entry) => `- Readiness report: district ${entry.district}, made ${entry.checkedAt}; its record is "${entry.recordStatus}"${entry.active ? '' : ` (NOT ACTIVE: shown, not refused; accounts ${accountsText(entry.accounts)})`}`) : []),
  `- Carried out by: ${receipt.operator}`,
  `- Tool: ${receipt.tool?.name ?? ''} ${receipt.tool?.gitSha ?? ''}`.trimEnd(),
  `- At: ${receipt.at}`,
  `- Plan fingerprint: ${receipt.fingerprint}`,
  `- Before: ${describeState(receipt.before)}`,
  `- After: ${describeState(receipt.after)}`,
  '',
  receipt.action === 'enable'
    ? `${RULES_FLAG_SET_NOTE} To turn this back: the same tool with --turn-back and this receipt (scripts/set-district-rules-flag.mjs).`
    : `${RULES_FLAG_BACK_NOTE}`,
  '',
].join('\n');

/**
 * The one write, with the update time read as its precondition: create when
 * the document was absent, delete when it is to be absent, otherwise an
 * update naming every field of the document, each field it should not have
 * deleted. Returns the write's time.
 */
const writeState = async ({ db, values, before, after }) => {
  const { FieldPath, FieldValue, Timestamp } = values;
  const ref = db.doc(RULES_FLAG_PATH);
  if (!before.exists) return (await ref.create(after.data)).writeTime;
  const precondition = { lastUpdateTime: timestampOf(before.updateTime, Timestamp) };
  if (!after.exists) return (await ref.delete(precondition)).writeTime;
  const pairs = [
    ...Object.keys(after.data).flatMap((key) => [new FieldPath(key), after.data[key]]),
    ...Object.keys(before.data).filter((key) => !Object.hasOwn(after.data, key)).flatMap((key) => [new FieldPath(key), FieldValue.delete()]),
  ];
  return (await ref.update(...pairs, precondition)).writeTime;
};

/**
 * Write the plan: `action` 'enable' (with `reports`, `district` and, with more
 * than one district, `sharedSettingsDistrict`) or
 * 'turn-back' (with `receipt`). `values` is firestoreValues() (FieldPath,
 * FieldValue, Timestamp). The document is read and the plan worked out again
 * here; the fingerprint must be the dry run's.
 */
export const applyFlagPlan = async ({
  db = null, values = null, action, project = '', district = '', sharedSettingsDistrict = '', reports = [], receipt = null, operator = '', outDir = '',
  confirmWrites = false, fingerprint = '', now = () => new Date(), tool = {},
} = {}) => {
  const reasons = [];
  if (!RULES_FLAG_ACTIONS.includes(action)) reasons.push('The action is "enable" or "turn-back".');
  if (!confirmWrites) reasons.push('This writes the switch that makes the rules keep districts apart. It runs only with --i-understand-this-writes typed out.');
  if (!isText(project)) reasons.push('The project id is needed, typed out (--project).');
  if (!isText(operator)) reasons.push('The name of the person running it is needed (--operator): the receipt says by whom.');
  if (!isText(fingerprint)) reasons.push('The plan fingerprint the dry run printed is needed (--plan).');
  if (!isText(outDir)) reasons.push('A new directory for the receipt is needed (--out).');
  else if (directoryEntries(outDir).length) reasons.push(`"${outDir}" is not empty. The receipt is written to a new directory.`);
  if (!db || !values) reasons.push('There is no database.');
  if (reasons.length) throw new RulesFlagRefused(reasons);

  const found = await readFlag(db);
  const plan = action === 'enable'
    ? planEnable({ project, district, found, reports, districtRecords: await readDistrictRecords(db), sharedSettingsDistrict, now: now() })
    : planTurnBack({ project, found, receipt });
  if (plan.reasons.length) throw new RulesFlagRefused(plan.reasons);
  if (plan.fingerprint !== fingerprint) {
    throw new RulesFlagRefused([`The plan fingerprint is ${plan.fingerprint}, not ${fingerprint}: the document is not what the dry run read, or the dry run was for something else. Run the dry run again and read it.`]);
  }

  // THE RECEIPT EXISTS BEFORE THE WRITE (operator tools safety audit, finding 7): a run cut off after the write still
  // leaves what the document was, so the turn-back is always possible.
  const receiptFile = path.join(outDir, RULES_FLAG_RECEIPT_FILE);
  const receiptOf = (status, extra = {}) => ({
    kind: RULES_FLAG_RECEIPT_KIND, schemaVersion: 1, status, action, project, district: plan.district, districts: plan.districts, operator, tool,
    at: now().toISOString(), fingerprint: plan.fingerprint, before: plan.before, after: plan.after,
    ...(action === 'enable'
      ? {
        readinessCheckedAt: reports.find((report) => report.district === district).checkedAt,
        readiness: districtStatuses({ reports, districts: plan.districts }).map((entry) => ({
          district: entry.district, checkedAt: reports.find((report) => report.district === entry.district).checkedAt, recordStatus: entry.status, active: entry.active, accounts: entry.accounts,
        })),
        note: RULES_FLAG_SET_NOTE,
      }
      : { turnsBack: receipt.fingerprint, note: RULES_FLAG_BACK_NOTE }),
    ...extra,
  });
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  fs.writeFileSync(receiptFile, `${JSON.stringify(receiptOf('pending'), null, 2)}\n`, { flag: 'wx', mode: 0o600 });

  let writeTime;
  try {
    writeTime = await writeState({ db, values, before: plan.before, after: plan.after });
  } catch (error) {
    // AN ERROR FROM A WRITE IS NOT PROOF NOTHING WAS WRITTEN (the audit's N5): settled by reading the document again.
    // Exactly what the plan makes it: "written"; exactly what it was before (same update time): "not-written";
    // anything else, or not readable: "unknown".
    let status = 'unknown';
    let unreadable = false;
    let readAgain = null;
    try {
      readAgain = await readFlag(db);
      const isAfter = readAgain.exists === plan.after.exists && (!readAgain.exists || same(readAgain.data, plan.after.data));
      const isBefore = readAgain.exists === plan.before.exists && readAgain.updateTime === plan.before.updateTime;
      status = isBefore ? 'not-written' : isAfter ? 'written' : 'unknown';
    } catch {
      unreadable = true;
    }
    const extra = { failure: error.message, decidedBy: READ_AGAIN_NOTE };
    if (status === 'written' && plan.after.exists) extra.after = { ...plan.after, updateTime: readAgain.updateTime };
    fs.writeFileSync(receiptFile, `${JSON.stringify(receiptOf(status, extra), null, 2)}\n`, { mode: 0o600 });
    if (status === 'written') {
      throw new WrittenDespiteAnError(`The flag WAS written (now it ${describeState(readAgain)}): the write answered "${error.message}", and reading the document again shows the change. The receipt says "written".`);
    }
    if (status === 'unknown') {
      throw new OutcomeUnknown(`It is not known whether the flag was written: the write answered "${error.message}", and ${unreadable ? 'the document could not be read again' : `reading it again finds it neither as it was nor as planned (it ${describeState(readAgain)})`}. The receipt says "unknown". Read the document (the dry run does) before doing anything else.`);
    }
    throw new RulesFlagRefused([`Nothing was written: the write answered "${error.message}", and the document is as it was. If it says the document changed (a failed precondition), something else wrote it since it was read: run the dry run again and read it.`]);
  }

  // Written. Whatever fails from here on, the document WAS written: said so, never "nothing was written".
  const written = receiptOf('written', { after: plan.after.exists ? { ...plan.after, updateTime: updateTimeText(writeTime) } : plan.after });
  try {
    fs.writeFileSync(path.join(outDir, RULES_FLAG_RECEIPT_TEXT_FILE), receiptText(written), { flag: 'wx', mode: 0o600 });
    fs.writeFileSync(receiptFile, `${JSON.stringify(written, null, 2)}\n`, { mode: 0o600 });
  } catch (error) {
    throw new WrittenButReceiptFailed(`The flag WAS written (it ${describeState(written.after)}), but its receipt could not be completed: ${error.message}. The receipt in ${outDir} still says "pending" and holds what the document was before, which is what --turn-back needs.`);
  }
  return written;
};
