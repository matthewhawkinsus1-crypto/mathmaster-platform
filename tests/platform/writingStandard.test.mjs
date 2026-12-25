import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { WRITING_KIND, WRITING_LIMITS, faultInWords, sentencesOf, wordCount, writingFaults } from '../../scripts/lib/writingStandard.mjs';
import { FIRST_LIST_FILE, LONG_LIST_FILE, allExplanations, compareWithList, explanationKey, listContents, listedEntries, longExplanations, withoutQuotedProblem } from '../../scripts/lib/writingStandardSurvey.mjs';
import { PLATFORM_FAMILY_IDS, defaultFamilyVersion, getPlatformQuestionFamily } from '../../functions/shared/questionFamilyRegistry.mjs';
import { resolveFamilyPreviewInstance } from '../../functions/shared/questionFamilyInstance.mjs';
import { buildQuestionHints } from '../../src/platform/supports/hints/questionHints.js';

/*
 * SHORT EXPLANATIONS STAY SHORT
 * (docs/plans/2026-12-22-moving-mini-explanations-design.md, section 5).
 *
 * Every hint, step, reason, tip, feedback line and example screen a lesson
 * file or a My Math Path bank can show is measured. One that is over its limit
 * must be on the list of those that were already long, and that list may only
 * get shorter: it can hold nothing that was not on it the first day, and a
 * text that has been fixed comes off it.
 */
const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const FIRST_LIST_SHA256 = '60e0ef29292b2d8be156a255e81663771c4dfdb6eb8c0b80f8f5630d1249e1fe';

const explanations = allExplanations(root);
const long = longExplanations(explanations);
const listed = listedEntries(read(LONG_LIST_FILE));

test('the limits are the ones the owner accepted', () => {
  assert.equal(WRITING_LIMITS.step.words, 15);
  assert.equal(WRITING_LIMITS.why.words, 12);
  assert.equal(WRITING_LIMITS.hint.words, 20);
  assert.equal(WRITING_LIMITS.hint.sentences, 2);
  assert.equal(WRITING_LIMITS.feedback.words, 20);
  assert.equal(WRITING_LIMITS.tip.words, 25);
  assert.equal(WRITING_LIMITS.screen.words, 30);
  assert.equal(WRITING_LIMITS.example.screens, 8);
});

test('a formula is one word, a lone sign is none, and a decimal point ends no sentence', () => {
  assert.equal(wordCount('Subtract $2x + 5 - 3$ from both sides.'), 5);
  assert.equal(wordCount('Undo it \u2014 on both sides.'), 5);
  assert.deepEqual(sentencesOf('Add 0.5 to both sides. Is x 3.2?'), ['Add 0.5 to both sides.', 'Is x 3.2?']);
});

test('each kind fails one word past its limit, and not at it', () => {
  const words = (count) => Array.from({ length: count }, (_, index) => (index % 10 === 9 ? 'x.' : 'x')).join(' ');
  for (const kind of [WRITING_KIND.STEP, WRITING_KIND.WHY, WRITING_KIND.HINT, WRITING_KIND.FEEDBACK, WRITING_KIND.TIP, WRITING_KIND.SCREEN]) {
    const { words: limit } = WRITING_LIMITS[kind];
    assert.deepEqual(writingFaults(kind, words(limit)), [], kind);
    assert.deepEqual(writingFaults(kind, words(limit + 1)).find((fault) => fault.measure === 'words'), { measure: 'words', is: limit + 1, limit }, kind);
  }
  assert.deepEqual(writingFaults(WRITING_KIND.EXAMPLE, 'a', { screens: 8 }), []);
  assert.deepEqual(writingFaults(WRITING_KIND.EXAMPLE, 'a', { screens: 9 }).map(faultInWords), ['9 screens, limit 8']);
  // Short enough in words, and still one sentence too long to follow.
  assert.deepEqual(writingFaults(WRITING_KIND.HINT, 'x '.repeat(16)).map(faultInWords), ['a sentence of 16 words, limit 15']);
  assert.deepEqual(writingFaults(WRITING_KIND.HINT, 'Look up. Look down. Look here.').map(faultInWords), ['3 sentences, limit 2']);
});

