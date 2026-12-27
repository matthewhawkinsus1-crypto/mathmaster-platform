// COPYING THE SHARED SETTINGS TO THE DISTRICT'S OWN PLACE (the settings
// design, docs/plans/2026-12-10-district-settings-per-district-design.md,
// migration step 5; built the way the backfill tool was).
//
// Ten documents, exactly the ones functions/shared/sharedSettingsDocs.mjs
// names, each from where it is today to the district's own copy:
//
//   settings/{name}          -> districts/{id}/settings/{name}   the seven district settings
//   disciplineStatus/{id}    -> districts/{id}/status/{name}     the three status documents (form -> disciplineForm)
//
// serverGrading is not copied: it stays the platform's (P3). Nothing else is
// read or written, and `policy` beside the copies is never touched.
//
//   readSettingsCopyPlan({ db, district, project })   READS ONLY: each document's state and hash, and the plan's fingerprint
//   copySettings({ ... })                    WRITES; refuses unless every condition below holds
//
// EACH DOCUMENT IS ONE OF:
//   to copy         the source exists, the district's copy does not
//   already equal   both exist and are the same, value for value
//   differs         both exist and differ: a teacher saved the district's copy since it began to be
//                   written (step 4), so theirs is newer. THE RULE: the run is refused and the
//                   differing fields are listed (names only, never values), unless the operator types
//                   --overwrite, which replaces the district's copy with the shared one
//   no source       the shared document does not exist: nothing to copy, the district's copy is left
//
// IT REFUSES, before anything is written, unless:
//   - the operator typed the project twice (--project and --confirm-project, equal), the district, their
//     name, a new directory for the report, and the plan's fingerprint from a dry run;
//   - the district's own record exists, says "active", and is the only one (the shared documents are the
//     one current district's: the backfill tool's own check);
//   - the documents are, at the moment of writing, exactly as the dry run read them (the fingerprint
//     covers every source and every copy): anything changed in between refuses the run;
//   - no copy differs, or --overwrite was typed.
//
// The writes are one transaction: every document read again and checked, then every copy made, or
// nothing. A new copy is a create (it fails if one appeared); the source is only read, never altered or
// deleted. Run again, every document is "already equal" and nothing is written.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { DISTRICT_SETTINGS_PLACES, SHARED_SETTINGS_DOCS, districtSettingsPath } from '../../functions/shared/sharedSettingsDocs.mjs';
import { encodeFirestoreValue } from './districtExport.mjs';
import { READ_AGAIN_NOTE } from './readAgainNote.mjs';

export const SETTINGS_COPY_REPORT_FILE = 'settings-copy-report.json';
export const SETTINGS_COPY_REPORT_TEXT_FILE = 'settings-copy-report.md';
export const SETTINGS_COPY_REPORT_KIND = 'mathmaster-district-settings-copy-report';

export const COPY_STATUS = Object.freeze({
  TO_COPY: 'to copy',
  EQUAL: 'already equal',
  DIFFERS: 'differs',
  NO_SOURCE: 'no source',
});

/** A run that was refused before anything was written. `reasons` is every reason found. */
export class SettingsCopyRefused extends Error {
  constructor(reasons) {
    super(`The settings copy was refused:\n${reasons.map((reason) => `  - ${reason}`).join('\n')}`);
    this.name = 'SettingsCopyRefused';
    this.reasons = reasons;
  }
}

const isText = (value) => typeof value === 'string' && value.trim() !== '';

/** The ten copies for a district: { name, from, to } as document paths, in the map's order. */
export const settingsCopyDocuments = (district) => Object.keys(DISTRICT_SETTINGS_PLACES).map((name) => ({
  name,
  from: SHARED_SETTINGS_DOCS[name].join('/'),
  to: districtSettingsPath(district, name).join('/'),
}));

/** JSON with every map's keys sorted: the same value always gives the same text. */
const canonical = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value);
};
const sha256 = (text) => createHash('sha256').update(text).digest('hex');

/** A document's hash: SHA-256 of its data in the export's JSON form, keys sorted. null for no document. */
export const documentHash = (data) => (data === undefined || data === null ? null : sha256(canonical(encodeFirestoreValue(data))));

/** The top-level fields whose values differ between two documents (names only, sorted). */
export const differingFields = (one, two) => {
  const a = encodeFirestoreValue(one);
  const b = encodeFirestoreValue(two);
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((key) => canonical(a[key]) !== canonical(b[key])).sort();
};

