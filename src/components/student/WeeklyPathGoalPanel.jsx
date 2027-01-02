import React, { useState } from 'react';
import { PURPOSE } from '../../platform/path/recommendationV2.js';
import { describeSlotChoice, weeklyGoalOffersSwap } from '../../platform/path/weeklyPathChoice.js';
import { FRAMEWORK_LABELS } from '../../platform/ccmr/assessmentCrosswalk.js';
import { describeWeeklyGradeForStudent, publishedWeeklyGoal } from '../../platform/path/weeklyPathGoal.js';
import { PRACTICE_BEING_PREPARED, PRACTICE_NOT_CHECKED } from '../../platform/path/pathMap.js';
import { weeklyStartLabel } from '../../platform/path/pathSessionLaunch.js';
import StudentReads from './StudentReads.jsx';

// The student's week is a commitment the platform can count, not a vague list
// of topics. This panel is intentionally shared by Path and Mastery Overview so
// a student never sees two different stories about whether their week is done.

const PURPOSE_TONE = {
  [PURPOSE.CURRENT_LEARNING]: { bg: 'var(--mm-primary-subtle)', fg: 'var(--mm-primary-text)', border: 'var(--mm-tint-border)' },
  [PURPOSE.RESPONSIVE_REVIEW]: { bg: 'var(--mm-primary-subtle)', fg: 'var(--mm-accent-text)', border: 'var(--mm-accent-border)' },
  [PURPOSE.FOUNDATION_BRIDGE]: { bg: 'var(--mm-warning-subtle)', fg: 'var(--mm-warning-text)', border: 'var(--mm-warning-border-soft)' },
  [PURPOSE.RETENTION]: { bg: 'var(--mm-success-subtle)', fg: 'var(--mm-success-text)', border: 'var(--mm-success-border)' },
  [PURPOSE.TRANSFER]: { bg: 'var(--mm-accent-subtle)', fg: 'var(--mm-accent-text)', border: 'var(--mm-accent-border)' },
  [PURPOSE.EXTENSION]: { bg: 'var(--mm-success-subtle)', fg: 'var(--mm-success-text)', border: 'var(--mm-success-border)' },
};

const CARD = { border: '1px solid var(--mm-border-soft)', borderRadius: 16, background: 'var(--mm-surface)', padding: 18 };
const MUTED = { color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.6 };

const weeklyPurposeLabel = (session = {}) => {
  if (session.purpose !== PURPOSE.TRANSFER) return session.purposeLabel || 'Path practice';
  const framework = String(session.context || session.assessmentFramework || '').trim();
  const frameworkLabel = FRAMEWORK_LABELS[framework] || '';
  return frameworkLabel ? `${frameworkLabel} transfer` : (session.purposeLabel || 'CCMR transfer');
};

/**
 * The week as one bar.
 *
 * This replaces a row of dots. Dots stop reading as progress somewhere around
 * five, and they cannot show a partly finished session at all — a student who
 * had done most of the week saw the same shape as one who had done none of it.
 * The bar is also the only number on this screen a student should never have to
 * hunt for, so it carries its own text rather than relying on the copy above it.
 */
