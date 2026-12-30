# Track 11: owner-gated patches, NOT APPLIED

**None of these may be applied before the owner's yes, by number.** Each names its question; the number goes where the patch says `Q____`. (Figures of an earlier cut, on an earlier base, are in this file's history; do not use its T11-1 `8441bbf00ff3` or `81fbe35eb469`, or its T11-2 `d89cbb1c6a32` or `7e0fb96c00f8`, or its OFFLINE `a64bf31a8320`.)

**Base of each:** `claude/lane-after-release-set` at `3c48a26ae7e4eaf10c8701c8b6968be041b7702d` with its trial 02 to 61, tree `c6e8e9b791d18888f6b1752fc6754a69767899de`. The joined first load is in it. `git apply --index`; together, in the order of the table (`--3way` for lines beside another's; no conflict). Switch ledger 0 in one step from `9c9f13f819e7` on each and together.

| | Kind | Tree after, alone | `measure.mjs`: sign-in / student Home / teacher Home | Fetched in 30 s: student / teacher |
|---|---|---|---|---|
| **The base** | | `c6e8e9b791d1` | **133,820 / 629,041 / 758,579** | **2,361,427 / 2,363,870** |
| T11-5 answer-keeping | MOVE | `bdb8bceded33e77504807228f023ffa54549941f` | 133,305 / 604,534 / 735,594 | 2,363,570 / 2,366,405 (earlier base) |
| T11-1 math | SAVING | `21be61b16b4b6fac279583b1f600ce0a40c29041` | 133,820 / 629,042 / 758,570 | 2,361,438 / 2,136,274 (the cut before; its code differs by a few lines) |
| T11-2 authoring | SAVING | `ab0c095555c7df62927e516fbe83b20572a21231` | 133,820 / 629,042 / 758,570 | 2,361,436 / 1,345,673 |
| **The three together** | | `ccd4ec2415f8dd1e579e7abda1aaecf87836729f` | **133,305 / 604,534 / 735,573** | **2,363,509 / 1,102,293** (the cut before) |
| OFFLINE words | not about bytes | `cbbea415fcc3c15a13c54c1d59536f8426e2c663` | 1 more on each Home | |
| All four | | `656d27bcbdb816ddfba3c05867c4dcfbb17f3478` | | |

**Each may land alone:** by itself none adds to Home. The 1 on student Home is not code: with T11-2 its 103 files are the same but for other files' names in them (the auditor found the same).

## T11-5: the code that keeps an answer comes with the question screen

- **It is a move:** Home is drawn sooner, and about 2 KB more is fetched in all. Without the joined first load the Homes are 24,651 / 23,140 lighter; with `NEW_STUDENT_VIEW` on, 24,642 / 23,134 (earlier base).
- **Home is drawn sooner on a slow line: by about a quarter of a second in two of three timings, about six tenths in the third.** Single loads overlap in some. 1.6 Mbit/s, processor slowed four times, eleven loads each, median (range):

  | | Student Home, before and after | Teacher Home, before and after |
  |---|---|---|
  | Track 6's auditor | 5.87 to **5.61** s (5.59 to 6.17, against 5.37 to 5.72) | 8.53 to **8.28** s (8.23 to 8.89, against 8.09 to 8.50) |
  | Mine | 6.18 to **5.84** s (6.10 to 6.23, against 5.76 to 5.98) | 8.63 to **8.34** s (8.32 to 9.04, against 7.99 to 8.59) |
  | Audit three | 6.94 to **6.28** s, no overlap | 8.83 to **8.22** s, no overlap |

  At 10 Mbit/s, on the trial build, the loads overlap.
- **A student never reaches a box before it.** `tests/platform/answerKeptBeforeTyping.test.mjs`, written first (4 of 6 red before the change); seven breaks, each red. In the built app, `tests/browser/teacherWorkflow/answerKeptBeforeTyping.mjs` cuts the line the moment a box can be typed in: on a slow line, from a link, over a restored draft, what is typed is kept. Offline from Home, before or after the idle fetch, no box is drawn, as today. At 1366 and 390. With the question screen's half taken out of the build it goes red.
- **Five existing tests in four files change.** What each protected, and why it still does:

  | Test | What it protects | After the patch |
  |---|---|---|
  | `firstLoadStudentScreens`, "the walker reaches the first load, and what Home keeps on purpose" | that the walk works, and that the code that saves an answer was not put off by accident | the walk is held by the module App asks through, which Home must reach. That the code is there before a box is held by `answerKeptBeforeTyping` |
  | `studentHomeFirstLoad`, "switch on: what Home does not show at first is not downloaded before it" | in the new view: "it is here before a student answers anything" | says both: Home reaches how App asks, and not the code. The same words are held, for the question screen, by `answerKeptBeforeTyping` |
  | `homeWithoutGraders`, "Home holds the code that saves an answer, and no grader" | saving an answer never waits for code; no grader on Home | what Submit sends must be on Home; the two files that left must be reached by the question screen itself; the list of graders kept off Home is untouched |
  | `homeWithoutGraders`, "whatever asks if a question can be marked has the reader of pair keys, but for Home" | nobody is told "cannot be marked" because a reader has not loaded | the same, for every file as before. The marking list and what it is made of, once excused as part of Home, are held by a new check: every file in `src` that brings them must also bring the reader |
  | `sharedGradersStayOutOfStartupBundle`, "the student app entry never statically imports the shared grader map" | no grader at startup; one line only proved the walk works | the graders' list is untouched. The proving line names another file, and the marking list may not be at startup again |

- **Marks that could then be lowered** (counted as CI counts, earlier base): sign-in by 575, student Home by 25,363, teacher Home by 23,544.
- A person sees nothing different.

## T11-1: the math-drawing code comes when a teacher needs it

- **227,596 bytes fewer at every visit to teacher Home.**
- A Spotlight's code is asked for from the moment a student is asked to present, so it comes while they decide; it shows nothing until they accept. Ask my teacher's was already asked for as soon as a question waits.
- **The wait** (built app, one run each): a Spotlight shows 0.04 s after the student accepts (today 0.04), on the slow line 0.15 s (0.12). **A student's question to Ask my teacher, the first of a visit: 0.09 s (0.01), on the slow line 1.8 s (0.06).**
- **Offline:** a student asked while the teacher's device is offline: "This device is offline. The Spotlight shows when it is back online." (the app's own sentence, until now shown only later); it does.
- **When a new version is released while a teacher's Home is open** (driven in the built app: every file not yet fetched is gone):

  | | Today | With the patch |
  |---|---|---|
  | The teacher presses "Ask to Present", the first time in the visit | works | **"MathMaster was just updated", over the whole screen; the page has to be loaded again** |
  | A student's question arrives, nothing pressed | shows | shows in the student's words and can be answered. Where the assignment's own words would be: "Load the page again to see the question." |

  The cut before (`81fbe35eb469`) took the whole screen in the second case too. I found that by driving it; do not use that file.
