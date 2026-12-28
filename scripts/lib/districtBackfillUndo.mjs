// UNDOING A BACKFILL RUN (docs/plans/2026-12-11-backfill-undo-note.md, accepted by the lead 2026-12-11;
// gap 10 of the two-district rehearsal).
//
// A backfill run (scripts/lib/districtBackfill.mjs) leaves, beside its report, the list of what it stamped:
// each record's path and the exact time of the write that stamped it. The undo reads that list and takes the
// district off a record ONLY when the record is still exactly as the backfill left it: it still names this
// district, and its update time is the time of the backfill's own write. A record anyone has saved since is
// left, and listed for a person: with stamping on, that save may have stamped it on purpose.
//
//   readRunForUndo(runDir)      the run's report and list, checked: no database
//   undoBackfill({ ... })       the dry run (reads only), or, with execute, the removals
//
// IT REFUSES, before it reads a record, unless:
//   - the directory holds a backfill report and its list, and the list's line count and SHA-256 are the
//     report's (a list edited after the run is refused);
//   - the project, district and collection typed are the report's; for a run from anchors (its report says
//     mode "anchors"), the project and collection, and NO district: each line of its list names the district
//     that record was given, and the undo takes it from there;
// and, to remove anything, unless:
//   - stamping of new records is OFF: with it on, the field would come straight back at the next save, so an
//     undo then would be undone by the first teacher who saves;
//   - the project is typed twice, the operator's name, a new directory for the undo's report, and
//     "I understand this writes" are typed.
//
// FOR EACH RECORD THE LIST SAYS WAS STAMPED, in the list's order, in batches with the run's own pacing:
//   gone                the record no longer exists: nothing to do
//   not this district   it no longer names this district (a run from anchors: its own line's): left, listed
//   changed since       its update time is not the backfill's write: left, listed. The field is never taken
//                       off a record anyone has saved since
//   removed             otherwise: `district` deleted, conditional on that update time. A record that changes
//                       in between fails the condition and is counted as changed since; it is never tried again
// A record the list says was about to be stamped, with no time of a write (a run cut off mid-batch), is never
// touched: it is listed, with what it holds now, for a person.
//
// Nothing else is written. The undo writes its own report: the counts, and every record left, with why.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { BACKFILL_REPORT_FILE, BACKFILL_REPORT_KIND, BACKFILL_STAMPED_LIST_FILE, writeTimeText } from './districtBackfill.mjs';

export const UNDO_REPORT_FILE = 'backfill-undo-report.json';
export const UNDO_REPORT_TEXT_FILE = 'backfill-undo-report.md';
export const UNDO_REPORT_KIND = 'mathmaster-district-backfill-undo-report';
export const UNDO_COUNTERS = Object.freeze(['listed', 'removed', 'wouldRemove', 'gone', 'notThisDistrict', 'changedSince', 'intentOnly', 'couldNotBeRemoved']);
export const LEFT_REASONS = Object.freeze({
  NOT_THIS_DISTRICT: 'It no longer names this district.',
  CHANGED_SINCE: 'It was saved after the backfill stamped it: the field is left.',
  INTENT_ONLY: 'The run was cut off before its write was recorded: nothing proves the stamp is the backfill\'s.',
});

/** An undo that was refused before anything was written. `reasons` is every reason found. */
export class BackfillUndoRefused extends Error {
  constructor(reasons) {
    super(`The undo was refused:\n${reasons.map((reason) => `  - ${reason}`).join('\n')}`);
    this.name = 'BackfillUndoRefused';
    this.reasons = reasons;
  }
}

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const TOP_LEVEL_PATH = /^[A-Za-z0-9_-]+\/(?!\.\.?$)[^/]+$/;
const WRITE_TIME = /^\d+\.\d{9}$/;

/**
 * The run's report and its list, checked against each other. Answers { report, stamped, intentOnly }:
 * stamped is [{ path, stampedAt }] in the list's order; intentOnly the paths about to be stamped with no
 * time of a write. Throws BackfillUndoRefused.
 */
