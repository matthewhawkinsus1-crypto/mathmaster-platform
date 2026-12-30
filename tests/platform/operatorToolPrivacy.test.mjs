// WHAT THE OPERATOR TOOLS WRITE NAMES STUDENTS AND STAFF (operator tools
// safety audit, findings 10 and 11; scripts/lib/districtDataCli.mjs
// keepOutputPrivate, outsideRepositoryProblem):
//
//   - every tool that writes an --out refuses a place inside this repository,
//     before anything is opened or written, links followed;
//   - each sets its own umask to 077 before writing, so what it creates is
//     its owner's alone whatever the shell's umask (the emulator suites check
//     the modes of what the real tools wrote);
//   - the names of the files that hold identifiers are ignored by git.
//
// No database: every refusal here comes before anything opens.

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { REPOSITORY_ROOT, openParentProblem, outputPlaceProblem, outsideRepositoryProblem, writableByOthersProblem } from '../../scripts/lib/districtDataCli.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.endsWith('EMULATOR_HOST')));

/** Each tool that writes an --out, with arguments that reach its checks. */
const WRITERS = {
  'backfill-district.mjs': ['--execute', '--project', 'demo-x', '--district', 'd', '--collection', 'grades', '--operator', 'O', '--i-understand-this-writes'],
  'undo-district-backfill.mjs': ['--execute', '--project', 'demo-x', '--district', 'd', '--collection', 'grades', '--operator', 'O', '--i-understand-this-writes'],
  'backfill-district-claims.mjs': ['--execute', '--project', 'demo-x', '--district', 'd', '--operator', 'O', '--i-understand-this-writes'],
  'export-district-data.mjs': ['--district', 'd', '--execute', '--project', 'demo-x'],
  'purge-district-data.mjs': ['--district', 'd', '--export', 'e', '--execute', '--project', 'demo-x', '--i-understand-this-deletes', '--operator', 'O'],
  'purge-district-accounts.mjs': ['--district', 'd', '--export', 'e', '--execute', '--project', 'demo-x', '--bucket', 'demo-x.appspot.com', '--i-understand-this-deletes', '--delete-sign-in-accounts-and-files', '--operator', 'O'],
  'copy-district-settings.mjs': ['--execute', '--project', 'demo-x', '--confirm-project', 'demo-x', '--district', 'd', '--plan', 'p', '--operator', 'O'],
  'mark-district-ended.mjs': ['--project', 'demo-x', '--district', 'd', '--ended-at', '2026-10-30', '--execute', '--plan', 'p', '--operator', 'O', '--i-understand-this-writes'],
  'rewrite-record-readers.mjs': ['--project', 'demo-x', '--confirm-project', 'demo-x', '--execute', '--plan', 'p', '--operator', 'O', '--i-understand-this-rewrites-readers'],
  'seal-teacher-tokens.mjs': ['--project', 'demo-x', '--confirm-project', 'demo-x', '--key-id', 'k', '--operator', 'O', '--execute', '--i-understand-this-rewrites-tokens'],
  'clean-up-readiness-records.mjs': ['--execute', '--line', '19', '--project', 'demo-x', '--district', 'd', '--count', '1', '--plan', '0123456789abcdef', '--operator', 'O', '--i-understand-this-writes'],
  'undo-readiness-clean-up.mjs': ['--execute', '--from', 'no-such-run', '--project', 'demo-x', '--count', '1', '--plan', '0123456789abcdef', '--operator', 'O', '--i-understand-this-writes'],
  'report-roster-file.mjs': ['--folder', 'no-such-folder'],
};

