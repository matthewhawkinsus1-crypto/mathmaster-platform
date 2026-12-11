#!/usr/bin/env node
/*
 * THE AUDIT OF TESTS THAT FIND BACKEND CODE BY ITS TEXT
 * (docs/plans/2026-12-10-text-pinned-tests-audit.md). A tool for people, not
 * part of any gate.
 *
 *   node scripts/audit-text-pinned-tests.mjs list
 *       every test under tests/ that reads a file under functions/ as text
 *       and locates code in it by text, with how (scripts/lib/textPinnedTests.mjs)
 *
 *   node scripts/audit-text-pinned-tests.mjs measure --tree <dir> --out <file> [--jobs 4] [--only <test,…>]
 *       runs each of the tests this checkout lists, as <dir> has them, inside
 *       <dir> (a checkout whose functions/ is the one to measure), with the
 *       instrument (scripts/lib/textPinnedInstrument.mjs), and writes what each
 *       test examined and whether it passed
 *
 *   node scripts/audit-text-pinned-tests.mjs compare <base.json> <other.json> [<other.json> …]
 *       for each test, each place in it that examines backend text, compared
 *       between the trees: a piece that became empty, a piece or a searched
 *       text that now holds more top-level declarations (it ran on into a
 *       neighbour), a search that was found and is not, and a place that
 *       examined text in one tree and nothing in the other
 *
 * The usual run: three checkouts of the same tests, with functions/ taken
 * from three branches (main, the spine, a branch that wraps more functions),
 * so that every difference comes from the backend's text and none from the
 * tests'.
 */
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { listTextPinnedTests } from './lib/textPinnedTests.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const INSTRUMENT = path.join(HERE, 'lib', 'textPinnedInstrument.mjs');

const option = (name, fallback = null) => {
  const at = process.argv.indexOf(name);
  return at === -1 ? fallback : process.argv[at + 1];
};

