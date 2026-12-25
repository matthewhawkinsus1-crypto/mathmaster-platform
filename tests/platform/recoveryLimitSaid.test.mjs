// A RECOVERY ABOVE ITS LIMIT SAYS WHY THE FINAL SCORE IS LOWER.
//
// "Original 0%, Recovery 100%, Final 90%" is explained to the student who reads
// it, and nothing is added when the limit changed nothing.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { DEFAULT_RECOVERY_POLICY } from '../../functions/shared/recoveryPolicy.mjs';
import { buildStudentRecoverySummary } from '../../src/platform/recovery/studentRecoveryModel.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const CLOSE = Date.parse('2026-12-22T22:01:00.000Z');
const AFTER = CLOSE + 30_000;
const part = (role, title) => ({
  id: role, role, title,
  questions: [{ questionId: `${role}-1`, activityRole: role, type: 'multiAnswer', prompt: 'Find the zeros.', questionFamily: { id: 'functions.identifyZeros' } }],
});
const assignment = {
  id: 'asn', schemaVersion: 5, assignedClassIds: ['c'], releaseAt: '2026-12-10T15:00:00.000Z', dueAt: '2026-12-19T22:00:00.000Z', lateDueAt: new Date(CLOSE).toISOString(),
  warmup: { instructionDate: '2026-12-18' }, dol: { instructionDate: '2026-12-18' }, sections: [part('warmup', 'Warm-Up'), part('dol', 'DOL')],
};
const wrong = { status: 'expired', partialCredit: 0, attemptCount: 1, totalAttempts: 1 };
const seen = (record, section = 'dol') => buildStudentRecoverySummary({
  assignment,
  tracker: { 0: wrong, 1: wrong },
  recoveryForAssignment: {
    [section]: {
      section, type: 'recovery', status: 'completed', opportunitiesUsed: 1,
      plan: { opportunity: 1, items: [{ itemId: 'r1', storageIndex: 0, pin: null }] }, results: {}, history: [], ...record,
    },
  },
  studentId: 's', classId: 'c', nowValue: AFTER,
}).find((entry) => entry.section === section);

test('the student reads the limit when it lowered the score, on the results card and on the page that finishes one', () => {
  const over = seen({ rawScore: 100, cap: 90 });
  assert.equal(over.result.recovery, '100%');
  assert.equal(over.result.final, '90%');
  assert.equal(over.limit, 'A Recovery counts up to 90%.');
  assert.match(over.message, /Your result is below\. A Recovery counts up to 90%\.$/, 'the results card');
  const runner = executableSource(readFileSync(new URL('../../src/components/student/SectionRecoveryRunner.jsx', import.meta.url), 'utf8'));
  assert.match(region(runner, 'data-recovery-runner="complete"', 'data-recovery-runner="held"'), /\{entry\.limit && <p data-recovery-limit="true"/, 'the page that finishes one');
});

test('the number is the limit that Recovery was taken under: a Warm-Up has a lower one', () => {
  const cap = DEFAULT_RECOVERY_POLICY.warmup.maxRecordedScore;
  const warmup = seen({ rawScore: 100, cap }, 'warmup');
  assert.equal(warmup.result.final, `${cap}%`);
  assert.equal(warmup.limit, `A Recovery counts up to ${cap}%.`);
  assert.equal(seen({ rawScore: 100, cap: 80 }).limit, 'A Recovery counts up to 80%.');
});

test('nothing is added when the limit changed nothing', () => {
  for (const within of [{ rawScore: 90, cap: 90 }, { rawScore: 40, cap: 90 }, { rawScore: 100, cap: 100 }, { rawScore: null, cap: 90 }]) {
    assert.equal(seen(within).limit, '');
    assert.doesNotMatch(seen(within).message, /counts up to/);
  }
});
