import React, { useMemo, useState } from 'react';
import {
  CCMR_EXPECTATION, FRAMEWORK, SELECTION_MODE, SELECTION_MODE_LABEL, WEEKLY_GOAL,
  buildTeacherWeeklyView as buildWeeklyRows, normalizeWeeklyGoalConfig,
} from '../../platform/path/weeklyPathGoal.js';
import StudentPerformanceBadge from '../common/StudentPerformanceBadge.jsx';
import StudentNameLink from '../common/StudentNameLink.jsx';
import { formatStudentName } from '../../platform/studentName.js';

// F2 (decision 65): a student who joined the class this week is not graded for
// it; the row shows the owner's sentence, approved 2026-12-12. The same rows as
// weeklyPathJoinedWeek.js builds for the gradebook (weeklyPathGoal.test.mjs
// checks the two agree). Written here rather than imported: a module both lazy
// screens imported would become a chunk of its own, and its name would join the
// first load's preload lists, and nothing is added to the first load.
const JOINED_THIS_WEEK_TEACHER_NOTE = 'Joined this class this week: not graded until next week.';
const buildTeacherWeeklyView = (entries, options) => buildWeeklyRows(entries, options).map((row, index) => (
  entries[index]?.joinedThisWeek === true
    ? { ...row, grade: null, passing: null, joinedThisWeekNote: JOINED_THIS_WEEK_TEACHER_NOTE }
    : { ...row, joinedThisWeekNote: null }
));

// The teacher's weekly Path controls, and the class table beside them.
//
// THE DESIGN CONSTRAINT THAT SHAPES THIS SCREEN. A teacher has five sections
// and a hundred and fifty students. Any control surface that requires them to
// make a decision per student will not be used, and an unused control is worse
// than no control because it implies a level of oversight that is not
// happening. So every field here has a working default, autonomous selection is
// the default mode, and the screen is legitimately ignorable.
//
// What it is NOT is a place to assign individual sequences. That is the
// engine's job, and a teacher who wants to override one student does it with a
// pin, which the engine honours by seating it before it chooses anything.

const panel = { border: '1px solid var(--mm-border)', borderRadius: 12, background: 'var(--mm-surface)', padding: 16, marginBottom: 16 };
const heading = { margin: '0 0 4px', fontSize: 'calc(15 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-primary-text)' };
const note = { color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.55, margin: '0 0 14px' };
const control = {
  minHeight: 44, fontSize: 'calc(15 * var(--mm-px))', padding: '9px 10px', border: '1px solid var(--mm-border)',
  borderRadius: 8, boxSizing: 'border-box', background: 'var(--mm-surface)', color: 'var(--mm-text-strong)',
};
const chipButton = (active) => ({
  minHeight: 40, padding: '7px 12px', borderRadius: 999, cursor: 'pointer',
  border: `1px solid ${active ? '#1a73e8' : 'var(--mm-tint-border)'}`,
  background: active ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
  color: active ? 'var(--mm-primary-text)' : 'var(--mm-text)', fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))',
  fontFamily: 'inherit', appearance: 'none',
});

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const FRAMEWORK_LABEL = {
  [FRAMEWORK.AUTO]: 'Auto',
  [FRAMEWORK.DIGITAL_SAT]: 'Digital SAT',
  [FRAMEWORK.ACT]: 'ACT',
  [FRAMEWORK.TSIA2]: 'TSIA2',
  [FRAMEWORK.ASVAB]: 'ASVAB',
};

const CCMR_LABEL = {
  [CCMR_EXPECTATION.NONE]: 'None',
  [CCMR_EXPECTATION.RECOMMENDED]: 'Recommended',
  [CCMR_EXPECTATION.REQUIRED]: 'Required',
};

function Field({ label, hint, children }) {
  return (
    <label style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 5 }}>
      <span style={{ fontSize: 'calc(12.5 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text)' }}>{label}</span>
      {children}
      {hint && <span style={{ fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)', lineHeight: 1.5 }}>{hint}</span>}
    </label>
  );
}

