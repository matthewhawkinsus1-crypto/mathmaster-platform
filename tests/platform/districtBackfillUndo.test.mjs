// THE BACKFILL'S UNDO, WITHOUT A DATABASE (scripts/lib/districtBackfillUndo.mjs;
// docs/plans/2026-12-11-backfill-undo-note.md). The emulator suite,
// tests/integration/districtBackfillUndo/, runs the real scripts; this holds
// each rule on a fake database:
//
//   - a run is read only with its report, and only when the list is the one the
//     report describes (line count and SHA-256);
//   - the field comes off a record only when it still names this district AND
//     its update time is the backfill's own write, conditionally; everything
//     else is left and listed; a failed condition is never tried again;
//   - a record the run was about to stamp, with no write recorded, is never touched;
//   - nothing is written by a dry run, nor while stamping is on.

import assert from 'node:assert/strict';
import { stepsAllowed } from './helpers/stepsAllowed.mjs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { BACKFILL_REPORT_FILE, BACKFILL_REPORT_KIND, BACKFILL_STAMPED_LIST_FILE, writeTimeText } from '../../scripts/lib/districtBackfill.mjs';
import { BackfillUndoRefused, LEFT_REASONS, UNDO_REPORT_FILE, UNDO_REPORT_TEXT_FILE, readRunForUndo, typedUndoProblems, undoBackfill } from '../../scripts/lib/districtBackfillUndo.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'backfill-undo-unit-'));
test.after(() => fs.rmSync(scratch, { recursive: true, force: true }));
let made = 0;
const DISTRICT = 'made-up-district';
const time = (seconds, nanoseconds = 0) => ({ seconds, nanoseconds });

/** A run's directory as the backfill leaves it: the report and its list, agreeing (unless told otherwise). */
const runDirectory = (lines, { report = {}, listed = null } = {}) => {
  const directory = path.join(scratch, `run-${made += 1}`);
  fs.mkdirSync(directory);
  const text = lines.map((line) => `${typeof line === 'string' ? line : JSON.stringify(line)}\n`).join('');
  fs.writeFileSync(path.join(directory, BACKFILL_STAMPED_LIST_FILE), text);
  const stampedList = listed ?? { file: BACKFILL_STAMPED_LIST_FILE, lines: lines.length, sha256: createHash('sha256').update(text).digest('hex') };
  fs.writeFileSync(path.join(directory, BACKFILL_REPORT_FILE), JSON.stringify({
    kind: BACKFILL_REPORT_KIND, project: 'demo-project', district: DISTRICT, collection: 'classes', pacing: { batchSize: 2, pauseMs: 0 }, stampedList, ...report,
  }));
  return directory;
};
const stamped = (id, seconds) => [{ path: `classes/${id}`, intent: true }, { path: `classes/${id}`, stampedAt: writeTimeText(time(seconds)) }];

/** A database of { path: { data, updateTime } } that records every write and can fail one update's condition. */
const fakeDb = (records, { failConditionOn = [] } = {}) => {
  const writes = [];
  const snapshotOf = (documentPath) => {
    const record = records[documentPath];
    return {
      exists: Boolean(record), updateTime: record?.updateTime, data: () => record?.data,
      ref: {
        path: documentPath,
        update: async (fields, precondition) => {
          writes.push({ path: documentPath, fields, precondition });
          if (failConditionOn.includes(documentPath)) throw Object.assign(new Error('changed'), { code: 9 });
          return {};
        },
      },
    };
  };
  return { writes, doc: (documentPath) => ({ path: documentPath }), getAll: async (...refs) => refs.map((ref) => snapshotOf(ref.path)) };
};
const DELETE = Symbol('the delete sentinel');
const typed = { project: 'demo-project', district: DISTRICT, collection: 'classes' };
const executing = (out) => ({ ...typed, execute: true, confirmProject: 'demo-project', operator: 'A Person', outDir: out, confirmWrites: true, deleteField: DELETE });

test('a write\'s time is kept exactly, to the nanosecond, or not at all', () => {
  assert.equal(writeTimeText(time(1765400000, 123)), '1765400000.000000123');
  assert.equal(writeTimeText(time(5, 999999999)), '5.999999999');
  for (const missing of [undefined, null, {}, { seconds: 1 }, { seconds: '1', nanoseconds: 0 }]) assert.equal(writeTimeText(missing), null);
});

