// region() (tests/platform/helpers/sourceContract.mjs) NEVER HANDS BACK MORE
// THAN THE STATEMENT IT STARTS IN, IN BACKEND CODE. A closing marker such as
// "\n});" that a reshaped function no longer ends with (the district request
// wrapper closes it "}));") was otherwise found in some later function, and the
// piece silently held that function too: the assertion passed while the code
// it named could lose what it checked (the audit of text-pinned tests,
// docs/plans/2026-12-10-text-pinned-tests-audit.md on the rostering-designs
// lane). The guard refuses such a piece, loudly, naming the declaration.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { enclosingDeclaration, region } from './helpers/sourceContract.mjs';
import { functionsBackendSourceAsWritten, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';

const BACKEND = [
  'const { onCall } = require("firebase-functions/v2/https");',
  '',
  'exports.save = onCall(withCallerDistrict("save", async (request) => {',
  '  const css = `',
  '.not-a-statement { color: red; }',
  '.another { x: 1; }',
  '`;',
  '  return { css, note: "it\'s (fine), really" }; // a ) in a comment',
  '}));',
  '',
  '// a comment between two statements',
  'async function helper(db) {',
  '  await db.commit();',
  '}',
  '',
  'exports.load = onCall(async (request) => {',
  '  await helper(request.db);',
  '});',
  '',
].join('\n');

test('a piece of backend code may end anywhere inside its statement, or at the next one', () => {
  assert.equal(region(BACKEND, 'exports.save = onCall(', '\n}));', 'save'), BACKEND.slice(BACKEND.indexOf('exports.save'), BACKEND.indexOf('\n}));')));
  // Up to the next statement, the comments between included.
  assert.match(region(BACKEND, 'exports.save = onCall(', 'async function helper(', 'save'), /\/\/ a comment between two statements\n$/);
  // Inside the statement: a template literal's own lines are not statements.
  assert.equal(region(BACKEND, '.not-a-statement', '.another', 'inner'), '.not-a-statement { color: red; }\n');
  assert.equal(region(BACKEND, 'await helper(', ');', 'call'), 'await helper(request.db');
  // A statement that is the last one may run to the end of the text.
  assert.match(region(BACKEND, 'exports.load = onCall(', null, 'load'), /^exports\.load[\s\S]*\}\);\n$/);
});

test('a piece of backend code that runs past its statement is refused, naming it', () => {
  // The shape the wrapper broke: "\n});" no longer ends save, and is found at the end of load.
  assert.throws(() => region(BACKEND, 'exports.save = onCall(', '\n});', 'save'), (error) => {
    assert.match(error.message, /save runs past the end of the declaration it starts in \("exports\.save = onCall/);
    assert.match(error.message, /into "async function helper\(db\) \{"/);
    assert.match(error.message, /topLevelDeclaration or functionsDeclaration/);
    return true;
  });
  // A cut from inside a function to a marker only a later one holds.
  assert.throws(() => region(BACKEND, 'const css', 'await db.commit()', 'inner'), /inner runs past the end of the declaration it starts in/);
  // To the end of the text, from a statement that is not the last.
  assert.throws(() => region(BACKEND, 'exports.save = onCall(', null, 'rest'), /rest runs past the end/);
  // The older rules hold as they did.
  assert.throws(() => region(BACKEND, 'exports.missing', '\n});', 'missing'), /could not find the start of missing/);
  assert.throws(() => region(BACKEND, 'exports.load', 'no such end', 'load'), /could not find the end of load/);
});

test('the guard is for backend code: a screen, a document or text the parser cannot read keeps the older rule', () => {
  const screen = 'export function A() {\n  return 1;\n}\n\nexport function B() {\n  return 2;\n}\n';
  assert.match(region(screen, 'export function A', 'return 2', 'screen'), /^export function A[\s\S]*export function B/);
  assert.equal(region('# Title\n\nSome text\n\nMore', 'Some', 'More'), 'Some text\n\n');
  const unreadable = 'exports.a = onCall(async (request) => {\n  return 1;\n});\nthis is ( not javascript\nexports.b = onCall(x);\n';
  assert.match(region(unreadable, 'exports.a', 'exports.b', 'unreadable'), /this is \( not javascript/);
});

test('enclosingDeclaration finds the statement a position lies in, and where the next one starts', () => {
  const save = enclosingDeclaration(BACKEND, BACKEND.indexOf('return { css'));
  assert.equal(BACKEND.slice(save.start, save.end), BACKEND.slice(BACKEND.indexOf('exports.save'), BACKEND.indexOf('}));') + 4));
  assert.equal(save.nextStatement, BACKEND.indexOf('async function helper'));
  assert.equal(enclosingDeclaration('not javascript ((', 3), null);
});

test('on the real backend as written (the wrapper in it), the marker cuts the audit found blind are refused', () => {
  const written = functionsBackendSourceAsWritten();
  for (const [name, marker] of [['redeemPracticePass', '\n});'], ['manageAssignmentLifecycle', '\n});\n'], ['expireAskTeacherQuestions', '\n});\n']]) {
    const start = written.indexOf(`exports.${name} = `);
    assert.notEqual(start, -1, name);
    assert.throws(() => region(written, `exports.${name} = `, marker, name), new RegExp(`${name} runs past the end of the declaration`), name);
    // And the declaration is what a test reads instead: the one statement.
    assert.doesNotMatch(topLevelDeclaration(written, `exports.${name}`), /\nexports\./, name);
  }
  // A module read directly, the same.
  const rewards = readFileSync(new URL('../../functions/rewardsFunctions.js', import.meta.url), 'utf8');
  assert.throws(() => region(rewards, 'exports.redeemPracticePass = onCall(', '\n});', 'redeem, read directly'), /redeem, read directly runs past the end/);
});
