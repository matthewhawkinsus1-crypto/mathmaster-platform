import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import './uiKit.css';
import Dialog from './Dialog.jsx';
import { createToastTimer } from './toastTimer.js';

/*
 * Replaces window.alert / window.confirm across the app.
 *
 * Both natives block the whole tab, cannot be styled, cannot be read by a
 * screen reader in context, and on a Chromebook kiosk they render as a jarring
 * browser chrome dialog that looks nothing like the app. Worse, window.confirm
 * inside an async handler freezes the UI mid-save.
 *
 * `showToast` is fire-and-forget feedback. `confirm` returns a promise so the
 * old `if (!window.confirm(...)) return;` guard becomes
 * `if (!(await confirm({...}))) return;` with no other restructuring.
 */

const ToastContext = createContext(null);

// Info is long enough to read twice (NAV-10). Every toast's clock also stops
// while it is hovered or holds focus (toastTimer.js).
const DEFAULT_DURATIONS = { error: 10000, warning: 10000, success: 5000, info: 10000 };

// A double-click on a button that asks for confirmation opens the dialog with
// its first press; its second press lands on the backdrop a moment later. That
// press is not a decision, so the backdrop cancels only after this long.
const CONFIRM_BACKDROP_GRACE_MS = 500;

let nextToastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const timersRef = useRef(new Map());
  const confirmButtonRef = useRef(null);
  const cancelButtonRef = useRef(null);
  const previouslyFocusedRef = useRef(null);
  const confirmOpenedAtRef = useRef(0);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    const timer = timersRef.current.get(id);
    if (timer) {
      timer.cancel();
      timersRef.current.delete(id);
    }
  }, []);

  const pauseToast = useCallback((id, reason) => timersRef.current.get(id)?.pause(reason), []);
  const resumeToast = useCallback((id, reason) => timersRef.current.get(id)?.resume(reason), []);

  const showToast = useCallback((options) => {
    const { tone = 'info', title = '', message = '', duration } = typeof options === 'string'
      ? { message: options }
      : (options || {});
    nextToastId += 1;
    const id = nextToastId;
    setToasts((current) => [...current, { id, tone, title, message }]);

    const ms = Number.isFinite(Number(duration)) ? Number(duration) : (DEFAULT_DURATIONS[tone] ?? 5000);
    if (ms > 0) {
      const timer = createToastTimer({
        ms,
        onExpire: () => {
          setToasts((current) => current.filter((toast) => toast.id !== id));
          timersRef.current.delete(id);
        },
      });
      timersRef.current.set(id, timer);
    }
    return id;
  }, []);

  // Capture the ref value at effect setup so cleanup cannot read a different
  // Map than the one whose timers it is clearing.
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => timer.cancel());
      timers.clear();
    };
  }, []);

  const confirm = useCallback((options = {}) => new Promise((resolve) => {
    previouslyFocusedRef.current = document.activeElement;
    confirmOpenedAtRef.current = Date.now();
    setConfirmState({
      title: options.title || 'Are you sure?',
      message: options.message || '',
      confirmLabel: options.confirmLabel || 'Continue',
      cancelLabel: options.cancelLabel || 'Cancel',
      tone: options.tone || 'primary',
      resolve,
    });
  }), []);

  const closeConfirm = useCallback((result) => {
    setConfirmState((current) => {
      current?.resolve?.(result);
      return null;
    });
    // Return focus to whatever opened the dialog, so keyboard users are not
    // dumped back at the top of the document.
    const previous = previouslyFocusedRef.current;
    if (previous && typeof previous.focus === 'function') {
      window.requestAnimationFrame(() => previous.focus());
    }
  }, []);

  // A sign-in ended (app/shell/AppShell.jsx): its messages are not for whoever is at
  // the page next, and its open question is not theirs to answer. It is cancelled.
  const clearMessages = useCallback(() => {
    timersRef.current.forEach((timer) => timer.cancel());
    timersRef.current.clear();
    setToasts([]);
    setConfirmState((current) => {
      current?.resolve?.(false);
      return null;
    });
  }, []);

  const value = useMemo(() => ({
    showToast,
    dismissToast,
    clearMessages,
    confirm,
    toastSuccess: (title, message) => showToast({ tone: 'success', title, message }),
    toastError: (title, message) => showToast({ tone: 'error', title, message }),
    toastInfo: (title, message) => showToast({ tone: 'info', title, message }),
    toastWarning: (title, message) => showToast({ tone: 'warning', title, message }),
  }), [showToast, dismissToast, clearMessages, confirm]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Two regions: errors interrupt, everything else waits for a pause. */}
      <div className="mm-toast-viewport">
        <div aria-live="assertive" aria-atomic="false" style={{ display: 'contents' }}>
          {toasts.filter((toast) => toast.tone === 'error').map((toast) => (
            <ToastRow key={toast.id} toast={toast} onDismiss={dismissToast} onPause={pauseToast} onResume={resumeToast} />
          ))}
        </div>
        <div aria-live="polite" aria-atomic="false" style={{ display: 'contents' }}>
          {toasts.filter((toast) => toast.tone !== 'error').map((toast) => (
            <ToastRow key={toast.id} toast={toast} onDismiss={dismissToast} onPause={pauseToast} onResume={resumeToast} />
          ))}
        </div>
      </div>

      {confirmState && (
        // Above Work View (2147483000) and its phone keypad (2147483400). At
        // 19000, "Reset this question?" opened behind an enlarged question:
        // Reset looked like it did nothing, and the hidden dialog still held
        // the answer (live QA, Algebra I DOL #2).
        <div
          role="presentation"
          onMouseDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (Date.now() - confirmOpenedAtRef.current < CONFIRM_BACKDROP_GRACE_MS) return;
            closeConfirm(false);
          }}
          style={{
            position: 'fixed', inset: 0, zIndex: 2147483500, background: 'rgba(32,33,36,0.72)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
          }}
        >
          {/* Opens on Cancel, the least destructive choice: Enter on a
              "Reset this question?" must not reset it. Escape cancels. */}
          <Dialog
            role="alertdialog"
            onClose={() => closeConfirm(false)}
            initialFocusRef={cancelButtonRef}
            aria-labelledby="mm-confirm-title"
            aria-describedby={confirmState.message ? 'mm-confirm-message' : undefined}
            style={{
              width: '100%', maxWidth: '460px', background: 'var(--mm-surface)',
              borderRadius: 'var(--mm-radius-lg)', boxShadow: 'var(--mm-shadow-lg)',
              padding: '26px 28px', textAlign: 'left',
            }}
          >
            <h2 id="mm-confirm-title" style={{ margin: 0, fontSize: 'calc(19 * var(--mm-px))', color: 'var(--mm-ink)' }}>
              {confirmState.title}
            </h2>
            {confirmState.message && (
              <p id="mm-confirm-message" style={{ margin: '10px 0 0', color: 'var(--mm-ink-muted)', lineHeight: 1.55, whiteSpace: 'pre-line' }}>
                {confirmState.message}
              </p>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px', flexWrap: 'wrap' }}>
              <button type="button" ref={cancelButtonRef} className="mm-btn mm-btn--neutral" onClick={() => closeConfirm(false)}>
                {confirmState.cancelLabel}
              </button>
              <button
                type="button"
                ref={confirmButtonRef}
                className={`mm-btn ${confirmState.tone === 'danger' ? 'mm-btn--danger' : 'mm-btn--primary'}`}
                onClick={() => closeConfirm(true)}
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </Dialog>
        </div>
      )}
    </ToastContext.Provider>
  );
}