test('every tool that writes an --out refuses one inside the repository, before anything opens or is written', () => {
  const inside = path.join(repoRoot, 'district-run-made-up');
  const linked = fs.mkdtempSync(path.join(os.tmpdir(), 'link-into-repo-'));
  fs.symlinkSync(repoRoot, path.join(linked, 'repo'));
  try {
    for (const [tool, args] of Object.entries(WRITERS)) {
      for (const out of [inside, path.join(linked, 'repo', 'district-run-made-up'), 'district-run-made-up/nested']) {
        const run = spawnSync(process.execPath, [`scripts/${tool}`, ...args, '--out', out], { cwd: repoRoot, encoding: 'utf8', env: { ...env, TEACHER_TOKEN_SEALING_KEY: 'x' } });
        assert.notEqual(run.status, 0, `${tool} ${out}`);
        assert.match(run.stderr, /is inside the repository .*write it outside the repository, where it cannot be committed\./, `${tool} ${out}\n${run.stderr}`);
        assert.doesNotMatch(run.stdout + run.stderr, /^Backend: /m, `${tool}: nothing was opened`);
        assert.equal(fs.existsSync(inside), false, `${tool} wrote nothing`);
      }
    }
  } finally {
    fs.rmSync(linked, { recursive: true, force: true });
  }
});

test('outsideRepositoryProblem: inside (links followed), the repository itself, and a sibling with the same prefix', () => {
  assert.equal(REPOSITORY_ROOT, fs.realpathSync(repoRoot));
  assert.match(outsideRepositoryProblem(repoRoot), /is inside the repository/);
  assert.match(outsideRepositoryProblem(path.join(repoRoot, 'a', 'b', 'c')), /is inside the repository/);
  assert.equal(outsideRepositoryProblem(`${repoRoot}-elsewhere/run`), '', 'a sibling directory whose name starts the same is outside');
  assert.equal(outsideRepositoryProblem(path.join(os.tmpdir(), 'district-run')), '');
  assert.equal(outsideRepositoryProblem(''), '');
  assert.equal(outsideRepositoryProblem(undefined), '');
  assert.match(outsideRepositoryProblem(path.join(os.tmpdir(), 'x'), '--out', os.tmpdir()), /inside the repository/, 'against the root it is given');
  assert.match(outsideRepositoryProblem('relative/run'), /inside the repository/, 'a relative path is read from the working directory, here the repository');
});

test('each writing tool keeps what it writes private before it writes, and the identifying file names are ignored by git', () => {
  for (const tool of Object.keys(WRITERS)) {
    const source = fs.readFileSync(path.join(repoRoot, 'scripts', tool), 'utf8');
    assert.match(source, /keepOutputPrivate\(\);/, `${tool} sets its umask`);
  }
  const umask = spawnSync(process.execPath, ['--input-type=module', '-e', `import { keepOutputPrivate } from './scripts/lib/districtDataCli.mjs'; process.umask(0o022); keepOutputPrivate(); console.log(process.umask().toString(8));`], { cwd: repoRoot, encoding: 'utf8' });
  assert.equal(umask.stdout.trim(), '77');
  for (const name of ['backfill-stamped.jsonl', 'backfill-journal.json', 'claims-backfill-journal.json', 'purge-journal.json', 'not-deleted-changed-since-export.txt',
    'deletion-certificate.md', 'account-purge-journal.json', 'account-purge-plan.json', 'account-deletion-certificate.md', 'backfill-undo-report.json',
    'readiness-clean-up-changes.jsonl', 'readiness-clean-up-receipt.json', 'readiness-clean-up-undo-changes.jsonl', 'readiness-clean-up-undo-receipt.json']) {
    // check-ignore exits non-zero (and execFileSync throws) when the path is not ignored.
    assert.doesNotThrow(() => execFileSync('git', ['check-ignore', '--no-index', '-q', `some-run/${name}`], { cwd: repoRoot, stdio: 'ignore' }), name);
  }
});

