/*
 * FINDING A GUIDE, WITH NO AI.
 *
 * Runs in the browser over the guides and the teachers' words (teacherWords.js).
 * It reads what was typed and returns; it sends nothing, stores nothing and
 * logs nothing (tests/platform/teacherGuideSearch.test.mjs holds that this file
 * and all it imports have no way to). It never makes up an answer: it returns
 * guides, or none.
 *
 * How it scores a guide: a `sure` phrase, a `maybe` phrase, and the guide's own
 * words, with a word that many guides share counting for less. Below ENOUGH it
 * has no answer, and says so with the nearest guides.
 */
import { GUIDES } from './guides.js';
import { guideWords } from './guideText.js';
import { NOT_COVERED, TEACHER_WORDS } from './teacherWords.js';

const FILLER = new Set('a an the i im me my we our you your it its is are was were be been am do does did to of in on at for from with and or but so that this these those there here how what where when why which who can could would should will just get got have has had please want need like about if as not no one some any them they their he him his she her hers thing something somewhere'.split(' '));
const SAME = Object.freeze({
  'exit ticket': 'dol', 'exit slip': 'dol', 'ticket out': 'dol', 'ticket out the door': 'dol', 'exit tix': 'dol', 'demonstration of learning': 'dol',
  'bell ringer': 'warm up', bellringer: 'warm up', 'bell work': 'warm up', bellwork: 'warm up', 'do now': 'warm up', warmup: 'warm up',
  cant: 'cannot', "can't": 'cannot', 'can not': 'cannot', wont: 'will not', "won't": 'will not', dont: 'do not', "don't": 'do not', doesnt: 'does not', "doesn't": 'does not', didnt: 'did not', "didn't": 'did not', isnt: 'is not', "isn't": 'is not', arent: 'are not', wasnt: 'was not', "wasn't": 'was not', havent: 'have not', "haven't": 'have not', "it's": 'it is', "i'm": 'i am',
  signin: 'sign in', logon: 'log in', signon: 'sign in', makeup: 'make up', gradebook: 'grade book', 'chat gpt': 'chatgpt', pw: 'password', passwd: 'password', code: 'code', tries: 'try', pupils: 'students', pupil: 'student', children: 'kids', child: 'kid', girl: 'kid', boy: 'kid', boys: 'kids', girls: 'kids', login: 'log in', logins: 'log in',
});