test('the survey reaches every kind, from lessons, the platform and My Math Path', () => {
  const found = new Set(explanations.map((entry) => `${entry.kind} ${entry.from}`));
  for (const kind of Object.values(WRITING_KIND)) {
    if (kind === WRITING_KIND.FEEDBACK) continue;
    assert.ok(found.has(`${kind} platform`), `no ${kind} the platform writes was measured`);
    assert.ok(found.has(`${kind} lesson`), `no ${kind} a lesson writes was measured`);
  }
  for (const name of ['feedback lesson', 'hint path', 'feedback path']) assert.ok(found.has(name), `no ${name} was measured`);
});

test('a text that is too long is one that already was, and no longer than it was', () => {
  const { fresh } = compareWithList(long, listed);
  assert.deepEqual(
    fresh.map((entry) => `${entry.file} ${entry.question}, ${entry.kind}: ${entry.faults.map(faultInWords).join('; ')}: ${entry.text}`),
    [],
    'Shorten these. A new text meets the limit, and an old long one may not get longer. (npm run check:writing prints them.)',
  );
});

test('a text that was shortened cannot grow back: the list is up to date', () => {
  const { gone } = compareWithList(long, listed);
  assert.deepEqual(gone, [], 'These are shorter now, or gone. Run: npm run check:writing -- --shrink');
});

test('the list holds nothing that was not on it the first day', () => {
  const first = read(FIRST_LIST_FILE);
  assert.equal(createHash('sha256').update(first).digest('hex'), FIRST_LIST_SHA256, `${FIRST_LIST_FILE} is a record: it is never edited`);
  assert.deepEqual(compareWithList(listed, listedEntries(first)).fresh, [], 'The list may only shrink. Shorten the text instead of adding it.');
});

test('a new number keeps a text on the list, and new words do not', () => {
  const key = (text) => explanationKey({ kind: 'hint', text });
  assert.equal(key('Add -3 to $2x - 3$.'), key('Add 14 to $5x + 1$.'));
  assert.notEqual(key('Add 3 to each side.'), key('Add 3 to both sides.'));
});

// One question's texts, as the list would hold them.
const asLong = (question, kind, ...texts) => longExplanations(texts.map((text) => ({ kind, from: 'lesson', file: 'a-lesson.json', question, text })));
const asListed = (entries) => listedEntries(listContents(entries, '# a comment'));

test('an old long text can be corrected without being rewritten: one word changed passes, one word more fails', () => {
  const old = 'Subtract five from both side of the equation and then divide both sides by the number in front of the letter to finish.';
  const list = asListed(asLong('q-1', 'hint', old));
  assert.equal(list[0].length, 23);
  const after = (...texts) => compareWithList(asLong('q-1', 'hint', ...texts), list);
  assert.deepEqual(after(old), { fresh: [], gone: [] });
  // "both side" becomes "both sides": the lesson file is the only file that changes.
  assert.deepEqual(after(old.replace('both side of', 'both sides of')), { fresh: [], gone: [] });
  assert.equal(after(old.replace('both side of', 'both of the sides of')).fresh.length, 1, 'one word more');
  assert.equal(after(old.replace('then ', '')).gone.length, 1, 'one word less is let be, and the list has to record it');
  assert.equal(after(old.replace('then ', '')).fresh.length, 0);
  // Only that text: not a second one beside it, another kind, or another question.
  assert.equal(after(old, old.replace('finish', 'end')).fresh.length, 1);
  assert.equal(compareWithList(asLong('q-1', 'step', old.replace('finish', 'end')), list).fresh.length, 1);
  assert.equal(compareWithList(asLong('q-2', 'hint', old.replace('finish', 'end')), list).fresh.length, 1);
});

test('one of two copies of a lesson can be corrected, and a corrected text is held to its new length', () => {
  const old = 'Look at the table and find the row where the two of them are the same, and that row is the answer you want.';
  const both = [...asLong('q-1', 'hint', old), ...asLong('q-2', 'hint', old)];
  const fixed = [...asLong('q-1', 'hint', old), ...asLong('q-2', 'hint', old.replace('and that row', 'that row'))];
  assert.deepEqual(compareWithList(fixed, asListed(both)).fresh, []);
  // Once the list records the shorter one, the old length is not a way back.
  assert.equal(compareWithList(asLong('q-2', 'hint', old.replace('you want', 'you need')), asListed(fixed.slice(1))).fresh.length, 1);
  assert.deepEqual(compareWithList(asListed(fixed), asListed(both)).fresh, [], 'the list may follow the text down');
});

