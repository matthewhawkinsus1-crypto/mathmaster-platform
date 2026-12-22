// The release that turns claimRequired on is refused without the district's readiness report
// (scripts/lib/releaseReadinessGate.mjs, called by scripts/release-firebase.mjs before its first deploy).
// Every condition is held here: no report, not a report, another project, another district, stale, dated
// ahead, not judged with claimRequired on, NOT READY, and each of lines 21, 23 and 24 missing or not in order.
// And the other half: a release that does not turn the switch on is asked for nothing.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  READINESS_MAX_AGE_MS, READINESS_MAX_AHEAD_MS, READINESS_REPORT_KIND, REQUIRED_LINES, TENANCY_SOURCE_FILE,
  claimRequiredIn, functionsCommitFrom, readinessCommandFor, readinessInQuestion, readinessNeededForRelease, readinessProblemsForRelease,
} from '../../scripts/lib/releaseReadinessGate.mjs';
import { READINESS, READINESS_REPORT_KIND as THE_REPORTS_OWN_KIND } from '../../scripts/lib/districtReadiness.mjs';
import { DISTRICT_TENANCY } from '../../functions/shared/districtTenancy.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const NOW = new Date('2027-01-12T15:00:00.000Z');
const ON = 'export const DISTRICT_TENANCY = Object.freeze({\n  stampNewWrites: true,\n  claimRequired: true,\n});\n';
const OFF = ON.replace('claimRequired: true', 'claimRequired: false');
const goodReport = (over = {}) => ({
  kind: READINESS_REPORT_KIND,
  district: 'tx-desoto',
  project: 'demo-release',
  checkedAt: '2027-01-12T09:00:00.000Z',
  ready: true,
  judgedWith: { claimRequired: true },
  lines: [
    { number: 5, topic: 'switches', status: 'noted', why: '' },
    { number: 21, topic: 'the pair', status: 'ready', why: '' },
    { number: 23, topic: 'the root administrator', status: 'ready', why: '' },
    { number: 24, topic: 'every staff account', status: 'ready', why: '' },
  ],
  ...over,
});
const problems = (report) => readinessProblemsForRelease({ report, project: 'demo-release', district: 'tx-desoto', now: NOW });
const withLine = (number, change) => goodReport({ lines: goodReport().lines.flatMap((entry) => (entry.number === number ? change(entry) : [entry])) });

test('the switch is read from the switches file as each commit has it', () => {
  assert.equal(claimRequiredIn(ON), true);
  assert.equal(claimRequiredIn(OFF), false);
  assert.equal(claimRequiredIn(null), null, 'a commit with no such file does not say');
  assert.equal(claimRequiredIn('export const X = 1;\n'), null);
  assert.equal(claimRequiredIn(`${ON}\n  claimRequired: false,\n`), null, 'said twice is not said');
  assert.equal(claimRequiredIn('// claimRequired: true,\n'), null, 'a comment is not the switch');
  // This checkout's own file reads as the running switch does: the reader and the code cannot part ways.
  assert.equal(claimRequiredIn(readFileSync(TENANCY_SOURCE_FILE, 'utf8')), DISTRICT_TENANCY.claimRequired);
});

test('only the release that turns claimRequired on is asked for the report', () => {
  const needed = (headSource, functionsSource, shipsFunctions = true) => readinessNeededForRelease({ headSource, functionsSource, shipsFunctions });
  assert.equal(needed(ON, OFF), true, 'off before, on now, functions ship');
  assert.equal(needed(ON, null), true, 'functions whose commit does not say, or is not known, are read as off');
  assert.equal(needed(ON, 'no switches here'), true);
  assert.equal(needed(ON, ON), false, 'already on in the commit the functions run: every later release is as before');
  assert.equal(needed(ON, OFF, false), false, 'no function ships, so the switch does not');
  // With claimRequired off in the checkout, nothing is asked, whatever the base and whatever ships.
  for (const base of [ON, OFF, null, 'x']) {
    for (const ships of [true, false]) assert.equal(needed(OFF, base, ships), false);
  }
  assert.equal(needed(null, OFF), false, 'a checkout with no such switch has none to turn on');
  // The question arises (and the deployed functions are asked their commit) only for a checkout with the
  // switch on that ships functions.
  const inQuestion = (headSource, shipsFunctions) => readinessInQuestion({ headSource, shipsFunctions });
  assert.equal(inQuestion(ON, true), true);
  for (const [head, ships] of [[ON, false], [OFF, true], [OFF, false], [null, true], ['x', true], [ON, undefined], [ON, 'yes']]) assert.equal(inQuestion(head, ships), false);
});

