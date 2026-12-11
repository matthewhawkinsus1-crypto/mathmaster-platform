// THE STANDING CHECK OF TEXT-PINNED TESTS (scripts/check-text-pinned-tests.mjs),
// held on small fixtures (tests/platform/fixtures/textPinnedCheck): a backend of
// three functions and a trigger, two wrapped by the district request wrapper,
// and five tests: one sound (with a search meant to find nothing, the first half
// of an `a || b`), one whose cut runs on past the wrapped function, one whose
// search for the wrapped function finds nothing only because of the wrapper,
// one that fails, and one that only imports from functions/; and a second
// codebase (functions-path-admin) read by one test through a fixed window that
// runs past its first callable.
// See docs/plans/2026-12-10-text-pinned-tests-audit.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { againstBaseline, findingsOf, searchFinds, withoutWrapper, wrappedNamesIn, wrappedNamesNamed } from '../../scripts/lib/textPinnedFindings.mjs';
import { testsThatMayReadBackend } from '../../scripts/lib/textPinnedRun.mjs';

const FIXTURE = path.resolve('tests/platform/fixtures/textPinnedCheck');
const SOUND = ['tests/good.test.mjs', 'tests/swallow.test.mjs', 'tests/unmatched.test.mjs'];
const SWALLOW = 'swallow tests/swallow.test.mjs wrappedOne';
const ADMIN_WINDOW = 'swallow tests/adminWindow.test.mjs firstAdminCallable';
const UNMATCHED = 'unmatched tests/unmatched.test.mjs wrappedOne /exports\\.wrappedOne = onCall\\(async \\(request\\) => \\{\\s*await requireTeacher\\(request\\);/';
const UNMATCHED_TEXT = 'unmatched tests/unmatched.test.mjs wrappedOne exports.wrappedOne = onCall(async (request) => {';

const scratch = () => mkdtempSync(path.join(os.tmpdir(), 'text-pinned-check-'));
const check = (...extra) => {
  const run = spawnSync(process.execPath, ['scripts/check-text-pinned-tests.mjs', '--tree', FIXTURE, '--jobs', '2', ...extra], { encoding: 'utf8' });
  return { status: run.status, stdout: run.stdout, stderr: run.stderr };
};
const checkJson = (...extra) => {
  const run = check('--json', ...extra);
  return { status: run.status, report: JSON.parse(run.stdout) };
};

test('the wrapped names, and a name named as a whole word', () => {
  assert.deepEqual([...wrappedNamesIn('onCall(withCallerDistrict("a", h)); onSchedule({}, withEachDistrict(\'b\', undefined, h)); withRecordDistrict( "c", f, h)')], ['a', 'b', 'c']);
  assert.deepEqual([...wrappedNamesIn('const { withCallerDistrict } = require("./lib/districtRequest");')], []);
  const names = new Set(['saveClass', 'awardRewardGrant']);
  assert.deepEqual(wrappedNamesNamed('/exports\\.saveClass = onCall\\(/', names), ['saveClass']);
  assert.deepEqual(wrappedNamesNamed('exports.saveClassRewardCatalog = onCall(', names), [], 'a longer name is not the wrapped one');
});

test('the wrapper taken out: the last argument kept, strings and comments skipped, the require dropped', () => {
  const written = [
    'const { withCallerDistrict, withEachDistrict } = require("./lib/districtRequest");',
    'exports.a = onCall(withCallerDistrict("a", // the caller\'s district, then the handler',
    '  async (request) => {',
    '  // it\'s a comment, with a comma and a ")" in it',
    '  return { text: "a, b) c" };',
    '}));',
    'exports.b = onSchedule({ schedule: "every day" }, withEachDistrict("b", undefined, async () => {',
    '  await work(1, 2);',
    '}));',
    '',
  ].join('\n');
  // A comment between the name and the handler stays (as the test helper's own strip leaves it); its comma is not an argument's.
  assert.equal(withoutWrapper(written), [
    'exports.a = onCall(// the caller\'s district, then the handler',
    '  async (request) => {',
    '  // it\'s a comment, with a comma and a ")" in it',
    '  return { text: "a, b) c" };',
    '});',
    'exports.b = onSchedule({ schedule: "every day" }, async () => {',
    '  await work(1, 2);',
    '});',
    '',
  ].join('\n'));
  assert.equal(searchFinds({ needle: '  async (request) => {\n  // it\'s a comment' }, withoutWrapper(written)), true);
  assert.equal(searchFinds({ needle: 'exports.b = onSchedule({ schedule: "every day" }, async' }, withoutWrapper(written)), true);
  assert.equal(searchFinds({ needle: 'exports.b = onSchedule({ schedule: "every day" }, async' }, written), false);
  assert.equal(searchFinds({ source: 'exports\\.b = onSchedule\\(\\{[^}]*\\}, async', flags: 'gy' }, withoutWrapper(written)), true, 'searched anywhere: a sticky or global flag is set aside');
  assert.equal(searchFinds({ source: '(', flags: '' }, written), false, 'a pattern that does not compile finds nothing');
  assert.equal(searchFinds(null, written), false);
});

