// DELETING ONE DISTRICT'S DATA (priorities item 26; decision log Q11).
//
// When a district's contract has ended and its retention period has passed,
// its records are deleted and the deletion is confirmed in writing. This is
// the same walk as the export (districtExport.mjs), deleting.
//
//   purgeDistrictData({ ... })   DRY RUN unless `execute` is true.
//
// IT REFUSES UNLESS ALL OF THIS IS TRUE, and says every reason it found:
//
//   1. `execute`, the project, and `confirmDeletes` were all given, with the
//      name of the person running it (the certificate says by whom);
//   2. a completed export of THIS district from THIS project is supplied, it
//      reads back clean (districtExportVerify.mjs), it says it is complete,
//      and it matched records to the district the same way this run does;
//   3. the district's record (districts/{id}) says status `ended`, says when
//      it ended (`endedAt`), and that date plus its
//      `retention.purgeAfterEndDays` has passed;
//   4. when one district is being assumed, there is no other district's
//      record: with two districts "every record is this district's" is false;
//   5. THE DATABASE STILL HOLDS EXACTLY WHAT THE EXPORT HOLDS: the same
//      records, each unchanged, collection by collection (counts and
//      checksums). So nothing is deleted that was not handed back first. If
//      anything was written since the export, export again.
//
// WHAT IT DELETES: the records listed in the export's files, by their path,
// and nothing else. Every path is checked against the tenancy inventory
// before it is deleted: a path in a platform collection, in a collection
// nobody has classified, or in another district's record stops the run
// before the first delete.
//
// WHAT IT KEEPS: the district's own record (districts/{id}) and its policy
// settings (districts/{id}/settings/policy). They are the platform's
// account of the district: its name, that it ended, and its retention
// period. They hold no student's or teacher's data, and they stop the id
// being given to another district.
//
// WHAT IT WRITES: nothing to the database but deletes. To `outDir`, a
// journal before the first delete (so a run that is cut off can be finished
// with `resume`), and when it is done a deletion certificate: what was
// deleted, the counts, when, by whom, and what is NOT deleted by this tool
// (sign-in accounts, stored files, backups).
//
// AFTER THE DELETES it walks the database again. Anything of the district's
// still there is listed in the certificate, which then says it is NOT
// complete.

import fs from 'node:fs';
import path from 'node:path';

import { TENANCY_SCOPES } from '../../tests/platform/tenancy/tenancyInventory.mjs';
import {
  DEFAULT_INVENTORY, DISTRICT_RECORDS_COLLECTION, DISTRICT_SETTINGS_DOC, DISTRICT_SETTINGS_SUBCOLLECTION, NOT_COVERED_BY_EXPORT,
  canonicalJson, digestDistrictData, exportFileFor, firestoreBackendOf, sha256,
} from './districtExport.mjs';
import { firestoreValues } from './districtDataCli.mjs';
import { readExportFile, verifyDistrictExport } from './districtExportVerify.mjs';

export const DISTRICT_DELETION_CERTIFICATE_KIND = 'mathmaster-district-deletion-certificate';
export const DISTRICT_DELETION_CERTIFICATE_VERSION = 1;
export const PURGE_JOURNAL_FILE = 'purge-journal.json';
/** The records left because they changed after the export, one path a line (student ids and teacher emails: never printed). */
export const PURGE_CHANGED_FILE = 'not-deleted-changed-since-export.txt';
export const CERTIFICATE_FILE = 'deletion-certificate.json';
export const CERTIFICATE_TEXT_FILE = 'deletion-certificate.md';
const DELETE_BATCH = 250;

/**
 * The exported update time ("2026-12-11T08:00:00.123456789Z", as
 * districtExport.mjs timestampText writes it) as { seconds, nanoseconds },
 * or null when the line has none or it cannot be read.
 */
