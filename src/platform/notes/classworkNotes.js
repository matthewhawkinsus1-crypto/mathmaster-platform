/*
 * CLASSWORK NOTES: FILL IN THE WORD
 * (docs/plans/2026-12-22-guided-notes-design.md, slice 1).
 *
 * A teacher may open Classwork with a few note cards. A card is one line of
 * the teacher's, with [[ ]] around each word the student fills in:
 *
 *   An [[equation]] uses an equals sign to show that two expressions are equal.
 *
 * Stored on the assignment as { on: true, cards: ['...'] }, and nowhere when
 * the teacher has not turned them on. Pure: no grade, attempt, progress,
 * mastery or signal function is imported here or by anything that draws a
 * card, and tests/platform/classworkNotes.test.mjs holds that. The words are
 * the lesson's own and are not an answer key: notes are never graded, and Show
 * me gives any of them.
 */
export const MAX_NOTE_CARDS = 12;
export const MAX_NOTE_BLANKS = 4;
export const MAX_NOTE_WORDS = 25;
const MAX_CARD_LENGTH = 400;
const BANK_WORDS = 4;

const clean = (value) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '');
const cardText = (line) => clean(line).slice(0, MAX_CARD_LENGTH);

/** The teacher's lines, one card each; empty lines are not cards. */
export const noteLines = (text) => String(text ?? '').split('\n').map(cardText).filter(Boolean).slice(0, MAX_NOTE_CARDS);

/**
 * What is stored: exactly { on, cards }, whatever it is given. With
 * NOTES_WATCH_IT on, and only where a card has one, also `watch`: for each card
 * in order, the id of the lesson question whose moving example it plays, or ''.
 */
export const classworkNotesSetting = (value) => {
  if (globalThis.__NOTES_WATCH_IT__) {
    const kept = (Array.isArray(value?.cards) ? value.cards : [])
      .map((card, index) => ({ card: cardText(card), watch: Array.isArray(value.watch) ? clean(value.watch[index]).slice(0, 200) : '' }))
      .filter(({ card }) => card)
      .slice(0, MAX_NOTE_CARDS);
    return {
      on: value?.on === true && kept.length > 0,
      cards: kept.map(({ card }) => card),
      ...(kept.some(({ watch }) => watch) ? { watch: kept.map(({ watch }) => watch) } : {}),
    };
  }
  const cards = (Array.isArray(value?.cards) ? value.cards : []).map(cardText).filter(Boolean).slice(0, MAX_NOTE_CARDS);
  return { on: value?.on === true && cards.length > 0, cards };
};

// A name for a card that stays the same while its words do, so a card the
// teacher adds or moves leaves every other card's filled-in words in place.
const cardId = (text) => {
  let hash = 5381;
  for (const letter of text) hash = ((hash * 33) ^ letter.codePointAt(0)) >>> 0;
  return `c${hash.toString(36)}`;
};

const insideMath = (before) => before.split('$').length % 2 === 0;

/** One line → { id, parts: [text | { blank }], answers, plain }: `plain` is the finished sentence. */
export const noteCard = (line) => {
  const text = cardText(line);
  const answers = [];
  const parts = [];
  let from = 0;
  for (const found of text.matchAll(/\[\[([^[\]]+)\]\]/g)) {
    const word = clean(found[1]);
    // A formula is drawn whole, so a word marked inside $...$ is shown, not blanked (and the teacher is told).
    if (!word || insideMath(text.slice(0, found.index))) continue;
    if (found.index > from) parts.push(text.slice(from, found.index));
    parts.push({ blank: answers.length });
    answers.push(word);
    from = found.index + found[0].length;
  }
  if (from < text.length) parts.push(text.slice(from));
  parts.forEach((part, index) => { if (typeof part === 'string') parts[index] = part.replace(/\[\[([^[\]]*)\]\]/g, '$1'); });
  return { id: cardId(text), parts, answers, plain: parts.map((part) => (typeof part === 'string' ? part : answers[part.blank])).join('') };
};

const same = (a, b) => a.toLowerCase() === b.toLowerCase();
const different = (words) => words.filter((word, index) => words.findIndex((other) => same(other, word)) === index);

/**
 * The examples the cards play, kept with their own card while the teacher
 * types: a line that is still there keeps its example wherever it moves to,
 * and a line being reworded keeps its place's.
 */
export const picksAfterEdit = (before, watch, after) => after.map((line, index) => {
  const was = before.indexOf(line);
  if (was >= 0) return watch[was] || '';
  return before.length === after.length ? watch[index] || '' : '';
});

