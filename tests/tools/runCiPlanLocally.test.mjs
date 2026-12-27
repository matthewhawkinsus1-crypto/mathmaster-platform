// scripts/run-ci-plan-locally.mjs: the plan CI makes for a change, read from the
// workflow files and run on this machine. What each part has to keep true:
//   - the YAML reader reads every workflow in the repository, and finds in each
//     the jobs and the `run:` steps that a second, plain-text count finds;
//   - an `if:` is decided as GitHub decides it (the cases below), and one it
//     cannot decide is never a step that runs;
//   - a step that needs a secret, a deploy or CI's own context is listed and not run;
//   - a job's steps run while the earlier ones passed, except the ones whose `if:`
//     says otherwise, and a failed job does not stop the next;
//   - the command takes its jobs from ciAreas.mjs's plan and runs only what the
//     workflow says.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseYaml, YamlError } from '../../scripts/lib/ciLocalYaml.mjs';
import { Unresolvable, decide, evaluate, expandMatrix, interpolate, planWorkflow, readWorkflow } from '../../scripts/lib/ciLocalPlan.mjs';
import { executeJobs, summarize } from '../../scripts/lib/ciLocalRun.mjs';
import { jobsOf } from '../platform/helpers/ciWorkflows.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const workflowsDir = path.join(root, '.github', 'workflows');
const script = path.join(root, 'scripts', 'run-ci-plan-locally.mjs');
const workflowFiles = readdirSync(workflowsDir).filter((name) => name.endsWith('.yml')).sort();

/* --- the YAML reader ----------------------------------------------------------------------- */

test('the YAML reader: mappings, sequences, `- key: value` items, scalars and flow collections', () => {
  const doc = parseYaml([
    'name: A # a comment',
    'on:',
    '  workflow_call:',
    '    inputs:',
    '      only:',
    '        type: string',
    '        default: ""',
    'env:',
    '  FLAG: "yes # kept"',
    '  QUOTE: \'it\'\'s\'',
    'jobs:',
    '  one:',
    '    strategy:',
    '      matrix:',
    '        shard: [1, 2, 3]',
    '        kind:',
    '          - { name: solves, only: "a,b" }',
    '          - { name: misses, only: "c" }',
    '    steps:',
    '      - uses: actions/checkout@v6',
    '      - name: Run it',
    '        if: ${{ !cancelled() }}',
    '        run: npm test -- --shard=${{ matrix.shard }}/3 # trailing comment',
    '      - run: |',
    '          echo one',
    '          # a shell comment stays',
    '          echo two',
    '',
    '      - with: { browser: "true" }',
  ].join('\n'));
  assert.equal(doc.name, 'A');
  assert.equal(doc.on.workflow_call.inputs.only.default, '');
  assert.equal(doc.env.FLAG, 'yes # kept');
  assert.equal(doc.env.QUOTE, "it's");
  assert.deepEqual(doc.jobs.one.strategy.matrix.shard, [1, 2, 3]);
  assert.deepEqual(doc.jobs.one.strategy.matrix.kind, [{ name: 'solves', only: 'a,b' }, { name: 'misses', only: 'c' }]);
  const steps = doc.jobs.one.steps;
  assert.equal(steps.length, 4);
  assert.equal(steps[1].if, '${{ !cancelled() }}', 'an expression stays text');
  assert.equal(steps[1].run, 'npm test -- --shard=${{ matrix.shard }}/3', 'a trailing comment is not part of the command');
  assert.equal(steps[2].run, 'echo one\n# a shell comment stays\necho two\n', 'a block scalar keeps its lines, comments included');
  assert.deepEqual(steps[3].with, { browser: 'true' });
});

test('the YAML reader: block scalars chomp as their header says, and a folded one joins its lines', () => {
  const doc = parseYaml('a: |-\n  x\n  y\nb: |\n  x\n\nc: >-\n  one\n  two\n\n  three\nd: after\n');
  assert.equal(doc.a, 'x\ny');
  assert.equal(doc.b, 'x\n');
  assert.equal(doc.c, 'one two\nthree');
  assert.equal(doc.d, 'after');
});

test('the YAML reader refuses what it does not understand, and names the line', () => {
  assert.throws(() => parseYaml('a: [1,\n  2]\n'), YamlError);
  assert.throws(() => parseYaml('a: b\nnot a pair\n'), (error) => error instanceof YamlError && /line 2/.test(error.message));
  assert.throws(() => parseYaml('a: "unterminated\n'), YamlError);
});

