#!/usr/bin/env node
// Run on this machine what CI would run for this change, so no job is found red only after the push.
//
//   node scripts/run-ci-plan-locally.mjs --base origin/main --list     # the jobs and steps CI would run, and what each is here
//   node scripts/run-ci-plan-locally.mjs --base origin/main            # run them, one step at a time
//   node scripts/run-ci-plan-locally.mjs --only audits-and-builds      # one job (its id, or workflow/job)
//   node scripts/run-ci-plan-locally.mjs --fast                        # the tools job and the switch ledger only
//   ... --draft | --full-ci                                            # the same plan ci-changed-areas.mjs makes
//
// The plan is the one CI makes: the files changed since the merge base with --base
// (default origin/main) go through scripts/lib/ciAreas.mjs (`ciPlan`), exactly as the
// "Changed areas" job does, and each planned workflow's jobs and `run:` steps are read
// from the files in .github/workflows. Nothing is written to those files and no job is
// invented: a step that is not in a workflow is not run.
//
// What runs, per step:
//   run      its `run:` text, with the matrix and the inputs filled in, under `bash -e`
//            (`bash -eo pipefail` when the step says `shell: bash`), `CI=true`, from the
//            repository root, within its `timeout-minutes`. A job's later steps run only
//            while the earlier ones passed, except those whose `if:` does not need that
//            (`!cancelled()`, `always()`); a failed job does not stop the next one.
//   setup    checkout and the setup action: not run. Have `npm ci` done (and Playwright's
//            Chromium for a browser job) before you start.
//   skip     CI itself skips it on a pull request (a nightly-only step), or it only keeps
//            evidence (an artifact upload).
//   CI only  it needs a secret or the run's token, deploys or writes to a project, or has
//            an expression only CI can fill in. Listed, never run.
//   NOT RUN HERE  the operator load guard, which this script installs as every entry under
//            scripts/ does, follows it into its children, and would refuse the step's process
//            where GitHub's runner has no guard (`npm run test:rules`, the two-district rehearsal:
//            scripts/lib/ciGuardedSteps.mjs asks the guard before the step starts). Not started:
//            run it directly, as the line says. Counted as not run, never as passed, and the exit
//            is 1 unless --allow-not-run.
// Jobs run one after another here; CI runs them side by side. Run from a separate
// worktree of the commit, as the lane gates are (AGENTS.md).
//
// The change is read from git (committed files). `--changed-files a,b` and
// `--workflows-dir <dir>` stand in for git and for .github/workflows: they are for the
// tests of this script.
import './lib/operatorLoadGuard.mjs';
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CI_AREAS, FULL_CI_LABEL, ciPlan } from './lib/ciAreas.mjs';
import { FAST_JOBS, planWorkflow, readWorkflow } from './lib/ciLocalPlan.mjs';
import { guardRefusalOf, notRunHereLine } from './lib/ciGuardedSteps.mjs';
import { executeJobs, summarize } from './lib/ciLocalRun.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const index = args.indexOf(name);
  return index > -1 ? args[index + 1] : null;
};
// Output through a pipe is written after the call returns, and process.exit() drops what is still
// waiting: drain both streams before every exit so a piped --list or a final summary is never cut short.
const drain = (stream) => new Promise((resolve) => { stream.write('', resolve); });
const finish = async (code) => {
  await Promise.all([drain(process.stdout), drain(process.stderr)]);
  process.exit(code);
};
const fail = async (message, code = 2) => {
  console.error(message);
  await finish(code);
};
const KNOWN = new Set(['--base', '--list', '--only', '--fast', '--draft', '--full-ci', '--changed-files', '--workflows-dir', '--allow-not-run', '--help']);
for (const arg of args.filter((one) => one.startsWith('--') && !KNOWN.has(one))) await fail(`Unknown option ${arg}. See the top of scripts/run-ci-plan-locally.mjs.`);
if (flag('--help')) await fail('Usage: node scripts/run-ci-plan-locally.mjs [--base <ref>] [--list] [--only <job[,job]>] [--fast] [--draft] [--full-ci] [--allow-not-run]\nThe top of the script says what runs.', 0);

