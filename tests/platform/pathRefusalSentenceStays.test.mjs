// My Math Path's sentence about a refused mastery read stays on the page until
// a read is answered (src/components/student/MyMathPathApp.jsx), and the
// browser driver holds it to that (tests/browser/teacherWorkflow/noDatabaseTextJourneys.mjs).
//
// Each re-read used to clear the sentence at its start and set it again at its
// end: the alert left the page for as long as the read took. In CI that was
// 25 ms, and the driver read the page inside it 1 run in 14.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (relative) => readFileSync(new URL(`../../${relative}`, import.meta.url), 'utf8');
const app = read('src/components/student/MyMathPathApp.jsx');
const driver = read('tests/browser/teacherWorkflow/noDatabaseTextJourneys.mjs');
const loadState = app.slice(app.indexOf('const loadState = useCallback(async () => {'), app.indexOf('}, [studentId, assignments, readOnly]);'));

test('a re-read does not begin by taking the sentence away', () => {
  assert.ok(loadState.length > 500, 'loadState found');
  const beforeTheRead = loadState.slice(0, loadState.indexOf('await Promise.allSettled(['));
  assert.doesNotMatch(beforeTheRead, /setError\(/);
  assert.match(beforeTheRead, /setLoading\(true\);/);
});

test('the sentence is cleared when the mastery read is answered, and set in its own words when it is refused', () => {
  assert.match(loadState, /if \(masteryResult\.status === 'fulfilled'\) \{ setMasteryData\(masteryResult\.value\); setError\(null\); \}\n\s+else \{/);
  assert.match(loadState, /setError\(studentErrorSentence\(masteryResult\.reason, \(globalThis\.__QUERIES_ASK_BY_DISTRICT__ && !readOnly && STUDENT_WORK_LOAD_FAILED\) \|\| 'Mastery data is unavailable\.'\)\);/);
  assert.equal((loadState.match(/setError\(/g) || []).length, 2);
  assert.equal((app.match(/setError\(/g) || []).length, 2, 'nowhere else sets or clears it');
  // The database's own words still go to the console, not the page.
  assert.match(loadState, /console\.error\('Could not load the mastery state:', masteryResult\.reason\);/);
});

test('the driver watches from before the page loads, and fails on any moment without the sentence', () => {
  assert.match(driver, /await refuse\(page\);\n {2}await page\.addInitScript\(watchTheSentence, SENTENCE\[who\]\);/);
  assert.match(driver, /const SENTENCE = \{\n {2}teacher: 'Mastery data is unavailable\.',\n {2}student: QUERIES_ASK_BY_DISTRICT \? STUDENT_WORK_LOAD_FAILED : 'Mastery data is unavailable\.',\n\};/);
  assert.match(driver, /if \(there && !now\) window\.__sentence\.left\.push\(/);
  assert.match(driver, /check\(seen\.firstReads !== null && seen\.left\.length === 0, `\$\{who\}: the sentence never leaves the page once shown`/);
  assert.match(driver, /for \(const who of \['teacher', 'student'\]\)/);
});

test('the watch is not empty: a read after the sentence shows takes real time, and the student\'s page must make one', () => {
  assert.match(driver, /const READ_TAKES_MS = 150;/);
  assert.match(driver, /if \(window\.__sentence && window\.__sentence\.firstReads !== null\) await new Promise\(\(answered\) => \{ setTimeout\(answered, \$\{READ_TAKES_MS\}\); \}\);/);
  assert.match(driver, /if \(who === 'student'\) check\(reads > seen\.firstReads, /);
  assert.match(driver, /Date\.now\(\) - quietSince < 1500/);
});

test('what the driver checked before, it still checks', () => {
  assert.match(driver, /check\(!\/evaluation error\|@ L\\d\/\.test\(words\), `\$\{who\}: no database text`/);
  assert.match(driver, /check\(words\.includes\(SENTENCE\[who\]\), `\$\{who\}: the screen's own sentence is there`\);/);
  assert.match(driver, /page\.on\('pageerror', \(error\) => failures\.push\(/);
  assert.match(driver, /if \(failures\.length\) \{ console\.log\(`\\n\$\{failures\.length\} finding\(s\)`\); process\.exit\(1\); \}/);
});