/** The plan from the snapshots of each copy's source and target, in settingsCopyDocuments' order. */
const planFrom = (project, district, documents, snapshots) => {
  const entries = documents.map((document, index) => {
    const source = snapshots[index * 2];
    const target = snapshots[index * 2 + 1];
    const sourceData = source.exists ? source.data() : null;
    const targetData = target.exists ? target.data() : null;
    const sourceHash = documentHash(sourceData);
    const targetHash = documentHash(targetData);
    const status = sourceHash === null ? COPY_STATUS.NO_SOURCE
      : targetHash === null ? COPY_STATUS.TO_COPY
        : sourceHash === targetHash ? COPY_STATUS.EQUAL : COPY_STATUS.DIFFERS;
    return {
      ...document, status, sourceHash, targetHash,
      differingFields: status === COPY_STATUS.DIFFERS ? differingFields(sourceData, targetData) : [],
      sourceData,
    };
  });
  // The project is in the fingerprint (operator tools safety audit, finding 12): a dry run of one project is never the plan for another.
  const fingerprint = sha256(canonical([project, ...entries.map(({ name, from, to, sourceHash, targetHash }) => [name, from, to, sourceHash, targetHash])]));
  return { district, fingerprint, entries };
};
const publicPlan = (plan) => ({ ...plan, entries: plan.entries.map(({ sourceData, ...entry }) => entry) });

/** READS ONLY: every document's state and hash, and the fingerprint an --execute must repeat. */
export const readSettingsCopyPlan = async ({ db, district, project = '' }) => {
  const documents = settingsCopyDocuments(district);
  const snapshots = await db.getAll(...documents.flatMap(({ from, to }) => [db.doc(from), db.doc(to)]));
  return publicPlan(planFrom(project, district, documents, snapshots));
};

/** The differences that refuse a run, one line each (field names only). */
export const differenceLines = (entries) => entries.filter((entry) => entry.status === COPY_STATUS.DIFFERS)
  .map((entry) => `${entry.to} differs from ${entry.from} in ${entry.differingFields.join(', ') || 'its fields'}.`);

/**
 * The compare's last line: 'Nothing differs' only when no document is left to copy, none differs, and no copy
 * stands where the shared document is gone. This is what is read before the screens or the server read the copies.
 */
export const compareSentence = (entries) => {
  const named = (status, also = () => true) => entries.filter((entry) => entry.status === status && also(entry)).map((entry) => entry.name);
  const parts = [
    ['not copied', named(COPY_STATUS.TO_COPY)],
    ['differ', named(COPY_STATUS.DIFFERS)],
    ['copied, and the shared document is gone', named(COPY_STATUS.NO_SOURCE, (entry) => entry.targetHash !== null)],
  ].filter(([, names]) => names.length);
  return parts.length ? `SOMETHING DIFFERS: ${parts.map(([what, names]) => `${what}: ${names.join(', ')}`).join('; ')}.` : 'Nothing differs.';
};

/**
 * Why the district's record does not allow a copy (the backfill tool's own check, in this tool's words):
 * it must exist, say "active", and be the only record, because the shared documents are the one current
 * district's.
 */
export const districtRecordReasons = async (db, district) => {
  const reasons = [];
  const others = (await db.collection('districts').listDocuments()).map((ref) => ref.id).filter((id) => id !== district).sort();
  if (others.length) reasons.push(`Other districts have records (${others.join(', ')}). The shared documents are the one current district's: they are copied only while its record is the only one in "districts".`);
  const [snapshot] = await db.getAll(db.doc(`districts/${district}`));
  if (!snapshot.exists) reasons.push(`There is no record for the district "${district}" (districts/${district}).`);
  else if (snapshot.data()?.status !== 'active') reasons.push(`The district's record says status "${snapshot.data()?.status}". The settings are copied only for an active district.`);
  return reasons;
};

const directoryIsNew = (directory) => !fs.existsSync(directory) || fs.readdirSync(directory).length === 0;

