// NO SUITE THAT TALKS TO THE EMULATORS FAKES THE GLOBAL CLOCK (the lead,
// 2026-12-11).
//
// Why: on the spine, @grpc/grpc-js 1.14.7 measures what is left of a call's
// deadline with Date.now(), while google-gax sets that deadline from
// new Date(). tests/integration/liveChallengeServerSweep.test.mjs faked
// Date.now a minute ahead around a real callable. Every Firestore write it
// issued meanwhile failed at once ("Deadline exceeded after 0.000s"). The
// function caught the error, so the only signs were a warning and six red tests
// on CI. A test must not depend on a library ignoring the clock it fakes. Move
// the data back instead: store the time "a minute ago" and call with the real
// clock.
//
// Scanned: every file under tests/integration/ and tests/rules/, the suites
// that .github/workflows/full-platform-suite.yml runs against the emulators. A
// file that replaces Date.now or Date, enables mock timers, or sets a system
// time fails this test, unless it is in REVIEWED with its reason: a pure
// computation, with no database or Auth call in flight while the fake is live.
// The list may only shrink; an entry whose file no longer fakes the clock fails too.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SCANNED = ['tests/integration', 'tests/rules'];

/** file (from the repository root) -> why its clock fake never spans a database or Auth call. */
const REVIEWED = Object.freeze({});

/** The ways a test fakes the global clock. */
export const CLOCK_FAKES = Object.freeze([
  ['Date.now replaced', /\bDate\.now\s*=(?!=)/],
  ['Date replaced', /\b(?:globalThis|global|window)\.Date\s*=(?!=)/],
  ['Date redefined', /defineProperty\(\s*(?:globalThis|global|window)?\s*,?\s*['"]?Date\b/],
  ['mock timers', /\bmock\.timers\b/],
  ['fake timers', /\buseFakeTimers\b/],
  ['system time set', /\bsetSystemTime\b/],
]);

/** The code without its comments (a comment that names a fake is not one). */
const withoutComments = (source) => source
  .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ' '))
  .replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');

/** The clock fakes in one file's text: [{ kind, line }]. */
export const clockFakesIn = (source) => {
  const lines = withoutComments(source).split('\n');
  const found = [];
  lines.forEach((line, index) => {
    for (const [kind, pattern] of CLOCK_FAKES) if (pattern.test(line)) found.push({ kind, line: index + 1 });
  });
  return found;
};

const filesUnder = (directory) => readdirSync(path.join(repo, directory)).flatMap((name) => {
  const relative = `${directory}/${name}`;
  if (statSync(path.join(repo, relative)).isDirectory()) return filesUnder(relative);
  return /\.(?:mjs|cjs|js)$/.test(name) ? [relative] : [];
});

test('the scan sees each kind of global clock fake, and not a comment or a plain read', () => {
  const fakes = [
    'Date.now = () => realNow() + 61_000;',
    'globalThis.Date = class FixedDate extends Date {};',
    "Object.defineProperty(globalThis, 'Date', { value: FixedDate });",
    "mock.timers.enable({ apis: ['Date'] });",
    'clock = sinon.useFakeTimers();',
    'vi.setSystemTime(new Date(0));',
  ];
  fakes.forEach((line) => assert.equal(clockFakesIn(line).length, 1, line));
  assert.deepEqual(clockFakesIn('const before = Date.now();\nif (Date.now === realNow) {}'), [], 'reading the clock is not faking it');
  assert.deepEqual(clockFakesIn('// Date.now = () => later;\n/* globalThis.Date = X */'), [], 'a comment is not code');
  assert.deepEqual(clockFakesIn("const url = 'https://example.test';\nDate.now = later;").map(({ line }) => line), [2], 'a URL does not hide the line after it');
});

test('no emulator suite fakes the global clock unless it is reviewed', () => {
  const files = SCANNED.flatMap(filesUnder);
  assert.ok(files.includes('tests/integration/liveChallengeServerSweep.test.mjs'), 'the scan reaches the suites');
  const faking = Object.fromEntries(files
    .map((file) => [file, clockFakesIn(readFileSync(path.join(repo, file), 'utf8'))])
    .filter(([, found]) => found.length));
  const unreviewed = Object.entries(faking).filter(([file]) => !REVIEWED[file])
    .map(([file, found]) => `${file}: ${found.map(({ kind, line }) => `${kind} at line ${line}`).join(', ')}`);
  assert.deepEqual(unreviewed, [], 'move the data back instead of the clock forward; a fake Date.now breaks gRPC deadlines');
  const stale = Object.keys(REVIEWED).filter((file) => !faking[file]);
  assert.deepEqual(stale, [], 'these no longer fake the clock: take them off REVIEWED');
});