test('the roster report never writes over an existing file, and --count-all checks its environment before it opens anything (finding 13)', () => {
  const existing = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'roster-out-')), 'report.json');
  fs.writeFileSync(existing, 'kept');
  const roster = spawnSync(process.execPath, ['scripts/report-roster-file.mjs', '--folder', 'no-such-folder', '--out', existing], { cwd: repoRoot, encoding: 'utf8', env });
  assert.equal(roster.status, 2);
  assert.match(roster.stderr, /already exists: the report is written to a new file, never over another/);
  assert.equal(fs.readFileSync(existing, 'utf8'), 'kept');
  assert.match(fs.readFileSync(path.join(repoRoot, 'scripts/report-roster-file.mjs'), 'utf8'), /writeFileSync\(out, [^\n]*\{ flag: 'wx' \}\)/, 'and the write itself is wx');
  fs.rmSync(path.dirname(existing), { recursive: true, force: true });
  const countAll = spawnSync(process.execPath, ['scripts/backfill-district.mjs', '--count-all', '--project', 'mathmaster-live', '--district', 'd', '--out', path.join(os.tmpdir(), 'count-all-never-written.json')],
    { cwd: repoRoot, encoding: 'utf8', env: { ...env, MATHMASTER_BACKFILL_EMULATOR_STAMPING: 'on' } });
  assert.equal(countAll.status, 2, countAll.stdout + countAll.stderr);
  assert.match(countAll.stderr, /works only against the Firestore emulator with a demo- project/);
  assert.doesNotMatch(countAll.stdout + countAll.stderr, /^Backend: /m, 'nothing was opened');
});


test('an existing --out that others can write to is refused by every writing tool, before anything opens, and is not chmodded (the audit\'s R10)', () => {
  for (const mode of [0o777, 0o775, 0o757, 0o720]) {
    const shared = fs.mkdtempSync(path.join(os.tmpdir(), 'shared-out-'));
    fs.chmodSync(shared, mode);
    for (const [tool, args] of Object.entries(WRITERS)) {
      const run = spawnSync(process.execPath, [`scripts/${tool}`, ...args, '--out', shared], { cwd: repoRoot, encoding: 'utf8', env: { ...env, TEACHER_TOKEN_SEALING_KEY: 'x' } });
      assert.notEqual(run.status, 0, `${tool} ${mode.toString(8)}`);
      assert.match(run.stderr, new RegExp(`can be written by others \\(mode ${mode.toString(8)}\\)[\\s\\S]*It is never chmodded here\\.`), `${tool}\n${run.stderr}`);
      assert.doesNotMatch(run.stdout + run.stderr, /^Backend: /m, `${tool}: nothing was opened`);
      assert.deepEqual(fs.readdirSync(shared), [], `${tool} wrote nothing`);
      assert.equal(fs.statSync(shared).mode & 0o777, mode, `${tool} left its mode alone`);
    }
    fs.rmSync(shared, { recursive: true, force: true });
  }
  // Only the owner can write: allowed past this check (0700, 0755, 0555).
  for (const mode of [0o700, 0o755, 0o555]) {
    const own = fs.mkdtempSync(path.join(os.tmpdir(), 'own-out-'));
    fs.chmodSync(own, mode);
    assert.equal(writableByOthersProblem(own), '', mode.toString(8));
    fs.chmodSync(own, 0o700);
    fs.rmSync(own, { recursive: true, force: true });
  }
  assert.equal(writableByOthersProblem(path.join(os.tmpdir(), 'does-not-exist-yet')), '', 'a new place is created private');
});

