// WHAT R4 HIDES IS NAMED, AND A NEW LIST CANNOT JOIN IT UNNOTICED (the integrator's ruling of 2026-12-27, condition 3).
// The table is tests/rules/helpers/r4Hides.mjs; tests/rules/listsAsBeforeR4.test.mjs measures each row on the emulator.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { backfillPlan } from '../../scripts/lib/districtBackfill.mjs';
import { EXPECTED_WITHOUT_DISTRICT } from '../../scripts/lib/districtCompleteness.mjs';
import { LIST_QUERIES } from '../rules/helpers/districtListQueries.mjs';
import { R4_COUNTED, R4_HIDES } from '../rules/helpers/r4Hides.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');
const perSite = (sites) => sites.reduce((counts, site) => ({ ...counts, [site]: (counts[site] ?? 0) + 1 }), {});

test('every query in src/ that asks by district is named in the table, and nothing else is', () => {
  // The helper itself is counted, not the switch's form, and so is a district filter written by hand.
  const asking = {};
  for (const file of readdirSync(path.join(ROOT, 'src'), { recursive: true }).map((name) => `src/${name.split(path.sep).join('/')}`)) {
    if (!/\.(m?js|jsx)$/.test(file) || file === 'src/platform/district/browserCarriesDistrict.js') continue;
    const count = (executableSource(read(file)).match(/callerDistrictWhere|where\(\s*(?:['"`]district['"`]|DISTRICT_FIELD)/g) || []).length;
    if (count) asking[file] = count;
  }
  assert.deepEqual(asking, perSite(R4_HIDES.map(({ site }) => site)));
  assert.deepEqual(
    R4_HIDES.map(({ row, site, collection }) => ({ row, site, collection })),
    LIST_QUERIES.filter(({ asksByDistrict }) => asksByDistrict).map(({ row, site, collection }) => ({ row, site, collection })),
  );
  for (const entry of R4_HIDES) for (const said of ['who', 'hides', 'seen']) assert.ok(entry[said], `row ${entry.row} says ${said}`);
});

test('each collection those lists read is labelled by the backfill, counted by readiness line 3, and named in the release step', () => {
  const planned = new Set(backfillPlan().map(({ collection }) => collection));
  const step5 = read('docs/plans/2026-12-14-january-switch-order.md').split('\n').find((line) => line.startsWith('| 5 |'));
  const note = read('docs/plans/switch-ledger/notes/r4-lists-ask-by-district.md');
  const release = note.slice(note.indexOf('**R4\'s release steps**'), note.indexOf('**How a hidden record shows itself**'));
  assert.ok(release.length > 200, 'the note has the release steps');
  for (const collection of R4_COUNTED) {
    assert.ok(planned.has(collection), `${collection} is in the backfill's plan`);
    assert.ok(!Object.hasOwn(EXPECTED_WITHOUT_DISTRICT, collection), `${collection} is counted strictly: one record left is NOT READY`);
    assert.ok(step5.includes(`\`${collection}\``), `step 5 names ${collection}`);
    assert.ok(release.includes(`\`${collection}\``), `the release steps name ${collection}`);
  }
});
