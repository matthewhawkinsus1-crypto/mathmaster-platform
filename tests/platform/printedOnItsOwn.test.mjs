/*
 * THE PRINTED WORKSHEET ADDS NOTHING TO THE FIRST LOAD
 * (scripts/lib/printedOnItsOwn.mjs). The bytes themselves are held by
 * scripts/check-first-load-budget.mjs, on a build.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PRINT_LOADS, printedOnItsOwn } from '../../scripts/lib/printedOnItsOwn.mjs';

const plugin = printedOnItsOwn();
const asked = async (source, importer, found = { id: `/site/src/${source.replace(/^[./]+/, '')}`, external: false }) => {
  let from;
  const answer = await plugin.resolveId.call({ resolve: async (_, path) => { from = path; return found; } }, source, importer);
  return { answer, from };
};
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('what the sheet loads for itself is marked, and so is what that loads in turn', async () => {
  const [file] = PRINT_LOADS[0];
  assert.equal((await asked('./assignmentWorksheetParts.js', `/site${file}`)).answer.id, '/site/src/assignmentWorksheetParts.js?printed');
  for (const mark of ['?printed', '?printed-drawing']) {
    const { answer, from } = await asked('../math/steps.mjs', `/site/src/sheet.js${mark}`);
    assert.equal(answer.id, `/site/src/math/steps.mjs${mark}`);
    assert.equal(from, '/site/src/sheet.js', 'resolved as if it had no mark');
  }
});

test('no other load is marked: not a screen\'s, not the sheet\'s other loads, no package, not the site\'s mathjs', async () => {
  assert.equal((await asked('./assignmentWorksheetParts.js', '/site/src/screen.js')).answer, null);
  assert.equal((await asked('../math/displayMatrices.js', `/site${PRINT_LOADS[0][0]}`)).answer, null);
  assert.equal((await asked('./steps.mjs', undefined)).answer, null);
  assert.equal((await asked('mathlive', '/site/src/sheet.js?printed')).answer, null);
  assert.equal((await asked('./steps.mjs?raw', '/site/src/sheet.js?printed')).answer, null);
  for (const id of ['/site/functions/shared/algebra/safeMath.mjs', '/site/src/platform/math/mathjs.js', '/site/src/sheet.css']) {
    assert.equal((await asked('./it', '/site/src/sheet.js?printed', { id, external: false })).answer.id, id);
  }
  assert.equal((await asked('./gone.js', '/site/src/sheet.js?printed', null)).answer, null);
});

test('the build uses it, and the mark is the build\'s alone: no source says it', () => {
  assert.match(read('vite.config.js'), /plugins: \[printedOnItsOwn\(\), /);
  PRINT_LOADS.forEach(([file]) => assert.doesNotMatch(read(file.slice(1)), /\?printed/, file));
});

test('every module the exports load on demand for the sheet is one the build marks', () => {
  const [file, loads] = PRINT_LOADS[0];
  const asked = [...read(file.slice(1)).matchAll(/import\('(\.[^']+)'\)/g)].map(([, path]) => path);
  assert.ok(asked.length >= 2, asked.join());
  asked.forEach((path) => assert.match(path, loads));
});
