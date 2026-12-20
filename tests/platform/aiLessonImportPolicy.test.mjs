// CREATE FROM MY LESSON, FIRST SLICE: the rules that are data (functions/shared/aiLessonImportPolicy.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_MONTHLY_BUDGET_MICROS, LESSON_DRAFT_LIMITS, LESSON_IMPORT_LIMITS, LessonImportInputError, importExpiryMs, importObjectPath, isImportId, monthDocId, normalizeStartImportInput, signedUploadOptions,
} from '../../functions/shared/aiLessonImportPolicy.mjs';

const GOOD = { course: 'algebra1', kind: 'classwork', contentType: 'application/pdf', sizeBytes: 2048, fileName: 'Unit 3.pdf', note: ' keep the 3 word problems ' };
const refusal = (data) => { try { normalizeStartImportInput(data); } catch (error) { return error; } return null; };

test('a good request is accepted and cut to what the server keeps; nothing else the browser sent is kept', () => {
  assert.deepEqual(normalizeStartImportInput({ ...GOOD, district: 'someone-else', teacherUid: 'x', path: 'elsewhere/lesson.pdf' }), {
    course: 'algebra1', kind: 'classwork', contentType: 'application/pdf', sizeBytes: 2048, fileName: 'Unit 3.pdf', note: 'keep the 3 word problems',
  });
});

test('every way a request can be wrong is refused as invalid-argument, in plain words', () => {
  const bad = [
    [{ ...GOOD, course: 'astrology' }, /course/], [{ ...GOOD, kind: undefined }, /kind/], [{ ...GOOD, contentType: 'application/zip' }, /PDF/],
    [{ ...GOOD, contentType: 'APPLICATION/PDF ' }, null], [{ ...GOOD, sizeBytes: 0 }, /empty/], [{ ...GOOD, sizeBytes: 1.5 }, /empty/],
    [{ ...GOOD, sizeBytes: LESSON_IMPORT_LIMITS.maxFileBytes + 1 }, /larger than 10 MB/], [{ ...GOOD, fileName: 'lesson.docx' }, /PDF with a name/],
    [{ ...GOOD, fileName: 'x'.repeat(201) + '.pdf' }, /PDF with a name/], [{ ...GOOD, note: 'n'.repeat(501) }, /500/], [null, /course/], ['text', /course/],
  ];
  for (const [data, pattern] of bad) {
    const error = refusal(data);
    if (pattern === null) { assert.equal(error, null, 'the type is read case-insensitively'); continue; }
    assert.ok(error instanceof LessonImportInputError, JSON.stringify(data));
    assert.equal(error.code, 'invalid-argument');
    assert.match(error.message, pattern);
  }
  assert.equal(refusal({ ...GOOD, sizeBytes: LESSON_IMPORT_LIMITS.maxFileBytes }), null, 'exactly the limit is allowed');
  assert.equal(refusal({ ...GOOD, note: undefined }), null, 'the note is optional');
});

test('the one object an import lives at is under the district and the import id, and nothing the browser names reaches it', () => {
  const id = 'abcdefghij0123456789';
  assert.equal(isImportId(id), true);
  for (const wrong of ['', 'short', `${id}x`, '../../../etc/passwd0000', 'abcdefghij012345678/', null, 12]) assert.equal(isImportId(wrong), false, String(wrong));
  assert.equal(importObjectPath('tx-desoto', id), `lessonImports/tx-desoto/${id}/lesson.pdf`);
  assert.throws(() => importObjectPath('../x', id));
  assert.throws(() => importObjectPath('tx-desoto', '../../x'));
  assert.throws(() => importObjectPath('', id));
});

test('a teacher holds at most five open imports, and drafts at most twenty a week, as numbers', () => {
  assert.equal(LESSON_IMPORT_LIMITS.maxOpenImportsPerTeacher, 5);
  assert.equal(LESSON_DRAFT_LIMITS.maxDraftsPerTeacherPerWeek, 20);
  assert.equal(LESSON_DRAFT_LIMITS.maxRepairRounds, 2);
  assert.equal(LESSON_IMPORT_LIMITS.maxPages, 10);
});

test('the time a draft may take fits inside the function, and a claim is stale only after the function must have ended', () => {
  const rounds = 1 + LESSON_DRAFT_LIMITS.maxRepairRounds;
  assert.ok(rounds * LESSON_DRAFT_LIMITS.providerTimeoutMs < LESSON_DRAFT_LIMITS.functionTimeoutSeconds * 1000, 'a first request and two repair rounds, each cut off at the provider limit, end before the function does');
  assert.ok(LESSON_DRAFT_LIMITS.functionTimeoutSeconds * 1000 < LESSON_DRAFT_LIMITS.claimStaleMs, 'a claim is taken again only when its process cannot still be running');
});

test('the signed upload is one PUT, the type fixed, the size bounded by the signature, and good for ten minutes', () => {
  const now = Date.parse('2026-12-19T12:00:00Z');
  assert.deepEqual(signedUploadOptions({ nowMs: now }), {
    version: 'v4', action: 'write', expires: now + 10 * 60 * 1000, contentType: 'application/pdf', extensionHeaders: { 'x-goog-content-length-range': '0,10485760' },
  });
  assert.equal(LESSON_IMPORT_LIMITS.signedUrlMs, 600000);
});

test('an import is kept 30 days; a month is the UTC calendar month; the default budget is a whole number of micro-dollars', () => {
  const now = Date.parse('2026-12-31T23:59:59Z');
  assert.equal(importExpiryMs(now) - now, 30 * 24 * 60 * 60 * 1000);
  assert.equal(monthDocId('tx-desoto', now), 'tx-desoto_2026-12');
  assert.equal(monthDocId('tx-desoto', now + 2000), 'tx-desoto_2027-01');
  assert.ok(Number.isSafeInteger(DEFAULT_MONTHLY_BUDGET_MICROS) && DEFAULT_MONTHLY_BUDGET_MICROS > 0);
});
