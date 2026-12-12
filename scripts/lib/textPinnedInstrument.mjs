// WHAT A TEST ACTUALLY EXAMINES IN THE BACKEND'S TEXT: an instrument, loaded
// with `node --import <this file> <a test file>` (scripts/audit-text-pinned-tests.mjs
// does that). Not part of any gate; nothing under tests/ imports it.
//
// It records, for every operation a test makes on text that came from a file
// under functions/, where in the test it was made (file:line:col of the first
// stack frame inside a *.test.* file), and what it found:
//
//   slice / substring / substr   the length of the piece, its first and last
//                                non-empty line, how many top-level
//                                declarations it holds (a piece that holds two
//                                has run on into a neighbour), and the name of
//                                the declaration it starts with, if it does
//   indexOf / lastIndexOf        whether the needle was found
//   includes                     whether it was found
//   split                        how many parts
//   a regular expression         matched or not (test, exec, and through exec
//                                match, matchAll, replace and split)
//
// A search also keeps what was searched for in full (up to 4000 characters):
// the needle, or the pattern's source and flags.
//
// WHICH TEXT IS THE BACKEND'S: a string holding at least one line, 30
// characters or longer once trimmed, that also appears in a file under the
// functions/ of the tree the test runs in, or under the folders named in
// TEXT_PINNED_BACKEND (comma-separated, such as functions-path-admin); but
// never a string read from a file outside those folders (see foreignTexts),
// such as a browser file that copies a shared module. Decided by content
// otherwise, not by following the string, because the helpers
// rebuild the text with template strings, which cannot be followed. The
// decision is cached per string.
//
// The record is written as JSON to the path in TEXT_PINNED_OUT when the
// process exits.

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import { syncBuiltinESMExports } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = process.env.TEXT_PINNED_OUT;
const ROOT = process.cwd();
const MIN_LINE = 30;

const backendLines = new Set();
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    // vendor/ holds a copy of functions/ code made at deploy time (functions-path-admin/.gitignore): not its own text.
    if (entry.name === 'node_modules' || entry.name === 'vendor' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(?:js|mjs|cjs)$/.test(entry.name)) {
      for (const line of fs.readFileSync(full, 'utf8').split('\n')) {
        const trimmed = line.trim();
        if (trimmed.length >= MIN_LINE && !/^(?:\/\/|\*|\/\*)/.test(trimmed)) backendLines.add(trimmed);
      }
    }
  }
};
// Which folders are the backend: TEXT_PINNED_BACKEND, a comma-separated list (default functions).
const BACKEND_DIRS = String(process.env.TEXT_PINNED_BACKEND || 'functions').split(',').map((part) => part.trim()).filter(Boolean);
for (const dir of BACKEND_DIRS) {
  if (fs.existsSync(path.join(ROOT, dir))) walk(path.join(ROOT, dir));
}

// Keep the originals before anything is patched: the instrument itself must not record its own work.
const S = String.prototype;
const orig = {
  slice: S.slice, substring: S.substring, substr: S.substr, indexOf: S.indexOf, lastIndexOf: S.lastIndexOf,
  includes: S.includes, split: S.split, trim: S.trim, exec: RegExp.prototype.exec, test: RegExp.prototype.test,
};
const call = (fn, self, ...args) => Reflect.apply(fn, self, args);

// TEXT READ FROM A FILE OUTSIDE THE BACKEND is never backend text, whatever it
// holds: a browser file can be a copy of a shared module, line for line. Every
// string a test reads from a file outside the backend folders (src/, the tests
// themselves, scripts/) is kept, and isBackend refuses it as it is.
const BACKEND_ROOTS = BACKEND_DIRS.map((dir) => `${path.join(ROOT, dir)}${path.sep}`);
const foreignTexts = new Set();
const noteRead = (file, text) => {
  if (typeof text !== 'string' || text.length < MIN_LINE) return;
  let name;
  try { name = path.resolve(file instanceof URL ? fileURLToPath(file) : String(file)); } catch { return; }
  if (!BACKEND_ROOTS.some((root) => name.startsWith(root))) foreignTexts.add(text);
};
const readSync = fs.readFileSync;
fs.readFileSync = function readFileSync(file, ...rest) {
  const text = Reflect.apply(readSync, this, [file, ...rest]);
  noteRead(file, text);
  return text;
};
const readAsync = fsp.readFile;
fsp.readFile = async function readFile(file, ...rest) {
  const text = await Reflect.apply(readAsync, this, [file, ...rest]);
  noteRead(file, text);
  return text;
};
syncBuiltinESMExports();

