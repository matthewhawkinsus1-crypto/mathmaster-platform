# Answer keys off the browser: Exit Ticket and Quiz

**Date:** 2026-12-22. **For:** the owner. **Status:** a design. Nothing is built or changed. Corrected after an independent fact-check (audit three). **(not verified)** marks a figure that check could not confirm.
**Read from:** `main` at `3c11bfce`. **Builds on:** the answer-keys review (`docs/handoffs/lanes/answer-keys-in-browser.md` on branch `claude/lane-review-answer-keys-in-browser`) and the October plan (`docs/handoffs/ANSWER_KEY_SERVER_SIDE_DESIGN.md`).

## The short answer

1. **Yes, the answers are on the student's Chromebook today.** In our lesson files, 119 of 136 Exit Ticket questions carry a stored answer. Quizzes work the same way.
2. **The server can keep them.** It would build each student's question, remove the answer, send the rest, and do the marking. It already does the marking.
3. **One thing changes for students.** Today an Exit Ticket says "Correct!" or "Incorrect" at once, even offline. After the change, that word comes from the server, so it needs a connection. The Quiz looks the same as today.
4. **It is eight small slices, about 9 working days for a lane** (my range is 8 to 12, not verified), then two school weeks of watching before it is on for everyone.
5. **No answer leaves the device until slice 7.** The slices before it are groundwork.
6. **It helps less while the lesson files are public.** Our own lesson files, answers included, are in the public repository. See the partner page, `docs/plans/2026-12-22-question-banks-in-a-public-repository-options.md`.

**To say yes to everything recommended here: "Yes to questions 1 to 5" (at the end).**

**DOL and Exit Ticket are one thing.** You asked about three activities. The code has two: the role `dol`, which it names "Exit Ticket / DOL", and the role `quiz`. A District DOL *retest* is a secure Test: while it is open, no answer is sent to the browser.

## 1. What reaches the browser today

I signed a made-up student in to the real app, with the real security rules and functions, on emulators, using made-up questions. Stored answers reached the device for both activities: typed answers, choices, worked solutions and recipes for the Exit Ticket, and typed answers for the Quiz (the only kind I tested there).

**This repository is public, so this page gives kinds and counts only.** The field-by-field detail and the measuring scripts are not here; the lanes lead can have them by message.

### By kind

Exit Ticket and Quiz questions have the same shape. Counts are Exit Ticket questions in our 57 lesson files: **136 questions, 119 with a stored answer**. None of the files has a Quiz section, so Quiz findings come only from the made-up lesson.

| Kind of information | Gives away the answer? | Found |
| --- | --- | ---: |
| Typed answers and correct choices | **Yes** | 149 |
| Worked solutions | **Yes** | 95 |
| Recipes for questions with changing numbers | **Yes** | 73 |
| Stored graph and equation features | **Yes** | 38 |
| Notes on common mistakes, and how close counts as right | Partly | 17 questions: 16 with notes, 1 with a set tolerance |
| The question itself: wording, graph, options | No. The student has to see it | all |

The last row has a limit no design removes. If a question shows a graph, the data that draws it is on the device.

### What I checked in the earlier pages

| Claim | Result |
| --- | --- |
| The key is in the lesson document, for these roles | **True.** Seen in the running app |
| The server re-marks the answer and ignores the browser's verdict | **True for all 136** Exit Ticket questions here: the server has a marker for each |
| One known weakness in marking is still open | **True**, by reading. It is with the integrator and is not described here |
| Exit Ticket and Quiz show no right or wrong, so students would notice nothing | **Wrong for the Exit Ticket.** It shows the verdict at once (`assignmentWorkspaceView.jsx:185`). True for the Quiz |
| The October plan removes the key by deleting fields from the lesson | **No longer enough.** See section 2 |
| Production settings, what is deployed there, and how many live lessons are affected | **Not verified.** I have no production access |