// One ending off, so "opened", "opens" and "opening" are one word.
export const stem = (word) => {
  if (word.length <= 3) return word;
  const base = word.replace(/'s$/, '').replace(/(ies)$/, 'y').replace(/(ches|shes|sses|xes)$/, (ending) => ending.slice(0, -2));
  const cut = base.replace(/(ing|ed|s)$/, (ending, _whole, at) => (at >= 3 && !(ending === 's' && base[at - 1] === 's') ? '' : ending));
  return cut.replace(/([^aeiouls])\1$/, '$1').replace(/e$/, '');
};
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SAME_FIRST = Object.keys(SAME).sort((left, right) => right.length - left.length);
const SAME_PATTERN = new RegExp(`(?<![a-z0-9'])(${SAME_FIRST.map(escape).join('|')})(?![a-z0-9'])`, 'g');

export const wordsOf = (text) => String(text ?? '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/-/g, ' ')
  .replace(SAME_PATTERN, (found) => SAME[found]).replace(/(?<=[a-z])'(?=[a-z])/g, '').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean).map(stem);

// One letter missing, extra or swapped, or (in a longer word) wrong. A short word with a wrong letter is
// often another word: "create" and "cheat", "change" and "chance".
const nearly = (left, right) => {
  if (left === right) return true;
  if (Math.min(left.length, right.length) < 5 || Math.abs(left.length - right.length) > 1) return false;
  let at = 0;
  while (at < left.length && left[at] === right[at]) at += 1;
  const [restLeft, restRight] = [left.slice(at), right.slice(at)];
  return (left.length >= 7 && restLeft.slice(1) === restRight.slice(1)) || restLeft.slice(1) === restRight || restLeft === restRight.slice(1)
    || (restLeft[0] === restRight[1] && restLeft[1] === restRight[0] && restLeft.slice(2) === restRight.slice(2));
};

/** Whether the phrase's words come in order, with at most two others between each. */
export const saysPhrase = (typed, phrase) => typed.some((word, start) => {
  if (!nearly(word, phrase[0])) return false;
  let from = start;
  return phrase.slice(1).every((next) => {
    const at = typed.slice(from + 1, from + 4).findIndex((candidate) => nearly(candidate, next));
    if (at < 0) return false;
    from += at + 1;
    return true;
  });
});

const phrases = (list) => list.map(wordsOf).filter((phrase) => phrase.length);
const CARD = GUIDES.map((guide) => {
  const words = TEACHER_WORDS[guide.id] || {};
  const counts = new Map();
  const add = (text, weight) => new Set(wordsOf(text).filter((word) => !FILLER.has(word) && word.length > 1)).forEach((word) => counts.set(word, Math.max(counts.get(word) || 0, weight)));
  [...guide.steps.map((step) => step.text), ...guide.wrong.map((entry) => entry.see)].forEach((text) => add(guideWords(text), 0.35));
  add(guide.also, 1);
  add(guide.title, 1.4);
  return { guide, counts, sure: phrases(words.sure || []), maybe: phrases(words.maybe || []), not: phrases(words.not || []) };
});
const UNCOVERED = phrases(NOT_COVERED);
const FILLER_STEMS = new Set([...FILLER].map(stem));
const rarity = (word) => Math.log(1 + CARD.length / CARD.filter((card) => card.counts.has(word)).length);

export const ENOUGH = 3;
const SURE = 3;
const MAYBE = 1;
const AGAINST = 2;

/** Every guide with its score, best first. */
export const scoreGuides = (query, guides = GUIDES) => {
  const typed = wordsOf(query);
  const told = [...new Set(typed.filter((word) => !FILLER_STEMS.has(word)))];
  return CARD.filter((card) => guides.includes(card.guide)).map(({ guide, counts, sure, maybe, not }) => {
    // A longer phrase is a surer sign; the best one leads and the others add a little.
    const signs = sure.filter((phrase) => saysPhrase(typed, phrase)).map((phrase) => SURE + 0.8 * (phrase.length - 1)).sort((left, right) => right - left);
    const strong = signs.reduce((total, value, index) => total + (index === 0 ? value : Math.min(1, value / 4)), 0);
    const weak = Math.min(3, maybe.filter((phrase) => saysPhrase(typed, phrase)).length * MAYBE);
    const own = told.reduce((total, word) => {
      const known = counts.has(word) ? word : word.length >= 5 ? [...counts.keys()].find((candidate) => nearly(word, candidate)) : null;
      return known ? total + counts.get(known) * rarity(known) * 0.5 : total;
    }, 0);
    const against = not.filter((phrase) => saysPhrase(typed, phrase)).length * AGAINST;
    return { guide, score: strong + weak + own - against };
  }).sort((left, right) => right.score - left.score);
};

/**
 * What the panel shows: `{ found, near, asked }`.
 *   found  the guides that answer, best first (three at most); empty is "I do not have a guide for that"
 *   near   with nothing found, the closest guides (two at most), which are offered and not claimed
 *   asked  false until enough is typed to look
 */
export const searchGuides = (query, guides = GUIDES) => {
  const typed = wordsOf(query);
  if (typed.join('').length < 2) return { asked: false, found: [], near: [] };
  const scored = scoreGuides(query, guides);
  const best = scored[0]?.score || 0;
  const uncovered = UNCOVERED.some((phrase) => saysPhrase(typed, phrase));
  if (uncovered || best < ENOUGH) return { asked: true, found: [], near: scored.filter((entry) => entry.score > 0.6).slice(0, 2).map((entry) => entry.guide) };
  return { asked: true, found: scored.filter((entry) => entry.score >= ENOUGH && entry.score >= best * 0.55).slice(0, 3).map((entry) => entry.guide), near: [] };
};