test('a run is read only with its report, and only when the list is the one the report describes', () => {
  const good = runDirectory([...stamped('a', 10), { path: 'classes/b', intent: true }, ...stamped('c', 12)]);
  const run = readRunForUndo(good);
  assert.deepEqual(run.stamped, [{ path: 'classes/a', stampedAt: '10.000000000' }, { path: 'classes/c', stampedAt: '12.000000000' }]);
  assert.deepEqual(run.intentOnly, ['classes/b'], 'about to be stamped, with no write recorded');
  // A write whose time was not told is not proof either.
  assert.deepEqual(readRunForUndo(runDirectory([{ path: 'classes/d', intent: true }, { path: 'classes/d', stampedAt: null }])).intentOnly, ['classes/d']);

  const refusedWith = (directory, pattern) => assert.throws(() => readRunForUndo(directory), (error) => error instanceof BackfillUndoRefused && pattern.test(error.reasons.join(' ')));
  refusedWith('', /--from/);
  refusedWith(path.join(scratch, 'no-such-run'), /holds no backfill report/);
  refusedWith(runDirectory(stamped('a', 1), { report: { kind: 'something-else' } }), /not a backfill's/);
  refusedWith(runDirectory(stamped('a', 1), { report: { stampedList: undefined } }), /recorded no list/);
  const edited = runDirectory(stamped('a', 1));
  fs.appendFileSync(path.join(edited, BACKFILL_STAMPED_LIST_FILE), `${JSON.stringify({ path: 'classes/z', stampedAt: '1.000000000' })}\n`);
  refusedWith(edited, /not the one the report describes/);
  const sameCountOtherText = runDirectory(stamped('a', 1));
  fs.writeFileSync(path.join(sameCountOtherText, BACKFILL_STAMPED_LIST_FILE), stamped('a', 2).map((line) => `${JSON.stringify(line)}\n`).join(''));
  refusedWith(sameCountOtherText, /not the one the report describes/);
  const noList = runDirectory(stamped('a', 1));
  fs.rmSync(path.join(noList, BACKFILL_STAMPED_LIST_FILE));
  refusedWith(noList, /list .* is missing/);
  refusedWith(runDirectory(['not json']), /Line 1 of the list cannot be read/);
  refusedWith(runDirectory([{ path: 'classes/a', stampedAt: 'yesterday' }]), /Line 1/);
  // Finding 13: only <collection>/<id> of the run's own collection; nothing deeper, nothing else, no way up.
  for (const bad of ['grades/a', 'classes', 'classes/a/sub/b', '/classes/a', 'classes/..', 'classes/.', '../classes/a', 'classes/a/', 'districts/x']) {
    refusedWith(runDirectory([{ path: bad, stampedAt: '1.000000000' }]), /Line 1 of the list cannot be read/);
  }
  assert.deepEqual(readRunForUndo(runDirectory([{ path: 'classes/teacher@example.test', stampedAt: '1.000000000' }])).stamped.map((entry) => entry.path), ['classes/teacher@example.test'], 'an id may be an email');
});

test('the run\'s project, district and collection must be typed; removing needs stamping off and every part typed', () => {
  const report = { project: 'demo-project', district: DISTRICT, collection: 'classes' };
  assert.deepEqual(typedUndoProblems({ report, ...typed }), []);
  assert.match(typedUndoProblems({ report, ...typed, collection: 'grades' }).join(), /the same must be typed/);
  assert.match(typedUndoProblems({ report, ...typed, district: 'another' }).join(), /the same must be typed/);
  const out = path.join(scratch, 'new-out');
  const full = { report, ...typed, execute: true, confirmProject: 'demo-project', operator: 'A Person', outDir: out, confirmWrites: true };
  assert.deepEqual(typedUndoProblems(full), []);
  assert.match(typedUndoProblems({ ...full, stampingOn: true }).join(), /Stamping of new records is on\. Undoing now would be undone by the next save/);
  assert.match(typedUndoProblems({ ...full, confirmProject: 'other' }).join(), /--confirm-project/);
  assert.match(typedUndoProblems({ ...full, operator: '' }).join(), /--operator/);
  assert.match(typedUndoProblems({ ...full, confirmWrites: false }).join(), /--i-understand-this-writes/);
  const full2 = path.join(scratch, 'not-empty');
  fs.mkdirSync(full2);
  fs.writeFileSync(path.join(full2, 'x'), '');
  assert.match(typedUndoProblems({ ...full, outDir: full2 }).join(), /is not empty/);
  // A dry run needs none of them.
  assert.deepEqual(typedUndoProblems({ report, ...typed, stampingOn: true }), []);
});

const SIX = () => runDirectory([...stamped('a', 10), ...stamped('b', 11), ...stamped('c', 12), ...stamped('d', 13), ...stamped('e', 14), ...stamped('f', 15), { path: 'classes/g', intent: true }]);
const SIX_RECORDS = () => ({
  'classes/a': { data: { name: 'A', [DISTRICT_FIELD]: DISTRICT }, updateTime: time(10) }, // as the backfill left it
  'classes/b': { data: { name: 'B', [DISTRICT_FIELD]: DISTRICT }, updateTime: time(30) }, // saved since
  'classes/c': { data: { name: 'C' }, updateTime: time(12) }, // no district now
  'classes/d': { data: { name: 'D', [DISTRICT_FIELD]: 'another' }, updateTime: time(13) }, // another district now
  // classes/e is gone
  'classes/f': { data: { name: 'F', [DISTRICT_FIELD]: DISTRICT }, updateTime: time(15) }, // as left, but changes in between
  'classes/g': { data: { name: 'G', [DISTRICT_FIELD]: DISTRICT }, updateTime: time(16) }, // about to be stamped, no write recorded
});

test('the field comes off only where the record still names this district and is unchanged since, conditionally', async () => {
  const db = fakeDb(SIX_RECORDS(), { failConditionOn: ['classes/f'] });
  const out = path.join(scratch, `undo-${made += 1}`);
  const report = await undoBackfill({ db, runDir: SIX(), ...executing(out), sleep: async () => {} });
  assert.deepEqual(db.writes, [
    { path: 'classes/a', fields: { [DISTRICT_FIELD]: DELETE }, precondition: { lastUpdateTime: time(10) } },
    { path: 'classes/f', fields: { [DISTRICT_FIELD]: DELETE }, precondition: { lastUpdateTime: time(15) } },
  ], 'one conditional removal each, and a failed condition is never tried again');
  assert.deepEqual(report.counters, { listed: 6, removed: 1, wouldRemove: 0, gone: 1, notThisDistrict: 2, changedSince: 2, intentOnly: 1, couldNotBeRemoved: 0 });
  assert.deepEqual(report.left.map((entry) => [entry.path, entry.reason.split(' Now:')[0]]), [
    ['classes/b', LEFT_REASONS.CHANGED_SINCE],
    ['classes/c', LEFT_REASONS.NOT_THIS_DISTRICT],
    ['classes/d', LEFT_REASONS.NOT_THIS_DISTRICT],
    ['classes/f', LEFT_REASONS.CHANGED_SINCE],
    ['classes/g', LEFT_REASONS.INTENT_ONLY],
  ]);
  assert.match(report.left.at(-1).reason, /Now: made-up-district\./);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out, UNDO_REPORT_FILE), 'utf8')).counters, report.counters, 'the report is written');
});