test('every workflow and the setup action are read, with the jobs and `run:` steps a plain-text count finds', () => {
  const files = [...workflowFiles.map((name) => path.join(workflowsDir, name)), path.join(root, '.github', 'actions', 'setup', 'action.yml')];
  assert.ok(files.length >= 20, 'the workflows are found');
  files.forEach((file) => {
    const source = readFileSync(file, 'utf8');
    const doc = parseYaml(source);
    const expectedRuns = (source.match(/^ +(?:- )?run:/gm) || []).length;
    if (file.endsWith('action.yml')) {
      assert.equal(doc.runs.steps.filter((step) => typeof step.run === 'string').length, expectedRuns, `${file}: its run steps`);
      return;
    }
    const jobs = Object.values(doc.jobs);
    assert.equal(jobs.length, Object.keys(jobsOf(source)).length, `${file}: its jobs, against ciWorkflows.mjs's count`);
    assert.equal(jobs.flatMap((job) => job.steps || []).filter((step) => typeof step.run === 'string').length, expectedRuns, `${file}: its run steps`);
  });
});

/* --- expressions ---------------------------------------------------------------------------- */

test('expressions are decided as GitHub decides them', () => {
  const context = { github: { event_name: 'pull_request' }, inputs: { only: 'a,switch-ledger', tier: '' }, matrix: { device: 'chromebook', shard: { name: 'solves', only: 'x' } } };
  assert.equal(evaluate("github.event_name == 'pull_request'", context), true);
  assert.equal(evaluate("github.event_name == 'PULL_REQUEST'", context), true, 'comparison ignores case');
  assert.equal(evaluate("github.event_name != 'push'", context), true);
  assert.equal(evaluate("contains(format(',{0},', inputs.only), ',switch-ledger,')", context), true);
  assert.equal(evaluate("contains(format(',{0},', inputs.only), ',ledger,')", context), false, 'a name is matched whole');
  assert.equal(evaluate('!inputs.only || contains(inputs.only, "a")'.replace('"a"', "'a'"), context), true);
  assert.equal(evaluate('!inputs.tier', context), true, 'the empty string is false');
  assert.equal(evaluate("inputs.tier || 'release'", context), 'release', '|| gives the first true operand, not a boolean');
  assert.equal(evaluate("github.event_name != 'pull_request' && 'x' || 'y'", context), 'y');
  assert.equal(evaluate("matrix.device == 'chromebook'", context), true);
  assert.equal(evaluate('matrix.shard.name', context), 'solves');
  assert.deepEqual(evaluate(`fromJSON(github.event_name != 'pull_request' && '["a","b"]' || '["a"]')`, context), ['a']);
  assert.equal(evaluate('(1 == 1) && !(2 == 3)', context), true);
});

test('an `if:` is decided for a step that has not failed and for one after a failure', () => {
  const context = { github: { event_name: 'pull_request' } };
  assert.equal(decide(undefined, context, { failed: false }), true, 'no `if:` is success()');
  assert.equal(decide(undefined, context, { failed: true }), false);
  assert.equal(decide('${{ !cancelled() }}', context, { failed: true }), true);
  assert.equal(decide('always()', context, { failed: true }), true);
  assert.equal(decide('${{ failure() }}', context, { failed: false }), false);
  assert.equal(decide('${{ failure() }}', context, { failed: true }), true);
  assert.equal(decide(false, context), false);
  assert.equal(decide("github.event_name == 'schedule'", context), false);
});

test('what only CI knows is Unresolvable, never an empty string', () => {
  const context = { github: { event_name: 'pull_request' }, inputs: {} };
  ['steps.areas.outputs.areas', 'secrets.TOKEN', 'vars.SLOTS', 'needs.changes.outputs.plan', 'github.repository', 'inputs.seed'].forEach((name) => {
    assert.throws(() => evaluate(name, context), Unresolvable, name);
  });
  assert.throws(() => evaluate('hashFiles("x")', context), Unresolvable);
  assert.throws(() => interpolate('run ${{ secrets.TOKEN }}', context), Unresolvable);
  assert.equal(interpolate('shard ${{ matrix.n }}/4', { matrix: { n: 2 } }), 'shard 2/4');
});

