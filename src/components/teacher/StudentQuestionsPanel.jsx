import { useEffect, useMemo, useState } from 'react';
import { db } from '../../firebase.js';
// MathText draws each prompt, with MathLive: it arrives on demand, and the
// panel draws its questions once it is here (below; app/teacher/teacherPanels.js).
import { promptMath } from '../../app/teacher/teacherPanels.js';
import { useOnDemandCode } from '../../app/teacher/onDemandCode.js';
import { getStoredAssignmentQuestions } from '../../platform/contract/storedAssignmentV5.js';
import { ANSWER_TEXT_MAX, TEACHER_QUESTIONS_SHOWN, cleanQuestionText, hasFollowUp, sortQuestions, teacherQuestionPlace } from '../../platform/supports/askTeacher.js';
import { waitingQuestionsReport } from '../../platform/supports/waitingQuestions.js';
import { answerTeacherQuestion, openTeacherQuestionsQuery, watchQuestions } from '../../platform/supports/askTeacherStore.js';
import { STUDENT_NAME_UNAVAILABLE, resolveRosterStudentName, studentIdLabel, studentIdentityIndexFor } from '../../platform/studentName.js';

/*
 * QUESTIONS STUDENTS LEFT FOR YOU (student pass 3, HELP-5, decision D6).
 *
 * Outside class time a student's "Ask my teacher" becomes a short question
 * about one question of an assignment. They arrive here, on Teacher Home —
 * the page a teacher opens first and already watches for raised hands (the
 * live monitor below) — rather than on a new screen: one folded panel that
 * says how many are waiting, and an answer box under each. The answer goes
 * back to the student on that question and in Review My Work.
 *
 * Folded by default and never on the projector's tiles: these are a
 * student's own words, so they show only when the teacher opens them.
 */
const button = { padding: '7px 12px', border: '1px solid var(--mm-border)', borderRadius: 7, background: 'var(--mm-surface)', fontWeight: 800, cursor: 'pointer' };
const wrap = { margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' };

const askedAt = (value) => {
  const ms = typeof value?.toMillis === 'function' ? value.toMillis() : Number(value);
  return Number.isFinite(ms) && ms > 0
    ? new Date(ms).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })
    : '';
};

