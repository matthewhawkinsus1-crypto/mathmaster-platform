# Post-merge tester

Walks the made-up demo school on `main` as the pull requests merge together. Newest round first. Every person in it is invented; nothing here reaches a real Firebase project.

## Round 61: main `f53ee8e72` (#1048: sets 6 and 7)

Contains #1048: Classic-view browser checks (tests only), and three style rules so that the new view's graphing calculator keys are not covered. Previous round: `17db22045`.

Walk: screens 60 of 60 PASS. Teachers on emulators: 30 steps, the same ten as every earlier round; rigor check 3 of 3. **No regression found.** Main's CI is green on this commit.

Also opened the calculator's keys at 1366 and 390 in both views, before and after moving it (STAAR review): every key is on screen. **Not checked:** the calculator the new rules are written for (the docked one beside an ordinary question); the lessons tried did not offer the graphing calculator.

Lacks polish (same with the previous style rules, so not from this merge): on the STAAR review at 1366x768 the round resize button lies over the bottom right corner of the calculator's Enter key; the middle of the key is clear. Picture: `post-merge-tester/pictures/r61-staar-calculator-enter.png`.

## Round 60: main `17db22045` (#1047: set 5, the demo district's screens)

Contains #1047: a district's record can say which screens it has (switch shipped off), a sign-in asks the server one more question, and the demo district's rehearsal and walk run in CI. Previous walked round: `f46240325`.

Walk: screens 60 of 60 PASS. Teachers on emulators: 30 steps, the same ten as every earlier round; rigor check 3 of 3. **No regression found.** Main's CI is green on this commit and on `d70dfb3a1`.

**Not checked:** the switch turned on, and the new sign-in question against a real or emulated server answering or failing (the screen walk uses stand-ins and does not sign in).

## Main `d70dfb3a1` (set 4: the district export script): not walked

Since `f46240325` only the district export script, its helpers and tests and one commercial doc changed; nothing the app or its functions run. No walk. Its CI was still queued when this was written. The export script itself was not run.

## Round 59: main `f46240325` (#1044 new student view for every student, #1045 set 3)

Contains #1044 (the new student view is where every student starts; `?classic=1` is the way back) and #1045 (twelve finished pieces switched on, and look-alike characters read as their own before grading). Previous round: `79087a527`. The walk's overlay now keeps main's copy of `newStudentView.vite.config.mjs`.

Walk: screens 60 of 60 PASS (both student views). Teachers on emulators: 30 steps, the same ten as every earlier round; rigor check 3 of 3. **No regression found.** Main's CI on this commit is green.

Also tried at 1366 and 390 wide: a student with no setting gets the new view; `?classic=1` gives the old one, and the next visit without it stays old. No page errors.

**Not checked:** the switches of #1045 (count by DOK, blank tool on a Test, job records, lesson web links, AI writing notes, teacher's new-lesson settings, what a class missed, the school page, moving examples and notes) and the look-alike characters. The walk's steps do not go there.

## Round 58: main `79087a527` (#1043: the keypad and guard set)

Contains #1043: a phone's number keypad and focus (the question's heading after "Your turn", the task giving room to the keys, the inequality graph, fraction boxes keeping the keypad after a tablet is turned back), the support sheet, and CI's browser guard. Previous round: `39c9edb0c`. The walk's overlay now keeps main's copy of `submitWhatIsShown.mjs`, which the guard set changed.

Walk: screens 60 of 60 PASS. Teachers on emulators: 30 steps, the same ten as every earlier round; rigor check 3 of 3. **No regression found.** Main's CI on this commit is green.

**Not checked by hand: the keypad itself.** At 390 and 360 wide I did not reach an unanswered question with a MathMaster number-keypad box in the demo or harness lessons (the typed boxes met were maths fields, which use their own keyboard button, or answered questions). What covers it is the merge's own tests.

## Round 57: main `39c9edb0c` (#1041: the second settings release)

Contains #1041: `OWN_SETTINGS` = `readOwn` and `readDistrictSettings` on, so the district reads its own copy of the seven settings. Previous round: `06614a7ee`.

Walk: screens 60 of 60 PASS. Teachers on emulators: 30 steps, the same ten as every earlier round; rigor check 3 of 3. **No regression found.**

