# A late answer to an earlier sign-in changes nothing (lane: support records)

Box **d**, a fix with no switch. Nobody sees a new word or a new screen.

**What was wrong:** on a shared computer, a late answer to an earlier sign-in could put the person now on the page on an error screen or back on the sign-in screen, and they had to sign in again.

**What changes:** after each thing the sign-in waits for, it checks that the page is still that person's. If it is not, what came back is dropped.

**What does not:** what a sign-in asks, what the server answers, and what a person who is still there sees, errors included.

Held by `tests/platform/lateSignInAnswer.test.mjs` and, in a real browser, `npm run test:late-sign-in-answer-browser:emulator`. Both fail without the change.
