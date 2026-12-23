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
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { THE_OPENER, codeFilesUnder, everyFileUnder, loaderNames, newWalkMemo, walkFrom, withoutComments } from './helpers/scriptLoadGraph.mjs';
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
  // The fourth pass on 393ab921 (N1): seen once the client SDK counted; both refuse without FIRESTORE_EMULATOR_HOST.
  'scripts/generate-district-isolation-matrix.mjs': 'writes the rules isolation matrix through the rules harness (the client SDK)',
  'scripts/measure-same-district-rows.mjs': 'measures same-district rows through the callable harness',
  'scripts/profile-live-challenge-standings.mjs': 'profiles Live Challenge standings; refuses without FIRESTORE_EMULATOR_HOST',
  'scripts/rehearse-student-assignment-overrides-migration.mjs': 'rehearses the overrides migration through the persistence harness',
  'scripts/rules-change-worklist.mjs': 'measures a rules change\'s worklist through the rules harness (the client SDK)',
});

/**
 * Tools that run the deployed rule's own code, whose module graph loads googleapis (the Classroom and Drive clients,
 * functions/lib/classroom.js, used only with a teacher's stored OAuth tokens): what they open in the project goes
 * through the one opener. Listed with why; a line each. A listed file is accepted ONLY while every reason the walk
 * gives is googleapis loaded by a file under functions/: anything else it reaches fails as for any tool.
 */
export const REACHES_GOOGLEAPIS_ONLY_THROUGH_DEPLOYED_CODE = Object.freeze({
  'scripts/purge-students.mjs': 'runs the deletion rule (functions/lib/studentDeletionBatch.js), which loads functions/accountsFunctions.js and so functions/lib/classroom.js; it opens Firestore and Auth through the opener',
});
const ONLY_GOOGLEAPIS_FROM_DEPLOYED_CODE = (why) => why.length > 0 && why.every((reason) => /^functions(?:-path-admin)?\/[^:]+: googleapis(?:\/|$)/.test(reason));
/** Whether a file the walk says reaches the SDK (for `why`) is one of the listed exceptions. */
const acceptedAsListed = (file, why) => Object.hasOwn(OLDER_TOOLS_THAT_OPEN_THE_SDK, file) || Object.hasOwn(EMULATOR_ONLY_THROUGH_A_HARNESS, file)
  || (Object.hasOwn(REACHES_GOOGLEAPIS_ONLY_THROUGH_DEPLOYED_CODE, file) && ONLY_GOOGLEAPIS_FROM_DEPLOYED_CODE(why));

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
  'scripts/check-whole-bank.mjs': 'reads the banks and marks them, through lib/pathBankAnswerSweep.mjs and the parity audit\'s lesson list',
  'scripts/lib/wholeBank/lessonItems.mjs': 'the parity audit\'s list of lesson files',
  'scripts/lib/wholeBank/pathRows.mjs': 'issues and marks a question through lib/pathBankAnswerSweep.mjs',
  'scripts/lib/wholeBank/run.mjs': 'the whole-bank check: the two files above',
  'scripts/lib/wholeBank/worker.mjs': 'the whole-bank check: the two files above',
});

const scriptFiles = () => codeFilesUnder(repoRoot, 'scripts');
const COMPUTED = new Set(Object.keys(LOADS_BY_A_COMPUTED_NAME));
// The repository's load graph, walked once per file under scripts/ and shared by every test that reads it (the
// audit's capacity finding: walked again per test, this file came near the text-pinned checker's ten-minute cap).
const REPO_MEMO = newWalkMemo();
const repoWalks = new Map();
const walkOfScript = (file) => {
  if (!repoWalks.has(file)) repoWalks.set(file, walkFrom(repoRoot, file, COMPUTED, REPO_MEMO));
  return repoWalks.get(file);
};

