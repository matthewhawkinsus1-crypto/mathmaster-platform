// ONE RULES FILE: THE DISTRICT DRAFT IS NOT BROUGHT BACK BY NAME (no emulator).
//
// The rules promotion (docs/plans/2026-12-19-rules-promotion.md) moved the
// two-district draft, firestore.rules.district-draft, into firestore.rules
// and deleted it. A second rules file is what let the deployed rules and the
// tested ones drift apart, so no script, test, workflow or present-tense page
// may name it again. Pages that record what was done on a date keep their
// words, and are listed here by name with why; any other tracked file that
// names it fails this test.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const ROOT = new URL('../../', import.meta.url);
const NAME = 'firestore.rules.district-draft';

/** Tracked files that may name it: each a record of a date, or this guard. A directory ends in "/". */
const HISTORY = Object.freeze({
  'docs/handoffs/': 'dated status and handoff records; each owner adds one line at its next update',
  'docs/plans/2026-12-11-operator-tools-safety-audit.md': 'an audit of the tools as they were on 2026-12-11',
  'docs/plans/2026-12-12-client-set-district.md': 'a run against the draft as it was on 2026-12-12',
  'docs/plans/2026-12-12-client-set-district/': 'that run\'s scratch test, emulator config and log, kept as text that nothing loads',
  'docs/plans/2026-12-13-break-rehearsal-findings.md': 'the break rehearsal\'s findings, with line numbers of the draft on that day',
  'docs/plans/2026-12-13-district-queries-plan.md': 'a plan read against the spine at 1fb379675, with line numbers of the draft on that day',
  'docs/plans/2026-12-13-owner-tied-lists.md': 'the record of a change made to the draft on 2026-12-13',
  'docs/plans/2026-12-14-spine-to-main-pull-requests.md': 'the record of what each pull request carried, the draft among them',
  'docs/plans/2026-12-19-rules-promotion.md': 'the page of the promotion itself',
  'docs/plans/2026-12-21-assignment-district-without-a-class.md': 'a design of 2026-12-21, with line numbers of the draft on that day',
  'tests/platform/testsAffected.test.mjs': 'past pull requests that changed the draft are read as changes to firestore.rules (SUCCEEDED_BY)',
  'tests/platform/rulesOneFile.test.mjs': 'this guard',
});

const allowed = (file) => Object.keys(HISTORY).some((entry) => (entry.endsWith('/') ? file.startsWith(entry) : file === entry));
const naming = (files) => files.filter((file) => !allowed(file));

const trackedNaming = () => {
  const result = spawnSync('git', ['grep', '-l', '-I', '-F', NAME], { cwd: ROOT, encoding: 'utf8' });
  // git grep exits 1 when nothing matches: that is not an error here.
  assert.ok(result.status === 0 || result.status === 1, `git grep ran (${result.stderr})`);
  return result.stdout.split('\n').filter(Boolean);
};

test('the draft file is gone, and firebase.json deploys firestore.rules', () => {
  assert.equal(existsSync(new URL(NAME, ROOT)), false, `${NAME} is back`);
  assert.equal(JSON.parse(readFileSync(new URL('firebase.json', ROOT), 'utf8')).firestore.rules, 'firestore.rules');
  assert.ok(readFileSync(new URL('firestore.rules', ROOT), 'utf8').includes('/platformFlags/districtTenancy'), 'firestore.rules reads the district switch');
});

test('no tracked file names the draft, except the dated records listed with their reason', () => {
  const files = trackedNaming();
  assert.ok(files.includes('tests/platform/rulesOneFile.test.mjs'), 'the search sees the tracked files');
  assert.deepEqual(naming(files), [], `these name ${NAME}: point them at firestore.rules, or, for a record of a date, list it here with why`);
});

test('a script, a test or a present-tense page that names it is found', () => {
  assert.deepEqual(naming(['tests/rules/someRules.test.mjs', 'scripts/some-tool.mjs', 'docs/plans/2026-12-20-a-new-page.md', 'docs/handoffs/lanes/x.md']),
    ['tests/rules/someRules.test.mjs', 'scripts/some-tool.mjs', 'docs/plans/2026-12-20-a-new-page.md']);
});
