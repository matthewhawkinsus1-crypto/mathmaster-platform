/*
 * THE INSTALLED DEPENDENCIES COME FROM A CACHE, AND ONLY IF THEY ARE THE
 * LOCKFILE'S (docs/audits/2026-11-28-ci-throughput.md).
 *
 * CI is bound by its 20 runners, not by any one job: a full run asks for about
 * 630 job-minutes, and every minute a job spends installing is a minute no
 * other pull request's job can run. In every job `npm ci` took about 32 s
 * (its downloads were already cached) and, in the browser jobs, Playwright's
 * browser builds about 14 s more to download. The shared setup action
 * (.github/actions/setup/action.yml) now restores both from the Actions
 * cache. These hold it to:
 *
 *   1. a key naming everything that decides what `npm ci` does: package.json
 *      and the lockfile (`npm ci` refuses a lockfile that does not match
 *      package.json, so a change to package.json alone must miss and run it),
 *      the exact Node, the OS image and the architecture;
 *   2. a restored node_modules used only after scripts/check-lockfile-install.mjs
 *      finds every package at the lockfile's version; otherwise it is deleted
 *      and `npm ci` installs it, exactly as before (run here, on a real
 *      drifted tree);
 *   3. `npm ci` on every miss, and the tree saved straight after it, before
 *      Playwright is added on top;
 *   4. the browser builds keyed on the Playwright version, restored before
 *      install-chromium.sh, which still runs `npx playwright install chromium`;
 *   5. Playwright's own two packages, which took about 20 s to add in every
 *      browser job (docs/audits/2026-12-23-ci-queue.md), restored
 *      under a key naming that version and everything node_modules is keyed
 *      on, and used only when both are there at exactly that version with
 *      their commands; anything else is removed and npm installs them as
 *      before. The lockfile check runs either way, and a failed job saves
 *      nothing (run here, on real trees with a stand-in npm).
 */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const action = readFileSync(path.join(root, '.github/actions/setup/action.yml'), 'utf8');

// The composite action's steps, in order (`- ` at four spaces under `steps:`).
const steps = action.split(/^ {2}steps:\n/m)[1]
  .split(/^(?= {4}- )/m)
  .filter((step) => /^ {4}- /.test(step));
const indexOf = (pattern, label) => {
  const index = steps.findIndex((step) => pattern.test(step));
  assert.notEqual(index, -1, `no step ${label}`);
  return index;
};
const stepWith = (pattern, label) => steps[indexOf(pattern, label)];

