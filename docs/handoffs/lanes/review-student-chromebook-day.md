# Lane review: a student's day on a Chromebook

Branch `claude/lane-review-student-chromebook-day`, base `main` at `dc3ce328`. First page written 2026-12-22, 11:30 UTC;
findings 16 to 18 added at about 11:36 UTC and 19 at 11:39 UTC. **Finding 1 was
re-measured at 12:25 UTC and is worse than first written: it also hits first answers, and needs only a short stall.** Numbers do not change once given, so a later serious finding sits lower down.

**The short answer.** Work that reaches the device's outbox is safe: across lost connections, closed tabs, refreshes,
lost server replies, server errors, two tabs and an offline log-out, every submitted answer was recorded exactly once.
The worst break is earlier than the outbox: **on a page that has stalled, Submit can grade the student's previous
answer while the screen shows the new one** (finding 1). On an exit ticket, that costs the only try.
The other real losses are answers typed but **not submitted** when a clock runs out offline (findings 2 and 19) and answers
typed in My Math Path (finding 3).

## How this was driven

The existing browser harnesses replace Firebase with in-memory fakes, so they cannot show a real connection loss. This
lane built a rig (`review-student-chromebook-day/rig/`) that runs the **real production build of the app** (every switch
as shipped; `VITE_MATHMASTER_EXECUTION_MODE=firebaseProduction`), the **real Firebase SDK with its offline cache**, the
**real `firestore.rules`** and the **real Cloud Functions**, all on the Auth, Firestore and Functions emulators under a
`demo-` project. The school is the teacher-workflow harness's invented one. "The server recorded" below means read from
the emulator's `grades` and `studentSubmissionReceipts`, not from the screen.

Screen 1366 by 768 (and 1366 by 633, about what is left under Chrome's and ChromeOS's bars), no touch, Chicago time.
**To start the rig, follow `rig/README.md` from step 1**; it gives every command and the one file to
write by hand. Journeys named below are in `rig/journeys/`.

**Fonts:** the pictures up to 14:14 UTC, 23 December, were drawn in Inter; CI draws in other fonts, some wider and some narrower. The positions in
findings 18 and 23 and under "Chrome's own zoom" were measured again in CI's fonts at 15:40 UTC on `main` `0d0883f236ff`, and **hold**: the answer
box in full view in 18 of 18 openings with the cursor in it, the large-text toolbar two rows (`shots/large-text-classwork-ci-fonts.png`), the same letter
sizes, nothing larger in a secure Test, and at 125% with large text 22 of the answer box's 70 pixels behind the toolbar. Those zoom pictures are new.

New student view: **off** (as shipped). Findings 1 to 23 were made on the current student view; every one is shared code, so it
is in the new view too. `review-student-chromebook-day/new-student-view.md` has the marks, finding 24 and a first lesson
watched in the new view.

## Findings

