# Continue with Google says why it did not work (lane: district R3 and R4)

Box **d**, a fix with no switch.

**What was wrong:** when the browser refused Google's window, the site sent the whole page to Google, which never signs anyone in here, and the person came back to the sign-in screen with no message. An old two-hour Classroom mark, and an account switched off while it signed in, ended the same way.

**What changes:** the page is never sent to Google. Each of the three either works or says why. One new sentence, for the owner to approve.

**What does not:** a sign-in whose window opens, a student's ID and PIN, a teacher's email and password, and what the server is asked.

Held by `tests/platform/googleSignIn.test.mjs`, `tests/platform/lateSignInAnswer.test.mjs` and, in a real browser, `npm run test:google-sign-in-browser:emulator`. All three fail without the change. Why, and what a later step would need: `docs/plans/2026-12-28-google-sign-in-by-redirect.md`.
