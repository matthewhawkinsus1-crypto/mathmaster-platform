// ONE PLACE OPENS THE ADMIN SDK FOR THE OPERATOR TOOLS (operator tools
// safety audit, the lead's N2 and R2, and the audit lane's re-checks of
// c64d500b and 6e60d81b). scripts/lib/districtDataCli.mjs decides the backend
// once and hands a tool only the services it declared. What this asserts is
// the class, not the cases: NO FILE UNDER scripts/ CAN REACH AN INITIALISED
// ADMIN SDK (or a Google client that opens a project by itself) EXCEPT
// THROUGH THE ONE OPENER, but the older tools listed. It is read from the
// load graph (tests/platform/helpers/scriptLoadGraph.mjs): every literal load
// from each file, followed through every file of the repository it reaches,
// the functions code included, so loading functions/index.js (which
// initialises the SDK), a path into node_modules/firebase-admin, a
// functions/ module that reaches either, or firebase-admin/firestore for
// getFirestore, is seen wherever it is.
//
// Two things the graph cannot read are listed instead, and both lists may
// only shrink: a file that loads by a COMPUTED name (its module cannot be
// told from the text), and a file that reaches such a loader.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { THE_OPENER, codeFilesUnder, loaderNames, walkFrom } from './helpers/scriptLoadGraph.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// A load call (import(, require(, or any fooRequire( but createRequire) whose first argument is not one string
// literal, or one template with no ${...}, ending at its comma or closing parenthesis.
const LOAD_CALL = /(?<![.\w$])(import|require|[A-Za-z_$][\w$]*Require)\s*\(\s*/g;
const ONE_LITERAL = /^(?:'[^'\n]*'|"[^"\n]*"|`[^`$]*`)\s*[,)]/;
const loadsByAComputedName = (source) => {
  const text = executableSource(source);
  // Every call of a loader: require, import, any fooRequire, and any name bound to one (const r = createRequire(...)).
  const bound = [...loaderNames(text).keys()].filter((name) => name !== 'require' && !name.endsWith('Require'));
  const calls = [...text.matchAll(LOAD_CALL), ...bound.flatMap((name) => [...text.matchAll(new RegExp(`(?<![.\\w$])(${name.replace(/\$/g, '\\$')})\\s*\\(\\s*`, 'g'))])];
  return calls.some((match) => match[1] !== 'createRequire' && !ONE_LITERAL.test(text.slice(match.index + match[0].length)));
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


/**
 * Emulator-only tools that reach the SDK through a test harness (tests/integration/...) that refuses to run
 * without the emulator hosts, or that refuse it themselves (FIRESTORE_EMULATOR_HOST): a line each, only shrinks.
 */
export const EMULATOR_ONLY_THROUGH_A_HARNESS = Object.freeze({
  'scripts/certify-student-controls-client-cost.mjs': 'counts a student\'s controls\' cost through the persistence harness',
  'scripts/generate-callable-isolation.mjs': 'writes the callable isolation table through the callable harness',
  'scripts/measure-same-district-rows.mjs': 'measures same-district rows through the callable harness',
  'scripts/profile-live-challenge-standings.mjs': 'profiles Live Challenge standings; refuses without FIRESTORE_EMULATOR_HOST',
  'scripts/rehearse-student-assignment-overrides-migration.mjs': 'rehearses the overrides migration through the persistence harness',
});

/**
 * Files under scripts/ that reach a file of LOADS_BY_A_COMPUTED_NAME: what such a loader loads cannot be told
 * from the text, so whoever uses one is listed, a line each, and the list may only shrink (the re-check of
 * 6e60d81b: functions-manifest's functionsManifest(dir) runs any directory's entry point).
 */
export const REACHES_A_COMPUTED_LOADER = Object.freeze({
  'scripts/audit-correct-answer-acceptance.mjs': 'sweeps the Path bank (pathBankAnswerSweep loads the repository\'s Path modules)',
  'scripts/audit-grading-parity-real-items.mjs': 'grading parity over real items (realItems and pathBankAnswerSweep load the repository\'s modules)',
  'scripts/audit-text-pinned-tests.mjs': 'the text-pinned tests audit (textPinnedTests finds a module among candidate paths)',
  'scripts/fuzz-graders.mjs': 'fuzzes the graders (pathBankAnswerSweep loads the repository\'s Path modules)',
  'scripts/lib/functionsImportGraph.mjs': 'reads the functions codebase (functionsInventory loads its entry point to list it)',
  'scripts/lib/graderFuzz/index.mjs': 'fuzzes the graders (pathBankAnswerSweep)',
  'scripts/lib/graderFuzz/targets/structuredWork.mjs': 'fuzzes the graders (pathBankAnswerSweep)',
  'scripts/lib/gradingParityAudit/audit.mjs': 'grading parity (realItems, pathBankAnswerSweep)',
  'scripts/lib/gradingParityAudit/reviewList.mjs': 'grading parity (realItems, pathBankAnswerSweep)',
  'scripts/lib/systemsStepSweep.mjs': 'sweeps Systems steps (realItems loads the repository\'s modules)',
  'scripts/lib/wrapperBlindSearchProbe.mjs': 'reads the functions codebase (functionsInventory)',
  'scripts/release-firebase.mjs': 'the release: lists the functions it deploys (functionsInventory)',
  'scripts/sweep-systems-steps.mjs': 'sweeps Systems steps (realItems)',
  'scripts/switch-ledger.mjs': 'the switch ledger: lists the functions codebase (functionsInventory)',
  'scripts/verify-callable-access.mjs': 'checks callable access over the functions codebase (functionsInventory)',
});

const scriptFiles = () => codeFilesUnder(repoRoot, 'scripts');
const COMPUTED = new Set(Object.keys(LOADS_BY_A_COMPUTED_NAME));

test('no file under scripts/ can reach an initialised Admin SDK but through the one opener, except the older tools listed', () => {
  const files = scriptFiles();
  assert.ok(files.length > 100, `scripts/ was read (${files.length} files)`);
  const reaching = Object.fromEntries(files.map((file) => [file, walkFrom(repoRoot, file, COMPUTED).reachesTheSdk]).filter(([, why]) => why.length));
  assert.ok(walkFrom(repoRoot, THE_OPENER).reachesTheSdk.length === 0, 'the walk stops at the opener');
  const listed = (file) => Object.hasOwn(OLDER_TOOLS_THAT_OPEN_THE_SDK, file) || Object.hasOwn(EMULATOR_ONLY_THROUGH_A_HARNESS, file);
  const unlisted = Object.entries(reaching).filter(([file]) => file !== THE_OPENER && !listed(file));
  assert.deepEqual(unlisted, [], 'a new tool opens the SDK through scripts/lib/districtDataCli.mjs (openDatabase, openAccountsAndDatabase, openAdminServices, openServices)');
  // The lists may only shrink: a listed tool that no longer reaches the SDK itself leaves its list.
  assert.deepEqual([...Object.keys(OLDER_TOOLS_THAT_OPEN_THE_SDK), ...Object.keys(EMULATOR_ONLY_THROUGH_A_HARNESS)].filter((file) => !Object.hasOwn(reaching, file)), [], 'every listed tool still reaches it (else take it off its list)');
  // An emulator-only tool reaches the SDK only through a harness under tests/integration/, or refuses without the emulator itself.
  for (const file of Object.keys(EMULATOR_ONLY_THROUGH_A_HARNESS)) {
    const refusesItself = /process\.env\.FIRESTORE_EMULATOR_HOST/.test(executableSource(fs.readFileSync(path.join(repoRoot, file), 'utf8')));
    assert.ok(refusesItself || reaching[file].every((why) => why.startsWith('tests/integration/')), `${file}: ${reaching[file].join('; ')}`);
  }
});

test('no file under scripts/ loads by a computed name but those listed', () => {
  const computed = scriptFiles().filter((file) => loadsByAComputedName(fs.readFileSync(path.join(repoRoot, file), 'utf8'))).sort();
  assert.deepEqual(computed.filter((file) => !COMPUTED.has(file)), [], 'a load names its module as one literal, so this test can see what it loads');
  assert.deepEqual([...COMPUTED].filter((file) => !computed.includes(file)), [], 'every listed file still does (else take it off the list)');
});

test('no file under scripts/ reaches a computed loader but those listed', () => {
  const using = scriptFiles().filter((file) => !COMPUTED.has(file) && walkFrom(repoRoot, file, COMPUTED).computedLoaders.length).sort();
  assert.deepEqual(using.filter((file) => !Object.hasOwn(REACHES_A_COMPUTED_LOADER, file)), [], 'a file that uses a loader by computed name could load anything: list it, with why');
  assert.deepEqual(Object.keys(REACHES_A_COMPUTED_LOADER).filter((file) => !using.includes(file)), [], 'every listed file still does (else take it off the list)');
});

/** A made-up repository: functions/index.js initialises on load, the one opener, and the given files. */
const madeUpRepository = (files) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'one-opener-'));
  const all = {
    'functions/index.js': "const { initializeApp } = require('firebase-admin/app');\ninitializeApp();\nexports.x = 1;\n",
    'functions/lib/plain.js': "exports.add = (a, b) => a + b;\n",
    'functions/lib/startsTheApp.js': "require('../index.js');\nexports.y = 2;\n",
    [THE_OPENER]: "import { initializeApp } from 'firebase-admin/app';\nexport const openDatabase = () => initializeApp();\n",
    'scripts/functions-manifest.mjs': "import { createRequire } from 'node:module';\nexport const functionsManifest = (dir) => createRequire(import.meta.url)(dir);\n",
    ...files,
  };
  for (const [file, text] of Object.entries(all)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  }
  return root;
};
const walkMadeUp = (source) => {
  const root = madeUpRepository({ 'scripts/made-up-tool.mjs': source });
  try {
    return walkFrom(root, 'scripts/made-up-tool.mjs', new Set(['scripts/functions-manifest.mjs']));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
};
const FUNCTIONS_REQUIRE = "import { createRequire } from 'node:module';\nconst r = createRequire(new URL('../functions/index.js', import.meta.url));\n";

test('the re-check of 6e60d81b: each of the audit\'s cases reaches the SDK in the walk, or a computed loader', () => {
  for (const [source, expected] of [
    // The case that ran for real: functions/index.js initialises on load, and getFirestore() then works.
    [`${FUNCTIONS_REQUIRE}r('./index.js');\nconst { getFirestore } = r('firebase-admin/firestore');\ngetFirestore().collection('grades').get();`, /functions\/index\.js/],
    [`${FUNCTIONS_REQUIRE}const { getFirestore } = r('firebase-admin/firestore');`, /firebase-admin\/firestore \(for more than FieldValue/],
    [`${FUNCTIONS_REQUIRE}const admin = r('../functions/node_modules/firebase-admin');`, /a path into node_modules\/firebase-admin/],
    ["import { createRequire } from 'node:module';\nconst admin = createRequire(import.meta.url)('/opt/app/functions/node_modules/firebase-admin/lib/app');", /a path into node_modules\/firebase-admin/],
    [`${FUNCTIONS_REQUIRE}const { y } = r('./lib/startsTheApp.js');`, /functions\/index\.js/],
    ["import '../functions/lib/startsTheApp.js';", /functions\/index\.js/],
    ["const { Firestore } = await import('@google-cloud/firestore');", /@google-cloud\/firestore/],
    // The earlier rounds' cases still: each a load of an opening part.
    ["import { getApp } from 'firebase-admin/app';\nimport { getAuth } from 'firebase-admin/auth';\ngetAuth(getApp('name'));", /firebase-admin\/app/],
    ["import admin from 'firebase-admin';\nadmin.app('x').auth();", /firebase-admin/],
    ["const { cert } = require('firebase-admin/app');\ncert('/key.json');", /firebase-admin\/app/],
    [`${FUNCTIONS_REQUIRE}const { getStorage } = r('firebase-admin/storage');`, /firebase-admin\/storage/],
    ["import { GoogleAuth } from 'google-auth-library';", /google-auth-library/],
    ["const { google } = require('googleapis');", /googleapis/],
    [`${FUNCTIONS_REQUIRE}const db = r('firebase-admin/firestore').getFirestore();`, /firebase-admin\/firestore \(its getFirestore\)/],
    ["import * as firestore from 'firebase-admin/firestore';", /firebase-admin\/firestore \(for more than/],
  ]) {
    const { reachesTheSdk } = walkMadeUp(source);
    assert.ok(reachesTheSdk.some((why) => expected.test(why)), `${source}\n-> ${JSON.stringify(reachesTheSdk)}`);
  }
  // A listed loader used as a loader: reached, so the file using it must be listed.
  assert.deepEqual(walkMadeUp("import { functionsManifest } from './functions-manifest.mjs';\nfunctionsManifest('/anywhere');").computedLoaders, ['scripts/functions-manifest.mjs']);
});

test('what reaches nothing: the opener, the three Firestore values, and code that loads no SDK', () => {
  for (const source of [
    "import { openDatabase } from './lib/districtDataCli.mjs';\nopenDatabase('demo-x');",
    `${FUNCTIONS_REQUIRE}const { FieldValue, Timestamp } = r('firebase-admin/firestore');`,
    "import { FieldPath } from 'firebase-admin/firestore';",
    `${FUNCTIONS_REQUIRE}const id = r('firebase-admin/firestore').FieldPath.documentId();`,
    "import { createRequire } from 'node:module';\nconst t = createRequire(new URL('../functions/index.js', import.meta.url))('firebase-admin/firestore').Timestamp;",
    `${FUNCTIONS_REQUIRE}const { add } = r('./lib/plain.js');`,
    "import { createRequire } from 'node:module';\nconst { FieldValue } = createRequire(import.meta.url)('firebase-admin/firestore');",
    "// require('../functions/index.js');\nconst packages = ['firebase-admin', 'node_modules'];",
  ]) {
    const { reachesTheSdk, computedLoaders } = walkMadeUp(source);
    assert.deepEqual([reachesTheSdk, computedLoaders], [[], []], source);
  }
});

test('the re-check of c64d500b: each way round the literal scan is seen', () => {
  for (const source of [
    "const app = await import('firebase-' + 'admin/app');",
    "const name = ['firebase', 'admin'].join('-');\nconst admin = require(name);",
    "const admin = functionsRequire(`firebase-${'admin'}`);",
    "const sdk = await import(process.env.SDK);",
    "const { initializeApp } = require(\n  'firebase-admin/app' + '');",
    "const r = createRequire(import.meta.url);\nconst admin = r('firebase-' + 'admin');",
    "const load = require;\nconst admin = load(['firebase', 'admin'].join('-'));",
  ]) assert.equal(loadsByAComputedName(source), true, source);
  for (const source of [
    "const x = require('./lib/thing.js');",
    "const y = await import('node:fs');",
    "const z = functionsRequire(`./lib/a.js`);",
    "const require2 = createRequire(import.meta.url);",
    "math.import({ ln: Math.log }, { override: true });",
    "const p = functionsRequire.resolve('./lib/x.js');",
  ]) assert.equal(loadsByAComputedName(source), false, source);
});
