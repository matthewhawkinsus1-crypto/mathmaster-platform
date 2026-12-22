# Review lane: accessibility on the ten most-used screens

First findings page, 22 December 2026, 11:21 UTC. Product at `dc3ce32802823e1727639e0058195e7dbb2de0bf` (main). Read-only on
product code. Emulated data only: the in-memory app harness and the stubbed harness pages, in Chromium. No Firestore
emulator was needed. No screen reader was used.

## The answer first

- **No BLOCKER.** Every task tried could be finished with the keyboard alone: sign in, open a lesson, type a math
  answer, submit, sit a secure test, answer a Live Challenge round, answer a Path question, read a grade, review a
  lesson before assigning it.
- **Seven SERIOUS findings, 13 MINOR.** The automated rules find none of them: axe reports 0 failures on all the
  scenes re-run here. They appear only when a key is pressed, a colour is compared with what is behind it, or the
  page is zoomed.
- **The conformance report draft overclaims on eight criteria** (3.2.2, 2.4.7, 2.4.3, 1.4.4, 1.4.12, 3.3.1, 1.3.1
  and 4.1.2, the last two in the detail only). Its largest gap is 2.4.7: it says every keyboard stop "changed visibly", and one stop is
  1:1 against its background.
- **The three cheapest fixes help the most people:** F1 (one line, every math answer), F2 (one token and three
  declarations, every text box in the product) and F3 (one property, every Path question).

## The ten screens, and why

Chosen from the routes, the student navigation (Home, Assignments, Grades, My Rewards, My Math Path, Tests & Exams)
and the teacher sidebar. No usage figures were looked at (that would be production data), so "most used" is a
judgement about the school day, not a measurement.

| | Screen | Why |
| --- | --- | --- |
| S1 | Sign-in, student and teacher | Everyone, every day, on shared devices |
| S2 | Student Home | Where a student lands |
| S3 | A lesson question with a typed math answer | Where a student spends the period |
| S4 | Exit ticket (DOL), and a secure test question | Timed and graded |
| S5 | Results: Grades, then "See results" | What a student checks |
| S6 | Teacher Home with Live Class (classic view) | Open all day; the classic view is the default |
| S7 | Grades: one assignment's table, and a student's details | The teacher's record |
| S8 | Assignments, then the Pre-Flight review | How work reaches a class |
| S9 | Live Challenge, the player's screen | Whole class, timed, animated |
| S10 | My Math Path, and a Path question | The weekly graded practice |

## Findings

SHOWN = driven in the browser. READ = from the code only. "200%" means a window of 683 by 384 CSS pixels, which is
what a 1366 by 768 screen gives at 200% browser zoom, ignoring the browser's own bars (so the real space is less).
P1 to P6 are the probes in the patch described below.

### SERIOUS

