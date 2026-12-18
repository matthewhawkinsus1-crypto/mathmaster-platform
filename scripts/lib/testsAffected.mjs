/*
 * WHICH PLATFORM TESTS A CHANGE CAN REACH (scripts/tests-affected.mjs).
 *
 * A local aid for audits and the lead's own checks. It NEVER replaces the
 * whole-suite gate before a head is named; it says which test files a change
 * can reach so a first look can be cheap, and says plainly when the change is
 * too wide for that.
 *
 * HOW IT READS A TEST. A test file reaches:
 *   - every file it imports, transitively (static `import`, `export … from`,
 *     `import('…')`, `require('…')`), through the helpers it shares;
 *   - every file or folder it names in a string: `new URL('../../src/x.jsx',
 *     import.meta.url)`, `readFileSync('functions/index.js')`, a folder it
 *     walks. About a quarter of the suite reads source as text, and an import
 *     graph alone is blind to those. A named folder reaches everything under it.
 * It errs toward more tests: a string that merely looks like a path to a
 * real file counts, and so does a path named in a shared helper by every test
 * that imports the helper.
 *
 * WHAT IS TOO WIDE. Some changes reach so much that a short list would mislead:
 * functions/shared (the graders and rules every layer imports), the Firestore
 * rules and indexes, the build and lint configuration, the package files, CI's
 * own files. For those the answer says "the whole suite is required", and the
 * list it prints is only the minimum.
 *
 * The CI area map (ciAreas.mjs) sizes browser workflows, and the platform
 * suite runs for every change; it has nothing to say about which platform
 * test reaches which file, so it is not read here.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

export const TEST_DIRS = ['tests/platform', 'tests/tools'];

// Changes whose reach is the whole repository: run the whole suite.
export const WIDE_CHANGES = [
  { match: /^functions\/shared\//, why: 'functions/shared: the graders and rules that the browser, the server and most tests import' },
  { match: /^(firestore\.rules|firestore\.indexes\.json|storage\.rules)$/, why: 'the Firestore (or storage) rules and indexes' },
  { match: /^(package\.json|package-lock\.json|functions\/package\.json|functions\/package-lock\.json)$/, why: 'a package file' },
  { match: /^(vite\.config\.[cm]?js|oxlint\.json|\.oxlintrc\.json|eslint\.config\.[cm]?js|tsconfig[^/]*\.json|firebase\.json|index\.html)$/, why: 'build, lint or hosting configuration' },
  { match: /^(\.github\/|scripts\/lib\/ciAreas\.mjs$|scripts\/ci-)/, why: 'CI itself' },
  { match: /^tests\/platform\/helpers\//, why: 'a helper shared by many tests' },
];

const SOURCE_EXTENSIONS = ['', '.js', '.mjs', '.cjs', '.jsx', '.json', '.ts', '.tsx'];

const isFile = (file) => { try { return statSync(file).isFile(); } catch { return false; } };
const isDirectory = (file) => { try { return statSync(file).isDirectory(); } catch { return false; } };
const readText = (file) => { try { return readFileSync(file, 'utf8'); } catch { return ''; } };
const posix = (file) => file.split(path.sep).join('/');

/** Resolve an import specifier from `fromFile`; null for a package or an unresolved one. */
export const resolveImport = (root, fromFile, specifier) => {
  if (!specifier.startsWith('.') && !specifier.startsWith('/')) return null;
  const base = path.resolve(root, path.dirname(fromFile), specifier);
  for (const extension of SOURCE_EXTENSIONS) if (isFile(base + extension)) return posix(path.relative(root, base + extension));
  for (const extension of SOURCE_EXTENSIONS.slice(1)) {
    const index = path.join(base, `index${extension}`);
    if (isFile(index)) return posix(path.relative(root, index));
  }
  return null;
};

