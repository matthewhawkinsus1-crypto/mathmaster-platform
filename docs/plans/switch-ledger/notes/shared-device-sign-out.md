# What a shared device keeps after a sign-out (lane: support records)

Box **d**, a fix with no switch. Nobody sees a new word or a new screen.

**What was wrong:** when a student's session ended by anything but Log Out on that page, the next student to sign in there started in the first one's lesson, with their practice marks and their scratch page. The first student's practice scratch page was then gone.

**What changes:** each person signed in on a page has an App of their own (`AppShell.jsx`), so nothing App remembers passes to the next: they start at their own Home, and neither the address nor the Classroom link the page was opened at is theirs. Practice and practice scratch pages left behind are kept, on that page and in memory only, under the student's own id, and given back when that student signs in there again (`usePracticeKeptForReturn.js`). A message or a question still on the screen goes when its person's sign-in ends; the question counts as cancelled.

**What does not:** the same person coming back finds the page as they left it. Log Out still empties practice at once. A typed answer was already kept by student on the device. A teacher's Teacher Preview and anything else held only on the screen goes when somebody else signs in.

**Its limit:** closing or reloading the page loses practice scratch pages, as before. Past 24 MB of drawings on one page, the ones left longest ago go first; the marked answers all stay.

Held by `tests/platform/sharedDeviceSignOut.test.mjs` and, in a real browser, `npm run test:shared-device-sign-out-browser:emulator` (logged out in another tab; the visit ran out; another student signed in over them). Both fail without the change.

**Also:** messages are cleared as the next person comes in as well. A Recovery screen that has closed while Submit was waiting asks nothing more and turns nothing in; the saved answers are there when the student opens it again. Held by `tests/platform/recoverySubmitStopsWhenClosed.test.mjs`.