test('a matrix is the product of its axes; an axis may be a list, a list of maps or an expression', () => {
  assert.deepEqual(expandMatrix({ shard: [1, 2] }, {}), [{ shard: 1 }, { shard: 2 }]);
  assert.equal(expandMatrix({ viewport: ['a', 'b'], shard: [1, 2, 3] }, {}).length, 6);
  assert.deepEqual(expandMatrix({ shard: [{ name: 'x', only: 'y' }] }, {}), [{ shard: { name: 'x', only: 'y' } }]);
  assert.deepEqual(expandMatrix({ shard: "${{ fromJSON('[\"a\",\"b\"]') }}" }, {}), [{ shard: 'a' }, { shard: 'b' }]);
  assert.deepEqual(expandMatrix(undefined, {}), [{}]);
  assert.throws(() => expandMatrix({ include: [{ a: 1 }] }, {}), Unresolvable);
});

/* --- planning a workflow ------------------------------------------------------------------- */

const SYNTHETIC = `
name: Synthetic
env:
  WORKFLOW_ENV: from-workflow
on:
  workflow_call:
    inputs:
      only:
        type: string
        default: ""
jobs:
  checks:
    if: \${{ !inputs.only || contains(format(',{0},', inputs.only), ',checks,') }}
    name: Checks (\${{ matrix.shard }}/2)
    timeout-minutes: 7
    strategy:
      matrix:
        shard: [1, 2]
    steps:
      - uses: actions/checkout@v6
      - uses: ./.github/actions/setup
      - run: echo first-\${{ matrix.shard }}
        env:
          STEP_ENV: \${{ matrix.shard }}
      - name: Only at night
        if: \${{ !cancelled() && (github.event_name == 'schedule' || github.event_name == 'workflow_dispatch') }}
        run: echo night
      - name: Evidence
        if: always()
        uses: actions/upload-artifact@v4
      - name: With a token
        run: echo "$T"
        env:
          T: \${{ secrets.TOKEN }}
      - name: Deploys
        run: npx firebase deploy --only hosting
      - name: Needs the run
        run: echo \${{ steps.areas.outputs.areas }}
      - name: Other action
        uses: some/other@v1
      - name: After a failure
        if: \${{ !cancelled() }}
        run: echo after
  other:
    if: \${{ !inputs.only || contains(format(',{0},', inputs.only), ',other,') }}
    name: Other
    steps:
      - run: echo other
  at-night:
    if: github.event_name == 'schedule'
    steps:
      - run: echo never
`;

test('a workflow is planned as CI plans it: jobs by their own `if:` and `only`, matrix expanded, every step sorted', () => {
  const workflow = readWorkflow(SYNTHETIC, 'synthetic');
  const all = planWorkflow(workflow, { event: 'pull_request', only: '' });
  assert.deepEqual(all.map((job) => job.name), ['Checks (1/2)', 'Checks (2/2)', 'Other'], 'the schedule-only job is not planned, the matrix is two runs');
  assert.deepEqual(planWorkflow(workflow, { only: 'other' }).map((job) => job.job), ['other'], '`only` names the jobs');
  const steps = Object.fromEntries(all[1].steps.map((step) => [step.index, step]));
  assert.equal(steps[1].kind, 'setup');
  assert.equal(steps[2].kind, 'setup');
  assert.equal(steps[3].kind, 'run');
  assert.equal(steps[3].command, 'echo first-2', 'the matrix is filled in');
  assert.equal(steps[3].env.STEP_ENV, '2');
  assert.equal(steps[3].env.WORKFLOW_ENV, 'from-workflow');
  assert.equal(steps[3].timeoutMinutes, 7);
  assert.equal(steps[4].kind, 'skip', 'a nightly-only step is not run on a pull request');
  assert.match(steps[4].reason, /pull request/);
  assert.equal(steps[5].kind, 'skip', 'an artifact upload keeps evidence only');
  assert.equal(steps[6].kind, 'ci-only', 'a secret');
  assert.equal(steps[7].kind, 'ci-only', 'a deploy');
  assert.equal(steps[8].kind, 'ci-only', 'the run\'s own context');
  assert.equal(steps[9].kind, 'ci-only', 'an action only CI can run');
  assert.equal(steps[10].kind, 'run');
  assert.equal(steps[10].runsAfterFailure, true, '`!cancelled()` still runs after a failed step');
  assert.equal(steps[3].runsAfterFailure, false, 'a plain step does not');
});

