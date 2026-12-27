import { useMemo, useState } from 'react';
import { summarizeLiveClass } from '../../livePresence.js';
import { compareStudentsByName, formatStudentLabel, formatStudentName, resolveRosterStudentName } from '../../platform/studentName.js';
import { rosterStudentLabel, rosterStudentNameForStorage } from '../../platform/teacher/teacherRosterSummary.js';
import {
  SUPPORT_EVENT_KIND,
  SUPPORT_EVENT_LABEL,
  SUPPORT_EVENT_STAGE,
  SUPPORT_STAGE_LABEL,
  buildArchivedIntegrityReviewSignal,
  buildIntegrityReviewSignal,
  buildParentFollowUpCandidates,
  buildSuggestedSmallGroups,
  buildWatchPracticeList,
  hasDismissedSignal,
  sessionProductivitySignal,
  supportSessionKey,
} from '../../platform/teacher/studentSupportSignals.js';
import { closeIntegrityReviewEvent, openIntegrityReviewList } from '../../platform/teacher/openIntegrityReviewList.js';
import { lacksGradebook } from '../../platform/rewards/practicePassWords.js';

const cardStyle = {
  border: '1px solid var(--mm-border)',
  borderRadius: 10,
  background: 'var(--mm-surface)',
  padding: '12px 13px',
};

const actionButton = {
  minHeight: 34,
  padding: '6px 9px',
  border: '1px solid var(--mm-border)',
  borderRadius: 7,
  background: 'var(--mm-surface)',
  fontWeight: 800,
  fontSize: 'calc(11.5 * var(--mm-px))',
  cursor: 'pointer',
};

const fmt = (value) => {
  const date = new Date(value || '');
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
};

