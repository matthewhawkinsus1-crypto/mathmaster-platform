import { Component, Suspense, createElement, lazy, useState } from 'react';
import { readCheckedQuestionDraft } from '../persistence/checkedQuestionDraft.js';
import { notesRecord } from './classworkNotes.js';
import { getStudentSupportPresentation } from '../../studentSupport.js';
import { speechAvailable } from '../language/speechText.js';

/*
 * CLASSWORK OPENS WITH ITS NOTES (docs/plans/2026-12-22-guided-notes-design.md).
 *
 * Around the first Classwork question (QuestionEngineGate.jsx): the note cards
 * first, then the question, unchanged. It is a door that is never locked:
 * "Go to Classwork" is there from the first card. A student who has started,
 * or who already has work on the question, goes straight to the question
 * (`skip`), and so does one whose section is locked.
 *
 * If the cards' file cannot load, or a card cannot be drawn, the question is
 * drawn as if there were no notes.
 */
const Cards = lazy(() => import('./ClassworkNotes.jsx'));

class NotesBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }

  static getDerivedStateFromError() { return { failed: true }; }

  render() { return this.state.failed ? this.props.instead : this.props.children; }
}

/** The supports a student has for text MathMaster shows, from their own profile. */
export const notesSupports = (profile) => {
  const support = getStudentSupportPresentation(profile || {});
  return {
    readAloud: support.textToSpeech && speechAvailable() ? { language: 'en' } : null,
    translation: support.translationLanguage && !/^en(-|$)/i.test(support.translationLanguage) ? { language: support.translationLanguage } : null,
  };
};

export default function ClassworkNotesOpening({ notes, studentProfile, skip, children }) {
  const startedBefore = () => readCheckedQuestionDraft(notes.draftKey, {}, { normalize: (value) => ({ value: notesRecord(value), issues: [] }), field: 'notes' }).started === true;
  const [started, setStarted] = useState(startedBefore);
  // The server's copy of the student's drafts can arrive after this is drawn.
  if (started || skip || startedBefore()) return children;
  const go = (start) => { start(); setStarted(true); };
  return (
    <NotesBoundary instead={children}>
      <Suspense fallback={<p role="status" style={{ padding: 24, margin: 0 }}>Loading your notes…</p>}>
        <div data-classwork-notes-opening="" style={{ padding: '14px 12px', maxWidth: 760, margin: '0 auto' }}>
          {createElement(Cards, {
            key: notes.generation,
            lines: notes.lines,
            draftKey: notes.draftKey,
            ...(globalThis.__NOTES_WATCH_IT__ ? { watch: notes.watch } : {}),
            ...notesSupports(studentProfile),
            finish: ({ last, left, start }) => (
              <>
                {last && left > 0 ? <span data-notes-left="" style={{ lineHeight: 1.5 }}>{left === 1 ? '1 blank is' : `${left} blanks are`} still empty. You can finish later: press Notes.</span> : null}
                <button type="button" data-notes-start="" onClick={() => go(start)} style={{ minHeight: 44, padding: '8px 16px', borderRadius: 999, marginLeft: 'auto', fontWeight: 800, cursor: 'pointer', border: '1px solid var(--mm-primary)', background: last ? 'var(--mm-primary)' : 'var(--mm-surface)', color: last ? 'var(--mm-on-primary)' : 'var(--mm-primary-text)' }}>{last ? 'Start Classwork' : 'Go to Classwork'}</button>
              </>
            ),
          })}
        </div>
      </Suspense>
    </NotesBoundary>
  );
}
