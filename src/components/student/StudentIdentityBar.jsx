import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MIN_TOUCH_TARGET_PX } from '../../platform/mobile/mobileInteractionFoundation.js';
import { LOGOUT_RISK_MESSAGE } from '../../platform/student/logoutGuard.js';
import { STUDENT_SELF_NEUTRAL_LABEL, formatStudentName } from '../../platform/studentName.js';
import { observeThenPublish } from '../../platform/layout/publishAfterResize.js';
import { deferLayoutWrite, writeStyleVariable } from '../../platform/layout/layoutWrites.js';
import StarIcon from '../common/StarIcon.jsx';
import Dialog from '../../ui/Dialog.jsx';
import './StudentIdentityBar.css';

export const STUDENT_IDENTITY_STACK_OFFSET = '--mm-student-identity-stack-offset';
export const STUDENT_IDENTITY_Z_INDEX = 21000;
// The bar's own height, under which a notice row (the pack-up line) sticks.
export const STUDENT_IDENTITY_BAR_HEIGHT = '--mm-student-identity-bar-height';

const periodLabel = (value) => {
  const period = String(value || '').trim();
  if (!period || /^unassigned$/i.test(period)) return '';
  return /^period\b/i.test(period) ? period : `Period ${period}`;
};

/**
 * Persistent account-integrity marker for every authenticated student surface.
 * This bar deliberately owns no grade, assignment, or evidence behavior.
 *
 * On a phone it is one line (StudentIdentityBar.css, below 480px): it stays
 * pinned and keeps the name, the period, the points and Log Out, and gives the
 * rest of the screen back to the work (PQ-021).
 *
 * This is the ONE Log Out on a student screen (StudentGlobalNav no longer
 * draws a second one). When `logoutRisk` is set — describeLogoutRisk() in
 * src/platform/student/logoutGuard.js says this device still holds work that
 * has not been sent — Log Out asks first. It never blocks: "Log out anyway"
 * is always one press away.
 *
 * `notice` is a slim row pinned right under the bar (the pack-up line in the
 * last minutes of class, NAV-24). It is part of the pinned stack: its height
 * is added to STUDENT_IDENTITY_STACK_OFFSET, so every sticky surface that sits
 * under the bar (the assignment navigator with its section tabs and
 * Previous/Next, the Warm-Up banner) moves down by it instead of being covered.
 */