test('money is not a formula: the words between two amounts count, and are part of the key', () => {
  const two = 'Each student ticket brings in $5 and each adult ticket brings in $9 today.';
  assert.equal(wordCount(two), 14);
  assert.equal(wordCount('Pay $5 now, then use $x = 3$ to find the rest.'), 10);
  const key = (text) => explanationKey({ kind: 'hint', text });
  assert.notEqual(key(two), key('Each student ticket brings in $5 and every grown-up pays $9 today.'));
  assert.equal(key(two), key('Each student ticket brings in $6 and each adult ticket brings in $12 today.'));
});

test('a platform hint is not blamed for the problem it quotes, and a new wording of the problem is not a new hint', () => {
  const hint = (words) => withoutQuotedProblem(`Reread the situation: “${words}…” What is asked?`, { prompt: `${words} students to the museum each day.` });
  const school = hint('A school bus can carry forty eight');
  assert.equal(school, hint('A city bus can carry forty eight'));
  assert.equal(wordCount(school), 7);
  // Only the problem's own words are left out: any other quotation is the hint's.
  assert.equal(withoutQuotedProblem('Say “rise over run” aloud.', { prompt: 'Find the slope.' }), 'Say “rise over run” aloud.');
});

// The four hints the owner kept word for word on 24 December 2026 (Q354), because the short ones said less. They are
// over the limit, they are the only ones, and each is whole: a fifth, or one of these cut or grown, is not let by.
const KEPT_LONG = Object.freeze({
  'a system whose variables can both cancel': / decide whether the statement that is left is true or false: that tells you how many solutions the system has\.$/,
  'the turning point belongs to neither interval': /^Find the x-value where the graph turns around; on each side of it, decide whether the graph rises or falls as x increases\. The turning x-value itself belongs to neither open interval\.(?: (?:Solve [^:“]+? = 0 to find|Find) where the graph meets the x-axis; then test one x-value in each piece to see whether the graph is above or below the axis there\.| (?:An x-intercept|The y-intercept|The vertex|The center) [^.]+\.)?$/,
  'an absolute value equal to zero': /^If .+ equals a positive number, split it into two equations: .+ equals .+, or .+ equals .+\. \(If it equals zero, there is only one equation\.\) Solve each one\.$/,
  'the story, said again': /^Reread the situation: “[^”]+” What is the smallest input that makes sense, and what is the largest the situation allows\?$/,
});
const keptLong = (value) => Object.keys(KEPT_LONG).find((name) => KEPT_LONG[name].test(value));

test('the platform writes no other hint or tip over a limit: none is on the list, and none is dealt with a question it draws', () => {
  const listedLong = long.filter((entry) => entry.from === 'platform' && ['hint', 'tip'].includes(entry.kind));
  assert.deepEqual(listedLong.filter((entry) => entry.kind !== 'hint' || !keptLong(entry.text)).map((entry) => entry.text), []);
  // Each of the four is still said to a student somewhere.
  const said = new Set(explanations.filter((entry) => entry.kind === 'hint' && entry.from === 'platform').map((entry) => keptLong(entry.text)).filter(Boolean));
  assert.deepEqual([...said].sort(), Object.keys(KEPT_LONG).sort());
  let drawn = 0;
  const over = new Set();
  for (const id of PLATFORM_FAMILY_IDS) {
    for (const tool of Object.keys(getPlatformQuestionFamily(id).tools || {})) {
      for (let index = 0; index < 8; index += 1) {
        const { question } = resolveFamilyPreviewInstance({ questionId: `length-${id}`, type: tool, questionFamily: { id, version: defaultFamilyVersion(id), tool } }, { index });
        for (const hint of question ? buildQuestionHints(question) : []) {
          if (hint.source === 'authored') continue;
          drawn += 1;
          if (writingFaults(WRITING_KIND.HINT, hint.text).length && !keptLong(hint.text)) over.add(`${id}: ${hint.text}`);
        }
      }
    }
  }
  assert.ok(drawn > 500, `${drawn} hints measured`);
  assert.deepEqual([...over], []);
});
