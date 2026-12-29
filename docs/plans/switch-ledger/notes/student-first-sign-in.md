# A student's first sign-in and who may set it up (lane: support records)

Box **d**, a fix with no switch, on the server and the screens together.

**What a student sees:** connecting a Google account, a student who has a PIN types it too, in a box that appears on the same page. A student whose teacher reset their PIN is signed out within the hour, and the sign-in screen says "You were signed out. Sign in again to carry on."

**What a teacher sees:** in Student Access, each student's row says when their PIN and their Google account were set. Reset PIN can be pressed for a student who has no PIN yet. Reset PIN and Unlink Google say that the student is signed out everywhere within the hour, and what else to press.

**What the administrator sees:** a line in the log for each PIN set, PIN reset, Google account linked and Google account unlinked.

**What does not change:** a student who already signs in, with a PIN or with Google, signs in as before. A class setting up with its class code does as before.

Held by `npm run test:student-first-sign-in:emulator` and, in a real browser, `npm run test:student-first-sign-in-browser:emulator`.