const runOne = (tree, file, scratch) => new Promise((resolve) => {
  const out = path.join(scratch, `${file.replace(/[/\\]/g, '__')}.json`);
  const started = Date.now();
  const child = spawn(process.execPath, ['--import', INSTRUMENT, file], {
    cwd: tree, env: { ...process.env, TEXT_PINNED_OUT: out }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let tap = '';
  child.stdout.on('data', (chunk) => { tap += chunk; });
  child.stderr.on('data', () => {});
  const timer = setTimeout(() => child.kill('SIGKILL'), 10 * 60 * 1000);
  child.on('close', (code) => {
    clearTimeout(timer);
    const count = (label) => Number((tap.match(new RegExp(`^# ${label} (\\d+)`, 'm')) || [])[1] || 0);
    let places = [];
    try { places = JSON.parse(readFileSync(out, 'utf8')).places; } catch { places = null; }
    resolve({ file, exit: code, pass: count('pass'), fail: count('fail'), seconds: Math.round((Date.now() - started) / 1000), places });
  });
});

const measure = async () => {
  const tree = path.resolve(option('--tree'));
  const outFile = option('--out');
  const jobs = Number(option('--jobs', 4));
  if (!existsSync(path.join(tree, 'functions'))) throw new Error(`${tree} has no functions/`);
  const only = option('--only');
  const tests = only ? only.split(',') : listTextPinnedTests(ROOT).map((entry) => entry.file);
  const scratch = mkdtempSync(path.join(os.tmpdir(), 'text-pinned-'));
  const results = [];
  let next = 0;
  const worker = async () => {
    while (next < tests.length) {
      const file = tests[next];
      next += 1;
      // eslint-disable-next-line no-await-in-loop
      results.push(await runOne(tree, file, scratch));
      process.stderr.write(`${results.length}/${tests.length} ${file}\n`);
    }
  };
  await Promise.all(Array.from({ length: jobs }, worker));
  results.sort((a, b) => a.file.localeCompare(b.file));
  // One result per line: a whole run is too large for one JSON string.
  writeFileSync(outFile, `${JSON.stringify({ tree })}\n${results.map((result) => JSON.stringify(result)).join('\n')}\n`);
};

/** A test's places, by key. */
const placesOf = (result) => new Map((result?.places || []).map((place) => [place.key, place]));

/** What changed at one place between two trees, as sentences; [] when nothing that matters did. */
export const differences = (a, b) => {
  const found = [];
  if ('pieceMax' in a && a.pieceMin !== Infinity && b.pieceMin !== Infinity) {
    if (a.pieceMin > 0 && b.pieceMin === 0) found.push(`a piece cut here became empty (was ${a.pieceMin} characters or more)`);
    if (b.pieceDeclarationsMax > Math.max(1, a.pieceDeclarationsMax)) found.push(`a piece cut here now holds ${b.pieceDeclarationsMax} top-level declarations (was ${a.pieceDeclarationsMax}); it runs on to "${b.pieceLast}"`);
  }
  if (a.foundTimes > 0 && b.foundTimes === 0) found.push(`${a.op} "${a.what}" was found ${a.foundTimes} time(s) and now never`);
  else if (b.foundTimes < a.foundTimes && b.times <= a.times) found.push(`${a.op} "${a.what}" found ${b.foundTimes} time(s), was ${a.foundTimes}`);
  if (b.subjectDeclarationsMax > Math.max(1, a.subjectDeclarationsMax) && b.subjectMax < 200000) found.push(`the text searched here now holds ${b.subjectDeclarationsMax} top-level declarations (was ${a.subjectDeclarationsMax})`);
  if (a.subjectMin > 400 && b.subjectMin < a.subjectMin / 3 && a.subjectMax < 200000) found.push(`the text searched here shrank from ${a.subjectMin} to ${b.subjectMin} characters`);
  return found;
};

const compare = () => {
  const [baseFile, ...others] = process.argv.slice(3);
  const load = (file) => {
    const [head, ...lines] = readFileSync(file, 'utf8').split('\n').filter(Boolean);
    return { ...JSON.parse(head), results: lines.map((line) => JSON.parse(line)) };
  };
  const base = load(baseFile);
  const report = [];
  for (const otherFile of others) {
    const other = load(otherFile);
    const byFile = new Map(other.results.map((result) => [result.file, result]));
    for (const a of base.results) {
      const b = byFile.get(a.file);
      const pa = placesOf(a);
      const pb = placesOf(b);
      const siteOf = (key) => key.split(' | ')[0];
      const sitesB = new Set([...pb.keys()].map(siteOf));
      const flags = [];
      for (const [key, place] of pa) {
        const other = pb.get(key);
        if (!other) {
          // Examined here in the first tree and at this place nothing at all in the second: the cut or the search found nothing to work on.
          if (!sitesB.has(siteOf(key))) flags.push({ place: key, wrappedHere: place.wrapped, found: [`examined text here ${place.times} time(s) in the first tree, nothing in the second`] });
          continue;
        }
        const found = differences(place, other);
        if (found.length) flags.push({ place: key, wrappedHere: place.wrapped || other.wrapped, found });
      }
      const outcome = (r) => (r ? `${r.pass} pass, ${r.fail} fail${r.places === null ? ', no record' : ''}` : 'not run');
      if (flags.length || (a.fail !== b?.fail)) report.push({ file: a.file, against: otherFile, base: outcome(a), other: outcome(b), flags });
    }
  }
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
};

const command = process.argv[2];
if (command === 'list') process.stdout.write(`${JSON.stringify(listTextPinnedTests(ROOT), null, 2)}\n`);
else if (command === 'measure') await measure();
else if (command === 'compare') compare();
else {
  process.stderr.write('Usage: node scripts/audit-text-pinned-tests.mjs list | measure --tree <dir> --out <file> [--jobs 4] [--only a,b] | compare <base.json> <other.json>…\n');
  process.exit(2);
}
