#!/usr/bin/env node
// Is CI stuck, or only full? Reads the jobs of every unfinished run of ci.yml
// and says which (scripts/lib/ciQueueHealth.mjs). It reads only: it cancels,
// re-runs and starts nothing.
//
//   node scripts/ci-queue-health.mjs                  the verdict, in one paragraph
//   node scripts/ci-queue-health.mjs --stall 30       "stalled" after 30 minutes without a job starting (default 20)
//   node scripts/ci-queue-health.mjs --json           the numbers
//
// Needs GITHUB_REPOSITORY (owner/name); GITHUB_TOKEN if the repository is
// private or the anonymous rate limit is spent (actions: read is enough).
// Exit 0 moving or idle, 2 stalled, 1 if GitHub could not be read.
import './lib/operatorLoadGuard.mjs';
import { CI_WORKFLOW } from './lib/ciGateStatus.mjs';
import { UNFINISHED } from './lib/ciQueue.mjs';
import { describeQueueHealth, queueHealth } from './lib/ciQueueHealth.mjs';

const option = (name) => {
  const index = process.argv.indexOf(name);
  return index > -1 ? process.argv[index + 1] : null;
};
const repo = process.env.GITHUB_REPOSITORY || '';
const token = process.env.GITHUB_TOKEN || '';
const api = process.env.GITHUB_API_URL || 'https://api.github.com';
const stallText = option('--stall');
const stallMinutes = stallText === null ? 20 : (/^\d{1,4}$/.test(stallText) && Number(stallText) > 0 ? Number(stallText) : null);
if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || stallMinutes === null) {
  console.error('GITHUB_REPOSITORY (owner/name) is required, and --stall takes minutes (1 or more).');
  process.exit(1);
}

const get = async (path) => {
  const response = await fetch(`${api}${path}`, {
    headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    console.error(`Could not read ${path} (HTTP ${response.status}). No verdict.`);
    process.exit(1);
  }
  return response.json();
};

const workflow = CI_WORKFLOW.split('/').pop();
const runs = new Map();
for (const status of UNFINISHED) {
  for (let page = 1; page <= 10; page += 1) {
    const batch = (await get(`/repos/${repo}/actions/workflows/${workflow}/runs?status=${status}&per_page=100&page=${page}`)).workflow_runs || [];
    batch.forEach((run) => runs.set(run.id, run));
    if (batch.length < 100) break;
  }
}
const jobs = [];
for (const id of runs.keys()) {
  for (let page = 1; page <= 10; page += 1) {
    const batch = (await get(`/repos/${repo}/actions/runs/${id}/jobs?per_page=100&page=${page}`)).jobs || [];
    jobs.push(...batch);
    if (batch.length < 100) break;
  }
}
const health = queueHealth(jobs, { now: Date.now(), stallMinutes });
console.log(process.argv.includes('--json') ? JSON.stringify({ ...health, unfinishedRuns: runs.size, stallMinutes }, null, 2) : describeQueueHealth(health, { stallMinutes }));
process.exit(health.verdict === 'stalled' ? 2 : 0);
