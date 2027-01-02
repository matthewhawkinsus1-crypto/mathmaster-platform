// THE TWO ALARMS ON THE AI'S INSTRUCTIONS (slice A2 of docs/plans/2026-12-22-built-in-ai-design.md).
//
//   Stale:    a name in the instructions that the product no longer uses.
//   Missing:  something the product has that the instructions never mention.
//
// Nobody has to remember to look. Everything here is read from the code: the compiler's own list of names and carried
// fields, the tool registry, the activity roles, the calculator rule. Today's gaps are written down, with a reason, in
// fixtures/authoringSheetGaps.mjs, and the comparison is exact both ways. It does not ask for question types or tools to be
// NAMED to the AI (aiAuthoringTextCurrency.test.mjs forbids that): it asks whether some action leads to them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

import { buildAuthoringContract } from '../../src/platform/contract/authoringContract.js';
import { AUTHORING_INTENT_V5_ACTIONS } from '../../src/platform/contract/authoringIntentV5.js';
import { ACTIVITY_ROLES } from '../../functions/shared/activityPolicies.mjs';
import { NO_CALCULATOR_COURSES } from '../../functions/shared/courseCalculatorRule.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import {
  ACTIONS_NOT_LISTED, ACTIONS_ONLY_LISTED, COURSES_NOT_TOLD_NO_CALCULATOR, FIELDS_NOT_NAMED, NAMES_NOT_IN_THE_PRODUCT, ROLES_NOT_LISTED, TOOLS_NOT_REACHED,
} from './fixtures/authoringSheetGaps.mjs';

const COURSES = ['algebra1', 'algebra2', 'grade6', 'grade7', 'grade8'];
const SHEETS = Object.fromEntries(COURSES.map((courseId) => [courseId, buildAuthoringContract({ courseId })]));
const SHEET = Object.values(SHEETS).join('\n');
/** The instructions as they are without the cards (AUTHORING_CARDS off). */
const SHEET_WITHOUT_CARDS = COURSES.map((courseId) => buildAuthoringContract({ courseId, cards: false })).join('\n');
/** Each course's own list of actions: the line under its heading. */
const listsIn = (sheet) => sheet.split('\n## Common studentActions\n').slice(1).map((rest) => rest.split('\n')[0]);
const namesIn = (sheet) => sorted(listsIn(sheet).flatMap((list) => list.split(', ')));

const CONTRACT_DIR = 'src/platform/contract/';
const code = (file) => executableSource(readFileSync(file, 'utf8'));
const filesUnder = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = `${dir}/${entry.name}`;
  return entry.isDirectory() ? filesUnder(path) : (/\.(?:mjs|jsx?)$/.test(entry.name) ? [path] : []);
});
const COMPILER = `${code(`${CONTRACT_DIR}authoringIntentV5Core.js`)}\n${code(`${CONTRACT_DIR}authoringIntentV5.js`)}`;
/** The product's code without its comments, and without the sentences being checked. */
const PRODUCT = ['src', 'functions/shared'].flatMap(filesUnder).filter((file) => !/contract\/authoring(?:Contract|Cards)\.js$/.test(file)).map(code).join('\n');
const PRODUCT_WORDS = new Set(PRODUCT.match(/[A-Za-z_$][\w$]*/g));

const quoted = (text) => [...text.matchAll(/'([A-Za-z]\w*)'/g)].map((match) => match[1]);
const between = (text, start, end) => {
  const from = text.indexOf(start);
  assert.ok(from >= 0, `the compiler still has "${start.slice(0, 50)}": this test reads its list from there`);
  return text.slice(from, text.indexOf(end, from));
};
const sorted = (list) => [...new Set(list)].sort();
const allOf = ({ TO_SAY, NOT_FOR_AI }) => sorted([...TO_SAY, ...Object.keys(NOT_FOR_AI)]);
const named = (word, text = SHEET) => new RegExp(`\\b${word}\\b`).test(text);
const GAPS = 'tests/platform/fixtures/authoringSheetGaps.mjs';
/** The gaps found are the gaps written down: no new one, and none left behind once it is closed. */
const assertGaps = (found, written, what) => {
  const actual = sorted(found);
  const known = sorted(written);
  assert.deepEqual(actual.filter((entry) => !known.includes(entry)), [], `${what}. Say it in authoringContract.js, or write it down in ${GAPS} with the reason`);
  assert.deepEqual(known.filter((entry) => !actual.includes(entry)), [], `closed: take these out of ${GAPS}`);
};

test('stale: every field and value the instructions name is read somewhere in the product', () => {
  const names = sorted([...SHEET.matchAll(/`([A-Za-z][\w.]*)`/g), ...SHEET.matchAll(/"([A-Za-z]\w*)"\s*:/g)].map((match) => match[1]));
  assert.ok(names.length > 200, `${names.length} names found: the instructions still mark them the same way`);
  assert.deepEqual(names.filter((name) => !(name.includes('.') ? PRODUCT.includes(name) : PRODUCT_WORDS.has(name))), []);
});

