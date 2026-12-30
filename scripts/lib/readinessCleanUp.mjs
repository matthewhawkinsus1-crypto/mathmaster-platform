// MAKING, AND TAKING BACK, THE CHANGES OF A READINESS CLEAN-UP (scripts/clean-up-readiness-records.mjs,
// scripts/undo-readiness-clean-up.mjs). scripts/lib/readinessRecords.mjs decides what may change; this writes it.
//
//   applyChanges    each planned change in a transaction of its own that reads the record (and its class) again,
//                   judges it again, and writes only when the answer is still the planned one. Only the fields the
//                   line lists are written, never a whole record, and nothing is deleted.
//   planUndo        READS ONLY: for each change a run made, whether it can be taken back
//   applyUndo       puts back exactly what the fields held, only where they still hold what the run wrote
//
// THE JOURNAL (<out>/readiness-clean-up-changes.jsonl) has one line before each write ("about to") and one after it.
// It holds student ids and teacher emails: private (0600), outside the repository, kept and destroyed as an export.
//
// A student's row that changes also queues the server's own job (functions/lib/accessMoves.js, in the same commit), so
// who may read their work follows as it does when an administrator changes a class. The job is told to keep the
// student's My Path recommendation. A student whose own move is still under way is left for the next run.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { JUDGES, READINESS_LINES, fieldsHold, fieldsBefore } from './readinessRecords.mjs';

const { ACCESS_MOVES_COLLECTION, accessMoveJob } = createRequire(import.meta.url)('../../functions/lib/accessMoves.js');

export const CHANGES_FILE = 'readiness-clean-up-changes.jsonl';
export const RECEIPT_FILE = 'readiness-clean-up-receipt.json';
export const RECEIPT_KIND = 'mathmaster-readiness-clean-up-receipt';
export const UNDO_CHANGES_FILE = 'readiness-clean-up-undo-changes.jsonl';
export const UNDO_RECEIPT_FILE = 'readiness-clean-up-undo-receipt.json';
export const LEFT = Object.freeze({
  CHANGED: 'changed since the dry run',
  MOVING: 'a change of the student\'s class or teacher is still under way',
});
export const UNDO_STATES = Object.freeze({
  restore: 'would be put back',
  back: 'holds its old values already',
  changed: 'changed by someone since: left as it is',
  gone: 'no longer exists',
  cutOff: 'the run was cut off at this record, so nothing proves the change is the run\'s: look at it by hand',
});

const openJournal = (file) => {
  const handle = fs.openSync(file, 'wx', 0o600);
  return {
    line: (entry) => { fs.writeSync(handle, `${JSON.stringify(entry)}\n`); fs.fsyncSync(handle); },
    close: () => fs.closeSync(handle),
  };
};
const sha256Of = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const writeReceipt = (file, receipt, flag) => fs.writeFileSync(file, `${JSON.stringify(receipt, null, 2)}\n`, { flag, mode: 0o600 });
const idOf = (documentPath) => documentPath.slice(documentPath.indexOf('/') + 1);
const isStudent = (documentPath) => documentPath.startsWith('grades/');

/** Queue the server's job for a student whose row this same transaction changes. `job` is the one stored now. */
const queueMove = (transaction, ref, job, { studentId, district, teacher }) => transaction.set(ref, {
  ...accessMoveJob(studentId, { keepRecommendation: true }), district,
  taughtBy: [...new Set([...(job.exists ? job.data().taughtBy ?? [] : []), ...(teacher ? [teacher] : [])])],
});
/** A job that is not one of these tools' own: somebody moved the student, and the server is still at it. */
const movingAlready = (job) => job.exists && job.data().keepRecommendation !== true;