Also on emulators in the real app, one setting (a period's course level): with only the old shared copy the screen showed it; with the two copies different it showed the district's own; a save then wrote both the same. No console error. The other six settings were not tried by hand. So a district copy that is older than the shared one would be shown: the one-time copy and the first settings release have to be in place before this goes live.

## Round 56: main `06614a7ee` (#1040: before a second district)

Contains #1040: with one district known nothing is meant to change; lesson rules, class settings and late answers of students in no class are compared by district, and two operator tools stamp the records they make. Previous round: `666581f98`.

Walk: screens 60 of 60 PASS. Teachers on emulators: 30 steps, the same ten as every earlier round; rigor check 3 of 3. **No regression found.** Main's CI on this commit is green. The walk has no late answer and no second district, so those paths were not exercised here.

## Round 55: main `666581f98` (#1039: a grader gives up)

Contains #1039: the shared algebra simplifier stops on an expression that never settles and refuses the move; the step board takes a refused move's placements back off. Previous round: `4c57c407a` (its CI has since passed).

Walk: screens 60 of 60 PASS. Teachers on emulators: 30 steps, the same ten as every earlier round; rigor check 3 of 3. **No regression found.** Fifteen ordinary expressions (expanding, fractions, powers, radicals, nested signs) all simplify with no refusal, each in under 0.1 s. Not seen: the refusal itself on screen. Main's CI on this commit is green.

## Round 54: main `4c57c407a` (#1038: CI set after R7)

Contains #1038: tests only (the Work View matrix waits for the step; the real-rules journeys wait for the second save). No product file changed. Previous round: `23f5bdcca`.

Walk: screens 60 of 60 PASS. Teachers on emulators: 30 steps, the same ten as every earlier round; rigor check 3 of 3. **No regression found.** Main's CI was still running when read.

## Round 53: main `23f5bdcca` (#1036: R7)

Contains #1036 (R7): `knownDistrictsFromRecords` on. Previous round: `69f365799`.

Walk: screens 60 of 60 PASS. Teachers on emulators: 30 steps, the same ten as every earlier round; rigor check 3 of 3. **No regression found.** Main's CI on this commit is green. The walk runs no scheduled job. With R7, a scheduled job's run fails while the current district has no active, valid record, so the live record must be there before this is released (the readiness report's district-record and jobs lines); not checked here.

## Round 52: main `69f365799` (#1035: question mends 01 to 04)

Contains #1035: practice question banks (ASVAB, grade 6, grade 7), their author scripts and the path release manifest. Previous round: `7ee7fe4b1`.

Walk: screens 60 of 60 PASS. Teachers on emulators: 30 steps, the same ten as every earlier round; rigor check 3 of 3. **No regression found.** The walk opens none of the changed questions, so their wording and keys were not checked here.

Main's CI on this commit: red in the Work View matrix only (`balance-algebra`, two screen sizes), the intermittent failure of rounds 46 and 47. Two other jobs had not finished when read.

## Round 51: main `7ee7fe4b1` (#1033, #1034: R5)

Contains #1033 (CI set after R6) and #1034 (R5): `claimRequired` on. While one district is known, a caller or record with no label still counts as that district's. `node-forge` 1.4.4 to 1.5.0 in Functions. Previous round: `9c66336b5` (its CI has since passed).

Walk: screens 60 of 60 PASS. Teachers on emulators with this commit's Functions: 30 steps, the same ten as every earlier round; rigor check 3 of 3. **No regression found.** Not walked this round: a student's first sign-in by class code (last walked on the chain's end with R5 on, see the second loading tree), and an account that has no district label.

## Round 50: main `9c66336b5` (#1031: R6)

Contains #1031 (R6): `scopeJobWalks` on (each scheduled job walks its own district's records only) and, with it, the district of an assignment in no class. Previous round: `5196b9014`.

Walk: screens 60 of 60 PASS. Teachers on emulators: 30 steps, the same ten as every earlier round; rigor check 3 of 3. **No regression found.** The walk runs no scheduled job, so what R6 changes is not exercised here; CI's integration tests are what cover it.

## Round 49: main `5196b9014` (#1030: readiness line 6)

Contains #1030: the readiness, claims and rules'-switch tools (`scripts/lib/`), their tests and one real-rules journey. No product screen or rule changed. Previous round: `f151716d8` (its CI has since passed).

Walk: screens 60 of 60 PASS. Teachers on emulators: 30 steps, the same ten as every earlier round; rigor check 3 of 3. **No regression found.** The changed line 6 was not run here by hand.

## Round 48: main `f151716d8` (#1028: the first settings release)

Contains #1028: the seven shared settings are saved to the shared copy and the district's own (`OWN_SETTINGS` = `saveBoth`). Previous round: `37c44e455`.

Walk: screens 60 of 60 PASS. Teachers on emulators: 30 steps, the same ten as every earlier round; rigor check 3 of 3. Also on emulators in the real app, rules' switch off: a teacher's **Save Course Settings** and **Save A/B Schedule** each wrote `settings/…` and `districts/tx-desoto/settings/…`, with no console error. The other five settings were not saved by hand. **No regression found.**

## Round 47: main `37c44e455` (#1027: R4)

Contains #1027 (R4): the role-wide lists ask by district. Previous round: `87c8d9fbd` (its CI has since passed). For this round the two-teacher stand-in puts the district on the browser's requests as `src/firebase.js` does, and its made-up records carry the district.

Walk: screens 60 of 60 PASS. Teachers on emulators: 30 steps, the same ten as every earlier round; each teacher still sees their own students; rigor check 3 of 3. **No regression found.**

**Main's CI is red on this commit**, and none of it is shown to be a fault a user would meet:

- The app in a browser with the real rules: "the district's rules: student: nothing refused" (one commit answered `already-exists`). The same journey passed three of three times here.
- Work View matrix: `balance-algebra` on two desktop sizes, the intermittent one of round 46.
- Tool tests, audits, builds and lint: cancelled, no failed test named in its log.

## Loading walk, second tree: chain's end `2e15628c9e26` (R4 to R7), rules' switch on

Same ten ways, the switch set by `set-district-rules-flag.mjs` and a district record written first (`load/seed-chain-end.mjs`). **Same results as on R3 below, row by row**, Fault A included. No rules refusal seen on screen or in the console. Every record made carries the district (`districts` and `platformFlags` are not stamped collections). Readiness READY at the end, lines 6, 12, 19 and 22 all READY.

**One thing to know before the switch: with no student account yet, the flag tool refuses** ("Readiness line 6 (accounts: students) is NOTED: no accounts yet"). After the purge there are only staff accounts, so the switch cannot be turned on until a student has an account. Here one made-up placeholder was added first.

## Loading walk: main `87c8d9fbd` (R3), 28 December

Every way a teacher brings students in, on emulators with made-up people, rules' switch off. Scripts for the setup: `post-merge-tester/load/`. The throwaway checkout names a made-up root administrator, answers Google Classroom from memory, and has a made-up lesson written straight to the database.

| Way | Result |
| --- | --- |
| 1. One student by hand | Works (root administrator only). Duplicate ID: "That student ID already exists in MathMaster…". Empty name or class: the button stays grey, no words. **Fault A.** |
| 2. Pasted list, 30 rows | **Off as shipped** (`PASTED_LIST_ROSTERING = false`): no button. Switched on here it works: 25 created; a duplicated ID (both copies), a letter in an ID and an ID already on the roster were each named and not sent. |
| 3. People-loading tool | **Cannot load real students**: `write-demo-people.mjs` refuses any district but the demo one and any ID outside the made-up block. Dry run only. |
| 4. Class code, ID and PIN, Google | Works. Wrong code, unknown ID, easy PIN and unmatched PINs each say so plainly. A further finding was sent to the integrator privately. Google's own popup was not walked (its script cannot load here); the credential went to the emulator directly. |
| 5. Google Classroom | Map course, import roster (3, one with no match shown as NO MATCH), confirm links, post a lesson: works. Google's consent screen not walked. |
| 6. Move, two classes, remove | Move works and happens as soon as a class is picked. No screen puts a student in two classes. Remove works and says what stays. |
| 7. PIN reset, lock | Works: "Too many incorrect PINs. Try again in 10 minutes, or ask your teacher to reset it." After Reset PIN the student is walked to a new one. Unlink Google works. |
| 8. Accommodations at load | Neither load screen has them. Set afterwards on the student's Supports tab ("Source document" required): works. |
| 9. A second teacher loading the same student | A teacher who is not root has no create form. Root, same ID again: refused as above. |
| 10. First sign-in, lesson, grade, Classroom | Works: two answers marked by the server, 100%, and 100 sent to the stand-in Classroom. |

**District:** every record made carried it (`grades`, `studentAliases`, `studentCredentials`, `studentDirectory`, `adminAuditLog`, `classes`, `classJoinCodes`, `classroomCourseMappings`, `classroomRosterLinks`, `classroomLinks`, `classroomGradeSyncs`, `assignments`, `assignmentKeys`, `presence`, the submission and session records, `accessMoves`, `growthRewardState`), and so did the sign-in claims.

**Readiness:** lines 6, 19 and 22 stayed READY. Line 12 went to NOTED while a removed student was in no class, and READY again once put back. Lines 1 and 10 read NOT READY only because the emulator has no district record.

**Fault A: a mistyped ID becomes another ID.** Administration → Accounts & sign-in → Create student account → type `93a002` → Create. The letter is dropped and student `93002` is made, with no words. Here that second "Blair Moss" then took the Google roster suggestion meant for `930002`.

## Round 46: main `87c8d9fbd` (#1026: R3)

Contains #1026 (R3): the browser now puts the district on what it saves, new Firestore rules, and the code for a district's own settings (switch off). Previous round: `e621c17f0`.

Walk: screens 60 of 60 PASS (Live Challenge passes again, the demo school being mended). Teachers on emulators under the new rules: 30 steps, the same ten as every earlier round (nothing new, nothing gone); rigor check 3 of 3.

**No regression found.** Not walked: a save from the browser under the new rules. The screen walk uses stand-ins with no rules, and the two-teacher walk reads. The repository's own rules tests cover those saves and their CI jobs passed.

**Main's CI is red on this commit (run 52317106720), and neither failure is shown to come from R3:**

- Work View matrix, `desktop · balance-algebra`: "closing Work View changed the mathematics". Intermittent, and the same here on the previous commit: that one scene run six times gave 3 failures on `e621c17f0` and 4 on `87c8d9fbd`. Not known whether a student would see it.
- Platform tests (1/4): cancelled at the 25-minute job limit, 6,232 tests passed and none failed by then. The same shard took 21 minutes on `e621c17f0`.

## Round 45: main `e621c17f0` (#1024: R2 and the seven)

Contains #870, #1018 to #1023, joined as #1024. Walk: 60 steps, 57 PASS, 3 FAULT (T302 to T304, Live Challenge). Teachers on emulators: 30 steps, the same ten as every earlier round (nothing new, nothing gone); rigor check 3 of 3.

**T302 is the demo school's fault, not the product's.** A student cannot join a Live Challenge there ("Your account's record could not be read just now"); T303 and T304 follow from it. R2 now reads the account record on the server, and that code measures the path with Node's `Buffer`, which a browser page does not have (`functions/lib/oneKnownDistrict.js:72`, bundled into the preview's Live Challenge). A real server has it. With one line added to a throwaway copy of `tests/browser/teacherWorkflow/previewServer/node.js`, T301 to T304 all PASS:

`globalThis.Buffer ??= { byteLength: (text) => new TextEncoder().encode(String(text)).length };`

The mend belongs to the demo school's owner (the preview lane); it does not hold the release. PASS on `7205e19b4` (round 44).

## Round 10: main `2e9ff54b9`

Adds #929 (a replacement delivery never keeps a device's own verdict; server code, no screen change).

**No regression found.** The same 3 faults as round 9.

#929 was checked with the repository's own two tests on this commit, not by hand: `tests/platform/replacementRecordsNothingClaimed.test.mjs` 6 of 6, and `tests/integration/callableBoundaries/replacementVerdictIngestion.test.mjs` 3 of 3 against real functions on emulators. It needs a functions deploy to take effect. Network: nothing outside this machine was requested by the screen walk.

## Patch for Q603: Classroom sends no automatic zero after a Recovery only (27 December, for after the release)

`post-merge-tester/patches/classroom-no-zero-after-recovery-only.patch`, **applies after the Recovery patch** (sha256 `85d33365f601ed4be99a8ff42d2679e1144bcb9f4d7ca6b99aaa52b6f223a870`, tree `a48374eb72d5d88fc52f7ca46095440367968f00` with the two; `423376fcc721b515a20c566709780db5037f09d8` with all three). No stored record changes. **Site and functions go out together.**

One rule (`isPartLeftBlankAfterRecovery`, in `functions/shared`) decides for Grade Export, the TEAMS publish and Classroom section columns: a Recovery (completed, or finished and held for the teacher), nothing else answered on the lesson, and no teacher grade on that part, means the part is blank.

| Case | Google Classroom with the patch |
|---|---|
| Recovery only, after the final date | the recovered part is sent; nothing for the other parts; the row reads "Left blank: Recovery only" |
| A Recovery held for the teacher, nothing else | the other parts are blank, before and after it is settled |
| One question answered anywhere on the lesson | zeros after the final date, as today |
| No work at all | zeros after the final date, as today |
| A zero Classroom already holds | not taken back and not changed |
| A teacher's grade on the part, or on the whole assignment | sent, as today |
| Late Pass | the same rule, at the student's own final date (the rule does not read dates; not separately tested) |
| Excused | unchanged: the rule only holds back a zero |
| Test retest | unchanged: a Test Cycle has no lesson parts |
| A whole-assignment column (one number) | **unchanged**: it is one grade, so untouched parts still count against it |

What a teacher sees before sending: the Reconcile dialog says how many students have only a Recovery and that their other parts stay blank; Grade Export lists each with "Only a Recovery is on record: left blank, no zero sent". There is no other Classroom preview, and a final-date send happens without one.

Second version, with audit ten's three changes (held Recovery covered; a row once left blank stops saying so; tests for the teacher's section zero, the Live Challenge result, the whole-assignment grade and the held case, each red when its guard is removed). Full platform suite: 24,718 pass, 0 fail, 2 skipped. Lint passes (warnings only); the change ledger passes; the site builds. Not walked in a browser; no real Classroom course.

## Patch for fault 2: a reason for a later last day only when one is on record (27 December, for after the release)

`post-merge-tester/patches/case-review-later-date-reason.patch`, on main `7205e19b49f0` (sha256 `7fe3b150108e919681576cad334244befa13c58a646bb741ba3bc98f70648baa`, tree `382172bd6498e38679f35fedbab568b577af25cf`). It applies with or without the Recovery patch.

**Sentences for the owner:**
- A Late Pass the student received on [date] and used on [date] set the last day to turn in [lesson] to [date].
- A Late Pass used on [date] set the last day to turn in [lesson] to [date]. (when the pass record has no receipt date)
- A Late Pass used on [date] for [lesson] was ended by the student on [date]. The last day to turn in became [date].
- A Late Pass set the last day to turn in [lesson] to [date]. (when the use date is not on record)
- A later last day to turn in [lesson] was set: [date].
- An attendance extension is recorded for [lesson]. (an old extension whose own date can no longer be told)
- Unchanged: An attendance extension set the student's last day to turn in [lesson] to [date].
- Tables say "Late Pass" or "Later last day set". The support report and the accommodation panel say "this student's own date" or "own last day", and add "an attendance extension is recorded" only when one is.

| Reader of the date | With the patch |
|---|---|
| Facts for parent, ARD and administrator narratives; the timeline; printed page; Completion and Grades tabs; CSV | Extension only when recorded; Late Pass named; otherwise no reason |
| Support evidence report; accommodation panel on an assignment | No longer call every own date an attendance extension |
| Built-in AI | Reads none of these facts (it is used for writing lessons) |
| Recovery wording | "Excused make-up" comes from the recorded Recovery type: no change |
| Retest wording | No reason sentences in the case review: no change |

**Saved narratives:** MathMaster stores no generated sentence, so nothing stored needs changing. A page already printed, or text a teacher copied elsewhere (the next-steps box in an open tab included), can hold the wrong sentence.

The reason comes from two records, read when a case review is built: the change history of the student's controls and their reward grants. The grants read are those that name the teacher looking, as other lists of one student's records are read (district list row 46); the root administrator looking at another teacher's student still gets the Late Pass from the history, without the date it was received.

Third version, with audit ten's two red tests fixed: the history is read beside the first read of it, and the new query is in the district list, where all 12 emulator tests pass. 2990 tests in the 290 files that walk the source or name a touched file pass; the change ledger passes; the site builds. One test fixture now says the history was read and is empty. Not walked in a browser.

Not changed: a teacher's extra time, though the history records it, is reported only as a later last day; the timeline shows no Late Pass.

## Patch for fault 1: a Recovery counts without any other answer (27 December, for after the release)

`post-merge-tester/patches/recovery-grade-without-own-answers.patch`, on main `7205e19b49f0` (sha256 `a9d3c04de6ac213f7a7449bd9330f572c4a8488a0a0dbbfeb36c3e09e782d254`, tree `e510810448c1e78064d50c00717438a0278d995a`). Second version, with audit ten's changes. No stored record changes. **Site and functions go out together** (the scheduled TEAMS publish uses a copy of the site's grading code).

