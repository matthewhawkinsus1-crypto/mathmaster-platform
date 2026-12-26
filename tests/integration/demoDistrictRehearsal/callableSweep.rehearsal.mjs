// EVERY CALLABLE, ASKED BY A PERSON OF ONE DISTRICT FOR ANOTHER DISTRICT'S RECORDS, WITH THE LATER SWITCHES ON.
//
//   npm run test:demo-district-sweep:emulator
//
// The callable isolation baseline (tests/integration/callableIsolation) measures this with every switch off and people
// whose sign-ins name no district. Here the same calls are made as they will be once releases R2 to R7 are on: both
// districts have a record, every sign-in carries its district, and the later switches are read as on (laterSwitchesOn.mjs).
// It holds the answer to callableSweep.expected.json: each cell where a person of district B read, or wrote to, a record
// of district A. The page (docs/plans/2026-12-26-demo-district-rehearsal.md) says what they mean. An empty list is the goal.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

await import('../callableIsolation/networkGuard.mjs');
const { CALLABLES } = await import('../callableIsolation/callableIsolationCases.mjs');
const { DISTRICT_A, DISTRICT_B } = await import('../callableIsolation/callableIsolationWorld.mjs');
const { runCallableIsolation } = await import('../callableIsolation/callableIsolationRunner.mjs');
const { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } = await import('../../../functions/shared/districtProfileData.mjs');
const { buildDistrictProfile } = await import('../../../functions/shared/districtProfile.mjs');
// Last: a tool's library refuses a program that loads Google's packages after it (operatorLoadGuard.mjs).
const { districtRecordWrites } = await import('../../../scripts/lib/districtRecordWriter.mjs');

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), 'callableSweep.expected.json');

test('what a person of district B reads or writes of district A, with releases R2 to R7 on', async () => {
  // Every feature on in both, so a callable is measured on whose record it is and not on a feature being off.
  const stands = [DISTRICT_A, DISTRICT_B].flatMap((id) => districtRecordWrites(
    buildDistrictProfile(id, { ...DISTRICT_PROFILE_DATA[CURRENT_DISTRICT_ID], name: `Made-up ${id}`, shortName: id }), {},
  ).map((write) => [write.path, write.data]));
  const run = await runCallableIsolation({ cases: CALLABLES, switches: {}, labelled: true, stands });
  const rows = Object.entries(run.callables);
  const crossed = {};
  for (const person of ['teacher', 'student', 'administrator']) {
    crossed[person] = Object.fromEntries(rows.filter(([, row]) => row[person].readA || row[person].wroteA || row[person].dependsOnA).map(([name, row]) => {
      const cell = row[person];
      return [name, [cell.wroteA && 'wrote', (cell.readA || cell.dependsOnA) && 'read', cell.outcome !== 'accepted' && cell.outcome].filter(Boolean).join(', ')];
    }));
  }
  // A request district A's own people are refused proves nothing about district B's.
  const notProven = rows.filter(([, row]) => row.ownerTeacher.outcome !== 'accepted' && row.ownerStudent.outcome !== 'accepted'
    && row.administrator.outcome !== 'accepted').map(([name, row]) => `${name} (${row.ownerTeacher.outcome})`);
  const measured = { driven: rows.length, crossed, refusedToItsOwnPeopleToo: notProven };
  console.log(JSON.stringify(measured, null, 1));
  if (process.env.DEMO_SWEEP_WRITE) fs.writeFileSync(file, `${JSON.stringify(measured, null, 2)}\n`);
  assert.deepEqual(measured, JSON.parse(fs.readFileSync(file, 'utf8')));
});
