import React, { useEffect, useRef, useState } from 'react';
import Dialog from '../../../ui/Dialog.jsx';

/*
 * THE STUDENT'S LARGE TIMER (docs/plans/2026-12-16-restroom-pass-district-design.md, 2.3; build step 3). After
 * Approve, or an Emergency pass, the whole screen becomes the timer. It counts up from 0:00 (#775 20.4), worked out
 * from the approval time and the server's clock, so a Chromebook that slept shows the right time when it wakes.
 * Only the student sees it.
 *
 * The time is a role="timer" region, which assistive technology does not read out as it changes: the timer is never
 * announced each second. The screen is the platform's one modal dialog (src/ui/Dialog.jsx): focus starts on
 * "I'm back" and stays inside, and Escape does not close it (only "I'm back" ends the pass).
 */
const pad = (value) => String(value).padStart(2, '0');
export const elapsedText = (elapsedMs) => {
  const seconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours ? `${hours}:${pad(minutes)}:${pad(seconds % 60)}` : `${minutes}:${pad(seconds % 60)}`;
};

export default function RestroomPassTimer({ shown, startedAtMs, skewMs = 0, busy = false, onAct }) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const back = useRef(null);
  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const action = shown.actions.find((entry) => entry.id === 'back');
  return (
    <Dialog aria-labelledby="mm-restroom-pass-timer-title" initialFocusRef={back} closeOnEscape={false} data-restroom-pass={shown.state} data-restroom-pass-timer style={{
      position: 'fixed', inset: 0, zIndex: 1000, background: 'var(--mm-surface)', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 16, padding: '24px 16px', textAlign: 'center', overflowY: 'auto',
    }}>
      <p style={{ margin: 0, fontSize: 'calc(14 * var(--mm-px))', fontWeight: 900, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--mm-text-muted)' }}>Restroom pass</p>
      <h2 id="mm-restroom-pass-timer-title" style={{ margin: 0, fontSize: 'calc(32 * var(--mm-px))', color: 'var(--mm-text, #202124)' }}>{shown.title}</h2>
      <div role="timer" aria-live="off" data-restroom-pass-elapsed style={{ fontSize: 'clamp(calc(64 * var(--mm-px)), calc(18vw * var(--mm-text-scale, 1)), calc(140 * var(--mm-px)))', fontWeight: 900, fontVariantNumeric: 'tabular-nums', lineHeight: 1, color: 'var(--mm-primary-text)' }}>
        {elapsedText(nowMs + skewMs - startedAtMs)}
      </div>
      {shown.lines.slice(0, -1).map((line) => <p key={line} style={{ margin: 0, fontSize: 'calc(17 * var(--mm-px))', maxWidth: 560 }}>{line}</p>)}
      {action && (
        <button ref={back} type="button" data-restroom-pass-action="back" disabled={busy} onClick={() => onAct(action)} style={{
          minHeight: 64, minWidth: 'min(320px, 100%)', padding: '14px 28px', borderRadius: 14, border: '2px solid var(--mm-primary)',
          background: 'var(--mm-primary)', color: '#fff', fontSize: 'calc(22 * var(--mm-px))', fontWeight: 900, fontFamily: 'inherit', cursor: busy ? 'default' : 'pointer',
        }}>{action.label}</button>
      )}
      <p style={{ margin: 0, fontSize: 'calc(15 * var(--mm-px))' }}>{shown.lines[shown.lines.length - 1]}</p>
    </Dialog>
  );
}
