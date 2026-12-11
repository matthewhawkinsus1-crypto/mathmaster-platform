// The long game (#733/#734) together with the Late Pass step (#711) and
// "With your passes" (#732): the long game rides on EVERY answer
// getMyTeamsGrades gives (a what-if, the plain card, the card with steps and
// passes, the card when a step fails), "View as student" forwards both the
// Late Pass step and the report card, and the Outlook's long-game columns
// wrap the rows that carry "With passes".
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { executableSource } from './helpers/sourceContract.mjs';
import { topLevelDeclaration } from './helpers/functionsBackendSource.mjs';

const read = (file) => executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
const region = (source, from, to) => {
  const start = source.indexOf(from);
  assert.ok(start >= 0, `${from} is in the file`);
  const end = to ? source.indexOf(to, start + from.length) : source.length;
  return source.slice(start, end < 0 ? source.length : end);
};

test('getMyTeamsGrades: every answer with a class carries the long game, the Late Pass and "With your passes" paths too', () => {
  const body = region(read('functions/lib/myTeamsGrades.js'), 'async function getMyTeamsGrades', '\n}\n');
  const returns = [...body.matchAll(/\breturn ([^;]+);/g)].map((match) => match[1]);
  // The two answers with no class (not in the class; nothing to show) carry nothing.
  const classless = returns.filter((value) => /^\{ (notInClass|classes: \[\])/.test(value));
  assert.equal(classless.length, 2, returns.join('\n'));
  const withClass = returns.filter((value) => !classless.includes(value));
  assert.ok(withClass.length >= 4, `a what-if, the plain card, the card with steps, the card when a step fails: ${withClass.length}`);
  for (const value of withClass) assert.match(value, /^withLongGame\(.*plan\.longGame\)$/s, value);
  // The step's own answer is the one wrapped: steps and passes keep the long game.
  assert.match(body, /return withLongGame\(\{ \.\.\.answer, classes: \[withSteps\] \}, plan\.longGame\)/);
});

test('View as student forwards both the Late Pass step and the report card', () => {
  const outlook = read('functions/lib/classTeamsOutlook.js');
  const asStudent = region(outlook, 'async function getStudentTeamsGrades', '\n}\n');
  assert.match(asStudent, /reportCardDoc = null, latePassSteps = null \}\)/);
  const call = region(asStudent, 'getMyTeamsGrades({', '});');
  assert.match(call, /\breportCardDoc,/);
  assert.match(call, /\blatePassSteps,/);
  // The callable's whole declaration, wrapped or not (a cut to the next "});" ran on past it once wrapped).
  const callable = topLevelDeclaration(read('functions/gradingFunctions.js'), 'exports.getStudentTeamsGrades');
  assert.match(callable, /reportCardDoc: teamsReportCardDoc/);
  assert.match(callable, /latePassSteps: await myTeamsLatePassSteps\(db\)/);
});

test('the Outlook: passes and the report card both reach it, and the long-game columns wrap the rows with "With passes"', () => {
  const list = region(read('functions/lib/classTeamsOutlook.js'), 'async function getClassTeamsOutlook', '\n}\n');
  assert.match(list, /reportCardDoc = null, passes = null \}\)/);
  assert.match(list, /return withLongGameColumns\(plan\.finish\(caps, \{ passes: decided \}\), /);
  const callable = topLevelDeclaration(read('functions/gradingFunctions.js'), 'exports.getClassTeamsOutlook');
  assert.match(callable, /reportCardDoc: teamsReportCardDoc/);
  assert.match(callable, /passes: await myTeamsClassPasses\(db\)/);
});