export function WeeklyProgressBar({ required, completed, compact = false }) {
  const total = Math.max(0, Number(required) || 0);
  const done = Math.min(Math.max(0, Number(completed) || 0), total);
  const percent = total ? Math.round((done / total) * 100) : 0;
  const complete = total > 0 && done >= total;

  return (
    <div style={{ display: 'grid', gap: 5, minWidth: compact ? 150 : 210 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
        <strong style={{ color: complete ? 'var(--mm-success-text)' : 'var(--mm-primary-text)', fontSize: compact ? 'calc(12.5 * var(--mm-px))' : 'calc(13.5 * var(--mm-px))' }}>
          {done} of {total} done
        </strong>
        <span style={{ color: complete ? 'var(--mm-success-text)' : 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800 }}>{percent}%</span>
      </div>
      {/* The track and the fill are named for forced colours, which draw
          neither of their fills (theme/forcedColors.css). */}
      <div
        role="progressbar"
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={`${done} of ${total} weekly sessions complete`}
        data-mm-progress-track=""
        style={{
          height: compact ? 9 : 11,
          borderRadius: 999,
          background: 'var(--mm-surface-control-strong)',
          overflow: 'hidden',
        }}
      >
        <div data-mm-progress-fill="" style={{
          width: `${percent}%`,
          height: '100%',
          borderRadius: 999,
          background: complete ? 'linear-gradient(90deg,#34a853,#0f9d58)' : 'linear-gradient(90deg,#4285f4,#174ea6)',
          transition: 'width .35s ease',
        }} />
      </div>
    </div>
  );
}

/**
 * What the week is worth, next to how much of it is done.
 *
 * A bar says how far along a student is. It does not say what that is worth,
 * and "how am I doing" is the question they actually ask. The grade existed all
 * along — it went to Google Classroom on Monday and was never shown to the
 * person who earned it.
 *
 * MID-WEEK THE NUMBER IS TRUE BUT NOT FINAL, AND THE LABEL CARRIES THAT. A
 * student one session into a four-session week is genuinely at 38 and will be
 * near 100 on Friday; the publisher already refuses to send a grade before the
 * week ends for exactly that reason. So the provisional number is always
 * "Grade so far", and it never appears without the sentence saying what
 * finishing is worth — which is a guarantee rather than an estimate, because
 * full completion is a floor in the grading policy.
 */
export function WeeklyGradeCard({ summary, compact = false }) {
  if (!summary) return null;
  const good = summary.final ? summary.passing : summary.complete;

  return (
    <div
      style={{
        display: 'grid',
        gap: 3,
        padding: compact ? '8px 11px' : '10px 13px',
        borderRadius: 12,
        border: `1px solid ${good ? 'var(--mm-success-border)' : 'var(--mm-tint-border)'}`,
        background: good ? 'var(--mm-success-subtle)' : 'var(--mm-surface-tint)',
        minWidth: compact ? 150 : 190,
      }}
    >
      <span style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 950, letterSpacing: '.06em', textTransform: 'uppercase', color: good ? 'var(--mm-success-text)' : 'var(--mm-primary-text)' }}>
        {summary.label}
      </span>
      <strong style={{ fontSize: compact ? 'calc(20 * var(--mm-px))' : 'calc(24 * var(--mm-px))', lineHeight: 1.1, color: good ? 'var(--mm-success-text)' : 'var(--mm-text-strong)' }}>
        {globalThis.__NEW_STUDENT_VIEW__ ? globalThis.mathmasterPlace?.placeGrade(summary.score) ?? summary.score : summary.score}
        <span style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text-muted)' }}> / {summary.outOf}</span>
      </strong>
      {summary.nextStep && (
        <span style={{ fontSize: 'calc(12.5 * var(--mm-px))', lineHeight: 1.45, color: 'var(--mm-text)', fontWeight: 600 }}>{summary.nextStep}</span>
      )}
      <span style={{ fontSize: 'calc(11.5 * var(--mm-px))', lineHeight: 1.4, color: 'var(--mm-text-muted)' }}>{summary.teacherNote}</span>
    </div>
  );
}

/**
 * The choice control for one slot.
 *
 * Collapsed by default. A student who is happy with the recommendation should
 * not have to read three options to start working, and a student who wants
 * something else should not have to ask a teacher for permission.
 */
