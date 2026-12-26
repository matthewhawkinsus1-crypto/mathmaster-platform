/*
 * The ASVAB questions are written in scripts/author-asvab-*.mjs, and the files in
 * drafts/ are what those scripts write. A correction made only in the draft would
 * be lost the next time a script ran, so the two must agree, byte for byte.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));

test('every ASVAB draft is what its author script writes', () => {
  // The scripts write beside themselves, so they run on a copy.
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'asvab-authors-'));
  try {
    fs.mkdirSync(path.join(copy, 'drafts'));
    fs.cpSync(path.join(ROOT, 'scripts'), path.join(copy, 'scripts'), { recursive: true });
    ['src', 'functions'].forEach((name) => fs.symlinkSync(path.join(ROOT, name), path.join(copy, name)));
    // A challenge script reads the direct draft, so the direct one goes first.
    ['ar', 'mk', 'ar-challenge', 'mk-challenge'].forEach((name) => {
      execFileSync(process.execPath, [path.join(copy, 'scripts', `author-asvab-${name}.mjs`)], { cwd: copy, stdio: 'pipe' });
      const [written, committed] = [copy, ROOT].map((base) => fs.readFileSync(path.join(base, 'drafts', `asvab-${name}.json`), 'utf8'));
      assert.ok(written === committed, `drafts/asvab-${name}.json differs from what scripts/author-asvab-${name}.mjs writes`);
    });
  } finally {
    fs.rmSync(copy, { recursive: true, force: true });
  }
});