| # | Screen | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F1 | S3, S4, S10: every math answer box | 1.4.11, 2.4.7 | **SHOWN (P1).** Tab to the answer box. The ring is `3px solid` at 35% strength: `#afcef7` on `#ffffff`, **1.62:1** (3:1 needed); dark theme `#4c5970` on `#1b1e25`, **2.36:1**. The box's border does not change on focus, so the pale ring and the text caret are the only signs. Cause: `math-field:focus-within` in `src/index.css:267-270`. The strong ring two rules later needs `:focus-visible`, which a focused math box does not match (`matches(':focus-visible')` is `false`). | Low-vision keyboard users, on the most-used input in the product | Draw that rule's ring in plain `var(--mm-focus)`: 4.51:1 in light |
| F2 | S1, S3, S4, S5, S6, S7, S8: text boxes and choosers | 1.4.11 | **SHOWN (P6).** The edge is the only thing that marks the box, and it is `#dadce0` on `#ffffff`, **1.37:1**; dark `#3a404c` on `#161b24`, **1.66:1**. Seen on Student ID, PIN, "Search assignments", "Marking period", "Choose a question", the secure test's "Equation", "Gradebook assignment" and every Pre-Flight field. The assignment creator's fields are `#aecbfa` on `#ffffff`, 1.65:1. `src/theme/tokens.css:35` says control edges use `--mm-control-border`, "at least 3:1"; the light value of that token is `#dadce0`, and `src/index.css:147`, `:200` and `:340` apply `--mm-border` instead. The existing test checks the token in the dark theme only (`darkModeArchitecture.test.mjs:70`). | Low vision, older projectors, sunlit rooms | Light token `#80868b` and use `--mm-control-border` in those three rules: measured 3.68:1 light, 4.41:1 dark. The look changes slightly, so it is the owner's to approve |
| F3 | S10: a Path question | 3.3.1 in effect; 2.4.11 in WCAG 2.2 | **SHOWN (P3).** Choose a wrong answer, press "Check my answer". Focus goes to "Not yet. Try again.", but the page does not scroll and the sticky button lies over the message. For the probe's four-choice question at 1366 wide, by window height: 580 and 600: 79% covered; 620: **96%**; 640: 64%; 660: 21%; 680 and up: 0%. The heights depend on the question's length; in the teacher's Demo it was fully hidden at 768. The component's own comment says a 1366x768 Chromebook leaves "roughly 600px of page". `PathSessionPlayer.jsx:764`. | Every sighted student on such a screen, and most of all those with low vision or attention needs: the button looks as if it did nothing, while a try is used | `scrollMarginBottom: 76` on the message: 0% covered at all eight heights tried |
| F4 | S1: sign-in at 200% | 3.3.1 | **SHOWN (P4).** Type an ID and a wrong PIN, press Enter. The error is drawn from y = -247 to y = -119, above the screen; focus stays in PIN and nothing visible changes. The "The two PINs do not match" message likewise: y = -266 to -199. At 100% the wrong-PIN error is in view. It is announced (`role="alert"`), so a screen reader hears it. `src/LoginScreen.jsx:485`. | Low-vision users at zoom. The server counts these attempts toward "a short lockout" (`accountsFunctions.js:545`) | Scroll the alert into view when it appears |
| F5 | S3, S4: "Choose a question" | 3.2.2 | **SHOWN (P5).** Tab to the chooser and press the down arrow once. The question changes and focus jumps into the new question's answer box ("Slope"); the next arrow goes to the math box. A keyboard user cannot read down the list, and nothing warns them. `assignmentWorkspaceView.jsx:1147` and `:1259` act on every `change`. The numbered buttons and Next do the same job, so nobody is stuck. Chromium on Linux; a Mac opens the list on the arrow instead, and a Chromebook was not tried. | Keyboard and screen-reader students | Move on Enter or on a pointer's choice, not on each arrow. If that is too much, leave focus in the chooser |
| F6 | S3, S4: a question at 200% | 1.4.4 (the clipped words); usability for the rest | **SHOWN.** Below 500 px of height a laptop is given the sideways-phone layout (`MobileViewportContainer.jsx:37` and `:46` test size only). Lesson: the bars take the top 258 of 384 px, and the task and the answer become two side-by-side scrolling panes **112 px** high holding 557 and 458 px. Submit is at the bottom of the narrow left pane. Exit ticket: the answer pane is 123 px high. At 250% (546 by 307) it is **29 px**. "More" is cut to "M…" (56 of 65 px), and "Question 1 of 1" is overlapped by Previous. It still works by scrolling and by Tab. | Low-vision students at zoom, on graded and timed work | Use the phone layout only for a touch device (`pointer: coarse`), or at least let the bars scroll away under 500 px. "Focus view" already helps, but the student has to find it |
| F7 | S7: a student's details from the gradebook | 2.4.3, 4.1.3 | **SHOWN.** Press "Details" on a row. The table is replaced, focus falls to `body`, and nothing is announced. Press "Back to class list": focus falls to `body` again, not to the row. `gradebookTabView.jsx:166`. The drawer that opens from the student's name does it right. | Screen-reader and keyboard teachers, once per student checked | Move focus to the details heading, and back to the row's button |

### MINOR

