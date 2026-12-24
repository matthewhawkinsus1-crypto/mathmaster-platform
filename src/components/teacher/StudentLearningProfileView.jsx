import React from 'react';
import StudentPerformanceBadge from '../common/StudentPerformanceBadge.jsx';
import { diagnoseGaps } from '../../platform/profile/studentLearningProfile.js';

// What a teacher sees when they click a student.
//
// The brief asks for a specific list: which sessions were selected, the purpose
// of each, the TEKS, the DOK, the difficulty, the course/CCMR context, why
// MathMaster chose it, and the evidence that resulted. This renders exactly
// that, and adds the thing a teacher asks for the moment they see a
// recommendation they disagree with — what was DELIBERATELY held back, and why.
//
// Nothing here computes. Every number and label is read off the profile and the
// plan, which is what makes this view and the student's own screen agree.

const CARD = {
  border: '1px solid var(--mm-border-soft)', borderRadius: 14, background: 'var(--mm-surface)', padding: 16,
};
const LABEL = {
  fontSize: 'calc(10.5 * var(--mm-px))', fontWeight: 950, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mm-text-muted)',
};
const VALUE = { fontSize: 'calc(15 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-strong)', marginTop: 3 };
const MUTED = { color: 'var(--mm-text-muted)', fontSize: 'calc(12.5 * var(--mm-px))', lineHeight: 1.6 };

const pct = (value) => (value == null ? '—' : `${Math.round(Number(value) * 100)}%`);

function Stat({ label, value, hint }) {
  return (
    <div>
      <div style={LABEL}>{label}</div>
      <div style={VALUE}>{value}</div>
      {hint && <div style={{ ...MUTED, marginTop: 2 }}>{hint}</div>}
    </div>
  );
}

/**
 * The DOK table.
 *
 * Shown as three independent rows rather than one average, because the whole
 * reason DOK is tracked separately from difficulty is that a student can be
 * fluent at recall and stuck at strategy — and an average hides exactly that.
 */
