import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { wordsLeftInTheLog } from '../../src/platform/admin/deletionWords.js';

test('after a deletion the administrator is told how many log entries still have the id in them, and nothing when none has', () => {
  assert.equal(wordsLeftInTheLog({ auditTexts: 1 }, 'maria'), ' One entry in the administrators\' log is about something else and still has "maria" in it. It was left alone, because it may be an ordinary word there.');
  assert.match(wordsLeftInTheLog({ auditTexts: 3 }, 'maria'), /^ 3 entries .* still have "maria" in them\./);
  for (const answer of [{ auditTexts: 0 }, {}, null, { auditTexts: 'x' }]) assert.equal(wordsLeftInTheLog(answer, 'maria'), '');
});

test('the deletion\'s own message on the sign-in screen says it', () => {
  const source = fs.readFileSync(new URL('../../src/SignInAccess.jsx', import.meta.url), 'utf8');
  assert.match(source, /were permanently deleted\.\$\{wordsLeftInTheLog\(deleted, studentId\)\}/);
});
