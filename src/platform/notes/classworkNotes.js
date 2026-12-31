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
import {
  cardText, clean, differentCards, filledWords, insideMath, MAX_NOTE_CARDS, noteCard, notesOf, same,
} from '../../../functions/shared/classworkNotes.mjs';
import { sameMath } from '../../../functions/shared/notesExamples.mjs';

export {
  classworkNotesSetting, filledWords, MAX_NOTE_CARDS, noteCard, NOTES_DRAFT_INDEX, NOTES_DRAFT_SUFFIX, notesRecord,
} from '../../../functions/shared/classworkNotes.mjs';

export const MAX_NOTE_BLANKS = 4;
export const MAX_NOTE_WORDS = 25;
const BANK_WORDS = 4;

/** The teacher's lines, one card each; empty lines are not cards. */
export const noteLines = (text) => String(text ?? '').split('\n').map(cardText).filter(Boolean).slice(0, MAX_NOTE_CARDS);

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
  const cards = differentCards(lines);
  // A finish-the-example card (NOTES_EXAMPLES) is typed into: it has no bank, and lends no word to another's.
  const all = cards.flatMap((card) => (globalThis.__NOTES_EXAMPLES__ && card.rows ? [] : card.answers));
  return cards.map((card) => {
    if (globalThis.__NOTES_EXAMPLES__ && card.rows) return { ...card, bank: [] };
    const own = different(card.answers);
    const others = different(all).filter((word) => !own.some((mine) => same(mine, word)));
    return { ...card, bank: [...own, ...others.slice(0, Math.max(0, BANK_WORDS - own.length))].sort((a, b) => a.localeCompare(b)) };
  });
};

/** The record with one more word in its place, or null when it is not the word for that blank. */
export const placeWord = (saved, card, blank, word, { shown = false } = {}) => {
  const right = globalThis.__NOTES_EXAMPLES__ && card.rows ? sameMath : same;
  if (!card.answers[blank] || !right(clean(word), card.answers[blank])) return null;
  const words = filledWords(card, saved);
  words[blank] = card.answers[blank];
  const marks = card.answers.map((_, index) => (index === blank ? shown : saved.helped[card.id]?.[index] === true));
  return { ...saved, filled: { ...saved.filled, [card.id]: words }, helped: { ...saved.helped, [card.id]: marks } };
};

export const blanksLeft = (cards, saved) => cards.reduce((left, card) => left + filledWords(card, saved).filter((word) => !word).length, 0);

/* -------------------------------------------------------- where they show */

const WORKING_ROLES = ['classwork', 'practice'];
/**
 * The lines (and finish-the-example cards) to show with a question, or null. Both the section's own role and
 * the role it runs as must be Classwork or Practice, so a DOL, quiz or test
 * practised after it closes still has none.
 */
export const classworkNotesFor = ({ assignment, sectionRole, activityRole }) => {
  if (!WORKING_ROLES.includes(sectionRole) || !WORKING_ROLES.includes(activityRole)) return null;
  return notesOf(assignment);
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
