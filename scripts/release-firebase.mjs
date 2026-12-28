#!/usr/bin/env node
/*
 * ONE COMMAND FOR A MATHMASTER RELEASE.
 *
 * Works out what changed since the build that is live, deploys only what that
 * requires, in a safe order, with the Cloud Functions in small paced groups,
 * proves the functions now serve this commit, and writes a report that says
 * what shipped, what did not, how to finish it, and how to roll back. The
 * report is written before the first step and again after every step, so a run
 * cut off part-way (a closed terminal, a lost Cloud Shell) still leaves what it
 * did and the command that finishes it (`resumeCommand`). Run it inside tmux
 * or screen all the same.
 *
 *   node scripts/release-firebase.mjs                     # plan only (default)
 *   node scripts/release-firebase.mjs --execute           # deploy the plan
 *   node scripts/release-firebase.mjs --whats-live        # which commit each part runs
 *
 * Options
 *   --since <ref|live>    base to diff against (default: live — the gitSha in
 *                         https://<project>.web.app/mathmaster-build.json)
 *   --only a,b            targets to deploy regardless of the diff:
 *                         indexes, functions, path-admin, rules, database, hosting
 *                         (functions here is the whole default codebase)
 *   --functions a,b       exact default-codebase functions (implies functions)
 *                         and nothing else, unless --only names more targets
 *   --group-size N        functions per group (default 8)
 *   --pause-seconds N     pause between groups (default 45)
 *   --max-attempts N      tries per group (and per verify) before giving up (default 3)
 *   --continue-after-function-failure
 *                         deploy rules/Hosting even if a function did not ship
 *                         or the functions do not prove the commit
 *   --yes                 do not ask for the project id before executing
 *   --readiness <file>    the district's readiness report as JSON; asked for by one
 *                         release only, the one that turns claimRequired on (below)
 *   --project <id>        default FIREBASE_PROJECT or mathmaster-aleks
 *   --whats-live          print the commit Hosting, the functions (platformBuildInfo)
 *                         and, when gcloud is on PATH, every function's mm-git-sha
 *                         label are from; deploys nothing, needs no diff
 *
 * Without --only or --functions, the default-codebase functions deployed are
 * the ones the diff reaches: each export's static import graph (lazy
 * require() and import() included) is followed to the files it loads, and a
 * function is deployed when one of them changed. The plan prints each with
 * the reason, or every function and why the graph cannot be sure
 * (scripts/lib/functionsImportGraph.mjs).
 *
 * Any release that deploys default-codebase functions also redeploys
 * platformBuildInfo and then calls it (the callable protocol, no credentials):
 * if it does not report this checkout's HEAD, the release stops before
 * path-admin, rules and Hosting exactly as for a function that failed.
 * Then it checks, with gcloud, that every callable's Cloud Run service lets
 * browsers in (allUsers -> roles/run.invoker) and grants that where it is
 * missing, because the Firebase CLI grants it only when it creates a callable
 * (scripts/verify-callable-access.mjs). A callable a browser still cannot
 * reach stops the release the same way.
 *
 * The release that turns claimRequired on (this checkout has it on, it ships
 * functions, and the commit the deployed functions run is not known to have it
 * on: platformBuildInfo is asked, never Hosting's commit or --since) is
 * refused, before anything deploys, unless
 * --readiness names that project's readiness report for the current district,
 * made within a day, judged with claimRequired on, READY, with lines 21, 23 and
 * 24 in order (scripts/lib/releaseReadinessGate.mjs). No other release is
 * asked for one, and none reads the option.
 *
 * The plan, the order, the verify decision and the retry rules live in
 * scripts/lib/releasePlan.mjs and scripts/lib/releaseExecutor.mjs and are
 * unit-tested without Firebase or a network (tests/platform/releasePlan.test.mjs).
 * The network calls are here, behind callBuildInfo / readLiveBuild, injected
 * into the executor. Hosting always goes through `npm run deploy:hosting`
 * (AGENTS.md). Nothing here ever deploys unless --execute is given.
 */

