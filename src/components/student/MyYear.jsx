import React, { useEffect, useId, useMemo, useState } from 'react';
import HiddenGradeMask from './HiddenGradeMask.jsx';
import { MIN_TOUCH_TARGET_PX } from '../../platform/mobile/mobileInteractionFoundation.js';
import { myYearView, noticeDue, noticeSeen } from '../../platform/student/longGameModel.js';

/*
 * "MY YEAR": THE LONG GAME (plan docs/plans/2026-12-05-long-game-grades.md).
 *
 * Under "My TEAMS grade" on Grades: the six marking periods, Semester 1, what
 * the semester exam needs, and what the year needs for credit for both
 * semesters, with words that change with where the student stands. Every
 * number and sentence is the server's (functions/shared/teamsLongGame.mjs),
 * read for drawing by longGameModel.js. Nothing is added up here.
 *
 * It loads on its own, after Grades has drawn (StudentGradeCenter lazy-loads
 * it), from the TEAMS answer the page already holds: no extra call, and no
 * weight on a student's first load.
 *
 * The notice ("the year is still winnable") shows at most once a day per
 * student on this device, and "Got it" puts it away for the day.
 *
 * A phone is the common case: one column at 390px, nothing scrolls sideways,
 * every control at least 44px, every colour a theme token.
 */

const TONE = Object.freeze({
  success: { background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', border: 'var(--mm-success-border)' },
  info: { background: 'var(--mm-info-bg)', color: 'var(--mm-info-text)', border: 'var(--mm-info-border)' },
  neutral: { background: 'var(--mm-surface)', color: 'var(--mm-text)', border: 'var(--mm-border)' },
});

const text = { margin: 0, fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.5, color: 'var(--mm-text)', overflowWrap: 'anywhere' };
const small = { ...text, fontSize: 'calc(13 * var(--mm-px))' };
const tile = {
  border: '1px solid var(--mm-border)', borderRadius: 10, padding: '8px 10px', background: 'var(--mm-surface)', minWidth: 0, textAlign: 'left',
};
const buttonStyle = {
  appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit', minHeight: MIN_TOUCH_TARGET_PX, padding: '10px 14px', borderRadius: 10,
  fontWeight: 800, fontSize: 'calc(14 * var(--mm-px))', cursor: 'pointer', border: '2px solid var(--mm-border-strong)',
  background: 'var(--mm-surface)', color: 'var(--mm-text-strong)',
};

const browserStorage = () => {
  try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; }
};