const applyOne = ({ db, line, change, context }) => db.runTransaction(async (transaction) => {
  const ref = db.doc(change.path);
  const jobRef = isStudent(change.path) ? db.collection(ACCESS_MOVES_COLLECTION).doc(ref.id) : null;
  const [row, classDoc, job] = await Promise.all([
    transaction.get(ref),
    change.from ? transaction.get(db.collection('classes').doc(change.from)) : null,
    jobRef ? transaction.get(jobRef) : null,
  ]);
  if (!row.exists) return LEFT.CHANGED;
  let fresh = context;
  if (change.from) {
    const classes = new Map(context.classes);
    if (classDoc.exists) classes.set(change.from, classDoc.data()); else classes.delete(change.from);
    fresh = { ...context, classes };
  }
  const judged = JUDGES[line](row.data(), fresh, row.createTime.toMillis());
  const asPlanned = judged?.kind === change.kind && JSON.stringify(judged.set) === JSON.stringify(change.set)
    && JSON.stringify(fieldsBefore(row.data(), change.set)) === JSON.stringify(change.before);
  if (!asPlanned) return LEFT.CHANGED;
  if (job && movingAlready(job)) return LEFT.MOVING;
  transaction.update(ref, change.set);
  if (jobRef) queueMove(transaction, jobRef, job, { studentId: ref.id, district: context.district, teacher: change.set.assignedTeacherEmail ?? row.data().assignedTeacherEmail });
  return 'changed';
});

/** One step after another, journalled. Stops, and says why, when `beforeStep` refuses or a write fails. */
const runSteps = async ({ steps, journal, write, beforeStep, pauseMs, sleep }) => {
  const result = { changed: 0, left: {}, stoppedBecause: null };
  for (const [index, step] of steps.entries()) {
    /* eslint-disable no-await-in-loop -- one record at a time, on purpose */
    try {
      if (beforeStep) await beforeStep();
      journal.line({ path: step.path, about: true, kind: step.kind, before: step.before, set: step.set });
      const outcome = await write(step);
      journal.line({ path: step.path, outcome });
      if (outcome === 'changed') result.changed += 1; else result.left[outcome] = (result.left[outcome] ?? 0) + 1;
    } catch (error) {
      result.stoppedBecause = String(error?.message ?? error).split('\n')[0].slice(0, 300);
      break;
    }
    if (pauseMs && index < steps.length - 1) await sleep(pauseMs);
    /* eslint-enable no-await-in-loop */
  }
  return result;
};
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

const runWithReceipt = async ({ outDir, changesFile, receiptFile, head, steps, write, beforeStep, pauseMs, sleep, now }) => {
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  const place = path.join(outDir, receiptFile);
  let receipt = { ...head, status: 'pending', planned: steps.length, startedAt: now().toISOString(), finishedAt: null, result: null, changesSha256: null };
  writeReceipt(place, receipt, 'wx'); // before the first write: a run cut off still leaves its record
  const journal = openJournal(path.join(outDir, changesFile));
  let result;
  try { result = await runSteps({ steps, journal, write, beforeStep, pauseMs, sleep }); } finally { journal.close(); }
  receipt = { ...receipt, status: result.stoppedBecause ? 'stopped' : 'done', finishedAt: now().toISOString(), result, changesSha256: sha256Of(path.join(outDir, changesFile)) };
  writeReceipt(place, receipt, 'w');
  return receipt;
};

/** Make the planned changes, and keep the file that can take them back. */
export const applyChanges = ({ db, read, changes, project, kinds, code, operator, tool, outDir, beforeStep = null, pauseMs = 100, sleep = wait, now = () => new Date() }) => runWithReceipt({
  outDir, changesFile: CHANGES_FILE, receiptFile: RECEIPT_FILE, beforeStep, pauseMs, sleep, now, steps: changes,
  head: { kind: RECEIPT_KIND, project, line: read.line, district: read.district, kinds, code, operator, tool },
  write: (change) => applyOne({ db, line: read.line, change, context: read.context }),
});

