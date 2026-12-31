/*
 * WHO FINISHED THE NOTES (NOTES_PROGRESS): the counting behind
 * getClassNotesProgress (functions/gradingFunctions.js).
 *
 * What a student fills in is kept in their own work backup, which holds all
 * their unfinished answers and which no teacher may read. So the server reads
 * it, and this answers with counts and nothing else: no word, no answer, no
 * card, and no line of the backup. Pure, and it touches no grade.
 */
import {
  classworkNotesSetting, differentCards, filledWords, isNotesDraftEntry, notesRecord,
} from './classworkNotes.mjs';
import {
  MAX_WORKSPACE_DOCUMENT_BYTES, MAX_WORKSPACE_DRAFT_ENTRIES, MAX_WORKSPACE_DRAFT_VALUE_BYTES, readWorkspaceDraftEntries,
} from './workspaceDraftSchema.mjs';

export const NOTES_STATE = Object.freeze({ NOT_STARTED: 'notStarted', STARTED: 'started', FINISHED: 'finished', NOT_KNOWN: 'notKnown' });

/** The cards a student of this assignment meets today, or null when its notes are off. */
export const progressCards = (assignment) => {
  const { on, cards } = classworkNotesSetting(assignment?.classworkNotes);
  return on ? differentCards(cards) : null;
};

export const blanksOf = (cards) => cards.reduce((total, card) => total + card.answers.length, 0);

/** The notes' record in a student's backup of this assignment; the newest, if a second was ever saved. */
const savedNotes = (backup) => {
  const [newest] = readWorkspaceDraftEntries(backup)
    .filter(isNotesDraftEntry)
    .sort((a, b) => b.savedAt - a.savedAt);
  return newest ? notesRecord(newest.value) : null;
};

/*
 * A full backup drops its oldest entries, and the notes are among the first
 * things done. The merge now keeps them, but a page opened before that, or a
 * save made before it, may not have. So with no record of the notes, a backup
 * that is full, or within a few entries' size of it, means "not known": a
 * teacher is never told that a student who may have finished has not started.
 */
const mayHaveDropped = (backup) => {
  const entries = Array.isArray(backup?.entries) ? backup.entries : [];
  const bytes = entries.reduce((total, entry) => total + (entry?.valueJson?.length || 0) + (entry?.fieldEditedAtJson?.length || 0), 0);
  return entries.length >= MAX_WORKSPACE_DRAFT_ENTRIES || bytes > MAX_WORKSPACE_DOCUMENT_BYTES - 4 * MAX_WORKSPACE_DRAFT_VALUE_BYTES;
};

/**
 * One student: { state, filled, shown }. `shown` is how many of the filled
 * blanks Show me gave. Counted on today's cards: a card the teacher has
 * reworded is empty again, as it is for the student. Cards with no blank are
 * finished by going on to Classwork.
 */
export const notesProgress = (cards, backup) => {
  const found = savedNotes(backup);
  if (!found && mayHaveDropped(backup)) return { state: NOTES_STATE.NOT_KNOWN, filled: 0, shown: 0 };
  const saved = found || notesRecord();
  const words = cards.map((card) => filledWords(card, saved));
  const filled = words.flat().filter(Boolean).length;
  const shown = cards.reduce((total, card, at) => total + words[at].filter((word, blank) => word && saved.helped[card.id]?.[blank] === true).length, 0);
  const blanks = blanksOf(cards);
  const finished = blanks ? filled === blanks : saved.started;
  const state = finished ? NOTES_STATE.FINISHED : filled || saved.started ? NOTES_STATE.STARTED : NOTES_STATE.NOT_STARTED;
  return { state, filled, shown };
};
