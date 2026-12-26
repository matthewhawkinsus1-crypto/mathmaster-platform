// The scheduled run records' time-to-live policy and the field they are kept by
// (functions/lib/scheduledRunRecord.js). Deployed apart from the code.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (file) => fs.readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

test('a record is deleted by a time-to-live policy on expireAt, and its counts are not indexed', () => {
  const overrides = JSON.parse(read('firestore.indexes.json')).fieldOverrides.filter((entry) => entry.collectionGroup === 'scheduledJobRuns');
  assert.deepEqual(overrides, [
    { collectionGroup: 'scheduledJobRuns', fieldPath: 'expireAt', ttl: true, indexes: [] },
    { collectionGroup: 'scheduledJobRuns', fieldPath: 'counts', ttl: false, indexes: [] },
  ]);
  assert.match(read('functions/lib/scheduledRunRecord.js'), /expireAt: Timestamp\.fromMillis\(/);
});