test('node_modules is restored under a key naming package.json and the lockfile, the exact Node, the OS image and the architecture', () => {
  const key = stepWith(/id: modules-key\n/, 'computing the node_modules key');
  // package.json too: a change to it alone must miss, so `npm ci` checks it against the lockfile.
  assert.match(key, /hashFiles\('package\.json', 'package-lock\.json'\)/);
  assert.match(key, /process\.versions\.node/);
  assert.match(key, /\$\{ImageOS/);
  assert.match(key, /\$\{RUNNER_ARCH\}/);
  const restore = stepWith(/id: modules\n/, 'restoring node_modules');
  assert.match(restore, /uses: actions\/cache\/restore@v4/);
  assert.match(restore, /path: node_modules\n/);
  assert.match(restore, /key: \$\{\{ steps\.modules-key\.outputs\.key \}\}/);
  // An exact key only: a tree for another lockfile is never a starting point.
  assert.doesNotMatch(restore, /restore-keys/);
});

test('a restored tree is checked against the lockfile before anything uses it, and `npm ci` runs whenever it is not the lockfile\'s', () => {
  const check = indexOf(/id: restored\n/, 'checking the restored tree');
  assert.match(steps[check], /if: steps\.modules\.outputs\.cache-hit == 'true'/);
  assert.match(steps[check], /node scripts\/check-lockfile-install\.mjs/);
  const install = indexOf(/run: npm ci\n/, 'running npm ci');
  assert.ok(check < install, 'the check comes before npm ci');
  // npm ci is skipped only on the check's word, so a miss, or a hit that
  // fails the check, installs from the lockfile as it always did.
  assert.match(steps[install], /if: steps\.restored\.outputs\.matches != 'true'/);
  // Nothing else is installed or run between the restore and that decision.
  const restore = indexOf(/id: modules\n/, 'restoring node_modules');
  assert.deepEqual([restore + 1, restore + 2], [check, install]);
});

test('the tree is saved straight after `npm ci` on a miss, before Playwright is added on top', () => {
  const install = indexOf(/run: npm ci\n/, 'running npm ci');
  const save = indexOf(/uses: actions\/cache\/save@v4\n(?:.*\n)*?\s+path: node_modules\n/, 'saving node_modules');
  assert.equal(save, install + 1);
  assert.match(steps[save], /if: steps\.modules\.outputs\.cache-hit != 'true'/);
  assert.match(steps[save], /continue-on-error: true/);
  assert.match(steps[save], /key: \$\{\{ steps\.modules-key\.outputs\.key \}\}/);
  const playwright = indexOf(/npm install --no-save playwright@/, 'adding Playwright');
  assert.ok(save < playwright, 'saved before Playwright is added');
});

test('the browser builds are restored under the Playwright version before install-chromium.sh, and saved after it on a miss', () => {
  const image = stepWith(/id: image\n/, 'naming the Playwright caches');
  assert.match(image, /browsers=playwright-browsers-\$\{ImageOS:-unknown\}-\$\{RUNNER_ARCH\}-\$version/);
  assert.match(image, /version="\$\(npx playwright --version/);
  const restore = indexOf(/id: browsers\n/, 'restoring the browser builds');
  assert.match(steps[restore], /path: ~\/\.cache\/ms-playwright\n/);
  assert.match(steps[restore], /if: inputs\.browser == 'true'/);
  const install = indexOf(/run: bash "\$GITHUB_ACTION_PATH\/install-chromium\.sh"/, 'installing Chromium');
  const save = indexOf(/uses: actions\/cache\/save@v4\n(?:.*\n)*?\s+path: ~\/\.cache\/ms-playwright\n/, 'saving the browser builds');
  assert.ok(restore < install && install < save, 'restore, install, save');
  assert.match(steps[save], /steps\.browsers\.outputs\.cache-hit != 'true'/);
  // The script still asks Playwright for Chromium, which fetches what is missing.
  assert.match(readFileSync(path.join(root, '.github/actions/setup/install-chromium.sh'), 'utf8'), /\nnpx playwright install chromium\n?$/);
});

/* --- the check on a restored tree, run ---------------------------------- */

// The `run:` of the step that checks a restored tree, with the script it calls
// taken from this repository.
const checkScript = () => stepWith(/id: restored\n/, 'checking the restored tree')
  .split(/^ {6}run: \|\n/m)[1]
  .split('\n')
  .map((line) => line.replace(/^ {8}/, ''))
  .join('\n')
  .replace('node scripts/check-lockfile-install.mjs', `node ${JSON.stringify(path.join(root, 'scripts/check-lockfile-install.mjs'))}`);

const git = (cwd, ...args) => execFileSync('git', args, { cwd, stdio: 'pipe' });
const install = (dir, name, version) => {
  mkdirSync(path.join(dir, 'node_modules', name), { recursive: true });
  writeFileSync(path.join(dir, 'node_modules', name, 'package.json'), JSON.stringify({ name, version }));
};
const repoWithLock = (t) => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ci-dependency-cache-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(path.join(dir, 'package-lock.json'), JSON.stringify({
    lockfileVersion: 3,
    packages: { '': { name: 'app' }, 'node_modules/react': { version: '19.2.8' }, 'node_modules/react-dom': { version: '19.2.8' } },
  }));
  git(dir, 'init', '-q');
  git(dir, 'add', 'package-lock.json');
  git(dir, '-c', 'user.name=test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'lock');
  return dir;
};
const runCheck = (dir) => {
  const output = path.join(dir, 'github-output');
  writeFileSync(output, '');
  const run = spawnSync('bash', ['-e', '-c', checkScript()], { cwd: dir, encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: output } });
  return { status: run.status, output: readFileSync(output, 'utf8'), stdout: run.stdout, stderr: run.stderr };
};

test('a restored tree that is the lockfile\'s is used as it is', (t) => {
  const dir = repoWithLock(t);
  install(dir, 'react', '19.2.8');
  install(dir, 'react-dom', '19.2.8');
  const run = runCheck(dir);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.output.trim(), 'matches=true');
  assert.ok(existsSync(path.join(dir, 'node_modules/react/package.json')));
});

