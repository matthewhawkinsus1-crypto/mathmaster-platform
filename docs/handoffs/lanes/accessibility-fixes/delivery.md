# Accessibility fixes: delivery notes

Eleven patches and one of tests, on `main` `d542afea7b2f`. Every one is switch-ledger **box (a)**: none goes on without the owner's own yes to it.
`A11Y-0-TESTS` goes first and changes no product code; after it, each applies alone, and in any order. Nothing graded, saved or sent changes in any of them.

| Patch | sha256 | Tree, on main and `0` alone |
| --- | --- | --- |
| `A11Y-0-TESTS.patch` | `a95e6f8e780d4e77e52bde42a0b6893dba001c4449603c80f66ac2c95173601b` | `f74d2b377e7b3308da1a78ce056bcad16a6d5fe6` |
| `A11Y-A-SIGN-IN.patch` | `00652a08ba7896299410bfb57127425b4ff77e4d3715cd92fc4200207fe42a0d` | `29ab0bda2d63809d596332e7065093d2779a20f1` |
| `A11Y-B-QUESTION-CHOOSER.patch` | `d65f7ee19e4f247a8ba5b49df02c4ad9f9637e3352e11293d1dec2c9fd2b2362` | `790c2f5d6609a77a3855c77714a76b4bea4568f0` |
| `A11Y-C-MY-MATH-PATH.patch` | `ce6732a9e448d57d3045138266507d3f0bfb2ab0436f6bfc1b256d37823e4d1c` | `77e6e129b855b1a6f73b00235b7edde63525fa04` |
| `A11Y-D-GRADEBOOK.patch` | `9755b2f1d1f3ae531fcef6051eca3a4b16a57b76cdeef09450c5eb4214968b6a` | `ec01068becf9adecd52220fdd31179cefda1e139` |
| `A11Y-E-TEACHER-NAVIGATION.patch` | `8b591b37ff51a18ab4a3499b967afa6036b006ec2a248f9fbf8c73c1fad51919` | `cb54953579d5fda9f497e3104702f2b090c5eb0d` |
| `A11Y-F-PRE-FLIGHT.patch` | `ca38ed5c1b1870986adcb09a44eb1da96a356691ee79c4660bf26bd43dd659b7` | `490e7a964814d61ba7d036c62840dc22649da8fb` |
| `A11Y-G-LIVE-CHALLENGE.patch` | `903b5086a68833e2fe6a20fdc29180efd8126598598199f9c3e0afed17419de9` | `df60c02e2a0091a91600a37b895e8e6a031a69a2` |
| `A11Y-H-FOCUS-AFTER.patch` | `10e0541345267a1161b55c531c4187c1581091f283535adfb56d396c7099d59c` | `f84b77386c3c4d70cf00fd53f05fb7db477c45aa` |
| `A11Y-I-COLOURS.patch` | `75bcc41953042ef8e089efd88459eb0f5b7c7d700d6cbbed9118b2b693ca01f4` | `0365cda9d706bf6aeba18660697943b066d35dba` |
| `A11Y-J-ZOOM-200.patch` | `1d3b1e7a3d93ce8a25f5c44210397d16df7522713d4aa2d66fb6ccac58a0aaa0` | `bc1e9043806fafeefa2026e2684baf80f037ba95` |
| `A11Y-K-PATH-LETTERS.patch` | `a974f61992f382d16f9014e01e7ca1da4ebf40223448abed3323e7ebd6bd0079` | `9490160a77378386ffd5e2eec0d01d271827dfd1` |

## Gates, on the final tree `24a55225e0b27cee6206b9f530b0387aa6de38bb` (`0`, then A to K)

| Gate | Result |
| --- | --- |
| The new browser cases | **main: 28 of 31 fail; with the patches: 31 of 31 pass.** The three that pass on main are the readers' own check on planted faults, and two guards (F5-mouse, F23-press) |
| Each patch alone on main and `0` | applies; ledger, lint, `audit:theme-colors`, build and first-load budget exit 0, all twelve |
| The stack | gives exactly the final tree; the ledger against main exits 0 |
| First load, as written | sign-in +787 bytes, a student's Home +1,905, a teacher's Home +2,550 |
| First load, as downloaded | sign-in +224 bytes, a student's Home +603, a teacher's Home +854. **Not the zero aimed for**; within the budget, whose baseline is not touched |
| Full `npm run -s test:platform` | still running |
| Existing browser drivers | still running |
| Mathematics to a screen reader | the same words before and after: `radio "3x plus 12"`; the math box "Slope", described "1 over 2" |