test('the same workflow on a nightly run would run the nightly step and the nightly job', () => {
  const planned = planWorkflow(readWorkflow(SYNTHETIC, 'synthetic'), { event: 'schedule', only: '' });
  assert.ok(planned.some((job) => job.job === 'at-night'));
  assert.equal(planned[0].steps.find((step) => step.name === 'Only at night').kind, 'run');
});

/* --- running ------------------------------------------------------------------------------- */

test('a job\'s steps run while the earlier ones passed, except those that say otherwise; a failed job does not stop the next', async () => {
  const workflow = readWorkflow(SYNTHETIC, 'synthetic');
  const jobs = planWorkflow(workflow, { only: '' });
  const ran = [];
  const results = await executeJobs(jobs, async (step, job) => {
    ran.push(`${job.name}: ${step.command}`);
    return { code: job.name === 'Checks (1/2)' && step.command === 'echo first-1' ? 3 : 0, ms: 1 };
  });
  assert.deepEqual(ran, ['Checks (1/2): echo first-1', 'Checks (1/2): echo after', 'Checks (2/2): echo first-2', 'Checks (2/2): echo after', 'Other: echo other'],
    'after the failure only the `!cancelled()` step runs, and the next job still runs');
  assert.deepEqual(results.map((entry) => entry.result), ['failed', 'passed', 'passed']);
  const summary = summarize(jobs, results);
  assert.equal(summary.failed.length, 1);
  assert.ok(summary.ciOnly.length >= 2, 'the CI-only steps are reported');
});

/* --- the command --------------------------------------------------------------------------- */

const withWorkflows = (files, body) => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'run-ci-plan-'));
  try {
    Object.entries(files).forEach(([name, text]) => writeFileSync(path.join(dir, name), text));
    return body(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};
const cli = (dir, ...args) => spawnSync(process.execPath, [script, '--workflows-dir', dir, ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: '' } });

// A documents-only change reaches the suite's light jobs and nothing else, so one workflow file is all the plan calls.
const SUITE = (extra = '') => `name: Suite
on:
  workflow_call:
    inputs:
      only: { type: string, default: "" }
jobs:
  platform-tests:
    if: \${{ !inputs.only || contains(format(',{0},', inputs.only), ',platform-tests,') }}
    steps:
      - run: echo PLATFORM-RAN
  live-challenge-finish:
    if: \${{ !inputs.only || contains(format(',{0},', inputs.only), ',live-challenge-finish,') }}
    steps:
      - run: echo LIVE-RAN
  audits-and-builds:
    if: \${{ !inputs.only || contains(format(',{0},', inputs.only), ',audits-and-builds,') }}
    steps:
      - run: echo TOOLS-RAN
      - name: Evidence
        if: always()
        uses: actions/upload-artifact@v4
${extra}
  switch-ledger:
    if: \${{ (!inputs.only || contains(format(',{0},', inputs.only), ',switch-ledger,')) && (github.event_name == 'pull_request' || github.event_name == 'push') }}
    steps:
      - run: echo LEDGER-RAN
`;

test('--list prints the plan and runs nothing', () => withWorkflows({ 'full-platform-suite.yml': SUITE() }, (dir) => {
  const result = cli(dir, '--changed-files', 'docs/notes.md', '--list');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /1 file\(s\) given/);
  assert.match(result.stdout, /full-platform-suite \(only platform-tests,live-challenge-finish,audits-and-builds,switch-ledger\)/, 'the plan is ciAreas.mjs\'s: a documents-only change');
  assert.match(result.stdout, /full-platform-suite\/audits-and-builds/);
  assert.match(result.stdout, /run +Evidence|skip +Evidence/);
  assert.ok(!result.stdout.split('\n').includes('PLATFORM-RAN') && !result.stdout.includes('=== '), 'nothing was run');
}));

test('the command runs each planned step in order, streams its output, and exits 0 when all pass', () => withWorkflows({ 'full-platform-suite.yml': SUITE() }, (dir) => {
  const result = cli(dir, '--changed-files', 'docs/notes.md');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  ['PLATFORM-RAN', 'LIVE-RAN', 'TOOLS-RAN', 'LEDGER-RAN'].forEach((marker) => assert.match(result.stdout, new RegExp(`^${marker}$`, 'm')));
  assert.match(result.stdout, /4 job run\(s\) passed, 0 failed/);
}));