test('the commit the functions run is taken only from a whole, clean answer; anything else is unknown, and unknown is asked', () => {
  const SHA = 'a'.repeat(40);
  const answer = (result, over = {}) => ({ reachable: true, status: 200, body: { result }, ...over });
  assert.equal(functionsCommitFrom(answer({ gitSha: SHA, treeClean: true })), SHA);
  assert.equal(functionsCommitFrom(answer({ gitSha: ` ${SHA.toUpperCase()}\n`, treeClean: true })), SHA);
  for (const unknown of [
    null, undefined, {},
    answer({ gitSha: SHA, treeClean: true }, { reachable: false }),
    answer({ gitSha: SHA, treeClean: true }, { status: 404 }),
    answer({ gitSha: SHA, treeClean: true }, { status: 500 }),
    answer({ gitSha: SHA, treeClean: true }, { status: null }),
    answer({ gitSha: SHA, treeClean: false }), // deployed from a dirty tree: its commit does not say what runs
    answer({ gitSha: SHA }),
    answer({ gitSha: SHA.slice(0, 12), treeClean: true }),
    answer({ gitSha: 'unknown', treeClean: true }),
    answer({ treeClean: true }),
    answer(null), answer('text'),
    { reachable: true, status: 200, body: null },
  ]) assert.equal(functionsCommitFrom(unknown), null, JSON.stringify(unknown));
  // Unknown reaches the question as no source at all, and is asked.
  assert.equal(readinessNeededForRelease({ headSource: ON, functionsSource: null, shipsFunctions: true }), true);
});

test('a checkout several commits past the commit the functions run: asked when the switch went on anywhere in between, read by git as the tool reads it', (t) => {
  // A history of six commits. The switch goes on in the fourth; other files change before and after it.
  const repo = mkdtempSync(path.join(os.tmpdir(), 'release-readiness-'));
  t.after(() => rmSync(repo, { recursive: true, force: true }));
  const git = (...args) => {
    const result = spawnSync('git', args, { cwd: repo, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@example.test', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@example.test' } });
    assert.equal(result.status, 0, `git ${args.join(' ')}: ${result.stderr}`);
    return result.stdout.trim();
  };
  // The release tool's own reader (scripts/release-firebase.mjs fileAt): a file as one commit has it, null when it has none.
  const fileAt = (rev, file) => {
    const result = spawnSync('git', ['cat-file', 'blob', `${rev}:${file}`], { cwd: repo, encoding: 'utf8' });
    return result.status === 0 ? result.stdout : null;
  };
  const commit = (files, message) => {
    for (const [file, text] of Object.entries(files)) {
      mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
      writeFileSync(path.join(repo, file), text);
    }
    git('add', '-A');
    git('commit', '-q', '-m', message);
    return git('rev-parse', 'HEAD');
  };
  git('init', '-q');
  const commits = [
    commit({ 'README.md': 'one\n' }, 'before the switches file exists'),
    commit({ [TENANCY_SOURCE_FILE]: OFF }, 'the switch, off'),
    commit({ 'README.md': 'two\n' }, 'something else'),
    commit({ [TENANCY_SOURCE_FILE]: ON }, 'the switch on'),
    commit({ 'README.md': 'three\n' }, 'something else after'),
    commit({ [TENANCY_SOURCE_FILE]: `${ON}// a later comment\n` }, 'the file touched again, the switch still on'),
  ];
  const needed = (live, head) => readinessNeededForRelease({ headSource: fileAt(head, TENANCY_SOURCE_FILE), functionsSource: fileAt(live, TENANCY_SOURCE_FILE), shipsFunctions: true });
  const expected = [
    // [the commit the functions run, this checkout's commit, asked]
    [0, 5, true], [1, 5, true], [2, 5, true], // live before the switch went on, the checkout five, four and three commits past it
    [0, 3, true], [1, 3, true], [2, 3, true], [2, 4, true],
    [3, 5, false], [4, 5, false], [3, 4, false], [5, 5, false], // live already has it on
    [0, 2, false], [1, 2, false], [0, 1, false], // the checkout has it off
    [0, 0, false], // no switches file at all
    [5, 2, false], [3, 1, false], // releasing an older commit over a newer one turns nothing on
  ];
  for (const [live, head, asked] of expected) assert.equal(needed(commits[live], commits[head]), asked, `live ${live}, checkout ${head}`);
  // A functions commit this clone does not have reads as "does not say", so the report is asked for.
  assert.equal(needed('0'.repeat(40), commits[5]), true);
});

