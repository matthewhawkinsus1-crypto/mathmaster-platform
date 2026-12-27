import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// Class reward requests follow the student to their teacher now, from any
// class, and nothing else about them changes. The callables that cause it run
// against the emulator in tests/integration/accessMoves.test.mjs.

const require = createRequire(import.meta.url);
const { reauthorizeClassRewardRequests } = require('../../functions/lib/classRewardStore.js');

test('every reward request of the student names their teacher now, whichever class it was paid in', async () => {
  const stored = {
    earlier: { studentId: 'S1', classId: 'class-old', originTeacherEmail: 'a@example.test', authorizedTeacherEmails: ['a@example.test'] },
    here: { studentId: 'S1', classId: 'class-now', originTeacherEmail: 'b@example.test', authorizedTeacherEmails: ['b@example.test'] },
    classmate: { studentId: 'S2', classId: 'class-old', authorizedTeacherEmails: ['a@example.test'] },
  };
  const written = {};
  const query = (filters = []) => ({
    where: (field, _op, value) => query([...filters, [field, value]]),
    get: async () => ({
      docs: Object.entries(stored).filter(([, data]) => filters.every(([field, value]) => data[field] === value))
        .map(([id, data]) => ({ ref: { id }, data: () => data })),
    }),
  });
  const db = { collection: () => query(), batch: () => ({ update: (ref, change) => { written[ref.id] = change; }, commit: async () => {} }) };
  assert.equal(await reauthorizeClassRewardRequests(db, 'S1', { classId: 'class-now', teacherOfRecord: 'b@example.test' }), 1);
  assert.deepEqual(written, { earlier: { authorizedTeacherEmails: ['b@example.test'] } });
  // No class now: nobody.
  assert.equal(await reauthorizeClassRewardRequests(db, 'S1', null), 2);
  assert.deepEqual(written.here, { authorizedTeacherEmails: [] });
});
