// STUDENT GOALS ADD NOTHING TO A FIRST LOAD, ON OR OFF (the owner's rule; the goal-setting plan's slice E2).
//
// The app is built twice with its own settings, goals off and goals on, and the files of each page's first load
// (scripts/lib/firstLoadBudget.mjs: sign-in, a student's Home, a teacher's Home) are compared whole. The one thing left
// out is the content hash inside a file's name: a change anywhere in a later-loaded screen gives that file a new name,
// and the lists that name it compress to a few bytes more or fewer (rewording one sentence of My Progress with goals
// off moves a Home by up to 44). With the hashes held the same, not one byte may differ.
//
// WHEN THIS FAILS, a goals module has begun to share something with the first load: the file named below exports one
// more name for it, or a small module both use became a file of its own. Give the goals screen its own copy, held equal
// by a test (src/platform/student/studentGoalModel.js says which there are).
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
const firstLoads = async ({ goals, outDir }) => {
  const { default: config } = await import('../../vite.config.js');
  const app = await config({ command: 'build', mode: 'production' });
  await build({
    ...app, configFile: false, root, logLevel: 'silent',
    define: { ...app.define, 'globalThis.__STUDENT_GOALS__': JSON.stringify(goals) },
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

test('goals on and goals off give the same first loads, file by file, for sign-in, a student\'s Home and a teacher\'s Home', async (t) => {
  const stamp = { VITE_MATHMASTER_GIT_SHA: process.env.VITE_MATHMASTER_GIT_SHA, VITE_MATHMASTER_BUILT_AT: process.env.VITE_MATHMASTER_BUILT_AT };
  Object.assign(process.env, { VITE_MATHMASTER_GIT_SHA: '000000000000', VITE_MATHMASTER_BUILT_AT: '2026-01-01T00:00:00.000Z' });
  const folder = mkdtempSync(path.join(os.tmpdir(), 'goal-first-load-'));
  try {
    const off = await firstLoads({ goals: false, outDir: path.join(folder, 'off') });
    const on = await firstLoads({ goals: true, outDir: path.join(folder, 'on') });
    assert.deepEqual(Object.keys(off), ['signIn', 'studentHome', 'teacherHome']);
    for (const [page, files] of Object.entries(off)) {
      // Sign-in is joined into eight files (scripts/lib/firstLoadChunks.mjs); each Home is many more.
      assert.ok(Object.keys(files).length >= (page === 'signIn' ? 8 : 10), `${page}: the first load's files are found`);
      assert.deepEqual(Object.keys(on[page]).sort(), Object.keys(files).sort(), `${page}: the same files`);
      const changed = Object.keys(files).filter((file) => files[file].join('\n') !== on[page][file].join('\n'));
      assert.deepEqual(changed, [], `${page}: files that differ with goals on`);
      assert.equal(bytes(on[page]), bytes(files));
      t.diagnostic(`${page}: ${bytes(files)} gzip bytes, on and off, with every hash held the same`);
    }
  } finally {
    rmSync(folder, { recursive: true, force: true });
    for (const [name, value] of Object.entries(stamp)) if (value === undefined) delete process.env[name]; else process.env[name] = value;
  }
});