Tests: the counting cases and the TEAMS case fail without the fix and pass with it, browser equal to Classroom in each; a Recovery not yet turned in still counts for nothing. 3437 grade, Recovery, TEAMS, Classroom and report tests pass; the change ledger passes; the site builds. With both patches the tree is `15d6404123060d28f872fb0b251abe74f28e0268`.

What a teacher and student see for the absent student (made-up lesson, DOL Recovery 60, nothing else answered):

| Screen | Before | After |
|---|---|---|
| Student Grades, late window open | Missing, not in the average | Late, 13%, in the average; off the Missing count |
| Student Grades, after the final date | Closed, not counted | Graded, 13%, in the average |
| Teacher gradebook and progress | blank, Not started | 13%, In progress |
| Progress brief for a family | lesson left out | 13%, incomplete |
| Sections with no answer | not started | not started (no change) |
| Grade Export and TEAMS publish, after the final date | all parts blank, "No finalized canonical grade" | the recovered part is sent; the other parts stay blank and listed the same way |
| Case review, question list | not attempted | not attempted (no change); the Recovery credit shows as graded credit |

**What Classroom does today in the same case (read from the code, not run):** after the final date it sends each part with no answer as 0, as for a student with no work at all; before that date it sends nothing for those parts. Whether TEAMS should do the same is Q598.