export default function StudentIdentityBar({ student = null, preview = false, classPointsBalance = null, onLogout = null, logoutRisk = null, notice = null }) {
  const barRef = useRef(null);
  const noticeRef = useRef(null);
  const stayRef = useRef(null);
  const logoutRef = useRef(null);
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const handleLogoutPress = () => {
    if (logoutRisk) setConfirmingLogout(true);
    else onLogout?.();
  };
  const confirmLogout = () => {
    setConfirmingLogout(false);
    onLogout?.();
  };
  // Stay (or Escape) closes the question and puts focus back on Log Out, so a
  // keyboard user is not dropped at the top of the page.
  const stayLoggedIn = () => {
    setConfirmingLogout(false);
    logoutRef.current?.focus();
  };
  // The queue drained while the question was open: nothing is at risk now,
  // so the question no longer applies.
  useEffect(() => {
    if (!logoutRisk) setConfirmingLogout(false);
  }, [logoutRisk]);
  // The student's own name, or the neutral "Student" — never their id and
  // never the teacher-facing "Name unavailable".
  const name = preview
    ? 'Teacher Preview'
    : formatStudentName(student, { lastFirst: false, neutralLabel: STUDENT_SELF_NEUTRAL_LABEL });
  const context = preview ? 'Student View' : periodLabel(student?.classPeriod);

  const hasNotice = Boolean(notice);
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar || typeof document === 'undefined') return undefined;
    const { style } = document.documentElement;
    // Both heights are read before either is written (read again after the
    // first write, the bar laid the page out a second time), and written with
    // what the rest of the commit measured (platform/layout/layoutWrites.js).
    const publishHeight = () => {
      const barHeight = bar.offsetHeight;
      const noticeHeight = noticeRef.current?.offsetHeight || 0;
      deferLayoutWrite(STUDENT_IDENTITY_BAR_HEIGHT, () => writeStyleVariable(style, STUDENT_IDENTITY_BAR_HEIGHT, `${barHeight}px`));
      deferLayoutWrite(STUDENT_IDENTITY_STACK_OFFSET, () => writeStyleVariable(style, STUDENT_IDENTITY_STACK_OFFSET, `${barHeight + noticeHeight}px`));
    };
    // Measured now, before the first paint, and again when the bar or its
    // notice changes size: in the frame after the observer reports it, never
    // inside its callback. On a phone the assignment screen is sized from this
    // offset, so written there it resized the screen while the other observers
    // were being delivered (a ResizeObserver loop error in Work View at 200%
    // text and when the phone turned: platform/layout/publishAfterResize.js).
    const stopObserving = observeThenPublish({ targets: [bar, noticeRef.current], publish: publishHeight });
    // Each screen draws its own bar, so opening an assignment unmounts one and
    // mounts the next in the same commit: removed only if no bar is back by
    // then, and a bar of the same height changes nothing.
    return () => {
      stopObserving();
      deferLayoutWrite(STUDENT_IDENTITY_STACK_OFFSET, () => writeStyleVariable(style, STUDENT_IDENTITY_STACK_OFFSET, null));
      deferLayoutWrite(STUDENT_IDENTITY_BAR_HEIGHT, () => writeStyleVariable(style, STUDENT_IDENTITY_BAR_HEIGHT, null));
    };
  }, [hasNotice]);

  // Layout that changes on a phone (wrapping, gaps, truncation) lives in the
  // stylesheet, where a media query can reach it; inline style would win.
  return (
    <>
      <aside
        ref={barRef}
        className="mm-identity-bar"
        aria-label={preview ? 'Teacher preview identity' : 'Signed-in student identity'}
        data-student-identity={preview ? 'preview' : 'authenticated'}
        style={{
          position: 'sticky', top: 0, zIndex: STUDENT_IDENTITY_Z_INDEX, boxSizing: 'border-box', width: '100%',
          minHeight: 38, padding: '7px clamp(10px, 3vw, 22px)', background: preview ? 'var(--mm-warning-bg)' : '#17365d',
          color: preview ? 'var(--mm-warning-text)' : '#fff', borderBottom: preview ? '1px solid #f9ab00' : '1px solid #0d2948',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          fontFamily: '"Segoe UI", sans-serif', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.25,
        }}
      >
        <div className="mm-identity-main" style={{ minWidth: 0, display: 'flex', alignItems: 'center' }}>
          <strong className="mm-identity-name" title={`${name}${context ? ` • ${context}` : ''}`} style={{ minWidth: 0, fontSize: 'calc(15 * var(--mm-px))' }}>
            {name}{context ? ` • ${context}` : ''}
          </strong>
          {/* The star is drawn: ⭐ was a box on devices without an emoji font
              (PQ-030). On a phone the words "Class Points" are visually hidden,
              not removed, so the chip still reads "120 Class Points". */}
          {!preview && Number.isFinite(classPointsBalance) && <span role="img" aria-label={`${classPointsBalance} Class Points`} className="mm-identity-points" style={{ flexShrink: 0, padding: '3px 8px', borderRadius: 999, background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800, whiteSpace: 'nowrap' }}><StarIcon /> {classPointsBalance}<span className="mm-identity-points-word"> Class Points</span></span>}
        </div>
        {!preview && onLogout && (
          <span className="mm-identity-logout" style={{ flexShrink: 0 }}>
            <span className="mm-identity-not-you">Not you? </span>
            <button
              ref={logoutRef}
              type="button"
              onClick={handleLogoutPress}
              aria-haspopup={logoutRisk ? 'dialog' : undefined}
              // A 44px-tall target (WCAG 2.5.5 / job H) whose negative
              // margin takes no more layout height than the bar's 24px line:
              // the bar stays 38px (PQ-021), and the target reaches 3px past
              // its padding at top and bottom.
              style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, minWidth: 44, margin: '-10px 0', padding: '0 4px', border: 0, background: 'transparent', color: '#fff', font: 'inherit', fontWeight: 900, textDecoration: 'underline', cursor: 'pointer', whiteSpace: 'nowrap', boxSizing: 'border-box' }}
            >
              Log Out
            </button>
          </span>
        )}
      </aside>
      {notice && (
        <div
          ref={noticeRef}
          className="mm-identity-notice"
          data-identity-notice
          style={{ position: 'sticky', top: `var(${STUDENT_IDENTITY_BAR_HEIGHT}, 38px)`, zIndex: STUDENT_IDENTITY_Z_INDEX - 1, boxSizing: 'border-box', width: '100%' }}
        >
          {notice}
        </div>
      )}
        {!preview && onLogout && confirmingLogout && logoutRisk && (
          // The shared Dialog (job F): focus starts on the safe action, Tab
          // stays inside, Escape means "Stay", and focus returns to Log Out.
          <Dialog
            role="alertdialog"
            onClose={stayLoggedIn}
            initialFocusRef={stayRef}
            aria-labelledby="mm-logout-risk-message"
            data-logout-confirm="open"
            // A popover under the pinned bar, outside it: the bar's own layout
            // (one line on a phone) is the stylesheet's, and this must not
            // change its measured height.
            style={{
              position: 'fixed', top: `calc(var(${STUDENT_IDENTITY_STACK_OFFSET}, 38px) + 6px)`, right: 'clamp(8px, 3vw, 22px)',
              zIndex: STUDENT_IDENTITY_Z_INDEX + 1,
              width: 'min(420px, calc(100vw - 16px))', boxSizing: 'border-box',
              padding: 14, borderRadius: 12, border: '1px solid var(--mm-warning-border, #f9ab00)',
              background: 'var(--mm-surface)', color: 'var(--mm-text)', boxShadow: '0 8px 24px rgba(0,0,0,0.22)',
              fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.4, textAlign: 'left',
            }}
          >
            <p id="mm-logout-risk-message" style={{ margin: '0 0 10px', fontWeight: 700 }}>
              {logoutRisk.message || LOGOUT_RISK_MESSAGE}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                ref={stayRef}
                type="button"
                onClick={stayLoggedIn}
                style={{ minHeight: MIN_TOUCH_TARGET_PX, padding: '10px 14px', borderRadius: 9, border: 0, background: 'var(--mm-info-text)', color: 'var(--mm-surface)', font: 'inherit', fontWeight: 900, cursor: 'pointer', flex: '1 1 auto' }}
              >
                Stay and let it send
              </button>
              <button
                type="button"
                onClick={confirmLogout}
                style={{ minHeight: MIN_TOUCH_TARGET_PX, padding: '10px 14px', borderRadius: 9, border: '2px solid var(--mm-border)', background: 'var(--mm-surface-control)', color: 'var(--mm-text)', font: 'inherit', fontWeight: 800, cursor: 'pointer', flex: '1 1 auto' }}
              >
                Log out anyway
              </button>
            </div>
          </Dialog>
        )}
    </>
  );
}
