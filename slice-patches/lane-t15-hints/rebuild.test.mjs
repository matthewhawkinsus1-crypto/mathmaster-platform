/*
 * rebuild.mjs WRITES A LEDGER BOX ONLY FOR A HINT AND ITS VERSION.
 *
 *   node --test slice-patches/lane-t15-hints/rebuild.test.mjs
 *   REBUILD=<another rebuild.mjs> node --test ...      the same faults against another copy
 *
 * It makes a scratch worktree on the patches' base, puts patch 1 in, plants one fault at a time, and takes the
 * worktree away again. Your own files and branch are not touched. Needs node_modules in this checkout. About a minute.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const REPO = resolve(HERE, '../..');
const SCRIPT = resolve(process.env.REBUILD || join(HERE, 'rebuild.mjs'));
const BASE = 'ad2e1ba374aa';
const SEED = 'seed/pathQuestionBank/algebra1_pathQuestionBank_seed.json';
const SERVED = 'functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json';
const parent = mkdtempSync(join(tmpdir(), 'rebuild-test-'));
const tree = join(parent, 'tree');
const git = (...rest) => execFileSync('git', ['-c', 'commit.gpgsign=false', '-c', 'user.name=test', '-c', 'user.email=test@example.invalid', ...rest], { cwd: tree, encoding: 'utf8', maxBuffer: 1 << 29 });
let patched;

before(() => {
  execFileSync('git', ['worktree', 'add', '-q', '--detach', tree, BASE], { cwd: REPO });
  symlinkSync(join(REPO, 'node_modules'), join(tree, 'node_modules'));
  symlinkSync(join(REPO, 'functions/node_modules'), join(tree, 'functions/node_modules'));
  git('apply', '--index', join(HERE, '1-HINTS-ALGEBRA-1-PATH.patch'));
  git('commit', '-qm', 'hints');
  patched = git('rev-parse', 'HEAD').trim();
});
after(() => {
  execFileSync('git', ['worktree', 'remove', '--force', tree], { cwd: REPO });
  rmSync(parent, { recursive: true, force: true });
});

const edit = (change, ...files) => files.forEach((file) => {
  const bank = JSON.parse(readFileSync(join(tree, file), 'utf8'));
  change((id) => bank.documents.find((family) => family.id === `mm_A_${id}`));
  writeFileSync(join(tree, file), `${JSON.stringify(bank, null, 2)}\n`);
});
const swap = (file, from, to) => {
  const source = readFileSync(join(tree, file), 'utf8');
  assert.equal(source.split(from).length, 2, `one place in ${file}`);
  writeFileSync(join(tree, file), source.replace(from, to));
};
const commit = () => { git('add', '-A'); git('commit', '-qm', 'planted'); };
const rebuild = (base = BASE) => {
  const run = spawnSync('node', [SCRIPT, '--base', base, '--name', 'TEST'], { cwd: tree, encoding: 'utf8', maxBuffer: 1 << 29 });
  const boxes = git('diff', 'HEAD', '--', 'docs/plans/switch-ledger').split('\n').filter((line) => /^\+.*"box":"[a-d]"/.test(line)).length;
  return { ...run, boxes };
};
const refuses = (name, plant) => test(`stops, and boxes nothing: ${name}`, () => {
  git('reset', '-q', '--hard', patched);
  const { status, stdout, stderr, boxes } = rebuild(plant());
  assert.equal(status, 1, `ended with ${status}\n${stdout}\n${stderr}`);
  assert.match(stderr, /STOPPED/);
  assert.equal(boxes, 0, 'no box');
});

// The auditor's five.
refuses('server code changed', () => { appendFileSync(join(tree, 'functions/lib/mathPath.js'), '\n// planted\n'); commit(); });
refuses('a release builder that writes another line into src/', () => {
  // On the base, so the patch itself looks clean.
  git('reset', '-q', '--hard', BASE);
  const line = '  builtAt: ${JSON.stringify(buildMetadata.builtAt)},\n';
  swap('scripts/build-course-path-release-v2.mjs', line, `${line}  planted: true,\n`);
  commit();
  const base = git('rev-parse', 'HEAD').trim();
  git('cherry-pick', patched);
  return base;
});
refuses('supportHints inside an answer box', () => { edit((family) => { family('3A_v2_table-slope').responseFields[0].supportHints = ['It is 3.']; }, SEED, SERVED); commit(); });
refuses('a prompt changed in a draft', () => { edit((family) => { family('5A_v2_two-step').prompt += ' Now.'; }, 'drafts/algebra1.json'); commit(); });
refuses('a version of 99', () => { edit((family) => { family('2A_v2_bounded-range').familyVersion = 99; }, SEED, SERVED); commit(); });
// The lane's five.
refuses('hints changed, version not raised', () => { edit((family) => { family('2A_v2_bounded-range').familyVersion -= 1; }, SEED, SERVED); commit(); });
refuses('version raised, hints not changed', () => { edit((family) => { family('5A_v2_two-step').familyVersion += 1; }, SEED, SERVED); commit(); });
refuses('a prompt changed in the bank', () => { edit((family) => { family('5A_v2_two-step').prompt += ' Now.'; }, SEED, SERVED); commit(); });
refuses('one copy of the bank changed', () => { edit((family) => { family('2A_v2_bounded-range').supportHints = ['Start at one end.']; }, SEED); commit(); });
refuses('patches not committed', () => { edit((family) => { family('2A_v2_bounded-range').supportHints = ['Start at one end.']; }, SEED, SERVED); });

test('a clean hint patch is boxed whole, and the ledger is at 0', () => {
  git('reset', '-q', '--hard', patched);
  const { status, stdout, stderr, boxes } = rebuild();
  assert.equal(status, 0, `${stdout}\n${stderr}`);
  assert.ok(boxes > 100, `${boxes} boxes`);
  const staged = git('diff', '--cached', '--name-only').trim().split('\n').sort();
  assert.deepEqual(staged, [
    'docs/plans/switch-ledger/functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json.json',
    'docs/plans/switch-ledger/src/platform/path/pathReleaseManifest.generated.js.json',
    'docs/platform/writing-standard/long-explanations.txt',
    'functions-path-admin/release/coursePathReleaseV2.manifest.json',
    'src/platform/path/pathReleaseManifest.generated.js',
  ]);
});