- **This turns round something two tests held.** Until now a question whose math could not load handed the failure to the whole-screen message, and two assertions of `firstLoadTeacherHome` and scene C6 of `teacherCodeRecovery.mjs` said so. It could happen today only when the idle fetch had failed; with this patch it would be ordinary, and nobody pressed anything. They now hold that the question shows, says where its prompt is, never shows its $ signs, and that Home stays; C6 still ends with the page loaded again and the mathematics drawn.
- `tests/platform/mathComesWhenATeacherAsks.test.mjs`; ten breaks over the two cuts, each red. Two more lines of `firstLoadTeacherHome` change: the list names the two left out, and where the Spotlight is drawn from. In the built app: `mathComesWhenATeacherAsks.mjs` (with the release) and C5 to C7 of `teacherCodeRecovery.mjs` pass; both go red on the cut before.

## T11-2: the code that makes assignments comes as a teacher nears it

- **1,018,197 bytes fewer on a visit where the teacher never reaches for Assignments or the Library.** The pointer merely passing over either, second and third in the menu, fetches it all the same (audit three). So the saving is on some visits, not every one, and how many has not been measured.
- **When it is asked for:** the pointer or the keyboard reaches Assignments or the Library, in either navigation; the Library opens, or an assignment's details do; the Assignments screen draws. Never ahead on a device that saves data, nor while offline.
- **The wait, the first time in a visit that Assignments opens** (built app, processor slowed four times on the two lines; median of three):

  | Line | Today | Pressed at once | After a second's reach | Again in the same visit |
  |---|---|---|---|---|
  | Open line | 0.13 s | 0.30 s | 0.12 s | 0.09 s |
  | 10 Mbit/s | 0.58 s | **1.6 s** | 0.49 s | 0.38 s |
  | 1.6 Mbit/s | 1.1 s | **4.7 s** | 3.6 s | 0.38 s |

  The screen itself waits, not only an action on it. The navigation stays while it loads, as for any screen.
