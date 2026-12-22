// THE RELEASE TOOL, RUN AS A PROGRAM, REFUSES THE RELEASE THAT TURNS claimRequired ON WITHOUT THE REPORT
// (scripts/release-firebase.mjs; the judging is scripts/lib/releaseReadinessGate.mjs, held in
// releaseReadinessGate.test.mjs). Those tests read the tool's text; these run it (audit four, 22 December 2026).
//
// How: a clone of this checkout in a temporary folder, with this checkout's scripts/ as they are on disk laid
// over it, and two commits made there: the switches file with claimRequired off, then on. The tool is started
// from the clone with --execute against a made-up project id, behind a preload that answers its two network
// questions (the site's build file, the functions' platformBuildInfo) and refuses every other address. No run
// gets past the tool's own question for the project id: the refusal comes before it, and the runs that are
// not refused answer it wrongly, so the tool stops with "not confirmed; nothing was deployed" before any gate or deploy.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { fileURLToPath } from 'node:url';

import { READINESS_REPORT_KIND, TENANCY_SOURCE_FILE, claimRequiredIn } from '../../scripts/lib/releaseReadinessGate.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const STUB = path.join(repoRoot, 'tests/platform/helpers/releaseToolNetworkStub.mjs');
const PROJECT = 'demo-release-gate';
const DISTRICT = resolveDistrictProfile().id;
const IDENTITY = { GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@example.test', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@example.test' };

let clone;
let scratch;
let OFF_COMMIT;
let ON_COMMIT;
let LATER_COMMIT;

const git = (...args) => {
  const result = spawnSync('git', args, { cwd: clone, encoding: 'utf8', env: { ...process.env, ...IDENTITY } });
  assert.equal(result.status, 0, `git ${args.join(' ')}: ${result.stderr}`);
  return result.stdout.trim();
};

before(() => {
  scratch = mkdtempSync(path.join(os.tmpdir(), 'release-tool-runs-'));
  clone = path.join(scratch, 'clone');
  // Only what the release tool loads is checked out: the tools, the functions it lists, and the root's files.
  const made = spawnSync('git', ['clone', '-q', '--shared', '--no-checkout', repoRoot, clone], { encoding: 'utf8' });
  assert.equal(made.status, 0, made.stderr);
  git('sparse-checkout', 'set', '--no-cone', '/*', '!/*/', '/scripts/', '/functions/', '/functions-path-admin/');
  git('checkout', '-q', '--detach', 'HEAD');
  // The tools as they are on disk here, so a change not yet committed is the one that runs.
  cpSync(path.join(repoRoot, 'scripts'), path.join(clone, 'scripts'), { recursive: true });
  for (const modules of ['node_modules', 'functions/node_modules', 'functions-path-admin/node_modules']) {
    if (existsSync(path.join(repoRoot, modules)) && !existsSync(path.join(clone, modules))) symlinkSync(path.join(repoRoot, modules), path.join(clone, modules));
  }
  const file = path.join(clone, TENANCY_SOURCE_FILE);
  const switchTo = (value) => {
    const source = readFileSync(file, 'utf8');
    const line = /^([ \t]*claimRequired:[ \t]*)(?:true|false)([ \t]*,)/m;
    assert.match(source, line);
    writeFileSync(file, source.replace(line, `$1${value}$2`));
    assert.equal(claimRequiredIn(readFileSync(file, 'utf8')), value);
  };
  const commit = (message) => {
    git('add', '-A', '--sparse', '--', 'scripts', TENANCY_SOURCE_FILE);
    git('commit', '-q', '--allow-empty', '-m', message);
    return git('rev-parse', 'HEAD');
  };
  switchTo(false);
  OFF_COMMIT = commit('claimRequired off, the tools as on disk');
  switchTo(true);
  ON_COMMIT = commit('claimRequired on');
  // A later change that is code, so the functions that load the file ship again.
  writeFileSync(file, `${readFileSync(file, 'utf8')}export const A_LATER_CHANGE = 1;\n`);
  LATER_COMMIT = commit('the switches file changed again, claimRequired still on');
});

after(() => {
  if (scratch) rmSync(scratch, { recursive: true, force: true });
});

const functionsAnswer = (gitSha, treeClean = true) => JSON.stringify({ status: 200, body: { result: { gitSha, treeClean } } });