test('no file under scripts/ can reach an initialised Admin SDK but through the one opener, except the older tools listed', () => {
  const files = scriptFiles();
  assert.ok(files.length > 100, `scripts/ was read (${files.length} files)`);
  const reaching = Object.fromEntries(files.map((file) => [file, walkOfScript(file).reachesTheSdk]).filter(([, why]) => why.length));
  assert.ok(walkFrom(repoRoot, THE_OPENER).reachesTheSdk.length === 0, 'the walk stops at the opener');
  const unlisted = Object.entries(reaching).filter(([file, why]) => file !== THE_OPENER && !acceptedAsListed(file, why));
  assert.deepEqual(unlisted, [], 'a new tool opens the SDK through scripts/lib/districtDataCli.mjs (openDatabase, openAccountsAndDatabase, openAdminServices, openServices)');
  // The lists may only shrink: a listed tool that no longer reaches the SDK itself leaves its list.
  assert.deepEqual([...Object.keys(OLDER_TOOLS_THAT_OPEN_THE_SDK), ...Object.keys(EMULATOR_ONLY_THROUGH_A_HARNESS), ...Object.keys(REACHES_GOOGLEAPIS_ONLY_THROUGH_DEPLOYED_CODE)].filter((file) => !Object.hasOwn(reaching, file)), [], 'every listed tool still reaches it (else take it off its list)');
  // The check itself: googleapis from deployed code only is accepted; anything more is not.
  assert.equal(ONLY_GOOGLEAPIS_FROM_DEPLOYED_CODE(['functions/lib/classroom.js: googleapis/build/src/apis/classroom']), true);
  assert.equal(ONLY_GOOGLEAPIS_FROM_DEPLOYED_CODE(['functions/lib/classroom.js: googleapis', 'scripts/purge-students.mjs: firebase-admin/app']), false);
  assert.equal(ONLY_GOOGLEAPIS_FROM_DEPLOYED_CODE(['scripts/lib/x.mjs: googleapis']), false);
  assert.equal(ONLY_GOOGLEAPIS_FROM_DEPLOYED_CODE(['functions/lib/x.js: google-auth-library']), false);
  assert.equal(ONLY_GOOGLEAPIS_FROM_DEPLOYED_CODE(['functions/index.js (initialises the SDK when loaded)']), false);
  assert.equal(ONLY_GOOGLEAPIS_FROM_DEPLOYED_CODE([]), false);
  assert.equal(acceptedAsListed('scripts/purge-students.mjs', ['functions/lib/classroom.js: googleapis/build/src/apis/drive']), true);
  assert.equal(acceptedAsListed('scripts/purge-students.mjs', ['functions/lib/classroom.js: googleapis', 'scripts/purge-students.mjs: firebase-admin/app']), false, 'a listed tool that reaches anything more fails');
  assert.equal(acceptedAsListed('scripts/another-tool.mjs', ['functions/lib/classroom.js: googleapis']), false, 'an unlisted tool fails');
});

test('each emulator-only tool, run with no emulator, refuses and opens nothing: its exemption is proved by what it does', () => {
  for (const file of Object.keys(EMULATOR_ONLY_THROUGH_A_HARNESS)) {
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'emulator-only-'));
    try {
      const log = path.join(scratch, 'guard.jsonl');
      // A bare shell's environment: no emulator host, no credentials, no project.
      const run = spawnSync(process.execPath, ['--import', path.join(repoRoot, 'tests/platform/helpers/operatorToolGuard.mjs'), file],
        { cwd: repoRoot, encoding: 'utf8', timeout: 60000, env: { PATH: process.env.PATH, HOME: scratch, CLOUDSDK_CONFIG: scratch, OPERATOR_TOOL_GUARD_LOG: log } });
      const events = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line)) : [];
      assert.notEqual(run.status, 0, `${file} refuses without an emulator`);
      assert.deepEqual(events.filter((event) => event.kind !== 'file'), [], `${file}: no Firebase app, credential, network or lookup`);
    } finally {
      fs.rmSync(scratch, { recursive: true, force: true });
    }
  }
});

test('no file under scripts/ loads by a computed name but those listed', () => {
  const computed = scriptFiles().filter((file) => loadsByAComputedName(fs.readFileSync(path.join(repoRoot, file), 'utf8'))).sort();
  assert.deepEqual(computed.filter((file) => !COMPUTED.has(file)), [], 'a load names its module as one literal, so this test can see what it loads');
  assert.deepEqual([...COMPUTED].filter((file) => !computed.includes(file)), [], 'every listed file still does (else take it off the list)');
});