test('a NEW --out in a directory others can write to without the sticky bit is refused by every writing tool, before anything opens (the re-check of c64d500b)', () => {
  for (const mode of [0o777, 0o775, 0o757]) {
    const open = fs.mkdtempSync(path.join(os.tmpdir(), 'open-parent-'));
    fs.chmodSync(open, mode);
    for (const target of [path.join(open, 'new-out'), path.join(open, 'deeper', 'new-out')]) {
      for (const [tool, args] of Object.entries(WRITERS)) {
        const run = spawnSync(process.execPath, [`scripts/${tool}`, ...args, '--out', target], { cwd: repoRoot, encoding: 'utf8', env: { ...env, TEACHER_TOKEN_SEALING_KEY: 'x' } });
        assert.notEqual(run.status, 0, `${tool} ${mode.toString(8)}`);
        assert.match(run.stderr, new RegExp(`which others can write to without the sticky bit \\(mode 0${mode.toString(8)}\\)`), `${tool}\n${run.stderr}`);
        assert.doesNotMatch(run.stdout + run.stderr, /^Backend: /m, `${tool}: nothing was opened`);
        assert.deepEqual(fs.readdirSync(open), [], `${tool} made nothing there`);
      }
    }
    // An existing --out that is the owner's alone, in such a directory, is refused the same way: it can be renamed away.
    const inside = path.join(open, 'own');
    fs.mkdirSync(inside, { mode: 0o700 });
    assert.match(openParentProblem(inside), /without the sticky bit/);
    fs.rmSync(open, { recursive: true, force: true });
  }
  // Writable by all but sticky (as /tmp is): allowed past this check; so is a directory only its owner can write.
  for (const mode of [0o1777, 0o1775, 0o755, 0o700]) {
    const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'parent-'));
    fs.chmodSync(parent, mode);
    assert.equal(openParentProblem(path.join(parent, 'new-out')), '', mode.toString(8));
    assert.equal(openParentProblem(path.join(parent, 'a', 'b')), '', `${mode.toString(8)}, deeper`);
    fs.chmodSync(parent, 0o700);
    fs.rmSync(parent, { recursive: true, force: true });
  }
  assert.equal(openParentProblem(os.tmpdir()), '', 'the system temporary directory\'s own parent');
});

test('the re-attack of 6e60d81b: ANY directory above --out that others can write to without the sticky bit is refused, however far up', () => {
  for (const mode of [0o777, 0o775, 0o757]) {
    const open = fs.mkdtempSync(path.join(os.tmpdir(), 'open-ancestor-'));
    const own = path.join(open, 'mine', 'deeper');
    fs.mkdirSync(own, { recursive: true, mode: 0o700 });
    fs.chmodSync(path.join(open, 'mine'), 0o700);
    fs.chmodSync(open, mode);
    // The parent of each is the owner's alone; a directory further up is open.
    for (const target of [path.join(own, 'new-out'), own, path.join(own, 'a', 'b')]) {
      assert.match(openParentProblem(target), new RegExp(`is under ${open.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}, which others can write to without the sticky bit \\(mode 0${mode.toString(8)}\\)`), target);
      for (const [tool, args] of Object.entries(WRITERS)) {
        const run = spawnSync(process.execPath, [`scripts/${tool}`, ...args, '--out', target], { cwd: repoRoot, encoding: 'utf8', env: { ...env, TEACHER_TOKEN_SEALING_KEY: 'x' } });
        assert.notEqual(run.status, 0, `${tool} ${target}`);
        assert.match(run.stderr, /which others can write to without the sticky bit/, `${tool}\n${run.stderr}`);
        assert.doesNotMatch(run.stdout + run.stderr, /^Backend: /m, `${tool}: nothing was opened`);
      }
    }
    assert.deepEqual(fs.readdirSync(own), [], 'nothing was made');
    fs.chmodSync(open, 0o700);
    fs.rmSync(open, { recursive: true, force: true });
  }
  // Sticky all the way up (as under /tmp): allowed.
  const sticky = fs.mkdtempSync(path.join(os.tmpdir(), 'sticky-ancestor-'));
  fs.mkdirSync(path.join(sticky, 'mine'), { mode: 0o700 });
  fs.chmodSync(sticky, 0o1777);
  assert.equal(openParentProblem(path.join(sticky, 'mine', 'new-out')), '');
  fs.chmodSync(sticky, 0o700);
  fs.rmSync(sticky, { recursive: true, force: true });
});