| # | Screen | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F8 | S8: Pre-Flight's Close (✕) | 2.4.7 | **SHOWN (P2).** Light theme: the ring is `#1a73e8` on the header's `#1a73e8`, **1:1**, invisible. Dark: `#a8c7fa` on `#1a73e8`, 2.62:1. A plain failure of the criterion, but one control, and Escape also closes. `LessonPreflightModal.jsx:2678` | Keyboard teachers | A white ring there (`'--mm-focus': '#fff'` on the button): 4.51:1 |
| F9 | S4: exit ticket notice | none at 100% (2.4.11 in 2.2) | **SHOWN.** "Exit ticket (DOL) is open — start now" is shown to a student already in the exit ticket. At 1366 it covers the right end of the answer box; at 200% it covers x 245-665, y 124-240, over the countdown and the top of the answer pane | Students at zoom, during timed work | Do not show it to a student who is already in the exit ticket |
| F10 | S9: a classic round | 4.1.3 | **SHOWN and READ.** With 9 seconds left the banner turns red and pulses; nothing is announced. The two graph games do say it (`GraphFeatureRushRound.jsx:249`). "Time is up! The results are coming." arrives as a new live region that already holds its words, which this codebase itself calls "not reliably read" (`SectionTimeLeft.jsx`); the point result is built the same way (`LiveChallengeStudent.jsx:759`, `:764`). Focus falls to `body` when the choices are disabled | Blind students in a race | Reuse the graph games' spoken warning; keep one live region mounted and change its words |
| F11 | S9: the "players in" dot | 2.2.2 | **SHOWN.** `mmShellPulse` runs without end beside the waiting text, with no way to stop it in the page. Off under reduced motion | Students distracted by movement | Stop after three pulses (`challengeShellCss.js:36`) |
| F12 | S9: "Read aloud" | 1.4.11 | **SHOWN.** Focus ring `#1a73e8` on `#23248d`, **2.73:1**, light theme | Low-vision keyboard users, on a support control | A light ring on the round's banner |
| F13 | S4: after a secure test is submitted | 2.4.3 | **SHOWN.** After "Submit test", and when time runs out, focus is on `body`. "Test submitted…" is announced | Keyboard students | Focus the "Test submitted" heading |
| F14 | S1: teacher, "Use email and password instead" | 2.4.3 | **SHOWN.** The pressed button is removed and focus falls to `body`. The matching student step ("First time here?") moves focus correctly. `LoginScreen.jsx:292` | Keyboard teachers | Focus the Email box |
| F15 | S1 and S8: which field is wrong | 3.3.1, 1.3.1 | **SHOWN.** Mismatched PINs, or an empty title and a late date before the due date: the words are announced and say what is wrong, but no field gets `aria-invalid` or `aria-describedby`. In Pre-Flight, Save is simply disabled and the footer says "2 things still to fix." | Screen-reader users who return to the field | Mark the field and point it at the message |
| F16 | S7: the score table | 1.3.1 | **SHOWN.** Student names are plain cells, not row headers, so reading down "Classwork" does not say whose score it is. The table has eight buttons all named "Details". `gradebookTabView.jsx:213`. The TEAMS mirror table already uses `scope="row"` | Blind teachers | `<th scope="row">` for the name; the student's name in each button's name |
| F17 | S7: the progress filters | 4.1.3 | **SHOWN.** "3 In progress" filters the table; nothing is announced (the button's own pressed state is correct) | Blind teachers | A status line: "Showing 3 students" |
| F18 | S8: the adaptive preview | 2.4.6 | **SHOWN.** 17 buttons named only "Why". `AdaptivePreview.jsx:121` | Screen-reader and voice-control users | "Why, question 4" |
| F19 | S6, S7, S8: the sidebar | 1.4.12 | **SHOWN.** With the criterion's text spacing at 1366, five labels are cut with "…": "Curriculum Pacing" needs 155 px and has 135; also Attendance History, Discipline Tracker, Demo Experience, Google Classroom. A pointer sees the full name in the `title`. `TeacherSidebar.jsx:230` | Teachers who widen spacing | Let the label wrap |
| F20 | S10: skills on the path | 1.3.1, 2.4.6 | **SHOWN.** Each skill's title is bold text, not a heading, so a screen reader cannot jump from skill to skill. The levels above are right (1, 2, 3) | Screen-reader students | Make them level-4 headings |

Pre-Flight at 200% also leaves about 120 px for the form between its header and footer (read from a screenshot). It
is usable, and it is not counted above.

### Seen on the way, not accessibility

**Path Simulator, teacher only: the page froze three times out of three.** Start a fresh student, start session 1, press a key in the
answer box: the page stops responding (over 20 seconds) and the console repeats "Could not load weekly Path
completions: Error: Maximum update depth exceeded" from `MyMathPathApp.jsx:446`. The demo's Path session and the
student's session player did not freeze. This was in the harness; whether it happens in production is not known. It needs an owner
in another lane.

## What was measured, and passed

- **Keyboard walk** at 1366 by 768 and at 200%: S1 to S10, 24 walks. Every stop was named and on screen when
  focused; no trap; dialogs hold focus. The date boxes' last stop is the browser's own calendar button.
- **Focus-ring contrast**, both themes, up to 45 stops on ten scenes: only F1, F8 and F12 are below 3:1.
- **Text contrast**: axe 4.11.4 found 0 failures on 16 scenes in light and dark (32 readings). My own pass found nothing beyond
  decorative marks. Text on the sign-in panel's gradient, which axe cannot decide, was read from the pixels: 5.3:1
  at worst for the headline and paragraph.
- **Reflow** at 320 px, 11 scenes: no page scrolls sideways. **At 200%**: none scrolls sideways either; the score
  table and the teacher's navigation strip scroll in their own boxes.
- **Existing keyboard and reader checks** (`keyboardAndReaderChecks.mjs`, K4 and K6 to K9, re-run): 12 pass, 1 note, 0 fail. An
  earlier full run under load was cut off by my own time limit with one failed check and four not run; run alone, those checks passed.

## Against the conformance report draft

`docs/accessibility/accessibility-conformance-report-draft.md`, as on main. It says it is a draft, that no screen
reader was used and that nobody has signed it; all still true. SUPPORTED AS CLAIMED means that nothing found here on the ten
screens contradicts the row. Where a row says "Partially Supports", findings that fit inside that are listed as additions to it. The new teacher view was not opened.

### Level A

| Criterion | Draft (student / teacher) | Verdict | Finding or note |
| --- | --- | --- | --- |
| 1.1.1 Non-text Content | Partially / Partially | SUPPORTED AS CLAIMED | 12 question types: no raw LaTeX, 9 math boxes named, 11 graphs with text (K6, K7) |
| 1.2.1, 1.2.2, 1.2.3 Media | Not Applicable | NOT CHECKED | None seen; the source was not searched |
| 1.3.1 Info and Relationships | Partially / Partially | OVERCLAIMED in the detail | The level is right. The text lists only eight landmark details as "known and not fixed"; add F16, F15, F20 |
| 1.3.2 Meaningful Sequence | Supports / Supports | SUPPORTED AS CLAIMED | Tab order follows the page on all ten |
| 1.3.3 Sensory Characteristics | Partially / Not Evaluated | NOT CHECKED | |
| 1.4.1 Use of Color | Supports / Not Evaluated | NOT CHECKED | Right and wrong answers do carry words ("✗ Check this", "Correct!") |
| 1.4.2 Audio Control | Supports / Supports | NOT CHECKED | |
| 2.1.1 Keyboard | Partially / Supports | SUPPORTED AS CLAIMED | |
| 2.1.2 No Keyboard Trap | Supports / Supports | SUPPORTED AS CLAIMED | |
| 2.1.4 Character Key Shortcuts | Supports / Supports | NOT CHECKED | |
| 2.2.1 Timing Adjustable | Partially / Supports | SUPPORTED AS CLAIMED | Warnings at 2:00 and 0:30 announced on the exit ticket and the secure test; extra time is named |
| 2.2.2 Pause, Stop, Hide | Partially / Supports | SUPPORTED AS CLAIMED | Add F11 |
| 2.3.1 Three Flashes | Supports / Supports | NOT CHECKED | The one pulse seen in a round is about once a second |
| 2.4.1 Bypass Blocks | Supports / Supports | SUPPORTED AS CLAIMED | |
| 2.4.2 Page Titled | Supports / Supports | SUPPORTED AS CLAIMED | One nuance: a student's details keep the title "Grades – MathMaster" |
| 2.4.3 Focus Order | Supports / Supports | **OVERCLAIMED** | F7, F13, F14. The row's evidence is six dialogs; these are not dialogs |
| 2.4.4 Link Purpose | Supports / Supports | SUPPORTED AS CLAIMED | |
| 2.5.1 Pointer Gestures | Partially / Supports | NOT CHECKED | |
| 2.5.2 Pointer Cancellation | Supports / Supports | NOT CHECKED | |
| 2.5.3 Label in Name | Partially / Supports | SUPPORTED AS CLAIMED | On the trees read |
| 2.5.4 Motion Actuation | Not Applicable | NOT CHECKED | |
| 3.1.1 Language of Page | Supports / Supports | SUPPORTED AS CLAIMED | |
| 3.2.1 On Focus | Supports / Supports | SUPPORTED AS CLAIMED | |
| 3.2.2 On Input | Supports / Not Evaluated | **OVERCLAIMED** (student) | F5. The row says student screens change "only when a button is pressed" |
| 3.3.1 Error Identification | Supports / Not Evaluated | **OVERCLAIMED** (student) | F4, F3, F15. Lesson answers do meet it: the box gets `aria-invalid="true"` and a description. Teacher: F15 is first evidence for the empty cell |
| 3.3.2 Labels or Instructions | Partially / Supports | SUPPORTED AS CLAIMED | |
| 4.1.1 Parsing | Supports / Supports | NOT CHECKED | Obsolete |
| 4.1.2 Name, Role, Value | Supports / Supports | OVERCLAIMED in the detail | "Every one of 11,709 keyboard stops has a name" is true, but F16 and F18 show names that do not tell controls apart (that belongs under 2.4.6). The level stands |

### Level AA

| Criterion | Draft (student / teacher) | Verdict | Finding or note |
| --- | --- | --- | --- |
| 1.2.4, 1.2.5 Media | Not Applicable | NOT CHECKED | |
| 1.3.4 Orientation | Supports / Not Evaluated | NOT CHECKED | |
| 1.3.5 Identify Input Purpose | Supports / Supports | SUPPORTED AS CLAIMED | Read in `LoginScreen.jsx`. The sign-in "connect your account" ID box uses `autoComplete="off"` |
| 1.4.3 Contrast (Minimum) | Partially / Partially | SUPPORTED AS CLAIMED | No failing text on the ten; graph labels were not re-measured |
| 1.4.4 Resize Text | Supports / Supports | **OVERCLAIMED** | F6: "More" cut to "M…", text overlapped. The draft measured 200% *text* size, not browser zoom at laptop size |
| 1.4.5 Images of Text | Supports / Supports | SUPPORTED AS CLAIMED | |
| 1.4.10 Reflow | Partially / Partially | SUPPORTED AS CLAIMED | F6 is a height problem that this criterion does not name |
| 1.4.11 Non-text Contrast | Partially / Not Evaluated | SUPPORTED AS CLAIMED, but one sentence is wrong | "Focus rings … are measured at 3:1 or better in both themes on student tools" is not true of the math answer box (F1) or "Read aloud" (F12). F2 decides the edges it calls unmeasured, student and teacher: they fail |
| 1.4.12 Text Spacing | Supports / Supports | **OVERCLAIMED** (teacher) | F19 |
| 1.4.13 Content on Hover or Focus | Partially / Not Evaluated | NOT CHECKED | |
| 2.4.5 Multiple Ways | Supports / Supports | SUPPORTED AS CLAIMED | |
| 2.4.6 Headings and Labels | Supports / Partially | SUPPORTED AS CLAIMED | Add F18, F20. The teacher text is out of date: it says one dialog starts at level 3 and the Math Tools Lab has two level-1 headings, which the audit records as fixed |
| 2.4.7 Focus Visible | Supports / Supports | **OVERCLAIMED** | F8 is 1:1. F1 is weak rather than absent, since the caret shows. The walk's test looks for a style change, not for one that can be seen |
| 3.1.2 Language of Parts | Partially / Not Applicable | NOT CHECKED | |
| 3.2.3 Consistent Navigation | Supports / Supports | SUPPORTED AS CLAIMED | |
| 3.2.4 Consistent Identification | Supports / Not Evaluated | NOT CHECKED | |
| 3.3.3 Error Suggestion | Partially / Not Evaluated | SUPPORTED AS CLAIMED | "Not quite. You have 2 tries left. Focus on: Fraction." Pre-Flight's messages also say what to do |
| 3.3.4 Error Prevention | Supports / Partially | SUPPORTED AS CLAIMED | The secure test has a review page: "After you submit, you can't change your answers." |
| 4.1.3 Status Messages | Partially / Not Evaluated | SUPPORTED AS CLAIMED | Add F10 (student). F7 and F17 are first evidence for the teacher cell |

### The three WCAG 2.2 rows

| Criterion | Draft | Verdict | Note |
| --- | --- | --- | --- |
| 2.4.11 Focus Not Obscured | Partially / Partially | OVERCLAIMED in the detail | "No keyboard stop found hidden under a bar" on student screens: F3 is one, though focus is put there by the page, not by Tab |
| 2.5.7, 2.5.8 | Partially / Supports | NOT CHECKED | |

## What is done well

- Mathematics is given to a screen reader as words: "If 2 times the quantity x minus 6 equals 10 , what is the value of x ?"
- Submitting a lesson answer: the result is announced, focus stays put, the box is marked invalid with a description,
  and the button says the cost ("Submit — uses 1 of 2 tries left").
- Exit ticket and secure test warn at 2:00 and 0:30 in an assertive region that is always mounted, and say what
  happens to unfinished work. No clock speaks every second. The secure test's clock can be hidden.
- Extra time is shown as such: "Exit ticket open · extra time".
- The secure test lists every question with its state in words, and its question list opens, closes on Escape and
  gives focus back.
- Live Challenge answers are real radio buttons with arrow keys, and the start is counted aloud ("Get ready… 3").
- Reduced motion: nothing was animating in any scene scanned with it on; the round's pulse and the lobby's dot both stop.
- A skip link, one main landmark and a page title everywhere. Page changes move focus to the heading.
- The student profile drawer takes focus, closes on Escape and returns focus to the name that opened it.

## Tests-only patch

`slice-patches/review-accessibility-probes.patch` adds a hand-run browser driver, `accessibilityReviewProbes.mjs`,
and one harness page. It changes no product file and is not wired into CI.

| Run | P1 (F1) | P2 (F8) | P3 (F3) | P4 (F4) | P5 (F5) | P6 (F2) | Exit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Product as reviewed | FAIL | FAIL | FAIL | FAIL | FAIL | FAIL | 1 |
| Trial fixes for P1 to P3 only | PASS | PASS | PASS | FAIL | FAIL | FAIL | 1 |
| Trial fixes for all six | PASS | PASS | PASS | PASS | PASS | PASS | 0 |
| Fixes removed (P4 to P6 re-run) | | | | FAIL | FAIL | FAIL | 1 |

The trial fixes were made in the working tree only and removed; they are not in this branch. They show that the probes can pass, not
that those fixes are finished: they had no other test run against them.

## Not covered

- **No screen reader was run.** What is described is Chromium's accessibility tree and which live regions changed.
  Unverified, therefore: whether NVDA, JAWS, VoiceOver or ChromeVox speak those messages, in what order, and whether
  a focus move cuts them off; how MathLive's answer box reads and echoes typing; whether a graph's `application` role
  takes over the arrow keys sensibly; table reading; braille; and whether a blind student can finish a lesson.
- **Browser and device.** Chromium on Linux only. No Chromebook, Safari, Firefox, real browser zoom, magnifier, switch or voice
  control. Zoom was imitated by window size.
- **Screens and states.** Phones; the new teacher view; the STAAR test view, which has colours of its own; Windows contrast themes; Google
  sign-in; Live Challenge results, podium and the two graph games in play; celebrations; later stages of a secure
  test; a finished Path session; Spanish. Reduced motion was measured on still scenes and a round's last seconds, and read in the
  code for the rest.
- **The moment an exit ticket closes.** Moving the page's clock past the end left "0:00" and an enabled Submit for
  6 seconds. That may be the harness, so it is a question, not a finding.
- **Graph questions** were checked for names and for keyboard reach by the repository's own script, not worked by hand.
