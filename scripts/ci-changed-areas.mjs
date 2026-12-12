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
import './lib/operatorLoadGuard.mjs';
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { FULL_CI_LABEL, ciPlan, parseLaneTag } from './lib/ciAreas.mjs';
import { CI_WORKFLOW } from './lib/ciGateStatus.mjs';
import { UNFINISHED } from './lib/ciQueue.mjs';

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
    // --no-renames: a rename is listed as its old path AND its new one. With
    // rename detection (git's default) only the new path is listed, so moving
    // a grading file into docs/ would be planned as a documents-only change.
    files = git('diff', '--name-only', '--no-renames', git('merge-base', base, 'HEAD'), 'HEAD').split('\n').filter(Boolean);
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

// Draft only when the event says draft and GitHub, if it answered, still
// says so. If GitHub could not be read, the event's own flag stands.
const draft = local
  ? process.argv.includes('--draft')
  : pullRequest && payload.draft === true && (live === null || live.draft === true);
const labels = local
  ? (process.argv.includes('--full-ci') ? [FULL_CI_LABEL] : [])
  : [...new Set([...labelNames(payload.labels), ...labelNames(live?.labels)])];

/* --- the lanes other pull requests' runs are in ------------------------------ */

// Each run names a step of its "Changed areas" job after its lanes (ci.yml,
// laneTag in scripts/lib/ciAreas.mjs); this run reads those names back from
// every other pull request's unfinished run and joins the least busy lane.
// The pull request's own earlier runs are left out: this run cancels them. A
// run that cannot be read counts in no lane; if nothing can be read the lanes
// are taken in turn (by run number).
const busy = { heavy: [], suite: [] };
let lanesRead = 'not read (not a pull request in CI)';
if (pullRequest && !local && prNumber && token && process.env.GITHUB_REPOSITORY) {
  const api = `${process.env.GITHUB_API_URL || 'https://api.github.com'}/repos/${process.env.GITHUB_REPOSITORY}`;
  const get = async (path) => {
    const response = await fetch(`${api}${path}`, {
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  };
  try {
    const workflow = CI_WORKFLOW.split('/').pop();
    const listed = await Promise.all(UNFINISHED.map((status) => get(`/actions/workflows/${workflow}/runs?event=pull_request&status=${status}&per_page=100`)));
    const ownRun = String(process.env.GITHUB_RUN_ID || '');
    const others = [...new Map(listed.flatMap((body) => body?.workflow_runs || []).map((run) => [run.id, run])).values()]
      .filter((run) => String(run.id) !== ownRun && !(run.pull_requests || []).some((entry) => entry?.number === prNumber))
      .slice(0, 60);
    const tags = await Promise.all(others.map(async (run) => {
      try {
        const { jobs = [] } = await get(`/actions/runs/${run.id}/jobs?filter=latest&per_page=100`);
        const changes = jobs.find((job) => job?.name === 'Changed areas');
        return (changes?.steps || []).map((step) => parseLaneTag(step?.name)).find(Boolean) || null;
      } catch {
        return null;
      }
    }));
    tags.filter(Boolean).forEach((tag) => {
      if (tag.heavy !== null) busy.heavy.push(tag.heavy);
      if (tag.suite !== null) busy.suite.push(tag.suite);
    });
    lanesRead = `${others.length} other pull-request run(s) unfinished, ${tags.filter(Boolean).length} with a lane read`;
  } catch (error) {
    lanesRead = `could not read other runs (${error?.message || error}): lanes taken in turn`;
  }
}

const plan = ciPlan({
  event,
  files,
  draft,
  labels,
  prNumber,
  runId: process.env.GITHUB_RUN_ID || '',
  runNumber: process.env.GITHUB_RUN_NUMBER || 0,
  busy,
  heavySlots: process.env.CI_PR_HEAVY_SLOTS,
  suiteSlots: process.env.CI_PR_SUITE_SLOTS,
});

const tierLine = !pullRequest ? 'Not a pull request: every workflow runs, whole, with no waiting behind pull requests.'
  : plan.tier === 'fast' ? `Draft pull request: the fast tier. Mark it ready for review (or label it ${FULL_CI_LABEL}) to run the browser workflows.`
    : labels.includes(FULL_CI_LABEL) ? `Labelled ${FULL_CI_LABEL}: every workflow runs.`
      : 'Ready for review: every workflow whose area changed runs.';

const laneLine = plan.lane.suite === null ? 'In no shared lane.'
  : `Lanes: browser workflows ${plan.lane.heavy ?? 'none'}, suite ${plan.lane.suite} (${lanesRead}; busy: browser [${busy.heavy.join(', ')}], suite [${busy.suite.join(', ')}]).`;

console.log(`${reason}.`);
console.log(tierLine);
console.log(laneLine);
Object.entries(plan.areas).forEach(([job, runs]) => console.log(`${runs ? 'run ' : 'skip'} ${job}.yml${plan.only[job] ? ` (only ${plan.only[job]})` : ''}  [${plan.why[job]}]`));

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
    '### Workflows this run calls',
    '',
    `${reason}. ${tierLine} ${laneLine}`,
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
    `lane_tag=${plan.laneTag}`,
    '',
  ].join('\n'));
}
