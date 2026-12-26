/*
 * Past a lesson's final submission date a prepared Recovery reads "Closed",
 * never "Ready" (recoveryReadinessCopy.js, AssignmentHub.jsx).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RECOVERY_CLOSED, closedRecoverySections, recoveryReadinessSummary, recoveryVerdict } from '../../src/platform/recovery/recoveryReadinessCopy.js';
import { recoveryRosterReason } from '../../src/platform/recovery/teacherRecoveryRoster.js';

const sections = { warmup: { status: 'unavailable', message: 'why' }, dol: { status: 'ready', message: 'ready' } };

test('only a ready section closes, and the plan it came from is not changed', () => {
  const closed = closedRecoverySections(sections);
  assert.equal(recoveryReadinessSummary(closed), 'Warm-Up Recovery not ready · DOL Recovery closed');
  assert.deepEqual(closed.warmup, sections.warmup);
  assert.equal(sections.dol.status, 'ready');
});

test('the class is told Recovery is closed; only a student whose original stands is told that', () => {
  assert.equal(recoveryVerdict(closedRecoverySections({ dol: { status: 'ready' } }), true), RECOVERY_CLOSED);
  assert.doesNotMatch(RECOVERY_CLOSED, /original/);
  assert.match(recoveryRosterReason('recovery-window-ended'), /the original stands/);
  assert.match(recoveryVerdict({ dol: { status: 'ready' } }, true), /^Ready: /);
});

test('a student who still can take one keeps the box as it was', () => {
  const hub = readFileSync(new URL('../../src/components/teacher/AssignmentHub.jsx', import.meta.url), 'utf8');
  assert.match(hub, /const closed = getAssignmentLifecycle\(assignment, nowValue\)\.isClosed && !studentStillCan;/);
  for (const group of ['PRACTICING', 'UNLOCKED', 'IN_PROGRESS']) assert.match(hub, new RegExp(`counts\\[RECOVERY_ROSTER_GROUP\\.${group}\\]`));
});