test('the re-check of 1afd2ede: the REAL place is judged; a link, a "..", another user\'s directory, a link to nothing are refused', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'real-place-'));
  try {
    const safe = path.join(base, 'safe');
    const open = path.join(base, 'open');
    fs.mkdirSync(safe, { mode: 0o700 });
    fs.mkdirSync(open);
    fs.chmodSync(open, 0o777);
    // The audit's case: every directory on the path as written is the owner's, but a link in it leads into an open one.
    fs.symlinkSync(open, path.join(safe, 'link'));
    for (const target of [path.join(safe, 'link', 'new-out'), path.join(safe, 'link', 'a', 'b'), path.join(safe, 'link')]) {
      // Under the link: its real parent is open. The link itself: it IS the open directory (the --out's own check).
      const problem = target === path.join(safe, 'link') ? writableByOthersProblem(target) : openParentProblem(target);
      assert.match(problem, target === path.join(safe, 'link') ? /can be written by others/ : new RegExp(`is under ${open.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}, which others can write to without the sticky bit`), target);
      for (const [tool, args] of Object.entries(WRITERS)) {
        const run = spawnSync(process.execPath, [`scripts/${tool}`, ...args, '--out', target], { cwd: repoRoot, encoding: 'utf8', env: { ...env, TEACHER_TOKEN_SEALING_KEY: 'x' } });
        assert.notEqual(run.status, 0, `${tool} ${target}`);
        assert.doesNotMatch(run.stdout + run.stderr, /^Backend: /m, `${tool}: nothing was opened`);
      }
    }
    assert.deepEqual(fs.readdirSync(open), [], 'nothing was made through the link');
    // ".." anywhere in --out.
    assert.match(openParentProblem(`${safe}/x/../new-out`), /has a "\.\." in it/);
    const viaTool = spawnSync(process.execPath, ['scripts/export-district-data.mjs', ...WRITERS['export-district-data.mjs'], '--out', `${safe}/x/../new-out`], { cwd: repoRoot, encoding: 'utf8', env });
    assert.match(viaTool.stderr, /has a "\.\." in it/);
    assert.match(openParentProblem('../somewhere/new-out'), /has a "\.\." in it/);
    // A link that leads nowhere.
    fs.symlinkSync(path.join(base, 'nothing-here'), path.join(safe, 'dangling'));
    assert.match(openParentProblem(path.join(safe, 'dangling')), /goes through a link that leads nowhere/);
    // A directory above that belongs to another user (not root), even with no write bit for others.
    if (typeof process.getuid === 'function' && process.getuid() === 0) {
      const theirs = path.join(base, 'theirs');
      fs.mkdirSync(path.join(theirs, 'mine'), { recursive: true, mode: 0o755 });
      fs.chownSync(theirs, 54321, 54321);
      assert.match(openParentProblem(path.join(theirs, 'mine', 'new-out')), /belongs to another user \(uid 54321\)/);
      fs.chownSync(theirs, 0, 0);
      assert.equal(openParentProblem(path.join(theirs, 'mine', 'new-out')), '', 'root\'s is allowed');
    }
    // The safe place itself, reached plainly, is allowed.
    assert.equal(openParentProblem(path.join(safe, 'new-out')), '');
    // The fourth pass on 393ab921, N6: an --out that already exists is judged by its own owner too, not only its mode
    // and the directories above it. As someone other than its owner (the user id is a parameter, so this runs as
    // any user), a 0700 directory under safe parents is refused; as its owner, allowed.
    const existing = path.join(safe, 'existing-out');
    fs.mkdirSync(existing, { mode: 0o700 });
    const owner = fs.statSync(existing).uid;
    assert.equal(openParentProblem(existing), '', 'its parents are safe');
    assert.equal(writableByOthersProblem(existing, '--out', owner), '');
    assert.match(writableByOthersProblem(existing, '--out', owner + 1), new RegExp(`belongs to another user \\(uid ${owner}\\)`));
    assert.equal(writableByOthersProblem(path.join(safe, 'not-made-yet'), '--out', owner + 1), '', 'a place not made yet is made by this user');
    assert.match(outputPlaceProblem(existing, '--out', owner + 1), /belongs to another user/);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});
