// ONE PLACE OPENS THE ADMIN SDK FOR THE OPERATOR TOOLS (operator tools
// safety audit, the lead's N2). scripts/lib/districtDataCli.mjs decides the
// backend once and hands a tool only the services it declared. A tool that
// called initializeApp, applicationDefault or getApps itself could step
// round that: getAuth(getApps()[0]) is a live Auth on the operator's own
// credentials in a run whose backend was decided as the emulator, with Auth
// never declared. So no file under scripts/ may call any of the three,
// except the one opener and the older tools below, which were on main
// before the one decision existed and open the SDK themselves. A new tool
// that opens it is red here; it opens through districtDataCli.mjs instead.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const THE_OPENER = 'scripts/lib/districtDataCli.mjs';
const OPENS_ITSELF = /\b(?:getApps|initializeApp|applicationDefault)\s*\(/;

/** On main before the one decision, each opening its own project by a typed id: a line each. */
export const OLDER_TOOLS_THAT_OPEN_THE_SDK = Object.freeze({
  'scripts/apply-upward-regrade.mjs': 'applies an upward regrade a read-only count listed (decision D8)',
  'scripts/audit-systems-shapes.mjs': 'reports authored items the Systems Workspace cannot finish',
  'scripts/backfill-classroom-link-teachers.mjs': 'stamps the teacher on Classroom publications that record none (#545)',
  'scripts/backfill-mastery-scoring.mjs': 'rescores stored mastery profiles',
  'scripts/backfill-test-cycle-evidence.mjs': 'gives past tests the mistake evidence they were graded without (TC13)',
  'scripts/grant-late-passes.mjs': 'gives every student their late passes',
  'scripts/migrate-integrity-override-notes.mjs': 'moves integrity-zero notes off the student-readable grade document',
  'scripts/pay-late-pass-bonus.mjs': 'pays the unused-late-pass bonus',
  'scripts/probe-live-challenge-standings-fanout.mjs': 'an operator probe of Live Challenge standings fan-out',
  'scripts/recovery-v2-upgrade.mjs': 'the prepared Recovery v2 migration',
  'scripts/remove-path-choice-misses-from-mastery.mjs': 'removes pre-#456 Path choice misses from mastery',
  'scripts/report-assignment-calculator-settings.mjs': 'a read-only report of calculator settings',
  'scripts/report-assignment-key-exposure.mjs': 'a read-only report of what each assignment exposes to a device',
  'scripts/report-classroom-regrade-candidates.mjs': 'a read-only report of Classroom attempts a grading fix changes',
  'scripts/report-grader-gaps-2-regrade.mjs': 'a read-only report of answers the wave-7 grader would change',
  'scripts/report-legacy-step-queue.mjs': 'a read-only report of the legacy step queue',
  'scripts/report-live-path-bank-drift.mjs': 'a read-only report of the live Path bank against the repository (GR25)',
  'scripts/report-ordered-pair-text-keys.mjs': 'a read-only report of ordered-pair questions keyed as text',
  'scripts/report-path-choice-id-regrade.mjs': 'a read-only report of Path choice answers recorded wrong before #456',
  'scripts/report-practice-pass-teams-changes.mjs': 'a read-only dry run of Teams grades a practice pass would change',
  'scripts/report-sat-factor-regrade.mjs': 'a read-only report of the two defective SAT factor draws (GR23)',
  'scripts/report-step-key-credit-changes.mjs': 'a read-only report of step credits release 1 would move',
  'scripts/report-unfinished-and-long-answers.mjs': 'a read-only report of unfinished or over-long stored answers',
  'scripts/scrub-live-challenge-public-ranks.mjs': 'a one-off rewrite of old Live Challenge rooms\' standings',
  'scripts/student-identity-repair.mjs': 'the student identity audit and legacy name backfill',
});

const scriptFiles = (directory = 'scripts') => fs.readdirSync(path.join(repoRoot, directory), { withFileTypes: true }).flatMap((entry) => {
  const relative = `${directory}/${entry.name}`;
  if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : scriptFiles(relative);
  return /\.(?:mjs|cjs|js)$/.test(entry.name) ? [relative] : [];
});

test('no file under scripts/ opens the Admin SDK itself but the one opener and the older tools listed', () => {
  const files = scriptFiles();
  assert.ok(files.length > 100, `scripts/ was read (${files.length} files)`);
  const opening = files.filter((file) => OPENS_ITSELF.test(executableSource(fs.readFileSync(path.join(repoRoot, file), 'utf8')))).sort();
  assert.ok(opening.includes(THE_OPENER), 'the opener itself is found, so the scan sees calls');
  assert.deepEqual(opening.filter((file) => file !== THE_OPENER && !Object.hasOwn(OLDER_TOOLS_THAT_OPEN_THE_SDK, file)), [],
    'a new tool opens the SDK through scripts/lib/districtDataCli.mjs (openDatabase, openAccountsAndDatabase, openAdminServices, openServices)');
  // The list may only shrink: an older tool that stops opening the SDK itself leaves it.
  assert.deepEqual(Object.keys(OLDER_TOOLS_THAT_OPEN_THE_SDK).filter((file) => !opening.includes(file)), [], 'every listed tool still opens it (else take it off the list)');
});

test('the scan reads code, not comments, and sees each of the three calls', () => {
  for (const call of ['initializeApp(', 'applicationDefault(', 'getApps(', 'getApps ()', 'admin.initializeApp(']) {
    assert.ok(OPENS_ITSELF.test(executableSource(`const x = ${call});`)), call);
  }
  assert.equal(OPENS_ITSELF.test(executableSource('// initializeApp(\n/* getApps() */\nconst y = 1;')), false);
  assert.equal(OPENS_ITSELF.test('const initializeAppLater = 1; reinitializeApp2;'), false);
});
