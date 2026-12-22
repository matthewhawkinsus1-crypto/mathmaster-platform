# Accessibility fixes: delivery notes

Nineteen patches and one of tests, on `main` `4d3a1e29f206`. The letters on My Math Path come first, then the teacher's, then sign-in, then what students see. Every one is switch-ledger **box (a)**: none goes on without the owner's own yes to it.
`A11Y-0-TESTS` goes first and changes no product code; after it A to K, and P, each apply alone and in any order; S goes on after K, and L after I; **then M, N, O, P, Q, R, in that order.** None is behind a switch. Nothing graded changes in any of them. Only N, Q and R change anything saved: one version number in a new support record.

| Patch | sha256 | Tree, on main and `0` alone (S: with K; L: with I; M, N, O, Q, R: on all before them) |
| --- | --- | --- |
| `A11Y-0-TESTS.patch` | `48c37c6a7b58d9da1b4ea3fd2102950e72f3206887b48d225c089b6046d80e7d` | `3052c6b0ff28e388c118307993ef034420813a08` |
| `A11Y-K-PATH-LETTERS.patch` | `c70977194f887e5a4b6322163cefc8e976417f8039f5ad74a8c486720af0c628` | `6b4d16fb99f5bc7d4ada0a57cbc300e83315afc8` |
| `A11Y-E-TEACHER-NAVIGATION.patch` | `c4620e337d8ed28e076329cff4deff0da7b90560860f2b624e84097806d5f6c3` | `8657539598969d0b9c11ba641d2e4b88c80965bf` |
| `A11Y-D-GRADEBOOK.patch` | `459e5176e46ea8548f83cbb03c03b4f49ae8ca947620fd2936b94d0b8fc7bfbf` | `6623afcd5ccb4172b149f09bd186bf33997afaca` |
| `A11Y-F-PRE-FLIGHT.patch` | `ca38ed5c1b1870986adcb09a44eb1da96a356691ee79c4660bf26bd43dd659b7` | `3da2696cac3165b4bea904fdb40c66ce642a50e7` |
| `A11Y-R-EARLIER-RECORDS.patch` | `7433e50546ebf51391dab5e8166882c895eac37171599f54ac8f824e68e1d20f` | `f635f78949c1dcb0d28e64191c73d6d006cb60f6` |
| `A11Y-A-SIGN-IN.patch` | `00652a08ba7896299410bfb57127425b4ff77e4d3715cd92fc4200207fe42a0d` | `9754b03189ceff659403c36f06ba6bebe2f1abc3` |
| `A11Y-M-LARGER-TEXT.patch` | `ff148369c7793cdb9aeca670877c1cd6e1bc281b4eda5a906f5a159095ada92e` | `1878288d1e73beb856c2334420ba79bb994ff77a` |
| `A11Y-N-LARGER-TEXT-RECORD.patch` | `89bad2ebe411c9c454dbde81ef97499dd6b80a885102f95f707dbda6949aac1a` | `39eb9b1db82a1cd1fdce8a5d52768bf644aa2214` |
| `A11Y-O-HIGH-CONTRAST.patch` | `be42266e55042020ed3da9001af8ff9cf5776abf1401c0faf543960a9d01a41d` | `8c02599854414e1dc676398438b1c2328dcfc5f4` |
| `A11Y-P-YOUR-TURN.patch` | `9258ca8e4977ce4a0f47fc1d32ebf515c1417c148298d9be2d9c677c4db44f0e` | `041eb303b86ad4f5f71481cdef2bf35252302b7e` |
| `A11Y-Q-DECLUTTER.patch` | `0c5a786f02c501e15e0f1485a2a4754eb63a86d214da27b84215bb1e9d226df7` | `d6a6fd2309880b7418a1233cb7fc86d8e4ed9f17` |
| `A11Y-I-ANSWER-BOX.patch` | `c79975a0ab9fb8eb87c385a2243565d041032c330168d7eb7915c27a15bf6ec3` | `852fa759fb2e39ba13512ba99244e65810fb6393` |
| `A11Y-L-BOX-EDGES.patch` | `45c56fb3d35b1a661e3c88e6837d1bc2c37bce9f56222dd3074650c68a225987` | `74c21dcf353204582a9e0600ca39057899dd9a08` |
| `A11Y-B-QUESTION-CHOOSER.patch` | `6b8f007d1d6af5a4842f06bc02ef364d45bb5cf03f097ad4383c549ac5fd7c0c` | `a9b3adb05c027281a293fbef8218e7e56df13f6b` |
| `A11Y-H-FOCUS-AFTER.patch` | `9765e47b333d58253f5c5ffab9131216d8e535d997fdf364f5bbe372eb5647fa` | `61e4953db23b6a9d1382729c88a2f40d2d894540` |
| `A11Y-S-PATH-HIGH-CONTRAST.patch` | `f2844f32228798cd304f68d3530c69462686d7967dcbb23ba8b1e91b53ec1f0c` | `2b2d4d10d6634e36745f97c427e146c062f1175b` |
| `A11Y-C-MY-MATH-PATH.patch` | `ce6732a9e448d57d3045138266507d3f0bfb2ab0436f6bfc1b256d37823e4d1c` | `99cfedaf37227a6a1cf393e3d198e5e3838a308c` |
| `A11Y-G-LIVE-CHALLENGE.patch` | `df02729e88224c3219e7c1181f84ac0afb51b174a57314178f5c0ad9566c9794` | `5ece0768cac31a343785d306049b1a2488545c17` |
| `A11Y-J-ZOOM-200.patch` | `1d3b1e7a3d93ce8a25f5c44210397d16df7522713d4aa2d66fb6ccac58a0aaa0` | `e1e7ab511c44cc724de802de0374c31f8098de18` |

