import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { promptWords } from '../../src/platform/teacher/promptWords.js';
import { LIVE_ACTIVITY, describeLiveStudent } from '../../src/livePresence.js';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';

test('a prompt reads as words and signs, not as code', () => {
  assert.equal(promptWords('Isaiah says $\\sqrt{20} = 10$. Is he right?'), 'Isaiah says √20 = 10. Is he right?');
  assert.equal(promptWords('Solve $x + 3 \\le 7$.'), 'Solve x + 3 ≤ 7.');
  assert.equal(promptWords('Cost is \\$5 each.').includes('5 each'), true);
  assert.equal(promptWords(null), '');
});

test('a fraction keeps its meaning on one line', () => {
  assert.equal(promptWords('$\\frac{x + 1}{2} = 4$'), '(x + 1)/2 = 4');
  assert.equal(promptWords('$\\frac{1}{2}x = 4$'), '(1/2)x = 4');
  assert.equal(promptWords('$\\frac{3}{4}$ of a mile'), '3/4 of a mile');
  assert.equal(promptWords('$y = \\frac{1}{2x}$'), 'y = 1/(2x)');
});

test('a prompt cut in the middle of a formula drops the half formula', () => {
  const sent = 'Isaiah says a very long thing about a very long day before he writes $\\sqrt{20} = 10$'.slice(0, 80);
  assert.equal(promptWords(sent, { limit: 80 }), 'Isaiah says a very long thing about a very long day before he writes…');
  assert.equal(promptWords('Short.', { limit: 80 }), 'Short.');
});

test('an amount of money is not half a formula', () => {
  const each = 'Diego and Isabella each have $40 left. Diego still saves';
  assert.equal(promptWords(each), each);
  assert.equal(promptWords(`${each} for a week, and Isabella does too, every day.`.slice(0, 80), { limit: 80 }), `${each} for a week, and Isabella`.slice(0, 80).trim() + '…');
  assert.equal(promptWords('A ticket is $1,200.50 today.'), 'A ticket is $1,200.50 today.');
  assert.equal(promptWords('It costs $40. Solve $x + 1 = 3$ now.'), 'It costs $40. Solve x + 1 = 3 now.');
  assert.equal(promptWords('It costs $40. Solve $3x + 1'), 'It costs $40. Solve');
});

test('a fraction that holds a root or a power is still a fraction', () => {
  assert.equal(promptWords('$\\frac{\\sqrt{2x^2}}{3}$'), '(√(2x²))/3');
  assert.equal(promptWords('Find $\\frac{x^{2}}{4}$.'), 'Find (x²)/4.');
  assert.equal(promptWords('Find $\\sqrt[3]{8}$ now.'), 'Find … now.');
});

test('a tile names one question one way: by its place in its section', () => {
  const live = { questionIndex: 3, sectionQuestionIndex: 0 };
  const said = (flags, activityState) => describeLiveStudent({ isOnline: true, idleMs: 0, flags, counts: {}, live, activityState });
  assert.equal(said([], LIVE_ACTIVITY.WORKING), 'Working · Q1');
  assert.equal(said([], LIVE_ACTIVITY.RECENT), 'Recently active · Q1');
  assert.equal(said([], LIVE_ACTIVITY.VIEWING), 'Viewing · Q1');
  assert.equal(said(['stuck'], LIVE_ACTIVITY.WORKING), 'Stuck on Q1');
  // An older device that sends no place in the section.
  assert.equal(describeLiveStudent({ isOnline: true, idleMs: 0, flags: [], counts: {}, live: { questionIndex: 3 }, activityState: LIVE_ACTIVITY.WORKING }), 'Working · Q4');
});

test('the live view and the inspector draw no raw prompt', () => {
  const read = (file) => readFileSync(new URL(`../../src/components/teacher/${file}`, import.meta.url), 'utf8');
  const live = read('LiveClassMonitor.jsx');
  assert.match(live, /<PromptLine live=\{live\} \/>/);
  assert.match(live, /<PromptLine question=\{currentQuestion\} \/>/);
  assert.doesNotMatch(live, /\{live\.questionLabel \|\||'¶'/);
  assert.match(read('StudentResponseInspector.jsx'), /<MathText>\{model\.question\.prompt\}<\/MathText>/);
});

test('a line without words of its own says the lesson, or that it is a question', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const PromptLine = (await loader.ssrLoadModule('/src/components/teacher/PromptLine.jsx')).default;
  const label = 'Isaiah says $\\sqrt{20} = 10$.';
  assert.equal(PromptLine({ live: { questionLabel: label, assignmentTitle: 'Lesson 3' } }), 'Isaiah says √20 = 10.');
  assert.equal(PromptLine({ live: { questionLabel: '', assignmentTitle: 'Lesson 3' } }), 'Lesson 3');
  assert.equal(PromptLine({ live: {} }), 'Working');
  assert.match(PromptLine({ live: { questionLabel: 'a'.repeat(80) } }), /…$/, 'the device sends 80 characters: a line that long was cut');
  assert.equal(PromptLine({ question: { prompt: label } }), 'Isaiah says √20 = 10.');
  assert.equal(PromptLine({ question: { question: 'Older field' } }), 'Older field');
  assert.equal(PromptLine({ question: null }), 'Current classwork question');
});