import './lib/operatorLoadGuard.mjs';
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import {
  BUILD_INFO_FUNCTION,
  DEFAULT_FUNCTIONS_REGION,
  ONE_WAY_CHANGES,
  RELEASE_TARGETS,
  TARGET_ALIASES,
  VERIFY_FUNCTIONS,
  buildInfoRequest,
  buildReleasePlan,
  classifyChangedFiles,
  deployCommandFor,
  describeStep,
  firebaseFunctionsSettingsChanged,
  functionSelectionLines,
  normalizeGitSha,
  releaseScope,
  resumeCommandFor,
  retryCommandFor,
  rollbackSteps,
  summarizeFunctionLabels,
} from './lib/releasePlan.mjs';
import { executeReleasePlan } from './lib/releaseExecutor.mjs';
import { TENANCY_SOURCE_FILE, functionsCommitFrom, readinessCommandFor, readinessInQuestion, readinessNeededForRelease, readinessProblemsForRelease } from './lib/releaseReadinessGate.mjs';
import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { releaseAccessVerdict } from './lib/callableAccess.mjs';
import { ensureCallableAccess } from './verify-callable-access.mjs';
import { COURSE_LEVEL_RULE_FILE, courseLevelStartProblem, schoolDay } from './lib/courseLevelStart.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const option = (name, fallback = null) => {
  const index = argv.indexOf(`--${name}`);
  return index >= 0 && argv[index + 1] && !argv[index + 1].startsWith('--') ? argv[index + 1] : fallback;
};
const list = (value) => (value ? String(value).split(',').map((item) => item.trim()).filter(Boolean) : null);

const PROJECT = option('project', process.env.FIREBASE_PROJECT || 'mathmaster-aleks');
const EXECUTE = flag('execute');
const GROUP_SIZE = Number(option('group-size', 8));
const PAUSE_SECONDS = Number(option('pause-seconds', 45));
const MAX_ATTEMPTS = Number(option('max-attempts', 3));
const STEP_TIMEOUT_SECONDS = Number(process.env.FUNCTION_DEPLOY_TIMEOUT_SECONDS || 900);
// The Firebase CLI's own default, with the CLI's own override.
const CLI_DEFAULT_REGION = process.env.FIREBASE_FUNCTIONS_DEFAULT_REGION || DEFAULT_FUNCTIONS_REGION;

