// THE LATE ANSWERS LIST KEEPS THE TEACHER'S PLACE, AND ITS BUTTONS SAY WHOSE ANSWERS THEY ARE ABOUT.
//
// What happened was written above the list and took the focus there, so each decision, by mouse too, threw a long list back
// to its top. Now it stands where the decided row was, and stays there. And every row's buttons had the same two names and nothing more.
// newTeacherViewParityJourneys.mjs (CI) presses these buttons; Node cannot draw the .jsx, so this holds the wiring.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource } from './helpers/sourceContract.mjs';

const code = executableSource(readFileSync(new URL('../../src/components/teacher/LateAnswersPanel.jsx', import.meta.url), 'utf8'));

test('what happened takes the focus without moving the page', () => {
  assert.match(code, /useEffect\(\(\) => \{ if \(happened\.last\) said\.current\?\.focus\(\{ preventScroll: true \}\); \}, \[happened\]\);/);
  assert.equal(code.match(/said\.current\?\.focus\(/g).length, 1);
});

test('under each row is its own line, in the order the list had, and a row that goes leaves its line', () => {
  const order = code.match(/const order = ([^;]+);/)?.[1];
  const body = code.match(/const withLines = (\(list\) => order\.flatMap\([\s\S]*?\n {2}\}\));/)?.[1];
  assert.ok(order && body, 'the list is not drawn with its lines');
  const draw = (keys, happened) => new Function('list', 'rows', 'happened', 'lineOf', `const order = ${order}; return (${body})(list).filter(Boolean);`)(keys, keys.map((key) => ({ key })), happened, (row, key) => (happened.lines[key] ? `(${happened.lines[key]})` : null));
  assert.deepEqual(draw(['a', 'b', 'c'], { lines: {}, order: [], last: '' }), ['a', 'b', 'c']);
  // Two decided and gone, one that could not be saved and is still there, and one that came since.
  const after = { lines: { a: 'counted', b: 'not saved', c: 'counted' }, order: ['a', 'b', 'c', 'd'], last: 'c' };
  assert.deepEqual(draw(['b', 'd', 'e'], after), ['(counted)', 'b', '(not saved)', '(counted)', 'd', 'e']);
  assert.match(code, /\{withLines\(rows\.map\(/);
});

test('what closes or goes leaves its room, so nothing comes under a still mouse', () => {
  assert.match(code, /const room = \(questionRoom\.current\.get\(key\) \|\| 0\) \+ \(row \? 0 : rowRoom\.current\.get\(key\) \|\| 0\);/);
  assert.match(code, /questionRoom\.current\.set\(asking, question\.current\.offsetHeight\)/);
  assert.match(code, /rowRoom\.current\.set\(row\.key, drawnRows\.current\.get\(row\.key\)\?\.offsetHeight \|\| 0\);/);
  assert.equal(code.match(/minHeight: room[^}]*boxSizing: 'border-box'/g).length, 2);
  // The question is on the line, and the row keeps its own two buttons: "Yes" never takes the place of "Do not count".
  const row = code.slice(code.indexOf('{withLines(rows.map('));
  assert.match(row, />Do not count<\/button>/);
  assert.doesNotMatch(row, /asking === row\.key|Yes, do not count/);
  // Reading the list again after a decision puts no words above it.
  assert.match(code, /state\.status === 'loading' && !happened\.last && <p/);
});

test('another class starts with nothing said, and a decision still being saved for the last one brings nothing back', () => {
  assert.match(code, /const scope = `\$\{wanted\}\|\$\{noClass\}`;/);
  assert.match(code, /useEffect\(\(\) => \{ scopeNow\.current = scope; setHappened\(NOTHING_SAID\); rowRoom\.current\.clear\(\); questionRoom\.current\.clear\(\); \}, \[scope\]\);/);
  assert.match(code, /if \(scopeNow\.current !== scope\) return;[\s\S]{0,140}setHappened\(\{/);
  assert.match(code, /if \(scopeNow\.current === scope\) await load\(\);/);
});

test('the three buttons that decide are read with their student and lesson', () => {
  assert.match(code, /<strong id=\{`late-answers-who-\$\{at\}`\}>\{nameOf\(row\.studentId\)\}/);
  assert.match(code, /<span id=\{`late-answers-what-\$\{at\}`\}> · \{titleOf\(row\)\}/);
  const buttons = code.match(/<button[\s\S]*?<\/button>/g).filter((button) => /ount them'|Do not count<|Yes, do not count/.test(button));
  assert.equal(buttons.length, 3);
  buttons.forEach((button) => assert.match(button, /aria-describedby=\{describedBy\((at|rows\.indexOf\(row\))\)\}/));
  assert.match(code, /const describedBy = \(at\) => `late-answers-who-\$\{at\} late-answers-what-\$\{at\}`;/);
});
