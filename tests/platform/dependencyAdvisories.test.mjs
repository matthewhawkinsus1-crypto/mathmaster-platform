// The nightly dependency check (scripts/lib/dependencyAdvisories.mjs,
// scripts/check-dependency-advisories.mjs,
// .github/workflows/dependency-advisories-nightly.yml): high and critical
// advisories in production packages may only go down. These hold the counting,
// the comparison with the record, and how the workflow is wired. The audit
// itself needs the registry, so it runs at night, not here.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ADVISORY_ROOTS, JUDGED_SEVERITIES, compareToBaseline, countsFromAudit } from '../../scripts/lib/dependencyAdvisories.mjs';

const repo = new URL('../../', import.meta.url).pathname;
const read = (file) => readFileSync(path.join(repo, file), 'utf8');
const baseline = JSON.parse(read('scripts/dependency-advisories-baseline.json'));
const WORKFLOW = '.github/workflows/dependency-advisories-nightly.yml';

const audit = (counts) => ({ auditReportVersion: 2, vulnerabilities: {}, metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, ...counts } } });

test('counts are read from npm audit\'s report, every severity, absent ones as 0', () => {
  assert.deepEqual(countsFromAudit(audit({ high: 3, critical: 1, moderate: 7 })), { info: 0, low: 0, moderate: 7, high: 3, critical: 1 });
  assert.deepEqual(countsFromAudit({ metadata: { vulnerabilities: { high: 2 } } }), { info: 0, low: 0, moderate: 0, high: 2, critical: 0 });
});

test('a night that could not look fails: npm\'s error, an empty answer, a nonsense count', () => {
  assert.throws(() => countsFromAudit({ error: { code: 'ENOTFOUND', summary: 'request to registry failed' } }), /request to registry failed/);
  assert.throws(() => countsFromAudit({}), /did not report/);
  assert.throws(() => countsFromAudit(null), /did not report/);
  assert.throws(() => countsFromAudit(audit({ high: -1 })), /high/);
  assert.throws(() => countsFromAudit(audit({ critical: 1.5 })), /critical/);
});

test('at the record passes; one more high or critical in any root fails, naming it', () => {
  const record = { roots: { a: { critical: 1, high: 2 }, b: { critical: 0, high: 0 } } };
  const same = { a: { critical: 1, high: 2, moderate: 9 }, b: { critical: 0, high: 0, moderate: 40 } };
  assert.equal(compareToBaseline(same, record).ok, true, 'moderate and lower are never judged');
  const highUp = compareToBaseline({ ...same, b: { critical: 0, high: 1 } }, record);
  assert.equal(highUp.ok, false);
  assert.deepEqual(highUp.over, [{ root: 'b', severity: 'high', now: 1, was: 0 }]);
  const criticalUp = compareToBaseline({ ...same, a: { critical: 2, high: 2 } }, record);
  assert.deepEqual(criticalUp.over, [{ root: 'a', severity: 'critical', now: 2, was: 1 }]);
});

test('fewer than the record passes and says the record can come down', () => {
  const record = { roots: { a: { critical: 1, high: 2 } } };
  const result = compareToBaseline({ a: { critical: 0, high: 2 } }, record);
  assert.equal(result.ok, true);
  assert.deepEqual(result.reduced, [{ root: 'a', severity: 'critical', now: 0, was: 1 }]);
});

test('a root measured but not recorded, or recorded but not measured, fails', () => {
  const record = { roots: { a: { critical: 0, high: 0 } } };
  assert.deepEqual(compareToBaseline({ a: { critical: 0, high: 0 }, b: { critical: 0, high: 0 } }, record).missing, ['b']);
  assert.equal(compareToBaseline({ a: { critical: 0, high: 0 }, b: { critical: 0, high: 0 } }, record).ok, false);
  const unmeasured = compareToBaseline({}, record);
  assert.deepEqual(unmeasured.unmeasured, ['a']);
  assert.equal(unmeasured.ok, false);
  assert.throws(() => compareToBaseline({ a: { critical: 0, high: 0 } }, { roots: { a: { critical: 0 } } }), /no high count/);
  assert.throws(() => compareToBaseline({}, {}), /no roots/);
});

test('the record covers exactly the roots measured, each with a lockfile, as whole counts', () => {
  assert.deepEqual(Object.keys(baseline.roots).sort(), [...ADVISORY_ROOTS].sort());
  for (const root of ADVISORY_ROOTS) {
    assert.ok(existsSync(path.join(repo, root, 'package-lock.json')), `${root} has a lockfile for npm audit to read`);
    for (const severity of JUDGED_SEVERITIES) assert.ok(Number.isInteger(baseline.roots[root][severity]) && baseline.roots[root][severity] >= 0, `${root} ${severity}`);
  }
});

test('the nightly runs the check on a schedule, by hand too, read-only, with the shared setup, and is not part of ci.yml', () => {
  const workflow = read(WORKFLOW);
  assert.match(workflow, /^name: Dependency Advisories Nightly$/m);
  assert.match(workflow, /^ {2}schedule:\n {4}- cron: "[^"]+"$/m);
  assert.match(workflow, /^ {2}workflow_dispatch:/m);
  assert.doesNotMatch(workflow, /^ {2}(pull_request|push|workflow_call):/m, 'never on a pull request, a push, or called by ci.yml');
  assert.match(workflow, /^permissions:\n {2}contents: read$/m);
  assert.match(workflow, /- uses: \.\/\.github\/actions\/setup$/m);
  assert.doesNotMatch(workflow, /setup-node|playwright install/);
  assert.match(workflow, /run: node scripts\/check-dependency-advisories\.mjs$/m);
  assert.doesNotMatch(read('.github/workflows/ci.yml'), /dependency-advisories/);
});

test('a failed night is reported: the failure watcher lists the nightly by its name', () => {
  assert.match(read('.github/workflows/nightly-failure-issue.yml'), /^ {6}- "Dependency Advisories Nightly"$/m);
});

test('the script fails on a report it could not read and on a count above the record', () => {
  const script = read('scripts/check-dependency-advisories.mjs');
  assert.match(script, /countsFromAudit\(JSON\.parse\(run\.stdout \|\| '\{\}'\)\)/);
  assert.match(script, /process\.exit\(2\)/);
  assert.match(script, /if \(!result\.ok\) process\.exit\(1\);/);
});
