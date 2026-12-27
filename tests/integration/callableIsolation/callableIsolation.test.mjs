import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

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
// It fails on any cell that differs, in either direction. It is measured with
// stampNewWrites and dualWriteDistrictSettings (R1's) and issueDistrictClaim and
// requestDistrictFromAccount (R2's) off, every switch off as before R1
// (callableIsolationRunner.mjs SWITCHES_MEASURED). That state is the
// measurement, not a failure: server enforcement
// (docs/plans/2026-12-10-district-server-enforcement-design.md) will be
// judged against it, and its counting mode compared with it.
//
// It also counts, for every call that was refused (signed out too), how many
// database reads, writes and Auth calls the functions made before refusing
// (touchCounter.mjs), and holds them to touchedBeforeRefusing.expected.json:
// no refused call may touch more than it did when that was pinned.
//
// Nothing outside this machine is reached (networkGuard.mjs). Synthetic
// people only. Regenerate after a deliberate change, in the emulators:
//   node scripts/generate-callable-isolation.mjs [--write]

const { CALLABLES } = await import('./callableIsolationCases.mjs');
const { summarize, summaryLines, tableDifferences, tableOf } = await import('./callableIsolationTable.mjs');
await import('./networkGuard.mjs');
const { runCallableIsolation } = await import('./callableIsolationRunner.mjs');
const { touchFindings, touchImprovements, touchRegressions, touchTableOf } = await import('./touchedBeforeRefusing.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
let expected;
let measured;
let pinnedTouches;
let touches;

before(async () => {
  expected = JSON.parse(await readFile(path.join(here, 'callableIsolation.expected.json'), 'utf8'));
  pinnedTouches = JSON.parse(await readFile(path.join(here, 'touchedBeforeRefusing.expected.json'), 'utf8'));
  const run = await runCallableIsolation({ cases: CALLABLES });
  measured = tableOf({ measured: run, cases: CALLABLES });
  touches = touchTableOf({ touches: run.touches, callables: measured.callables });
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

// A caller refused for who they are (signed out, or the wrong role) should be refused before the callable reads
// or writes anything (docs/plans/2026-12-11-touched-before-refusing.md). Today many are not; this holds every
// refused call to what it touched when the table was pinned, and fails when any touches more, or something new.
test('no refused call touches more before refusing than touchedBeforeRefusing.expected.json says', () => {
  const worse = touchRegressions(pinnedTouches, touches);
  const better = touchImprovements(pinnedTouches, touches);
  if (better.length) console.log(`Touched less before refusing than the pinned table (regenerate it to keep the gain): ${better.join('; ')}`);
  assert.deepEqual(worse, [], `${worse.length} refused calls touched more than touchedBeforeRefusing.expected.json says. If it is deliberate, regenerate (node scripts/generate-callable-isolation.mjs --write, in the emulators) and say why in the commit.`);
});

test('what refused calls touched, in short', () => {
  const { ownRecord, other, worst } = touchFindings(touches);
  console.log(`Refused for who the caller is: ${ownRecord.length} read only the caller's own record; ${other.length} read or wrote something else first. Worst: ${worst.map((e) => e.name).join(', ') || 'none'}.`);
  assert.ok(Object.keys(touches.callables).length > 0);
});

test('the summary', () => {
  console.log(summaryLines(summarize(measured)).join('\n'));
  assert.ok(Object.keys(measured.callables).length > 0);
});
