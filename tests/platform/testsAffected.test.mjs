// "Tests affected by this change" (scripts/tests-affected.mjs): a local aid that
// says which platform test files a change can reach. It never replaces the
// whole-suite gate. These tests hold (1) how it reads imports, named paths and
// folders, and when it says the whole suite is required, on a small synthetic
// repository; and (2) that, over real history, it would have listed every test
// that was changed alongside the code it was changed for.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TEST_DIRS, WIDE_CHANGES, affectedBy, buildReach, edgesOf, resolveImport } from '../../scripts/lib/testsAffected.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const withTree = (files, run) => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'affected-'));
  try {
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
      writeFileSync(path.join(root, name), text);
    }
    return run(root);
  } finally { rmSync(root, { recursive: true, force: true }); }
};

const TREE = {
  'src/a.js': "import { b } from './b.js';\nexport const a = b;",
  'src/b.js': "export const b = 1;",
  'src/c.js': "export const c = 1;",
  'src/deep/d.js': "export const d = 1;",
  'public/lonely.txt': 'nothing reads this',
  'functions/shared/rule.mjs': "export const rule = 1;",
  'docs/note.md': '# note',
  'tests/platform/helpers/h.mjs': "import { c } from '../../../src/c.js';\nexport const h = c;",
  'tests/platform/imports.test.mjs': "import { a } from '../../src/a.js';",
  'tests/platform/helper.test.mjs': "import { h } from './helpers/h.mjs';",
  'tests/platform/reads.test.mjs': "import { readFileSync } from 'node:fs';\nreadFileSync(new URL('../../src/deep/d.js', import.meta.url));\nreadFileSync('docs/note.md');",
  'tests/platform/walks.test.mjs': "const root = new URL('../../src/', import.meta.url).pathname;",
  'tests/platform/template.test.mjs': "const read = (name) => readFileSync(new URL(`../../docs/${name}`, import.meta.url));",
  'tests/platform/quiet.test.mjs': "import assert from 'node:assert';",
};

test('a test reaches what it imports (transitively, through a helper), what it names, and any file under a folder it names', () => {
  withTree(TREE, (root) => {
    const reach = buildReach(root);
    const of = (files) => affectedBy(root, files, reach);
    assert.deepEqual(of(['src/b.js']).direct, ['tests/platform/imports.test.mjs'], 'a transitive import');
    assert.deepEqual(of(['src/c.js']).direct, ['tests/platform/helper.test.mjs'], 'through a shared helper');
    assert.deepEqual(of(['src/deep/d.js']).direct, ['tests/platform/reads.test.mjs'], 'a file named in a string');
    assert.ok(of(['src/deep/d.js']).affected.includes('tests/platform/walks.test.mjs'), 'a folder walk reaches every file under it');
    assert.ok(!of(['src/deep/d.js']).direct.includes('tests/platform/walks.test.mjs'), 'but only as a folder scan, said apart');
    assert.ok(of(['docs/note.md']).direct.includes('tests/platform/reads.test.mjs'));
    assert.ok(of(['docs/other.md']).affected.includes('tests/platform/template.test.mjs'), 'a path built in a template reads from its fixed folder');
    assert.deepEqual(of(['tests/platform/quiet.test.mjs']).direct, ['tests/platform/quiet.test.mjs'], 'a changed test is affected');
    assert.deepEqual(of(['public/lonely.txt']).reachesNothing, ['public/lonely.txt'], 'a file nothing reads is said so');
  });
});

test('imports resolve like the code does: extensions, index files, packages ignored', () => {
  withTree({ 'src/x.js': '', 'src/dir/index.js': '', 'src/y.jsx': '' }, (root) => {
    assert.equal(resolveImport(root, 'src/a.js', './x.js'), 'src/x.js');
    assert.equal(resolveImport(root, 'src/a.js', './x'), 'src/x.js');
    assert.equal(resolveImport(root, 'src/a.js', './dir'), 'src/dir/index.js');
    assert.equal(resolveImport(root, 'src/a.js', './y'), 'src/y.jsx');
    assert.equal(resolveImport(root, 'src/a.js', 'react'), null);
    assert.equal(resolveImport(root, 'src/a.js', 'node:fs'), null);
    assert.equal(resolveImport(root, 'src/a.js', './missing.js'), null);
    assert.deepEqual(edgesOf(root, 'src/a.js', "import('./x.js'); require('./y.jsx'); export * from './dir';").imports.sort(), ['src/dir/index.js', 'src/x.js', 'src/y.jsx']);
  });
});

