# Answer keys off the browser: Exit Ticket and Quiz

**Date:** 2026-12-22. **For:** the owner. **Status:** a design. Nothing is built or changed.
**Read from:** `main` at `3c11bfce`. **Builds on:** the answer-keys review (`docs/handoffs/lanes/answer-keys-in-browser.md` on branch `claude/lane-review-answer-keys-in-browser`) and the October plan (`docs/handoffs/ANSWER_KEY_SERVER_SIDE_DESIGN.md`).

## The short answer

1. **Yes, the answers are on the student's Chromebook today.** They arrive at sign-in, before the Exit Ticket opens. In my test, so did the answers to a quiz scheduled three days ahead.
2. **The server can keep them.** It would build each student's question, remove the answer, send the rest, and do the marking. It already does the marking.
3. **One thing changes for students.** Today an Exit Ticket says "Correct!" or "Incorrect" at once, even offline. After the change, that word comes from the server, so it needs a connection. The Quiz looks the same as today.
4. **It is eight small slices, about 9 working days for a lane** (my range is 8 to 12), then two school weeks of watching before it is on for everyone.
5. **It helps less while the lesson files are public.** Our own lesson files, answers included, are in the public repository. See the partner page, `docs/plans/2026-12-22-question-banks-in-a-public-repository-options.md`.

**To say yes to everything recommended here: "Yes to questions 1 to 5" (at the end).**

**DOL and Exit Ticket are one thing.** You asked about three activities. The code has two: the role `dol`, which it names "Exit Ticket / DOL", and the role `quiz`. The District DOL 2 *retest* is a secure Test, and no key reaches the browser there.

## 1. What reaches the browser today

I signed a made-up student in to the real app, with the real security rules and functions, on emulators. The lesson held marked answers so I could search for them.