test('a dry run reads and writes nothing, and needs no directory', async () => {
  const db = fakeDb(SIX_RECORDS());
  const report = await undoBackfill({ db, runDir: SIX(), ...typed, deleteField: DELETE });
  assert.deepEqual(db.writes, []);
  assert.deepEqual([report.counters.wouldRemove, report.counters.removed, report.execute], [2, 0, false]);
});

test('nothing is written while stamping is on, or for a list that is not the report\'s', async () => {
  const db = fakeDb(SIX_RECORDS());
  await assert.rejects(undoBackfill({ db, runDir: SIX(), ...executing(path.join(scratch, `undo-${made += 1}`)), stampingOn: true }), /Stamping of new records is on/);
  const edited = SIX();
  fs.appendFileSync(path.join(edited, BACKFILL_STAMPED_LIST_FILE), '\n');
  await assert.rejects(undoBackfill({ db, runDir: edited, ...executing(path.join(scratch, `undo-${made += 1}`)) }), BackfillUndoRefused);
  assert.deepEqual(db.writes, []);
});

test('the script reads the run before any database, and a missing part is refused (exit 2)', () => {
  const run = SIX();
  const script = (...args) => spawnSync(process.execPath, ['scripts/undo-district-backfill.mjs', ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, FIRESTORE_EMULATOR_HOST: '' } });
  const cases = [
    [[], /--from/],
    [['--from', run, '--project', 'demo-project', '--district', DISTRICT, '--collection', 'grades'], /the same must be typed/],
    [['--from', run, '--project', 'demo-project', '--district', DISTRICT, '--collection', 'classes', '--execute', '--confirm-project', 'x', '--operator', 'A', '--out', path.join(scratch, 'o1'), '--i-understand-this-writes'], /--confirm-project/],
    [['--from', run, '--project', 'demo-project', '--district', DISTRICT, '--collection', 'classes', '--out', path.join(scratch, 'o2')], /--out: only with --execute/],
    [['--from', run, '--undo'], /Unknown argument "--undo"/],
  ];
  for (const [args, reason] of cases) {
    const result = script(...args);
    assert.equal(result.status, 2, `${args.join(' ')}\n${result.stdout}${result.stderr}`);
    assert.match(result.stderr, reason);
    assert.match(result.stderr, /Nothing was read from the database or written/);
  }
});

test('--during-closing: when the closing runs out it stops, its report says NOT COMPLETE, and a second run finishes', async () => {
  const db = fakeDb(SIX_RECORDS());
  const out = path.join(scratch, `undo-${made += 1}`);
  const report = await undoBackfill({ db, runDir: SIX(), ...executing(out), batchSize: 2, sleep: async () => {}, beforeStep: stepsAllowed(1) });
  assert.deepEqual(db.writes.map((write) => write.path), ['classes/a'], 'the first batch only');
  assert.equal(report.complete, false);
  assert.match(JSON.parse(fs.readFileSync(path.join(out, UNDO_REPORT_FILE), 'utf8')).stoppedBecause, /Stopped before the next step/);
  assert.match(fs.readFileSync(path.join(out, UNDO_REPORT_TEXT_FILE), 'utf8'), /\*\*NOT COMPLETE\.\*\*.*new --out/);
  const second = path.join(scratch, `undo-${made += 1}`);
  const finished = await undoBackfill({ db, runDir: SIX(), ...executing(second), batchSize: 2, sleep: async () => {}, beforeStep: stepsAllowed(9) });
  assert.equal(finished.complete, undefined);
  assert.equal(db.writes.at(-1).path, 'classes/f');
});
