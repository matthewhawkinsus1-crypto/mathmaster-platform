import React, { useCallback, useEffect, useState } from 'react';
import { listProctorExamSessions, proctorExamAction } from '../../services/secureExamService.js';
import { STUDENT_NAME_UNAVAILABLE, formatStudentLabel, resolveRosterStudentName } from '../../platform/studentName.js';
import { proctorSessionControls, proctorSessionStatus } from '../../platform/assessment/secureExamNavigationModel.js';
import { proctorSubmitQuestion } from '../../platform/assessment/proctorSubmitQuestion.js';
import { useToast } from '../../ui/Toast.jsx';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';

// The roster name, or "Name unavailable · ID x" so two nameless students stay
// distinguishable — never the bare id standing in for a name.
const rosterStudentLabel = (studentId, students, historicalName = '') => {
  const name = resolveRosterStudentName({ studentId, students, historicalName });
  return name === STUDENT_NAME_UNAVAILABLE ? formatStudentLabel(String(studentId ?? '')) : name;
};

// What the release button releases, said on it. A practice test: the score,
// the answers and the worked solutions. A course Test: the score, the
// student's own answers and their recorded grade; its correct answers and
// worked solutions follow once the class has finished (or the teacher releases
// them from the Test Cycle panel).
const releaseLabel = (session) => (session?.courseTest
  ? 'Release score and grade (answers follow when the class is done)'
  : 'Release score, answers and solutions');

// A status's colour is a theme token, so it holds its contrast on the dark
// theme's rows too: the fixed light-theme blue read 2.13:1 there.
const STATUS_TONE_COLOR = Object.freeze({
  locked: 'var(--mm-error-text)',
  done: 'var(--mm-success-text)',
  neutral: 'var(--mm-info-text)',
});
const statusColor = (tone) => STATUS_TONE_COLOR[tone] || STATUS_TONE_COLOR.neutral;

export const ProctorLiveMonitor = ({ examType = '', students = [] }) => {
  const [sessions, setSessions] = useState([]);
  // Whether the list was ever read: before that "no sessions" is not known, and must not be said.
  const [read, setRead] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const { confirm } = useToast();
  const refresh = useCallback(async () => {
    try { const result = await listProctorExamSessions(examType ? { examType } : {}); setSessions(result.sessions || []); setRead(true); setError(''); }
    catch (refreshError) { console.warn('The tests in progress could not be read:', refreshError); setError(teacherErrorSentence(refreshError)); }
  }, [examType]);

  useEffect(() => { refresh(); const id = window.setInterval(refresh, 10000); return () => window.clearInterval(id); }, [refresh]);
  const act = async (session, action, extra = {}) => {
    setBusyId(session.examSessionId); setError('');
    try { await proctorExamAction({ examSessionId: session.examSessionId, action, ...extra }); await refresh(); }
    catch (actionError) { console.warn('The proctor action failed:', actionError); setError(teacherErrorSentence(actionError, 'The proctor action failed. Try again.')); }
    finally { setBusyId(''); }
  };
  const submitAfterAsking = async (session) => {
    if (await confirm(proctorSubmitQuestion(session, rosterStudentLabel(session.studentId, students, session.studentName)))) await act(session, 'forceSubmit');
  };

  // Submit ends the student's test, so it stands apart from Pause and +5 min, in the danger colour.
  return <section style={{ textAlign: 'left' }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}><div><h2 style={{ marginBottom: 4 }}>Live proctor monitor</h2><p style={{ margin: 0, color: 'var(--mm-text-muted)' }}>Controls require the signed-in teacher role; there is no browser-stored proctor PIN.</p></div><button type="button" onClick={refresh} className="tw-btn tw-btn--sm">Refresh</button></div>{error && <p role="alert" style={{ color: 'var(--mm-error-text)' }}>{error}</p>}<div role="region" aria-label="Live proctor monitor sessions" tabIndex={0} style={{ overflowX: 'auto', marginTop: 18 }}><table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}><thead><tr>{['Student', 'Exam', 'Status', 'Progress', 'Integrity', 'Proctor actions'].map((label) => <th key={label} style={{ textAlign: 'left', padding: 9, borderBottom: '2px solid var(--mm-border)' }}>{label}</th>)}</tr></thead><tbody>{sessions.map((session) => { const terminal = ['submitted', 'force_submitted', 'time_expired'].includes(session.status); const { canUnlock, canPause, canAddTime } = proctorSessionControls(session); const shown = proctorSessionStatus(session.status); return <tr key={session.examSessionId}><td style={{ padding: 9, borderBottom: '1px solid var(--mm-border-soft)' }}>{rosterStudentLabel(session.studentId, students, session.studentName)}<div style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{session.classPeriod}</div></td><td style={{ padding: 9, borderBottom: '1px solid var(--mm-border-soft)' }}>{session.title}</td><td style={{ padding: 9, borderBottom: '1px solid var(--mm-border-soft)', color: statusColor(shown.tone), fontWeight: 800 }} data-proctor-status={shown.status}>{shown.label}</td><td style={{ padding: 9, borderBottom: '1px solid var(--mm-border-soft)' }}>{session.answeredQuestions}/{session.requiredQuestions}</td><td style={{ padding: 9, borderBottom: '1px solid var(--mm-border-soft)' }}>{session.violationCount || 0}</td><td style={{ padding: 9, borderBottom: '1px solid var(--mm-border-soft)' }}><div style={{ display: 'flex', gap: 6, flexWrap: terminal ? 'wrap' : 'nowrap', whiteSpace: terminal ? 'normal' : 'nowrap' }}>{canUnlock && <button type="button" className="tw-btn tw-btn--sm" disabled={busyId === session.examSessionId} onClick={() => act(session, 'unlock')}>Unlock</button>}{canPause && <button type="button" className="tw-btn tw-btn--sm" disabled={busyId === session.examSessionId} onClick={() => act(session, 'lock')}>Pause</button>}{canAddTime && <button type="button" className="tw-btn tw-btn--sm" disabled={busyId === session.examSessionId} onClick={() => act(session, 'extendTime', { minutes: 5 })}>+5 min</button>}{!terminal && <button type="button" className="tw-btn tw-btn--sm tw-btn--danger" style={{ marginLeft: 18 }} disabled={busyId === session.examSessionId} onClick={() => submitAfterAsking(session)}>Submit</button>}{terminal && !session.feedbackReleased && <button type="button" className="tw-btn tw-btn--sm" disabled={busyId === session.examSessionId} onClick={() => act(session, 'releaseFeedback')}>{releaseLabel(session)}</button>}{session.feedbackReleased && <span style={{ color: 'var(--mm-success-text)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800 }}>Released</span>}</div></td></tr>; })}{!sessions.length && <tr><td colSpan="6" style={{ padding: 24, textAlign: 'center', color: 'var(--mm-text-muted)' }}>{read ? 'No secure exam sessions yet.' : error ? 'The tests in progress could not be read.' : 'Reading the tests in progress…'}</td></tr>}</tbody></table></div></section>;
};

export default ProctorLiveMonitor;