| Where I looked | What was there |
| --- | --- |
| Network traffic, on Home, nothing opened | The Exit Ticket's typed answer, its correct choice, its worked solution, and the recipe for a question with changing numbers. Also the answer to the quiz that was three days away |
| Saved on the device (the browser's Firestore database) | The same |
| Page memory, with an Exit Ticket question open | The finished answer to that student's own version, worked out by the browser, with its worked solution |
| Saved on the device **after Log Out** | Still there |

The last row matters on shared Chromebooks: the next person at that device can read the file without signing in.

### Field by field

The browser downloads the whole lesson document, `assignments/{id}`. Exit Ticket and Quiz questions have the same shape, so this table holds for both. Counts are Exit Ticket questions in our 57 lesson files: **136 questions, 119 with a stored answer**. None of the 57 files has a Quiz section, so Quiz counts come only from the made-up lesson.

| Field in `sections[].questions[]` | Gives away the answer? | Found |
| --- | --- | ---: |
| `answerFields[].answer` | **Yes.** For a choice, it is the correct option's own words | 149 fields, 23 questions with choices |
| `solutionReview` | **Yes**, worked out in full | 95 |
| `generator.derived` | **Yes.** The formulas for the answer | 73 |
| `correctEquation`, `correctDomain`, `correctRange`, `expectedConstraints`, `xIntercepts`, `yIntercept`, `behavior` and similar | **Yes** | 38 |
| `acceptedAnswers` | **Yes** | 0 in these files; used by typed questions |
| `misconceptions`, `numericTolerance` | Partly | 18 |
| `questionFamily`, `generator.parameters` | With the app's own code, yes | 90 |
| `prompt`, `graph`, `equations`, options | No. The student has to see these | all |

The last row has a limit no design removes. If a question shows a graph, the data that draws the graph is on the device.

### What I checked in the earlier pages

| Claim | Result |
| --- | --- |
| The key is in the lesson document, for these roles | **True.** Seen in the traffic, on disk and in memory |
| The server re-marks the answer and ignores the browser's verdict | **True for all 136** Exit Ticket questions here: the server has a marker for each |
| One path still records the browser's own verdict, in any role | **True**, by reading. As in the review, the details stay off this public page |
| Exit Ticket and Quiz show no right or wrong, so students would notice nothing | **Wrong for the Exit Ticket.** It shows the verdict at once (`assignmentWorkspaceView.jsx:185`). True for the Quiz |
| The October plan removes the key by deleting fields from the lesson | **No longer enough.** See section 2 |
| The strict reading switches are on in production; the shadow key copy is deployed; how many live lessons are affected | **Could not check.** I have no production access |

![Exit Ticket today: "Incorrect", at once](../handoffs/lanes/answer-keys-design/dol-choice-wrong.png)
![Quiz today: "Response submitted. Feedback opens later"](../handoffs/lanes/answer-keys-design/quiz-right.png)

*Both reached by signing in as the made-up student and opening the question by its link, at 1366 by 768.*

## 2. Why the October plan needs to change

In October every Exit Ticket in the files was the same for all students. **Now 90 of 136 have different numbers for each student, and the browser works those numbers out, answer included.** Delete the answer fields and the browser can no longer build the question.

I tested both ways in the real question screen, at 1366 by 768:

| Way | Fixed questions (46) | Different numbers per student (90) |
| --- | --- | --- |
| **October:** delete the answer fields from the lesson | 43 open the same, 3 differ, 0 break | **54 break** |
| **This design:** the server builds the student's version, then removes the answer | 43 open the same, 3 differ, 0 break | 83 open the same, 7 differ, **0 break** |

So 126 of 136 open exactly as they do today, and 10 need small repairs, in three kinds of question:

- **Function characteristics (3):** a graph read-out goes missing.
- **Inequality workspace (4):** it opens under the wrong heading.
- **Answer boxes (3):** the "For example" number changes, because it is chosen to avoid the answer.

I then filled in every box. In 8 answer-box questions, the check that says "Write the full equation, including the equals sign" stopped working, because it reads the answer. With one try, that check must be kept. My Math Path already sends the needed form without the answer, so it can be copied from there.

**Limits of this test:** it covers opening and filling in, not a full submit. On 22 questions my filler never got as far as an open Submit button. Slice 8 must cover those.

## 3. The target

**What the browser gets.** The lesson document keeps a stub for each sealed question: its id, section, standard and value. The questions themselves come from a new callable, `openSealedSection`, which returns this student's versions with the answers removed.

**When it fetches them.** All at once, when Home loads, for lessons due today, and again when the lesson opens. The browser keeps the answer-free copy, so an Exit Ticket can still open if the connection drops later.

**Who marks.** The callable that already marks today, `ingestStudentSubmissions`. No new marker. Its reply gains the result, for the Exit Ticket only.

**Where the full questions live.** In `assignmentKeys/{id}`. Today's rules already let teachers read it and close it to students. **No security rule changes.**

### What the student sees

| Moment | Today | After |
| --- | --- | --- |
| Opens the Exit Ticket | Question appears | The same |
| Presses Submit, online | "Correct!" in under a tenth of a second (57 and 32 ms, two presses in my test) | "Submitted. Checking your answer." Then the same words as today |
| Presses Submit, slow line | "Correct!" at once | They can go to the next question. The result fills in when it arrives |
| Presses Submit, offline | "Correct!", then "Waiting for connection" | "Saved on this device. You will see if it is right when you are back online." |
| Time runs out | The latest complete answer is turned in by the server | The same |
| Quiz, any moment | "Response submitted. Feedback opens later" | The same |
| Signs in offline, never having loaded the lesson | Lesson does not open | The same |
| Goes offline after Home, before the questions arrive | Exit Ticket opens | **It cannot open.** "Reconnect to open your exit ticket." |

**Speed.** The wait after Submit is one trip to the server. I have no production timing, so I give no number. Slice 1 measures it on real Chromebooks before anything else depends on it.

**Never lose work.** The answer is stored on the device before it is sent, exactly as now. The bell-time words from the Chromebook lane (an answer that arrives after closing) apply unchanged.

### What the secure Test already gives us

| Shared | Not shared, and why |
| --- | --- |
| The question screen's "server marks this" mode, used by My Math Path and Live Challenge | The Test's one-question-at-a-time delivery. It cannot move to a new question offline, and an Exit Ticket must |
| The closed store and the storage format for keys | The Test's session, lock and proctor records. An Exit Ticket needs none |
| The answer-form hint sent without the answer | The Test's question format. Lessons use a different one |
| The code that rebuilds a student's version on the server, already used to mark it | |

**The blank-submit lane.** I read its page and its branch at `b5f822a1`. It stops an empty Submit from using a try, and this design keeps that. The fix for the path that keeps the browser's verdict is not on that branch yet. This design needs it: for a sealed question, a browser's verdict must never be recorded. Slice 2 starts after that fix is on `main`.

## 4. Slices and days

"Day" means a working day for a lane, with tests, CI and review. My basis: the blank-submit lane changed 193 files in one day, and recent pull requests merged 20 minutes to 3 hours after opening. Nothing here has been tried in code, so treat the total as 8 to 12.

Every slice ships behind a switch that is off. **With the switch off, the built site must be `main`'s, byte for byte.** Nearly every file below is the integrator's territory and needs a go-ahead by file.

| # | Slice | Days | Useful alone? |
| --- | --- | ---: | --- |
| **1** | **The server's mark is the one shown** on an Exit Ticket | 1 | **Yes.** The screen and the gradebook can never disagree, and we learn the real wait |
| 2 | The server can keep and read a sealed section | 1 | No visible effect |
| 3 | The server builds and sends answer-free questions | 1.5 | No visible effect |
| 4 | The student screen uses them, and the three repairs | 1.5 | Yes, on a demo lesson |
| 5 | Teacher screens read the sealed questions | 1 | Needed before sealing real lessons |
| 6 | Recovery, Review My Work and practice after the due date | 1 | Needed before sealing real lessons |
| 7 | Seal, unseal, and a safety net for old teacher tabs | 1 | **Yes.** The Quiz can go on here |
| 8 | Full rehearsal on Chromebook conditions | 1 | The proof to show an IT director |

### Files, tests and risk

**1. The server's mark is shown.**
- Files: `functions/gradingFunctions.js` (the "accepted" reply), `src/services/submissionIngestionService.js`, `src/app/student/gradingControls.js`, `src/app/student/assignmentWorkspaceView.jsx`, `src/QuestionEngine.jsx`, `vite.config.js` (the switch).
- Tests: right, wrong, offline, reply lost, second tab, reload while waiting. The Quiz reply carries no result.
- Risk: medium. A question waiting for its result must count as finished, or "Next" and "section complete" stall.

**2. Keep and read a sealed section.**
- Files: `functions/lib/assignmentKeyShadow.js`, `functions/entry.js`, a new `functions/lib/fullAssignment.js`, and the readers that need question content: `functions/gradingFunctions.js`, `functions/functionsCommon.js`, `functions/authoringFunctions.js`, `functions/mathPathFunctions.js`, `functions/liveChallengeFunctions.js`, `functions/lib/reviewMyWork.js`, `functions/lib/retroactiveAccommodation.js`, `functions/shared/submissionIngestion.mjs`.
- Tests: the same answers give the same grade records, sealed and not. A sealed question never records a browser's verdict.
- Risk: **the highest.** The functions open a lesson in 68 places. The first job is to list which ones need the questions. One missed reader would grade against a stub, so a stub must refuse to be graded and hold the work for the teacher.

**3. Build and send.**
- Files: `functions/gradingFunctions.js` (new `openSealedSection`), a new `functions/lib/sealedSection.js`, a new `functions/shared/sealedQuestion.mjs`, and the test lists that name every callable.
- Tests: for every Exit Ticket question in every lesson file, the server's version equals the browser's and no key field remains. An unknown field is refused, not sent. Another class's student is refused.
- Risk: medium. Extra-support versions of a question must match what that student gets today.

**4. The student screen.**
- Files: `src/app/student/gradingControls.js`, `assignmentWorkspaceView.jsx`, `src/QuestionEngine.jsx`, `src/MultiAnswerGrader.jsx`, `src/platform/interaction/answerShapeGuard.js`, `src/platform/interaction/answerFormatHints.js`, the systems workspace and function characteristics screens, a new service and a new device store, both loaded only with a lesson.
- Tests: open, drop the connection, answer, return. Log out, then search the device for the answer.
- Risk: medium. **First-load size is measured by content.** Nothing may be added to it.

**5. Teacher screens.**
- Files: `src/app/teacher/workspaceAssignmentActions.js`, `src/components/teacher/TeacherQuestionReviewPanel.jsx`, `src/components/teacher/SimulatedStudentExperience.jsx`, `src/platform/resources/assignmentWorksheetPdfModel.js`, `src/platform/assignment/liveQuestionCorrection.js`.
- Tests: preview, edit, save, copy and print a sealed lesson.
- Risk: medium. A teacher saving from an old tab could put stubs over real questions. Slice 7 catches that. Until then no real lesson is sealed.

**6. After the Exit Ticket.**
- Files: `src/components/student/SectionRecoveryRunner.jsx`, `functions/shared/sectionRecoveryService.mjs`, `functions/shared/sectionRecoveryActions.mjs`, `functions/lib/reviewMyWork.js`, `src/platform/student/reviewMyWorkModel.js`.
- Tests: a Recovery from start to finish. No answer before the lesson has closed for the whole class, which is today's rule for solutions.
- Risk: medium. Today Recovery builds its questions, answers included, in the browser from the same lesson. It would stop working on a sealed one.

**7. Seal and unseal.**
- Files: `functions/lib/assignmentKeyShadow.js`, `functions/entry.js`, a new operator script (dry run by default), `src/platform/preflight/questionGenerationPreflight.js`.
- Tests: seal, unseal, and the lesson is byte for byte the original. Never seal during an open window. Pre-Flight refuses to seal a question the server cannot mark.
- Risk: medium. Undo is one step per lesson.

**8. Rehearsal.** Tests only: a class of 30 on emulators; slow and dropped connections; old tabs; both student views.

### Turning it on

Demo school first. Then the Quiz, because nothing changes on screen. Then Exit Tickets for one teacher for a school week, comparing marks. Then everyone. Browsers that already hold a lesson lose the answers when they next sync it.

## 5. What people would notice

**Students:** a short "Checking your answer" on Exit Tickets, and no verdict while offline.
**Teachers:** nothing in class. Opening a lesson to edit or print reads one more record.
**A visiting IT director:** can be told, and shown, that Exit Ticket and Quiz answers are never sent to the device.

**What it still does not do:** hide data the student must see, stop students telling each other, or cover Warm-Up, Classwork and Practice. Those keep their answers on the device so checking stays instant and works offline.

## 6. Questions for you

1. **Should we build this, slice 1 first?** I recommend yes. Slice 1 is worth having even if we stop there.
2. **Should an Exit Ticket still say right or wrong straight away?** I recommend yes, from the server. The other choice is to hold it until the Exit Ticket closes, which also stops one student telling another. But students would lose quick feedback.
3. **Offline, may the verdict wait until the student reconnects?** I recommend yes. There is no way to show it offline without the answer being on the device.
4. **Quiz first, then Exit Ticket?** I recommend yes. The Quiz change is invisible, so it is the safest first use.
5. **Leave Warm-Up, Classwork and Practice as they are?** I recommend yes for now. Slice 1's timings will show what a server check would cost there.

## 7. What I ran, and did not

- **Browser runs:** the built app, `firestore.rules` and the functions, on emulators under a `demo-` project, using the Chromebook lane's rig and a made-up school. One student, a few presses.
- **Render test:** all 136 Exit Ticket questions, in three versions, in the platform's own question harness. The unchanged version was drawn twice as a control and never differed.
- **Counts:** all 57 files in `teacher-import-jsons/`, through the real import.
- **Not run:** anything in production, a real Chromebook, the new student view, a full class, any test suite. No product code was changed.
