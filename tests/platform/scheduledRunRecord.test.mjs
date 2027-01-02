// One record per scheduled job run (functions/lib/scheduledRunRecord.js), and
// the table an operator reads from them (scripts/lib/scheduledRunReport.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { SCHEDULED_JOBS, scheduledRunRows, scheduledRunText } from '../../scripts/lib/scheduledRunReport.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const requireFromFunctions = createRequire(path.join(repoRoot, 'functions/index.js'));

// A Firestore that keeps what is created, or fails or hangs as the test says.
const written = [];
const started = [];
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
          const answer = (keep) => {
            if (behaviour === 'fail') return Promise.reject(Object.assign(new Error('denied for Ada Lovelace'), { code: 7 }));
            if (behaviour === 'hang') return new Promise(() => {});
            keep();
            return Promise.resolve();
          };
          const id = `${name}/id${touched}`;
          return {
            path: id,
            // The "started" record, and the whole record set over it.
            create: (record) => answer(() => started.push({ id, collection: name, record })),
            set: (record) => answer(() => written.push({ id, collection: name, record })),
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
const reset = () => { written.length = 0; started.length = 0; warnings.length = 0; touched = 0; behaviour = 'keep'; };
const pass = (body) => records.recordedPass({ job: 'aJob', district: 'd1' }, body);

test('shipped on: with no stand-in, a run leaves its record', async () => {
  reset();
  assert.deepEqual(records.SCHEDULED_RUN_SWITCHES, { recordScheduledRuns: true });
  assert.equal(await pass(async () => { records.countRun(() => ({ examined: 1 })); return 'its answer'; }), 'its answer');
  assert.deepEqual([started.length, written.length, warnings.length], [1, 1, 0]);
  assert.deepEqual([written[0].record.outcome, written[0].record.counts], ['ok', { examined: 1 }]);
});

test('off: the handler\'s own promise comes back, no count is worked out and nothing is touched', async (t) => {
  reset();
  t.after(records.standInScheduledRunSwitchesForTest({ recordScheduledRuns: false }));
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
  assert.deepEqual([asked, touched, started.length, written.length, warnings.length], [0, 0, 0, 0, 0]);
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

test('on: a run is recorded "started" as it begins, and the end is set over the same record', async (t) => {
  reset();
  t.after(on());
  await pass(async () => {
    assert.deepEqual([started.length, written.length], [1, 0]);
    assert.deepEqual([started[0].record.outcome, started[0].record.endedAt, started[0].record.durationMs], ['started', null, null]);
    assert.equal(started[0].record.district, 'd1');
  });
  assert.equal(written[0].id, started[0].id);
});

test('on: a run killed part-way leaves its "started" record, which reads FAILED once past its limit', () => {
  const child = `
    const file = ${JSON.stringify(firestorePath)};
    require.cache[file] = { id: file, filename: file, loaded: true, children: [], paths: [], exports: {
      Timestamp: { fromMillis: (ms) => ms },
      getFirestore: () => ({ collection: () => ({ doc: () => ({
        path: 'scheduledJobRuns/one',
        create: async (record) => { process.stdout.write('create ' + JSON.stringify(record) + String.fromCharCode(10)); },
        set: async () => { process.stdout.write('set' + String.fromCharCode(10)); },
      }) }) }),
    } };
    const records = require('./lib/scheduledRunRecord.js');
    records.standInScheduledRunSwitchesForTest({ recordScheduledRuns: true });
    records.recordedPass({ job: 'aJob', district: 'd1' }, () => new Promise(() => { setTimeout(() => process.kill(process.pid, 'SIGKILL'), 200); }));
  `;
  const run = spawnSync(process.execPath, ['-e', child], { cwd: path.join(repoRoot, 'functions'), encoding: 'utf8', timeout: 30_000 });
  assert.equal(run.signal, 'SIGKILL', run.stderr);
  const lines = run.stdout.trim().split('\n');
  assert.equal(lines.length, 1, 'a start and no end');
  const record = JSON.parse(lines[0].slice('create '.length));
  assert.equal(record.outcome, 'started');
  const jobs = { aJob: { schedule: 'every 5 minutes', timeZone: null, timeoutSeconds: 60, runs: 1, hours: 24 } };
  const rowAt = (nowMs) => scheduledRunRows({ records: [record], district: 'd1', nowMs, jobs })[0];
  assert.equal(rowAt(record.startedAt + 90_000).bad, 0, 'it may still be running');
  const later = rowAt(record.startedAt + 10 * 60_000);
  assert.equal(later.status, 'FAILED');
  assert.match(scheduledRunText('d1', [later]), /started and did not finish/);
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
  assert.equal(warnings.length, 4, 'each run: its start and its end');
  assert.doesNotMatch(JSON.stringify(warnings), /Lovelace/);
});

test('on: a write that does not answer is waited for no longer than WRITE_WAIT_MS', async (t) => {
  reset();
  t.after(on());
  behaviour = 'hang';
  const started = Date.now();
  assert.equal(await pass(async () => 'done'), 'done', 'and the start is not waited for at all');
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

// The deployed jobs with their schedules, time zones and limits, read from the source.
const deployedJobs = () => {
  const found = {};
  for (const file of fs.readdirSync(path.join(repoRoot, 'functions')).filter((name) => name.endsWith('.js'))) {
    const source = fs.readFileSync(path.join(repoRoot, 'functions', file), 'utf8');
    for (const match of source.matchAll(/withEachDistrict\("(\w+)"/g)) {
      const before = source.slice(0, match.index);
      const declared = before.slice(before.lastIndexOf('onSchedule('));
      found[match[1]] = {
        schedule: declared.match(/schedule:\s*"([^"]+)"/)?.[1] ?? declared.match(/onSchedule\(\s*"([^"]+)"/)?.[1],
        timeZone: declared.match(/timeZone:\s*"([^"]+)"/)?.[1] ?? null,
        timeoutSeconds: Number(declared.match(/timeoutSeconds:\s*(\d+)/)?.[1] ?? 60),
      };
    }
  }
  return found;
};

test('the table lists every scheduled job the code deploys, with its schedule, time zone and time limit', () => {
  const listed = Object.fromEntries(Object.entries(SCHEDULED_JOBS).map(([job, { schedule, timeZone, timeoutSeconds }]) => [job, { schedule, timeZone, timeoutSeconds }]));
  assert.deepEqual(listed, deployedJobs());
});

test('each job reads OK, MISSING, FAILED or TOO FEW by name', () => {
  const nowMs = Date.parse('2027-01-05T12:00:00Z');
  const every = (schedule, runs) => ({ schedule, timeZone: null, timeoutSeconds: 60, runs, hours: 24 });
  const jobs = {
    fine: every('every 144 minutes', 10), gone: every('every 1440 minutes', 1), broke: every('every 1440 minutes', 1), rare: every('every 144 minutes', 10),
  };
  const run = (job, hoursAgo, extra = {}) => ({ job, district: 'd1', startedAt: nowMs - hoursAgo * 3_600_000, outcome: 'ok', counts: {}, ...extra });
  const rows = scheduledRunRows({
    district: 'd1',
    nowMs,
    jobs,
    records: [
      ...Array.from({ length: 9 }, (unused, index) => run('fine', index * 2.4 + 1, { counts: { examined: 2 } })),
      run('gone', 30),
      { ...run('gone', 1), district: 'another' },
      run('broke', 2, { outcome: 'failed', errorCode: '9' }),
      ...Array.from({ length: 8 }, (unused, index) => run('rare', index * 2.4 + 1)),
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

/* The real table, on made-up nights. Central time is UTC-6 in winter, UTC-5 in summer. */
const oneRow = (job, nowMs, starts, extra = {}) => scheduledRunRows({
  records: starts.map((startedAt) => ({ job, district: 'd1', startedAt, outcome: 'ok', counts: {}, durationMs: 100, ...extra })),
  district: 'd1',
  nowMs,
  jobs: { [job]: SCHEDULED_JOBS[job] },
})[0];
const at = (iso) => Date.parse(iso);

test('a daily job that missed tonight reads MISSING, not yesterday\'s OK', () => {
  const yesterday = [at('2027-01-04T09:17:05Z')];
  assert.equal(oneRow('expireAskTeacherQuestions', at('2027-01-05T11:00:00Z'), yesterday).status, 'MISSING', '03:17 missed, read at 05:00');
  assert.equal(oneRow('reduceStudentAnswerHistory', at('2027-01-05T12:15:00Z'), [at('2027-01-04T10:23:05Z')]).status, 'MISSING', '04:23 missed, read at 06:15');
  assert.equal(oneRow('expireAskTeacherQuestions', at('2027-01-05T09:25:00Z'), yesterday).status, 'OK', 'eight minutes after: not yet late');
  assert.equal(oneRow('expireAskTeacherQuestions', at('2027-01-05T11:00:00Z'), [...yesterday, at('2027-01-05T09:17:05Z')]).status, 'OK');
});

test('the weekly job that missed on Monday reads MISSING', () => {
  const lastMonday = [at('2027-01-04T13:00:05Z')];
  assert.equal(oneRow('publishWeeklyPathGrades', at('2027-01-11T18:00:00Z'), lastMonday).status, 'MISSING', 'Monday noon');
  assert.equal(oneRow('publishWeeklyPathGrades', at('2027-01-12T12:00:00Z'), lastMonday).status, 'MISSING', 'Tuesday 06:00');
  assert.equal(oneRow('publishWeeklyPathGrades', at('2027-01-11T13:05:00Z'), lastMonday).status, 'OK', 'Monday 07:05: not yet late');
  assert.equal(oneRow('publishWeeklyPathGrades', at('2027-01-10T18:00:00Z'), lastMonday).status, 'OK', 'the Sunday after');
});

test('both clock-change nights: the job is due at 03:17 by the Central clock', () => {
  // Spring: 14 March 2027, 03:17 is 08:17Z (the day before it was 09:17Z).
  const beforeSpring = [at('2027-03-13T09:17:05Z')];
  assert.equal(oneRow('expireAskTeacherQuestions', at('2027-03-14T11:00:00Z'), beforeSpring).status, 'MISSING', 'missed, read at 06:00');
  assert.equal(oneRow('expireAskTeacherQuestions', at('2027-03-14T11:00:00Z'), [at('2027-03-14T08:17:05Z')]).status, 'OK');
  // Autumn: 7 November 2027, 03:17 is 09:17Z (the day before it was 08:17Z).
  const beforeAutumn = [at('2027-11-06T08:17:05Z')];
  assert.equal(oneRow('expireAskTeacherQuestions', at('2027-11-07T09:25:00Z'), beforeAutumn).status, 'OK', 'not yet late, 25 hours on');
  assert.equal(oneRow('expireAskTeacherQuestions', at('2027-11-07T11:00:00Z'), beforeAutumn).status, 'MISSING');
  assert.equal(oneRow('expireAskTeacherQuestions', at('2027-11-07T11:00:00Z'), [at('2027-11-07T09:17:05Z')]).status, 'OK');
});

test('a repeating job that stopped reads TOO FEW with the gap, though most of its runs are there', () => {
  const nowMs = at('2027-01-05T12:00:00Z');
  const startsEvery = (minutes, stoppedMinutesAgo) => Array.from({ length: 1440 / minutes }, (unused, index) => nowMs - index * minutes * 60_000 - 1000)
    .filter((start) => nowMs - start >= stoppedMinutesAgo * 60_000);
  for (const [job, minutes, ran] of [['closeOverdueLiveChallengeRounds', 1, 1300], ['expireStaleStudentPresence', 5, 260]]) {
    const row = oneRow(job, nowMs, startsEvery(minutes, 140));
    assert.deepEqual([row.status, row.ran], ['TOO FEW', ran], job);
    assert.match(scheduledRunText('d1', [row]), /no run for 2 h 2\d min/);
    assert.equal(oneRow(job, nowMs, startsEvery(minutes, 0)).status, 'OK', job);
  }
});

test('a daytime job missing the end of its day reads TOO FEW; its night is not a gap', () => {
  // Every 10 minutes from 07:00 to 18:00 Central: 13:00Z to 00:00Z.
  const day = Array.from({ length: 67 }, (unused, index) => at('2027-01-04T13:00:05Z') + index * 600_000);
  const nowMs = at('2027-01-05T12:00:00Z');
  assert.equal(oneRow('submitDisciplineFormsOnSchedule', nowMs, day).status, 'OK');
  const short = oneRow('submitDisciplineFormsOnSchedule', nowMs, day.slice(0, 60));
  assert.deepEqual([short.status, short.ran], ['TOO FEW', 60]);
  assert.equal(short.gap, '1 h 10 min');
});

test('a run longer than the job\'s limit reads FAILED, though it wrote "ok"', () => {
  const nowMs = at('2027-01-05T12:00:00Z');
  const starts = Array.from({ length: 288 }, (unused, index) => nowMs - index * 300_000 - 1000);
  const row = oneRow('queueClassroomGradeCheckpoints', nowMs, starts, { durationMs: 20 * 60_000 });
  assert.equal(row.status, 'FAILED');
  assert.match(scheduledRunText('d1', [row]), /ran past its limit/);
});

test('the operator tool only reads', () => {
  const source = fs.readFileSync(path.join(repoRoot, 'scripts/scheduled-runs-report.mjs'), 'utf8');
  assert.doesNotMatch(source, /\.(set|update|create|delete|add|commit|batch|runTransaction)\(/);
});
