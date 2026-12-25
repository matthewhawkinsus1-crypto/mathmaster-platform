/*
 * A finished Recovery is explained by the server's own grade sentence, so the
 * limit is said wherever it was applied (teacherRecoveryRoster.js).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildSectionRecoveryGradeState } from '../../functions/shared/sectionRecoveryGrade.mjs';
import { recoveryRosterReason } from '../../src/platform/recovery/teacherRecoveryRoster.js';

const score = (original, raw) => buildSectionRecoveryGradeState({ section: 'dol', originalScore: original, rawRecoveryScore: raw, capOverride: 90 });

test('the sentence names the limit only where it was applied', () => {
  assert.equal(score(30, 100).reason, 'Recovery 100% recorded at the 90% recovery cap (original 30%).');
  assert.equal(score(30, 70).reason, 'Recovery 70% replaced the original (30%).');
  assert.equal(score(95, 100).recordedScore, 95);
  assert.match(score(95, 100).reason, /Original kept\.$/);
});

test('the class list reads it from the student\'s own record, and keeps its old words where a teacher kept the original', () => {
  const source = readFileSync(new URL('../../src/platform/recovery/teacherRecoveryRoster.js', import.meta.url), 'utf8');
  assert.match(source, /capOverride: record\?\.cap,/, 'the limit the student was given, not today\'s');
  assert.match(source, /score\.rawRecoveryScore === null \? null : `Finished\. \$\{score\.reason\}`/);
  assert.equal(recoveryRosterReason('recovery-completed'), 'Finished. The higher of the original and the Recovery is recorded.');
});