- **When a new version is released while a teacher's Home is open,** the first opening of Assignments says "MathMaster was just updated". So does today's app (driven on both, by the auditor too): that screen's own file was never fetched ahead. **One thing is worse than today:** an assignment's details opened on Home, then "Review / edit setup": today it opens, with the patch the message comes, before any edit is made. By reading, "Edit questions" there does the same, as its editor opens and before Save (my drive of it did not open the editor on either build, so it shows nothing).
- **Offline from Home:** Assignments says "Check that this device is connected to the internet", as today.
- `tests/platform/authoringCodeComesWithItsScreens.test.mjs`, written first; ten breaks, each red. Four existing tests (`appShellSplit`, `firstLoadTeacherHome`, `firstLoadTeacherWorkspace`, `firstLoadTeacherHeadroom`) change the line that said the code is fetched on every visit. In the built app: `authoringCodeComesWithItsScreens.mjs`.
- **An existing CI check changes too,** scene C1 of `teacherCodeRecovery.mjs` (audit three found it red with the cut before, `7e0fb96c00f8`, which I had not run it on). It held that the authoring code is fetched at rest and that its failure shows nothing. Now: it is not asked for at rest, it is as the pointer reaches Assignments, and its failure still shows nothing and leaves Home as it was. C1 to C4 pass; C1 goes red on today's app, and when nothing asks ahead. Nothing in `src` changed, so the bytes above stand.

## T11-4, "Recommended skills" a moment later: timed, and not worth asking

A trial build saved 3,496 bytes of student Home, not the 12,650 estimated: other code Home needs brings the rest. Home drawn on the 1.6 Mbit/s line, fifteen loads each: 6.29 s before and 6.29 s after. No patch.

## OFFLINE: a question opened while the device is offline says so

`OFFLINE-OWNER-GATED-a-question-says-check-the-connection.patch`, words a student sees, so the owner's yes first. Not about first load: found while testing T11-5, and in today's app.

| | A question | A tool in a question |
|---|---|---|
| Today, offline | **MathMaster was just updated.** This question needs the newest version of MathMaster. Loading it brings you right back here. Nothing you did caused this, and your grade is not affected. [Load the new version] | **MathMaster was just updated.** This tool changed after this tab was opened. Your work on this question is saved — loading the new version brings you right back to it. [Load the new version] |
| With the patch, offline | **This question did not load.** Check that this device is connected to the internet, then try again. Nothing you did caused this, and your grade is not affected. [Try again] | **This tool could not load.** Check that this device is connected to the internet, then try again. Your work on this question is saved. [Try again] |

- Every new sentence is one the app already says elsewhere. Online, nothing changes.
- **Today's button, pressed offline, swaps MathMaster for the browser's own error page.** The new one does nothing until the device is back online, then brings the question.
- `tests/platform/questionOfflineSaysSo.test.mjs`, written first (3 of 5 red); seven breaks, each red (the seventh for a line added at audit three's word: a question's message does not turn into "just updated" as the device comes back online). Seen in the built app: the words, the button offline, and the question opening once back online.
- Student and teacher Home: 1 byte each, which is within the noise.

## WORKFLOW, not applied: CI runs the three checks in the built app

`WORKFLOW-NOT-APPLIED-ci-runs-the-three-later-code-checks.patch`, on the three together; end tree `30dd491ef9140f2d61292541ba416a954c3c9f2f`. It needs all three. One new job, `later-code`, in `student-teacher-journeys.yml`: builds the app as production does and runs the three. On the rig, with the T11-1 before this one: 3 of 3 pass, 178, 84 and 119 seconds, **six and a half minutes for the job**, side by side with the others. T11-1's check now has one more scene, about 15 seconds. The 792 tests that name a workflow or the CI plan pass. GitHub has not run it.

## Run, and not run yet

**The three together, `e8adcdba8c8a` (as now, but for that one browser script): green.** Whole unit suite 26,152 tests, 26,150 pass, 0 fail, 2 skipped; `tests/tools` 2,174 of 2,174; lint, the production build and the first-load budget exit 0. (`npm ci` not run again: the locks are the same.) **T11-1 alone, `21be61b16b4b`: green.** 26,140 tests, 26,138 pass, 0 fail, the same 2 skipped; the rest as above. The 1,002 unit tests in files that name the teacher's browser checks pass on the tree as it is now. RUNNING or waiting, no result yet: all 76 browser jobs CI would choose, the 35 for the teacher's and the student's main screens first, on `93f22673939f` (the four together, but for that test line); then the suite on T11-5, OFFLINE and T11-2 alone. Audit three (`audit-three.md`, 30b386e03a): **TAKE** for all four and the workflow at `066a56cd6`, once the owner says yes to each and the browser jobs are green; its own whole suite on the four together: 26,155 pass, 0 fail, 2 skipped. OFFLINE has since gained the test line it suggested, and nothing in `src`.
