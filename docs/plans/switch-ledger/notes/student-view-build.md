# The student view build: why each hunk has its box

Lane `claude/lane-student-view-build`. The design check is
`docs/plans/2026-12-19-student-view-build-design-check.md` (sections 2 and 8);
the integrator's BUILD for slices 0 to 1c is in
`docs/handoffs/district-platform-lead.md` on `claude/district-platform-phase2`
("State, 19:35 UTC on 2026-12-19"). No server function is new or changed, and
the view writes no Firestore record of its own. With the switch on, a chrome
render error goes through `recordClientDiagnostic` to the existing
`reportClientCrashes` callable (`src/platform/runtime/crashReporter.js:47-50`),
which adds to the platform-wide crash count when crash reporting is on.

## The switch

`NEW_STUDENT_VIEW` (`src/platform/student/newStudentViewSwitch.js`), **false**
in every patch. `vite.config.js` defines `globalThis.__NEW_STUDENT_VIEW__` from
it; in node nothing defines it, so it reads undefined, which is off as well.
Turning it on is the owner's decision, asked by the integrator.

**What proves off changes nothing:** the whole build. Two exact builds
(`VITE_MATHMASTER_GIT_SHA=000000000000`,
`VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z`, the stamp
`npm run budget:exact` uses), `main` and the slice, made from two worktrees set
up alike, then `diff -r`: no difference in any file, the manifest included.
That holds only for the fold's one shape, which
`tests/platform/newStudentViewFold.test.mjs` holds.

## Slice 1a: every hunk is (b)

- **`src/app/student/studentShellViews.jsx`** (3 hunks): the import of
  `studentFrameSlot.js`; `return (` becoming `const today = (`; the folded
  return. Off, the expression folds to `today` and the import is dropped.
- **`src/app/student/next/studentFrameSlot.js`**,
  **`src/platform/student/nextView/studentViewPreference.js`**: new files,
  reached only from the folded return. Off, nothing calls them and the build
  leaves them out.
- **`src/app/student/next/StudentFrameChrome.js`**: a later file, fetched only
  by the slot's folded `lazy()`. Off, it is not emitted.
- **`src/platform/student/newStudentViewSwitch.js`**: the switch, false.

Three things made the off build differ from `main`'s while slice 1a was
written, and each is now held by the fold test: an unfolded `lazy()` (the
chrome's file emitted and named in App's preload list); a static import of a
module with side effects of its own (`clientDiagnostics.js`: App gained an
`import "./clientDiagnostics-…js"`); and an unfolded `import()` of it (the
JavaScript was identical, but the manifest listed it among App's dynamic
imports).

## Slice 1b: every hunk is (b)

- **`src/platform/student/nextView/studentFramePlaces.js`**,
  **`studentFrameLayout.js`**, **`studentFrameSupport.js`**: new files read
  only by the new view's later files (the chrome behind the slot's folded
  `lazy()`). Nothing today's first load imports them
  (`tests/platform/newStudentViewFrameModels.test.mjs`, its last test, holds
  that the shell, the slot and App never name them). Off, they are not
  emitted.
- **`src/app/student/next/StudentFrameParts.jsx`**: a new later file, the
  frame's drawn parts. Only `StudentFrameChrome.js` imports it, and that is
  fetched by the slot's folded `lazy()`. Off, it is not emitted.
- **`src/components/student/next/studentNext.css`**: the frame's stylesheet,
  a new later file imported only by the chrome. Off, it is not emitted; on,
  every rule is an `sv-` class or sits under `html[data-student-view='new']`,
  so today's view is not touched by it
  (`tests/platform/newStudentViewFrameStyles.test.mjs`).
- **`src/platform/student/nextView/studentFrameLevel.js`**: a new later
  file, where the student is as a `navigationModel.js` level, from App's own
  state. Only the chrome imports it. Off, it is not emitted.
- **`src/app/student/studentShellViews.jsx`**: the fold gains its one prop,
  `frame`, built inside the folded branch. Off, the expression folds to
  `today` and the object goes with it.
