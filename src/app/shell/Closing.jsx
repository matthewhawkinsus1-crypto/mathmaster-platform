/*
 * MATHMASTER IS GOING TO CLOSE, OR IS CLOSED: the notice, and the closed screen
 * (docs/plans/2026-12-28-maintenance-mode.md, section 5). When each shows is
 * decided in platform/maintenance/maintenanceWatch.js.
 *
 * The closed screen COVERS the work and removes nothing: the app stays mounted
 * under it, with what was typed. It is the browser's own modal <dialog>, which
 * lies over every other layer and lets nothing under it take a click, a key or
 * the focus. It offers no reload: a page that reloads while closed loses what
 * was not saved, and it opens again by itself.
 *
 * App.jsx loads it, and only while SHOW_MAINTENANCE is on. It speaks only to
 * somebody signed in.
 */
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions } from '../../firebase.js';
import { useModalDialog } from '../../ui/Dialog.jsx';
import { createMaintenanceWatch } from '../../platform/maintenance/maintenanceWatch.js';
import { recordClientDiagnostic } from '../../platform/runtime/clientDiagnostics.js';
import { MAINTENANCE_FLAG_PATH, PHASE, clockText } from '../../../functions/shared/maintenance.mjs';

const NOTHING = { show: 'nothing' };

function ClosedScreen({ state, nowMs }) {
  const dialogRef = useRef(null);
  const [before] = useState(() => document.activeElement);
  // Counted among the app's own dialogs, so that one open under it leaves the focus alone.
  // First, so that it has let go before the effect below gives the focus back.
  useModalDialog(dialogRef, { closeOnEscape: false, returnFocus: false });
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog?.showModal) return undefined;
    const open = () => { if (dialog.isConnected && !dialog.open) dialog.showModal(); };
    open();
    // Escape asks a modal dialog to close, and the browser may not take no for an answer: it opens again.
    const stay = (event) => event.preventDefault();
    // The app under it listens for keys on the whole page, and Tab can leave the focus on the page itself.
    const keep = (event) => {
      event.stopImmediatePropagation();
      // Refused here, Escape never closes the dialog, not even for the moment before it opens again; and no key types under it.
      if (event.key === 'Escape' || (!dialog.contains(event.target) && !event.ctrlKey && !event.metaKey && !event.altKey)) event.preventDefault();
    };
    dialog.addEventListener('cancel', stay);
    dialog.addEventListener('close', open);
    window.addEventListener('keydown', keep, true);
    window.addEventListener('keyup', keep, true);
    return () => {
      dialog.removeEventListener('close', open);
      window.removeEventListener('keydown', keep, true);
      window.removeEventListener('keyup', keep, true);
      if (dialog.open) dialog.close();
      if (before?.isConnected && before !== document.body) before.focus({ preventScroll: true });
    };
  }, [before]);
  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby="mm-closed-title"
      aria-describedby="mm-closed-text"
      data-maintenance="closed"
      style={{
        position: 'fixed', inset: 0, width: '100vw', height: '100dvh', maxWidth: 'none', maxHeight: 'none', margin: 0, padding: 24, border: 0, boxSizing: 'border-box',
        placeItems: 'center', overflow: 'auto', background: 'var(--mm-surface-sunken)', color: 'var(--mm-text)', display: 'grid',
      }}
    >
      <section style={{ width: 'min(560px, 100%)', boxSizing: 'border-box', padding: 24, borderRadius: 12, border: '1px solid var(--mm-border)', background: 'var(--mm-surface)', textAlign: 'center' }}>
        <h1 id="mm-closed-title" tabIndex={-1} style={{ margin: '0 0 12px', fontSize: 'calc(24 * var(--mm-px))', lineHeight: 1.25, letterSpacing: 'normal', outline: 'none', color: 'var(--mm-text-strong)' }}>MathMaster is closed for an update</h1>
        <div id="mm-closed-text" style={{ fontSize: 'calc(16 * var(--mm-px))', lineHeight: 1.5 }}>
          <p style={{ margin: '0 0 12px' }}>
            {state.overdue ? 'It is taking longer than planned.' : `It should be back by ${clockText(state.reopensAtMs, nowMs)}.`}
          </p>
          <p style={{ margin: 0 }}>Leave this page open. Your work is still here, under this message, and the page opens again by itself.</p>
        </div>
      </section>
    </dialog>
  );
}

