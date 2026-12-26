#!/usr/bin/env node
// Cancel pull requests' unfinished runs of ci.yml (scripts/lib/ciQueue.mjs).
// Never a run for main: only event `pull_request` is asked for, and each run
// is checked again before it is cancelled.
//
//   node scripts/ci-cancel-pr-runs.mjs --pr 741                      that pull request's runs (from this repository's branches)
//   node scripts/ci-cancel-pr-runs.mjs --closed                      the runs closed (merged or not) pull requests left behind
//   node scripts/ci-cancel-pr-runs.mjs --older-than 60               every pull-request run older than 60 minutes
//   ... --dry-run                                                    list them, cancel nothing
//
// Needs GITHUB_TOKEN (actions: write, pull-requests: read) and GITHUB_REPOSITORY (owner/name).
// Run by .github/workflows/ci-queue.yml. A cancelled run fails its pull
// request's CI gate; a new push, or "Re-run all jobs", runs it again.
import './lib/operatorLoadGuard.mjs';
import { appendFileSync } from 'node:fs';
import { CI_WORKFLOW } from './lib/ciGateStatus.mjs';
import { UNFINISHED, cancellable, closedPullRequests, runsToCancel, unlistedBranches } from './lib/ciQueue.mjs';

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
const olderThan = wholeNumber(option('--older-than'));
const closed = process.argv.includes('--closed');

if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !token) {
  console.error('GITHUB_REPOSITORY (owner/name) and GITHUB_TOKEN are required.');
  process.exit(1);
}
if (pr === null && olderThan === null && !closed) {
  console.error('Say which runs: --pr <number>, --closed, or --older-than <minutes>.');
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

// Which pull request(s), read from GitHub and never from the event: whether
// each is closed, and its branch and head commit. A closed pull request's runs
// list no pull request any more (scripts/lib/ciQueue.mjs), so they are found
// by that branch and commit. If GitHub cannot be read, a pull request is
// matched by its number alone, as before, and nothing more.
const asks = [];
let what = '';
let unread = 0;
if (closed) {
  // Runs that list no pull request, on a branch of this repository: ask GitHub
  // for each branch's pull requests, and take the closed ones only when none
  // from that branch is open. At most 50 branches a time; the rest wait for
  // the next push.
  const base = process.env.CI_QUEUE_BASE || 'main';
  const owner = repo.split('/')[0];
  const numbers = [];
  for (const headRef of unlistedBranches([...runs.values()], { repo }).slice(0, 50)) {
    const listed = await call('GET', `/repos/${repo}/pulls?state=all&base=${encodeURIComponent(base)}&head=${encodeURIComponent(`${owner}:${headRef}`)}&per_page=100`);
    if (!listed.ok) {
      unread += 1;
      console.error(`Could not list the pull requests of a branch (HTTP ${listed.status}): its runs are left alone.`);
      continue;
    }
    closedPullRequests(listed.body, { repo, headRef, base }).forEach((pullRequest) => { asks.push({ pullRequest }); numbers.push(pullRequest.number); });
  }
  what = numbers.length ? `closed pull request(s) ${[...new Set(numbers)].sort((a, b) => a - b).map((number) => `#${number}`).join(', ')}` : 'closed pull requests (none has a run left)';
} else if (pr !== null) {
  const pullRequest = { number: pr, repo };
  const read = await call('GET', `/repos/${repo}/pulls/${pr}`);
  if (read.ok && read.body?.state === 'closed' && read.body?.head?.repo?.full_name === repo) {
    Object.assign(pullRequest, { closed: true, headRef: read.body.head.ref, headSha: read.body.head.sha });
  } else if (!read.ok) {
    console.log(`Could not read pull request #${pr} (HTTP ${read.status}): only runs that list its number are matched.`);
  }
  asks.push({ pullRequest });
  what = `pull request #${pr}${pullRequest.closed ? ' (closed)' : ''}`;
} else {
  asks.push({ olderThanMinutes: olderThan, now: Date.now() });
  what = `pull requests, older than ${olderThan} minute(s)`;
}
const picked = new Map();
for (const ask of asks) runsToCancel([...runs.values()], ask).forEach((run) => picked.set(run.id, run));
const chosen = [...picked.values()].sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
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
process.exit(failed || unread ? 1 : 0);
