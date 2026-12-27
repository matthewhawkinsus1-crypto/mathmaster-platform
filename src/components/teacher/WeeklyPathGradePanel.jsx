import { useMemo } from 'react';
import { weeklyMixWords } from '../../../functions/shared/weeklyPathGrade.mjs';
import {
  SYNC_STATE, classDueDayName, prepareClassroomSync, syncReadiness, weeklyPathGradebookRows,
} from '../../platform/path/weeklyPathGradebook.js';
import StudentNameLink from '../common/StudentNameLink.jsx';
import WeeklyPathAutoPublish from './WeeklyPathAutoPublish.jsx';
import StudentPerformanceBadge from '../common/StudentPerformanceBadge.jsx';

/*
 * THE WEEKLY PATH GRADE, IN THE GRADEBOOK, KEPT SEPARATE FROM MASTERY.
 *
 * It sits beside assignment grades because it IS a grade — but it is a grade
 * about a different thing, and the panel says so rather than letting a teacher
 * assume the two columns mean the same. An assignment score answers "how did
 * they do on this work". This answers "did they do the week's practice, and how
 * well". The academic badge is the third column precisely so that all three can
 * disagree in front of the teacher without any of them being adjusted to match.
 *
 * The manual control below is still a REVIEW step, never a send: the proposal it
 * opens shows the exact payload and stops.
 *
 * Automatic publishing is a separate, deliberate decision, and it lives in
 * WeeklyPathAutoPublish. It defaults OFF for every class, and turning it on is
 * the one moment a human agrees that these numbers may reach families unattended
 * from then on. weeklyPathGradebook.js still refuses to be the thing that sends
 * them; the scheduled Cloud Function does that, against the same grade.
 */

const STATE_TONE = {
  [SYNC_STATE.READY_FOR_REVIEW]: { bg: 'var(--mm-success-subtle)', fg: 'var(--mm-success-text)', border: 'var(--mm-success-border)' },
  [SYNC_STATE.NOT_READY]: { bg: 'var(--mm-surface-sunken)', fg: 'var(--mm-text-muted)', border: 'var(--mm-border-soft)' },
  [SYNC_STATE.BLOCKED]: { bg: 'var(--mm-warning-subtle)', fg: 'var(--mm-warning-text)', border: 'var(--mm-warning-border-soft)' },
};

