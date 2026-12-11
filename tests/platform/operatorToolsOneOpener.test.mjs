// ONE PLACE OPENS THE ADMIN SDK FOR THE OPERATOR TOOLS (operator tools
// safety audit, the lead's N2 and R2). scripts/lib/districtDataCli.mjs
// decides the backend once and hands a tool only the services it declared.
// A tool that reached the SDK itself could step round that, and there are
// many ways to call it (getAuth(getApps()[0]), getAuth(getApp('name')), a
// renamed initializeApp, admin.app('x').auth(), cert('/key.json')), so this
// tests what is LOADED, not what is called: no file under scripts/ may load
// a module that opens Google's services, except the one opener and the older
// tools below, which were on main before the one decision existed and open
// the SDK themselves. A new tool that loads one is red here; it opens through
// districtDataCli.mjs instead. What opens:
//   - firebase-admin, or any part of it but /firestore (FieldValue,
//     FieldPath, Timestamp, and nothing that opens anything);
//   - @google-cloud/* (new Firestore() from @google-cloud/firestore opens a
//     project without firebase-admin at all), google-auth-library (GoogleAuth)
//     and googleapis.
// And since a load can hide its module's name (import('firebase-' + 'admin/app'),
// require(name), a template with a ${...} in it), no file under scripts/ may
// load anything by a name that is not one literal, except the files listed
// below that already do, each for a reason that is not opening anything (the
// re-check of c64d500b). Both lists may only shrink.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const THE_OPENER = 'scripts/lib/districtDataCli.mjs';
// Every load form (the audit lane's operatorToolDefaults.test.mjs reads loads the same way): a static import, a
// dynamic import, require, or a createRequire'd function such as functionsRequire.
const OPENING_LOADS = /(?:\(\s*|\bfrom\s+)['"](firebase-admin(?:\/[\w-]+)?|@google-cloud\/[^'"]+|google-auth-library(?:\/[^'"]*)?|googleapis(?:\/[^'"]*)?)['"]/g;
const loadsAnOpener = (source) => [...executableSource(source).matchAll(OPENING_LOADS)].some((match) => match[1] !== 'firebase-admin/firestore');
const OPENS_ITSELF = { test: loadsAnOpener };
// A load call (import(, require(, or any fooRequire( but createRequire) whose first argument is not one string
// literal, or one template with no ${...}, ending at its comma or closing parenthesis.
const LOAD_CALL = /(?<![.\w$])(import|require|[A-Za-z_$][\w$]*Require)\s*\(\s*/g;
const ONE_LITERAL = /^(?:'[^'\n]*'|"[^"\n]*"|`[^`$]*`)\s*[,)]/;
const loadsByAComputedName = (source) => {
  const text = executableSource(source);
  return [...text.matchAll(LOAD_CALL)].some((match) => match[1] !== 'createRequire' && !ONE_LITERAL.test(text.slice(match.index + match[0].length)));
};

/** Files under scripts/ that already load by a computed name, none to open a project: a line each. */
export const LOADS_BY_A_COMPUTED_NAME = Object.freeze({
  'scripts/audit-interval-infinity-brackets.mjs': 'imports the repository\'s own modules by path',
  'scripts/build-course-path-release-v2.mjs': 'loads the repository\'s own Path compiler by path',
  'scripts/certify-student-assignment-overrides-cost.mjs': 'emulator only: counts reads at the Firestore SDK\'s own files',
  'scripts/certify-student-controls-client-cost.mjs': 'loads the repository\'s own role policy by path',
  'scripts/check-emulator-journey-paths.mjs': 'loads the repository\'s own vite by path',
  'scripts/check-family-version-bumps.mjs': 'loads the repository\'s own Path shape by path',
  'scripts/check-live-site.mjs': 'loads Playwright, by the name in PLAYWRIGHT_MODULE when set',
  'scripts/codemods/split-functions-index.mjs': 'writes require() lines into generated code, as text',
  'scripts/codemods/tokenize-theme-colors.mjs': 'finds a module among candidate paths',
  'scripts/functions-manifest.mjs': 'loads a functions codebase\'s own entry point to list its functions',
  'scripts/lib/functionsInventory.mjs': 'loads a functions codebase\'s own entry point to list its functions',
  'scripts/lib/gradingParityAudit/realItems.mjs': 'imports the repository\'s own modules by path',
  'scripts/lib/graphIntervalSweep.mjs': 'imports the repository\'s own modules by path',
  'scripts/lib/pathBankAnswerSweep.mjs': 'loads the repository\'s own Path modules by path',
  'scripts/lib/pathToolParity.mjs': 'imports the repository\'s own modules by path',
  'scripts/lib/textPinnedTests.mjs': 'finds a module among candidate paths',
  'scripts/profile-live-challenge-standings.mjs': 'emulator only (refuses without FIRESTORE_EMULATOR_HOST): profiles standings',
  'scripts/rehearse-student-assignment-overrides-migration.mjs': 'loads the repository\'s own role policy by path',
  'scripts/run-draft-persistence-certification.mjs': 'loads Playwright, by the name in PLAYWRIGHT_MODULE when set',
  'scripts/run-durable-outbox-certification.mjs': 'loads Playwright, by the name in PLAYWRIGHT_MODULE when set',
  'scripts/sweep-equivalence-verdicts.mjs': 'imports the repository\'s own modules by path',
  'scripts/sweep-path-tool-verdicts.mjs': 'imports the repository\'s own modules by path',
  'scripts/verify-functions-discovery.mjs': 'loads the functions codebase to check its discovery',
});

/** On main before the one decision, each opening its own project by a typed id: a line each. */
export const OLDER_TOOLS_THAT_OPEN_THE_SDK = Object.freeze({
  'scripts/apply-upward-regrade.mjs': 'applies an upward regrade a read-only count listed (decision D8)',
  'scripts/audit-systems-shapes.mjs': 'reports authored items the Systems Workspace cannot finish',
  'scripts/backfill-classroom-link-teachers.mjs': 'stamps the teacher on Classroom publications that record none (#545)',
  'scripts/backfill-mastery-scoring.mjs': 'rescores stored mastery profiles',
  'scripts/backfill-test-cycle-evidence.mjs': 'gives past tests the mistake evidence they were graded without (TC13)',
  'scripts/certify-student-assignment-overrides-cost.mjs': 'emulator only: counts reads at @google-cloud/firestore\'s own choke points',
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
  const opening = files.filter((file) => OPENS_ITSELF.test(fs.readFileSync(path.join(repoRoot, file), 'utf8'))).sort();
  assert.ok(opening.includes(THE_OPENER), 'the opener itself is found, so the scan sees calls');
  assert.deepEqual(opening.filter((file) => file !== THE_OPENER && !Object.hasOwn(OLDER_TOOLS_THAT_OPEN_THE_SDK, file)), [],
    'a new tool opens the SDK through scripts/lib/districtDataCli.mjs (openDatabase, openAccountsAndDatabase, openAdminServices, openServices)');
  // The list may only shrink: an older tool that stops opening the SDK itself leaves it.
  assert.deepEqual(Object.keys(OLDER_TOOLS_THAT_OPEN_THE_SDK).filter((file) => !opening.includes(file)), [], 'every listed tool still opens it (else take it off the list)');
});

test('the scan reads loads, not calls, not comments: each of the audit\'s four ways round the call check is a load it sees', () => {
  for (const source of [
    "import { getApp } from 'firebase-admin/app';\nimport { getAuth } from 'firebase-admin/auth';\nconst auth = getAuth(getApp('name'));",
    "import { initializeApp as begin } from 'firebase-admin/app';\nbegin({ projectId: 'p' });",
    "import admin from 'firebase-admin';\nadmin.app('x').auth();",
    "const { cert } = require('firebase-admin/app');\ncert('/key.json');",
    "const { getStorage } = functionsRequire('firebase-admin/storage');",
    "const admin = await import('firebase-admin');",
    "import * as everything from \"firebase-admin\";",
  ]) assert.equal(loadsAnOpener(source), true, source);
  for (const source of [
    "const { FieldValue, Timestamp } = functionsRequire('firebase-admin/firestore');",
    "import { FieldPath } from 'firebase-admin/firestore';",
    "// import { getAuth } from 'firebase-admin/auth';\n/* require('firebase-admin') */\nconst y = 1;",
    "const packages = ['firebase-admin', 'firebase-functions'];",
  ]) assert.equal(loadsAnOpener(source), false, source);
});

test('no file under scripts/ loads by a computed name but those listed', () => {
  const computed = scriptFiles().filter((file) => loadsByAComputedName(fs.readFileSync(path.join(repoRoot, file), 'utf8'))).sort();
  assert.deepEqual(computed.filter((file) => !Object.hasOwn(LOADS_BY_A_COMPUTED_NAME, file)), [],
    'a load names its module as one literal, so this test can see what it loads');
  assert.deepEqual(Object.keys(LOADS_BY_A_COMPUTED_NAME).filter((file) => !computed.includes(file)), [], 'every listed file still does (else take it off the list)');
});

test('the re-check of c64d500b: each way round the literal scan is seen', () => {
  for (const source of [
    "const app = await import('firebase-' + 'admin/app');",
    "const name = ['firebase', 'admin'].join('-');\nconst admin = require(name);",
    "const admin = functionsRequire(`firebase-${'admin'}`);",
    "const sdk = await import(process.env.SDK);",
    "const { initializeApp } = require(\n  'firebase-admin/app' + '');",
  ]) assert.equal(loadsByAComputedName(source), true, source);
  for (const source of [
    "import { Firestore } from '@google-cloud/firestore';\nnew Firestore({ projectId: 'p' });",
    "const { Firestore } = require('@google-cloud/firestore');",
    "import { GoogleAuth } from 'google-auth-library';\nnew GoogleAuth();",
    "const { google } = require('googleapis');",
    "const { Storage } = functionsRequire('@google-cloud/storage');",
  ]) assert.equal(loadsAnOpener(source), true, source);
  for (const source of [
    "const x = require('./lib/thing.js');",
    "const y = await import('node:fs');",
    "const z = functionsRequire(`./lib/a.js`);",
    "const require2 = createRequire(import.meta.url);",
    "math.import({ ln: Math.log }, { override: true });",
    "const p = functionsRequire.resolve('./lib/x.js');",
  ]) assert.equal(loadsByAComputedName(source), false, source);
});
