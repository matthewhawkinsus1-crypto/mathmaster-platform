# Track 11: three patches with the owner's yes, and one for CI that waits

**The owner's answers** (`docs/handoffs/priority-list.md` on `claude/district-platform-phase2`, `061a242a2`): **yes to T11-5 (Q875), T11-1 (Q876) and OFFLINE (Q874). T11-2 is HELD (Q877)**: both its cuts are withdrawn, see below. **WORKFLOW (T11-W) has no answer yet: do not apply it.** I have applied nothing.

**READY, NOT APPLIED: T11-5, T11-1 and OFFLINE** (31 December 2026, 10:55 UTC). Every run is in the last section, with what was not run.

**Base of each:** `6899d1248` on `claude/lane-after-release-set`, then files 34 to 61 with 53k of its `slice-patches/launch-trial-other-side/` as at `0efb9ca4b`, in `LC_ALL=C ls` order: tree `d2941fbe7e4735fd6c5717ee00671ca00f8e0e61`. `git apply --index`, in any order; no `--3way` needed. Switch ledger 0 in one step from `23f5bdcca7c9` on each and together.

| | Kind | Tree after, alone | On the older trial, `c6e8e9b791d1`: tree |
|---|---|---|---|
| T11-5 answer-keeping, Q875 | MOVE | `87540d98d9c69076fc3faac23b5993c9e693c46c` | `bdb8bceded33` |
| T11-1 math, Q876 | SAVING | `6ded6b9b66572b4540d3fb0d6b20f65bc95589e7` | `21be61b16b4b` |
| OFFLINE words, Q874 | not about bytes | `0c592f71ec497a4ad68f7b19ce5b0cb33a07d515` | `cbbea415fcc3` |
| **The three together** | | **`475219002c553ea5dd2e37300bc599d6985cc8f6`** | |
| The three and WORKFLOW | | `71aa2378e8645e2d7b76ec1d82b6f4f73bb3345a` | |

The patches are the audited ones with the owner's numbers written in: only notes, comments and ledger words differ, and one line of T11-5's browser check (below). (Before: T11-5 `1d78db5434d2`, T11-1 `1a5fbffa7888`, OFFLINE `cb60b82fa053`.)

**Bytes on this base,** `measure.mjs`, sign-in / student Home / teacher Home:

| | Figures | Change |
|---|---|---|
| Base `d2941fbe7e47` | 133,820 / 629,041 / 758,593 | |
| T11-5 | 133,305 / 604,534 / 735,608 | -515 / -24,507 / -22,985 |
| T11-1 | 133,820 / 629,042 / 758,584 | 0 / +1 / -9 (noise; its saving is what is fetched later) |
| OFFLINE | 133,820 / 629,041 / 758,593 | 0 / 0 / 0 |
| **The three together** | **133,305 / 604,534 / 735,600** | **-515 / -24,507 / -22,993** |

The times and the bytes fetched in 30 seconds in the sections below are from the older trial, unless they say otherwise.

**The switch ledger in ONE landing,** `node scripts/switch-ledger.mjs --base <base>`: exit 0 both (a) as one commit on the commit of `d2941fbe7e47`, and (b) as one commit of the same tree straight on main `23f5bdcca7c9`, for the three (`475219002c55`), with RUSH-SCRIPT (`6e460699f080`), with WORKFLOW (`71aa2378e864`), and with both (`b9821a2fe1c3`). No records-only file is needed.

**Each may land alone:** by itself none adds to Home.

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

## T11-2, HELD (Q877): no patch here