export default function StudentSupportDashboard({
  students = [],
  profilesByStudentId = {},
  // False on Home, which reads no grades: the academic patterns groups are made from were not looked for.
  academicCoverage = true,
  needsAttention = [],
  supportEvents = [],
  sessionSummaries = [],
  // False when those summaries could not be read: an empty list then says nothing about the sessions.
  sessionsRead = true,
  classId = null,
  classPeriod = null,
  nowValue = Date.now(),
  onOpenStudent = null,
  onRecordEvent = null,
}) {
  const [noteStudentId, setNoteStudentId] = useState('');
  // The note picker labels each student by name; two students who share a
  // name (or have none) also show their labelled ID so a note reaches the
  // right one.
  const notePickerStudents = useMemo(() => {
    const sorted = [...students].sort(compareStudentsByName);
    const labels = sorted.map((student) => formatStudentLabel(student, { lastFirst: false }));
    const counts = labels.reduce((map, label) => map.set(label, (map.get(label) || 0) + 1), new Map());
    return sorted.map((student, index) => ({
      student,
      label: counts.get(labels[index]) > 1
        ? formatStudentLabel(student, { lastFirst: false, includeId: true })
        : labels[index],
    }));
  }, [students]);
  const [noteKind, setNoteKind] = useState(SUPPORT_EVENT_KIND.TEACHER_INTERVENTION);
  const [noteText, setNoteText] = useState('');
  const [noteSaving, setNoteSaving] = useState(false);

  const { rows } = useMemo(
    () => summarizeLiveClass(students, { nowValue }),
    [students, nowValue],
  );

  const classEvents = useMemo(() => supportEvents.filter((event) => (
    classId ? event.classId === classId : classPeriod ? event.classPeriod === classPeriod : true
  )), [supportEvents, classId, classPeriod]);

  const classSessions = useMemo(() => sessionSummaries.filter((summary) => (
    classId ? summary.classId === classId : classPeriod ? summary.classPeriod === classPeriod : true
  )), [sessionSummaries, classId, classPeriod]);

  // Historical support rows predate stored human names. Resolve their stable
  // studentId against today's roster before using the historical snapshot;
  // never turn an unresolved identifier into the primary classroom label.
  const resolveName = (studentId, historicalName = '') => resolveRosterStudentName({
    studentId, students, historicalName,
  });
  // What a card shows: the name, or "Name unavailable · ID 101410" — the id is
  // labelled as an id so two students without names are still told apart.
  const labelFor = (studentId, historicalName = '') => rosterStudentLabel({
    studentId, students, historicalName,
  });
  const namedClassEvents = useMemo(() => classEvents.map((event) => ({
    ...event,
    studentName: resolveRosterStudentName({
      studentId: event.studentId, students, historicalName: event.studentName,
    }),
  })), [classEvents, students]);
  const namedClassSessions = useMemo(() => classSessions.map((summary) => ({
    ...summary,
    studentName: resolveRosterStudentName({
      studentId: summary.studentId, students, historicalName: summary.studentName,
    }),
  })), [classSessions, students]);

  const classAlerts = useMemo(() => needsAttention.filter((alert) => (
    !classId || !alert.classId || alert.classId === classId
  )), [needsAttention, classId]);

  const watchList = useMemo(() => buildWatchPracticeList({
    rows,
    profilesByStudentId,
    supportEvents: namedClassEvents,
    nowValue,
    maxStudents: 6,
  }), [rows, profilesByStudentId, namedClassEvents, nowValue]);

  const groups = useMemo(
    () => buildSuggestedSmallGroups({ needsAttention: classAlerts, maxGroups: 4 }),
    [classAlerts],
  );

  const parents = useMemo(() => buildParentFollowUpCandidates({
    needsAttention: classAlerts,
    supportEvents: namedClassEvents,
    sessionSummaries: namedClassSessions,
    nowValue,
  }), [classAlerts, namedClassEvents, namedClassSessions, nowValue]);

  const productivityReviews = useMemo(() => namedClassSessions
    .map((summary) => ({
      summary,
      signal: sessionProductivitySignal(summary, { peerSummaries: namedClassSessions }),
    }))
    .filter((entry) => entry.signal)
    .filter((entry) => {
      const endedAt = Number(entry.summary.endedAt) || 0;
      if (!(endedAt > 0 && nowValue - endedAt <= 7 * 86400000)) return false;
      return !hasDismissedSignal({
        supportEvents: namedClassEvents,
        studentId: entry.summary.studentId,
        assignmentId: entry.summary.assignmentId || null,
        sessionKey: entry.summary.sessionKey || null,
        afterMs: Number(entry.summary.startedAt) || 0,
      });
    })
    .sort((a, b) => Number(b.summary.endedAt || 0) - Number(a.summary.endedAt || 0))
    .slice(0, 8), [namedClassSessions, namedClassEvents, nowValue]);

  const integrity = useMemo(() => {
    const liveEntries = rows
      .filter((row) => !hasDismissedSignal({
        supportEvents: namedClassEvents,
        studentId: row.id,
        assignmentId: row.live?.assignmentId || null,
        sessionKey: supportSessionKey({ studentId: row.id, assignmentId: row.live?.assignmentId, startedAt: row.live?.startedAt }),
        afterMs: Number(row.live?.startedAt) || 0,
      }))
      .map((row) => ({
        key: `live:${row.id}:${row.live?.startedAt || 0}`,
        studentId: row.id,
        studentName: row.nameMissing ? null : row.name,
        assignmentId: row.live?.assignmentId || null,
        assignmentTitle: row.live?.assignmentTitle || null,
        sessionKey: supportSessionKey({ studentId: row.id, assignmentId: row.live?.assignmentId, startedAt: row.live?.startedAt }),
        startedAt: Number(row.live?.startedAt) || 0,
        sourceLabel: 'Live now',
        signal: buildIntegrityReviewSignal({
          row,
          profile: profilesByStudentId[row.id] || null,
        }),
      }))
      .filter((entry) => entry.signal);

    const liveSessionKeys = new Set(liveEntries.map((entry) => entry.sessionKey).filter(Boolean));
    const archivedEntries = namedClassSessions
      .filter((summary) => {
        const endedAt = Number(summary.endedAt) || 0;
        return endedAt > 0 && nowValue - endedAt <= 7 * 86400000;
      })
      .filter((summary) => !liveSessionKeys.has(summary.sessionKey))
      .filter((summary) => !hasDismissedSignal({
        supportEvents: namedClassEvents,
        studentId: summary.studentId,
        assignmentId: summary.assignmentId || null,
        sessionKey: summary.sessionKey || null,
        afterMs: Number(summary.startedAt) || 0,
      }))
      .map((summary) => ({
        key: `archive:${summary.id || summary.sessionKey}`,
        studentId: summary.studentId,
        studentName: summary.studentName,
        assignmentId: summary.assignmentId || null,
        assignmentTitle: summary.assignmentTitle || null,
        sessionKey: summary.sessionKey || null,
        startedAt: Number(summary.startedAt) || 0,
        sourceLabel: 'Archived session',
        signal: buildArchivedIntegrityReviewSignal(summary),
      }))
      .filter((entry) => entry.signal);

    return [...liveEntries, ...archivedEntries]
      .sort((a, b) => Number(b.startedAt || 0) - Number(a.startedAt || 0))
      .slice(0, 8);
  }, [rows, profilesByStudentId, namedClassEvents, namedClassSessions, nowValue]);

  // Reviews the teacher opened and has not closed. While one is open, the
  // TEAMS sync does not raise that student's grade for that assignment.
  const openReviews = useMemo(() => openIntegrityReviewList(namedClassEvents), [namedClassEvents]);

  const recent = namedClassEvents.slice(0, 8);

  const record = (event) => onRecordEvent?.({
    classId,
    classPeriod,
    source: event.source || 'supportDashboard',
    ...event,
    // The stored copy is the roster name or null. A display string ("Name
    // unavailable") or an id never becomes a student's name in history.
    studentName: rosterStudentNameForStorage({
      studentId: event.studentId, students, historicalName: event.studentName,
    }),
  });

  const saveTeacherNote = async () => {
    const student = students.find((entry) => String(entry.id) === String(noteStudentId));
    const note = String(noteText || '').trim();
    if (!student || !note || !onRecordEvent) return;

    const stage = noteKind === SUPPORT_EVENT_KIND.TEACHER_INTERVENTION
      ? SUPPORT_EVENT_STAGE.ACTION_TAKEN
      : noteKind === SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP
        ? SUPPORT_EVENT_STAGE.TEACHER_CONFIRMED
        : SUPPORT_EVENT_STAGE.TEACHER_CONFIRMED;

    setNoteSaving(true);
    try {
      await record({
        kind: noteKind,
        stage,
        studentId: student.id,
        studentName: formatStudentName(student, { lastFirst: false, fallbackToNeutral: false }) || null,
        summary: noteKind === SUPPORT_EVENT_KIND.TEACHER_INTERVENTION
          ? 'Teacher added an intervention/check-in note.'
          : 'Teacher added a reviewed support concern/follow-up note.',
        note,
        source: 'teacherNote',
      });
      setNoteText('');
    } finally {
      setNoteSaving(false);
    }
  };

  const saveGroup = async (group) => {
    if (!onRecordEvent) return;
    await Promise.all(group.students.map((student) => record({
      kind: SUPPORT_EVENT_KIND.SMALL_GROUP,
      stage: SUPPORT_EVENT_STAGE.ACTION_TAKEN,
      studentId: student.studentId,
      studentName: student.studentName,
      summary: `Teacher saved suggested small group: ${group.label}.`,
      evidence: { rule: group.rule, groupSize: group.students.length },
    })));
  };

  return (
    <section style={{ marginBottom: 26 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
        <h2 style={{ margin: 0, fontSize: 'calc(18 * var(--mm-px))' }}>Student Support & Intervention</h2>
        <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12.5 * var(--mm-px))' }}>
          System signals stay separate from teacher-confirmed concerns and actions.
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 245px), 1fr))', gap: 10 }}>
        <div style={cardStyle}>
          <div style={{ fontWeight: 900 }}>Watch Practice</div>
          <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))', margin: '3px 0 8px' }}>Short list for students worth watching live during independent work.</div>
          {watchList.length ? watchList.map((entry) => (
            <div key={entry.studentId} style={{ borderTop: '1px solid var(--mm-border-soft)', padding: '8px 0' }}>
              <button type="button" onClick={() => onOpenStudent?.(entry.studentId)} style={{ border: 0, padding: 0, background: 'transparent', fontWeight: 900, cursor: 'pointer', textAlign: 'left' }}>
                {labelFor(entry.studentId, entry.studentName)}
              </button>
              <div style={{ fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)', marginTop: 2 }}>{entry.reasons.join(' · ')}</div>
              <div style={{ display: 'flex', gap: 5, marginTop: 6, flexWrap: 'wrap' }}>
                <button type="button" style={actionButton} onClick={() => record({
                  kind: SUPPORT_EVENT_KIND.TEACHER_INTERVENTION,
                  stage: SUPPORT_EVENT_STAGE.ACTION_TAKEN,
                  studentId: entry.studentId,
                  studentName: entry.studentName,
                  assignmentId: entry.row.live?.assignmentId || null,
                  assignmentTitle: entry.row.live?.assignmentTitle || null,
                  summary: 'Teacher completed a live check-in during Watch Practice.',
                  evidence: { reasons: entry.reasons, flags: entry.row.flags },
                })}>Check-in done</button>
                <button type="button" style={actionButton} onClick={() => record({
                  kind: SUPPORT_EVENT_KIND.RESOLVED,
                  stage: SUPPORT_EVENT_STAGE.RESOLVED,
                  studentId: entry.studentId,
                  studentName: entry.studentName,
                  summary: 'Teacher observed the student during Practice and marked the watch concern resolved.',
                  evidence: { reasons: entry.reasons },
                })}>Observed — okay</button>
              </div>
            </div>
          )) : <div style={{ color: 'var(--mm-text-subtle)', fontSize: 'calc(12 * var(--mm-px))' }}>No watch list right now.</div>}
        </div>

        <div style={cardStyle}>
          <div style={{ fontWeight: 900 }}>Suggested Small Groups</div>
          <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))', margin: '3px 0 8px' }}>Built from established academic patterns, never from off-task behavior.</div>
          {groups.length ? groups.map((group) => (
            <div key={group.key} style={{ borderTop: '1px solid var(--mm-border-soft)', padding: '8px 0' }}>
              <div style={{ fontWeight: 800 }}>{group.label}</div>
              <div style={{ fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)', marginTop: 2 }}>{group.students.length} students</div>
              <div style={{ fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text)', marginTop: 3 }}>
                {group.students.slice(0, 5).map((student) => labelFor(student.studentId, student.studentName)).join(', ')}
                {group.students.length > 5 ? ` +${group.students.length - 5} more` : ''}
              </div>
              <button type="button" style={{ ...actionButton, marginTop: 6 }} onClick={() => saveGroup(group)}>Save group</button>
            </div>
          )) : <div style={{ color: 'var(--mm-text-subtle)', fontSize: 'calc(12 * var(--mm-px))' }}>{academicCoverage ? 'No repeated academic pattern is large enough for a suggested group.' : 'Not checked here: Home does not read students’ grades.'}</div>}
        </div>

        <div style={cardStyle}>
          <div style={{ fontWeight: 900 }}>Parent Follow-Up</div>
          <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))', margin: '3px 0 8px' }}>Requires repeated teacher-confirmed productivity concerns; platform telemetry alone can never place a student here.</div>
          {parents.length ? parents.map((entry) => (
            <div key={entry.studentId} style={{ borderTop: '1px solid var(--mm-border-soft)', padding: '8px 0' }}>
              <button type="button" onClick={() => onOpenStudent?.(entry.studentId)} style={{ border: 0, padding: 0, background: 'transparent', fontWeight: 900, cursor: 'pointer', textAlign: 'left' }}>{labelFor(entry.studentId, entry.studentName)}</button>
              <div style={{ fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)', marginTop: 2 }}>
                {entry.confirmedProductivityDays.length} confirmed day{entry.confirmedProductivityDays.length === 1 ? '' : 's'}
                {entry.completionSignals.length ? ` · ${entry.completionSignals.length} completion signal${entry.completionSignals.length === 1 ? '' : 's'}` : ''}
              </div>
              <button type="button" style={{ ...actionButton, marginTop: 6 }} onClick={() => record({
                kind: SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP,
                stage: SUPPORT_EVENT_STAGE.ACTION_TAKEN,
                studentId: entry.studentId,
                studentName: entry.studentName,
                summary: 'Teacher marked parent/guardian contact completed after reviewing repeated productivity concerns.',
                evidence: {
                  confirmedProductivityDays: entry.confirmedProductivityDays,
                  completionSignals: entry.completionSignals,
                },
              })}>Mark contacted</button>
            </div>
          )) : <div style={{ color: 'var(--mm-text-subtle)', fontSize: 'calc(12 * var(--mm-px))' }}>No student currently meets the repeated-evidence threshold.</div>}
        </div>

        <div style={cardStyle}>
          <div style={{ fontWeight: 900 }}>Integrity Review</div>
          <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))', margin: '3px 0 8px' }}>Unusual response patterns only. MathMaster never labels a student as cheating.</div>
          {integrity.length ? integrity.map((entry) => (
            <div key={entry.key} style={{ borderTop: '1px solid var(--mm-border-soft)', padding: '8px 0' }}>
              <button type="button" onClick={() => onOpenStudent?.(entry.studentId)} style={{ border: 0, padding: 0, background: 'transparent', fontWeight: 900, cursor: 'pointer', textAlign: 'left' }}>{labelFor(entry.studentId, entry.studentName)}</button>
              <div style={{ fontSize: 'calc(10.5 * var(--mm-px))', color: 'var(--mm-text-subtle)', marginTop: 2 }}>{entry.sourceLabel}{entry.assignmentTitle ? ` · ${entry.assignmentTitle}` : ''}</div>
              <div style={{ fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-warning-text)', marginTop: 3 }}>{entry.signal.reasons.join(' · ')}</div>
              <div style={{ display: 'flex', gap: 5, marginTop: 6, flexWrap: 'wrap' }}>
                <button type="button" style={actionButton} onClick={() => record({
                  kind: SUPPORT_EVENT_KIND.INTEGRITY_REVIEW,
                  stage: SUPPORT_EVENT_STAGE.TEACHER_CONFIRMED,
                  studentId: entry.studentId,
                  studentName: entry.studentName,
                  assignmentId: entry.assignmentId,
                  assignmentTitle: entry.assignmentTitle,
                  sessionKey: entry.sessionKey,
                  confidence: entry.signal.confidence,
                  summary: 'Teacher marked an unusual response pattern for review. This is not a cheating finding.',
                  evidence: entry.signal.evidence,
                })}>Log for review</button>
                <button type="button" style={actionButton} onClick={() => record({
                  kind: SUPPORT_EVENT_KIND.SIGNAL_DISMISSED,
                  stage: SUPPORT_EVENT_STAGE.DISMISSED,
                  studentId: entry.studentId,
                  studentName: entry.studentName,
                  assignmentId: entry.assignmentId,
                  assignmentTitle: entry.assignmentTitle,
                  sessionKey: entry.sessionKey,
                  summary: 'Teacher reviewed and dismissed the unusual-response signal.',
                  evidence: entry.signal.evidence,
                })}>Dismiss</button>
              </div>
            </div>
          )) : <div style={{ color: 'var(--mm-text-subtle)', fontSize: 'calc(12 * var(--mm-px))' }}>No unusual response pattern meets the review threshold.</div>}
          {openReviews.length > 0 && (
            <div data-open-integrity-reviews style={{ borderTop: '1px solid var(--mm-border)', marginTop: 8, paddingTop: 8 }}>
              <div style={{ fontWeight: 800, fontSize: 'calc(12.5 * var(--mm-px))' }}>Open integrity reviews</div>
              <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))', margin: '2px 0 4px' }}>
                {globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksGradebook() ? 'A review is not a finding.' : 'While a review is open, TEAMS Sync does not raise a lower grade typed into TEAMS for that assignment. A review is not a finding.'}
              </div>
              {openReviews.map((review) => (
                <div key={review.key} style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', padding: '5px 0' }}>
                  <span style={{ fontSize: 'calc(12 * var(--mm-px))' }}>
                    <strong>{labelFor(review.studentId, review.studentName)}</strong>{' · '}{review.assignmentTitle || 'Assignment'}
                  </span>
                  <button type="button" style={actionButton} onClick={() => record(closeIntegrityReviewEvent(review))}>Close review</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={cardStyle}>
          <div style={{ fontWeight: 900 }}>Productivity Review</div>
          <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))', margin: '3px 0 8px' }}>
            Archived session telemetry can suggest a look, but only a teacher can confirm an off-task concern.
          </div>
          {productivityReviews.length ? productivityReviews.map(({ summary, signal }) => {
            const elapsed = Math.max(0, (Number(summary.endedAt || 0) - Number(summary.startedAt || 0)) / 60000);
            const active = Math.max(0, Number(summary.activeSeconds || 0) / 60);
            return (
              <div key={summary.id} style={{ borderTop: '1px solid var(--mm-border-soft)', padding: '8px 0' }}>
                <button type="button" onClick={() => onOpenStudent?.(summary.studentId)} style={{ border: 0, padding: 0, background: 'transparent', fontWeight: 900, cursor: 'pointer', textAlign: 'left' }}>
                  {labelFor(summary.studentId, summary.studentName)}
                </button>
                <div style={{ fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)', marginTop: 2 }}>
                  {summary.assignmentTitle || 'Assignment'} · {Math.round(active)} active min of {Math.round(elapsed)} elapsed · {summary.answered || 0} answered
                  {Number(summary.focusLossCount) > 0 ? ` · ${summary.focusLossCount} focus loss${Number(summary.focusLossCount) === 1 ? '' : 'es'}` : ''}
                </div>
                <div style={{ display: 'flex', gap: 5, marginTop: 6, flexWrap: 'wrap' }}>
                  <button type="button" style={actionButton} onClick={() => record({
                    kind: SUPPORT_EVENT_KIND.OFF_TASK_CONCERN,
                    stage: SUPPORT_EVENT_STAGE.TEACHER_CONFIRMED,
                    studentId: summary.studentId,
                    studentName: resolveName(summary.studentId, summary.studentName),
                    assignmentId: summary.assignmentId || null,
                    assignmentTitle: summary.assignmentTitle || null,
                    sessionKey: summary.sessionKey || null,
                    summary: 'Teacher confirmed an off-task/productivity concern after reviewing archived session telemetry.',
                    evidence: signal.evidence,
                  })}>Observed off-task</button>
                  <button type="button" style={actionButton} onClick={() => record({
                    kind: SUPPORT_EVENT_KIND.SIGNAL_DISMISSED,
                    stage: SUPPORT_EVENT_STAGE.DISMISSED,
                    studentId: summary.studentId,
                    studentName: resolveName(summary.studentId, summary.studentName),
                    assignmentId: summary.assignmentId || null,
                    assignmentTitle: summary.assignmentTitle || null,
                    sessionKey: summary.sessionKey || null,
                    summary: 'Teacher reviewed the low-productivity session signal and dismissed it as legitimate quiet work or another non-concern.',
                    evidence: signal.evidence,
                  })}>Dismiss / legitimate</button>
                </div>
              </div>
            );
          }) : <div style={{ color: 'var(--mm-text-subtle)', fontSize: 'calc(12 * var(--mm-px))' }}>{sessionsRead ? 'No recent session meets the productivity-review threshold.' : 'Not checked: recent sessions could not be read.'}</div>}
        </div>
      </div>

      <details style={{ marginTop: 10, border: '1px solid var(--mm-border)', borderRadius: 10, background: 'var(--mm-surface)', padding: '10px 12px' }}>
        <summary style={{ cursor: 'pointer', fontWeight: 900 }}>Add teacher note / intervention</summary>
        <div style={{ marginTop: 9, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>
          <div style={{ fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
            Optional. Use this for something you actually observed or did; MathMaster never writes the teacher note for you.
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 8 }}>
            <select value={noteStudentId} onChange={(event) => setNoteStudentId(event.target.value)} style={{ minHeight: 38, padding: '7px 8px', border: '1px solid var(--mm-border)', borderRadius: 7, background: 'var(--mm-surface)' }}>
              <option value="">Choose student…</option>
              {notePickerStudents.map(({ student, label }) => (
                <option key={student.id} value={student.id}>{label}</option>
              ))}
            </select>
            <select value={noteKind} onChange={(event) => setNoteKind(event.target.value)} style={{ minHeight: 38, padding: '7px 8px', border: '1px solid var(--mm-border)', borderRadius: 7, background: 'var(--mm-surface)' }}>
              <option value={SUPPORT_EVENT_KIND.TEACHER_INTERVENTION}>Teacher check-in / intervention</option>
              <option value={SUPPORT_EVENT_KIND.OFF_TASK_CONCERN}>Productivity / off-task concern</option>
              <option value={SUPPORT_EVENT_KIND.WATCH_PRACTICE}>Watch Practice</option>
              <option value={SUPPORT_EVENT_KIND.SMALL_GROUP}>Small-group concern</option>
              <option value={SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP}>Parent follow-up</option>
            </select>
          </div>
          <textarea
            value={noteText}
            onChange={(event) => setNoteText(event.target.value)}
            maxLength={1200}
            placeholder="What did you observe or do?"
            aria-label="Teacher note: what did you observe or do?"
            style={{ width: '100%', minHeight: 72, resize: 'vertical', padding: 9, border: '1px solid var(--mm-border)', borderRadius: 7, boxSizing: 'border-box', font: 'inherit' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 'calc(10.5 * var(--mm-px))', color: 'var(--mm-text-subtle)' }}>{noteText.length}/1200</span>
            <button type="button" disabled={noteSaving || !noteStudentId || !noteText.trim()} onClick={saveTeacherNote} style={{ ...actionButton, minHeight: 38, opacity: noteSaving || !noteStudentId || !noteText.trim() ? 0.55 : 1 }}>
              {noteSaving ? 'Saving…' : 'Save teacher note'}
            </button>
          </div>
        </div>
      </details>

      <details style={{ marginTop: 10, border: '1px solid var(--mm-border)', borderRadius: 10, background: 'var(--mm-surface)', padding: '10px 12px' }}>
        <summary style={{ cursor: 'pointer', fontWeight: 900 }}>Recent support history ({recent.length})</summary>
        <div style={{ marginTop: 8, display: 'grid', gap: 7 }}>
          {recent.length ? recent.map((event) => (
            <div key={event.id} style={{ padding: '8px 9px', borderRadius: 8, background: 'var(--mm-surface-sunken)' }}>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <strong>{labelFor(event.studentId, event.studentName)}</strong>
                <span style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-subtle)' }}>{fmt(event.createdAt)}</span>
              </div>
              <div style={{ marginTop: 2, fontSize: 'calc(11.5 * var(--mm-px))' }}>
                <strong>{SUPPORT_EVENT_LABEL[event.kind] || event.kind}</strong> · {SUPPORT_STAGE_LABEL[event.stage] || event.stage}
              </div>
              {event.summary && <div style={{ marginTop: 2, fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{event.summary}</div>}
            </div>
          )) : <div style={{ color: 'var(--mm-text-subtle)', fontSize: 'calc(12 * var(--mm-px))' }}>No stored support events for this class yet.</div>}
        </div>
      </details>
    </section>
  );
}
