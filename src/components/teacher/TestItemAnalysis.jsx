// SECURE TEST ITEM ANALYSIS: a released Test's facts, by item and by TEKS
// (docs/plans/2026-12-17-recommendations-from-student-data.md, 8.1 item 7 and
// section 10). Just the counts: no suggestion, no AI, no student named.
//
// Opened from TestCycleControls, which loads this file only when the teacher
// opens it, and offers it only when the Test's listing says the analysis may
// be opened (listTeacherTestCycleRecords' itemAnalysis: the recommendations
// switch is on for the teacher's district). The server answers for the
// teacher's own classes only; under the minimum number of students, a share
// correct is not shown, only the counts.
import React, { useEffect, useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase.js';

// The call lives here, in this lazily loaded file, and not in
// services/testCycleService.js: that file is on the teacher's first load, and
// the switch off must add nothing to it. (For the same reason this file
// imports nothing TestCycleControls shares, which would split it into a chunk
// of its own: the server's refusals are already sentences a teacher can read.)
const getTestItemAnalysis = ({ assignmentId, stage, classId }) => httpsCallable(functions, 'getTestItemAnalysis', { timeout: 130000 })({
  assignmentId, stage, ...(classId ? { classId } : {}),
}).then((response) => response.data);

const cell = { padding: '6px 8px', borderBottom: '1px solid var(--mm-border)', textAlign: 'left', verticalAlign: 'top' };
const number = { ...cell, textAlign: 'right', fontVariantNumeric: 'tabular-nums' };

// "texas:A.2A" is how a TEKS is kept; "A.2A" is how every other screen writes it.
const teksCode = (key) => String(key).replace(/^texas:/i, '');

const shareText = (entry, minimum) => (entry.percentCorrect === null || entry.percentCorrect === undefined
  ? `Too few to read (fewer than ${minimum})`
  : `${entry.percentCorrect}%`);

const notes = (entry) => [
  entry.unanswered ? `${entry.unanswered} left blank` : '',
  entry.ungraded ? `${entry.ungraded} not yet marked` : '',
].filter(Boolean).join('; ');

/** The counts themselves, for a result from getTestItemAnalysis. */
export function ItemAnalysisResult({ result, stageLabel }) {
  const minimum = result?.minimumAnswered ?? 8;
  return (
    <>
      {Array.isArray(result.tooManyToCount) && result.tooManyToCount.length > 0 && (
        <p role="status" data-item-analysis-too-many>
          Too many to count, and not counted here: {result.tooManyToCount.map((entry) => entry.name || entry.classId).join(', ')}.
        </p>
      )}
      {!result.released && (
        <p role="status">
          No released {stageLabel.toLowerCase()} results in your classes yet
          {result.notYetReleased ? ` (${result.notYetReleased} finished or in progress, not released)` : ''}.
        </p>
      )}
      {result.released && (
        <>
          <p style={{ margin: '8px 0' }}>
            {result.students} released result{result.students === 1 ? '' : 's'}
            {result.classes?.length ? ` in ${result.classes.map((entry) => `${entry.name || entry.classId} (${entry.students})`).join(', ')}` : ''}
            {result.notYetReleased ? `; ${result.notYetReleased} not released yet, and not counted` : ''}.
            {' '}A share correct is shown only when at least {minimum} students answered.
          </p>
          <div role="region" aria-label="Item analysis by question" tabIndex={0} style={{ overflowX: 'auto' }}>
            <table data-item-analysis-items style={{ borderCollapse: 'collapse', width: '100%', fontSize: '0.9rem' }}>
              <caption style={{ textAlign: 'left', fontWeight: 600, padding: '4px 0' }}>By question</caption>
              <thead>
                <tr>
                  <th scope="col" style={cell}>Question</th>
                  <th scope="col" style={cell}>TEKS</th>
                  <th scope="col" style={number}>Answered</th>
                  <th scope="col" style={number}>Correct</th>
                  <th scope="col" style={number}>Share correct</th>
                  <th scope="col" style={cell}>Also</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((entry) => (
                  <tr key={entry.item}>
                    <th scope="row" style={cell}>{entry.number ? `${entry.number}. ` : ''}{entry.label || entry.item}</th>
                    <td style={cell}>{entry.teks.map(teksCode).join(', ') || '—'}</td>
                    <td style={number}>{entry.answered}</td>
                    <td style={number}>{entry.correct}</td>
                    <td style={number}>{shareText(entry, minimum)}</td>
                    <td style={cell}>{notes(entry)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div role="region" aria-label="Item analysis by TEKS" tabIndex={0} style={{ overflowX: 'auto', marginTop: 12 }}>
            <table data-item-analysis-teks style={{ borderCollapse: 'collapse', width: '100%', fontSize: '0.9rem' }}>
              <caption style={{ textAlign: 'left', fontWeight: 600, padding: '4px 0' }}>By TEKS</caption>
              <thead>
                <tr>
                  <th scope="col" style={cell}>TEKS</th>
                  <th scope="col" style={number}>Questions</th>
                  <th scope="col" style={number}>Students</th>
                  <th scope="col" style={number}>Answers correct</th>
                  <th scope="col" style={number}>Share correct</th>
                  <th scope="col" style={cell}>Also</th>
                </tr>
              </thead>
              <tbody>
                {result.teks.map((entry) => (
                  <tr key={entry.teks}>
                    <th scope="row" style={cell}>{teksCode(entry.teks)}</th>
                    <td style={number}>{entry.items}</td>
                    <td style={number}>{entry.studentsAnswered}</td>
                    <td style={number}>{entry.correct} of {entry.answered}</td>
                    <td style={number}>{shareText(entry, minimum)}</td>
                    <td style={cell}>{notes(entry)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

export default function TestItemAnalysis({ assignmentId, stage, stageLabel, classId = null, onClose }) {
  const [state, setState] = useState({ loading: true, result: null, error: '' });

  useEffect(() => {
    let live = true;
    setState({ loading: true, result: null, error: '' });
    getTestItemAnalysis({ assignmentId, stage, classId })
      .then((result) => { if (live) setState({ loading: false, result, error: '' }); })
      .catch((error) => {
        if (live) setState({ loading: false, result: null, error: `The item analysis could not be opened. ${String(error?.message || '').trim() || 'Try again.'}` });
      });
    return () => { live = false; };
  }, [assignmentId, stage, classId]);

  const { loading, result, error } = state;
  return (
    <section
      data-test-item-analysis={stage}
      aria-label={`${stageLabel} item analysis`}
      style={{ marginTop: 12, padding: 12, border: '1px solid var(--mm-border)', borderRadius: 10, background: 'var(--mm-surface)', color: 'var(--mm-text)', minWidth: 0 }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'baseline', justifyContent: 'space-between' }}>
        <h4 style={{ margin: 0, fontSize: '1rem' }}>{stageLabel} item analysis</h4>
        <button type="button" onClick={onClose} style={{ minHeight: 44, padding: '0 12px' }}>Close</button>
      </div>
      {loading && <p role="status">Counting released results…</p>}
      {error && <p role="alert" style={{ color: 'var(--mm-error-text)' }}>{error}</p>}
      {result && <ItemAnalysisResult result={result} stageLabel={stageLabel} />}
    </section>
  );
}
