# Lane: accessibility fixes

**Where it stands, 24 December 2026.** What each patch changes, with pictures: [`accessibility-fixes/delivery.md`](accessibility-fixes/delivery.md) (its gate tables are of the first cut, on `main` `32a5b9bb4`).

| Patches | State |
| --- | --- |
| Group 1 and its fix | **on main** since 24 December (#928, `96734c77e`) |
| Groups 2 and 3, `slice-patches/groups/` | cut on main `d2dd8fd1da66`: audit eight TAKE, the owner's yes Q476 |
| "Assign to class" (W), `slice-patches/after-group-3/` | cut on it: audit nine TAKE, the owner's yes Q476 |
| A class chosen while a page opens, `slice-patches/after-group-3/` | cut on it: audit nine TAKE, the owner's yes Q487 |
| Language tools clear of a fraction (the question frame lane's), `slice-patches/after-group-3/` | cut on it: audit eight TAKE, the owner's yes Q499 |
| Larger text alone (M and N) | not needed: group 3 contains it |
| Escape in a Test, `slice-patches/exam-escape-key-prototype/` | parked until the owner tries it on a Chromebook |

All of it is pull request #1005, with `PLACE-6-CI-FIX.patch` (three red CI jobs of ours; `slice-patches/after-group-3/README.md` says why). It merges with main `bbd2fce5a` without a conflict.

Raised, 25 December, not built:

- `noDatabaseTextJourneys.mjs`, a step of CI's `polish-screens`, can fail at random on plain main: 1 of 14 runs there, 2 of 14 with these patches. My Math Path says "Mastery data is unavailable.", takes it away for about 20 ms while it reads the record a second time, and says it again. The check reads the page in that gap. #1006, the CI repair lane's, cures it. A screen reader may hear the alert twice (WCAG 4.1.3, to be checked).
- `TeacherWorkspace.jsx`: the Students list still chooses a class with `setActiveClass`, not `chooseClass`, so a class chosen there while another screen opens may not be that screen's class (audit nine). Not tried in a browser.

Nothing else is being built here. When a cut lands on `main`, tell the polish walk lane and the screens lane about larger text (six size rules in `studentNextScreens.css` must go before that view's switch is on).

M and N go in one release. R goes with M, O and Q, or after them.
The list for the owner's yes: [`accessibility-fixes/owner-list-2026-12-24.md`](accessibility-fixes/owner-list-2026-12-24.md).
The owner's one-page draft is `accessibility-fixes/accessibility-statement-draft.md`.

**The owner has answered** (22 December 2026): Q183 yes, patch P; Q184 yes, the three sentences, patch R; Q191 yes, the recommended list, patch Q. Q220 yes, to opening these as pull requests once audited; Q221 yes, to the sentence for a new record of high contrast, and Q227 yes, to the first-load bytes: sign-in 395, a student's Home 1,384, a teacher's Home 1,656, as downloaded. Those are ceilings. None of these is a yes to a merge.

Branch `claude/lane-accessibility-fixes`, base `main` `d542afea7b2f`. The accessibility review
(`claude/lane-review-accessibility`, `docs/handoffs/lanes/review-accessibility.md`) finds; this lane fixes.

## Duplicate check, before any fix (22 December 2026)

The review's own probes, run on `d542afea7b2f`: all seven still fail (F1, F2, F3, F4, F5, F8, F21). For the rest,
`src/` differs from the reviewed commit in six files, none at a line the review names. **Nothing in the list has been fixed on `main`.** The view branches were read
at `student-view-frame` `b199454be`, `-screens` `d73d6f775`, `-question-frame` `e3c67fb75`, `teacher-view-standard` `78350547c`.

### Already has a patch, waiting for the owner or an audit: not mine

| Finding | Held by |
| --- | --- |
| F21, F22, F27, F32, F33, F34, F35 (the STAAR screen's colour choices) | the review's three `STAAR-COLOUR-CHOICES-*` patches |
| F30 (STAAR References runs off a short window) | the review's `STAAR-REFERENCES-WINDOW-FITS` |
| F28 (graph lines on a dark page), F36 (a used tile's fade) | the owner's decisions 2 and 3 on the review's owner sheet; no patch until answered |

### Goes to another lane as a finding

| Finding | To | Why |
| --- | --- | --- |
| F9 (the "Exit ticket is open" notice over the exit ticket) | `claude/lane-polish-fixes` | it is already sizing the same notice for the Warm-Up, in the same file (`useTimedSectionReminders.js`) |
| F26 (206 of 384 px left at 200%) | `claude/lane-teacher-view-standard` | only the new teacher view, only its files |

### Mine: still true for a current user

"New view" says whether the new student or teacher view would remove it. In no case is the fix thrown away.

| Finding | WCAG 2.1 | New view |
| --- | --- | --- |
| F5 one arrow key in "Choose a question" leaves the question | 3.2.2 | keeps it: the new question frame draws today's strip |
| F3 "Not yet. Try again." under the button (My Math Path) | 3.3.1 in effect | keeps the same player |
| F4 a failed sign-in is off the screen at 200% | 3.3.1 in effect | sign-in is not in either view |
| F6 a laptop at 200% gets the sideways-phone layout | 1.4.4 | keeps it ("a phone on its side: today's order") |
| F23 a teacher's first visit to a screen loses the page and the focus | 2.4.3, 4.1.3 | both teacher views have it |
| F7 a student's gradebook details: focus lost | 2.4.3 | the new view draws the same table |
| F13, F14, F25, F24 focus lost: after a secure test, email sign-in, STAAR References, end of a Live Challenge | 2.4.3, 4.1.3 | none touched |
| F1 the math box's focus ring, 1.62:1 | 1.4.11, 2.4.7 | the same box |
| F8 Pre-Flight's Close, 1:1 | 2.4.7 | the same dialog |
| F12 the ring on Live Challenge's "Read aloud", 2.73:1 | 1.4.11 | none |
| F2 the edge of a text box, 1.37:1 | 1.4.11 | the same boxes |
| F29 "Not quite…", 4.05:1 | 1.4.3 | the same message; the STAAR patch covers only the STAAR screen |
| F10 Live Challenge's last seconds are not spoken | 4.1.3 | none |
| F15 which field is wrong (PINs, Pre-Flight) | 3.3.1, 1.3.1 | the same screens |
| F16, F17, F18 gradebook rows, filters, 17 buttons named "Why" | 1.3.1, 4.1.3, 2.4.6 | the same screens |
| F20 skills on the path are not headings | 1.3.1 | My Math Path is a later slice; one element, small |
| F19 sidebar names cut with wider spacing | 1.4.12 | classic teacher view only, which stays for now; one line |
| F11 a dot that pulses without end | 2.2.2 | none |
| F31 STAAR, sideways phone: layers in the wrong order | none failed | last, if there is time |

Raised by the question-frame lane as true in **both** student views, and not in the review; taken here too:

- G1. A question in steps, after "Next step": the keyboard focus is nowhere (2.4.3).
- G2. Graph a line and step by step: focus starts on Hint, not on the work (no criterion failed). The owner's Q183: patch P.

## Added after the check: the review's seventh part (22 December 2026, 16:13 UTC)

- **F38** (My Math Path, high contrast): nobody holds it. Fixed here, patches K and S. The letters A to D turned out to be lost for **every** student in the light theme.
- **F37** ("Larger text" enlarges the buttons but not the question, and the support report still says it was provided): given to this lane by the integrator.
  Patch M makes the page's root 20% larger for that student, once. Patch N lets a new record say so. The words for old records are the owner's (Q184): patch R.

### What the three presentation supports record, against what a student gets (F37's question, asked of the others)

All three are written "provided" when an assignment is opened, from the student's plan. Measured in the browser on a lesson question and on Home, on `53cb8403`.

| Support | What the student got |
| --- | --- |
| Larger text | Some buttons. Not the question, the math, the answer box or Submit. Patch M |
| High contrast | Light theme: edges of buttons and boxes 1.3:1 to 20:1, the question's words 10.5:1 to 16.1:1; small grey and coloured words unchanged (lowest 4.4:1). **Dark theme: fainter edges than without it**, 1.26:1 against 1.46:1, because they are fixed black: patch O makes them 14.9:1 or more. Home: no change in either |
| Declutter | Nothing when an assignment opens. The "tries left" strip is hidden, once a try is used or the question closes. My Math Path records it and no code there changes anything for it |

### Q191: what "Decluttered interface" could hide (answered: the recommended list, patch Q)

- **A question:** the lesson's header (dates, grade so far), points, section tabs, the number buttons beside the question list, Language tools, Work View, all toolbar buttons but Calculator and Hint.
- **Home:** points, the grade so far, Finished, the class line.
- **My Math Path:** the reason lines, "Grade so far" and its rule, topics below the sessions, the tabs but Path.

**Recommended:** on a question, the lesson's header, points and number buttons, with the toolbar folded to Calculator, Hint and More; on Home, points and Finished; on My Math Path, the reason
lines and the topics. Always kept: the task, Submit, tries left, save status, due times, any other support.

### Q184: words for records already made (answered: as written, patch R)

- **Larger text:** "Larger text: partly provided. Buttons were larger; the question was not."
- **High contrast:** "Partly provided. In the light theme, buttons and answer boxes had dark edges; small grey text did not change. In the dark theme, those edges were harder to see, not easier."
- **Decluttered interface:** "Provided in a small part. The line showing tries left was hidden on assignments. Nothing else on the screen was removed."

A record does not say which theme the student used, so the first cannot be made shorter for one student.

## Order (the owner's priority of 22 December 2026: what a district's evaluator meets first)

Teacher first (E, D, F), then sign-in (A), then shared student code (M and N larger text, I, L, B, H, K, C), Live Challenge (G), and J last. D and E are tested in the new teacher view as
well as the classic one. Sent on, as routed by the integrator: F9 to polish-fixes; F26 to teacher-view-standard; G1 (fixed in shared code), G2, F5 and the rest of F6 to
the question-frame lane.

## What became of each finding

| Patch | Findings |
| --- | --- |
| A | F4, F14, F15 (PINs) |
| B | F5 |
| C | F3, F20 |
| D | F7, F16, F17 |
| E | F19, F23 |
| F | F8, F15 (Pre-Flight), F18 |
| G | F10, F11, F12, F24 |
| H | F13, F25, G1 |
| I | F1, F29 |
| J | F6, the cut word only |
| K | F38's letters, which are F49: every student, light theme |
| S | F38, high contrast on My Math Path |
| L | F2, on its own because the owner will see it on nearly every screen |
| M, N | F37: the size, and what a new record says |
| O | High contrast in the dark theme: edges of buttons and boxes |
| P | G2 (Q183) |
| Q | "Decluttered interface" (Q191) |
| R | What earlier records of the three supports say (Q184) |
| T | G3, no main heading where the assignment's header is not drawn |
| U | G4, the Warm-Up banner covers most of a phone with 200% text (1.4.4) |
| V | G5, a notice covers most of a phone with 200% text (1.4.4) |
| Not done | F6's lack of room (to the question-frame lane, whose layout it is); F31 (no criterion failed; below) |

## Found while fixing, and where it went

| Finding | Where |
| --- | --- |
| The support evidence report prints blank (the polish walk's item 82): the rule that hides the page is stronger than the one that shows the report | polish-fixes has built it: SUPPORT-REPORT-PRINTS |
| **At 200% and 250% zoom an assignment has no main heading for a screen reader** (683 by 384, 546 by 307), and on a phone held either way, on main too | This lane, patch T (G3) |
| Large-text rules in the new student view double patch M: two in the question frame (x1.53, x1.46; without them exactly x1.2), five in `studentNext.css` (x1.46, x1.43), more in 1c, six in `studentNextScreens.css` | All agreed: question frame in 05-G, with M or after it; frame in a small patch on top of M; screens in its next patch after M is on main. **All must be out, and M in, before that view's switch goes on** |
| In the question frame the tools came before the work by keyboard | question-frame, fixed in its 05-F |
| F53, the time left still told to a student whose plan hides countdowns | polish-fixes, fixed in TIMED-NOTICES-CLOSE. F52 is the same notice, in its queue |
| In the new question frame with larger text, "Open Work View" covers the end of a heading; the due date is only inside More | question-frame: the heading in 05-F; the due date is a departure for the owner, since Q191 says due times are always kept |
| In the new view on a phone, a notice's close button is under the blue bar, at usual text too (notice from 47 px, bar to 92 px) | the frame lane: its SV-1c ends it, by its own measurement, without V. Today's view does not have it |
| Answers on My Math Path keep a list of the supports in effect with no version, so old and new cannot be told apart there | the lead; no patch |

## What the new student view's lanes hold for "Decluttered interface"

Mark the part with `data-clutter="hide"`; it does nothing for any other student. Home and Assignments: points, Finished. My Path: the reason lines, the topics. Question frame: the lesson's header but its due
times, the number buttons, the tools folded into More. **The tries left must stay.** On main's new frame, and on 05-A, 05-C and 05-E, patch Q already hides these.

## From our own report (2026-12-23)

Three patches in `slice-patches/report-gaps/`: the sign-in screen in the automatic run (tests only, nothing found), text in the lesson-notes PDF, and gaps the report named or missed. The 17 points, one by one: `accessibility-report-17-points.md` beside this page.

## Polish notes (raised only)

- F31, STAAR on a sideways phone: layers in the wrong order.
- In the classic view, a card on Home that opens a teacher's screen still shows the full-page wait the first time. Patch E covers the navigation, not those.
- Text boxes in a dialog drawn outside the page's root are not reached by the rule for box edges (patch I). They were not measured.
- With larger text on a phone (390 wide), the section tabs stand in four rows above the question.
- The words "Press Enter to go" under "Choose a question" are drawn over the page, so they can cover the line below.
- The ring that the math box's wrapper cut off (F1) was found by looking at a picture: the first measurement had passed it. Other controls inside a box that cuts
  off what leaves it were not swept for the same fault.
- In the last seconds of a Live Challenge round the clock pulses for up to 10 seconds. Reduced motion stops it.
- "High contrast" still leaves small grey words as they were, and Home unchanged. A new record of it is marked version 2 because its edges can now be seen in both themes, not because everything on the screen changed.
- Library, "Assign to class" by keyboard: now patch W, `slice-patches/after-group-3/`.
- #928 (group 1) was on hold until `A11Y-GROUP-1-FIX.patch`, now in its merge. A class chosen while a screen was opening stopped that screen from ever opening. #926's journeys found it; this lane's cases and both audits had missed it.
- A student's clock on a question goes back to 0 each time the page redraws, while nothing is saved yet in the lesson: `useActiveTimeClock.js` starts again whenever the tracker is a new object, and an empty one is new on every draw. Audit eight read 8 s, then 1, 2, 3, 1 in a 16 second visit. So the time saved with a first answer is too short, and so is what the "unusually fast" signal reads. Not an accessibility fault and not fixed here; for the integrator to give to a lane.
- After "Assign to class" and Save, Escape from the review leaves the keyboard on nothing (WCAG 2.4.3; audit nine). Not fixed; a later patch. To reach it in the harness: `questions=matrices`, and a `courseId` on the Library lesson.
- The support line on an assignment (a row of short chips) and the case review's per-assignment line say "provided" without the words of patch R (audit six). A shorter form would be new wording for the owner.
- With "Decluttered interface" the points go from every student screen, a little wider than the owner's list (a question and Home): one bar draws them.
- On a question the page opens scrolled a little, so the lesson's due date can stand just above the window, with or without this support. Main does the same.
- The lesson-notes PDF says its language is English. Notes written in Spanish would be read with English sounds (WCAG 3.1.1; audit nine). Notes have no language of their own to read it from yet.
- In the area model, when every cell is right and only the product is wrong, the message still opens with "Multiply the signs and the numbers" (audit eight). It did before the patch too.
- On main, at 390 and 360 wide, "Language tools" touches the bottom of the fraction in a task such as "Write 6/8 in lowest terms", for every student (audit eight, corrected: it does not cover it). Row 673; audit eight has the patch, `TOOLS-CLEAR-OF-FRACTION`.
- On My Math Path, "Language tools" loads after the question and pushes the page down 52 pixels when it arrives. A student who has checked an answer by then has the result pushed behind the button at 560 high. Only on a very slow start. Raised, not built.
- The keypad calculator loses an Escape pressed just after it opens: patch in `slice-patches/calculator-escape/`, needs the owner's yes. The graphing calculator loses one too: patch in `slice-patches/graphing-calculator-escape/`, needs the owner's yes.
- In a full-screen Test, Escape leaves full screen and is counted, even when the student only wanted to close the calculator. Prototype, not for merge: `slice-patches/exam-escape-key-prototype/`. It needs a try on a school Chromebook and the owner's yes.

## Plane Space listened to with a screen reader (30 December 2026, for its lane)

The first listening here with a real screen reader: Orca 46.1 with Chromium 159 on Linux, on the lane's patches 9 to 12 (tree `8ce44637a2ce`). What Orca sent to the voice was written down; nobody heard it by ear. Not NVDA, JAWS, VoiceOver or ChromeVox, which a Chromebook has.

- The picture's name is short, Orca says "has details", and the list is read one item at a time. In exit tickets and Tests, on both routes, nothing it said told how the student's planes meet, before or after Submit.
- The status box is announced with its heading run into the first sentence: "How the planes meetA and B meet in a line." A space and a full stop are missing.
- Reading down the page, Orca says the status box's heading and skips its sentences. On a small page of our own it did the same, and read them once they were in a paragraph inside the box (WCAG 1.3.1 and 4.1.3 to be judged by the lane). Other status boxes built this way were not looked for.

**Heard again the same day, with the lane's patch 13** (tree `580ca5ac3a5b`), six pages, each with a move: the skipped sentences are now read. The announcement still loses the space after the heading ("meet.A and B"), and the voice (eSpeak) says "meet dot A and B". The space is inside the bold text; put outside it, as `</strong>{' '}`, it is kept. Tried here on their page in three roles: "How the planes meet. A and B meet in a line."

**Heard a third time, with patches 14 and 15** (tree `8da08b012705`), six pages. The space after the heading is kept. The owner's sentence (Q767) is heard as a sentence of its own, for one, two and three axes, in the list, in the status box and after a move; eSpeak pauses about 300 ms before it, and 100 to 160 ms inside the sentence before. In exit tickets and Tests nothing told how the student's planes meet. Three axes were heard in Build it only: the Turn item's planes all pass through (1, 2, 3), so there it cannot happen. Still only Orca, read from its log; not ChromeVox.
