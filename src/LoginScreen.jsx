import { useEffect, useRef, useState } from 'react';
import './LoginScreen.css';
import { useAuth } from './auth/AuthProvider';
import { isPinRequired, isSetupRequired, readLoginHints, readRememberDevice, sendTeacherPasswordReset } from './auth/authService';
import { exitTicketInSentence } from './platform/student/studentWords.js';

const GoogleMark = () => (
  <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.2-.4-4.7H24v8.9h11.8c-.5 2.8-2 5.1-4.4 6.7v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.4z" />
    <path fill="#34A853" d="M24 46c6 0 11-2 14.5-5.4l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.6-3.9-12.3-9.1H4.3v5.7C7.8 41 15.3 46 24 46z" />
    <path fill="#FBBC05" d="M11.7 28.1c-.4-1.3-.7-2.7-.7-4.1s.3-2.8.7-4.1v-5.7H4.3C2.8 17.2 2 20.5 2 24s.8 6.8 2.3 9.8l7.4-5.7z" />
    <path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 30 2 24 2 15.3 2 7.8 7 4.3 14.2l7.4 5.7c1.7-5.2 6.6-9.1 12.3-9.1z" />
  </svg>
);

const BRAND_POINTS = [
  `One sign-in for assignments, practice, ${exitTicketInSentence}s and your scratchpad work`,
  'Your work follows you from a Chromebook to a phone and back',
  'Teachers get the roster, grades and Google Classroom sync in one place',
];

const PINS_DIFFER = 'The two PINs do not match. Type the same one twice.';
const SIGNED_OUT = 'You were signed out. Sign in again to carry on.';
// What was pressed last. This screen is taken down while an account is checked, and a teacher whose email is not
// added yet comes back to it: without this it took them for a student.
let chosenRole = '';

/**
 * The single entry point into MathMaster.
 *
 * Two audiences with different constraints share this screen. Students are on
 * shared hardware, often typing on a phone, and need to get in within a couple
 * of seconds; teachers need an account that is genuinely theirs. So the screen
 * offers Google for both, and falls back to a student ID + PIN for students
 * without a school Google account and to email + password for teachers.
 */