const base = option('--base') || 'origin/main';
const workflowsDir = option('--workflows-dir') ? path.resolve(option('--workflows-dir')) : path.join(repoRoot, '.github', 'workflows');
const git = (...gitArgs) => execFileSync('git', gitArgs, { encoding: 'utf8', cwd: repoRoot }).trim();

/* --- the change, and the plan CI makes for it ----------------------------------------------- */

let files;
let reason;
if (option('--changed-files') !== null) {
  files = option('--changed-files').split(',').filter(Boolean);
  reason = `${files.length} file(s) given`;
} else {
  try {
    files = git('diff', '--name-only', '--no-renames', git('merge-base', base, 'HEAD'), 'HEAD').split('\n').filter(Boolean);
    reason = `${files.length} file(s) changed since ${base}`;
  } catch (error) {
    await fail(`Could not read the change against ${base} (${String(error.message).split('\n')[0]}). Fetch it, or name another with --base.`);
  }
}

const plan = ciPlan({ event: 'pull_request', files, draft: flag('--draft'), labels: flag('--full-ci') ? [FULL_CI_LABEL] : [], prNumber: null });
const workflowNames = [...new Set(['full-platform-suite', ...Object.keys(CI_AREAS)])].filter((name) => plan.areas[name]);

let jobs = [];
for (const name of workflowNames) {
  const file = path.join(workflowsDir, `${name}.yml`);
  if (!existsSync(file)) await fail(`The plan calls ${name}.yml and there is no such file in ${workflowsDir}.`);
  jobs.push(...planWorkflow(readWorkflow(readFileSync(file, 'utf8'), name), { event: 'pull_request', only: plan.only[name] || '' }));
}

/* --- which of them: --only, --fast ---------------------------------------------------------- */

const idOf = (job) => `${job.workflow}/${job.job}`;
const wanted = option('--only');
if (wanted !== null) {
  const names = wanted.split(',').map((entry) => entry.trim()).filter(Boolean);
  const chosen = jobs.filter((job) => names.some((entry) => entry === job.job || entry === idOf(job) || entry === job.workflow));
  const missing = names.filter((entry) => !jobs.some((job) => entry === job.job || entry === idOf(job) || entry === job.workflow));
  if (missing.length || !chosen.length) {
    await fail(`CI would not run ${missing.join(', ') || wanted} for this change. It would run:\n${[...new Set(jobs.map(idOf))].map((id) => `  ${id}`).join('\n')}`);
  }
  jobs = chosen;
}
if (flag('--fast')) {
  jobs = jobs.filter((job) => FAST_JOBS.some((fast) => fast.workflow === job.workflow && fast.job === job.job));
  if (!jobs.length) await fail('--fast: the tools job and the switch ledger are not in this plan.');
}

/* --- the steps the guard would refuse here ------------------------------------------------------ */

const scripts = JSON.parse(readFileSync(path.join(repoRoot, 'package.json'), 'utf8')).scripts ?? {};
jobs.forEach((job) => job.steps.forEach((step) => {
  if (step.kind !== 'run') return;
  const refused = guardRefusalOf(step.command, { scripts, repoRoot });
  if (!refused) return;
  step.kind = 'not-here';
  step.reason = notRunHereLine(step.command);
  step.refusedFile = refused.file;
}));

/* --- print the plan -------------------------------------------------------------------------- */

const kindWord = { run: 'run     ', setup: 'setup   ', skip: 'skip    ', 'ci-only': 'CI only ', 'not-here': 'guarded ' };
const heading = (job) => `${idOf(job)}${job.matrix ? ` [${Object.entries(job.matrix).map(([key, value]) => `${key}=${typeof value === 'object' ? JSON.stringify(value) : value}`).join(' ')}]` : ''}  "${job.name}"`;
const firstLine = (text) => text.split('\n').map((line) => line.trim()).find((line) => line && !line.startsWith('#')) || '';