test('no file under scripts/ reaches a computed loader but those listed', () => {
  const using = scriptFiles().filter((file) => !COMPUTED.has(file) && walkOfScript(file).computedLoaders.length).sort();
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
    'package.json': JSON.stringify({ name: 'made-up', type: 'module', imports: { '#opens': './scripts/lib/opensItself.mjs' } }),
    'scripts/lib/opensItself.mjs': "import admin from 'firebase-admin';\nexport default admin;\n",
    'packages/opener/package.json': JSON.stringify({ name: 'opener', main: 'lib/main.mjs' }),
    'packages/opener/lib/main.mjs': "export { default } from 'firebase-admin';\n",
    'functions/lib/usesGoogleapis.js': "const { google } = require('googleapis');\nexports.google = google;\n",
    'functions/node_modules/firebase-admin/package.json': JSON.stringify({ name: 'firebase-admin', main: 'index.js' }),
    'functions/node_modules/firebase-admin/index.js': 'module.exports = {};\n',
    ...files,
  };
  for (const [file, text] of Object.entries(all)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  }
  return root;
};
const walkMadeUpWith = (source) => {
  const root = madeUpRepository({ 'scripts/made-up-tool.mjs': source });
  try {
    return walkFrom(root, 'scripts/made-up-tool.mjs', new Set(['scripts/functions-manifest.mjs']));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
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
    // The fourth pass on 393ab921 (N1): the rest of Google's client packages, the client SDK and the CLI among them.
    ...['firebase-tools', 'firebase/firestore', 'firebase/app', '@firebase/firestore', 'google-gax', 'googleapis-common', 'gtoken', 'gaxios',
      'gcp-metadata', '@grpc/grpc-js', '@googleapis/sqladmin', '@google-cloud/pubsub', 'firebase-functions/v2/https']
      .map((name) => [`const loaded = await import('${name}');`, new RegExp(`: ${name.replace(/[/.]/g, '\\$&')}$`)]),
    ["import { createRequire } from 'node:module';\nconst cli = createRequire(import.meta.url)('/opt/app/node_modules/firebase-tools/lib/index.js');", /a path into node_modules\/firebase-tools/],
    [`${FUNCTIONS_REQUIRE}const db = r('firebase-admin/firestore').getFirestore();`, /firebase-admin\/firestore \(its getFirestore\)/],
    ["import * as firestore from 'firebase-admin/firestore';", /firebase-admin\/firestore \(for more than/],
  ]) {
    const { reachesTheSdk } = walkMadeUp(source);
    assert.ok(reachesTheSdk.some((why) => expected.test(why)), `${source}\n-> ${JSON.stringify(reachesTheSdk)}`);
  }
  // A load that names no package but resolves into one (a package.json "imports" alias): the resolved path counts.
  const aliased = madeUpRepository({
    'package.json': JSON.stringify({ name: 'made-up', type: 'module', imports: { '#client': 'gaxios' } }),
    'node_modules/gaxios/package.json': JSON.stringify({ name: 'gaxios', main: 'index.js' }),
    'node_modules/gaxios/index.js': 'module.exports = {};\n',
    'scripts/made-up-tool.mjs': "import client from '#client';\n",
  });
  try {
    assert.deepEqual(walkFrom(aliased, 'scripts/made-up-tool.mjs').reachesTheSdk, ['scripts/made-up-tool.mjs: #client (a path into gaxios)']);
  } finally {
    fs.rmSync(aliased, { recursive: true, force: true });
  }
  // A listed loader used as a loader: reached, so the file using it must be listed.
  assert.deepEqual(walkMadeUp("import { functionsManifest } from './functions-manifest.mjs';\nfunctionsManifest('/anywhere');").computedLoaders, ['scripts/functions-manifest.mjs']);
});