export default function LoginScreen({ launchAssignment }) {
  const auth = useAuth();
  const hints = useRef(readLoginHints()).current;

  const [role, setRole] = useState((chosenRole || hints.role) === 'teacher' ? 'teacher' : 'student');
  const [remember, setRemember] = useState(() => readRememberDevice());

  const [studentId, setStudentId] = useState(hints.studentId || '');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [classCode, setClassCode] = useState('');
  const [setupMode, setSetupMode] = useState(false);
  const [revealPasscode, setRevealPasscode] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [notice, setNotice] = useState(() => (auth.endedByItself ? SIGNED_OUT : null));
  const [localError, setLocalError] = useState(null);

  const linking = auth.status === 'linking';
  const [linkStudentId, setLinkStudentId] = useState('');
  const [linkClassCode, setLinkClassCode] = useState('');
  // Shown once the server says this student has a PIN.
  const [linkAsksPin, setLinkAsksPin] = useState(false);
  const [linkPasscode, setLinkPasscode] = useState('');
  const linkPinRef = useRef(null);

  const classCodeRef = useRef(null);
  const errorMessage = localError || auth.error;

  // A FAILED SIGN-IN IS ON THE SCREEN (WCAG 3.3.1). At 200% zoom, or on a phone
  // held sideways, the message is drawn above the form the person is in, off the
  // top of the window, and nothing they can see changes. `attempts` counts the
  // tries, so the same message twice is shown twice.
  const alertRef = useRef(null);
  const [attempts, setAttempts] = useState(0);
  useEffect(() => {
    if (errorMessage) alertRef.current?.scrollIntoView({ block: 'nearest' });
  }, [errorMessage, attempts]);

  // The class-code field appears mid-flow, so move focus to it rather than
  // leaving the student to hunt for what changed.
  useEffect(() => {
    if (setupMode) classCodeRef.current?.focus();
  }, [setupMode]);

  useEffect(() => {
    if (linkAsksPin) linkPinRef.current?.focus();
  }, [linkAsksPin]);

  // A teacher's two ways in replace each other, and the button pressed goes with
  // the one it was in: the keyboard goes on to the way chosen (WCAG 2.4.3).
  const emailRef = useRef(null);
  const passwordWayRef = useRef(null);
  const switchedWayRef = useRef(false);
  const chooseWay = (withPassword) => { resetMessages(); switchedWayRef.current = true; setShowPasswordForm(withPassword); };
  useEffect(() => {
    if (!switchedWayRef.current) return;
    switchedWayRef.current = false;
    (showPasswordForm ? emailRef : passwordWayRef).current?.focus();
  }, [showPasswordForm]);

  const switchRole = (nextRole) => {
    chosenRole = nextRole;
    setRole(nextRole);
    setLocalError(null);
    setNotice(null);
    auth.clearError();
  };

  const resetMessages = () => {
    setAttempts((count) => count + 1);
    setLocalError(null);
    setNotice(null);
    auth.clearError();
  };

  const handleGoogle = async () => {
    resetMessages();
    await auth.signInWithGoogle({ remember }).catch(() => {});
  };

  const handleStudentSubmit = async (event) => {
    event.preventDefault();
    resetMessages();

    if (setupMode && passcode !== confirmPasscode) {
      setLocalError(PINS_DIFFER);
      return;
    }

    try {
      await auth.signInWithStudentId({
        studentId,
        passcode,
        classCode: setupMode ? classCode : undefined,
        remember,
      });
    } catch (error) {
      if (isSetupRequired(error)) {
        // Not a failure the student caused — reveal setup and keep their input.
        setSetupMode(true);
        setConfirmPasscode('');
        auth.clearError();
        setNotice(
          error.message
            || 'First time here, or was your PIN reset? Enter the code from your teacher and choose a PIN.',
        );
      }
    }
  };

  const handleTeacherSubmit = async (event) => {
    event.preventDefault();
    resetMessages();
    await auth.signInWithPassword({ email, password, remember }).catch(() => {});
  };

  const handleResetPassword = async () => {
    resetMessages();
    if (!email.trim()) {
      setLocalError('Enter your email address first, then choose Reset password.');
      return;
    }
    try {
      await sendTeacherPasswordReset(email);
      setNotice(`If ${email.trim()} has an account, a password reset email is on its way.`);
    } catch {
      // Deliberately the same message either way: whether an address has an
      // account is not something an unauthenticated visitor should learn.
      setNotice(`If ${email.trim()} has an account, a password reset email is on its way.`);
    }
  };

  const handleLinkSubmit = async (event) => {
    event.preventDefault();
    resetMessages();
    try {
      await auth.linkAccount({ studentId: linkStudentId, classCode: linkClassCode, passcode: linkAsksPin ? linkPasscode : '' });
    } catch (error) {
      if (!isPinRequired(error)) return;
      if (!linkAsksPin) {
        // Nothing the student did wrong: the box appears, with why.
        setLinkAsksPin(true);
        auth.clearError();
        setNotice('This student ID has a PIN. Type your PIN too, and your Google account is connected.');
      }
      setLinkPasscode('');
    }
  };

  const rememberToggle = (
    <label className="mm-login__remember">
      <input
        type="checkbox"
        checked={remember}
        onChange={(event) => setRemember(event.target.checked)}
      />
      <span>
        <strong>Keep me signed in on this device</strong>
        Leave this off on a shared or school computer.
      </span>
    </label>
  );

  const renderStudentForm = () => (
    <>
      <button type="button" className="mm-login__google" onClick={handleGoogle} disabled={auth.busy}>
        <GoogleMark />
        Continue with Google
      </button>
      <p className="mm-login__help" style={{ marginTop: '9px' }}>Fastest option if your school gave you a Google account.</p>

      <div className="mm-login__divider">or use your student ID</div>

      <form onSubmit={handleStudentSubmit} noValidate>
        <label className="mm-login__field">
          <span className="mm-login__label">Student ID</span>
          <input
            className="mm-login__input"
            type="text"
            name="studentId"
            value={studentId}
            onChange={(event) => setStudentId(event.target.value)}
            placeholder="e.g. S1042"
            autoComplete="username"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck="false"
            enterKeyHint="next"
            required
          />
        </label>

        {setupMode && (
          <label className="mm-login__field">
            <span className="mm-login__label">Code from your teacher</span>
            <input
              ref={classCodeRef}
              className="mm-login__input"
              type="text"
              name="classCode"
              value={classCode}
              onChange={(event) => setClassCode(event.target.value.toUpperCase())}
              placeholder="e.g. K7M4QP"
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck="false"
              enterKeyHint="next"
              required
            />
            <p className="mm-login__help">It is on your slip, or your teacher shows it in class. You only need it once.</p>
          </label>
        )}

        <label className="mm-login__field">
          <span className="mm-login__label">{setupMode ? 'Choose a PIN' : 'PIN'}</span>
          <span className="mm-login__input-wrap">
            <input
              className="mm-login__input mm-login__pin"
              type={revealPasscode ? 'text' : 'password'}
              aria-label={setupMode ? 'Choose a PIN' : 'PIN'}
              name="passcode"
              value={passcode}
              onChange={(event) => setPasscode(event.target.value.replace(/\D/g, '').slice(0, 8))}
              placeholder="••••"
              inputMode="numeric"
              pattern="\d{4,8}"
              autoComplete={setupMode ? 'new-password' : 'current-password'}
              enterKeyHint={setupMode ? 'next' : 'go'}
              required
            />
            <button
              type="button"
              className="mm-login__reveal"
              onClick={() => setRevealPasscode((current) => !current)}
              aria-pressed={revealPasscode}
            >
              {revealPasscode ? 'Hide' : 'Show'}
            </button>
          </span>
          {setupMode && <p className="mm-login__help">4 to 8 digits. Avoid 1234 or four of the same digit.</p>}
        </label>

        {setupMode && (
          <label className="mm-login__field">
            <span className="mm-login__label">Type your PIN again</span>
            <input
              className="mm-login__input mm-login__pin"
              type={revealPasscode ? 'text' : 'password'}
              name="confirmPasscode"
              // The box that is wrong says so, and says why (WCAG 3.3.1, 1.3.1).
              aria-invalid={localError === PINS_DIFFER || undefined}
              aria-describedby={localError === PINS_DIFFER ? 'mm-login-error' : undefined}
              value={confirmPasscode}
              onChange={(event) => setConfirmPasscode(event.target.value.replace(/\D/g, '').slice(0, 8))}
              placeholder="••••"
              inputMode="numeric"
              autoComplete="new-password"
              enterKeyHint="go"
              required
            />
          </label>
        )}

        {rememberToggle}

        <button type="submit" className="mm-login__submit" disabled={auth.busy}>
          {auth.busy ? 'Signing in…' : setupMode ? 'Set my PIN and sign in' : 'Sign in'}
        </button>
      </form>

      <div className="mm-login__footer-actions">
        {!setupMode ? (
          <button type="button" className="mm-login__link" onClick={() => { resetMessages(); setSetupMode(true); }}>
            First time here?
          </button>
        ) : (
          <button
            type="button"
            className="mm-login__link"
            onClick={() => { resetMessages(); setSetupMode(false); setConfirmPasscode(''); setClassCode(''); }}
          >
            I already have a PIN
          </button>
        )}
        <span className="mm-login__help">Forgot your PIN? Ask your teacher to reset it.</span>
      </div>
    </>
  );

  const renderTeacherForm = () => (
    <>
      <button type="button" className="mm-login__google" onClick={handleGoogle} disabled={auth.busy}>
        <GoogleMark />
        Continue with Google
      </button>
      <p className="mm-login__help" style={{ marginTop: '10px' }}>
        Use the same Google account you connect to Google Classroom.
      </p>

      {!showPasswordForm ? (
        <div className="mm-login__footer-actions">
          <button ref={passwordWayRef} type="button" className="mm-login__link" onClick={() => chooseWay(true)}>
            Use email and password instead
          </button>
        </div>
      ) : (
        <>
          <div className="mm-login__divider">or</div>
          <form onSubmit={handleTeacherSubmit} noValidate>
            <label className="mm-login__field">
              <span className="mm-login__label">Email</span>
              <input
                ref={emailRef}
                className="mm-login__input"
                type="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@school.org"
                autoComplete="username"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck="false"
                enterKeyHint="next"
                required
              />
            </label>

            <label className="mm-login__field">
              <span className="mm-login__label">Password</span>
              <input
                className="mm-login__input"
                type="password"
                name="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                enterKeyHint="go"
                required
              />
            </label>

            {rememberToggle}

            <button type="submit" className="mm-login__submit" disabled={auth.busy}>
              {auth.busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mm-login__footer-actions">
            <button type="button" className="mm-login__link" onClick={handleResetPassword}>
              Reset password
            </button>
            <button type="button" className="mm-login__link" onClick={() => chooseWay(false)}>
              Back to Google
            </button>
          </div>
        </>
      )}
    </>
  );

  /**
   * Shown when someone finishes a Google sign-in that we cannot match to a
   * roster entry. Rather than dead-ending them, we ask for the one thing that
   * proves which class they belong to.
   */
  const renderLinkForm = () => (
    <>
      <p className="mm-login__hint">
        You are signed in as <strong>{auth.linkRequest?.email || 'your Google account'}</strong>, but that account is
        not connected to a MathMaster student yet. Connect it once and you can use the Google button from now on.
      </p>

      <form onSubmit={handleLinkSubmit} noValidate>
        <label className="mm-login__field">
          <span className="mm-login__label">Student ID</span>
          <input
            className="mm-login__input"
            type="text"
            value={linkStudentId}
            onChange={(event) => { setLinkStudentId(event.target.value); setLinkAsksPin(false); setLinkPasscode(''); }}
            placeholder="e.g. S1042"
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck="false"
            enterKeyHint="next"
            required
          />
        </label>

        <label className="mm-login__field">
          <span className="mm-login__label">Code from your teacher</span>
          <input
            className="mm-login__input"
            type="text"
            value={linkClassCode}
            onChange={(event) => setLinkClassCode(event.target.value.toUpperCase())}
            placeholder="e.g. K7M4QP"
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck="false"
            enterKeyHint={linkAsksPin ? 'next' : 'go'}
          />
          <p className="mm-login__help">It is on your slip, or your teacher shows it in class. If your teacher gave you none, leave this empty.</p>
        </label>

        {linkAsksPin && (
          <label className="mm-login__field">
            <span className="mm-login__label">PIN</span>
            <input
              ref={linkPinRef}
              className="mm-login__input mm-login__pin"
              type="password"
              name="linkPasscode"
              value={linkPasscode}
              onChange={(event) => setLinkPasscode(event.target.value.replace(/\D/g, '').slice(0, 8))}
              placeholder="••••"
              inputMode="numeric"
              autoComplete="current-password"
              enterKeyHint="go"
              required
            />
            <p className="mm-login__help">The PIN you sign in with. Forgot it? Ask your teacher to reset it.</p>
          </label>
        )}

        <button type="submit" className="mm-login__submit" disabled={auth.busy}>
          {auth.busy ? 'Connecting…' : 'Connect my account'}
        </button>
      </form>

      <div className="mm-login__footer-actions">
        <button type="button" className="mm-login__link" onClick={() => auth.signOut()}>
          Sign in as someone else
        </button>
      </div>
    </>
  );

  /** The same moment for a teacher: only an administrator can add an email, so there is nothing to fill in. */
  const renderTeacherNotAdded = () => (
    <>
      <p className="mm-login__hint">
        You are signed in as <strong>{auth.linkRequest?.email || 'your Google account'}</strong>, but that email does not
        have teacher access yet. Ask your school&apos;s MathMaster administrator to add it, then sign in again.
      </p>
      <button type="button" className="mm-login__submit" onClick={() => auth.signOut()}>
        Back to sign in
      </button>
    </>
  );

  return (
    <div className="mm-login">
      <aside className="mm-login__brand">
        <div className="mm-login__wordmark">
          <span className="mm-login__mark" aria-hidden="true">∑</span>
          MathMaster
        </div>
        <div>
          <h1 className="mm-login__headline">Sign in and pick up exactly where you left off.</h1>
          <p className="mm-login__subhead">
            {/* The page's one spelling of "(DOL)" (studentWords.js, D9). */}
            Algebra practice, tips, interactive graphing and daily {exitTicketInSentence}s (DOL) — on whatever
            device is in front of you.
          </p>
        </div>
        <ul className="mm-login__points">
          {BRAND_POINTS.map((point) => (
            <li key={point}>
              <span className="mm-login__tick" aria-hidden="true">✓</span>
              {point}
            </li>
          ))}
        </ul>
      </aside>

      <main className="mm-login__panel">
        <div className="mm-login__card">
          <div className="mm-login__compact-brand">
            <span className="mm-login__mark" aria-hidden="true">∑</span>
            MathMaster
          </div>

          <h2 className="mm-login__title">{!linking ? 'Welcome back' : role === 'student' ? 'Connect your account' : 'Your account is not added yet'}</h2>
          {!linking && <p className="mm-login__hint">Choose how you are signing in today.</p>}
          <div className="mm-login__roles" role="group" aria-label="Sign in as" style={linking ? { marginTop: 14 } : undefined}>
            <button
              type="button"
              className="mm-login__role"
              aria-pressed={role === 'student'}
              onClick={() => switchRole('student')}
            >
              I&apos;m a student
            </button>
            <button
              type="button"
              className="mm-login__role"
              aria-pressed={role === 'teacher'}
              onClick={() => switchRole('teacher')}
            >
              I&apos;m a teacher
            </button>
          </div>

          {launchAssignment && !linking && (
            <div className="mm-login__alert mm-login__alert--info">
              <span aria-hidden="true">📌</span>
              <span>
                From Google Classroom: <strong>{launchAssignment.title}</strong>
                {launchAssignment.dueAt && <> · due {new Date(launchAssignment.dueAt).toLocaleDateString()}</>}
                <br />
                Sign in and it opens automatically.
              </span>
            </div>
          )}

          {/* Assertive so a screen reader announces a failed attempt immediately. */}
          <div aria-live="assertive" aria-atomic="true">
            {errorMessage && (
              <div ref={alertRef} id="mm-login-error" className="mm-login__alert mm-login__alert--error" role="alert">
                <span aria-hidden="true">⚠️</span>
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          <div aria-live="polite" aria-atomic="true">
            {notice && !errorMessage && (
              <div className="mm-login__alert mm-login__alert--notice">
                <span aria-hidden="true">ℹ️</span>
                <span>{notice}</span>
              </div>
            )}
          </div>

          {role === 'student' ? (linking ? renderLinkForm() : renderStudentForm()) : linking ? renderTeacherNotAdded() : renderTeacherForm()}
        </div>
      </main>
    </div>
  );
}