export default function WeeklyPathControls({
  classes = [],
  selectedClassId = null,
  goalsByClass = {},
  studentsInClass = [],
  goalsByStudentId = {},
  completionsByStudentId = {},
  learningProfilesByStudentId = {},
  onChange = null,
  onOpenStudent = null,
  saving = false,
  progressLoading = false,
  progressTruncated = false,
  now = Date.now(),
}) {
  const [dirty, setDirty] = useState(null);

  const activeClass = classes.find((entry) => entry.classId === selectedClassId) || classes[0] || null;
  const honors = String(activeClass?.courseLevel || '').toLowerCase() === 'honors';
  const stored = goalsByClass?.[activeClass?.classId] || null;
  const config = useMemo(
    () => normalizeWeeklyGoalConfig(dirty || stored || {}, { honors }),
    [dirty, stored, honors],
  );

  const update = (patch) => {
    const next = normalizeWeeklyGoalConfig({ ...config, ...patch }, { honors });
    setDirty(next);
    onChange?.(activeClass?.classId, next);
  };

  const rows = useMemo(() => buildTeacherWeeklyView(
    studentsInClass.map((student) => ({
      studentId: student.id,
      studentName: formatStudentName(student, { lastFirst: false }),
      goal: goalsByStudentId[student.id]
        // A student whose plan has not been built yet still needs a row, so the
        // teacher sees "not started" rather than a student who has vanished.
        || { goalSessions: config.sessions, profile: learningProfilesByStudentId[student.id] || null },
      completions: completionsByStudentId[student.id] || [],
      // F2 (decision 65): joined the class this week, so not graded for it.
      joinedThisWeek: goalsByStudentId[student.id]?.joinedThisWeek === true,
    })),
    { now },
  ), [studentsInClass, goalsByStudentId, completionsByStudentId, learningProfilesByStudentId, config.sessions, now]);

  if (!activeClass) {
    return (
      <section style={panel}>
        <h3 aria-level={2} style={heading}>Weekly Path</h3>
        <p style={note}>Create a class first. Weekly goals are set per class, because one section&apos;s week is not another&apos;s.</p>
      </section>
    );
  }

  return (
    <div style={{ textAlign: 'left' }}>
      <section style={panel}>
        <h3 aria-level={2} style={heading}>Weekly Path goal</h3>
        <p style={note}>
          Students have a weekly Path without this screen. Change something here only when this
          section needs it — the defaults are {WEEKLY_GOAL.REGULAR_DEFAULT} sessions a week for a
          regular course and {WEEKLY_GOAL.HONORS_DEFAULT} for Honors, with MathMaster choosing the
          standards from each student&apos;s own evidence.
        </p>

        {/*
          The class selector that used to sit here is gone. It was one of nine
          per-screen selectors that knew nothing about each other, so a teacher
          could be looking at Period 3's weekly goals while every other tab was
          still on Period 5. The workspace's own class bar now sets this, and
          this screen reads it.
        */}

        <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))' }}>
          <Field
            label="Sessions per week"
            hint="A commitment about the student's time. It is not a number of standards — a standard is never used up."
          >
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
              {Array.from(
                { length: WEEKLY_GOAL.MAXIMUM - WEEKLY_GOAL.MINIMUM + 1 },
                (_, index) => WEEKLY_GOAL.MINIMUM + index,
              ).map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => update({ sessions: count })}
                  style={chipButton(config.sessions === count)}
                  aria-pressed={config.sessions === count}
                >
                  {count}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Due day" hint="The goal is due at the end of this day. Later work still counts toward mastery.">
            <select
              value={config.dueDayOfWeek}
              onChange={(event) => update({ dueDayOfWeek: Number(event.target.value) })}
              style={control}
            >
              {DAY_NAMES.map((name, index) => <option key={name} value={index}>{name}</option>)}
            </select>
          </Field>

          <Field
            label="Who selects the standards"
            hint={SELECTION_MODE_LABEL[config.selectionMode]}
          >
            <select
              value={config.selectionMode}
              onChange={(event) => update({ selectionMode: event.target.value })}
              style={control}
            >
              {Object.values(SELECTION_MODE).map((mode) => (
                <option key={mode} value={mode}>{SELECTION_MODE_LABEL[mode]}</option>
              ))}
            </select>
          </Field>

          <Field
            label="College &amp; career readiness"
            hint={config.ccmrExpectation === CCMR_EXPECTATION.REQUIRED
              ? 'If no transfer work is justified by the evidence in a given week, MathMaster reports the shortfall rather than inventing a session.'
              : 'Exam-style practice appears when a student knows the mathematics in class but not in the exam’s format.'}
          >
            <select
              value={config.ccmrExpectation}
              onChange={(event) => update({ ccmrExpectation: event.target.value })}
              style={control}
            >
              {Object.values(CCMR_EXPECTATION).map((value) => (
                <option key={value} value={value}>{CCMR_LABEL[value]}</option>
              ))}
            </select>
          </Field>

          {config.ccmrExpectation !== CCMR_EXPECTATION.NONE && (
            <Field label="Framework" hint="Auto follows each student's own stated goal.">
              <select
                value={config.framework}
                onChange={(event) => update({ framework: event.target.value })}
                style={control}
              >
                {Object.values(FRAMEWORK).map((value) => (
                  <option key={value} value={value}>{FRAMEWORK_LABEL[value]}</option>
                ))}
              </select>
            </Field>
          )}
        </div>

        <div style={{ marginTop: 16, display: 'grid', gap: 10 }}>
          <label style={{ display: 'flex', gap: 9, alignItems: 'flex-start', fontSize: 'calc(13.5 * var(--mm-px))', color: 'var(--mm-text)' }}>
            <input
              type="checkbox"
              checked={config.interventionMode}
              onChange={(event) => update({ interventionMode: event.target.checked })}
              style={{ marginTop: 3 }}
            />
            <span>
              <strong>Intervention mode</strong>
              <span style={{ display: 'block', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.55 }}>
                {/* Normally at most half a week may be below-course work. This
                    is the deliberate, teacher-owned exception — and it is a
                    checkbox rather than something the engine decides, because
                    "this student needs a term of foundations" is a
                    professional judgement, not an inference from a score. */}
                Allows a full week of below-course foundation work for this section. Off by default:
                a below-level student still needs contact with the course every week.
              </span>
            </span>
          </label>
        </div>

        {saving && <div style={{ marginTop: 12, fontSize: 'calc(12.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>Saving…</div>}
      </section>

      <section style={panel}>
        <h3 aria-level={2} style={heading}>This week</h3>
        <p style={note}>
          Completion and academic profile are separate columns on purpose. A student can be
          above level and still not doing the work, and a student can be doing every session
          and still need help — collapsing the two into one number hides both facts. The weekly
          grade is 80% completion and 20% quality by default; mastery remains separate.
        </p>
        {progressLoading && <div style={{ margin: '-4px 0 10px', fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>Loading completed Path sessions…</div>}
        {progressTruncated && (
          <div style={{ margin: '-4px 0 10px', padding: '9px 11px', borderRadius: 8, background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 700 }}>
            This week&apos;s Path activity was too large to read in full, so the completion counts and grades below may be low. Do not publish these grades until this is resolved.
          </div>
        )}

        {!rows.length ? (
          <p style={note}>No students in this class yet.</p>
        ) : (
          <div role="region" aria-label="Weekly path goals by student" tabIndex={0} style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'calc(13.5 * var(--mm-px))' }}>
              <thead>
                <tr style={{ background: 'var(--mm-surface-sunken)' }}>
                  <th style={{ textAlign: 'left', padding: 10 }}>Student</th>
                  <th style={{ textAlign: 'right', padding: 10 }}>Goal</th>
                  <th style={{ textAlign: 'right', padding: 10 }}>Complete</th>
                  <th style={{ textAlign: 'left', padding: 10 }}>Academic profile</th>
                  <th style={{ textAlign: 'right', padding: 10 }}>Weekly grade</th>
                  <th style={{ textAlign: 'left', padding: 10 }}>Engagement</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.studentId} style={{ borderTop: '1px solid var(--mm-border-soft)' }}>
                    <td style={{ padding: 10, fontWeight: 800 }}>
                      <StudentNameLink
                        studentId={row.studentId}
                        studentName={row.studentName}
                        profile={learningProfilesByStudentId[row.studentId]}
                        onOpen={onOpenStudent}
                        style={{ fontSize: 'calc(13.5 * var(--mm-px))' }}
                      />
                      {row.swaps?.length > 0 && (
                        <div style={{ marginTop: 3, fontSize: 'calc(11.5 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text-muted)' }}>
                          {row.swaps.map((swap) => swap.sentence).join(' · ')}
                        </div>
                      )}
                      {row.joinedThisWeekNote && (
                        <div data-joined-this-week style={{ marginTop: 3, minWidth: 'min(16em, 60vw)', fontSize: 'calc(11.5 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text-muted)' }}>
                          {row.joinedThisWeekNote}
                        </div>
                      )}
                      {row.shortWeekNote && (
                        <div data-short-week style={{ marginTop: 3, fontSize: 'calc(11.5 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-warning-text)' }}>
                          {row.shortWeekNote}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: 10, textAlign: 'right' }}>{row.goal}</td>
                    <td style={{ padding: 10, textAlign: 'right', fontWeight: 900, color: row.overdue ? 'var(--mm-warning-text)' : 'var(--mm-text-strong)' }}>
                      {row.complete}
                    </td>
                    <td style={{ padding: 10 }}>
                      <StudentPerformanceBadge
                        profile={learningProfilesByStudentId[row.studentId]}
                        size="small"
                        showEngagement={false}
                        studentName={row.studentName}
                        onClick={onOpenStudent ? () => onOpenStudent(row.studentId) : null}
                      />
                    </td>
                    <td style={{ padding: 10, textAlign: 'right', fontWeight: 900, color: row.grade === null ? 'var(--mm-text-muted)' : row.passing ? 'var(--mm-success-text)' : row.complete ? 'var(--mm-text)' : 'var(--mm-warning-text)' }}>
                      {progressLoading ? '…' : row.grade === null ? '—' : `${Math.round(row.grade)}%`}
                    </td>
                    <td style={{ padding: 10, color: row.overdue ? 'var(--mm-warning-text)' : 'var(--mm-text)' }}>
                      {row.overdue ? 'Needs Follow-Up' : row.engagement}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