- **`src/App.jsx`** (added to 1b by the lead's ruling A, with V2): one
  statement, `if (globalThis.__NEW_STUDENT_VIEW__)
  renderStudentIdentityShell.routes = { … }`, straight after the shell is
  made. Off, the build drops it whole: the off build is `main`'s by `diff -r`
  of two exact builds. **V1 is not to be retried**: a folded trailing
  argument to `createStudentShellViews`
  (`globalThis.__NEW_STUDENT_VIEW__ ? { … } : undefined`) leaves `,void 0)`
  in App's chunk, and every hash after it moves.
- **`studentFrameSlot.js`**, **`StudentFrameChrome.js`**,
  **`StudentFrameParts.jsx`**, **`studentNext.css`**: changed in 1b; each is
  still reached only through the folds above, and off none is emitted.
- **`studentShellViews.jsx`'s second import**, `studentPathFor` from
  `../routes/appUrl.js`: read only inside the folded return, as
  `frame.pathFor`. Off, the build drops it (`diff -r` of two exact builds).
  It is there so that the frame's own files import nothing from `appUrl.js`:
  when the chrome's parts imported it, the build split `appUrl` into a file
  of its own and named it in the entry's preload list, so with the switch on
  every page's first load grew, sign-in's included
  (`newStudentViewFrameModels.test.mjs` holds it). With the switch on, the
  sign-in page is still 173 gzip bytes larger: 1a's boundary fetches
  `clientDiagnostics.js` by `import()`, which makes the build add that
  module's namespace object. The integrator lead kept that cost (19:04 UTC),
  because the device record of a chrome that fails to download depends on it.
- **The phone's bottom bar at large text (SV-1b, the builder audit's C1, the
  integrator's ruling of 20 December).** The bar was a fixed 64px while its
  labels grew with the browser's text size, so from 125% they left the bar
  and at 200% on a 360 phone they overlapped. The bar now has a minimum
  height, not a fixed one; it wraps its places onto a second row, and a place
  is never narrower than its label. The chrome measures the bar (a
  ResizeObserver) and writes `--sv-bar-height`, which the page's bottom
  padding and scroll padding read. Both hunks stay in box (b): they are in
  the chrome and its stylesheet, which are not emitted while the switch is
  off. The off build is still `main` `e281c2f33`'s by `diff -r`.
  Held by `newStudentViewFrameStyles.test.mjs` test 7, and measured in a
  browser by `tests/browser/newStudentViewBarText.mjs`.
- **A running secure Test takes the frame away (SV-1b-secure-test, the
  Chromebook review's finding 24).** One condition in `StudentFrameChrome.js`,
  which is not emitted while the switch is off: box (b). The off build is
  `main` `4d3a1e29f`'s by `diff -r`. The rest of the slice is tests: a browser
  driver (`tests/browser/newStudentViewSecureTest.mjs`), the harness it starts,
  and an open Test for the harness's Test Cycle card.
- **No navigation over a practice test in progress (today's view, Q189).**
  Box (a), the owner's yes on 22 December: one condition around
  `StudentGlobalNav` in App.jsx's Tests & Exams. A student in a SAT, ACT,
  TSIA2 or ASVAB practice test no longer sees Home, Assignments, Grades, My
  Rewards, My Math Path and Tests & Exams above it, until it is turned in.
  It stays hidden while a teacher has paused the test, which is still in
  progress then, and returns when the test is turned in. The navigation
  had been there since `5b3c74387` (7 October). No stored work is touched.

## Slice 1c: every hunk is (b)

Lane `claude/lane-student-view-frame`, from main `32a5b9bb4`.

- **`src/platform/student/nextView/studentFullScreen.js`**,
  **`studentLiveSection.js`**: new later files, imported only by the chrome.
  Off, they are not emitted. The first keeps one choice on the device
  (`mathmaster:studentView:fullScreen:<student id>` in `localStorage`); it is
  written only when a student presses the full-screen button.
- **`StudentFrameChrome.js`**, **`StudentFrameParts.jsx`**,
  **`studentNext.css`**: changed; each is still reached only through the
  slot's folded `lazy()`, and off none is emitted.
- **`src/app/student/studentShellViews.jsx`**: the folded return's `frame`
  gains the skip link, the account, what the live chip reads, and
  `observeThenPublish`; one more import, read only inside the fold. Off, the
  build drops both: the off build is `main`'s by `diff -r` of two exact
  builds.
- **Functions handed over, not imported.** The chrome is handed
  `observeThenPublish`, `questionRecordView` and
  `assignmentIsExcusedForStudent` by the shell, which has them already. When
  the frame's files imported them, the build with the switch on split
  `publishAfterResize`, `workloadReceipt` and `logoutGuard` out of files the
  first load already had: two more files and about 700 more gzip bytes on
  the student's home. Handed over, no first-load path has a file more.
- **`studentFrameAccount.js`**: a new later file, read by nothing until the
  question's strip draws Log Out (05-E). It keeps nothing on the device.

## Slice 2a: every hunk is (b)

- **`src/components/student/next/LatePassOpenWindows.jsx`**: a new later file,
  read by nothing until slice 2c. A copy, on purpose, of the open Late Passes
  and "End my Late Pass" of `StudentRewardsCenter.jsx`. Moving them into a file
  both views import changed the build today's students have (the build names a
  shared file differently), and the switch-off build must stay `main`'s.
- The two are held alike by `newStudentViewLatePassWindows.test.mjs`, which
  mounts both, presses them the same way and compares them after every step.
  When today's My Rewards goes, its copy goes with it.

## Slice 2b: every hunk is (b), behind NEW_STUDENT_VIEW

- **`src/app/lazyScreens.js`**: one more line in the folded block that mounts
  the new view's screens (slice 3's `withNextScreen`). Off, the build drops the
  block, the new Grades and everything it imports. On, one Grades is drawn,
  never both: a hidden copy of today's would ask the server for the TEAMS
  grades a second time.
- **`src/App.jsx`**: one more name, `studentWaysToRaiseNow`, in the folded
  `routes` statement (the count beside Grades is the length of the list Grades
  draws), and one folded spread that tells the mount which student it is.
- **New later files:** `StudentGradesNext.jsx`, `studentGradesNext.css`,
  `StudentReportCardNext.jsx`, `studentGradesView.js`, `studentGradeHidden.js`
  and `studentFrameInside.js`. They compute nothing about a grade: every
  number is a field of the Grade Center entry, the Recovery list, the ways to
  raise the grade or the TEAMS answer.
- **Held grades.** While an assignment is Pending Grade no cell of it has a
  number, not even a section that marked itself.
- **Off, the build is byte for byte slice 2a's** (`diff -r` of two exact
  builds).