const git = (...args) => {
  const result = spawnSync('git', args, { cwd: repoRoot, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${result.stderr.trim()}`);
  return result.stdout.trim();
};

// A file as one commit has it; null when it has no such file.
const fileAt = (rev, file) => {
  const result = spawnSync('git', ['cat-file', 'blob', `${rev}:${file}`], { cwd: repoRoot, encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
  return result.status === 0 ? result.stdout : null;
};

/**
 * The default-codebase functions the diff reaches, by the import graph of
 * HEAD (scripts/lib/functionsImportGraph.mjs). A graph that cannot be built is
 * a reason to deploy every function, never to deploy none.
 */
const selectFunctions = async ({ base, files, inventory }) => {
  try {
    const { buildFunctionsImportGraph, gitSource, selectFunctionsForChange } = await import('./lib/functionsImportGraph.mjs');
    const head = gitSource(repoRoot, 'HEAD');
    const graph = buildFunctionsImportGraph({ source: head });
    return selectFunctionsForChange({
      graph,
      changes: files.map((file) => ({ file, before: fileAt(base, file), after: head.read(file) })),
      inventory,
    });
  } catch (error) {
    return { all: [`the import graph could not be built (${String(error?.message || error).split('\n')[0]})`], functions: [], reasons: {}, notes: [] };
  }
};

const fetchLiveBuild = async () => {
  const url = `https://${PROJECT}.web.app/mathmaster-build.json`;
  try {
    const response = await fetch(`${url}?ts=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(20_000) });
    if (!response.ok) return { url, build: null, error: `HTTP ${response.status}` };
    return { url, build: await response.json(), error: null };
  } catch (error) {
    return { url, build: null, error: String(error?.cause?.code || error?.message || error) };
  }
};

const readLiveBuild = async () => (await fetchLiveBuild()).build;

/**
 * Ask a deployed platformBuildInfo which commit it was built from, over the
 * callable protocol. Never throws: resolves { url, reachable, status, body, error }
 * for scripts/lib/releasePlan.mjs#assessBuildInfoResponse to judge.
 */
const callBuildInfo = async ({ region = CLI_DEFAULT_REGION, name = BUILD_INFO_FUNCTION, timeoutMs = 20_000 } = {}) => {
  const { url, init } = buildInfoRequest({ project: PROJECT, region, name });
  try {
    const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
    const text = await response.text();
    let body = null;
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
    return { url, reachable: true, status: response.status, body, error: body ? null : text.trim().slice(0, 200) };
  } catch (error) {
    return { url, reachable: false, status: null, body: null, error: String(error?.cause?.code || error?.message || error) };
  }
};

/** The default codebase as the CLI sees it; [] when it cannot be loaded here. */
const loadInventory = async ({ required }) => {
  try {
    const { listDeployableFunctions } = await import('./lib/functionsInventory.mjs');
    return listDeployableFunctions().functions;
  } catch (error) {
    if (required) throw error;
    return [];
  }
};

const regionOf = (inventory) => inventory.find((fn) => fn.name === BUILD_INFO_FUNCTION)?.region || CLI_DEFAULT_REGION;

const fail = (message) => {
  console.error(`\nrelease-firebase: ${message}`);
  process.exit(2);
};

/* ----------------------------------------------------------------------------
 * --whats-live: read-only. Which commit is Hosting, which are the functions?
 * ------------------------------------------------------------------------- */
const listDeployedFunctions = () => {
  const result = spawnSync('gcloud', ['functions', 'list', '--project', PROJECT, '--format=json', '--quiet'], {
    cwd: repoRoot, encoding: 'utf8', timeout: 180_000, maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error?.code === 'ENOENT') return { available: false, reason: 'gcloud is not on PATH' };
  if (result.error) return { available: true, functions: null, reason: result.error.message };
  if (result.status !== 0) {
    const said = String(result.stderr || '').trim().split('\n').filter(Boolean).slice(-2).join(' ');
    return { available: true, functions: null, reason: `gcloud exited ${result.status}${said ? `: ${said}` : ''}` };
  }
  try {
    return { available: true, functions: JSON.parse(result.stdout || '[]'), reason: null };
  } catch (error) {
    return { available: true, functions: null, reason: `unreadable gcloud output: ${error.message}` };
  }
};

const sameCommit = (left, right) => Boolean(left && right && left !== 'unknown' && right !== 'unknown'
  && (left.startsWith(right) || right.startsWith(left)));

const whatsLive = async () => {
  let headFull = 'unknown';
  let dirty = null;
  try {
    headFull = git('rev-parse', 'HEAD');
    dirty = Boolean(git('status', '--porcelain', '--untracked-files=no'));
  } catch {
    // Not a checkout: report the live side only.
  }
  const region = regionOf(await loadInventory({ required: false }));
  const [hosting, buildInfo] = await Promise.all([fetchLiveBuild(), callBuildInfo({ region })]);

  const verdictLine = (live) => (headFull === 'unknown' ? '' : sameCommit(live, headFull) ? '  = local HEAD' : '  ≠ local HEAD');
  console.log(`What is live on ${PROJECT}`);
  console.log(`  local HEAD  ${headFull === 'unknown' ? 'unknown' : headFull.slice(0, 12)}${dirty === null ? '' : dirty ? ' (uncommitted changes)' : ' (clean)'}`);

  if (hosting.build?.gitSha) {
    console.log(`  Hosting     ${hosting.build.gitSha}${hosting.build.builtAt ? `  built ${hosting.build.builtAt}` : ''}${hosting.build.gitDirty ? '  (dirty build)' : ''}${verdictLine(hosting.build.gitSha)}`);
  } else {
    console.log(`  Hosting     unreadable (${hosting.error || 'no gitSha'}) — ${hosting.url}`);
  }

  const result = buildInfo.reachable && buildInfo.status >= 200 && buildInfo.status < 300 ? buildInfo.body?.result : null;
  if (result && typeof result === 'object') {
    const sha = String(result.gitSha || 'unknown');
    console.log(`  Functions   ${sha === 'unknown' ? 'unknown' : sha.slice(0, 12)}  ${result.treeClean ? 'clean tree' : 'dirty tree'}${result.writtenAt ? `, stamped ${result.writtenAt}` : ''}  (${BUILD_INFO_FUNCTION}, ${region})${verdictLine(sha)}`);
  } else {
    const why = !buildInfo.reachable ? buildInfo.error : `HTTP ${buildInfo.status}${buildInfo.body?.error?.status ? ` ${buildInfo.body.error.status}` : ''}`;
    console.log(`  Functions   no answer from ${buildInfo.url} (${why}). Not deployed yet, or not reachable from here.`);
  }

  const deployed = listDeployedFunctions();
  if (!deployed.available) {
    console.log(`  Labels      skipped: ${deployed.reason}. Install the Google Cloud SDK (Cloud Shell has it) to see each function's mm-git-sha.`);
    return;
  }
  if (!deployed.functions) {
    console.log(`  Labels      could not list functions: ${deployed.reason}`);
    return;
  }
  const summary = summarizeFunctionLabels(deployed.functions);
  console.log(`  Labels      gcloud functions list: ${summary.total} function(s) by mm-git-sha`);
  summary.bySha.forEach((group) => {
    const codebases = Object.entries(group.codebases).map(([name, count]) => `${name} ${count}`).join(', ');
    const sha = group.gitSha ? group.gitSha.slice(0, 12) : '(no label)';
    const names = group.count <= 6 ? `  ${group.functions.join(', ')}` : '';
    const note = group.gitSha ? `${group.dirty ? `, ${group.dirty} dirty` : ''}${verdictLine(group.gitSha)}` : ' — last deployed before deploy provenance existed';
    console.log(`    ${sha.padEnd(14)} ${String(group.count).padStart(4)}  (${codebases})${note}${names}`);
  });
};

if (flag('whats-live')) {
  await whatsLive();
  process.exit(0);
}

/* ----------------------------------------------------------------------------
 * The release: plan, then (with --execute) deploy and verify.
 * ------------------------------------------------------------------------- */
const head = git('rev-parse', '--short=12', 'HEAD');
const headFull = git('rev-parse', 'HEAD');
const liveBuild = await readLiveBuild();
let base = option('since', 'live');
if (base === 'live') {
  if (!liveBuild?.gitSha || liveBuild.gitSha === 'unknown') {
    fail(`could not read the live build from https://${PROJECT}.web.app/mathmaster-build.json. Pass --since <commit>.`);
  }
  base = liveBuild.gitSha;
}
if (spawnSync('git', ['cat-file', '-e', `${base}^{commit}`], { cwd: repoRoot }).status !== 0) {
  fail(`${base} is not a commit in this checkout. Run \`git fetch origin\` or pass --since <commit>.`);
}

const startProblem = courseLevelStartProblem({
  live: fileAt(base, COURSE_LEVEL_RULE_FILE),
  next: fileAt('HEAD', COURSE_LEVEL_RULE_FILE),
  today: schoolDay(),
});
if (startProblem) fail(startProblem);

const changed = git('diff', '--name-only', `${base}..HEAD`).split('\n').filter(Boolean);
// firebase.json is also each functions codebase's when its settings there changed.
const functionsSettings = changed.includes('firebase.json')
  ? firebaseFunctionsSettingsChanged(fileAt(base, 'firebase.json'), fileAt('HEAD', 'firebase.json'))
  : null;
const { targets, reasons, unclassified } = classifyChangedFiles(changed, { functionsSettings });
const only = list(option('only'))?.map((name) => TARGET_ALIASES[name] || name) || null;
const functionNames = list(option('functions'));
const wantsFunctions = Boolean(functionNames?.length) || (only ? only.includes(RELEASE_TARGETS.FUNCTIONS) : targets.includes(RELEASE_TARGETS.FUNCTIONS));

const inventoryEntries = wantsFunctions ? await loadInventory({ required: true }) : [];
const inventory = inventoryEntries.map(({ name }) => name);
const BUILD_INFO_REGION = regionOf(inventoryEntries);

// Which functions: the ones named, the whole fleet for --only functions, or
// what the diff reaches.
const functionsMode = !wantsFunctions ? null
  : functionNames?.length ? 'named'
    : only ? 'only' : 'graph';
const selection = functionsMode === 'graph'
  ? await selectFunctions({ base, files: reasons[RELEASE_TARGETS.FUNCTIONS] || [], inventory })
  : null;

let steps;
try {
  steps = buildReleasePlan({
    targets,
    allFunctions: inventory,
    functionNames,
    selectedFunctions: selection && !selection.all.length ? selection.functions : null,
    only: releaseScope({ only, functionNames }),
    groupSize: GROUP_SIZE,
    expectedGitSha: headFull,
  });
} catch (error) {
  fail(error.message);
}
const plannedFunctions = [...new Set(steps.filter((step) => step.target === RELEASE_TARGETS.FUNCTIONS).flatMap((step) => step.group))];

console.log(`MathMaster release plan for ${PROJECT}`);
console.log(`  live build: ${liveBuild?.gitSha || 'unknown'}${liveBuild?.builtAt ? ` (built ${liveBuild.builtAt})` : ''}`);
console.log(`  diff:       ${base}..${head}  (${changed.length} changed file${changed.length === 1 ? '' : 's'})`);
for (const target of Object.keys(reasons)) {
  const files = reasons[target];
  console.log(`  ${target.padEnd(22)} because ${files.slice(0, 3).join(', ')}${files.length > 3 ? ` and ${files.length - 3} more` : ''}`);
}
if (unclassified.length) console.log(`  NOTE: not mapped to a target (deployed by nothing): ${unclassified.slice(0, 6).join(', ')}${unclassified.length > 6 ? ' …' : ''}`);
const selectionLines = functionSelectionLines({ selection, total: inventory.length, mode: functionsMode, named: functionNames || [] });
if (selectionLines.length) console.log(`\n${selectionLines.join('\n')}`);
if (!steps.length) {
  console.log('\nNothing to deploy.');
  process.exit(0);
}
console.log('\nSteps, in order:');
steps.forEach((step, index) => {
  console.log(`  ${String(index + 1).padStart(2)}. ${step.label.padEnd(24)} ${describeStep(step, { project: PROJECT, region: BUILD_INFO_REGION })}`);
});
const functionSteps = steps.filter((step) => step.target === RELEASE_TARGETS.FUNCTIONS).length;
if (functionSteps > 1) {
  console.log(`\n  ${functionSteps} function groups of up to ${GROUP_SIZE}, ${PAUSE_SECONDS}s apart — about ${Math.round((functionSteps * (PAUSE_SECONDS + 90)) / 60)} minutes if nothing is throttled.`);
}
if (steps.some((step) => step.target === VERIFY_FUNCTIONS)) {
  console.log(`  ${BUILD_INFO_FUNCTION} ships in the last group before the checks; the verify step then requires it to report ${head} before anything after it deploys.`);
}
const shipsFirst = steps.filter((step) => step.deployFirst).flatMap((step) => step.group);
const shipsEarly = steps.filter((step) => step.early).flatMap((step) => step.group);
const shipsAfterChecks = steps.filter((step) => step.afterChecks).flatMap((step) => step.group);
if (shipsFirst.length) console.log(`  First, each alone: ${shipsFirst.join(', ')}.`);
if (shipsEarly.length) console.log(`  Then, before the functions that write what they read: ${shipsEarly.join(', ')}. If one does not deploy, no later function group does.`);
if (shipsAfterChecks.length) console.log(`  After both checks, each alone, and only if every other function shipped and both passed: ${shipsAfterChecks.join(', ')}.`);

// READINESS GATE, the plan's note: begin
// The release that turns claimRequired on needs the district's readiness report (releaseReadinessGate.mjs).
// "Turns on" is judged by the commit the FUNCTIONS run (they hold the switch), not by Hosting's or --since.
// They are asked only when this checkout has the switch on and functions ship; no other release asks.
const readinessAsked = readinessInQuestion({ headSource: fileAt('HEAD', TENANCY_SOURCE_FILE), shipsFunctions: plannedFunctions.length > 0 });
const functionsRun = readinessAsked ? functionsCommitFrom(await callBuildInfo({ region: BUILD_INFO_REGION })) : null;
const readinessNeeded = readinessAsked && readinessNeededForRelease({
  headSource: fileAt('HEAD', TENANCY_SOURCE_FILE),
  functionsSource: functionsRun ? fileAt(functionsRun, TENANCY_SOURCE_FILE) : null,
  shipsFunctions: plannedFunctions.length > 0,
});
if (readinessNeeded) {
  const CURRENT_DISTRICT_ID = resolveDistrictProfile().id;
  const why = !functionsRun ? 'the commit the deployed functions run could not be read here (no answer, a dirty tree, or not a whole commit id), so they are taken to have it off'
    : fileAt(functionsRun, TENANCY_SOURCE_FILE) === null ? `the deployed functions run ${functionsRun.slice(0, 12)}, which this checkout does not have, so they are taken to have it off`
      : `the deployed functions run ${functionsRun.slice(0, 12)}, which does not have it on`;
  console.log(`\n  This release turns claimRequired on: ${why}. --execute is refused without --readiness <file>, made by:\n    ${readinessCommandFor({ project: PROJECT, district: CURRENT_DISTRICT_ID })}`);
}
// READINESS GATE, the plan's note: end

if (!EXECUTE) {
  console.log('\nPlan only. Re-run with --execute to deploy.');
  process.exit(0);
}

// READINESS GATE, the refusal: begin
if (readinessNeeded) {
  const CURRENT_DISTRICT_ID = resolveDistrictProfile().id;
  const readinessFile = option('readiness');
  let readiness = null;
  if (readinessFile) {
    try {
      readiness = JSON.parse(readFileSync(readinessFile, 'utf8'));
    } catch {
      readiness = 'unreadable';
    }
  }
  const readinessProblems = readinessProblemsForRelease({ report: readiness, project: PROJECT, district: CURRENT_DISTRICT_ID, now: new Date() });
  if (readinessProblems.length) {
    fail(`this release turns claimRequired on, and it is refused: ${readinessProblems.join('; ')}. Nothing was deployed. `
      + `Make the report and hand it in with --readiness <file>:\n  ${readinessCommandFor({ project: PROJECT, district: CURRENT_DISTRICT_ID })}`);
  }
  console.log(`\n== Readiness report for "${CURRENT_DISTRICT_ID}" accepted (${readiness.checkedAt}): READY, judged with claimRequired on.`);
}
// READINESS GATE, the refusal: end

if (!flag('yes')) {
  const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await prompt.question(`\nThis deploys to PRODUCTION (${PROJECT}). Type the project id to continue: `);
  prompt.close();
  if (answer.trim() !== PROJECT) fail('not confirmed; nothing was deployed.');
}

// The same gates every deploy script runs, before anything changes.
const gate = (label, command, args) => {
  console.log(`\n== ${label}`);
  const result = spawnSync(command, args, { cwd: repoRoot, stdio: 'inherit', env: process.env });
  if (result.status !== 0) fail(`${label} failed; nothing was deployed.`);
};
gate('Deploy provenance (HEAD contains origin/main, clean tree)', 'node', ['scripts/check-deploy-provenance.mjs']);
if (plannedFunctions.length) gate('Functions load from the real entry point', 'node', ['scripts/verify-functions-discovery.mjs', ...plannedFunctions]);

const deployEnv = {
  ...process.env,
  // The CLI loads the ~12k-line codebase to discover it; on Cloud Shell the
  // default timeout is too short, and its localhost poll must bypass a proxy.
  FUNCTIONS_DISCOVERY_TIMEOUT: process.env.FUNCTIONS_DISCOVERY_TIMEOUT || '180',
  NO_PROXY: [process.env.NO_PROXY, 'localhost', '127.0.0.1'].filter(Boolean).join(','),
  no_proxy: [process.env.no_proxy, 'localhost', '127.0.0.1'].filter(Boolean).join(','),
};

const runner = (step) => new Promise((resolve) => {
  const { command, args, env } = deployCommandFor(step, { project: PROJECT });
  const child = spawn(command, args, { cwd: repoRoot, env: { ...deployEnv, ...env } });
  let output = '';
  const keep = (chunk) => {
    const text = chunk.toString();
    process.stdout.write(text);
    output = `${output}${text}`.slice(-20_000);
  };
  child.stdout.on('data', keep);
  child.stderr.on('data', keep);
  // Cloud Build can leave the CLI waiting forever after a CANCELLED build.
  const timer = setTimeout(() => {
    output += `\nrelease-firebase: operation timed out after ${STEP_TIMEOUT_SECONDS}s`;
    child.kill('SIGTERM');
  }, STEP_TIMEOUT_SECONDS * 1000);
  child.on('close', (code) => {
    clearTimeout(timer);
    resolve({ ok: code === 0, output });
  });
});

// The commit the functions served before this release, for the rollback step:
// it can differ from Hosting's (the base), and only one this checkout has can be
// checked against the changes a rollback cannot undo.
const commitExists = (rev) => spawnSync('git', ['cat-file', '-e', `${rev}^{commit}`], { cwd: repoRoot }).status === 0;
const isAncestor = (ancestor, of) => spawnSync('git', ['merge-base', '--is-ancestor', ancestor, of], { cwd: repoRoot }).status === 0;
const functionsBefore = plannedFunctions.length ? await callBuildInfo({ region: BUILD_INFO_REGION }) : null;
const functionsBase = (() => {
  const answered = functionsBefore?.reachable && functionsBefore.status >= 200 && functionsBefore.status < 300;
  const sha = normalizeGitSha(answered ? functionsBefore.body?.result?.gitSha : null);
  return sha && commitExists(sha) ? sha : null;
})();
const rollbackFrom = functionsBase || base;
const crossed = ONE_WAY_CHANGES.filter((change) => commitExists(change.commit)
  && isAncestor(change.commit, 'HEAD') && !isAncestor(change.commit, rollbackFrom));
const rollback = rollbackSteps({
  project: PROJECT,
  base,
  liveBuild,
  functionsBase,
  plannedFunctions,
  inventoryCount: inventory.length,
  crossed,
});

const startedAt = new Date();
const reportDir = path.join(repoRoot, 'release-reports');
mkdirSync(reportDir, { recursive: true });
const reportPath = path.join(reportDir, `release-${startedAt.toISOString().replace(/[:.]/g, '-')}-${head}.json`);
const baseReport = () => ({
  project: PROJECT,
  startedAt: startedAt.toISOString(),
  base,
  head,
  headSha: headFull,
  liveBuildBefore: liveBuild || null,
  functionsBefore: functionsBase,
  targets: [...new Set(steps.map((step) => step.target).filter((target) => target !== VERIFY_FUNCTIONS))],
  reasons,
  // How the default-codebase functions were chosen: named | only | graph, and
  // for the graph each one's reason, or why it chose all of them.
  functions: functionsMode ? {
    mode: functionsMode,
    planned: plannedFunctions,
    ...(selection ? { all: selection.all, reasons: selection.reasons, notes: selection.notes } : {}),
  } : null,
  rollback,
});
// Written whole and renamed into place, so a run cut off mid-write leaves the last complete report.
const writeReport = (report) => {
  try {
    writeFileSync(`${reportPath}.tmp`, `${JSON.stringify(report, null, 2)}\n`);
    renameSync(`${reportPath}.tmp`, reportPath);
  } catch (error) {
    console.log(`\n[release] could not write ${path.relative(repoRoot, reportPath)}: ${error.message}`);
  }
};
console.log(`\nReport, kept up to date as the release runs: ${path.relative(repoRoot, reportPath)}`);

const outcome = await executeReleasePlan({
  steps,
  runner,
  verifyBuildInfo: (step) => callBuildInfo({ region: BUILD_INFO_REGION, name: step.function }),
  // Every callable in the default codebase is checked and repaired, so one
  // that lost its binding at create is fixed by the next release of anything;
  // only the ones this release deployed can stop it (releaseAccessVerdict).
  ensureCallableAccess: async (step) => {
    const verdict = releaseAccessVerdict(await ensureCallableAccess({
      project: PROJECT,
      region: CLI_DEFAULT_REGION,
      codebases: ['default'],
      inventories: { default: inventoryEntries },
      fix: true,
      log: (line) => console.log(`[release]   ${line}`),
    }), { released: step.functions || null });
    verdict.warnings.forEach((line) => console.log(`[release]   not in this release, still unreachable: ${line}`));
    return verdict;
  },
  sleep: (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000)),
  log: (line) => console.log(`\n[release] ${line}`),
  maxAttempts: MAX_ATTEMPTS,
  pauseSecondsBetweenGroups: PAUSE_SECONDS,
  continueAfterFunctionFailure: flag('continue-after-function-failure'),
  onProgress: (state) => writeReport({
    ...baseReport(),
    inProgress: true,
    ok: null,
    updatedAt: new Date().toISOString(),
    results: state.results,
    failedFunctions: state.failedFunctions,
    heldFunctions: state.heldFunctions,
    verification: state.verification,
    access: state.access,
    remaining: state.remaining.map((step) => step.label),
    // If this run is cut off: what finishes it (scripts/lib/releasePlan.mjs#resumeCommandFor).
    resumeCommand: resumeCommandFor(state),
  }),
});

const retryCommand = retryCommandFor(outcome);

// OP02: once Hosting is out, load the site itself (scripts/check-live-site.mjs,
// read-only). A bundle that throws on start, a chunk that 404s or a stale
// build would otherwise ship green: the functions checks never open the page.
const hostingReleased = outcome.ok && steps.some((step) => step.target === RELEASE_TARGETS.HOSTING);
const liveSite = (() => {
  if (!hostingReleased) return { status: 'skipped', reason: outcome.ok ? 'Hosting was not deployed' : 'the release did not finish' };
  const check = spawnSync('node', ['scripts/check-live-site.mjs', '--project', PROJECT, '--expect-sha', headFull], {
    cwd: repoRoot, encoding: 'utf8', env: process.env, timeout: 180_000,
  });
  const detail = String(check.stdout || '').trim() || String(check.stderr || '').trim();
  if (check.status === 0) return { status: 'passed', detail };
  if (check.status === 2) return { status: 'skipped', reason: detail || 'Playwright is not installed here' };
  return { status: 'failed', detail: detail || `the check exited ${check.status ?? check.signal}` };
})();

const report = {
  ...baseReport(),
  inProgress: false,
  finishedAt: new Date().toISOString(),
  ok: outcome.ok,
  results: outcome.results,
  failedFunctions: outcome.failedFunctions,
  // Planned after the checks and not deployed because they did not pass.
  heldFunctions: outcome.heldFunctions,
  // passed | failed (sha-mismatch | unreachable) | skipped; null when no default-codebase function was deployed.
  verification: outcome.verification,
  // passed | failed | skipped, with the callables granted browser access and any still unreachable.
  access: outcome.access,
  // passed | failed | skipped: the live page loaded and the app started (OP02).
  liveSite,
  failedStep: outcome.failedStep,
  stoppedBeforeTargets: outcome.stoppedBeforeTargets,
  retryCommand,
};
writeReport(report);

console.log('\n============================================');
console.log(outcome.ok ? `Release complete: ${report.targets.join(', ')}.` : 'Release INCOMPLETE.');
if (outcome.failedFunctions.length) {
  console.log(`Functions that did not deploy (${outcome.failedFunctions.length}):`);
  outcome.failedFunctions.forEach(({ name, failure }) => console.log(`  ${name}  (${failure})`));
}
if (outcome.heldFunctions?.length) console.log(`Held until the rest is proven (not deployed): ${outcome.heldFunctions.join(', ')}`);
if (outcome.verification?.status === 'passed') {
  console.log(`Functions verified: ${outcome.verification.function} serves ${String(outcome.verification.liveGitSha).slice(0, 12)}${outcome.verification.warning ? ` (WARNING: ${outcome.verification.warning})` : ''}.`);
} else if (outcome.verification?.status === 'failed') {
  console.log(`Functions NOT verified (${outcome.verification.failure}): ${outcome.verification.detail}`);
  console.log(`  Asked ${outcome.verification.url}. Check by hand: node scripts/release-firebase.mjs --whats-live`);
} else if (outcome.verification?.status === 'skipped') {
  console.log(`Functions verification skipped: ${outcome.verification.reason}.`);
}
if (outcome.access?.status === 'passed') {
  console.log(`Browser access verified: ${outcome.access.detail}.`);
} else if (outcome.access?.status === 'failed') {
  console.log(`Browser access NOT verified: ${outcome.access.detail}`);
  outcome.access.redeploy.forEach((command) => console.log(`  ${command}`));
  console.log('  Check by hand: node scripts/verify-callable-access.mjs --codebase default');
} else if (outcome.access?.status === 'skipped') {
  console.log(`Browser access check skipped: ${outcome.access.reason}.`);
}
if (liveSite.status === 'passed') {
  console.log('Live site started cleanly.');
} else if (liveSite.status === 'failed') {
  console.log(`Live site did NOT start cleanly:\n${liveSite.detail}`);
  console.log(`  Roll back Hosting: ${report.rollback.hosting}`);
} else if (hostingReleased) {
  console.log(`Live-site check skipped: ${liveSite.reason}. Check by hand: node scripts/check-live-site.mjs --project ${PROJECT}`);
}
if (outcome.failedStep) console.log(`Failed step: ${outcome.failedStep}`);
if (outcome.stoppedBeforeTargets?.length) console.log(`Not deployed: ${[...new Set(outcome.stoppedBeforeTargets)].join(', ')}`);
if (retryCommand) console.log(`Finish with:\n  ${retryCommand}`);
console.log(`Report: ${path.relative(repoRoot, reportPath)}`);
process.exit(outcome.ok && liveSite.status !== 'failed' ? 0 : 1);