export const readRunForUndo = (runDir) => {
  if (!isText(runDir)) throw new BackfillUndoRefused(['--from <the backfill run\'s directory> is needed.']);
  let report;
  try {
    report = JSON.parse(fs.readFileSync(path.join(runDir, BACKFILL_REPORT_FILE), 'utf8'));
  } catch {
    throw new BackfillUndoRefused([`"${runDir}" holds no backfill report (${BACKFILL_REPORT_FILE}).`]);
  }
  if (report?.kind !== BACKFILL_REPORT_KIND) throw new BackfillUndoRefused([`"${runDir}" holds a report that is not a backfill's.`]);
  if (!report.stampedList) throw new BackfillUndoRefused(['This run recorded no list of what it stamped (a run from before the list was kept): it cannot be undone this way.']);
  let text;
  try {
    text = fs.readFileSync(path.join(runDir, BACKFILL_STAMPED_LIST_FILE), 'utf8');
  } catch {
    throw new BackfillUndoRefused([`The run's list (${BACKFILL_STAMPED_LIST_FILE}) is missing from "${runDir}".`]);
  }
  const lines = text ? text.split('\n').slice(0, -1) : [];
  const sha256 = createHash('sha256').update(text).digest('hex');
  if (lines.length !== report.stampedList.lines || sha256 !== report.stampedList.sha256) {
    throw new BackfillUndoRefused([`The list is not the one the report describes (the report: ${report.stampedList.lines} lines, SHA-256 ${report.stampedList.sha256}; the file: ${lines.length} lines, ${sha256}). A list edited after the run is never used.`]);
  }
  const fromAnchors = report.mode === 'anchors';
  const stampedAt = new Map();
  const intended = [];
  lines.forEach((line, index) => {
    let entry;
    try { entry = JSON.parse(line); } catch { entry = null; }
    // A path is <collection>/<id> of the run's own collection, nothing else (operator tools safety audit, finding 13).
    // A run from anchors names each stamped record's district on its line; a typed run's lines never do.
    const districtOk = entry?.intent === true ? entry.district === undefined
      : (fromAnchors ? isText(entry?.district) : entry?.district === undefined);
    const ok = entry && isText(entry.path) && TOP_LEVEL_PATH.test(entry.path) && entry.path.split('/')[0] === report.collection
      && (entry.intent === true || entry.stampedAt === null || WRITE_TIME.test(entry.stampedAt ?? '')) && districtOk;
    if (!ok) throw new BackfillUndoRefused([`Line ${index + 1} of the list cannot be read.`]);
    if (entry.intent === true) { if (!intended.includes(entry.path)) intended.push(entry.path); } else if (entry.stampedAt) stampedAt.set(entry.path, { at: entry.stampedAt, district: entry.district });
  });
  return {
    report,
    stamped: [...stampedAt].map(([documentPath, { at, district }]) => ({ path: documentPath, stampedAt: at, ...(fromAnchors ? { district } : {}) })),
    intentOnly: intended.filter((documentPath) => !stampedAt.has(documentPath)),
  };
};

/** Why a run of the undo may not start, from what was typed and the run's report (no database). */
export const typedUndoProblems = ({ report, project, district, collection, execute = false, confirmProject, operator, outDir, confirmWrites = false, stampingOn = false }) => {
  const problems = [];
  if (report.mode === 'anchors') {
    // Each line names its record's district: one typed for the whole run would be wrong for some of them.
    if (district !== undefined && district !== null && district !== '') problems.push('This run found each record\'s district from its anchors: each line of its list names that record\'s district, and the undo takes it from there. Give no --district.');
    if (!isText(project) || !isText(collection)) problems.push('--project and --collection are needed, typed out: they must be the run\'s.');
    else if (project !== report.project || collection !== report.collection) problems.push(`The run was for project "${report.project}", collection "${report.collection}": the same must be typed.`);
  } else if (!isText(project) || !isText(district) || !isText(collection)) problems.push('--project, --district and --collection are needed, typed out: they must be the run\'s.');
  else if (project !== report.project || district !== report.district || collection !== report.collection) {
    problems.push(`The run was for project "${report.project}", district "${report.district}", collection "${report.collection}": the same must be typed.`);
  }
  if (!execute) return problems;
  if (stampingOn) problems.push('Stamping of new records is on. Undoing now would be undone by the next save of each record: the field would come straight back. Turn stamping off first.');
  if (confirmProject !== project) problems.push('--confirm-project must repeat --project exactly.');
  if (!isText(operator)) problems.push('--operator "<your full name>" is needed.');
  if (!confirmWrites) problems.push('--i-understand-this-writes is needed, typed out.');
  if (!isText(outDir)) problems.push('--out <new-directory> is needed for the undo\'s report.');
  else if (fs.existsSync(outDir) && fs.readdirSync(outDir).length) problems.push(`--out ${outDir} is not empty: give a new directory.`);
  return problems;
};

const FAILED_PRECONDITION = new Set([9, 'failed-precondition', 'FAILED_PRECONDITION']);
const NOT_FOUND = new Set([5, 'not-found', 'NOT_FOUND']);

const reportText = (report) => [
  `# Backfill undo${report.execute ? '' : ' (dry run: nothing was written)'}: ${report.collection}`,
  '',
  `- Run undone: ${report.runDirectory} (list SHA-256 ${report.listSha256})`,
  `- Project: ${report.project}; district: ${report.district}`,
  `- Carried out by: ${report.operator}`,
  `- Started: ${report.startedAt}; finished: ${report.finishedAt}`,
  '',
  ...(report.stoppedBecause ? [`**NOT COMPLETE.** ${report.stoppedBecause} Run the same command again with a new --out to go on.`, ''] : []),
  '| Counter | Records |',
  '| --- | ---: |',
  ...UNDO_COUNTERS.map((name) => `| ${name} | ${report.counters[name]} |`),
  '',
  ...(report.left.length ? ['## Left, for a person', '', ...report.left.map((entry) => `- \`${entry.path}\`: ${entry.reason}`), ''] : []),
].join('\n');