test('walks that share a memo give each file its own answer: the same load text from two folders is two modules', () => {
  const root = madeUpRepository({
    'scripts/a/tool.mjs': "import './x.mjs';\n",
    'scripts/a/x.mjs': "import { initializeApp } from 'firebase-admin/app';\ninitializeApp();\n",
    'scripts/b/tool.mjs': "import './x.mjs';\n",
    'scripts/b/x.mjs': "export const plain = 1;\n",
  });
  try {
    const memo = newWalkMemo();
    for (const order of [['scripts/a/tool.mjs', 'scripts/b/tool.mjs'], ['scripts/b/tool.mjs', 'scripts/a/tool.mjs']]) {
      const shared = newWalkMemo();
      const walked = Object.fromEntries(order.map((file) => [file, walkFrom(root, file, new Set(), shared)]));
      assert.deepEqual(walked['scripts/a/tool.mjs'].reachesTheSdk, ['scripts/a/x.mjs: firebase-admin/app'], `a/x opens the SDK (${order[0]} first)`);
      assert.deepEqual(walked['scripts/b/tool.mjs'].reachesTheSdk, [], `b/x opens nothing (${order[0]} first)`);
    }
    // With a memo or without, every walk of this tree is the same.
    for (const file of ['scripts/a/tool.mjs', 'scripts/b/tool.mjs']) assert.deepEqual(walkFrom(root, file, new Set(), memo), walkFrom(root, file));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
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

test('the re-check of 1afd2ede: the lists are pinned by number, so one grows only with this test', () => {
  assert.deepEqual([OLDER_TOOLS_THAT_OPEN_THE_SDK, EMULATOR_ONLY_THROUGH_A_HARNESS, LOADS_BY_A_COMPUTED_NAME, REACHES_A_COMPUTED_LOADER, REACHES_GOOGLEAPIS_ONLY_THROUGH_DEPLOYED_CODE].map((list) => Object.keys(list).length), [25, 7, 23, 15, 1]);
});

test('every relative load from a file under scripts/ resolves, by Node\'s own resolver: none is left unread', () => {
  const unresolved = scriptFiles().flatMap((file) => walkOfScript(file).unresolved);
  assert.deepEqual([...new Set(unresolved)], []);
});

/**
 * Loads by a path outside the checkout: not the repository's code, so the walk neither resolves nor reads them, and
 * says so here, by name and by number (#783: this fallback into a global install exists in one container and not on
 * GitHub's runner, and the verdict must not depend on which). One grows only with this test.
 */
const LOADS_OUTSIDE_THE_CHECKOUT = Object.freeze([
  'scripts/run-draft-persistence-certification.mjs: /opt/node22/lib/node_modules/playwright/index.mjs',
]);
test('loads by a path outside the checkout are named and counted, never resolved or read', () => {
  const outside = [...new Set(scriptFiles().flatMap((file) => walkOfScript(file).outside))].sort();
  assert.deepEqual(outside, LOADS_OUTSIDE_THE_CHECKOUT);
  assert.equal(outside.length, 1);
});

test('#783: the walk\'s verdict on a load outside the checkout is the same whether or not the path exists', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'walk-root-'));
  const elsewhere = fs.mkdtempSync(path.join(os.tmpdir(), 'walk-elsewhere-'));
  try {
    // Outside the checkout: one that exists (and would reach the SDK if it were read), one that does not.
    fs.writeFileSync(path.join(elsewhere, 'present.mjs'), "import admin from 'firebase-admin';\nexport default admin;\n");
    const present = path.join(elsewhere, 'present.mjs');
    const absent = path.join(elsewhere, 'absent.mjs');
    fs.mkdirSync(path.join(root, 'scripts/lib'), { recursive: true });
    fs.writeFileSync(path.join(root, 'scripts/lib/inside.mjs'), 'export const x = 1;\n');
    const tool = (loads) => {
      fs.writeFileSync(path.join(root, 'scripts/tool.mjs'), `${loads.map((module) => `await import('${module}');`).join('\n')}\n`);
      return walkFrom(root, 'scripts/tool.mjs');
    };
    const withPresent = tool(['./lib/inside.mjs', present]);
    const withAbsent = tool(['./lib/inside.mjs', absent]);
    assert.deepEqual(withPresent.outside, [`scripts/tool.mjs: ${present}`]);
    assert.deepEqual(withAbsent.outside, [`scripts/tool.mjs: ${absent}`]);
    for (const answer of [withPresent, withAbsent]) {
      assert.deepEqual([answer.unresolved, answer.reachesTheSdk], [[], []], 'nothing outside is resolved or read: the same verdict either way');
    }
    // A relative path that climbs out of the checkout is outside too, decided by the path as written.
    const climbing = path.relative(path.join(root, 'scripts'), present).split(path.sep).join('/');
    assert.deepEqual(tool([climbing]).outside, [`scripts/tool.mjs: ${climbing}`]);
    // A load inside the checkout that does not resolve is still reported, never counted as outside.
    const missing = tool(['./lib/missing.mjs']);
    assert.deepEqual([missing.unresolved, missing.outside], [['scripts/tool.mjs: ./lib/missing.mjs'], []]);
    const missingAbsolute = tool([path.join(root, 'scripts/lib/missing.mjs')]);
    assert.deepEqual([missingAbsolute.unresolved, missingAbsolute.outside], [[`scripts/tool.mjs: ${path.join(root, 'scripts/lib/missing.mjs')}`], []]);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(elsewhere, { recursive: true, force: true });
  }
});

