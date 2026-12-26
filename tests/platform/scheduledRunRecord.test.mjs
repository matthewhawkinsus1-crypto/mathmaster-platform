// One record per scheduled job run (functions/lib/scheduledRunRecord.js), and
// the table an operator reads from them (scripts/lib/scheduledRunReport.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { SCHEDULED_JOBS, scheduledRunRows, scheduledRunText } from '../../scripts/lib/scheduledRunReport.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const requireFromFunctions = createRequire(path.join(repoRoot, 'functions/index.js'));

// A Firestore that keeps what is created, or fails or hangs as the test says.
const written = [];
let behaviour = 'keep';
let touched = 0;
const firestorePath = requireFromFunctions.resolve('firebase-admin/firestore');
requireFromFunctions.cache[firestorePath] = {
  id: firestorePath,
  filename: firestorePath,
  loaded: true,
  children: [],
  paths: [],
  exports: {
    Timestamp: { fromMillis: (ms) => ({ toMillis: () => ms }) },
    getFirestore: () => ({
      collection: (name) => ({
        doc: () => {
          touched += 1;
          return {
            path: `${name}/id${touched}`,
            create: (record) => {
              if (behaviour === 'fail') return Promise.reject(Object.assign(new Error('denied for Ada Lovelace'), { code: 7 }));
              if (behaviour === 'hang') return new Promise(() => {});
              written.push({ collection: name, record });
              return Promise.resolve();
            },
          };
        },
      }),
    }),
  },
};

const records = requireFromFunctions('./lib/scheduledRunRecord.js');
const logger = requireFromFunctions('firebase-functions/logger');
const warnings = [];
logger.warn = (...args) => warnings.push(args);

const on = () => records.standInScheduledRunSwitchesForTest({ recordScheduledRuns: true });
const reset = () => { written.length = 0; warnings.length = 0; touched = 0; behaviour = 'keep'; };
const pass = (body) => records.recordedPass({ job: 'aJob', district: 'd1' }, body);

test('shipped off: the handler\'s own promise comes back, no count is worked out and nothing is touched', async () => {
  reset();
  assert.equal(records.SCHEDULED_RUN_SWITCHES.recordScheduledRuns, false);
  const answer = Promise.resolve('its answer');
  let asked = 0;
  assert.equal(pass(() => answer), answer, 'the very promise, not one of the recorder\'s');
  await pass(async () => {
    records.countRun(() => { asked += 1; return { examined: 1 }; });
    records.runIsOff();
  });
  await records.recordRefusedPass({ job: 'aJob', district: 'd1' });
  const failure = new Error('as it was');
  await assert.rejects(pass(async () => { throw failure; }), (error) => error === failure);
  assert.deepEqual([asked, touched, written.length, warnings.length], [0, 0, 0, 0]);
});

test('on: one record a run, with the job, the district, the times, the outcome, numbers only, and an end date', async (t) => {
  reset();
  t.after(on());
  const answer = await pass(async () => {
    records.countRun(() => ({ examined: 3, queued: 2, 'student-1234': 9, note: 'Ada Lovelace', ids: ['s1'] }));
    records.countRun(() => ({ examined: 1 }));
    return 42;
  });
  assert.equal(answer, 42);
  assert.equal(written.length, 1);
  const [{ collection, record }] = written;
  assert.equal(collection, 'scheduledJobRuns');
  assert.deepEqual(Object.keys(record).sort(), ['counts', 'district', 'durationMs', 'endedAt', 'errorCode', 'expireAt', 'job', 'outcome', 'startedAt']);
  assert.deepEqual([record.job, record.district, record.outcome, record.errorCode], ['aJob', 'd1', 'ok', null]);
  assert.deepEqual(record.counts, { examined: 4, queued: 2 }, 'words and numbers only: no name, id or text');
  assert.equal(record.expireAt.toMillis() - record.endedAt.toMillis(), records.KEEP_DAYS * 86_400_000);
});

test('on: a run says partial when it counted something failed or refused, off when its feature is off', async (t) => {
  reset();
  t.after(on());
  await pass(async () => records.countRun(() => ({ failed: 1 })));
  await pass(async () => records.countRun(() => ({ refused: 2 })));
  await pass(async () => records.runIsOff());
  await pass(async () => records.countRun(() => { throw new Error('a shape that changed'); }));
  assert.deepEqual(written.map((entry) => entry.record.outcome), ['partial', 'partial', 'off', 'ok']);
});

test('on: a job that throws is recorded failed with the error\'s code, never its message, and still throws it', async (t) => {
  reset();
  t.after(on());
  const failure = Object.assign(new Error('no index for Ada Lovelace'), { code: 9 });
  await assert.rejects(pass(async () => { records.countRun(() => ({ examined: 5 })); throw failure; }), (error) => error === failure);
  assert.deepEqual([written[0].record.outcome, written[0].record.errorCode, written[0].record.counts], ['failed', '9', { examined: 5 }]);
  assert.doesNotMatch(JSON.stringify(written[0].record), /Lovelace/);
});

