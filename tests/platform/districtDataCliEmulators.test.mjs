// WHEN THE ACCOUNTS PURGE OPENS THE EMULATORS (gap 18 of the two-district
// rehearsal; scripts/lib/districtDataCli.mjs openAdminServices). Only with all
// three local emulators set AND a demo- project, which no real project can be;
// in every other case the live services, with the operator's own credentials,
// exactly as before. The emulator suite (tests/integration/districtExportPurge/
// accountsPurge.test.mjs) runs the purge itself.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { adminServicesAreEmulated } from '../../scripts/lib/districtDataCli.mjs';

const ALL = { FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9187', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8187', FIREBASE_STORAGE_EMULATOR_HOST: '127.0.0.1:9197' };

test('the emulators only with all three set and a demo- project', () => {
  assert.equal(adminServicesAreEmulated('demo-district-export-purge', ALL), true);
  for (const missing of Object.keys(ALL)) {
    assert.equal(adminServicesAreEmulated('demo-district-export-purge', { ...ALL, [missing]: '' }), false, `without ${missing}`);
  }
  for (const project of ['mathmaster-live', 'demo', 'demo-', 'Demo-x', 'demo_x', '', undefined]) {
    assert.equal(adminServicesAreEmulated(project, ALL), false, String(project));
  }
  assert.equal(adminServicesAreEmulated('demo-x', {}), false);
});

test('otherwise the live services, opened with the operator\'s own credentials', () => {
  const source = readFileSync(new URL('../../scripts/lib/districtDataCli.mjs', import.meta.url), 'utf8');
  const body = source.slice(source.indexOf('export const openAdminServices'));
  assert.match(body, /const emulator = adminServicesAreEmulated\(project\);\s*const app = initializeApp\(emulator \? \{ projectId: project \} : \{ credential: applicationDefault\(\), projectId: project \}\);/);
});
