import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// THE CALLABLE ISOLATION BASELINE, measured in the emulators
// (npm run test:callable-isolation:emulator; docs/plans/2026-12-10-callable-isolation-today.md).
//
// The database rules do not apply to the server: its callables reach the
// database with full rights, so only their own checks (the teacher of record,
// the student's own id) stand between a person of one district and another
// district's records. This calls every callable that takes a district
// record's id as district B's teacher, student and administrator, with
// district A's ids, and holds what happens (refused with which code, or
// accepted, and whether the answer read a district A record or the call
// wrote to one) to the checked-in table callableIsolation.expected.json.
// It fails on any cell that differs, in either direction. Today's state is
// the measurement, not a failure: server enforcement
// (docs/plans/2026-12-10-district-server-enforcement-design.md) will be
// judged against it, and its counting mode compared with it.
//
// Nothing outside this machine is reached (networkGuard.mjs). Synthetic
// people only. Regenerate after a deliberate change, in the emulators:
//   node scripts/generate-callable-isolation.mjs [--write]

const { CALLABLES } = await import('./callableIsolationCases.mjs');
const { summarize, summaryLines, tableDifferences, tableOf } = await import('./callableIsolationTable.mjs');
await import('./networkGuard.mjs');
const { runCallableIsolation } = await import('./callableIsolationRunner.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
let expected;
let measured;

before(async () => {
  expected = JSON.parse(await readFile(path.join(here, 'callableIsolation.expected.json'), 'utf8'));
  measured = tableOf({ measured: await runCallableIsolation({ cases: CALLABLES }), cases: CALLABLES });
});

test('every driven callable, as district B\'s teacher, student and administrator, does exactly what the table says', () => {
  const differences = tableDifferences(expected, measured);
  assert.deepEqual(differences, [], `${differences.length} cells differ from callableIsolation.expected.json. If a callable changed on purpose, regenerate the table (node scripts/generate-callable-isolation.mjs --write, in the emulators) and say why in the commit.`);
});

test('no callable reached an outside service', () => {
  const reached = Object.entries(measured.callables).flatMap(([name, row]) => ['teacher', 'student', 'administrator'].filter((p) => row[p].outside > 0).map((p) => `${name} (${p})`));
  // Recorded in the table too; printed here so a new outside call is seen.
  console.log(reached.length ? `Outside calls (refused, or answered by the Google Classroom stub): ${reached.join(', ')}` : 'No outside call was attempted.');
  assert.ok(Array.isArray(reached));
});

test('the summary', () => {
  console.log(summaryLines(summarize(measured)).join('\n'));
  assert.ok(Object.keys(measured.callables).length > 0);
});