const sentenceFor = ({ show, state, nowMs }) => {
  if (show === 'let-in') return `MathMaster is closed for everyone else${state.overdue ? '' : ` until ${clockText(state.reopensAtMs, nowMs)}`}. You are let in.`;
  const hours = `MathMaster closes for an update at ${clockText(state.closesAtMs, nowMs)}, and should be back by ${clockText(state.reopensAtMs, nowMs)}.`;
  return state.phase === PHASE.LAST_CALL
    ? `${hours} Submit or save your work now. No new Test or Live Challenge can start before then.`
    : `${hours} Submit or save your work before then.`;
};

function NoticeBar({ view, onHide }) {
  return (
    <div
      role="status"
      data-maintenance={view.show}
      style={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '4px 12px', padding: '6px 14px',
        background: 'var(--mm-warning-bg)', color: 'var(--mm-text-strong)', borderBottom: '1px solid var(--mm-border)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.4,
      }}
    >
      <span>{sentenceFor(view)}</span>
      <button
        type="button"
        aria-label="Hide this notice"
        onClick={onHide}
        style={{ minHeight: 44, padding: '6px 12px', border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-surface)', color: 'var(--mm-text)', fontSize: 'inherit', cursor: 'pointer' }}
      >
        Hide
      </button>
    </div>
  );
}

/** What the watch says to show. A hidden notice comes back when it says something new (the last 15 minutes, another time). */
function MaintenanceView({ view }) {
  const [hidden, setHidden] = useState(null);
  if (view.show === 'nothing') return null;
  if (view.show === 'closed') return <ClosedScreen state={view.state} nowMs={view.nowMs} />;
  const said = `${view.show} ${view.state.phase} ${view.state.closesAtMs} ${view.state.reopensAtMs}`;
  return hidden === said ? null : <NoticeBar view={view} onHide={() => setHidden(said)} />;
}

const askServer = () => httpsCallable(functions, 'maintenanceStatus')().then((result) => result.data);

function MaintenanceNotice() {
  const [uid, setUid] = useState(null);
  const [view, setView] = useState(NOTHING);
  useEffect(() => onAuthStateChanged(auth, (user) => setUid(user?.uid ?? null)), []);
  useEffect(() => {
    if (!uid) return undefined;
    const watch = createMaintenanceWatch({ ask: askServer, onView: setView });
    // A listener that fails ends without a word: nothing about a closing may stop the app.
    const unsubscribe = onSnapshot(doc(db, MAINTENANCE_FLAG_PATH), (snapshot) => watch.flagChanged(snapshot.data()), () => {});
    // A sleeping tab's timers stop: it looks at the time as soon as it is seen again.
    document.addEventListener('visibilitychange', watch.look);
    window.addEventListener('online', watch.look);
    return () => {
      watch.stop();
      unsubscribe();
      document.removeEventListener('visibilitychange', watch.look);
      window.removeEventListener('online', watch.look);
      setView(NOTHING);
    };
  }, [uid]);
  return <MaintenanceView view={view} />;
}

/*
 * A PAGE PART OF ITS OWN, above the app and not in it: nothing about a closing
 * may stop the app, and an error in here takes away only this.
 */
const place = document.createElement('div');
document.body.prepend(place);
createRoot(place, {
  onUncaughtError: (error) => recordClientDiagnostic({ kind: 'render-error', message: error?.message || String(error), source: 'maintenance' }),
}).render(<MaintenanceNotice />);
