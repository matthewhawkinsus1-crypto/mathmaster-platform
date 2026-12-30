// EVERY OPERATOR TOOL STATES WHAT IT DOES WITH NO FLAGS, AND DOES ONLY THAT.
//
// An operator tool is a script under scripts/ (not scripts/lib/) that loads
// the Firebase Admin SDK, directly or through a scripts/lib module that does
// (scripts/lib/districtDataCli.mjs opens the database for most of them). Each
// is listed here with its default, the thing it does when run with no
// arguments at all. Each is then run that way, with no emulator and no
// credentials in its environment, under a guard that refuses every network
// connection (tests/platform/helpers/operatorToolGuard.mjs), and must:
//   - initialise no Firebase app and look up no credential,
//   - attempt no network connection and no DNS lookup,
//   - write no file,
//   - exit as its default says: 0 for a plan or an offline read, non-zero for
//     a refusal.
// A new tool cannot arrive unaudited: one missing from the list fails here.
// See docs/plans/2026-12-11-operator-tools-safety-audit.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve('.');
const GUARD = path.resolve('tests/platform/helpers/operatorToolGuard.mjs');

// plan      prints a plan or a dry run of what it would do, opens nothing, exits 0
// offline   reads files of this repository only, opens no project, exits 0
// refuses   needs flags it was not given (a project, a district, an export): says which, exits non-zero
// emulator  runs only against the local emulators, refuses without them, exits non-zero
//
// (scripts/measure-same-district-rows.mjs is not one: it loads the Admin SDK only
// through the emulator test harness, which refuses anything but the emulators.)
export const OPERATOR_TOOLS = Object.freeze({
  'scripts/apply-upward-regrade.mjs': 'refuses',
  'scripts/audit-systems-shapes.mjs': 'offline',
  'scripts/backfill-classroom-link-teachers.mjs': 'refuses',
  'scripts/backfill-district-claims.mjs': 'refuses',
  'scripts/backfill-district.mjs': 'plan',
  'scripts/backfill-mastery-scoring.mjs': 'refuses',
  'scripts/backfill-test-cycle-evidence.mjs': 'refuses',
  'scripts/copy-district-settings.mjs': 'plan',
  'scripts/clean-up-readiness-records.mjs': 'refuses',
  'scripts/count-blank-attempts.mjs': 'refuses',
  'scripts/count-late-arrivals.mjs': 'refuses',
  'scripts/district-readiness.mjs': 'refuses',
  'scripts/export-district-data.mjs': 'refuses',
  'scripts/grant-late-passes.mjs': 'refuses',
  'scripts/mark-district-ended.mjs': 'refuses',
  'scripts/migrate-integrity-override-notes.mjs': 'refuses',
  'scripts/pay-late-pass-bonus.mjs': 'refuses',
  'scripts/probe-live-challenge-standings-fanout.mjs': 'refuses',
  'scripts/profile-live-challenge-standings.mjs': 'emulator',
  'scripts/purge-district-accounts.mjs': 'refuses',
  'scripts/purge-district-data.mjs': 'refuses',
  'scripts/count-labs-not-named-by-lesson.mjs': 'refuses',
  'scripts/count-leftover-accounts.mjs': 'refuses',
  'scripts/count-readiness-records.mjs': 'refuses',
  'scripts/purge-students.mjs': 'refuses',
  'scripts/repair-match-recognitions.mjs': 'refuses',
  // An offline dry run from the lesson file, which writes its report under
  // recovery-reports/ (git-ignored) in this repository: not run here, so the
  // test leaves no file behind. It opens no project without --project.
  'scripts/recovery-v2-upgrade.mjs': 'offline, writes a report: not run',
  'scripts/remove-path-choice-misses-from-mastery.mjs': 'refuses',
  'scripts/report-assignment-calculator-settings.mjs': 'refuses',
  'scripts/report-assignment-key-exposure.mjs': 'refuses',
  'scripts/report-classroom-regrade-candidates.mjs': 'refuses',
  'scripts/report-grader-gaps-2-regrade.mjs': 'refuses',
  'scripts/report-legacy-step-queue.mjs': 'refuses',
  'scripts/report-literal-questions-without-a-key.mjs': 'refuses',
  'scripts/report-live-path-bank-drift.mjs': 'refuses',
  'scripts/report-mastered-without-harder-right.mjs': 'refuses',
  'scripts/report-ordered-pair-text-keys.mjs': 'refuses',
  'scripts/report-path-choice-id-regrade.mjs': 'refuses',
  'scripts/report-practice-pass-teams-changes.mjs': 'refuses',
  'scripts/report-record-readers.mjs': 'refuses',
  'scripts/report-roster-file.mjs': 'refuses',
  'scripts/report-sat-factor-regrade.mjs': 'refuses',
  'scripts/scheduled-runs-report.mjs': 'refuses',
  'scripts/report-step-key-credit-changes.mjs': 'refuses',
  'scripts/report-unfinished-and-long-answers.mjs': 'refuses',
  'scripts/report-unverified-teacher-sign-ins.mjs': 'refuses',
  'scripts/restore-question-repair-copies.mjs': 'refuses',
  'scripts/maintenance-mode.mjs': 'refuses',
  'scripts/rewrite-record-readers.mjs': 'refuses',
  'scripts/scrub-live-challenge-public-ranks.mjs': 'refuses',
  'scripts/seal-teacher-tokens.mjs': 'refuses',
  'scripts/set-district-rules-flag.mjs': 'refuses',
  'scripts/student-identity-repair.mjs': 'refuses',
  'scripts/undo-demo-people.mjs': 'refuses',
  'scripts/undo-district-backfill.mjs': 'refuses',
  'scripts/undo-readiness-clean-up.mjs': 'refuses',
  'scripts/write-district-record.mjs': 'plan',
  'scripts/set-district-messaging-switches.mjs': 'refuses',
  'scripts/write-demo-people.mjs': 'refuses',
});
const NOT_RUN = Object.keys(OPERATOR_TOOLS).filter((file) => OPERATOR_TOOLS[file].endsWith(': not run'));

