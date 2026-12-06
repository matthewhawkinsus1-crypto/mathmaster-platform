// RE2JS IS NOT IN A STUDENT'S FIRST LOAD (first-load headroom, 2026-12-05).
//
// @firebase/firestore imports the re2js regex engine, about 50 KB gzip of
// every student's first load, for the `like`, `regex_contains` and
// `regex_match` expressions of Firestore Pipelines alone. MathMaster uses
// classic queries only, so vite.config.js resolves `re2js` to a stub whose
// compile() throws (src/platform/runtime/re2jsNotBundled.js), and Firestore's
// own try/catch around each call turns that into a logged error value.
//
// That is a change in no behaviour only while two facts hold, and each test
// below holds one: no MathMaster module imports a Pipelines entry point, and
// the installed Firestore calls RE2JS nowhere but in those three expressions
// (a Firebase upgrade that starts using it for classic queries fails here,
// before it ships a stub where a regex engine is needed).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import viteConfig from '../../vite.config.js';
import { RE2JS, RE2JS_NOT_BUNDLED } from '../../src/platform/runtime/re2jsNotBundled.js';
import { repo } from './helpers/firstLoadGraph.mjs';

const STUB = path.join(repo, 'src/platform/runtime/re2jsNotBundled.js');

test('the browser build resolves re2js, and only re2js, to the stub', async () => {
  const config = await viteConfig({ command: 'build', mode: 'production' });
  const aliases = config.resolve?.alias || [];
  const re2js = aliases.filter(({ find }) => find instanceof RegExp && find.test('re2js'));
  assert.equal(re2js.length, 1, 'vite.config.js has no alias for re2js: Firestore brings the whole engine back into the first load');
  assert.equal(path.resolve(re2js[0].replacement), STUB);
  // An exact match: a module whose name merely starts with re2js is untouched.
  assert.ok(!re2js[0].find.test('re2js/build/index.js') && !re2js[0].find.test('re2js-extra'));
});

test('the stub fails loudly: compile() throws, it never matches or misses quietly', () => {
  assert.throws(() => RE2JS.compile('^a$'), (error) => error.message === RE2JS_NOT_BUNDLED);
  assert.match(RE2JS_NOT_BUNDLED, /vite\.config\.js/);
});

const sourceFiles = (dir) => readdirSync(dir).flatMap((name) => {
  const file = path.join(dir, name);
  if (statSync(file).isDirectory()) return name === 'node_modules' ? [] : sourceFiles(file);
  return /\.(m?jsx?)$/.test(name) ? [file] : [];
});

test('no browser module imports Firestore Pipelines (whose regex the stub stands in for)', () => {
  const offenders = [...sourceFiles(path.join(repo, 'src')), ...sourceFiles(path.join(repo, 'functions/shared'))]
    .filter((file) => /['"](?:@?firebase\/firestore(?:\/lite)?\/pipelines|re2js)['"]/.test(readFileSync(file, 'utf8')))
    .map((file) => path.relative(repo, file));
  assert.deepEqual(offenders, [], 'a module imports Firestore Pipelines or re2js: remove the re2js alias in vite.config.js and the stub');
});

test('the installed Firestore calls RE2JS only in the like / regex_contains / regex_match expressions', () => {
  const require = createRequire(path.join(repo, 'package.json'));
  const firestoreDist = path.dirname(require.resolve('@firebase/firestore/package.json'));
  // The browser ESM build Vite bundles: index.esm.js and the common chunk it imports.
  const index = readFileSync(path.join(firestoreDist, 'dist/index.esm.js'), 'utf8');
  const common = [...index.matchAll(/from\s+['"]\.\/(common-[^'"]+\.esm\.js)['"]/g)].map((match) => match[1]);
  assert.ok(common.length >= 1, 'Firestore\'s browser build no longer has an ESM common chunk: re-check where it calls re2js');
  const ALLOWED = new Set(['__PRIVATE_CoreLike', '__PRIVATE_CoreRegexContains', '__PRIVATE_CoreRegexMatch']);
  let calls = 0;
  for (const [file, source] of [['index.esm.js', index], ...[...new Set(common)].map((name) => [name, readFileSync(path.join(firestoreDist, 'dist', name), 'utf8')])]) {
    const lines = source.split('\n');
    lines.forEach((line, at) => {
      if (!/\bRE2JS\b/.test(line) || /^\s*import\b/.test(line)) return;
      calls += 1;
      const owner = lines.slice(0, at + 1).reverse().map((text) => text.match(/^class\s+(\w+)/)?.[1]).find(Boolean);
      assert.ok(ALLOWED.has(owner), `${file}:${at + 1} calls RE2JS in ${owner || 'top-level code'}, not a Pipelines regex expression: the stub is no longer safe`);
    });
  }
  assert.ok(calls >= 3, `found ${calls} RE2JS calls: the scan no longer sees Firestore's regex expressions`);
});