export const exportedUpdateTime = (text) => {
  const match = typeof text === 'string' ? /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})\.(\d{9})Z$/.exec(text) : null;
  if (!match) return null;
  const milliseconds = Date.parse(`${match[1]}Z`);
  return Number.isFinite(milliseconds) ? { seconds: milliseconds / 1000, nanoseconds: Number(match[2]) } : null;
};

const adminTimestamp = () => firestoreValues().Timestamp;
const failedPrecondition = (error) => error?.code === 9 || error?.code === 'failed-precondition' || /FAILED_PRECONDITION/.test(String(error?.message));
const DAY_MS = 24 * 60 * 60 * 1000;

/** A purge that was refused. `reasons` is every reason found, as sentences. */
export class DistrictPurgeRefused extends Error {
  constructor(reasons) {
    super(`The purge was refused:\n${reasons.map((reason) => `  - ${reason}`).join('\n')}`);
    this.name = 'DistrictPurgeRefused';
    this.reasons = reasons;
  }
}

const isText = (value) => typeof value === 'string' && value.trim() !== '';

/** The records of a district the purge leaves in place, with the reason the certificate gives. */
export const keptByPurge = (district) => [
  { path: `${DISTRICT_RECORDS_COLLECTION}/${district}`, why: 'The platform\'s record that this district existed and that its contract ended. It holds no student or teacher data.' },
  { path: `${DISTRICT_RECORDS_COLLECTION}/${district}/${DISTRICT_SETTINGS_SUBCOLLECTION}/${DISTRICT_SETTINGS_DOC}`, why: 'The district\'s policy settings (such as its time zone and passing score). It holds no student or teacher data.' },
];

/**
 * Why a document path may NOT be deleted by a purge of this district; null
 * when it may. The purge deletes only what this allows, whatever a manifest
 * or a file says.
 */
export const purgePathProblem = (documentPath, district, inventory = DEFAULT_INVENTORY) => {
  const segments = String(documentPath ?? '').split('/');
  if (segments.length < 2 || segments.length % 2 !== 0 || segments.some((segment) => segment === '')) return `"${documentPath}" is not a document path.`;
  const [top, id] = segments;
  if (top === DISTRICT_RECORDS_COLLECTION) {
    if (id !== district) return `"${documentPath}" is under another district's record.`;
    if (keptByPurge(district).some((kept) => kept.path === documentPath)) return `"${documentPath}" is the platform's record of the district, which a purge keeps.`;
    return null;
  }
  const scope = inventory.collections[top] ?? null;
  if (scope === TENANCY_SCOPES.DISTRICT || scope === TENANCY_SCOPES.UNDECIDED) return null;
  if (scope === TENANCY_SCOPES.DISTRICT_SETTINGS) {
    return inventory.districtSettingsDocs.includes(id) ? null : `"${documentPath}" is not one of the district's settings documents.`;
  }
  if (scope === TENANCY_SCOPES.PLATFORM) return `"${documentPath}" is in a platform collection. A purge never touches the platform's collections.`;
  return `"${documentPath}" is in a collection the tenancy inventory does not list. Nobody has said whose it is, so it is not deleted.`;
};

/** A date from a record's field: an ISO date, or the database's timestamp. Null when it is neither. */
const dateOf = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const date = typeof value.toDate === 'function' ? value.toDate() : value instanceof Date ? value : typeof value === 'string' ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
};

/**
 * Whether a district's record allows its data to be deleted now. Answers
 * { reasons, endedAt, purgeAfterEndDays, purgeAllowedFrom }; `reasons` is
 * empty when it does.
 */
