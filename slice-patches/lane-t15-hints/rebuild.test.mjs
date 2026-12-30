/*
 * rebuild.mjs WRITES A LEDGER BOX ONLY FOR A HINT AND ITS VERSION.
 *
 *   node --test slice-patches/lane-t15-hints/rebuild.test.mjs
 *   REBUILD=<another rebuild.mjs> node --test ...      the same faults against another copy
 *
 * It makes a scratch worktree on the patches' base, puts patch 1 in, plants one fault at a time, and takes the
 * worktree away again. Your own files and branch are not touched. Needs node_modules in this checkout.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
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
const refuses = (name, why, plant) => test(`stops, and boxes nothing: ${name}`, () => {
  git('reset', '-q', '--hard', patched);
  const { status, stdout, stderr, boxes } = rebuild(plant());
  assert.equal(status, 1, `ended with ${status}\n${stdout}\n${stderr}`);
  assert.match(stderr, /^STOPPED: /m);
  assert.match(stderr, why, 'for its own reason');
  assert.equal(boxes, 0, 'no box');
});

// The auditor's five.
refuses('server code changed', /may not change functions/, () => { appendFileSync(join(tree, 'functions/lib/mathPath.js'), '\n// planted\n'); commit(); });
refuses('a release builder that writes another line into src/', /changes in more than its id, hash and time/, () => {
  // On the base, so the patch itself looks clean.
  git('reset', '-q', '--hard', BASE);
  const line = '  builtAt: ${JSON.stringify(buildMetadata.builtAt)},\n';
  swap('scripts/build-course-path-release-v2.mjs', line, `${line}  planted: true,\n`);
  commit();
  const base = git('rev-parse', 'HEAD').trim();
  git('cherry-pick', patched);
  return base;
});
refuses('supportHints inside an answer box', /changes more than its families/, () => { edit((family) => { family('3A_v2_table-slope').responseFields[0].supportHints = ['It is 3.']; }, SEED, SERVED); commit(); });
refuses('a prompt changed in a draft', /drafts\/algebra1\.json changes more/, () => { edit((family) => { family('5A_v2_two-step').prompt += ' Now.'; }, 'drafts/algebra1.json'); commit(); });
refuses('a version of 99', /not up by one/, () => { edit((family) => { family('2A_v2_bounded-range').familyVersion = 99; }, SEED, SERVED); commit(); });
// The lane's five.
refuses('hints changed, version not raised', /its version is still/, () => { edit((family) => { family('2A_v2_bounded-range').familyVersion -= 1; }, SEED, SERVED); commit(); });
refuses('version raised, hints not changed', /its hints did not/, () => { edit((family) => { family('5A_v2_two-step').familyVersion += 1; }, SEED, SERVED); commit(); });
refuses('a prompt changed in the bank', /changes more than its families/, () => { edit((family) => { family('5A_v2_two-step').prompt += ' Now.'; }, SEED, SERVED); commit(); });
refuses('one copy of the bank changed', /are not the same/, () => { edit((family) => { family('2A_v2_bounded-range').supportHints = ['Start at one end.']; }, SEED); commit(); });
refuses('patches not committed', /commit the patches first/, () => { edit((family) => { family('2A_v2_bounded-range').supportHints = ['Start at one end.']; }, SEED, SERVED); });
// The Algebra II auditor's six.
refuses('--base beside HEAD, not under it', /is not under HEAD/, () => {
  // The same accepted answer changed on both sides: against --base only hints differ, against the merge base a key does.
  const key = (family) => { family('5A_v2_two-step').responseFields[0].accepted = ['x = {{x}}']; };
  git('reset', '-q', '--hard', BASE);
  edit(key, SEED, SERVED, 'drafts/algebra1.json', 'drafts/fidelity-v2/algebra1/A.5A.json');
  commit();
  const beside = git('rev-parse', 'HEAD').trim();
  git('reset', '-q', '--hard', patched);
  edit(key, SEED, SERVED, 'drafts/algebra1.json', 'drafts/fidelity-v2/algebra1/A.5A.json');
  commit();
  return beside;
});
const move = (from, to) => { mkdirSync(join(tree, to, '..'), { recursive: true }); git('mv', from, to); commit(); };
refuses('the security rules moved into docs/', /deletes, moves and retypes no file: .*D firestore\.rules/, () => move('firestore.rules', 'docs/firestore.rules'));
refuses('a server file moved into docs/', /deletes, moves and retypes no file: .*mathPath\.js/, () => move('functions/lib/mathPath.js', 'docs/mathPath.js'));
refuses('a version written as text', /not a whole number/, () => { edit((family) => { const it = family('2A_v2_bounded-range'); it.familyVersion = String(it.familyVersion); }, SEED, SERVED); commit(); });
refuses('a hint that is an object with a key in it', /not a list of words/, () => { edit((family) => { family('2A_v2_bounded-range').supportHints = [{ text: 'Look.', expected: '3' }]; }, SEED, SERVED, 'drafts/algebra1.json', 'drafts/fidelity-v2/algebra1/A.2A.json'); commit(); });
refuses('a draft left behind by its bank', /drafts\/algebra1\.json, .*does not any more/, () => { git('checkout', BASE, '--', 'drafts/algebra1.json'); commit(); });
const RECORD = `docs/plans/switch-ledger/${SERVED}.json`;
refuses('a builder line that begins with ++', /changes in more than its id, hash and time/, () => {
  git('reset', '-q', '--hard', BASE);
  const line = 'export default DEPLOYED_COURSE_PATH_RELEASE;\n';
  swap('scripts/build-course-path-release-v2.mjs', line, `++ globalThis.planted;\n${line}`);
  commit();
  const base = git('rev-parse', 'HEAD').trim();
  git('cherry-pick', patched);
  return base;
});
refuses('an open box of someone else on the base', /open box/, () => {
  git('reset', '-q', '--hard', BASE);
  const lines = readFileSync(join(tree, RECORD), 'utf8').split('\n');
  lines[1] = lines[1].replace(/"box":"\w"/, '"box":null');
  assert.match(lines[1], /"box":null/);
  writeFileSync(join(tree, RECORD), lines.join('\n'));
  commit();
  const base = git('rev-parse', 'HEAD').trim();
  git('cherry-pick', patched);
  return base;
});
refuses("a family's hints deleted", /had a hint and has none/, () => { edit((family) => { delete family('2A_v2_bounded-range').supportHints; }, SEED, SERVED, 'drafts/algebra1.json', 'drafts/fidelity-v2/algebra1/A.2A.json'); commit(); });
refuses("a version's hints deleted", /had a hint and has none/, () => { edit((family) => { family('2A_v2_table-domain-range').variants[1].supportHints = []; }, SEED, SERVED, 'drafts/algebra1.json', 'drafts/fidelity-v2/algebra1/A.2A.json'); commit(); });

test("a version that gives up its own hint for its family's is allowed", () => {
  git('reset', '-q', '--hard', patched);
  edit((family) => {
    const it = family('2A_v2_table-domain-range');
    assert.ok(it.supportHints.length && it.variants[1].supportHints.length);
    delete it.variants[1].supportHints;
  }, SEED, SERVED, 'drafts/algebra1.json', 'drafts/fidelity-v2/algebra1/A.2A.json');
  commit();
  const { status, stdout, stderr } = rebuild();
  assert.equal(status, 0, `${stdout}\n${stderr}`);
});

test('a waiting draft with a hint of its own is allowed, and named for a person to read', () => {
  git('reset', '-q', '--hard', BASE);
  edit((family) => { const it = family('2A_v2_bounded-range'); it.familyVersion += 1; it.supportHints = ['A hint for the waiting form.']; }, 'drafts/fidelity-v2/algebra1/A.2A.json');
  commit();
  const base = git('rev-parse', 'HEAD').trim();
  git('checkout', patched, '--', SEED, SERVED, 'drafts', 'tests', 'docs');
  edit((family) => { const it = family('2A_v2_bounded-range'); it.familyVersion += 1; it.supportHints = ['A hint for the waiting form.']; }, 'drafts/fidelity-v2/algebra1/A.2A.json');
  commit();
  const { status, stdout, stderr } = rebuild(base);
  assert.equal(status, 0, `${stdout}\n${stderr}`);
  assert.match(stdout, /READ THIS: drafts\/fidelity-v2\/algebra1\/A\.2A\.json, mm_A_2A_v2_bounded-range .*A hint for the waiting form\./);
});

const twice = (...files) => files.forEach((file) => {
  const source = readFileSync(join(tree, file), 'utf8');
  const at = source.indexOf('"expected":', source.indexOf('"id": "mm_A_5A_v2_two-step"'));
  writeFileSync(join(tree, file), `${source.slice(0, at)}"expected": "777",\n          ${source.slice(at)}`);
  JSON.parse(readFileSync(join(tree, file), 'utf8'));
});
refuses('a key written twice in the bank', /writes a key twice/, () => { twice(SEED, SERVED); commit(); });
refuses('a key written twice in a draft', /drafts\/algebra1\.json writes a key twice/, () => { twice('drafts/algebra1.json'); commit(); });
refuses('a bank laid out another way', /not laid out the usual way/, () => { [SEED, SERVED].forEach((file) => writeFileSync(join(tree, file), readFileSync(join(tree, file), 'utf8').replace('\n  "documents"', '\n\n  "documents"'))); commit(); });

// Three more of the lane's.
refuses('a test deleted', /D tests\/platform\/pathBankSeed/, () => { git('rm', '-q', 'tests/platform/pathBankSeed.test.mjs'); commit(); });
refuses('a waiting draft that is no longer one version ahead', /no longer is/, () => {
  // On the base a draft waits one version ahead, with a hint of its own; the patch leaves it where it was.
  const wait = (family) => { const it = family('2A_v2_bounded-range'); it.familyVersion += 1; it.supportHints = ['A hint for the waiting form.']; };
  git('reset', '-q', '--hard', BASE);
  edit(wait, 'drafts/fidelity-v2/algebra1/A.2A.json');
  commit();
  const base = git('rev-parse', 'HEAD').trim();
  git('checkout', patched, '--', SEED, SERVED, 'drafts/algebra1.json', 'drafts/fidelity-v2', 'tests', 'docs');
  git('checkout', base, '--', 'drafts/fidelity-v2/algebra1/A.2A.json');
  edit((family) => { family('2A_v2_context-domain-range').familyVersion += 1; family('2A_v2_table-domain-range').familyVersion += 1; }, 'drafts/fidelity-v2/algebra1/A.2A.json');
  commit();
  return base;
});
refuses('an empty hint', /not a list of words/, () => { edit((family) => { family('2A_v2_bounded-range').supportHints = [' ']; }, SEED, SERVED, 'drafts/algebra1.json', 'drafts/fidelity-v2/algebra1/A.2A.json'); commit(); });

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