test('findings: a cut from a declaration holding more than one; a search naming a wrapped function that found nothing only because of the wrapper; a test that cannot be judged', () => {
  const place = (fields) => ({ site: 'x.test.mjs:1:1', times: 1, foundTimes: 0, pieceDeclarationsMax: 0, ...fields });
  const results = [
    { file: 'a.test.mjs', exit: 0, pass: 1, fail: 0, places: [
      place({ op: 'slice', pieceDeclaration: 'w', pieceDeclarationsMax: 3, pieceLast: '});' }),
      place({ op: 'slice', pieceDeclaration: 'p', pieceDeclarationsMax: 1 }),
      place({ op: 'slice', pieceDeclaration: null, pieceDeclarationsMax: 4 }),
      place({ op: 'regex', what: '/exports\\.w = onCall\\(async/', searched: { source: 'exports\\.w = onCall\\(async', flags: '' } }),
      // Found nothing, and would find nothing without the wrapper either (the first half of an `a || b`): not one.
      place({ op: 'includes', what: 'const w = ', searched: { needle: 'const w = ' } }),
      // The same search at two places: found at one, so not unmatched.
      place({ op: 'indexOf', what: 'exports.w = onCall(', searched: { needle: 'exports.w = onCall(' }, foundTimes: 1, site: 'x.test.mjs:9:1' }),
      place({ op: 'indexOf', what: 'exports.w = onCall(', searched: { needle: 'exports.w = onCall(' }, foundTimes: 0 }),
      place({ op: 'includes', what: 'exports.p = onCall(', searched: { needle: 'exports.p = onCall(' } }),
    ] },
    { file: 'b.test.mjs', exit: 1, pass: 0, fail: 1, places: [] },
    { file: 'c.test.mjs', exit: 0, pass: 1, fail: 0, places: null },
  ];
  const unwrappedText = 'exports.w = onCall(async (request) => {\n});\nexports.p = onCall(async (request) => {\n});\n';
  const keys = findingsOf(results, { wrappedNames: new Set(['w']), unwrappedText }).map((finding) => finding.key);
  assert.deepEqual(keys, [
    'swallow a.test.mjs w',
    'unmatched a.test.mjs w /exports\\.w = onCall\\(async/',
    'unmeasured b.test.mjs',
    'unmeasured c.test.mjs',
  ]);
});

test('the baseline may only go down: a new finding or an unmeasured test fails; a finding gone is reported', () => {
  const findings = [
    { key: 'swallow a w', kind: 'swallow' },
    { key: 'unmatched a w x', kind: 'unmatched' },
  ];
  assert.equal(againstBaseline(findings, ['swallow a w', 'unmatched a w x']).ok, true);
  const added = againstBaseline(findings, ['swallow a w']);
  assert.equal(added.ok, false);
  assert.deepEqual(added.added.map((finding) => finding.key), ['unmatched a w x']);
  const removed = againstBaseline(findings, ['swallow a w', 'unmatched a w x', 'swallow a gone']);
  assert.equal(removed.ok, true);
  assert.deepEqual(removed.removed, ['swallow a gone']);
  assert.equal(againstBaseline([...findings, { key: 'unmeasured b', kind: 'unmeasured' }], ['swallow a w', 'unmatched a w x', 'unmeasured b']).ok, false, 'an unmeasured test is never covered by a baseline');
});

