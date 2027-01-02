// THE GOAL CYCLE SCREENS ADD NOTHING TO ANY FIRST LOAD, ON OR OFF.
//
// The whole app is built twice with its own settings: once as shipped (student goals off, goal cycles off) and once
// with both on. For sign-in, a student's Home and a teacher's Home, the files the first load fetches are the same
// files with the same contents, every content hash held the same. The cycle screens are fetched only with My Math
// Path (the student's panel) and the Standards dashboard (the teacher's screen). The same check for the earlier goal
// screens alone is tests/platform/studentGoalPanelFirstLoad.test.mjs, which this file follows line for line.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';
import { criticalPaths } from '../../scripts/lib/firstLoadBudget.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const withoutHashes = (text) => text.replace(/([\w.]+?)-[\w-]{8}\.(js|css)/g, '$1-00000000.$2');

/** { page: { file: contents } } of a build of the app, every content hash held the same. */
const firstLoads = async ({ goals, cycles, outDir }) => {
  const { default: config } = await import('../../vite.config.js');
  const app = await config({ command: 'build', mode: 'production' });
  await build({
    ...app, configFile: false, root, logLevel: 'silent',
    define: { ...app.define, 'globalThis.__STUDENT_GOALS__': JSON.stringify(goals), 'globalThis.__GOAL_CYCLES__': JSON.stringify(cycles) },
    build: { ...app.build, outDir, emptyOutDir: true },
  });
  const manifest = JSON.parse(readFileSync(path.join(outDir, '.vite/manifest.json'), 'utf8'));
  return Object.fromEntries(Object.entries(criticalPaths(manifest)).map(([page, files]) => {
    const contents = {};
    for (const file of files) (contents[withoutHashes(file)] ||= []).push(withoutHashes(readFileSync(path.join(outDir, file), 'utf8')));
    Object.values(contents).forEach((texts) => texts.sort());
    return [page, contents];
  }));
};
const bytes = (contents) => Object.values(contents).flat().reduce((sum, text) => sum + gzipSync(text, { level: 9 }).length, 0);

test('goal cycles on (with student goals on) and everything off give the same first loads, file by file, for sign-in, a student\'s Home and a teacher\'s Home', async (t) => {
  const stamp = { VITE_MATHMASTER_GIT_SHA: process.env.VITE_MATHMASTER_GIT_SHA, VITE_MATHMASTER_BUILT_AT: process.env.VITE_MATHMASTER_BUILT_AT };
  Object.assign(process.env, { VITE_MATHMASTER_GIT_SHA: '000000000000', VITE_MATHMASTER_BUILT_AT: '2026-01-01T00:00:00.000Z' });
  const folder = mkdtempSync(path.join(os.tmpdir(), 'goal-cycle-first-load-'));
  try {
    const off = await firstLoads({ goals: false, cycles: false, outDir: path.join(folder, 'off') });
    const on = await firstLoads({ goals: true, cycles: true, outDir: path.join(folder, 'on') });
    assert.deepEqual(Object.keys(off), ['signIn', 'studentHome', 'teacherHome']);
    for (const [page, files] of Object.entries(off)) {
      assert.ok(Object.keys(files).length >= 10, `${page}: the first load's files are found`);
      assert.deepEqual(Object.keys(on[page]).sort(), Object.keys(files).sort(), `${page}: the same files`);
      const changed = Object.keys(files).filter((file) => files[file].join('\n') !== on[page][file].join('\n'));
      assert.deepEqual(changed, [], `${page}: files that differ with goal cycles on`);
      assert.equal(bytes(on[page]), bytes(files));
      t.diagnostic(`${page}: ${bytes(files)} gzip bytes, on and off, with every hash held the same`);
    }
  } finally {
    rmSync(folder, { recursive: true, force: true });
    for (const [name, value] of Object.entries(stamp)) if (value === undefined) delete process.env[name]; else process.env[name] = value;
  }
});
