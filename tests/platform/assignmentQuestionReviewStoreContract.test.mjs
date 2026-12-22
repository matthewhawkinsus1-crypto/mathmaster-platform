import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rules = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');

test('library assignment review context uses a dedicated private teacher store', async () => {
  const module = await import('../../src/platform/preflight/assignmentQuestionReviewStore.js');
  assert.equal(module.ASSIGNMENT_QUESTION_REVIEWS_COLLECTION, 'assignmentQuestionReviews');
  assert.equal(typeof module.assignmentQuestionReviewDocId, 'function');
  assert.equal(typeof module.loadAssignmentTeacherReviewContext, 'function');
  assert.equal(typeof module.saveAssignmentTeacherReviewContext, 'function');
  assert.match(module.assignmentQuestionReviewDocId('teacher/uid', 'assignment/id'), /%2F/,
    'review document ids must not turn assignment ids or owner ids into Firestore path segments');
});

test('Firestore rules keep library teacher notes out of student-readable assignment documents', () => {
  assert.match(rules, /match \/assignmentQuestionReviews\/\{reviewId\}/);
  assert.match(rules, /ownerUid/);
  assert.match(rules, /request\.auth\.uid/);
  assert.match(rules, /teacher\(\)/);
});

const denied = () => Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
const stored = (data) => ({ exists: () => data !== undefined, data: () => data });

test('a first review: the refused read counts as none yet only when the teacher\'s own list is empty', async () => {
  const { readReviewOrNone } = await import('../../src/platform/preflight/assignmentQuestionReviewStore.js');
  const refused = async () => { throw denied(); };
  assert.equal(await readReviewOrNone({ readOne: refused, listOwn: async () => ({ empty: true }) }), null);
  await assert.rejects(readReviewOrNone({ readOne: refused, listOwn: async () => ({ empty: false }) }), { code: 'permission-denied' },
    'notes that exist but could not be read are an error, never an empty review a save would write over');
  await assert.rejects(readReviewOrNone({ readOne: refused, listOwn: refused }), { code: 'permission-denied' });
});

test('a review that can be read is read as before, and any other failure stays a failure', async () => {
  const { readReviewOrNone } = await import('../../src/platform/preflight/assignmentQuestionReviewStore.js');
  const listOwn = async () => { throw new Error('the list must not be asked'); };
  assert.deepEqual(await readReviewOrNone({ readOne: async () => stored({ ownerUid: 'u' }), listOwn }), { ownerUid: 'u' });
  assert.equal(await readReviewOrNone({ readOne: async () => stored(undefined), listOwn }), null);
  await assert.rejects(readReviewOrNone({ readOne: async () => { throw Object.assign(new Error('offline'), { code: 'unavailable' }); }, listOwn }), { code: 'unavailable' });
});