function DokTable({ dokProfile }) {
  const rows = ['1', '2', '3'].map((level) => ({ level, ...(dokProfile?.[level] || {}) }));
  const any = rows.some((row) => row.attempts);
  if (!any) return <div style={MUTED}>No cognitive-demand evidence yet.</div>;

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'calc(13 * var(--mm-px))' }}>
      <thead>
        <tr>
          {['Depth of Knowledge', 'Accuracy', 'Attempts', ''].map((head) => (
            <th key={head} style={{ ...LABEL, textAlign: head === 'Depth of Knowledge' ? 'left' : 'right', padding: '6px 8px', borderBottom: '1px solid var(--mm-border-soft)' }}>{head}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.level}>
            <td style={{ padding: '7px 8px', fontWeight: 800, color: 'var(--mm-text-strong)' }}>
              DOK {row.level}
              <span style={{ ...MUTED, fontWeight: 600, marginLeft: 6 }}>
                {row.level === '1' ? 'recall' : row.level === '2' ? 'procedure' : 'strategic reasoning'}
              </span>
            </td>
            <td style={{ padding: '7px 8px', textAlign: 'right', fontWeight: 800 }}>{row.attempts ? pct(row.accuracy) : '—'}</td>
            <td style={{ padding: '7px 8px', textAlign: 'right', ...MUTED }}>{row.attempts || 0}</td>
            <td style={{ padding: '7px 8px', textAlign: 'right', ...MUTED }}>
              {/* Confidence is stated, never implied by the number alone. Two
                  attempts and eleven attempts are not the same 50%. */}
              {row.attempts ? (row.confident ? 'enough to act on' : 'not yet conclusive') : ''}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Why MathMaster chose a session, said to the teacher. The student's own sentence
// (recommendationV2.js STUDENT_EXPLANATION) says "you", and the engine's reasons are its own names.
const WHY_THIS_SKILL = Object.freeze({
  currentLearning: 'It is part of what the class is learning now.',
  responsiveReview: 'Extra practice with a skill from the course.',
  foundationBridge: 'The current work depends on this skill, so it is strengthened first.',
  retention: 'A quick check that this has stuck.',
  extension: 'Already shown, so this version goes further.',
});
// The transfer reasons are weeklyTransferFramework.js TRANSFER_FRAMEWORK_REASON's, written out: importing it
// here split that file into a chunk of its own in every first load.
const whyThisSkill = (session) => {
  if (session.purpose !== 'transfer') return WHY_THIS_SKILL[session.purpose] || session.studentExplanation;
  if (session.transferFrameworkReason === 'testSoon') return 'A test is coming up, so this practice uses its format.';
  if (['studentGoal', 'goalWithGap'].includes(session.transferFrameworkReason)) return 'The student is preparing for a test, so this practice uses its format.';
  return 'Strong on this in class, so now it is asked the way an exam asks it.';
};
const WHY_THIS_LEVEL = Object.freeze({
  retry_same_standard_at_a_manageable_complexity: 'a step easier, after a miss on a harder question',
  bridge_should_be_accessible: 'kept within reach',
  retention_checks_what_was_held: 'the level the student last held',
  extension_raises_demand_before_complexity: 'deeper thinking first, harder numbers later',
  exam_style_application: 'asked the way an exam asks it',
  reasoning_evidence_supports_more_demand: 'deeper thinking, because recent work supports it',
  core_expectation_at_stable_band: 'the level the student is steady at now',
});

function SessionRow({ session }) {
  return (
    <li style={{ padding: '11px 0', borderTop: '1px solid var(--mm-border-soft)', listStyle: 'none' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'baseline' }}>
        <div style={{ fontWeight: 900, color: 'var(--mm-text-strong)', fontSize: 'calc(14 * var(--mm-px))' }}>
          {session.teksCode}
          <span style={{ ...MUTED, fontWeight: 700, marginLeft: 8 }}>{session.purposeLabel}</span>
        </div>
        <div style={{ ...MUTED, fontWeight: 700 }}>
          DOK {session.dok} · Difficulty {session.difficultyBand} · {session.context === 'course' ? 'Course' : session.context}
        </div>
      </div>
      {/* Why MathMaster chose it — the sentence the teacher will be asked about. */}
      <div style={{ ...MUTED, marginTop: 4 }}>{whyThisSkill(session)}</div>
      {session.targetReason && (
        <div style={{ ...MUTED, marginTop: 2, fontStyle: 'italic' }}>
          Difficulty and depth: {WHY_THIS_LEVEL[session.targetReason] || String(session.targetReason).replace(/_/g, ' ')}
        </div>
      )}
    </li>
  );
}

export default function StudentLearningProfileView({
  studentName = 'This student',
  profile = null,
  plan = null,
  progress = null,
  onClose = null,
}) {
  if (!profile) {
    return (
      <section style={CARD}>
        <h3 style={{ margin: 0, fontSize: 'calc(17 * var(--mm-px))' }}>{studentName}</h3>
        <p style={{ ...MUTED, marginTop: 8 }}>
          No learning profile has been built yet. MathMaster does not classify a student before it has
          enough evidence to be right about them.
        </p>
      </section>
    );
  }

  const gaps = diagnoseGaps(profile);
  const established = Boolean(profile.baseline?.established);
  const sessions = plan?.sessions || [];
  const suppressed = plan?.suppressed || [];

  return (
    <section style={{ display: 'grid', gap: 14 }}>
      <header style={{ ...CARD, display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 'calc(19 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>{studentName}</h3>
          <div style={{ marginTop: 8 }}>
            <StudentPerformanceBadge profile={profile} />
          </div>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Close learning profile" style={{ appearance: 'none', border: 0, background: 'transparent', fontSize: 'calc(20 * var(--mm-px))', cursor: 'pointer', color: 'var(--mm-text-muted)', fontFamily: 'inherit' }}>✕</button>
        )}
      </header>

      {!established && (
        <div style={{ ...CARD, background: 'var(--mm-surface-sunken)' }}>
          <div style={LABEL}>Still establishing a baseline</div>
          <p style={{ ...MUTED, marginTop: 6 }}>
            {profile.baseline.events} of {profile.baseline.requirement.events} usable pieces of evidence,
            across {profile.baseline.distinctSkills} of {profile.baseline.requirement.distinctSkills} standards
            and {profile.baseline.distinctSources} of {profile.baseline.requirement.distinctSources} kinds of work.
            Until that is met, MathMaster will keep recommending and keep gathering, but it will not tell you
            what level this student is on — a label formed from four questions is worse than no label,
            because it is the one you will remember.
          </p>
        </div>
      )}

      <div style={{ ...CARD, display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))' }}>
        <Stat
          label="Course mastery"
          // courseMastery is a 0-1 fraction, like every other ratio on the
          // profile. Rendering it with Math.round directly showed a student at
          // 62% as "1%".
          value={pct(profile.courseMastery)}
          hint={profile.skillsWithEvidence ? `across ${profile.skillsWithEvidence} standards` : 'no evidence yet'}
        />
        <Stat
          label="Working difficulty"
          value={profile.difficultyProfile?.stableBand ? `Band ${profile.difficultyProfile.stableBand}` : '—'}
          hint="structural complexity, independent of depth"
        />
        <Stat
          label="Retention"
          value={pct(profile.retentionStrength)}
          hint="of what was mastered and is still holding"
        />
        <Stat
          label="Foundation gaps"
          value={profile.foundationGapDepth || 0}
          hint={profile.foundationGapDepth ? 'prerequisite levels below the course' : 'none blocking current work'}
        />
      </div>

      <div style={CARD}>
        <div style={{ ...LABEL, marginBottom: 10 }}>Depth of knowledge</div>
        <DokTable dokProfile={profile.dokProfile} />
      </div>

      {gaps.length > 0 && (
        <div style={CARD}>
          <div style={{ ...LABEL, marginBottom: 8 }}>What the evidence suggests</div>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 7 }}>
            {gaps.map((gap) => (
              <li key={`${gap.type}-${gap.framework || ''}`} style={{ color: 'var(--mm-text-strong)', fontSize: 'calc(13.5 * var(--mm-px))', lineHeight: 1.6 }}>
                <strong>{gap.label}</strong>
                <span style={{ ...MUTED, display: 'block' }}>{gap.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {sessions.length > 0 && (
        <div style={CARD}>
          <div style={{ ...LABEL, marginBottom: 4 }}>
            Planned from today&apos;s evidence{progress ? ` — ${progress.completed} of ${progress.required} complete` : ''}
          </div>
          {/* Planned when the screen opens. The week the student was given was planned earlier and does not move. */}
          <p style={{ ...MUTED, margin: '0 0 6px' }}>
            What MathMaster would choose now. The sessions this student was given this week can be different.
          </p>
          <ul style={{ margin: 0, padding: 0 }}>
            {sessions.map((session) => <SessionRow key={`${session.skillId}-${session.slot || session.purpose}`} session={session} />)}
          </ul>
        </div>
      )}

      {suppressed.length > 0 && (
        <div style={CARD}>
          {/* The question every teacher asks second: not "why this?" but
              "why not that?" An engine that only answers the first looks
              arbitrary, and an arbitrary engine gets overridden into
              uselessness. */}
          <div style={{ ...LABEL, marginBottom: 8 }}>Deliberately held back this week</div>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 5 }}>
            {suppressed.slice(0, 8).map((entry) => (
              <li key={entry.skillId} style={{ ...MUTED, fontSize: 'calc(13 * var(--mm-px))' }}>
                <strong style={{ color: 'var(--mm-text-strong)' }}>{entry.teksCode}</strong>
                {' — '}
                {entry.eligibility.reason === 'cooling_down'
                  ? `worked recently; back in ${entry.eligibility.daysRemaining} day${entry.eligibility.daysRemaining === 1 ? '' : 's'}`
                  : String(entry.eligibility.reason).replace(/_/g, ' ')}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
