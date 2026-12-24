import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// "Submit — your only try" above "Submit Exit ticket Recovery (0/3 saved)", in
// a tab called "Assignment result" (polish walk, row 238). The first one only
// saves: the answer can be changed until the Recovery is submitted.
const runner = readFileSync('src/components/student/SectionRecoveryRunner.jsx', 'utf8');

test('the turned-in Recovery\'s question button saves, and one button submits', () => {
  const [practice, assessment] = runner.split('<PinnedQuestion').slice(1).map((part) => part.slice(0, part.indexOf('/>')));
  assert.match(assessment, /\n\s+submitLabel="Save answer"\n/);
  assert.doesNotMatch(practice, /submitLabel/, 'Practice is marked at each Submit');
  assert.match(runner, /<QuestionEngine[^]*?\n\s+submitLabel=\{submitLabel\}\n/);
  assert.match(runner, /could not save that answer\. Check it and press Save answer again\./);
  assert.match(runner, /`Submit \$\{entry\.label\} \(\$\{answeredCount\}\/\$\{openItems\.length\} saved\)`/);
});

test('the browser tab names the Recovery while one is open', async () => {
  const source = readFileSync('src/components/common/pageChrome.jsx', 'utf8');
  const code = source.slice(source.indexOf('const STUDENT_MODE_TITLES'), source.indexOf('export const useDocumentTitle'));
  const { pageTitleFor } = await import(`data:text/javascript,${encodeURIComponent(code)}`);
  const at = { role: 'student', view: 'assignmentResult' };
  assert.equal(pageTitleFor({ ...at, recoveryOpen: true }), 'Recovery – MathMaster');
  assert.equal(pageTitleFor(at), 'Assignment result – MathMaster');
  assert.match(readFileSync('src/app/shell/useStudentScreenChange.js', 'utf8'), /recoveryOpen: Boolean\(recoverySession\) && recoverySession\.assignmentId === assignmentResultRoute\?\.assignmentId,/);
});