![Exit Ticket today: "Incorrect", at once](../handoffs/lanes/answer-keys-design/dol-choice-wrong.png)
![Quiz today: "Response submitted. Feedback opens later"](../handoffs/lanes/answer-keys-design/quiz-right.png)

*Both reached by signing in as the made-up student and opening the question by its link, at 1366 by 768.*

## 2. Why the October plan needs to change

In October every Exit Ticket in the files was the same for all students. **Now 90 of 136 have different numbers for each student, and the browser works those numbers out, answer included.** Delete the answer fields and the browser can no longer build the question.

I tested both ways in the real question screen, at 1366 by 768:

| Way | Fixed questions (46) | Different numbers per student (90) |
| --- | --- | --- |
| **October:** delete the answer fields from the lesson | 43 open the same, **3 break** | **54 break** |
| **This design:** the server builds the student's version, then removes the answer | 43 open the same, **3 break** until repaired | 83 open the same, 7 differ, 0 break |

So of 136 questions, **126 open exactly as they do today, 7 can be used but look different, and 3 are broken until repaired.** All ten must be repaired before any real lesson is sealed.

| Questions | What goes wrong | Repair | Slice |
| --- | --- | --- | --- |
| **3, broken.** Reading a graph, all in one DOL review lesson | **The graph disappears.** The student is asked to read empty axes, because the graph is drawn from the stored answer | The server sends the curve as a drawing, apart from the answer. The screen draws from that | 3 sends it, 4 draws it |
| 4, usable. Inequality workspace | It opens under the wrong heading | The server sends which kind of question it is | 3 and 4 |
| 2, usable. Systems of inequalities | The row of <, ≤, > and ≥ keys is missing | The server sends which keys to show | 3 and 4 |
| 1, usable. An answer box | The "For example" number changes, because it is chosen to avoid the answer | The server chooses the example | 3 and 4 |

My first version of this page said none would break. My test looked for error words and missed the empty graphs. The independent check found them.

I then filled in every box. In 8 answer-box questions, the check that says "Write the full equation, including the equals sign" stopped working, because it reads the answer. With one try, that check must be kept. My Math Path already sends the needed form without the answer, so it can be copied from there.

**Limits of this test:** it covers opening and filling in, not a full submit. On 22 questions my filler never got as far as an open Submit button. Slice 8 must cover those. Each of the 90 was drawn in one student's version only.

## 3. The target

**What the browser gets.** The lesson document keeps a stub for each sealed question: its id, section, standard and value. The questions themselves come from a new callable, `openSealedSection`, which returns this student's versions with the answers removed.

**When it fetches them.** All at once, when Home loads, for lessons due today, and again when the lesson opens. The browser keeps the answer-free copy, so an Exit Ticket can still open if the connection drops later.

**Who marks.** The callable that already marks today, `ingestStudentSubmissions`. No new marker. Its reply gains the result, for the Exit Ticket only.

**Where the full questions live.** In `assignmentKeys/{id}`. Today's rules already let teachers read it and close it to students. **No security rule changes.**

### What the student sees

| Moment | Today | After |
| --- | --- | --- |
| Opens the Exit Ticket | Question appears | The same |
| Presses Submit, online | "Correct!" in under a tenth of a second (57 and 32 ms, two presses in my test, not verified) | "Submitted. Checking your answer." Then the same words as today |
| Presses Submit, slow line | "Correct!" at once | They can go to the next question. The result fills in when it arrives |
| Presses Submit, offline | "Correct!", then "Waiting for connection" | "Saved on this device. You will see if it is right when you are back online." |
| Time runs out | The latest complete answer is turned in by the server | The same |
| Quiz, any moment | "Response submitted. Feedback opens later" | The same |
| Signs in offline, never having loaded the lesson | Lesson does not open | The same |
| Goes offline after Home, before the questions arrive | Exit Ticket opens | **It cannot open.** "Reconnect to open your exit ticket." |