test('a restored tree that is not the lockfile\'s is deleted, and the step says nothing matched, so `npm ci` installs it again', (t) => {
  for (const drift of [
    (dir) => { install(dir, 'react', '19.3.1'); install(dir, 'react-dom', '19.2.8'); },
    (dir) => { install(dir, 'react', '19.2.8'); },
  ]) {
    const dir = repoWithLock(t);
    drift(dir);
    const run = runCheck(dir);
    // The step itself succeeds: the job goes on to `npm ci`.
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.output, '', 'no matches=true');
    assert.equal(existsSync(path.join(dir, 'node_modules')), false, 'the restored tree is gone');
    assert.match(run.stdout, /not the lockfile's: installing it again/);
  }
});

/* --- Playwright's packages from a cache ---------------------------------- */

const PLAYWRIGHT_PATHS = ['node_modules/playwright', 'node_modules/playwright-core', 'node_modules/.bin/playwright', 'node_modules/.bin/playwright-core'];
const pathsOf = (step) => step.split(/^ {8}path: \|\n/m)[1].split('\n').filter((line) => /^ {10}\S/.test(line)).map((line) => line.trim());
const keyOf = (step) => /^ {8}key: (.*)$/m.exec(step)?.[1];

test('Playwright\'s packages are restored under a key naming its version and everything node_modules is keyed on, just before the step that uses or installs them', () => {
  const restore = indexOf(/id: playwright-modules\n/, 'restoring Playwright\'s packages');
  const use = indexOf(/id: playwright\n/, 'using or installing Playwright');
  assert.equal(use, restore + 1, 'nothing runs between the restore and the decision');
  assert.match(steps[restore], /if: inputs\.browser == 'true'\n/);
  assert.match(steps[restore], /uses: actions\/cache\/restore@v4/);
  assert.deepEqual(pathsOf(steps[restore]), PLAYWRIGHT_PATHS);
  // An exact key only: a copy for another version or another lockfile is never a starting point.
  assert.doesNotMatch(steps[restore], /restore-keys/);
  const key = keyOf(steps[restore]);
  const version = /^playwright-modules-(\d+\.\d+\.\d+)-\$\{\{ steps\.modules-key\.outputs\.key \}\}$/.exec(key)?.[1];
  assert.ok(version, `the key is the version and the node_modules key: ${key}`);
  // One version everywhere: the key, what the script accepts and what npm installs.
  assert.deepEqual([...new Set(action.match(/\b\d+\.\d+\.\d+\b/g))], [version], 'every version named in the action is the one in the key');
  assert.match(steps[use], new RegExp(`npm install --no-save playwright@${version.replaceAll('.', '\\.')} `));
  // The node_modules tree is settled first: restored and checked, or installed and saved.
  const saveModules = indexOf(/uses: actions\/cache\/save@v4\n(?:.*\n)*?\s+path: node_modules\n/, 'saving node_modules');
  assert.ok(saveModules < restore, 'after node_modules is saved without Playwright');
});

