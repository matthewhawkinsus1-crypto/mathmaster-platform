# Lane: Recovery turn-in rule and gradebook wording (build)

Newest first. Branch `claude/lane-recovery-turn-in-build`. Base: `origin/main` `4d3a1e29f`.

## 2026-12-22, 19:55 UTC: first full suite found three failures; two were mine and are fixed; final runs going

**First full platform run, cuts 2 to 4, by shard** (this is the re-run; the first try hit my time limit):

| Shard | Exit | Passed | Failed |
|---|---|---|---|
| 1 | 1 | 5,462 (2 skipped) | 1 |
| 2 | 0 | 5,531 | 0 |
| 3 | 0 | 5,494 | 0 |
| 4 | 1 | 5,615 | 1 |

- **Shard 4, mine:** `teacherIdentityArchitecture` finds the end of a function by the text of a condition that cut 3 had shortened to save bytes. The line is restored; the test is untouched.
- **Shard 1, not the code:** `testsAffected` samples old pull requests, and this clone had no history. It failed the same way on untouched main. With the history fetched it passes, 5 of 5.
- **Cut 1, mine:** in its own run, `districtStampStoredUnmerged` went red. The turn-in row was stamped without the stored row being read in the same transaction. It now is. I did not add it to that test's list of exceptions.

**Cut 3's tile label is now "Not in a lesson"** (the headline stays "Not in a lesson now"). That keeps the first load from growing: raw / gzip, names held still, signIn 0 / 0, studentHome 0 / -5, teacherHome -64 / -2.

**Passed on cut 1 before that last fix, so being run again:** grading emulator suites 137 of 137, rules suite exit 0 with a new test that the real rules refuse a student every change to the turn-in row.

**Running now:** the full platform suite on all four cuts together (they share no source file except cut 4 on cut 2), and cut 1's emulator, rules and callable suites. **Then:** the owner's pictures, and delivery.

## 2026-12-22, 19:23 UTC: files cleared; all four cuts built, checks still running; nothing delivered

**The integrator's written go-ahead, by file** (relayed by the lanes lead, 19:06 UTC). Cut 1: `functions/gradingFunctions.js`, `functions/shared/sectionRecoveryActions.mjs`, `functions/shared/sectionRecoveryRecord.mjs`, new `sectionRecoveryTurnIn.mjs`, new `recoveryAnswerDraft.mjs`, and the design's screen files. Cuts 2 to 4: `gradebookTabView.jsx`, new `gradebookQuestionRows.js`, `livePresence.js`, `liveCoaching.js`, `LiveClassMonitor.jsx`, `GradebookAssignmentBar.jsx`, new `gradebookClosedWords.js`, `TeacherHome.jsx` and new `lastSessionNote.js` (the last two are not needed and not touched). The new teacher view belongs to the integrator's lane.

**The owner's answers, Q205** (relayed the same way): (a) a held Recovery given a replacement question turns in the answers to the questions the student now has, the replacement included; (b) Recoveries already open on release day close the old way; (c) the wording table waits for pictures: as the page opens, both widths, and large text.

**The design changed in three places.** Its page still shows the first version; the ledger note in the cut 1 patch is the current one.
- Question 1 is settled by (a), so `resolveHeldSectionRecovery` changes too.
- Question 2 is settled by (b), **against my recommendation**. Only Start and a teacher's replacement question enrol a Recovery. The page promises a turn-in only for an enrolled one; any other reads "Submit before then. Saved answers are not turned in for you."
- A final date moved earlier is now acted on at the new date. The design had listed that as a limit. It adds `expediteCheckpointsOnSectionClose` to the functions that change, in a file already cleared.

| Check | Cut 1 | Cut 2 | Cut 3 | Cut 4 (on cut 2) |
|---|---|---|---|---|
| Ledger, `--base 4d3a1e29f` | exit 0 | exit 0 | exit 0 | exit 0 |
| Its own platform test | 11 pass | 7 pass | in two existing files | 6 pass |
| Its own emulator test (real callables, job, triggers) | 9 pass | none | none | none |
| Mutations | 13 of 13 red | in the 14 below | in the 14 below | in the 14 below |

First load, measured with the answer-checker lane's `compare.mjs`, same commit and build time, names held still:

| | Cut 1, raw / gzip | Cut 3, raw / gzip |
|---|---|---|
| signIn | -39 / -7 | 0 / 0 |
| studentHome | -78 / -311 | -1 / -8 |
| teacherHome | -109 / -308 | -61 / -2 |

Cuts 2 and 4: no first-load file changes, by my own measure below; to be repeated with `compare.mjs`.

**The full platform suite has no result yet.** Its first run was stopped by my 30-minute limit after 16,767 passes and 1 failure. That failure was a temporary emulator config I had left in the repository root; without it the test passes. The one re-run is going, on cuts 2 to 4 together. Cut 1 has not had its full run.

**Still to do before delivery:** the rest of the suite, the emulator suites that touch grading, the rules suite, a check that a student cannot change the turn-in row (so far only read from the rules), and the pictures for the owner.

## 2026-12-22, 18:35 UTC: design ready, cuts 2 to 4 drafted, nothing delivered

**Delivered: nothing.** No file is under `slice-patches/`. The integrator has not cleared the files, and the owner has not seen the words.

- **Cut 1:** design page `docs/plans/2026-12-22-recovery-turn-in-design.md`. Not cut. It waits for the go-ahead by file and for two answers from the owner.
- **Cuts 2 to 4:** working drafts, kept in `recovery-turn-in-build/drafts/` so they are not lost. **Do not apply them.** They have no ledger rows yet. The same drafts are also committed in this branch's `src/` and `tests/`, as a backup only: they are not a delivery, and this branch is not to be merged.