## Gates, on the final tree `f635f78949c1dcb0d28e64191c73d6d006cb60f6` (`0`, then A to K, S, then L to R)

| Gate | Result |
| --- | --- |
| The new browser cases | **main: 43 of 47 fail; with the patches: 47 of 47 pass.** The four that pass on main are the readers' own check on planted faults, and three guards (F5-mouse, F23-press, F37-125) |
| Each patch alone on main and `0` (or on those it names) | applies; ledger, lint, `audit:theme-colors`, build and first-load budget exit 0, all twenty |
| The stack | gives exactly the final tree; the ledger against main exits 0 |
| First load, as written | sign-in +1,272 bytes, a student's Home +3,510, a teacher's Home +4,251 |
| First load, as downloaded | sign-in +320 bytes, a student's Home +1,340, a teacher's Home +1,639. **Not the zero aimed for**; within the budget, whose baseline is not touched |
| Full `npm run -s test:platform` | **still running** on this code; no failure so far |
| Existing browser drivers | **still running** |
| The support record under the database rules | 22 of 22 rules tests pass in the emulator, on the cut before this one; the rules and the record's fields have not changed since |
| Mathematics to a screen reader | the same words before and after: `radio "3x plus 12"`; the math box "Slope", described "1 over 2" |

**Changed in existing tests.** None is loosened. `appShellSplit` lists one more hook by name (E). `newStudentViewBarText` expects a root exactly 20% larger for its student with larger text (M). The rest are added tests.

**Beside other lanes' patches.** Every patch on the 40 newest lane branches that goes on `4d3a1e29f206` and touches a file of mine was applied on top of the final tree: sixteen, and **none collides in code**.
They are `open-administration-for-a-teacher`, `-form-f`, BELL-OFFLINE-ANSWER-WORDS, PATH-KEEPS-TYPED-ANSWER, SECURE-TEST-NEXT-SAVES, WARMUP-CLOSED-WORDS, SOLVER-SUPPORT-4, SV-3-2, HONORS-BUILDER-OFF,
05-A, SV-0, MOVING-EQUATIONS, TIPS-RENAME, TEACHER-SEES-OWN-CLASSES, OPEN-FULL-STUDENT-RECORD and LIVE-CHALLENGE-SOUND. A ledger record can collide where both add a row; whichever goes on second needs its row put in by hand. A patch that does not go on this main was not tried.

**Not covered.** No screen reader was run: the tests read what the browser hands to one. Chromium on Linux only; no Chromebook. Zoom is imitated by window size.

## K. My Math Path's letters

**This needs the owner's own yes.** The letters A to D on a choice not picked yet were white on white, **for every student in the light theme**. They can be read now.

**Where:** a multiple-choice question on My Math Path, light theme, every width.

![Every student.](pictures/k-path-letters.png)
*Every student.*