The owner will not trade about 5 seconds on the first opening of Assignments for the megabyte. Both cuts are withdrawn: the first (`39b7329aeb85`, in this folder's history) and one in which the pointer had to rest 200 ms (never pushed).

He asked for a third: the code fetched in the background once Home is idle, and at once if the teacher goes to Assignments or the Library first. **That is what the app does today** (`prefetchAuthoringKit` in `src/app/teacher/authoringKitLoader.js`), so there is nothing to build, and the integrator has closed it. What he asked to have measured, on `475219002c55`:

| Assignments first opened, middle of five (range) | 1.6 Mbit/s | 10 Mbit/s |
|---|---|---|
| background fetch done (about 5 s and 4 s after Home shows) | 1.0 s (1.0 to 1.1) | 0.6 s (0.5 to 0.6) |
| pressed the moment Home shows | 6.3 s (5.9 to 6.5) | 2.0 s (1.9 to 2.1) |
| pressed 3 s after | 3.1 s (3.0 to 3.1) | 0.6 s (0.5 to 0.6) |
| pressed 10 s after | 1.1 s (1.0 to 1.2) | 0.5 s (0.5 to 0.6) |

Built app with made-up data, processor slowed four times. In that build more of the assignment code comes before the background fetch than in the real one, where the fetch and an early press may take longer.

**A metered phone** (390 wide, real build, empty cache, first 30 s of teacher Home): **2,138,879 bytes, about 1.02 MB of it this code. With the data saver on, in a browser that tells the page: 779,494,** none of the background code. A metered phone without that pays in full.

## T11-4, "Recommended skills" a moment later: timed, and not worth asking

A trial build saved 3,496 bytes of student Home, not the 12,650 estimated: other code Home needs brings the rest. Home drawn on the 1.6 Mbit/s line, fifteen loads each: 6.29 s before and 6.29 s after. No patch.

## OFFLINE: a question opened while the device is offline says so

`OFFLINE-Q874-a-question-says-check-the-connection.patch`, words a student sees. Not about first load: found while testing T11-5, and in today's app.

| | A question | A tool in a question |
|---|---|---|
| Today, offline | **MathMaster was just updated.** This question needs the newest version of MathMaster. Loading it brings you right back here. Nothing you did caused this, and your grade is not affected. [Load the new version] | **MathMaster was just updated.** This tool changed after this tab was opened. Your work on this question is saved — loading the new version brings you right back to it. [Load the new version] |
| With the patch, offline | **This question did not load.** Check that this device is connected to the internet, then try again. Nothing you did caused this, and your grade is not affected. [Try again] | **This tool could not load.** Check that this device is connected to the internet, then try again. Your work on this question is saved. [Try again] |

- Every new sentence is one the app already says elsewhere. Online, nothing changes.
- **Today's button, pressed offline, swaps MathMaster for the browser's own error page.** The new one does nothing until the device is back online, then brings the question.
- `tests/platform/questionOfflineSaysSo.test.mjs`, written first (3 of 5 red); seven breaks, each red (the seventh for a line added at audit three's word: a question's message does not turn into "just updated" as the device comes back online). Seen in the built app: the words, the button offline, and the question opening once back online.
- Student and teacher Home: 1 byte each, which is within the noise.

## WORKFLOW, not applied: CI runs the two checks in the built app

`WORKFLOW-NOT-APPLIED-ci-runs-the-two-later-code-checks.patch`, on the three together. It needs T11-5 and T11-1. One new job, `later-code`, in `student-teacher-journeys.yml`: builds the app as production does and runs their two checks. On the rig on the older trial, with T11-2's check as a third, the job took six and a half minutes; without it about five, side by side with the others. The 573 tests in files that name a workflow or the CI plan pass on it. GitHub has not run it.

## The graph game's browser script, tests only, not applied

`RUSH-SCRIPT-NOT-APPLIED-waits-for-the-next-graph.patch`, on `d2941fbe7e47`: tree `17554983faff0311a3274c3d4065e1a3614c1587`; on the three together `6e460699f080e6ed33c0bd7404e65a495c7a7098`. Not part of this track's work: asked for by the lanes lead, found by audit three. No owner's question: nothing a person sees.

In `graphFeatureRushGame.mjs`, two players, the keyboard step presses "Does Not Exist" and did not wait for the next graph, so the next press could be a wrong answer on that one. About one run in nine (318 of 3,000 made-up seeds). The patch waits, and checks that the graph came: one check more, none looser. With a seed chosen for the case (scratch only): **red on the base, green with the patch.**

## Run, and not run yet

**The 76 browser jobs CI would choose, on `915e9238c724`** (the three together but for one line of T11-5's own browser check, which none of them runs): **70 green, 6 red, none of the six from these patches.** `node_modules` is a copy, and "outside of Vite" is 0 in the logs.

| Red | Why | Green |
|---|---|---|
| `pass3-graph-feature-rush` | the script fault above; audit three has it red on the base alone | the whole job, on the three with the script's patch, `6e460699f080` |
| `pass3-student-journeys-2`, `resizeLoopJourneys.mjs` only | a fault of the trial (57h: the phone's number keypad); audit three has it red on the base alone | the whole job, 12 of 12 commands, on the three with that patch and `KEEP-THE-KEYPAD-MARK` `af28d6324600` of the keypad lane, `a1a73eab67a1`. **It cannot be green on the list's end without the keypad patch** |
| the four `forced-colours` jobs, `forcedColorsSelfTest.mjs` only | this container's newer browser, the row in the rig's `KNOWN-LOCAL-RESULTS.md`, word for word: `math-fixed-colour light found nothing`, nothing else red | not here; CI passes it. The real check of each job, `forcedColorsCertification.mjs`, passes in all four |

**Whole suites, on this base:** lint, the production build and the first-load budget exit 0 on each, `tests/tools` 2,175 of 2,175 on each, the same 2 skipped ("real callable").

| | Unit tests | Pass | Fail |
|---|---|---|---|
| The three together, `475219002c55` | 26,197 | 26,195 | 0 |
| T11-5 alone, `87540d98d9c6` | 26,188 | 26,186 | 0 |
| T11-1 alone, `6ded6b9b6657` | 26,186 | 26,184 | 0 |
| OFFLINE alone, `0c592f71ec49` | 26,187 | 26,185 | 0 |

**CI's seven jobs with no browser that it would choose here,** on `475219002c55`, on the sealed rig: `live-challenge-launch`, `live-challenge-finish`, the four `firestore-certifications` (rules, isolation, districts, classes) and `audits-and-builds`: all 56 commands exit 0, 2,303 tests pass, 0 fail, 0 skipped. **The checks in the built app,** which CI does not run today: `answerKeptBeforeTyping.mjs` on the three and on T11-5 alone, `mathComesWhenATeacherAsks.mjs` on the three: pass.

`npm ci` was run again in `functions/` (its lock differs from the older trial's); not at the root (the same lock).

**Not run:** GitHub's own CI; Safari, Firefox or a real device; the browser jobs on each patch alone, or on the exact tree `475219002c55` (see above for the one line between); the forced-colours self-test in CI's own browser; the WORKFLOW job on GitHub.

**On the older trial, not claimed for this one:** whole suite green on T11-5, T11-1 and T11-2 together (26,152 tests, 26,150 pass, 0 fail, 2 skipped) and on T11-1 alone (26,140; 26,138 pass, 0 fail, the same 2 skipped). The browser run there was stopped at 19 jobs passed and 4 red: `student-runtime-2`, `-3` and `-4`, since repaired by the trial's `57z7`, and `teacher-case-review`, where one server could not start (this container ran out of file watchers). That one counts as red until it passes here.

**Audit three** (`audit-three.md`, 6d9c10aab9): **TAKE of the three together, `475219002c55`**, with no condition left (639145b0e0), and of RUSH-SCRIPT `cf8e69994ee8`; its own whole suite on `915e9238c724`: 26,195 pass, 0 fail, 2 skipped; `measure.mjs` -515 / -24,507 / -22,993. WORKFLOW: TAKE once the owner says yes to it. At `37f06e6be` it read this set: only the owner's numbers had moved, every tree equal. **It found one fault, in a check and not in the app:** `answerKeptBeforeTyping.mjs`, scene "ahead", went red at 1366 and 390 with T11-5 and OFFLINE together, because OFFLINE gives that screen the right words ("connected to the internet") and the check knew only the old ones. Do not use T11-5 `c2367b7dd98e`. Its cure is in this T11-5, and it saw it pass on the three together and on T11-5 alone; my own run of that check waits for a quiet machine.