export default function WeeklyPathGradePanel({
  students = [],
  goalsByStudentId = {},
  completionsByStudentId = {},
  learningProfilesByStudentId = {},
  weekKey = null,
  classId = null,
  classroomLinked = false,
  // Whether the district has an LMS to publish to. Without one this panel is
  // the grades alone: no review, no publishing, no automatic publishing.
  hasLms = true,
  progressTruncated = false,
  weekComplete = false,
  onOpenStudent = null,
  onReviewClassroomSync = null,
  now = Date.now(),
  // 'loaded' | 'loading' | 'unavailable'. A failed read of this week's Path
  // sessions is NOT zero completions: while progress is not loaded the panel
  // shows no Path grade at all (never "0 / 5 · 0%") and publishing is blocked.
  progressState = 'loaded',
}) {
  const rows = useMemo(() => weeklyPathGradebookRows({
    students, goalsByStudentId, completionsByStudentId, learningProfilesByStudentId, now,
  }), [students, goalsByStudentId, completionsByStudentId, learningProfilesByStudentId, now]);
  const progressKnown = progressState === 'loaded';
  // The day this class's weeks close, for the automatic-publishing sentence.
  const dueDay = useMemo(() => classDueDayName(goalsByStudentId), [goalsByStudentId]);

  const readiness = useMemo(
    () => (progressKnown
      ? syncReadiness({ rows, weekComplete, progressTruncated, classroomLinked })
      : {
        state: SYNC_STATE.BLOCKED,
        reason: progressState === 'loading'
          ? 'This week’s Path progress is still loading.'
          : 'This week’s Path progress could not be loaded, so no Path grade is shown and nothing can be published until it loads. Reload the page to try again.',
      }),
    [progressKnown, progressState, rows, weekComplete, progressTruncated, classroomLinked],
  );

  const graded = rows.filter((row) => row.goal > 0);
  // The class's own mix, frozen on its students' weeks (Q601): these words are this week's, not today's choice.
  const ownGoal = globalThis.__CLASS_RULES__ ? Object.values(goalsByStudentId).find((goal) => goal?.grading) : null;
  const tone = STATE_TONE[readiness.state];

  if (!students.length) return null;

  return (
    <section style={{ border: '1px solid var(--mm-border)', borderRadius: 10, background: 'var(--mm-surface)', marginBottom: 22, overflow: 'hidden' }}>
      <header style={{ padding: '15px 18px 12px', borderBottom: '1px solid var(--mm-border-soft)' }}>
        <h3 style={{ margin: 0, fontSize: 'calc(16 * var(--mm-px))' }}>Weekly learning path{weekKey ? ` · week of ${weekKey}` : ''}</h3>
        {ownGoal ? <p style={{ margin: '5px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5, maxWidth: '70ch' }}>{`A separate grade from assignment work. ${weeklyMixWords(ownGoal)} A student who completes every session scores at least 80%, whatever the quality.`}</p> : <p style={{ margin: '5px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5, maxWidth: '70ch' }}>
          A separate grade from assignment work: 80% for completing the week&apos;s assigned sessions, 20% for how
          they went. A student who completes every session scores at least 80%, whatever the quality — this grade
          is about doing the practice, and it must not punish a student for finding it hard.
        </p>}
      </header>

      {!progressKnown && (
        <div role="status" style={{ margin: '12px 18px 0', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--mm-warning-border)', background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)', fontSize: 'calc(13 * var(--mm-px))' }}>
          {readiness.reason}
        </div>
      )}
      <div role="region" aria-label="Path grade by student" tabIndex={0} style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'calc(13 * var(--mm-px))' }}>
          <thead>
            <tr style={{ background: 'var(--mm-surface-sunken)', textAlign: 'left' }}>
              <th style={{ padding: 11 }}>Student</th>
              <th style={{ padding: 11, textAlign: 'right' }}>Sessions</th>
              <th style={{ padding: 11, textAlign: 'right' }}>Path grade</th>
              {/* Third column on purpose. All three can disagree. */}
              <th style={{ padding: 11 }}>Academic profile</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.studentId} style={{ borderTop: '1px solid var(--mm-border-soft)' }}>
                <td style={{ padding: 11 }}>
                  <StudentNameLink
                    studentId={row.studentId}
                    studentName={row.studentName}
                    profile={learningProfilesByStudentId[row.studentId]}
                    onOpen={onOpenStudent}
                  />
                </td>
                <td style={{ padding: 11, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                  {!progressKnown ? '—' : row.goal > 0 ? `${row.complete} / ${row.goal}` : '—'}
                  {row.overdue && <span style={{ marginLeft: 6, color: 'var(--mm-warning-text)', fontWeight: 800, fontSize: 'calc(11 * var(--mm-px))' }}>OVERDUE</span>}
                </td>
                <td style={{ padding: 11, textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 900, color: progressKnown && row.goal > 0 ? (row.passing ? 'var(--mm-success-text)' : 'var(--mm-warning-text)') : 'var(--mm-text-muted)' }}>
                  {!progressKnown ? (progressState === 'loading' ? 'Loading…' : 'Unavailable') : row.goal > 0 ? `${Math.round(row.grade)}%` : 'No goal yet'}
                </td>
                <td style={{ padding: 11 }}>
                  <StudentPerformanceBadge
                    profile={learningProfilesByStudentId[row.studentId]}
                    size="small"
                    studentName={row.studentName}
                    onClick={onOpenStudent ? () => onOpenStudent(row.studentId) : null}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hasLms && (
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', padding: '12px 18px', borderTop: '1px solid var(--mm-border-soft)', background: tone.bg }}>
        <span style={{ padding: '3px 8px', borderRadius: 999, fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, background: 'var(--mm-surface)', color: tone.fg, border: `1px solid ${tone.border}` }}>
          GOOGLE CLASSROOM
        </span>
        <span style={{ flex: 1, minWidth: 'min(220px, 100%)', color: tone.fg, fontSize: 'calc(12.5 * var(--mm-px))', lineHeight: 1.45 }}>{readiness.reason}</span>
        <button
          type="button"
          disabled={readiness.state !== SYNC_STATE.READY_FOR_REVIEW || !onReviewClassroomSync}
          onClick={() => onReviewClassroomSync?.(prepareClassroomSync({
            classId, weekKey, rows: graded, weekComplete, progressTruncated, classroomLinked, ...(ownGoal ? { policy: ownGoal.grading } : null),
          }))}
          style={{
            padding: '8px 13px',
            border: `1px solid ${readiness.state === SYNC_STATE.READY_FOR_REVIEW ? '#1a73e8' : 'var(--mm-border)'}`,
            borderRadius: 8,
            background: 'var(--mm-surface)',
            color: readiness.state === SYNC_STATE.READY_FOR_REVIEW ? 'var(--mm-primary-text)' : 'var(--mm-text-subtle)',
            fontWeight: 900,
            fontSize: 'calc(12.5 * var(--mm-px))',
            cursor: readiness.state === SYNC_STATE.READY_FOR_REVIEW && onReviewClassroomSync ? 'pointer' : 'not-allowed',
          }}
        >
          Review before publishing
        </button>
      <WeeklyPathAutoPublish classId={classId} weekKey={weekKey} students={students} dueDay={dueDay} />
      </div>
      )}
    </section>
  );
}
