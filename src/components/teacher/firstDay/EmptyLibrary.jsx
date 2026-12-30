/*
 * THE LIBRARY BEFORE ITS FIRST LESSON: the starter lesson, and the way to
 * bring one's own (docs/plans/2026-12-29-new-teacher-first-day.md). Fetched
 * only when a Library with no lesson at all is opened, inside the switch.
 *
 * "Look it over" hands the lesson to the review an uploaded file goes to.
 * Nothing is saved here: the review's own Create does that, for the teacher's
 * own district.
 */
import { useState } from 'react';
import { STARTER_LESSON_SOURCE, starterLessonSummary, starterLessonText } from '../../../platform/teacher/firstDay/starterLesson.js';
import '../teacherWorkspace.css';

export default function EmptyLibrary({ onJsonReady, onOpenAssignments }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const { title, questions, minutes } = starterLessonSummary();
  const lookItOver = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const result = await onJsonReady({ text: starterLessonText(), sourceName: STARTER_LESSON_SOURCE });
      if (!result?.ok) setFailed(true);
    } catch (error) {
      console.error('The starter lesson could not be opened:', error);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div style={{ textAlign: 'left' }}>
      <h2 style={{ margin: '0 0 16px' }}>Library</h2>
      <section aria-labelledby="starter-lesson" className="tw-card" style={{ padding: '16px 18px', marginBottom: 16 }}>
        <h3 id="starter-lesson" style={{ margin: '0 0 6px', fontSize: 'calc(17 * var(--mm-px))' }}>Start with a ready lesson</h3>
        <p style={{ margin: '0 0 12px' }}>Your Library is empty. This lesson is ready to use: look it over, change what you like, then give it to a class. Nothing is saved until you create it.</p>
        <p style={{ margin: '0 0 12px' }}><strong>{title}</strong><br /><span className="tw-small tw-muted">Algebra I · {questions} questions · about {minutes} minutes</span></p>
        <button type="button" className="tw-btn tw-btn--primary" disabled={busy} onClick={lookItOver}>{busy ? 'Opening…' : 'Look it over'}</button>
        {failed && <p role="alert" style={{ margin: '10px 0 0' }}>The lesson could not be opened. Try again.</p>}
      </section>
      <p className="tw-row" style={{ margin: 0 }}>
        <span>Have a lesson of your own? Bring it in under Assignments.</span>
        <button type="button" className="tw-btn tw-btn--sm" onClick={onOpenAssignments}>Open Assignments</button>
      </p>
    </div>
  );
}