function SlotChoice({ session, onChoose, disabled }) {
  const [open, setOpen] = useState(false);
  const choice = describeSlotChoice(session);
  if (!choice.canChoose) return null;
  if (!onChoose) return null;

  const options = [
    {
      skillId: session.recommendedSkillId || session.skillId,
      studentLabel: session.recommendedLabel || session.studentLabel,
      swapReason: 'MathMaster picked this one for you.',
      recommended: true,
    },
    ...(session.alternatives || []),
  ];

  return (
    <div style={{ marginTop: 2 }}>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        style={{
          appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
          border: '1px solid var(--mm-tint-border)', borderRadius: 9, background: 'var(--mm-surface-tint)',
          color: 'var(--mm-primary-text)', fontWeight: 800, fontSize: 'calc(12.5 * var(--mm-px))', padding: '8px 11px',
          minHeight: 44, cursor: 'pointer', width: '100%', textAlign: 'left',
        }}
      >
        {open
          ? 'Hide the other options'
          : `Want something else? ${choice.optionCount} other ${choice.optionCount === 1 ? 'option' : 'options'} for this slot`}
      </button>

      {open && (
        <ul style={{ margin: '9px 0 0', padding: 0, display: 'grid', gap: 7 }}>
          {options.map((option) => {
            const active = String(session.skillId) === String(option.skillId);
            return (
              <li key={option.skillId} style={{ listStyle: 'none' }}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => { onChoose?.(session, option.recommended ? null : option.skillId); setOpen(false); }}
                  style={{
                    appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
                    display: 'block', width: '100%', textAlign: 'left',
                    border: active ? '2px solid #174ea6' : '1px solid var(--mm-border-soft)',
                    borderRadius: 10, background: active ? 'var(--mm-surface-tint)' : 'var(--mm-surface)',
                    padding: '10px 12px', minHeight: 44, cursor: disabled ? 'default' : 'pointer',
                  }}
                >
                  <span style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 'calc(14 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>{option.studentLabel}</strong>
                    {option.recommended && (
                      <span style={{ fontSize: 'calc(10.5 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-primary-text)', background: 'var(--mm-primary-subtle)', border: '1px solid var(--mm-tint-border)', borderRadius: 999, padding: '2px 7px' }}>
                        RECOMMENDED
                      </span>
                    )}
                    {active && <span style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-success-text)' }}>✓ chosen</span>}
                  </span>
                  <span style={{ ...MUTED, display: 'block', marginTop: 3, fontSize: 'calc(12.5 * var(--mm-px))' }}>{option.swapReason}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/**
 * The unfinished server session for a slot, if the student opened one. A swap
 * keeps the slot's frozen key, so this follows the slot, not the skill.
 */
export const inProgressForSlot = (inProgress = [], session = {}) => (
  (Array.isArray(inProgress) ? inProgress : []).find((entry) => (
    entry?.weeklySlotKey && entry.weeklySlotKey === session?.weeklySlotKey
  )) || null
);

// The start button's words live with the other launch rules, where they are
// tested (pathSessionLaunch.js); the session end screen imports them from here.
export { weeklyStartLabel };

/**
 * What a weekly launch button says while it cannot launch yet. Until the
 * student's own sessions for the week have loaded, a card may show the
 * recommendation for a slot whose swap is already open, so Start waits rather
 * than guessing (MyMathPathApp gates the launch the same way).
 */
export const weeklyFactsBlockedLabel = (factsStatus) => (
  factsStatus === 'loading' ? 'Checking your week…' : null
);

/**
 * The same grade, said to the teacher who is reading the student's week: the
 * summary's numbers, floor and closing day, with only its two sentences said
 * about the student. (Working the floor or the day out again here would add to
 * every page's first load.)
 */
const gradeWordsForTeacher = (summary) => summary && {
  ...summary,
  nextStep: summary.final ? null
    : summary.complete ? 'Every session is done. Anything more is extra practice.'
      : summary.nextStep.replace(/^Finish /, ''),
  teacherNote: summary.final ? 'This is the grade for the week.'
    : `The grade is final when the week closes${summary.teacherNote.match(/ on \w+ night/)?.[0] || ''}.`,
};

function SessionCard({ session, done, active = null, onStart, onChoose, disabled, total, blockedLabel = null, swapHidden = false, isNext = false, starting = false, teacherView = false }) {
  const tone = PURPOSE_TONE[session.purpose] || PURPOSE_TONE[PURPOSE.CURRENT_LEARNING];
  const choice = describeSlotChoice(session);
  const highlighted = isNext && !done;
  // The secure bank cannot issue this skill yet (MyMathPathApp marks it once
  // coverage has loaded): the card says so and offers no Start.
  const notReady = !done && session.practiceReady === false;
  return (
    <li style={{ listStyle: 'none' }}>
      <div style={{
        ...CARD,
        padding: 15,
        display: 'grid',
        gap: 9,
        border: done ? '2px solid var(--mm-success-border)' : highlighted ? '2px solid var(--mm-tint-border)' : CARD.border,
        background: done ? 'var(--mm-success-subtle)' : highlighted ? 'var(--mm-surface-tint)' : 'var(--mm-surface)',
      }}>
        {highlighted && (
          <div style={{ fontSize: 'calc(10.5 * var(--mm-px))', fontWeight: 950, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mm-primary-text)' }}>
            {teacherView ? 'Next for the student' : 'Do this next'}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 7, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', padding: '3px 10px', borderRadius: 999,
              fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, letterSpacing: '.02em',
              background: tone.bg, color: tone.fg, border: `1px solid ${tone.border}`,
            }}>
              {weeklyPurposeLabel(session)}
            </span>
            <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))', fontWeight: 800 }}>
              Weekly session {session.slot} of {total}
            </span>
          </div>
          {done && (
            <span style={{ padding: '4px 9px', borderRadius: 999, background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 950 }}>
              Completed ✓
            </span>
          )}
        </div>

        <div style={{ fontSize: 'calc(15.5 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-strong)', lineHeight: 1.45 }}>
          {session.studentLabel || session.teksCode}
        </div>

        {!(notReady && !choice.chose) && <div data-clutter="hide" style={{ fontSize: 'calc(11.5 * var(--mm-px))', fontWeight: 800, color: choice.chose ? 'var(--mm-success-text)' : 'var(--mm-text-muted)' }}>
          {choice.chose ? `${teacherView ? 'The student' : 'You'} chose this instead of ${choice.recommendedLabel}` : teacherView ? 'Recommended' : 'Recommended for you'}
        </div>}

        <StudentReads on={teacherView && (notReady || Boolean(session.studentExplanation))}>
          <div data-clutter={notReady ? undefined : 'hide'} style={MUTED}>{notReady ? (session.practiceNotChecked ? PRACTICE_NOT_CHECKED : PRACTICE_BEING_PREPARED) : session.studentExplanation}</div>
        </StudentReads>

        {done ? (
          <div style={{ color: 'var(--mm-success-text)', fontSize: 'calc(12.5 * var(--mm-px))', fontWeight: 800 }}>
            This session counted toward {teacherView ? 'the' : 'your'} weekly target.
          </div>
        ) : !notReady && !teacherView && (
          <button
            type="button"
            onClick={() => onStart?.(session)}
            disabled={disabled}
            style={{
              appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
              marginTop: 2, padding: '11px 16px', borderRadius: 11, border: 0,
              background: disabled ? '#c7ccd4' : '#174ea6', color: '#fff',
              fontSize: 'calc(14.5 * var(--mm-px))', fontWeight: 900, cursor: disabled ? 'default' : 'pointer',
              minHeight: 44, width: '100%',
            }}
          >
            {starting ? 'Starting…' : (blockedLabel || weeklyStartLabel(session, active, total))}
          </button>
        )}

        {/* An opened session is bound to its skill on the server, so the swap
            control only appears before the first answer — and only once the
            student's sessions have loaded, which is when "opened" is known. */}
        {!done && !active && !swapHidden && <SlotChoice session={session} onChoose={onChoose} disabled={disabled} />}
      </div>
    </li>
  );
}

export default function WeeklyPathGoalPanel({
  goal = null,
  progress = null,
  // The completions the grade is computed from. Passing them rather than a
  // pre-computed number keeps one implementation of the grade: the panel calls
  // the same function the Classroom publisher calls, so the two cannot drift
  // into showing a student one score and their family another.
  completions = null,
  completedSlots = [],
  // Weekly sessions the student opened and has not finished. They never count
  // as done; they turn "Start" into "Resume".
  inProgress = [],
  // Whether `completions` and `inProgress` are settled for this week:
  // 'loading', 'ready' or 'failed'. Weekly Start, Resume and the swap options
  // wait for 'ready'. Callers that hand over settled facts can leave it.
  factsStatus = 'ready',
  onRetryFacts = null,
  onStartSession = null,
  onChooseAlternative = null,
  busy = false,
  compact = false,
  // A teacher is reading this student's week (Students, a student, My Math
  // Path): the same facts, said about the student and not to them.
  teacherView = false,
}) {
  // Which card's Start the student pressed, so "Starting…" shows on THAT
  // card (sessions can be done in any order), not on the "Do this next" one.
  const [startingSlot, setStartingSlot] = useState(null);
  if (!goal || !goal.sessions?.length) {
    return (
      <section style={CARD}>
        <h2 style={{ margin: 0, fontSize: 'calc(18 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>{teacherView ? 'Weekly target' : 'Your weekly target'}</h2>
        <p style={{ ...MUTED, marginTop: 8 }}>
          {teacherView
            ? 'This student has no Path sessions planned for this week yet.'
            : <>MathMaster is putting this week&apos;s Path together. Check back in a moment — and if it
              stays like this, tell your teacher, because that is not supposed to happen.</>}
        </p>
      </section>
    );
  }

  const done = new Set(completedSlots.map(Number));
  const required = progress?.required ?? goal.goalSessions;
  const completed = progress?.completed ?? done.size;
  const remaining = Math.max(0, required - completed);
  const complete = remaining === 0;
  const next = goal.sessions.find((session) => !done.has(session.slot) && session.practiceReady !== false);
  // No weekly launch until the student's sessions for the week are known —
  // and no swap control either: whether a slot can still be swapped depends
  // on whether it is already open.
  const launchBlocked = factsStatus !== 'ready';
  const blockedLabel = weeklyFactsBlockedLabel(factsStatus);
  // Swapping is promised only where a card actually offers it. A week frozen
  // before swaps existed has no options, and saying "swap it on any card"
  // there points at a control that is not on the screen.
  const swapOffered = !launchBlocked && weeklyGoalOffersSwap({ goal, completedSlots, inProgress });
  // Null when the caller has no completions to hand, which simply means no
  // grade card rather than a wrong one.
  const studentGrade = Array.isArray(completions)
    // Graded as the Classroom publisher grades it (publishedWeeklyGoal): the
    // frozen goal, not the teacher's live settings merged over it.
    ? describeWeeklyGradeForStudent({ goal: publishedWeeklyGoal(goal), completions })
    : null;
  const gradeSummary = teacherView ? gradeWordsForTeacher(studentGrade) : studentGrade;

  if (compact) {
    return (
      <section style={{
        ...CARD,
        border: complete ? '2px solid #8fd2a2' : '2px solid var(--mm-tint-border)',
        background: complete ? 'var(--mm-success-subtle)' : 'var(--mm-surface-tint)',
        display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'center', flexWrap: 'wrap',
      }}>
        <div>
          <div style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 950, letterSpacing: '.07em', textTransform: 'uppercase', color: complete ? 'var(--mm-success-text)' : 'var(--mm-primary-text)' }}>
            {complete ? 'Weekly target complete' : teacherView ? 'Weekly target' : 'Your weekly target'}
          </div>
          <strong style={{ display: 'block', marginTop: 4, fontSize: 'calc(17 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>
            {complete ? (teacherView ? `All ${required} sessions complete.` : `You hit all ${required} sessions.`) : `${completed} of ${required} sessions complete · ${remaining} to go`}
          </strong>
          <span style={{ ...MUTED, display: 'block', marginTop: 3 }}>
            {/* This compact summary has no session cards, so it says where
                the swap control is rather than pointing at one. */}
            {teacherView
              ? (complete ? 'Anything more is extra practice.' : 'The sessions can be done in any order.')
              : complete
              ? 'Anything else you practise this week is extra.'
              : swapOffered
                ? 'Do them in any order. On your Path, some sessions let you swap in a different skill.'
                : 'Do them in any order.'}
          </span>
        </div>
        <div style={{ display: 'grid', gap: 9, justifyItems: 'stretch' }}>
          <WeeklyProgressBar required={required} completed={completed} />
          <WeeklyGradeCard summary={gradeSummary} compact />
        </div>
      </section>
    );
  }

  return (
    <section style={{ display: 'grid', gap: 14 }}>
      <header style={{
        ...CARD,
        display: 'grid',
        gap: 11,
        border: complete ? '3px solid #58a96b' : '2px solid var(--mm-tint-border)',
        background: complete ? 'linear-gradient(135deg, var(--mm-success-bg) 0%, var(--mm-warning-bg) 100%)' : 'var(--mm-surface)',
        boxShadow: complete ? '0 10px 30px rgba(19,115,51,.14)' : 'none',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 950, textTransform: 'uppercase', letterSpacing: '.08em', color: complete ? 'var(--mm-success-text)' : 'var(--mm-primary-text)' }}>
              {complete ? '🎉 Goal hit' : 'This week'}
            </div>
            <h2 style={{ margin: '3px 0 0', fontSize: complete ? 'calc(24 * var(--mm-px))' : 'calc(19 * var(--mm-px))', color: complete ? 'var(--mm-success-text)' : 'var(--mm-text-strong)' }}>
              {complete ? 'Weekly target complete!' : teacherView ? 'Weekly Math Path' : 'Your Weekly Math Path'}
            </h2>
            {!complete && (
              <p style={{ ...MUTED, margin: '5px 0 0', fontSize: 'calc(13 * var(--mm-px))' }}>
                {teacherView
                  ? 'MathMaster picked these for the student and says why. They can be done in any order.'
                  : (
                    <>
                      MathMaster picked these for you<span data-clutter="hide"> and says why</span>.{' '}
                      {swapOffered
                        ? 'Do them in any order — and if a different skill would help you more, swap it on a card that offers other options.'
                        : 'Do them in any order.'}
                    </>
                  )}
              </p>
            )}
          </div>
          <div style={{ display: 'grid', gap: 10, justifyItems: 'stretch' }}>
            <WeeklyProgressBar required={required} completed={completed} />
            <WeeklyGradeCard summary={gradeSummary} />
          </div>
        </div>

        <div style={{ ...MUTED, fontSize: complete ? 'calc(15 * var(--mm-px))' : 'calc(14 * var(--mm-px))', color: complete ? 'var(--mm-success-text)' : MUTED.color, fontWeight: complete ? 700 : 400 }}>
          {teacherView
            ? (complete
              ? `All ${required} of ${required} Path sessions are complete this week. Anything more is extra practice.`
              : `${completed} of ${required} weekly sessions done — ${remaining} to go.`)
            : complete
            ? `You completed all ${required} of ${required} Path sessions this week. Anything else you do now is extra practice.`
            : `${completed} of ${required} weekly sessions done — ${remaining} to go. Practising anything else on your Path is always open; these are the ones that count toward the week.`}
        </div>
        {progress?.daysLeft != null && remaining > 0 && progress.daysLeft >= 0 && (
          <div style={{ ...MUTED, fontSize: 'calc(12.5 * var(--mm-px))' }}>
            {progress.daysLeft === 0 ? 'Due today.' : `${progress.daysLeft} day${progress.daysLeft === 1 ? '' : 's'} left.`}
          </div>
        )}
        {progress?.overdue && (
          <div style={{ ...MUTED, fontSize: 'calc(12.5 * var(--mm-px))', color: 'var(--mm-warning-text)' }}>
            This week&apos;s goal is past its due date. {teacherView ? 'The student' : 'You'} can still finish it — the practice still counts toward what {teacherView ? 'they' : 'you'} know.
          </div>
        )}
      </header>

      {factsStatus === 'failed' && (
        <div role="alert" style={{
          ...CARD,
          padding: 14,
          display: 'flex', justifyContent: 'center', gap: 12, alignItems: 'center', flexWrap: 'wrap',
          border: '1px solid var(--mm-warning-border-soft)', background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)',
        }}>
          <span style={{ fontSize: 'calc(13.5 * var(--mm-px))', fontWeight: 700, lineHeight: 1.5, flex: '1 1 240px' }}>
            {teacherView
              ? <>MathMaster couldn&apos;t check this student&apos;s sessions for the week.</>
              : <>MathMaster couldn&apos;t check which weekly sessions you&apos;ve already started, so Start is paused.</>}
          </span>
          {onRetryFacts && (
            <button
              type="button"
              onClick={() => onRetryFacts()}
              style={{
                appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
                minHeight: 44, padding: '10px 16px', borderRadius: 10,
                border: '1px solid var(--mm-warning-border-soft)', background: 'var(--mm-surface)',
                color: 'var(--mm-warning-text)', fontWeight: 900, cursor: 'pointer',
              }}
            >
              Try again
            </button>
          )}
        </div>
      )}

      {/* ONE START PER SESSION. A separate "Do this next" card used to repeat
          the next session's label, explanation and Start button above the
          list, so a screen reader heard "Start session 1 of 4" twice in a row
          for one action. The next session is marked in place instead: its
          own card says "Do this next" and holds its only Start, beside its
          swap control. */}
      <ul style={{ margin: 0, padding: 0, display: 'grid', gap: 11 }}>
        {goal.sessions.map((session) => (
          <SessionCard
            key={session.slot}
            session={session}
            done={done.has(session.slot)}
            active={done.has(session.slot) ? null : inProgressForSlot(inProgress, session)}
            onStart={onStartSession ? (started) => { setStartingSlot(started?.slot ?? null); onStartSession(started); } : null}
            // The swap is the student's: a teacher's pick would be saved nowhere.
            onChoose={teacherView ? null : onChooseAlternative}
            disabled={busy || launchBlocked}
            blockedLabel={blockedLabel}
            swapHidden={launchBlocked}
            total={required}
            isNext={session.slot === next?.slot}
            starting={busy && session.slot === startingSlot}
            teacherView={teacherView}
          />
        ))}
      </ul>
    </section>
  );
}