const SDK_NAMED = /firebase-admin|@google-cloud\/|google-auth-library|googleapis(?!\\?\.com)/;
test('every file under scripts/, of any kind, is one the walk reads or one that names no SDK; no link', () => {
  const { files, links } = everyFileUnder(repoRoot, 'scripts');
  assert.deepEqual(links, [], 'a symbolic link under scripts/ could lead the walk, or node, anywhere');
  const kinds = new Set(files.map((file) => path.extname(file)));
  assert.deepEqual([...kinds].filter((kind) => !['.mjs', '.cjs', '.js', '.json', '.sh', '.py'].includes(kind)), [], 'a file of a kind nobody checks (or with no extension)');
  for (const file of files.filter((name) => /\.(?:sh|py)$/.test(name))) {
    const lines = fs.readFileSync(path.join(repoRoot, file), 'utf8').split('\n').filter((line) => !/^\s*#/.test(line));
    assert.deepEqual(lines.filter((line) => SDK_NAMED.test(line)), [], `${file} names no SDK package`);
    // A script it runs with node is one that installs the runtime guard first.
    for (const line of lines) {
      for (const match of line.matchAll(/\bnode\s+(?:"?\$REPO_ROOT\/)?"?(scripts\/[\w./-]+\.m?js)/g)) {
        const first = withoutComments(fs.readFileSync(path.join(repoRoot, match[1]), 'utf8')).match(/^import\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/m)?.[1];
        assert.equal(first && path.resolve(path.dirname(path.join(repoRoot, match[1])), first), path.join(repoRoot, 'scripts/lib/operatorLoadGuard.mjs'), `${file} runs ${match[1]}, which installs the guard first`);
      }
    }
  }
});

test('the re-check of 1afd2ede: the walk reads as JavaScript does, resolves as Node does, and says what it could not resolve', () => {
  // A "/*" inside a string hides nothing; a load written inside a message is not a load.
  assert.match(withoutComments('const s = "/*"; require("firebase-admin"); "*/";'), /require\("firebase-admin"\)/);
  assert.match(withoutComments('const re = /\\/\\*/g; require("x"); // gone'), /require\("x"\);\s*$/);
  assert.doesNotMatch(withoutComments('a(); /* require("y") */ b(); // require("z")'), /require/);
  for (const [source, expected] of [
    ['const s = "/*";\nconst admin = require(\'firebase-admin\');\nconst t = "*/";', /firebase-admin/],
    [`${FUNCTIONS_REQUIRE}const app = r(\`./node_modules/firebase-admin\`);`, /a path into firebase-admin|node_modules\/firebase-admin/],
    ["import x from '#opens';", /firebase-admin/],
    ["import '../packages/opener';", /firebase-admin/],
    ["const { google } = require('googleapis');", /googleapis/],
    // The fourth pass on 393ab921 (N1): the rest of Google's client packages, the client SDK and the CLI among them.
    ...['firebase-tools', 'firebase/firestore', 'firebase/app', '@firebase/firestore', 'google-gax', 'googleapis-common', 'gtoken', 'gaxios',
      'gcp-metadata', '@grpc/grpc-js', '@googleapis/sqladmin', '@google-cloud/pubsub', 'firebase-functions/v2/https']
      .map((name) => [`const loaded = await import('${name}');`, new RegExp(`: ${name.replace(/[/.]/g, '\\$&')}$`)]),
    ["import { createRequire } from 'node:module';\nconst cli = createRequire(import.meta.url)('/opt/app/node_modules/firebase-tools/lib/index.js');", /a path into node_modules\/firebase-tools/],
  ]) {
    const { reachesTheSdk } = walkMadeUpWith(source);
    assert.ok(reachesTheSdk.some((why) => expected.test(why)), `${source}\n-> ${JSON.stringify(reachesTheSdk)}`);
  }
  assert.deepEqual(walkMadeUpWith("throw new Error('load it with require(\"./<name>Functions\")');").unresolved, [], 'text in a message');
  assert.deepEqual(walkMadeUpWith("import './no-such-file.mjs';").unresolved, ['scripts/made-up-tool.mjs: ./no-such-file.mjs']);
  // Deployed code may use a Google client; a tool reaching it through deployed code reaches the client.
  assert.ok(walkMadeUpWith(`${FUNCTIONS_REQUIRE}r('./lib/usesGoogleapis.js');`).reachesTheSdk.some((why) => /googleapis/.test(why)));
});
