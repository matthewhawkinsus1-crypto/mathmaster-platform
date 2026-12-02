import { useState } from 'react';

/*
 * A NOTICE ABOVE AN ASSIGNMENT THAT THE STUDENT CAN PUT AWAY (2026-12-02).
 *
 * "Late submission window" and "Closed — practice here earns no credit" were
 * two-line banners with a 20px heading, above the work on every question, and
 * nothing closed them: a student showed about a fifth of the screen taken by
 * one. Each is now one compact strip with a "Got it" button. Put away, it
 * stays away for this assignment on this device until the tab is closed
 * (sessionStorage; a browser that refuses storage just shows it again next
 * time). Nothing is lost with it: the same state is the badge beside the
 * assignment's title and its due-date lines, and on a phone the status chip.
 *
 * It keeps the banner's class, so the phone rules that hide every banner above
 * the work (App.css) still hide this one.
 */
const storageKey = (assignmentId, kind) => `mm:assignment-notice-hidden:${assignmentId}:${kind}`;
const readHidden = (assignmentId, kind) => {
  try {
    return window.sessionStorage.getItem(storageKey(assignmentId, kind)) === '1';
  } catch {
    return false;
  }
};

export const ASSIGNMENT_NOTICE_DISMISS_LABEL = 'Got it';

export default function AssignmentNotice({ assignmentId, kind, title, children, tone = 'late' }) {
  // Read again when the assignment or the kind of notice changes.
  const [state, setState] = useState(() => ({ key: storageKey(assignmentId, kind), hidden: readHidden(assignmentId, kind) }));
  const key = storageKey(assignmentId, kind);
  const hidden = state.key === key ? state.hidden : readHidden(assignmentId, kind);
  if (state.key !== key) setState({ key, hidden });
  if (hidden) return null;
  const hide = () => {
    try { window.sessionStorage.setItem(key, '1'); } catch { /* shown again next time */ }
    setState({ key, hidden: true });
  };
  const late = tone === 'late';
  return (
    <section
      className="mathmaster-assignment-banner"
      data-assignment-notice={kind}
      aria-label={title}
      style={{ marginBottom: '12px', padding: '8px 10px 8px 14px', borderRadius: '11px', background: late ? 'var(--mm-warning-soft)' : 'var(--mm-surface-control)', border: `1px solid ${late ? 'var(--mm-warning-border)' : 'var(--mm-border-strong)'}`, color: late ? 'var(--mm-warning-text)' : 'var(--mm-text)', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.4 }}
    >
      <span style={{ flex: '1 1 auto', minWidth: 0 }}><strong>{title}.</strong> {children}</span>
      <button
        type="button"
        data-assignment-notice-dismiss=""
        aria-label={`${ASSIGNMENT_NOTICE_DISMISS_LABEL}: hide "${title}"`}
        onClick={hide}
        style={{ flex: '0 0 auto', minHeight: 44, padding: '6px 14px', borderRadius: 999, border: '1px solid currentColor', background: 'var(--mm-surface)', color: 'inherit', fontWeight: 800, cursor: 'pointer' }}
      >
        {ASSIGNMENT_NOTICE_DISMISS_LABEL}
      </button>
    </section>
  );
}