test('a change too wide for a short list says the whole suite is required', () => {
  withTree(TREE, (root) => {
    const reach = buildReach(root);
    for (const file of ['functions/shared/rule.mjs', 'firestore.rules', 'package.json', 'functions/package-lock.json', 'vite.config.js', '.github/workflows/ci.yml', 'scripts/lib/ciAreas.mjs', 'tests/platform/helpers/h.mjs']) {
      assert.equal(affectedBy(root, [file], reach).wide.length, 1, `${file} is wide`);
    }
    for (const file of ['src/a.js', 'docs/note.md', 'tests/platform/imports.test.mjs']) assert.equal(affectedBy(root, [file], reach).wide.length, 0, `${file} is not`);
  });
  assert.ok(WIDE_CHANGES.every((entry) => entry.why && entry.match instanceof RegExp));
  assert.deepEqual(TEST_DIRS, ['tests/platform', 'tests/tools'], 'the two folders CI globs');
});

test('the command prints the whole-suite warning and never claims to replace the gate', () => {
  const run = (args) => spawnSync(process.execPath, ['scripts/tests-affected.mjs', ...args], { cwd: repo, encoding: 'utf8' }).stdout;
  const wide = run(['--files', 'functions/shared/solverRace.mjs']);
  assert.match(wide, /WHOLE SUITE REQUIRED/);
  assert.match(wide, /npm run test:platform/);
  const narrow = run(['--files', 'tests/platform/testsAffected.test.mjs', '--direct']);
  assert.doesNotMatch(narrow, /WHOLE SUITE REQUIRED/);
  assert.match(narrow, /tests\/platform\/testsAffected\.test\.mjs/);
  assert.match(narrow, /never replaces the whole-suite gate/i);
  const json = JSON.parse(run(['--files', 'src/QuestionEngine.jsx', '--json']));
  assert.equal(json.wholeSuiteRequired, false);
  assert.ok(json.affected.length >= json.direct.length && json.direct.length > 0);
});

// Over real history: for the pull requests merged before PINNED, every test file that was changed alongside the
// code it was changed for must be in the set computed from that code alone. (A test changed with code is a test
// that code could reach: it was changed because the code broke or newly needed it.)
const PINNED = '33782fbd13e634fb070afce3ce4dc6ddcfe4c880';
// A test the command cannot reach, and why. Each is a gap in what a static read can see, said here, never silent.
const KNOWN_GAPS = new Map([
  ['tests/platform/calculatorDriversWaitForFocus.test.mjs', 'it reads browser drivers (tests/browser) that drive GraphingCalculatorPanel; the link is the drivers\' behaviour, not a path'],
]);

// A file a later commit removed, and the file that holds its content now. The rules promotion moved the district draft
// (firestore.rules.district-draft) into firestore.rules and deleted it: a past pull request that changed the draft
// changed what firestore.rules now is.
const SUCCEEDED_BY = new Map([
  ['firestore.rules.district-draft', 'firestore.rules'],
]);

test('over past pull requests, the affected set includes every test changed alongside the code (known gaps named)', { skip: spawnSync('git', ['cat-file', '-e', `${PINNED}^{commit}`], { cwd: repo }).status === 0 ? false : 'the pinned commit is not in this clone (shallow checkout)' }, () => {
  const git = (args) => spawnSync('git', args, { cwd: repo, encoding: 'utf8', maxBuffer: 1 << 28 }).stdout.split('\n').filter(Boolean);
  const merges = git(['log', '--first-parent', '--merges', '--format=%H', '-n', '80', PINNED]);
  const reach = buildReach(repo);
  const isTest = (file) => TEST_DIRS.some((dir) => file.startsWith(`${dir}/`) && file.endsWith('.test.mjs'));
  let checked = 0;
  const missed = [];
  for (const merge of merges) {
    const files = [...new Set(git(['diff', '--name-only', '--no-renames', `${merge}^1`, merge]).map((file) => SUCCEEDED_BY.get(file) ?? file))];
    const tests = files.filter((file) => isTest(file) && existsSync(path.join(repo, file)));
    const code = files.filter((file) => !isTest(file) && existsSync(path.join(repo, file)) && /^(src|functions|scripts|firestore)/.test(file));
    if (!tests.length || !code.length) continue;
    const result = affectedBy(repo, code, reach);
    const listed = new Set(result.affected);
    for (const changedTest of tests) {
      checked += 1;
      if (!listed.has(changedTest) && !result.wide.length && !KNOWN_GAPS.has(changedTest)) missed.push(`${merge.slice(0, 8)} ${changedTest}`);
    }
  }
  assert.ok(checked >= 100, `a real sample was checked (${checked})`);
  assert.deepEqual(missed, []);
});
