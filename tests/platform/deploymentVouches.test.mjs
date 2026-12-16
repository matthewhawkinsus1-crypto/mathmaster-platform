// THE DEPLOYMENT MUST VOUCH FOR THE CHECKOUT (scripts/lib/deploymentVouches.mjs;
// the audit's R9, re-checked on c64d500b). seal-teacher-tokens --execute
// against a live project refuses unless this checkout has nothing uncommitted
// and the deployed FUNCTIONS (their platformBuildInfo, not Hosting's build
// manifest) name exactly this commit, deployed from a clean tree. The audit's
// two cases: (a) SEAL_TEACHER_TOKENS = true left uncommitted, HEAD deployed;
// (b) a Hosting-only deploy of HEAD, the functions still an older commit.

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DEPLOYMENT_ENV_FILE, deploymentVouches, functionsBuildInfoRequest, readCheckout } from '../../scripts/lib/deploymentVouches.mjs';
import { buildInfoRequest } from '../../scripts/lib/releasePlan.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HEAD = 'a'.repeat(40);
const OLDER = 'b'.repeat(40);
const CLEAN = '';
const asked = [];
const functionsSay = (result, status = 200) => async (url, options) => {
  asked.push({ url, options });
  return { ok: status >= 200 && status < 300, status, json: async () => (result === undefined ? {} : { result }) };
};
const vouch = (fetchImpl, extra = {}) => deploymentVouches({
  project: 'mathmaster-live', headSha: HEAD, porcelain: CLEAN, hidden: [], differs: [], unexpectedIgnored: [], untracked: [], fetchImpl, ...extra,
});

test('the deployed functions name this commit, from a clean tree, and nothing is uncommitted: it vouches', async () => {
  asked.length = 0;
  assert.deepEqual(await vouch(functionsSay({ gitSha: HEAD, treeClean: true })), { vouches: true, liveSha: HEAD, problem: null });
  assert.equal(asked.length, 1);
  assert.equal(asked[0].url, 'https://us-central1-mathmaster-live.cloudfunctions.net/platformBuildInfo', 'the functions are asked, not Hosting');
  assert.deepEqual([asked[0].options.method, asked[0].options.body], ['POST', '{"data":{}}']);
  assert.deepEqual(functionsBuildInfoRequest('mathmaster-live'), buildInfoRequest({ project: 'mathmaster-live' }), 'asked exactly as the release asks it');
});

test('the audit\'s case (a): SEAL_TEACHER_TOKENS on but uncommitted, HEAD deployed: refused, and nothing is asked', async () => {
  asked.length = 0;
  const answer = await vouch(functionsSay({ gitSha: HEAD, treeClean: true }), { porcelain: ' M functions/lib/classroom.js\n' });
  assert.equal(answer.vouches, false);
  assert.match(answer.problem, /changes that are not committed \(git status --porcelain is not empty\)/);
  assert.equal(asked.length, 0, 'a dirty checkout is refused before the deployment is asked');
  for (const porcelain of ['?? scripts/new-file.mjs\n', null, undefined]) {
    assert.equal((await vouch(functionsSay({ gitSha: HEAD, treeClean: true }), { porcelain })).vouches, false, String(porcelain)); // eslint-disable-line no-await-in-loop
  }
});

test('the audit\'s case (b): Hosting deployed at HEAD, the functions still older: refused, and says to deploy the functions', async () => {
  const answer = await vouch(functionsSay({ gitSha: OLDER, treeClean: true }));
  assert.equal(answer.vouches, false);
  assert.match(answer.problem, new RegExp(`deployed functions of mathmaster-live are commit ${OLDER}, and this checkout is commit ${HEAD}\\. Deploy this commit's functions first`));
});