## Slice 2c: every hunk is (b), behind NEW_STUDENT_VIEW

- **`src/App.jsx`**: the Grades element's folded spread also hands over what My
  Rewards already gets for its Late Pass card, in the shape the assignment's
  page has it (slice 3). Off, the spread is of `null` and the build drops it.
- **New later files:** `StudentLatePassesNext.jsx` and
  `useStudentLatePasses.js`. What is offered is `latePassCandidates`' answer
  with the class's own number of uses; what is open is `openLatePassWindows`';
  the confirm step is today's `UseLatePassDialog`. Nothing in them decides who
  may use a pass, and nothing in them spends one.
- **Reads, with the switch on only:** the student's own `latePassUses` and the
  class's `latePassClassPolicies` record, once when Grades opens and again
  after a pass is used or ended. Both are reads My Rewards makes today, under
  today's rules.
- **No countdowns.** A student whose support plan hides them is told when an
  open Late Pass and the passes themselves end, never how long is left.

## Slice 2d: every hunk is (b), behind NEW_STUDENT_VIEW

- **`StudentFrameChrome.js`, `studentFrameInside.js`** (later files): a screen
  with a way out of its own may hand it to the frame's Up place, and name where
  it goes. With nothing handed over the bar is as before. No screen in this
  slice does so yet.