// Exported so a test can draw one row (a follow-up's context) without Firestore.
export function QuestionRow({ question, place, studentName, studentIdText, prompt, teacherEmail, onOpenStudent, onAnswered, MathText = null }) {
  const [answer, setAnswer] = useState('');
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const fieldId = `student-question-answer-${question.id}`;
  const words = cleanQuestionText(answer, ANSWER_TEXT_MAX);
  const followUp = hasFollowUp(question);
  // Who wrote the earlier answer. After a class changes teachers, a follow-up
  // reaches the teacher who has the class now (dc16bfa9; a waiting one moves
  // with the handover), and that teacher did not write the answer above it.
  const earlierAnswerMine = !question.answeredBy
    || String(question.answeredBy).trim().toLowerCase() === String(teacherEmail || '').trim().toLowerCase();

  const send = async (event) => {
    event.preventDefault();
    if (!words || sending) return;
    setSending(true);
    setFailed(false);
    try {
      await answerTeacherQuestion(db, { questionId: question.id, answer: words, teacherEmail });
      onAnswered(studentName);
    } catch {
      setFailed(true);
      setSending(false);
    }
  };

  return (
    <li data-student-question="" style={{ listStyle: 'none', padding: '12px 14px', borderRadius: 10, border: '1px solid var(--mm-border)', background: 'var(--mm-surface)', display: 'grid', gap: 6, minWidth: 0 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
        <strong style={{ color: 'var(--mm-text-strong)' }}>
          {studentName}
          {studentIdText ? <span style={{ fontWeight: 600, color: 'var(--mm-text-muted)' }}> · {studentIdText}</span> : null}
        </strong>
        <span className="tw-small tw-muted">{askedAt(question.createdAt)}</span>
      </div>
      <div className="tw-small tw-muted">
        {place.title} · {place.label}
      </div>
      {prompt && MathText ? (
        <details>
          <summary style={{ cursor: 'pointer', fontWeight: 700, color: 'var(--mm-primary-text)' }}>The question</summary>
          <MathText as="p" style={{ margin: '6px 0 0', overflowWrap: 'anywhere' }}>{prompt}</MathText>
        </details>
      ) : null}
      {followUp ? (
        <div data-student-follow-up="" style={{ display: 'grid', gap: 4, padding: '8px 10px', borderRadius: 8, background: 'var(--mm-surface-tint, var(--mm-surface))' }}>
          <span className="tw-small tw-muted" style={{ fontWeight: 700 }}>Follow-up to an earlier question</span>
          <p style={{ ...wrap, color: 'var(--mm-text-muted)' }}>Earlier question: {question.earlierText}</p>
          <p style={{ ...wrap, color: 'var(--mm-text-muted)' }}>{earlierAnswerMine ? 'Your earlier answer' : 'Earlier answer from another teacher'}: {question.earlierAnswer}</p>
        </div>
      ) : null}
      <p style={{ ...wrap, color: 'var(--mm-text-strong)' }}>{followUp ? <strong>Follow-up: </strong> : null}{question.text}</p>
      <form onSubmit={send} style={{ display: 'grid', gap: 6 }}>
        <label htmlFor={fieldId} style={{ fontWeight: 800 }}>Your answer</label>
        <textarea
          id={fieldId}
          value={answer}
          maxLength={ANSWER_TEXT_MAX}
          rows={3}
          onChange={(event) => setAnswer(event.target.value)}
          style={{ width: '100%', boxSizing: 'border-box', padding: 8, borderRadius: 8, border: '1px solid var(--mm-border)', font: 'inherit', background: 'var(--mm-surface)', color: 'var(--mm-text)' }}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <button type="submit" style={{ ...button, background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', borderColor: 'var(--mm-primary-border)' }} disabled={!words || sending}>
            {sending ? 'Sending…' : 'Send answer'}
          </button>
          {onOpenStudent ? <button type="button" style={button} onClick={() => onOpenStudent(question.studentId)}>Open student</button> : null}
          {failed ? <span role="alert" style={{ color: 'var(--mm-danger)', fontWeight: 700 }}>The answer was not sent. Try again.</span> : null}
        </div>
      </form>
    </li>
  );
}

// `onWaiting({ status, count, more })`: for a screen that counts these beside
// its own (the new Home's Grading card): 'loading' until the first answer
// from the server, 'failed' when they could not be read, else how many wait.
export default function StudentQuestionsPanel({ teacherEmail = '', students = [], assignments = [], onOpenStudent = null, withheld = false, onWaiting = null }) {
  const [questions, setQuestions] = useState([]);
  const [unavailable, setUnavailable] = useState(false);
  const [sentNotice, setSentNotice] = useState('');
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    setQuestions([]);
    setUnavailable(false);
    setArrived(false);
    if (!teacherEmail) return undefined;
    return watchQuestions(openTeacherQuestionsQuery(db, { teacherEmail }), (next) => { setQuestions(next); setArrived(true); }, () => setUnavailable(true));
  }, [teacherEmail]);
  const waitingCount = questions.length;
  useEffect(() => {
    if (!onWaiting) return;
    onWaiting(waitingQuestionsReport({ arrived, unavailable, count: waitingCount }));
    // The report is of these three facts; a new callback each render is not news.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrived, unavailable, waitingCount]);

  const identityIndex = useMemo(() => studentIdentityIndexFor(students), [students]);
  const assignmentById = useMemo(() => new Map(assignments.map((assignment) => [assignment.id, assignment])), [assignments]);
  const waiting = sortQuestions(questions);
  // The list loads at most TEACHER_QUESTIONS_SHOWN; answering lets more in.
  const more = questions.length >= TEACHER_QUESTIONS_SHOWN;
  // Any waiting question can draw its prompt through MathText (the prompt is
  // the teacher's own copy of the assignment, which can arrive after the
  // question), so the code is asked for as soon as one waits, withheld too,
  // and the questions are drawn once it is here: the panel appears whole, with
  // no prompt or LaTeX arriving after it (teacher's first load).
  const math = useOnDemandCode(promptMath, waiting.length > 0);

  // While a class is in session or the room tiles are projected: how many,
  // and nothing a click could open (TT26).
  if (withheld) {
    return waiting.length ? (
      <p data-student-questions="" data-withheld="" style={{ margin: '0 0 16px' }}>
        Questions from students{' '}
        <span className="tw-pill" data-tone="warning">{more ? `${TEACHER_QUESTIONS_SHOWN}+` : waiting.length}</span>{' '}
        <span className="tw-small tw-muted" style={{ fontWeight: 600 }}>shown here when no class is in session and the room tiles are off</span>
      </p>
    ) : null;
  }
  if (!waiting.length && !unavailable && !sentNotice) return null;
  if (waiting.length && !math.module) {
    // Code that cannot load (a deploy replaced it) reaches AppErrorBoundary's
    // "MathMaster was just updated" here, where the list needs it.
    if (math.failure) throw math.failure;
    return null;
  }
  return (
    <details className="tw-disclosure" data-student-questions="" style={{ marginBottom: 16 }}>
      <summary>
        Questions from students{' '}
        <span className="tw-pill" data-tone={waiting.length ? 'warning' : 'neutral'}>{more ? `${TEACHER_QUESTIONS_SHOWN}+` : waiting.length}</span>{' '}
        <span className="tw-small tw-muted" style={{ fontWeight: 600 }}>asked outside class · your answer appears on their question and in Review My Work</span>
      </summary>
      <div className="tw-disclosure__body">
        {sentNotice ? <p role="status" style={{ margin: '0 0 10px', color: 'var(--mm-success-text)', fontWeight: 700 }}>{sentNotice}</p> : null}
        {unavailable ? <p role="alert" style={{ margin: '0 0 10px', color: 'var(--mm-danger)' }}>Students’ questions could not be loaded right now.</p> : null}
        {more ? <p style={{ margin: '0 0 10px' }}>Showing {TEACHER_QUESTIONS_SHOWN} waiting questions. Answer these to see the rest.</p> : null}
        {waiting.length ? (
          <ul style={{ margin: 0, padding: 0, display: 'grid', gap: 10 }}>
            {waiting.map((question) => {
              const name = resolveRosterStudentName({ studentId: question.studentId, index: identityIndex });
              const assignment = assignmentById.get(question.assignmentId) || null;
              const prompt = getStoredAssignmentQuestions(assignment || {})[question.questionIndex]?.prompt || '';
              return (
                <QuestionRow
                  key={question.id}
                  question={question}
                  place={teacherQuestionPlace({ assignment, questionLabel: question.questionLabel, questionIndex: question.questionIndex })}
                  studentName={name}
                  studentIdText={name === STUDENT_NAME_UNAVAILABLE ? studentIdLabel(String(question.studentId)) : ''}
                  prompt={typeof prompt === 'string' ? prompt : ''}
                  teacherEmail={teacherEmail}
                  onOpenStudent={onOpenStudent}
                  onAnswered={(studentName) => setSentNotice(`Answer sent to ${studentName}.`)}
                  MathText={math.module.default}
                />
              );
            })}
          </ul>
        ) : !unavailable ? <p style={{ margin: 0 }}>No questions are waiting.</p> : null}
      </div>
    </details>
  );
}
