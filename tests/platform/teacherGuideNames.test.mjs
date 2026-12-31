// A GUIDE CANNOT GO STALE WITHOUT THIS TURNING RED
// (docs/plans/2026-12-22-built-in-ai-design.md, B2).
//
// The guides never write a button's name: they write a token, and the words
// come from guideNames.js or, for places and screens, from the teacher view's
// own list. Here every one of those names is looked for in the code that draws
// it. Rename a button and forget the guides, and the first test names the
// button, the file and the guides that say it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { GUIDES } from '../../src/platform/teacher/guides/guides.js';
import { GUIDE_NAMES } from '../../src/platform/teacher/guides/guideNames.js';
import { guideName, guidePieces, guideTokens, guideWords } from '../../src/platform/teacher/guides/guideText.js';
import { ALL_TEACHER_PLACES } from '../../src/platform/teacher/nextView/teacherPlaces.js';
import { drawsWords } from './helpers/wordsOnScreen.mjs';

const root = new URL('../../', import.meta.url);
const raw = (file) => readFileSync(new URL(file, root), 'utf8');
const textsOf = (guide) => [
  guide.needs, guide.after, guide.usual, guide.notDriven || '',
  ...guide.steps.flatMap((step) => [step.text, step.shows]),
  ...guide.wrong.flatMap((entry) => [entry.see, entry.fix]),
];
const saidBy = (token) => GUIDES.filter((guide) => textsOf(guide).some((text) => guideTokens(text).includes(token))).map((guide) => guide.id);

test('every name a guide says is on the screen it says, in the code of today', () => {
  const sources = new Map();
  const missing = Object.entries(GUIDE_NAMES).flatMap(([token, entry]) => {
    if (!existsSync(new URL(entry.in, root))) return [`{${token}}: ${entry.in} no longer exists (said by ${saidBy(token).join(', ')})`];
    if (!sources.has(entry.in)) sources.set(entry.in, raw(entry.in));
    return drawsWords(sources.get(entry.in), entry.in, entry) ? []
      : [`{${token}}: no ${entry.on} says "${entry.code}" in ${entry.in} (said by ${saidBy(token).join(', ')})`];
  });
  assert.deepEqual(missing, [], 'a button, box or heading was renamed or removed. Correct its line in src/platform/teacher/guides/guideNames.js, or the guide if it is gone, then walk the guide: node tests/browser/teacherGuides/walk.mjs');
});

test('every token in every guide has words, and every name in the list is said by a guide', () => {
  GUIDES.forEach((guide) => textsOf(guide).forEach((text) => {
    guideTokens(text).forEach((token) => assert.ok(guideName(token), `${guide.id}: {${token}}`));
    assert.doesNotMatch(guideWords(text), /[{}]/, `${guide.id}: a token is misspelt in "${text}"`);
  }));
  assert.deepEqual(Object.keys(GUIDE_NAMES).filter((token) => !saidBy(token).length), [], 'a name no guide says is not kept');
});

test('a guide never types a name out: the words of a control are always a token', () => {
  const names = Object.values(GUIDE_NAMES).filter((entry) => entry.on === 'control' && entry.words.split(' ').length > 1).map((entry) => entry.words);
  const typed = GUIDES.flatMap((guide) => textsOf(guide).flatMap((text) => {
    const plain = guidePieces(text).filter((piece) => !piece.name).map((piece) => piece.text).join('|');
    return names.filter((words) => plain.includes(words)).map((words) => `${guide.id}: "${words}"`);
  }));
  // Prose that happens to be a control's words, not an instruction to press it.
  assert.deepEqual(typed.filter((entry) => !['build-lesson: "Create and Assign"'].includes(entry)), []);
});

test('a place or a screen is read live: the guide says whatever the teacher view calls it', () => {
  ALL_TEACHER_PLACES.forEach((place) => assert.ok(guideName(`place.${place.id}`)));
  assert.equal(guideName('screen.access'), ALL_TEACHER_PLACES.flatMap((place) => place.tabs).find((entry) => entry.key === 'access').label);
  assert.throws(() => guideName('screen.gone'), /no name of a button, box or screen/);
  assert.throws(() => guideName('dol.gone'), /no name of a button, box or screen/);
});

test('the check reads code, not text: a renamed button, a comment and a heading do not pass for a button', () => {
  const entry = { code: 'Reset PIN', on: 'control' };
  const says = (source) => drawsWords(source, 'x.jsx', entry);
  assert.equal(says("const A = () => <button>{busy ? 'Resetting…' : 'Reset PIN'}</button>;"), true);
  assert.equal(says('const A = () => <button> 🔑 Reset PIN </button>;'), true);
  assert.equal(says("const rows = [{ id: 'reset', label: 'Reset PIN' }];"), true);
  assert.equal(says("const A = () => <button>{busy ? 'Resetting…' : 'Clear PIN'}</button>;"), false, 'renamed');
  assert.equal(says('// Reset PIN\nconst A = () => <button>Clear PIN</button>;'), false, 'only a comment says it');
  assert.equal(says('const A = () => <h3>Reset PIN</h3>;'), false, 'a heading is not a button');
  assert.equal(says('const A = () => <button title="Reset PIN">Clear</button>;'), false, 'a tooltip is not what the button says');
  assert.equal(says("import x from 'Reset PIN';"), false);
});