test('--only runs one job; --fast runs the tools job and the switch ledger; a job CI would not run is refused', () => withWorkflows({ 'full-platform-suite.yml': SUITE() }, (dir) => {
  const only = cli(dir, '--changed-files', 'docs/notes.md', '--only', 'audits-and-builds');
  assert.equal(only.status, 0, only.stderr);
  assert.match(only.stdout, /^TOOLS-RAN$/m);
  assert.doesNotMatch(only.stdout, /^(PLATFORM|LIVE|LEDGER)-RAN$/m);
  const fast = cli(dir, '--changed-files', 'docs/notes.md', '--fast');
  assert.equal(fast.status, 0, fast.stderr);
  assert.match(fast.stdout, /^TOOLS-RAN$/m);
  assert.match(fast.stdout, /^LEDGER-RAN$/m);
  assert.doesNotMatch(fast.stdout, /^(PLATFORM|LIVE)-RAN$/m);
  const none = cli(dir, '--changed-files', 'docs/notes.md', '--only', 'theme-certification');
  assert.equal(none.status, 2);
  assert.match(none.stderr, /CI would not run theme-certification/);
}));

test('a failing step fails the run, names the job and how to run it again, and the next job still runs', () => withWorkflows({
  'full-platform-suite.yml': SUITE().replace('echo TOOLS-RAN', 'echo TOOLS-RAN; exit 3'),
}, (dir) => {
  const result = cli(dir, '--changed-files', 'docs/notes.md');
  assert.equal(result.status, 1);
  assert.match(result.stdout, /FAILED: full-platform-suite\/audits-and-builds step 1/);
  assert.match(result.stdout, /\(exit 3\)\. Again: node scripts\/run-ci-plan-locally\.mjs --base origin\/main --only full-platform-suite\/audits-and-builds/);
  assert.match(result.stdout, /^LEDGER-RAN$/m, 'a later job ran');
}));

test('a secret, a deploy and a step that needs the run\'s own context are listed as CI only and never run', () => withWorkflows({
  'full-platform-suite.yml': SUITE(`      - name: Token
        run: echo SECRET-RAN "$T"
        env:
          T: \${{ secrets.TOKEN }}
      - name: Deploy
        run: echo DEPLOY-RAN; npx firebase deploy --only hosting
      - name: Context
        run: echo CONTEXT-RAN \${{ steps.areas.outputs.areas }}
      - name: Elsewhere
        uses: some/other-action@v1`),
}, (dir) => {
  const result = cli(dir, '--changed-files', 'docs/notes.md', '--only', 'audits-and-builds');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.doesNotMatch(result.stdout, /^(SECRET|DEPLOY|CONTEXT)-RAN/m);
  assert.match(result.stdout, /CI only, not run here \(4\)/);
  assert.match(result.stdout, /"Token": it uses a secret/);
  assert.match(result.stdout, /"Deploy": it deploys/);
  assert.match(result.stdout, /"Context": it needs CI's own context/);
}));

test('a workflow the plan calls that is not in the directory stops the command, naming it', () => withWorkflows({ 'full-platform-suite.yml': SUITE() }, (dir) => {
  const result = cli(dir, '--changed-files', 'src/App.jsx', '--list');
  assert.equal(result.status, 2);
  assert.match(result.stderr, /The plan calls .+\.yml and there is no such file/);
}));

test('an unknown option is refused, not ignored', () => withWorkflows({ 'full-platform-suite.yml': SUITE() }, (dir) => {
  const result = cli(dir, '--changed-files', 'docs/notes.md', '--fastt');
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Unknown option --fastt/);
}));

test('on the repository\'s own workflows: --fast is the tools job and the ledger, and every `run:` step of the plan is one of the four kinds', () => {
  const list = spawnSync(process.execPath, [script, '--changed-files', 'docs/notes.md', '--fast', '--list'], { cwd: root, encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: '' } });
  assert.equal(list.status, 0, list.stderr);
  const headings = list.stdout.split('\n').filter((line) => /^full-platform-suite\//.test(line));
  assert.deepEqual(headings.map((line) => line.split('  ')[0]), ['full-platform-suite/audits-and-builds', 'full-platform-suite/switch-ledger']);
  const everything = spawnSync(process.execPath, [script, '--changed-files', 'src/App.jsx', '--full-ci', '--list'], { cwd: root, encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: '' } });
  assert.equal(everything.status, 0, everything.stderr);
  const stepLines = everything.stdout.split('\n').filter((line) => /^ +\d+ (run|setup|skip|CI only) /.test(line));
  assert.ok(stepLines.length > 300, `the whole plan lists its steps (${stepLines.length})`);
  assert.doesNotMatch(everything.stdout, /undefined|\[object Object\]/, 'nothing is half-filled');
  // The whole plan, with every workflow: none of today's workflows has a step that needs a secret or a deploy, so CI-only steps are rare and each has its reason.
  everything.stdout.split('\n').filter((line) => /^ +\d+ CI only /.test(line)).forEach((line) => assert.match(line, /\(.+\)$/, 'a reason'));
});

