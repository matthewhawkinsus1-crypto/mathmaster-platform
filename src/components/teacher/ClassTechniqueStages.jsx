import { useCallback, useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase.js';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';

/*
 * CALCULATOR TECHNIQUES: HOW THE CLASS DID ON EACH STAGE, in an assignment's
 * results (docs/plans/2026-12-17-staar-calculator-technique-trainings.md,
 * section 10 item 5).
 *
 * Drawn only in a build with CALCULATOR_TECHNIQUES on, and only for an
 * assignment that has a technique item (gradebookTabView.jsx). It asks the
 * server when the teacher presses the button, never on its own: the counts
 * are the server's (listClassTechniqueStages), from the stage verdicts it
 * recomputed from each student's calculator state. It shows counts only and
 * writes nothing.
 *
 * A technique item is not recovered from a draft: a student whose work never
 * reached the server is not in these counts, and Restore a student's saved
 * work does not bring a technique item back.
 */
const small = { fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)', lineHeight: 1.45 };
const cell = { padding: '7px 9px', borderTop: '1px solid var(--mm-border)', verticalAlign: 'top', fontSize: 'calc(12.5 * var(--mm-px))', textAlign: 'left' };
const head = { ...cell, borderTop: 'none', fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, letterSpacing: '.04em', textTransform: 'uppercase', color: 'var(--mm-text-muted)' };
const number = { ...cell, textAlign: 'right', fontVariantNumeric: 'tabular-nums' };

const MODE_WORDS = { learn: 'Learn mode', show: 'Show mode' };
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

const listClassTechniqueStages = (data) => httpsCallable(functions, 'listClassTechniqueStages')(data).then((response) => response.data);

export default function ClassTechniqueStages({ assignment = null, classId = '', load = listClassTechniqueStages }) {
  const [state, setState] = useState({ status: 'idle', report: null, error: '' });
  const ask = useCallback(() => {
    setState({ status: 'loading', report: null, error: '' });
    load({ assignmentId: assignment?.id, classId })
      .then((report) => setState({ status: 'ready', report, error: '' }))
      .catch((error) => setState({ status: 'error', report: null, error: String(teacherErrorSentence(error, 'The counts could not be loaded.')) }));
  }, [assignment?.id, classId, load]);
  if (!assignment?.id || !classId) return null;
  const { status, report, error } = state;
  return (
    <section data-class-technique-stages="" aria-labelledby="class-technique-stages" style={{ textAlign: 'left', margin: '16px 0', padding: '12px 14px', borderRadius: 9, border: '1px solid var(--mm-border)', background: 'var(--mm-surface)' }}>
      <h3 id="class-technique-stages" style={{ margin: 0, fontSize: 'calc(15 * var(--mm-px))' }}>Calculator techniques: each stage, for the class</h3>
      <p style={{ ...small, margin: '4px 0 0' }}>
        For each calculator technique question, how many students did each stage of the routine. Counted by the server from what the calculator showed, not from what was typed. A technique question is not recovered from a saved draft, so work that never reached the server is not counted.
      </p>
      {/* Not `disabled` while counting: a disabled button drops the keyboard's focus to the page. */}
      <div style={{ marginTop: 10 }}>
        <button type="button" onClick={status === 'loading' ? undefined : ask} aria-disabled={status === 'loading'} aria-busy={status === 'loading'} style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid var(--mm-border-strong)', background: 'var(--mm-surface-control)', color: 'var(--mm-primary-text)', fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))' }}>
          {status === 'ready' ? 'Count again' : status === 'loading' ? 'Counting…' : 'Count the stages'}
        </button>
      </div>
      {status === 'error' && <p role="alert" data-class-technique-error="" style={{ margin: '8px 0 0', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-error-text)' }}>{error}</p>}
      {status === 'ready' && report && (
        <div role="status" aria-live="polite">
          {report.truncated && <p style={{ ...small, margin: '8px 0 0' }}>This class has more students than one count covers; the first {report.studentCount} are counted.</p>}
          {!report.items?.length && <p data-class-technique-none="" style={{ margin: '8px 0 0', fontSize: 'calc(13 * var(--mm-px))' }}>This assignment has no calculator technique question.</p>}
          {(report.items || []).map((item) => (
            <div key={item.questionIndex} data-technique-question={item.questionIndex} style={{ marginTop: 12 }}>
              <h4 style={{ margin: 0, fontSize: 'calc(13.5 * var(--mm-px))' }}>
                Question {item.number}: {item.label} <span style={{ ...small, fontWeight: 400 }}>· {item.catalogNumber} · {MODE_WORDS[item.mode] || item.mode}</span>
              </h4>
              <p style={{ ...small, margin: '2px 0 0', color: 'var(--mm-text)' }}>
                {plural(item.attempted, 'student', 'students')} answered; {item.allStagesPassed} did every stage.
                {item.overridden > 0 && ` ${plural(item.overridden, 'grade was', 'grades were')} changed by a teacher; the counts show the routine as the server checked it.`}
                {item.notServerGraded > 0 && ` ${plural(item.notServerGraded, 'answer was', 'answers were')} not checked by the server and ${item.notServerGraded === 1 ? 'is' : 'are'} not counted.`}
              </p>
              <div role="region" aria-label={`Question ${item.number}: stages, scrollable`} tabIndex={0} style={{ overflowX: 'auto', marginTop: 4 }}>
                <table aria-label={`Question ${item.number}: students who did each stage`} style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th scope="col" style={head}>Stage</th>
                      <th scope="col" style={{ ...head, textAlign: 'right' }}>Did it</th>
                      <th scope="col" style={{ ...head, textAlign: 'right' }}>Not yet</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.stages.map((stage) => (
                      <tr key={stage.id} data-technique-stage={stage.id}>
                        <th scope="row" style={{ ...cell, fontWeight: 700 }}>{stage.label}</th>
                        <td style={number}>{stage.passed}</td>
                        <td style={number}>{stage.notPassed}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