One line of code. This is F49 in the review's eleventh part, and F38's letters. **First in the order, on its own**, as the integrator asked.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F38-letters | 1.4.3 | the letters A to D on choices not chosen yet are 4.5:1 or more, for every student | FAIL: light: 4 read, the faintest 1:1 "A", 1:1 "B"; dark: 4 read, the faintest 16.68:1 "A", 16.68:1 "B" | PASS: light: 4 read, the faintest 16.1:1 "A", 16.1:1 "B"; dark: 4 read, the faintest 15.28:1 "A", 15.28:1 "B" |

## E. The teacher's navigation

**This needs the owner's own yes.** The first time a screen is opened, the page no longer goes blank: the old screen and the navigation stay until the new one is ready, with "Opening the screen…" if it takes long enough to notice. Long names in the navigation wrap rather than being cut.

**Where:** every teacher screen the first time it is opened, classic and new teacher view; the wrapped names in the classic view.

![A slow connection, Analytics chosen.](pictures/e-opening-a-screen.png)
*A slow connection, Analytics chosen.*

`F23-press` passes on main too: it guards a fault this patch would have brought in, which an existing journey caught (a quick second press landed on the old screen). `appShellSplit.test.mjs` pins the exact list of hooks the workspace calls; the one new name is added to it, as earlier work did, and it is as exact as before.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F23 | 2.4.3 | opening a screen for the first time keeps the navigation and the keyboard, and says so | FAIL: Assignments: the navigation went away, focus on body, heard nothing; Analytics: the navigation went away, focus on body, heard nothing | PASS: Assignments: the navigation stayed, focus on button "📄 Assignments", heard "Opening the screen…", "The screen is open."; Analytics: the navigation stayed, focus on button "📈 Analytics", heard "Opening the screen…", "The screen is open." |
| F23-new | 2.4.3 | the same in the new teacher view | FAIL: the navigation went away, focus on body, heard nothing | PASS: the navigation stayed, focus on button "Grading", heard "Opening the screen…", "The screen is open." |
| F23-press | 2.4.3 | a press while a screen opens does not land on the screen before it | PASS: Analytics opened | PASS: Analytics opened |
| F19 | 1.4.12 | the names in the navigation are whole with the criterion's text spacing | FAIL: 23 names, 6 cut: Curriculum Pacing, Attendance History, Discipline Tracker, Demo Experience, Class & Bell Schedule, Google Classroom | PASS: 23 names, 0 cut |

## D. The gradebook

**This needs the owner's own yes.** Opening a student, and going back, keep the keyboard's place. Each row is named by its student. Choosing a filter is said aloud.

**Where:** the gradebook, classic and new teacher view, by keyboard or screen reader.

Nothing to see for a mouse user.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F7 | 2.4.3 | "Details" takes the keyboard to the student, and "Back to class list" back to their row | FAIL: after Details: body; after Back: body, not in the student's row | PASS: after Details: h3 "Ellis, Gray · Systems of Equations — Lesson 3: Elimination"; after Back: button "Details for Ellis, Gray", in the same student's row |
| F16 | 1.3.1 | each row of scores is headed by its student, and each "Details" button names one | FAIL: 8 students, 0 row headers, 1 different names on 8 buttons (the first: "Details") | PASS: 8 students, 8 row headers, 8 different names on 8 buttons (the first: "Details for Brooks, Zion") |
| F17 | 4.1.3 | a progress filter says how many students it shows | FAIL: 3 rows shown; heard nothing | PASS: 3 rows shown; heard "Showing 3 students: in progress." |
| F7-new | 2.4.3 | in the new view, "Details" takes the keyboard to the student, and "Back to class list" back to their row | FAIL: after Details: body; after Back: body, not in the student's row | PASS: after Details: h3 "Ellis, Gray · Systems of Equations — Lesson 3: Elimination"; after Back: button "Details for Ellis, Gray", in the same student's row |
| F16-new | 1.3.1 | in the new view, each row of scores is headed by its student, and each "Details" button names one | FAIL: 8 students, 0 row headers, 1 different names on 8 buttons (the first: "Details") | PASS: 8 students, 8 row headers, 8 different names on 8 buttons (the first: "Details for Brooks, Zion") |
| F17-new | 4.1.3 | in the new view, a progress filter says how many students it shows | FAIL: 3 rows shown; heard nothing | PASS: 3 rows shown; heard "Showing 3 students: in progress." |

## F. Pre-Flight

**This needs the owner's own yes.** The box a problem is about is marked and tied to its words. The outline on Close can be seen. Each "Why" says which question it is for.

**Where:** the Pre-Flight review, both teacher views.

![Tab to Close.](pictures/f-close-ring.png)
*Tab to Close.*