| # | Severity | Shown / Read | What happens, in the product's words | Why it matters in class | Smallest fix proposed |
| --- | --- | --- | --- | --- | --- |
| 1 | **BLOCKER** | SHOWN | **Submit grades the answer before the one on screen.** The student types and submits while the page is held up: the answer before the last keys is graded, whether an earlier answer or a half-typed one. Exit ticket (`o1.mjs <student> 900`): box shows 5, which is right; the screen says "Incorrect", "This question is closed after 1 try."; the server recorded 4. Shot `shots/o1-dol-stale-910001.png`. Classwork (`rig/stallAnswer.mjs`): shown 3/5, graded 1/9, one try used. See "Finding 1 in detail". | The student did the right thing and is marked wrong. On an exit ticket there is no second try, and neither the student nor the teacher can see why. Slow Chromebooks are where it happens. | `slice-patches/SUBMIT-GRADES-WHAT-IS-SHOWN.patch`: a submit waits until the box's last keys have arrived. See below. |
| 2 | **SERIOUS** | SHOWN | **An exit ticket answer finished before the bell gets no grade if the Wi-Fi was down at the bell.** Before the close the screen promises "When time ends, your latest completed answers are turned in." Student offline 30 s before the close, answer typed, reconnected after it (`d3.mjs`). Screen: "Time is up for this exit ticket. Your saved response is available for review, but no new submission is allowed." The deadline job closed it as `recovered-after-close`, reason `acknowledged-after-close`: no grade. Shot `shots/d3-dol-back.png`. The same student who had pressed Submit while offline got full credit (`d1.mjs`), and an online student who typed and did not submit was graded (`d4.mjs`). | One dropout at the end of class hits the whole room at once. The student was promised it would be turned in, and is not told it was not. The server's rule is deliberate (`functions/shared/responseCheckpointFinalizer.mjs:283-289`: "Work MathMaster only heard about after the close cannot change a grade. It stays recoverable history instead."; the test is `!acknowledgedAt \|\| acknowledgedAt > close.closesAtMs`) and the work goes to the teacher's review list, so this is a promise and wording problem first (the teacher's list is READ: `functions/gradingFunctions.js`, about line 3340). | The owner's answer (Q155): the server rule stays, the words change. `slice-patches/BELL-OFFLINE-ANSWER-WORDS.patch`, on `main` `c874fbe1`: recut so that the words load with the question and nothing is added to the first load. |
| 3 | **SERIOUS** | SHOWN | **My Math Path does not keep a typed answer.** Under "Your work so far is saved. You can pick this session up again.", type an answer, then refresh (even 6 s later), or press "← Back to My Math Path" and come back: the box is empty (`j3.mjs`, `j4.mjs`). Classwork, exit tickets and Tests all keep it, even when the page closes 20 to 100 ms after the last key. | The sentence is false for the question in hand. A closed lid or a refresh loses the working-out on every multi-part item. | `slice-patches/PATH-KEEPS-TYPED-ANSWER.patch`, on `main` `0bf98dfb`, for audit, applied nowhere: the boxes keep a copy on the device, as Path questions with a tool already do. See below. |
| 4 | **SERIOUS** | SHOWN | **A Test stops at the current question when the connection drops.** Next does nothing but show "You're offline, so this answer isn't saved yet. It is kept on this device — reconnect, then try again." (`j1.mjs`, `shots/j1-offline-next.png`). The answer is safe. | On patchy Wi-Fi a student cannot go on to the next question, though they were told "You can skip a question and come back to it." | Not small. One-page design: `review-student-chromebook-day/test-next-while-offline-design.md`. |
| 5 | MINOR | SHOWN | **The Test's red offline notice stays after the answer is saved.** Six seconds after reconnecting the screen says both "You're offline, so this answer isn't saved yet." and "Answer saved" (`j1.mjs`). | The student cannot tell which is true during a Test. | Clear that notice when the save succeeds. |
| 6 | MINOR | SHOWN | **After Enter finishes one part, the next keys go nowhere.** In a "Complete Each Part" question, Enter opens "Part 2 of 2" with the cursor on that heading, not in the box, and what is typed is dropped without a word (`b1.mjs`, `shots/b1-after-enter.png`). After the last part, focus is on "Review all parts" and Enter does nothing. | A fast typist types the second answer, looks up, and it is not there. | Put focus in the part's answer box, named by the heading (`src/MultiAnswerGrader.jsx`, `partFocusRef`, about line 446). Check with the accessibility lane: the heading was chosen for screen readers. |
| 7 | MINOR | SHOWN | **A developer's sentence is shown to students whenever they are offline:** "Device reporting unavailable (callable-internal); locally saved work is unchanged." (`shots/b1-offline-submitted.png`). | It appears under the honest line "Waiting for connection · 1 answer saved on this device, not recorded yet." and makes it look as if something is broken. | Do not show it to students (`src/app/student/assignmentWorkspaceView.jsx:1612`). |
| 8 | MINOR | SHOWN | **My Math Path speaks to an administrator when a reply is lost:** "The secure My Math Path service could not check this response. Return to My Math Path or try again; an administrator can use the diagnostic ID in Path content coverage. Trying again cannot count your answer twice." (`j4.mjs`, `shots/j4-path-reply-lost.png`). Trying again did count it once. | The student needs only the last sentence. Fully offline, the wording is already right: "Can't reach MathMaster right now. Check the Wi-Fi and try again. Trying again cannot count your answer twice." | Use that wording here too. |
| 9 | MINOR | SHOWN | **Live Challenge contradicts itself when the connection drops.** At 0:00: "Your connection is slow right now. You can still answer — your time is taken when your answer arrives." directly above "Time is up. Still counting everyone’s answers…", still there 6 s after reconnecting (`l1.mjs`, `shots/l1-offline.png`). Locked in while offline: "Your answer is locked in.", "Answer locked in · checking it…" and "Can't reach MathMaster right now. Check the Wi-Fi and try again." together (`l2.mjs`). It then sends itself, once. | A student with a locked answer is told to try again. | Hide the slow-connection line once the round's clock is at 0; show one line for a locked, unsent answer: "Locked in. It will send when you are back online." |
| 10 | MINOR | SHOWN | **Live Challenge drops an unlocked answer on refresh** (`l2.mjs`): typed, refreshed, box empty with 28 s left. | Retyping under a clock. | Keep it for the round, as classwork does. |
| 11 | MINOR | SHOWN | **The lobby's time is not the round's time.** The lobby says "about 45s each"; the first round opened at 0:25 (set to 60 s: about 32 s). Rounds are shortened for easier questions (`complexityAdjustedRoundSeconds`). | Students pace themselves by the number they were given. | "up to 45s each", or show each round's own time at the countdown. (Harder items can run longer, so check the wording against the 90 s rule.) |
| 12 | MINOR | SHOWN | **A pop-up covers the answer box's keypad button.** On arrival at a Warm-Up or exit ticket, "Exit ticket (DOL) is open — start now" sits over the end of the box and hides "Show math tools" (`shots/d1-dol.png`). It tells the student to open what is already open. | On a trackpad the student must close it to reach the keypad. | Do not show it on the section it is about. |
| 13 | MINOR | SHOWN | **After a miss, the pinned task card covers the top of the answer box.** At 1366 by 633, box label and tries left are hidden behind "YOUR TASK" (`shots/n1-after-633.png`). | The student fixes an answer they can only half see. | Allow for the pinned card when scrolling to feedback. |
| 14 | MINOR | SHOWN | **A student with no class is told their class has no work:** "Period Unassigned" and "No assignments have been given to your class yet." (`e2.mjs`, `shots/e2-no-class.png`). | Student and teacher wait for work that cannot arrive. | With no class: "You are not in a class yet. Tell your teacher." |
| 15 | MINOR | SHOWN | **A mistyped student ID is treated as a first sign-in:** an unknown ID answers "First time here? Enter your class code and choose a PIN." (`e1.mjs`). | A returning student with one wrong digit starts making a new PIN. | Add to that notice: "If you have signed in before, check your student ID." It gives nothing away about which IDs exist. |
| 16 | **SERIOUS** | SHOWN | **Submitting a Test with no connection shows one word: "internal".** Review page, "Submit test", offline: a red box says "internal" and nothing else; it stays after reconnecting (`p1.mjs`, `shots/p1-submit-offline.png`). The same word appears when the Test **was** submitted and only the reply was lost; after a refresh the page says "TEST SUBMITTED". No answers were lost (3 of 3 on the server). | The worst moment of a Test, and the screen does not say whether it went in, whether the answers are safe, or what to do. | In `src/components/assessment/SecureExamContainer.jsx`, about line 1029, a `network` problem gets its own words, as opening a question already does at line 682: "Your test has not been turned in yet. Your answers are saved. Check the Wi-Fi, then press Submit test again." On a lost reply, read the session again before saying anything (`refreshSession`, already used when time runs out). |
| 17 | MINOR | SHOWN | **Grades says a Test the student has not started has nothing to grade:** "NOT STARTED", "Not counted — this assignment has no gradeable questions." beside a "Start" button (`p2.mjs`). After release it reads "0% GRADED". | A student may decide the Test does not count. | For a Test, before its result: "Not counted yet. Your Test counts once your teacher releases results." (`src/platform/student/studentGradeCenterModel.js:144`, chosen about line 285). |
| 18 | MINOR | SHOWN | **With the large-text support on, the pinned bars take about 300 of the 768 pixels:** question bar and task card at the top, a two-row toolbar at the bottom (`shots/s3-large-text.png`). The answer box is still in full view when a question opens, with the cursor in it (18 of 18 openings, `rig/largeTextFold.mjs`). See finding 23 for the cause. | The students with this support get the smallest window onto the question; with Chrome's bars showing it is smaller still. | Keep the toolbar on one row on a short screen, the rest under "More", or let the task card scroll away. |
| 19 | **SERIOUS** | SHOWN | **A timed Test drops the answer typed while offline if time runs out before the Wi-Fi is back.** 60-second Test, question 1 saved, connection lost, question 2 typed with about 50 s left (`t1.mjs <student> <s>`, two students, reconnected about 5 and 15 s after the end). The screen says "Offline — your answer is kept on this device and will save when you reconnect.", then "Time is up. Reconnect to the internet so your test can be turned in — your saved answers are kept." After reconnecting: "Your saved answers were turned in when time ran out. You answered 1 of 3 questions." Question 2 is not in the server's record. **Counted since (15:09 UTC):** back after the end, 0 of 6 kept; back before the end, 2 of 2; online, 10 of 10 even when typed 1 s before the end; **online with the save held up 4 s, an answer typed 3 s before the end was lost too** (1 of 1). Counts, cause and three ways to go: `review-student-chromebook-day/time-up-offline-note.md`. Shots `shots/t1-timeup-910001.png`, `shots/t1-back-910001.png`. | An answer finished in time counts as blank on a Test, after three promises that it was kept. With finding 4, at most one answer is lost: the one on screen. | The server's clock deciding is right, and accepting a late draft is the owner's decision (as in finding 2). The words can be fixed now: at time up, when a draft is unsaved, "The answer on this screen had not reached MathMaster, so it is not part of your Test. Tell your teacher."; keep the draft on the device or send it to the teacher as unscored work, so there is something to look at. No patch until the lead has read the note. |
| 20 | **SERIOUS** | SHOWN (added 13:48 UTC; passed on by the accessibility lane, reproduced here on `main` `c874fbe1`) | **The graphing calculator comes back with its equation and no line.** Type y = 2x + 1, close, open again: the row still says y = 2x + 1, the plane shows the two gray points and no line, until the row is edited (`rig/calculatorReopen.mjs`, `shots/calculator-reopen-staar.png`). **Not only on the STAAR screen:** 8 of 8 reopenings there, 8 of 8 on ordinary classwork, and 6 of 6 there with the processor slowed 6 times. The graph's description still tells a screen reader "Graph showing line 1, y equals 2x plus 1, in blue." **A secure Test has it too:** driven on the emulators, 0 of 5 reopenings drew the line (`rig/journeys/calculatorInTest.mjs`). | The panel covers part of the question at 1366 by 768, so students close and reopen it all the time. Each time the graph they were reading is gone, and the equation beside it looks wrong. No answer is lost. | `slice-patches/GRAPH-CALCULATOR-REDRAWS-ON-REOPEN.patch`, on `main` `c874fbe1`, for audit: closing puts the graph state back to 'idle'. It stayed 'ready', and on reopening 'loading' and 'ready' arrived together, so the step that draws the lines saw no change. With it: STAAR and classwork 6 of 6, a secure Test 5 of 5. |
| 21 | MINOR | SHOWN (added 14:24 UTC) | **When the clock closes the Warm-Up, the student is told the teacher did:** "Your teacher closed the Warm-Up for this class. Your saved work is available for review, but no new submission is allowed." Nobody had closed it (`rig/journeys/bellWords.mjs warmup`). | It blames the teacher for a timer, and it says nothing about an answer left behind by a dropped connection. | `slice-patches/WARMUP-CLOSED-WORDS.patch`, on `main` `d542afea`: that one line (`src/app/student/assignmentWorkspaceView.jsx:1505`) becomes "The Warm-Up is closed for this class. Your saved work is available for review, but no new submission is allowed.", true whoever closed it. To say *which* it was would need one more field, `teacherClosed`, from `getWarmupState` in `src/assignmentLifecycle.js` (code on the page, not a callable); not proposed. |
| 22 | **SERIOUS** | SHOWN (added 14:42 UTC) | **In a Test, Next saves the answer before the last keys when the page has stalled, and the rest is gone.** 77 typed over 1, then Next in a stall: the server holds 7, or 1, and the box shows that on going back. Through "Review and submit" and "Submit test": 77 was on screen, **1 was graded**, 3 of 3. Nothing tells the student. See "Finding 22 in detail". | A Test has one submission and no second look. The student saw the right answer go in. | `slice-patches/SECURE-TEST-NEXT-SAVES-WHAT-IS-SHOWN.patch`, on `main` `d542afea`. A move waits for the answer on screen to be reported, then saves. On the emulators 12 of 12 kept, against 0 of 12 on `main`. When it happens the harm equals finding 1's. |
| 23 | **SERIOUS**, awaiting a second look | SHOWN (added 15:56 UTC) | **The large-text support does not make the question larger.** On classwork the task is 17 pixels with the support and without it, the answer box 24 and 24, Submit 16 and 16. What grows is the toolbar's words, from 13 to 26, the banner and a few buttons (`rig/textSizes.mjs`, `shots/large-text-classwork-none-and-large.png`). **In a secure Test nothing grows at all** (`rig/textSizesTest.mjs`). | The support is on a student's plan, and the teacher's page offers it as "Larger text". The student gets the same small question and less room for it. It is on for every student marked inclusion too, with nothing ticked. | See "Finding 23 in detail". No patch. |
| 24 | **SERIOUS**, new student view only (its switch is off) | SHOWN (added 16:18 UTC) | **During a secure Test the new view's rail stays open.** One press on Grades or My Path leaves the Test, with no question asked and no integrity event. The bar above says "All work saved" while the Test says the answer is not saved. | The Test is meant to be locked, and a visiting coordinator will look for exactly this. | The frame checks `secureExam === true` and is handed the Test's id. One word in a held file: `review-student-chromebook-day/new-student-view.md`. |
| 25 | MINOR, only with the late Test answers slices in and their switch on | SHOWN (added 21:24 UTC) | **A late answer sent by the Test's card: the student is not told.** They typed an answer offline, closed the tab, and the Test was finished without them. When they next open the Test, the card sends the answer and the teacher gets it, marked late (`rig/timeUpLoss.mjs e1`, twice). The card says only "Your test is submitted. Your score and your next step appear once your teacher releases results." No other screen says it either. | Nothing is lost, but in every other case the student reads "Your last answer arrived late, so it is not part of your score. Your teacher can see it." Here they may think it counted, or that it was lost. | Slice 4's own sentences can cover it, **with no new file:** `secureExamNavigationModel.js` lends them, and `TestCycleCard.jsx` shows the one that `sendLateAnswers` already returns (arrived, or not arrived yet). That lasts until the card is opened again. For it to stay, `getStudentTestCycle` would also have to say that the sitting has a late answer (`hasLateAnswer` is on the session already): one more field in a reply the go-ahead covers. Not cut, by the lead's ruling; the slices are unchanged. |
| 26 | **SERIOUS** | SHOWN (added 02:33 UTC, 23 December) | **A Test answer is lost though the internet came back in time.** The Wi-Fi stays connected and the internet behind it drops, so the browser says neither "offline" nor "online". The student typed 25 seconds before the end; that save failed. The internet returned 10 seconds before the end. The page sent nothing until just after it, the server refused that, and the question was graded as not answered: **6 of 6** on `main` `5f52032a5c5c` (`rig/timeUpLoss.mjs g`). With the Wi-Fi itself dropped, graded every time (`f`). | A school's connection failing behind working Wi-Fi is ordinary. The page says "Not saved yet — check your connection. Your answer is kept on this device." before and after the internet returns, and at the end "You answered 0 of 3 questions." Nothing says an answer was lost. A student who moves to another question is safe: the move saves first. | `SecureExamContainer.jsx`: a failed save is marked at 533 and nothing is scheduled; it is tried again only by the browser's "online" (853 to 855), the next edit (874), a tool's Save answer (885), the question list (912), a move (704), a resume (831) or the end of the Test (1032). Try it again on a timer. **HELD draft, version 9:** `slice-patches/HELD-RETRY-V9-ALONE.patch`, and the same for after the late-answer slices. Nothing goes out after the Test is turned in or its screen is gone. With version 3, on the real functions, every round was graded (`g`, `h`, `i`; `main` 0 of 6 in `h` and `i`); version 9 is being driven again. |
| 27 | **SERIOUS** | SHOWN | With one Test open on two devices, an older answer can replace a newer one without the student being told. Serious. On main today. Detail with the lanes lead. | | |
| 28 | **SERIOUS** | SHOWN on `main` `c9734b4b6bbe`, real functions (added 12:30 UTC, 23 December) | **Submit goes grey after a complete answer.** A question that gives each student their own numbers, opened by its address for the first time: a complete answer is typed, and about a second later Submit goes grey and stays grey. 4 of 4 on `Algebra1_DOL5_Review`, Practice Q26 (`rig/submitGrey.mjs`). Leaving the box or pressing Enter does nothing; typing again brings it back. Loaded again after that, it stayed on. The same in the new student view (`shots/submit-grey-after-a-complete-answer.png`). | Nothing says why. A student who has finished sees a button that cannot be pressed. | `src/QuestionEngine.jsx:942`: the step that starts a new question clean compares objects. The question is built again, word for word the same, when the app has noted which version it showed. Compare what it says. HELD patch: `slice-patches/HELD-OWN-NUMBERS-KEEP-THE-ANSWER.patch`. |
| 29 | **SERIOUS** | SHOWN on `main` `5e709c6d28ac` and `0d0883f236ff`, real functions, in today's view and the new student view (added 13:46 UTC, 23 December) | **What the student has open closes by itself, and scratchpad work is lost.** Same question and same moment as finding 28, about a second after a first opening (`rig/panels.mjs`). The scratchpad, with three strokes drawn on it, closes; the strokes are gone, and "Save your work first?" is not asked. The calculator, the hint being read and the reference sheet close too, as the student types. In one of the four scratchpad drives on `main` it stayed open for the ten seconds watched. | Working on paper first is what a student is told to do. The work vanishes with no word. | The same line as finding 28, and the same HELD patch: with it all four stay open, strokes kept, in both views, and a new problem still closes them. |

### Finding 1 in detail

A key reaches the answer the engine will send in three steps: MathLive reports it from a timer, React draws, and the box
reports in an effect. Submit and Enter act at once on whatever has arrived. If the page is held up between the last key and
the submit, what is sent is what was in the box **before the last keys**: an earlier complete answer, or the half-typed one
("3/" with an empty denominator, or "3", for a typed 3/4).

**What the stall has to be.** Only longer than the student's pause between the last key and the submit. This corrects the
first version of this page, which said about 600 ms: that stall covered all the typing.

Measured with `rig/staleSubmitOdds.mjs` on production builds of the harness on `main` (`89f12221`), 3/4 typed at 110 ms a key:

| Made-up stall, starting at the last key | Submit | Result on `main` |
| --- | --- | --- |
| 100 ms | Enter, 150 ms after the last key | right, 8 of 8 |
| 200 ms | Enter, 150 ms after | **wrong, 8 of 8** over a draft; **20 of 20 on a first answer** |
| 300 ms | Enter, 150 ms after | **wrong, 8 of 8** over a draft, and 8 of 8 on a second try |
| 300 ms | Submit clicked, 500 ms after | right, 8 of 8 |
| 600 ms | Submit clicked, 500 ms after | **wrong, 8 of 8** over a draft, and 8 of 8 on a second try; on a first answer nothing is sent (Submit is still off) |

**With no made-up stall, only a slower processor** (20 tries each; wrong answers graded):

| Slowdown | Enter, first answer | Enter, over a draft | Submit clicked 400 ms after, over a draft |
| --- | --- | --- | --- |
| 4x | 0 | 0 | 0 |
| 6x | **6** (run alone: 6) | **8** (run alone: 4) | 0 |
| 8x | **8** | **11** | 0 |
| 12x | **3** | **19** | 0 |

Also run alone: 4x with a quick hand (Enter 80 ms after) **7 of 20**; 6x with a slower hand (Enter 300 ms after) 0 of 20.
So it does **not** need an earlier complete answer; Enter soon after the last key is the risky habit, and the mouse is
nearly safe. The rows not marked "alone" ran three at a time on four processors, which adds some slowness of its own. These
are slowdowns of this server's processor (2.1 GHz Xeon), not of a known Chromebook: which row a district Chromebook sits in
has to be read on one.

**An exit ticket or one-try question** brings Submit into focus on the first Enter and sends on the second, so there is
more time for the last key to arrive; it was shown wrong there with a 900 ms stall and a click (one run).

**The test:** `slice-patches/chromebook-day-0001-submit-what-is-shown.patch` (tests only, adds
`tests/browser/teacherWorkflow/submitWhatIsShown.mjs`). The stall it makes: a 1200 ms busy loop on the page's own main
thread, begun before the first key (before the last key for the first-answer case). Red on `main`, 3 of 3 cases, exit 1.

**The fix, for audit:** `slice-patches/SUBMIT-GRADES-WHAT-IS-SHOWN.patch`, on `main` `89f12221`, applied nowhere. 30 lines
in `src/QuestionEngine.jsx`: a submit waits for the reports on their way, then until the answer state has held still for two
renders, then acts by the same checks as before. It touches no grading code, no server code and nothing the server accepts.

| Check | Result |
| --- | --- |
| The test above | green 3 of 3, exit 0; without the fix, red 3 of 3 |
| The odds runs, with the fix (stalls, and 8x and 12x) | right, 160 of 160 |
| Ledger, `node scripts/switch-ledger.mjs` | exit 0; 3 hunks, all box (d) |
| Lint | exit 0 |
| Full platform suite, `npm run test:platform`, on `main` `0bf98dfb` plus the patch | exit 0: 22,053 tests, 22,051 passed, 0 failed, 2 skipped. (The one red reported earlier came from this clone's shallow history and is gone with the full history.) |
| Browser drivers that submit: `submitNotQueued`, `closedQuestionEnter`, `workflowStepEnter`, `typedEntryRefusal`, `unansweredChoiceGates`, `afterLastMiss`, `composedReopenSubmit`, `unchangedConfirmWorkView`, `toolAttemptOutcome`, `fractionTemplateGrading`, `stepAlgebraFirstOperand`, `assessmentLeakGates` | exit 0, all twelve |
| First load | the same three totals (133.6, 690.9 and 801.9 KB). Of 679 built files, only `QuestionEngine.js` changes in code (+315 bytes, loaded when a question opens). Other files, some of them in the first load, change only the hashed names they refer to |

The patch is now cut on `main` `0bf98dfb`; `src/QuestionEngine.jsx` is the same there as at `89f12221`, so the measurements
stand. **To run the test in CI** (for the integrator; nothing under `.github/` is edited here): one more step after line 691 of
`student-teacher-journeys.yml`, in the "submit and finish" job, which already starts the harness this driver needs:
`run: node tests/browser/teacherWorkflow/submitWhatIsShown.mjs`, with `PLAYWRIGHT_MODULE: playwright`.

**The audit's verdict (22 December): TAKE, as cut.** It showed that **both** waits are needed: without the second, a composed
question sent the old answer 6 of 6 under a stall. This page had said the second was not shown to be needed. That case,
a two-part question and an exit ticket with Enter twice are now in a tests-only patch on top,
`slice-patches/SUBMIT-WHAT-IS-SHOWN-COMPOSED-CASE.patch`: 6 of 6 red on `main`, 6 of 6 green with the fix, and with the
second wait removed the composed case alone is red.

**Known cost of the fix:** a tab closed or reloaded in the instant after Enter can lose that submit. The answer stays in the
box, shown as not submitted. Not run with the fix: the rules suite.

Two earlier ideas were wrong and are recorded so nobody repeats them: that the `flushSync` in `src/MathInput.jsx` was being
skipped (changing it alone did nothing), and that waiting a fixed number of frames was the right shape.

### Finding 22 in detail

Real app, rules and functions on the emulators (`rig/testNextStale.mjs`, `rig/testSubmitStale.mjs`), `main` `c874fbe1`,
1366 by 768. 77 typed at 110 ms a key, then a click. "Lost" means the server did not hold 77 at the end; every loss was
permanent, and the box showed the shorter answer on going back.

| In the box before | Stall | Processor | Click after the last key | Lost |
| --- | --- | --- | --- | --- |
| 1 | none | 6x | 400 ms | 0 of 8 |
| 1 | none | 12x | 400 ms | 0 of 8 |
| 1 | none | 6x | 250 ms | 0 of 8 |
| 1 | none | 8x | 250 ms | 0 of 8 |
| 1 | none | 12x | 250 ms | 0 of 8 |
| empty | none | 12x | 250 ms | 0 of 8 |
| 1 | none | 12x | 150 ms | **1 of 8** (7 kept) |
| 1 | 300 ms, from the last key | 1x | 400 ms | 0 of 8 |
| 1 | 600 ms, from the last key | 1x | 400 ms | **8 of 8** (7 kept) |
| empty | 600 ms, from the last key | 1x | 400 ms | **8 of 8** (7 kept) |
| 1 | 800 ms, from before the first key | 1x | 300 ms | **8 of 8** (the earlier 1 kept) |
| 1, then "Review and submit", "Submit test" | 800 ms, from before the first key | 1x | 250 ms | **3 of 3** (1 graded) |

As with finding 1, the stall has to outlast the pause before the click. A click comes later than Enter does, so it is much
rarer: 1 of 56 with no made-up stall. SERIOUS and not BLOCKER for that reason alone; what it costs when it happens is as
bad. **On main a pause or a dropped connection at that moment loses it too:** after the teacher resumed, the box said 77 and
the Test held 1. With the fix both hold 77. Tool items lose their last keys the same way on `main`, and keep them with the
fix. A second thing seen (checked again without any scrolling by the script, `rig/nextMoves.mjs`: Next drops 37 pixels at the first key): on a question's first answer the save line appears and moves Next, so a click made in a stall can
miss it (8 of 8); the answer is safe and the student presses again.

### Finding 22: the fix, and its limits

**Audit: TAKE, no change.** The audit drove it separately, from the keyboard alone in a 700 ms stall: `main` held the old answer
3 of 3, the fix the new one 3 of 3 and then 8 of 8, four of them with the processor slowed six times. The integrity lock
landing in the stall showed its pause at once with the answer held, 3 of 3, and so did the teacher submitting, 3 of 3.

**One window is slightly worse than `main`** (found by the audit by reading; not driven): an answer already reported but not
yet saved, and Next pressed within tens of milliseconds of time running out. `main` saves at once; the fix saves a moment
later, after its wait, and the server may by then refuse it. A page that is held up makes the moment longer. Keys not yet
reported when time runs out are lost with and without the fix: that is finding 19.

**The wider browser test**, `tests/browser/secureExamNavigation.mjs`, run on `d542afea` and on the patch (`236aa5918fce`):
the same on both, 562 passed and 2 failed, exit 1. The two are one tool error at two sizes: the script resizes a window that
is in full screen, which this Chromium refuses, and that journey stops there. Run from a scratch copy that leaves full screen
first, the journey finishes, 72 passed and 2 failed (one at each size), again the same on both: leaving full screen is itself
counted as leaving the Test, which the script then reads as a stray count. The audit's 33 failures were not the patch's:
with `node_modules` as a link out of the checkout this machine also got "403 (Forbidden)" for files, and with a real copy got
none.

### Finding 23 in detail

Measured at 1366 by 768 on `main` `d542afea`, one student given each support in turn.

| Words on a classwork question | No supports | Large text | Inclusion, nothing ticked |
| --- | --- | --- | --- |
| The task | 17 | 17 | 17 |
| "Your answer", and the answer box | 24 | 24 | 24 |
| Submit | 16 | 16 | 16 |
| Previous, Next, Vocabulary, Read aloud | 13 | 13 | 13 |
| The box's label ("Fraction") | 18 | 25.9 | 25.9 |
| Overview, Show progress | 13 | 21.6 | 21.6 |
| Undo, Scratchpad, Calculator, Hint, More | 13.3 | 25.9 | 25.9 |

**Why.** The support sets a text size of 120% on the page and again on the question. Almost every size in the product is now
written against one unit, `--mm-px`, which the support does not change, so those stay as they were. The few sizes that do
follow the page grow two or three times over (1.2 x 1.2 x 1.2 of 15 pixels is 25.9), which is what makes the toolbar two rows.
A secure Test never reads the support.

**The smallest fix** is in `src/App.css:353-355`: under `.mathmaster-support-large-text`, make `--mm-px` a fifth larger, and
stop the inner copy adding its own 120%. `src/components/staar/StaarShell.css:388` already zooms the STAAR screen the same
way. Tried as two lines of style on the running page: the task went from 17 to 20.4, the answer box from 24 to 28.8, Submit
from 16 to 19.2, the toolbar came back to **one** row, and nothing scrolled sideways (`shots/large-text-classwork-proposed.png`).
One question on one screen: not checked on graphs, tables, tools, Home or a phone.

- `src/App.css` is **not** in `src/app/student`, so it is not held. It is in the first load; two lines go and two come.
- A secure Test needs `SecureExamContainer.jsx` to put the support's class on its screen: a second, separate step.
- It changes what every inclusion student sees, so it is the owner's to approve.
- Until then, the browser's own zoom does enlarge the question: see below.

**How each page was reached.** A new browser at 1366 by 768, one student (910007), signed in with ID and PIN on the ordinary
sign-in page, then the question's own address (`/assignments/a-today/classwork/1`, `/dol/1`, `/warmup/1`), or
`/test-cycle/lane-test` and "Start Test". Nothing was scrolled, focused, typed or resized before measuring; the size is the
one the browser reports for the words themselves.

**How the support was turned on.** By writing the student's plan straight into the emulator before sign-in: `large-text` in
its accommodations, or inclusion status on with nothing else. **Not through the teacher's screen**, so someone checking this
should tick it there. The large text plainly was on: the toolbar and banner grew.

**What the product says it does** (read in the code):

- To the teacher it is called **"Larger text"** (`functions/shared/supportCatalog.mjs:193`). With inclusion on, the plan
  editor says it "also applies".
- It is marked as applied automatically and recorded as provided, with no one checking that the text grew.
- My Math Path has its own rule, with the reason written beside it: "a student with large text needs the MATHEMATICS to grow,
  not just the page chrome around it" (`PathSupportBar.jsx:36-40`). My Math Path was not measured.

**Chrome's own zoom at 1366 by 768** (`rig/browserZoom.mjs`; a window of 1093 by 614 drawn 1.25 times larger, which is what
zoom does; the real Chrome menu was not used). Two questions, one of them a system of equations:

| | Task | Answer box | What breaks |
| --- | --- | --- | --- |
| No supports, 125% | 17 to 21.3 | 24 to 30 | Nothing seen (`shots/no-supports-zoom-125-classwork.png`) |
| No supports, 150% (one question) | 25.5 | 36 | Answer box in full view |
| Large text, 125% | 21.3 | 30 | **The two-row toolbar and two-row banner take over half the screen.** The top of the task card is under the banner; on the system question a third of the answer box is behind the toolbar as it opens (`shots/large-text-zoom-125-system.png`) |

Nothing scrolled sideways. So zoom works, and works better **without** the support than with it.

### Finding 3: the patch

A small fix, so a patch and not a design: a Path question **with a tool** already kept its work on the device under its own
id; only the ordinary ones (boxes and choices) did not. The copy is kept until the question closes, so a miss with tries
left keeps it, as the box on the screen does. That differs from "cleared on submit": clearing at every Check would empty
the box after a miss and a refresh.

**Never another student's:** the key is a random id the server makes each time it gives one student one question. Driven on
the emulators (`rig/journeys/pathKeeps.mjs`), two students taking turns on one browser:

| Check | `main` | With the patch |
| --- | --- | --- |
| Refresh 100 ms after typing | empty | kept |
| "Back to My Math Path", then back in | empty | kept |
| A miss, then a refresh | not reached | kept |
| The next student signs in and opens the same session | not reached | an empty box |
| The first student signs in again | not reached | their own answer |
| Answered right | not reached | the copy is removed, the other student's stays |
| The next question | not reached | empty |

Demo Experience does not use it (its question ids are the same every time). Nine mutations, nine caught by
`tests/platform/pathAnswerDraft.test.mjs`. Ledger exit 0 (8 hunks, all (d)); lint exit 0; first-load totals identical; two
lazily loaded chunks change (`PathSessionPlayer.js` +454 bytes, `MyMathPathApp.js` +15). No grading code and no server
code, and nothing is sent.

## Proposed words for findings 2, 16 and 19

The two rows for finding 2 are overtaken by the patch, whose words had to be true for every student who reads them. A form
that tells only the student it happened to is in `review-student-chromebook-day/told-plainly-proposal.md`; it is not cut.

Words only. They describe what the platform does today, and do not decide what a late answer is worth: that rule is the
owner's. If the rule changes, the first and last rows change with it.

| Finding | Where | Now | Proposed |
| --- | --- | --- | --- |
| 2 | Exit ticket, while it is open and the device is offline (`dolCloseCopy.js:47`) | "When time ends, your latest completed answers are turned in. An answer you have not finished is not." | Add: "You are offline. Press Submit before time ends, or an answer still on this screen may not be turned in." (True today: pressing Submit offline counts, typing alone does not.) |
| 2 | At the close, answer not yet received (`dolCloseCopy.js:80-81`) | "Time is up for this exit ticket. Your saved response is available for review, but no new submission is allowed." | "Time is up. Your answer had not reached MathMaster, so it was not turned in. Your teacher can still see it." |
| 16 | "Submit test", no connection (`SecureExamContainer.jsx`, about line 1029) | "internal" | "Your test has not been turned in yet. Your answers are saved. Check the Wi-Fi, then press Submit test again." |
| 16 | "Submit test", reply lost | "internal" | Ask the server first; if it cannot be reached: "We could not tell whether your test was turned in. Your answers are saved. Check the Wi-Fi, then press Submit test again. It cannot be turned in twice." |
| 19 | Time runs out offline, an answer unsaved (`TIME_UP_OFFLINE`) | "Time is up. Reconnect to the internet so your test can be turned in — your saved answers are kept." | "Time is up. Reconnect so your test can be turned in. The answer on this screen had not reached MathMaster, so it will not count. Tell your teacher." |
| 19 | After reconnecting | "Your saved answers were turned in when time ran out. You answered 1 of 3 questions." | Add, when an answer was left behind: "One answer was typed while you were offline and is not part of your test. Tell your teacher." |

Before the second row for finding 2 ships, someone should confirm the teacher's screen really shows that answer: this lane
read the server list it goes to and did not open the teacher's page.

## What holds up well

- **Every submitted answer was recorded once.** Submitted offline then reconnected (two tries, both kept, in order);
  refreshed 30 ms after Enter; tab closed 20 ms after Enter and reopened; the server's reply lost; the server answering
  500; Submit double-clicked on a very slow line (`a3`, `c1`, `m2`, `n2`).
- **Typed work survives** back, refresh, the in-app arrow and a closed tab in classwork, and a refresh or closed tab in a
  Test 100 ms after the last key (`f2`, `a2`, `j2`).
- **Two tabs:** the older one says "This question is open in another tab. It is paused here so your work stays in one
  place." and "Continue here" brings the newest work over (`a4`).
- **Logging out with unsent work** warns: "You have work that hasn't been sent yet. If you log out now, it may be lost."
  Logged out anyway, the next student on that Chromebook saw none of it and got none of it, and it was sent, once, when
  the first student came back (`m1`).
- **An exit ticket submitted offline before the close** and sent after it counted (`d1`). An answer typed and never
  submitted by an online student was turned in at the bell (`d4`).
- **Offline is said plainly:** "Offline — your work is saved on this device and will send when you reconnect"; at sign-in,
  "Can't reach MathMaster right now. Check the Wi-Fi and try again."
- **A quiz, offline from start to finish** (one try each): both answers reached the server once. While offline each said
  "Waiting for connection", and no verdict was shown (`p2`).
- **Graph Feature Rush** says "Reconnecting… your answers are saved" without moving the graph, and a refresh puts the
  player back in the round (`r1`). No right answer was given while offline, so its score was not checked.
- **Graphing tools:** the wheel over a graph still scrolls the page; points placed by clicking are still there after a
  refresh (`s1`, `s4`).
- **Wrong or old links** say what happened and land somewhere useful: "That assignment is not available", "That page is not
  in MathMaster", "That question has moved". A closed lesson says "Closed — practice here earns no credit." (`s2`).
- **An hour idle:** "Are you still working?", "Your timer has been paused due to inactivity. Your work stays where you left
  it."; the answer was still there and submitted once (`o2`; the page's clock was moved, not the server's).
- **Keyboard only:** sign-in to a graded answer with no trackpad; the answer box has focus on arrival (`n1`).
- **1366 by 768:** no sideways scrolling and no control off the screen on any screen visited, including sign-in, home,
  Grades, Rewards, My Math Path, Tests, a Test question and a Live Challenge round.

## How the pictures and positions were taken

Checked on 22 December for one script fault: scrolling, focusing or resizing the page before measuring it. Every device was
opened at its size (1366 by 768 or 633), never resized. Findings that depend on where something is on the screen:

| Finding | What the script did first | Stands? |
| --- | --- | --- |
| 12, the pop-up over the keypad button | Nothing: the page as it opens, seen again in 18 untouched openings | Yes |
| 13, the task card over the answer box after a miss | Tab, typing and Enter only; no scrolling by the script | Yes |
| 18, the size of the pinned bars | **The picture `s3-large-text.png` was taken after a scroll to a graph.** Two rows of toolbar are seen in untouched openings too | The two rows, yes. "About 300 of the 768 pixels" was read from that picture: not measured again |
| 22, Next moves on the first answer | The driver could scroll. Measured again with none: Next drops 37 pixels at the first key | Yes |
| 23, text sizes | Nothing; sizes do not depend on position | Yes |

The first version of finding 18's "hidden answer box" came from a script that scrolled to the top. It was wrong and is gone.

## Noted for others

`docs/commercial/data-export-and-deletion.md:96` says unsent work on a device "Clears when the student signs out". Signing
out clears nothing (`App.jsx`, `handleLogout`). Read, not driven; the page is the integrator's and the lead has reported it.

## Not covered

- **A real Chromebook.** This is headless Chrome on a server. Only a device would show: how often it stalls long enough
  for finding 1; managed-device policies that wipe the profile at sign-out (which would lose unsent work the log-out
  warning speaks of); the lid closing; ChromeOS running out of memory and discarding the tab; the trackpad; the
  ChromeOS keyboard; the school's filter or proxy holding Firestore's long connection open.
- **Google sign-in** and arriving from Google Classroom: no Google account can be used here.
- **Token expiry** after a true hour, and the Firestore SDK's own long reconnect back-off.
- **Scheduled jobs** do not run by themselves on the emulator; the deadline job was run by hand (`rig/runScheduled.mjs`).
- Dragging (as against clicking) a point or a card with the trackpad; a scored rush answer given while offline; a Test's
  corrections and retest under a lost connection.