**Speed.** The wait after Submit is one trip to the server. I have no production timing, so I give no number. The first step of slice 1 measures it on real Chromebooks, with no change on screen.

**Never lose work.** The answer is stored on the device before it is sent, exactly as now. The bell-time words from the Chromebook lane (an answer that arrives after closing) apply unchanged.

### What the secure Test already gives us

| Shared | Not shared, and why |
| --- | --- |
| The question screen's "server marks this" mode, used by My Math Path and Live Challenge | The Test's one-question-at-a-time delivery. It cannot move to a new question offline, and an Exit Ticket must |
| The closed store and the storage format for keys | The Test's session, lock and proctor records. An Exit Ticket needs none |
| The answer-form hint sent without the answer | The Test's question format. Lessons use a different one |
| The code that rebuilds a student's version on the server, already used to mark it | |

**The blank-submit lane.** I read its page and its branch at `b5f822a1`. It stops an empty Submit from using a try, and this design keeps that. The integrator's marking fix is not on that branch yet. This design needs it: for a sealed question, a browser's verdict must never be recorded. **No slice starts until that fix is on `main`,** slice 1 included: the fix changes `functions/gradingFunctions.js` and `src/QuestionEngine.jsx`, and so does slice 1.

## 4. Slices and days

"Day" means a working day for a lane, with tests, CI and review. My basis: the blank-submit lane changed 193 files in one day, and recent pull requests merged 20 minutes to 3 hours after opening. Nothing here has been tried in code, so treat the total as 8 to 12. **All the day counts are my estimates and are not verified.**

Every slice ships behind a switch that is off. **With the switch off, the built site must be `main`'s, byte for byte.** Nearly every file below is the integrator's territory and needs a go-ahead by file.

| # | Slice | Days | Useful alone? |
| --- | --- | ---: | --- |
| **1** | **a.** Measure the wait, with nothing changed on screen. **b.** Show the server's mark on an Exit Ticket | 1 | **a: yes,** it tells us the real wait. **b: not much.** It takes no answer off the device, and students get a wait and no result offline. Turn it on only with the sealing |
| 2 | The server can keep and read a sealed section | 1 | No visible effect |
| 3 | The server builds and sends answer-free questions | 1.5 | No visible effect |
| 4 | The student screen uses them, and the ten repairs | 1.5 | Yes, on a demo lesson |
| 5 | Teacher screens read the sealed questions | 1 | Needed before sealing real lessons |
| 6 | Recovery, Review My Work and practice after the due date | 1 | Needed before sealing real lessons |
| 7 | Seal, unseal, and a safety net for old teacher tabs | 1 | **Yes.** The Quiz can go on here |
| 8 | Full rehearsal on Chromebook conditions | 1 | The proof to show an IT director |

### Files, tests and risk