export const purgeAllowedByRecord = (record, district, now) => {
  if (!record) return { reasons: [`There is no record for the district "${district}" (${DISTRICT_RECORDS_COLLECTION}/${district}). Without one nothing says its contract has ended.`] };
  const reasons = [];
  if (record.id !== district) reasons.push(`The record at ${DISTRICT_RECORDS_COLLECTION}/${district} says it is for "${record.id}".`);
  if (record.status !== 'ended') reasons.push(`The district's status is "${record.status}". Its data is deleted only when its status is "ended".`);
  const endedAt = dateOf(record.endedAt);
  if (!endedAt) reasons.push('The district\'s record does not say when its contract ended (endedAt). The retention period is counted from that date.');
  const days = record.retention?.purgeAfterEndDays;
  const daysValid = Number.isInteger(days) && days >= 0 && days <= 3650;
  if (!daysValid) reasons.push('The district\'s record has no valid retention period (retention.purgeAfterEndDays, a whole number of days).');
  if (endedAt && endedAt.getTime() > now.getTime()) reasons.push(`The district's record says its contract ends on ${endedAt.toISOString()}, which has not come yet.`);
  const purgeAllowedFrom = endedAt && daysValid ? new Date(endedAt.getTime() + days * DAY_MS) : null;
  if (purgeAllowedFrom && now.getTime() < purgeAllowedFrom.getTime()) {
    reasons.push(`The retention period has not passed: the contract ended ${endedAt.toISOString()}, the period is ${days} day(s), so the data may be deleted from ${purgeAllowedFrom.toISOString()}. It is now ${now.toISOString()}.`);
  }
  return { reasons, endedAt: endedAt?.toISOString() ?? null, purgeAfterEndDays: daysValid ? days : null, purgeAllowedFrom: purgeAllowedFrom?.toISOString() ?? null };
};

/** What can be said from the export alone, without the database. (The account and file step refuses on the same.) */
export const exportReasons = ({ verified, district, project, assumeSingleDistrict, currentDistrictId, backend = null }) => {
  if (!verified.ok) return verified.problems.map((problem) => `The export does not read back clean: ${problem}`);
  const { manifest } = verified;
  const reasons = [];
  if (manifest.district !== district) reasons.push(`The export is of the district "${manifest.district}", not "${district}".`);
  if (project && manifest.project !== project) reasons.push(`The export was made from the project "${manifest.project}", not "${project}".`);
  if (backend && manifest.backend !== backend) {
    reasons.push(manifest.backend === undefined
      ? 'The export does not say which backend it was read from (it was made before exports recorded it). Export the district again.'
      : `The export was read from the ${manifest.backend} backend, and this run is on the ${backend} one. An export of one is never the proof for deleting from the other.`);
  }
  if (manifest.complete !== true) reasons.push(`The export says it is not complete: ${(manifest.incompleteBecause ?? []).join(' ')}`);
  if ((manifest.assumeSingleDistrict === true) !== (assumeSingleDistrict === true)) {
    reasons.push(manifest.assumeSingleDistrict
      ? 'The export assumed a single district, and this run was not told to (--assume-single-district). The purge must find records the way the export did.'
      : 'This run was told to assume a single district, and the export did not. The purge must find records the way the export did.');
  }
  if (assumeSingleDistrict && currentDistrictId && district !== currentDistrictId) reasons.push(`"${district}" is not the current district ("${currentDistrictId}"), so a single district cannot be assumed for it.`);
  return reasons;
};

/** The records of an export, file by file, checked against the inventory. Answers the paths that may not be deleted. */
const forbiddenPaths = (exportDir, manifest, district, inventory) => {
  const kept = new Set(keptByPurge(district).map((entry) => entry.path));
  return manifest.collections.flatMap((entry) => readExportFile(path.join(exportDir, exportFileFor(entry.collection)))
    .filter((record) => !kept.has(record.path))
    .map((record) => purgePathProblem(record.path, district, inventory))
    .filter(Boolean));
};

const purgePlan = (manifest, district) => {
  const kept = keptByPurge(district);
  const keptIn = (collection) => kept.filter((entry) => entry.path.split('/').filter((_, index) => index % 2 === 0).join('/') === collection).length;
  const collections = manifest.collections.map((entry) => ({ collection: entry.collection, documents: entry.documents - keptIn(entry.collection) })).filter((entry) => entry.documents > 0);
  return { district, collections, documents: collections.reduce((sum, entry) => sum + entry.documents, 0), kept };
};

