/*
 * ANSWERS THAT ARRIVED AFTER THE CLOSE. They are not in the grade until the
 * teacher counts them. The server decides what is listed and what counting
 * does (functions/gradingFunctions.js reviewLateAnswers).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { decideLateAnswers, listLateAnswers } from '../../services/persistenceRecoveryService.js';
import { STUDENT_NAME_UNAVAILABLE, resolveRosterStudentName, studentIdLabel } from '../../platform/studentName.js';
import './teacherWorkspace.css';
import './next/teacherNext.css';
import { LATE_ANSWERS_PER_REQUEST, decisionText, groupLateAnswers, questionsText } from '../../platform/teacher/lateAnswers.js';

const clock = (value) => (value ? new Date(value).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'an unknown time');

/**
 * `classIds` the classes to list; `identityIndex` and `assignments` the page's
 * own, which name each student and assignment. `quiet` draws nothing until something waits.
 */
export default function LateAnswersPanel({ classIds = [], identityIndex = null, assignments = [], quiet = false }) {
  const wanted = classIds.join('|');
  const [state, setState] = useState({ status: 'loading', answers: [], truncated: false });
  const [busy, setBusy] = useState('');
  const [asking, setAsking] = useState('');
  const [notice, setNotice] = useState('');
  const latest = useRef(0);

  const load = useCallback(async () => {
    latest.current += 1;
    const request = latest.current;
    const ids = wanted ? wanted.split('|') : [];
    setState((current) => ({ ...current, status: 'loading' }));
    try {
      const list = ids.length ? await listLateAnswers({ classIds: ids }) : { answers: [], truncated: false };
      if (request === latest.current) setState({ status: 'ready', answers: list.answers, truncated: list.truncated });
    } catch {
      if (request === latest.current) setState({ status: 'failed', answers: [], truncated: false });
    }
  }, [wanted]);
  useEffect(() => {
    load();
    return () => { latest.current += 1; };
  }, [load]);

  const nameOf = (studentId) => {
    const name = resolveRosterStudentName({ studentId, index: identityIndex instanceof Map ? identityIndex : null, lastFirst: false });
    return name === STUDENT_NAME_UNAVAILABLE ? `${name} · ${studentIdLabel(String(studentId))}` : name;
  };
  const titleOf = (assignmentId) => assignments.find((assignment) => assignment.id === assignmentId)?.title || 'An assignment';
  const rows = useMemo(() => groupLateAnswers(state.answers), [state.answers]);

  const decide = async (row, count) => {
    if (busy) return;
    setBusy(row.key);
    setNotice('');
    try {
      const results = [];
      for (let at = 0; at < row.receiptIds.length; at += LATE_ANSWERS_PER_REQUEST) {
        // eslint-disable-next-line no-await-in-loop
        const done = await decideLateAnswers({ classId: row.classId, receiptIds: row.receiptIds.slice(at, at + LATE_ANSWERS_PER_REQUEST), count });
        results.push(...done.results);
      }
      setNotice(`${nameOf(row.studentId)}: ${decisionText({ count, results })}`);
    } catch (error) {
      setNotice(`${nameOf(row.studentId)}: ${error?.code === 'functions/permission-denied' ? 'this student is no longer in this class.' : 'this could not be saved. Try again.'}`);
    }
    setAsking('');
    setBusy('');
    await load();
  };

  if (quiet && !notice && rows.length === 0 && state.status !== 'failed') return null;
  return (
    <section aria-labelledby="late-answers-title" className="tn-needs">
      <h3 id="late-answers-title" className="tn-needs__title">
        Answers that arrived after the close {state.status === 'ready' && <span className="tw-muted">({rows.length}{state.truncated ? '+' : ''})</span>}
      </h3>
      <details className="tn-help">
        <summary>How this works</summary>
        <p>
          These answers reached MathMaster after the assignment closed, and MathMaster had no saved copy from before the close.
          They are not in the grade. The time a student finished comes from the student&apos;s own device, so MathMaster cannot check it.
          If you count them, they are marked like any other answer.
        </p>
      </details>
      {state.status === 'loading' && <p role="status" className="tn-empty">Checking for late answers…</p>}
      {state.status === 'failed' && <p role="alert" className="tn-empty">Late answers could not be read. <button type="button" className="tw-link" onClick={load}>Try again</button></p>}
      {state.status === 'ready' && rows.length === 0 && <p className="tn-empty">No answer is waiting.</p>}
      <p role="status" className="tw-small">{notice}</p>
      <ul className="tn-needs__list">
        {rows.map((row) => (
          <li key={row.key} className="tn-needs__row">
            <span className="tn-needs__what">
              <strong>{nameOf(row.studentId)}</strong>
              <span> · {titleOf(row.assignmentId)} · {questionsText(row.questions)}</span>
              <span className="tw-muted"> · closed {clock(row.closedAt)} · the device says finished {clock(row.deviceSaysAt)} · arrived {clock(row.arrivedAt)}</span>
            </span>
            {asking === row.key ? (
              <span className="tw-row">
                <span className="tw-small">This cannot be undone here.</span>
                <button type="button" className="tw-btn tw-btn--sm" disabled={Boolean(busy)} onClick={() => decide(row, false)}>{busy === row.key ? 'Saving…' : 'Yes, do not count'}</button>
                <button type="button" className="tw-btn tw-btn--sm" disabled={Boolean(busy)} onClick={() => setAsking('')}>Cancel</button>
              </span>
            ) : (
              <span className="tw-row">
                <button type="button" className="tw-btn tw-btn--sm tw-btn--primary" disabled={Boolean(busy)} onClick={() => decide(row, true)}>{busy === row.key ? 'Saving…' : 'Count them'}</button>
                <button type="button" className="tw-btn tw-btn--sm" disabled={Boolean(busy)} onClick={() => setAsking(row.key)}>Do not count</button>
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
