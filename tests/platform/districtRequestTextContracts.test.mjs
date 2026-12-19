// THE REQUEST WRAPPER TAKEN OUT OF THE TEXT CONTRACTS READ
// (tests/platform/helpers/functionsBackendSource.mjs withoutDistrictRequest).
// A function under the wrapper reads `onCall(withCallerDistrict("name",
// handler))` and closes `}));`. A contract that cut a function at `\n});\n`, or
// matched `onCall(async (request)`, would run on into the next function or stop
// seeing it, and pass while holding nothing; eight did (2fab09e6). So the
// helper hands contracts the backend with the wrapper taken out. That is safe
// only if taking it out leaves exactly the rest: held here.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

import {
  districtRequestRanges, functionsBackendPaths, functionsBackendSource, functionsBackendSourceAsWritten, functionsDeclaration,
  topLevelDeclaration, topLevelDeclarationsBetween, withoutDistrictContractWiring, withoutDistrictRequest, withoutDistrictStamp, withoutDistrictWiring,
} from './helpers/functionsBackendSource.mjs';

const functionsDir = new URL('../../functions/', import.meta.url);
const read = (name) => readFileSync(new URL(name, functionsDir), 'utf8');
const WRAPPER = /\bwith(?:Caller|Record|Each)District\b|lib\/districtRequest/;
/** Every module of functions/ that uses the wrapper (the deployed entry files included). */
const WRAPPED_FILES = readdirSync(functionsDir).filter((name) => name.endsWith('.js') && WRAPPER.test(read(name))).sort();