/* --- what the audit of the runner found ---------------------------------------------------- */

const planOf = (yamlText) => planWorkflow(readWorkflow(yamlText, 'w'), { event: 'pull_request' });
const WORKFLOW_OF = (jobExtra, stepsText, top = '') => `name: W
${top}on:
  workflow_call:
    inputs:
      only: { type: string, default: "" }
jobs:
  one:
${jobExtra}    steps:
${stepsText}
`;

test('a piped --list is never cut short: a reader that starts late still gets the whole output, every time', async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'run-ci-drain-'));
  try {
    const file = path.join(dir, 'whole.txt');
    // A file is written whole; it is the reference for what a pipe must carry.
    const wholeRun = spawnSync('sh', ['-c', `node "${script}" --changed-files src/App.jsx --full-ci --list > "${file}"`], { cwd: root, env: { ...process.env, NODE_OPTIONS: '' } });
    assert.equal(wholeRun.status, 0);
    const whole = readFileSync(file, 'utf8');
    assert.ok(whole.length > 70_000, 'the plan is larger than a pipe holds (64 KB), so the writer has to wait for the reader');
    const lastLine = whole.trimEnd().split('\n').pop();
    for (let time = 0; time < 4; time += 1) {
      // A reader that waits before it reads: the pipe fills and the writer must wait for it before it exits.
      const slow = path.join(dir, `slow-${time}.txt`);
      const run = spawnSync('sh', ['-c', `node "${script}" --changed-files src/App.jsx --full-ci --list | { sleep 0.4; cat; } > "${slow}"`], { cwd: root, env: { ...process.env, NODE_OPTIONS: '' } });
      assert.equal(run.status, 0);
      const piped = readFileSync(slow, 'utf8');
      assert.equal(piped.length, whole.length, `run ${time}: the pipe carried all of it`);
      assert.ok(piped.trimEnd().endsWith(lastLine), `run ${time}: the last job's last line arrived`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a run\'s summary is the last thing printed and arrives through a pipe', () => withWorkflows({
  'full-platform-suite.yml': SUITE('      - run: head -c 300000 /dev/zero | tr "\\\\0" "x"; echo; exit 0'),
}, (dir) => {
  const result = cli(dir, '--changed-files', 'docs/notes.md', '--only', 'audits-and-builds');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout.trimEnd().split('\n').pop(), /CI only, not run here|job run\(s\) passed/, 'the summary is whole');
}));

test('every gh command that writes (api, pr, run, workflow, release) is CI only, and a gh step is never run here', () => {
  ['gh api repos/x/y -X POST', 'gh pr merge 1', 'gh run rerun 1', 'gh workflow run x.yml', 'gh release create v1'].forEach((command) => {
    const [job] = planOf(WORKFLOW_OF('', `      - run: ${command}`));
    assert.equal(job.steps[0].kind, 'ci-only', command);
    assert.match(job.steps[0].reason, /deploys or writes/, command);
  });
  const [harmless] = planOf(WORKFLOW_OF('', '      - run: echo gh is a word here'));
  assert.equal(harmless.steps[0].kind, 'run');
});

test('a function the reader does not know is never answered with an empty text: the step is CI only', () => {
  assert.throws(() => evaluate("nosuchfunction('a')", {}), Unresolvable);
  assert.throws(() => evaluate("format('{0}', nosuchfunction())", {}), Unresolvable);
  const [job] = planOf(WORKFLOW_OF('', '      - name: Odd\n        if: ${{ nosuchfunction() }}\n        run: echo ODD'));
  assert.equal(job.steps[0].kind, 'ci-only');
  assert.match(job.steps[0].reason, /does not know/);
});

test('the YAML reader refuses text it cannot place, with its line, instead of keeping it', () => {
  assert.throws(() => parseYaml('a:\n  b: 1\n c: 2\n'), (error) => error instanceof YamlError && /could not place/.test(error.message) && /line 3/.test(error.message));
  assert.throws(() => parseYaml('a: 1\n- b\n'), YamlError);
});

test('working-directory on a step and `defaults:` on a workflow or a job are refused by name, as include and exclude are', () => {
  const [stepJob] = planOf(WORKFLOW_OF('', '      - run: echo A\n        working-directory: functions'));
  assert.equal(stepJob.steps[0].kind, 'ci-only');
  assert.match(stepJob.steps[0].reason, /working-directory functions/);
  const [jobDefaults] = planOf(WORKFLOW_OF('    defaults:\n      run:\n        working-directory: functions\n', '      - run: echo B'));
  assert.deepEqual(jobDefaults.steps, []);
  assert.match(jobDefaults.ciOnly, /`defaults:` block/);
  const [workflowDefaults] = planOf(WORKFLOW_OF('', '      - run: echo C', 'defaults:\n  run:\n    shell: bash\n'));
  assert.match(workflowDefaults.ciOnly, /`defaults:` block/);
  const [plain] = planOf(WORKFLOW_OF('', '      - run: echo D'));
  assert.equal(plain.steps[0].kind, 'run');
});

// THE STEPS THE GUARD WOULD REFUSE HERE (2026-12-19). This script installs the operator load guard, which follows it
// into every step it starts; GitHub's runner has none. A step that loads Google's client SDK from a file the guard
// judges in full (here, a test file run plainly) was refused here and passed in CI: `npm run test:rules`, the
// two-district rehearsal. Such a step is not started: NOT RUN HERE, with what to run instead, counted as not run,
// and the exit is 1 unless --allow-not-run. The guard is unchanged (tests/platform/operatorLoadGuard.test.mjs).
test('a step the guard would refuse here is not started: NOT RUN HERE, and exit 1 unless --allow-not-run', () => {
  const probe = path.join(root, 'tests', `runCiPlanProbe-${process.pid}.mjs`);
  writeFileSync(probe, "import 'firebase/app';\nconsole.log('PROBE LOADED');\n");
  try {
    const steps = `\n      - name: Load the client SDK from a test file run plainly\n        if: \${{ !cancelled() }}\n        run: node ${path.relative(root, probe)}\n      - run: echo AFTER-RAN`;
    withWorkflows({ 'full-platform-suite.yml': SUITE().replace('      - run: echo TOOLS-RAN', `      - run: echo TOOLS-RAN${steps}`) }, (dir) => {
      const line = `NOT RUN HERE (the operator load guard follows this runner into its children): run \`node ${path.relative(root, probe)}\` directly.`;
      const listed = cli(dir, '--changed-files', 'docs/notes.md', '--only', 'audits-and-builds', '--list');
      assert.equal(listed.status, 0, listed.stderr);
      assert.ok(listed.stdout.includes(line), `--list says so: ${listed.stdout}`);
      for (const [args, status] of [[[], 1], [['--allow-not-run'], 0]]) {
        const result = cli(dir, '--changed-files', 'docs/notes.md', '--only', 'audits-and-builds', ...args);
        const out = result.stdout + result.stderr;
        assert.equal(result.status, status, `${args.join(' ') || 'no flag'}: exit ${status}\n${out}`);
        assert.ok(result.stdout.includes(line), `${args.join(' ') || 'no flag'}: the line\n${out}`);
        assert.doesNotMatch(out, /PROBE LOADED|REFUSED/, 'the step was not started');
        assert.match(result.stdout, /^TOOLS-RAN$/m);
        assert.match(result.stdout, /^AFTER-RAN$/m, 'the steps after it run');
        assert.match(result.stdout, /0 job run\(s\) passed, 0 failed; 1 with steps not run here \(failed or not\)/, 'never counted as passed');
        assert.match(result.stdout, /NOT RUN HERE \(1\), counted as not run, never as passed/);
      }
    });
  } finally {
    rmSync(probe, { force: true });
  }
});

test('which steps the guard would refuse here: the real npm scripts, read through npm run and emulators:exec', async () => {
  const { guardRefusalOf, nodeProcessesOf, shellCommands, notRunHereLine } = await import('../../scripts/lib/ciGuardedSteps.mjs');
  const { scripts } = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
  const refused = (command) => guardRefusalOf(command, { scripts, repoRoot: root })?.file ?? null;
  // The two that were refused through this script and pass in CI.
  assert.equal(refused('npm run test:rules'), 'tests/firestore-rules.test.mjs');
  assert.equal(refused('npm run test:two-district-rehearsal:emulator'), 'tests/integration/twoDistrictRehearsal/twoDistrictRehearsal.rehearsal.mjs');
  // The four real-rules browser journeys load the callables' host at run time, which their static imports do not show.
  const host = 'tests/integration/callableBoundaries/callableHost.mjs';
  assert.match(readFileSync(path.join(root, 'tests/browser/realRules/realRulesSchool.mjs'), 'utf8'), /await import\('\.\.\/\.\.\/integration\/callableBoundaries\/callableHost\.mjs'\)/);
  const journeys = Object.keys(scripts).filter((name) => scripts[name].includes('tests/browser/realRules/'));
  assert.equal(journeys.length, 4);
  for (const name of journeys) assert.equal(refused(`npm run ${name}`), host, name);
  // Suites node --test runs as *.test.mjs (the guard's test mode), browser drivers, scripts that guard themselves.
  for (const command of ['npm run test:callable-isolation:emulator', 'npm run test:district-jobs:emulator', 'npm run test:challenge-finish',
    'node tests/browser/plotInteraction.mjs', 'npm run test:platform -- --test-shard=1/4', 'npm run lint', 'npm run ledger:switches', 'echo hi']) {
    assert.equal(refused(command), null, command);
  }
  // The reading: quotes, the command inside emulators:exec, a program's own arguments, node -e.
  assert.deepEqual(shellCommands(`a "b c" 'd' && e; f | g\nh # i`), [['a', 'b c', 'd'], ['e'], ['f'], ['g'], ['h']]);
  assert.deepEqual(nodeProcessesOf('firebase emulators:exec --only firestore --project p --config x.json "node --import ./s.mjs --test a.test.mjs && node b.mjs c.mjs"'),
    [{ files: ['a.test.mjs'], test: true, emulator: true }, { files: ['b.mjs'], test: false, emulator: true }]);
  assert.deepEqual(nodeProcessesOf('node -e "require(1)"'), []);
  assert.match(notRunHereLine('npm run test:rules'), /run `npm run test:rules` directly\.$/);
});

// --allow-not-run excuses the steps not run here, and nothing else: a step that fails in the same run is red, with or
// without it, and a job that both fails and holds a step not run here is counted in both (the audit, 2026-12-19).
test('a failed step is red with --allow-not-run too, and its job is counted as failed and as holding a step not run here', () => {
  const probe = path.join(root, 'tests', `runCiPlanProbe-${process.pid}-fail.mjs`);
  writeFileSync(probe, "import 'firebase/app';\nconsole.log('PROBE LOADED');\n");
  try {
    const steps = `\n      - name: Load the client SDK from a test file run plainly\n        if: \${{ !cancelled() }}\n        run: node ${path.relative(root, probe)}\n      - name: Fail\n        if: \${{ !cancelled() }}\n        run: exit 3`;
    withWorkflows({ 'full-platform-suite.yml': SUITE().replace('      - run: echo TOOLS-RAN', `      - run: echo TOOLS-RAN${steps}`) }, (dir) => {
      for (const args of [[], ['--allow-not-run']]) {
        const result = cli(dir, '--changed-files', 'docs/notes.md', '--only', 'audits-and-builds', ...args);
        const out = result.stdout + result.stderr;
        assert.equal(result.status, 1, `${args.join(' ') || 'no flag'}: a failure is red\n${out}`);
        assert.match(result.stdout, /^NOT RUN HERE \(the operator load guard follows this runner into its children\)/m, out);
        assert.doesNotMatch(out, /PROBE LOADED/, 'the step the guard would refuse was not started');
        assert.match(result.stdout, /--- FAILED: full-platform-suite\/audits-and-builds step \d+ "Fail"/, out);
        assert.match(result.stdout, /0 job run\(s\) passed, 1 failed; 1 with steps not run here \(failed or not\)/, `${args.join(' ') || 'no flag'}: counted in both\n${out}`);
      }
    });
  } finally {
    rmSync(probe, { force: true });
  }
});
