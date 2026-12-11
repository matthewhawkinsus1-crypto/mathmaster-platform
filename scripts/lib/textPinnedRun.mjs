// RUNNING TESTS WITH THE TEXT-PINNED INSTRUMENT (scripts/lib/textPinnedInstrument.mjs),
// shared by the audit (scripts/audit-text-pinned-tests.mjs) and the standing check
// (scripts/check-text-pinned-tests.mjs). Not part of any gate.
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const INSTRUMENT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'textPinnedInstrument.mjs');

/** One test file, run inside `tree` with the instrument: { file, exit, pass, fail, seconds, places } (places null when nothing was recorded). */
export const runOne = (tree, file, scratch, env = {}) => new Promise((resolve) => {
  const out = path.join(scratch, `${file.replace(/[/\\]/g, '__')}.json`);
  const started = Date.now();
  const child = spawn(process.execPath, ['--import', INSTRUMENT, file], {
    cwd: tree, env: { ...process.env, ...env, TEXT_PINNED_OUT: out }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let tap = '';
  child.stdout.on('data', (chunk) => { tap += chunk; });
  child.stderr.on('data', () => {});
  const timer = setTimeout(() => child.kill('SIGKILL'), 10 * 60 * 1000);
  child.on('close', (code) => {
    clearTimeout(timer);
    const count = (label) => Number((tap.match(new RegExp(`^# ${label} (\\d+)`, 'm')) || [])[1] || 0);
    let places = null;
    try { places = JSON.parse(readFileSync(out, 'utf8')).places; } catch { places = null; }
    resolve({ file, exit: code, pass: count('pass'), fail: count('fail'), seconds: Math.round((Date.now() - started) / 1000), places });
  });
});

/** Every file in `tests`, run inside `tree`, `jobs` at a time (with `env` added to each run's environment); the results sorted by file. */
export const measureTree = async ({ tree, tests, jobs = 4, env = {}, onProgress = () => {} }) => {
  const scratch = mkdtempSync(path.join(os.tmpdir(), 'text-pinned-'));
  const results = [];
  let next = 0;
  const worker = async () => {
    while (next < tests.length) {
      const file = tests[next];
      next += 1;
      // eslint-disable-next-line no-await-in-loop
      results.push(await runOne(tree, file, scratch, env));
      onProgress(results.length, tests.length, file);
    }
  };
  try {
    await Promise.all(Array.from({ length: Math.max(1, jobs) }, worker));
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
  return results.sort((a, b) => a.file.localeCompare(b.file));
};

// WHICH TESTS MAY READ BACKEND TEXT, without a parser: a test file under tests/,
// not under a fixtures folder and not in a folder whose tests need the
// emulator or a browser (tests/integration, tests/rules, tests/browser), whose
// text, once its import and require lines are taken out, names a path under
// functions/ or functions-path-admin/, or one of the helpers that read the
// backend. A superset of the parser's list (scripts/lib/textPinnedTests.mjs);
// a test in it that reads no backend text records nothing and costs one run.
const READS_BACKEND = /["'`/](?:\.\.\/)*functions(?:-path-admin)?\/|functionsBackend|functionsDeclaration|functionsModuleDefining|topLevelDeclaration|functionsDomainPaths/;
const withoutImports = (text) => text
  .replace(/^\s*import\b[^;]*;?$/gm, '')
  .replace(/\bimport\(\s*[^)]*\)/g, '')
  .replace(/\brequire\(\s*[^)]*\)/g, '');

const walk = (root, dir) => readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => {
  if (entry.name === 'node_modules' || entry.name === 'fixtures' || entry.name.startsWith('.')) return [];
  const rel = path.posix.join(dir, entry.name);
  return entry.isDirectory() ? walk(root, rel) : [rel];
});

const NEEDS_EMULATOR_OR_BROWSER = /^tests\/(?:integration|rules|browser)\//;

export const testsThatMayReadBackend = (root) => walk(root, 'tests')
  .filter((file) => /\.test\.(?:mjs|js|cjs)$/.test(file) && !NEEDS_EMULATOR_OR_BROWSER.test(file))
  .filter((file) => READS_BACKEND.test(withoutImports(readFileSync(path.join(root, file), 'utf8'))))
  .sort();