test('with the request wrapper taken out, a wrapped file names no wrapper and loses nothing else', () => {
  const sample = [
    'const { withCallerDistrict, withEachDistrict, withRecordDistrict } = require("./lib/districtRequest");',
    'exports.save = onCall(withCallerDistrict("save", async (request) => {',
    '  return { note: "it\'s (fine), really" }; // a comment with a ) in it',
    '}));',
    '',
    "exports.load = onCall({ secrets: [KEY] }, withCallerDistrict('load', (request) => withDiagnostics(\"load\", async () => {",
    '  return 1;',
    '})));',
    '',
    'exports.nightly = onSchedule({ schedule: "0 3 * * *" }, withEachDistrict("nightly", undefined, async () => {',
    '  await run();',
    '}));',
    '',
    'exports.onWrite = onDocumentWritten("grades/{id}",',
    '  withRecordDistrict("onWrite", async (event) => {',
    '    await mirror(event);',
    '  }),',
    ');',
    '',
    '// withCallerDistrict is named in this comment, and stays: only calls are taken out.',
    'const withCallerDistrictCount = 2;',
  ].join('\n');
  assert.equal(withoutDistrictRequest(sample), [
    'exports.save = onCall(async (request) => {',
    '  return { note: "it\'s (fine), really" }; // a comment with a ) in it',
    '});',
    '',
    "exports.load = onCall({ secrets: [KEY] }, (request) => withDiagnostics(\"load\", async () => {",
    '  return 1;',
    '}));',
    '',
    'exports.nightly = onSchedule({ schedule: "0 3 * * *" }, async () => {',
    '  await run();',
    '});',
    '',
    'exports.onWrite = onDocumentWritten("grades/{id}",',
    '  async (event) => {',
    '    await mirror(event);',
    '  },',
    ');',
    '',
    '// withCallerDistrict is named in this comment, and stays: only calls are taken out.',
    'const withCallerDistrictCount = 2;',
  ].join('\n'));
  // Text with no wrapper is returned as it is; taking it out twice changes nothing more.
  const plain = 'exports.a = onCall(async (request) => {\n  return 1;\n});\n';
  assert.equal(withoutDistrictRequest(plain), plain);
  assert.equal(withoutDistrictRequest(withoutDistrictRequest(sample)), withoutDistrictRequest(sample));

  // The modules wrapped so far, and every one of them.
  assert.ok(WRAPPED_FILES.length >= 9, WRAPPED_FILES.join(', '));
  for (const file of WRAPPED_FILES) {
    const written = read(file);
    const without = withoutDistrictRequest(written);
    assert.doesNotMatch(without, WRAPPER, `${file}: something of the request wrapper is left`);
    // Only removed: the ranges are disjoint, in order, and removing them is the text returned.
    const ranges = districtRequestRanges(written);
    ranges.forEach(([start, end], index) => {
      assert.ok(start < end, file);
      if (index) assert.ok(ranges[index - 1][1] <= start, `${file}: ranges overlap`);
    });
    assert.equal(written.length - without.length, ranges.reduce((sum, [start, end]) => sum + end - start, 0), file);
    // Each call took out its name and one closing bracket: the text left is whole JavaScript.
    assert.doesNotThrow(() => new Function('require', 'exports', 'module', without.replace(/^#!.*\n/, '')), `${file}: not JavaScript with the wrapper taken out`);
  }
});

test('a contract reads each wrapped function as it was before the wrapper: its own statement, ending where it ends', () => {
  const backend = functionsBackendSource();
  assert.doesNotMatch(backend, WRAPPER, 'the backend as contracts read it holds no wrapper');
  assert.equal(backend, withoutDistrictContractWiring(functionsBackendSourceAsWritten()));
  assert.equal(withoutDistrictContractWiring(backend), backend);
  assert.equal(withoutDistrictWiring(read('index.js')), withoutDistrictStamp(withoutDistrictRequest(read('index.js'))));
  let seen = 0;
  for (const path of functionsBackendPaths()) {
    const written = read(path.replace(/^functions\//, ''));
    const names = [...written.matchAll(/^exports\.(\w+) = on\w+\([^\n]*?with(?:Caller|Record|Each)District\(|^exports\.(\w+) = on\w+\([^\n]*\n\s+with(?:Caller|Record|Each)District\(/gm)].map((match) => match[1] || match[2]);
    for (const name of names) {
      seen += 1;
      const declaration = functionsDeclaration(name);
      // The statement as the parser bounds it, wrapper out, is the text cut the old way:
      // from its export to the first "\n});\n", "\n);\n" or (a handler that is itself a call, Math
      // Path's diagnostics) "\n}));\n", the shapes a callable and a trigger close with,
      // or its own line when it is one line.
      const unwrapped = withoutDistrictContractWiring(written);
      const start = unwrapped.indexOf(`exports.${name} = `);
      const firstLine = unwrapped.slice(start, unwrapped.indexOf('\n', start));
      const ends = ['\n});\n', '\n}));\n', '\n);\n'].map((marker) => unwrapped.indexOf(marker, start)).filter((at) => at !== -1);
      // A declaration on one line ends with it.
      const cut = firstLine.endsWith(';') ? firstLine : unwrapped.slice(start, unwrapped.indexOf('\n', Math.min(...ends) + 1));
      assert.equal(cut, declaration, `${name}: a cut at its closing marker is exactly its declaration`);
      assert.equal(topLevelDeclaration(unwrapped, `exports.${name}`), declaration, name);
      assert.doesNotMatch(declaration, /\nexports\./, `${name}: the cut holds no other function`);
    }
  }
  assert.ok(seen >= 100, `wrapped functions read: ${seen}`);
});

test('a block of declarations is read by name, each ending where its statement ends', () => {
  const text = [
    'const A = Object.freeze({',
    '  a: 1,',
    '});',
    '',
    '// between: belongs to neither',
    '/**',
    ' * Doc.',
    ' */',
    'async function b(db) {',
    '  return db;',
    '}',
    '',
    'exports.c = onCall(withCallerDistrict("c", async (request) => {',
    '  return b(request);',
    '}));',
    '',
    'exports.d = onCall(async () => 1);',
  ].join('\n');
  const block = topLevelDeclarationsBetween(text, 'A', 'exports.c');
  assert.deepEqual(block.map(({ name }) => name), ['A', 'function b', 'exports.c']);
  assert.deepEqual(block.map(({ text: piece }) => piece.split('\n').length), [3, 3, 3]);
  assert.equal(block[2].text, 'exports.c = onCall(withCallerDistrict("c", async (request) => {\n  return b(request);\n}));');
  assert.throws(() => topLevelDeclarationsBetween(text, 'exports.c', 'A'), /no top-level A after exports\.c/);
  assert.throws(() => topLevelDeclarationsBetween(text, 'missing', 'A'), /no top-level missing/);
});