### What I reproduced, and how

Auth, Firestore and Functions emulators, with the repository's real rules and real functions. The app ran on a Vite dev server with only `src/firebase.js` and `src/firebaseApp.js` pointed at the emulators. Central time, 1366 by 768. The school is the repository's invented one (`tests/browser/teacherWorkflow/fixture.js`, `recovery=p0`), written into Firestore. The driver is not committed. The emulators do not run scheduled jobs, so the exit ticket's own one-minute job was read, not driven.

| Finding | Steps | Seen on main |
|---|---|---|
| 27 | Grades, Period 1, a lesson with a finished Recovery, Details | Two wrong answers and one right: all three say "90% credit". After Grant Full Credit on Question 1: "Teacher assigned · 90%". Stored answers are unchanged. |
| 28 | A student opens a lesson, answers, goes back to Home | The live record is deleted. The teacher's tile: "Not started", "Has not started. No activity recorded for this assignment...", the same after a reload. |
| 29 | A student saves 1 of 3 Recovery answers; the final date is moved to 6 seconds ahead | 22 seconds after it: still "Submit Exit ticket Recovery (1/3 saved)". Pressing it is refused. Stored: `inProgress`, no score, the answer still in the draft. |
| 30 | The final date is moved to the past; Grades | "In progress", "Nobody has finished yet.", "...missing evidence, not wrong evidence" beside 17%, which counts 5 blanks as 0. |

In 29, my first check said a closing time was shown. It had matched the words "until you submit". The code confirms there is none on that page.

### Words, for the owner (all are box (a); no yes is claimed)

| Cut | Before | After |
|---|---|---|
| 2, a wrong question | "90% credit" (the section's score) | "Incorrect · 0%" |
| 2, a right question | "90% credit" | "Correct ✓" |
| 2, after full credit | "Teacher assigned · 90%" | "Teacher assigned · Correct ✓" |
| 2, new line above the questions | none | "Exit ticket: Recovery 67% replaced the original (0%). The questions below show the original answers." The middle sentence is the Recovery record's own, so it changes with the case. |
| 3, tile headline | "Not started" | "Not in a lesson now" |
| 3, tile label | "Not started" | "Not in a lesson" |
| 3, advice box | "Has not started" / "No activity recorded for this assignment. Check the device and the sign-in before assuming this is about the mathematics." | "They may have finished" / "Check Grades, then the device and the sign-in." |
| 4, under a grade | "1 of 6 answered, 100% correct on those. The 5 unanswered questions are missing evidence, not wrong evidence." | "Closed. 1 of 6 answered, 100% correct on those. The 5 unanswered questions count as 0." |
| 4, box | "In progress" | "Not finished" |
| 4, class line | "Nobody has finished yet." | "Closed. Nobody answered every question." |

- **Cut 3** changes words only. The tile stays red. Home does not hold saved answers, so it cannot tell a student who finished from one who never opened the lesson. The words are true of both. The headline is shared code, so **the new teacher view's Home shows it too**.
- **Cut 4** goes by each student's own final date, extensions included. The box and the class line change only when nobody unfinished can still work. It never changes a Test Cycle or a grade the teacher set for the whole assignment.
- **Cut 2** also removes "Inspect Response / Override Grade" from a question the student never answered in the original. It showed there only because the Recovery's score had been written on it.

Pictures, 1366 by 768, in `recovery-turn-in-build/`, each as `-before` and `-after`: `27-after-grant`, `28-tile`, `30-gradebook`, `30-bar-all-closed`. Also `29-after-the-close-before`. The script scrolled the card, tile or row into view. In 27 it first pressed Grant Full Credit; in `30-bar` it scrolled to the summary.

### First load, by content, hash names held still (bytes, gzip)

| | signIn | studentHome | teacherHome |
|---|---|---|---|
| main | 135,310 | 697,678 | 807,913 |
| cuts 2 and 4 | +0 | +0 | +0 |
| cut 3 | +0 | -8 | -3 |

No file joins or leaves. Cut 3 does not grow because the new words are shorter and a helper in `livePresence.js` lost an argument nothing used.

### What ran

- The four touched test files: 42 pass, 0 fail. Against main's code: 4 fail (two because the new files are not there).
- 14 mutations: 13 went red. The one that did not showed a filter that did nothing; it is removed.
- `npm run build`: exit 0.
- Full platform suite: running in four shards, no result yet.
- **Not run yet:** lint on the whole tree, the rules suite, the emulator suites that touch grading, the ledger check, each cut alone on the base.

### Findings, not cut

- **New teacher view, finding 28** (`src/platform/teacher/nextView/homeModel.js:99` to `:106`, `src/components/teacher/next/NewTeacherHome.jsx:157`): a student with no lesson open still counts as "not started", then as "need you" after five minutes.
- **Live Class, Walkthrough** (`src/platform/teacher/walkthroughMonitor.js:47`): "Not started" for the same student. Same cause as 28.
- **Assignment details** (`src/components/teacher/AssignmentHub.jsx`): its own "In progress" box; by the code, unchanged after the final date.

## Polish notes

- **Teacher Home, Live Class tile.** A student with no lesson open gets a red tile, the same label twice, "No assignment open", an advice box and five buttons, one of them "Parent follow-up". For a student who finished, it reads as an alarm. Every teacher meets it each period.
- **Grades, Details, question cards.** "Question 1 · multiAnswer · Grade ×4" shows an internal code for the kind of question. Every teacher who opens Details.
- **Grades, class table.** The column headings run together at 1366 wide ("ClassworkPracticeDOL"). Every teacher.
- **Grades, Details.** "DOL Recovery" in one box and "Exit ticket" in the next name the same thing.
