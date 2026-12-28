// WORK ON RECORDS DONE WHILE CLOSED (docs/plans/2026-12-28-maintenance-mode.md, section 6): when a step may be done, and
// that a tool told --during-closing stops before the step it may not do. Each tool's own test file shows it going on.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ClosingDoesNotAllow, beforeStepFor, closingProblem } from '../../scripts/lib/duringClosing.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const CLOSES = Date.parse('2026-12-30T04:05:00.000Z');
/** A database time, as the database gives it. */
const at = (ms) => ({ toMillis: () => ms });
const flag = (more = {}) => ({
  closed: true, kind: 'data', noticeFrom: at(CLOSES - 24 * HOUR), closesAt: at(CLOSES), reopensAt: at(CLOSES + 4 * HOUR),
  setAt: at(CLOSES - 24 * HOUR), confirmedAt: at(CLOSES - 5 * MINUTE), ...more,
});

test('a step may be done only while closed for data work, once what was running has ended, and not near the end', () => {
  assert.equal(closingProblem(flag(), CLOSES + 19 * MINUTE), '');
  assert.equal(closingProblem(flag(), CLOSES + 11 * HOUR + 45 * MINUTE), '', 'exactly 15 minutes before it opens by itself');
  assert.match(closingProblem(flag(), CLOSES + 11 * HOUR + 45 * MINUTE + 1), /opens by itself in less than 15 minutes/);
  assert.match(closingProblem(flag(), CLOSES + 19 * MINUTE - 1), /may still be running/);
  assert.match(closingProblem(flag(), CLOSES - 1), /not closed/);
  assert.match(closingProblem(flag(), CLOSES + 12 * HOUR), /not closed/);
  assert.match(closingProblem(flag({ kind: 'release' }), CLOSES + HOUR), /for a release/);
  assert.match(closingProblem(flag({ closed: false }), CLOSES + HOUR), /not closed/);
  assert.match(closingProblem(flag({ confirmedAt: null }), CLOSES + HOUR), /not closed/);
  assert.match(closingProblem(undefined, CLOSES + HOUR), /not closed/);
});

test('without the flag nothing is read; with it, the record is read before every step, and one that cannot be read stops it', async () => {
  let reads = 0;
  let stored = flag();
  let failing = false;
  let nowMs = CLOSES + HOUR;
  const db = { doc: (place) => ({ get: async () => { reads += 1; assert.equal(place, 'platformFlags/maintenance'); if (failing) throw new Error('unreachable'); return { data: () => stored }; } }) };
  assert.equal(beforeStepFor({ db, duringClosing: false }), null);
  assert.equal(reads, 0);
  const beforeStep = beforeStepFor({ db, duringClosing: true, now: () => nowMs });
  await beforeStep();
  await beforeStep();
  assert.equal(reads, 2);
  stored = flag({ closed: false });
  await assert.rejects(beforeStep(), (error) => error instanceof ClosingDoesNotAllow && error.code === 'maintenance-closing');
  stored = flag();
  nowMs = CLOSES + 11 * HOUR + 50 * MINUTE;
  await assert.rejects(beforeStep(), ClosingDoesNotAllow);
  failing = true;
  await assert.rejects(beforeStep(), /unreachable/);
});

test('each tool takes --during-closing, and only with --execute', () => {
  for (const [name, args] of Object.entries({
    'purge-district-data': ['--district', 'made-up', '--export', '/nowhere'],
    'purge-district-accounts': ['--district', 'made-up', '--export', '/nowhere'],
    'purge-students': ['--project', 'demo-x', '--confirm-project', 'demo-x', '--district', 'made-up', '--out', '/nowhere/plan'],
    'backfill-district': [],
    'backfill-district-claims': ['--project', 'demo-x'],
    'undo-district-backfill': ['--from', '/nowhere'],
  })) {
    const result = spawnSync(process.execPath, [`scripts/${name}.mjs`, ...args, '--during-closing'], { cwd: root, encoding: 'utf8' });
    assert.notEqual(result.status, 0, name);
    assert.match(result.stderr, /--during-closing means nothing without --execute\./, name);
    assert.doesNotMatch(result.stderr, /[Uu]nknown/, name);
  }
});