/** Why a run may not start, from what was typed (no database). */
export const typedProblems = ({ project, confirmProject, district, plan, operator, outDir }) => {
  const problems = [];
  if (!isText(project)) problems.push('--project <project-id> is needed, typed out.');
  else if (confirmProject !== project) problems.push('--confirm-project must repeat --project exactly: the project is typed twice before anything is written.');
  if (!isText(district)) problems.push('--district <id> is needed, typed out.');
  else {
    try { districtSettingsPath(district, Object.keys(DISTRICT_SETTINGS_PLACES)[0]); } catch (error) { problems.push(error.message); }
  }
  if (!isText(plan)) problems.push('--plan <fingerprint> is needed: run the dry run first and copy its fingerprint.');
  if (!isText(operator)) problems.push('--operator "<your full name>" is needed.');
  if (!isText(outDir)) problems.push('--out <new-directory> is needed for the report.');
  else if (!directoryIsNew(outDir)) problems.push(`--out ${outDir} is not empty: give a new directory, so no report is overwritten.`);
  return problems;
};

const reportText = (report) => [
  `# Settings copy: ${report.outcome}`,
  '',
  `- Project: ${report.project}`,
  `- District: ${report.district}`,
  `- Operator: ${report.operator}`,
  `- Started: ${report.startedAt}; finished: ${report.finishedAt}`,
  `- Plan fingerprint: ${report.fingerprint}`,
  `- Overwrite typed: ${report.overwrite ? 'yes' : 'no'}`,
  `- Tool: ${report.tool?.name ?? ''} ${report.tool?.gitSha ?? ''}`.trimEnd(),
  '',
  '| Document | From | To | Before | Done | Source hash |',
  '| --- | --- | --- | --- | --- | --- |',
  ...report.documents.map((entry) => `| ${entry.name} | ${entry.from} | ${entry.to} | ${entry.status} | ${entry.outcome} | ${entry.sourceHash ?? ''} |`),
  '',
].join('\n');

const OUTCOME = Object.freeze({
  [COPY_STATUS.TO_COPY]: 'copied',
  [COPY_STATUS.EQUAL]: 'left: already equal',
  [COPY_STATUS.DIFFERS]: 'overwritten',
  [COPY_STATUS.NO_SOURCE]: 'left: no source',
});

/**
 * WRITES, in one transaction, after every check at the top of this file. Answers the report, which is
 * also written to `outDir` as JSON and as text. Throws SettingsCopyRefused, having written nothing.
 */