const certificateText = (certificate) => [
  `# Deletion certificate: ${certificate.district}`,
  '',
  certificate.complete
    ? `All database records of the district "${certificate.district}" that were handed back in its export have been deleted from the MathMaster database (project "${certificate.project}").`
    : `**NOT COMPLETE.** Records of the district "${certificate.district}" were deleted from the MathMaster database (project "${certificate.project}"), but some are still there. See "Still in the database" below.`,
  '',
  `- Deleted: **${certificate.deleted.documents} records** in ${certificate.deleted.collections.length} collections.`,
  `- Started: ${certificate.startedAt}`,
  `- Finished: ${certificate.completedAt}`,
  `- Carried out by: ${certificate.operator}`,
  `- The district's contract ended: ${certificate.record.endedAt}. Retention period: ${certificate.record.purgeAfterEndDays} day(s). Deletion allowed from: ${certificate.record.purgeAllowedFrom}.`,
  `- The export that was handed back first: finished ${certificate.export.completedAt}, ${certificate.export.documents} records, checksum ${certificate.export.manifestSha256}.`,
  `- How records were matched to the district: ${certificate.export.ownership}.`,
  '',
  '## Deleted, by collection',
  '',
  '| Collection | Records deleted |',
  '| --- | ---: |',
  ...certificate.deleted.collections.map((entry) => `| ${entry.collection} | ${entry.documents} |`),
  '',
  '## Kept on purpose',
  '',
  ...certificate.kept.map((entry) => `- \`${entry.path}\`: ${entry.why}`),
  '',
  '## Still in the database',
  '',
  ...(certificate.remaining.length ? certificate.remaining.map((entry) => `- ${entry.collection}: ${entry.documents} record(s)`) : ['Nothing of this district\'s. The database was read again after the deletes to check.']),
  ...(certificate.leftAsNobodys ?? []).map((entry) => `- Not this district's, and left where they are: ${entry.collection}, ${entry.documents} record(s). ${entry.why}`),
  ...(certificate.notDeletedChangedSinceExport ? [`- ${certificate.notDeletedChangedSinceExport} record(s) changed after the export and were NOT deleted, so no change was lost unexported (listed, for the operator only, in ${PURGE_CHANGED_FILE}). Export the district again and purge with the new export.`] : []),
  '',
  '## Not deleted by this tool',
  '',
  ...certificate.notDeleted.map((entry) => `- **${entry.what}.** ${entry.detail}`),
  '',
  `Certificate checksum: ${certificate.certificateSha256}`,
  '',
].join('\n');

/** A certificate's own checksum: of everything in it but the checksum. */
export const certificateChecksum = (certificate) => {
  const { certificateSha256: _left, ...rest } = certificate;
  return sha256(canonicalJson(rest));
};

const directoryEntries = (directory) => (fs.existsSync(directory) ? fs.readdirSync(directory) : []);