const IMPORT_PATTERNS = [
  /\bfrom\s*['"]([^'"\n]+)['"]/g,
  /\bimport\s*\(\s*['"]([^'"\n]+)['"]\s*\)/g,
  /\bimport\s*['"]([^'"\n]+)['"]/g,
  /\brequire\s*\(\s*['"]([^'"\n]+)['"]\s*\)/g,
];
// A string that looks like a path: it has a slash, or a file extension we know.
const STRING_PATTERN = /(['"`])((?:\.{1,2}\/|[A-Za-z0-9_@.-]+\/)[A-Za-z0-9_@./+-]*|[A-Za-z0-9_-]+\.(?:rules|json|jsx?|mjs|md|html|css))\1/g;

/** The files a source file imports, and the repo paths its strings name (files and folders). */
export const edgesOf = (root, file, text = readText(path.join(root, file))) => {
  const imports = new Set();
  for (const pattern of IMPORT_PATTERNS) {
    for (const match of text.matchAll(pattern)) {
      const resolved = resolveImport(root, file, match[1]);
      if (resolved) imports.add(resolved);
    }
  }
  const named = new Set();
  const nameIt = (literal) => {
    for (const base of [path.resolve(root, path.dirname(file)), root]) {
      const candidate = path.resolve(base, literal);
      if (!candidate.startsWith(root + path.sep)) continue;
      if (isFile(candidate) || isDirectory(candidate)) { named.add(posix(path.relative(root, candidate))); return; }
    }
  };
  for (const match of text.matchAll(STRING_PATTERN)) {
    const literal = match[2].replace(/\/+$/, '');
    if (literal) nameIt(literal);
  }
  // A path built in a template (`../browser/${name}`): its fixed front is a folder it reads from.
  for (const match of text.matchAll(/`((?:\.{1,2}\/|[A-Za-z0-9_@.-]+\/)[A-Za-z0-9_@./+-]*)\$\{/g)) nameIt(match[1].replace(/\/+$/, ''));
  // A bare folder name handed to a path join or a directory read ('functions', 'src').
  for (const match of text.matchAll(/['"](src|functions|scripts|docs|public|seed|drafts|tests)['"]/g)) nameIt(match[1]);
  return { imports: [...imports], named: [...named] };
};

const listTests = (root) => TEST_DIRS.flatMap((dir) => {
  try { return readdirSync(path.join(root, dir)).filter((name) => name.endsWith('.test.mjs')).map((name) => `${dir}/${name}`); } catch { return []; }
});

/** For every test: the files it imports (transitively) and the paths it names (itself and through its imports). */
export const buildReach = (root) => {
  const cache = new Map();
  const edges = (file) => { if (!cache.has(file)) cache.set(file, edgesOf(root, file)); return cache.get(file); };
  const reach = new Map();
  for (const test of listTests(root)) {
    const files = new Set([test]);
    const named = new Set();
    const queue = [test];
    while (queue.length) {
      const file = queue.pop();
      const { imports, named: literals } = edges(file);
      literals.forEach((entry) => named.add(entry));
      for (const imported of imports) if (!files.has(imported)) { files.add(imported); if (/\.(m?js|cjs|jsx?)$/.test(imported)) queue.push(imported); }
    }
    reach.set(test, { files, named });
  }
  return reach;
};

const under = (changed, entry) => changed === entry || changed.startsWith(`${entry}/`);

/** The tests that can reach the changed files, and whether the change is too wide for a short list. */
export const affectedBy = (root, changedFiles, reach = buildReach(root)) => {
  const changed = [...new Set(changedFiles.map((file) => file.trim()).filter(Boolean))];
  const wide = [];
  for (const file of changed) {
    const rule = WIDE_CHANGES.find((entry) => entry.match.test(file));
    if (rule) wide.push({ file, why: rule.why });
  }
  const affected = new Map();
  const direct = new Set();
  const add = (test, because, isDirect) => {
    if (!affected.has(test)) affected.set(test, []);
    if (affected.get(test).length < 3) affected.get(test).push(because);
    if (isDirect) direct.add(test);
  };
  for (const [test, { files, named }] of reach) {
    for (const file of changed) {
      if (file === test) add(test, `${file} (the test itself)`, true);
      else if (files.has(file)) add(test, `${file} (imported)`, true);
      else {
        for (const entry of named) {
          if (entry === file) { add(test, `${file} (named)`, true); break; }
          if (under(file, entry)) { add(test, `${file} (a folder it scans: ${entry})`, false); break; }
        }
      }
    }
  }
  const outside = changed.filter((file) => !TEST_DIRS.some((dir) => file.startsWith(`${dir}/`)) && ![...affected.values()].some((reasons) => reasons.some((reason) => reason.startsWith(`${file} `))));
  return { changed, wide, affected: [...affected.keys()].sort(), direct: [...direct].sort(), reasons: affected, reachesNothing: outside };
};