test('stale: every thing the instructions call by a capitalised name is called that in the product', () => {
  const names = sorted([...SHEET.matchAll(/\b[A-Z][a-z]+(?: [A-Z][a-z]+)+\b/g)].map(([name]) => name.replace(/^(?:In|For|If|The) /, '')).filter((name) => name.includes(' ')));
  assert.ok(names.length > 20 && names.includes('Matrix Lab'), 'the names are found');
  assertGaps(names.filter((name) => !PRODUCT.includes(name)), allOf(NAMES_NOT_IN_THE_PRODUCT), 'The instructions use a name that is nowhere in the product');
});

test('missing: every action the compiler takes is in the list the AI is given, and every action in the list is one it takes', () => {
  const taken = quoted(between(COMPILER, 'const ACTION_ALIASES = Object.freeze({', '});').replace(/^\s*'?\w+'?:/gm, ''));
  assert.ok(taken.includes('solveEquation') && taken.length > 90, 'the compiler\'s names are found');
  assertGaps(taken.filter((action) => !namesIn(SHEET).includes(action)), Object.keys(ACTIONS_NOT_LISTED.NOT_FOR_AI), 'The compiler takes an action the AI is never told of');
  assertGaps(taken.filter((action) => !AUTHORING_INTENT_V5_ACTIONS.includes(action)), allOf(ACTIONS_NOT_LISTED), 'Without the cards, the compiler takes an action the AI is never told of');
  const compiler = COMPILER.replace(between(COMPILER, 'export const AUTHORING_INTENT_V5_ACTIONS', ']);'), '');
  assert.deepEqual(sorted([...AUTHORING_INTENT_V5_ACTIONS, ...namesIn(SHEET)]).filter((action) => !named(action, compiler)), [], 'listed, and the compiler does not know it');
});

test('missing: every action the AI may name is shown with its fields or an example, not only listed', () => {
  const onlyListed = (sheet) => {
    const lists = listsIn(sheet);
    assert.equal(lists.length, COURSES.length, 'one list in each course\'s instructions');
    assert.ok(lists.every((list) => list.split(', ').length > 30), 'and it is the list');
    const rest = sheet.split('\n').filter((line) => !lists.includes(line)).join('\n');
    return sorted([...AUTHORING_INTENT_V5_ACTIONS, ...namesIn(sheet)]).filter((action) => !named(action, rest));
  };
  assert.deepEqual(onlyListed(SHEET), [], 'with the cards, as shipped, every action is explained');
  assertGaps(onlyListed(SHEET_WITHOUT_CARDS), ACTIONS_ONLY_LISTED, 'The AI is told an action\'s name and nothing else, so it guesses the fields');
});

test('missing: every question field the compiler carries to a student is named', () => {
  const carried = quoted(between(COMPILER, "['example','scaffold','prompt'", ']'));
  assert.ok(carried.includes('misconceptions') && carried.length > 35, 'the carried fields are found');
  assertGaps(carried.filter((field) => !named(field)), allOf(FIELDS_NOT_NAMED), 'A field that reaches students is never named to the AI');
});

test('missing: every tool a student can meet is one some action leads to', () => {
  const tools = [...code('src/tools/toolRegistry.js').matchAll(/^\s+(\w+): \(\) => import\(/gm)].map((match) => match[1]);
  assert.ok(tools.includes('matrixLab') && tools.length > 25, `${tools.length} tools found in the registry`);
  const used = new Set(quoted(COMPILER));
  assertGaps(tools.filter((tool) => !used.has(tool)), allOf(TOOLS_NOT_REACHED), 'The compiler never builds a question with this tool');
});

test('missing: every section role is in the "Valid roles" sentence, and a course with no calculator is told so', () => {
  const sentence = SHEETS.algebra1.split('\n').find((line) => line.startsWith('- Valid roles:'));
  assert.ok(sentence, 'the sentence is there');
  assertGaps(Object.values(ACTIVITY_ROLES).filter((role) => !named(role, sentence)), ROLES_NOT_LISTED, 'A section role the AI is told is not valid');
  assertGaps(NO_CALCULATOR_COURSES.filter((course) => !/\bno calculator\b/i.test(SHEETS[course])), COURSES_NOT_TOLD_NO_CALCULATOR, 'The AI is not told that this course has no calculator');
});

test('every gap left on purpose has a reason a person can read', () => {
  const reasons = [ACTIONS_NOT_LISTED, FIELDS_NOT_NAMED, TOOLS_NOT_REACHED, NAMES_NOT_IN_THE_PRODUCT].flatMap(({ NOT_FOR_AI }) => Object.values(NOT_FOR_AI));
  assert.deepEqual(reasons.filter((reason) => !/^[A-Z].{15,}\.$/.test(reason)), []);
});
