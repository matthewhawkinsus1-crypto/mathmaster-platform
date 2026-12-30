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
 * It writes ledger boxes by itself, so it first proves the change is what the boxes say, against --base:
 *   - --base is under HEAD, because the ledger compares with the merge base
 *   - no file is deleted or moved, and only banks, drafts, lesson files, tests, documents and slice-patches/
 *     are changed: no code, no built file
 *   - a bank or a draft differs only in the supportHints and familyVersion of a family, and the supportHints of
 *     its versions; the same key anywhere else counts as a change. A hint is words, a version a whole number, and no key is
 *     written twice
 *   - a family whose hints changed is exactly one version up. Two patches can both raise a family from 4 to 5, and
 *     git joins that without a clash
 *   - every draft in drafts/ that holds a changed family went with it: a draft that was the bank's copy still is,
 *     and one that waits a version ahead with its own hint is still a version ahead
 *   - the release build changed only its own files, and in src/ only the release id, hash and time
 * Anything else stops it: the last before it writes a box, the others before it writes a file.
 * It does not read lesson files or tests. Those are the auditor's.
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

const RECORDS = 'docs/plans/switch-ledger/';
git('ls-files', '-z', '--', RECORDS).split('\0').filter((file) => file.endsWith('.json')).forEach((file) => {
  if (/"box"\s*:\s*null/.test(readFileSync(file, 'utf8'))) stop(`${file} already holds an open box. Its owner fills it first`);
});
const FUNCTIONS_BANKS = 'functions/seeds/pathQuestionBank';
const RELEASE = 'src/platform/path/pathReleaseManifest.generated.js';
const under = spawnSync('git', ['merge-base', '--is-ancestor', base, 'HEAD']);
if (under.status !== 0) stop(`${base} is not under HEAD. Give the commit the patches were put on`);
const moves = git('diff', '--no-renames', '--name-status', '-z', base, 'HEAD').split('\0').filter(Boolean);
const changes = moves.flatMap((status, index) => (index % 2 ? [] : [{ status, file: moves[index + 1] }]));
const gone = changes.filter(({ status }) => !['A', 'M'].includes(status));
if (gone.length) stop(`a hint patch deletes, moves and retypes no file: ${gone.map(({ status, file }) => `${status} ${file}`).join(', ')}`);
const changed = changes.map(({ file }) => file);
const banks = changed.filter((file) => file.startsWith(`${FUNCTIONS_BANKS}/`) && file.endsWith('_seed.json'));
if (!banks.length) stop(`no bank under ${FUNCTIONS_BANKS} differs from ${base}`);
const ALLOWED = [/^seed\/pathQuestionBank\/\w+_seed\.json$/, /^functions\/seeds\/pathQuestionBank\/\w+_seed\.json$/, /^drafts\/.+\.json$/, /^teacher-import-jsons\/.+\.json$/, /^tests\//, /^docs\/(?!plans\/switch-ledger\/(?!notes\/)|platform\/writing-standard\/)/, /^slice-patches\//];
const strangers = changed.filter((file) => !ALLOWED.some((pattern) => pattern.test(file)));
if (strangers.length) stop(`a hint patch may not change ${strangers.join(', ')}`);

// The text, piece by piece, with spaces left out and each string and number written the usual way.
const pieces = (text) => (text.match(/"(?:[^"\\]|\\.)*"|[-+.\w]+|[^\s\w]/g) || []).map((piece) => (/^["\d-]/.test(piece) ? JSON.stringify(JSON.parse(piece)) : piece)).join('');
/** JSON.parse keeps the last of a key written twice and says nothing, so the text itself is compared with what was read. */
const read = (file) => {
  const text = readFileSync(file, 'utf8');
  const value = JSON.parse(text);
  if (pieces(text) !== JSON.stringify(value)) stop(`${file} writes a key twice, or holds text that is lost when it is read`);
  return value;
};
/** A bank is also laid out the usual way: 6e-05 is the one other spelling in it. */
const laidOut = (text) => text.replace(/^(\s*(?:"(?:[^"\\]|\\.)*": )?)(-?[\d.]+[eE][-+]?\d+)(,?)$/gm, (line, before, number, comma) => `${before}${JSON.stringify(Number(number))}${comma}`);
const readBase = (file) => {
  const shown = spawnSync('git', ['show', `${base}:${file}`], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
  if (shown.status !== 0) stop(`${file} is not on ${base}: a hint patch adds no bank and no draft`);
  return JSON.parse(shown.stdout);
};
const without = (object, ...keys) => Object.fromEntries(Object.entries(object).filter(([key]) => !keys.includes(key)));
/** One family with its own hints and version taken off, and its versions' hints. Nothing deeper. */
const bareFamily = (family) => ({
  ...without(family, 'supportHints', 'familyVersion'),
  ...(Array.isArray(family.variants) ? { variants: family.variants.map((variant) => without(variant, 'supportHints')) } : {}),
});
const bare = (bank) => JSON.stringify({ ...bank, documents: bank.documents.map(bareFamily) });
const hintsOf = (family) => JSON.stringify([family.supportHints, (family.variants || []).map((variant) => variant.supportHints)]);
// What a student gets, place by place: a version with no hint of its own shows its family's.
const shown = (family) => [family.supportHints, ...(family.variants || []).map((version) => version.supportHints ?? family.supportHints)];
const served = new Set();
const checkFamilies = (file) => {
  const before = readBase(file);
  const after = read(file);
  if (!Array.isArray(before.documents) || !Array.isArray(after.documents)) stop(`${file} is not a list of families`);
  if (bare(before) !== bare(after)) stop(`${file} changes more than its families' hints and versions. Is --base right?`);
  after.documents.forEach((family) => {
    if (!Number.isInteger(family.familyVersion)) stop(`${file}, ${family.id}: its version is not a whole number`);
    [family, ...(family.variants || [])].forEach(({ supportHints }) => {
      if (supportHints === undefined) return;
      if (!Array.isArray(supportHints) || !supportHints.every((hint) => typeof hint === 'string' && hint.trim())) stop(`${file}, ${family.id}: supportHints is not a list of words`);
    });
  });
  return after.documents.filter((family, index) => {
    const old = before.documents[index];
    const moved = hintsOf(old) !== hintsOf(family);
    const [was, is] = [shown(old), shown(family)];
    was.forEach((hints, place) => {
      if (hints?.length && !is[place]?.length) stop(`${file}, ${family.id}: a version had a hint and has none`);
    });
    const steps = family.familyVersion - old.familyVersion;
    // A draft waiting with a hint of its own keeps it, and stays one version above the bank.
    if (!moved && steps === 1 && served.has(family.id)) return false;
    if (!moved && steps !== 0) stop(`${file}, ${family.id}: its version moved and its hints did not`);
    if (moved && steps === 0) stop(`${file}, ${family.id}: its hints changed and its version is still ${family.familyVersion}. Did two patches raise it to the same number?`);
    if (moved && steps !== 1) stop(`${file}, ${family.id}: its version goes from ${old.familyVersion} to ${family.familyVersion}, not up by one`);
    return moved;
  });
};
banks.forEach((file) => {
  const seed = file.replace('functions/seeds/', 'seed/');
  if (readFileSync(file, 'utf8') !== readFileSync(seed, 'utf8')) stop(`${file} and ${seed} are not the same`);
  if (laidOut(readFileSync(file, 'utf8')).trimEnd() !== JSON.stringify(read(file), null, 2)) stop(`${file} is not laid out the usual way`);
  checkFamilies(file).forEach((family) => served.add(family.id));
});
changed.filter((file) => file.startsWith('seed/') && !banks.includes(`functions/${file.replace('seed/', 'seeds/')}`)).forEach((file) => stop(`${file} is changed and its copy under functions/ is not`));
const drafts = changed.filter((file) => file.startsWith('drafts/'));
drafts.forEach(checkFamilies);

// Every draft, changed or not: it must have gone with its bank.
const familiesOf = (bank) => new Map((Array.isArray(bank.documents) ? bank.documents : []).filter((family) => served.has(family.id)).map((family) => [family.id, family]));
const bankBefore = new Map(banks.flatMap((file) => [...familiesOf(readBase(file))]));
const bankAfter = new Map(banks.flatMap((file) => [...familiesOf(read(file))]));
git('ls-files', '-z', '--', 'drafts').split('\0').filter((file) => file.endsWith('.json')).forEach((file) => {
  const now = familiesOf(read(file));
  if (!now.size) return;
  const old = familiesOf(readBase(file));
  now.forEach((family, id) => {
    if (!old.has(id)) return;
    const wasCopy = hintsOf(old.get(id)) === hintsOf(bankBefore.get(id));
    if (wasCopy && hintsOf(family) !== hintsOf(bankAfter.get(id))) stop(`${file}, ${id}: it had the bank's hints and does not any more`);
    const ahead = old.get(id).familyVersion - bankBefore.get(id).familyVersion;
    if (family.familyVersion - bankAfter.get(id).familyVersion !== ahead) stop(`${file}, ${id}: it was ${ahead} version(s) ahead of its bank, and its version ${family.familyVersion} no longer is`);
    if (!wasCopy) console.log(`READ THIS: ${file}, ${id} waits with a hint of its own: ${hintsOf(family)}`);
  });
});
console.log(`${banks.length} bank(s), ${served.size} families, ${drafts.length} drafts: only hints and versions differ from ${base}.`);

/* ------------------------------------------------------------ the files */

run('node', 'scripts/rebuild-path-manifest.mjs');
copyFileSync('seed/pathQuestionBank/PATH_BANK_COVERAGE_MANIFEST.json', `${FUNCTIONS_BANKS}/PATH_BANK_COVERAGE_MANIFEST.json`);
run('npm', 'run', '--silent', 'release:path:build');
run('npm', 'run', '--silent', 'check:writing', '--', '--shrink');

const BUILT = new Set(['seed/pathQuestionBank/PATH_BANK_COVERAGE_MANIFEST.json', `${FUNCTIONS_BANKS}/PATH_BANK_COVERAGE_MANIFEST.json`, 'functions-path-admin/release/coursePathReleaseV2.manifest.json', RELEASE, 'docs/platform/writing-standard/long-explanations.txt']);
const wrote = git('status', '--porcelain', '--untracked-files=all').split('\n').filter(Boolean).map((line) => line.slice(3));
const unexpected = wrote.filter((file) => !BUILT.has(file));
if (unexpected.length) stop(`the builds also changed ${unexpected.join(', ')}. No box is written`);
const identity = /^[-+] {2}(?:releaseId|contentHash|builtAt): "[\w.:-]+",$/;
const lines = git('diff', '-U0', base, '--', RELEASE).split('\n');
const first = lines.findIndex((line) => line.startsWith('@@'));
const odd = first === -1 ? [] : lines.slice(first).filter((line) => line && !line.startsWith('@@') && !identity.test(line));
if (odd.length) stop(`${RELEASE} changes in more than its id, hash and time. No box is written:\n${odd.join('\n')}`);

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
  const record = `${RECORDS}${file}.json`;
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
