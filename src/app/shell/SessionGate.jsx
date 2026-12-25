/*
 * WHAT THE APP SHOWS UNTIL AN ACCOUNT HAS LOADED.
 *
 * Moved out of App.jsx unchanged (the App shell split, student push G). App
 * renders this whenever the screen does not belong to the account signed in
 * now — signed out, a sign-in being linked, an account still loading, or one
 * that could not load — so not one frame of a previous account's screens
 * shows. While this is up, the address the page opened at waits
 * (app/routes/urlArrival.js) and opens once the account has loaded.
 */
import { useEffect, useState } from 'react';
import LoginScreen from '../../LoginScreen.jsx';
import { studentErrorSentence } from '../../platform/student/studentErrorWords.js';

// The error itself comes in, never shown as it is: a Firestore refusal read
// "Missing or insufficient permissions." here (pass 3, wave 7). A sentence
// MathMaster wrote for the person ("Ask your teacher to add you to the
// roster.") is kept; App logs the technical text for support.
const ACCOUNT_LOAD_FALLBACK = 'Something went wrong while loading your account. Try again, or return to sign in.';

// An account that is still loading after this long is said to be slow, with what to do: the reads behind it have no
// time limit, so with the Wi-Fi down the one line stayed for good.
const SLOW_MS = 12_000;
const wide = { minHeight: 44, marginTop: 16, padding: '10px 16px', borderRadius: '7px', fontWeight: 900 };
const reload = () => window.location.reload();

function StillLoading({ children }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--mm-primary-text)', background: 'var(--mm-surface-sunken)' }}>
      {slow ? (
        <div role="status" style={{ padding: 24, textAlign: 'center' }}>
          <p style={{ margin: 0 }}>MathMaster is still loading. Check the Wi-Fi. If this stays, reload the page.</p>
          <button type="button" onClick={reload} style={{ ...wide, border: '1px solid var(--mm-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)' }}>Reload</button>
        </div>
      ) : children}
    </div>
  );
}

export default function SessionGate({ authStatus, hydrationError, hydrating, launchAssignment, onSignOut }) {
  if (authStatus === 'signedOut' || authStatus === 'linking') return <LoginScreen launchAssignment={launchAssignment} />;
  if (hydrationError) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '24px', background: 'var(--mm-surface-sunken)' }}>
        <section style={{ width: 'min(560px, 100%)', padding: '24px', borderRadius: '12px', border: '1px solid var(--mm-error-border-soft)', background: 'var(--mm-surface)', textAlign: 'center' }}>
          {/* Its own size and line height: the page's are a banner's, one line high (index.css). */}
          <h1 style={{ margin: '0 0 12px', fontSize: 'calc(24 * var(--mm-px))', lineHeight: 1.25, letterSpacing: 'normal', color: 'var(--mm-error-text)' }}>MathMaster could not load your account</h1>
          <p style={{ color: 'var(--mm-text-muted)' }}>{studentErrorSentence(hydrationError, ACCOUNT_LOAD_FALLBACK)}</p>
          {/* Signing out needs the connection that may be what is missing, so asking again comes first. */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 12px' }}>
            <button type="button" onClick={reload} style={{ ...wide, border: 0, background: '#174ea6', color: '#fff' }}>Try again</button>
            <button type="button" onClick={onSignOut} style={{ ...wide, border: '1px solid var(--mm-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)' }}>Return to sign in</button>
          </div>
        </section>
      </main>
    );
  }
  return <StillLoading key={hydrating ? 'loading' : 'finishing'}>{hydrating ? 'Loading your MathMaster workspace…' : 'Finishing sign in…'}</StillLoading>;
}