export default function MyYear({ longGame, studentId = null, hidden = false, headingLevel = 2, storage = browserStorage() }) {
  const view = useMemo(() => myYearView(longGame), [longGame]);
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState('');
  const detailsId = useId();
  const Heading = `h${Math.min(6, Math.max(2, headingLevel))}`;
  // The notice: once a day per student on this device; seen counts as shown.
  // Whether it is due is read once per notice (a pure read), and marking it
  // seen happens after, so drawing twice (React's development check) cannot
  // take back a notice that is on screen.
  const noticeKey = view?.notice?.key || '';
  const due = useMemo(() => noticeDue({ studentId, notice: view?.notice, storage }), [noticeKey, studentId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (due) noticeSeen({ studentId, storage }); }, [due, studentId, storage]);
  const showNotice = due && dismissed !== noticeKey;
  if (!view) return null;
  const tone = TONE[view.tone] || TONE.neutral;
  const [s1, sm2] = view.semesters;
  const pass = s1?.needs.find((need) => need.target === 70) || null;
  const mask = (value) => (hidden ? <HiddenGradeMask dots="•••" /> : value);

  return (
    <section data-my-year data-my-year-mood={view.mood} aria-labelledby={`${detailsId}-h`} style={{ margin: '0 0 18px', padding: 14, borderRadius: 12, border: `1px solid ${tone.border}`, background: tone.background, color: tone.color, textAlign: 'left', minWidth: 0 }}>
      <Heading id={`${detailsId}-h`} style={{ margin: 0, fontSize: 'calc(16 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>My year</Heading>
      {showNotice && view.notice && !hidden && (
        <div data-my-year-notice role="status" style={{ margin: '8px 0 0', padding: '10px 12px', borderRadius: 10, border: '2px solid var(--mm-info-border)', background: 'var(--mm-surface)', display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <p style={{ ...text, fontWeight: 700, flex: '1 1 220px' }}>{view.notice.text}</p>
          <button type="button" data-my-year-notice-ok style={buttonStyle} onClick={() => setDismissed(noticeKey)}>Got it</button>
        </div>
      )}
      <p data-my-year-headline style={{ ...text, marginTop: 6, fontWeight: 800, color: 'inherit' }}>{view.headline}</p>
      {view.line && !hidden && <p data-my-year-line style={{ ...small, marginTop: 2, color: 'inherit' }}>{view.line}</p>}

      <ol data-my-year-periods aria-label="Marking periods" style={{ listStyle: 'none', margin: '10px 0 0', padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(88px, 1fr))', gap: 6 }}>
        {view.periods.map((period) => (
          <li key={period.id} data-my-year-period={period.id} data-kind={period.kind} aria-current={period.current ? 'true' : undefined}
            style={{ ...tile, borderWidth: period.current ? 2 : 1, borderColor: period.current ? 'var(--mm-primary)' : 'var(--mm-border)' }}>
            <span style={{ display: 'block', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-muted, var(--mm-text))' }}>{period.id}</span>
            <span style={{ display: 'block', fontSize: 'calc(20 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text-strong)' }}>{period.value === null ? period.text : mask(period.text)}</span>
            <span style={{ display: 'block', fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text)' }}>{period.note}</span>
          </li>
        ))}
      </ol>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 6, marginTop: 6 }}>
        {s1 && (
          <div data-my-year-s1 style={tile}>
            <span style={{ ...small, fontWeight: 800, display: 'block' }}>{s1.label}</span>
            <span style={{ display: 'block', fontSize: 'calc(18 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text-strong)' }}>{mask(s1.valueText)}</span>
            {s1.note && <span style={{ ...small, display: 'block' }}>{s1.note}</span>}
          </div>
        )}
        {s1 && !s1.final && pass && (
          <div data-my-year-exam style={tile}>
            <span style={{ ...small, fontWeight: 800, display: 'block' }}>{s1.examId} (semester exam) to pass</span>
            <span style={{ display: 'block', fontSize: 'calc(18 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text-strong)' }}>{mask(pass.text)}</span>
            {/* B and A only while they can still be reached: no list of "not reachable". */}
            {!hidden && <span style={{ ...small, display: 'block' }}>{s1.needs.filter((need) => need.target !== 70 && !/^Not reachable/.test(need.text)).map((need) => `${need.label}: ${need.text.toLowerCase()}`).join(' · ')}</span>}
          </div>
        )}
        <div data-my-year-year style={tile}>
          <span style={{ ...small, fontWeight: 800, display: 'block' }}>Credit for both semesters</span>
          <span style={{ display: 'block', fontSize: 'calc(18 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text-strong)' }}>{mask(view.year.text)}</span>
          <span style={{ ...small, display: 'block' }}>{view.year.rule}</span>
        </div>
      </div>

      {!hidden && view.lines.length > 0 && (
        <>
          <button type="button" data-my-year-more aria-expanded={open} aria-controls={detailsId} style={{ ...buttonStyle, marginTop: 10, width: '100%' }} onClick={() => setOpen((value) => !value)}>
            {open ? 'Hide how this works' : 'How this works'}
          </button>
          <div id={detailsId} hidden={!open} data-my-year-details>
            <ul style={{ margin: '8px 0 0', paddingLeft: 20 }}>
              {view.lines.map((line) => <li key={line} style={{ ...small, color: 'inherit' }}>{line}</li>)}
            </ul>
            {sm2 && <p style={{ ...small, marginTop: 6, color: 'inherit' }}>Each semester is 0.5 credit. A semester grade is your three marking periods (80%) plus the semester exam (20%).</p>}
            {view.rounding && <p style={{ ...small, marginTop: 6, color: 'inherit' }}>These are estimates. {view.rounding}</p>}
            {!view.read && <p style={{ ...small, marginTop: 6, color: 'inherit' }}>Your teacher has not loaded the report card from TEAMS yet, so past marking periods may be missing.</p>}
          </div>
        </>
      )}
    </section>
  );
}