/** One run of the release tool in the clone, at `head`. Returns what it printed, its exit code and the addresses it asked. */
const run = ({ head, args, functions = null, hosting = null, typed = 'not-the-project\n' }) => {
  git('checkout', '-q', '--detach', head);
  const log = path.join(scratch, `asked-${Math.random().toString(16).slice(2)}.log`);
  writeFileSync(log, '');
  const env = { ...process.env, RELEASE_TOOL_STUB_LOG: log, FIREBASE_PROJECT: '' };
  delete env.RELEASE_TOOL_STUB_FUNCTIONS;
  delete env.RELEASE_TOOL_STUB_HOSTING;
  if (functions) env.RELEASE_TOOL_STUB_FUNCTIONS = functions;
  if (hosting) env.RELEASE_TOOL_STUB_HOSTING = JSON.stringify({ gitSha: hosting });
  const ran = spawnSync(process.execPath, ['--import', STUB, 'scripts/release-firebase.mjs', '--project', PROJECT, ...args], { cwd: clone, encoding: 'utf8', env, input: typed, timeout: 240_000 });
  const asked = readFileSync(log, 'utf8').split('\n').filter(Boolean);
  return { status: ran.status, out: `${ran.stdout}\n${ran.stderr}`, asked, askedFunctions: asked.filter((url) => /platformBuildInfo/.test(url)).length };
};

const REFUSED = /release-firebase: this release turns claimRequired on, and it is refused: ([^\n]*)\. Nothing was deployed\./;
const NOT_CONFIRMED = /release-firebase: not confirmed; nothing was deployed\./;
const CONFIRM = `This deploys to PRODUCTION (${PROJECT}). Type the project id to continue:`;
const assertRefused = (ran, why) => {
  assert.match(ran.out, REFUSED, ran.out.slice(-1500));
  assert.match(ran.out.match(REFUSED)[1], why);
  assert.equal(ran.status, 2);
  assert.ok(!ran.out.includes(CONFIRM), 'refused before the project is confirmed');
  assert.ok(!/==\s*(Deploy|Gate|Step)|npx firebase deploy --only [a-z:,A-Za-z]+\s*\n\s*\$/.test(ran.out.split('Nothing was deployed.')[1] || ''), 'nothing runs after the refusal');
};
const assertNotAsked = (ran) => {
  assert.ok(!/readiness/i.test(ran.out), ran.out.slice(-1500));
  assert.ok(!/turns claimRequired on/.test(ran.out));
  assert.ok(ran.out.includes(CONFIRM), `the tool goes on to its usual question: ${ran.out.slice(-800)}`);
  assert.match(ran.out, NOT_CONFIRMED);
};

test('the site already names a commit with the switch on, the functions still run one with it off: asked, and refused without the report', () => {
  // Hosting was released alone from the checkout with the switch on (--only hosting is not asked, rightly).
  // The next release ships functions. Neither Hosting's commit nor --since may answer for the functions.
  for (const args of [['--only', 'functions', '--execute'], ['--since', 'HEAD', '--only', 'functions', '--execute'], ['--since', ON_COMMIT, '--execute']]) {
    const ran = run({ head: LATER_COMMIT, args, hosting: ON_COMMIT, functions: functionsAnswer(OFF_COMMIT) });
    assertRefused(ran, /^no readiness report was given$/);
    assert.match(ran.out, new RegExp(`the deployed functions run ${OFF_COMMIT.slice(0, 12)}, which does not have it on`));
    assert.equal(ran.askedFunctions, 1, 'the functions were asked their commit, once');
  }
});

test('the functions already run a commit with the switch on: not asked, whatever the site names', () => {
  for (const hosting of [ON_COMMIT, OFF_COMMIT]) {
    const ran = run({ head: LATER_COMMIT, args: ['--since', hosting, '--only', 'functions', '--execute'], hosting, functions: functionsAnswer(ON_COMMIT) });
    assertNotAsked(ran);
    assert.equal(ran.askedFunctions, 1);
  }
});

test('the commit the functions run is not known here: asked', () => {
  const unknown = [
    [null, /could not be read here/], // no answer at all
    [JSON.stringify({ status: 404, body: { error: { status: 'NOT_FOUND' } } }), /could not be read here/],
    [functionsAnswer(ON_COMMIT, false), /could not be read here/], // on, but deployed from a dirty tree
    [functionsAnswer(ON_COMMIT.slice(0, 12)), /could not be read here/], // not a whole commit id
    [functionsAnswer('f'.repeat(40)), /which this checkout does not have/],
  ];
  for (const [functions, why] of unknown) {
    const ran = run({ head: ON_COMMIT, args: ['--since', OFF_COMMIT, '--only', 'functions', '--execute'], hosting: OFF_COMMIT, functions });
    assertRefused(ran, /^no readiness report was given$/);
    assert.match(ran.out, why);
  }
});

