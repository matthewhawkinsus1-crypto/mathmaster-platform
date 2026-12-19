// The answer-checker survey script is read only
// (scripts/survey-answer-checker.mjs, docs/plans/2026-12-19-answer-checker-survey.md):
//
//   - it loads no firebase module (firebase, firebase-admin, @firebase/*),
//     by import or by require, so it cannot reach Firestore;
//   - it writes nothing except into --out, and refuses an --out that exists.
//
// The guard is a module hook that throws on any firebase specifier. A first
// test proves the guard can fail (it throws for a direct import), so a pass
// below is not a guard that never fires.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SCRIPT = path.join(ROOT, 'scripts/survey-answer-checker.mjs');

const HOOKS = `export async function resolve(specifier, context, next) {
  if (/(^|\\/|@)firebase/.test(specifier)) throw new Error('FIREBASE_LOADED ' + specifier);
  return next(specifier, context);
}`;
const PRELOAD = `import { register, createRequire } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(${JSON.stringify(HOOKS)}));
const Module = createRequire(process.cwd() + '/guard.js')('module');
const load = Module._load;
Module._load = function guarded(request, ...rest) {
  if (/(^|\\/|@)firebase/.test(request)) throw new Error('FIREBASE_LOADED ' + request);
  return load.call(this, request, ...rest);
};`;
const guard = ['--import', `data:text/javascript,${encodeURIComponent(PRELOAD)}`];

const run = (args, options = {}) => spawnSync(process.execPath, [...guard, ...args], { cwd: ROOT, encoding: 'utf8', timeout: 240000, ...options });
const repoState = () => execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: ROOT, encoding: 'utf8' });

test('the firebase guard fires: a direct import or require of firebase-admin fails under it', () => {
  const imported = run(['--input-type=module', '-e', "await import('firebase-admin')"]);
  assert.notEqual(imported.status, 0);
  assert.match(imported.stderr, /FIREBASE_LOADED firebase-admin/);
  const required = run(['-e', "require('firebase-admin/firestore')"]);
  assert.notEqual(required.status, 0);
  assert.match(required.stderr, /FIREBASE_LOADED firebase-admin\/firestore/);
});

test('the survey refuses an --out directory that already exists, and writes nothing', () => {
  const existing = fs.mkdtempSync(path.join(os.tmpdir(), 'survey-exists-'));
  try {
    const before = repoState();
    const result = run([SCRIPT, '--out', existing, '--courses', 'grade6', '--surfaces', 'path', '--limit', '5']);
    assert.equal(result.status, 2, result.stderr);
    assert.match(result.stderr, /already exists/);
    assert.deepEqual(fs.readdirSync(existing), []);
    assert.equal(repoState(), before);
  } finally {
    fs.rmSync(existing, { recursive: true, force: true });
  }
});

test('the survey loads no firebase and writes only its four files into a new --out', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'survey-out-'));
  const out = path.join(parent, 'result');
  try {
    const before = repoState();
    const result = run([SCRIPT, '--out', out, '--courses', 'grade6', '--surfaces', 'path,lesson,solverRace', '--draws', '1', '--seats', '1', '--limit', '400']);
    assert.equal(result.status, 0, result.stderr);
    assert.doesNotMatch(result.stderr, /FIREBASE_LOADED/);
    assert.deepEqual(fs.readdirSync(out).sort(), ['counts.json', 'findings.json', 'questions.json', 'rows.jsonl']);
    assert.deepEqual(fs.readdirSync(parent), ['result']);
    assert.equal(repoState(), before, 'the repository working tree changed');
    const counts = JSON.parse(fs.readFileSync(path.join(out, 'counts.json'), 'utf8'));
    // It really graded something, through the real graders.
    assert.ok(counts.rows > 0, 'no answer was graded');
    const rows = fs.readFileSync(path.join(out, 'rows.jsonl'), 'utf8').trim().split('\n').map((line) => JSON.parse(line));
    assert.ok(rows.some((row) => row.probe === 'key' && row.verdict === 'accepted'), 'no key was accepted: the graders were not reached');
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});
