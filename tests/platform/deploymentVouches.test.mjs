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

import { deploymentVouches, functionsBuildInfoRequest, readCheckout } from '../../scripts/lib/deploymentVouches.mjs';
import { buildInfoRequest } from '../../scripts/lib/releasePlan.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HEAD = 'a'.repeat(40);
const OLDER = 'b'.repeat(40);
const CLEAN = '';
const TREE = 'c'.repeat(40);
const asked = [];
const functionsSay = (result, status = 200) => async (url, options) => {
  asked.push({ url, options });
  return { ok: status >= 200 && status < 300, status, json: async () => (result === undefined ? {} : { result }) };
};
const vouch = (fetchImpl, extra = {}) => deploymentVouches({
  project: 'mathmaster-live', headSha: HEAD, porcelain: CLEAN, workingTree: TREE, headTree: TREE, hidden: [], fetchImpl, ...extra,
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
    const answer = await deploymentVouches({ project: 'mathmaster-live', headSha, porcelain: CLEAN, workingTree: TREE, headTree: TREE, hidden: [], fetchImpl: functionsSay({ gitSha: headSha, treeClean: true }) }); // eslint-disable-line no-await-in-loop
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

test('the re-attack of 6e60d81b: a switch flipped under assume-unchanged or skip-worktree is hidden from git status, and refused all the same', async () => {
  for (const mark of ['--assume-unchanged', '--skip-worktree']) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hidden-switch-'));
    try {
      const git = (...gitArgs) => execFileSync('git', ['-c', 'user.name=Made Up', '-c', 'user.email=made-up@example.test', ...gitArgs], { cwd: dir, encoding: 'utf8' });
      git('init', '-q');
      fs.mkdirSync(path.join(dir, 'functions/lib'), { recursive: true });
      fs.writeFileSync(path.join(dir, 'functions/lib/classroom.js'), 'exports.SEAL_TEACHER_TOKENS = false;\n');
      git('add', '-A');
      git('commit', '-q', '-m', 'made-up');
      const clean = readCheckout(dir);
      assert.equal(clean.porcelain, '');
      assert.deepEqual(clean.hidden, []);
      assert.equal(clean.workingTree, clean.headTree, 'a clean checkout makes its commit\'s tree');
      assert.equal((await vouch(functionsSay({ gitSha: clean.headSha, treeClean: true }), clean)).vouches, true);
      // The audit's case: the mark, then the switch flipped. git status sees nothing.
      git('update-index', mark, 'functions/lib/classroom.js');
      fs.writeFileSync(path.join(dir, 'functions/lib/classroom.js'), 'exports.SEAL_TEACHER_TOKENS = true;\n');
      const hidden = readCheckout(dir);
      assert.equal(hidden.porcelain, '', `${mark}: git status shows nothing`);
      assert.deepEqual(hidden.hidden, ['functions/lib/classroom.js']);
      assert.notEqual(hidden.workingTree, hidden.headTree, 'the working files make another tree');
      asked.length = 0;
      const refused = await vouch(functionsSay({ gitSha: hidden.headSha, treeClean: true }), hidden);
      assert.equal(refused.vouches, false);
      assert.match(refused.problem, /assume-unchanged or skip-worktree/);
      assert.equal(asked.length, 0, 'refused before the deployment is asked');
      // With the mark's report taken away, the tree alone still refuses.
      const treeOnly = await vouch(functionsSay({ gitSha: hidden.headSha, treeClean: true }), { ...hidden, hidden: [] });
      assert.match(treeOnly.problem, /do not make the tree of its commit/);
      assert.equal(readCheckout(dir).hidden.length, 1, 'reading the checkout changes nothing in its index');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

test('a checkout whose state cannot be read refuses', async () => {
  for (const [extra, expected] of [
    [{ hidden: null }, /index cannot be read \(git ls-files -v\)/],
    [{ workingTree: null }, /do not make the tree of its commit/],
    [{ workingTree: 'd'.repeat(40) }, /do not make the tree of its commit/],
    [{ workingTree: 'not-a-tree', headTree: 'not-a-tree' }, /do not make the tree of its commit/],
  ]) {
    const answer = await vouch(functionsSay({ gitSha: HEAD, treeClean: true }), extra); // eslint-disable-line no-await-in-loop
    assert.equal(answer.vouches, false);
    assert.match(answer.problem, expected);
  }
  const notACheckout = fs.mkdtempSync(path.join(os.tmpdir(), 'not-a-checkout-'));
  try {
    const unreadable = readCheckout(notACheckout);
    assert.deepEqual([unreadable.headSha, unreadable.workingTree, unreadable.hidden], [null, null, null]);
  } finally {
    fs.rmSync(notACheckout, { recursive: true, force: true });
  }
});
