# Sign-in says what happened and what to try

Box **d**: a fix. When the Google window did not open, or was blocked, the sign-in page showed the SDK's own message, "Firebase: Error (auth/...)". It now says what happened and what to try, and the code goes to the browser's log. An error the page already had words for, and any message that is more than a bare code, reads as before.

The owner approved these words on 27 December 2026 (Q591, `docs/commercial/owner-decisions.md`).

Held by `tests/platform/authErrorText.test.mjs`.
