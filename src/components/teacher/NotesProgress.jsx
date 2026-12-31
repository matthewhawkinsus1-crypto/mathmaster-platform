import { useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase.js';

/*
 * WHO FINISHED THE NOTES, on an assignment's details page, for one class.
 *
 * Drawn only in a build with NOTES_PROGRESS on, and only for an assignment
 * whose notes are on (AssignmentHub.jsx). It asks when the teacher presses the
 * button, never on its own: the counts are the server's
 * (getClassNotesProgress), and no word a student filled in comes with them.
 * Not a grade, and nothing here writes.
 */
const askServer = (data) => httpsCallable(functions, 'getClassNotesProgress')(data).then((response) => response.data);

// Who has not started comes first: they are who the teacher is looking for.
const ORDER = ['notStarted', 'notKnown', 'started', 'finished'];
const times = (count) => (count === 1 ? 'once' : `${count} times`);
const stateWords = (row, blanks) => (row.state === 'finished' ? 'Finished' : row.state === 'started' ? (blanks ? `Started · ${row.filled} of ${blanks} blanks` : 'Started') : row.state === 'notKnown' ? 'Not known' : 'Not started yet');

export default function NotesProgress({ assignmentId, classId, classLabel, roster, nameOf, load = askServer }) {
  const [state, setState] = useState({ loading: false, report: null, error: '' });
  const { loading, report, error } = state;
  const ask = () => {
    if (loading) return;
    setState({ loading: true, report, error: '' });
    load({ assignmentId, classId })
      .then((next) => setState({ loading: false, report: next, error: '' }))
      .catch((failure) => setState({ loading: false, report, error: String(failure?.message || 'Try again.') }));
  };
  const place = new Map(roster.map((student, index) => [student.id, index]));
  const named = new Map(roster.map((student) => [student.id, nameOf(student)]));
  const rows = [...(report?.students || [])].sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state)
    || (place.get(a.studentId) ?? roster.length) - (place.get(b.studentId) ?? roster.length));
  const count = (which) => rows.filter((row) => row.state === which).length;
  return (
    <section className="tw-stack" style={{ gap: 8 }} aria-labelledby="assignment-hub-notes" data-notes-progress="">
      <h3 id="assignment-hub-notes" className="tw-card__title">Notes <span className="tw-small tw-muted" style={{ fontWeight: 600 }}>not graded</span></h3>
      <p role="status" data-notes-progress-line="" style={{ margin: 0, fontWeight: 700 }}>
        {!report ? '' : !report.notes ? 'This assignment has no notes now.' : !rows.length ? `${classLabel} has no students.`
          : `${count('finished')} of ${rows.length} finished. ${count('started')} started. ${count('notStarted')} not started yet.${count('notKnown') ? ` ${count('notKnown')} not known.` : ''}`}
      </p>
      {rows.length > 0 && (
        <ul data-notes-progress-list="" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
          {rows.map((row) => (
            <li key={row.studentId} data-notes-progress-state={row.state} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '2px 12px' }}>
              <span style={{ overflowWrap: 'anywhere' }}>{named.get(row.studentId) || 'A student not on this list yet'}</span>
              <span className="tw-small tw-muted">{stateWords(row, report.blanks)}{row.shown > 0 ? ` · used Show me ${times(row.shown)}` : ''}</span>
            </li>
          ))}
        </ul>
      )}
      {count('notKnown') > 0 && <p className="tw-small" style={{ margin: 0 }}>Not known: this student has so much saved work on this assignment that the notes may no longer be in it. Ask the student.</p>}
      {report?.truncated && <p className="tw-small" style={{ margin: 0 }}>This class has more students than one count covers. Some are not shown.</p>}
      {error && <p role="alert" className="tw-small" style={{ margin: 0 }}>Could not load the notes: {error}</p>}
      <div className="tw-row">
        {/* Not `disabled` while loading: a disabled button drops the keyboard's focus to the page. */}
        <button type="button" className="tw-btn tw-btn--sm" data-notes-progress-ask="" aria-disabled={loading} aria-busy={loading} onClick={ask}>
          {loading ? 'Loading…' : report ? 'Refresh' : 'See who finished the notes'}
        </button>
        {report && <span className="tw-small tw-muted">As of {new Date(report.generatedAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}, from work that has reached MathMaster. A student who only read the cards shows as not started.</span>}
      </div>
    </section>
  );
}