/** The cards, each with its word bank: its own words and a few of the other cards', in alphabetical order. */
export const noteCards = (lines) => {
  const cards = lines.map(noteCard).filter((card, index, all) => all.findIndex((other) => other.id === card.id) === index);
  const all = cards.flatMap((card) => card.answers);
  return cards.map((card) => {
    const own = different(card.answers);
    const others = different(all).filter((word) => !own.some((mine) => same(mine, word)));
    return { ...card, bank: [...own, ...others.slice(0, Math.max(0, BANK_WORDS - own.length))].sort((a, b) => a.localeCompare(b)) };
  });
};

/* ------------------------------------------------------- what is filled in */

const record = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});

/** A saved record as its valid part: { started, filled: { cardId: [word | ''] }, helped: { cardId: [true | false] } }. */
export const notesRecord = (value) => ({
  started: record(value).started === true,
  filled: Object.fromEntries(Object.entries(record(record(value).filled)).filter(([, words]) => Array.isArray(words))),
  helped: Object.fromEntries(Object.entries(record(record(value).helped)).filter(([, marks]) => Array.isArray(marks))),
});

/** The words filled in on a card. Only the right word is ever kept, so a finished note is a correct one. */
export const filledWords = (card, saved) => card.answers.map((answer, index) => {
  const word = saved.filled[card.id]?.[index];
  return typeof word === 'string' && same(word, answer) ? answer : '';
});

/** The record with one more word in its place, or null when it is not the word for that blank. */
export const placeWord = (saved, card, blank, word, { shown = false } = {}) => {
  if (!card.answers[blank] || !same(clean(word), card.answers[blank])) return null;
  const words = filledWords(card, saved);
  words[blank] = card.answers[blank];
  const marks = card.answers.map((_, index) => (index === blank ? shown : saved.helped[card.id]?.[index] === true));
  return { ...saved, filled: { ...saved.filled, [card.id]: words }, helped: { ...saved.helped, [card.id]: marks } };
};

export const blanksLeft = (cards, saved) => cards.reduce((left, card) => left + filledWords(card, saved).filter((word) => !word).length, 0);

/* -------------------------------------------------------- where they show */

const WORKING_ROLES = ['classwork', 'practice'];
// No question has this place in an assignment. The notes' record is kept with
// the student's drafts for the assignment, and a draft is dated against its own
// question's submissions: this one has none, so it always comes back.
export const NOTES_DRAFT_INDEX = 9999;
export const NOTES_DRAFT_SUFFIX = 'classwork-notes';

/**
 * The lines to show with a question, or null. Both the section's own role and
 * the role it runs as must be Classwork or Practice, so a DOL, quiz or test
 * practised after it closes still has none.
 */
export const classworkNotesFor = ({ assignment, sectionRole, activityRole }) => {
  if (!WORKING_ROLES.includes(sectionRole) || !WORKING_ROLES.includes(activityRole)) return null;
  const { on, cards } = classworkNotesSetting(assignment?.classworkNotes);
  return on ? cards : null;
};

/* ---------------------------------------------------- the teacher's side */

const wordCount = (text) => text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

/** What to tell the teacher about their lines. Warnings only: nothing here stops an assignment. */
export const noteWarnings = (lines) => lines.map(noteCard).flatMap((card, index) => [
  card.answers.length ? '' : `Card ${index + 1} has no blank. Put [[ ]] around a word that is not in a formula.`,
  card.answers.length > MAX_NOTE_BLANKS ? `Card ${index + 1} has ${card.answers.length} blanks. Try ${MAX_NOTE_BLANKS} or fewer.` : '',
  wordCount(card.plain) > MAX_NOTE_WORDS ? `Card ${index + 1} has ${wordCount(card.plain)} words. Try ${MAX_NOTE_WORDS} or fewer.` : '',
]).filter(Boolean);

const sentences = (text) => clean(text).match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g)?.map(clean) || [];

/**
 * Cards made from the tips already written in the lesson's Classwork: the
 * sentence of a tip that says the tip's own title, with that title blanked. A
 * tip whose title is in none of its sentences, or only in a long one, makes no
 * card. The teacher reads and edits every one.
 */
export const noteLinesFromTips = (questions) => {
  const lines = [];
  for (const question of Array.isArray(questions) ? questions : []) {
    for (const step of Array.isArray(question?.guidedNotes?.steps) ? question.guidedNotes.steps : []) {
      const title = clean(step?.title);
      if (!title || /[[\]$\\]/.test(title)) continue;
      const word = new RegExp(`(?<![\\p{L}\\p{N}])${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'iu');
      const sentence = sentences(step?.instruction).find((entry) => {
        const at = entry.match(word);
        // Not a word inside $...$, and not a sentence that is only the word.
        return at && !insideMath(entry.slice(0, at.index)) && wordCount(entry) > 4 && wordCount(entry) <= MAX_NOTE_WORDS;
      });
      const line = sentence?.replace(word, (found) => `[[${found}]]`);
      if (line && !lines.includes(line)) lines.push(line);
    }
  }
  return lines.slice(0, MAX_NOTE_CARDS);
};
