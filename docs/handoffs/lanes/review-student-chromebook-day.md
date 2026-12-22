# Lane review: a student's day on a Chromebook

Branch `claude/lane-review-student-chromebook-day`, base `main` at `dc3ce328`. First page written 2026-12-22, 11:30 UTC;
findings 16 to 18 added at about 11:36 UTC and 19 at 11:39 UTC. Numbers do not change once given, so a later serious finding sits lower down.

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
Rig and re-run steps: `rig/README.md`. Journeys named below are in `rig/journeys/`.

New student view: **off** (as shipped). Every finding is on the current student view.

## Findings

| # | Severity | Shown / Read | What happens, in the product's words | Why it matters in class | Smallest fix proposed |
| --- | --- | --- | --- | --- | --- |
| 1 | **BLOCKER** | SHOWN | **Submit grades the answer before the one on screen.** The box holds an earlier complete answer; the student changes it and submits while the page is stalled. Exit ticket (`o1.mjs <student> 900`): box shows 5, which is right; the screen says "Incorrect", "This question is closed after 1 try."; the server recorded 4. Shot `shots/o1-dol-stale-910001.png`. Classwork (`rig/stallAnswer.mjs`): shown 3/5, graded 1/9, one try used. See "Finding 1 in detail". | The student did the right thing and is marked wrong. On an exit ticket there is no second try, and neither the student nor the teacher can see why. Slow Chromebooks are where it happens. | In `src/QuestionEngine.jsx`, make both routes to submit (the Submit button, and Enter when the question already looks complete) wait until the last keystroke has been reported and drawn, then act through `enterFreshRef`. The "incomplete" Enter route already does this (`decideWhenCurrent`, about line 3939). Tried in a throwaway build: 6 of 6 right. |
| 2 | **SERIOUS** | SHOWN | **An exit ticket answer finished before the bell gets no grade if the Wi-Fi was down at the bell.** Before the close the screen promises "When time ends, your latest completed answers are turned in." Student offline 30 s before the close, answer typed, reconnected after it (`d3.mjs`). Screen: "Time is up for this exit ticket. Your saved response is available for review, but no new submission is allowed." The deadline job closed it as `recovered-after-close`, reason `acknowledged-after-close`: no grade. Shot `shots/d3-dol-back.png`. The same student who had pressed Submit while offline got full credit (`d1.mjs`), and an online student who typed and did not submit was graded (`d4.mjs`). | One dropout at the end of class hits the whole room at once. The student was promised it would be turned in, and is not told it was not. The server's rule is deliberate (`functions/shared/responseCheckpointFinalizer.mjs`, about line 284) and the work goes to the teacher's review list, so this is a promise and wording problem first (the teacher's list is READ: `functions/gradingFunctions.js`, about line 3340). | Words only: when the close passes and the answer had not reached the server, say so: "Time is up. Your answer had not reached MathMaster, so it was not turned in. Your teacher can still see it." Whether to accept the device's own capture time, as Submit does, is the owner's decision. |
| 3 | **SERIOUS** | SHOWN | **My Math Path does not keep a typed answer.** Under "Your work so far is saved. You can pick this session up again.", type an answer, then refresh (even 6 s later), or press "← Back to My Math Path" and come back: the box is empty (`j3.mjs`, `j4.mjs`). Classwork, exit tickets and Tests all keep it, even when the page closes 20 to 100 ms after the last key. | The sentence is false for the question in hand. A closed lid or a refresh loses the working-out on every multi-part item. | Give the session's question the same local draft key the classwork boxes use; until then: "Your checked answers are saved." (`src/components/student/PathSessionPlayer.jsx:177`). |
| 4 | **SERIOUS** | SHOWN | **A Test stops at the current question when the connection drops.** Next does nothing but show "You're offline, so this answer isn't saved yet. It is kept on this device — reconnect, then try again." (`j1.mjs`, `shots/j1-offline-next.png`). The answer is safe. | On patchy Wi-Fi a student cannot go on to the next question, though they were told "You can skip a question and come back to it." | Not small: it needs the test's questions on the device. Short of that, say it before the Test starts and tell the student to raise a hand. |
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
| 18 | MINOR | SHOWN | **With the large-text support on, the pinned bars take about 300 of the 768 pixels:** question bar and task card at the top, a two-row toolbar at the bottom (`shots/s3-large-text.png`). | The students with this support get the smallest window onto the question; with Chrome's bars showing it is smaller still. | Keep the toolbar on one row on a short screen, the rest under "More", or let the task card scroll away. |
| 19 | **SERIOUS** | SHOWN | **A timed Test drops the answer typed while offline if time runs out before the Wi-Fi is back.** 60-second Test, question 1 saved, connection lost, question 2 typed with about 50 s left (`t1.mjs <student> <s>`, two students, reconnected about 5 and 15 s after the end). The screen says "Offline — your answer is kept on this device and will save when you reconnect.", then "Time is up. Reconnect to the internet so your test can be turned in — your saved answers are kept." After reconnecting: "Your saved answers were turned in when time ran out. You answered 1 of 3 questions." Question 2 is not in the server's record. Shots `shots/t1-timeup-910001.png`, `shots/t1-back-910001.png`. | An answer finished in time counts as blank on a Test, after three promises that it was kept. With finding 4, at most one answer is lost: the one on screen. | The server's clock deciding is right, and accepting a late draft is the owner's decision (as in finding 2). The words can be fixed now: at time up, when a draft is unsaved, "The answer on this screen had not reached MathMaster, so it is not part of your Test. Tell your teacher."; keep the draft on the device or send it to the teacher as unscored work, so there is something to look at. |

### Finding 1 in detail

The Enter handler already knows a render can lag a keystroke, and waits, but only when the question still looks
**incomplete**. If the box held an earlier complete answer (a saved draft, or any second try), the question looks complete,
so Enter submits at once with that earlier answer. The Submit button never waits.

| Condition (shipped build) | Result |
| --- | --- |
| Page stalled 600 or 1200 ms, 120 to 150 ms a key, Enter | wrong answer graded, 6 of 6 |
| Page stalled 1200 ms, Submit clicked 400 ms after the last key | wrong answer graded, 2 of 2 |
| Exit ticket, stalled 900 ms, Submit clicked | wrong answer graded, 1 of 1; the only try gone |
| **No made-up stall**, processor slowed 12 times, 90 ms a key | wrong answer graded, 1 of 3 |
| Processor slowed 6 times, 90 ms a key | right, 3 of 3 |
| Stalled 300 ms, or not stalled | right, 6 of 6 |
| Throwaway build with the proposed fix, stalled 1200 ms, Enter and click | right, 6 of 6 |

Test that shows it: `slice-patches/chromebook-day-0001-submit-what-is-shown.patch` (tests only; adds
`tests/browser/teacherWorkflow/submitWhatIsShown.mjs`, for the harness on `main`, no emulator, under a minute). On `main` it
fails for both Enter and the Submit button ("the box shows 3/4, the server graded 1/9", exit 1); with the proposed fix it
passes both (exit 0). With the fix in, the Enter and submit platform tests passed (44 of 44); the full suite was not run
on it. The driver is not in a CI workflow yet; whoever applies the fix should place it in one.

How often a real Chromebook stalls for half a second at that moment is not known from here; see "Not covered".

A first idea, that the existing `flushSync` in `src/MathInput.jsx` was being skipped, was tested and is **wrong**: that
change alone made no difference.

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