const verdicts = new Map();
let busy = false;
const isBackend = (value) => {
  if (typeof value !== 'string' || value.length < MIN_LINE) return false;
  if (foreignTexts.has(value)) return false;
  const key = `${value.length}:${call(orig.slice, value, 0, 120)}:${call(orig.slice, value, -120)}`;
  const known = verdicts.get(key);
  if (known !== undefined) return known;
  let found = false;
  let start = 0;
  while (start <= value.length) {
    let end = call(orig.indexOf, value, '\n', start);
    if (end === -1) end = value.length;
    if (end - start >= MIN_LINE) {
      const line = call(orig.trim, call(orig.slice, value, start, end));
      if (line.length >= MIN_LINE && backendLines.has(line)) { found = true; break; }
    }
    start = end + 1;
  }
  if (verdicts.size > 200000) verdicts.clear();
  verdicts.set(key, found);
  return found;
};

const SELF = new URL(import.meta.url).pathname;
/** { site, via }: the line of the test that led here, and the file that made the call itself. */
const callSite = () => {
  const stack = new Error().stack || '';
  let via = null;
  let site = null;
  for (const line of call(orig.split, stack, '\n').slice(1)) {
    if (call(orig.indexOf, line, SELF) !== -1) continue;
    // A built-in's own frame (a regular expression's iterator behind matchAll, "<anonymous>") is not a caller: look past it.
    if (call(orig.indexOf, line, '(<anonymous>)') !== -1 || call(orig.indexOf, line, '(native)') !== -1 || !/[/\\]/.test(line)) continue;
    const at = call(orig.indexOf, line, '/tests/');
    const located = at === -1 ? null : call(orig.trim, call(orig.split, call(orig.slice, line, at + 1), ')')[0]);
    if (via === null) via = located ? call(orig.split, located, ':')[0] : 'outside tests';
    if (located && call(orig.indexOf, located, '.test.') !== -1) { site = located; break; }
  }
  return site ? { site, via } : null;
};