**1. Measure the wait, then show the server's mark.**
- Step a: time the trip from Submit to the server's reply. The app already times it on the device; I have not checked whether those timings reach us.
- Step b: the screen shows the server's mark in place of the browser's.
- Files: `functions/gradingFunctions.js` (the "accepted" reply), `src/services/submissionIngestionService.js`, `src/app/student/gradingControls.js`, `src/app/student/assignmentWorkspaceView.jsx`, `src/QuestionEngine.jsx`, `vite.config.js` (the browser's switch), and a server switch in the grading settings. With the server's switch off, its reply is exactly today's.
- Tests: right, wrong, offline, reply lost, second tab, reload while waiting. **An empty Submit the server refuses, and every other refusal: the screen must stop waiting and say what happened, or it waits for ever.** The Quiz reply carries no result.
- Risk: medium. A question waiting for its result must count as finished, or "Next" and "section complete" stall.

**2. Keep and read a sealed section.**
- Files: `functions/lib/assignmentKeyShadow.js`, `functions/entry.js`, a new `functions/lib/fullAssignment.js`, and the readers that need question content: `functions/gradingFunctions.js`, `functions/functionsCommon.js`, `functions/authoringFunctions.js`, `functions/mathPathFunctions.js`, `functions/liveChallengeFunctions.js`, `functions/lib/reviewMyWork.js`, `functions/lib/retroactiveAccommodation.js`, `functions/shared/submissionIngestion.mjs`.
- Tests: the same answers give the same grade records, sealed and not. A sealed question never records a browser's verdict.
- Risk: **the highest.** The functions open a lesson in 68 places by my count (not verified; the independent check counted 78 to 84, depending on what is counted). The first job is to list which ones need the questions. One missed reader would grade against a stub, so a stub must refuse to be graded and hold the work for the teacher.

**3. Build and send.**
- Files: `functions/gradingFunctions.js` (new `openSealedSection`), a new `functions/lib/sealedSection.js`, a new `functions/shared/sealedQuestion.mjs`, and the test lists that name every callable.
- Repairs: the server also sends what the ten questions above need: the curve, the kind of question, the keys and the example, never the answer.
- Tests: for every Exit Ticket question in every lesson file, in several students' versions, the server's version equals the browser's and no key field remains. An unknown field is refused, not sent. Another class's student is refused.
- Risk: medium. Extra-support versions of a question must match what that student gets today.

**4. The student screen.**
- Files: `src/app/student/gradingControls.js`, `assignmentWorkspaceView.jsx`, `src/QuestionEngine.jsx`, `src/MultiAnswerGrader.jsx`, `src/platform/interaction/answerShapeGuard.js`, `src/platform/interaction/answerFormatHints.js`, the systems workspace and function characteristics screens, a new service and a new device store, both loaded only with a lesson.
- Tests: the ten repaired questions are compared by picture, not only by words. Open, drop the connection, answer, return. No answer is on the device at any point.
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

Demo school first, with slice 1's visible part on. Then the Quiz, because nothing changes on screen. Then Exit Tickets for one teacher for a school week, comparing marks. Then everyone.

## 5. What people would notice

**Students:** a short "Checking your answer" on Exit Tickets, and no verdict while offline.
**Teachers:** nothing in class. Opening a lesson to edit or print reads one more record.
**A visiting IT director:** can be told, once a lesson is sealed, that its Exit Ticket and Quiz answers are not sent to the device while the lesson is open. Solutions are still shown after it closes for the whole class, as today.

**What it still does not do:** hide data the student must see, stop students telling each other, or cover Warm-Up, Classwork and Practice. Those keep their answers on the device so checking stays instant and works offline.

## 6. Questions for you

1. **Should we build this, starting with the measurement?** I recommend yes. The measurement changes nothing on screen and tells us the real wait. The rest is worth building only if you want to go through to slice 7, where the answers come off.
2. **Should an Exit Ticket still say right or wrong straight away?** I recommend yes, from the server, starting on the day its answers come off the device. The other choice is to hold it until the Exit Ticket closes, which also stops one student telling another. But students would lose quick feedback.
3. **Offline, may the verdict wait until the student reconnects?** I recommend yes. There is no way to show it offline without the answer being on the device.
4. **Quiz first, then Exit Ticket?** I recommend yes. The Quiz change is invisible, so it is the safest first use.
5. **Leave Warm-Up, Classwork and Practice as they are?** I recommend yes for now. Slice 1's timings will show what a server check would cost there.

## 7. What I ran, and did not

- **Browser runs:** the built app, `firestore.rules` and the functions, on emulators under a `demo-` project, using the Chromebook lane's rig and a made-up school. One student, a few presses.
- **Render test:** all 136 Exit Ticket questions, in three versions, in the platform's own question harness. The unchanged version was drawn twice as a control and never differed.
- **Counts:** all 57 files in `teacher-import-jsons/`, through the real import.
- **Not run:** anything in production, a real Chromebook, the new student view, a full class, any test suite. No product code was changed.