test('the packages are saved under the same key and paths, only when the key was not there, and only by a job that got past the install and the lockfile check', () => {
  const restore = stepWith(/id: playwright-modules\n/, 'restoring Playwright\'s packages');
  const use = indexOf(/id: playwright\n/, 'using or installing Playwright');
  const save = indexOf(/uses: actions\/cache\/save@v4\n(?:.*\n)*?\s+node_modules\/playwright\n/, 'saving Playwright\'s packages');
  assert.equal(save, use + 1);
  assert.deepEqual(pathsOf(steps[save]), PLAYWRIGHT_PATHS);
  assert.equal(keyOf(steps[save]), keyOf(restore));
  assert.match(steps[save], /if: inputs\.browser == 'true' && steps\.playwright-modules\.outputs\.cache-hit != 'true'\n/);
  // No always() or failure(): after a step that failed (npm, or the lockfile check) nothing is saved.
  assert.doesNotMatch(steps[save], /always\(\)|failure\(\)|cancelled\(\)/);
  assert.doesNotMatch(steps[use], /continue-on-error/);
  assert.match(steps[save], /continue-on-error: true/);
  // On both paths the lockfile check is the last command, so its result is the
  // step's: the restored path hands over to it, and the install is one list
  // with it, the script's last line (a failure earlier in a list would not
  // stop a script that went on).
  const script = steps[use].split(/^ {6}run: \|\n/m)[1].split('\n').filter((line) => /^ {8}/.test(line)).map((line) => line.trim());
  assert.equal(script.at(-1), 'npm install --no-save playwright@1.55.0 && node scripts/check-lockfile-install.mjs');
  assert.deepEqual(script.slice(script.indexOf('fi') - 1, script.indexOf('fi') + 1), ['exec node scripts/check-lockfile-install.mjs', 'fi']);
});

// The `run:` of the Playwright step, with the lockfile check taken from this
// repository and a stand-in `npm` first on PATH: it records its arguments and
// does what `npm install --no-save playwright@X` leaves behind (or fails).
const playwrightScript = () => stepWith(/id: playwright\n/, 'using or installing Playwright')
  .split(/^ {6}run: \|\n/m)[1]
  .split('\n')
  .map((line) => line.replace(/^ {8}/, ''))
  .join('\n')
  .replaceAll('node scripts/check-lockfile-install.mjs', `node ${JSON.stringify(path.join(root, 'scripts/check-lockfile-install.mjs'))}`);

