#!/usr/bin/env node
// Cancel pull requests' unfinished runs of ci.yml (scripts/lib/ciQueue.mjs).
// Never a run for main: only event `pull_request` is asked for, and each run
// is checked again before it is cancelled.
//
//   node scripts/ci-cancel-pr-runs.mjs --pr 741 [--head-sha <sha>]   that pull request's runs
//   node scripts/ci-cancel-pr-runs.mjs --older-than 60               every pull-request run older than 60 minutes
//   ... --dry-run                                                    list them, cancel nothing
//
// Needs GITHUB_TOKEN (actions: write) and GITHUB_REPOSITORY (owner/name).
// Run by .github/workflows/ci-queue.yml. A cancelled run fails its pull
// request's CI gate; a new push, or "Re-run all jobs", runs it again.
import { appendFileSync } from 'node:fs';
import { CI_WORKFLOW } from './lib/ciGateStatus.mjs';
import { UNFINISHED, cancellable, runsToCancel } from './lib/ciQueue.mjs';

const option = (name) => {
  const index = process.argv.indexOf(name);
  return index > -1 ? process.argv[index + 1] : null;
};
const wholeNumber = (text) => (/^\d{1,9}$/.test(String(text ?? '').trim()) ? Number(String(text).trim()) : null);

const repo = process.env.GITHUB_REPOSITORY || '';
const token = process.env.GITHUB_TOKEN || '';
const api = process.env.GITHUB_API_URL || 'https://api.github.com';
const dryRun = process.argv.includes('--dry-run');
const pr = wholeNumber(option('--pr'));
const headSha = /^[0-9a-f]{40}$/.test(option('--head-sha') || '') ? option('--head-sha') : null;
const olderThan = wholeNumber(option('--older-than'));

if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !token) {
  console.error('GITHUB_REPOSITORY (owner/name) and GITHUB_TOKEN are required.');
  process.exit(1);
}
if (pr === null && olderThan === null) {
  console.error('Say which runs: --pr <number>, or --older-than <minutes>.');
  process.exit(1);
}

const call = async (method, path) => {
  const response = await fetch(`${api}${path}`, {
    method,
    headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(30_000),
  });
  return { ok: response.ok, status: response.status, body: response.ok && method === 'GET' ? await response.json() : null };
};

// Only pull-request runs are asked for, one unfinished status at a time.
const runs = new Map();
const workflow = CI_WORKFLOW.split('/').pop();
for (const status of UNFINISHED) {
  for (let page = 1; page <= 10; page += 1) {
    const listed = await call('GET', `/repos/${repo}/actions/workflows/${workflow}/runs?event=pull_request&status=${status}&per_page=100&page=${page}`);
    if (!listed.ok) {
      console.error(`Could not list ${status} runs (HTTP ${listed.status}). Nothing more is cancelled.`);
      process.exit(1);
    }
    const batch = listed.body?.workflow_runs || [];
    batch.forEach((run) => runs.set(run.id, run));
    if (batch.length < 100) break;
  }
}

const ask = pr !== null ? { pullRequest: { number: pr, headSha } } : { olderThanMinutes: olderThan, now: Date.now() };
const chosen = runsToCancel([...runs.values()], ask);
const what = pr !== null ? `pull request #${pr}` : `pull requests, older than ${olderThan} minute(s)`;
console.log(`${runs.size} unfinished pull-request run(s) of ci.yml; ${chosen.length} to cancel for ${what}${dryRun ? ' (dry run: nothing is cancelled)' : ''}.`);

const rows = [];
let failed = 0;
for (const run of chosen) {
  let outcome = 'would cancel';
  if (!dryRun) {
    // Checked again, one run at a time: never anything but a pull request's unfinished run.
    if (!cancellable(run)) { outcome = 'left alone'; } else {
      const cancelled = await call('POST', `/repos/${repo}/actions/runs/${run.id}/cancel`);
      // 409: it finished while this ran.
      outcome = cancelled.ok ? 'cancelled' : cancelled.status === 409 ? 'already finished' : `not cancelled (HTTP ${cancelled.status})`;
      if (!cancelled.ok && cancelled.status !== 409) failed += 1;
    }
  }
  const row = { id: run.id, branch: String(run.head_branch || '').replace(/[^\w./-]/g, '?'), status: run.status, created: run.created_at, outcome };
  rows.push(row);
  console.log(`${row.outcome.padEnd(18)} ${row.id}  ${row.status.padEnd(11)} ${row.created}  ${row.branch}`);
}

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
    `### CI queue: ${chosen.length} run(s) for ${what}${dryRun ? ' (dry run)' : ''}`,
    '',
    ...(rows.length ? ['| Run | Branch | Was | Created | |', '| --- | --- | --- | --- | --- |', ...rows.map((row) => `| ${row.id} | ${row.branch} | ${row.status} | ${row.created} | ${row.outcome} |`)] : ['Nothing to cancel.']),
    '',
    'Runs for main are never cancelled. A cancelled pull request runs again on its next push, or with "Re-run all jobs".',
    '',
  ].join('\n'));
}
process.exit(failed ? 1 : 0);