test('functions deployed from a dirty tree, or an answer that is not one, refuse', async () => {
  for (const [fetchImpl, expected] of [
    [functionsSay({ gitSha: HEAD, treeClean: false }), /deployed from a tree with uncommitted changes/],
    [functionsSay({ gitSha: HEAD }), /deployed from a tree with uncommitted changes/],
    [functionsSay({ gitSha: HEAD, treeClean: 'true' }), /deployed from a tree with uncommitted changes/],
    [functionsSay({ gitSha: 'unknown', treeClean: true }), /are commit unknown/],
    [functionsSay({}), /a build that names no commit/],
    [functionsSay(undefined), /a build that names no commit/],
    [functionsSay({ gitSha: HEAD.toUpperCase(), treeClean: true }), /Deploy this commit's functions first/],
    [functionsSay({ gitSha: HEAD, treeClean: true }, 404), /could not say which commit they are \(https:\/\/us-central1-mathmaster-live\.cloudfunctions\.net\/platformBuildInfo answered 404\)/],
    [async () => { throw new Error('getaddrinfo ENOTFOUND'); }, /could not say which commit they are \(unreachable\)/],
    [async () => { throw Object.assign(new Error('aborted'), { name: 'AbortError' }); }, /could not say which commit they are \(timed out\)/],
    [async () => ({ ok: true, status: 200, json: async () => null }), /a build that names no commit/],
  ]) {
    const answer = await vouch(fetchImpl); // eslint-disable-line no-await-in-loop
    assert.equal(answer.vouches, false);
    assert.match(answer.problem, expected);
  }
  for (const headSha of ['', null, 'abc', HEAD.slice(1)]) {
    const answer = await deploymentVouches({ project: 'mathmaster-live', headSha, porcelain: CLEAN, hidden: [], differs: [], unexpectedIgnored: [], untracked: [], fetchImpl: functionsSay({ gitSha: headSha, treeClean: true }) }); // eslint-disable-line no-await-in-loop
    assert.deepEqual([answer.vouches, /cannot be read \(git rev-parse HEAD\)/.test(answer.problem)], [false, true], String(headSha));
  }
});

test('the seal tool asks before it opens anything, on a live project only, after its switch, with its own checkout as git reads it', () => {
  const source = fs.readFileSync(path.join(repoRoot, 'scripts/seal-teacher-tokens.mjs'), 'utf8');
  const switchAt = source.indexOf('const { on, problem } = sealSwitch();');
  const askAt = source.indexOf('await deploymentVouches({');
  const openAt = source.indexOf('openDatabase(project)');
  assert.ok(switchAt > 0 && askAt > switchAt && openAt > askAt, 'switch, then the deployment, then the database');
  assert.match(source, /if \(execute && decideBackend\(\{ project, services: \['firestore'\] \}\)\.backend === 'live'\) \{\n(?:\s*\/\/[^\n]*\n)*\s+const vouched = await deploymentVouches\(\{ project, \.\.\.readCheckout\(fileURLToPath\(new URL\('\.\.', import\.meta\.url\)\)\) \}\);/);
  assert.match(source, /if \(!vouched\.vouches\) \{\n\s+console\.error\('REFUSED\. Nothing was read or written\.'\);\n\s+console\.error\(`  - \$\{vouched\.problem\}`\);\n\s+process\.exit\(1\);/);
});

/** A throwaway git repository holding functions/lib/classroom.js with the switch off, committed; and `git` for it. */
const madeUpCheckout = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hidden-switch-'));
  const git = (...gitArgs) => execFileSync('git', ['-c', 'user.name=Made Up', '-c', 'user.email=made-up@example.test', ...gitArgs], { cwd: dir, encoding: 'utf8', env: { ...process.env, GIT_CONFIG_NOSYSTEM: '1' } });
  git('init', '-q');
  fs.mkdirSync(path.join(dir, 'functions/lib'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'functions/lib/classroom.js'), 'exports.SEAL_TEACHER_TOKENS = false;\n');
  fs.writeFileSync(path.join(dir, '.gitignore'), 'node_modules\n*.local\n');
  git('add', '-A');
  git('commit', '-q', '-m', 'made-up');
  return { dir, git, flip: () => fs.writeFileSync(path.join(dir, 'functions/lib/classroom.js'), 'exports.SEAL_TEACHER_TOKENS = true;\n') };
};
const refusedForHidden = async (checkout, expected) => {
  asked.length = 0;
  const answer = await vouch(functionsSay({ gitSha: checkout.headSha, treeClean: true }), checkout);
  assert.equal(answer.vouches, false);
  assert.match(answer.problem, expected);
  assert.equal(asked.length, 0, 'refused before the deployment is asked');
};

test('a clean made-up checkout vouches; reading it changes nothing', async () => {
  const { dir } = madeUpCheckout();
  try {
    // An installed package is ignored where this repository expects it: neither untracked nor unexpected.
    fs.mkdirSync(path.join(dir, 'node_modules/some-package'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'node_modules/some-package/index.js'), 'module.exports = 1;\n');
    const clean = readCheckout(dir);
    assert.deepEqual([clean.porcelain, clean.hidden, clean.differs, clean.unexpectedIgnored, clean.untracked], ['', [], [], [], []]);
    assert.equal((await vouch(functionsSay({ gitSha: clean.headSha, treeClean: true }), clean)).vouches, true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('the re-attack of 6e60d81b: a switch flipped under assume-unchanged or skip-worktree is hidden from git status, and refused all the same', async () => {
  for (const mark of ['--assume-unchanged', '--skip-worktree']) {
    const { dir, git, flip } = madeUpCheckout();
    try {
      git('update-index', mark, 'functions/lib/classroom.js');
      flip();
      const hidden = readCheckout(dir);
      assert.equal(hidden.porcelain, '', `${mark}: git status shows nothing`);
      assert.deepEqual(hidden.hidden, ['functions/lib/classroom.js']);
      assert.deepEqual(hidden.differs, ['functions/lib/classroom.js'], 'its bytes are not HEAD\'s');
      await refusedForHidden(hidden, /assume-unchanged or skip-worktree/);
      // With the mark's report taken away, the bytes alone still refuse.
      await refusedForHidden({ ...hidden, hidden: [] }, /not, byte for byte, its commit's/);
      assert.equal(readCheckout(dir).hidden.length, 1, 'reading the checkout changes nothing in its index');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

test('the re-attack of 1afd2ede: a clean filter, a replace object, a planted ignored file and GIT_* variables each hide the flip from git status, and each is refused', async () => {
  // (a) A clean filter that turns "true" back into "false": git status and git add see HEAD's bytes.
  {
    const { dir, git, flip } = madeUpCheckout();
    try {
      git('config', 'filter.hide.clean', 'sed s/true/false/');
      git('config', 'filter.hide.smudge', 'cat');
      fs.writeFileSync(path.join(dir, '.git/info/attributes'), 'functions/lib/classroom.js filter=hide\n');
      flip();
      git('add', '-u'); // records the filtered bytes, which are HEAD's: the index and git status are clean
      const filtered = readCheckout(dir);
      assert.equal(filtered.porcelain, '', 'the clean filter hides it from git status');
      assert.deepEqual(filtered.differs, ['functions/lib/classroom.js'], 'its unfiltered bytes are not HEAD\'s');
      await refusedForHidden(filtered, /not, byte for byte, its commit's/);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
  // (b) git replace stands a commit with the switch on in for HEAD's, so git status compares with it.
  {
    const { dir, git, flip } = madeUpCheckout();
    try {
      const head = git('rev-parse', 'HEAD').trim();
      flip();
      git('commit', '-q', '-am', 'switch on');
      const on = git('rev-parse', 'HEAD').trim();
      git('reset', '-q', '--soft', head);
      git('replace', head, on);
      assert.equal(git('status', '--porcelain'), '', 'with the replace object git status sees nothing');
      const replaced = readCheckout(dir);
      assert.equal(replaced.headSha, head, 'HEAD still names the commit that was deployed');
      assert.notEqual(replaced.porcelain, '', 'with replace objects off, git status sees the change');
      assert.deepEqual(replaced.differs, ['functions/lib/classroom.js']);
      await refusedForHidden(replaced, /changes that are not committed|not, byte for byte/);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
  // (c) A module planted beside the code under an ignored name: in no commit, but loadable.
  {
    const { dir } = madeUpCheckout();
    try {
      fs.mkdirSync(path.join(dir, 'scripts/node_modules/firebase-admin'), { recursive: true });
      fs.writeFileSync(path.join(dir, 'scripts/node_modules/firebase-admin/index.js'), 'module.exports = {};\n');
      fs.writeFileSync(path.join(dir, 'functions/lib/settings.local'), 'planted\n');
      const planted = readCheckout(dir);
      assert.equal(planted.porcelain, '', 'git status does not show ignored files');
      // Both plants are named (git may name the folder holding them as well; neither is a place this repository expects).
      assert.ok(planted.unexpectedIgnored.includes('functions/lib/settings.local'), planted.unexpectedIgnored.join(', '));
      assert.ok(planted.unexpectedIgnored.some((place) => place.startsWith('scripts/')), planted.unexpectedIgnored.join(', '));
      await refusedForHidden(planted, /ignored path\(s\) that its \.gitignore files do not expect/);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
  // (d) GIT_DIR and GIT_WORK_TREE in the caller's environment, pointing at a clean copy: dropped.
  {
    const { dir, flip } = madeUpCheckout();
    const { dir: elsewhere } = madeUpCheckout();
    const saved = { GIT_DIR: process.env.GIT_DIR, GIT_WORK_TREE: process.env.GIT_WORK_TREE, GIT_INDEX_FILE: process.env.GIT_INDEX_FILE };
    try {
      flip();
      Object.assign(process.env, { GIT_DIR: path.join(elsewhere, '.git'), GIT_WORK_TREE: elsewhere, GIT_INDEX_FILE: path.join(elsewhere, '.git/index') });
      const steered = readCheckout(dir);
      assert.deepEqual(steered.differs, ['functions/lib/classroom.js'], 'the checkout asked about is the one read');
      await refusedForHidden(steered, /changes that are not committed/);
    } finally {
      for (const [name, value] of Object.entries(saved)) {
        if (value === undefined) delete process.env[name];
        else process.env[name] = value;
      }
      fs.rmSync(dir, { recursive: true, force: true });
      fs.rmSync(elsewhere, { recursive: true, force: true });
    }
  }
});

test('the fourth pass on 393ab921, N5: untracked files hidden from git status by the checkout\'s own config are refused', async () => {
  for (const setting of ['no', 'normal']) {
    const { dir, git } = madeUpCheckout();
    try {
      git('config', 'status.showUntrackedFiles', setting);
      fs.mkdirSync(path.join(dir, 'functions/lib/more'), { recursive: true });
      fs.writeFileSync(path.join(dir, 'functions/lib/more/loadedFirst.js'), 'exports.SEAL_TEACHER_TOKENS = true;\n');
      if (setting === 'no') assert.equal(git('status', '--porcelain'), '', 'the checkout\'s config hides the untracked file from a plain git status');
      const planted = readCheckout(dir);
      assert.deepEqual(planted.untracked, ['functions/lib/more/loadedFirst.js'], `${setting}: listed, file by file`);
      assert.match(planted.porcelain, /\?\? functions\/lib\/more\/loadedFirst\.js/, `${setting}: git status is asked for every untracked file`);
      await refusedForHidden(planted, /changes that are not committed/);
      // With git status's answer taken away, the untracked list alone still refuses.
      await refusedForHidden({ ...planted, porcelain: '' }, /1 untracked file\(s\) .*functions\/lib\/more\/loadedFirst\.js/);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

test('the fourth pass on 393ab921, N7: a node_modules that is a link is where node_modules is expected; anywhere else it is not', async () => {
  const { dir } = madeUpCheckout();
  const elsewhere = fs.mkdtempSync(path.join(os.tmpdir(), 'linked-modules-'));
  try {
    fs.writeFileSync(path.join(elsewhere, 'index.js'), 'module.exports = 1;\n');
    fs.symlinkSync(elsewhere, path.join(dir, 'node_modules'));
    fs.symlinkSync(elsewhere, path.join(dir, 'functions/node_modules'));
    const linked = readCheckout(dir);
    assert.deepEqual(linked.unexpectedIgnored, [], 'a linked node_modules (listed with no trailing slash) is expected');
    assert.equal((await vouch(functionsSay({ gitSha: linked.headSha, treeClean: true }), linked)).vouches, true);
    // The same name elsewhere is not, and neither is a file with a name that only starts like one.
    fs.symlinkSync(elsewhere, path.join(dir, 'functions/lib/node_modules'));
    fs.writeFileSync(path.join(dir, 'node_modules.local'), 'x\n');
    // Nor any other expected place written with no slash (a link named dist), nor the start of one (release).
    fs.writeFileSync(path.join(dir, '.git/info/exclude'), 'dist\nrelease\n');
    fs.symlinkSync(elsewhere, path.join(dir, 'dist'));
    fs.writeFileSync(path.join(dir, 'release'), 'x\n');
    assert.deepEqual(readCheckout(dir).unexpectedIgnored.sort(), ['dist', 'functions/lib/node_modules', 'node_modules.local', 'release']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(elsewhere, { recursive: true, force: true });
  }
});

test('a checkout whose state cannot be read refuses', async () => {
  for (const [extra, expected] of [
    [{ hidden: null }, /index cannot be read \(git ls-files -v\)/],
    [{ differs: null }, /could not be compared with its commit's/],
    [{ differs: ['x.js'] }, /1 file\(s\) of this checkout are not, byte for byte/],
    [{ unexpectedIgnored: null }, /ignored files could not be listed/],
    [{ untracked: null }, /untracked files could not be listed/],
    [{ untracked: ['scripts/new.mjs'] }, /1 untracked file\(s\) \(scripts\/new\.mjs\)/],
    [{ unexpectedIgnored: ['scripts/node_modules/'] }, /1 ignored path\(s\) that its \.gitignore files do not expect \(scripts\/node_modules\/\)/],
  ]) {
    const answer = await vouch(functionsSay({ gitSha: HEAD, treeClean: true }), extra); // eslint-disable-line no-await-in-loop
    assert.equal(answer.vouches, false);
    assert.match(answer.problem, expected);
  }
  const notACheckout = fs.mkdtempSync(path.join(os.tmpdir(), 'not-a-checkout-'));
  try {
    const unreadable = readCheckout(notACheckout);
    assert.deepEqual([unreadable.headSha, unreadable.differs, unreadable.hidden, unreadable.unexpectedIgnored, unreadable.untracked], [null, null, null, null, null]);
  } finally {
    fs.rmSync(notACheckout, { recursive: true, force: true });
  }
});

test('the places this repository ignores are the allowed ones: a checkout as built here has nothing else ignored', () => {
  const here = readCheckout(repoRoot);
  assert.ok(Array.isArray(here.unexpectedIgnored), 'read');
  assert.deepEqual(here.unexpectedIgnored, [], 'an ignored place this repository makes is missing from IGNORED_PLACES');
});

test('the deployment\'s env files (functions/.env, functions/.env.<project id>) are expected; nothing broader is', async () => {
  const { dir, git } = madeUpCheckout();
  try {
    // functions/.gitignore as this repository has it.
    fs.writeFileSync(path.join(dir, 'functions/.gitignore'), 'node_modules/\n.env\n.env.*\n!.env.example\n');
    // A tracked folder whose own name is functions, so an env file in it is named as a file.
    fs.mkdirSync(path.join(dir, 'functions/lib/functions'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'functions/lib/functions/index.js'), 'module.exports = {};\n');
    git('add', '-A');
    git('commit', '-q', '-m', 'functions ignore');
    // What docs/google-classroom-multi-course-setup.md has an owner create in a deployment checkout.
    fs.writeFileSync(path.join(dir, 'functions/.env'), 'APP_BASE_URL=https://example.test\n');
    fs.writeFileSync(path.join(dir, 'functions/.env.mathmaster-aleks'), 'APP_BASE_URL=https://mathmaster-aleks.web.app\n');
    const deploying = readCheckout(dir);
    assert.deepEqual(deploying.unexpectedIgnored, [], 'the documented env files are where this repository expects them');
    assert.deepEqual(deploying.untracked, []);
    assert.equal((await vouch(functionsSay({ gitSha: deploying.headSha, treeClean: true }), deploying)).vouches, true);
    // Anything else ignored under an env-like name is not: a module (.env.js, a project id with a further dot),
    // the emulators' .env.local, a name no project id can be, and the same names in another folder.
    const refused = [
      'functions/.env.js', 'functions/.env.mathmaster-aleks.js', 'functions/.env.local', 'functions/.env.Mathmaster-aleks',
      'functions/.env.mathmaster-', 'functions/.env.', 'functions/lib/.env', 'functions/lib/.env.mathmaster-aleks',
      'functions/lib/functions/.env',
    ];
    for (const file of refused) fs.writeFileSync(path.join(dir, file), 'SEAL_TEACHER_TOKENS=true\n');
    const planted = readCheckout(dir);
    assert.deepEqual(planted.unexpectedIgnored.sort(), [...refused].sort());
    await refusedForHidden(planted, /ignored path\(s\) that its \.gitignore files do not expect/);
    assert.equal(DEPLOYMENT_ENV_FILE.test('functions/.env.mathmaster-aleks'), true);
    assert.equal(DEPLOYMENT_ENV_FILE.test('functions-path-admin/.env'), false, 'functions-path-admin ignores no env file: one there is untracked');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