function ToastRow({ toast, onDismiss, onPause = null, onResume = null }) {
  // A pointer resting on the toast, or focus inside it, holds it open.
  return (
    <div
      className="mm-toast"
      data-tone={toast.tone}
      // A mouse resting on it, not a tap: on a touch screen "hover" would
      // hold the toast until the next tap somewhere else.
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') onPause?.(toast.id, 'hover'); }}
      onPointerLeave={(event) => { if (event.pointerType === 'mouse') onResume?.(toast.id, 'hover'); }}
      onFocus={() => onPause?.(toast.id, 'focus')}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return;
        onResume?.(toast.id, 'focus');
      }}
    >
      <div className="mm-toast__body">
        {toast.title && <p className="mm-toast__title">{toast.title}</p>}
        {toast.message && <p className="mm-toast__message">{toast.message}</p>}
      </div>
      <button type="button" className="mm-toast__close" onClick={() => onDismiss(toast.id)} aria-label="Dismiss notification">
        &times;
      </button>
    </div>
  );
}

/**
 * Falls back to a no-op-ish shim rather than throwing when a component renders
 * outside the provider. A missing toast must never blank the screen — the
 * worst case is feedback routed back to the native dialog.
 */
export function useToast() {
  const context = useContext(ToastContext);
  if (context) return context;
  return {
    showToast: ({ title, message } = {}) => window.alert([title, message].filter(Boolean).join('\n\n')),
    dismissToast: () => {},
    confirm: ({ title, message } = {}) => Promise.resolve(window.confirm([title, message].filter(Boolean).join('\n\n'))),
    toastSuccess: (title, message) => window.alert([title, message].filter(Boolean).join('\n\n')),
    toastError: (title, message) => window.alert([title, message].filter(Boolean).join('\n\n')),
    toastInfo: (title, message) => window.alert([title, message].filter(Boolean).join('\n\n')),
    toastWarning: (title, message) => window.alert([title, message].filter(Boolean).join('\n\n')),
  };
}