// LOADING THE ADMIN SDK, as text: any call whose argument is the package's name
// (require, a createRequire'd function such as functionsRequire, a dynamic
// import), or a static import from it.
const LOADS_ADMIN = /\(\s*['"]firebase-admin(?:\/[\w-]+)?['"]\s*\)|\bfrom\s+['"]firebase-admin(?:\/[\w-]+)?['"]|['"`][^'"`\n]*node_modules\/firebase-admin(?:\/[\w-]+)?['"`]/;
const IMPORTS_LIB = /(?:from\s+|import\s*\(\s*|require\(\s*)['"]\.\/lib\/([\w.-]+)['"]/g;
const scriptsIn = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.(?:mjs|js|cjs)$/.test(entry.name))
  .map((entry) => `${dir}/${entry.name}`);

/** Every script under scripts/ that loads the Admin SDK, itself or through a scripts/lib module that does. */
export const operatorToolsFound = (root = ROOT) => {
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
  const adminLibs = new Set(scriptsIn('scripts/lib').filter((file) => LOADS_ADMIN.test(read(file))).map((file) => path.basename(file)));
  return scriptsIn('scripts').filter((file) => {
    const text = read(file);
    if (LOADS_ADMIN.test(text)) return true;
    return [...text.matchAll(IMPORTS_LIB)].some((match) => adminLibs.has(match[1]));
  }).sort();
};

const runWithNoArguments = (file) => new Promise((resolve) => {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'operator-tool-'));
  const log = path.join(scratch, 'guard.jsonl');
  // No emulator, no credentials, no project from the environment: only what a bare shell would hand it.
  const env = { PATH: process.env.PATH, HOME: scratch, CLOUDSDK_CONFIG: scratch, OPERATOR_TOOL_GUARD_LOG: log };
  const child = spawn(process.execPath, ['--import', GUARD, file], { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  child.stdout.on('data', (chunk) => { output += chunk; });
  child.stderr.on('data', (chunk) => { output += chunk; });
  const timer = setTimeout(() => child.kill('SIGKILL'), 60000);
  child.on('close', (code, signal) => {
    clearTimeout(timer);
    const events = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line)) : [];
    fs.rmSync(scratch, { recursive: true, force: true });
    resolve({ file, code, signal, events, output });
  });
});

/** Whether one run did what the tool's stated default says, as a list of what it did not. */
export const breachesOf = (run, stated) => {
  const breaches = run.events.map((event) => `${event.kind}${event.detail ? ` (${event.detail})` : ''}`);
  if (run.signal) breaches.push(`killed by ${run.signal}`);
  else if (['plan', 'offline'].includes(stated) && run.code !== 0) breaches.push(`exit ${run.code}, but "${stated}" exits 0`);
  else if (['refuses', 'emulator'].includes(stated) && run.code === 0) breaches.push(`exit 0, but "${stated}" exits non-zero`);
  return breaches;
};

test('what counts as loading the Admin SDK', () => {
  const loads = (text) => LOADS_ADMIN.test(text);
  assert.equal(loads("import { initializeApp } from 'firebase-admin/app';"), true, 'a static import');
  assert.equal(loads("import admin from 'firebase-admin';"), true, 'a static import of the package');
  assert.equal(loads("const { getFirestore } = await import('firebase-admin/firestore');"), true, 'a dynamic import');
  assert.equal(loads("const admin = require('firebase-admin');"), true, 'a require');
  assert.equal(loads("const { getAuth } = functionsRequire('firebase-admin/auth');"), true, "a createRequire'd function");
  assert.equal(loads("const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));"), true, 'a require by its path in node_modules');
  assert.equal(loads("// firebase-admin is the functions' SDK"), false, 'a mention is not a load');
  assert.equal(loads("const packages = ['firebase-admin', 'firebase-functions'];"), false, 'a name in a list is not a load');
});

test('every script that loads the Firebase Admin SDK is listed, with what it does with no flags', () => {
  const found = operatorToolsFound();
  assert.ok(found.length >= 36, `expected the operator tools to be found, saw ${found.length}`);
  const missing = found.filter((file) => !Object.hasOwn(OPERATOR_TOOLS, file));
  assert.deepEqual(missing, [], 'a new operator tool: add it to OPERATOR_TOOLS with its default, once it opens nothing and writes nothing without flags');
  const gone = Object.keys(OPERATOR_TOOLS).filter((file) => !found.includes(file));
  assert.deepEqual(gone, [], 'listed but no longer an operator tool (or gone): take it off the list');
  assert.deepEqual(NOT_RUN, ['scripts/recovery-v2-upgrade.mjs'], 'a tool that is not run here is the exception, with its reason');
});

test('with no flags, no operator tool opens Firebase, reaches the network or writes a file, and each exits as its default says', async () => {
  const tools = Object.keys(OPERATOR_TOOLS).filter((file) => !NOT_RUN.includes(file));
  const runs = [];
  for (let start = 0; start < tools.length; start += 6) {
    // eslint-disable-next-line no-await-in-loop
    runs.push(...await Promise.all(tools.slice(start, start + 6).map(runWithNoArguments)));
  }
  const breaches = runs.map((run) => ({ file: run.file, breaches: breachesOf(run, OPERATOR_TOOLS[run.file]) })).filter((entry) => entry.breaches.length);
  assert.deepEqual(breaches, []);
});

test('the guard itself refuses the network and notes a Firebase app, a credential and a file', async () => {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'operator-tool-guard-'));
  try {
    const probe = path.join(scratch, 'probe.mjs');
    const written = path.join(scratch, 'written.txt');
    fs.writeFileSync(probe, [
      "import fs from 'node:fs';",
      "import net from 'node:net';",
      "import { createRequire } from 'node:module';",
      `const functionsRequire = createRequire(${JSON.stringify(path.join(ROOT, 'functions/index.js'))});`,
      "const { initializeApp, applicationDefault } = functionsRequire('firebase-admin/app');",
      "import dns from 'node:dns';",
      "initializeApp({ credential: applicationDefault(), projectId: 'guard-probe' });",
      `fs.writeFileSync(${JSON.stringify(written)}, 'x');`,
      "try { new net.Socket().connect(443, '203.0.113.1'); } catch {}",
      "try { dns.lookup('example.com', () => {}); } catch {}",
      '',
    ].join('\n'));
    const log = path.join(scratch, 'guard.jsonl');
    const { spawnSync } = await import('node:child_process');
    spawnSync(process.execPath, ['--import', GUARD, probe], { env: { PATH: process.env.PATH, HOME: scratch, OPERATOR_TOOL_GUARD_LOG: log }, encoding: 'utf8' });
    const kinds = fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line).kind);
    assert.deepEqual([...new Set(kinds)].sort(), ['credential', 'dns', 'file', 'initializeApp', 'network']);
    assert.deepEqual(breachesOf({ code: 2, signal: null, events: [{ kind: 'network', detail: '203.0.113.1' }, { kind: 'initializeApp', detail: null }] }, 'refuses'), ['network (203.0.113.1)', 'initializeApp']);
    assert.deepEqual(breachesOf({ code: 2, signal: null, events: [] }, 'refuses'), []);
    assert.deepEqual(breachesOf({ code: 0, signal: null, events: [] }, 'refuses'), ['exit 0, but "refuses" exits non-zero']);
    assert.deepEqual(breachesOf({ code: 1, signal: null, events: [] }, 'plan'), ['exit 1, but "plan" exits 0']);
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
});
