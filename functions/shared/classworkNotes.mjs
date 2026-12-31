/*
 * CLASSWORK NOTES: A CARD, AND WHAT A STUDENT HAS FILLED IN ON IT
 * (docs/plans/2026-12-22-guided-notes-design.md, slice 1).
 *
 * The part of the notes the server reads too, so the student's card and the
 * teacher's "who finished" (classworkNotesProgress.mjs) can never count a
 * blank two ways. The browser's own part, and what the notes are, is
 * src/platform/notes/classworkNotes.js, which hands all of this on.
 */
export const MAX_NOTE_CARDS = 12;
const MAX_CARD_LENGTH = 400;

export const clean = (value) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '');
export const cardText = (line) => clean(line).slice(0, MAX_CARD_LENGTH);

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

export const insideMath = (before) => before.split('$').length % 2 === 0;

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

export const same = (a, b) => a.toLowerCase() === b.toLowerCase();

/** One card for each different line: a line written twice is one card. */
export const differentCards = (lines) => lines.map(noteCard).filter((card, index, all) => all.findIndex((other) => other.id === card.id) === index);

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

// No question has this place in an assignment. The notes' record is kept with
// the student's drafts for the assignment, and a draft is dated against its own
// question's submissions: this one has none, so it always comes back.
export const NOTES_DRAFT_INDEX = 9999;
export const NOTES_DRAFT_SUFFIX = 'classwork-notes';
/** Is this entry of a student's backup the notes' own record: not a preview's, not Practice Mode's, not a question's? */
export const isNotesDraftEntry = (entry) => entry?.questionIndex === NOTES_DRAFT_INDEX && String(entry.key).endsWith(`:student:${NOTES_DRAFT_SUFFIX}`);