**Beside other lanes' patches.** Nine waiting patches touch the same files. None collides in code. Each adds a row to the same new ledger record, so whichever goes on second
needs its row put in by hand: LIVE-CHALLENGE-SOUND (G), SOLVER-SUPPORT-4 (F), TEACHER-SEES-OWN-CLASSES (D, E, F), PATH-KEEPS-TYPED-ANSWER (C), WARMUP-CLOSED-WORDS and
question-frame 05-A (B), open-administration-for-a-teacher (E), SECURE-TEST-NEXT-SAVES (H), SUBMIT-GRADES-WHAT-IS-SHOWN (I).

**Not covered.** No screen reader was run: the tests read what the browser hands to one. Chromium on Linux only; no Chromebook. Zoom is imitated by window size.

## A. The sign-in screen

**This needs the owner's own yes.** A failed sign-in brings its words into the window. Two PINs that differ are marked on the PIN box. Opening or closing "email sign-in" takes the keyboard with it.

![At 200% zoom. The words in the red box are the test page's own stand-in; a student sees the real message, which is shorter.](pictures/a-sign-in-200.png)
*At 200% zoom. The words in the red box are the test page's own stand-in; a student sees the real message, which is shorter.*

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F4 | 3.3.1 | a refused PIN is on the screen at 200% zoom, the second time too | FAIL: drawn from y=-247 to y=-119 of 384; then drawn from y=-247 to y=-119 of 384 | PASS: drawn from y=0 to y=128 of 384; then drawn from y=0 to y=128 of 384 |
| F15a | 3.3.1, 1.3.1 | two PINs that differ: the box is marked wrong, and says why | FAIL: before: invalid=false; after: invalid=false, described by "" | PASS: before: invalid=false; after: invalid=true, described by "The two PINs do not match. Type the same one twice." |
| F14 | 2.4.3 | a teacher who asks for email and password is in the Email box, and back again on the way in | FAIL: focus on body, then on body | PASS: focus on input "email", then on button "Use email and password instead" |

## B. "Choose a question"

**This needs the owner's own yes.** With the keyboard, an arrow key looks through the list and Enter opens the question; before, one arrow press left the question you were on. By mouse nothing changes.

![One press of the down arrow.](pictures/b-question-chooser.png)
*One press of the down arrow.*

Someone who used the arrow keys to jump at once now presses Enter as well; a small note under the list says so.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F5 | 3.2.2 | arrow keys move through "Choose a question" without leaving it, and Enter opens the question chosen | FAIL: after three arrows focus is on math-field "Slope", the page moved, the list read Classwork Q2 then Classwork Q2 then Classwork Q2; Enter went from question 1 to 2; told "" | PASS: after three arrows focus is on select "Choose a question", the page stayed, the list read Classwork Q2 then Classwork Q1 then Classwork Q2; Enter went from question 1 to 2; told "Use the arrow keys to look through the questions, then press Enter to open one." |
| F5-leave | 3.2.1 | leaving the list without Enter leaves the student where they were | FAIL: Classwork Q1, question 1 before; Classwork Q2, question 2 after | PASS: Classwork Q1, question 1 before; Classwork Q1, question 1 after |
| F5-mouse | 3.2.2 | a choice made in the open list still goes at once | PASS: the page went to the question chosen | PASS: the page went to the question chosen |

## C. My Math Path

**This needs the owner's own yes.** The result of a try is no longer behind the button on a short screen. Each skill in the list is a heading, which looks the same.

![A window 633 px high.](pictures/c-path-result-633.png)
*A window 633 px high.*

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F3 | 3.3.1 | "Not yet. Try again." is clear of the button at the heights of a school Chromebook | FAIL: 0% hidden at 560, 79% hidden at 600, 78% hidden at 633, 0% hidden at 681, 0% hidden at 768 | PASS: 0% hidden at 560, 0% hidden at 600, 0% hidden at 633, 0% hidden at 681, 0% hidden at 768 |
| F20 | 1.3.1 | every skill on My Math Path is a heading under its topic | FAIL: 14 skills shown, 0 level-4 headings (the first: "none") | PASS: 14 skills shown, 14 level-4 headings (the first: "Domain and range of linear functions") |

## D. The gradebook

**This needs the owner's own yes.** Opening a student, and going back, keep the keyboard's place. Each row is named by its student. Choosing a filter is said aloud.

Nothing to see for a mouse user.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F7 | 2.4.3 | "Details" takes the keyboard to the student, and "Back to class list" back to their row | FAIL: after Details: body; after Back: body, not in the student's row | PASS: after Details: h3 "Ellis, Gray · Systems of Equations — Lesson 3: Elimination"; after Back: button "Details for Ellis, Gray", in the same student's row |
| F16 | 1.3.1 | each row of scores is headed by its student, and each "Details" button names one | FAIL: 8 students, 0 row headers, 1 different names on 8 buttons (the first: "Details") | PASS: 8 students, 8 row headers, 8 different names on 8 buttons (the first: "Details for Brooks, Zion") |
| F17 | 4.1.3 | a progress filter says how many students it shows | FAIL: 3 rows shown; heard nothing | PASS: 3 rows shown; heard "Showing 3 students: in progress." |

## E. The teacher's navigation

**This needs the owner's own yes.** The first time a screen is opened, the page no longer goes blank: the old screen and the navigation stay until the new one is ready, with "Opening the screen…" if it takes long enough to notice. Long names in the navigation wrap rather than being cut.

![A slow connection, Analytics chosen.](pictures/e-opening-a-screen.png)
*A slow connection, Analytics chosen.*

`F23-press` passes on main too: it guards a fault this patch would have brought in, which an existing journey caught (a quick second press landed on the old screen). `appShellSplit.test.mjs` pins the exact list of hooks the workspace calls; the one new name is added to it, as earlier work did, and it is as exact as before.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F23 | 2.4.3 | opening a screen for the first time keeps the navigation and the keyboard, and says so | FAIL: Assignments: the navigation went away, focus on body, heard nothing; Analytics: the navigation went away, focus on body, heard nothing | PASS: Assignments: the navigation stayed, focus on button "📄 Assignments", heard "Opening the screen…", "The screen is open."; Analytics: the navigation stayed, focus on button "📈 Analytics", heard "Opening the screen…", "The screen is open." |
| F23-press | 2.4.3 | a press while a screen opens does not land on the screen before it | PASS: Analytics opened | PASS: Analytics opened |
| F19 | 1.4.12 | the names in the navigation are whole with the criterion's text spacing | FAIL: 23 names, 6 cut: Curriculum Pacing, Attendance History, Discipline Tracker, Demo Experience, Class & Bell Schedule, Google Classroom | PASS: 23 names, 0 cut |

## F. Pre-Flight

**This needs the owner's own yes.** The box a problem is about is marked and tied to its words. The outline on Close can be seen. Each "Why" says which question it is for.

![Tab to Close.](pictures/f-close-ring.png)
*Tab to Close.*

What stops an assignment from being created, and the words, are unchanged.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F8 | 2.4.7 | the review's Close has a keyboard ring of 3:1 or more, light and dark | FAIL: 1:1 light, 2.62:1 dark | PASS: 4.51:1 light, 4.51:1 dark |
| F15b | 3.3.1 | an empty title and a late date before the due date are marked, each with its own reason | FAIL: title: not marked, ""; late date: not marked, ""; due date: not marked; the title given: not marked | PASS: title: marked, "Give the assignment a title."; late date: marked, "The final late due date must be after the regular due date."; due date: not marked; the title given: not marked |
| F18 | 2.4.6 | each "Why" of the adaptive preview says which question | FAIL: 17 buttons, 1 different names: "Why", "Why" | PASS: 17 buttons, 17 different names: "Why, question 1", "Why, question 2" |

## G. Live Challenge

**This needs the owner's own yes.** A screen reader is given the last ten seconds, the result and the end of the challenge. The outline on "Read aloud" can be seen. The dot beside the player count pulses three times and stops.

![Tab to Read aloud.](pictures/g-read-aloud-ring.png)
*Tab to Read aloud.*

The words are the ones already on the screen. Nothing about time, points or answers changes.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F10 | 4.1.3 | the last ten seconds and the end of the time are said, and the keyboard goes to the words | FAIL: heard nothing; focus on body | PASS: heard "10 seconds left", "Time is up! The results are coming."; focus on div "Time is up! The results are coming." |
| F11 | 2.2.2 | the dot beside "players in" is still within five seconds | FAIL: it beats for Infinity s and is still moving after 5 | PASS: it beats for 4.2 s and is still after 5 |
| F12 | 1.4.11 | "Read aloud" on the round's banner has a keyboard ring of 3:1 or more | FAIL: 1.91:1 light, 5.01:1 dark, at the banner's nearest colour | PASS: 8.62:1 light, 8.62:1 dark, at the banner's nearest colour |
| F24 | 4.1.3 | the end of the game is read: the keyboard goes to "Challenge complete" | FAIL: focus on body | PASS: focus on h2 "CHALLENGE COMPLETE" |

## H. What closes or ends

**This needs the owner's own yes.** The keyboard goes to "Test submitted" after a secure test, back to References when that is closed, and to the new step after "Next step".

Nothing to see for a mouse user.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F13 | 2.4.3 | a submitted secure test puts the keyboard on "Test submitted" | FAIL: focus on body | PASS: focus on h1 "Test submitted" |
| F25 | 2.4.3 | closing the STAAR view's References puts the keyboard back on its button | FAIL: after Escape: body; after ✕: body | PASS: after Escape: button "References"; after ✕: button "References" |
| G1 | 2.4.3 | "Next step" puts the keyboard on the new step's heading where the button itself goes dead | FAIL: on "Step 2. Solve on the balance workspace", the button is dead; focus on body | PASS: on "Step 2. Solve on the balance workspace", the button is dead; focus on h4 "Step 2. Solve on the balance workspace" |

## I. Colours

**This needs the owner's own yes.** The math answer box has an outline you can see. The edges of text boxes and lists are darker. "Not quite" is a more readable red.

![The answer box with the keyboard in it, and the words after a miss.](pictures/i-answer-box.png)
*The answer box with the keyboard in it, and the words after a miss.*

![Text boxes and lists.](pictures/i-boxes.png)
*Text boxes and lists.*

This one shows on nearly every screen. F1 was worse than the review found: the box's wrapper cut the outline off on three sides, and on its keys button too. Main has a rule for the edges of boxes, but boxes that set their own pale edge escaped it.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F1 | 1.4.11, 2.4.7 | the math answer box and its keys button have a whole keyboard ring of 3:1 or more | FAIL: light: box 1.61:1 with 1 of 4 sides, button 4.51:1 with 1; dark: box 2.35:1 with 1 of 4 sides, button 9.7:1 with 1 | PASS: light: box 4.51:1 with 4 of 4 sides, button 4.51:1 with 4; dark: box 8.57:1 with 4 of 4 sides, button 9.7:1 with 4 |
| F2 | 1.4.11 | the edge of every text box and list is 3:1 or more | FAIL: light: 5 boxes, the faintest 1.23:1 ("Search assignments"); dark: 5, 1.38:1 ("Search assignments") | PASS: light: 5 boxes, the faintest 3.31:1 ("Search assignments"); dark: 5, 3.67:1 ("Search assignments") |
| F29 | 1.4.3 | "Not quite. You have 2 tries left." is 4.5:1 or more | FAIL: 4.05:1 light, 6.32:1 dark | PASS: 6.68:1 light, 8.89:1 dark |

## J. 200% zoom

**This needs the owner's own yes.** "More", above a question, is a whole word on a zoomed laptop.

![200% zoom.](pictures/j-more-200.png)
*200% zoom.*

**Only the part that fails WCAG.** The rest of F6, the little room the bars leave, is not changed: the layout belongs to the question-frame lane, and it is a finding for them.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F6 | 1.4.4 | "More" is a whole word above a question at 200% and 250% | FAIL: at 200% it has 56 px and needs 65; at 250% it has 44 px and needs 65 | PASS: at 200% it has 65 px and needs 65; at 250% it has 65 px and needs 65 |

## K. My Math Path's letters

**This needs the owner's own yes.** The letters A to D were white on white, **for every student in the light theme**, until a choice was picked. They can be read now. For a student whose plan has high contrast, the question is dark on light throughout, instead of white boxes on a black card.

![Every student.](pictures/k-path-letters.png)
*Every student.*

![A student whose plan has high contrast.](pictures/k-path-high-contrast.png)
*A student whose plan has high contrast.*

F38 is from the review's seventh part (22 December). It met the letters only with high contrast on; they are lost without it too.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F38-letters | 1.4.3 | the letters A to D on choices not chosen yet are 4.5:1 or more, for every student | FAIL: light: 4 read, the faintest 1:1 "A", 1:1 "B"; dark: 4 read, the faintest 16.68:1 "A", 16.68:1 "B" | PASS: light: 4 read, the faintest 16.1:1 "A", 16.1:1 "B"; dark: 4 read, the faintest 15.28:1 "A", 15.28:1 "B" |
| F38 | 1.4.3 | with "High contrast", every word on the question is 7:1 or more | FAIL: light: 18 read, the faintest 1:1 "A", 1:1 "B"; dark: 18 read, the faintest 9.7:1 "Vocabulary", 9.7:1 "📖" | PASS: light: 18 read, the faintest 7.85:1 "Vocabulary", 7.85:1 "📖"; dark: 18 read, the faintest 9.7:1 "Vocabulary", 9.7:1 "📖" |