/** A run's receipt and changes, checked: { receipt, made, cutOff, problems }. Reads files only. */
export const readRun = (runDir) => {
  let receipt;
  let text;
  try {
    receipt = JSON.parse(fs.readFileSync(path.join(runDir, RECEIPT_FILE), 'utf8'));
    text = fs.readFileSync(path.join(runDir, CHANGES_FILE), 'utf8');
  } catch {
    return { problems: [`--from: ${runDir} does not hold a clean-up's receipt and changes.`] };
  }
  const table = receipt?.kind === RECEIPT_KIND ? READINESS_LINES[receipt.line] : null;
  if (!table) return { problems: [`--from: ${runDir} is not a readiness clean-up's.`] };
  // A run the machine cut off has no sum; its changes are then read as they stand.
  if (receipt.changesSha256 && receipt.changesSha256 !== createHash('sha256').update(text).digest('hex')) return { problems: ['The file of changes is not the one the run wrote: it was edited. Nothing is undone from it.'] };
  const about = new Map();
  const made = [];
  const lines = text.split('\n');
  const torn = lines.pop(); // '' unless the machine stopped in the middle of a line
  if (torn && receipt.changesSha256) return { problems: ['The file of changes is cut short.'] };
  for (const [index, line] of lines.entries()) {
    let entry = null;
    try { entry = JSON.parse(line); } catch { /* refused below */ }
    const placeOk = typeof entry?.path === 'string' && entry.path.split('/').length === 2 && entry.path.split('/')[0] === table.collection && idOf(entry.path) !== '';
    const fieldsOk = entry?.about !== true || [entry.set, entry.before].every((fields) => fields && typeof fields === 'object' && Object.keys(fields).length && Object.keys(fields).every((name) => table.fields.includes(name)));
    if (!placeOk || !fieldsOk || (entry.about !== true && !about.has(entry.path))) return { problems: [`Line ${index + 1} of the file of changes cannot be read.`] };
    if (entry.about) about.set(entry.path, entry);
    else {
      if (entry.outcome === 'changed') made.push(about.get(entry.path));
      about.delete(entry.path);
    }
  }
  return { receipt, made, cutOff: [...about.values()], problems: [] };
};

const holdsWritten = (data, set) => fieldsHold(data, Object.fromEntries(Object.entries(set).map(([name, value]) => [name, { value }])));
const undoState = (snapshot, entry) => {
  if (!snapshot.exists) return 'gone';
  if (holdsWritten(snapshot.data(), entry.set)) return 'restore';
  return fieldsHold(snapshot.data(), entry.before) ? 'back' : 'changed';
};

/** READS ONLY: each change of a run, and whether it can be taken back: { entries: [{ ...change, state }], code }. */
export const planUndo = async ({ db, run }) => {
  const entries = [];
  for (let start = 0; start < run.made.length; start += 200) {
    const chunk = run.made.slice(start, start + 200);
    // eslint-disable-next-line no-await-in-loop
    const snapshots = await db.getAll(...chunk.map((entry) => db.doc(entry.path)));
    snapshots.forEach((snapshot, index) => entries.push({ ...chunk[index], state: undoState(snapshot, chunk[index]) }));
  }
  run.cutOff.forEach((entry) => entries.push({ ...entry, state: 'cutOff' }));
  const restore = entries.filter((entry) => entry.state === 'restore');
  const code = createHash('sha256').update(JSON.stringify(['undo', run.receipt.project, run.receipt.line, restore.map(({ path: where, before, set }) => [where, before, set])])).digest('hex').slice(0, 16);
  return { entries, restore, code };
};

const undoOne = ({ db, change, district, deleteField }) => db.runTransaction(async (transaction) => {
  const ref = db.doc(change.path);
  const jobRef = isStudent(change.path) ? db.collection(ACCESS_MOVES_COLLECTION).doc(ref.id) : null;
  const [row, job] = await Promise.all([transaction.get(ref), jobRef ? transaction.get(jobRef) : null]);
  if (undoState(row, change) !== 'restore') return LEFT.CHANGED;
  if (job && movingAlready(job)) return LEFT.MOVING;
  transaction.update(ref, Object.fromEntries(Object.entries(change.before).map(([name, entry]) => [name, entry.absent ? deleteField : entry.value])));
  if (jobRef) queueMove(transaction, jobRef, job, { studentId: ref.id, district, teacher: change.before.assignedTeacherEmail?.value });
  return 'changed';
});

/** Take a run back: only what planUndo said can be. */
export const applyUndo = ({ db, run, plan, operator, tool, outDir, deleteField, beforeStep = null, pauseMs = 100, sleep = wait, now = () => new Date() }) => runWithReceipt({
  outDir, changesFile: UNDO_CHANGES_FILE, receiptFile: UNDO_RECEIPT_FILE, beforeStep, pauseMs, sleep, now, steps: plan.restore,
  head: { kind: `${RECEIPT_KIND}-undo`, project: run.receipt.project, line: run.receipt.line, district: run.receipt.district, undoneRunSha256: run.receipt.changesSha256, code: plan.code, operator, tool },
  write: (change) => undoOne({ db, change, district: run.receipt.district, deleteField }),
});