test('the tests it runs: every test that may read backend text, none under a fixtures folder', () => {
  // tests/importsOnly.test.mjs imports a module under functions/ and reads no text of it: not run.
  assert.deepEqual(testsThatMayReadBackend(FIXTURE), ['tests/adminWindow.test.mjs', 'tests/fails.test.mjs', 'tests/good.test.mjs', 'tests/swallow.test.mjs', 'tests/unmatched.test.mjs']);
  assert.ok(testsThatMayReadBackend(path.resolve('.')).includes('tests/platform/pathAdminCodebaseIsolation.test.mjs'), 'a test that reads functions-path-admin/ is run');
  const here = testsThatMayReadBackend(path.resolve('.'));
  assert.ok(here.includes('tests/platform/rewardsWiring.test.mjs'));
  assert.ok(here.includes('tests/platform/rolePolicy.test.mjs'));
  assert.equal(here.filter((file) => file.includes('/fixtures/')).length, 0);
  // Tests that need the emulator or a browser cannot run here: not judged.
  assert.equal(here.filter((file) => /^tests\/(?:integration|rules|browser)\//.test(file)).length, 0);
  assert.ok(here.includes('tests/tools/stepAlgebraStepCredit.test.mjs'));
});

test('on the fixtures: the sound test gives nothing; the cut that runs on, the search that finds nothing and the failing test fail the check', () => {
  const { status, report } = checkJson('--baseline', path.join(scratch(), 'none.json'));
  assert.equal(status, 1);
  assert.equal(report.wrapped, 2);
  assert.deepEqual(report.findings.map((finding) => finding.key), [ADMIN_WINDOW, SWALLOW, UNMATCHED, UNMATCHED_TEXT, 'unmeasured tests/fails.test.mjs']);
  assert.equal(report.findings.some((finding) => finding.test === 'tests/good.test.mjs'), false);
});

test('the backend is both codebases unless --backend says otherwise', () => {
  const only = ['--only', 'tests/adminWindow.test.mjs,tests/swallow.test.mjs', '--baseline', path.join(scratch(), 'none.json')];
  assert.deepEqual(checkJson(...only).report.findings.map((finding) => finding.key), [ADMIN_WINDOW, SWALLOW]);
  assert.deepEqual(checkJson(...only, '--backend', 'functions').report.findings.map((finding) => finding.key), [SWALLOW]);
  assert.deepEqual(checkJson(...only, '--backend', 'functions-path-admin').report.findings.map((finding) => finding.key), [ADMIN_WINDOW]);
  assert.equal(check(...only, '--backend', ',').status, 2, 'no folder named: a usage error');
});

test('with a baseline: held findings pass, a finding gone is reported, a new one fails, and writing it may only go down', () => {
  const dir = scratch();
  const baseline = path.join(dir, 'baseline.json');
  const only = ['--only', SOUND.join(','), '--baseline', baseline];
  // No baseline yet: one is written from what is found.
  const first = check(...only, '--write-baseline');
  assert.equal(first.status, 0, first.stderr);
  assert.deepEqual(JSON.parse(readFileSync(baseline, 'utf8')).findings, [SWALLOW, UNMATCHED, UNMATCHED_TEXT]);
  assert.equal(check(...only).status, 0);
  // A finding the baseline holds and that no longer occurs: reported, and not a failure.
  writeFileSync(baseline, JSON.stringify({ findings: [SWALLOW, UNMATCHED, UNMATCHED_TEXT, 'swallow tests/gone.test.mjs gone'] }));
  const gone = checkJson(...only);
  assert.equal(gone.status, 0);
  assert.deepEqual(gone.report.removed, ['swallow tests/gone.test.mjs gone']);
  // Lowering it is allowed.
  assert.equal(check(...only, '--write-baseline').status, 0);
  assert.deepEqual(JSON.parse(readFileSync(baseline, 'utf8')).findings, [SWALLOW, UNMATCHED, UNMATCHED_TEXT]);
  // A baseline without one of them: the check fails, and writing refuses to raise it.
  writeFileSync(baseline, JSON.stringify({ findings: [SWALLOW, UNMATCHED_TEXT] }));
  const raised = checkJson(...only);
  assert.equal(raised.status, 1);
  assert.deepEqual(raised.report.added.map((finding) => finding.key), [UNMATCHED]);
  const refused = check(...only, '--write-baseline');
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /may only go down/);
  assert.deepEqual(JSON.parse(readFileSync(baseline, 'utf8')).findings, [SWALLOW, UNMATCHED_TEXT], 'left as it was');
  // A test that fails is never written into a baseline.
  const unjudged = check('--baseline', path.join(dir, 'other.json'), '--write-baseline');
  assert.equal(unjudged.status, 1);
  assert.equal(existsSync(path.join(dir, 'other.json')), false);
});