export const copySettings = async ({
  db, district, project, confirmProject, plan, overwrite = false, operator, outDir, tool = null, now = () => new Date(),
} = {}) => {
  const typed = typedProblems({ project, confirmProject, district, plan, operator, outDir });
  if (typed.length) throw new SettingsCopyRefused(typed);
  const recordReasons = await districtRecordReasons(db, district);
  if (recordReasons.length) throw new SettingsCopyRefused(recordReasons);

  const startedAt = now().toISOString();
  const documents = settingsCopyDocuments(district);
  const refs = documents.flatMap(({ from, to }) => [db.doc(from), db.doc(to)]);
  // THE REPORT EXISTS BEFORE THE WRITE (operator tools safety audit, finding 7): "pending", then completed after the
  // commit, or marked not written. A failure after the commit is never reported as "nothing was written".
  // Read and checked once before the report exists, so an ordinary refusal leaves no file; checked again in the transaction.
  const read = planFrom(project, district, documents, await db.getAll(...refs));
  if (read.fingerprint !== plan) {
    throw new SettingsCopyRefused([`The documents are not as the dry run read them (its fingerprint ${plan}, now ${read.fingerprint}). Run the dry run again, read it, and use its fingerprint.`]);
  }
  const readDifferences = differenceLines(read.entries);
  if (readDifferences.length && !overwrite) {
    throw new SettingsCopyRefused([...readDifferences, 'A district\'s copy that differs is newer than the shared one. Nothing was copied. Type --overwrite only if the shared document must replace it.']);
  }
  const reportFile = path.join(outDir, SETTINGS_COPY_REPORT_FILE);
  const base = { kind: SETTINGS_COPY_REPORT_KIND, project, district, operator, overwrite: Boolean(overwrite), tool, fingerprint: plan, startedAt };
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  fs.writeFileSync(reportFile, `${JSON.stringify({ ...base, outcome: 'pending' }, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  const notWritten = (why) => fs.writeFileSync(reportFile, `${JSON.stringify({ ...base, outcome: 'not written', finishedAt: now().toISOString(), why }, null, 2)}\n`, { mode: 0o600 });
  // A refusal is the transaction's answer, not an error thrown inside it: the transaction then writes
  // nothing and ends cleanly (no lock is left to expire), and the refusal is raised after it.
  let answer;
  try {
    answer = await db.runTransaction(async (transaction) => {
      const current = planFrom(project, district, documents, await transaction.getAll(...refs));
      if (current.fingerprint !== plan) {
        return { refusal: [`The documents are not as the dry run read them (its fingerprint ${plan}, now ${current.fingerprint}). Run the dry run again, read it, and use its fingerprint.`] };
      }
      const differences = differenceLines(current.entries);
      if (differences.length && !overwrite) {
        return { refusal: [...differences, 'A district\'s copy that differs is newer than the shared one. Nothing was copied. Type --overwrite only if the shared document must replace it.'] };
      }
      current.entries.forEach((entry) => {
        if (entry.status === COPY_STATUS.TO_COPY) transaction.create(db.doc(entry.to), entry.sourceData);
        if (entry.status === COPY_STATUS.DIFFERS) transaction.set(db.doc(entry.to), entry.sourceData);
      });
      return { done: current };
    });
  } catch (error) {
    // AN ERROR FROM A COMMIT IS NOT PROOF NOTHING WAS WRITTEN (the audit's N5): the copies are read again. Every copy
    // this run was to make now holding its source's hash: "written"; every one still exactly as it was before
    // (absent, or its old hash): "not written"; anything else (some of each, or changed by someone else), or not
    // readable: "unknown". Never "not written" unless each is read and found as it was (the re-check of c64d500b).
    const meant = read.entries.filter((entry) => entry.status === COPY_STATUS.TO_COPY || (entry.status === COPY_STATUS.DIFFERS && overwrite));
    let outcome = 'unknown';
    let unreadable = false;
    try {
      const now = planFrom(project, district, documents, await db.getAll(...refs));
      const targetNow = (entry) => now.entries.find((candidate) => candidate.to === entry.to)?.targetHash;
      const landed = meant.filter((entry) => targetNow(entry) === entry.sourceHash).length;
      const asBefore = meant.filter((entry) => targetNow(entry) === entry.targetHash).length;
      outcome = meant.length && landed === meant.length ? 'written' : asBefore === meant.length ? 'not written' : 'unknown';
    } catch {
      outcome = 'unknown';
      unreadable = true;
    }
    fs.writeFileSync(reportFile, `${JSON.stringify({ ...base, outcome, finishedAt: now().toISOString(), why: error.message, decidedBy: READ_AGAIN_NOTE }, null, 2)}\n`, { mode: 0o600 });
    if (outcome === 'written') {
      throw new WrittenButReportFailed(`The copy WAS written (${meant.length} document(s)): the commit answered "${error.message}", and reading the copies again shows them. The report says "written".`);
    }
    if (outcome === 'unknown') {
      throw new WrittenButReportFailed(`It is NOT KNOWN whether the copy was written: the commit answered "${error.message}", and ${unreadable ? 'the copies could not be read again to tell' : 'reading them again finds them neither all copied nor all as they were'}. The report says "unknown". Run the dry run before anything else.`);
    }
    throw error;
  }
  const { done, refusal } = answer;
  if (refusal) {
    notWritten(refusal.join(' '));
    throw new SettingsCopyRefused(refusal);
  }

  const documentsDone = publicPlan(done).entries.map((entry) => ({ ...entry, outcome: OUTCOME[entry.status] }));
  const copied = documentsDone.filter((entry) => entry.outcome === 'copied' || entry.outcome === 'overwritten').length;
  const report = {
    kind: SETTINGS_COPY_REPORT_KIND,
    outcome: copied ? 'copied' : 'already equal',
    project, district, operator, overwrite: Boolean(overwrite), tool,
    fingerprint: done.fingerprint, startedAt, finishedAt: now().toISOString(),
    documents: documentsDone,
  };
  try {
    fs.writeFileSync(path.join(outDir, SETTINGS_COPY_REPORT_TEXT_FILE), reportText(report), { flag: 'wx', mode: 0o600 });
    fs.writeFileSync(reportFile, `${JSON.stringify(report, null, 2)}\n`, { mode: 0o600 });
  } catch (error) {
    throw new WrittenButReportFailed(`The copy WAS written (${copied} document(s) copied or overwritten), but its report could not be completed: ${error.message}. The report in ${outDir} still says "pending".`);
  }
  return report;
};

/** The copy was committed; only its report could not be completed. Never reported as "nothing was written". */
export class WrittenButReportFailed extends Error {
  constructor(message) {
    super(message);
    this.name = 'WrittenButReportFailed';
  }
}
