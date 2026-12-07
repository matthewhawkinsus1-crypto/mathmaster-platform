#!/usr/bin/env node
// The "CI gate" job of .github/workflows/ci.yml: passes only when every
// workflow the run had to call passed, and nothing else ran or failed
// (scripts/lib/ciGate.mjs). NEEDS is the job's `toJSON(needs)`, PLAN the
// changed-areas job's plan, EVENT_NAME the workflow's own event.
import { appendFileSync } from 'node:fs';
import { gateVerdict } from './lib/ciGate.mjs';

let needs;
try {
  needs = JSON.parse(process.env.NEEDS || '');
} catch {
  console.error('NEEDS is not the JSON of the gate job\'s needs.');
  process.exit(1);
}

let plan = null;
try {
  plan = JSON.parse(process.env.PLAN || '');
} catch {
  plan = null;
}
const event = process.env.EVENT_NAME || '';

const { ok, rows, problems } = gateVerdict(needs, { event, plan });
if (plan?.tier === 'fast' && event === 'pull_request') {
  console.log('Draft pull request, fast tier: the browser workflows have not run. They run when it is marked ready for review.\n');
}
rows.forEach(({ job, result }) => console.log(`${result.padEnd(10)} ${job}`));
console.log(ok ? '\nCI gate: every workflow that had to run passed.' : `\nCI gate FAILED:\n${problems.map((line) => `  - ${line}`).join('\n')}`);

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
    `### CI gate: ${ok ? 'passed' : 'failed'}`,
    '',
    ...(plan?.tier === 'fast' && event === 'pull_request'
      ? ['**Draft pull request, fast tier.** The browser workflows have not run; they run when it is marked ready for review (docs/ci.md).', '']
      : []),
    '| Job | Result |',
    '| --- | --- |',
    ...rows.map(({ job, result }) => `| ${job} | ${result} |`),
    '',
    ...(ok ? [] : ['Failed because:', ...problems.map((line) => `- ${line}`), '']),
  ].join('\n'));
}
process.exit(ok ? 0 : 1);