export const purgeDistrictData = async ({
  db = null, district, project = '', exportDir = '', outDir = '', execute = false, confirmDeletes = false, operator = '',
  assumeSingleDistrict = false, resume = false, inventory = DEFAULT_INVENTORY, now = () => new Date(), currentDistrictId = null, tool = {}, timestampClass = null, backend = null,
  readRecord = false,
} = {}) => {
  if (!isText(district)) throw new DistrictPurgeRefused(['A district id is needed, typed out: the purge is of ONE district.']);
  if (!isText(exportDir)) throw new DistrictPurgeRefused(['A completed export of the district is needed (its directory). Nothing is deleted that was not exported first.']);
  const verified = verifyDistrictExport(exportDir);
  const fromExport = exportReasons({ verified, district, project, assumeSingleDistrict, currentDistrictId, backend: execute ? (backend ?? firestoreBackendOf(project)) : null });
  const forbidden = verified.ok ? forbiddenPaths(exportDir, verified.manifest, district, inventory) : [];
  const plan = verified.ok ? purgePlan(verified.manifest, district) : null;

  if (!execute) {
    // With `readRecord` (the script: --project typed on a dry run), the district's record is read, one document and
    // nothing written, and judged exactly as the real run judges it (purgeAllowedByRecord), so a dry run never
    // passes where the real run would refuse on the record or its retention period.
    const recordChecked = readRecord === true && Boolean(db);
    let fromRecord = [];
    if (recordChecked) {
      const [recordSnapshot] = await db.getAll(db.doc(`${DISTRICT_RECORDS_COLLECTION}/${district}`));
      fromRecord = purgeAllowedByRecord(recordSnapshot.exists ? recordSnapshot.data() : null, district, now()).reasons;
    }
    return {
      executed: false, outcome: 'dry-run', plan, recordChecked,
      wouldRefuse: [...fromExport, ...forbidden, ...fromRecord],
      checkedOnlyWhenExecuting: [
        ...(recordChecked ? [] : ['the district\'s record says status "ended", says when it ended, and its retention period has passed']),
        'no other district has a record (when a single district is assumed)',
        'the database still holds exactly what the export holds',
      ],
    };
  }

  // ---- Everything from here on is an execution. Every refusal comes before the first delete. ----
  const reasons = [];
  if (!confirmDeletes) reasons.push('The purge deletes data. It runs only with --i-understand-this-deletes typed out.');
  if (!isText(project)) reasons.push('The project id is needed, typed out (--project).');
  if (!isText(operator)) reasons.push('The name of the person running the purge is needed (--operator): the certificate says by whom.');
  if (!isText(outDir)) reasons.push('A directory for the deletion certificate is needed (--out).');
  if (!db) reasons.push('There is no database to purge.');
  reasons.push(...fromExport, ...forbidden);

  const journalFile = isText(outDir) ? path.join(outDir, PURGE_JOURNAL_FILE) : '';
  const manifestSha256 = verified.manifest?.manifestSha256 ?? null;
  if (isText(outDir)) {
    const entries = directoryEntries(outDir);
    if (entries.includes(CERTIFICATE_FILE)) reasons.push(`"${outDir}" already holds a deletion certificate. A purge is never run over a finished one.`);
    else if (resume) {
      let journal = null;
      try {
        journal = JSON.parse(fs.readFileSync(journalFile, 'utf8'));
      } catch {
        journal = null;
      }
      if (!journal) reasons.push(`There is no purge journal in "${outDir}" to resume from.`);
      else if (journal.district !== district || journal.project !== project || journal.manifestSha256 !== manifestSha256) reasons.push('The purge journal is for a different district, project or export. A purge is resumed only with the export it started with.');
    } else if (entries.length) {
      reasons.push(entries.includes(PURGE_JOURNAL_FILE)
        ? `"${outDir}" holds the journal of a purge that did not finish. Finish it with --resume, with the same export.`
        : `"${outDir}" is not empty. The certificate is written to a new directory.`);
    }
  }
  if (reasons.length) throw new DistrictPurgeRefused(reasons);

  const startedAt = now();
  // The district's record: ended, and the retention period over.
  const recordPath = `${DISTRICT_RECORDS_COLLECTION}/${district}`;
  const [recordSnapshot] = await db.getAll(db.doc(recordPath));
  const allowed = purgeAllowedByRecord(recordSnapshot.exists ? recordSnapshot.data() : null, district, startedAt);
  reasons.push(...allowed.reasons);
  if (assumeSingleDistrict) {
    const others = (await db.collection(DISTRICT_RECORDS_COLLECTION).listDocuments()).map((ref) => ref.id).filter((id) => id !== district).sort();
    if (others.length) reasons.push(`A single district was assumed, but other districts have records (${others.join(', ')}). Deleting "every record" would delete theirs.`);
  }
  if (reasons.length) throw new DistrictPurgeRefused(reasons);

  // The database against the export: the same records, unchanged.
  const { manifest } = verified;
  const found = new Map();
  const walked = await digestDistrictData({ db, district, assumeSingleDistrict, inventory, onRecord: resume ? (record, line) => found.set(record.path, sha256(line)) : null });
  if (!walked.complete) reasons.push(...walked.incompleteBecause.map((reason) => `The database now holds records the export could not have covered: ${reason}`));
  const exported = new Map(manifest.collections.map((entry) => [entry.collection, entry]));
  if (resume) {
    // A purge that was cut off: fewer records than the export is expected. A record the export does not hold, or holds differently, is not.
    const lines = new Map();
    manifest.collections.forEach((entry) => readExportFile(path.join(exportDir, exportFileFor(entry.collection))).forEach((record) => lines.set(record.path, sha256(`${record.line}\n`))));
    const strangers = [...found.entries()].filter(([documentPath, digest]) => lines.get(documentPath) !== digest).map(([documentPath]) => documentPath).sort();
    if (strangers.length) reasons.push(`The database holds ${strangers.length} record(s) that are not in the export, or changed since it. Nothing is deleted that was not exported.`);
  } else {
    walked.collections.forEach((entry) => {
      const before = exported.get(entry.collection);
      if (!before) reasons.push(`${entry.collection}: the database holds ${entry.documents} record(s) and the export holds none.`);
      else if (before.documents !== entry.documents) reasons.push(`${entry.collection}: the database holds ${entry.documents} record(s) and the export holds ${before.documents}.`);
      else if (before.sha256 !== entry.sha256) reasons.push(`${entry.collection}: the same number of records as the export (${entry.documents}), but at least one has changed since it.`);
    });
    const present = new Set(walked.collections.map((entry) => entry.collection));
    manifest.collections.filter((entry) => !present.has(entry.collection)).forEach((entry) => reasons.push(`${entry.collection}: the export holds ${entry.documents} record(s) and the database holds none.`));
  }
  if (reasons.length) throw new DistrictPurgeRefused([...reasons, 'The database is not what was exported. Export the district again, check the export, and run the purge with the new export.']);

  // ---- The first write of any kind: the journal, then the deletes. ----
  fs.mkdirSync(outDir, { recursive: true });
  if (!resume) {
    fs.writeFileSync(journalFile, `${JSON.stringify({ district, project, manifestSha256, operator, startedAt: startedAt.toISOString(), verifiedAgainstExport: true }, null, 2)}\n`, { flag: 'wx' });
  }
  // EACH DELETE CARRIES THE EXPORTED RECORD'S UPDATE TIME AS A PRECONDITION
  // (operator tools safety audit, finding 4): a record changed after the
  // export (between the check above and its batch) is not deleted, so no
  // change is ever lost unexported. Such a record is refused, counted, and
  // named in the journal (never on the terminal); the certificate says the
  // purge is incomplete and the district is exported again.
  const Timestamp = timestampClass ?? adminTimestamp();
  const kept = new Set(keptByPurge(district).map((entry) => entry.path));
  const changedSinceExport = [];
  const deleteOne = async (record) => {
    const batch = db.batch();
    batch.delete(db.doc(record.path), { lastUpdateTime: new Timestamp(record.updateTime.seconds, record.updateTime.nanoseconds) });
    try {
      await batch.commit();
    } catch (error) {
      if (!failedPrecondition(error)) throw error;
      // Gone already (a purge cut off and resumed) is not a change; still there and different is.
      if ((await db.doc(record.path).get()).exists) changedSinceExport.push(record.path);
    }
  };
  for (const entry of manifest.collections) {
    const records = readExportFile(path.join(exportDir, exportFileFor(entry.collection)))
      .filter((record) => !kept.has(record.path))
      .map((record) => ({ path: record.path, updateTime: exportedUpdateTime(record.updateTime) }));
    records.filter((record) => !record.updateTime).forEach((record) => changedSinceExport.push(record.path));
    const deletable = records.filter((record) => record.updateTime);
    for (let start = 0; start < deletable.length; start += DELETE_BATCH) {
      const slice = deletable.slice(start, start + DELETE_BATCH);
      const batch = db.batch();
      slice.forEach((record) => {
        // Checked once more at the point of deleting: nothing reaches a delete without passing this.
        const problem = purgePathProblem(record.path, district, inventory);
        if (problem) throw new Error(`Stopped before deleting: ${problem}`);
        batch.delete(db.doc(record.path), { lastUpdateTime: new Timestamp(record.updateTime.seconds, record.updateTime.nanoseconds) });
      });
      try {
        await batch.commit();
      } catch (error) {
        if (!failedPrecondition(error)) throw error;
        // One record of the batch changed (or is gone): the batch deleted nothing. One at a time, each with its own precondition.
        for (const record of slice) await deleteOne(record); // eslint-disable-line no-await-in-loop
      }
    }
  }
  if (changedSinceExport.length) {
    fs.writeFileSync(path.join(outDir, PURGE_CHANGED_FILE), `${changedSinceExport.sort().join('\n')}\n`, { flag: 'wx', mode: 0o600 });
  }

  // ---- Read the database again: is anything of the district's still there? ----
  const after = await digestDistrictData({ db, district, assumeSingleDistrict, inventory });
  const keptCount = new Map();
  kept.forEach((documentPath) => {
    const collection = documentPath.split('/').filter((_, index) => index % 2 === 0).join('/');
    keptCount.set(collection, (keptCount.get(collection) ?? 0) + 1);
  });
  const remaining = after.collections.map((entry) => ({ collection: entry.collection, documents: entry.documents - Math.min(entry.documents, keptCount.get(entry.collection) ?? 0) })).filter((entry) => entry.documents > 0);
  const deletedPlan = purgePlan(manifest, district);
  const complete = remaining.length === 0 && after.complete && changedSinceExport.length === 0;
  const certificate = {
    kind: DISTRICT_DELETION_CERTIFICATE_KIND,
    schemaVersion: DISTRICT_DELETION_CERTIFICATE_VERSION,
    district,
    project,
    operator,
    tool,
    startedAt: startedAt.toISOString(),
    completedAt: now().toISOString(),
    resumed: resume === true,
    complete,
    record: { status: 'ended', endedAt: allowed.endedAt, purgeAfterEndDays: allowed.purgeAfterEndDays, purgeAllowedFrom: allowed.purgeAllowedFrom },
    export: { manifestSha256, completedAt: manifest.completedAt, documents: manifest.totals.documents, ownership: manifest.ownership, assumeSingleDistrict: manifest.assumeSingleDistrict === true },
    deleted: { documents: deletedPlan.documents - changedSinceExport.length, collections: deletedPlan.collections },
    kept: deletedPlan.kept,
    remaining,
    remainingNotes: after.incompleteBecause,
    // Records that carry no district by design and are no district's: never in the export, never deleted, still there.
    leftAsNobodys: after.leftAsNobodys,
    notDeletedChangedSinceExport: changedSinceExport.length,
    notDeleted: NOT_COVERED_BY_EXPORT,
  };
  certificate.certificateSha256 = certificateChecksum(certificate);
  fs.writeFileSync(path.join(outDir, CERTIFICATE_FILE), `${JSON.stringify(certificate, null, 2)}\n`, { flag: 'wx' });
  fs.writeFileSync(path.join(outDir, CERTIFICATE_TEXT_FILE), certificateText(certificate), { flag: 'wx' });
  return { executed: true, outcome: complete ? 'purged' : 'purged-incomplete', certificate, plan: deletedPlan };
};