test('the report decides: a good one is accepted and the tool goes on; a bad, stale, foreign or unreadable one is refused', () => {
  const report = (over = {}) => ({
    kind: READINESS_REPORT_KIND,
    district: DISTRICT,
    project: PROJECT,
    checkedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    ready: true,
    judgedWith: { claimRequired: true },
    lines: [21, 23, 24].map((number) => ({ number, topic: '', status: 'ready', why: '' })),
    ...over,
  });
  const withReport = (content) => {
    const file = path.join(scratch, `readiness-${Math.random().toString(16).slice(2)}.json`);
    writeFileSync(file, typeof content === 'string' ? content : JSON.stringify(content));
    return run({ head: ON_COMMIT, args: ['--since', OFF_COMMIT, '--only', 'functions', '--execute', '--readiness', file], hosting: OFF_COMMIT, functions: functionsAnswer(OFF_COMMIT) });
  };
  const good = withReport(report());
  assert.doesNotMatch(good.out, REFUSED);
  assert.match(good.out, new RegExp(`== Readiness report for "${DISTRICT}" accepted \\(`));
  assert.ok(good.out.indexOf('accepted (') < good.out.indexOf(CONFIRM), 'accepted, then the usual question');
  assert.match(good.out, NOT_CONFIRMED);

  assertRefused(withReport(report({ ready: false })), /the report says NOT READY/);
  assertRefused(withReport(report({ project: 'another-project' })), /another-project/);
  assertRefused(withReport(report({ district: 'tx-elsewhere' })), /tx-elsewhere/);
  assertRefused(withReport(report({ checkedAt: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString() })), /./);
  assertRefused(withReport(report({ judgedWith: { claimRequired: false } })), /claimRequired/);
  assertRefused(withReport(report({ lines: report().lines.map((line) => (line.number === 23 ? { ...line, status: 'not-ready' } : line)) })), /line 23/);
  assertRefused(withReport('not json'), /./);
  const missing = run({ head: ON_COMMIT, args: ['--since', OFF_COMMIT, '--only', 'functions', '--execute', '--readiness', path.join(scratch, 'no-such-file.json')], hosting: OFF_COMMIT, functions: functionsAnswer(OFF_COMMIT) });
  assertRefused(missing, /./);
});

test('the plan alone says the report will be asked for, and deploys nothing', () => {
  const ran = run({ head: ON_COMMIT, args: ['--since', OFF_COMMIT, '--only', 'functions'], hosting: OFF_COMMIT, functions: functionsAnswer(OFF_COMMIT) });
  assert.match(ran.out, /This release turns claimRequired on: [^\n]*\. --execute is refused without --readiness <file>, made by:\n\s+node scripts\/district-readiness\.mjs --district /);
  assert.match(ran.out, /Plan only\. Re-run with --execute to deploy\./);
  assert.equal(ran.status, 0);
});

test('a release that does not turn the switch on is the tool it was: nothing is asked of the operator, and the functions are not asked their commit', () => {
  const cases = [
    // The checkout has the switch off, whatever the functions and the site say.
    { head: OFF_COMMIT, args: ['--since', 'HEAD', '--only', 'functions', '--execute'], hosting: OFF_COMMIT, functions: functionsAnswer(OFF_COMMIT) },
    { head: OFF_COMMIT, args: ['--since', 'HEAD', '--only', 'functions', '--execute'], hosting: ON_COMMIT, functions: functionsAnswer(ON_COMMIT) },
    { head: OFF_COMMIT, args: ['--since', 'HEAD', '--only', 'functions', '--execute'], hosting: OFF_COMMIT, functions: null },
    // The checkout has it on and no function ships.
    { head: ON_COMMIT, args: ['--since', OFF_COMMIT, '--only', 'hosting', '--execute'], hosting: OFF_COMMIT, functions: functionsAnswer(OFF_COMMIT) },
  ];
  for (const each of cases) {
    const ran = run(each);
    assertNotAsked(ran);
    assert.equal(ran.askedFunctions, 0, 'the deployed functions are not asked before the project is confirmed');
    // A --readiness option handed to such a release is not read: a file that does not exist changes nothing.
    const withOption = run({ ...each, args: [...each.args, '--readiness', path.join(scratch, 'no-such-file.json')] });
    assertNotAsked(withOption);
  }
});