test('a ready report for this project and district, made today and judged with claimRequired on, lets the release go', () => {
  assert.deepEqual(problems(goodReport()), []);
  // The root administrator's record naming another sound, active district is noted on line 23, not judged.
  assert.deepEqual(problems(withLine(23, (entry) => [{ ...entry, status: READINESS.NOTED }])), []);
  // A day old, to the millisecond, still passes; so does a clock a few minutes behind the report's.
  assert.deepEqual(problems(goodReport({ checkedAt: new Date(NOW.getTime() - READINESS_MAX_AGE_MS).toISOString() })), []);
  assert.deepEqual(problems(goodReport({ checkedAt: new Date(NOW.getTime() + READINESS_MAX_AHEAD_MS).toISOString() })), []);
});

test('each thing missing, mismatched or stale is a refusal', () => {
  const refused = (report, pattern) => {
    const found = problems(report);
    assert.equal(found.length, 1, JSON.stringify(found));
    assert.match(found[0], pattern);
  };
  refused(null, /no readiness report was given/);
  refused(undefined, /no readiness report was given/);
  refused('unreadable', /not a readiness report/);
  refused([], /not a readiness report/);
  refused(goodReport({ kind: 'something-else' }), /not a readiness report/);
  refused(goodReport({ project: 'demo-other' }), /for the project "demo-other", and this release is to "demo-release"/);
  refused(goodReport({ district: 'tx-other' }), /for the district "tx-other", and this release needs "tx-desoto"/);
  refused(goodReport({ checkedAt: undefined }), /does not say when it was made/);
  refused(goodReport({ checkedAt: 'yesterday' }), /does not say when it was made/);
  refused(goodReport({ checkedAt: new Date(NOW.getTime() - READINESS_MAX_AGE_MS - 1).toISOString() }), /24 hours old, and a day is the most/);
  refused(goodReport({ checkedAt: new Date(NOW.getTime() + READINESS_MAX_AHEAD_MS + 1).toISOString() }), /dated later than now/);
  refused(goodReport({ judgedWith: { claimRequired: false } }), /not judged with claimRequired on/);
  refused(goodReport({ judgedWith: undefined }), /not judged with claimRequired on/);
  refused(goodReport({ ready: false }), /says NOT READY/);
  refused(goodReport({ ready: 'true' }), /says NOT READY/);
  for (const { number } of REQUIRED_LINES) {
    refused(withLine(number, () => []), new RegExp(`has no line ${number}`));
    refused(withLine(number, (entry) => [entry, entry]), new RegExp(`has no line ${number}`));
    refused(withLine(number, (entry) => [{ ...entry, status: READINESS.NOT_READY }]), new RegExp(`line ${number} reads NOT READY`));
  }
  // Lines 21 and 24 are judged lines: noted is not in order for them.
  refused(withLine(21, (entry) => [{ ...entry, status: READINESS.NOTED }]), /line 21 reads NOTED/);
  refused(withLine(24, (entry) => [{ ...entry, status: READINESS.NOTED }]), /line 24 reads NOTED/);
  assert.deepEqual(problems(goodReport({ lines: 'none' })), ['the report has no line 21', 'the report has no line 23', 'the report has no line 24']);
});

test('every problem is said, not only the first', () => {
  const found = problems(goodReport({ project: 'demo-other', ready: false, judgedWith: { claimRequired: false } }));
  assert.equal(found.length, 3);
});

test('the gate reads the report the readiness tool writes: the same mark, the same statuses, the three lines', () => {
  assert.equal(READINESS_REPORT_KIND, THE_REPORTS_OWN_KIND);
  assert.deepEqual(REQUIRED_LINES.map(({ number }) => number), [21, 23, 24]);
  for (const { allowed } of REQUIRED_LINES) {
    for (const status of allowed) assert.ok(Object.values(READINESS).includes(status), status);
    assert.ok(!allowed.includes(READINESS.NOT_READY));
  }
  assert.equal(readinessCommandFor({ project: 'demo-release', district: 'tx-desoto' }),
    'node scripts/district-readiness.mjs --district tx-desoto --project demo-release --expect claimRequired=true --json > readiness.json');
});