const addPlaywright = (dir, { playwright = '1.55.0', core = '1.55.0', bins = ['playwright', 'playwright-core'], mode = 0o755 } = {}) => {
  if (playwright) install(dir, 'playwright', playwright);
  if (core) install(dir, 'playwright-core', core);
  mkdirSync(path.join(dir, 'node_modules/.bin'), { recursive: true });
  for (const bin of bins) {
    writeFileSync(path.join(dir, 'node_modules/.bin', bin), '#!/bin/sh\n');
    chmodSync(path.join(dir, 'node_modules/.bin', bin), mode);
  }
};
const runPlaywrightStep = (dir, { npmFails = false } = {}) => {
  const bin = path.join(dir, 'stand-in-bin');
  mkdirSync(bin, { recursive: true });
  const calls = path.join(dir, 'npm-calls');
  writeFileSync(calls, '');
  writeFileSync(path.join(bin, 'npm'), [
    '#!/bin/bash',
    `echo "$*" >> ${JSON.stringify(calls)}`,
    npmFails ? 'echo "npm ERR! network" >&2; exit 1' : [
      'version="${3#playwright@}"',
      'for name in playwright playwright-core; do',
      '  mkdir -p "node_modules/$name" node_modules/.bin',
      '  echo "{\\"name\\":\\"$name\\",\\"version\\":\\"$version\\"}" > "node_modules/$name/package.json"',
      '  printf "#!/bin/sh\\n" > "node_modules/.bin/$name"; chmod 755 "node_modules/.bin/$name"',
      'done',
    ].join('\n'),
    '',
  ].join('\n'));
  chmodSync(path.join(bin, 'npm'), 0o755);
  // As GitHub runs a composite step's `shell: bash`.
  const run = spawnSync('bash', ['--noprofile', '--norc', '-e', '-o', 'pipefail', '-c', playwrightScript()], {
    cwd: dir, encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}` },
  });
  return { status: run.status, npm: readFileSync(calls, 'utf8').trim(), stdout: run.stdout, stderr: run.stderr };
};
const versionAt = (dir, name) => JSON.parse(readFileSync(path.join(dir, 'node_modules', name, 'package.json'), 'utf8')).version;
const lockedTree = (t) => {
  const dir = repoWithLock(t);
  install(dir, 'react', '19.2.8');
  install(dir, 'react-dom', '19.2.8');
  return dir;
};

test('restored packages at exactly the version, with their commands, are used as they are: npm is not run, and the lockfile check is', (t) => {
  const dir = lockedTree(t);
  addPlaywright(dir);
  const run = runPlaywrightStep(dir);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.npm, '', 'npm was not run');
  assert.match(run.stdout, /restored from the cache/);
  assert.match(run.stdout, /node_modules matches package-lock\.json/);
});

test('with nothing restored, or anything short of both packages at that version with both commands, the leftovers are removed and npm installs them as before', (t) => {
  for (const [label, restored] of [
    ['nothing restored', null],
    ['another version of playwright', { playwright: '1.54.0' }],
    ['another version of playwright-core', { core: '1.56.1' }],
    ['playwright-core missing', { core: null }],
    ['playwright missing', { playwright: null }],
    ['the playwright command missing', { bins: ['playwright-core'] }],
    ['the playwright-core command missing', { bins: ['playwright'] }],
    ['commands that cannot be run', { mode: 0o644 }],
  ]) {
    const dir = lockedTree(t);
    if (restored) addPlaywright(dir, restored);
    // Something only a rejected copy holds: the stand-in npm, like npm on a
    // package folder it thinks it knows, would leave it where it is.
    const leftovers = ['playwright', 'playwright-core'].map((name) => path.join(dir, 'node_modules', name, 'from-the-rejected-copy.js')).filter((file) => existsSync(path.dirname(file)));
    for (const file of leftovers) writeFileSync(file, '');
    const run = runPlaywrightStep(dir);
    assert.equal(run.status, 0, `${label}: ${run.stderr}`);
    for (const file of leftovers) assert.equal(existsSync(file), false, `${label}: the rejected copy is removed before npm adds the packages`);
    assert.equal(run.npm, 'install --no-save playwright@1.55.0', label);
    assert.deepEqual([versionAt(dir, 'playwright'), versionAt(dir, 'playwright-core')], ['1.55.0', '1.55.0'], label);
    assert.match(run.stdout, /node_modules matches package-lock\.json/, label);
  }
});

test('the step fails when the lockfile check fails, from the cache as much as from npm, and when npm fails', (t) => {
  // A tree that is not the lockfile's, with Playwright restored: the cached path must not skip the check.
  const drifted = repoWithLock(t);
  install(drifted, 'react', '19.3.1');
  install(drifted, 'react-dom', '19.2.8');
  addPlaywright(drifted);
  const fromCache = runPlaywrightStep(drifted);
  assert.equal(fromCache.npm, '');
  assert.notEqual(fromCache.status, 0, 'the restored path ran the check and failed on it');
  assert.match(fromCache.stderr, /does not match package-lock\.json/);

  const driftedInstall = repoWithLock(t);
  install(driftedInstall, 'react', '19.2.8');
  const fromNpm = runPlaywrightStep(driftedInstall);
  assert.equal(fromNpm.npm, 'install --no-save playwright@1.55.0');
  assert.notEqual(fromNpm.status, 0);

  const offline = lockedTree(t);
  const failed = runPlaywrightStep(offline, { npmFails: true });
  assert.equal(failed.npm, 'install --no-save playwright@1.55.0');
  assert.notEqual(failed.status, 0, 'npm failing fails the step, so nothing after it saves a cache');
  assert.doesNotMatch(failed.stdout, /node_modules matches/, 'and the check is not reached');
});
