// IS CI STUCK, OR ONLY FULL?
//
// 2026-12-22: about 27 runs of CI were "queued" or "pending" and none "in
// progress", and it was read as a 45-minute stall. Read by job, jobs had been
// starting about five a minute the whole time: the pool was full. These pin
// the reading by job, and the three stalls it must tell apart.
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { describeQueueHealth, queueHealth } from '../../scripts/lib/ciQueueHealth.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const now = Date.parse('2026-12-22T19:55:00Z');
const ago = (minutes) => new Date(now - minutes * 60_000).toISOString();
const done = (run, minutes) => ({ run_id: run, status: 'completed', started_at: ago(minutes), runner_name: 'r' });
const running = (run, minutes) => ({ run_id: run, status: 'in_progress', started_at: ago(minutes), runner_name: 'r' });
// A queued job's started_at is when it was queued; it has no runner.
const queued = (run, minutes) => ({ run_id: run, status: 'queued', created_at: ago(minutes), started_at: ago(minutes), runner_name: null });
const held = (run) => ({ run_id: run, status: 'pending', started_at: null, runner_name: null });

test('full is not stuck: runs that are pending as a whole, with a job started a minute ago, are moving', () => {
  // The shape of 2026-12-22 19:55: pull request 901's run, 18 done and 83 held since 17:49, beside runs whose jobs start.
  const jobs = [...Array.from({ length: 18 }, () => done(901, 120)), ...Array.from({ length: 83 }, () => held(901)), running(909, 1), running(909, 14), queued(924, 35), held(924)];
  const health = queueHealth(jobs, { now });
  assert.equal(health.verdict, 'moving');
  assert.deepEqual([health.running, health.noRunner, health.held, health.runsWaiting, health.quietMinutes], [2, 1, 84, 3, 1]);
  assert.match(describeQueueHealth(health), /^CI is moving: the last job started 1 minute\(s\) ago/);
});

test('a stall names its cause: no runner (GitHub), lanes (ours), or long jobs', () => {
  const noRunner = queueHealth([done(1, 50), queued(2, 45), held(2)], { now });
  assert.deepEqual([noRunner.verdict, noRunner.cause], ['stalled', 'no runner']);
  assert.match(describeQueueHealth(noRunner), /^CI IS STALLED \(no runner\): the last job started 50 minute\(s\) ago.*GitHub's runner pool, not this repository's lanes/);

  const lanes = queueHealth([done(1, 50), held(1), held(2), held(3)], { now });
  assert.deepEqual([lanes.verdict, lanes.cause], ['stalled', 'lanes']);
  assert.match(describeQueueHealth(lanes), /our own lanes/);

  const long = queueHealth([running(1, 50), queued(2, 45)], { now });
  assert.deepEqual([long.verdict, long.cause], ['stalled', 'long jobs']);

  // A queued job is not a started one: its started_at must not hide a stall.
  assert.equal(queueHealth([done(1, 50), queued(2, 1)], { now }).verdict, 'stalled');
  // The limit is the caller's.
  assert.equal(queueHealth([done(1, 50), queued(2, 45)], { now, stallMinutes: 60 }).verdict, 'moving');
  assert.equal(queueHealth([done(1, 19), queued(2, 45)], { now }).verdict, 'moving');
  assert.equal(queueHealth([done(1, 20), queued(2, 45)], { now }).verdict, 'stalled');
});

test('nothing has ever started: stalled only once a job has waited the limit; nothing unfinished is idle', () => {
  assert.equal(queueHealth([queued(1, 3)], { now }).verdict, 'moving', 'a run that has just begun');
  assert.deepEqual(queueHealth([queued(1, 30)], { now }).cause, 'no runner');
  assert.equal(queueHealth([], { now }).verdict, 'idle');
  assert.equal(queueHealth([done(1, 500)], { now }).verdict, 'idle');
  assert.equal(describeQueueHealth(queueHealth(undefined, { now })), 'CI is idle: no unfinished run.');
  assert.equal(queueHealth([queued(1, 30)], {}).verdict, 'unknown', 'no clock, no verdict');
});

test('the script reads jobs, changes nothing, and exits 2 on a stall', async () => {
  const asked = [];
  const jobsOf = { 7: [{ ...done(7, 50) }, { ...queued(7, 45) }] };
  const server = http.createServer((request, response) => {
    const url = new URL(request.url, 'http://x');
    asked.push(`${request.method} ${url.pathname}`);
    const send = (body) => response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(body));
    if (request.method !== 'GET') { response.writeHead(500).end('{}'); return; }
    if (url.pathname === '/repos/o/r/actions/workflows/ci.yml/runs') { send({ workflow_runs: url.searchParams.get('status') === 'queued' ? [{ id: 7 }] : [] }); return; }
    const jobs = url.pathname.match(/^\/repos\/o\/r\/actions\/runs\/(\d+)\/jobs$/);
    if (jobs) { send({ jobs: jobsOf[jobs[1]] || [] }); return; }
    response.writeHead(404).end('{}');
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  const run = (...args) => new Promise((resolve) => {
    let stdout = '';
    const child = spawn(process.execPath, [path.join(repo, 'scripts/ci-queue-health.mjs'), ...args], {
      env: { PATH: process.env.PATH, GITHUB_REPOSITORY: 'o/r', GITHUB_API_URL: `http://127.0.0.1:${server.address().port}` },
    });
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.on('close', (status) => resolve({ status, stdout }));
  });
  try {
    // The fixture's times are from 2026-12-22, so against the real clock nothing has started for far longer than any limit.
    const stalled = await run();
    assert.equal(stalled.status, 2);
    assert.match(stalled.stdout, /^CI IS STALLED \(no runner\)/);
    const numbers = JSON.parse((await run('--json')).stdout);
    assert.deepEqual([numbers.verdict, numbers.cause, numbers.noRunner, numbers.unfinishedRuns], ['stalled', 'no runner', 1, 1]);
    jobsOf[7] = [];
    assert.equal((await run()).status, 0, 'idle');
    assert.equal((await run('--stall', '0')).status, 1);
    assert.equal((await run('--stall', 'soon')).status, 1);
    assert.ok(asked.length > 5 && asked.every((line) => line.startsWith('GET ')), 'it only reads');
  } finally {
    server.close();
  }
});