console.log(`${reason}. Plan from ${base}: ${plan.tier === 'fast' ? 'draft (fast tier)' : 'ready for review'}.`);
console.log(`Workflows: ${workflowNames.map((name) => `${name}${plan.only[name] ? ` (only ${plan.only[name]})` : ''}`).join(', ')}.`);
console.log(`${jobs.length} job run(s)${wanted !== null || flag('--fast') ? ' selected' : ''}.\n`);
jobs.forEach((job) => {
  console.log(heading(job));
  if (job.ciOnly) console.log(`  CI only  ${job.ciOnly}`);
  job.steps.forEach((step) => {
    const what = step.kind === 'run' ? firstLine(step.command) : (step.reason || '');
    console.log(`  ${String(step.index).padStart(2)} ${kindWord[step.kind]}${step.name}${step.kind === 'run' ? ` :: ${what.slice(0, 90)}` : ` (${what})`}`);
  });
});

if (flag('--list')) await finish(0);
if (!existsSync(path.join(repoRoot, 'node_modules')) && jobs.some((job) => job.steps.some((step) => step.kind === 'setup'))) {
  console.log('\nnode_modules is missing: the setup action is not run here. Run `npm ci` (and `npm --prefix functions ci`) first.');
}

/* --- run them ------------------------------------------------------------------------------- */

const runStep = (step, job) => new Promise((resolve) => {
  const started = Date.now();
  const shellArgs = step.shell === 'bash' ? ['--noprofile', '--norc', '-eo', 'pipefail', '-c', step.command] : ['-e', '-c', step.command];
  console.log(`\n=== ${heading(job)}\n=== step ${step.index}: ${step.name}\n$ ${step.command.split('\n').map((line) => line.trimEnd()).join('\n  ').slice(0, 600)}`);
  const child = spawn('bash', shellArgs, { cwd: repoRoot, env: { ...process.env, CI: 'true', ...step.env }, stdio: 'inherit' });
  const limit = step.timeoutMinutes ? setTimeout(() => { console.log(`\n(stopped: over its ${step.timeoutMinutes} minute limit)`); child.kill('SIGTERM'); }, step.timeoutMinutes * 60_000) : null;
  child.on('exit', (code, signal) => {
    if (limit) clearTimeout(limit);
    resolve({ code: code ?? (signal ? 124 : 1), ms: Date.now() - started });
  });
  child.on('error', () => {
    if (limit) clearTimeout(limit);
    resolve({ code: 127, ms: Date.now() - started });
  });
});

const results = await executeJobs(jobs, runStep, (job, step, state) => {
  if (state === 'failed') console.log(`\n--- FAILED: ${idOf(job)} step ${step.index} "${step.name}"`);
  if (state === 'not-run') console.log(`\n--- not run (an earlier step failed): ${idOf(job)} step ${step.index} "${step.name}"`);
  if (state === 'not-here') console.log(`\n=== ${heading(job)}\n=== step ${step.index}: ${step.name}\n${step.reason}`);
});

const summary = summarize(jobs, results);
console.log('\n=== Summary');
console.log(`${summary.passed} job run(s) passed, ${summary.failed.length} failed${summary.notRunHere.length ? `; ${summary.incomplete} with steps not run here (failed or not)` : ''}.`);
summary.failed.forEach((entry) => {
  const bad = entry.steps.find((one) => one.state === 'failed');
  console.log(`  FAILED ${heading(entry.job)}: step ${bad.step.index} "${bad.step.name}" (exit ${bad.code}). Again: node scripts/run-ci-plan-locally.mjs --base ${base} --only ${idOf(entry.job)}`);
});
if (summary.ciOnly.length) {
  console.log(`CI only, not run here (${summary.ciOnly.length}):`);
  summary.ciOnly.forEach(({ job, step }) => console.log(`  ${idOf(job)} "${step.name}": ${step.reason}`));
}
if (summary.notRunHere.length) {
  console.log(`NOT RUN HERE (${summary.notRunHere.length}), counted as not run, never as passed:`);
  summary.notRunHere.forEach(({ job, step }) => console.log(`  ${idOf(job)} "${step.name}": ${step.reason}`));
  if (!flag('--allow-not-run')) console.log('Exit 1: GitHub runs these and this run did not. Run them as each line says, or pass --allow-not-run.');
}
// A failure is red whatever --allow-not-run says: the flag excuses only the steps not run here.
await finish(summary.failed.length || (summary.notRunHere.length && !flag('--allow-not-run')) ? 1 : 0);
