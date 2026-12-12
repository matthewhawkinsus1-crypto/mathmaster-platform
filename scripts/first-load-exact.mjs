#!/usr/bin/env node
/*
 * THE FIRST-LOAD BUDGET, MEASURED EXACTLY: npm run budget:exact [-- --report]
 *
 * A plain build stamps its time and commit into the bundle, and file names
 * carry a fingerprint of their contents, so the same code measures tens of
 * bytes differently from one build to the next. That is noise to CI's check
 * (scripts/check-first-load-budget.mjs, against dist/), which stays exactly as
 * it is. This is for a person comparing two versions of the code: it builds
 * with the stamp held fixed into a temporary directory, runs the same check
 * against it, and deletes the directory. The same code always measures the
 * same.
 *
 * It never writes dist/ and never writes the baseline (the check refuses
 * --write-baseline with --dist). The numbers it prints are a few bytes off
 * CI's for the same code, because the stamp differs: compare one exact
 * measure with another, not with CI's.
 */
import './lib/operatorLoadGuard.mjs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** The stamp a build carries when it is measured exactly. */
export const FIXED_STAMP = Object.freeze({ VITE_MATHMASTER_GIT_SHA: '000000000000', VITE_MATHMASTER_BUILT_AT: '2026-01-01T00:00:00.000Z' });
/** What may be passed through to the check. */
export const PASSED_THROUGH = Object.freeze(['--report']);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Build into a new temporary directory, check it, delete it. `run(command,
 * args, options)` runs a program and answers its exit status (spawnSync's
 * shape); it is handed in so a test can watch what would run.
 */
export const measureExactly = ({ args = [], run = (command, list, options) => spawnSync(command, list, { stdio: 'inherit', ...options }), tmpRoot = os.tmpdir() } = {}) => {
  const unknown = args.filter((arg) => !PASSED_THROUGH.includes(arg));
  if (unknown.length) return { status: 2, message: `budget:exact takes ${PASSED_THROUGH.join(', ')} only, not ${unknown.join(' ')}. It never writes the baseline.` };
  const outDir = mkdtempSync(path.join(tmpRoot, 'mathmaster-first-load-'));
  try {
    const vite = path.join(root, 'node_modules/vite/bin/vite.js');
    const build = run(process.execPath, [vite, 'build', '--outDir', outDir, '--emptyOutDir'], { cwd: root, env: { ...process.env, ...FIXED_STAMP } });
    if (build.status !== 0) return { status: build.status ?? 1, message: 'The build failed: nothing was measured.' };
    const check = run(process.execPath, [path.join(root, 'scripts/check-first-load-budget.mjs'), '--dist', outDir, ...args], { cwd: root });
    return { status: check.status ?? 1, message: '' };
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
};

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const result = measureExactly({ args: process.argv.slice(2) });
  if (result.message) console.error(result.message);
  process.exit(result.status);
}