test('the release tool asks before anything deploys, and only inside the gate: without it, it is the tool it was', () => {
  const source = readFileSync('scripts/release-firebase.mjs', 'utf8');
  const marks = ['// READINESS GATE, the plan\'s note: begin', '// READINESS GATE, the plan\'s note: end', '// READINESS GATE, the refusal: begin', '// READINESS GATE, the refusal: end'];
  const at = marks.map((mark) => {
    assert.equal(source.split(mark).length, 2, mark);
    return source.indexOf(mark);
  });
  assert.deepEqual([...at].sort((a, b) => a - b), at, 'in this order');
  const note = source.slice(at[0], at[1]);
  const refusal = source.slice(at[2], at[3]);
  // The refusal comes after the plan-only exit and before the project is confirmed, the gates run, or a step deploys.
  const planOnly = source.indexOf('if (!EXECUTE) {');
  assert.ok(at[1] < planOnly && planOnly < at[2]);
  for (const later of ["if (!flag('yes'))", "gate('Deploy provenance", 'await executeReleasePlan(']) {
    assert.ok(source.indexOf(later) > at[3], later);
  }
  assert.match(refusal, /fail\(`this release turns claimRequired on, and it is refused: /);
  assert.match(refusal, /readinessProblemsForRelease\(\{ report: readiness, project: PROJECT, district: CURRENT_DISTRICT_ID, now: new Date\(\) \}\)/);
  // Inside the gate, the one statement that runs for every release is the question itself; all else is under it.
  const statements = (block) => executableSource(block).split('\n').filter((text) => /^\S/.test(text));
  assert.deepEqual(statements(note).map((text) => text.replace(/\s+/g, ' ').trim()), [
    "const readinessAsked = readinessInQuestion({ headSource: fileAt('HEAD', TENANCY_SOURCE_FILE), shipsFunctions: plannedFunctions.length > 0 });",
    'const functionsRun = readinessAsked ? functionsCommitFrom(await callBuildInfo({ region: BUILD_INFO_REGION })) : null;',
    'const readinessNeeded = readinessAsked && readinessNeededForRelease({',
    '});',
    'if (readinessNeeded) {',
    '}',
  ]);
  // What is read is the commit the functions run, never Hosting's commit or --since (`base`).
  assert.doesNotMatch(executableSource(note), /\bbase\b|liveBuild/);
  assert.doesNotMatch(executableSource(refusal), /\bbase\b|liveBuild|callBuildInfo/);
  assert.deepEqual(statements(refusal).map((text) => text.replace(/\s+/g, ' ').trim()), ['if (readinessNeeded) {', '}']);
  assert.match(note, /headSource: fileAt\('HEAD', TENANCY_SOURCE_FILE\),\n  functionsSource: functionsRun \? fileAt\(functionsRun, TENANCY_SOURCE_FILE\) : null,\n  shipsFunctions: plannedFunctions\.length > 0,/);
  // Outside the gate nothing names it but the two imports: with the gate's two blocks taken out, the tool's
  // running code is the code it was before this patch, plus imports it does not use.
  const outside = executableSource(`${source.slice(0, at[0])}${source.slice(at[1], at[2])}${source.slice(at[3])}`);
  const naming = outside.split('\n').filter((text) => /readiness|CURRENT_DISTRICT_ID|resolveDistrictProfile|districtProfile|TENANCY_SOURCE_FILE|readFileSync/i.test(text));
  assert.deepEqual(naming, [
    "import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';",
    "import { TENANCY_SOURCE_FILE, functionsCommitFrom, readinessCommandFor, readinessInQuestion, readinessNeededForRelease, readinessProblemsForRelease } from './lib/releaseReadinessGate.mjs';",
    "import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';",
  ]);
  // The district is asked of the profile module, under the question, in each block: never of the raw records
  // (tests/platform/districtNameGuard.test.mjs), and never for a release that is not asked for a report.
  for (const block of [note, refusal]) {
    assert.equal(block.split('\n  const CURRENT_DISTRICT_ID = resolveDistrictProfile().id;\n').length, 2);
    assert.equal(block.split('resolveDistrictProfile').length, 2);
  }
  assert.doesNotMatch(source, /districtProfileData/);
});