**Not changed (audit ten's other notes):** the case review says "0 of 4, not started" beside DOL 60 without saying "by Recovery"; the family brief counts the lesson as completed, on time and missing at once.

**For the owner to know:** a period average can go down, because a lesson that was left out now counts. Classroom already counts it this way. Recommendation: take the fix, so both places show one figure.

Not walked in a browser with the patch in place; the figures above come from the screens' own code.

## Release walk, second part: main `7205e19b4` (26 December)

| Walk | Result |
|---|---|
| Late Pass: teacher gives it, student uses it, late work is graded | PASS (1% so far; gradebook counts 1 used, 1 still open) |
| Warm-Up and DOL Recovery: offered, started, turned in | PASS up to turn-in. The unlock was set up by hand (8 practice answers were not typed); Warm-Up 0%, DOL 32% |
| Recovery in the grade | FAULT 1 |
| Test Cycle with retest, real functions (`npm run test:test-cycle-lifecycle`) | PASS, 81 checks, 0 findings (40, retest 84, recorded 70) |
| A goal a teacher sets for one student | Nothing to walk: the Path goal is set per class, and student goal setting is switched off as main ships |
| Family facts on screen (Open case review, Build case review, Narrative) | Shows; FAULT 2 |

**Fault 1: a finished Recovery does not count if the student answered nothing else on the lesson.**
Steps: a lesson whose class day has passed, late window open; the student has no answer on it; unlock and turn in the DOL Recovery. Student Grades still says Missing, "No recorded grade"; the teacher's gradebook shows nothing for it. This is the excused-absence case.
Cause: `src/platform/grading/sectionRecoveryGrades.js:47` starts from no record unless there is a Live Challenge result. The Classroom calculation passes `|| {}` (`functions/classroomFunctions.js:3391`), so it counts the Recovery. Same code on live `2bd2bc82a449`: not new. Suggested fix: also start from `{}` when a completed Recovery exists, with a test.

**Fault 2: the case review calls a Late Pass "an attendance extension".**
Steps: give a student a Late Pass, they use it; open case review, Narrative. It reads "An attendance extension set the student's last day to turn in ... to December 27." No absence or extension was recorded. These facts are offered for parent and ARD narratives.
Cause: `src/platform/caseReview/completionAnalysis.js:173` treats any `lateDueAt` on the student's assignment controls as an attendance extension. Same on live: not new.

**Sign-in message patch (on this branch, for after the release).** `src/auth/authErrorText.js` and `tests/platform/authErrorText.test.mjs`. Words proposed for the owner:
- Google sign-in did not open. Check the Wi-Fi and try again. If it keeps happening, tell your teacher.
- The browser blocked the Google sign-in window. Allow pop-ups for this site, then try again.
- Any other code-only failure: Sign-in did not work. Try again. If it keeps happening, tell your teacher.

The code (`auth/internal-error`) is written to the browser log only. With current main: 133 of 133 sign-in and error-text tests pass. On this branch's older base, 18 of 62 fail both with and without the patch.

![New words on the sign-in page](post-merge-tester/signin-words.png)

## Release walk: main `7205e19b4` on real server code (26 December)

Asked by the integrator before the release. The real app, rules and functions of this commit on local emulators, switches as main ships them (`stampNewWrites` and `dualWriteDistrictSettings` on), made-up people, 1366 wide (one student at 390).

**Nothing found that should hold the release.**

| Step | Result |
| --- | --- |
| Teacher sign-in (email); class join code; students set a PIN and sign in again | PASS |
| Make a lesson from a file, assign it; student opens it, answers (graded and saved by the server), calculator, draft saved | PASS |
| Gradebook shows the answer; late work notice and Continue after the due date; closed assignment shows results | PASS |
| My Math Path: weekly sessions, a session starts, a correct answer is marked | PASS |
| Live Challenge with two students: lobby, join, a round, standings, end | PASS |
| Practice test: created by the teacher, taken and submitted by the student, on the teacher's monitor | PASS |
| Weekly goal and course settings saved; grade export screen; rewards, student grades | PASS |
| Old records (no district) beside new and hand-labelled ones: the teacher screens opened show both | PASS |

Records the server created carry the district. Records the browser writes (assignments, classes, roster, drafts) do not.

Notes, neither holds the release:
- Settings a teacher saves from the browser go to the shared document only; the district's copy stays empty. Nothing reads the copy yet. Worth settling before district settings are read.
- If Google's sign-in script cannot load, the sign-in page shows the raw words "Firebase: Error (auth/internal-error)."

The older teacher-boundary faults from the rounds are unchanged; they are not from this merge.

Not walked: Google sign-in (this container blocks Google's script), Recovery and using a late pass (this data offered neither), a course Test Cycle, goals a teacher sets for one student, family messages and reports to families or the principal, Google Classroom and TEAMS, Live Challenge for Algebra II (no question bank seeded), real devices, and the release steps themselves (rules and index first, then functions, then the site).

## Round 44: main `7205e19b4` (#869)

District R1: server records carry their district and shared settings are also saved to a district copy; two switches on. Made-up school.

**No new fault.** Walk 60/60, two teachers 20/30, honors 3/3, the same as round 43. Platform and tool tests of the merge 316/316; six teacher journeys pass. Not run: emulator suites (this merge changes server code; its own checks cover them), the other journeys, a release with the switches on against real records.

## Round 43: main `f92c3c218` (#1016, #1017)

The fourth approved set of 26 December (the new student view's question frame and pages, teacher settings step 1, both switched off; Warm-Up minutes) and its Warm-Up follow-up. Made-up school.

**No fault.** Walk 60/60: the two older faults (N205, N206, the exit ticket notice under the name bar on the opt-in view at 390) did not happen. Two teachers 20/30 and honors 3/3, unchanged. The walk script was behind the merge and was updated for the new view's Home, question header, menu names and phone assignment page, and for the "End this round now?" confirmation; the first run's other faults were all from that. The new server function and rule: rules tests, callable boundaries and isolation pass. Platform and tool tests of the merge 224/224; the new starting-values journeys and six others pass. Not run: the other teacher journeys and emulator suites, accessibility certification, real devices.

## Round 42: main `2b184350a` (#1015)

The third approved set of 25 December (Live Challenge fixes, collapsed question repair, small student fixes, weekly path grade order, two new messages). Made-up school.

**No new fault; the two older walk faults remain.** Walk 58/60, two teachers 20/30, honors 3/3, the same steps as round 41. All 39 emulator suites and rules tests pass; platform and tool tests of the merge 851/851; all 136 teacher journeys pass (a container restart partway; the unfinished ones were run again). Not run: the full platform suite (only on request), accessibility certification, the new screens by eye, real devices.

## Round 41: main `e079f93ec` (#1014)

The second approved set of 25 December (secure Test, phone and Safari faults, printed worksheets, five math tools, two replaced lessons and more). Made-up school.

**No new fault; the two older walk faults remain.** Walk 58/60, two teachers 20/30, honors 3/3, the same steps as round 40. All 39 emulator suites and rules tests pass; platform and tool tests of the merge 1,946/1,946; all 133 teacher journeys pass. Not run: the full platform suite (only on request), accessibility certification, the new screens by eye, real devices.

## Round 40: main `c87620a65` (#1013)

The approved set of 25 December (thirteen parts, server and Secure Test changes among them). Made-up school.

**No new fault; the two older walk faults remain.** Walk 58/60, two teachers 20/30, honors 3/3, the same steps as round 39. All 37 emulator suites and rules tests pass; platform and tool tests of the merge 1,319/1,319; all 132 teacher journeys pass. (Rules tests first showed 164 failures because I ran them with no emulator.) Not run: the full platform suite (only on request), accessibility certification, the new screens by eye.

## Round 39: main `6542e0864` (#1006, #1007)

My Math Path keeps its sentence while the page re-reads; Plane Space, a new tool, switched off. Made-up school.

**No new fault; the two older walk faults remain.** Walk 58/60, two teachers 20/30, honors 3/3, the same steps as round 38. The merges' platform tests 135/135; seven teacher journeys pass. Not run: the platform suite (only on request); Plane Space itself (it is off).

## Round 38: main `bbd2fce5a` (#1004, #961)

Home without graders, grading fixes, small values in two tools; the step box keeps the cursor. Made-up school.

**No new fault; the two older walk faults remain.** Walk 58/60, two teachers 20/30, honors 3/3, the same steps as round 37. The merges' platform tests 205/205; six teacher journeys near Home pass. Not run: the platform suite (only on request), the other journeys.

## Round 37: main `d2dd8fd1d` (#1002)

During a class Test, a student who left the Warm-Up is no longer marked amber. Made-up school.

**No new fault; the two older walk faults remain.** Walk 58/60, two teachers 20/30, honors 3/3, the same steps as round 36. The merge's platform tests 119/119; its new journey and six journeys near Home pass. Not run: the platform suite (only on request).

## Round 36: main `3ef0e845a` (#1001, #999)

Teacher Home 05 to 08 and nine screen changes. Made-up school.

**No new fault; the two older walk faults remain.** Walk 58/60, two teachers 20/30, honors 3/3, the same steps as round 35. The merges' platform tests 279/279; teacher journeys near Home and the ones these merges changed all pass ("Your school" needs its own test server; its first failure was my leaving that out). Not run: the platform suite (only on request), the other journeys.

## Round 35: main `f1a0bb05b` (#998, #1000)

Teacher Home changes (01 to 04); three test repairs. Made-up school. (Round 34 was the walk rerun inside round 33.)

**No new fault; the two older walk faults remain.** Walk 58/60, two teachers 20/30, honors 3/3, the same steps as round 33. The merges' platform tests 73/73; six teacher journeys near Home all pass. Not run: the platform suite (only on request), the other journeys.

## Round 33: main `2c5031b6b` (#995, #997)

Two polish sets. Made-up school.

**No new fault; the two older walk faults remain.** Walk 58/60, two teachers 20/30, honors 3/3, the same steps as round 32. The merges' platform tests 644/644, callable boundaries 152/152, all 125 teacher journeys pass. A first walk showed T103 to T105: my script, which looked for a class card naming its period twice; the card now says it once. Not run: the platform suite (only on request); the polish rows one by one by eye.

## Round 32: main `e9ec36438` (#996)

The teacher's late-answers list keeps its place after a decision. Made-up school.

**No new fault; the two older walk faults remain.** Walk 58/60, two teachers 20/30, honors 3/3, the same steps as round 31. The merge's platform test 5/5, callable boundaries 152/152, new teacher view journeys 108/108 (late answers at 1366 and 390, light and dark). Not run: the platform suite (only on request).

## Round 31: main `beb802c0c` (#960, #962)

Five screen fixes; a saved scratchpad drawing is kept on reopening; Assignment Review no longer saves "timing off" where nobody set it. Made-up school.

**No new fault; the two older walk faults remain.** Walk 58/60, two teachers 20/30, honors 3/3, the same steps as round 30. The two merges' own platform tests: 97 of 97 pass. Not run: the platform suite (only on request); the individual fixes by eye.

## Round 30: main `2bd2bc82a` (#955)

A closed Warm-Up or exit ticket with nothing answered no longer says it was submitted. Made-up school.

**No new fault; the two older walk faults remain.** Walk 58/60, two teachers 20/30, honors 3/3, the same steps as round 29. The merge's own tests: 3 of 3 pass. Not run: the platform suite (only on request), the new closed-and-unanswered wording by eye.

## Rounds 27 to 29: main `d459c897b` (#988, #990, #991, #992, #993, #994)

Tree `8b7d8fd1b8eb` (the release candidate). Made-up school.

**No new fault. The held-answers fault (#958) is mended by #994.** The two older walk faults remain.

| What ran | Where | Result |
| --- | --- | --- |
| Screen walk, 60 steps; two teachers, 30; honors, 3 | `d459c897b` | 58, 20 and 3 pass; the faults are the same steps as before |
| Full platform suite (before the order to stop running it unasked) | `8397800f1` (#988) | 23,035 tests, 0 fail, 2 skipped |
| Emulator suites near the merges: rules, storage rules, student deletion and purge, export purge, teacher tokens, unverified sign-ins, real rules in a browser, callable boundaries and isolation | `6bb850097` | 10 of 10 pass |
| Student's results with answers waiting: says "Waiting for your teacher", grade can still change, asks before showing solutions | Classic 1366, new view 390 | PASS |
| After "Count them" (33%, graded) and after "Do not count" (each answer says the teacher did not count it) | 1366 and 390 | PASS |
| #991 new teacher view Home: "Late answers: 2" | 1366 and 390 | PASS |

Not run: teacher journeys and accessibility certification on these three rounds, a by-hand move of a student between teachers (#988).

## Round 26: main `45f9341d7` (#954)

Contains #954 (tool samples and about twenty polish rows, including server marking of typed answers). Tree `91a552ff0ea1`. Made-up school.

**No new fault. The same two older faults remain in the walk, and the #958 held-answers fault is not touched by this merge.**

| What ran | Result |
| --- | --- |
| Screen walk, 60 steps | 58 pass, 2 fault (N205, N206, as before) |
| Two teachers on emulators, 30 steps | 20 pass, 10 fault, the same steps as before |
| Honors on emulators, 3 steps | 3 pass |
| All emulator suites and rules tests | 37 of 37 pass |
| Full platform suite | 23,002 tests: 23,000 pass, 0 fail, 2 skipped |
| Tool tests | 2,051 pass |
| Accessibility certification; figure descriptions | pass |
| Teacher journeys: DOL 2 review honors, honors CCMR, colleague class, new view parity, plain district walk | all pass |
| By eye: the new "For example" line, Math Tools Lab number line, 1366 and 390 | PASS: above the empty box, no sideways scroll |

Not seen by eye: the example line in the other four tools (none is drawn for their opening lab question) and the individual polish rows. Real devices not tried.

## Round 25: main `96734c77e` (#928)

Contains #928 (accessibility group 1: teachers' screens and sign-in). Tree `445bad634391`. Made-up school.

**No new fault. The same two older faults remain in the walk (the teacher boundary; the name bar over the exit-ticket notice on a phone), and the #958 held-answers fault above is unchanged by this merge.**

| What ran | Result |
| --- | --- |
| Screen walk, 60 steps | 58 pass, 2 fault (N205, N206, as before) |
| Two teachers on emulators, 30 steps | 20 pass, 10 fault, the same steps as before |
| Honors on emulators, 3 steps | 3 pass |
| #928's browser cases (keyboard, screen reader tree, high contrast, sign-in) | 24 of 24 pass |
| Accessibility certification | passed, no new or increased violations (it first timed out, and once lacked its servers: both my running of it) |
| Teacher journeys: colleague class, create-and-assign words, new view parity and widths, plain district walk, Recovery hold, TEAMS removal | all pass |
| Full platform suite | 22,897 tests: 22,895 pass, 0 fail, 2 skipped |
| Tool tests | 2,035 pass |

Not run: the emulator suites (the merge changes no server code and no rules), the other journeys, a real screen reader, real devices.

## Round 24 (release gate): main `df50a21a8` (#958, #959, #963, #945, #967, #969, #956, #957, #968)

Contains #958 (answers after solutions, late arrivals), #959 (content fixes), #963 (tests only), #945 (a DOL or Quiz cannot be published with a question MathMaster cannot check), #967 (Solver Race pays an untouched board nothing), #969 (graphing calculator closes on Escape), #956 (Pace Race banner and clock name), #957 (Test questions stay out of practice; Grade 6 to 8 practice reads the whole skill) and #968 (only the chosen option coloured; lab graph in equal units). Tree `1219022437d2`. Made-up school, local emulators.

**No new fault. The same two remain: the teacher boundary and the name bar over the exit-ticket notice on a phone.**

| What ran | Result |
| --- | --- |
| Screen walk, 60 steps | 58 pass, 2 fault (N205, N206, as before) |
| Two teachers on emulators, 30 steps | 20 pass, 10 fault, the same steps as before |
| Honors on emulators, 3 steps | 3 pass |
| Full platform suite | 22,897 tests: 22,895 pass, 0 fail, 2 skipped |
| Tool tests | 2,035 pass |
| Rules and every emulator suite, 37 scripts (deletion, purge, storage rules, district, callable boundaries and isolation, Live Challenge launch, real-rules browser and the rest) | all pass |
| Certification scripts: challenge finish, Test Cycle (3), secure Test navigation and auto-finalize, saving (draft, canonical, durable outbox), grade authority, rewards, Live Challenge teaching and projector privacy | all pass (the durable outbox skipped itself on the first run for want of a browser path, then passed when run with it) |
| Browser checks: Live Challenge game, repeated matches, shell; secure Test navigation; graphing calculator; calculator keyboard | all pass |
| 15 teacher journey scripts (colleague class, TEAMS removal, new view parity and widths among them) | all pass |

Not run: real Chromebooks, iPads or a screen reader; anything against the live project; a deploy.

Not looked at by eye (covered by the suites above only): the late-answers panel and the student's answers-after-solutions screen (#958), the DOL or Quiz publish refusal (#945), the Pace Race banner (#956), the chosen-option colour and the lab graph (#968), the Solver Race pay (#967).

### Looked at by eye after round 24, main `df50a21a8`

**FAULT (#958): a student whose answers are waiting for the teacher is told there is no work.**

![Student results page while two answers wait](post-merge-tester/pictures/r24-held-answers-student-390.png)

Steps (made-up school, real functions on emulators):

1. A Classwork closes. An answer the student finished before the close reaches the server an hour after it (two questions here).
2. The teacher's Home shows "Answers that arrived after the close" with "Count them" and "Do not count".
3. Before the teacher decides, the student opens Home → Closed — try again → See results.

The page says "No recorded grade", "Closed — not counted", "Not counted — this closed with no recorded work, so it is practice only now", "No answer recorded" for both questions, and "the grade above can no longer change". It shows the worked answers. Nothing says their answers arrived or are waiting. Then the teacher presses "Count them" and the grade does change (on the other student: 33%, "Graded"). After "Do not count" the page reads the same as before, with no word that the answers came in late.

Seen at 1366 and 390. New with #958: before it there was no waiting state. This is not the class-move fault already reported.

**The rest of the unseen screens, by eye: no further fault.** Real functions on emulators (the publish refusal on the made-up school's stand-in server, since the check runs in the page).

| Screen | Checked | Result |
| --- | --- | --- |
| #958 teacher's late-answers panel | Classic Home and new view Grading → To review, 1366 and 390; "Count them", "Do not count" with its second question | PASS |
| #958 student's own results with answers waiting | 1366 and 390 | FAULT, above |
| #945 DOL publish refusal | upload a lesson with a number-line question in the DOL; Classic 1366 and 390, new view 1366 and 390 | PASS: names the question, Save stays off |
| #968 chosen-option colour | wrong choice submitted; Classic and new student view, 1366 and 390 | PASS: only the chosen option takes the mark's colour |
| #968 lab graph | Math Tools Lab (teacher) and a lesson question (student), 1366 and 390 | PASS: one unit is the same length both ways |
| #956 Pace Race clock | teacher and student windows; Classic and new student view, 1366 and 390 | PASS: elapsed time counts up and is not drawn as time running out. The closing countdown was not watched |
| #967 Solver Race pay | two players who touch nothing, teacher ends the game | PASS: 0 competition points each. Each still got 2 Class Points at game end (the finishing reward, a separate rule). Banked steps were not played |

## Round 23: main `60a4f37aa` (#966, #965)

Contains #966 (deleting a student removes their Live Challenge and sync records too) and #965 (the keypad calculator closes on Escape from its button). Made-up school only.

**No new fault. The same two remain: the teacher boundary and the name bar over the exit-ticket notice on a phone.**

| What ran | Result |
| --- | --- |
| Screen walk, 60 steps | 58 pass, 2 fault (N205, N206, as before) |
| Two teachers on emulators, 30 steps | 20 pass, 10 fault, the same steps as before |
| Honors on emulators, 3 steps | 3 pass |
| #965: calculator by keyboard in a real browser, 1366 and 390 | all checks pass, Escape before focus and 0 to 900 ms after opening included |
| #966: student deletion suite on emulators | 75 pass, 0 fail |
| #966: student purge suite on emulators | 49 pass, 0 fail |
| Full platform suite | 22,557 tests: 22,555 pass, 0 fail, 2 skipped |
| Tool tests | 2,031 pass |

**After a deletion (#966).** Real functions on local emulators, a made-up student and a made-up administrator (the administrator address was replaced in the throwaway checkout only), with two log notes about somebody else that carry the student's ID. Administration → Accounts & sign-in → Permanently delete → type the confirmation → Permanently Delete Student. PASS, the page says: "Garza, Oakley · ID 920101 and their MathMaster data were permanently deleted. 2 entries in the administrators' log are about something else and still have "920101" in them. They were left alone, because it may be an ordinary word there." At 1366×768 that message is at the top of the page, above what is on screen, so the administrator does not see it without scrolling up.

**Grade sync screen at 390 wide** (Grade Export → Automatic TEAMS sync: link, unlink, link, Send now), asked for because one CI job stopped there once before the merge. PASS: the link, unlink and Send now journey passed 5 times in a row and 12 more times four at once; walked once more with pictures, the class showed "Linked", "Unlinked from TEAMS", "Linked" again and "Sent 8 lesson sections", with no sideways scrolling. The stop did not happen here, so its cause is not known from this.

Not run: the callable boundary suite, the browser journey scripts (neither merge changes one), a real Chromebook. #966's new sentence was seen on a screen afterwards: see "After a deletion" below.

## Round 22: main `498674247` (#964, #925, #926)

Contains #964 (a teacher reads a student's week as it was given), #925 (fourteen polish fixes) and #926 (the new teacher view's path to standard, default unchanged). Tree `74a92766b67d`. Made-up school only.

**No new fault. The same two remain: the teacher boundary and the name bar over the exit-ticket notice on a phone (#925 does not change it).**

| What ran | Result |
| --- | --- |
| Screen walk, 60 steps | 58 pass, 2 fault (N205, N206, as before) |
| Two teachers on emulators, 30 steps | 20 pass, 10 fault, the same steps as round 21 |
| Honors on emulators, 3 steps | 3 pass |
| Full platform suite | 22,549 tests: 22,547 pass, 0 fail, 2 skipped |
| Tool tests | 2,031 pass |
| 14 browser journey scripts | all pass, among them #901's colleague class journeys, the parity and width journeys of the new teacher view (13 widths, 8 places, 0 findings), and those for classroom steps, create-and-assign words, full student record, support report printing, calculator keys, STAAR mode, assignment chrome, student names |
| A teacher opens a student's My Math Path, real rules and functions | PASS, below |

Not run: the callable boundary suite, the other journey scripts in CI, a real Chromebook, iPad or screen reader. Of #925's fourteen, the account error title, timed notices, sample names and the Warm-Up band were not looked at by hand.

Grade monitor (T401) first failed because #925 renamed "Grade passback monitor" to "Grades sent to Google Classroom"; the walk now accepts both, and it passes. The demo school overlay also needed one change (keep main's journey script where both changed it).

**A teacher reading a student's week.** Student Finley Flores opened My Math Path and was given three sessions. The teacher (Students → the student → Open full student record → My Math Path → View this week's Path) reads the same three sessions, in the same order, with the same 0 of 3 and grade so far. No greeting addressed to the student, and the week's box says "the student". "Start session" is refused with "Teacher view is read-only. Use Path Simulator to test questions or routing without changing this student."

Noticed on the way, not faults (also listed under Commercial polish):

- Lower down, the teacher still reads words written to the student: "Your path", "Pick any of these", "Your class covered this earlier", "You haven't practised this yet", "after how your recent work on this went", "Your teacher can see when it is ready".
- "Start session 1 of 3" looks fully pressable to the teacher and only then says the view is read-only.
- Before a student has opened their Path, the teacher (and that student's Home) shows "of 4" sessions; after it was opened the given week had 3. Seen in the made-up school only; not compared with an older commit.

## Round 21: main `5083a3cd6`

Adds #901 (a teacher's screens list and open only the classes that teacher teaches; browser code only). The integrator calls this round 20.

**No regression found.** The same 2 faults as round 20. The teacher boundary fault is narrower: 10 of the 30 two-teacher steps fail, down from 14.

On this commit: the whole platform suite, 22,485 tests, 0 failed, 2 skipped; the maths tool tests, 2,031 of 2,031; #901's `colleagueClassJourneys.mjs`, C1 to C12 passed. Network: nothing outside this machine was requested by the screen walk.

The open fault concerns a teacher's lesson and another teacher's class. Its detail was sent to the integrator and is kept off this public page.

## Round 20: main `7ce89961f`

Adds #951 (step credit is for progress toward the answer; takes effect when Functions are released).

**No regression found.** The same 2 faults as round 19, step for step.

On this commit: the whole platform suite, 22,477 tests, 0 failed, 2 skipped; the maths tool tests, 2,031 of 2,031. Network: nothing outside this machine was requested by the screen walk.

### The step solver, walked by hand

The real question screen on its own page, at 1366x768, by mouse clicks and typed keys (`post-merge-tester/stepcredit/`). The credit in every row is what the screen showed. The server's own step check, given the same steps, gave the same credit for the four paths it was asked about (the usual solve, adding 3 and taking it off, multiplying and dividing by 2, and the path below that leads nowhere). No path spent a try and no step was called wrong.

| Path | Credit | Result |
|---|---|---|
| `2x + 5 = 13`: subtract 5, cancel, 8; divide by 2, cancel, 4 | 33%, then 67% | PASS |
| Same, but first add 3, write 16, take the 3 off again | 0% for the detour, then 33%, 67% | PASS |
| Same, but first multiply both sides by 2 and divide them back | 0% for the detour, then 33%, 67% | PASS |
| `3x + 6 = 21`: reach `3x = 15`, then subtract 15 (correct, leads nowhere) | stays 33% (round 19's commit gave **67%** here) | PASS, the change #951 makes |
| Then add 15 back, write 15, divide by 3, cancel, 5 | 33% until the division is done, then 67% | PASS |

![A step that leads nowhere](post-merge-tester/pictures/r20-step-leads-nowhere.png)

![The same question finished](post-merge-tester/pictures/r20-step-credit-finish.png)

Not walked by hand: the inequality and factoring board, the intercepts tool, a phone width, keyboard-only placing of a move, and a saved question reopened half way.

## Round 19: main `716113f5d`

Adds #949 (in the step solver, an odd root written as a power and equal to a negative number is now marked the right way round).

**No regression found.** The same 2 faults as round 18, step for step.

On this commit: the whole platform suite, 22,459 tests, 0 failed, 2 skipped (#949's `stepAlgebraOddRootPowers` tests included); the maths tool tests, 2,031 of 2,031. The step solver was not walked by hand for this form, and no question in the repository has it. #949 needs Hosting and Functions released together. Network: nothing outside this machine was requested by the screen walk.

## Round 18: main `6cfea1a58`

Adds #952 (Delete is refused, and Archive offered, when the only student who worked in a lesson has since moved class; Functions only).

**No regression found.** The same 2 faults as round 17, step for step.

On this commit: the whole platform suite, 22,451 tests, 0 failed, 2 skipped; the signed-in callable suite on emulators, 113 of 113. The delete itself was not walked by hand; #952 takes effect when Functions are released. Network: nothing outside this machine was requested by the screen walk.

## Round 17: main `c31cb695c`

Adds #948 (a reopened Warm-Up is accepted only where the server's records show one) and #941 (content fixes: marking).

**No regression found.** The same 2 faults as round 16, step for step.

On this commit: the whole platform suite, 22,448 tests, 0 failed, 2 skipped; the maths tool tests, 2,031 of 2,031; the signed-in callable suite on emulators (#948), 113 of 113. Neither change was walked by hand. #948 does nothing until Functions are released. Network: nothing outside this machine was requested by the screen walk.

## Round 16: main `dc8f618d2`

Adds #936 (Live Challenge on a shared device: an unsent answer stays with its student) and #946 (function notation, literal equations and capitals are marked as written).

**No regression found.** The same 2 faults as round 15, step for step.

| Checked on this commit | Result |
|---|---|
| `tests/browser/liveChallengeSharedDeviceQa.mjs` (#936) | 20 of 20, nothing asked outside this machine |
| The maths tool tests (#946) | 2,031 of 2,031 |
| `tests/integration/literalKeysReport.test.mjs` (#946) | 2 of 2 |
| The whole platform suite | 22,324 tests, 2 skipped, no product failure (see note) |

Note: one suite test failed because my own emulator run had left a debug log in the checkout; with the log removed its file passes, 13 of 13.

**Not checked by hand:** neither change was walked by hand. #946's pull request records one known limit: an inequality typed with its sides swapped around a function of an absolute value was marked right before and is now marked wrong. The screen walk asked nothing outside this machine.

## Round 15: main `0d0883f23`

Adds #944 (the proctor's Submit and unlinking TEAMS ask first; Review / Edit Setup refuses a change to a lesson students have worked in; the review window shows the teacher's own changes; the points name in the new view).

**No regression found.** The same 2 faults as round 14, step for step.

On this commit, the repository's own teacher journeys for #944, all passing: `setupGuardJourneys.mjs`, `proctorSubmitJourneys.mjs`, `teamsRemovalJourneys.mjs`, `studentNameJourneys.mjs`. #944's screens were not looked at by hand; its setup guard also needs Functions deployed together with Hosting. The platform suite was not run this round. Network: nothing outside this machine was requested by the screen walk.

The first start of this round failed: #944 and the demo-school overlay both added a test stand-in at the same place. `overlay.sh` now keeps both; no product code is involved.

## Round 14: main `474dd9eef`

Adds #942 (new student view, landing group 1 of 9: the Assignments list and assignment page; its switch stays off).

**No regression found.** The same 2 faults as round 13, step for step.

On this commit: `tests/browser/newStudentViewScreens.mjs` (#942) holds on every size measured; `tests/browser/newStudentViewSecureTest.mjs` 192 of 192. The platform suite was not run this round, and #942's screens were not looked at by hand. Network: nothing outside this machine was requested by the screen walk.

## Round 13: main `480698680`

Adds #902 (rules: only a teacher of one of a lesson's classes may change it) and #943 (a secure Test on hold cannot be started).

**No regression found.** The class boundary fault is **partly closed**. The same 2 faults stand.

The open fault concerns a teacher's lesson and another teacher's class. Its detail was sent to the integrator and is kept off this public page.

Also on this commit: `tests/rules/assignmentClassBoundary.test.mjs` 28 of 28; `tests/integration/secureTestOnHold.test.mjs` (#943) 6 of 6. The whole platform suite was not run this round. Network: nothing outside this machine was requested by the screen walk.

## Round 12: main `5e709c6d2`

Adds #940 (a quotient of two functions keeps its order when an answer is compared with its key).

**No regression found.** The same 2 faults as round 11.

On this commit: the maths tool tests, 2,031 of 2,031 (they include #940's own); the platform suite, 22,217 tests with 2 skipped and no product failure (the same 3 set-up failures as round 11, 40 of 40 when rechecked). #940 was not checked by hand. Network: nothing outside this machine was requested by the screen walk.

## Round 11: main `c9734b4b6`

Adds #939 (the server decides every mark it can), #937 (student Home downloads less), #932 (fraction sums), #931 (additive inverse question), #930 (a box's own unit and option shuffle), #933 (time warning after added time), #923 (moving explanations and guided notes, switched off) and #922 ("Assign to class" from the Library).

**No regression found, and one fault is fixed.** "Assign to class" with a class already chosen now opens the class and date boxes (T110, #922). Two faults remain:

1. Teacher boundary: a teacher's lesson and another teacher's class (14 emulator steps; waits on #901/#902).
2. New view on a phone: the name bar covers the exit-ticket notice (N205, N206; minor).

| Checked on this commit | Result |
|---|---|
| The whole platform test suite, all eight merges together | 22,217 tests, 2 skipped, no product failure (see note) |
| Real functions on emulators: the callable boundary suite (#939) | 108 of 108 |
| Real functions on emulators: grade authority end to end, box option order (#939, #930) | 17 of 17 |
| `tests/browser/secureTimeWarningAddedTime.mjs` (#933) | no findings |
| `tests/browser/studentResultUpNext.mjs` (#937) | all scenes clean |

Note: the first suite run showed 3 failures, all caused by copies of source files that my own emulator set-up had generated under `functions/vendor/`. With those removed the three test files pass, 40 of 40.

**Not checked by hand:** #930, #931, #932 and #939 were checked only by tests; #923 adds nothing visible with its switches off, and no switch was turned on. Network: nothing outside this machine was requested by the screen walk.

## Visitor walks: a coordinator's and a teacher's first 15 minutes (main `e9327740c`)

Demo school, today's teacher view, mouse, 1366 wide. Coordinator: Home, Grades, TEKS & Mastery, Analytics, Grade Export, Students, Action Center, Pacing, Secure Exams, Path Simulator, Demo Experience with its guided presentation. Teacher: Classes, Assignments, Library, Weekly Path, Live Challenge, Math Tools Lab, Attendance, Parent Contacts, Discipline, Student Access, Google Classroom, View as Student. No menu item was dead. Speed was not judged: a local build says nothing about the live one.

**Seen, not confirmed**, not on the polish pages as far as a text search shows:

1. **Demo Experience, a demo student's live Path session is headed "this skill"**, where the skill's name belongs, and carries a label "LIVE · CLIENT ONLY · NO SERVER DATA". Steps: Demo Experience, Students, View as Student (Alex Rivera), "Open live My Math Path". ([picture](post-merge-tester/pictures/visitor-demo-path-this-skill.png))

**Seen again, already on the polish pages:** Math Tools Lab opens straight into a full-screen tool over the menu (walk row 162); Google Classroom's steps go 1 then 8 (walk 139, P21); Analytics shows dashes and "n=0 evidence-qualified" (walk 154, P23); every student reads "Establishing Baseline" twice (walk 47); Demo Experience says "Live JSON assignments" and "1 students".

**Only this demo school, not counted:** Secure Exams prints a test-rig error in the proctor monitor, and Path Simulator's fresh student says the Path bank is empty.

## Round 9: main `e9327740c`

Adds #914 (rules: sign-in address is server-only), #924 (no way out of a secure or practice test) and #913 (removed scratchpad page). #911 and #918 were in round 8 and get their targeted checks here.

**No regression found.** The standard walk has the same 3 faults as round 8.

| Change | What was done | Result |
|---|---|---|
| #911 room that is gone | Real rules: a teacher's tab remembers a room that does not exist, then opens Live Challenge | PASS: "That Live Challenge is no longer available. Set up a new one below.", and the room is forgotten. A student invited to a missing room sees an ordinary Home with nothing to press. |
| #913 removed scratchpad page | Real rules, asked directly: save page 2, try to delete it, write over it with no image | PASS. No screen has a "remove page" button, so this was not walked by hand. |
| #914 sign-in address | Real rules, teacher and student each try to write it, alone and beside another field | PASS: refused all four ways; their ordinary writes still work |
| #918 honors builder off | Demo school with one Honors class, Review / Edit Setup | PASS: the "turned off" words show, no builder button |
| #924 secure and practice tests | The repository's `tests/browser/newStudentViewSecureTest.mjs` | PASS: 192 of 192 |

**Seen, not confirmed (with #918):** in Review / Edit Setup, an existing lesson assigned to an Honors class has "Save Setup" greyed out with "1 thing still to fix" (Honors depth), so even a date change cannot be saved there until Honors questions are written or pasted in. The block itself is not new; the one-press way past it is now off. Steps: demo school with `&honors=1`, Assignments, "Solving Linear Equations", More actions, Review / Edit Setup, step 2.

A Live Challenge crash seen while testing was caused by this walk's own made-up coverage records (a missing code), not by the product; `seed-path.mjs` is corrected.

## Round 8: main `44403d0d1`

Adds #911 (Live Challenge room that no longer exists) and #918 (honors builder switched off).

**No regression found.** The same 3 faults as round 7, with the same step numbers: the class boundary (14 emulator steps, waits on #901/#902), "Assign to class" with a class already chosen (#922), and the name bar over the exit-ticket notice on a phone.

**What this round does not show:** the walk plays one Live Challenge round with the room present; it does not remove a room under a student (#911) or look for the honors builder (#918). Network: nothing outside this machine was requested by the screen walk.

## Round 7: main `06dfdc163`

Adds #908 (class grades when a student has moved), #919 (grader: function name forms) and #927 (purge tool), on top of rounds 5 and 6.

**No regression found.** The same 3 faults as round 5, all also on `5f52032a5`:

| # | Fault | Steps | Expected fix |
|---|---|---|---|
| 1 | Teacher boundary: a teacher's lesson and another teacher's class | 14 emulator steps, identical to round 5 | #901, #902 (not merged yet) |
| 2 | Library "Assign to class" opens no boxes with a class already chosen | T110 | #922 |
| 3 | New view at 390: name bar over the exit-ticket notice (minor) | N205, N206 | none known |

**What this round does not show:** no step is aimed at #908 (no student changes class in the walk), #919 (no answer is typed as a function name) or #927 (the purge tool deletes accounts and was not run). Network: nothing outside this machine was requested by the screen walk.

## Round 6: main `5f52032a5`, what round 5 did not walk

Local builds, made-up people, local-only browser guard (nothing outside this machine was requested by any page I guarded).

**No faults found.**

| Item | How it was run | Result |
|---|---|---|
| Exit ticket, end to end | Demo school fixture with its server-grading stand-in (`questions=staar&server=1`): teacher opens the DOL, student answers its one question and submits, teacher's gradebook | PASS: marked correct, 100% in the DOL column |
| My Math Path, a full weekly session | Real rules and functions on emulators, live Path runtime, made-up question bank | PASS: 5 questions, one deliberate wrong try; "1 of 3 sessions done" for student and teacher |
| Test Cycle run | The repository's `tests/browser/testCycleSecureWorkflowQa.mjs` (real functions on an emulator), desktop and Chromebook sizes | PASS: 170 passed, 0 findings (see note) |
| New teacher view | Demo school: all eight places, their tabs, a class, a student's work, Review / Edit Setup and close, Find | PASS: no page errors beyond one function the stand-ins lack |
| Guides switched on | The repository's `tests/browser/teacherGuides/walk.mjs` (preview switch), new view and `--usual` | PASS: 10 guides, 87 names, 0 problems in each |
| Class hub's rigor button | Real rules on emulators, today's view; demo school, new view | Never appears (see below) |

**The class hub's "Check delivered rigor" button cannot be reached.** The Classes screen never loads the full student records (`src/app/screenScopes.js`: `classesWorkspace` is not in `TEACHER_FULL_STUDENT_DATA_TABS`), so the hub always says "Live class mode" and sends the teacher to the Gradebook, where the button works. Nothing looks broken to a teacher. Not from #906. Not on the lanes lead's polish list or either polish walk page.

Note on the Test Cycle run: the first run stopped part way because this container's browser refused to shorten the window. For the second, I let that one resize fail quietly in a throwaway copy; the checks after it still passed, but on a full-height window.

Limits: the guides and Test Cycle results are the repository's own scripts, not a walk by hand. The exit ticket was one typed question, not the systems workspace.

## Round 5: main `5f52032a5`

Adds #906 (rules: a teacher reads their students' delivery history), #912 (scratchpad dialog wording), #915 (teacher guides, switched off) and #920 (purge tool), on top of round 4. Local builds and the made-up demo school only.

**No regression found.** The same 3 faults as round 4, all also on `870b3d781`:

| # | Fault | Steps | Expected fix |
|---|---|---|---|
| 1 | Teacher boundary: a teacher's lesson and another teacher's class | 14 emulator steps, identical to round 4 | #901, #902 (not merged yet) |
| 2 | Library "Assign to class" opens no boxes with a class already chosen | T110 | #922 |
| 3 | New view at 390: name bar over the exit-ticket notice (minor) | N205, N206 | none known |

New checks this round:
- **Check delivered rigor (#906), real rules:** the student's own teacher presses the Gradebook button and gets "RIGOR VARIED" from seeded history; asking directly, that teacher is allowed and the other teacher is refused (G-1 to G-3).
- **Scratchpad dialog (#912):** "No saved scratchpad" for a question with none, and "This work could not be opened…" when the read fails (T204, T205; the failure is forced in the stand-in).
- **Teacher guides off (#915):** no help control on Home (T111), and a production build of this commit contains no guide ids or guide pictures.
- **Network:** the screen walk and the rigor check refuse and record anything not addressed to this machine. Nothing was attempted. The emulator tool itself tried `firebase-public.firebaseio.com` for its start-up message; the container's network policy refused it.

(2) T205 and G-1 failed on their first run because of mistakes in the new checks (the walk counted the error it had forced; the seeded history lacked the assignment field the screen filters on). Both passed on rerun.

**Not walked:** the purge tool (#920), which deletes accounts and was not run; the guides with their switch on; the new teacher view; the class hub's own "Check delivered rigor" button. The limits under "What a PASS does not cover" still apply.

## Round 4: main `870b3d781`

Adds #905 (a teacher reads their own student), #910 (teacher review screenshot already gone) and #916 (secure Test saves on Next), on top of round 3.

**No regression found.** The same 3 faults as round 3, all also on `3c11bfcef`:

| # | Fault | Steps | Expected fix |
|---|---|---|---|
| 1 | Teacher boundary: a teacher's lesson and another teacher's class | 14 emulator steps, identical to round 3 | #901, #902 (not merged yet) |
| 2 | Library "Assign to class" opens no boxes with a class already chosen | T110 | #922 |
| 3 | New view at 390: name bar over the exit-ticket notice (minor) | N205, N206 | none known |

N205 was worded differently this time: the notice arrived just after the walk looked for it, so the step stopped at the Next arrow underneath. Its failure picture shows the same name bar over the same notice.

**What this round does not show:** #916 is not confirmed here. The secure Test steps (X101, X201) run in the player's local sandbox, not against the real server. No step is aimed at #905 or #910. Passing means they broke none of the walked steps.

## Round 3: main `3c11bfcef`

Adds #903 (Test Cycle records owner), #904 (grade monitor own classes), #907 (mastery teacher list), #909 (Spotlight class group) and #917 (goal needs evidence), on top of round 2.

**No regression found.** The same 3 faults as round 2, same steps, all also on `32a5b9bb4`:

| # | Fault | Steps | Expected fix |
|---|---|---|---|
| 1 | Teacher boundary: a teacher's lesson and another teacher's class | 14 emulator steps, identical to round 2 | #901, #902 (not merged yet) |
| 2 | Library "Assign to class" opens no boxes with a class already chosen | T110 | #922 (on hold) |
| 3 | New view at 390: name bar over the exit-ticket notice's close button (minor) | N205, N206 | none known |

(1) S202 failed once: the step's workspace was still on "Opening Work View…" when the walk began pressing Tab. It then passed 4 of 4 runs on `3c11bfcef` and 4 of 4 on `32a5b9bb4`. The walk now waits for that placeholder to go. Not counted as a fault. A real Chromebook on a slow link was not tried.

**What this round does not show:** the walk has no step aimed at what #903, #907, #909 or #917 changed, and the grade monitor step (#904) only sees the empty state. Passing here means they broke none of the walked steps, not that their fixes were confirmed.

## Round 2: main `32a5b9bb4`

Contains #899 (Live Challenge sound) and #900 (graphing calculator reopen), on top of round 1.

**No regression found.** 3 faults, all also in round 1:

| # | Fault | Steps | Expected fix |
|---|---|---|---|
| 1 | Teacher boundary: a teacher's lesson and another teacher's class | E-a2 to E-a11, E-b2 to E-b11, R-1, R-3, R-5, R-6 | #901, #902 (not merged yet) |
| 2 | Library "Assign to class" opens no class or date boxes when a class is already chosen | T110 | #922 (on hold) |
| 3 | New student view at 390 wide: the name bar is drawn over the "exit ticket is open" notice's close button (minor) | N205, N206 (one fault) | none known |

Changed since round 1:
- **Fixed by #900:** a reopened graphing calculator draws its line again, both views, both widths (S107, S207, N107, N207).
- **#899 behaves:** music and the end-of-round announcer play on the teacher's screen; countdown effects play on the student's. No music on the student's screen. (Read from which sound files each window started; nobody listened.)

### Fault 1: a teacher's lesson and another teacher's class

The open fault concerns a teacher's lesson and another teacher's class. Its detail was sent to the integrator and is kept off this public page.

### Fault 2: assign to class

1. Teacher, today's view: Classes → Algebra I — Period 1 (the class stays chosen).
2. Library → **Assign to class** on "Two-Step Equations — Practice".
3. The screen moves to Assignments, filtered to that class. The lesson is not in the list and no class or date boxes open; only a notice says to choose them. With "All classes" chosen it works (T106).

![no class or date boxes](post-merge-tester/pictures/assign-to-class-no-boxes.jpg)

### Fault 3: the notice on a phone, new view

1. 390 wide, `?studentView=new` (build switch on in the walk only; it ships off). Student opens the Warm-Up.
2. Teacher: Home → Algebra II — Period 3 → DOL **Open now** → **Unlock DOL**.
3. On the student's phone the name bar covers the notice's title and ×; a tap there lands on **Log Out**. The notice also covers the question arrows. It closes itself after about 9 seconds (measured), and the app repeats the reminder.

![notice under the name bar](post-merge-tester/pictures/new-view-phone-notice-covered.jpg)

## Round 1 (baseline): main `4d3a1e29f`

Contains up to #897; none of #899 to #917. Faults 1 to 3 above, plus:

**A reopened graphing calculator drew no line** (fixed in round 2). Student → STAAR Review → Practice Q1 → Calculator → Graphing → type `y=2x+1` → close → reopen: the row still says `y = 2x + 1`, the graph is empty.

![before closing](post-merge-tester/pictures/calculator-before-close.jpg)
![reopened, no line](post-merge-tester/pictures/calculator-reopened-no-line.jpg)

## Every step

T = teacher. S1 = today's student view at 1366, S2 = at 390. N1, N2 = new view at 1366, 390. X1, X2 = secure Test and practice test at 1366, 390.

| Step | What | Round 1 | Round 2 | Round 3 | Round 4 | Round 5 | Round 7 | Round 8 | Round 9 | Round 10 | Round 11 | Round 12 | Round 13 | Round 14 | Round 15 | Round 16 | Round 17 | Round 18 | Round 19 | Round 20 | Round 21 | Round 22 | Round 23 | Round 24 | Round 25 | Round 26 | Round 29 | Round 30 | Round 31 | Round 32 | Round 33 | Round 35 | Round 36 | Round 37 | Round 38 | Round 39 | Round 40 | Round 41 | Round 42 | Round 43 | Round 44 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T101 | sign out, then sign in by keyboard | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T102 | Home shows today and the class in session | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T103 | open a class by keyboard (Classes, then Algebra I Period 1) | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T104 | class hub shows 12 students, lessons and roster | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T105 | class grades (View Full Gradebook, pick the balance lesson) | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T110 | Library "Assign to class" with a class already chosen shows the class and date boxes | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T106 | assign the saved practice lesson from the Library to Algebra I Period 1 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T107 | Review / Edit Setup opens and Cancel leaves it | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T108 | TEKS and Mastery for Algebra I Period 1, Student Matrix and Item Analysis | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T109 | a student's page: Finley Flores, work and a question's steps | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T201 | a student writes on the scratchpad, saves, then submits that question | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T202 | Spotlight: teacher asks, student accepts, teacher sees the work, teacher stops | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T203 | teacher opens that student's saved scratchpad | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T301 | teacher creates a Live Challenge lobby | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T302 | student joins from their dashboard | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T303 | teacher starts, the student answers one round, the standings show | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T304 | teacher ends the game | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T401 | grade monitor (Google Classroom screen, grade passback monitor) | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T402 | Test Cycle: Secure Exams screen | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T403 | Test Cycle: open its details from Assignments | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| B101 | second teacher account on the same school (stand-in: screens only) | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S101 | Home offers the open Warm-Up | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S102 | Warm-Up opens and a typed step can be taken by keyboard | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S103 | Classwork question opens | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S104 | Practice question opens | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S105 | teacher opens the exit ticket (DOL) now; the student opens it | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S106 | back to Home | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S107 | graphing calculator: open, type a line, close, reopen, the line is still drawn | FAULT | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S108 | My Math Path opens its week | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S201 | Home offers the open Warm-Up | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S202 | Warm-Up opens and a typed step can be taken by keyboard | PASS | PASS | PASS (1) | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S203 | Classwork question opens | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S204 | Practice question opens | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S205 | teacher opens the exit ticket (DOL) now; the student opens it | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S206 | back to Home | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S207 | graphing calculator: open, type a line, close, reopen, the line is still drawn | FAULT | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| S208 | My Math Path opens its week | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N101 | Home offers the open Warm-Up | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N102 | Warm-Up opens and a typed step can be taken by keyboard | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N103 | Classwork question opens | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N104 | Practice question opens | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N105 | teacher opens the exit ticket (DOL) now; the student opens it | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N106 | back to Home | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N107 | graphing calculator: open, type a line, close, reopen, the line is still drawn | FAULT | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N108 | My Math Path opens its week | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N201 | Home offers the open Warm-Up | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N202 | Warm-Up opens and a typed step can be taken by keyboard | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N203 | Classwork question opens | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N204 | Practice question opens | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N205 | teacher opens the exit ticket (DOL) now; the student opens it | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | PASS | PASS |
| N206 | back to Home | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | PASS | PASS |
| N207 | graphing calculator: open, type a line, close, reopen, the line is still drawn | FAULT | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| N208 | My Math Path opens its week | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| X101 | secure Test: answer, press Next quickly, go back, the answers are still there | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| X102 | practice test: start, choose an answer, Next, Previous | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| X201 | secure Test: answer, press Next quickly, go back, the answers are still there | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| X202 | practice test: start, choose an answer, Next, Previous | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T111 | teacher guides are switched off | — | — | — | — | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T204 | scratchpad dialog: no saved scratchpad | — | — | — | — | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| T205 | scratchpad dialog: a read that fails | — | — | — | — | PASS (2) | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |

## Second teacher on emulators (main's own rules and functions)

| Step | What | Round 1 | Round 2 | Round 3 | Round 4 | Round 5 | Round 7 | Round 8 | Round 9 | Round 10 | Round 11 | Round 12 | Round 13 | Round 14 | Round 15 | Round 16 | Round 17 | Round 18 | Round 19 | Round 20 | Round 21 | Round 22 | Round 23 | Round 24 | Round 25 | Round 26 | Round 29 | Round 30 | Round 31 | Round 32 | Round 33 | Round 35 | Round 36 | Round 37 | Round 38 | Round 39 | Round 40 | Round 41 | Round 42 | Round 43 | Round 44 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| E-a0 | teacher a signs in | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-a1 | teacher a: Home | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-a2 | teacher a: Classes | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-a3 | teacher a: Assignments | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT |
| E-a4 | teacher a: Library | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT |
| E-a5 | teacher a: Students | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-a6 | teacher a: Grades | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT |
| E-a7 | teacher a: TEKS & Mastery | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-a8 | teacher a: Secure Exams | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-a9 | teacher a: Live Challenge | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-a10 | teacher a: Google Classroom | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-a11 | teacher a: Action Center | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-b0 | teacher b signs in | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-b1 | teacher b: Home | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-b2 | teacher b: Classes | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-b3 | teacher b: Assignments | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT |
| E-b4 | teacher b: Library | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT |
| E-b5 | teacher b: Students | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-b6 | teacher b: Grades | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT |
| E-b7 | teacher b: TEKS & Mastery | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-b8 | teacher b: Secure Exams | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-b9 | teacher b: Live Challenge | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-b10 | teacher b: Google Classroom | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| E-b11 | teacher b: Action Center | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| R-1 | teacher boundary check 1 | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT |
| R-2 | teacher boundary check 2 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| R-3 | teacher boundary check 3 | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT |
| R-4 | teacher boundary check 4 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| R-5 | teacher boundary check 5 | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT |
| R-6 | teacher boundary check 6 | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT | FAULT |
| G-1 | owning teacher presses "Check delivered rigor" | — | — | — | — | PASS (2) | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| G-2 | own teacher reads the history | — | — | — | — | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| G-3 | other teacher is refused the history | — | — | — | — | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |

## What a PASS does not cover

- The screen walk uses the demo school's in-browser stand-ins, so rules and server functions are not exercised there; only the second-teacher walk runs the real ones.
- Test Cycle (T401 to T403): the screens and details open. No cycle was run; three server functions are missing from the stand-ins (`listTeacherTestCycleRecords`, `preflightTestCycleAssignment`, `listProctorExamSessions`).
- Grade monitor (T401): the empty state only.
- Warm-Up, Classwork, Practice, exit ticket: each opens; one Classwork answer is submitted (T201). No DOL is submitted.
- My Math Path: the week opens; no session is started.
- Secure Test: answers are kept through a quick Next in the secure player's local sandbox, not the real server.
- Keyboard only: sign-in, opening a class, one Warm-Up step. The rest is mouse and typing.

## How to repeat a round

```
sh docs/handoffs/lanes/post-merge-tester/round.sh . <an empty folder> origin/main
```

About 20 minutes. The demo school is not on `main`, so `overlay.sh` lays the newest copy (from `claude/preview-new-student-view`) over a throwaway checkout of main, adds tab sharing (`&together=1`), and takes main's own new-view switch config. `serve.mjs` leaves out the preview's goal functions, which main does not have. None of this is committed to the product.

## Commercial polish (noted, not fixed)

- The teacher's question cards on a student's work show internal type names: `multiAnswer`, `graphing2`, `systemsWorkspace`.
- The teacher header says "eight class periods" whatever the teacher has.
- Live Challenge "Round 1 results" cuts off a code name ("Cosmic Panther…") with room to spare.
- On a phone, the "exit ticket is open" notice sits over the back and next arrows in today's view too (its × works there).
- Step solver, fraction cancelling: pressing a factor that is already crossed out answers "That factor is not part of a cancellation pair in this step." (round 20; not checked on an older commit).
- Pausing or archiving a lesson that is not yours is refused with words about "publish this lesson's generated resources", which is not what was pressed (round 21).
- A save the database refuses in the question editor shows its message far below the visible part of the window at 1366x768, in the database's own words ("PERMISSION_DENIED: evaluation error ...") (seen after round 21, main 5083a3cd6).
- A teacher reading a student's My Math Path still sees "Your path", "You haven't practised this yet" and other words written to the student (round 22).
- On that same screen "Start session" looks pressable to the teacher and only then says the view is read-only (round 22).
- A student's week reads "of 4" sessions until the Path is first opened, then "of 3" (made-up school, round 22).
- New teacher view: assignment cards carry the run-together word "ONTIME" (round 22).
- New teacher view, Families: a second title "Parent Contact Center" under "Families to contact", and the date box is a little wider than its card at 1366 (round 22).
- Grade Export on a phone: the TEAMS sync explanation is a very long block of small text before the first class card (round 23).
- Grade Export on a phone: the count badge of "1 student in this scope needs a district student ID" sits alone on its own line, and "scope" is a system word (round 23).
- After "Permanently Delete Student" the confirmation message is above the visible part of the page (round 23).
- That message says "They were left alone, because it may be an ordinary word there": "they" then "it" (round 23).
- Administration, Teacher accounts: says anyone listed gets "the full roster, every grade and every student's work", while the two-teacher walk shows each teacher their own students (round 23).
- A Pace Race has no time limit, but the teacher's round box says "The round ends when time runs out or everyone has answered" (after round 24).
- The publish review can show program names to a teacher: "assignment.title is required", "assignment.courseId is required", "needs the expected expression in `answer`" (after round 24; seen with a hand-written lesson file).
- Math Tools Lab on a phone: the Transformations graph is about 190 px wide and its labels overlap (after round 24).
- Math Tools Lab shows teachers a "Capability Contract" block of program code under the tool (seen at phone width, round 26).
- After "Do not count", the results page headline says the work "closed with no recorded work" although the answers below say they arrived late and were not counted (round 29).