What stops an assignment from being created, and the words, are unchanged.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F8 | 2.4.7 | the review's Close has a keyboard ring of 3:1 or more, light and dark | FAIL: 1:1 light, 2.62:1 dark | PASS: 4.51:1 light, 4.51:1 dark |
| F15b | 3.3.1 | an empty title and a late date before the due date are marked, each with its own reason | FAIL: title: not marked, ""; late date: not marked, ""; due date: not marked; the title given: not marked | PASS: title: marked, "Give the assignment a title."; late date: marked, "The final late due date must be after the regular due date."; due date: not marked; the title given: not marked |
| F18 | 2.4.6 | each "Why" of the adaptive preview says which question | FAIL: 17 buttons, 1 different names: "Why", "Why" | PASS: 17 buttons, 17 different names: "Why, question 1", "Why, question 2" |

## R. What earlier records say

**This needs the owner's own yes.** In a teacher's support evidence report, a record of larger text, high contrast or decluttered interface made **before** these patches carries the owner's sentence on what it really gave (Q184). It is added when the record is read: **no stored record is changed**, and no count changes.

**Where:** the support evidence report, the support timeline and the case review's support tab; both teacher views.

![The report on a made-up student, with one earlier record of each. ("0 of 0 eligible" is because this student's plan does not list them.)](pictures/r-earlier-records.png)
*The report on a made-up student, with one earlier record of each. ("0 of 0 eligible" is because this student's plan does not list them.)*

For audit six too, as a records patch. **Goes on after Q, and in the same release as M, O and Q:** from then on a new record of these three is marked version 2, high contrast included, and that must be true when it is written. The sentences are in one constant, word for word. **On paper they cannot be seen yet: on main this report prints blank** (the polish walk's item 82). The polish-fixes lane has built the fix, SUPPORT-REPORT-PRINTS; with the same rule, tried here, the sentences print.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| Q184 | none: what a record says | a record made before the change says what was given, and a new record does not | FAIL: times each sentence is there, earlier record: 0, 0, 0; new record: 0, 0, 0 | PASS: times each sentence is there, earlier record: 3, 3, 3; new record: 0, 0, 0 |

## A. The sign-in screen

**This needs the owner's own yes.** A failed sign-in brings its words into the window. Two PINs that differ are marked on the PIN box. Opening or closing "email sign-in" takes the keyboard with it.

**Where:** the sign-in screen, both roles, every width.

![At 200% zoom. The words in the red box are the test page's own stand-in; a student sees the real message, which is shorter.](pictures/a-sign-in-200.png)
*At 200% zoom. The words in the red box are the test page's own stand-in; a student sees the real message, which is shorter.*

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F4 | 3.3.1 | a refused PIN is on the screen at 200% zoom, the second time too | FAIL: drawn from y=-247 to y=-119 of 384; then drawn from y=-247 to y=-119 of 384 | PASS: drawn from y=0 to y=128 of 384; then drawn from y=0 to y=128 of 384 |
| F15a | 3.3.1, 1.3.1 | two PINs that differ: the box is marked wrong, and says why | FAIL: before: invalid=false; after: invalid=false, described by "" | PASS: before: invalid=false; after: invalid=true, described by "The two PINs do not match. Type the same one twice." |
| F14 | 2.4.3 | a teacher who asks for email and password is in the Email box, and back again on the way in | FAIL: focus on body, then on body | PASS: focus on input "email", then on button "Use email and password instead" |

## M. Larger text

**This needs the owner's own yes.** For a student whose plan has larger text (inclusion turns it on too), **every word on every screen is 20% larger**: the question, its math, the answer box, tools, hints and tests. Until now only some buttons grew, and a few by far more than 20%: **those few (the toolbar's names, More, Language tools, a box's title) become smaller than they are now for this student.** On a phone the bars above the question take about 43 px more. Labels drawn inside a graph keep their size. Nobody else sees a change.

**Where:** every student screen, for a student with larger text, both themes, every width.

![A lesson question for a student with larger text.](pictures/m-larger-text.png)
*A lesson question for a student with larger text.*

![The same on a phone.](pictures/m-larger-text-phone.png)
*The same on a phone.*

Goes on after L. The page's root grows, once, so the STAAR view's own zoom and the browser's text size still multiply it. The new student view has large-text rules of its own, which would double this and must come out before its switch goes on. Its three lanes have agreed: the frame lane in its 1c, the question frame in 05-G, the screens after this patch is on main.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F37-1366 | n/a | "Larger text" makes every word larger, once, at 1366 by 768 | FAIL: student-home: 1 of 27 grew by a fifth ("Skip to main content" ×1, "Oakley Garza • Period 3" ×1, "0 Class Points" ×1, "Class Points" ×1, "Not you?" ×1, "Log Out" ×1); student-assignments: 2 of 33 grew by a fifth ("Skip to main content" ×1, "Assignments" ×1, "Oakley Garza • Period 3" ×1, "0 Class Points" ×1, "Class Points" ×1, "No | PASS: student-home: 27 of 27 grew by a fifth; student-assignments: 33 of 33 grew by a fifth; completed-section: 61 of 61 grew by a fifth; student-grades: 90 of 90 grew by a fifth; my-math-path: 107 of 107 grew by a fifth |
| F37-390 | n/a | "Larger text" makes every word larger, once, at 390 by 844 | FAIL: student-home: 1 of 25 grew by a fifth ("Skip to main content" ×1, "Oakley Garza • Period 3" ×1, "0 Class Points" ×1, "Class Points" ×1, "Log Out" ×1, "Welcome, Oakley Garza" ×1); student-assignments: 0 of 30 grew by a fifth ("Skip to main content" ×1, "Assignments" ×1, "Oakley Garza • Period 3" ×1, "0 Class Points" ×1, "Class Po | PASS: student-home: 25 of 25 grew by a fifth; student-assignments: 30 of 30 grew by a fifth; completed-section: 47 of 47 grew by a fifth; student-grades: 88 of 88 grew by a fifth; my-math-path: 106 of 106 grew by a fifth |
| F37-path | n/a | "Larger text" makes every word of a My Math Path question larger, once | FAIL: 1366: 0 of 31 ("The distributive property wi" ×1, "Question 2 of 5 · 3 tries le" ×1, "TEKS A.10D ›" ×1, "›" ×1, "CCMR connection · 4 assessme" ×1); 390: 0 of 31 ("The distributive property wi" ×1, "Question 2 of 5 · 3 tries le" ×1, "TEKS A.10D ›" ×1, "›" ×1, "CCMR connection · 4 assessme" ×1) | PASS: 1366: 31 of 31; 390: 31 of 31 |
| F37-staar | n/a | "Larger text" and the STAAR view's own zoom both apply, at every zoom | FAIL: 5 zooms, 17/21.93/28.2897/36.4937/47.0769 px, became 17/21.93/28.2897/36.4937/47.0769 px | PASS: 5 zooms, 17/21.93/28.2897/36.4937/47.0769 px, became 20.4/26.316/33.9476/43.7925/56.4923 px |
| F37-tools | n/a | the root size reaches a secure test, the big tools, the calculator, a hint and a Live Challenge | FAIL: secure test: 0 of 19 grew by a fifth ("My assignments" ×1, "Certification Unit 3 Test" ×1, "Question 1 of 25 ▾" ×1, "▾" ×1, "Time left 37:57. Hide the ti" ×1, "☆ Mark for review" ×1); step-algebra: 0 of 43 grew by a fifth ("Hide task" ×1, "YOUR TASK" ×1, "Solve 3x − 5 = 10." ×1, "Open the learning goal for t" ×1, "›" ×1, "⤢ Open | PASS: secure test: 19 of 19 grew by a fifth; step-algebra: 43 of 43 grew by a fifth; graphing: 35 of 35 grew by a fifth; table-workbench: 47 of 47 grew by a fifth; Calculator: 61 of 61 grew by a fifth; Hint: 61 of 61 grew by a fifth; Live Challenge: 36 of 36 grew by a fifth |
| F37-125 | 1.4.10 | with "Larger text" at 125% zoom on a laptop, the toolbar stays one row and an answer box that is pressed is clear of it | PASS: the box is 310 to 379, the toolbar starts at 435 and is 71px high | PASS: the box is 298 to 373, the toolbar starts at 436 and is 70px high |

## N. What a new record of larger text says

**This needs the owner's own yes.** **Nothing on any screen changes.** A new "Larger text: provided" record also says version 2, when the page really is larger, so a report can one day tell it from the older records, which were made when only buttons grew. R is what reads it.

**Where:** nowhere.

For audit six, as a records patch. Goes on after M. An existing field (`details.algorithmVersion`), so no database rule changes: 22 of 22 rules tests pass in the emulator, one of them new. The record has an id of its own; no stored record is changed. My Math Path's attempts carry no such mark.

## O. High contrast in the dark theme

**This needs the owner's own yes.** For a student whose plan has high contrast (inclusion turns it on too), the edges of buttons and boxes are near white in the dark theme. They were black on a dark page, 1.26:1, fainter than with no support at all.

**Where:** an assignment, for a student with high contrast, in the dark theme.

![A lesson question, dark theme, for a student with high contrast.](pictures/o-high-contrast-dark.png)
*A lesson question, dark theme, for a student with high contrast.*

Goes on after N.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F39 | 1.4.11 | with "High contrast", the edge of every button and box on a question is 7:1 or more, light and dark | FAIL: light: 23 edges, the faintest 20.23:1 ("Insert stacked fraction"); dark: 23 edges, the faintest 1.26:1 ("Back to Assignments") | PASS: light: 23 edges, the faintest 15.51:1 ("Insert stacked fraction"); dark: 23 edges, the faintest 14.94:1 ("Insert stacked fraction") |

## P. After a worked example

**This needs the owner's own yes.** When a worked example closes on work with nothing to type in, the keyboard is on the heading of the work, and one Tab goes into it. It was on Hint, at the bottom of the page (the owner's yes to Q183).

**Where:** a question whose worked example has just closed, in work with nothing to type in; both student views, every width, both themes.

![Just after "Your turn" on Graph a line.](pictures/p-your-turn.png)
*Just after "Your turn" on Graph a line.*

It reaches every tool with no typing box, not only the two the owner named (Graph a line, Step by step). In Step by step the label above the work becomes a heading for a screen reader; it looks the same.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F40 | 2.4.3 | when a worked example closes on Graph a line and on Step by step, the keyboard is on the heading of the work, and Tab goes into the work | FAIL: Graph a line: button "Hint", then Tab: button "More"; Step by step: button "Hint", then Tab: button "More" | PASS: Graph a line: h2 "Systems Workspace", then Tab: svg "Student-constructed graph of the inequality. Plot boundary p"; Step by step: div "Target: isolate x", then Tab: button "Simplify" |

## Q. "Decluttered interface"

**This needs the owner's own yes.** For a student whose plan has it (**inclusion turns it on too**), the owner's list (Q191) goes. **On a question:** the lesson's header but its due times, the points, the number buttons; Undo, Scratchpad, the reference sheet and Notes move into More. **On Home:** the points and Finished. **On My Math Path:** the reason lines and the topics. Nobody else sees a change.

**Where:** a question, Home and My Math Path, for a student with a decluttered interface; both student views, every width, both themes.

![A question.](pictures/q-declutter.png)
*A question.*

![A question on a phone.](pictures/q-declutter-phone.png)
*A question on a phone.*

![Home.](pictures/q-declutter-home.png)
*Home.*

![My Math Path.](pictures/q-declutter-path.png)
*My Math Path.*

Always kept: the task, Submit, tries left, save status, due times, every other support. **The tries left, which this support used to hide, are shown again.** Each hidden thing has another way to it: the question list, More, Assignments and Grades, "Browse all topics". One thing is wider than the list: the points go from every student screen, because one bar draws them. A new record says version 2, as larger text's does. Goes on after P; in the new student view's frame it was checked on Home and a question, at 1366 and 390, not on My Path.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F41 | none, the support itself | at 1366 wide, "Decluttered interface" hides its list, keeps the rest, and nobody else's screen changes | FAIL: a question: points is still there, grade so far is still there, number buttons is still there, Scratchpad is still there; Home: points is still there, Finished is still there; My Math Path: points is still there, reason lines is still there, topics is still there | PASS: a question: as listed; Home: as listed; My Math Path: as listed |
| F41-390 | none, the support itself | at 390 wide, "Decluttered interface" hides its list, keeps the rest, and nobody else's screen changes | FAIL: a question: points is still there, number buttons is still there, Scratchpad is still there; Home: points is still there, Finished is still there; My Math Path: points is still there, reason lines is still there, topics is still there | PASS: a question: as listed; Home: as listed; My Math Path: as listed |
| F41-more | 2.1.1, 2.4.3 | decluttered, by keyboard | FAIL: a tool folded into More opens, the keyboard comes back to More, and after a miss the tries left are said on the screen: could not run: locator.focus: Timeout 30000ms exceeded. | PASS: a tool folded into More opens, the keyboard comes back to More, and after a miss the tries left are said on the screen: in More: Scratchpad; Tab from More: button "✎ Scratchpad"; after the scratchpad: button "More"; after a miss: "2 of 3 tries left" |

## I. The answer box, and a miss

**This needs the owner's own yes.** The math answer box, and the keys button beside it, have an outline you can see when the keyboard is in them. "Not quite" is a more readable red.

**Where:** every question with a math answer box, both themes.

![The answer box with the keyboard in it, and the words after a miss.](pictures/i-answer-box.png)
*The answer box with the keyboard in it, and the words after a miss.*

F1 was worse than the review found: the box's wrapper cut the outline off on three sides.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F1 | 1.4.11, 2.4.7 | the math answer box and its keys button have a whole keyboard ring of 3:1 or more | FAIL: light: box 1.61:1 with 1 of 4 sides, button 4.51:1 with 1; dark: box 2.35:1 with 1 of 4 sides, button 9.7:1 with 1 | PASS: light: box 4.51:1 with 4 of 4 sides, button 4.51:1 with 4; dark: box 8.57:1 with 4 of 4 sides, button 9.7:1 with 4 |
| F29 | 1.4.3 | "Not quite. You have 2 tries left." is 4.5:1 or more | FAIL: 4.05:1 light, 6.32:1 dark | PASS: 6.68:1 light, 8.89:1 dark |

## L. The edges of boxes

**This needs the owner's own yes.** **The one that shows most.** The edge of every text box and list is darker, on nearly every screen. In the light theme `#dadce0` becomes `#80868b`: the faintest edge measured goes from 1.23:1 to 3.31:1. In the dark theme it goes from 1.38:1 to 3.67:1. WCAG asks for 3:1.

**Where:** nearly every screen with a text box or list, students and teachers, both themes.

![Text boxes and lists on a student's assignments.](pictures/i-boxes.png)
*Text boxes and lists on a student's assignments.*

Goes on after I, whose ledger record it adds to; nothing in the code needs I. Main has a rule for these edges, but boxes that set their own pale edge escaped it.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F2 | 1.4.11 | the edge of every text box and list is 3:1 or more | FAIL: light: 5 boxes, the faintest 1.23:1 ("Search assignments"); dark: 5, 1.38:1 ("Search assignments") | PASS: light: 5 boxes, the faintest 3.31:1 ("Search assignments"); dark: 5, 3.67:1 ("Search assignments") |

## B. "Choose a question"

**This needs the owner's own yes.** With the keyboard, an arrow key looks through the list and Enter opens the question; before, one arrow press left the question you were on. By mouse nothing changes.

**Where:** an assignment open on a question, by keyboard, every width; the new question frame draws the same strip.

![One press of the down arrow.](pictures/b-question-chooser.png)
*One press of the down arrow.*

Someone who used the arrow keys to jump at once now presses Enter as well; a small note under the list says so.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F5 | 3.2.2 | arrow keys move through "Choose a question" without leaving it, and Enter opens the question chosen | FAIL: after three arrows focus is on math-field "Slope", the page moved, the list read Classwork Q2 then Classwork Q2 then Classwork Q2; Enter went from question 1 to 2; told "" | PASS: after three arrows focus is on select "Choose a question", the page stayed, the list read Classwork Q2 then Classwork Q1 then Classwork Q2; Enter went from question 1 to 2; told "Use the arrow keys to look through the questions, then press Enter to open one." |
| F5-leave | 3.2.1 | leaving the list without Enter leaves the student where they were | FAIL: Classwork Q1, question 1 before; Classwork Q2, question 2 after | PASS: Classwork Q1, question 1 before; Classwork Q1, question 1 after |
| F5-mouse | 3.2.2 | a choice made in the open list still goes at once | PASS: the page went to the question chosen | PASS: the page went to the question chosen |

## H. What closes or ends

**This needs the owner's own yes.** The keyboard goes to "Test submitted" after a secure test, back to References when that is closed, and to the new step after "Next step".

**Where:** a student after a secure test, in the STAAR view, and in a question worked in steps.

Nothing to see for a mouse user.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F13 | 2.4.3 | a submitted secure test puts the keyboard on "Test submitted" | FAIL: focus on body | PASS: focus on h1 "Test submitted" |
| F25 | 2.4.3 | closing the STAAR view's References puts the keyboard back on its button | FAIL: after Escape: body; after ✕: body | PASS: after Escape: button "References"; after ✕: button "References" |
| G1 | 2.4.3 | "Next step" puts the keyboard on the new step's heading where the button itself goes dead | FAIL: on "Step 2. Solve on the balance workspace", the button is dead; focus on body | PASS: on "Step 2. Solve on the balance workspace", the button is dead; focus on h4 "Step 2. Solve on the balance workspace" |

## S. High contrast on My Math Path

**This needs the owner's own yes.** For a student whose plan has high contrast (inclusion turns it on too), the question is dark on light throughout, instead of white boxes on a black card.

**Where:** a question on My Math Path, for a student with high contrast, both themes, every width.

![A student whose plan has high contrast.](pictures/k-path-high-contrast.png)
*A student whose plan has high contrast.*

Goes on after K.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F38 | 1.4.3 | with "High contrast", every word on the question is 7:1 or more | FAIL: light: 18 read, the faintest 1:1 "A", 1:1 "B"; dark: 18 read, the faintest 9.7:1 "Vocabulary", 9.7:1 "📖" | PASS: light: 18 read, the faintest 7.85:1 "Vocabulary", 7.85:1 "📖"; dark: 18 read, the faintest 9.7:1 "Vocabulary", 9.7:1 "📖" |

## C. My Math Path

**This needs the owner's own yes.** The result of a try is no longer behind the button on a short screen. Each skill in the list is a heading, which looks the same.

**Where:** My Math Path, short windows (about 600 to 640 px high); the headings are heard, not seen.

![A window 633 px high.](pictures/c-path-result-633.png)
*A window 633 px high.*

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F3 | 3.3.1 | "Not yet. Try again." is clear of the button at the heights of a school Chromebook | FAIL: 0% hidden at 560, 79% hidden at 600, 78% hidden at 633, 0% hidden at 681, 0% hidden at 768 | PASS: 0% hidden at 560, 0% hidden at 600, 0% hidden at 633, 0% hidden at 681, 0% hidden at 768 |
| F20 | 1.3.1 | every skill on My Math Path is a heading under its topic | FAIL: 14 skills shown, 0 level-4 headings (the first: "none") | PASS: 14 skills shown, 14 level-4 headings (the first: "Domain and range of linear functions") |

## G. Live Challenge

**This needs the owner's own yes.** A screen reader is given the last ten seconds, the result and the end of the challenge. The outline on "Read aloud" can be seen. The dot beside the player count pulses three times and stops.

**Where:** a student in a Live Challenge.

![Tab to Read aloud.](pictures/g-read-aloud-ring.png)
*Tab to Read aloud.*

The words are the ones already on the screen. Nothing about time, points or answers changes.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F10 | 4.1.3 | the last ten seconds and the end of the time are said, and the keyboard goes to the words | FAIL: heard nothing; focus on body | PASS: heard "10 seconds left", "Time is up! The results are coming."; focus on div "Time is up! The results are coming." |
| F11 | 2.2.2 | the dot beside "players in" is still within five seconds | FAIL: it beats for Infinity s and is still moving after 5 | PASS: it beats for 4.2 s and is still after 5 |
| F12 | 1.4.11 | "Read aloud" on the round's banner has a keyboard ring of 3:1 or more | FAIL: 1.91:1 light, 5.01:1 dark, at the banner's nearest colour | PASS: 8.62:1 light, 8.62:1 dark, at the banner's nearest colour |
| F24 | 4.1.3 | the end of the game is read: the keyboard goes to "Challenge complete" | FAIL: focus on body | PASS: focus on h2 "CHALLENGE COMPLETE" |

## J. 200% zoom

**This needs the owner's own yes.** "More", above a question, is a whole word on a zoomed laptop.

**Where:** an assignment in a window up to 500 px high and wider than tall, such as a laptop at 200% zoom.

![200% zoom.](pictures/j-more-200.png)
*200% zoom.*

**Only the part that fails WCAG.** The rest of F6, the little room the bars leave, is not changed: the layout belongs to the question-frame lane, and it is a finding for them.

| Case | WCAG 2.1 | Held to | Before | After |
| --- | --- | --- | --- | --- |
| F6 | 1.4.4 | "More" is a whole word above a question at 200% and 250% | FAIL: at 200% it has 56 px and needs 65; at 250% it has 44 px and needs 65 | PASS: at 200% it has 65 px and needs 65; at 250% it has 65 px and needs 65 |
