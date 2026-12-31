// WHO FINISHED THE NOTES, the panel mounted alone. Driven by tests/browser/notesProgress.mjs.
//
// The server is not called: `load` answers as getClassNotesProgress does, counted by the same pure module
// (functions/shared/classworkNotesProgress.mjs) over backups made by the code that makes them. Everyone is made up.
//   ?fail=1   the first ask fails      ?none=1   the notes were turned off since
import React from 'react';
import { createRoot } from 'react-dom/client';
import NotesProgress from '../../src/components/teacher/NotesProgress.jsx';
import { blanksOf, notesProgress, progressCards } from '../../functions/shared/classworkNotesProgress.mjs';
import { buildWorkspaceDraftPatch, mergeWorkspaceDraftDocument } from '../../functions/shared/workspaceDraftSchema.mjs';
import { NOTES_DRAFT_INDEX, NOTES_DRAFT_SUFFIX, notesRecord, placeWord } from '../../src/platform/notes/classworkNotes.js';
import { buildQuestionDraftKey } from '../../src/questionDraftStorage.js';
import '../../src/index.css';
import '../../src/App.css';
import '../../src/components/teacher/teacherWorkspace.css';

const params = new URLSearchParams(window.location.search);
const cards = progressCards({ classworkNotes: { on: true, cards: ['An [[equation]] shows that two [[expressions]] are equal.', 'To undo adding, [[subtract]].'] } });
const roster = [['s1', 'Lindqvist, Tobiah'], ['s2', 'Farrow, Ximena'], ['s3', 'Reyes-Holt, Caspian Alexander-Montgomery'], ['s4', 'Tran, Anneliese'], ['s5', 'Okonjo, Bram']].map(([id, name]) => ({ id, name }));
const backup = (studentId, words, shownLast) => {
  let saved = notesRecord({ started: true });
  let put = 0;
  cards.forEach((card) => card.answers.forEach((word, blank) => {
    if (put < words) saved = placeWord(saved, card, blank, word, { shown: shownLast && put === words - 1 });
    put += 1;
  }));
  const key = `${buildQuestionDraftKey({ studentId, assignmentId: 'a', questionIndex: NOTES_DRAFT_INDEX })}:${NOTES_DRAFT_SUFFIX}`;
  return mergeWorkspaceDraftDocument({ patch: buildWorkspaceDraftPatch({ studentId, assignmentId: 'a', entries: [{ key, value: saved, savedAt: 1, questionIndex: NOTES_DRAFT_INDEX, variantIndex: 0 }] }) });
};
// So much other work that an older page may have dropped the notes from it.
const full = { entries: Array.from({ length: 120 }, (_, index) => ({ key: `k${index}`, valueJson: '"x"', savedAt: 1, questionIndex: 0, variantIndex: 0 })) };
let asked = 0;
const load = () => new Promise((resolve, reject) => setTimeout(() => {
  asked += 1;
  window.__asked = asked;
  if (params.get('fail') && asked === 1) { reject(new Error('The server could not be reached.')); return; }
  const answer = { assignmentId: 'a', classId: 'c', generatedAt: Date.now(), truncated: false };
  if (params.get('none')) { resolve({ ...answer, notes: false, blanks: 0, students: [] }); return; }
  const backups = { s1: backup('s1', 3, true), s2: backup('s2', asked > 1 ? 3 : 2, false), s4: null, s5: full };
  // s9 joined the class after this page was opened.
  resolve({ ...answer, notes: true, blanks: blanksOf(cards), students: ['s1', 's2', 's3', 's4', 's5', 's9'].map((studentId) => ({ studentId, ...notesProgress(cards, backups[studentId]) })) });
}, 150));

createRoot(document.getElementById('root')).render(
  <main style={{ padding: 16, maxWidth: 640, margin: '0 auto' }}>
    <NotesProgress assignmentId="a" classId="c" classLabel="Algebra I, Period 1" roster={roster} nameOf={(student) => student.name} load={load} />
  </main>,
);
