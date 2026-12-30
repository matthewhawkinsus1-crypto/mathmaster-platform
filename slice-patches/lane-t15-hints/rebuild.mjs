/*
 * WHAT EVERY HINT PATCH LEAVES OUT, REBUILT ON ANY BASE.
 *
 *   git apply --index <the hint patches>
 *   git commit
 *   node slice-patches/lane-t15-hints/rebuild.mjs --base <the commit under the patches> --name HINTS-ALGEBRA-1
 *   git add -A && git commit
 *
 * Run it from the root of the checkout the patches are in; this file may be anywhere. It rebuilds, with the
 * repository's own tools:
 *   1. the coverage manifest, in both copies of the bank
 *   2. the course Path release identity
 *   3. the list of long texts (it can only get shorter)
 *   4. the switch-ledger records of the banks and the release identity
 *
 * It writes a ledger box by itself only when the change is what it says: against --base, a bank may differ in
 * supportHints and familyVersion alone, and every family whose hints changed must be at a higher version. That
 * last rule catches two patches that both raise a family from 4 to 5, which git joins without a clash. Anything
 * else stops it before the first write. A changed file it does not know is left without a box, and it ends with 1.
 *
 * The release identity holds the time it was built, so two runs do not give the same tree. Compare the release id.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const base = option('--base');
const name = option('--name');
const stop = (words) => { console.error(`STOPPED: ${words}`); process.exit(1); };
if (!base || !name) stop('give --base <commit> and --name <a name for the ledger records>');

const git = (...rest) => execFileSync('git', rest, { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
const run = (...command) => {
  const result = spawnSync(command[0], command.slice(1), { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
  if (result.status !== 0) stop(`${command.join(' ')}\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
};
if (!existsSync('scripts/switch-ledger.mjs')) stop('run it from the root of the checkout');
if (git('status', '--porcelain').trim()) stop('commit the patches first: the ledger reads the commit, not the files');

/* ------------------------------------------------------------ the guard */

const FUNCTIONS_BANKS = 'functions/seeds/pathQuestionBank';
const RELEASE = 'src/platform/path/pathReleaseManifest.generated.js';
const changed = git('diff', '--name-only', base, 'HEAD').split('\n').filter(Boolean);
const banks = changed.filter((file) => file.startsWith(`${FUNCTIONS_BANKS}/`) && file.endsWith('_seed.json'));
if (!banks.length) stop(`no bank under ${FUNCTIONS_BANKS} differs from ${base}`);
const only = (keys) => (value) => JSON.stringify(value, (key, inner) => (keys.includes(key) ? undefined : inner));
const withoutHints = only(['supportHints', 'familyVersion']);
const hintsOf = (family) => JSON.stringify([family.supportHints, (family.variants || []).map((variant) => variant.supportHints)]);
let families = 0;
banks.forEach((file) => {
  const seed = file.replace('functions/seeds/', 'seed/');
  if (readFileSync(file, 'utf8') !== readFileSync(seed, 'utf8')) stop(`${file} and ${seed} are not the same`);
  const before = JSON.parse(git('show', `${base}:${file}`));
  const after = JSON.parse(readFileSync(file, 'utf8'));
  if (withoutHints(before) !== withoutHints(after)) stop(`${file} changes more than supportHints and familyVersion. Is --base right?`);
  after.documents.forEach((family, index) => {
    const old = before.documents[index];
    if (hintsOf(old) === hintsOf(family)) {
      if (old.familyVersion !== family.familyVersion) stop(`${family.id}: its version moved and its hints did not`);
      return;
    }
    families += 1;
    if (!(family.familyVersion > old.familyVersion)) stop(`${family.id}: its hints changed and its version is still ${family.familyVersion}. Did two patches raise it to the same number?`);
  });
});
console.log(`${banks.length} bank(s), ${families} families: only hints and versions differ from ${base}.`);

/* ------------------------------------------------------------ the files */

run('node', 'scripts/rebuild-path-manifest.mjs');
copyFileSync('seed/pathQuestionBank/PATH_BANK_COVERAGE_MANIFEST.json', `${FUNCTIONS_BANKS}/PATH_BANK_COVERAGE_MANIFEST.json`);
run('npm', 'run', '--silent', 'release:path:build');
run('npm', 'run', '--silent', 'check:writing', '--', '--shrink');

// The ledger reads a commit. This one is on no branch.
git('add', '-A');
const commit = git('commit-tree', git('write-tree').trim(), '-p', 'HEAD', '-m', 'for the ledger to read').trim();
const ledger = (...more) => spawnSync('node', ['scripts/switch-ledger.mjs', '--base', base, '--head', commit, ...more], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
ledger('--write-pending', '--prune');
const WHAT = {
  bank: `${name}: waits for the owner. A hint reworded, or the familyVersion that goes with it. No key, prompt or grader changes.`,
  release: `${name}: waits for the owner. The Path release identity and build time, written by npm run release:path:build because the bank changed. Publishing it is a separate step.`,
};
[...banks.map((file) => [file, WHAT.bank]), [RELEASE, WHAT.release]].forEach(([file, what]) => {
  const record = `docs/plans/switch-ledger/${file}.json`;
  if (!existsSync(record)) return;
  let boxed = 0;
  const lines = readFileSync(record, 'utf8').split('\n').map((line) => {
    if (!line.includes('"box":null')) return line;
    const comma = line.endsWith(',');
    boxed += 1;
    return `${JSON.stringify({ ...JSON.parse(comma ? line.slice(0, -1) : line), box: 'd', what })}${comma ? ',' : ''}`;
  });
  writeFileSync(record, lines.join('\n'));
  if (boxed) console.log(`${record}: ${boxed} records`);
});
git('add', '-A');
const check = ledger();
console.log(`Release: ${readFileSync(RELEASE, 'utf8').match(/releaseId: "([^"]+)"/)[1]}`);
console.log(check.status === 0 ? 'The switch ledger is at 0. Commit what is staged.' : `THE LEDGER IS NOT AT 0:\n${check.stderr.slice(0, 3000)}`);
process.exit(check.status === 0 ? 0 : 1);