/**
 * The undo. Without `execute`, it reads each listed record and says what it would do; it writes nothing and
 * needs no --out. With it, it removes the field where every check holds, and writes its report to `outDir`.
 * `deleteField` is the Admin SDK's FieldValue.delete() (the script hands it in).
 */
export const undoBackfill = async ({
  db, runDir, project, district, collection, execute = false, confirmProject, operator = '', outDir, confirmWrites = false,
  stampingOn = false, deleteField, batchSize = null, pauseMs = null,
  sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); }), now = () => new Date(), tool = {}, beforeStep = null,
} = {}) => {
  const run = readRunForUndo(runDir);
  const problems = typedUndoProblems({ report: run.report, project, district, collection, execute, confirmProject, operator, outDir, confirmWrites, stampingOn });
  if (problems.length) throw new BackfillUndoRefused(problems);

  const startedAt = now().toISOString();
  const size = batchSize ?? run.report.pacing?.batchSize ?? 200;
  const pause = pauseMs ?? run.report.pacing?.pauseMs ?? 1000;
  const counters = Object.fromEntries(UNDO_COUNTERS.map((name) => [name, 0]));
  const left = [];
  counters.listed = run.stamped.length;

  // Stopped by --during-closing: this run's report is still written, saying so. Going on is the same command with a
  // new --out: a record already undone no longer carries the district and is left alone.
  let stoppedBecause = null;
  for (let start = 0; start < run.stamped.length; start += size) {
    if (execute && beforeStep) {
      try {
        await beforeStep(); // eslint-disable-line no-await-in-loop
      } catch (error) {
        stoppedBecause = error.message;
        break;
      }
    }
    const chunk = run.stamped.slice(start, start + size);
    // eslint-disable-next-line no-await-in-loop
    const snapshots = await db.getAll(...chunk.map((entry) => db.doc(entry.path)));
    for (let index = 0; index < chunk.length; index += 1) {
      const entry = chunk[index];
      const snapshot = snapshots[index];
      if (!snapshot.exists) { counters.gone += 1; continue; }
      if (snapshot.data()?.[DISTRICT_FIELD] !== (entry.district ?? district)) { counters.notThisDistrict += 1; left.push({ path: entry.path, reason: LEFT_REASONS.NOT_THIS_DISTRICT }); continue; }
      if (writeTimeText(snapshot.updateTime) !== entry.stampedAt) { counters.changedSince += 1; left.push({ path: entry.path, reason: LEFT_REASONS.CHANGED_SINCE }); continue; }
      if (!execute) { counters.wouldRemove += 1; continue; }
      try {
        // eslint-disable-next-line no-await-in-loop
        await snapshot.ref.update({ [DISTRICT_FIELD]: deleteField }, { lastUpdateTime: snapshot.updateTime });
        counters.removed += 1;
      } catch (error) {
        if (FAILED_PRECONDITION.has(error?.code)) { counters.changedSince += 1; left.push({ path: entry.path, reason: LEFT_REASONS.CHANGED_SINCE }); } else if (NOT_FOUND.has(error?.code)) counters.gone += 1;
        else { counters.couldNotBeRemoved += 1; left.push({ path: entry.path, reason: String(error?.message ?? error) }); }
      }
    }
    // eslint-disable-next-line no-await-in-loop
    if (start + size < run.stamped.length && pause) await sleep(pause);
  }
  // Records the run was about to stamp, with no time of a write: never touched; what each holds now, for a person.
  if (run.intentOnly.length) {
    const snapshots = await db.getAll(...run.intentOnly.map((documentPath) => db.doc(documentPath)));
    run.intentOnly.forEach((documentPath, index) => {
      counters.intentOnly += 1;
      const holds = snapshots[index].exists ? (snapshots[index].data()?.[DISTRICT_FIELD] ?? '(no district)') : '(gone)';
      left.push({ path: documentPath, reason: `${LEFT_REASONS.INTENT_ONLY} Now: ${holds}.` });
    });
  }

  const report = {
    kind: UNDO_REPORT_KIND, execute: Boolean(execute), project, district: run.report.mode === 'anchors' ? 'each line\'s own (a run from anchors)' : district, collection,
    operator: execute ? operator : '', tool, runDirectory: runDir, listSha256: run.report.stampedList.sha256,
    startedAt, finishedAt: now().toISOString(), counters, left, ...(stoppedBecause ? { complete: false, stoppedBecause } : {}),
  };
  if (execute) {
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, UNDO_REPORT_FILE), `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx' });
    fs.writeFileSync(path.join(outDir, UNDO_REPORT_TEXT_FILE), reportText(report), { flag: 'wx' });
  }
  return report;
};