// Aggregated, not listed: one entry per place in the test, kind of operation, text searched (its first and
// last line) and what was looked for. A test that loops over every line of the backend would otherwise
// write hundreds of megabytes.
const places = new Map();
const DECLARATION = /^(?:exports\.[\w$]+ = |(?:async )?function [\w$]+\(|(?:const|let) [\w$]+ = )/gm;
const lineEnds = (text) => {
  const lines = call(orig.split, text, '\n').map((line) => call(orig.trim, line)).filter(Boolean);
  const cut = (line) => redact(line.length > 100 ? `${call(orig.slice, line, 0, 100)}…` : line);
  return { first: lines.length ? cut(lines[0]) : '', last: lines.length ? cut(lines[lines.length - 1]) : '' };
};
const WRAPPER = /with(?:Caller|Record|Each)District\(/;
// The declaration a cut piece itself starts with, at its first column (after blank lines only): its name, or null.
const PIECE_START = /^\n*(?:exports\.([\w$]+)\s*=|(?:async\s+)?function\s+([\w$]+)\s*\(|(?:const|let)\s+([\w$]+)\s*=)/;
const declarationAtStart = (text) => {
  const match = call(orig.exec, PIECE_START, text);
  return match ? match[1] || match[2] || match[3] : null;
};
const wrapped = (text) => call(orig.test, WRAPPER, text);
/** An email address in a needle or a pattern is never written to the record. */
const redact = (text) => String(text).replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '<email>');
const countDeclarations = (text) => {
  let count = 0;
  DECLARATION.lastIndex = 0;
  while (call(orig.exec, DECLARATION, text)) count += 1;
  return count;
};
const subjects = new Map();
/** The text an operation looked at: its length, first and last line, and how many top-level declarations it holds. */
const subjectOf = (text) => {
  const key = `${text.length}:${call(orig.slice, text, 0, 80)}:${call(orig.slice, text, -80)}`;
  let found = subjects.get(key);
  if (!found) {
    found = { subjectLength: text.length, subjectDeclarations: countDeclarations(text), subjectWrapped: wrapped(text), ...Object.fromEntries(Object.entries(lineEnds(text)).map(([k, v]) => [`subject${k[0].toUpperCase()}${k.slice(1)}`, v])) };
    if (subjects.size > 50000) subjects.clear();
    subjects.set(key, found);
  }
  return found;
};
const record = (op, subject, detail) => {
  if (busy) return;
  busy = true;
  try {
    if (!isBackend(subject)) return;
    const where = callSite();
    // Only what the test itself does, or does through region(): a helper's own work on the whole backend is not what the test examines.
    if (!where || !(call(orig.indexOf, where.via, '.test.') !== -1 || call(orig.indexOf, where.via, 'sourceContract.mjs') !== -1)) return;
    const subjectSummary = subjectOf(subject);
    const found = detail();
    const last = call(orig.trim, String(subjectSummary.subjectLast || '')) === '}));' ? '});' : subjectSummary.subjectLast;
    const key = `${where.site} ${op} | ${subjectSummary.subjectFirst} … ${last} | ${found.pattern || found.needle || found.separator || ''}`;
    let entry = places.get(key);
    if (!entry) {
      entry = { key, site: where.site, via: where.via, op, subjectFirst: subjectSummary.subjectFirst, subjectLast: last, what: found.pattern || found.needle || found.separator || '', searched: found.searched || null,
        times: 0, foundTimes: 0, subjectMin: Infinity, subjectMax: 0, subjectDeclarationsMax: 0, wrapped: false,
        pieceMin: Infinity, pieceMax: 0, pieceDeclarationsMax: 0, pieceFirst: null, pieceLast: null, pieceDeclaration: null };
      places.set(key, entry);
    }
    entry.times += 1;
    if (found.found) entry.foundTimes += 1;
    entry.subjectMin = Math.min(entry.subjectMin, subjectSummary.subjectLength);
    entry.subjectMax = Math.max(entry.subjectMax, subjectSummary.subjectLength);
    entry.subjectDeclarationsMax = Math.max(entry.subjectDeclarationsMax, subjectSummary.subjectDeclarations);
    entry.wrapped = entry.wrapped || subjectSummary.subjectWrapped || Boolean(found.wrapped);
    if ('length' in found) {
      entry.pieceMin = Math.min(entry.pieceMin, found.length);
      entry.pieceMax = Math.max(entry.pieceMax, found.length);
      if (found.declarations >= entry.pieceDeclarationsMax) { entry.pieceDeclarationsMax = found.declarations; entry.pieceFirst = found.first; entry.pieceLast = found.last; entry.pieceDeclaration = found.declaration; }
    }
  } finally {
    busy = false;
  }
};

for (const op of ['slice', 'substring', 'substr']) {
  S[op] = function patched(...args) {
    const result = call(orig[op], this, ...args);
    if (!busy && typeof this === 'string' && this.length >= 200) {
      record(op, String(this), () => ({ length: result.length, ...lineEnds(result), declarations: countDeclarations(result), declaration: declarationAtStart(result), wrapped: wrapped(result) }));
    }
    return result;
  };
}
for (const op of ['indexOf', 'lastIndexOf', 'includes']) {
  S[op] = function patched(...args) {
    const result = call(orig[op], this, ...args);
    if (!busy && typeof this === 'string' && this.length >= 200) {
      record(op, String(this), () => ({ needle: redact(String(args[0]).slice(0, 80)), searched: { needle: redact(String(args[0]).slice(0, 4000)) }, found: op === 'includes' ? result : result !== -1 }));
    }
    return result;
  };
}
S.split = function patched(...args) {
  const result = call(orig.split, this, ...args);
  if (!busy && typeof this === 'string' && this.length >= 200 && !(args[0] instanceof RegExp)) {
    record('split', String(this), () => ({ separator: redact(String(args[0]).slice(0, 40)), parts: result.length }));
  }
  return result;
};
RegExp.prototype.exec = function patched(text) {
  const result = call(orig.exec, this, text);
  if (!busy && typeof text === 'string' && text.length >= 40) {
    record('regex', text, () => ({ pattern: redact(`/${this.source.slice(0, 120)}/${this.flags}`), searched: { source: redact(this.source.slice(0, 4000)), flags: this.flags }, found: result !== null }));
  }
  return result;
};
RegExp.prototype.test = function patched(text) {
  const result = call(orig.test, this, text);
  if (!busy && typeof text === 'string' && text.length >= 40) {
    record('regex', text, () => ({ pattern: redact(`/${this.source.slice(0, 120)}/${this.flags}`), searched: { source: redact(this.source.slice(0, 4000)), flags: this.flags }, found: result }));
  }
  return result;
};

process.on('exit', () => {
  if (!OUT) return;
  busy = true;
  fs.writeFileSync(OUT, JSON.stringify({ root: ROOT, backendLines: backendLines.size, places: [...places.values()] }));
});
