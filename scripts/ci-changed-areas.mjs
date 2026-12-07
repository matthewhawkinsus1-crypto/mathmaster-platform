#!/usr/bin/env node
// What this run of .github/workflows/ci.yml calls (scripts/lib/ciAreas.mjs, docs/ci.md).
//
//   node scripts/ci-changed-areas.mjs                      # in CI: the plan to GITHUB_OUTPUT
//   node scripts/ci-changed-areas.mjs --base origin/main   # what a ready pull request from here would run
//   node scripts/ci-changed-areas.mjs --base origin/main --draft      # ... a draft one
//   node scripts/ci-changed-areas.mjs --base origin/main --full-ci    # ... one labelled full-ci
//
// On a pull request GitHub checks out the merge of the pull request into its
// base, whose first parent is the base: the files between them are the pull
// request's change. Anything else (a push to main, a manual run) runs every
// workflow, and so does a diff that cannot be read: a gap in what is known
// never becomes a check that did not run.
//
// A draft pull request runs the fast tier. "Draft" and the `full-ci` label are
// read from the event and, when a token is given, from GitHub as they are now
// (a re-run keeps the event it was first sent). Either saying "ready", or
// either carrying the label, is enough for the fuller run.
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { FULL_CI_LABEL, ciPlan } from './lib/ciAreas.mjs';

const option = (name) => {
  const index = process.argv.indexOf(name);
  return index > -1 ? process.argv[index + 1] : null;
};
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

const local = option('--base');
const event = local ? 'pull_request' : (process.env.GITHUB_EVENT_NAME || '');
const pullRequest = event === 'pull_request';
const base = local || (pullRequest ? 'HEAD^1' : null);

let files = null;
let reason = `${event || 'no pull request'}: every workflow runs`;
if (base) {
  try {
    files = git('diff', '--name-only', git('merge-base', base, 'HEAD'), 'HEAD').split('\n').filter(Boolean);
    reason = `${files.length} file(s) changed since ${base}`;
  } catch (error) {
    reason = `could not read the change against ${base} (${String(error.message).split('\n')[0]}): every workflow runs`;
  }
}

/* --- the pull request: draft or ready, labelled or not ---------------------- */

const labelNames = (labels) => (Array.isArray(labels) ? labels.map((label) => label?.name).filter(Boolean) : []);

let payload = {};
if (pullRequest && !local && process.env.GITHUB_EVENT_PATH) {
  try {
    payload = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'))?.pull_request || {};
  } catch {
    payload = {};
  }
}
const prNumber = payload.number ?? null;

// The pull request as it is now. Any failure leaves the event's own word.
let live = null;
const token = process.env.GITHUB_TOKEN || '';
if (pullRequest && !local && prNumber && token && process.env.GITHUB_REPOSITORY) {
  try {
    const response = await fetch(`${process.env.GITHUB_API_URL || 'https://api.github.com'}/repos/${process.env.GITHUB_REPOSITORY}/pulls/${prNumber}`, {
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (response.ok) live = await response.json();
    else console.log(`Could not read the pull request from GitHub (HTTP ${response.status}); using the event.`);
  } catch (error) {
    console.log(`Could not read the pull request from GitHub (${error?.message || error}); using the event.`);
  }
}

// Draft only when nothing says ready: the event must say draft, and GitHub,
// when it answered, must still say so.
const draft = local
  ? process.argv.includes('--draft')
  : pullRequest && payload.draft === true && (live === null || live.draft === true);
const labels = local
  ? (process.argv.includes('--full-ci') ? [FULL_CI_LABEL] : [])
  : [...new Set([...labelNames(payload.labels), ...labelNames(live?.labels)])];

const plan = ciPlan({
  event,
  files,
  draft,
  labels,
  prNumber,
  runId: process.env.GITHUB_RUN_ID || '',
  heavySlots: process.env.CI_PR_HEAVY_SLOTS,
  suiteSlots: process.env.CI_PR_SUITE_SLOTS,
});

const tierLine = !pullRequest ? 'Not a pull request: every workflow runs, whole, with no waiting behind pull requests.'
  : plan.tier === 'fast' ? `Draft pull request: the fast tier. Mark it ready for review (or label it ${FULL_CI_LABEL}) to run the browser workflows.`
    : labels.includes(FULL_CI_LABEL) ? `Labelled ${FULL_CI_LABEL}: every workflow runs.`
      : 'Ready for review: every workflow whose area changed runs.';

console.log(`${reason}.`);
console.log(tierLine);
Object.entries(plan.areas).forEach(([job, runs]) => console.log(`${runs ? 'run ' : 'skip'} ${job}.yml${plan.only[job] ? ` (only ${plan.only[job]})` : ''}  [${plan.why[job]}]`));

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
    '### Workflows this run calls',
    '',
    `${reason}. ${tierLine}`,
    '',
    '| Workflow | | Jobs | Why |',
    '| --- | --- | --- | --- |',
    ...Object.entries(plan.areas).map(([job, runs]) => `| ${job}.yml | ${runs ? 'runs' : 'skipped'} | ${runs ? (plan.only[job] || 'all') : ''} | ${plan.why[job]} |`),
    '',
    'What runs when, and how to run everything: docs/ci.md.',
    '',
  ].join('\n'));
}
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, [
    `areas=${JSON.stringify(plan.areas)}`,
    `only=${JSON.stringify(plan.only)}`,
    `lanes=${JSON.stringify(plan.lanes)}`,
    `plan=${JSON.stringify({ event: plan.event, tier: plan.tier, required: plan.required })}`,
    '',
  ].join('\n'));
}
