/*
 * HOW FAR THE LAST FEW STARTS GOT, ON THIS DEVICE ONLY (classroom faults, CF2;
 * docs/plans/2026-12-18-five-classroom-faults.md, fault 3).
 *
 * A Chromebook powered off while a student was signed in sometimes will not
 * start MathMaster again until Chrome's site data is cleared. The start waits
 * on several things in turn (Firebase Auth reading the saved session, the
 * account's claims, the student's record from Firestore) with no time limit,
 * and nothing records which one never answered. This does: each stage the
 * start passes is written down with the milliseconds since the page began, so
 * a stuck start shows the last stage it reached.
 *
 * WHERE IT GOES. Only this browser's localStorage: `mm:startup-stages`
 * (STARTUP_STAGES_STORAGE_KEY) holds this start, `mm:startup-stages-before`
 * the start before it, so a start that stuck is still there when the next one
 * runs. Nothing here is sent anywhere. It is read on the device only:
 *   - "Copy details for your teacher" on an error panel adds both starts
 *     (clientDiagnostics.js formatClientDiagnostics), copied only when a
 *     person presses it;
 *   - DevTools > Application > Local Storage, or in the console
 *     `localStorage['mm:startup-stages-before']`.
 * Clearing the site's data (Chrome's Reset settings) also clears it, so read
 * it before that.
 *
 * WHAT IS KEPT. One line per start: its time (to the second), then each stage
 * with the milliseconds since the page began. A stage is one of the words the
 * call sites below pass, plus at most a role word ("student", "teacher") or
 * an error's code word ("unavailable", "auth/network-request-failed"):
 * lowercase letters, - and / only; a detail that is not such a word is kept
 * as "other". No account id, email, name, answer or message text. A line
 * stops growing at about 900 characters.
 *
 * THE STAGES, in the order a signed-in student's start passes them:
 *   page                  main.jsx ran
 *   auth:signed-in        Firebase Auth answered (or auth:signed-out)
 *   claims                the account's token was read
 *   role                  a teacher's role came back from the server
 *                         (role:needs-link: the server asks to link an account)
 *   session:<role>        the account is signed in
 *   session-failed:<code> signing the account in failed
 *   load                  App began loading the account's work
 *   record                the student's record came back from Firestore
 *   assignments           a teacher's assignments came back
 *   classes               a teacher's classes came back
 *   load-failed:<code>    loading it failed
 *   loaded                loading the account's work ended (after a failure too)
 * The words are short on purpose: every one is on the first load.
 *
 * It is on every first load, so it is only this recorder: about 50 gzip
 * bytes on the sign-in screen, under 100 on a home screen.
 *
 * Every write is in a try/catch: a storage that will not answer (the very
 * thing this is here to find) costs the start nothing.
 */

export const STARTUP_STAGES_STORAGE_KEY = 'mm:startup-stages';

let line = '';
export const markStartupStage = (stage, detail) => {
  if (line.length > 900) return;
  try {
    const storage = window.localStorage;
    if (!line) {
      storage.setItem(`${STARTUP_STAGES_STORAGE_KEY}-before`, storage.getItem(STARTUP_STAGES_STORAGE_KEY) || '');
      line = new Date().toISOString().slice(0, 19);
    }
    line += ` ${stage}${detail ? `:${/^[a-z][a-z/-]{0,39}$/.test(detail) ? detail : 'other'}` : ''} ${Math.round(performance.now())}ms`;
    storage.setItem(STARTUP_STAGES_STORAGE_KEY, line);
  } catch { }
};