test('on: a record that cannot be written changes nothing the job does', async (t) => {
  reset();
  t.after(on());
  behaviour = 'fail';
  assert.equal(await pass(async () => 'done'), 'done');
  const failure = new Error('the job\'s own');
  await assert.rejects(pass(async () => { throw failure; }), (error) => error === failure);
  assert.equal(warnings.length, 2);
  assert.doesNotMatch(JSON.stringify(warnings), /Lovelace/);
});

test('on: a write that does not answer is waited for no longer than WRITE_WAIT_MS', async (t) => {
  reset();
  t.after(on());
  behaviour = 'hang';
  const started = Date.now();
  assert.equal(await pass(async () => 'done'), 'done');
  const waited = Date.now() - started;
  assert.ok(waited >= records.WRITE_WAIT_MS - 50 && waited < records.WRITE_WAIT_MS + 3000, `waited ${waited} ms`);
  assert.equal(warnings.length, 1);
});

test('through withEachDistrict: each district\'s pass leaves its own record, a district the server does not know too', async (t) => {
  reset();
  t.after(on());
  const { withEachDistrict } = requireFromFunctions('./lib/districtRequest.js');
  const { resolveDistrictProfile } = await import('../../functions/shared/districtProfile.mjs');
  const home = resolveDistrictProfile().id;
  const quiet = logger.error;
  logger.error = () => {};
  t.after(() => { logger.error = quiet; });
  const job = withEachDistrict('aJob', async () => [home, 'nowhere'], async () => {});
  await assert.rejects(job({}), /failed for 1 of 2/);
  assert.deepEqual(written.map((entry) => [entry.record.district, entry.record.outcome]), [[home, 'ok'], ['nowhere', 'refused']]);
});

/* ---- the operator's table ---- */

// The deployed jobs and their schedules, read from the source.
const deployedJobs = () => {
  const found = {};
  for (const file of fs.readdirSync(path.join(repoRoot, 'functions')).filter((name) => name.endsWith('.js'))) {
    const source = fs.readFileSync(path.join(repoRoot, 'functions', file), 'utf8');
    for (const match of source.matchAll(/withEachDistrict\("(\w+)"/g)) {
      const before = source.slice(0, match.index);
      const declared = before.slice(before.lastIndexOf('onSchedule('));
      found[match[1]] = declared.match(/schedule:\s*"([^"]+)"/)?.[1] ?? declared.match(/onSchedule\(\s*"([^"]+)"/)?.[1];
    }
  }
  return found;
};

test('the table lists every scheduled job the code deploys, with its schedule', () => {
  const listed = Object.fromEntries(Object.entries(SCHEDULED_JOBS).map(([job, entry]) => [job, entry.schedule]));
  assert.deepEqual(listed, deployedJobs());
});

test('each job reads OK, MISSING, FAILED or TOO FEW by name', () => {
  const nowMs = Date.parse('2027-01-05T12:00:00Z');
  const jobs = {
    fine: { runs: 10, hours: 24 }, gone: { runs: 1, hours: 26 }, broke: { runs: 1, hours: 26 }, rare: { runs: 10, hours: 24 },
  };
  const run = (job, hoursAgo, extra = {}) => ({ job, district: 'd1', startedAt: nowMs - hoursAgo * 3_600_000, outcome: 'ok', counts: {}, ...extra });
  const rows = scheduledRunRows({
    district: 'd1',
    nowMs,
    jobs,
    records: [
      ...Array.from({ length: 9 }, (unused, index) => run('fine', index + 1, { counts: { examined: 2 } })),
      run('gone', 30),
      { ...run('gone', 1), district: 'another' },
      run('broke', 2, { outcome: 'failed', errorCode: '9' }),
      ...Array.from({ length: 8 }, (unused, index) => run('rare', index + 1)),
    ],
  });
  assert.deepEqual(rows.map((row) => [row.job, row.status, row.ran]), [['fine', 'OK', 9], ['gone', 'MISSING', 0], ['broke', 'FAILED', 1], ['rare', 'TOO FEW', 8]]);
  assert.equal(rows[0].counts.examined, 18);
  const text = scheduledRunText('d1', rows);
  assert.match(text, /^MISSING: gone$/m);
  assert.match(text, /^FAILED: broke$/m);
  assert.match(text, /^TOO FEW: rare$/m);
  assert.match(text, /errors: 9/);
});

test('the operator tool only reads', () => {
  const source = fs.readFileSync(path.join(repoRoot, 'scripts/scheduled-runs-report.mjs'), 'utf8');
  assert.doesNotMatch(source, /\.(set|update|create|delete|add|commit|batch|runTransaction)\(/);
});
