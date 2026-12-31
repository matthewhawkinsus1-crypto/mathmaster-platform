# Audit three: the content fixes lane's later patches

Verdicts in full, newest first. The integrator reads this page.

## 31 December 2026, 16:50 UTC: the sample district view, cut again for the new main: CONFIRMED, held off

**Covers:** `claude/lane-coordinator-reports-design` at `52a8199a95`, folder `slice-patches/on-main-39c9edb0c258/`, on main `39c9edb0c258`. Both applied by me from scratch; both trees are the lane's.

| File | Was | sha256 now | Tree |
|---|---|---|---|
| `CR-1`, alone | `7e5e36b40999` | `0ee326d0da8f04f142e2f840a8f65af92b1a9191b45010d5446d0ff5942c6103` | `3ff2e62dfe83` |
| `CR-1-VITE`, on it | `92dbce13d637` | `57a214d97cb04de53365c5045878877cd693f14d8304e7b5e64ca66f162620dc` | `556aa54f74b7` |

**A new cut was needed:** neither old file applies on this main. **Only places moved.**

- **`CR-1`:** all 19 files add and remove exactly the same lines as before. Only the row's place in the switches table moved, and the lines around it are main's.
- **`CR-1-VITE`:** in `vite.config.js` the same three lines are added, further down.
- **`CR-1-VITE`, the made-up school's config:** the old cut brought a `define` block of its own. Main now has one, so the same setting sits last inside main's, and the wrapper is gone. Its value is the same, letter for letter; the two comment lines moved in by two spaces. This is the one place where the added text differs at all.

**Run on these trees:**

- Ledger 0 for both in one step from main, and 0 for `CR-1` alone.
- Every test that names a changed file, 49 files: 582 pass, 0 fail, 0 skipped.
- **Switched off, the built site is main's byte for byte,** all 830 files. No file in it holds the view.
- **Switched on:** two files more, the view and its style. Sign-in, student Home and teacher Home by content: -1, 0 and +1 bytes, which is noise.
- **On the sealed rig, ending "proved": `sampleDistrictFits.mjs` passes, 90 of 90 checks at nine sizes,** as the earlier cut did. That script sets the switch by itself, so I also ran it on the made-up school's own config, whose line moved: with `SAMPLE_DISTRICT_VIEW=on` 90 of 90; without it there is no District tab and the script stops.
- I looked at the picture at 1366 by 768: Demo Experience, District, one course and one campus chosen. The five cards, both choosers and "Sample district: every number here is made up" are there.

**Not run:** the whole suite (no line moved that calls for it), and CI's other browser jobs. **As before:** no CI job runs the new check until a line is added to a workflow, and turning the view on is the owner's decision.

## 31 December 2026, 06:35 UTC: track 11: TAKE (the browser jobs are settled); and the graph game's script repair: TAKE

### The three together: TAKE

**Covers:** `slice-patches/track-11-first-load/`, `claude/track-lightweight` at `0bb42a25e`, on the launch list's end `d2941fbe7e47`: T11-5 `6b370af32a1f`, T11-1 `5ce327a4f0e9`, OFFLINE `958cd8c47ee6`, the same files I read at `8f8ad91ab`. Tree `475219002c55`, rebuilt by me and the lane's. The owner's yes to each (Q875, Q876, Q874) is on the lanes lead's board.

My condition was the lane's 76 browser jobs. By the lane's count 70 are green and 6 red. **None of the six comes from these patches:**

| Red job | What I ran myself | Whose |
|---|---|---|
| `pass3-graph-feature-rush` | red on the base alone, for a chosen seed; green on the three with the script's repair | the script's |
| `pass3-student-journeys-2` | red on the base alone; green on the three with the keypad patch `af28d6324600` | the list's |
| the four `forced-colours` jobs, `forcedColorsSelfTest.mjs` only | base and the three give the same output, line for line: `math-fixed-colour light found nothing`, nothing else red | this container's newer browser; `docs/ci.md` says beforehand that a newer browser gives exactly this |

- The lane reports both of the first two jobs green as whole jobs with those repairs added.
- The lane's jobs ran on `915e9238c724`. That tree and the final one differ in one line of one browser check, `answerKeptBeforeTyping.mjs`, which I compared.
- **For whoever runs CI on this:** without the keypad patch the second job is red every time, and without the script's repair the first is red about one run in nine. Neither would be track 11's.
- WORKFLOW is not in this TAKE: it waits for the owner's answer, as before.

**Not run by me:** the 70 green jobs, which are the lane's account, and `forcedColorsCertification.mjs`, which the lane reports green in all four. **Still the lane's:** its own whole suites, its byte figures on this base and the owner's three measurements. My own suite and byte figures are in the 00:00 UTC section below.

### The graph game's script waits for its next graph: TAKE

**Covers:** `RUSH-SCRIPT-NOT-APPLIED-waits-for-the-next-graph.patch`, same branch and commit, sha256 `cf8e69994ee8`, on `d2941fbe7e47`; tree `17554983faff`, rebuilt by me and the lane's.

Two lines in `tests/browser/graphFeatureRushGame.mjs`: the check I tried in the 02:00 UTC section, and a comment. It adds a check and loosens none. With a seed chosen for the case, the scene is red without it (base and the three) and green with it (the three, this patch as written). Ledger 0, lint 0. No app file changes, so no switch, no bytes and nothing on screen. **Not run by me:** the script's other six scenes with it; the lane reports 7 of 7.

## 31 December 2026, 05:30 UTC: track 11, the red `pass3-student-journeys-2` job is not the track's either

**Covers:** the second red the lane reported on its three patches (its run was on `915e9238c724`; I drove `475219002c55`, the three on the list's end), against their base `d2941fbe7e47`. Lane branch `claude/track-lightweight` at `8f8ad91ab`. No new patch is judged here.

**Finding: the base is red the same way without track 11, and the keypad patch already on the lanes lead's board clears it on both.** The patch is `KEEP-THE-KEYPAD-MARK.patch`, sha256 `af28d6324600`, on `claude/lane-polish-fixes-question-screen`; I used it here as a tool and give no verdict on it.

`tests/browser/teacherWorkflow/resizeLoopJourneys.mjs`, unchanged, on a phone's screen (390 by 844) in the teacher harness, behind the sealed rig:

| Tree | Result |
|---|---|
| base `d2941fbe7e47` | red: stops waiting for a number box; keypad 0 of 3, Work View 0 of 3 |
| the three, `475219002c55` | red, the same lines |
| base with the keypad patch, `9e91f66743f4` | green, 3 of 3 and 3 of 3 |
| the three with the keypad patch, `bbec911b0ca5` | green twice, 3 of 3 and 3 of 3 |

**For the verdict on the three:** this red does not count against them. The TAKE still waits for the rest of the lane's 76 browser jobs. This job cannot be green on any tree that has the list's end without the keypad patch, so its green run has to be with that patch added.

**Not run:** the other 11 commands of this job (the lane's passed).

## 31 December 2026, 02:00 UTC: track 11, the red `pass3-graph-feature-rush` job is not the track's

**Covers:** the one red the lane reported on its three patches (`915e9238c724` in the lane's run; I drove the final tree `475219002c55`), against their base `d2941fbe7e47`. Lane branch `claude/track-lightweight` at `8f8ad91ab`. No new patch is judged here.

**Finding: the fault is in the browser script, and it is on the base without track 11.** It says nothing against the three patches.

- What was red: scene `two-player-grand-prix`, "graph 3 (yIntercept, quadratic) did not complete after its answer (on screen: graph 3, 1 of 1 found, "The answer is ... Next graph.")".
- Why: in the keyboard step, when the graph on screen has no such feature, `tests/browser/graphFeatureRushGame.mjs` presses "Does Not Exist" and goes on without waiting for the next graph. The step after it still reads the old graph and presses again. The browser driver holds that second press until the button works again, which is on the next graph. There it is a wrong press, which shows the answer for that graph's careful time (often 5 seconds); the script waits 4.
- How often: in draws of 3,000 made-up seeds, the third graph had none of its feature in 317 to 375 (seven draws), and the next one also had an answer and a hold over 4 seconds in 318 to 335 (four draws). So about one run in nine is red by chance alone.
- Proved by choosing such a seed for the game, everything else as shipped:

| Tree | Script as it is | One wait added |
|---|---|---|
| base `d2941fbe7e47` | red, same words | green |
| the three, `475219002c55` | red, same words | green |

- The change I tried, in the `} else if (keyed) {` branch, after the press: `check(S, await waitForQuestionChange(a, keyed.questionIndex), 'A: "Does Not Exist" did not complete a graph that has none');`. It adds a check and loosens none. It belongs to whoever keeps that script on the trial list, not to track 11.
- With seeds left to chance, the base passed its one full run. I stopped my only chance run of the three part way, so it counts for nothing.

**For the verdict in the section below:** this red does not count against the three. The TAKE still waits for the rest of the lane's 76 browser jobs, and this job needs a green run, by running it again or with the wait added.

**Not run:** the other six scenes of this script (the lane's passed), and the other jobs.

## 31 December 2026, 00:00 UTC: track 11, the set the owner said yes to: TAKE once the lane's browser jobs are green

**Covers:** `slice-patches/track-11-first-load/`, `claude/track-lightweight` at `8f8ad91ab`, all as `SHA256SUMS` says, on the launch list's end `d2941fbe7e47`. Every tree rebuilt and the lane's; ledger 0 in one step from main `23f5bdcca`.

| Patch | sha256 | Tree, alone | Owner, as the lanes lead's board records it |
|---|---|---|---|
| T11-5, answer-keeping comes with the question | `6b370af32a1f` | `87540d98d9c6` | yes, Q875 |
| T11-1, math comes when a teacher asks | `5ce327a4f0e9` | `6ded6b9b6657` | yes, Q876 |
| OFFLINE, a question says to check the connection | `958cd8c47ee6` | `0c592f71ec49` | yes, Q874 |
| **The three together** | | **`475219002c55`** | |
| WORKFLOW, not applied | `ac065f08c216` | `71aa2378e864` on the three | not answered; TAKE once yes; GitHub has not run it |

**T11-2 is held (Q877) and withdrawn.** My words on it stand for nothing to land.

**Against the files I passed on 30 December:** the owner's numbers in comments, notes and ledger words, 13 lines; and one line of a browser check, below. No line of the app and no word a person reads moved. No `Q____` is left.

**One fault found in the combination, and cured.** OFFLINE rewrites the sentence that T11-5's own check looked for, so `answerKeptBeforeTyping.mjs`, scene "ahead", was red at both widths with the three together, and green with either alone. The app was right; the check was not. The line is now the one I tried: green on the three and on T11-5 alone.

**The three without T11-2, driven on the sealed rig, on the built harness:** `mathComesWhenATeacherAsks` 14 of 14; `teacherCodeRecovery` 69 of 69, with C1 as it always was, since the authoring code is fetched at rest as today; `answerKeptBeforeTyping` 18 of 20, and with the line above its last scene too.

**The bytes:** `measure.mjs` 133,820 / 629,041 / 758,593 to 133,305 / 604,534 / 735,600: **-515 / -24,507 / -22,993.** Really fetched, 30 seconds after Home: a teacher **225,091 fewer**; a student 2,187 more, which is T11-5's move, as before.

**The whole suite, mine, on `915e9238c724`,** the same tree but for that one line of a browser script: `tests/platform` 26,197, 26,195 pass, 0 fail, 2 skipped for want of an emulator; `tests/tools` 2,175 of 2,175; lint 0. It ran with the server package `node-forge` at 1.4.4 where this base asks for 1.5.0. I then installed the server packages afresh and ran, on the final tree, every test file that loads server code: 414 files, 4,932 pass, 0 fail, the same 2 skipped.

**Owed by the lane:** the 76 browser jobs, running on `915e9238c724`; they count for this tree. **Not run by me:** those, the suite on each patch alone, the emulator suites.

## 30 December 2026, 22:36 UTC: track 11 on the launch list's current end: CONFIRMED by diff; NOT READY until the browser jobs are green

**Covers:** the same four files as at `60b0371e2` (T11-5 `1d78db5434d2`, T11-1 `1a5fbffa7888`, T11-2 `39b7329aeb85`, OFFLINE `cb60b82fa053`), on the line's `6899d1248aaf` (tree `58c81d738f9b`) with the list's 34 to 61 as at `0efb9ca4b`: base **`d2941fbe7e47`**. The three together **`7492fe6b739b`**, all four **`609372cb5520`**, each the lane's. Each alone goes on plain.

- **Only the base differs.** By program, every added and removed line of the four is the same on the old base and the new, in all 54 files, the ledger's too. The new base changes none of the app or test files they touch.
- Ledger 0 in one step from main `23f5bdcca`, on the base and with the four. First load: 133,820 / 629,041 / 758,593 to 133,305 / 604,534 / 735,587: **-515 / -24,507 / -23,006**, as before.
- The test files they change or add: with the ledger's own test, 164 of 164.

**The two checks that had stopped checking.** `unansweredChoiceGates.mjs` demands twice that no box named "x" is there before a student says how many solutions a system has: at the start, and after Undo. I drew the boxes early in the app and ran the fixture on the sealed rig.

| | At the start | After Undo |
|---|---|---|
| The script before the list's `57z7` | ok, wrongly | ok, wrongly |
| The script now | **red** | **red** |

With the app as it is, all 12 of the fixture's checks pass. So `57z7` mends those two as well as the ones that were red. I read no more of `57z7` than that.

**What carries, and what does not.** My reading, my drives and my timings of 20:36 are of these same lines. My whole suite was on the older base and is not claimed here. **Owed by the lane on `609372cb5520`:** the browser jobs (it reports student-runtime-2, -3 and -4 green, 27 of 27 commands, and 73 to go) and the whole suite. Then each patch waits for the owner's yes.

## 30 December 2026, 20:38 UTC: track 11, the OFFLINE words with one test more: CONFIRMED; TAKE once the owner says yes

**Covers:** `OFFLINE-OWNER-GATED-a-question-says-check-the-connection.patch`, now sha256 `cb60b82fa053` (`a64bf31a8320` is void), `claude/track-lightweight` at `60b0371e2`, on `c6e8e9b791d1`. Alone **`cbbea415fcc3`**; all four **`656d27bcbdb8`**, both the lane's. The other files keep their hashes.

Only `tests/platform/questionOfflineSaysSo.test.mjs` differs, by one case more; no word and no line of the app moved, so my 20:36 verdict carries. It passes 5 of 5. My one break that had stayed green, the question's words following the connection live, is now red. Ledger 0. The README now says T11-2's megabyte is saved only when the pointer stays off Assignments and the Library.

**Still owed by the lane:** the browser jobs, now all 76 that CI would choose, running on `93f22673939f`; that tree differs from the new one by this test file alone, so they count for it.

## 30 December 2026, 20:36 UTC: track 11, first load, four owner-gated patches and a workflow: TAKE once the owner says yes to each, and once CI's browser jobs are green

**Covers:** `slice-patches/track-11-first-load/`, `claude/track-lightweight` at `066a56cd6`, all as `SHA256SUMS` says, on `3c48a26ae7e4` with its trial 02 to 61, tree `c6e8e9b791d1`. Every tree rebuilt and the lane's; ledger 0 in one step from `9c9f13f819e7`. **None has a switch.** Each still carries `Q____` where the owner's number goes; it must be filled in before landing.

| Patch | sha256 | Tree, alone | Kind | Verdict |
|---|---|---|---|---|
| T11-5, answer-keeping comes with the question | `1d78db5434d2` | `bdb8bceded33` | MOVE, and it counts | TAKE once yes |
| T11-1, math comes when a teacher asks | `1a5fbffa7888` | `21be61b16b4b` | SAVING | TAKE once yes |
| T11-2, authoring code comes with its screens | `39b7329aeb85` | `ab0c095555c7` | SAVING, with the limit below | TAKE once yes |
| OFFLINE words | `a64bf31a8320` | `4b5ff7d88ae1` | not about bytes | TAKE once yes |
| WORKFLOW | `a38f7bafaeed` | `30dd491ef914` on the three | | TAKE after the three; the integrator places it; GitHub has not run it |

The three together `ccd4ec2415f8`; all four `93f22673939f`.

### The bytes, by my own count

| | `measure.mjs`: sign-in / student Home / teacher Home | Really fetched, 30 s after Home: student / teacher |
|---|---|---|
| The base | 133,820 / 629,041 / 758,579 | 2,361,428 / 2,363,874 |
| T11-5 | -515 / -24,507 / -22,985 | +2,044 / +2,474 |
| T11-1 | 0 / +1 / -9 | +14 / **-227,605** |
| T11-2 (the cut before; no line of the app moved since) | 0 / +1 / -9 | +22 / **-1,018,212** |
| The three | -515 / -24,507 / -23,006 | +2,054 / **-1,261,627** |

The 1 byte on student Home was shown by the track's earlier auditor to be other files' names, not code; I did not repeat that proof.

**T11-5 is a move, and Home is drawn sooner.** 1.6 Mbit/s, processor slowed four times, eleven loads each, the two builds in turn: student 6.94 to **6.28** s, teacher 8.83 to **8.22** s, no load of one overlapping the other. At 10 Mbit/s, nine loads each, 2.22 to 2.04 and 3.15 to 2.84, overlapping. The moved files are asked for as Home is drawn, not before. The lane and the earlier auditor measured about a quarter to a third of a second; all three say sooner.

### T11-5: no typed answer can be lost, by reading or by driving

App asks for that code in one place, which only the question screen calls, and that screen imports the code itself. The lane's check, which cuts the line the moment a box shows, passes 20 of 20 on my build. The five changed tests are not loosened: what they held for Home they now hold for the question screen.

### T11-1: what the reversed checks held, and hold

| Check | Before | Now |
|---|---|---|
| `firstLoadTeacherHome`, "when its math cannot load" | the failure is thrown, and takes the whole screen | nothing is thrown; the list shows, with the student's own words |
| the same file, "the questions panel asks before its early returns" | the throw stands where the list needs the code | no throw anywhere in the panel; the wait for code still on its way is held as before |
| `teacherCodeRecovery.mjs` C6 | "MathMaster was just updated" when the class ends | Home stays, the question shows and says to load the page again; after the reload the mathematics is drawn |

Not loosened: each still demands one exact outcome, and the new one is better for a teacher who pressed nothing.

**Driven, a release while Home is open:** a question arrives, Home stays, and an answer typed there is sent.

### T11-2: the limit on its saving

The megabyte is not fetched while a teacher rests on Home. **But a pointer that only passes over Assignments or the Library fetches it**, and those stand second and third in the menu: moving down to Classes or Grades is enough. Teachers who use the menu will often fetch it. Asking only when the pointer stays a moment would keep more of the saving; a suggestion, not a condition.

**A fault I found, now cured:** the cut before (`7e0fb96c00f8`) turned CI's `teacherCodeRecovery.mjs` red, scene C1. The new file changes that script only. My own form of the cure passed C1 to C3; the lane reports 19 checks passed on its own.

### What a person would see, for the owner

1. **T11-1.** New words, on a student's question whose mathematics could not load: **"Load the page again to see the question."** Words that exist today, now shown as a student is asked to present while the device is offline: "This device is offline. The Spotlight shows when it is back online." On a slow line the first question of a visit shows 1.8 seconds after it arrives.
2. **T11-1 and T11-2, when a new version was released while the teacher's Home stayed open.** Two things that work today show "MathMaster was just updated" over the whole screen, and the page must be loaded again: the visit's first "Ask to Present", and "Review / edit setup" from an assignment's details on Home. Driven on both builds. A tab left open overnight can meet this.
3. **T11-2.** The first opening of Assignments in a visit, pressed at once: 0.3 s on a fast line, **1.5 s** at 10 Mbit/s, **4.6 s** at 1.6 Mbit/s.
4. **OFFLINE, a question:** "This question did not load" / "Check that this device is connected to the internet, then try again. Nothing you did caused this, and your grade is not affected." / "Try again". **A tool in a question:** "This tool could not load" / "Check that this device is connected to the internet, then try again. Your work on this question is saved." / "Try again". Each replaces "MathMaster was just updated". I drove the question: today's button, pressed offline, leaves MathMaster for the browser's error page; the new one waits, and back online brings the question.
5. **T11-5.** Nothing.

With the Wi-Fi dropped after Home has rested, Assignments and the Library say the same with T11-2 as today.

### Tests

**The whole suite, on the four with the T11-2 before this one (`5e5629cadc0d`):** `tests/platform` 26,157, 26,155 pass, 0 fail, 2 skipped (both need an emulator); `tests/tools` 2,174 of 2,174; lint 0. The final tree differs from it by that one browser script, so I ran on it the 107 test files that name such scripts: 1,148 of 1,148.

**My breaks: 30, twenty-nine red.** Still green: the offline question's words following the connection live, so that they turn to "just updated" as it comes back. The tool's half has a test for that; the question's could have the same line. Not a condition.

**Owed by the lane before anything is READY:** the browser jobs CI would choose, queued on `93f22673939f`. One existing check had gone red unseen, so I hold this to be a condition. **Not run by me:** those jobs, the whole suite on each patch alone, the emulator suites.

## 30 December 2026, 15:39 UTC: auditor for track 11, first load: ready; how each saving will be counted, and a correction of mine

**Nothing to judge yet:** the lane has cut no patch for this track.

**Each patch will be measured twice.** By `measure.mjs`; and by a browser on the shared sealed rig (`8590bdb9345e`, "proved" today on `a0f82f1cca`), with the real app built, real sign-in on the emulators, and every script and style the app sends counted at gzip 9: at the sign-in screen after five seconds, when Home is drawn, and thirty seconds later. Both builds are served to the same made-up school. Two runs of one build gave the same count to the byte.

**Where it starts, really fetched, a browser with nothing kept:**

| | Line's tip `a0f82f1cca` | `82562bd0f8bb` with its trial 02 to 33 |
|---|---|---|
| Sign-in screen, 5 s | 663,725 bytes, 191 files | 629,529, 103 files |
| Student, Home drawn | 2,389,280, 390 | 2,353,994, 302 |
| Student, 30 s later | the same | the same |
| Teacher, Home drawn | 2,384,658, 431 | 2,353,670, 345 |
| Teacher, 30 s later | 2,386,475, 432 | 2,355,474, 346 |

**What this says to the lane.** By the time a student's Home is drawn the browser has fetched about 2.4 MB, nearly four times what `measure.mjs` counts, because the app fetches its other screens in advance. So bytes moved out of the first load into one of those files are fetched all the same. That can still draw Home sooner, but it is a move, not a saving, and I will say which of the two each patch is.

**A correction.** On track 4 I told the lanes lead that sign-in would pass "the 134,200 mark" when row 55 joined. That was wrong: the 134,200 in `firstLoadChunks.test.mjs` is a limit on the figure written in `scripts/first-load-baseline.json` (133,900), not on what a build weighs. A build is held by the budget check, which allows 8,192 bytes over. Nothing needed settling.

## 30 December 2026, 14:59 UTC: the review before assigning, two test cases more: CONFIRMED; TAKE once the owner says yes (PF1)

**Covers:** the same patch file, now sha256 `a07ede58eb2df411414e0dfee2aedef63484c92ae653da73131c4a196202c7fc`, `claude/lane-polish-fixes-assignments-library` at `652aa52064`, on track 3's full end `9273dc6bcb06`. End tree **`ac7296069056`, the lane's.** It stands in place of `a9a93ab5b7ff`.

Against the tree I took at 14:54 only `tests/platform/reviewSaysWhatTheLessonHas.test.mjs` differs: 19 lines added, none removed. The page is the same, so my 14:54 verdict carries whole. The file passes 10 of 10. The three breaks of mine that had stayed green are now red, and so are two more: the Warm-Up box asked by the DOL's rule, and the Practice date asked by Classwork. Ledger 0 in one step from `9c9f13f819e7`. Nothing else was run again.

## 30 December 2026, 14:54 UTC: the review before assigning speaks of the lesson in front of it, on track 3's full end: CONFIRMED; TAKE once the owner says yes (PF1)

**Covers:** `slice-patches/track-sleek-look-on-launch-line/after-the-line-OWNER-GATED/REVIEW-SAYS-WHAT-THE-LESSON-HAS.patch`, `claude/lane-polish-fixes-assignments-library` at `6c5ae240d1`, sha256 `a9a93ab5b7ff84e3a37cce6fc2e559c10c97304f80bec435d88e6864120d3b6b`. Built from `b838b7303c45` by the README's steps 1 to 5, every tree the lane's: `41aaa78efe5e`, `e6e75cbc3c31`, the full end `9273dc6bcb06`. End tree **`9ee1b95def0a`, the lane's.**

**By my own comparison, every added and removed line outside the ledger's records is that of `87c8c07a5df2`,** which I confirmed. **It has no switch:** a yes shows it to every teacher.

**The two things the lane asked:**

1. **The ledger record is right.** The same one-line change stands at lines 2022, 2048 and 2079 of `LessonPreflightModal.jsx`. The first two close the Warm-Up and DOL boxes and are this patch's; the third closes the Classroom box and is `SCREENS_FOLLOW_DISTRICT`'s. Ledger 0 in one step from `9c9f13f819e7`. Counted from this patch's own parent it exits 1, one record gone: the third is not in so short a count. Do not "mend" it.
2. **No sentence of it is untrue beside the new ones under it.** I drove the page before and after, at 1366 by 768: a full lesson, the same lesson with every time field taken out, and a quiz alone, each in the current district and in a made-up one with no tools and the district switch on. The changes are the ones the note names and no others, the same in both districts. The two sentences that speak of other screens still hold: a DOL shows how they did as each question is finished, and nothing in Walkthrough's own code has moved since the older cut's base.

**Tests:** its five files 71 of 71; near tests 1,246 of 1,246 in 100 files, none skipped. My breaks: 11, eight red. Still green: the DOL box asked by the Warm-Up's rule, the menus' width, and "Review" in small letters. The first is worth a test line, a lesson with a Warm-Up and no DOL; not a condition.

**First load:** 0 / -1 / -1, the lane's figures; no built file added.

**For the question to the owner.** PF1 says "use plain words for the rest". The page keeps some that are not plain, and a yes does not change them: "no attempt feedback (attemptFeedback)", "accuracyWithRecovery", "the authored Warm-Up section", and "Roles, DOL and posting" over a quiz. The question is fair as an account of what changes, if he is told it is not all of them.

**Not run by me or the lane on this base:** the whole suite, the browser jobs, the emulators. The lane's pictures are of the older cut.

## 30 December 2026, 11:27 UTC: row 55 over the trial, with its ledger joined: CONFIRMED, TAKE

**Covers:** `slice-patches/row-55-over-the-trial/`, `claude/lane-review-teacher-first-hour` at `8744d6611`, seventeen files, all as `SHA256SUMS` says (`85fd30615a00`), on `d84b42b9a5e7` with trial files 02 to 32 without 26 and 27 (tree `57992107ffcf`). End tree **`f25fe079539c`, the lane's.** The change I asked for at 10:59 is made.

**Against the cut I read at 10:59, two files differ.** 09 (`4e17bbebad76`) is the one I read then.

- **16, new, `3218cac2a91a`: records only,** one file. The ledger is 0 in one step from `9c9f13f819e7`. `joined-from-the-trial/` (`ed43491c66f8`, tree `a8ebc216393a`) is the same join for a count from the trial: 0 there. Take one of the two, not both; for the release line it is 16.
- **11, `99709445ecba`, read again.** The check for bell times on a period that meets on no day now comes with the bell schedule's own screen, not fetched when Save is pressed. That screen holds the only Save button that uses it. The words are the same. Driven in the built teacher harness, in both views: times on a period that meets, saved, "A/B schedule saved"; the same period ticked on no day, saved, 'Saved, but "Meets" is not ticked for Period 2'. On the base the second says only that it was saved.

**Bytes.** `measure.mjs`: 144 / 140 / 101 less than the trial, the lane's figures. Really fetched, in the browser: 133 less on a plain opening, with no file more; 62 less for a teacher signed in, after Home and the idle spell. The lane's own counts are 159, 30 and 43 less; we count at different moments, and all are less.

**Sign-in on this tree:** in a browser set to block all site data, and with the tab's storage alone refused, a teacher signs in and reaches Home. The server's answers were made up.

**Tests:** 746 of 746 in the 71 files that name what 07 to 11 touch, none skipped. Three more breaks of mine in 11, all red.

**The lane's, before it lands:** the whole suite, the sign-in walk and the browser job `app-urls`, all running on this tree. Not run by me. **No question for the owner.**

## 30 December 2026, 11:12 UTC: step 2 and the text columns on track 3's moved trees: CONFIRMED; and two patches counted for what loads late

**Covers:** `slice-patches/track-sleek-look-on-launch-line/`, `claude/lane-polish-fixes-assignments-library` at `db3265f19c`, on `b094128cc` with its trial list and `base/` 26 to 28.

- Of the patch files only `0052-0-VITE-THREE-SETTINGS` moved (`f0988dd44d8b`). Step 2's four are the same files byte for byte. TEKS-FILES-TEXT-COLUMNS is `e2fe5cea9163`, unchanged.
- Trees rebuilt, each the one published: step 2's end `fcd18f39c50e`; with the text columns `985b839d4ee1`; the full end `04834baf7cde`; with the text columns `33d55f8b49c5`. Ledger 0 on both ends with the text columns, in one step from `9c9f13f819e7`.
- Old end against new, the only file that differs is `tests/platform/firstLoadChunks.test.mjs`. It is not looser: it now names the one extra group the app's build may have, and refuses any priority.
- No test run again: no product line moved. I did not read the other files of the set.

**Does it load anything late?** (Asked by the lanes lead. Not an audit of either patch.)

**Row 70, `fee2977d5754`: no.** It adds and removes no import of any kind, so there was nothing to count.

**Contacts, `b0ef3841748b`, on `c501c212b1` with the folder to 33 (`9335f250c7d3` to `bdc5e5ce8520`, rebuilt): yes.** `measure.mjs` says 0 / 0 / -4, the lane's figure. Counted in the browser on the built teacher harness, gzip bytes, teachers only:

| | Usual view | New view |
|---|---|---|
| About a second and a half after Home shows | +1,087, one file more | +1,172, one file more |
| 25 seconds later | +3,984 | +4,069 |

1. `ParentFollowUpRows.jsx`, 955 bytes, is meant to be late. It comes with the panels every teacher's page fetches when it is idle. Where a family follow-up is waiting, the usual view's Home needs it at once to draw the list.
2. **`parentContactCenter.js`, 2,895 bytes, looks unintended.** `src/app/teacher/storedCopy.js` now imports `holdsUnsavedContacts` from it, and every teacher's page loads `storedCopy` about five seconds in. Before, the module came only when a screen needed it. Moving that one question to a small file of its own would undo it; I have not tried that.

Nothing here reaches a student or the sign-in screen, and it does not hold up Home.

## 30 December 2026, 10:59 UTC: row 55 over the trial, the later cut: TAKE WITH ONE CHANGE, ledger records only

**This replaces my 10:48 verdict on row 55.** The lane had found the same two code faults by itself and cut again before my words reached it.

**Covers:** `slice-patches/row-55-over-the-trial/`, `claude/lane-review-teacher-first-hour` at `c64b33c06`, sixteen files, all as `SHA256SUMS` says (`360ad539e566`), on `d84b42b9a5e7` with trial files 02 to 32 without 26 and 27 (tree `57992107ffcf`). End tree **`87405f6fc564`, the lane's.**

**The code: TAKE, all sixteen.** Eleven are the files I took, 08 among them. 12 and 13 are ledger records only. 00 and 07 are as I read them at 10:48, and what I wrote there of them stands. 09 (`4e17bbebad76`) is read again: the stand-in now leaves its sentence where only the sign-in screen looks, so the remembered sign-in details are as they were, and patch 06's test passes untouched. One test went with the line it tested; the others say the same things of the new place.

**The one change: a joined ledger record.** Patch by patch it is 0, but in one step it is not, and the README says it is. From the trial (`57992107ffcf`) it exits 1 from patch 07 on: at the end 2 hunks with no box, 4 records gone. From `9c9f13f819e7`, where the trial alone is 0, it exits 1 from patch 00 on: 3 and 15. All are in `docs/plans/switch-ledger/src/LoginScreen.jsx.json`. The trial's own joins are made for the second figure. I did not cut it; when it is cut I confirm by diff.

**Driven again on this tree, built, at 1366 by 768:** in a browser set to block all site data a teacher signs in and reaches Home, also with the stand-in four seconds late; with it missing, as today. With either storage refused alone, the same. After ten seconds of waiting, "This is taking longer than usual. Try again". The student's panel, code and PIN as on the base. The sign-in service's answers were made up in the browser.

**First load:** 133,676 / 628,768 / 758,400: **144, 140 and 21 bytes less** than the trial, the lane's figures. Counted in the browser on a plain opening: 152 less, no file more.

**Tests:** 586 of 586 in the 64 files that name what 07 to 09 touch. The wider near set ran on the 10:48 form (11,186, its one red cured here), not again on this one. Four more breaks of mine in 09, all red.

**The lane's:** the ledger record and the whole suite, running. It reports its sign-in walk 102 of 102; I have not run it. **No question for the owner.**

## 30 December 2026, 10:48 UTC: row 55 over the trial: TAKE WITH CHANGES (three)

**Covers:** `slice-patches/row-55-over-the-trial/`, `claude/lane-review-teacher-first-hour` at `378801e34`, sixteen files, all as `SHA256SUMS` says (`3bb728718f39`), on `d84b42b9a5e7` with trial files 02 to 32 without 26 and 27 (tree `57992107ffcf`). End tree **`9135e31b5918`, the lane's.** It replaces the lane's records-only cut of 09:22 (end `c34cb9b276b9`), on which I give no word.

01 to 06, 10, 11, 14 and 15 are the files I took. 12 and 13 differ in ledger records only. I read 00, 07, 08 and 09.

### The changes. As cut, it is not ready

**1. Patch 08: put its code and test back to the form I took (`81031426f5a4`).** The new `SlowSignIn.jsx` is not a late file. The app shows "Finishing sign in…" at every opening, while it looks for a kept sign-in, so **everybody downloads it, before anyone signs in** (`src/app/shell/SessionGate.jsx`, the `lazy` line). `measure.mjs` cannot see that. Counted in the browser, gzip bytes of every script and style on a plain opening:

| | Measured first load (sign-in / student Home / teacher Home) | Really fetched on opening |
|---|---|---|
| The trial | 133,820 / 628,908 / 758,421 | 630,909, 104 files |
| The set as cut | -192 / -189 / -70 | **+158**, one file more |
| With the old 08 | -143 / -140 / -21 | **-137** |
| With the old 08 and change 2 | **-133 / -129 / -10** | **-146** |

Tried: the old 08 goes on after 07, and 09 to 15 apply after it, all outside `docs/`. After ten seconds it says the same words.

**2. Patch 09, `src/auth/authService.js`, in `readLoginHints`.** Its new line `notKept: window.localStorage.notKept,` **turns patch 06's own test red** (`teacherFormAfterFailedSignIn.test.mjs`, "a refused password changes nothing that was remembered"), because the field is now always there, empty. Make it:

`...(window.localStorage.notKept && { notKept: window.localStorage.notKept }),`

Tried: that test and 227 near it pass. The test itself must not be changed.

**3. The ledger.** It is 0 for each patch against the one before, but not in one step. From the trial it exits 1 from patch 07 on (2 hunks with no box, 4 records gone at the end). From `9c9f13f819e7`, where the trial alone is 0, it exits 1 from patch 00 on (3 and 15). All of it is in `src/LoginScreen.jsx.json`. It needs one joined record file, like the trial's own.

### What holds

- **00, the two "account not connected" panels.** Every word, box and button is the same line, moved. Driven on the built site against the base, the same for a teacher and a student: the code in capitals, the PIN asked for only when the server says so, the keyboard put in the PIN box, letters dropped, a wrong PIN said. With its file slow, the title stands alone until it comes. With its file missing, the app's own page "MathMaster was just updated" shows, with its button. Good enough: that person has a working connection a moment before.
- **09, tried hard as the lane asked.** The built site, the real Firebase sign-in, and a browser truly set to block all site data; the sign-in service's answers were made up in the browser and nothing went out. Without the patch a right password brings the sign-in screen back. With it a teacher reaches Home, although Firebase starts first: Firebase asks for storage again when somebody signs in. The same with the stand-in four seconds late, and with either storage refused alone. With the stand-in missing, the page opens and behaves as it does today. A student gets as far with it as in an ordinary browser; my made-up server had no lesson data, so I did not see a student's Home.
- **07:** its own lines are the same.
- **My breaks:** 15, twelve red. Still green: the keyboard's place in the PIN box, a refused PIN left in the box, and the sign-in screen never showing the panel. A browser job of CI (`teacherNotAddedJourneys`) looks for the teacher's panel. A line for the first two would be welcome; not a condition.
- **Near tests** with the old 08: 11,186 in 977 files, one red, the one in change 2. None skipped.

**No sentence is new, so no question for the owner.** The first load goes down in the changed form, so none there either.

**The lane's:** the new cut, the whole suite and the sign-in walk on it. **Not run by me:** those, lint, a real sign-in server.

### The manifest of a grade export follows the district: TAKE

**Covers:** `THE-GRADE-EXPORT-MANIFEST-FOLLOWS-THE-DISTRICT.patch`, `claude/lane-hide-switched-off-tools` at `97e32cd113ba`, sha256 `da9de6e3c1b6dda5fda5580b41eec538f94af4dc297274fe24edf884c2bae9b6`, on `82562bd0f8bb` with trial files 02 to 33 (18b with them): tree `726df721f45a` to **`e8da835323f5`, both the lane's.** I did not rebuild its second base.

It cures the leftover I named at 09:05. **Switch off:** all 743 built files are the base's byte for byte; first load change 0 / 0 / 0. **On, the current district:** the ZIP I downloaded from the screen is the same bytes as with it off, four "Overwrite existing grades?" lines in it. **On, a made-up district with no gradebook sync:** no such line, and no other line gone. No new words; HT1 covers it.

My breaks: 6, all red. The tests that name the manifest: 1,217, none failed. Ledger 0 in one step from `9c9f13f819e7`. Not run: the whole suite and the browser jobs, by the lane or by me.

## 30 December 2026, 09:26 UTC: four sets cut again on the launch line, and row 55's suite: all CONFIRMED

I compared every added and removed line outside the switch ledger with the cut I took, by a program that counts each hunk's lines, and rebuilt every tree. **In all of them, only the ledger, line numbers and the mail header and footer differ.** Every ledger run below exits 0.

| Set | Where | Files that moved | End tree (rebuilt, the lane's) | Verdict |
|---|---|---|---|---|
| Held Enter | `claude/lane-review-accessibility` at `809487ad15f6`, on `7e54fc738c6c` | `f6c56b396994` (was `8a03ecc4083e`) | `d1e7a7680207` | **CONFIRMED** |
| Accessibility seven, 01 to 07 | the same commit and base | 03 `9f4afd7db032`, 05 `de09a59634e4`, 06 `760086b7b298`; the other four are the same files | `a8a66ba32971` | **CONFIRMED** |
| Track 3, step 2, 01 to 04 | `claude/lane-polish-fixes-assignments-library` at `cde106cebcb2`, on `b094128cc` with its trial list and track 3's website part (`ca2c2dca8910`) | `d5f191952229`, `f782229f5e6c`, `8e4c1a43e806`, `6a1462b95281` | `3626f2f704b2` | **CONFIRMED, TAKE.** The lane gives the owner's yes to 02 as Q710; I have not looked it up |
| TEKS-FILES-TEXT-COLUMNS | `claude/lane-demo-evidence-screens` at `6a091f5962`, on step 2's end | `e2fe5cea9163` (was `28c4a6f51ebe`) | `6fdd74f7b2cd` | **CONFIRMED** |

**Near tests, none failed, none skipped:** held Enter 3,193 in 276 files; the seven 432 in 44; step 2 with the text columns 360 in 47.

**What this does not cover:** track 3's own files 0001 to 0103, SERVER and WORKFLOW. I applied the website part to reach the base, and it gives the lane's tree; I did not read it. Its README lists six files whose lines are not the audited cut's (`0026`, `0052-0-VITE`, `0052`, `0053`, `0056`, `WORKFLOW-02`); those need their auditor's word. Not run by me: the whole suites, the browser jobs, the first load on these ends.

**Row 55, the whole suite the lane owed:** 25,616 tests, 25,609 pass, 2 skipped, 5 fail by its account. All five are `anthropicProvider.test.mjs`, for want of a server package in its checkout. On the same tree (`ed8a2649e983`), with the packages in, I ran that file: 13 of 13. Row 55 changes no package file and nothing in `functions/lib`. **Nothing more owed; TAKE stands.**

## 30 December 2026, 09:05 UTC: the last places that name a tool the district lacks, on the launch line: TAKE

**Covers:** `slice-patches/hide-switched-off-tools/on-launch-line/THE-LAST-PLACES-FOLLOW-THE-DISTRICT.patch`, `claude/lane-hide-switched-off-tools` at `01f94760b`, sha256 `13cdbc315c31386911ef7e5a235a91db2060db645819d05e5176de6ffb7d4d33`, on `7e54fc738c6c` with trial files 01 to 08 (tree `60cb68721422`). End tree **`ff8fc8f6b854`, the lane's.** It takes the place of first-day 05, 06 and 07, and my words on those no longer stand for anything to land.

**Off as shipped, nothing changes.** All 829 built files are the base's byte for byte (the lane counts 784; I count every file in the folder). First load 138,273 / 663,035 / 789,297, change 0 / 0 / 0.

**The current district with the switch ON reads what it reads today.** 66 screens and menus, both teacher views, the lesson review's four steps and the student's pages, at 1366 by 768: no difference in any word, title or label. The places this patch changes were opened one by one as well: the same.

**A made-up district with no tools, the switch on.** The list came through the app's own sign-in, not planted on the page. On those 66, no TEAMS, Google Classroom, Discipline Tracker or MathMaster AI is named anywhere; with the switch off they are named 294 times. Seen on the screen:

| Place | How I reached it | Reads |
|---|---|---|
| Student's closed lesson, the "Trying it again" sentence | Grades, See results | "... not this grade." |
| Student's Grades, missing work | Grades, with a count of 3 put in by me | "3 missing — not counted in this grade" |
| Case review: the note and the empty line, on Summary, Conduct and Print | Students, a student, Open case review | without the Discipline Tracker |
| "Repair with AI" | a lesson imported with a broken question | "Build a request for an outside AI to repair this question." |
| Grade Export's review | one lesson ticked, Review export | no overwrite row; the ZIP downloads |

**By test only, not seen by me:** the closed lesson's other sentence ("Opening it again"); "Topic name is missing."; the case review's source label; and the guide "Build a new lesson". No screen on this line opens the guides yet, so the lane's row "Teacher help" describes a list nobody can see today.

**The words against HT1 and HT2, as recorded.** Every sentence added is an old one with the missing tool cut out, or the owner's own example word for word ("3 missing — not counted in this grade"). None says anything the two answers do not cover. The Grade Export row is left out, which HT1 allows. **No new question for the owner.**

**Nothing the old 05 to 07 did is now done nowhere.** I took the 142 places of the old list one by one against this tree. Each is done by the launch line or by this patch. Where the words differ, they are the eight pairs already on the lanes lead's board, ruled for the launch line.

**Breaks of my own:** 14 in the lines it adds, all red. **Near tests:** 1,795 of 1,795 in 151 files, none skipped. No existing test is touched.

**Ledger:** 0 in one step from `9c9f13f819e7`, and still 0 with trial files 09 to 17 on top, which all apply. Counted from the trial's own tip it fails (3 records with no box, 3 gone), because its records are written for the whole line. That is how this line keeps them; do not "mend" it.

**Not a fault of this patch, and old 06 left it too:** the ZIP's `MANIFEST.txt` still says "Gradebook “Overwrite existing grades?”: YES" in a district without TEAMS, where the screen no longer asks it (`src/platform/gradeTransfer/gradeTransferModel.js:478`). Worth a small patch before the switch is turned on.

**The lane's:** ten browser jobs, running. **Not run by me:** the whole unit suite (the lane reports 25,591 of 25,593 pass, 0 fail, 2 skipped for want of an emulator), all of `tests/tools`, the browser jobs, a real sign-in.

### Track 4 on the launch line: trial file 09 is right. CONFIRMED

**Covers:** trial files 09 (`4d5e3fcdbd29`) and 10 (`170011244541`) on `claude/lane-after-release-set` at `ef6131163379`, with 01 to 08 under them: tree `263e633b3111`. Both settings stand in the one `rolldownOptions`. Built: **133,888 / 629,883 / 759,225, the lane's figures exactly**, inside the 134,200 mark. My 134,271 had row 55 under it, which this trial does not hold. Without the join three tests go red, without the goals setting two. File 10 is audit four's to read; I only ran it. Not run: the whole suite on the trial.

## 30 December 2026, 08:21 UTC: row 55, the first-hour fifteen on the release line: CONFIRMED, TAKE

**Covers:** `slice-patches/row-55-on-6d31bab2/`, `claude/lane-review-teacher-first-hour` at `0fa315f31`, fifteen files in name order, all as `SHA256SUMS` says, on `6d31bab280fc` (tree `a5b906d7033a`). End tree **`ed8a2649e983`, the lane's.** Ledger 0 in one step.

**Seven are files I took, byte for byte:** 02, 03, 04, 05, 08, 12, 15. **Three moved in ledger records only:** 01 `c01237572d03`, 06 `d7c350a2a125`, 10 `38e36aeff226`.

**Five re-cut in code, read again. Each CONFIRMED.** I compared every added and removed line with the cut I took:

| File | sha256 | What differs |
|---|---|---|
| 07 `password-reset-no-connection` | `76fcc439c923` | the import line, which now also brings the base's `isPinRequired` |
| 09 `sign-in-storage-refused` | `70837128e33a` | no line of code or test; the place only |
| 11 `bell-times-not-in-use` | `5759e347f924` | no line of the app; its test's stand-in follows the district's own save, and still refuses |
| 13 `administrator-words-three-sentences` | `6a0317fdd1bb` | one line fewer: the button, which the base now does itself |
| 14 `student-record-opens-on-lessons` | `209c73e80028` | no line; the place only |

The older cuts of 07 and 09 carried notes that said "waits for the owner"; they are not in these. The lane's list names the owner's yes for each of the fifteen; I have not looked each one up. No sentence a person reads differs from the cuts I took.

**Because the sign-in screen is new on this base** (set-up codes), I drove it at 1366 by 768. With all storage refused, or `localStorage` alone, the page says the sign-in is not kept and offers no choice; with `sessionStorage` alone refused, or nothing, the choice is there. A teacher signs in by password in all four. "Reset password" says "No connection" only when there is none, and the one same sentence for a known and an unknown address. The student's full record opens on "Latest lessons" in both teacher views. Journey N and the colleague's class journeys pass; with the base's button given back to everyone, journey N goes red, so it does guard that line.

**Built, not only served:** 09 must act before the app reads storage. In the built site it does, and it still does with track 4's joined files put on top.

**Tests:** 11,128 of 11,128 near tests in 968 files, none skipped. First load by my measure: 138,273 / 663,035 / 789,202 before, 137,529 / 662,253 / 788,481 after: 744, 782 and 721 bytes less. The lane says 760, 785 and 725; both are less.

**The lane's:** the whole unit suite, running. **Not run by me:** that, `tests/tools` beyond the near ones, the emulator suites, CI's other browser jobs, a real sign-in.

**For whoever places track 4's `01b` on this line:** it does not apply here. `vite.config.js` now has a `rolldownOptions` of its own, for the goals files. A second `rolldownOptions` beside it would silently undo one of the two. They must be one: `rolldownOptions: { output: { codeSplitting: firstLoad.codeSplitting }, treeshake: … }`. I built it so, and the site opens.

## 30 December 2026, 05:48 UTC: track 4, patches 02, 03 and 02w: nothing more owed

`claude/track-lightweight` at `7ea4e1e64`, base `c7d76ab2144f`. The files are the bytes I took in the entries below: `02` `2368440f5650`, `03` `eb2c59e98655`, `02w` `c2d626d6b960`, on `01c` `4dcbc1ef23ad` and `01b` `5068f4ac7e55`. **Each TAKE stands.**

The runs I named as the lane's are reported by it, not run by me. The whole unit suite, with 0 fail and 2 skipped each time: 25,337 tests on `0506440c165d` (02), 25,339 on `1e8ef2215cbe` (03), 25,339 on `7b1d801d2671` (02w on both). On each, `tests/tools` 2,165 of 2,165, lint, the Firebase build and the first-load budget exit 0. GitHub itself has not run the new job.

## 30 December 2026, 04:49 UTC: track 3, step 2, four small ones on the Library and Assignments: 01 and 03 CONFIRMED, 02 TAKE once the owner says yes, 04 TAKE

**Covers:** `slice-patches/track-sleek-look-step-2/`, `claude/lane-polish-fixes-assignments-library` at `d88a7b1a09`. I built the ground from the base `c7d76ab2144f`: track 2's 01 to 07 (`963fba04c65b`), then 0001 to 0103 of `track-sleek-look/`, which gives the lane's `2d06479e6cf5`. Every tree below is the lane's. Ledger from the base in one step 0 after each.

| File | sha256 | Tree | Word |
|---|---|---|---|
| `01-LIBRARY-OPENS-ITS-LESSON` | `09f7502387e7207f458e63c10d8d59dde041d5f8a766a6b680dfa4ce3b4ae053` | `1e6170b18aa5` | **CONFIRMED** |
| `02-MOVE-TO-FOLDER-SAYS-IF-IT-FAILED` | `fd48af3b816f1f11847013ce86c45446e207c335d47007ecfb5ada29f0dd4dcc` | `5f4bb540c558` | **CONFIRMED; TAKE once the owner says yes** |
| `03-PLANE-SPACE-NAMED-IN-CASE-REVIEW` | `5082ee7fe7cb3b29c876351dd36edb2fcea35f6ce2d6696e2e961f0c4234ae69` | `e06f76b83a45` | **CONFIRMED** |
| `04-LIBRARY-FOLDER-SAID` | `cf2b11dbcb7ee2c5d0147c05ca3c004b3cc1f30948c619892ccb5d4d8cb5ae5a` | `dabaf7734011` | **TAKE** |

- **01, 02, 03** against `c4ead43708ed`, `03ecb6c8906e` and `14d4b1a5e563`, which I took: no line of code or test differs. In 01 two lines of its note now give the owner's yes (O49) in place of "HELD". Track 2's two lines at the top of `assignmentsTabView.jsx` stand as they were. The rest is ledger records, and where a record was joined both reasons are kept.
- **04 is right, and so is the word it uses.** The chosen folder is marked "current", not "pressed". I would do the same: a second press of a chosen folder does not turn it off, which I tried, while the filters above it do turn off. One entry is marked at a time.
- **Driven at 1366 by 768 on the end tree, both teacher views.** By keyboard: "Uncategorized" chosen, the mark moves to it and the keyboard stays on it; a lesson pressed in the Library opens Assignments with the keyboard on that lesson, in sight. A move that is refused says so with the box still open; a move that is saved shows the new folder. No page error of the page's own.
- **Tests:** 259 of 259 near tests in 30 files, none skipped. Four breaks of mine in 04, each red.
- **First load, measured by me:** 138,273 / 662,938 / 787,230 before, 138,273 / 662,939 / 787,232 after the four: 0, 1 and 2 bytes more. 04 adds none.

**For the owner:** the sentence of 02, as asked before: "When a lesson cannot be moved to a folder, may the app say 'The lesson was not moved. Something went wrong on our side. Try again in a moment.'? Today it says nothing." And, by the rule on additions: "May student Home be 1 byte and teacher Home 2 bytes heavier for these?" The line under them is lighter than the base by 102 and 1,975.

**Not run by me:** the whole suite and `tests/tools`, which the lane reports green on the full end `9a1be2058fc0`; the browser jobs, which it is running; the server files after these; a screen reader itself.

## 30 December 2026, 03:27 UTC: track 4, the CI job that opens joined files, cut again: TAKE

**Covers:** `02w-ci-opens-joined-files-WORKFLOW-for-INTEGRATOR.patch`, `claude/track-lightweight` at `deee4bad2`, sha256 `c2d626d6b960e22635c2e30a84c7365f8ee035c01a7e9ef8b4620b8b9bdec11a`, base `c7d76ab2144f`. On patch 02: `e1a57bea4b46`. On 02 and 03: `7b1d801d2671`. Both trees are the lane's. Ledger 0. It takes the place of `992bb75e969d`: do not use that one.

- **My change is in:** each of the three files now starts the workflow on a pull request, and a page of notes does not.
- **A fault I missed in the cut before, found by the lane.** That cut turned three tests red in `districtIdJourneyPictures.test.mjs`, which holds the journeys of the job the steps were added to. I had run the CI plan and workflow tests, and not every test that reads a workflow. I have now seen the three go red on that cut. The lane left the test alone and gave the steps a job of their own, `joined-first-load`, which is the better place: it needs no dev server and has its own time.
- **The commands are those I ran for the entry below,** where both drivers passed and the student's went red with a joined file taken away. I did not run them again.
- **Tests:** 803 of 803 in every platform and tools test that reads a workflow or the CI plan (72 files), with the first-load tests, none skipped.

**Still to come, the lane's:** the whole unit suite on 02, 03 and this one. **Not run by anybody yet:** the job on GitHub itself. The workflow and `ciAreas.mjs` are the integrator's to place.

## 30 December 2026, 03:08 UTC: track 4, a CI job that opens joined files: TAKE WITH CHANGES; no module waits as it loads: TAKE

**Covers:** `claude/track-lightweight` at `d7c87a43bc`, each on patch 02 (tree `0506440c165d`), base `c7d76ab2144f`. Every tree is the lane's. Ledger 0 for each.

| File | sha256 | My tree | Word |
|---|---|---|---|
| `02w-ci-opens-joined-files-WORKFLOW-for-INTEGRATOR` | `992bb75e969d03eea05659cb596d756f4ba6df45879fda3367880478cdfc09cb` | `35d6fc8fa017` | **TAKE WITH CHANGES** |
| `03-no-top-level-await-TESTS-ONLY` | `eb2c59e98655aebe1bcb2ff2633b79a50ffdf4e4f6f2da702d305f3ffe160eeb` | `1e8ef2215cbe` | **TAKE** |

`02w` also applies after `03`; that tree is `1cc61b37e7ea`.

**02w. The steps do what they say.** I ran the three as they are written, on a local build behind the network block: the build holds nine joined files, and both drivers pass, teacher and student. With one joined file taken away the student's driver goes red. Port 5303 is used by nothing else in the workflows.

**The change: CI does not start this workflow when the join itself changes.** On a pull request the plan in `scripts/lib/ciAreas.mjs` picks workflows by the files changed. I asked it: for `scripts/lib/firstLoadChunks.mjs` alone, `student-teacher-journeys` is not picked, so the new steps would not run for the very change they guard. They would run only after the merge, on `main`. The same holds for `scripts/serve-static-spa.mjs`, which serves the build. In `scripts/lib/ciAreas.mjs:464`, in the list `'student-teacher-journeys'`, add:

```js
    'scripts/lib/firstLoadChunks.mjs',
    'scripts/lib/modulePreload.mjs',
    'scripts/serve-static-spa.mjs',
```

I tried it: the plan then picks the workflow for each of the three and still not for a page of notes, and 414 of 414 CI plan and workflow tests pass. It belongs in `02w`, for the integrator to place. A change to `vite.config.js` alone still does not start it, and need not: this harness has its own build settings, and a platform test holds the two alike.

**03.** Three breaks of mine, in `src/` twice and in `functions/shared/`, each red, one of them inside a longer expression; an `await` inside a function stays green. 670 of 670 with the first-load, CI and workflow tests beside it, none skipped. It does not read packages, and says so.

**Not run by me:** the workflow on GitHub itself, and the whole unit suite. The lane's suites on `0506440c165d` and `1e8ef2215cbe` are still to come; it reports `student-runtime-4` passing on the first.

## 30 December 2026, 02:39 UTC: track 4, patch 02, the browser harnesses built as production join files too: TAKE (tests only)

**Covers:** `02-harness-builds-join-TESTS-ONLY.patch`, `claude/track-lightweight` at `05f2841ec`, sha256 `2368440f565006feaa95474f35b1d01e36bff19e5d66f2e01ee0d8c3810df528`, on base `c7d76ab2144f` with `01c` and `01b` (tree `d311dd4e0283`). My tree is the lane's, `0506440c165d`. Ledger 0. No app file and no `vite.config.js`, so the first load does not move.

This is my own suggestion, and the lane is right to do it a little differently.

- **`start` is left split in the teacher harness, rightly.** I built it all joined and opened it: a page that asks for a lesson (`?questions=runtime`, `?questions=staar`) stays blank, with no error. With the patch as sent, five pages open, teacher and student, with the same words as before.
- **The app cannot meet that wait today.** It takes a module that waits while it loads. I read every file by parser: none in `src/` (1,817) or `functions/shared/` (628), and none in the built app, packages included, in today's form, the middle form or the full join. **Patch 01's TAKE stands.**
- **The math fonts page,** the one CI job that uses the other harness, builds byte for byte the same in 61 files.
- **The test** now asks all three build settings. Four breaks of mine, each red. 17 of 17 with the preload test, none skipped.

**What the lane says and I confirm:** no CI job opens joined files even with this patch. The settings are now true, and drivers run by hand see what is shipped. A job that does it is a workflow change, the integrator's.

**One thing I would add, not a condition:** a short test that no file in `src/` or `functions/shared/` waits as it loads (a top-level `await`). Should one ever be added, joined files could leave a page blank without an error, and neither the build nor its guard would say so.

**The lane's, still running:** `student-runtime-4` and the whole unit suite on this tree. **Not run by me:** those, and the lane's drivers by hand.

## 30 December 2026, 01:37 UTC: track 4, patch 01, the middle form: CONFIRMED, TAKE

**Covers:** `01c` `4dcbc1ef23adbb53c3581ac8521aab746b465424d072de859e8f9d9ef73444b2`, then `01b` `5068f4ac7e555c0d4eb094891db1351c684d825669a99860da45a433c5fd7804`, `claude/track-lightweight` at `065988de0`, base `c7d76ab2144f`, tree `d311dd4e0283`. The files are the bytes I took in the entry below.

The owner chose the middle form (LW1; the lanes lead's board, 29 December). `01a`, the full join, is not chosen: do not apply it.

**What was owed is reported by the lane, not run by me,** on this tree: the whole unit suite, 25,337 tests, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165; lint, the Firebase build and the first-load budget exit 0; three CI browser jobs pass. A fourth, `real-rules-browser`, passes on `0576ce9994b3`, which is this tree with a cure in tests only; I have not read that cure. Nothing more is owed by the track.

Landing is the integrator's, and a merge or a release is asked of the owner by number. The two browser-test build settings named below still do not join files.

## 29 December 2026, 23:53 UTC: track 4, patch 01, the first load joined: TAKE, either form, once the owner chooses

**Covers:** `claude/track-lightweight` at `cfa1e3e7cde8`, folder `slice-patches/track-lightweight/`, on base `c7d76ab2144f` (tree `eb25ffd68496`). Both trees are the lane's.

| Form | Files | sha256 | My tree |
|---|---|---|---|
| **Middle** | `01c`, then `01b` | `4dcbc1ef23adbb53c3581ac8521aab746b465424d072de859e8f9d9ef73444b2` | `d311dd4e0283` |
| **Full join** | `01a`, then `01b` | `7c8295effb6c2ff130371cb997b18ba229ea71b949c64f94f619805bebbcb821` | `f636ee6343ee` |
| `01b`, `vite.config.js` alone, the same for both | | `5068f4ac7e555c0d4eb094891db1351c684d825669a99860da45a433c5fd7804` | |

Never `01a` and `01c` together, and neither without `01b`. Ledger 0. Nothing under `src/` or `functions/` changes; there is no switch, and no screen changes.

**The three numbers, measured by me with `measure.mjs`, gzip bytes**

| | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| Base | 138,273 | 663,040 | 789,205 |
| Middle | 133,888 (-4,385) | 629,887 (-33,153) | 759,119 (-30,086) |
| Full join | 132,181 (-6,092) | 604,793 (-58,247) | 733,825 (-55,380) |

The budget's marks move down on all three, in either form, and none up; the allowance is as it was. Sign-in is under its old mark of 134,803 again.

**One fault, found by me and cured.** The first cut said that naming a module in `NAMED_BUT_NOT_USED` is always safe. It is not. With `src/firebase.js` named, the build passed, its tests and the budget passed, sign-in opened, and then the app failed to load in the browser: two built files imported each other. The four names in the patch are safe today. The re-cut stops such a build and says why, with two new tests; I tried it with that name and the build now stops. Both forms still build byte for byte what I had tested.

**What I checked, from my own builds and not from the lane's note**

- **The same code arrives.** The same modules load at sign-in, student Home, the teacher's workspace and the teacher's Home: none more, none fewer.
- **Nobody downloads for somebody else.** No screen a student can reach pulls a teacher's file. Of 196 pieces loaded later, none is more than 100 bytes heavier once its own Home is there. Sign-in can ask for only two things: the app and the crash reporter.
- **Order.** No built files import each other, and no module runs before one it imports. Of the modules that act as they load, two change places, and both touch only themselves.
- **Style sheets** are linked in the same order for all 196 later screens, for a student and for a teacher.
- **What a person sees.** I built the made-up school three times, today's way and both forms, and walked 62 screens at 1366 by 768: both teacher views, a lesson's review, a student. Every word, title and label, and the place, size, colour, font and spacing of every visible part, are the same. A second walk of today's build gave the same marks, so the compare is steady. No page error.
- **Arriving on a slow line** (1.6 Mbit/s, 150 ms, processor slowed four times): the same steps in the same order in all three builds, and no jump recorded in any.
- **Tests:** 467 of 467 in the first-load, build and CI files, none skipped, on the first cut; 254 of 254 first-load tests on the re-cut. Eleven breaks of mine in the plan's rules, each red.

**For the owner to choose (LW1).** Both make a first visit lighter; they differ for a student who comes back after a release. I rebuilt three releases both ways, and the middle form's figures are the lane's: less than today after two, 143 KB more after one. **The cause of that one is proved:** the release used one more item of a package elsewhere, so the packages' file was written anew with the same code in it, and the second packages' file followed because it names the first. It can happen again. **I would take the middle form too.** In plain words: "May the site come in fewer, joined files? A student's first visit downloads 33 KB less, a teacher's 30 KB. After most releases a returning student also downloads less than now; after a few, up to about 145 KB more, once. The first release with it is close to a full download for everybody, once."

**To know, not a condition.** `tests/browser/harnessProduction.config.mjs` and `teacherWorkflow/vite.production.config.mjs` say they build as `vite.config.js` does. With this they no longer do, so no CI browser job opens files joined this way. Two lines in each would put that right.

**The lane's, before READY:** the whole unit suite, `tests/tools`, lint and the Firebase build on the two new trees; they passed on the cut before, which builds the same files.

**Not run by me:** those; the real app signed in on the emulators, the secure Test, and the timed loads over HTTP/2, which are the lane's; Google sign-in; the full join's cost after a release.

## 29 December 2026, 21:15 UTC: hiding the tools a district has switched off, and Grade Export, on the first-day track's line: CONFIRMED, TAKE

**Covers:** files 05, 06 and 07 of `slice-patches/track-first-day/`, `claude/lane-new-teacher-first-day` at `bb1058190` (the same files are on `claude/lane-hide-switched-off-tools`), on base `c7d76ab2144f` (tree `eb25ffd68496`) with the line's 01 to 04 under them, tree `66d50f0251ca`. I built it all from the base; every tree is the line's.

| File | sha256 | Tree |
|---|---|---|
| 05 `HIDE-SWITCHED-OFF-TOOLS` | `4f308a4ead17017d74c85c0330255db527c7d388b7f4d7445fb5c4efcd2ceb26` | `6210841c8c23` |
| 06 `HIDE-VITE-SWITCH-LINE`, with 05 or not at all | `bd3438128c453a80149d439d6663202a4bbf4dc58a9d210ae960f70b95c0fe3a` | `995d7c32b6b3` |
| 07 `GRADE-EXPORT-WITHOUT-THE-SYNC` | `80779c26d5b6595690fef70668efd3c692bff4265d60a762d30592a3bf957cf2` | `963fba04c65b` |

**Both TAKEs carry over, and the owner's yes is given:** the lanes lead's board records it at 20:59 UTC, as HT1 and HT2. It is a yes to the words and to building, not to a merge, a release or turning the switch on.

Against the cuts I took, no line of code or test differs but two imports from one file written as one, and a row in the switches' table.

- **Switch off:** my build is that of the tree under it in all 829 files. First load 138,273 / 663,040 / 789,254 before and after these three.
- **Ledger** 0, from the tree under it and from the base in one step.
- **On this line one step earlier** (tree `52129c8e3dc3`; since then only file 04 and two tests under these moved): 7,561 of 7,561 near tests in 711 files, none skipped; and the walk of 62 screens at 1366 by 768 again: today's district the same in every word, title and label with the switch on, and another district names none of the four tools anywhere, Grade Export included. On this very tree, 724 of 724 in the tests of these files, of the district gates and of the ledger.

**Still true before the switch is turned on:** it takes every district but the current one as having none of these tools; and the list inside the downloaded ZIP still asks about overwriting. **The lane's and the line's, before READY:** the whole unit suite and CI's browser jobs on the line's end. Files 01 to 04 are not mine and are not read here.

## 29 December 2026, 19:11 UTC: Grade Export in a district without the gradebook sync (Q684, piece 3, its own patch): TAKE once the owner says yes

**Covers:** `GRADE-EXPORT-WITHOUT-THE-SYNC`, `claude/lane-hide-switched-off-tools` at `98a5be615`, folder `slice-patches/hide-switched-off-tools/grade-export/`, sha256 `c6c933b3ef38b7366e32038a57b90cc0869f4f035c270806b143f527082b2041`. It stands on base `9c9f13f819e7` with the fourth cut below, `STUDENT-ID-KEEPS-WHAT-WAS-TYPED` `469040f67cf8` and `0060` of the fourth set `6174b6e12220`. I built that stack myself. `0060` meets the district-ID patch in one ledger record file; I joined it by hand, both kept, and my tree under this patch is the lane's, `507af9e261c9`. After it: `2c80ee6690e2`, the lane's. Ledger 0 from the tree under it and from the base in one step. Off as shipped.

- **Switch off:** my build is that of the tree under it in all 829 files.
- **Switch on, today's district,** driven at 1366 by 768 in both teacher views: Grade Export, the review before a download, the download itself and the screen after it. Every word, title and label is the same as with it off, digits aside.
- **Switch on, a made-up other district,** the same drive: no TEAMS and no "Overwrite existing grades?" anywhere on the screen. The export still downloads, with as many files in it. This closes the gap I named in the entry below.
- **The one expectation changed,** `const` to `let` in `gradeExportDistrict.test.mjs:95`, follows the line this patch changes. Nothing is loosened.
- **Tests:** 287 of 287 near tests in 24 files, none skipped. Six breaks of mine, each red.

**For the owner,** another district only, beside the question below: "In a district without TEAMS, may Grade Export say 'your gradebook' or 'Gradebook' where it says TEAMS, and leave out the automatic sync?" Two sentences read oddly there with the bare word: "Mark it uploaded after it is in Gradebook" and "Gradebook files use each student's district ID". They were written before this lane; "in your gradebook" and "These files" would read better. Not a condition.

**For the lanes lead, not this patch's fault:** the list inside the downloaded ZIP still says 'Gradebook "Overwrite existing grades?": YES', and the files are laid out as today's district imports them. The lane says so too. It changes what is in a file, so it needs its own decision before another district exports.

**The lane's, before READY:** the whole unit suite and CI's browser jobs. **Not run by me:** those, the emulator suites, a phone, and a corrected district ID on the screen (its test holds the words).

## 29 December 2026, 19:00 UTC: hiding the tools a district has switched off (Q684, piece 3), fourth cut: TAKE once the owner says yes

**Covers:** `claude/lane-hide-switched-off-tools` at `9e48ea421`, folder `slice-patches/hide-switched-off-tools/`, on base `9c9f13f819e7` (tree `3e6118ccb1e2`). Both trees are the lane's.

| File | sha256 | My tree |
|---|---|---|
| `1-HIDE-SWITCHED-OFF-TOOLS` | `8077195fe606a1ca69b2fae3c687d607d9032396762e59c1c98ecbfa37e17a95` | `519026985ea1` |
| `2-VITE-SWITCH-LINE`, on it, the two together | `a9da8b0441a9c13137b81d9db96eae5e17b32a86d67ccc78b81c5b0376baf9b1` | `ec8cabcfb650` |

Ledger 0 in one step from the base. No server file and no rules touched; no callable, trigger, server write or list of a whole role added. Off as shipped.

**The four faults of the entry below are cured.** The two tests pass again and neither was edited. `disciplineTrackerScreen.test.mjs` holds the exact condition. The two missed places are in, and four more sentences the lane found in the same review. Every place in `src/` that asks is now held word for word on both sides, in a list of 133 entries read by a parser.

**What I ran on this cut**

- **Switch off:** my own build is the base's in all 829 files, by content with names held still. The first load is therefore the same.
- **Switch on, today's district:** 62 screens at 1366 by 768, both teacher views, a lesson's review and a student. Every word, title and label is the same as with it off, digits aside.
- **Switch on, a made-up other district:** none of the four tools is named but in Grade Export; the two tools' addresses open Home; no page error.
- **Tests:** 7,284 of 7,284 near tests in 690 files, none skipped. Eighteen breaks of mine: seventeen go red, the nine that passed before among them. The one that does not: a button's name past the first 220 characters of a long drawn block ("Request Google Classroom sync"). The lane says so itself. Not a condition; keeping a short digest of the whole block would close it.

**Two things stand before this switch is ever turned on,** as in the entry below: it takes every district but the current one as having none of these tools, and does not read the district's own setting; and Grade Export still offers TEAMS there.

**For the owner,** another district only: "Where a district does not have Google Classroom, TEAMS, the Discipline Tracker or the AI lesson build, may MathMaster leave them out and shorten the sentences that name them? For example, a student would read '3 missing — not counted in this grade' in place of '3 missing — your Classroom grade may be lower'. Your district's screens stay as they are."

**The lane's, before READY:** the whole unit suite, CI's browser jobs, and two people of different districts signing in one after the other on one page.

**Not run by me:** those three, the emulator suites, the administrator's screens, a phone. Seen on no screen by me: the places only a held Recovery, a technical hold, a retest release or a repair opens; the test holds their words.

## 29 December 2026, 18:34 UTC: hiding the tools a district has switched off (Q684, piece 3), second cut: NOT YET

**Covers:** `claude/lane-hide-switched-off-tools` at `cf7e1bc00`, folder `slice-patches/hide-switched-off-tools/`, on base `9c9f13f819e7` (tree `3e6118ccb1e2`). Every tree is the lane's.

| File | sha256 | My tree |
|---|---|---|
| `1-HIDE-SWITCHED-OFF-TOOLS` | `65a728e3b68b5a1ea4155193daab6fcd113dc7f75562edef816de5d3f91afa63` | `0bfbdbe99af8` |
| `2-VITE-SWITCH-LINE`, on it | `a9da8b0441a9c13137b81d9db96eae5e17b32a86d67ccc78b81c5b0376baf9b1` | `c1dec5b5116a` |

Ledger 0 in one step from the base. No server file and no rules touched.

**What holds**

- **With the switch off, the built site is the base's:** my own two builds, 829 files, the same by content with file names held still. So the first load is the same.
- **With the switch on, the current district's screens are the same.** I drove 62 screens at 1366 by 768 on local builds: 22 tabs in each teacher view with every folded part open, a lesson's menu, Create and Assign, all four steps of a lesson's review, and six screens of a student. I compared every word with the switch off and on: the text, and also titles, labels and box hints. None differs, digits aside.
- **For a person of another, made-up district** none of the four tools is named on those screens but in Grade Export, and the addresses of the two tools' screens open Home. No page error.
- What the person's district is comes with the sign-in, before any screen is drawn, so nothing flashes and there is no read to fail. A sign-in with no district is treated as today.

**The faults**

1. **Two tests that pass on the base fail:** `studentResultUpNext.test.mjs:155` (the "not replayed" words now stand twice in `StudentAssignmentResult.jsx`, and it asks for one) and `switchLedger.test.mjs:131` (the new switch has no row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`). The other 7,274 near tests pass, none skipped.
2. **There is not a test per place, and that was the order.** The eleven models are asked properly. The screens are held only by a test that looks for the question near the words. Nine breaks of mine in the screens leave it green, and the edited tests with it: the student page's TEAMS line always drawn, and gone for today's teachers; the pass words not shortened in the student's dialog and in the lesson review; "Request Google Classroom sync" gone for today's teachers; the weekly Path line gone for today's students; the technical hold's sentence altered for today's teachers, and naming Classroom for the others; the Test Cycle's sentence naming Classroom for the others. Five breaks in the models and the module all go red.
3. **Two places are missed** in `LessonPreflightModal.jsx`, found by reading: the title of "Repair with AI" on a blocked question (:2587) names MathMaster AI where it is off, and after pasted notes are taken in (:1363) a line says "Google Classroom publishing details are ready".
4. **`disciplineTrackerScreen.test.mjs` is looser than it was.** It must hold the exact condition.

**The first cut, `ccd9fd1e6114`, was NOT YET for a graver fault,** which the lane and I each found: with the switch off, a title in the gradebook showed program code to today's teachers. It is cured, and a new test refuses it in every file. A compare of page text had passed over it; the compare of built files did not.

**To be known before this switch is ever turned on**

- **It does not read the district's own setting.** It takes every district but the current one as having none of these tools. That is right while no other district has one. The day another district has one of them on, its people would not see it until the browser can learn a district's own switches, which is server work for the lanes lead's board.
- **Grade Export is left out.** A person of another district is still offered "Automatic TEAMS sync" there, and every class says "Not linked to TEAMS". The piece is not whole until that is done.

**For the owner, once the faults are cured** (another district only; today's district reads what it reads now): "Where a district does not have Google Classroom, TEAMS, the Discipline Tracker or the AI lesson build, may MathMaster leave them out and shorten the sentences that name them? For example, a student would read '3 missing — not counted in this grade' in place of '3 missing — your Classroom grade may be lower'."

**Not run by me:** the whole unit suite (the lane's is running), the emulator suites, CI's browser jobs, two people signing in one after the other on one page, the administrator's screens, a phone. Seen on no screen by me: the places only a held Recovery, a technical hold, a retest release or a repair opens.

## 28 December 2026, 02:09 UTC: the first-hour fifteen on the fourth set at main `e621c17f0d0d`: CONFIRMED, two of them read again

**Covers:** `claude/lane-review-teacher-first-hour` at `6b5af5981`, the fifteen files of `FIFTEEN-AFTER-THE-FOURTH-SET.sha256` in its order, on the fourth set's end tree `f80367512598`, which I built. End tree **`04f5d47c575c`, the lane's.** All fifteen checksums match the list. Ledger 0 in one step, from the set and from main. Thirteen files are the bytes I took.

**1. `sign-in-no-library-text-after-q591`, sha256 `794615e9dd59f131d556dae6053cf8d409a57c17a0637b2cf8adabccac36c49f`, tree alone `9a20065267f3`: TAKE.** Read as a change. Main now holds the owner's sign-in words of Q591, for a failure where the sign-in library gives only its code. This patch widens that to every message the library writes, and keeps the owner's sentence. So one thing a person reads differs from the form I took: a library failure with no sentence of its own says "Sign-in did not work. Try again. If it keeps happening, tell your teacher." (Q591) where it said "Something went wrong. Try again." (Q347). Both are the owner's words, and the newer one wins, which is right. The older one stays for errors that are not the library's.

- **Could it hide a sentence the app wrote itself?** Anything with no server code now gets the plain sentence. I looked in every file that calls it, and in every file those bring in, for errors thrown with a sentence for people: there is none in reach. What the server writes is still shown as written.
- **The lane changed two expectations of its own test,** to Q591's sentence and to main's log line. Both follow main; nothing is loosened: the log is now asked for on every code, where before it was asked for on some.
- **Breaks of mine, each red:** the empty-password sentence out, the wide match narrowed to "Error", the library's message let through as the server's, the raw message shown at the end, the web-filter rule out.

**2. `sign-in-numeric-error-code-after-q591`, sha256 `228c2edcfe103c665d0bb271ab01d59f4d0bad8629e25b36ff1427b8f93237a6`: CONFIRMED.** The same lines on the new file. Red without its line.

The two notes files the older forms carried are not in the new ones. Nothing needs them, but the first held one fact worth keeping on the lane's page: if password rules are ever enforced at sign-in, the library's text naming the missing rule is no longer shown.

**Near tests, all fifteen together:** 11,050 of 11,051 in 970 files, none skipped. The one red is `gradeExportReasonWords.test.mjs`, red on the fourth set by itself.

**Not run by me on this base:** any browser job, first load (the lane says it is smaller; not checked), `tests/tools` beyond the near ones, CI's plain checks.

## 28 December 2026, 01:59 UTC: the Chromebook lane's own numbers and bell words on main `e621c17f0d0d`: CONFIRMED

**Covers:** `claude/lane-review-student-chromebook-day` at `9335530397`, `slice-patches/on-e621c17f/`. Every tree is the lane's.

| File | sha256 | Tree on main | Tree on the fourth set `f80367512598` |
|---|---|---|---|
| `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` | `b398cd51a4dc90d83627ad9f0bd0cf616c3b43ee5872a800ff6fe80bdbc59e6f` | `1b57d754512e` | `8d857d4b62cb` |
| `BELL-OFFLINE-ANSWER-WORDS` | `3876b517a83b621cc3e39d16c1a260f82c1520b959d89eab5ab20f4bc3de2620` | `cdd192e7bd73` | `8ad997a7571e` |

**Both CONFIRMED.** Against `f12bf472ee1d` and `1a18cadb26e9`, ledger records only. Ledger 0 in one step from main on all four trees. The bell words still wait for the owner.

**Own numbers beside main's newer rule for the same thing:** they do not work against each other, and this one is still needed. The rule: a question built again unchanged keeps the answer typed into it, and a new problem starts clean. Read, not driven on this base.

**Near tests:** own numbers 3,158 of 3,158 on the fourth set; bell words 3,164 of 3,164 on main; none skipped.

**Not run by me on this base:** `ownNumbersKeepAnswer.mjs` and every other browser job, `tests/tools` beyond the near ones, CI's plain checks. The lane's own check should be run again when its row is named.

## 28 December 2026, 01:42 UTC: the evidence lane's two on the fourth set at main `e621c17f0d0d`: CONFIRMED

**Covers:** `claude/lane-demo-evidence-screens` at `ccb3224184`, on the fourth set's end tree `f80367512598`, which I built. Every tree is the lane's.

| File | sha256 | On | Tree |
|---|---|---|---|
| `TEKS-FILES-TEXT-COLUMNS` | `28c4a6f51ebe`, unchanged | the set | `c77c02903e64` |
| `CASE-REVIEW-FOUND-AND-SAID-ONCE` | `1c0809ab45f46e7e0f37e4af24a7dc079471691a0c986034b766695f2a9466a7` | the set, alone | `85666ca13207` |
| `SET-2-OWNER-GATED-AFTER-ROW-18`, 23 commits | `68efcdc676daf3dbc9e0ee353022a8eda37b74e0a1a07c876ed4a3494ec06d7d` | the text columns | `d6c0fcc2c783` |

**Both CONFIRMED.** Against `5b84528a594c` and `685b2d439e78`, no product, test or note line differs; ledger records only. Ledger 0 for each from the tree under it. Both still wait for the owner.

**Near tests:** Case review 1,381 of 1,381. SET-2 846 of 847, none skipped. The one red, `gradeExportReasonWords.test.mjs`, is red on the fourth set by itself: I ran it there. Main now puts another reason before "No finalized canonical grade" in `gradeTransferModel.js`, and the set's test looks for the older line letter by letter. It is the set's to mend, not this lane's.

**Not run by me on this base:** any browser job, `tests/tools` beyond the near ones, CI's plain checks.

## 28 December 2026, 01:32 UTC: one hold of Enter, and Reset PIN, on main `e621c17f0d0d`: CONFIRMED

**Covers,** each applied from scratch by me; every tree is the lane's:

| File | sha256 | Tree on main | Tree on the fourth set `f80367512598` |
|---|---|---|---|
| `HELD-ENTER-ONE-SUBMIT`, `claude/lane-review-accessibility` at `acbcf83986`, `slice-patches/on-main-e621c17f/` | `8a03ecc4083eeaa99a1bc21c3337bdfaa2b59dfa37bcd86dc695b1b4b001180d` | `0b78a6f48d1c` | `e56e4b2c3a8c` |
| `reset-pin-looks-off`, row 471, `claude/lane-polish-top-twenty` at `9b49435df` | `e592740dbfb275f4c1c4c99ea9656145202f50c08ba60c9351eea81e52271440` | `263db60293a4` | not built |

**Both CONFIRMED.** Against `917bf5edc868` and `6a3e619d6f07`, no line of code, test or note differs; ledger records only. Ledger 0 on each base. `reset-pin-looks-off` still waits for the owner.

**Held Enter beside main's two new answer repairs,** which changed the same file: this one touches only the press on Submit. Neither reads the other's state.

**Near tests:** held Enter 3,187 of 3,187 on the fourth set, Reset PIN 256 of 256 on main; none skipped.

**Not run by me on this base:** any browser job, `tests/tools` beyond the near ones, CI's plain checks.

## 28 December 2026, 01:13 UTC: the keyboard lane's five on main `e621c17f0d0d`: CONFIRMED

**Covers:** `claude/lane-keyboard-names-new-views` at `c9af5cf32`, base main `e621c17f0d0d` with the 82 files of the fourth set as rejoined there. I built that set: tree `f80367512598`, ledger 0. Every tree below is the lane's. This replaces the entry of 26 December for the base; the reading there still holds.

| Patch | sha256 | Tree | |
|---|---|---|---|
| 1 | `7098ca1ca44061bb624e68171fff16ead0fe3a57f70b1ecaadb0c1962671396f` | `ff12400a018a` | same bytes |
| 2 | `d449ec2fb1c6600627f2d091856cf8c3272a185fff8c387b080d8cc31355f4fa` | `05815fb6391e` | was `a5a14b2c51a6`: three ledger records moved, no code line changed |
| 3 | `e2de1f7093a021f534523bbefcfddc8bd8ed4d73497981d5a0922a7b56f75434` | `f1366f0dc08b` | same bytes |
| 4 | `82a4fdee48bbb35ff17305d450b5ba8a58290885afc2ba763713c6344a8c6cb1` | `c3986c0b17dd` | same bytes |
| 5 | `4eeb704a7174200a46b1f31840e4ff632f8b8c6b0c6575e109c8d06514732ee9` | `cc4b166d53cd` | same bytes |

**All five CONFIRMED.** Ledger 0 for the five in one step, from main and from the set. 1,750 of 1,750 near tests in 169 files, none skipped. The owner's words are owed as before; 5 stays **TAKE once the owner says yes.**

**Not run by me on this base:** any browser job, first load, `tests/tools` beyond the near ones, CI's plain checks.

## 26 December 2026, 23:25 UTC: the keyboard lane's five on the new main: CONFIRMED

**Covers:** `claude/lane-keyboard-names-new-views` at `f09be7bfa`, base main `7205e19b49f0` with the 82 files of the rejoined fourth set (tree `88e52fb3442d`, built by me). Every tree is the lane's.

| Patch | sha256 | Tree | Against the cut I took |
|---|---|---|---|
| 1 `NEW-VIEWS-KEEP-KEYBOARD-PLACE` | `7098ca1ca44061bb624e68171fff16ead0fe3a57f70b1ecaadb0c1962671396f` | `52510407ac24` | smaller, read below |
| 2 `NEW-VIEWS-NAMES-SAY-WHO` | `a5a14b2c51a60a1bb61518e2fa834c80902c61ff466653f8e92e4ad1f8a6b52e` | `55a48bd2aba0` | same bytes |
| 3 `NEW-VIEWS-FIND-HEARD` | `e2de1f7093a021f534523bbefcfddc8bd8ed4d73497981d5a0922a7b56f75434` | `40c53eaa52fa` | same bytes |
| 4 `NEW-TEACHER-VIEW-PAGE-TITLES` | `82a4fdee48bbb35ff17305d450b5ba8a58290885afc2ba763713c6344a8c6cb1` | `ceec424fe02a` | same lines, records moved |
| 5 `NEW-VIEWS-STUDENT-HEARD` | `4eeb704a7174200a46b1f31840e4ff632f8b8c6b0c6575e109c8d06514732ee9` | `71a6644760a9` | same lines, records moved |

**All five CONFIRMED.** The owner's words are owed as before: my earlier entries on 2 and 5 stand, and 5 stays **TAKE once the owner says yes.**

**What moved in patch 1.** Its own "Skip to main content", with the import and the style rule, is gone, because main now draws that link first in the student's frame. I checked that nothing is lost: main hands the link to the frame, draws it before the places, and has its own rule hiding the second one, so a student meets one link, not two. The patch's browser steps still ask for exactly one. What is left is one import and one effect under main's own `drawsTop`, which is the same condition the old line used, so a secure exam still keeps its own keyboard handling. Two breaks of mine each go red: the effect taken out, and its condition turned round.

**Ledger:** 0 for the five in one step, from main and from the set. Patch 4 alone on patch 3 exits 1, as in earlier cuts: it lands with patch 1. **Near tests:** 1,735 of 1,735 in 166 files, none skipped. No server write, callable, list of a whole role, or comparison of districts is added.

**Not run by me on this base:** any browser job, so the one link is read in the code here and not seen on the screen; first load; `tests/tools` beyond the near ones; CI's plain checks.

## 26 December 2026, 23:15 UTC: row 37 and the sample district view on the new main, and one file of records: CONFIRMED

**Covers,** all on `claude/lane-coordinator-reports-design` at `7c820cdf75`, base main `7205e19b49f0` with the 82 files of the rejoined fourth set, whose end tree I built myself: `88e52fb3442d`, ledger 0 from main.

| File | sha256 | My tree, and the lane's |
|---|---|---|
| `EV-1` | `ca06dcfe95cc9a67a6afd90e55d81af599b26e685b446ca8ba3d3093191fe276` | `137d37fd9d4e` |
| `EV-1-VITE`, on it | `4982cfe205d6a689c863de8ee193e21cc807c8d641e237bb46e83f02227ed0b1` | `b19985917a81` |
| `EV-1C`, on both | `b363870270e27c090a24d805a963355a5a4d9a1bdd5d59178230cbd30f45fcee` | `7b9325fac2ad` |
| `CR-1`, alone | `7e5e36b40999e3d02c7964ef2b03d3e79743ea40de848986aad903cce8f5e8b4` | `c38e5c8b01f5` |
| `CR-1-VITE`, on it | `92dbce13d6374cc65471b1d9a94f0f8b9cba5b9f835bb16971e59c4dc633da69` | `831e5d77f548` |
| `ROW-37-RECORDS-JOIN`, new, on `EV-1-VITE` | `21bcd10b5b4ee4a7cd79d24563d3f43262cd30399c97fea5f492477a6a27ceb1` | `b505aaa0dc0b` |

**The five: CONFIRMED.** The bytes are those I took. Ledger 0 for each from the file before it. `EV-1C` still waits for the owner. No server write, callable or list of a whole role is added, and nothing in them compares districts.

**`ROW-37-RECORDS-JOIN`: CONFIRMED, for one case only.** It changes three ledger record files and no code. With `EV-1` in the same pull request as the set, the ledger from main exits 1 (four changes with no box, ten records gone); with this file it exits 0. I read the four joined changes: each holds only the set's own words and `EV-1`'s switched-off lines. They are filed as box a, the stricter of the two, which is right. **Leave it out of a pull request that lands after the set:** there it turns a ledger of 0 into 1.

**Near tests, every one that names a changed file, with the patches' own:** `EV-1` with its two companions 740 of 740, `EV-1C` 166 of 166, `CR-1` with its companion 579 of 579. None skipped.

**Not run by me on this base:** any browser job, the builds compared with the switches off (done on the old base with these same bytes), `tests/tools` beyond the near ones, CI's plain checks. `SECOND-SCHOOL-PAIR-RECORDS-JOIN` is not read; that pair is audit one's.

## 26 December 2026, 20:59 UTC: Move to Folder, the form after the Library's two: CONFIRMED

**Covers:** `MOVE-TO-FOLDER-SAYS-IF-IT-FAILED.AFTER-THE-TWO`, row 277, `claude/lane-polish-fixes-assignments-library`, sha256 `03ecb6c8906e378a457c8d89eb0ed84ecbcb4522a45e12c87bd9bc456b4cd63f`, on `a03ea60b50c3` with `c4ead43708ed` and `14d4b1a5e563` under it. My tree is the lane's, `ce4094b93562`. Ledger 0, and 0 for the three in one step.

Every line is that of `3f2b6d3ede75`; ledger records only. Near tests pass on this tree (166). It takes that file's place there, never beside it. My word in the entry below carries over: **TAKE once the owner says yes.** The lane left the `.catch` out, to add no bytes; it was not a condition.

## 26 December 2026, 20:58 UTC: Move to Folder says if it failed: TAKE once the owner says yes

**Covers:** `MOVE-TO-FOLDER-SAYS-IF-IT-FAILED`, walk row 277, `claude/lane-polish-fixes-assignments-library` at `ad07bdff22`, sha256 `3f2b6d3ede757357f99ecdf0fc82cd6d165fdc12aa58952a8ae48f55c073f8f1`, on the fourth set's end tree `a03ea60b50c3`. My tree is the lane's, `b0b28e444902`. Ledger 0. Both teacher views, no switch.

**The fault is real and cured.** I drove Assignments at 1366 by 768 with the save refused. Before: nothing is said and the folder box just stays. After: "The lesson was not moved. Something went wrong on our side. Try again in a moment.", with the box still open on the teacher's choice, in both teacher views. In the Library, usual view, a lesson dropped on a folder and refused says the same and stays where it was; one that is saved moves and says nothing.

**The lane's three questions.**

1. **The list no longer waited for: right.** With the list held for four seconds, and with the list failing, the box closes at once and the lesson already shows its new folder when the box is opened again, because the page hears the change by itself. Before, a list that failed left the box open after a move that had been saved. The failed read is still an error nobody catches, as before; `fetchAssignments().catch(console.error)` would be tidier. Not a condition.
2. **The sentence written out in two places: fine,** since the test holds both to the helper's.
3. **Handlers lifted from the source by a pattern:** acceptable here, because I have driven the real screens and four breaks of mine each go red: the box closed on a refusal, a drop that goes past the handler, the list waited for, the database's own words shown.

157 of 157 near tests. First load 0, 0, and 1 byte less for the teacher's Home.

**Owed before it can be listed after the Library's other two:** a file. On `HELD-LIBRARY-OPENS-ITS-LESSON` and `AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED` this one does not apply, by ledger records; the lane names a tree there, `ce4094b93562`, but I found no patch for it, so I give no word on that tree.

**For the owner:** "When a lesson cannot be moved to a folder, may the app say 'The lesson was not moved. Something went wrong on our side. Try again in a moment.'? Today it says nothing."

**Not run by me:** `app-urls`, `teacher-new-view` and the other browser jobs, a phone, and the drop in the new view's Library.

## 26 December 2026, 20:21 UTC: the balance's signs and gaps, second cut: TAKE once the owner says yes

**Covers:** `BALANCE-SIGNS-AND-GAPS`, row 99, sha256 `082c66a011246ccdabb7a17bbee190604446a620c45e912b864415beb2492770` (replaces `797213f61f69`), on `8a0eeabb4c04`. My tree is the lane's, `14faacdc60e3`. Ledger 0. The form after Start over, `769d2d913858108fe07bcb0ebd7700b73b582c86c26eb886c5b45a61cbbdb482`, has the same product, test and note lines; I did not build its tree.

Only the minus rule, its comment, its test and the note changed. The rule is the one I tried, with one difference, and the lane is right in it: "l = (P-2w)/2" keeps its sign, which my form lost.

I ran the new rule myself over the same 27,006 texts: none of the 795 signs is lost, and 15 are gained, all before ∞. Every phrase of my table stays as typed, and all of them are now in the test. 899 of 899 near tests pass, and the drawing of the balance is as I drove it.

The owner's question stands as written in the entry below. The three browser jobs ran on the first cut; since then only which hyphens are drawn as minus signs has changed, which the unit test holds, so I do not ask for them again. Not run by me: those jobs.

## 26 December 2026, 20:10 UTC: the balance's signs and gaps: TAKE WITH CHANGES, then the owner's yes

**Covers:** `BALANCE-SIGNS-AND-GAPS`, walk row 99, `claude/lane-solver-anywhere-design`, `slice-patches/balance-signs/`, sha256 `797213f61f69eeddbf08215bc0e8eee5a2f4b430e5d6efecd99febcad1b90db6`. On `8a0eeabb4c04`, built by me from main `f92c3c2183ee`, `ANSWER-KEPT-FOR-ITS-QUESTION` `86492909d063`, the fourth set's 82 commits and the question screen's eleven `8e9f4881261b`: my tree is the lane's, `acbb1a987272`. Without the first of those: `7e8691f85831`, the lane's too. Ledger 0 on both. The form after Start over has the same product and test lines; I did not build its tree. Both student views, no switch.

**The balance is right.** I drove three equations at 1366 by 768 and 360 by 740, before and after: "−3x − 7", "−3x − 7 + 12x − 45", "4x − 7 − 9 = 5 − 2x". The gap stands on both sides, each side keeps its width, and nothing runs sideways that did not.

**The minus rule is right on the lesson files and wrong on some ordinary words.** I ran it as the task card does, over every prompt, scenario and direction in the repository's lesson, draft and seed files: 27,006 texts, 10,667 different ones. It changes 291 of them, 795 signs. I passed the plain cases (a sign after a bracket or a relation, a term taken from a power or a term) by a filter and read the other 295 places one by one: **no wrong change.** It leaves "(-∞, −3)" with one short and one true minus.

Then I gave it words a teacher may write that are not in those files. These it changes and must not:

| Typed | Drawn |
|---|---|
| the x-y plane, the x-y table | x−y plane |
| a 3-d shape, a 2-d figure | 3−d shape |
| grades k-5; ages 5-x | k−5 |
| problem 3-a, Room 2-b | 3−a |
| a 5-m rope, a 10-g sample, a 3-h trip | 5−m rope |
| Part a - 5 points | Part a − 5 points |
| x = 5 (pages 3-5); t = 0 on the first day (2026-12-18) | 3−5; 2026-12−18 |
| Use rows 3 - 5 when n = 2 | rows 3 − 5 |

**The change, in `src/platform/content/taskMinusSigns.js`:** a hyphen set tight beside a single letter is a word's unless what it stands in is plainly mathematics; one between two numbers needs a relation reached through nothing but signs, numbers and single letters; and `∞` takes a sign. This is what I tried, whole, in place of what stands below the file's opening comment:

```js
const SIGN = /(^|[\s([{,;:=<>≤≥≠|/])-(?=\d|\.\d|[(√∞]|[a-z](?![A-Za-z]))/g;
const AFTER_LETTER = /((?<![A-Za-z])[a-z][²³⁰-⁹]*\)?\s?)-(?=\s?(?:[\d.(√|]|[a-z](?![A-Za-z])))/g;
const BEFORE_LETTER = /([\d)|]\s?)-(?=\s?\d*\.?\d*[a-z](?![A-Za-z]))/g;
const AFTER_GROUP = /([)|²³⁰-⁹])-(?=[\d.(√|]|[a-z](?![A-Za-z]))/g;
const IN_A_RELATION = /([\d)|²³⁰-⁹]\s)-(?=\s[\d.(√|])|\d-(?=\d+[(A-Za-z])|\([A-Z]-(?=\d+\))/g;
// Only signs, numbers and single letters between here and a relation: "12 - 5 = 7", not "rows 3 - 5 when n = 2".
const REACHES_RELATION = [/^(?:(?![A-Za-z]{2})[^=<>≤≥≠])*[=<>≤≥≠]/, /[=<>≤≥≠](?:(?![A-Za-z]{2})[^=<>≤≥≠])*$/];
// A tight hyphen beside one letter is a word's ("x-y plane", "3-d", "k-5", "5-m rope") unless what it stands in is mathematics.
const MATHS = /[=<>≤≥≠+()|²³⁰-⁹^√/−]|\d[a-z](?![A-Za-z])|(?<![A-Za-z])[xyz]-\d/;
const LABEL = /(?:^|\s)[A-Za-z]{3,}\s[a-e]\s$/;

const besideLetter = (piece) => (hyphen, before, at) => {
  const here = at + before.length;
  const spaced = /\s$/.test(before) || /\s/.test(piece[here + 1] || '');
  if (spaced) return LABEL.test(piece.slice(0, here)) && !/[=<>≤≥≠+]/.test(piece) ? hyphen : `${before}−`;
  const start = piece.slice(0, here).search(/\S*$/);
  const chunk = piece.slice(start).match(/^\S*/)[0].replace(/[.,?!:;]+$/, '').replace(/^\((.*)\)$/, '$1');
  return MATHS.test(chunk) ? `${before}−` : hyphen;
};

export const taskMinusSigns = (value) => String(value ?? '')
  .split(/((?<=[.?!;])\s+|,\s+|\n)/)
  .map((piece) => {
    let text = piece;
    text = text.replace(AFTER_LETTER, (all, before, at) => besideLetter(piece)(all, before, at));
    text = text.replace(BEFORE_LETTER, (all, before, at) => besideLetter(piece)(all, before, at));
    text = text.replace(AFTER_GROUP, '$1−').replace(SIGN, '$1−');
    return text.replace(IN_A_RELATION, (all, _before, at) => (REACHES_RELATION[0].test(piece.slice(at + all.length)) || REACHES_RELATION[1].test(piece.slice(0, at)) ? all.replace('-', '−') : all));
  })
  .join('');
```

**What I tried with it:** the same 27,006 texts: not one of the 795 signs is lost, and only signs before `∞` are gained, 15 of them. Every line of the table above stays as typed. The lane's own examples all hold, 4 of 4 of its tests; 899 of 899 near tests; first load 0 on all three pages. The table's lines, and "(−∞, 3]", should go into the lane's test. The comment above the rule must say what the rule now is.

**What is read, copied and marked.**

- **Read aloud:** the balance's spoken words are the same before and after, by the page's own labels. The task's reading aloud and its translation use the stored prompt. A screen reader reads the card's own text, which now has the true minus sign; not heard by me.
- **Copied:** a student who copies from the card now gets the true minus sign. I gave the server's marking that sign in place of the hyphen for a number, a fraction, an expression, an equation, a pair, an interval, a list of numbers and a system: each is marked right, as the hyphen is. Pasting itself into an answer box I could not make happen in my browser, before the patch or after.
- **Compared with an answer:** nothing in the app reads the task card's drawn text back.
- **Stored and sent:** the terms and their text are not touched. Breaks of mine, the drawing put into the stored term, into the term's text, and into mathematics an author marked, each turn the lane's test red.

**Should the balance be cut alone?** No need, with the change above. If the owner would rather not touch every task card, the balance alone is safe as it is: it is `AlgebraTermRow.jsx`, `StepByStepAlgebraCore.jsx` and `boardTermLatex.js`.

**For the owner:** "May the balance read '4x + 7', with a gap on both sides of the sign, and may a task typed with short hyphens show true minus signs in every question?"

**Not run by me:** CI's browser jobs, `tests/tools` beyond the near ones, the prompts the app writes for itself while it runs, and a real screen reader.

## 26 December 2026, 18:12 UTC: the phone calculator, second cut: TAKE once the owner says yes

**Covers:** `PHONE-CALCULATOR-LEAVES-THE-BOX-IN-SIGHT`, row 483, `claude/lane-solver-anywhere-design`, sha256 `dc7621e31afd40880c0f07b05d0bface9c9cf8aa185788d4aaf60a45cea16e1d` (replaces `28c013bbc7fd`), on `a03ea60b50c3` with the heights file `6793c52d6efd`: tree `c76ebcb991b7`; with `60a43348fc3f` too, `5231fa8cb04d`. Both are the lane's. Ledger 0.

I read every changed line and drove the same phones again.

- **My change is in,** and it holds: at 390 by 844, 360 by 740 and now 360 by 640, the box is whole after 1 ÷ 8.
- **The box's name:** where there is room the box now stands up to 54 pixels lower, so "Slope" is in sight over it. At 360 by 740 that is so when it opens; after a fraction or an error the room is less, and the name goes first.
- **Shorter keys on a short phone,** the lane's own addition: under 700 tall a key is 38 tall instead of 42, 43 wide on a 360-wide phone. That is what makes the fraction fit at 640. It passes the standard's 24 by 24. No label is cut.
- **Still so:** at 640 tall a two-line error covers the foot of the box; at 320 by 568 the box is partly covered from the start, and a scientific key there is 37 by 38. A calculator the student has moved, or whose heading was tapped, stays where it is.
- **The tests:** the lane's own check asks for 38 instead of 40 at 640 tall only, and for the upper half of the box after an error there only; each has its reason beside it. No test of main's is changed. Its phone cases pass by my run, on four phones; near tests pass.

The owner's question stands as written in the entry below, with the pictures of this cut. `pass3-student-screens` ran on the first cut only and is owed once on this one. Not run by me: a real phone.

## 26 December 2026, 17:48 UTC: the phone calculator: TAKE WITH CHANGES, then the owner's yes. The box below Open Work View: TAKE

**Covers:** on the fourth set's end tree `a03ea60b50c3`. Every tree is the lane's; ledger 0.

| Patch | sha256 | On | Tree | Word |
|---|---|---|---|---|
| `PHONE-CALCULATOR-LEAVES-THE-BOX-IN-SIGHT`, row 483, `claude/lane-solver-anywhere-design` | `28c013bbc7fd3ea9735d01d4d057b0a01f2238d49ce5f04caac99a160d9eb1eb` | the heights file `6793c52d6efd` | `bb36628b07a1`; with `60a43348fc3f` too, `feb891da3615` | **TAKE WITH CHANGES,** then the owner's yes |
| `BOX-BELOW-OPEN-WORK-VIEW`, `claude/lane-review-student-chromebook-day` | `86ffcfcf2e431c0c540c57e5a1a79d0cc44aab4db662af558c5fbaba718e5821` | row 30, `3f66a1305426`, built by me from its eleven files | `056678f60a8b` | **TAKE** |

Both are the new student view only. With its switch off the built site is file by file the one without them (826 files), for each.

### The phone calculator

I drove it by touch in the new view at 360 by 740, 360 by 640, 320 by 568 and 390 by 844, scientific and basic, with larger text too.

**The fault.** When a sum has an exact fraction, or no answer, the calculator shows one line more and grows up by 27 to 51 pixels, over the answer box it has just made room for. At 390 by 844, 1 ÷ 8 covers the lower part of the box. The lane's check does 7 × 8, which has no such line.

**The change.** In `src/app/student/next/questionCalculatorPlace.js`, beside the `MutationObserver` in `phone = (element) => {`:

```js
    // An exact fraction, or why there is no answer, is a line more: the calculator grows up over the box.
    const taller = new ResizeObserver(soon);
    taller.observe(element);
    return () => { panel = null; parts.disconnect(); taller.disconnect(); cancelAnimationFrame(frame); };
```

The unit test needs a stand-in for `ResizeObserver`, a case where the panel's top goes from 376 to 349 and the box is brought up again, and "closed: nothing is watched" for both. The browser check should do a sum with a fraction at 390 by 844. **What I tried:** the box is whole again at 390 by 844 after 1 ÷ 8; at 360 by 740 it was never covered; 17 of 17 of the unit file, and the tools part of `newStudentViewQuestion.mjs` whole, 94 of 94.

**Key size, as asked.**

| Screen | Scientific key | Basic key |
|---|---|---|
| 390 wide | 47 by 42 | 56 by 42 with larger text |
| 360 wide | 43 by 42 | 51 by 42 with larger text |
| 320 wide | **37 by 42** | 44 by 42 |

4 pixels apart. All pass the 24 by 24 the accessibility standard asks for, and no label is cut, at the usual size or with larger text. At 360 and wider they are close to the 44 often advised. At 320, a very small phone, the scientific keys are narrow; the lane's check does not go there.

**A dragged calculator, as asked.** It is almost as wide as the screen, so it goes up and down only. Dragged up, it covers the box, and nothing scrolls, as the lane says. It stays where it was put when it is closed and opened again. **A tap on its heading, with no drag, also counts as moved:** from then on the box is no longer brought into sight. Today's calculator is held in place by the same tap, but there it costs nothing. Not a condition; worth a row.

**Limits the owner should see in the pictures.** On 360 by 640 and smaller there is no room for the box and the extra line both, with the change too: the box is partly covered after a fraction. On 320 by 568 the box is partly covered from the start. And at 360 by 740 the box is brought to the very top of the work, so **its name, "Slope", is out of sight above it,** and a row of its number keys shows below it instead. Name and box together would just fit there. Which of the two is better is a choice, not a fault; I would show the name.

**For the owner, new student view only:** "On a phone, may the calculator be shorter, with its keys side by side and narrower, so the answer box stays in sight above it?"

429 of 429 near tests on the tree with both files under it. Not run by me: a real phone, and the three browser jobs, which the lane ran before its last line and should run once on the new cut.

### The box below Open Work View

**The fault is real:** at 1366 by 768 and by 600, on each literal equation of the made-up lesson (Warm-Up 1, Classwork 3, Practice 3 and the exit ticket), the button lay over the answer box and its "Show math tools" key. With the rule nothing is under it.

**What else the rule reaches,** measured on the same page with the rule and without: the headings of the equation, literal, system, ordered pair, fraction and table questions. Each one that I met, "Your answer", "Systems of Equations" and "Ordered Pair", is 24 pixels taller, so its box starts 24 lower. Nothing else moves and nothing is newly covered. Where the button is on a row of its own the rule asks for 0.

The frame part of `newStudentViewQuestion.mjs` passes whole, 154 of 154, with the new check. The unit test goes red when I break the rule. The rest of its CI jobs are the lane's; they were running.

## 26 December 2026, 16:45 UTC: a failed check of a Test, second cut: TAKE once the owner says yes

**Covers:** `TEST-CHECK-FAILURE-SAID`, row 599, sha256 `a2be3b32436bc62ec92e65b942ab7e61811ecdeb02c81ffe17f366a4e9d52fcd` (replaces `f7828c56ec7f`), on `602d4a21c7a8`. My tree is the lane's, `9c0041650098`. Ledger 0 there.

My change is in it: the product code is what I tried but for the words of one comment, so my drive and tests for the entry below stand. One test is new, and right: a check that never failed has no button and says nothing aloud. 4 of 4. First load 0 on all three pages, measured by me on this cut.

**It must land after the fourth set.** From main `f92c3c2183ee` in one step the ledger is 1, because one line of it rewrites a line of the set; from the fourth set's end tree it is 0. Both by my run.

The owner's question stands as written in the entry below. If other words are chosen, only the sentence in `testCheckFailure.js` and its note change.

## 26 December 2026, 16:40 UTC: a failed check of a Test, said in words: TAKE WITH CHANGES, then the owner's yes

**Covers:** `TEST-CHECK-FAILURE-SAID`, row 599, `claude/lane-polish-fixes-teacher-data`, sha256 `f7828c56ec7f171b699284cc818a106370f1947dd1eec588f3f2af716afa4664`, on the fourth set's end tree `a03ea60b50c3` with `87c8c07a5df2` and form B of the ready line, `354f8157906e`, under it (`602d4a21c7a8`). My tree is the lane's, `6e1eb99ab618`. Ledger 0.

I drove it at 1366 in the classic teacher view: a Test's file read into the creator, its review open, and the server's check made to fail twice and then answer. The words, the button, one question to the server for each press, and no second question while it waits: all as said.

**The lane's three questions.** 1: what counts as a bare word is right. 2: **the focus is lost, and that is the change below.** 3: its own file is right.

**The fault.** When the server answers, "Check again" is taken away with the keyboard on it. Focus falls off the review, and the next Tab starts again at the top, on "Close pre-flight". Nothing is said aloud either: a failure is an alert, the good answer is silent. Moving the focus to the line above is no cure: the shared dialog sends Tab to the top from anything that is not itself a stop (I tried it).

**The change: once offered, the button stays.** In `src/components/teacher/LessonPreflightModal.jsx`:

- In `.then`: `if (active) setServerCyclePreflight((current) => ({ ...(response.preflight || {}), loading: false, checkAgain: current?.checkAgain === true }));`
- The line above the button: `<strong role={serverCyclePreflight.checkAgain ? 'status' : undefined}>`
- The comment above the first `setServerCyclePreflight` says "stays, resting, while the server is asked again"; it should say that it stays afterwards too.

In `tests/platform/testCheckFailureSaid.test.mjs`, the first test ends with `review.again()` being null. It should ask instead that the button is there and not resting, and that the line above has role `status` and says "Nothing in this list stops publishing".

**What I tried with the change:** the same drive: the keyboard stays on "Check again" through all three answers, and the next Tab goes to "Preview the Test, Corrections and Retest as a student". 3 of 3 of its tests, 747 of 747 near tests. Four breaks each go red: the button taken away on the answer, the line without its role, a second question while it waits, the bare word shown.

**For the owner, with one note on the words.** "Check your connection" is not always the cause: the same bare word comes back when the server itself fails, and then a teacher looks in the wrong place. I would ask it so: "When the check of a Test fails, may the review say 'The Test could not be checked. Press Check again. If it happens again, check your connection.' with a button 'Check again', instead of one word such as 'internal'?" If the owner prefers the lane's words, they do no harm.

**Not run by me:** the new teacher view (the same component; my drive did not find its way to the creator there), a phone, a real screen reader, and first load after the change. The browser jobs wait for the owner's answer, as the lead ruled.

## 26 December 2026, 16:21 UTC: the review's ready line, second cut: CONFIRMED, and so TAKE

**Covers:** `claude/lane-polish-fixes-teacher-data`, on the fourth set's end tree `a03ea60b50c3`. My trees are the lane's; ledger 0; 4 of 4 of its tests on each.

| Form | sha256 | Tree |
|---|---|---|
| A, on the set | `c8796fd0b77814ace3cff1eac934971979079f586ecb81ecbb6ac7378579ad7a` | `5cae7d8a893e` |
| B, after `87c8c07a5df2` | `354f8157906ed2ebfb9e6749dda37f3e88c1acbd30625eae498607e6b35e9d35` | `602d4a21c7a8` |

They replace `257960ed81e4` and `ba1e4d2bd139`. Only the test differs from what I read: my change is in it, and a part of its opening comment. What I ran for the entry below stands. The lane's to report: `pass3-student-journeys-2` and first load.

## 26 December 2026, 16:18 UTC: the review's foot does not say "Ready" when it is not: TAKE WITH CHANGES (its test only)

**Covers:** `claude/lane-polish-fixes-teacher-data`, rows 545 and 598, on the fourth set's end tree `a03ea60b50c3`, rebuilt by me. My trees are the lane's; ledger 0 for each. The two forms have the same product and test lines.

| Form | sha256 | Tree |
|---|---|---|
| A, on the set: `REVIEW-READY-LINE-HELD` | `257960ed81e4f0f55534565b7217e0e33b9ffe42a459d5c558fff71edeeeab8a` | `99883dee5343` |
| B, after `HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS` `87c8c07a5df2`: `REVIEW-READY-LINE-HELD.AFTER-REVIEW-SAYS` | `ba1e4d2bd1398d1bd9a151c6f44cfda6be184283626ef4f51210216586ab483d` | `468b433bca01` |

**The code is right as it is.** The lane's three questions:

1. **Can the line be hidden when the review is ready?** Only while the red box of a refused save is still up. Otherwise it is hidden only when the button is off for a reason that is neither a thing to fix, nor the answer keys, nor a save in progress; that is the server's check of a Test.
2. **Hidden with its place kept on a wide screen, taken out on a phone:** right, and neither is read by a screen reader.
3. **While "Saving…" shows, the line is as today:** yes.

**The change, in `tests/platform/reviewReadyLineHeld.test.mjs`.** The same line of the foot also says "3 things still to fix" and "Still checking the answer keys…". I made the code hide those two as well, and every test stayed green. Please hold them. What I tried on form B: 4 of 4 pass, and both of those breaks go red.

- `const foot = (text, props = {}, draft = {}, change = () => {}) => {`, with `change(state);` after `state` is made, and `initialDraft: { ...state.initialDraft, ...draft }`.
- The line is found by `/<span(?: role="[a-z]+")? style="([^"]*)">(Ready to [^<]*|[^<]*still to fix[^<]*|Still checking[^<]*)/`.
- One more test:

```js
test('what is still to fix is always shown, and so is the wait for the answer keys', () => {
  for (const saveProblem of [null, REFUSED]) {
    const create = foot(LESSON, { saveProblem }, { title: '' });
    assert.match(create.line, /still to fix/);
    assert.deepEqual([create.hidden, create.off], [false, true]);
  }
  const waiting = foot(LESSON, {}, {}, (state) => { state.assignmentV5.sections[0].questions[0].answerForm = 'fraction'; });
  assert.match(waiting.line, /Still checking the answer keys/);
  assert.equal(waiting.hidden, false);
});
```

**Also run by me, on form B:** `setupGuardJourneys.mjs`, whole, on a laptop and a phone, with the new step for a refused save: passes. 862 of 862 near tests. Three breaks of the new rule each go red: the refusal ignored, the held Test ignored, the line always hidden.

**Not run by me:** a held Test on a screen (drawn by the unit test only), first load, and the lane's three browser jobs, which are the lane's to report.

## 26 December 2026, 16:10 UTC: EV-1 again, the Library's three, and wider tests for what I confirmed today

**Covers:** all on the fourth set's newest end tree, `a03ea60b50c3` (82 commits on main `f92c3c2183ee`, rebuilt by me; it differs from `25d7b23ae8eb` by one browser check). Every tree is the lane's. Ledger 0 for each.

| Lane | Patch | sha256 | Tree | Word |
|---|---|---|---|---|
| Coordinator reports | `EV-1`, off; replaces `c63b8bafaa7e` | `ca06dcfe95cc9a67a6afd90e55d81af599b26e685b446ca8ba3d3093191fe276` | `80b060266c0a` | **CONFIRMED** |
| Coordinator reports | `EV-1-VITE`, `EV-1C`, `CR-1`, `CR-1-VITE`, same files | as below | `93f532830919`, `626aac47f85c`, `ee732684d06b`, `b9f07eb6c705` | the words below stand |
| Assignments and Library | `HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS` | `87c8c07a5df20d50ec00f7f6fdf94d48b6cc55c8cb323b8d4674ded7bbdb0c85` | alone `09287fe52f74` | **CONFIRMED;** still waits for the owner |
| Assignments and Library | `HELD-LIBRARY-OPENS-ITS-LESSON` | `c4ead43708ed5258dffcc249bce560fa3609807726e2defcb8db29f84cc7c2ee` | alone `279cf1999cee` | **CONFIRMED,** same lines |
| Assignments and Library | `AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED` | `14d4b1a5e563b09d052b5c6697081acf14be59576c578203937e328485041be1` | alone `ac0db5f5df12` | **CONFIRMED,** same lines |
| Assignments and Library | `AFTER-THE-FOURTH-SET-THREE`, the three in one | `4fdc0c811981d6898b99957dd4800bffa0e8f6022a8a0290ee99cb1a685d5e50` | `2d45fa177111` | **CONFIRMED;** its code is that of the three |

**EV-1: my earlier word was given too soon.** I confirmed `c63b8bafaa7e` on its own tests alone. It turned three of the fourth set's tests red (`analyticsWords.test.mjs`), and the lane found it, not I. By my run those three fail on the old cut and pass on this one; 277 of 277 near tests pass. No test was changed for it. One line of one file differs. The built site is the old cut's with the switch on, and the fourth set's with it off.

**So I ran the near tests for the other stacks I had confirmed after the fourth set on their own tests:** the accessibility seven with held Enter, 3,573 of 3,573; the first-hour fifteen, 10,991 of 10,991; the solver fourteen, 5,267 of 5,267. The words below stand. For the evidence lane, set 2 on the text columns had 827 of 827 already; for the case review patch alone after the set, the near tests are the lane's.

**The review before assigning.** The insides of the Warm-Up and DOL boxes are now main's, letter for letter, with main's new lines in them; what is taken away is the box itself when a lesson has no such section, and its sentence, as before. Every other line is the one I confirmed. 1,327 of 1,327 near tests on the three together; first load 0 on all three pages. I did not drive it again: spaces apart, only main's own lines in the box are new.

**Not run by me:** CI's browser jobs on these trees.

## 26 December 2026, 14:57 UTC: the split's message, second cut: CONFIRMED, waits for the owner

**Covers:** `SPLIT-MESSAGE-IN-SIGHT`, `claude/lane-solver-anywhere-design`, sha256 `327e2ad0bfc514ff67bdc3792884af32bf4f4a380a0e6ed69014c4007b159962` (replaces `4b502b9bc1d1`). My trees are the lane's: `61f1594f010e` on main `f92c3c2183ee`, `e70feaf8c6d2` on the fourth set's end tree `25d7b23ae8eb`. Ledger 0 on both.

The twelve lines are back as main has them and their records are gone. Every product and test file is byte for byte the form I tried, so what I ran for the entry below stands: the scene and the file's 93 checks, 688 near tests, first load 0. **TAKE once the owner says yes,** to the question written there.

## 26 December 2026, 14:52 UTC: cuts after the fourth set, and two new owner-gated patches

**Covers:** each applied by me from scratch, on main `f92c3c2183ee` or on the fourth set rejoined on it (end tree `25d7b23ae8eb`, rebuilt by me). Every tree is the lane's.

| Lane | Patch | sha256 | Base and tree | Word |
|---|---|---|---|---|
| Accessibility | `PATH-PAGES-HIGH-CONTRAST` | `2d057cb9e6d84ffcdd5387441434237988d39ed68ac42c9cc098113e8150d8ec` | main, `12fb3420822b` | **TAKE once the owner says yes** |
| Solver | `SPLIT-MESSAGE-IN-SIGHT` | `4b502b9bc1d153013f09395f2302d76ae5a3622f68a68640eee1597e43a85b12` | main, `0368e17127db` | **TAKE WITH CHANGES,** then the owner's yes |
| Solver | the fourteen, `restack-after-fourth-set` | on the lane's page | fourth set, `4a590b291a3f`; one step `c31d34d0dd40` | **CONFIRMED** |
| Solver | the fourteen, `restack-f92c3c21`, replaced by the row above | on the lane's page | main, `082fdbcd8137`; one step `7e6f6d469836` | right too |
| First-hour | the fifteen; `export-says-late-answers-wait-3-after-fourth-set` `12e45d1d746f` is new, records only | on the lane's page | fourth set, `c0bcdfeb412b` | **CONFIRMED** |
| Coordinator reports | `EV-1`, off | `c63b8bafaa7e89a34ea5171afc15d1e986022ae5737a2db8c92d929948604129` | fourth set, `56013e753b49` | **CONFIRMED** |
| Coordinator reports | `EV-1-VITE` | `4982cfe205d6a689c863de8ee193e21cc807c8d641e237bb46e83f02227ed0b1` | on it, `8914a5867be3` | **CONFIRMED** |
| Coordinator reports | `EV-1C` | `b363870270e27c090a24d805a963355a5a4d9a1bdd5d59178230cbd30f45fcee` | on both, `a7be3eda2ce8` | **CONFIRMED;** waits for the owner |
| Coordinator reports | `CR-1` `7e5e36b40999`, `CR-1-VITE` `92dbce13d637`, same files | | fourth set, `adb5a7e303c5`, `100d360bdfae` | **CONFIRMED** |
| Evidence | `TEKS-FILES-TEXT-COLUMNS` | `28c4a6f51ebef5f941e5da40bfeeec6a15ca5fbef9de3ca8e19d764d2ec56233` | fourth set, `0138138ff1e8` | **CONFIRMED** |
| Evidence | `CASE-REVIEW-FOUND-AND-SAID-ONCE` | `5b84528a594c473c5982b7360ad04506d403e8c6d1a79188675518f3e8122e0c` | fourth set, `b5d353626652` | **CONFIRMED;** still waits for the owner |
| Evidence | `SET-2-OWNER-GATED-AFTER-ROW-18` | `685b2d439e78a955d56a0a8aa4d5c74d2cad62e08e547d192c5b4bd9be6b4fe5` | on the text columns, `0d67d1ff0958` | **CONFIRMED;** still waits for the owner, part by part |

Ledger 0 for each, and in one step for each chain. Each patch's own tests pass.

**High contrast on My Math Path's own pages.** Driven at 1366 in both student views: with the support, the grey words and thin edges are the theme's strongest; without it nothing differs. The lane's own browser case passes for all five pages, light and dark, by my run (14.9 to 1 or more, no faint edge left). A teacher's view of a student who has the support is unchanged, driven. In a session the pages' setting is off: held by a test that goes red when I take it out, and read; I could not drive it, because the made-up school has no practice to open there. The simulator is read, not driven. Four breaks of mine all go red. 422 near tests pass. First load 0.
**One thing the lane's note does not say:** a student marked for inclusion gets it too, without "High contrast" in the plan, because the platform counts inclusion as giving that support everywhere. That is how Home, Assignments and the practice questions already work, so it is right here; the note's "nobody else sees a change" should say it, and so should the question.
**For the owner:** "May My Math Path's own pages use the strongest words and edges for students who have High contrast, students marked for inclusion among them, as Home and Assignments already do?"

**The split's message.** The cure works. At 1366 and at 390 a wrong split is answered inside its box, on the screen; on main the phone's answer is below the screen. The new scene passes (93 checks in the file). The words do not change. First load 0.
**The change.** The patch also moves the indentation of twelve closing lines, `);`, that have nothing to do with it (from about line 197 to line 2613 of `src/MultiRelationAlgebraCore.jsx`), and carries ledger records for them that give the split's message as their reason, which is not true of them. Put those twelve lines back as main has them and drop their records. **What I tried:** the patch without them: the scene, the whole file's 93 checks and 688 near tests pass.
**Two notes, not conditions.** With the box open a student can still choose Add; what is said about that would then stand inside the split's box too. And on a phone, right after "Three-part compound (AND)", the line that says what to fill in is still below the screen until the student scrolls, 300 pixels nearer than on main.
**For the owner:** "While a student writes an absolute-value split, may what MathMaster says about it stand inside that box, right under 'Check split', instead of at the foot of the board?"

**EV-1, joined by hand to the fourth set.** I compared every line with the cut I confirmed. What differs is the set's own new words beside its lines, and one choice of heading that is gone because the set now says "Not enough work yet to show a level" for everyone. Its checks ask for the new words, with the reason beside each. With the switch off the built site is file by file the fourth set's (826 files).

**The fourteen.** Against the last chain, one test line is new (a question of a tool that is switched off); nothing else outside the ledger.

**Set 2.** The hand-joined line in the gradebook makes exactly the change it made before, on the set's new line. One new test, and one button found by its new name. The part that writes a file's text columns safely now comes with the patch under it; its test stays. 827 near tests pass.

**Not run by me:** `tests/tools`, CI's plain checks, CI's other browser jobs on these trees, a real screen reader.

## 26 December 2026, 14:23 UTC: three lanes' cuts on the new main and after the fourth set: CONFIRMED

**Covers:** each applied by me from scratch on main `f92c3c2183ee` (tree `ad62c9cc72ec`), or on the fourth set as rejoined on it (82 commits, my end tree `25d7b23ae8eb`, the integrator's too). Every tree below is the lane's.

| Lane | Files | End tree | Word |
|---|---|---|---|
| First-hour | the sixteen, unchanged, on main | `2b58d388875d` | **CONFIRMED.** `b922eaafcbb2` clashes only when it is put on alone; in its place in the order it applies. No new cut is owed, whatever the entries below say |
| Demo evidence screens | `CASE-REVIEW-FOUND-AND-SAID-ONCE` `e379e3604d82273893003da738b07cbd3efc34a8e4c9bdffe2dff5eb7a5fc401`, on main | `d169635c27d9` | **CONFIRMED** as the file I read, same lines, records moved: still TAKE once the owner says yes |
| Accessibility | the seven after the fourth set; 03 `6cff75d198e8e0fc2587a4286f08509b4966b417b408ac3ffa5f1bdd3dabf463`, 05 `7e8aca1e97e88df34b2890109c22bbe80251d3f947f9e3094cc71b7851938395`, 06 `2df897ea6269cae8d03507076d7063680b544a08be937970e30636b9a4064e9c` cut again, records only | `2c3284653a4e` | **CONFIRMED** |
| Accessibility | `HELD-ENTER-ONE-SUBMIT` `917bf5edc868`, unchanged, on the fourth set alone | `b03a25b4d9d5` | the TAKE stands |

Ledger 0 for each and in one step for each chain, but for accessibility 04, which leaves 1 alone and 0 with 01, as before. Each patch's own tests pass. Not run by me: near tests and browser jobs on these trees.

## 26 December 2026, 14:15 UTC: EV-1 and CR-1 on the new main: CONFIRMED, switched off

**Covers:** `claude/lane-coordinator-reports-design`, on main `f92c3c2183ee` (tree `ad62c9cc72ec`), each applied by me from scratch. This answers the "new cuts are owed" for these files in the entry below.

| Patch | sha256 | My tree, the lane's too |
|---|---|---|
| `EV-1`, on row 508 and `DOK` | `89be165738373bc28eb18b3335b23f69d21cbb3aa9ff8e3c669eb51deeb4a583` | `e614778dcce7` |
| `EV-1-VITE` (same file) | `360f6b6026b96d4e1006a49776f54b3900b1ca0a13142d5bfffd24f986c36ea7` | `5ac7eabaa9ff` |
| `EV-1C` (same file; waits for the owner) | `ef0ad3d73684e2f3e7eb59fac7c71f093712380a0de59ffd756f5b9d43d9b5c1` | `78f57cf9c86a` |
| `CR-1` | `7e5e36b40999e3d02c7964ef2b03d3e79743ea40de848986aad903cce8f5e8b4` | `7d0f0ebc3284` |
| `CR-1-VITE` (same file) | `92dbce13d6374cc65471b1d9a94f0f8b9cba5b9f835bb16971e59c4dc633da69` | `1340d5b74376` |

Every added and removed line is that of the cut I confirmed; only places moved. Ledger 0 on each, and in one step for the first chain. Each patch's own tests pass. Switched off, the built site is file by file the one without them, for both pairs (824 files). Not run by me: any browser job on this main.

## 26 December 2026, 14:11 UTC: the recuts on the third set, held Enter's second cut, and two new owner-gated patches

**Covers:** the files below, each applied by me from scratch on `1d0c8fcc1c88` (tree `8ef06aa10ad9`). Every tree is the lane's. Work stopped for fourteen hours on a usage limit, so main is now `f92c3c2183ee` (tree `ad62c9cc72ec`); the last column says what I found there. None of these patches' product files that I drove changed between the two, where the patch still applies.

| Patch | sha256 | Tree on `1d0c8fcc1c88` | Word | On main `f92c3c2183ee` |
|---|---|---|---|---|
| `HELD-ENTER-ONE-SUBMIT`, second cut | `917bf5edc868d2b1fbd3ecc45883c5e8666f17c16acee18d0762cab011aca345` | `4ec853331d6f` | **TAKE** | applies, `361109e41238`, ledger 0 |
| `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` | `f12bf472ee1d3864ed41073b668cb900922e7a8aa67ace0a95adc2f91b2a6697` | `79e66285db82` | **CONFIRMED** | applies, `ec453f54626c`, ledger 0 |
| Accessibility, the seven (01 `cee768f6f631`, 04 `69ac51e81315` are the new cuts) | on the lane's page | `784b55404871` | **CONFIRMED** | apply, `3af5d7ebe4be`, ledger 0 in one step |
| Projector and medal, rows 34 to 36, on the contacts set | `c384ed976a263ea7fcba03dd57dab86b821b681e1f5165ff7086c207c60f51e0` | `46e151464815` | **CONFIRMED** | applies, `2dc3979d6377`, ledger 0 |
| `PATH-UNREAD-IS-NOT-ZERO`, row 711 | `2ec3197a21fa` | `15393e91c13b` | **TAKE once the owner says yes** | applies, `b4b416b35204`, ledger 0 |
| `CASE-REVIEW-FOUND-AND-SAID-ONCE`, rows 614, 694, 615 | `119b1cbe8a4da621010484b3eac8d7035d5614071773fdca119bb1c70e4c446f` | `2025c780f871` | **TAKE once the owner says yes** | ledger records clash; a new cut is owed |
| The solver fourteen, `restack-1d0c8fcc` | last tree `342a6a70b987`, one step `076f73e7622b` | | **CONFIRMED** | not tried by me |
| Row 21's file 9, `NOT-ENOUGH-WORK-YET-WORDS` | `261b1811a9d345c472130f614b2b7b45bb4a9c82d01309c37edca415a6ee4db0` | inside the fourth set, `1b5c06bf98b3` | **CONFIRMED** | goes with the fourth set |
| `EV-1`, `EV-1-VITE`, switched off | `eda868267002`, `360f6b6026b9` | `67e2a7803ef5`, `5cbf9cf3876b` | **CONFIRMED** | code clash; new cuts are owed |
| `CR-1-VITE` on `CR-1`, switched off | `92dbce13d637` | `d1e11e25252b` | **CONFIRMED** | `CR-1` clashes in code; a new cut is owed |
| First-hour sixteen, four new cuts among them | on the lane's page | `d4513af9d293` | **CONFIRMED** | `5be0a3b0ee79`, `e0599dcfd750`, `7f54b6c6884a` apply alone; `b922eaafcbb2` alone clashes in code |
| Keyboard five, 5 with my change in it | `a55402e6b621` for 5 | `18b3c3704fc6` | 1 to 4 **CONFIRMED**; 5 **TAKE once the owner says yes** | they wait for the fourth set; new cuts are owed |
| The first-hour button cure for #1013, set B's commit 30 | `4ac2274ce442fbebd08f4c52de509569d73ccb002a90fb669885f7c2b58b6e9a` | on `c87620a6588f`: `3ba76a041fb0` | **CONFIRMED**: the lines are those of `806312391fd9` | goes with the fourth set |

**Held Enter, second cut.** My change is in it, word for word in what it does. I held a real key again with every processor busy: 32 holds, 16 on a relation mapping's Submit (one try each) and 16 in an exit ticket's last box (none used). A click, an Enter and a Space straight after a hold each submit once. `afterLastMiss.mjs`: 334 checks, exit 0. First load 0.

**Own numbers.** Its lines are those I took. It and the base's question-dialog fix do not meet. The rule: a question built again unchanged keeps the answer typed into it, and a new problem starts clean. Its own browser test: 21 of 21.

**Accessibility 01 and 04.** One added argument in each test, because the base's handler takes one more. 04 leaves the ledger at 1 alone and 0 with 01, so they land together. The base's "Not sent yet." is a separate message, said once for changes made together; the one-message rule neither takes it down nor counts it. Read, not driven. Journey P9 passes at 1366.

**Row 21's file 9: does the pinned digest move for the words alone? Yes.** I wrote out what every reader says for the 600 made-up students before the file and after it. 1,200 lines differ, all of them the two labels, "Establishing Baseline" to "Not enough work yet"; with the old words put back the two are the same bytes. The reason is written beside the pin.

**The solver fourteen.** Ten files are the same bytes; in the four new cuts only ledger rows moved, and the lines around one import. Ledger 0 at each of the fourteen and in one step. The judgment I was asked about is right: an entry kept back for a teacher's release is a copy of the whole entry, so "used the solver" stays on it (run by me with a made-up entry, held, held again and released). 292 of 292 of its own tests. Whether a right answer reached with the solver should count toward "Mastered needs a harder right answer" is still open, as the lane says; both are off.

**EV-1 and CR-1 off:** each built site is, file by file, the one without them (EV-1 against the two patches it stands on). The base's change to the student list's file, a teacher's own way to fetch the answers, sits beside EV-1's lines and is not touched by them.

**Projector.** I drew the final podium, the round results and a running round with a table in it, at 1366, 1920 and 390 wide, with made-up names full of g, y, p and j: every tail shows, a long name ends in dots, nothing runs sideways, and the new table, the wrapped skill name and the title do not meet. The end-game question covers the whole screen by its own rule; read, not opened.

**Row 711, a student's record that could not be read.** Driven at 1366 in both student views and in the teacher's read-only view: the page's own sentence stays, and none of the Path, the list of topics or the Mastery Overview says "0 mastered", "Not Enough Evidence" or "You haven't practised this yet". My Progress, CCMR and Practice History do not say it either. The lane's first cut had a browser test that stopped at the teacher's page; the second is right. First load 0. My breaks: the wheel drawn again, the count put back, and a past read forgotten each go red. **One break stays green:** "Coming up next" not told that the record was not read. Not needed for the take; one line that counts the sections told would close it. **For the owner:** "When a student's record cannot be read, may My Math Path leave out '0 of 48 skills mastered' and the empty wheel, and show only the message it already has?"

**Case review.** Driven at 1366 in both teacher views: the button is on the student's page, opens that student's case review by keyboard, and Close puts the keyboard back on it; the notice is said once in Supports; the sentence is on Trends, and it is true of how the figure is made (past the final date, not excused, and not completed or completed late). In `TeacherWorkspace.jsx` the shorter lookups are the same: both places ask only whether there is a student. Everyone but a teacher is still refused the button. My three breaks go red. First load 0. **For the owner:** "May a student's own page have a button to their case review, may 'No support profile is recorded' be said once instead of twice, and may Trends say that an assignment never finished counts as not completed on time?"

**Keyboard five.** In 5, the start screen has one main area from a Test's card and from Tests, in both views (the lane's new step, run by me: 88 checks at 1366). First load of the five: 0, 0 and +16 on the teacher's Home, which waits for the owner with 2. The lane also cut them after the fourth set: I rebuilt that set (82 commits, `1b5c06bf98b3`) and the lane's end tree `1d9189854a0e`; the lines are the same, 1,686 near tests pass, and `newStudentViewBarText.mjs` passes with the other two lanes' steps in it. That form was replaced a few minutes later and must be cut again for the set as it now stands, so I give no word on its files.

**Also run by me, once, on one scratch tree** of the keyboard five, accessibility seven, own numbers, contacts, projector, row 711, case review and held Enter together: 6,223 of 6,223 platform tests that name a changed file; `caseReviewJourneys.mjs`, `supportEvidenceJourneys.mjs` and `liveChallengeProjectorEquation.mjs` pass.

**Not run by me:** `tests/tools`, CI's plain checks, the other CI browser jobs, anything in a browser on the new main, and a real Chromebook or screen reader. On the new main I ran only each patch's own tests and the ledger.

## 25 December 2026, 22:49 UTC: one hold of Enter is one submit: TAKE WITH CHANGES

**Covers:** `HELD-ENTER-ONE-SUBMIT`, `claude/lane-review-accessibility`, sha256 `fc8fde11630680d9f4e8c4ee4ec957f5ee5bf4ad1b8e35a1e524c5b4373e92a3` on `28507a816231`, and its cut on the third set, `c03a0d89f754f1ac80ba6327cb153b3d8cf1ad8c8b8797ebe3cff4a3351c484d` on `1d0c8fcc1c88` (same code, test and note lines). My trees are the lane's, `489dbbb4ea87` and `cae9bed9c8aa`. Ledger 0 for each; 18 of 18 on the first.

**The fault on main is real.** I held a real key (a headed browser on a virtual screen, the system's own key repeat, two seconds, about 34 repeats). On the base, one hold used all three tries of a relation mapping, and one hold in the last box of an exit ticket used its only try.

**The cure works on a quiet machine and not on a busy one.** It clears its mark on a timer of 0, trusting that the button's press comes inside the same key event. With a real key it does not: the browser is told of the key and then of its character, as two events, and the button is pressed on the second. On a busy machine the timer runs between them and the repeat gets through. The lane's browser test cannot see this, because its tool sends the two as one.

One two-second hold each, tries used:

| | wanted | the patch, quiet | the patch, processors busy | with my change, busy |
|---|---|---|---|---|
| Submit of a relation mapping, 8 holds | 1 | 1 in all (6 holds) | 3, 3, 3, 3, 2, 2, 2, 3 | 1 in all |
| the same, page slowed four times | 1 | 1 in all (6 holds) | 1 in seven, 2 in one | 1 in all |
| Last box of an exit ticket, 8 holds | 0 | 0 in all (6 holds) | 0, 0, 1, 1, 0, 1, 1, 1 | 0 in all |
| the same, page slowed four times | 0 | 0 in all (6 holds) | 0 in all | 0 in all |

**The change.** In `src/platform/interaction/answerEntryUx.js`, `watchHeldEnter`:

```js
  let held = false;
  let timer = null;
  const letGo = () => { clearTimeout(timer); held = false; };
  return {
    see: (event) => {
      letGo();
      if (!event?.repeat || event.key !== 'Enter') return;
      held = true;
      timer = setTimeout(letGo, 500);
    },
    letGo,
    repeating: () => held,
  };
```

In `src/QuestionEngine.jsx`, under `onPointerDownCapture={markStudentInteraction}` (which a test of main's pins as it is), add `onMouseDownCapture={heldEnter.letGo}`. So any new key or a mouse press clears the mark at once, and half a second clears it if nothing else does. The comment above the function says the press happens inside the same event; it must say what is true instead. The unit test's "a click or a new press afterwards" must ask for: still held 5 ms after a repeat; cleared by a fresh Enter, by a fresh Space and by `letGo`; cleared by itself after 600 ms; and the engine's new line. The browser test should send the key and its character as two events with 5 ms between them (`Input.dispatchKeyEvent`, `rawKeyDown` then `char`): sent so, the patch as it stands uses 3 tries every time, on a quiet machine too, and with the change 1.

**What I tried with the change.** The table's last column; straight after a hold, a click, an Enter and a Space each submit once; `afterLastMiss.mjs` whole, 334 checks, exit 0; 3,142 of 3,142 platform tests that name these files. Six breaks of my own go red; a seventh, the mouse line taken out, stayed green until I added the check named above. First load +0 on all three pages, no file changed. These ran on `28507a816231`; the change also applies on the new cut.

**The lane's five places.** 1: the check on the first run only is right. 2: this is the fault. 3: a hold on "Submit the same answers" uses one try and the box closes; a hold on Submit with unchanged answers uses none. 4: other hosts use the same two functions; read, not driven. 5: the nine tools hand over by the same function; read, not driven.

**Not run by me:** a real Chromebook, whose keyboard may space the two events differently; the lane's other browser jobs.

## 25 December 2026, 21:27 UTC: the new views' fifth patch, heard: TAKE WITH CHANGES, then the owner's yes

**Covers:** `5-NEW-VIEWS-STUDENT-HEARD`, `claude/lane-keyboard-names-new-views`, sha256 `2d291370400e50fe2f83d6a480f8c9fa862b0ef4cc8ebef574253796c78e48c3`, on the lane's four on `92c7fee40ce2`. My tree is the lane's, `222ae8825554`. Ledger 0 on its own parent; order test 14 of 14. All five also apply on pull request #1014's head as it is now, `28507a8162`.

I drove it at 1366 by 768, by keyboard, in today's view and the new one: a Test opened from its Test Cycle card, a practice test resumed, and one started. For the lane's three questions:

1. **The start screen's focus: right in all three.** The keyboard is on the test's name each time, and the page has not moved.
2. **Two mains on one page: yes, from a Test's card, in both views.** The card stands inside the page's own main area, so the start screen's new `main` is a second one inside it. On main today that screen has one. (The question screen has had two there since before this patch; that is not this patch's, but it is worth a row.)
3. **The spoken number: right.** It changes only once the server has given the question, it always matches the number in the header, it is said once for each move, and it is empty on the review page. If a question fails to open, the number stays where the student is; that last I read and did not drive.

**The change.** In `src/components/assessment/SecureExamContainer.jsx`: add `insideMain = false,` to the component's props; beside `startPaused` add `const Landmark = insideMain ? 'div' : 'main';`; and draw the start screen with `<Landmark ref={focusHeadingOnArrival} …>` … `</Landmark>` in place of `main`. In `src/components/student/TestCycleCard.jsx`: pass `insideMain` to `SecureExamContainer`. **What I tried:** with it there is one main in all six cases and the focus is unchanged (driven while the prop still had its first name, the only difference); 790 of 790 tests in every platform file that names these screens. (The name `mainLandmark` will not do: a test of main's keeps `mainLandmark={false}` for three teacher screens.) Please add a step that opens a Test from its card and asks for one main.

**Also run by me:** the lane's three new steps pass, with the rest of that file. First load +0 bytes on all three pages.

**For the owner, both student views, no switch:** "When a student opens a test, may the keyboard go to the test's name, and may a screen reader say 'Question 2 of 4' each time the question changes?"

**Not run by me:** `pass3-secure-screens` and the lane's other jobs, and a real screen reader.

## 25 December 2026, 21:01 UTC: the Test-in-class check reads the opened cards: TAKE

**Covers:** `TEST-IN-CLASS-READS-THE-OPENED-CARDS`, `claude/lane-review-student-chromebook-day` at `4b0b74140`, `slice-patches/on-692792e8/`, sha256 `ae545f715cfc7cb13beb95e65f5551425ac09fb41e862225f7fe1356c7c592d9`, on pull request #1014's head `692792e8d1e6`. My tree is the lane's, `be7ee58ef2f8`. Ledger 0. Tests only: seven lines added to `tests/browser/teacherWorkflow/testInClassJourneys.mjs`.

- **Is any old expectation loosened? No.** No line is changed or removed. The check presses open the students who are one line each on a phone, then asks everything it asked before. It also asks something new: that six are one line each there, and that nobody is anywhere else.
- **Run by me in a browser, behind the block:** as it stood on #1014's head, 3 of its 72 checks fail; with the patch 80 of 80 pass.
- **Three faults of mine in the live room, all red:** the fold on a laptop too (5 checks), a line that opens on nothing (3), and no fold on a phone at all (3).
- **To know:** "no sideways scroll" is now asked with the cards open, as it was before the fold existed. The folded lines' own width is not asked here.

## 25 December 2026, 20:51 UTC: joined set F, read as a whole, both forms: TAKE

**Covers:** `claude/lane-polish-fixes-teacher-data` at `a532cc981`, 17 files, applied by me with `git am` in order.

| Form | On | My end tree, the lane's | Ledger in one step | Verdict |
|---|---|---|---|---|
| `slice-patches/set-f-after-set-b/`, **the one to land** | set B's 50 files, `e52967820af1`, which I built from its folder | `fc6154ea2a12e7a815026b68c31bf9df79d3372d` | 0 from set B, and 0 from `92c7fee40ce2` | **TAKE**, once set B has its own word |
| `slice-patches/set-f/` | `92c7fee40ce2`, `4332f4695177` | `c5d8cfa666c82f4617c0413d8f36a37b364a794c` | 0 | **TAKE**, only if set B does not go first |

**Is every line its source's? Yes, by script, for all 17 files in both forms:** each added and removed line of code, test and note, and each ledger record by file, key, box and reason. **In the four joined records nothing is lost and no reason is changed.**

**Where set F meets set B:** the README names three source files. There are two more, a CI list (`scripts/lib/ciAreas.mjs`) and its test (`pass3BrowserDriversInCi.test.mjs`): each set adds its own line and both are there. In `StudentLearningProfileView.jsx` set B changes the layout and set F the words, side by side. I looked through all tests and scripts for a check that still asks for words set F takes away: none.

**The three parts I had not read before:**

- **13, "practice" in a Recovery:** one word in three places; the four expected sentences change with it, as strict as before. **For the lead: it is not the last "practise" on a student's screen.** My Math Path ("To open this skill, practise this first:", "Anything else you practise this week is extra."), the test card and the practice after a last miss still have it. No fault of this patch.
- **14, a section's name on one line:** the new student view only.
- **17, the question's dialog after leaving:** each of the three dialogs asks again whether its question is still the one on the page. I broke it three ways, all red.

**Run by me on the form to land:**

- Platform tests: 4,914 of 4,916 in 462 files, none skipped. **The two red ones are red on `92c7fee40ce2` alone,** which I checked: the count of built-in questions on the answer key, and the figures to match on worksheets. `choiceBoxKeysAreOptions` is red there too. All three are on the lead's list of nine, and all are the base's to mend.
- **The secure Test's server suites** on the emulator, behind the block, since file 1 changes a server file: 130 of 130.
- Browser: the Learning Profile on a phone (set B's check, with set F's words), levels on Home, the dialog after leaving, the new student view's screens, the standards page, and the Case review (40 runs): all pass. What the new CI step runs I ran earlier today on row 24's own tree: 53 checks, no findings.
- The repository's lint 0. No test is skipped, and none is taken away.
- First load by content, either form: sign-in +0, student Home 10 bytes less, teacher Home 1,886 less.

**At release:** file 1's seven server functions first, then the site. No rule, no index. File 16 changes one workflow.

**Not run by me:** the whole platform suite, the rest of CI's browser jobs, and any browser on the other form.

## 25 December 2026, 20:26 UTC: four lanes' cuts on the integrator's second set

**Covers:** the cuts below, applied from scratch in each lane's own order on `92c7fee40ce2` (tree `4332f4695177`). Every tree is the lane's. Ledger 0 for each and for each stack; own tests pass, none skipped.

| Lane | Patch | sha256 | Tree | Verdict |
|---|---|---|---|---|
| Chromebook day | `TEST-TIME-WARNING-WORDS` | `64c64d0125f1` | `3990990668e4` | CONFIRMED |
| | `RETRY-A-FAILED-TEST-SAVE`, now with its CI step | `3602d60439c0` | alone `85f429f3fd7c`, after the one above `5e1287bd4a7d` | TAKE |
| | `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` | `e417af21a5ac` | alone `c4121534e570`, after both `7a9bda76b45b` | CONFIRMED |
| Coordinator reports, off | `EV-1`, `EV-1-VITE` | `d079324785a6`, `5732286ef3f6` | `42b3c72718c4`, `94c4a6ad2273` | CONFIRMED |
| | `EV-1C`, `CR-1`, `CR-1-VITE`, the same files | | `eda0b53e5f4d`, `c622d34ae71a`, `b64874ccf4f9` | CONFIRMED |
| First hour | `new-view-keeps-shared-button-look-over-92c7fee40` | `052182002c60` | alone `e3b78c262cf9` | CONFIRMED |
| | the whole sixteen with it | | `e082f8458d87` | CONFIRMED |
| Solver, off | 1 | `14d7d9a374f7` | `ee825cc4b085` | TAKE |
| | 4 and 1B | `066a782b445b`, `38f4cf65c1a3` | `dac699ecc666`, `537f5dbbab7c` | TAKE |
| | the other eleven, and the records for one step | | last `42984b78bea9`, one step `cfb77dd834e8` | CONFIRMED |

**The Test's save and its CI step.** The app's lines and its own tests are the ones I took. New: one step in `pass3-secure-screens`, its driver listed in the CI areas, and a test that holds the step in its job. **I ran what the step runs, on this base:** 53 checks, no findings. The server keeps a device's verdict.

**Own numbers beside the new "nothing entered" rule.** They keep separate state, and neither clears the other's. Its browser check on this base: 21 checks, no findings.

**The solver's three edited tests, read as new:**

- **The three new story questions belong in. I tried to break the lane's judgment and could not.** Each asks the student to write the equation, then find n, exactly as "break-even" does, which is already in. The solver takes only what the student typed: a wrong equation (`5+3n=25+10n` for a story with a loss) is taken as readily as the right one, and nothing says which is right. Each of the three can be carried to its end from the equation its story tells. The test is stricter than it was: grades 7 and 8 are held by name, not by number.
- **One correction to the lane's words.** It says nothing changes for students without the calculator accommodation. For grade 8 it does: the tank story is offered to them too, 2 to 3. The test holds that number; a comment there and the lane's message say otherwise. Right for a course whose calculator is open to all, but the comment should say so at the next cut.
- **"At least 55 lessons", from 57:** the base holds exactly 55, two polynomial lessons having been taken out on purpose. The owner's sixteen are still held by name.
- **The base's "nothing was entered":** the lane read it right. It returns before anything of the solver's is written, and the second call only asks whether an answer is blank.
- 306 of 306 tests on the end tree.

**Not run by me:** first load on this base, CI's jobs, and the emulator suites.

## 25 December 2026, 20:13 UTC: the keyboard lane's four on the integrator's second set: CONFIRMED

**Covers:** `claude/lane-keyboard-names-new-views`, applied in order on `92c7fee40ce2` (`claude/pr-second-set-25-december`, tree `4332f4695177`). Every tree is the lane's. Ledger 0 for the four in one step; own tests pass, none skipped.

| Patch | sha256 | Tree | What differs from the cut I took |
|---|---|---|---|
| 1 | `e1c5cc10da1c` | `eab81abfa81a` | ledger records only |
| 2 | `b51307dd9a93` | `cd1e036370e4` | ledger records only; still once the owner accepts +18 bytes on teacher Home |
| 3 | `e2de1f7093a0` | `cbf3b5458a8d` | the same file |
| 4 | `7f79afa95021` | `6a760ca4498a` | records, and its own browser case; still once the owner says yes; lands with 1 |

- **The mended case, read as new: it is not looser.** It now names the row of tabs it reads, and asks for the same exact titles, 19 of them. **The longer wait hides nothing today:** I timed all 19, and the slowest title came in about a tenth of a second. The ten seconds are only for a busy machine.
- **Two breaks of mine, both red:** one title for every tab of a place, and no title of its own at all.
- **All seven of the lane's browser cases pass on this base,** run by me behind the block.

**Not run by me:** first load on this base, and CI's nine jobs.

## 25 December 2026, 19:50 UTC: one hold of Enter is one press, cut again: TAKE; the accessibility lane's seven on the new base: CONFIRMED

### `ONE-HOLD-IS-ONE-PRESS-TEACHER`: TAKE

**Covers:** `claude/lane-review-accessibility`, `slice-patches/`, sha256 `3ce4f99cabd55f86ea9f25ff2df1b4462584c1261711dd84a08809ec628cd884` (replaces `4a7b37ad0655`), on `6a770f227557`. My tree is the lane's, `e2b6c833addf`. Ledger 0; order test and own tests 16 of 16. It also applies on set A's end tree.

- **Both changes I asked for are in, and it works. I drove it.** Home's "Close", "Close Classwork" and "Open now", Enter held for 20 repeats, 1366 by 768, both teacher views: the "Are you sure?" box opens once and stays open, on Cancel. With the guard taken out, 11 times. The journey `heldEnter` passes at laptop and phone size, and fails at both without the guard.
- **Not in the place I named, and better:** in `DistrictConnectorBridges.jsx`, for every district. **First load +0 bytes on all three pages**, so there is no longer a question for the owner about size.
- **The lane's three points.** It starts a moment after the workspace, and if that file never loads a held key does what it does on main today: no worse. Administration is not covered; the note says so. The bridges are drawn in both of the workspace's ways of drawing itself, so no other teacher screen is without it.

### The seven, on `6a770f227557`: CONFIRMED

**Covers:** `slice-patches/on-1013/` 01 to 07, applied in order. End tree `f3f5c8f647ab`, the lane's. Code, tests and notes have the lines I took; every record keeps its box and reason. Ledger 0 for the seven in one step; own tests pass, none skipped.

| # | Patch | sha256 | Tree after it |
|---|---|---|---|
| 1 | `ATTENDANCE-FIRST-MARK-WORDS` | `ea9999dbfab0` | `17024e33b64d` |
| 2 | `ADD-A-REWARD-NOT-IN-ERROR` | `9a0652aaaea7` | `fe692f710f85` |
| 3 | `TEKS-PATHWAY-WORDS` | `fd081a095e8c` | `1ac52828a05b` |
| 4 | `ATTENDANCE-MARKS-ONE-MESSAGE` | `0ff027725f74` | `b119690ba5a1` |
| 5 | `TEKS-COURSE-CHOSEN-SAID` | `7bd8f8e59aa0` | `ab39f9416ce5` |
| 6 | `TEKS-PATHWAY-KEEPS-PLACE` | `26be613021e9` | `90fe89a4f480` |
| 7 | `REWARD-SUGGESTION-KEEPS-PLACE` | `1503d33237b3` | `f3f5c8f647ab` |

**04 shows ledger 1 on its own parent,** because it rewrites lines that 01 adds: they land together, in this order.

**Not run by me:** browser jobs on this base for the seven.

## 25 December 2026, 19:44 UTC: joined set A, faults, read as a whole: TAKE

**Covers:** `slice-patches/set-a/`, 14 commits, `claude/lane-review-accessibility` at `1a7bf82bef`, on the head of pull request #1013, `6a770f227557` (one server test's import differs from `3ddc815015ae`, nothing else). Applied by me with `git am` in order. **My end tree is the lane's, `9a30a5d3f4f508818ff731d9818bac6eb9ee9873`.** Ledger 0 in one step. The owner's yes: Q540.

**Is each part what its audit read? Yes, all 14.** I compared every added and removed line of each file with the source patch its README names, and each ledger record by file, key, box and reason: nothing lost, added or changed. Three parts are newer cuts than the ones listed at READY ON MAIN with the same lines; Recovery's third differs in one line of one test, a made-up address.

**Where parts meet:**

| Where | What I found |
|---|---|
| `secureExamNavigation.mjs`, the two calculator patches | both sets of steps are there; 700 of 700 in a browser |
| `teacherNext.css`, an iPhone's boxes and the rail | separate rules; 13 widths and 8 places, 0 findings; an iPhone's boxes 16, an iPad's as before |
| the secure Test pair | the second builds on the first, as cut; 17 of 17 on the emulator |
| **My Math Path's kept answer beside Recovery's** (the lane's open question) | They do not treat a kept answer alike, and need not. The Path's copy stays on the device, only fills the box again, and is never handed in. Recovery's is saved to the account and is what gets turned in. Their names cannot meet, and neither clears the other's |
| **Attendance's day to come beside the Discipline Tracker** (the other open question) | I drove both in one sitting, new view, 1366 by 768: tomorrow offers no mark and says so; Enter held on "Tardy" for 14 repeats makes 1 record, and one more press makes 2. With both cures taken out: 24 marks offered for tomorrow, and 15 records |
| Recovery's new heading beside the secure Test's boxes | the new words are for Recovery only; a secure Test keeps its own |

**Run by me on the end tree:**

- 196 platform test files (every one the set changes, and every one that names a shared or central file of it): 2,368 of 2,368, none skipped.
- **The emulator suites the lane had not run here,** behind the block: Recovery 34 of 34, the rules files for it 10 of 10, the secure Test's questions 17 of 17, the district jobs 15 of 15. None skipped.
- Browser: the two rows above, and My Assignments in the new student view, the Path's marked choice, and the calculator on a small phone (129 checks): all pass.
- The repository's lint 0. No test of main's is removed, skipped or loosened. The few lines that change in old tests follow a line that moved, or ask for more.
- First load by content: sign-in 6 bytes less, student Home 284 less, teacher Home 280 less, as the lane says.

**At release** (from the parts, checked against the diff): the server functions of Recovery before the website; no rule or index changes. The secure Test's content file changes too, and how it reaches a live Test is for its lane to say.

**Not run by me:** the whole platform suite, the rest of CI's browser jobs, Safari and Firefox. I did not sweep the secure Test's marking again: its audit did, and its lines are unchanged.

## 25 December 2026, 19:16 UTC: EV-1 with the test I asked for: CONFIRMED, switched off

**Covers:** `EV-1`, `claude/lane-coordinator-reports-design`, sha256 `38937b6fd0b466bdc3893a721d54b7d721c0398cf5a70fced9618dc799e455e3` (replaces `ae343c1e5988`), on `3ddc815015ae` after `361d9b948e39` and `33c8543595dd`. My tree is the lane's, `8ffd64220bbd`; with `EV-1-VITE` and `EV-1C`, the same files as before, `fa3755ae5ffe` and `21b6b0615900`. Ledger 0 each, own tests pass, none skipped.

One file differs, `tests/platform/lessonWorkLeavesPathAlone.test.mjs`: it opens the Progress tab with the switch off and on. The break that had stayed green is now red. Nothing is owed from my reading. The full suite and the CI jobs are the lane's.

## 25 December 2026, 19:12 UTC: teachers' screens count lessons (EV-1), on the new base: TAKE, switched off

**Covers:** `claude/lane-coordinator-reports-design` at `e7ff079d55`, `slice-patches/`, on `3ddc815015ae` after `LEARNING-PROFILE-FITS-A-PHONE` `361d9b948e39` and `DOK-NUMBER-ON-ONE-LINE` `33c8543595dd`, which I did not audit here. Every tree is the lane's. Ledger 0 for each and in one step; own tests pass, none skipped.

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `EV-1` | `ae343c1e5988` | `b04b82270f39` | TAKE, switched off |
| `EV-1-VITE` | `5d5eb1b8d04c` | `0e76b3464c3c` | CONFIRMED, same lines |
| `EV-1C` | `ef0ad3d73684` | `0a59d3775d21` | CONFIRMED, same lines |
| `CR-1`, `CR-1-VITE`, on the base alone | `9ed141a306b7`, `537bb239039e` | `115fd5f2487f`, `2889f00ae003` | the trees are right; the same files as before |

- **Switched off, nothing is there.** Built with the three patches and without them, file names held still: 813 files, none different.
- **The new code, switched on.** The Progress tab reads levels with lessons counted. The two notes on the My Math Path tab read the uncounted ones, as they must. In the list, "Math Path" says "Establishing baseline" only when Mastery beside it does show a level; otherwise the dash stays, as on main.
- **The one changed expectation** (`lessonWorkLeavesPathAlone.test.mjs`, the list's word with the switch off is now a dash) is main's own change. The test is stricter than before: it also holds the notes on the Path tab.
- **The layout test that was taken out** is not missed: row 508's patch does that work for everyone, and its own test holds it.
- **I broke it three ways; two went red.** Not caught: the Progress tab going back to the uncounted levels. The code is right; nothing in the tests asks for it. **For the next cut, before the switch is ever turned on:** in the same test file, open that student's Progress tab with the switch off and on, as `pathTabOf` does for the Path tab, and ask that the section starting "Domain readiness" differs. I wrote it and tried it: 5 of 5 on the patch, red on that break.
- **In a browser with the switch on,** both teacher views, five sizes, 1366 by 768 among them: every check of `lessonWorkProfile.mjs` passes.

**Not run by me:** the CI jobs with the switch on, and the full suite.

## 25 December 2026, 19:06 UTC: the first-hour lane's sixteen, a file patch, and the Library three again

### The first-hour lane's set of sixteen: CONFIRMED, its two new parts TAKE

**Covers:** `claude/lane-review-teacher-first-hour` at `da3084811`, the sixteen in the order of its section "THE SET OF SIXTEEN", on `3ddc815015ae`. Every sha256 is as listed there. My end tree is the lane's, `5ad5b4fbde36`. Ledger 0 in one step; 108 of 108 tests (their own files and the order test), none skipped.

- **`new-view-keeps-shared-button-look-over-1013` `4ac2274ce442`** (alone `06a524f912a2`), which set B now carries: CONFIRMED. The same lines as the cut I took.
- **`bell-times-not-in-use-over-1013` `39f093696fa2`: TAKE** (Q347). Bell times saved for a period with "Meets" ticked on neither day are said to be not in use yet; they are still saved. A save that fails says main's sentence. I broke it three ways, all red.
- **`open-administration-form-f-rest-over-1013` `442a894b8557`: TAKE** (Q166, Q170). The button to Administration is offered only to the account that has that screen; Home and the class bar say that an administrator must do it. One break, red. Its words test for the class bar reads the source; its browser journey opens the screens.
- **The other thirteen:** seven are the files I took. Six others have the lines I took, with new records or, for `grades-caught-up`, without its long note.
- **Checks of main's that change, each named and as strict or stricter:** the "all caught up" check now holds both sentences whole; the count of new-view pieces goes from 12 to 13, with the thirteenth named beside it; one pattern of the Grades screen follows its new line; C9 and N add steps.
- **Browser, run by me on the end tree, behind the block:** journey N at two sizes, the colleague's class C1 to C12, and the Grades check on laptop and phone: all pass.
- **Not run by me:** its other browser jobs, and first load, which the lane gives as 755 to 818 bytes less on each page.

### `TEKS-FILES-TEXT-COLUMNS`: TAKE

**Covers:** `claude/lane-demo-evidence-screens`, sha256 `4c6ae39ee4dd7d36c89da5ec531274f314294262f2a0dcd1926e291865fec30f`, alone on `3ddc815015ae`; tree `14e435798384`, the lane's; ledger 0; 16 of 16 tests. The file's text columns are written safely.

### `AFTER-SET-B-THREE`, cut again: CONFIRMED

**Covers:** sha256 `1c6b14c4c409713244cda5cba72148a02ce1d07270c7e19d26df7445417fdbc7`, on set B's new end tree `772cf6f344e3`, which I built from its 50 files; tree `d4f0eaec4a72`, the lane's; ledger 0; 112 of 112 tests. The same lines as before. The review before assigning in it still needs the owner's yes.

## 25 December 2026, 18:59 UTC: evidence's support line and second set, and the Library's three after set B

**Covers**, each applied from scratch; every tree is the lane's; ledger 0 for each file on its own parent; own tests pass, none skipped:

| Patch | sha256 | On | Tree | Verdict |
|---|---|---|---|---|
| `CASE-REVIEW-SUPPORT-LINE` | `47bddc72e3cb` | row 18's end tree `d53738780066` | `b0f9a33ac702` | TAKE (O51) |
| `SET-2-OWNER-GATED-AFTER-ROW-18` | `ef332599a6cd` | the one above | `5ec87bd92f8b` | TAKE once the owner says yes to each part |
| `AFTER-SET-B-THREE` | `422cdd6ad0e2` | set B as its finisher has it, 49 files, `25a2b014ac67` | `31718b84b150` | TAKE; the review before assigning in it still once the owner says yes |

### Evidence

- **Support line.** It joins #1013's new sentence under a support: both show. A support with nothing that MathMaster can count is no longer listed there. The Supports tab still lists it.
- **"Answers wait for the teacher", everywhere in the Case review.** The three expectations taken out of `caseReviewWaitingWords.test.mjs` said that the status, the counts and the facts did NOT change. They are what this part changes, and the new test asks for the new answers just as strictly. With nothing waiting, no word changes. I ran the lane's emulator test through the real server functions, behind the block: it passes, and an answer the teacher declines is counted as not counted.
- **After a teacher declines,** the fact offered for copying reads "MathMaster records no answers on 1 assigned activity whose final cutoff has passed", as on main today, though one arrived and was not counted. Completion and the Timeline say so; the sentence alone does not. For the lane to put to the owner, not a fault of this patch.
- **The files from Mastery name the class.** One column more, last, in the two student files; every other column where it was. The same students as before. A student whose class is not the teacher's gets an empty cell.
- **The other parts** have the lines I took before, but for one label in the unfinished line, "waiting for a decision".
- **I broke it eight ways; seven went red.** The one that did not: the fact that gives a student's own due date, left out for a lesson whose answers wait. The code is right. At the next cut, ask in `caseReviewAnswersWaiting.test.mjs` that a waiting lesson with an individual due date still has that fact.

### Library

- **Plane Space's name, and the review before assigning:** the lines I took, no more.
- **O49, a lesson pressed in the Library opens at that lesson.** One import line differs from the cut I took. **Beside #1005's dates form: two separate paths, the lane is right.** "Assign to class" clears the Library's request before it opens the form, so only the form takes the keyboard.
- **Driven at 1366 by 768, by keyboard, in both teacher views,** two lessons each, and in the new view with and without a class chosen: each time the lesson is on screen with the keyboard on its name. With another class chosen the page says "Opened from Library · not given to this class". "Assign to class" puts the keyboard in that lesson's dates form.

**Not run by me:** first load, the browser jobs, and set B itself, which another audit reads.

## 25 December 2026, 18:53 UTC: one hold of Enter is one press: TAKE WITH CHANGES; teacher data's twelve on the new base: CONFIRMED

### `ONE-HOLD-IS-ONE-PRESS-TEACHER`: TAKE WITH CHANGES

**Covers:** `claude/lane-review-accessibility` at `415d8d7126`, `slice-patches/`, sha256 `4a7b37ad0655019e9f19f8844ea65f43a99bd112cb55d6a12dda11a1a777f5e8`, on main `ec2d0ec5700a`. My tree is the lane's, `0cb04e700d17`. Ledger 0; order test and own tests 16 of 16. **It does not apply on `3ddc815015ae`** (ledger records), so it needs a new cut in any case.

**The fault is real.** On main, Enter held on "Close period" for 13 repeats left the period where it began.

**Change 1, the guard does not reach the "Are you sure?" box.** That box is drawn by the site around the workspace (`src/ui/Toast.jsx`), not inside it, and it opens on Cancel. I held Enter on Home's "Close", "Close Classwork" and "Open now", at 1366 by 768, in both teacher views:

| | The box opened | At the end |
|---|---|---|
| Main | 11 times | open |
| This patch | once | shut: the next repeat pressed Cancel, so nothing happened and nothing was said |
| With my change | once | open, on Cancel, waiting for the teacher |

Nothing was saved in any of them: it is safe, but a press held a little too long looks like a dead button. In `src/app/teacher/TeacherWorkspace.jsx`, take `onKeyDownCapture={oneHoldIsOnePress}` off the outer `div`, and beside the other effects (line 323 on main) add:

`useEffect(() => { document.addEventListener('keydown', oneHoldIsOnePress, true); return () => document.removeEventListener('keydown', oneHoldIsOnePress, true); }, []);`

The second platform test must then ask for that line in place of the `div`'s, and the browser journey should hold Enter on "Close Classwork" too and find the box still open.

**Change 2, the lane's journey `heldEnter` fails as written, with the guard and without it.** It waits for "Close period" before it opens the fold that hides it, and a hidden button is not found. Open the folds first (after the page's heading has come), then wait. With those lines in that order: passes with the lane's guard, passes with mine, and fails without either.

**The lane's three questions:**

1. **A button that should repeat?** I found none that saves or moves anything by a held Enter. In the maths tools a held key on an on-screen button no longer types more than once, in the teacher's screens only.
2. **Does anything rely on seeing the repeat?** No. The code that reads "already handled" uses it for Escape and Tab, or to leave Enter alone.
3. **Dialogs drawn elsewhere:** those the workspace itself draws are covered, as the lane says. The "Are you sure?" box is the exception.

**Not covered, before or after:** a held Enter in a text box that sends a form. By reading only.

**First load by content:** teacher Home +68 bytes with the lane's guard, +98 with my change; sign-in and student Home +0. That is the owner's to accept: "May the teacher's Home load 98 bytes more, so that a held Enter key counts once on every teacher button?"

### Teacher data, row 21, on `3ddc815015ae`: CONFIRMED

**Covers:** the twelve in the table at the top of `docs/handoffs/lanes/polish-fixes-teacher-data.md`, `claude/lane-polish-fixes-teacher-data` at `2396b85522`, applied in that order. Every tree is the lane's, the last `d4c40b32c082`. Ledger 0 for the set in one step.

- **Nothing of the base's was lost.** Outside the ledger's records, each patch adds and removes the very lines I took before, and each applied without help. In the seven files that moved, that leaves every line of the base's in place.
- `03-HOME-CARD-OWN-RETESTS` has the same lines in another order (its note), and `PROCTOR-MONITOR-WORDS` is the cut I took at 16:51 UTC, not the one before it.
- **The twelfth, `STUDENTS-INTRO-WORDS` `cf50b948af18`:** the lines I took before; the owner's yes is Q347, row 155.
- **Tests:** 342 of 342 (their own files and the order test), none skipped, with the server package the new base adds.

**Not run by me:** first load, the browser jobs and the two emulator suites, which the lane has running.

## 25 December 2026, 18:44 UTC: six lanes' cuts on the new base `3ddc815015ae`

**Covers:** the cuts below, each applied from scratch in the lane's own order on `3ddc815015ae` (the head of pull request #1013, tree `5093e2820604`), except the two marked. Every tree is the lane's. Own tests pass, none skipped. Ledger 0, but for keyboard patch 4 on its own parent (it lands with patch 1; the set of four is 0 in one step).

| Lane | Patch | sha256 | Tree | Verdict |
|---|---|---|---|---|
| Keyboard and names | 1 | `5db39dd1eeae` | `6c159f4a3581` | CONFIRMED |
| | 2 | `16868678c8c1` | `20d980c5da35` | CONFIRMED; still once the owner accepts +18 bytes on teacher Home |
| | 3 | `e2de1f7093a0` | `42d1141e33ad` | CONFIRMED: my stricter line is in, and passes |
| | 4 | `fc70c9baa0ea` | `6d1be7be6276` | CONFIRMED; still once the owner says yes |
| Evidence screens (set B, row 18) | `SET-1-ROW-37-AND-EXPORT-BUTTON` | `ff2571ef8708` | `50b92649de40` | CONFIRMED |
| | `SET-1B` | `f72d06e5f022` | `9aa123a36c05` | CONFIRMED, same file |
| | `CASE-REVIEW-WAITING-WORDS` | `1cc54879a805` | `d53738780066` | CONFIRMED, same file |
| Polish top twenty | rows 34 to 36 | `a9a4302e2e0c` | `aaa30a58bd40` on the contacts set | CONFIRMED |
| Solver | 3A | `8a43ebb5ec64` | `6f3a117fdae7` | TAKE, switched off |
| | 5C, 5D, and the records for one step | `0611485aed5f`, `e16c69b59f51`, `9c4ae480dd4c` | `245fc814c69e`, `a2b9718ca93e`, `10d588799014` | CONFIRMED: places and records only |
| | the other eleven | the same files | last tree `4f07c8935b19` | CONFIRMED |
| Chromebook day | `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` | `2ce175e1709d` | `de6e1305a0a6` | CONFIRMED |
| | `PATH-KEEPS-TYPED-ANSWER` | `2ca300b1261e` | `e88a6988951a` | CONFIRMED |
| | `WARMUP-CLOSED-WORDS` | `e76809147721` | `569867085c44` | CONFIRMED |
| | `TEST-TIME-WARNING-WORDS` | `ea364b36bb45` | `d33c55b4b935` | CONFIRMED |
| | `RETRY-A-FAILED-TEST-SAVE` | `f3651fb894cb` | `8869370ba49f` | CONFIRMED |
| | own numbers, Test time and the retry together | | `82996ccf6e5f` | ledger 0 in one step |
| Assignments and Library, on `6542e086487e` | `HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS` | `0e114b97c210` | `80d7a677a886` | CONFIRMED; still once the owner says yes |
| on the fourteen there | `AFTER-THE-FOURTEEN-PLANE-SPACE-NAMED` | `79508610f3b8` | `555bb13a3170` | TAKE |

**What I read beyond the records:**

- **Keyboard.** #1013 rewrote the lesson card that patch 2 changes. On this base I ran the lane's seven browser cases again (7 of 7) and main's refused controls (14 of 14). My run of the new teacher view journeys was stopped early by me, so on this base they are the lane's.
- **Evidence.** The one changed import joins both sides. The matrix now has three sentences above it, on the weights, on the server's record, and on unanswered questions. They do not contradict each other.
- **Rows 34 to 36.** The code lines are the ones I took. The new podium for one or two players changes the columns, not the lines that cut a name. Not driven again.
- **Solver 3A.** The import line is main's; the solver's own is unchanged under it. The two new held-work cases stop in two places the old ones did not reach (`unreadable-response`, `family-pin_mismatch`), and a break of mine at the second goes red. **Plane Space's hold: the lane is right.** I put a Plane Space question through the same test in scratch: held as `plane-space-off`, with nothing of the solver's added, whatever the flag. 306 of 306 tests on the end tree.
- **The Test's save and the new focus on the finished screen.** The two do not meet: the focus moves once, when the finished screen appears, and what the retry tells that screen is set before it. 281 of 281 tests in every file that names this screen. The server keeps a device's verdict.
- **Library.** Both of my breaks that had stayed green now go red. "Plane space" is seen only once that tool is switched on, and its test is red without the line.

**Not run by me here:** first load on this base, CI's jobs, and the emulator suites.

## 25 December 2026, 18:31 UTC: keyboard patches 2 and 3, cut again: TAKE both, patch 2 once the owner accepts 18 bytes

**Covers:** `claude/lane-keyboard-names-new-views` at `e7b60e148`, on main `6542e086487e`. My trees are the lane's:

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| 1 | `a9c2b21f47ee` (same file as before) | `2cf034e2bc26` | CONFIRMED |
| 2 | `f973c54f1b60` | `017e6caa9b77` | TAKE once the owner accepts +18 bytes on teacher Home |
| 3 | `08329494546a` | `09d0519ac251` | TAKE |
| 4 | `fc70c9baa0ea` (same file as before) | `171480838596` | CONFIRMED, still once the owner says yes |

My earlier words on `f1c3a3239776` and `cc392a1d52b8` are void with those cuts. I had read them without running main's own journeys, which is where they failed.

- **What changed.** Patch 2: the buttons on Home's lesson card keep main's names, and a group round each row says which section of which lesson. Patch 3: Find's box is a plain search box again. Nothing else but words in ledger records and the case.
- **No check of main's was edited: confirmed.** The four patches change one test file main already has, `tests/browser/newStudentViewBarText.mjs` (patch 1). It gains a new part at the end and a longer closing sentence; no old line of a check is touched.
- **Main's own journeys, run by me on the end tree:** refused controls 14 of 14, laptop and phone; new teacher view 27 of 27 at 1366 by 768, light; the accessibility certification of teacher Home and of Find, empty and with results, at both sizes: 0 violations.
- **The lane's seven browser cases:** 7 of 7. Own tests pass, none skipped. Ledger 0 for the whole set in one step. Patch 4 shows 1 on its own parent, because it rewrites lines patch 1 adds: the two land together.
- **I broke it five ways; four went red.** The fifth did not: Find's box always pointing at the first result while the arrows move on. The code is right; the case is too weak to say so.
- **For the next cut** (not a reason to wait): in `tests/browser/accessibilityFixes/cases/new-views-find.mjs`, `chosen` should look for the result that is both pointed at and marked as chosen:
  `document.querySelector(\`#\${document.activeElement.getAttribute('aria-activedescendant')}[aria-selected="true"]\`)?.innerText` in place of `document.getElementById(…)?.innerText`. I tried it: green on the patch, red on that break.
- **First load by content:** sign-in and student Home +0, teacher Home +18 bytes, all from patch 2.
- **On the new base, `3ddc815015ae`:** 1, 3 and 4 apply as they are; patch 2 clashes in its ledger records only as far as git reported, and needs a new cut.

**Not run by me:** the rest of CI's nine jobs, the new teacher view at phone size and in dark, a real screen reader, Safari and Firefox.

## 25 December 2026, 18:21 UTC: Review before assigning speaks of the lesson in front of it: TAKE once the owner says yes

**Covers:** `HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS`, `claude/lane-polish-fixes-assignments-library`, `slice-patches/assignments-library/`, sha256 `dd83d6dd57b9fbe74ff94fa929768360ce186d241be757498b3b4129beee7f4d`, on main `ec2d0ec5700a` (polish walk rows 60, 61, 62, 73, 117). My tree is the lane's, `47597ab5b941`. Ledger 0; order test and own tests 84 of 84, none skipped. It also applies cleanly on main as it is now, `6542e086487e` (tree `8b551479c9ef`); I ran nothing on that tree.

- **Can a hidden box lose a setting a save relied on? No.**
  - Warm-Up and DOL: main already showed one sentence, and no boxes, for a lesson without the section, and the save already writes both windows as off. Only the sentence goes.
  - Practice date: this box is newly hidden when a lesson has no Practice. A date already stored stays stored, and the posting plan uses it only for Practice sections, so it does nothing there.
- **Are the new sentences true?** I checked two in the code. A DOL's result is shown once that question is finished. With no planned times the Walkthrough timer starts at 0:00 and the teacher adds time.
- **The four older tests with moved expectations** are as strict as before, each with its reason beside it. The answer-key check's line still wins over the new Library line, and the test goes red if it does not.
- **I broke the code 14 ways; 12 went red.** Two did not: the DOL's sentence replaced by the quiz's, and the program's own word put back in the student preview's "Feedback:" line. The code is right in both places; nothing in the tests holds it there.
- **For the lane's next cut** (not a reason to wait): in `tests/platform/reviewSaysWhatTheLessonHas.test.mjs`, after the loop over `ACTIVITY_POLICIES`, add
  `assert.equal(feedbackWords(ACTIVITY_POLICIES.dol.feedback), 'students see how they did as each question is finished');`
  and the same for `practice` with `'students see right away how they did'`. I tried it: 7 of 7, and red with the wrong DOL sentence. The preview line needs a case that opens the preview.
- **On screen, 1366 by 768, both teacher views:** a real lesson file, and a quiz of three questions made from it, brought in through Create and Assign (new view: Plan, then Assignments). All four steps, with the student preview open. The quiz asks nothing about a Warm-Up, a DOL or a Practice date; the full lesson asks about all three. No program word was left in the lines I searched for, and the page is never wider than the screen. With a class chosen the old "Ready to create" line is back.
- **First load by content:** sign-in, student Home and teacher Home all +0 bytes, no file changed.

**The owner's question:** "When you review a lesson before assigning it, may the page leave out the Warm-Up, DOL and Practice date boxes the lesson has no use for, say 'Ready to save to your Library' when no class is chosen, and use plain words in place of the program's own?" There is no switch: every teacher would see it.

**Not run by me:** CI's jobs, a phone, Safari and Firefox.

## 25 December 2026, 17:04 UTC: a held key is one violation, on main's tip: TAKE (O85)

**Covers:** `DISCIPLINE-1-HELD-KEY-ONCE`, `claude/lane-review-accessibility`, `slice-patches/on-main-bbd2fce5/`, sha256 `eed0dcc1eab3`, on main `ec2d0ec5700a`. My tree is the lane's, `53da636e044c` (on `bbd2fce5a9fd`, `92f24f65eacf`). Ledger 0; order test and own tests 18 of 18. Read again on its own, since it no longer stands on another patch.

- **The fault is on main, in both teacher views.** I held Enter on a violation button for under a second: 26 records for one student. With the patch: 1. Two separate presses still make 2. A key held on Undo asks the server once.
- **Is any violation button outside the handler? No.** The student's row holds the only buttons that record a violation, and Undo, "Send again" and "It was recorded" with them. The handler is on the row.
- **A neighbour with the same fault by reading, not part of this patch:** "Log as sent", in the family message under the list, writes a contact each time it is pressed, and nothing stops a held Enter there. My scene did not show that button, so I have not seen it happen. It is on main today and worth a row of its own.
- The note and two record reasons still say "waits for the owner's yes". He gave it on 25 December (O85). Words only, for the lane to bring up to date when it next cuts; no reason to cut again.

**Not run by me:** first load, and CI's jobs, which the lane has running; Safari and Firefox.

## 25 December 2026, 16:51 UTC: the keyboard's place, cut again on main: TAKE, and a correction of mine

**Covers:** `1-NEW-VIEWS-KEEP-KEYBOARD-PLACE`, `claude/lane-keyboard-names-new-views` at `36da2336c`, sha256 `a9c2b21f47ee68da85a6a57f4990fa00a68f21e45d6918066e6bf42d6f7c01fa`, on main `ec2d0ec5700a`. My tree is the lane's, `875906782664`; with files 2, 3 and 4, unchanged, `f6b9c89b9039`. Ledger 0 for it and over the four in one step; order test and own tests 30 of 30.

- **Both faults are mended,** with my change as I wrote it and a comment. Each has a test now: a button that says something else after the save sends the keyboard to its row, and someone who pressed elsewhere is not brought back.
- **My mistake.** At 16:40 UTC I wrote that no browser case opens the student's view. One was in the patch I read: four keyboard steps at the end of `tests/browser/newStudentViewBarText.mjs`, which CI runs. I missed it. I have now run that file: all four pass, and the rest of it does.
- Six of the lane's browser cases for the four patches, run again: 6 of 6.

**The other three stand as I wrote:** 2 once the owner accepts 52 bytes, 3 TAKE, 4 once the owner says yes; 4 lands with 1. **Not run by me:** CI's nine jobs, which the lane has running; Safari and Firefox; a screen reader.

## 25 December 2026, 16:47 UTC: Case review's waiting words, and the solver's fourteen, on main: both TAKE

### 1. `CASE-REVIEW-WAITING-WORDS`: TAKE (O50)

**Covers:** `claude/lane-demo-evidence-screens` at `ebef07a930`, sha256 `1cc54879a805`, on main `ec2d0ec5700a`. My tree is the lane's, `14d3cc5ee4b5`. Ledger 0; order test and own tests 19 of 19. Read as new code.

- While a closed lesson's answers wait for the teacher, its status reads "Answers waiting for a decision", not "Missing", and its unanswered questions "No answer counted": on the screen, in print and in the file.
- **On the emulator, run by me:** a real late answer, held, then listed, then declined: Missing, then waiting, then Missing again. No answer leaves the server.
- The server sends one more number for each lesson. A page without the server's change, and the server's change without the page, each read as today.
- **What will still look odd, and the note says so:** Summary counts that lesson as "missing (no answers…)" beside it. That waits for the owner's word on the larger patch.
- It needs a server release: `loadStudentCaseEvidence`.

### 2. The solver as a support, fourteen patches: TAKE, switched off (O38; O9, second half)

**Covers:** `claude/lane-solver-anywhere-design` at `f0f18f6bc`, `slice-patches/restack-bbd2fce5/`, the table in `ROWS.txt`, on main `bbd2fce5a9fd`. I rebuilt all fourteen in order: every tree is the lane's, the last `3299c8e3ab1c`; with the records for one pull request `a48706f90970`. Ledger 0 at each step and in one step; the order test and each patch's own tests pass, none skipped.

- **3B, `c75de707fe19`, in the grading code: CONFIRMED.** Main gave the same function one more argument. Both are there now, by name, in both places; no other line of the patch differs from the one I took.
- **1B, `454fc6742d81`: CONFIRMED.** One line more in its test: the scan also reads the file main moved five lines to.
- **4, 5B, 5C and 5D: CONFIRMED,** the same lines. **0, 1, 2, 3A, 5A, 5E, 5F:** the same files.
- **6, `552c7b67ef5f`, new: TAKE.** Once students have work the switch stands as the lesson is stored and cannot be pressed, with one sentence that says why and what to do. If the teacher moved it before that was known it goes back, and nothing else in the review does. My three breaks (it shows the teacher's move, it is not locked, it is never put back) are each red.
- **First load by content:** 0 bytes, no file changed, on all three pages. The switch is off for every district.

**Not run by me, and the lane has them queued:** the near tests, the tool job, the nine emulator suites that mark work, the browser jobs with `polish-screens`. 3B touches marking, so its emulator suites must be green before READY.

## 25 December 2026, 16:40 UTC: the keyboard lane's four, one with a change; four more lanes' files, on main's tip

**Bases:** main `ec2d0ec5700a` unless said; it differs from `bbd2fce5a9fd` by #1006 alone, three files, none of these patches'. Every tree rebuilt; where the lane gave a tree on `bbd2fce5a9fd` I rebuilt or compared that too, and it is the lane's. Ledger from main 0, order test and own tests pass, none skipped, for each. **Each still owes its lane's CI jobs with `polish-screens`.**

| Lane | Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- | --- |
| Keyboard and names, `221c8e955` | `1-NEW-VIEWS-KEEP-KEYBOARD-PLACE` | `f886e72f55b6` | `c936d9b9c957` | **TAKE WITH CHANGES**, below |
| | `2-NEW-VIEWS-NAMES-SAY-WHO` | `f1c3a3239776` | `e1e80e4640b6` | TAKE once the owner accepts 52 bytes |
| | `3-NEW-VIEWS-FIND-HEARD` | `cc392a1d52b8` | `aed878f6ac83` | TAKE |
| | `4-NEW-TEACHER-VIEW-PAGE-TITLES` | `fc70c9baa0ea` | `14f1c23bbb52` | TAKE once the owner says yes; lands with 1 |
| Assignments, Library | `APPROVED-FOURTEEN-TOGETHER` | `1407cd49327b` | `50573e0dfdea` | TAKE, my parts (O45 to O48, O3 as O64, T15): the parts I read, with my one word changed. It replaces the Twelve |
| Teacher data | `PROCTOR-MONITOR-WORDS` | `92ca2c59c404` | `413162b7486d` | TAKE (T14): the sentence names three buttons that are there, and the five minutes only where they are offered |
| First hour | the set of twelve, on `bbd2fce5a9fd` | its page's table | `2147b52cb4ba` | CONFIRMED: twelve files in order, order test after each; the four new cuts have the lines I or audit one read |
| Evidence screens | `GRADEBOOK-SAYS-WHAT-IT-KNOWS` | `32159c3d3795` | `fec1f0668b29` | TAKE once the owner says yes |
| Chromebook day | `RETRY-A-FAILED-TEST-SAVE` | `37ed2a01b8a6` | `9278eadd9ceb` | CONFIRMED (O24): no line of the app differs. The server keeps a device's verdict |

### The keyboard's place: two things to mend

The browser cases of the lane pass, 35 of 35 with the older ones. I put the watcher on a bare page of my own and tried 13 ways a press can go. Ten are right: a row removed leaves the keyboard on the next row and on no button, a screen that places its own is left alone, a held Enter presses once. Two are not, and both break what the file says of itself:

1. **It can land on another job's button.** When a screen uses the same button again for something else after a save, the keyboard goes back to it. A second Enter then pressed "Count B" where A had been counted, and "Delete all" where "Submit" had been. I have not found a screen of ours that does this today; many of our lists reuse rows by place, so one may.
2. **It takes the keyboard back from a person who chose to leave.** Press Save with the mouse, click on the page while it saves, and the keyboard is put on Save again.

**The change, in `src/platform/interaction/keyboardPlace.js`, tried:**

```diff
@@ -44,6 +44,9 @@ export const trailOf = (element) => {
   return trail;
 };
 
+const nameOf = (element) => [element.getAttribute?.('aria-label') || (element.matches('input, select, textarea, math-field') ? '' : element.textContent),
+  ...(element.getAttribute?.('aria-describedby') || '').split(' ').map((id) => (id && element.ownerDocument?.getElementById?.(id)?.textContent) || '')].join(' ').trim();
+
 const ROW = 'li, tr, [role="listitem"], [role="row"]';
 const headingIn = (element) => [...(element?.querySelectorAll?.(HEADING) || [])].find(drawn) || null;
 
@@ -102,6 +105,7 @@ const put = (element, { reveal }) => {
 export const createKeyboardPlace = (doc) => {
   let last = null;
   let trail = [];
+  let called = '';
   let lostAt = null;
   let keyDown = false;
   let byKeyboard = false;
@@ -112,13 +116,15 @@ export const createKeyboardPlace = (doc) => {
     if (nowhere()) return;
     last = doc.activeElement;
     trail = trailOf(last);
+    called = nameOf(last);
     lostAt = null;
     wasOff = false;
   };
   return {
     remember,
     onKey: (down) => { keyDown = down; if (down) { byKeyboard = true; remember(); } },
-    onPointer: () => { byKeyboard = false; },
+    // A press somewhere else is a choice: the keyboard is not taken back from there.
+    onPointer: (target) => { byKeyboard = false; if (last && target && !last.contains(target)) forget(); },
     // The browser says so when a control loses the keyboard because it was switched off: a quick save is over before the next look.
     onLeave: (element) => { if (element === last && switchedOff(element)) wasOff = true; },
     look: (now) => {
@@ -132,7 +138,8 @@ export const createKeyboardPlace = (doc) => {
         wasOff = true;
         if (switchedOff(last)) { if (now - lostAt > SWITCHED_OFF_WAIT_MS) forget(); return null; }
         if (keyDown) return null;
-        const back = last;
+        // Back on, but it says something else now: another job, or another row's. The part of the page it is in, then.
+        const back = nameOf(last) === called ? last : landingFor(trailOf(last)).target || last.parentElement;
         // A finger's press gets no answer box back: focusing one opens the phone's keypad over the page.
         if (!byKeyboard && back.matches('input, textarea, math-field')) { forget(); return null; }
         put(back, { reveal: false });
@@ -161,7 +168,7 @@ export const startKeyboardPlace = (win = window) => {
   const onLeave = (event) => place.onLeave(event.target);
   const onDown = () => place.onKey(true);
   const onUp = () => place.onKey(false);
-  const onPointer = () => place.onPointer();
+  const onPointer = (event) => place.onPointer(event.target);
   doc.addEventListener('focusin', onFocus, true);
   doc.addEventListener('focusout', onLeave, true);
   doc.addEventListener('keydown', onDown, true);
```

With it both are right, the lane's 20 platform tests and its three KEEP cases pass, and the late answers journey passes. A row reused with the very same words on its button is still not told apart; naming the student on the button, as patch 2 does, is what does that. **The new cut also needs** a test for each of the two, and **one browser case in the student's view**: patch 1 changes that view, its skip link too, and no case opens it. I did not drive it there. (Wrong: a case was there, in `newStudentViewBarText.mjs`; see the entry above.)

### Read as new code

- **Names.** Every new name begins with the words on the button, so voice control still finds it. +52 bytes on teacher Home, by content (\`ClassLessonControls\`); 0 elsewhere. For the owner: "May teacher Home be 52 bytes larger to open, so a screen reader says which lesson each button is for?"
- **Titles.** The browser tab reads the open tab's own name. For the owner: "In the new teacher view, may the browser tab carry the name of the screen that is open?"
- **\`GRADEBOOK-SAYS-WHAT-IT-KNOWS\`.** The words are true as the code runs, but for one edge: a student whose history could not be read counts as looked at, so "MathMaster has a record … for fewer than two" can stand where the record was only unreadable. Main says "not enough history" there today, so it is no worse. First load 0.

**First load by content, measured by me:** the Fourteen 0; the set of twelve, sign-in −805, student Home −820, teacher Home −751; the retry patch 0.

**Not run by me:** CI's jobs, the whole suite, Safari and Firefox, a screen reader.

## 25 December 2026, 16:24 UTC: what an exit ticket says about being offline, on main's tip: TAKE on the code; one case of the sentence is with the lead

**Covers:** `BELL-OFFLINE-ANSWER-WORDS`, `claude/lane-review-student-chromebook-day` at `85c40f5c5`, `slice-patches/on-bbd2fce5/`, sha256 `acd1254eca23`, on main `bbd2fce5a9fd`, tree `6af0a9685736`. My tree is the lane's, `b0568f487545`. Ledger 0; order test and own tests 21 of 21. Read as new code.

- **The words** are the owner's (O39), word for word, on an open exit ticket only. A Warm-Up says nothing new. The ten minutes are tied to the server's own number by a test.
- **Where it shows:** not in a preview, a retry of a missed section, a Live Challenge or My Math Path, and not once the question is answered; by reading, and the tests hold it.
- **The browser check,** `dolCloseCopy.mjs`: every check passes, both sizes. Its older cases are unchanged. My break, the close not remembered: red at both sizes.
- **Is the ten-minute sentence true wherever it shows?** In the ordinary cases, yes. In one it is not, and I sent that case to the lanes lead by message. The words are the owner's, so whether they stay is for him.

**Not run:** first load, CI's jobs with `polish-screens`, the pictures at the two sizes, Safari and Firefox. The first three are the lane's.

## 25 December 2026, 16:21 UTC: seven lanes' new cuts on main's tip: 38 files read; 37 stand, one needs a line changed

**Base for all:** main `bbd2fce5a9fd`, tree `6af0a9685736`. I rebuilt every tree from scratch and each is the lane's. For each: the ledger is 0 (from main over the whole stack where it stands on others), the order test and its own tests pass, none skipped, but for the one named below. "Same lines" means that every added and removed line of code, tests and notes is that of the cut I took before, and each record's file, key, box and reason was compared.

**TAKE here means the reading is done. Every one still owes its lane's CI jobs, `polish-screens` among them, before READY; a red there takes the word back.** The owner's answers are read from the lanes lead's board of 25 December.

| Lane | Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- | --- |
| Assignments, Library | `EDITOR-TWO-TOGETHER` | `bd043224ca1d` | `cf808f73e534` | CONFIRMED. Same file; main's new placing of copies is beside it, not under it |
| | `APPROVED-TWELVE-TOGETHER`, my parts (O45, O46, O47, O48) | `55fc493961ec` | `e3088c49256b` | **TAKE WITH ONE CHANGE**, below |
| | `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE` | `3b402f3b7b23` | `d0f459ab1768` | CONFIRMED, same lines; waits for the owner |
| | `EDITOR-NAMES-GRADE-EXPORT`, alone | `7b90a06f3607` | `06a59f0344fc`, not rebuilt alone | same lines; read inside `59e435ee13c6` |
| Teacher data | `TEST-CHECKS-TEN-LINES` | `019aaf965bc1` | `4e683c4cb3ef` | TAKE (Q389, O28) |
| | `02-WHAT-SET-A-LEAVES` | `a14ac3cb552d` | `b2c5e220806a` | CONFIRMED, same lines |
| | `FAILURE-NOTICES-NOT-READ` | `e481299af518` | `234805a6102e` | TAKE: one heading joined with main's level |
| | `CASE-REVIEW-WORDS` | `c8f761397e6e` | `43c998c8cf20` | CONFIRMED, same lines |
| | `STUDENT-ASSIGNMENTS-OPENS` | `7812a5ab86c8` | `66af1985389a` | CONFIRMED, same file |
| | `TEACHER-SCREEN-WORDS` | `e12b1feb7d96` | `b8472268f972` | TAKE |
| | `NOT-ENOUGH-WORK-YET-WORDS` | `2af1ef53893b` | `fcf7bafbf8b9` | TAKE (O25 for its few bytes, which I did not measure) |
| | `GRADE-EXPORT-REASON-WORDS` | `76bd91238ce4` | `48ac32c77641` | CONFIRMED, same lines; waits for the owner |
| | `03-HOME-CARD-OWN-RETESTS` | `85a25395d651` | `bc4909c2c10c` | TAKE once the owner says yes |
| | `TEST-CHECKS-HEADINGS` | `c57a3d9723f3` | `bdb8ed575f0c` | TAKE (Q356 item 8, O28) |
| Evidence screens | `SET-1-ROW-37-AND-EXPORT-BUTTON` | `23cc225cf6d8` | `3f0146d1bc2e` | CONFIRMED: the lines of the two I took, no more |
| | `SET-1B-ACTION-CENTER-SENTENCE` | `f72d06e5f022` | `03e5af589e9e` | TAKE (O64) |
| | `SET-2-OWNER-GATED-ON-SET-1` | `9abf23668c93` | `1c9f719ec405` | TAKE once the owner says yes to each of its six |
| First hour | `new-view-keeps-shared-button-look` | `806312391fd9` | `8390af6a3df3` | TAKE |
| | `export-says-late-answers-wait` | `fd78087eea1c` | `31abe9f4a196` | CONFIRMED, same file (O77) |
| Chromebook day | `PATH-KEEPS-TYPED-ANSWER` | `36ea9a13352c` | `4732aa167305` | CONFIRMED, same lines (O40) |
| | `WARMUP-CLOSED-WORDS` | `20f4c3c8146d` | `985f0070dc1e` | TAKE: the note alone changed, and is true |
| | `TEST-TIME-WARNING-WORDS` | `5ab63357e475` | `960678ffabf4` | CONFIRMED, same file |
| | `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` | `83834d71dd97` | `6c273fac0c60` | CONFIRMED, same lines; not driven again |
| Accessibility | the four: `01` `fae199d92c6a`, `02` `2c47b79b1801`, `03` `5e02d0244cac`, `04` `a02ac66b017f` | | `5b55bb420995` | CONFIRMED, same lines (Q347, Q356) |
| | on them, `05` `1d1a5d8eac69`, `06` `bce39120ecd1`, `07` `e56f2f25f2a6` | | `7833f41a34b6` | CONFIRMED, same lines |
| | `DISCIPLINE-1-HELD-KEY-ONCE` | `eed0dcc1eab3` | `92f24f65eacf` | CONFIRMED, same lines, now first and alone (O85) |
| | `DISCIPLINE-2` `73f316c9848d`, `-3` `69faf1616c31` | | `dddcde097c95` | CONFIRMED, same lines; wait for the owner |
| Coordinator reports | `CR-1` `9ed141a306b7`, `CR-1-VITE` `537bb239039e` | | `1a02cd0cec37` | CONFIRMED: the four changes joined to main's new demo words |
| Top twenty | `rows-34-35-36-projector-and-medal` | `4ac9b3a63a10` | `44076152fb9c` | CONFIRMED: the lines of the two I took, no more |
| | `graded-means-finished` `ed79b8c9c809`, `reset-pin-looks-off` `6a3e619d6f07` | | `1cb6f747ef5d`, `3f7679cc0b4e` | CONFIRMED, same lines; wait for the owner |

**Stacks that must land whole:** `04` on `01`, `DISCIPLINE-3` on `2`, and `TEST-CHECKS-HEADINGS` on `02-WHAT-SET-A-LEAVES`. Measured on its own parent each leaves the ledger at 1, because one change now holds both patches' words; from main it is 0.

### The one change: `APPROVED-TWELVE-TOGETHER`

Its own test `tests/platform/clipboardRefusedInWords.test.mjs` fails on this main: it presses "Copy Safe Repair Pack Prompt", and main calls that button "Copy repair request for AI" now (row 342). At line 60, `'Copy Safe Repair Pack Prompt'` becomes `'Copy repair request for AI'`. Tried: 7 of 7. The app's code is right and needs nothing. First load of the whole file: 0 bytes, no file changed.

### Read as new code

- **`TEST-CHECKS-TEN-LINES`.** "Question pattern" is truer than "kind of question". Line 1 tests that a part has at least as many patterns as questions; line 6 that it has one more, or one that makes new versions; line 7 that each pattern named in the plan can be graded. Each line says no more.
- **`TEACHER-SCREEN-WORDS`.** Against the six patches I took, only joins differ, and the two long lines change by the same words. **Its edited browser checks:** the new copies pass (`standardsPageJourneys`, `inspectorSaysWhoGradedJourneys`, `responseInspectorJourneys`); main's own copies are red at the changed words. A kind shown by its code turns two of them and the platform test red; a wrong count turns the third red. The two accessibility sweeps I did not run.
- **`NOT-ENOUGH-WORK-YET-WORDS`.** Its edited check passes; main's copy is red at the words. With main's guard taken out, so that Home speaks of a student it has not read, the edited check is red at 4 places.
- **`new-view-keeps-shared-button-look`.** Driven at 1366 and 390, light and dark, before and after: the chosen Mastery tab is marked, sizes stay the same, nothing scrolls sideways. The harness shows no student in a Test, so I did not see Submit.
- **`03-HOME-CARD-OWN-RETESTS`.** Home's card uses the rule To review has. Any other error is still told. The question: "May Home's Grading card count your own retests when another teacher's Test is refused?"
- **`SET-2`, CCMR.** Until its reader has loaded the view says "Loading…" and no figure: driven with a slow load. Driven with a refused load, the page shows the app's own "MathMaster was just updated… Load the new version"; no test holds that. **TEKS counts:** the join is right; the test's one looser line still reads the same percent, since no other is on the screen there. My six breaks: five red, the sixth is the refused load.
- **Two patches will meet:** `SET-2`'s `teksCountsSubmittedWork.test.mjs` presses "Full JSON", which `TEACHER-SCREEN-WORDS` renames "Export everything". Whichever lands second changes that word in the test.

**First load by content, measured by me:** 0 bytes and no file changed on all three pages for the Twelve, the evidence sets, CR-1 with its build lines (the whole site is byte for byte main's), and PATH-KEEPS. The ten lines, what set A leaves and the headings together: student Home −12, teacher Home −1,895. The accessibility seven: teacher Home −8. The rest is the lanes' word.

**Not run by me:** CI's jobs, the whole suite, Safari and Firefox.

## 25 December 2026, 15:49 UTC: the graphing calculator's two patches, on main's tip: the crash fix TAKE; the line in sight TAKE once the owner says yes (O81)

**Covers:** `claude/lane-review-accessibility` at `cbdb190bfe`, on main `bbd2fce5a9fd`, tree `6af0a9685736`. My trees are the lane's.

1. `GRAPHING-CALCULATOR-NO-ROOM`, sha256 `11b07af5167edfc8b6b08d0f8638d8c06e4486a6741d6c4f542a4e4b0cef7e0f`, tree `fa2197099a18`: **TAKE.** The file I took on 24 December, unchanged. The calculator's own code has not changed on main since; the Test page and its browser check have (#961).
2. `GRAPHING-CALCULATOR-LINE-IN-SIGHT-AFTER-NO-ROOM`, sha256 `58f5c0f7598099a7d60b02fdd890ac7d1d694bbaabaea53d9d39a0c854da8f68`, tree `6db98c03d49a` on top of 1: **TAKE once the owner says yes.** The only line that differs from the file I read is the paragraph I asked for, as I wrote it.

**Run on both together:** the ledger over the whole set in one step 0, and 0 for each; the order test passes; 703 platform tests that name the calculator or the Test check pass, none skipped; first load by content 0 bytes on all three pages, no file there changed; the lane's browser check 129 of 129; my own drives, 0 of 89 looks wrong on phones and 0 of 15 at 1366 by 768.

**Owed before READY, the lane has them running:** polish-screens, pass3-secure-screens and student-runtime-2 on each tree. A red there takes this word back. **Not run by me:** those jobs, so also the joined `secureExamNavigation.mjs`; Safari and Firefox.

**The owner's question** is as I put it on 24 December: a small phone, or a laptop zoomed in.

## 24 December 2026, 20:00 UTC: the late answers list, a third cut, on main: TAKE once the owner says yes (O83)

**Covers:** `LATE-ANSWERS-KEEP-PLACE`, `claude/lane-review-accessibility` at `f5944a3eda`, sha256 `84751ef6960f`, on main `2bd2bc82a449`, tree `7081d9e67ad8`. My tree is the lane's, `b6ed93d768ea`. Read as new code. It replaces `d384a0c86f62`, **which I took at 18:12 and should not have as it stood:** I tried a slow second click on "Count them" only. Another audit tried "Do not count" too, where the second click could land on "Yes, do not count".

**What is new.** The question "This cannot be undone here" has its own line under the row, and the row keeps its two buttons. What happened is said on that same line. A row or a question that goes leaves its room.

- **Slow clicks, driven:** 156 presses, in both teacher views, at 1366 by 768, 820 by 700 and 390 by 844, with the server answering at once and after 0.9 seconds. Each press was followed by four more at the same spot, 0.6 seconds apart: on "Count them", "Do not count", "Yes, do not count" and "Cancel", at the edges and the middle, "Count them" with the question open, and "Do not count" with another row's question open above. **0 decided anything they should not.**
- **The lane's three points.** (1) The heights kept are only room. If the window changes size they can be too tall or too short until the class is changed; that moves nothing under a still mouse, by reading, and I did not drive it. (2) Between the save and the reload the decided row can still be pressed, as on main. With a slow server my clicks did that: no grade changes, but the line "1 answer counted." is then replaced by "1 answer changed nothing: already decided, or the student has a newer answer." A teacher may read that as not counted. It is on main too and does not stop this patch. Keeping the buttons off until the list is read again would end it: `setBusy('')` after `await load()`. Not tried. (3) I found nothing else that puts a button under a still mouse.
- **The journeys** `late`, `lateAdmin` and `lateHome`: 12 of 12, both sizes, light and dark, no accessibility finding. The steps that were there are unchanged.
- **My breaks:** a row that leaves no room, red in the platform test only; a question that leaves no room, red in both.
- **Tests:** 107 pass in the files that name this, none skipped. Ledger 0, order test and own tests 19 of 19.
- **First load by content,** against main `2bd2bc82a449`: 0 bytes on sign-in, student Home and teacher Home; no file there changed.

**What the owner would see, and the question has to say it:** after each decision the page stays where it is, and an empty space the size of the row stays in the list, with one line in it ("Name: 1 answer counted."), until the teacher changes class or leaves the page. A question that was cancelled leaves an empty line too. The question itself now opens under the row, not in place of its buttons. There is no switch. May it work like that?

**Not run by me:** CI's job teacher-new-view whole (the lane has not run it on this cut either, and it should be run before the merge), the whole suite, Safari and Firefox, a screen reader.

## 24 December 2026, 18:12 UTC: the late answers list keeps the teacher's place, cut again on the firm base: TAKE once the owner says yes (O83)

**VOID.** I tried a slow second click on "Count them" only; "Do not count" had the same fault. See the third cut, `84751ef6960f`, above.

**Covers:** `LATE-ANSWERS-KEEP-PLACE`, `claude/lane-review-accessibility` at `e8515488a7`, sha256 `d384a0c86f62`, on `0ebb7031917e`, tree `62ee00308b54`. My tree is the lane's, `619cf999fe20`. Replaces `7db8990c877d`. The lane's tree on main `d459c897bad7` I did not rebuild. Read as new code: the lane wrote its own change in place of mine.

- **A slow second click no longer decides another student.** In my own drive, 16 students waiting, I counted a row and clicked once more at the same spot, six times over: 0 wrong in the new view and the classic view, at 1366 by 768 and 390 by 844. The page did not move. In the new view at 1366 some of those clicks were below the window, so I ran it again from the first row: 0 of 4. (Before: 5 of 6.)
- **The lane is right about my change:** placing lines by number would have put one a row off after a refused save tried again. Its own way, by each row's key in a remembered order, does not; its platform test holds that case.
- **Another class** starts with nothing said, and coming back shows the rows still waiting and no old lines: driven. A class change during a slow save I read in the code and did not drive; the lane did.
- **The journeys** `late`, `lateAdmin` and `lateHome`: 12 of 12, both sizes, light and dark, no accessibility finding. The new step is added at the end; the steps before it are unchanged.
- **My breaks:** older lines dropped, red in the journey only, as the lane says; lines put at the end, red in both; lines kept for another class, red in the platform test.
- **Tests:** 106 pass in the files that name this, none skipped. Ledger 0, order test and own tests 18 of 18, every record box a with a true reason.
- **First load by content:** 0 bytes on sign-in, student Home and teacher Home; no file there changed.

**For the owner:** in the list of late answers, may the page stay where it is after each decision, with one line left in place of each student decided ("Name: 1 answer counted.") until the teacher changes class or leaves the page? There is no switch.

**Not run by me:** CI's job (the lane's run, 1 of 1), the whole suite, Safari and Firefox, a screen reader. No one has run the last three.

## 24 December 2026, 17:39 UTC: the late answers list keeps the teacher's place, on the firm base: TAKE WITH CHANGES, once the owner says yes

**Covers:** `LATE-ANSWERS-KEEP-PLACE`, `claude/lane-review-accessibility`, sha256 `7db8990c877d`, on `0ebb7031917e`, tree `62ee00308b54`. My tree is the lane's, `412c27d13786`. The lane's tree on main `d459c897bad7` I did not rebuild. Ledger 0; order test and own test 17 of 17.

**What it does holds.** Driven in the new teacher view at 1366 by 768 and 390 by 844, a made-up class with 24 students waiting: the page does not move after a decision, focus is on what happened, the next Tab is the next student's "Count them", and that button is read with the student and the lesson. A refused save says so in place, with focus on it, and the student's row stays.

**What is wrong: the next student's "Count them" comes to rest under the mouse.** What happened to the last student is taken away when the next decision is made, and everything below moves up by one line. I worked down the list and, after each decision was saved, clicked once more without moving the mouse: **5 of 6 times that click counted another student's answer**, at both sizes. The guard against a double click does not catch a slower second click, and the panel has no undo.

**Main's panel, as it is on the firm base, does the same** at 1366 by 768 when the page is at its top: 5 of 6. On a long list main's jump to the top hides it; there my one try came to rest on "Do not count", which only asks. This patch takes the jump away, so it has to deal with this.

**The change, in `src/components/teacher/LateAnswersPanel.jsx`: each line stays where its row was, so no row moves.** Tried on the patch:

```diff
@@ -29,7 +29,7 @@ export default function LateAnswersPanel({ classIds = [], students = [], classes
   const [state, setState] = useState({ status: 'loading', answers: [], truncated: false });
   const [busy, setBusy] = useState('');
   const [asking, setAsking] = useState('');
-  const [notice, setNotice] = useState(null); // { text, at }: what happened, and the place of its row in the list
+  const [notices, setNotices] = useState([]); // { key, text, at }: what happened to each row, at the place its row had, in that order
   const latest = useRef(0);
   const cancelButton = useRef(null);
   const declineButtons = useRef(new Map());
@@ -61,7 +61,7 @@ export default function LateAnswersPanel({ classIds = [], students = [], classes
   }, [asking]);
   // What happened stands where its row was, and takes the focus the row's buttons lose: in sight, with the next student's
   // buttons the next Tab. The page is not scrolled.
-  useEffect(() => { if (notice) said.current?.focus({ preventScroll: true }); }, [notice]);
+  useEffect(() => { if (notices.length) said.current?.focus({ preventScroll: true }); }, [notices]);
   const cancel = (row) => { cancelled.current = row.key; setAsking(''); };
 
   const nameOf = (studentId) => {
@@ -71,11 +71,19 @@ export default function LateAnswersPanel({ classIds = [], students = [], classes
   const titleOf = (row) => assignments.find((assignment) => assignment.id === row.assignmentId)?.title || row.assignmentTitle || 'An assignment';
   const rows = useMemo(() => groupLateAnswers(state.answers), [state.answers]);
 
+  // Every line stays where its row was, so no other row moves under the mouse.
+  const withNotices = (list) => {
+    const drawn = [...list];
+    [...notices].sort((one, other) => one.at - other.at).forEach(({ key, text, at }) => drawn.splice(at, 0,
+      <li key={`said-${key}`} className="tn-needs__row"><p ref={key === notices.at(-1).key ? said : null} tabIndex={-1} role="status" className="tw-small">{text}</p></li>));
+    return drawn;
+  };
+
   const decide = async (row, count) => {
     if (busy) return;
-    const say = (text) => setNotice({ text: `${nameOf(row.studentId)}: ${text}`, at: rows.indexOf(row) });
+    const others = notices.filter(({ key }) => key !== row.key);
+    const say = (text) => setNotices([...others, { key: row.key, text: `${nameOf(row.studentId)}: ${text}`, at: withNotices(rows).findIndex((item) => item === row) }]);
     setBusy(row.key);
-    setNotice(null);
     try {
       const results = [];
       for (let at = 0; at < row.receiptIds.length; at += LATE_ANSWERS_PER_REQUEST) {
@@ -92,13 +100,7 @@ export default function LateAnswersPanel({ classIds = [], students = [], classes
     await load();
   };
 
-  const withNotice = (list) => (notice ? [
-    ...list.slice(0, notice.at),
-    <li key="said" className="tn-needs__row"><p ref={said} tabIndex={-1} role="status" className="tw-small">{notice.text}</p></li>,
-    ...list.slice(notice.at),
-  ] : list);
-
-  if (quiet && !notice && rows.length === 0 && state.status !== 'failed') return null;
+  if (quiet && !notices.length && rows.length === 0 && state.status !== 'failed') return null;
   return (
     <section aria-labelledby="late-answers-title" className="tn-needs">
       <h3 id="late-answers-title" className="tn-needs__title">
@@ -116,7 +118,7 @@ export default function LateAnswersPanel({ classIds = [], students = [], classes
       {state.status === 'failed' && <p role="alert" className="tn-empty">Late answers could not be read. <button type="button" className="tw-link" onClick={load}>Try again</button></p>}
       {state.status === 'ready' && rows.length === 0 && <p className="tn-empty">No answer is waiting.</p>}
       <ul className="tn-needs__list" onKeyDown={ignoreHeldEnter}>
-        {withNotice(rows.map((row, at) => (
+        {withNotices(rows.map((row, at) => (
           <li key={row.key} className="tn-needs__row">
             <span className="tn-needs__what">
               <strong id={`late-answers-who-${at}`}>{nameOf(row.studentId)}</strong>
```

With it: **0 of 6 at both sizes**, focus and the page's place as before, a refused save still said in place, and the journeys `late`, `lateAdmin` and `lateHome` pass at both sizes with no accessibility finding (6 of 6, light).

**The new cut also needs:**
1. The lines cleared when the list is for another class, or a line stands among rows it has nothing to do with. I did not write or try this.
2. `lateAnswersKeepPlace.test.mjs` re-written for the list of lines (its first two cases read the old code and are red with my change), and a step in the `late` journey: decide two students working down, click once more at the same spot, and nobody else is decided.
3. The note and the ledger records.

**The lane's three questions.** (1) A description is the right choice while the journey asks for the names exactly; a list of buttons in a screen reader still shows two names, as the lane says. (2) Focus moves to the line, which is what gets it read; no screen reader was run, by the lane or by me. (3) With each line kept, its place is right when the list changes only by these decisions; if other rows come or go it can stand beside another student, but it carries the student's name.

**For the owner:** in the list of late answers, may the page stay where it is after each decision, with one line left in place of each student decided ("Name: 1 answer counted.") until the teacher leaves the page?

**Not run:** the classic view, dark, first load, CI's job, Safari and Firefox, a screen reader. The lane says it ran the classic view, first load and CI's job on this cut; the new cut needs them again.

## 24 December 2026, 17:30 UTC: the graphing calculator's two patches, cut again on the firm base: the crash fix TAKE; the line in sight TAKE WITH CHANGES, once the owner says yes

**Covers:** `claude/lane-review-accessibility` at `58b57a97bd`, on `0ebb7031917e`, tree `62ee00308b54` (not main). My trees are the lane's.

### 1. `GRAPHING-CALCULATOR-NO-ROOM`, sha256 `11b07af5167e`, tree `b3db4a03d279`: TAKE

Replaces `684b6edb9c72`. The panel's code is the first cut with my change of 16:10, line for line; only comments differ. Ledger 0, reasons right; order test and own tests 20 of 20.

- **My own drive again:** 0 of 89 looks wrong on phones, 0 of 15 at 1366 by 768.
- **The lane's check now measures** the drawing's size, how steep y=x is and whether it is in sight, and drags the corner on a Chromebook size: 129 of 129. I broke it twice: JSXGraph's own watch put back, 43 findings; the last size never kept, 40.
- **First load by content:** 0 bytes on sign-in, student Home and teacher Home; no file there changed.
- The comment, the note and the records say what is now true.
- **The lane's word, not run by me:** CI's jobs pass3-secure-screens (4 commands) and student-runtime-2 (8), 695 platform tests. **Not run by anyone:** Safari and Firefox.

### 2. `GRAPHING-CALCULATOR-LINE-IN-SIGHT-AFTER-NO-ROOM`, sha256 `51378a6acf6a`, tree `df4f027df9d1` on top of 1: TAKE WITH CHANGES, once the owner says yes (O81)

**I measured 1,024 sizes,** today's layout against the changed one: 16 widths from 320 to 1366, 16 heights from 192 to 1024, a Test and a lesson, normal and double text, with y=x typed and the keypad up. **Nothing gets worse at any:** no size shows less of the line or fewer whole keys. Where all of the line was in sight already, the graph moves by 1 or 2 px.

- **The lane's questions.** (1) The formula holds at every size measured, within 2 px. (2) The new scrolling starts only where the keys did not fit before: at 1366 by 512 it has 48 px to scroll and shows 32 of 39 keys, where 21 showed. (3) A browser without `:has()` keeps today's layout, by reading.
- **What the note has wrong.** It says a laptop does not change. In a Test it does when the window is short, because the calculator stacks there too: at 1366 by 640 none of the line shows today, and with the patch all of it does, with the graph at 88 px instead of 150. A Chromebook at 125% zoom is about that height. This is for the good, but the owner should be asked about what really changes.

**The change:** in `docs/plans/switch-ledger/notes/graphing-calculator-line-in-sight.md`, the paragraph "What does not" becomes: "What does not: a window with room for the keypad, the graph and a line (about 700px high or more in a Test at normal text); the graph moves there by 2px at most. A short window on a laptop does change: at 1366 by 640 the graph is 88px, not 150, and the line is in sight." Words only, so not tried in code.

**For the owner:** when the calculator's keypad is up in a Test and the screen is short (a small phone, or a laptop zoomed in), may the graph get smaller so the student can see the line they are typing? On the smallest phones the graph becomes a thin strip until the keypad is put away.

**Not run:** CI's two calculator jobs with patch 2, as the lead said; Safari and Firefox.

## 24 December 2026, 16:10 UTC: the graphing calculator on a phone held sideways, on the firm base: TAKE WITH CHANGES

**Covers:** `GRAPHING-CALCULATOR-NO-ROOM`, `claude/lane-review-accessibility` at `3cea952c32`, sha256 `684b6edb9c72`, on `0ebb7031917e`, tree `62ee00308b54` (not main). My tree is the lane's, `ab909673689c`. Ledger 0; order test and own tests 19 of 19.

**The fault is real and the crash is gone.** On the base, y=x typed in a Test at 667x375, 640x360 or 568x320 takes the whole page; so does typing upright and turning. With the patch the page stays, the line is kept and nothing throws. The lane's browser check: 72 of 72.

**What is wrong: after the turn the graph is often drawn for another size.** I typed y=x, turned the phone and turned it back, at seven phone sizes, in a Test and in a lesson, and compared the drawing's size with its box and the line's slope on the screen. **44 of 89 looks were wrong with the patch.** In a Test at 667x375, turned upright, half the graph is blank, no line shows, and the numbers up the side read 0, 0, 0. Turned again, y=x is drawn 12 times too steep. The lane's checks count a line in the page, not one that can be seen, so they pass. The note's words "on the same part of the plane" are not true there.

**Two causes.** (1) JSXGraph's own watch on its size takes the first size it hears and drops any that come in the next tenth of a second; turning a phone gives two within that time. (2) While there is no room, the panel forgets the last size it had, and with it the scale.

**Main has the first cause today, without the patch:** in a lesson after a turn at all seven phone sizes, and **on a Chromebook, 1366 by 768: after dragging the calculator's corner, the graph was drawn for a different size in 5 of 8 drags** (by up to 36 px), and after four of six changes of the window's size.

**The change, in `src/components/assessment/GraphingCalculatorPanel.jsx`, tried as below:**

```diff
@@ -591,7 +591,7 @@ export default function GraphingCalculatorPanel({
         pan: { enabled: true, needShift: false, needTwoFingers: false },
         zoom: { enabled: true, wheel: true, needShift: false, pinch: true, min: 0.0005, max: 5000 },
         keyboard: { enabled: false },
-        resize: { enabled: true, throttle: 100 },
+        resize: { enabled: false },
       });
       ['x', 'y'].forEach((key) => {
         markPlanePart(board.defaultAxes?.[key], 'axis');
@@ -668,7 +668,7 @@ export default function GraphingCalculatorPanel({
     const box = boardBoxRef.current;
     if (!board || graphState !== 'ready' || !hasRoom(box)) return null;
     // The graph has its size back before JSXGraph has seen it (its own watch is throttled): the board is still flat.
-    if (!(board.canvasWidth > 0) || !(board.canvasHeight > 0)) {
+    if (board.canvasWidth !== box.clientWidth || board.canvasHeight !== box.clientHeight) {
       board.resizeContainer(box.clientWidth, box.clientHeight, true, true);
       board.setBoundingBox(viewRef.current, false);
     }
@@ -811,8 +811,9 @@ export default function GraphingCalculatorPanel({
   // scale when the graph changes size (the list hidden, the keys opened).
   useEffect(() => {
     const before = sizeRef.current;
-    sizeRef.current = boardSize;
     if (!(boardSize.width > 0) || !(boardSize.height > 0)) return;
+    sizeRef.current = boardSize;
+    boardToDraw();
     if (atHomeRef.current) applyView(homeViewport(boardSize));
     else if (before.width > 0 && before.height > 0) applyView(resizeViewport(viewRef.current, before, boardSize));
   // Only when the size changes: moving the view is not a reason to reset it.
```

With it: **0 of 89 wrong on phones, 0 of 15 at 1366 by 768** (main: 9 of 15; the patch as cut: 11 of 15). The lane's check stays 72 of 72, `assignmentGraphingCalculator.mjs` and `graphingCalculatorDesmos.mjs` pass, and 373 platform tests that name the calculator pass, none skipped.

**The new cut also needs:**
1. A check that the drawing is the size of its box and that y=x is as steep as it should be after a turn, in `graphingCalculatorNoRoom.mjs` and in the new step of `secureExamNavigation.mjs`; and one corner drag at 1366 by 768. Each red without the change.
2. The comment above the size test in `boardToDraw`, and the note, saying what is now true: the board follows the panel's own measure, at every size, on every screen. The line "What does not change: a calculator whose graph has any height" must go.
3. Ledger records for the moved hunks.

**The lane's three questions.** (1) The rename is right: the words on the page go by the board, as before. (2) No other call reaches a flat board: the graph's buttons and Settings are covered by the keypad then and a finger cannot press them. (3) With my change in, taking out the look at the size at the moment of drawing gives 4 findings in the browser check, so that weak spot closes.

**My breaks**, with the change in: always ready, 7 findings; the view set on a flat board, 4; no look at the size when drawing, 4; the platform test is red for each.

**Not run:** first load, `secureExamNavigation.mjs` whole, CI's two calculator jobs, Safari and Firefox. All but the last are for the new cut. The second patch (`f53f7a09d16c`, held for the owner) sits on this one; I read it on the new cut.

## 24 December 2026, 15:30 UTC: My Math Path keeps a typed answer, on the firm base: TAKE once the owner says yes

**Covers:** `PATH-KEEPS-TYPED-ANSWER`, `claude/lane-review-student-chromebook-day` at `c0df509be3`, `slice-patches/on-0ebb7031/`, sha256 `89b29cc28fb6`, on `0ebb7031917e`, tree `62ee00308b54` (not main). My tree is the lane's, `a1d2b00218a6`. Read as a new patch; it replaces `a916fb11e5f8`.

**What it does.** An ordinary My Math Path question keeps its boxes and choice on the device, so a refresh does not empty them. New in this cut: one line joins it to the base's ✗ on a wrong choice. Without the line, a choice brought back after a refresh, checked untouched and wrong, kept its ✓. The grade was right either way.

- **The lane's question: can an old mark land on a choice nobody checked?** Not in a student's session, by my reading. It needs the player taken off the page and put back while the container still holds a result. The only code that does that is the session's own start, which runs once for a launch, or from Try again on a screen that shows only when that start failed; at both times there is no result. The other way in, a build with no Path service, fails at the start too. I then forced it with a made-up server swapped mid-question, and the unchecked choice did get a ✗. So the lane describes it rightly: a limit to know if the container is ever changed to start again mid-question, not a fault today.
- **Driven** at 1366 by 768, the real container and player with a made-up server, on a scratch page of the browser harness (not signed in to the whole app): chosen then refreshed ✓; checked wrong ✗; changed and refreshed ✓, not ✗; a miss then refreshed, ✓ and the choice kept; right ✓ and the kept copy gone; the next question opens empty.
- **The lane's browser check:** 56 of 56. With the join taken out, 4 fail, one at each screen. Its new case is added; the cases that were there are unchanged.
- **The edited platform test** (`pathStudentWorkspace.test.mjs`) pins the same merge and the write-back, as strict as before, reason in the note.
- **My breaks:** nine, eight red. The ninth (a question's own copy no longer left out of the clearing of old copies) changes nothing a student could see: the copy is written again in the same step.
- **Tests:** 956 pass in 81 files that name these files, none skipped. Ledger 0, order test passes; nine new records, all box d but one line that only moved, reasons right.
- **First load by content:** 0 bytes on sign-in, student Home and teacher Home; no file there changed.

**For the owner,** if not already answered: may My Math Path keep what a student typed or chose on that device until the question closes, so that a refresh does not empty it? There is no switch; no grade changes.

**Not run by me:** the emulator drive with two students, CI's Path jobs (the lane has both running), Safari and Firefox, the whole suite.

## 24 December 2026, 15:19 UTC: the editor's two together, on the firm base: CONFIRMED

**Covers:** `EDITOR-TWO-TOGETHER` (rows 547 and 342), `claude/lane-polish-fixes-assignments-library` at `22304a6d98`, sha256 `bd043224ca1d` (was `bdf9e138bb0c`), on `0ebb7031917e`, tree `62ee00308b54` (not main). My tree is the lane's, `cf50f2fe72f7`. **CONFIRMED.**

- Its four commits are the first four of `EDITOR-THREE-TOGETHER` `c5e46b44e995`, which I confirmed on 23 December: every added and removed line of code, tests and notes is the same, commit by commit. The two left out are the third patch, on the Grade Export screen's name.
- Six ledger records, the same keys, boxes and reasons; each says "for the owner's yes". Ledger 0, order test passes.
- 91 tests in the files about the editor pass, none skipped.

**The owner's yes** is the lane's account; I have not seen it. **Not run:** first load and the two browser jobs on this base, which the lane has running.

## 24 December 2026, 15:17 UTC: on the firm base: what set A leaves of the screen looks, TAKE once the owner says yes; Grade Export and late answers CONFIRMED

**Base of both:** `0ebb7031917e`, tree `62ee00308b54` (not main). Both trees are the lanes'.

### `02-WHAT-SET-A-LEAVES`

**Covers:** `claude/lane-polish-fixes-teacher-data`, sha256 `4742643ce7ab`, tree `251cd946ba07`. It replaces `01-SCREEN-LOOKS`, `8b30c9c8d812`. **TAKE once the owner says yes** to its two parts.

1. **A Test's passed checks are one line.** The join with #960's words is right: the heading keeps its three forms, and a Test on hold is blocked, so its list is open. Seen at 1366 by 768, classic and new view (teacher harness, made-up answers from the server): all passed, closed; one not passed though the Test can be assigned, open; blocked, open. Errors and warnings stay outside the fold. Enter opens and closes it, and it stays as the teacher left it.
2. **To review keeps a teacher's own retests** when the server refuses another Test in the shared list. New code, read whole. The two refusals it takes as "no rows" are the ones the server gives for a Test that is not this teacher's alone, or has no class. Every other error still stops the list, as on main. Read and tested, not driven.

**Two things to know, neither a condition.** A Test given to classes of two teachers is refused to both, so its retests are still missing, without a word: main's rule. And if the server refused every Test for a reason of the teacher's own account, the list would be empty without a word, which is so on main too.

**Its tests are as strict.** The two changed lines of `testChecksFold.test.mjs` follow #960's code; the two readings added to older tests ask for more than before. The five records say "for the owner's yes", as they should.

**Tests:** ledger 0; order test and its own, 54, pass. Five breaks of mine, each red. The job `pass3-test-cycle-lifecycle`: 1 of 1 passes (rig `308fa23a51`, no alarm). **First load** by content, names held still: sign-in 0, student Home **+2 bytes**, teacher Home -1,893. The 2 come from how files are shared out, and are the lead's to weigh.

### Grade Export says when a late answer waits

**Covers:** `claude/lane-review-teacher-first-hour` at `6990a08df`, sha256 `fd78087eea1c` (was `c30a9f31c837`), tree `def8889abcb3`. **CONFIRMED;** it waits for the owner (O77). No line outside the records differs. The twelve records are the same places, and each now names O77 as the question it waits for. Ledger 0, order test and its own tests pass.

**Not run:** the full suite, and the browser for the second one on this base.

## 24 December 2026, 15:07 UTC: the patches I audited, on the firm base: which apply, which need a new cut

**Base:** `0ebb7031917e`, tree `62ee00308b54`, computed by me. It is not main. The cheap check only: apply, ledger, order test, own tests.

**Apply with the same sha256, all green**

| Patch | sha256 | Tree alone |
| --- | --- | --- |
| Row 147, the ten lines | `2c47f15292cf` | `c30e6e8f7afe` |
| Case skills in plain words (O68) | `61d8e3f971b5` | `14c26896273f` |
| Step solver keeps the keyboard (row 557) | `ff49441b65a4` | `ba03bc234bad` |
| Bell schedule's save words | `908cc0bfa406` | `b37f390cd29f` |
| Sign-in 1 to 4, stacked | `21b79b2b11f3`, `4f27de66ba39`, `7e5fa3c950f3`, `81031426f5a4` | `c1a0b96ff08d`, `c56b316c2615`, `865dbdfdbff3`, `a94820385cc6` |

**Need a new cut, a ledger record only:** Grade Export and late answers `c30a9f31c837` (`GradeTransferCenter`); the Gradebook's lesson `26b0d27b17d4` (`gradebookTabView`); the student record (O66) `81148f63d006` (`StudentsRoster`); a class with no lessons (O67) `5b001ee3c545` (`GradebookAssignmentBar`); row 374 `24e3a52fd64f` (`StudentGradeCenter`); row 37 `f29288115706`, row 377 `df57ff899aef`, and the TEKS course and place `dc81531373bc`, `3cc9a8fb5b41` (all `TexasStandardsDashboard`); step keeps the cursor `e39ca50aab0a` (`PathResponseFields`); sign-in 5 `0045a5f2842e` (`LoginScreen`).

**Need a new cut, and code or tests meet, so each is read again:** a contact closes its follow-up `d0a0b423989b` (`ParentContactCenter.jsx`); row 159 `6d8cbf8fd7ad` (`ClassesAdmin.jsx`); Warm-Up closed words `21437f2af273` (`assignmentWorkspaceView.jsx`); grades caught up `0f8c9f815801` (`StudentGradeCenter.jsx`); assign to a class `46646fc0082f` (`journeys.mjs`, a browser check); administration form f `a765a6d9799e` (`ClassContextBar.jsx`, `StudentsRoster.jsx`). Sign-in 6 `5f79e425c911` stands on 5 and was not tried apart.

**In the base already, at least in part:** the landing set's looks `8b30c9c8d812` and exit ticket timing `5cb8a86404b0`: their new files are there. I did not compare every line.

## 24 December 2026, 14:57 UTC: the rig in another browser, --engine, second cut: TAKE

**Covers:** `claude/lane-safari-firefox-walk`, `rig-engine-NOT-IN-USE.patch`, sha256 `74de6fd09c14` (was `a631fbacf72f`), on the rig as published at `4d671f00d`. My tree: `c98819fdc92e`; the lane gave none.

**Both my changes are in,** and I read the whole difference: two lines of `ci.mjs`, some words in one log line, two sentences of the README. The mount, the proof of the block and the stand-in are as I read them.

**Tried by me,** on main `0949942742b6`: with `STANDIN=1`, refused, exit 2, nothing run. Plain and with `CDP_STANDIN=1`: a folder each. With no browser in the folder: 97, no step run. A Chromium run's folder keeps its name.

**Not run:** Firefox itself; there is none here. By the lane's word its own runs were in Firefox 155.0 with `STANDIN` not set, and the job it tried was red there at one check, whose cause is with the lead. I did not repeat the alarm's proof or a plain Chromium job on this cut; both passed on the last one, and no line of theirs has changed. Nobody has tried WebKit.

**For every lane:** a result from it stands beside CI's own browser, never in its place, and names the browser's version.

## 24 December 2026, 14:47 UTC: after #991: two late-answer patches are no longer needed as they are; five others still apply

**On main `0949942742b6`,** the cheap check only (apply, ledger, order test, own tests), all green with the same sha256: Grade Export and late answers `c30a9f31c837` (tree `7357b7828cf9`; #991 is on main as I read it, so that verdict stands); the landing set `8b30c9c8d812` (`7f4a60067765`); row 147's ten lines `2c47f15292cf` (`1a97b55f5c17`); a contact closes its follow-up `d0a0b423989b` (`95ccf7e58ade`); the Gradebook's lesson `26b0d27b17d4` (`a10ba2ded038`).

**Late answers, double press `6677932225af` and keyboard `633e6ffa8271`:** the first no longer applies, and the second stands on it. #991 changed the same panel and, by my reading, not by driving it, already ignores the second press of a double click and a held Enter, and keeps the keyboard after a decision. What is left is the student's name on each button. My verdicts on the two were for the panel before #991 and are not to be used for a new cut.

## 24 December 2026, 14:19 UTC: Grade Export says when a late answer waits, third version, over #991: TAKE once the owner says yes

**Covers:** `claude/lane-review-teacher-first-hour` at `b044de544`, `export-says-late-answers-wait-3-over-991.patch`, sha256 `c30a9f31c837`. **Its base is not main** but the head of pull request #991, `8efe38d80380` (main is `8397800f19fe`). My tree is the lane's, `c5094cc8522e`. If #991 changes before it merges, this is read again.

**It replaces `ad53a1698906`,** which is right on main today and must not land after #991. `9a947594d8e3`, the student's Grades, is withdrawn by the lane; my verdict on it goes with it.

**What is new:** #991 lists a waiting answer in the class its student is in now, and finds one that arrived in another class only if the page names the student. The screen now names the students of the classes it asks about, no more than 30 classes at a time. No sentence changed, and no record's reason.

**The case the lane had not seen, seen:** in the real app on the emulators (rig `d825b40187`, no alarm), 1366 by 768, made-up school. A student sent a late answer in another teacher's class and then moved into this teacher's. The answer was held under the other class. Grade Export, classic and new view, names the student on that lesson and in the last step, and says where to decide. A lesson with all answers in time still says "Final grades are ready to export." With the request refused, "Late answers could not be checked."

**Read:** the students named are those the page has for these classes; the server checks each class, and lists only students who are in it now. More than 2,000 names, or a list cut short, is said as "could not be checked", never as ready.

**Tests:** ledger 0, order test and its own; 277 tests about this screen pass, none skipped. Four breaks of mine, each red. First load by content against #991: 0, 0, 0, no file changed. The one expectation that moved follows #991's own line in `TeacherHome.jsx`, and is as exact.

**Not run:** the full suite and browser jobs (the lane's), 390 wide. #991 itself I have not audited.

**For the owner,** O77 as the lane has it.

## 24 December 2026, 13:47 UTC: the rig in another browser, --engine: TAKE WITH CHANGES

**Covers:** `claude/lane-safari-firefox-walk`, `rig-engine-NOT-IN-USE.patch`, sha256 `a631fbacf72f`, on `rig-only-NOT-IN-USE` on that branch at `9313236c8`. My trees are the lane's: `4d44015cf252`, then `5a4255bb47eb`. Five files of the rig.

**The three places the lane named are right.** The browser's folder is mounted read-only, inside the job's own machine. The page block is proved in the other browser before any step. The stand-in for Chromium's tools is off unless asked for, never in Chromium, and every call it does not do is written down. The checks in Chromium come first, as before.

**Tried by me** on main `8397800f19fe`, 1 job of 1, `pass3-test-cycle-lifecycle`:

| | |
| --- | --- |
| No `PW_ENGINES`; an unknown browser; a job name that matches nothing | refused, nothing run |
| A folder with no browser in it | 97, no step run |
| The page block left off in the other browser only (my break) | 97, no step run |
| Plain, in Chromium | passes as before |
| `alarm.sh` | the alarm is proved |

**Two changes, in `ci.mjs`.** Both are about a result that says more than was run:

1. **A Chromium run can be filed as Firefox.** The rig's older setting `STANDIN=1`, left in the shell, runs Chromium under the other browser's name. The job passed, its folder ends in `-firefox`, and its log says "the steps run in firefox 159.0". Run again without it, the job was "passed before". Before the line `const only = …`: `if (engine !== 'chromium' && process.env.STANDIN) { console.error('REFUSED: …'); process.exit(2); }`.
2. **A run with `CDP_STANDIN=1` and one without share a folder,** so what passed with checks not done counts for the plain run after it. Give it its own: in `out`, after the browser's name, `${process.env.CDP_STANDIN ? '-cdp-standin' : ''}`.

Tried: the first is refused with exit 2, the second has its own folder, a plain run's folder is as it was.

**Not run, and it matters: Firefox itself.** There is none here. That a job passes in it is the lane's word. WebKit, and `--still-window` with `--engine`, were tried by nobody.

## 24 December 2026, 13:40 UTC: row 147's ten lines alone: TAKE; the rig refuses a name that matches nothing: TAKE

### Row 147, the ten lines

**Covers:** `claude/lane-polish-fixes-teacher-data` at `cfdbb5978`, `TEST-CHECKS-TEN-LINES.patch`, sha256 `2c47f15292cf`, on main `8397800f19fe`. My tree is the lane's, `74ef37a7cfbe`. It replaces `8e60c3ccabf3` and `c59aa1e82dce`. **TAKE.** It needs a server release.

- **The words** are my table's of 24 December, 01:33 UTC, to the letter: 1 to 3 and 6 to 9 as I wrote them, 4 and 5 out, 10 kept as it was.
- **The approval.** The owner's record says "Q389: the ten truer readiness sentences of row 147, on both screens; they need a server release." Its three new records and its test comment name Q389 and nothing else. The fourth record it writes is main's own, unchanged, as it stands on main.
- **The note is true.** The headings on both screens, and the message that quotes one, are main's and stay; what decides them does not change. They wait for O28 with the second patch, and so does "kind of question" or "question pattern" in lines 1, 6 and 7.
- **What is checked** is the same, for the eight lines that stay. Nothing on main reads the two that go.
- **Tests:** ledger 0; order test and its own, 34, pass; the edited emulator test 8 of 8, behind the block. Both edited tests ask for the new words as exactly as they asked for the old. Four breaks of mine, each red.

**Not run:** the full suite, browser jobs, the other emulator suites. First load does not apply: nothing under `src/`.

### The rig's `--only`

**Covers:** `claude/lane-safari-firefox-walk`, `rig-only-NOT-IN-USE.patch`, sha256 `34ef8bc690bd`, on the rig at `c9c920b3c9`. Two files, `ci.mjs` and a line of its README. No line of the block or the alarm. **TAKE.**

Tried by me on main `8397800f19fe`. Without the patch a wrong name ends with 0. With it: a wrong name, a right one beside a wrong one, an empty name, a bar at the end, and a wrong name with `--report` or `--nightly`: nothing is run, exit 2 and a reason. `--only` with nothing after it stops with a program error, exit 1, nothing run. `--list` answers as before.

**Small, not conditions:** a name in brackets is taken whole, so "(right|wrong)" still runs only the right one, as the lane says. And a short name may match more jobs than meant, so the number of jobs that ran is still to be said.

**Not run by me:** a whole job through the patched runner. The lane did that.

## 24 December 2026, 13:39 UTC: the late answers list keeps the keyboard and names the student (P62, P63): TAKE WITH CHANGES

**Covers:** `claude/lane-review-accessibility` at `189d9c332e`, `LATE-ANSWERS-KEYBOARD-AND-NAMES-AFTER-DOUBLE-PRESS.patch`, sha256 `633e6ffa8271`, on `LATE-ANSWERS-DOUBLE-PRESS` `6677932225af` (`6805ea1b1cf9`) on main `8397800f19fe`. My tree is the lane's, `d4f798d59989`.

**It does what it says.** The lane's own check with real keys: 72 of 72; the double-press check: 288 of 288. After a decision the keyboard is on the next row, or on the title when none is left or the new list cannot be read. A teacher who has moved on by Tab is left where they are. Each button is named. With the mouse no ring is drawn.

**Two faults it brings,** seen in the browser at 1366 by 768 (teacher harness), and not there with the double-press fix alone:

1. **It pulls the page back.** Press "Count them" with the mouse, scroll on while it saves: when the new list is in, the page jumps to the list. In the classic view from 3,000 to 639. A mouse press puts the keyboard on the button too, so this meets every teacher.
2. **One more Enter hides what was done.** The keyboard is still on "Count them" while the new list is being read. Enter there sends the same decision again, and "1 answer counted." is replaced by "1 answer changed nothing: already decided, or the student has a newer answer." Nothing wrong is counted, but the teacher is told that nothing happened.

**The changes,** in `LateAnswersPanel.jsx`; tried in both views, both faults gone, the lane's 72 checks and nine platform tests still pass:

- In `decide`: `if (busy || decided.current?.saved === row.key) return;` and `let saved = null;`. After the notice of a decision that was saved: `saved = row.key;`. Then `decided.current = { key: row.key, at, saved };`.
- In the effect, for its last line:

```js
const place = lines.find((line) => line.dataset.lateRow === last.key) || lines[Math.min(last.at, lines.length - 1)] || title.current;
// The page is not brought back to a list the teacher has scrolled away from.
const box = title.current?.parentElement?.getBoundingClientRect?.();
if (box && (box.bottom < 0 || box.top > window.innerHeight)) place?.focus({ preventScroll: true });
else takeKeyboard(place);
```

- A test for each.
- **3. One test says more than it holds.** "hears no second press": with both `if (busy) return` taken out it stays green, because a second decision for the same row leaves the same rows. Count the decisions sent.

**The effect with no dependency list:** I read it as right. It acts only after a decision, waits for the new list, and is used once. Taking away the wait turns a test red.

**The two files of the double-press fix it edits** are as strict: a stand-in for `document`, and buttons found by the start of their names.

**Tests:** ledger 0 on the double-press fix; from main with both as one it is 1, as the lane says, so that fix lands first. Six breaks of mine: five red, the sixth is 3 above. First load, both patches: 0, 0, 0.

**For the owner,** the lane's question: by keyboard there is now a ring round the next row after a decision.

**Not run:** the full suite, CI's browser jobs, a screen reader.

## 24 December 2026, 13:29 UTC: screens that say when a late answer waits, second versions (P82, P81): both TAKE once the owner says yes

**Covers:** `claude/lane-review-teacher-first-hour` at `ea5546ec2`, on main `8397800f19fe`. They replace `b0b2fc9a865e` and `2d3ede31c492`. Trees alone are the lane's.

| Draft | sha256 | Tree alone | Verdict |
| --- | --- | --- | --- |
| P82 `export-says-late-answers-wait-2` | `ad53a1698906` | `98ba08607cd3` | **TAKE once the owner says yes** |
| P81 `grades-say-late-answer-waits-3` | `9a947594d8e3` | `0eac0728bfba` | **TAKE once the owner says yes** |
| Both (mine; the lane gives none on this main) | | `09c160d320f8` | |

**My three notes are answered:** a test for the list cut short; "on Home after class" in the usual view; an assignment with more time given. And the results page now follows Grades.

**Seen,** both together, in the real app on the emulators (rig `c9c920b3c9`, no alarm), 1366 by 768, made-up school, the server's own decisions:

- **Results page.** Only a late answer: "Waiting for your teacher", "Nothing counted yet", "The grade above can still change: your teacher will decide if your late answer counts." One in time: 50%, and the same sentence. Nothing sent, and all in time: word for word main's.
- **Grades** as before. With more time given and no decision: "Waiting for your teacher", counted as pending and not as missing.
- **Grade Export** in the classic and the new view, as in my first reading, with the new place in the classic one. The number of grades and of files is the same. Refused, it says "Late answers could not be checked."

**Tests:** ledger 0, order test and own tests on each. Six breaks of mine, each red. First load by content: 0, 0, 0, no file changed.

**For the owner to know, none a condition**

1. When the teacher gives more time before deciding, one page of Grades says two things: the row says the answer is waiting, and "Ways to raise your grade" still says the lesson "is missing. Late work is open until …". The second is main's, and the student may use it.
2. On the results page the list of questions still says "No answer recorded" for the answer that waits, as the lane says. It comes from the server.
3. The lane saw, once, the first Grades after a student reconnects show the device's own mark beside "is not in this grade yet". The number is main's. For that one view the sentence is untrue; a reload cures it. I did not see it.
4. An Export screen opened before the answer arrives says "ready to export" until it is opened again.

**Not run:** the full suite and browser jobs on this main (the lane's nine jobs are on `45f9341d7e24`), 390 wide, the classic Home during a class.

## 24 December 2026, 13:23 UTC: main 8397800f19fe: the landing set and the late Test answers CONFIRMED; row 147's earlier confirmation VOID

**Row 147, my mistake.** I confirmed `8e60c3ccabf3` and wrote that its records differed only in place. I had not compared what each record says. One, for a sentence the owner has not answered (O28), said the owner had said yes. The lane found it, not I. That confirmation is void. By the lane's word the patch is being cut again, and I hold my reading of `c59aa1e82dce`.

**So I went back** over every re-cut I confirmed today on the last three mains, 27 of them, and compared each record's file, key, box and reason, old against new. All are the same but that one, and two of the landing set, whose keys are new because their line is and whose reasons are not. From now on that comparison is part of every records-only check.

**Covers,** each tree the lane's:

| Patch | Was | Now | Tree | |
| --- | --- | --- | --- | --- |
| `01-SCREEN-LOOKS`, the landing set | `d469bdde3d20` | `8b30c9c8d812` | `8c29d734ec32` | CONFIRMED |
| Late Test answers 1 | `23ed250f2609` | `ac03985b0a86` | `dc6f2b533df9` | CONFIRMED |
| Late Test answers 2 | `b238ae0a6f21` | `5298576a984a` | `d1d44fcc8096` | CONFIRMED |
| Late Test answers 3 | `52da1b54e8f5` | `2bf247312637` | `b9506cb053fc` | CONFIRMED |
| Late Test answers 4, same file | | `0a7ea5298e85` | `13e0f9a61b49` | CONFIRMED |
| The on-hold test on top, same file | | `e5b743a749f5` | `426851b54beb` | CONFIRMED |

**Landing set:** no line outside the records differs; its 50 records have the reasons they had in the cut I took, 48 under the same key. Ledger 0; order test and own tests, 109, pass. It still lands after `teacherNext.css:439-441`.

**Late Test answers with #988.** #988 takes a student who has another teacher now out of the Test's table. The late answers are put on the row before that, so they go with it. I read it and tried it: on the Firestore emulator, behind the block, with a scratch step in the lane's own test, a student with a late answer was moved to another teacher. The former teacher's list has no row for the student, no late answer and no name; moved back, both late answers are there again. The lane's file and #988's own file pass together, 19 of 19. The four slices against main: ledger 0; slices 2, 3 and 4 alone on their own parent exit 1, so they land as one pull request.

**Not run on this main:** the full suite, CI's browser jobs, the other emulator suites, the browser, first load.

## 24 December 2026, 13:19 UTC: the solver set on main 8397800f19fe: CONFIRMED

**Covers:** `claude/lane-solver-anywhere-design` at `e6d4f1822`, `slice-patches/restack-8397800f`, on main `8397800f19fe` (its CI not green when I read this). All thirteen trees and the alternative are the lane's: 3B `ca283dec792d`, last `ce0ba8716d6a`, alternative `e4183b493b93`. Ledger 0 at each step.

**One new cut,** `SOLVER-SUPPORT-3B-CALLER` `4aad1eedc309` (was `b83b483a3edc`): every added and removed line is the same, one ledger record moved. The other twelve and the alternative are the same files.

#988 changes `functions/gradingFunctions.js` as well. I read both: they meet in one function, `reviewLateAnswers`, in different halves. #988 changes what its list gives; 3B passes the district's switch to the marking when an answer is counted. Nothing 3B reads or passes was changed. What each patch waited for, it still waits for.

**Run by me:** 616 tests in 40 files, the set's own and those about the server functions 3B changes: all pass, none skipped.

**Not run on this main:** the emulator suites, the browser, first load, the full suite. The lane has them under way.

## 24 December 2026, 11:58 UTC: the student record and the case skills, second cuts: TAKE once the owner says yes; accessibility's four together: CONFIRMED

**Covers:** main `45f9341d7e24`; every tree is the lane's.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `student-record-opens-on-lessons-2` (O66; was `09ddd931dc25`) | `81148f63d006` | `4df0a72b1a48` | **TAKE once the owner says yes** |
| `case-skills-plain-words-2` (O68; was `ffa25832a15c`) | `61d8e3f971b5` | `e9f6f81f638f` | **TAKE once the owner says yes** |
| Accessibility's four and their join: `fae199d92c6a`, `2aa3e0ded34d`, `df57ff899aef`, `e7651b238a60`, `629657519a40` | | `5b84da956d71` | CONFIRMED |
| Late answers' double press on top, `6677932225af` | | `39159ee41ac9` | CONFIRMED |

My changes are in, word for word, and nothing else in the code changed. The student record has a test for each; I took each line out and its test went red. Ledger 0, order test and own tests pass on all.

**Not run:** the browser on these two second cuts (I drove the first ones; the difference is an order, a sentence and two lines of words), the full suite, CI's browser jobs. The lane runs them once, with the second versions of the late-answer drafts.

## 24 December 2026, 11:57 UTC: sign-in and first-hour patches, and the solver set, on main 45f9341d7e24: CONFIRMED

Rebuilt from scratch in each lane's order; every tree is the lane's. The new cuts differ from the ones I took only in the ledger records' place. What each waited for, it still waits for.

**`claude/lane-review-teacher-first-hour`,** stacked in this order. Ledger 0 on each step and for all eleven against main; order test and own tests pass at each step.

| | Patch | Tree after it |
| --- | --- | --- |
| Sign-in 1 to 4, same files | `21b79b2b11f3`, `4f27de66ba39`, `7e5fa3c950f3`, `81031426f5a4` | `3599d54216dc`, `d14a61355bc3`, `58f6d455b320`, `20e459ace73f` |
| Sign-in 5, password reset with no connection | `0045a5f2842e` (was `768b568bc2a4`) | `1490c8580e0b` |
| Sign-in 6, storage refused | `5f79e425c911` (was `cc5e9a377d01`) | `743caeb05dbd` |
| Grades caught up | `0f8c9f815801` (was `6882617213ae`) | `a40bb84a0652` |
| Bell schedule's save words, same file | `908cc0bfa406` | `c2ca54aaee50` |
| Step keeps the cursor | `e39ca50aab0a` (was `25fb05b67975`) | `b4c72ede578b` |
| Assign to a class, same file | `46646fc0082f` | `7f1b75d06e28` |
| Open administration, form f | `a765a6d9799e` (was `984893a4865c`) | `d77b89fcf3af` |

**`claude/lane-solver-anywhere-design`** at `d8afd1dd9`, `restack-45f9341d`: two new cuts, `SOLVER-SUPPORT-5C-BUTTON` `214bb89110b6` (was `1917594013c6`) and `5D-STUDENT-LESSON` `422182334d22` (was `88fc633ec708`). The other eleven and the alternative are the same files. Last tree `fd582116cbdd`, alternative `e77dabc30a7a`. Ledger 0 at each step. #954 gave the closed section a name in `assignmentWorkspaceView.jsx`; its condition is the one that stood there, word for word, so the solver's button meets a closed section as before.

**Not run on this main:** the browser, first load, the full suite, the emulator suites.

## 24 December 2026, 11:49 UTC: three drafts from the coordinator's walk (O66, O67, O68), and eight more new cuts CONFIRMED

### The three drafts

**Covers:** `claude/lane-review-teacher-first-hour`, each alone on main `45f9341d7e24`; all trees are the lane's, together `7b02b4bbf472`.

| Draft | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `student-record-opens-on-lessons` (O66) | `09ddd931dc25` | `d0d20c5d29d7` | **TAKE WITH CHANGES (1 and 2),** then the owner's yes |
| `gradebook-with-no-lessons-over-928` (O67) | `5b001ee3c545` | `7f9c84faacf3` | **TAKE once the owner says yes** |
| `case-skills-plain-words` (O68) | `ffa25832a15c` | `4fa35a55f59f` | **TAKE WITH CHANGES (3),** then the owner's yes |

**1. It can say something untrue.** A class whose lessons all open later: "Latest lessons", "Show all 2", and under it "No assignments are assigned to this student's class yet." In `StudentLatestLessons.jsx`, on the list it draws, add `emptyText={assignments.length ? 'No lesson is open to this class yet.' : undefined}`. A test for it.

**2. With many lessons open it leaves out the one due tomorrow, and every grade.** Eight open lessons, due in 1 to 8 days, and three closed with grades: it shows those due in 8, 7, 6, 5 and 4 days. The draft is there so that the record opens on grades. In `latestLessons`, sort by nearness to now:

```js
.sort((left, right) => Math.abs(dueTime(left) - nowValue) - Math.abs(dueTime(right) - nowValue))
```

Tried, with 1: the lane's four tests stay green. It needs a test with more than five open lessons.

**3. Two of the plain sentences say more than the code does.** The code counts a question that is not fully right, so one with part credit counts too; "wrong" is not true of it. And it counts one with tries left only once the lesson has closed. This is read beside a student's record, so it should be exact. In `CaseSkillsTab.jsx`:

- "… or more questions still not fully right when the tries ran out or the lesson closed, and at least …"
- "… or more questions not fully right at first and fully right later, and at least …"

Tried, with the same words in its test: green. The other sentences say what `skillAnalysis.js` does.

**Seen** at 1366 by 768, classic and new view (teacher harness, made-up school): the record shows the student's lessons with the grades and buttons of the Assignments list; an earlier marking period stays folded. In the classic view the first lesson is just inside the first screen. A class with its lessons taken away says the sentence and the list is grey; four classes with lessons, and no class chosen, say nothing. The rules are closed at first and open with Enter. The repository's own checks of the full record and of the case review (35 runs) pass.

**Tests:** ledger 0 and order test on each; 667 tests about these screens pass, none skipped; five breaks of mine, each red. First load, all three: 0, 0, 0, no file changed.

**Known and right to accept:** "No lessons to show" can stand for a moment while lessons load, as the lane says. The printed case review keeps its old words.

### New cuts, records only

Every tree is the lane's, ledger 0, order test and own tests pass, no line outside the records differs.

| Patch | Was | Now | Tree |
| --- | --- | --- | --- |
| `EXIT-TICKET-TIMING-ENDS` | `06b166a78146` | `5cb8a86404b0` | `9cf74f5cde7b` |
| `STEP-SOLVER-KEEPS-THE-KEYBOARD` (row 557) | `eb84fdc7f1a2` | `ff49441b65a4` | `a444b8ef08a2` |
| `TEKS-PATHWAY-WORDS` (row 377) | `cb6d758ed898` | `df57ff899aef` | `d67553d3a3bc` |
| `TEKS-COURSE-CHOSEN-SAID` | `d041a1a50094` | `dc81531373bc` | `6d158240f1f2` |
| `TEKS-PATHWAY-KEEPS-PLACE` | `79ef6395d0bf` | `3cc9a8fb5b41` | `35413cd7e60f` |

The four joins of the last three: all three `2541b27fc9a7` (`7268be7274aa`), course and place `b51e92cf6ffd` (`ebd37acae0c1`), course and words `dba34f14a042` (`42d493c7e28a`), place and words `6b338e34452d` (`f9c0467d479c`). Late answers' double press `6677932225af`, same file: `546d0e542c8b`. The lane's tree of "the four" together I did not rebuild.

**Not run:** the full suite and CI's browser jobs on this main; the rig; 390 wide for the three drafts, which the lane saw.

## 24 December 2026, 11:34 UTC: ten new cuts on main 45f9341d7e24, nine CONFIRMED and the landing set's looks TAKE

**Covers:** main `45f9341d7e24` (its CI not green when I read these). Every tree is the lane's. For each: the added and removed lines outside the ledger records are those of the cut I took, unless said; the records differ only in their place; ledger 0 and the order test; its own tests pass. Where an earlier verdict waits for the owner or for another patch, it still does.

| Patch | Was | Now | Tree | |
| --- | --- | --- | --- | --- |
| `01-SCREEN-LOOKS` (landing) | `2fa89781c472` | `d469bdde3d20` | `eee3f2f16a80` | **TAKE,** see below |
| `TEST-CHECKS-WORDS-BOTH-SCREENS` (row 147) | `b89200a11094` | `8e60c3ccabf3` | `79fcb52577f4` | **VOID (24 December, 13:30 UTC).** Its code is the same, but one ledger record gave the wrong reason and I did not see it: see the section above on main `8397800f19fe` |
| `classes-before-repairs` (row 159) | `55db92441fe7` | `6d8cbf8fd7ad` | `d0311654cd4a` | CONFIRMED |
| `graded-means-finished` (row 374) | `5652f4fce5b7` | `24e3a52fd64f` | `8e83b42ee83c` | CONFIRMED |
| `MASTERY-MATRIX-SAYS-WEIGHTED` (row 37) | `04a732819a55` | `f29288115706` | `06a76bd0309b` | CONFIRMED |
| `LATE-TEST-ANSWERS-4-STUDENT-WORDS` | `b75b00e38cae` | `0a7ea5298e85` | `603f0beddfea` | CONFIRMED, on slices 1 to 3 |
| `WARMUP-CLOSED-WORDS` | `359df050a499` | `21437f2af273` | `ebd7642bfac8` | CONFIRMED |
| `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` | `29e0e064f972` | `df2ac5f6a0f2` | `befc488932d3` | CONFIRMED, still held |

The other two, held, went to the lead by message.

**Same file, new tree, also CONFIRMED:** late Test answers 1 `23ed250f2609` (`9b6747c795ec`), 2 `b238ae0a6f21` (`d662f199ac0d`), 3 `52da1b54e8f5` (`1aa7492c9da4`); the on-hold test `e5b743a749f5` (`747a09dcd8f6`); `PATH-KEEPS-TYPED-ANSWER` `a916fb11e5f8` (`928d08d99e87`). The slices land as one pull request: the ledger is 0 for the four against main, and 1 for slices 2, 3 and 4 each on its own parent.

**The landing set's looks.** Two long lines were joined by hand, with #928's and #954's. I compared all 16 files of `src` word by word: what the patch changes on this main is exactly what it changed on `df50a21a8c9c`.

*The test edit,* `secureExamsButtons.test.mjs`: the student now starts the test before the monitor is read, because #954 offers Pause only for a test in progress. It is as strict: the four buttons, their order, the danger colour, the gap and the one line are all still asked for. Mine, each red: Pause never drawn; Pause not styled; main's own monitor; the new line taken out. Pause always drawn stays green in this file, and #954's own test goes red for it.

*In the browser* (teacher harness, made-up school): the repository's own check of the monitor's Submit passes in the classic and the new view, at 1366 and at 390. For a test not started the row is "+5 min" and "Submit", on one line, the gap kept. In the new view Submit is not red until `teacherNext.css:439-441` is mended, which is why it still lands after that.

818 tests in the 84 files about what it touches pass. First load by content, names held still: sign-in 0, student Home -10, teacher Home -1,784. Row 147: 0, 0, 0, no file changed.

**#954 beside the others.** It changed other lines of the same screens. The tests about each patch's files pass, none skipped: the slices together 912, Warm-Up words 554, row 159 237, row 374 479, row 37 112. Row 37's sentence and #954's new one on the same screen do not disagree: one says which questions count, the other how much.

**Not run:** the full suite and CI's browser jobs on this main; the browser for any but the monitor; the emulator suites; the first load for the eight others.

## 24 December 2026, 11:03 UTC: a contact closes its follow-up, second cut: TAKE once the owner says yes; the Gradebook keeps its lesson, new cut: CONFIRMED

**Covers:** `claude/lane-polish-top-twenty` at `533cb6a42`, two patches, each on main `96734c77e0d3`. Both trees are the lane's.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `contact-closes-its-follow-up` (was `f7fbff3d1e21`) | `d0a0b423989b` | `dfb3d9f78b33` | **TAKE once the owner says yes** |
| `gradebook-keeps-its-lesson` (was `e97be90828d1`) | `26b0d27b17d4` | `8322d5dc890b` | **CONFIRMED;** still waits for the owner |

Both together apply: tree `06f60e13278a` (mine; the lane gives none).

**The contact patch.** My change is in, and better than I wrote it: leaving the screen ends only what the form was opened for, so a follow-up opened at the same moment is kept. In the browser at 1366 by 768, classic and new view (teacher harness, made-up school):

| What the teacher does | Owed |
| --- | --- |
| Opens the follow-up, saves the contact | 1, then 0 |
| Opens it, goes Home, comes back by the menu | the form is empty; still 1 |
| Saves for another student | still 1 |
| Then goes back to the first student and saves | 0 |

Ledger 0, order test and its own tests pass, and 2,561 tests in the files that touch this, none skipped. First load by content, names held still: 0 at all three. Six breaks of mine, five red. The sixth, the wait of no time before the hand-off ends, stays green: it matters only in React's development check, not in the built site, and its reason is in the comment.

**The Gradebook patch.** Every line in `src` and `tests` is the same as in the cut I took; only the ledger record moved. Ledger 0, its tests pass.

**Not run:** the full suite and CI's browser jobs on these cuts, the rig, 390 wide.

## 24 December 2026, 10:55 UTC: the Work View certification names the values that changed: TAKE

**Covers:** `claude/lane-safari-firefox-walk` at `58db79f5c`, `slice-patches/HELD-certify-names-the-changed-fields.patch`, sha256 `55a243788295`, on main `96734c77e0d3`. My tree is the lane's, `591731b0b085`. One test file, no app code.

**It is no looser.** The two comparisons, the waits and the turns are main's, line for line. The new function is called only inside the finding, after the decision is made, and cannot fail on what it is given: every value it reads is a list.

**Run** on rig `58db79f5c`, no alarm. The whole certification with the patch, 26 tools on 8 devices: exit 0. The lane had run one device.

**Broken by me,** main's check beside the patched one, Data Modeling Lab, phone on its side:

| Fault | Main | Patched |
| --- | --- | --- |
| The lane's: the direction is emptied when the page is narrow | exit 1 | exit 1, and names it: "=positive" gone, "=" new |
| Mine: the direction changes only on turning back | exit 1 | exit 1, and names it: "=none" new, after turning back only |

Ledger 0, lint 0, the platform tests that name this file and the order test pass.

**Small, not a condition:** if only the order of the values changed, the finding would say "gone nothing; new nothing". It is still a finding, but its words would puzzle. "the same values in another order" would be clearer.

**Not run:** the full suite; the theme workflow that also uses this file.

## 24 December 2026, 10:18 UTC: the solver support set on the new main: CONFIRMED

**Covers:** `claude/lane-solver-anywhere-design` at `26826879e`, `slice-patches/restack-96734c77`, on main `96734c77e0d3`, rebuilt from scratch in the order of `ROWS.txt`. All thirteen trees are the lane's; the last is `644884d9e7ba`, and `a1d4e9529b48` with the alternative ledger records. Every sha256 is as written.

**The one new cut, `SOLVER-SUPPORT-4-PREFLIGHT-SETTING.patch`, `5b7220896893`** (was `145b720223d9`): no line it adds or takes away has changed, only the lines around its two ledger records. Main's own records in that file are all kept. In `LessonPreflightModal.jsx` it is still one import and one line, clear of what #928 changed there. My verdicts and what they wait for stand.

**Run by me on this main:** the ledger exits 0 at each step, and for the alternative against main; the order test 14 of 14 each time. 925 tests in 78 files, the set's own and all that name the preflight screen or the setting: all pass, none skipped. First load by content, names held still: 0 on sign-in, student Home and teacher Home, no file changed.

**Not run by me on this main:** the browser, the emulator suites, the tool job, the full suite. The lane has them queued.

## 24 December 2026, 10:12 UTC: status: a test run of mine that was outside the block

**What happened.** On 24 December, from about 09:58 to 10:00 UTC, a command meant for one test file was given none, and `node --test` with no file runs every test it finds. It did so in a scratch tree, on main `df50a21a8c9c` with one patch. I stopped it after two minutes. It was outside the network block and is in no log of the block.

**What ran.** The output names 107 files as started: `tests/firestore-rules.test.mjs` and 106 of the 160 under `tests/integration`. By their order, two more started, which makes 109: `gradeSplitServer.test.mjs`, whose eight tests failed, and a script that builds two lesson files and is named like a test. The output does not name a file that passes, so I cannot prove that nothing after these had started.

**What refused.** Every one of the 107 failed. The integration suites check for the emulator before they load the server's code, and there was none.

**What it left.** Nothing in the scratch tree that git shows as changed, except the patch I was reading. No verdict rests on this run.

**Credentials.** No Google credentials file is named in this container's settings, and the Firebase tool here is not signed in. I have not looked into the other access settings the container was started with, so I do not claim more.

**So that it cannot happen again.** I now start named tests only through a small script in my scratch folder. It stops when no file is named, when a name is not a file, and when the file is an emulator suite; those go through their own runners, behind the block. Tried with an empty list and with a rules suite: both stop, nothing runs.

## 24 December 2026, 10:06 UTC: a contact saved for a parent follow-up closes it: TAKE WITH CHANGES, then the owner's yes

**Covers:** `claude/lane-polish-top-twenty`, `contact-closes-its-follow-up.patch`, sha256 `f7fbff3d1e21`, on main `df50a21a8c9c`. My tree is the lane's, `51e96e0ae3bc`. With `mark-contacted-once` and row 6's fourth cut under it: `c3d578264720`.

**On the new main `96734c77e0d3` it does not apply:** only the ledger record of `TeacherWorkspace.jsx` refuses. It needs a new cut in any case.

**It does what it says,** in the browser at 1366 by 768, both teacher views (teacher harness, the repository's made-up school). The follow-up is opened, the contact saved, and 1 owed becomes 0. Saved for another student, chosen in the form, it closes nothing, and that student's history no longer speaks of a follow-up. Back on the first student, a contact then closes it.

**One change: a follow-up the teacher walked away from is closed by a later contact about something else.** Open the follow-up, leave for Home, come back to Parent Contacts by the menu: the form is still filled in for that student. Save a contact there with the reason "Positive contact", and the follow-up is closed without a word. Both views. On main the form comes back filled in too, but nothing is closed. The new view already holds this to be a fault for a follow-up with a date (`familiesModel.js`, "THE HAND-OFF FOR A DATED FOLLOW-UP ENDS") and ends the hand-off when the list is left.

What I tried, and it works in both views:

- `TeacherWorkspace.jsx`, under `sourceAction={parentContactSourceAction}`: `onLeave={setParentContactSourceAction}`.
- `ParentContactCenter.jsx`: a new prop `onLeave = null`, `useRef` in the import, and after the effect that reads `sourceAction`:

```js
const here = useRef(false);
useEffect(() => { here.current = true; return () => { here.current = false; setTimeout(() => { if (!here.current) onLeave?.(null); }); }; }, [onLeave]);
```

After leaving, the form comes back empty and the follow-up stays owed; the ordinary path still closes it. 2,560 tests in the 202 files that touch this are green with it. An effect in `TeacherWorkspace.jsx` itself is refused by `appShellSplit.test.mjs`, rightly. It needs a test of its own. **Cost:** teacher Home is 6 bytes above main where the patch alone is 2 below, so the lane has 6 to find.

**The three things the lead asked**

- *A follow-up it was not opened for:* another student, no. A second follow-up of the same student, no (its test). A follow-up with a date still asks first. One left behind, yes: above.
- *What now reads `evidence.resolvesEventId`:* two readers. The Action Center's list, which is the point. And the TEAMS sync's hold for work under integrity review: it looks only for marks of that review, and this screen is never opened from one, so no hold is lifted. An integrity incident's own parent follow-up is closed too, as it should be.
- *The two shortened lines:* the same. Grade Export's opener already drops an empty class and turns a missing lesson into none; the drawer's next line already tests for no student.

**Tests:** ledger 0, order test and its own 5 pass. Five breaks of mine, each red. First load by content, names held still: sign-in 0, student 0, teacher Home -2.

**Main's own, not this patch's:** a double click on "Save contact" saves two contacts, on main and here. The form is not held while it saves. Here it also writes two closing records; the second changes nothing.

**For the owner,** the lane's question as written. With the change, one thing to add: a teacher who leaves the screen and comes back finds the form empty, not filled in.

**Row 6 and "Mark contacted"** are audit two's. I had already driven the double click: on either button, in both views, it is now for one student. Nothing more read. If the two ever land as one change, the ledger against main exits 1 (two recorded hunks are gone), so land "Mark contacted" first or prune.

**Not run:** the full suite, CI's browser jobs, the rig, 390 wide.

## 24 December 2026, 09:39 UTC: two screens say when a late answer waits (P82, P81): both TAKE once the owner says yes

**Covers:** `claude/lane-review-teacher-first-hour`, two held drafts, on main `df50a21a8c9c`, rebuilt from scratch. Every tree is the lane's.

| Draft | sha256 | Tree alone | Verdict |
| --- | --- | --- | --- |
| P82 `export-says-late-answers-wait` | `b0b2fc9a865e` | `e04f125fea95` | **TAKE once the owner says yes** |
| P81 `grades-say-late-answer-waits` | `2d3ede31c492` | `3cd8f3c2127b` | **TAKE once the owner says yes** |
| Both | | `a500ad0e7537` | |

**Seen,** both together, in the real app on the emulators (rig `ea9fbd901`, no alarm), 1366 by 768, made-up school, with the server's own decisions. One student had a lesson with only a late answer, one partly in time, one with nothing sent, and one all in time.

- **Grade Export, classic and new view:** the two lessons with a waiting answer name the student and where to decide, each view its own place. The other two read exactly as before. The last step names lesson and student; the lesson with nothing waiting still says "Held back None". The number of grades and of files is the same. With the request refused, the lesson says "Late answers could not be checked.", never "ready to export".
- **The student's Grades:** "Waiting for your teacher" on the first lesson, one sentence beside the 50% of the second, and the other two untouched. The average counts the same two lessons.

**What it must not do, it does not:** no grade, average, file, count of grades or button changes, by reading and on screen. A student can read only their own receipts, by a rule that is on main already. First load by content, names held still, both together: 0 at all three, no file changed there.

**Tests:** ledger 0 and the order test for each alone; 307 tests of export, student grades, late answers, tenancy and the new view on both. My breaks: a lesson mixed up between classes, a failed check read as ready, the counts not moved, a teacher's own grade overwritten, each red.

**Small, not conditions**

1. **One break stayed green in P82:** the list cut short by the server treated as complete. The code is right; a line in the test would hold it.
2. **P81 is silent when the teacher has given more time and not yet decided.** That row then reads "Missing" and "nothing has been recorded for this assignment", as on main, though an answer waits. The model shows it; I did not drive it. `waitingEntry` returns early because the row has a reason of its own.
3. **"Decide on Home"** is not true while a class is in session or the room is shown: Home hides that list then. That is main's rule.

**Not proved:** that production needs no new index for the student's read. It asks two fields to be equal, as the teacher's list does. If it failed, Grades would say what it says today.

**For the owner,** the lane's two questions as written, and with P81 one more thing: the "See results" page of that lesson still says "this closed with no recorded work". It should follow soon, or the two pages disagree.

**Not run:** the full suite and browser jobs (the lane ran them on both together), the emulator suites, 390 wide.

## 24 December 2026, 09:34 UTC: late answers, the double press, cut again: TAKE

**Covers:** `claude/lane-review-accessibility` at `b62e6a6dbe`, `LATE-ANSWERS-DOUBLE-PRESS.patch` `6677932225af`, on main `df50a21a8c9c`. Tree from scratch `aa78cfeb9831`, the lane's. It replaces `6f173dcdaf1f`.

- **My change is in,** with two small differences, both sound: the function that moves the keyboard stands outside the component, and the pause cannot make the list deaf before the first question.
- **With the server's own decision** (real app on the emulators, rig `ea9fbd901`, no alarm): 18 double clicks at the foot of the window on classic Home sent nothing. In both views Enter twice, Enter held and Space twice sent nothing, the keyboard goes to Cancel and back, and "Yes, do not count" and "Count them" each still make one decision.
- **The lane's browser check, run by me** on the teacher harness, block-and-log on: 288 of 288. It now has a dozen rows, another row's question open above, and the button at the window's foot.
- **The two edited platform tests** ask the same of the new form, with the reason beside them, and more of the pause than before.
- Ledger 0; the order test and the late-answer tests pass, 259. My breaks: the pause taken off the list, made too short, or not stopping the click, and the page's jump put back, each red. The pause starting at 0 instead of before the page began stays green; it could only matter in a page's first 0.6 seconds.

**Release:** the site only. It should go out before many teachers meet this list, because the fault it cures is on main and is final.

**Not run:** the double click with another row open, against the real server (my run was cut off; the 288 have it on the harness), first load, the full suite, CI's jobs. No workflow runs the browser check yet; that needs a line in `.github/`.

## 24 December 2026, 09:12 UTC: the Action Center's button to Grade Export: TAKE

**Covers:** `claude/lane-demo-evidence-screens`, `ACTION-CENTER-GRADE-EXPORT-BUTTON.patch` `2e5c0ced9c7e`, on main `df50a21a8c9c`. Tree from scratch `e40d9f324e42`, the lane's.

- **It is what it says:** one word on one button, "Open Grade Transfer" to "Open Grade Export", the same line as in `6e6012fd32a1`. The sentence in the same row stays as on main, "ready in Grade Transfer", until O64 is answered.
- **Seen** in the classic Action Center at 1366 by 768, block-and-log on: the button reads "Open Grade Export" and opens the page headed "Grade Export". The new view does not use this screen.
- Ledger 0; the order test and the Action Center's tests pass, 69. With the old word back, its own test goes red.
- **The owner's yes:** the lane names Q347. The button and its new words are row 53 (part) of the owner's list, `owner-polish-yes-2026-12-23.md`, and row 53 is in the groups Q347 says yes to. I read both.
- **Land this or `6e6012fd32a1`, never both.**

**Not run:** first load, the full suite, CI's browser jobs.

## 24 December 2026, 09:09 UTC: a parent follow-up taken back (row 6): TAKE WITH CHANGES, then the owner's yes

**Covers:** `claude/lane-polish-top-twenty` at `340fdf2d4`, `first-hour/take-off-the-follow-up-list.patch` `a313aa46e030`, on main `df50a21a8c9c`. Tree from scratch `c8f3c509aa2d`, the lane's. Read in full, with every reader of the record it saves. The first cut, `00dd47f07df9`, I never read.

**Two changes.**

**1. Taking back today's slip also closes a follow-up the teacher meant.** The button answers every press this student ever had in the loaded history, not only those that put them on the list. A press older than 14 days no longer lists the student on this card, but the Action Center still owes it. I made one press 20 days ago and one today: two owed before, **none after**.

- *Change,* `src/components/teacher/ParentFollowUpRows.jsx`, `pressesOf`: only events at stage `teacherConfirmed` and not older than the 14 days `buildParentFollowUpCandidates` itself uses.
- *Tried:* the old follow-up stays owed. It also cures the other side: a student whose family was contacted 9 days ago, and who is then pressed by mistake, has no button today, and has one with the change. A note or an integrity incident within the 14 days still keeps the button away; an older incident is left untouched.

**2. A double click takes the next student off too.** The row goes at once, the next student's row moves up, and the second click lands on the same button there. Both views, in the teacher harness with four students listed: Arden and Bellamy both gone, two records saved, nothing said about the second. Enter twice is safe: the keyboard is left on nothing.

- *Change,* the same file: the button does nothing when `click.detail` is 2 or more.
- *Tried:* one student gone in both views, and single presses still work.
- **"Mark contacted" beside it does the same on main today:** a double click marks the next family contacted as well, and hides that student for a week. The patch moves those lines, so the same guard fits there. That one is main's fault, not a condition.

**Tests to add,** one for each. The lane's test of when the button is offered rebuilds the code from its text, and must be given the new names.

**What holds**

- **The button closes only follow-ups.** The record names one event by its id. The integrity reviews' own reader and the server's reader for grade sending look for the ids of integrity marks, which this never is; Watch Practice and dismissed patterns stay as they were.
- **It is not offered** for a day the teacher confirmed, a note, or an integrity incident on the list. It saves one new record and edits none.
- First load by content, names held still: 0 at sign-in and student Home, 8 bytes less at teacher Home. My form of change 1 brought in a shared helper and made it 3 more than main; a date comparison inside the file itself should avoid that.
- Ledger 0, the order test, and the support, Action Center, prefetch, integrity and new-view tests: 699 pass.

**For the owner,** the lane's question, with one sentence more: *if the student was pressed twice in the last two weeks, once on purpose, the button takes both off.*

**Not run:** the lane's `firstHour.mjs`, the emulators (it saves through today's function and today's rule, which I read), the full suite, 390 wide.

## 24 December 2026, 08:59 UTC: the Gradebook keeps its lesson (row 10): TAKE once the owner says yes

**Covers:** `claude/lane-polish-top-twenty` at `6d9ad23c3`, `first-hour/gradebook-keeps-its-lesson.patch` `e97be90828d1`, on main `df50a21a8c9c`. Tree from scratch `0b1416bf4f53`, the lane's. Read in full. No server function, no stored record: ids only, in the page, until it is loaded again.

- **Can a kept lesson show under another class? Not that I could make it.** Every place that changes the Gradebook's class empties the lesson in the same step, and the lesson kept is looked for among that class's own lessons. A class that changes teacher takes nothing with it.
- **Seen in both views,** 1366 by 768, in the teacher harness with block-and-log on, nothing outside asked. In Period 1 I chose a lesson the Gradebook does not pick itself, went to Students, to grade export and to Home, and came back: the same lesson each time. Period 5 opened on its own lesson, and Period 1 was still on mine after it. With a student open in classic, coming back shows the class again, on its lesson.
- **A link that names a lesson still opens that lesson,** by reading: one that is open is never replaced.
- **First load by content, names held still:** 0 at sign-in, student Home and teacher Home, and no file there changes.
- **Tests:** ledger 0, the order test, every Gradebook and new-view platform test: 260 pass. My breaks, each red: one lesson for all classes; a lesson the class no longer has; one opened under a student.

**For the owner,** the lane's question for row 10. It is fair as written, with its two consequences. I would add one sentence: *the Gradebook also stays on a lesson it picked itself, or one a link opened, not only on one the teacher chose; so a lesson that opens later that day is not shown until the teacher picks it or loads the page again.*

**Not run:** the lane's `firstHour.mjs`, the full suite, CI's browser jobs, 390 wide.

**Row 6,** `take-off-the-follow-up-list` `00dd47f07df9`: withdrawn by its lane before I read it. No verdict.

## 24 December 2026, 08:53 UTC: late answers, the double press: TAKE WITH CHANGES, not to land without them

**Covers:** `claude/lane-review-accessibility` at `92dbcc66e9`, `LATE-ANSWERS-DOUBLE-PRESS.patch` `6f173dcdaf1f`, on main `df50a21a8c9c`. Tree from scratch `39287f9da8bb`, the lane's. Ledger 0; the order test and the late-answer tests pass, 259. No server function.

**What holds, with the server's own decision** (real app on the emulators, rig `ea9fbd901`, made-up school, 1366 wide, both views, no alarm): with one row's question at a time and the row well inside the window, the double click does nothing. The keys are safe by the form of the patch, and I drove them with my change in.

**Two ways a double click still decides.** The lane's check has one late answer, in a tall enough window, so it cannot meet either.

| | What I did | What was stored |
| --- | --- | --- |
| **1. At the foot of the window,** classic Home | A double click on "Do not count", with the button within about 6 pixels of the window's bottom edge, 768 or 640 high | **"Count them", for another student's row.** Those answers were marked |
| **2. Another row's question is open above** | A double click on "Do not count" in a lower row, at its left edge in classic, its right edge in the new view | **"Yes, do not count"** for that lower row |

- **Why 1:** the keyboard is sent to Cancel, which is below the window, and the browser jumps the page by about half its height. The second click lands wherever the page stopped. Main has no such jump, so **the patch brings this one in**, and it is the worse of the two: it writes marks for a student nobody chose.
- **Why 2:** the open question above closes as the new one opens, so the row moves up by one line and its own question comes under the pointer.

**The change,** all in `LateAnswersPanel.jsx`, tried in the same app:

1. The whole list goes deaf for the 600 ms, not only Cancel. On the `<ul>`: `onClickCapture={ignoreDouble}`, where `ignoreDouble` stops the event (`preventDefault` and `stopPropagation`) while `performance.now() - asked.current.at < SAME_PRESS_MS`. The same line in `cancel` is then not needed.
2. Cancel takes the keyboard without the jump: in place of `autoFocus`, a `ref` that calls `focus({ preventScroll: true })` and then `scrollIntoView({ block: 'nearest' })`.

**Tried:** 72 double clicks, at three places on the button, with every order of two rows, at the foot of windows 768, 700, 640 and 560 high, in both views (the closest case at the foot in classic): nothing sent. Enter twice, Enter held, Space twice: nothing sent, the question open, the keyboard on Cancel. Cancel gives it back. "Yes, do not count" by keyboard and "Count them" by mouse still decide.

**Tests it needs:** the browser check with at least three rows, one question already open above, and the button at the window's foot. Two of the lane's four platform tests go red with my change, because they look for `autoFocus` and for the pause inside Cancel: they must ask the same of the new form, with the reason written beside them.

**The lane's questions**

- *Can "Yes" still come under the pointer?* Yes, as above. With the change it still can, but no press within 600 ms reaches it. A second press slower than that is a new press on a button that has changed; I would not hold the patch for it.
- *The 600 ms:* right. The usual double click is up to 500. A quick press on Cancel that is not heard costs one more press.
- *One more list item while the question is open:* fair. It is a line of its own, and the button says it is expanded.
- *The stand-in for the decision:* it does what the check needs and grades nothing.

**Not run by me:** the lane's browser check, phone width and dark theme, a screen reader, the full suite, first load.

## 24 December 2026, 07:37 UTC: Case review, answers waiting, cut again in two: both TAKE, best landed together

**Covers:** `claude/lane-demo-evidence-screens`, on main `df50a21a8c9c`, rebuilt from scratch. Both trees are the lane's. These replace `62cb16b991be`.

| Draft | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| A. `CASE-REVIEW-ANSWERS-WAITING` | `09ee7b8ad8bd` | `bf282ee089d1` | **TAKE once the owner says yes** |
| B. `HELD-CASE-REVIEW-READS-HELD-RECEIPTS`, on A | `e8316b2548e8` | `1991bfc5dea9` | **TAKE, once the integrator gives the word** for `functions/gradingFunctions.js` |

- **My two changes are in as I tried them,** split between A and B, and so is the missing test. The whole difference from the first cut is those, one tile on the Completion tab, and the note.
- **A without B is true for most students, not for all.** For a student with more than 500 receipts in 30 lessons, A can still say "Missing" and offer "MathMaster records no answers" while an answer waits. A's note says so, and today's review says it of everyone. I advise landing the two together: the same function is released for both.
- **Seen in the real app** with both in, on the emulators, in both teacher views at 1366 by 768 (rig `c37cab0f2`, no alarm): a waiting question reads "No answer counted", and the Completion tiles add up again.
- **Tests:** ledger 0 and the order test at each step; 176 case review tests; the emulator file 2 of 2; the 104 tests of the wrapped functions, tenancy and late arrivals with B in.
- **My breaks, each red:** the count run on from one lesson to the next (green before, red now); the new label put on every lesson; the new read asking for the wrong receipts; a receipt counted twice.
- **One break stayed green:** the new tile made to count a partly answered lesson too. Not a condition; one line in the test about such a lesson would hold it.

**For the owner,** with the lane's question 1: the label "No answer counted" and the tile "with answers waiting for a decision".

**Still to be proved after a release:** that B needs no index. The emulator does not check indexes, and B's note says the same.

**Not run:** the full suite, CI's browser jobs, first load.

## 24 December 2026, 07:15 UTC: two Case review drafts: answers waiting, TAKE WITH CHANGES; the support line, TAKE once the owner says yes

**Covers:** `claude/lane-demo-evidence-screens`, each alone on main `df50a21a8c9c`, rebuilt from scratch. Both trees are the lane's. Both are held.

| Draft | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `CASE-REVIEW-ANSWERS-WAITING` | `62cb16b991be` | `cd9fda62b508` | **TAKE WITH CHANGES,** then the owner's yes and the integrator's word |
| `CASE-REVIEW-SUPPORT-LINE` | `1bb4302295d3` | `7f1dde155dd0` | **TAKE once the owner says yes** |

### Answers waiting

**What holds.** I drove the real app on the emulators (rig `c37cab0f2`, made-up school, 1366 by 768, no alarm), through Students, the student, Open case review, in both teacher views. The student had one lesson with only late answers, one partly answered in time, and one with nothing sent. The note stands above every tab I opened, the first lesson is no longer "Missing" on any of them, the third still is, and both views say the same words. (The support line's code was in the same build.)

**Two changes.**

**1. For a student with many answers, the review still says "Missing".** The server reads at most 500 receipts for each 30 lessons, in no useful order, and nobody is told when it stops. I gave one student 510 other receipts and one answer waiting. The teacher's list still held the answer; the review said "missing", and offered "MathMaster records no answers on 1 assigned activity" as a fact to copy. Every submission leaves a receipt, so 30 lessons can pass 500.

- *Change,* `functions/gradingFunctions.js`, `loadStudentCaseEvidence` (from line 1943): beside the reads by lesson, one more read of `studentSubmissionReceipts` where `studentId` is the student and `disposition` is `held-for-teacher`, with the same limit; then keep each receipt once, by its id, before `buildCaseEvidenceResponse`. The projection already drops lessons nobody asked about.
- *Tried:* the same student then reads "Answers waiting for a decision". The lane's emulator test and 172 platform tests pass. It asks for two equal fields only, as the teacher's own list does, so it should need no new index; the emulator does not prove that.
- The patch then changes `gradingFunctions.js` too. The function to release is the same one.
- It needs a test: more than 500 receipts, and one that waits.

**2. "Questions & attempts" still says a waiting question was skipped.** In the partly answered lesson the student's late answer to question 1 reads "Skipped (a later question in the section was attempted)". That is said of the student, and it is not so. It goes into the questions CSV too, which has no note above it.

- *Change,* `src/platform/caseReview/studentCaseReview.js`, after `completion` is worked out: while that lesson has answers waiting, a question whose outcome is in `UNANSWERED_OUTCOMES` is labelled "No answer counted". The server need not say which questions wait, and the label is true of every one of them.
- *Tried:* only that lesson's labels change. All 165 case review tests pass.
- The new label is a word for the owner, with the others.

**One test to add.** No test has two lessons waiting at once: I made the count run on from one lesson to the next, and nothing went red.

**The lane's other questions.** The new count can hold only a number: it is the size of a set, whatever a receipt holds. No answer or time is added to what the server sends.

**Small, no change asked:** the rule under "Incomplete or missing assignments" still reads "Missing first, then closed incomplete", without the new kind between them. The Completion tab has no tile for the lessons that wait, so its tiles no longer add up; the note stands above them.

**My breaks:** a partly answered lesson renamed too, the server silent on answers not counted, "no answers" left in Grades: each turned the lane's test red.

### The support line

- **It hides nothing a teacher needs that I could find.** It drops zeros, and counts the Supports tab itself calls "n/a". Of the records the app writes today that I read, every kind is one its support's own entry measures, so none is lost. A staff record is always shown.
- **One thing the owner should know:** a support that was available and never used now reads "available on 1", without "0 recorded uses". The Supports tab and the printed table still show that zero.
- **My breaks:** the "n/a" rule off, and one count shown under another's name: each turned its test red.
- Ledger 0, the order test and the case review and support evidence tests pass, 222.

**For the owner:** the lane's questions 1 and 2, as written on its page, with the new label and the sentence about unused supports added.

**Not run:** the full suite, CI's browser jobs, first load, a phone's width, the print window. The lane ran first load and 390.

## 24 December 2026, 07:04 UTC: late answers, a double press on "Do not count" is stored: fault CONFIRMED on main; two student re-cuts CONFIRMED

### 1. The fault on main

**Covers:** main `df50a21a8c9c`, `src/components/teacher/LateAnswersPanel.jsx`, from #958. Read and driven only; I changed nothing.

**How:** the real app on the emulators, rig `c37cab0f2`, proved first; made-up school. A signed-in student sent two answers after the close, the server held them, and a signed-in teacher decided them on screen at 1366 by 768. Classic: Home. New view: Grading, then To review. No alarm in the log.

| On "Do not count" | Classic Home | New view |
| --- | --- | --- |
| Enter twice | Decided | Decided |
| Enter held down | Decided | Decided |
| Space twice | Decided | Decided |
| Double click, middle of the button | Nothing sent | Nothing sent (it presses Cancel) |
| Double click, left edge, upper part | Decided | Decided |
| One press | Asks first, as meant | Asks first, as meant |

- **Why the keys do it:** the question is drawn in the same place, and "Yes, do not count" takes over the very button that was pressed. After one press the focus is already on it.
- **Why the mouse does it only sometimes:** the two buttons lie partly over each other. In classic it is about the left half of the button and a little over half its height; in the new view about the left tenth. It moves with the length of the row's text.

**What is stored,** on each of the student's answers in that row, all of them at once: `permanently-invalid`, reason `teacher-did-not-count`, and the teacher's review with the class, `count: false`, the teacher's address and the time. The answer itself is kept whole. No grade record is written, so the work stays unmarked. The teacher reads "2 answers not counted."

**Is there a way back? None that I found.**

- The row is gone, and stays gone after a reload: the list holds only what waits.
- The server, asked to count the same answers afterwards, says `duplicate` and changes nothing. Main's own test holds it to that.
- The recovery report counts the two answers as `permanently-invalid` and lists nothing to review. I asked its server function; I did not open its screen.
- What is left to a teacher is to change the grade by hand, or give the student more time and have them answer again. Neither brings the answer back.

**What a cure must pass:** all six rows of the table in both views, with the focus somewhere safe after the first press. Taking the focus off is not enough for the mouse, and moving the button is not enough for the keys.

### 2. Two re-cuts for the student screens, set two

**Covers:** `claude/lane-polish-student-screens` at `9cc48c4b25`, on main `df50a21a8c9c`. The lane gives no tree for either alone; these are mine.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| ROW-109, "Not correct" in Live Challenge | `713566990a65` | `402c4a37735e` | **CONFIRMED** as a re-cut of `afe9c8e4297b` |
| ROW-212, American spelling | `4f3ae57e3adf` | `7de8dbd44521` | **CONFIRMED** as a re-cut of `268dedcbdffa` |

- **ROW-109: "records only" is true.** Every added and removed line is the same as before, in code, tests and records.
- **ROW-212: "same words, one sentence moved" is true.** Outside the ledger records no added or removed line differs. The moved sentence stands beside a new one for teachers, which has no such word.
- Ledger 0, the order test and their own unit tests pass: 22 and 128. The two apply together: tree `b4281bf40a05`.
- **Both wait for the owner's yes.** This confirms the re-cuts, not a first reading: I had not read either patch before.
- **Not run:** their browser checks, which the lane has still to run.

## 24 December 2026, 06:58 UTC: solver slice 1, cut again: TAKE; the solver set stands on main `df50a21a8c9c`

**Covers:** `claude/lane-solver-anywhere-design` at `35f6c7513`, `slice-patches/restack-df50a21a/`, all thirteen and the alternative records, applied from scratch on main `df50a21a8c9c`. Every tree is the lane's. This replaces the NOT YET of 06:27.

| Cut | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| 1, the resolver | `8228b719998c` | `7587825411e6` | **TAKE** |
| 1B | `3bb429c71d98` | `1f68e86c8a2c` | **CONFIRMED**, one ledger record moved |
| 5A | `6a3774464b95` | `b9d1399f9891` | **CONFIRMED**, no added or removed line differs |
| Alternative records, one pull request | `6ce5c1f8fdf6` | `ef45f68802a7` | **CONFIRMED**, two ledger records |
| The other ten, 3B `b83b483a3edc` among them | unchanged | last `a045feacb157` | **CONFIRMED** on the new trees |

- **The fault is mended the right way.** The question that asks for the equation after one move is on the never-offered list, with its reason. Grade 7 still reaches 4 families: the number did not move.
- **The edited test is stricter.** Six families are seven, and a new line shows that the same question by another family is offered.
- **My breaks:** the family taken off the list turns two tests red. The second, standard 7.11A taken off the solving standards, turns **none** red, on this cut or the one before: no family in the banks reaches the solver by it now, and the new line's made-up question still carries another standard's key.
- **One small thing, not a condition:** in `solverSupportPolicy.test.mjs:147` (the tree with all thirteen) the made-up question should also say `alignmentKeys: ['texas:7.11A']`. Tried: the test passes, and then goes red when 7.11A is taken off.
- Ledger 0 and the order test clean at each of the thirteen steps, and for the whole set as one change with the alternative records. All 278 of the solver's platform tests pass, none skipped.

**Not run by me on this cut:** emulators (3B's file passed 10 of 10 on the earlier tree, and slice 1 is not read by it), the full platform suite, browser, first load. The lane has them queued. The set is still held by its switch, off for every district.

## 24 December 2026, 06:52 UTC: the rig's third alarm patch: TAKE, with the other two

**Covers:** `claude/lane-safari-firefox-walk` at `43f318d590`, `alarm-more-NOT-IN-USE.patch` `7a09a62402e1`, on top of `2f96d59deb0a` and `c6bf7207b587`. All three on that branch's `2820acc56d`: tree `6e431c1c3426`, the lane's. Read in full. Lane tooling only: nothing of it is on main or in the app.

**Verdict: TAKE. The three go in as one change, on the lanes lead's word.** It closes what I had left as a follow-up.

**What I ran, in Chromium, sealed in**
- `alarm.sh` with all three: 61 ok, no FAIL, exit 0.
- Escapes of my own tried: 16, all refused or rung as meant but for those I sent the lead by message. Nothing in the app or in main's drivers uses those.

**Would a check of main start failing? None that I found.** All three patches in the shared runner, on main `df50a21a8c9c`: 5 of 5 jobs pass, every command exit 0, no alarm, and nothing in the logs of a page asking for what is now refused. The jobs: the Live Challenge browser job, `teacher`, `teams-family-emails`, `app-urls` and `teacher-new-view`.

**Not run by me:** Firefox (59 ok there is the lane's word), WebKit, and the other main jobs.

## 24 December 2026, 06:27 UTC: main `df50a21a8c9c`: what I took still applies, with new trees; one solver slice is red; four new cuts

**Covers:** main `df50a21a8c9c`, tree `1219022437d2`, after #958, #959, #963, #945, #967, #969, #956, #957 and #968. Every patch file at the tip of a lane's branch whose hash is on this page was tried on it, alone, then on top of others I had taken.

**How:** each applied from scratch, the ledger against main, `switchLedger.test.mjs`, and the unit tests the patch itself adds or changes. **Not run on this main:** browser checks, the full suite, first load, integration tests except the two files named below.

**1. One red: solver slice 1, `7f24314db795`. My TAKE does not stand on this main: NOT YET.**

- `solverSupportPolicy.test.mjs`, "reach on the banks": grade 7 reaches 5 families, the test wants 4. Every tree after it is red too.
- #959 moved the question family `7.10A:gen-reverse-total` to standard 7.11A, where the solver is offered. The question asks the student to write the equation after one move. The solver would show it.
- **The fix is not a new number.** The family goes on the list of families never offered, with its reason. I tried it: the reach test passes, and the lane's own test that counts that list needs its seventh.
- The other banks reach the same families as before. The switch is off for every district, so nobody meets this today.

**2. New cuts read**

| Cut | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| Solver 3B, after 0, 1, 2, 3A | `b83b483a3edc` | `b1d2b487aed9` | **TAKE.** #958 added a way for an answer to be marked, by the teacher's count; the switch is now passed there too. Emulator file 10 of 10. Not passed on: case 6 red. Always on: case 7 red. No other way round the switch found |
| Late Test answers, slice 1 | `23ed250f2609` | `1432ee1282d7` | **CONFIRMED.** One line differs from `1ccae5cb8ff9`: the count of callables, 254, because #958 added one. Its emulator file with slices 1 to 3 in: 5 of 5 |
| The answer box, empty under its example | `5fcf3a5b0d97` | `91a08cc06d48` | **CONFIRMED**, still waits for the owner. Records only |
| One Submit in Work View | `b281bc2fe977` | `412865fd9325` | Records only differ from `f74d7552c546`. I never read that one as new, so this is not a TAKE |

Late Test answers 2, 3 and 4 keep their files on top of slice 1: `5a46b8676d25`, `34e0626dba6a`, `711292d81ff7`. CONFIRMED; ledger 0.

Solver 3A, 4, 1B, 5A to 5F keep their files. Trees as the lane lists them, `3ffc058843e4` to `e6b5b62fc43b`. They wait for slice 1. Apart from that one red, their own tests pass on the full stack.

**3. Withdrawn by its lane:** `BELL-OFFLINE-ANSWER-WORDS` `1da081bd106a`. It still applies, but since #958 its sentence is not always true. **My TAKE is void.**

**4. No longer applies, no new cut seen yet:** `LC-LANDING-4-DEMO-2-TO-9` `633208420369`, in the records of `LiveChallengeStudent.jsx` only; and `projector-whole-letters.AFTER-LC-LANDING-4` `9ffdae141c8f`, which stands on it. `CONTENT-FIXES-2-EXAM` `55da3012f078` does not apply because #959 carries that work.

**5. CONFIRMED on this main, the tree, the ledger and the unit tests only.** An older cut or an alternative form may be among them; which one lands is its lane's to say. The verdict I gave each one stands as it was, with its conditions and the owner's yes where it waits for one. Four of them share a file with the nine merges, and in none is it app code: rows marked *.

| sha256 | Tree | Patch |
| --- | --- | --- |
| `2fa89781c472` | `2f21e062b53d` | 01-SCREEN-LOOKS |
| `6e6012fd32a1` | `1c89f2b4378e` | ACTION-CENTER-GRADE-EXPORT-NAME |
| `56d91d4abcc1` | `388195436f1b` | ACTION-CENTER-NAMES-THE-LESSON |
| `5cc2b7d3df14` | `bdb2982d21eb` | ACTION-CENTER-TABLE |
| `2aa3e0ded34d` | `d59da7d69a77` | ADD-A-REWARD-NOT-IN-ERROR |
| `3cf5c144dbdb` | `4d266309caa7` | ai-check-plain-words |
| `2153a90419a6` | `37155fb77f89` | ANALYTICS-WORDS |
| `46646fc0082f` | `7fa671e07d4a` | assign-to-class-focus-over-926 |
| `8303e9a1fd55` | `8525c5f152ff` | ASSIGNMENT-MENU-FITS |
| `27b5f382d742` | `407a6e20d3b3` | assignment-panel-presence |
| `fae199d92c6a` | `f428cd6b6e5d` | ATTENDANCE-FIRST-MARK-WORDS |
| `958c4ae38679` | `451c6efa5948` | ATTENDANCE-HISTORY-KEEPS-PLACE |
| `908cc0bfa406` | `7e35ce5f42c3` | bell-schedule-save-words |
| `e0e46bc785b5` | `f8518cc597ae` | CASE-REVIEW-NOT-OPEN-YET |
| `f07ff2f95263` | `ceb0dfcfb991` | CASE-REVIEW-WORDS |
| `f260c7b2afe4` | `4bc73aa51d3a` | CLASS-PAGE-COUNTS-ALL-SUPPORTS |
| `55db92441fe7` | `4bd98b30968a` | classes-before-repairs |
| `63685c42bde3` | `99b39e1bc7ae` | COMBINED-APPROVED-NINE |
| `77bd7081931b` | `6684224b7e8e` | COMBINED-SEVEN |
| `016993dfe091` | `ab5f3b1e0604` | COMPLEX-PLANE-NOTATION |
| `08c86981a186` | `72896530c43d` | course-table-says-what-it-does |
| `e8536a47ae07` | `8c6c64aecdcd` | CR-1-VITE |
| `fc6886e5d53a` | `f126d911090a` | CR-1 |
| `f189fbb909dc` | `ffd13140d597` | demo-plain-words |
| `2b702b345527` | `411e14291a46` | device-too-old-notice |
| `696b12980532` | `9b61688cba63` | DISCIPLINE-PRESS-SAID |
| `c5e46b44e995` | `09626f2ba897` | EDITOR-THREE-TOGETHER |
| `fe997039248a` | `6154fdcb9e76` | EV-1-VITE |
| `06b166a78146` | `45bcdf62d763` | EXIT-TICKET-TIMING-ENDS |
| `092fae713174` | `3ab5bfc26194` | FAILURE-NOTICES-NOT-READ |
| `7276988ab5af` | `dd83a35d55cc` | FUNCTION-OPERATIONS-BOXES |
| `d6c686aa4be0` | `1ac5410dfe24` | GRADE-EXPORT-ALREADY-EXPORTED |
| `04d7f9cd05b4` | `2223106ff151` | GRADE-EXPORT-NEEDS-REVIEW-WORDS |
| `5d2b48a6a66c` | `35729714f47a` | GRADE-EXPORT-OPEN-GRADES-NAMES |
| `d1e626d9b1e3` | `2041b5940554` | GRADE-EXPORT-REASON-WORDS |
| `5652f4fce5b7` | `015bc2940030` | graded-means-finished |
| `6882617213ae` | `0d88e586c12c` | grades-caught-up |
| `4271f8502313` | `519826e0e6ab` | GRADES-DETAILS-QUESTION-TEXT |
| `0d3945d75cd4` | `189c42e45890` | GRADES-DETAILS-WORDS-NO-BUILD-SETTING |
| `83d96966317b` | `39c4343e8e82` | GRADES-DETAILS-WORDS |
| `31c06bd9c4ce` | `efc5af9ab686` | HELD-CLIPBOARD-REFUSED-IN-WORDS |
| `68511efb5e64` | `3ac2a91fb5c3` | HELD-EDITOR-COUNTS-QUESTIONS |
| `bdd4f1023a2b` | `461a416ee22c` | HELD-EDITOR-NAMES-GRADE-EXPORT |
| `8a0f0d0d5e36` | `17eef95b8012` | HELD-EDITOR-SHOWS-THE-QUESTION |
| `270aa3cd0a9d` | `ca3aae127ac5` | HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE |
| `b33371b554ee` | `6eb164e4b7f9` | HELD-LIBRARY-OPENS-ITS-LESSON |
| `29e0e064f972` | `6a58a5aad1fc` | HELD-OWN-NUMBERS-KEEP-THE-ANSWER |
| `e1e9714dcac3` | `c0a9682286df` | HELD-REPAIR-CENTER-PLAIN-WORDS |
| `93ea12a25912` | `d45cd353f159` | HELD-REPAIR-SAYS-WHAT-CHANGED |
| `19031e4bf3ac` | `9b32697fce28` | integrity-box-aligned |
| `e5b743a749f5` | `c3d013cc0ce2` | LATE-TEST-ANSWERS-ON-HOLD-TEST |
| `33f5b29051bc` | `1b29f8ea21df` | LESSON-FILES-NO-DISTRICT-NAME * |
| `e361a3d1669f` | `ff359389aacc` | LIBRARY-FILTERS-SAID |
| `8feb607943de` | `84ee894a1f1a` | LIVE-ATTENDANCE-KEEPS-PLACE |
| `04a732819a55` | `5ec6cef6b227` | MASTERY-MATRIX-SAYS-WEIGHTED |
| `e5ecbe14ac0e` | `10beda8c6973` | math-tools-opens-on-its-list * |
| `1489c5f26dbb` | `0e5944863b44` | MODELING-LAB-NO-TEKS-LINE |
| `4542473dfec0` | `dc68d208efd5` | MODELING-LAB-SUBMIT-IN-WORK-VIEW |
| `300ac8f14405` | `b97383715075` | new-view-no-class-says-why-BAR-over-926 |
| `75d9b64776e8` | `558c039440b2` | NO-EMPTY-FORMULA-BOX |
| `4c8cc7176ca5` | `6f19091bb0d0` | no-skip-link-on-paper |
| `0cfa2335fc70` | `dbe3178afa68` | NOT-ENOUGH-WORK-YET-WORDS |
| `6c08c163a3b5` | `c6985d5c50bc` | NUMBER-BOX-KEEPS-TYPED-WORDS |
| `984893a4865c` | `b099ba68bc96` | open-administration-form-f-over-926 |
| `ee7f4fb78406` | `9860c80c5386` | open-on-older-safari |
| `cb89ecb98c02` | `939ee90e8b6f` | PARENT-CONTACTS-FORM |
| `3ae5370f92a2` | `5c79e8e2be93` | PARENT-CONTACTS-WORDS |
| `768b568bc2a4` | `6a8cd3411100` | password-reset-no-connection |
| `cc5b33397b99` | `bb3ea04684bc` | PASTED-QUESTION-KEEPS-ITS-SECTION |
| `8be2387f0bda` | `7dcfb4156b1c` | path-coverage-words |
| `5e68de11cd2f` | `8e7d57e5ece6` | PROCTOR-MONITOR-WORDS |
| `985dda6bace6` | `0dbe01eb608a` | projector-whole-letters |
| `513a362ce19e` | `78ebe8591a4b` | QUESTION-GRAPH-SEEN-WHOLE |
| `6b7eff81b5ac` | `25c7b4849175` | QUESTION-TAKES-NO-EARLY-PRESS |
| `4b275051ff92` | `df6d55516b11` | reset-pin-looks-off |
| `b64f3f00d937` | `d2bc81ef98b0` | section-shares-add-up |
| `1be9df0239c5` | `33e41722ab1e` | secure-step-check-waits-for-the-cursor * |
| `94915780c15e` | `fc849f958ca4` | SEQUENCE-COMPARISON-IN-VIEW |
| `21b79b2b11f3` | `5e899a2ba7a5` | sign-in-no-firebase-text |
| `be522d925339` | `9b370d8ba5a3` | sign-in-storage-refused |
| `81031426f5a4` | `56ebe833aeda` | slow-sign-in-way-on-over-925 |
| `4dcb61e2d01b` | `2b82f4972269` | STAAR-ANSWER-BOX-COLOURS-ON-THE-NINE |
| `ffab5fb68a09` | `2b82f4972269` | STAAR-ANSWER-BOX-COLOURS |
| `25fb05b67975` | `108f6bb752a6` | step-keeps-the-cursor-over-926 * |
| `eb84fdc7f1a2` | `e9ca5e188e7a` | STEP-SOLVER-KEEPS-THE-KEYBOARD |
| `7812a5ab86c8` | `3d71c2e5296d` | STUDENT-ASSIGNMENTS-OPENS |
| `968f4b89dca5` | `f62275c5aa3d` | SYSTEMS-3X3-LESSON |
| `7e5fa3c950f3` | `55dda0ef95ca` | teacher-form-after-failed-sign-in-over-966 |
| `5516218384f9` | `dcacec749460` | TEKS-COUNTS-SUBMITTED-WORK |
| `d041a1a50094` | `0a5264d7a2d9` | TEKS-COURSE-CHOSEN-SAID |
| `79ef6395d0bf` | `48c532932c82` | TEKS-PATHWAY-KEEPS-PLACE |
| `cb6d758ed898` | `962dffd38687` | TEKS-PATHWAY-WORDS |
| `a0b95c2dde23` | `1fe10fee36be` | TEST-CHECKS-FOLD |
| `b89200a11094` | `a75ba3f58771` | TEST-CHECKS-WORDS-BOTH-SCREENS |
| `e139bd15dec2` | `3257be228d95` | TEST-CHECKS-WORDS |
| `5ab63357e475` | `b8ba8ce4963c` | TEST-TIME-WARNING-WORDS |
| `b5e6b8a6ec24` | `9b1e069f3988` | TEST-TOOLS-ROOM-REMEASURED |
| `b8caddb46522` | `ebb8c56d543a` | this-week-for-a-teacher |
| `c691bf14dc09` | `9162e2e01e24` | tied-medal |
| `359df050a499` | `279ca8f4447f` | WARMUP-CLOSED-WORDS |

On top of another I took:

| sha256 | Tree | Patch, and what it stands on |
| --- | --- | --- |
| `e7651b238a60` | `367865e60128` | ATTENDANCE-MARKS-ONE-MESSAGE-AFTER-FIRST-MARK on ATTENDANCE-FIRST-MARK-WORDS |
| `629657519a40` | `79e27ccc2143` | FIRST-MARK+ONE-MESSAGE on ATTENDANCE-MARKS-ONE-MESSAGE-AFTER-FIRST-MARK on ATTENDANCE-FIRST-MARK-WORDS |
| `838560a0e620` | `f1aaea1a0984` | DISCIPLINE-HELD-KEY-ONCE-AFTER-PRESS-SAID on DISCIPLINE-PRESS-SAID |
| `b59197a10948` | `72199d67e6d8` | DISCIPLINE-UNDO-KEEPS-PLACE-AFTER-PRESS-SAID on DISCIPLINE-PRESS-SAID |
| `10ca4d23c6c6` | `0b989d7c1af8` | PRESS-SAID+UNDO on DISCIPLINE-UNDO-KEEPS-PLACE-AFTER-PRESS-SAID on DISCIPLINE-PRESS-SAID |
| `4f27de66ba39` | `4d97394dc941` | sign-in-numeric-error-code on sign-in-no-firebase-text |
| `b341b76b5989` | `972057abe0ff` | EXIT-TICKET-BACK-UNTIMED on EXIT-TICKET-TIMING-ENDS |
| `cca1ca3b8d01` | `569461e5a1fc` | LEDGER-EXIT-TICKET-PAIR-TOGETHER on EXIT-TICKET-BACK-UNTIMED on EXIT-TICKET-TIMING-ENDS |
| `42be09241860` | `a8567c0d3c59` | ACTION-CENTER-WORDS-AFTER-TABLE on ACTION-CENTER-TABLE |
| `024987bce24c` | `b6befbcb32df` | TEST-QUESTION-TAKES-NO-EARLY-PRESS-AFTER-QUESTION on QUESTION-TAKES-NO-EARLY-PRESS |
| `980fc0664d75` | `5bc2b6412083` | REPEATED-MESSAGE-REPLACES-THE-LAST-AFTER-QUESTIONS on TEST-QUESTION-TAKES-NO-EARLY-PRESS-AFTER-QUESTION on QUESTION-TAKES-NO-EARLY-PRESS |
| `f1b4933aff41` | `33b75fa6649d` | REWARD-SUGGESTION-KEEPS-PLACE-AFTER-ADD-A-REWARD on ADD-A-REWARD-NOT-IN-ERROR |
| `d1f79850bc56` | `5f99ecc8fb62` | REPAIR-IMPORT-KEEPS-SECTION on PASTED-QUESTION-KEEPS-ITS-SECTION |
| `b3d016ffc498` | `e55a970cd649` | COMPLEX-PLANE-POWERS-NOTATION on COMBINED-APPROVED-NINE |
| `c1906d45a819` | `4a1a04178274` | MODELING-LAB-TEACHER-LINE-CHECK on COMBINED-APPROVED-NINE |
| `4dcb61e2d01b` | `7615c8a36765` | STAAR-ANSWER-BOX-COLOURS-ON-THE-NINE on COMBINED-APPROVED-NINE |

Three more apply on top of one I took, but I did not run their tests: `a393a3daf399` on `2fa89781c472` (tree `ed0c285f8706`), `2e02a29506c3` on `5cc2b7d3df14` (`63abac4011c1`), and `4a9b612bf4de` on those two (`de1c67e9e830`).

The remaining patch files with a hash on this page did not fit main `60a4f37aa616` either, alone or on one of mine. They are older cuts, work already merged, or cuts that stand on more than I tried. I say nothing new about them.

## 24 December 2026, 05:55 UTC: row 147's second screen, now opened in a browser: my TAKE stands; the editor's three together: tree CONFIRMED

**Covers:** `TEST-CHECKS-WORDS-BOTH-SCREENS.patch` `b89200a11094`, on main `60a4f37aa616`, tree `fedc128aac0f`. On main `d8eef90ed5ac` it applies too: tree `08909b5dd3b3`. This fills the gap I named under 05:24.

**How I reached it:** the teacher harness at 1366 by 768, block-and-log on, nothing outside asked. Classic view: Assignments, then Create and Assign. New view: Plan, then Create and Assign. Then Upload Assignment File, with the repository's own Algebra II Honors unit test. The harness skips the server's check, so in my scratch copy I sent that one call to the real check code, `testCyclePreflight.mjs`, with made-up question kinds. The rest of the screen is the patch's.

| Case, the same in both views | Heading | Button |
| --- | --- | --- |
| Every line ticked | Nothing in this list stops publishing | on |
| One line crossed, nothing blocked | Nothing in this list stops publishing | on |
| Three kinds missing | Not ready to publish yet | off |
| The server not yet answering | Checking the Test… | off |
| The server fails | Not ready to publish yet | off |
| **Blocker elsewhere: no title** | Nothing in this list stops publishing | off; "Give the assignment a title." and "1 thing still to fix." |
| **Blocker elsewhere: late date before the due date** | Nothing in this list stops publishing | off; that date is named, and "1 thing still to fix." |

The sentence is true in every case. With a blocker elsewhere, the red box and the bar at the foot say what holds the lesson back, and the heading does not contradict them. All eight new lines draw whole. No page errors. **Still TAKE once the owner says yes to O28.**

**Two older faults on this screen, main's and not this patch's:**

- **The bar at the foot says "Ready to create" while the Test is blocked and the button is off.** It reads only the review's own list, not the Test's (`LessonPreflightModal.jsx`, the foot). Beside "Not ready to publish yet" the two contradict each other.
- **When the check fails on the server, the teacher reads one bare word from the server** under the heading (I sent "internal"), and no advice to try again.

**The editor's three together:** `EDITOR-THREE-TOGETHER` `c5e46b44e995`, applied from scratch on main `60a4f37aa616`: tree `712e98eb4f5c`, the lane's. **CONFIRMED**, the tree only. It applies on main `d8eef90ed5ac` as well: tree `e4b62db7c215`.

**Not run:** the first screen again, the full suite, the editor's tests on this main.

## 24 December 2026, 05:49 UTC: the rig's alarm, both patches: TAKE, together

**Covers:** `claude/lane-safari-firefox-walk` at `88be9c1ac704`, `docs/handoffs/lanes/safari-firefox-walk/`. Lane tooling only: nothing here is on main or in the app. Both patches read in full.

| Patch | sha256 | Tree I rebuilt |
| --- | --- | --- |
| `alarm-NOT-IN-USE.patch` | `2f96d59deb0a` | `30d733686b73` |
| `alarm-gaps-NOT-IN-USE.patch`, on the first | `c6bf7207b587` | `f5a111dfb233` |

**Verdict: TAKE, both or neither.** Nothing goes in before the lanes lead's word.

**What I ran, all in Chromium, all sealed in, with nothing outside ever answering**
- `alarm.sh`: 45 ok with the first patch, 50 ok with both. No FAIL, exit 0.
- The rig's own proof (`start.sh`, then `prove.mjs`) with both patches in the block, on main `60a4f37aa616`: every line ok, "proved", exit 0, no alarm in any log.
- Escapes of my own tried: about 25, all refused or rung as meant but for those I sent the lead by message. They are a follow-up, not a reason to wait. The app and main's drivers use none of them.
- Two false alarms of today's rig are gone. One remains, on the safe side, and no driver on main sets it off.

**Would a check of main start failing? None that I found.**
- By reading: main's drivers hand back made-up answers in four places, and each is made by the driver. None uses the patterns the new alarm can ring on. Read again on main `d8eef90ed5ac`: the same four.
- By running, with both patches, through the shared runner on main `60a4f37aa616`: 5 of 5 jobs pass, 21 commands, every one exit 0, no alarm. They are the Live Challenge browser job and the journeys `teacher`, `teams-family-emails`, `app-urls` and `teacher-new-view`.
- `teams-family-emails` was a known local red on this rig. It now passes.

**To do when it goes in, none of it blocking**
- `README.md` line 159 and the `teams-family-emails` row of `KNOWN-LOCAL-RESULTS.md` will be out of date.
- `drivers.mjs` does not look for the alarm's line; `ci-node` does, and turns that run's exit 0 into 9.

**Not run by me:** Firefox (this container has none, so 43 and 48 there are the lane's word), and the other main jobs, about 87.

## 24 December 2026, 05:31 UTC: the projector's whole letters after the Live Challenge landing, two cuts: CONFIRMED

**Covers:** `claude/lane-polish-top-twenty`, `slice-patches/polish-top-twenty/after-live-challenge/`. Rebuilt from scratch: #967 at `bbf6e5a73bca` (on main `60a4f37aa616`), `LC-LANDING-4-DEMO-2-TO-9` `633208420369`, tree `76a173d393dd`. Every tree is the lane's.

| Cut | sha256 | On | Tree | With `tied-medal` `c691bf14dc09` |
| --- | --- | --- | --- | --- |
| 2a, after landing 4 | `9ffdae141c8f` | `76a173d393dd` | `8da4044da62c` | `f2433cca2c8f` |
| 2b, after `PROJECTOR-TITLE-WHOLE` `c891c3138892` too | `09b38e3d4f25` | `2a09903183d0` | `37a91e64bd2c` | `c45effc35163` |

- **2a: the claim holds.** Code, note and test are form 1's (`985dda6bace6`), every added and removed line. Only the ledger record differs, and it keeps both sides.
- **2b: true for the code it keeps, not for the note and test, as its own page says.** The podium names and the results title are form 1's lines. The room title's line is not touched: it stays exactly `PROJECTOR-TITLE-WHOLE`'s. So the note has one paragraph more, and the test no longer looks at the room title; the other patch's browser journey holds that.
- **2b's base is a join someone must make.** `PROJECTOR-TITLE-WHOLE` meets landing 4 in the workflow's steps, `pass3BrowserDriversInCi.test.mjs` and the ledger record. I made it myself, both sides kept, landing 4's first, three line numbers moved by 20 in the record, and got the lane's tree `2a09903183d0`. No product line clashes.
- **Ledger** 0 for each patch on the one before it; the order test passes at each step. The three own tests pass with the medal on; with the projector's fix taken out, both of its tests are red, in 2a and 2b. On 2b with the medal, all 341 platform tests that name the projector pass.
- **To know:** 2b waits on row 290, for which the lane found no yes from the owner. If #967 or landing 4 is cut again, these trees go with it.

**Not run:** a browser, the full suite.

## 24 December 2026, 05:24 UTC: row 147 on both screens: TAKE once the owner says yes to O28

**Covers:** `TEST-CHECKS-WORDS-BOTH-SCREENS.patch` `b89200a11094`, `claude/lane-polish-fixes-teacher-data`, alone on main `60a4f37aa616`. Tree `fedc128aac0f`, the lane's; ledger 0. It replaces `e139bd15dec2`, which I took. By diff: four sentences on the two screens, one new test, the note, three records. 826 tests pass, the ledger order test and every platform test that names the changed files among them.

**My miss.** I had proposed "The Test's checks passed" for the second screen's heading. It is not true: a line can be crossed and nothing be blocked. The lane found it.

| Sentence | What the code does there | Verdict |
| --- | --- | --- |
| Nothing in this list stops publishing | Shown when the server's list of errors is empty | **True**, and no more. It speaks of the list only |
| Not ready to publish yet | Shown while something blocks; the button is off | **True** |
| Checking the Test… | The server is being asked | **True** |
| Not available until this Test is ready to assign. See the list above. | The two buttons are off while something blocks | **True** |

**The first, against the cases that broke the earlier wordings:**

- **A line crossed, nothing blocked.** I ran three such plans: a kind the bank does not hold, with enough others left; a retired kind; a lesson with no Review where the policy asks for none. Each crosses one line and blocks nothing. The sentence is true of all three.
- **The Test is fine, the review around it is not.** The button waits for the rest of the review too (`LessonPreflightModal.jsx:1189`). The sentence does not speak of it. Read in the code.
- **If the check cannot be completed,** the screen says "Not ready to publish yet" with the reason under it.

**The note's release order is right:** functions first, then the site, together. In between, a heading of one age stands over lines of the other, and neither is false.

**For the owner (O28):** may these four sentences be used?

**Not run:** the second screen in a browser, the full suite, emulators, first load, CI's browser jobs. The lane has them queued.

## 24 December 2026, 04:00 UTC: row 162 with my change in: TAKE

**Covers:** `math-tools-opens-on-its-list` `947ed74bae33` (was `a5ed6c6f9618`), `claude/lane-polish-top-twenty`, alone on main `60a4f37aa616`. Tree `e36023aa79a3`, the lane's; ledger 0; order test passes. By diff, my five test lines and nothing else. Green on the patch, red on a Lab that opens a tool only when first opened in the classic view. The `teacher-new-view` job of the entry below stands: no line it runs has changed. The full suite, and CI's other jobs that open the Lab, are the lane's.

**The file that stands is `e5ecbe14ac0e`, tree `acccf500f4ff`: CONFIRMED,** in place of `947ed74bae33`. By diff only its note grew, by one paragraph that proposes to the integrator the two sentences I named in the journey. Ledger 0; both tests pass.

## 24 December 2026, 03:59 UTC: row 162 with one line of #926's check changed: TAKE WITH ONE CHANGE, to the lane's own test

**Covers:** `math-tools-opens-on-its-list` `a5ed6c6f9618` (was `adde2fbbddea`), `claude/lane-polish-top-twenty`, on main `60a4f37aa616`. Tree `57a73cc9bc56`, the lane's; ledger 0; order test passes. The screen is byte for byte the one I had confirmed. New: one line of `newTeacherViewParityJourneys.mjs`, and its reason in the note.

### The line: I accept it

**What the journey is for:** a screen left open through a switch of view takes the words of the view it is now in, both ways. **What the old line gave it:** in Math Tools the two views opened differently, so a tool opening by itself showed that the page had followed. Row 162 ends that difference: the Lab is now the same in both views. The old line would be red on correct behaviour, and it is.

**What is lost, plainly:** on Math Tools the journey can no longer tell a page that followed the switch from one that did not, because there is nothing left to tell apart. No line could. The other five screens still prove the following, each with words of its own.

**Does anything the old line would have caught now pass?** One thing: a Lab that decides once, when it is drawn, whether to open a tool, and does not look again at the switch. Reached the way this journey reaches it, that Lab shows the list in both views, which is what row 162 wants. So it is not a fault in this journey. It is one elsewhere: see the change below. The old line also showed that a tool can be drawn in the classic view. The accessibility check of the Lab does that, by choosing a tool there and waiting for it.

| My break, on the patch | New line |
| --- | --- |
| A tool left open from the start | red |
| The sentence missing | red |
| The sentence missing in the classic view only | red |
| A tool opens in the classic view, following the switch (main's screen) | red |
| Another screen keeps the other view's title | red, at that screen |
| A tool opens by itself only when the Lab is first opened in the classic view | **green** |
| A tool opens by itself 0.6 seconds after the switch | **green** |

The last one passed because the line looks once and the journey moves on. The old line did not guard against it either.

**The whole `teacher-new-view` job, both drivers, in CI's fonts:** main alone, 96 journeys and 72 screens, no finding. With the patch, 96 and 72, no finding.

### The one change: `tests/platform/mathToolsOpensOnItsList.test.mjs`, the lane's own

Row 162 promises that no tool opens itself in the **usual** view. The test draws the Lab with no page at all, so the view is never asked, and the sixth break above stays green there too. After line 16, before `const html = ...`:

```js
  // As it first opens in the usual view (no data-teacher-view) and in the new one.
  for (const teacherView of [undefined, 'new']) {
    globalThis.document = { documentElement: { dataset: teacherView ? { teacherView } : {} } };
    try { assert.doesNotMatch(renderToStaticMarkup(React.createElement(Lab)), /mm-tools-lab-tool"/, `${teacherView || 'classic'} view`); } finally { delete globalThis.document; }
  }
```

I tried it: green on the patch, red on that break, red on main's screen.

**For the integrator, whose check it is; not asked of the patch:** the journey's title still says "takes the words, **and the opening tool**, of the view it is now in", and the comment above `toNew` still speaks of "a classic tool open full screen". Neither is true once row 162 lands.

**Not run:** the full suite, and CI's other jobs that open the Lab.

## 24 December 2026, 03:44 UTC: `EXIT-TICKET-TIMING-ENDS` `06b166a78146` stated again for today's mains: TAKE

`claude/lane-polish-fixes-assignments-library`. My verdict on the patch is **TAKE**, and it carries to this cut, which I CONFIRMED on 23 December: only its ledger record differed from the one before. I had said "once the owner says yes"; his yes to row 392 is given: polish group 3, 23 December, on the polish walk's page (`owner-polish-yes-2026-12-23.md`, line 115, on `claude/lane-polish-walk`).

| On | Applies | Tree | Ledger | Order test and its own tests |
| --- | --- | --- | --- | --- |
| `498674247c56`, alone | unchanged | `101518dcbde3` | 0 | 24 of 24 |
| `60a4f37aa616`, alone | unchanged | `511db416445b` | 0 | 24 of 24 |
| `60a4f37aa616`, after Gate Rider 1 to 9F | unchanged | `e77523e96ba5` | | 24 of 24 |

Gate Rider's whole stack with it, 5 and the join is `0cdec2e51396` on `60a4f37aa616`, as audit one has it, and the order test passes there. No browser check or full suite was run again for this.

**Two things for whoever lands it with Gate Rider.**

- **Gate Rider's stack is not wholly switched off with this in it.** This patch has no switch: a teacher who takes out a lesson's last exit ticket question sees a new sentence, and the lesson's exit ticket timing goes off. The rest of the stack stays dark. Its note and records still say "Waits for the owner's yes".
- **It clashes with #962,** which is open, in one ledger record, `workspaceAssignmentActions.js.json`. Its code goes on over #962. Whichever lands second is cut again.

## 24 December 2026, 03:24 UTC: row 147 cut again: TAKE; every line says no more than its check tests

**Covers:** `TEST-CHECKS-WORDS.patch` `e139bd15dec2` (replaces `158bf53753b9`), `claude/lane-polish-fixes-teacher-data` at `c2c1d01c8`, alone on main `60a4f37aa616`. Tree `48274643bc43`, the lane's. Ledger 0; the ledger order test passes; 245 tests of the files it touches and their neighbours pass. The owner's yes: Q389.

I read each line against its code again and ran the patched check on my own fifteen made-up plans.

| Line now | Crossed when, in my runs | Verdict |
| --- | --- | --- |
| Each part of the Test has enough kinds of question | a part names fewer approved kinds than it asks questions | **True** |
| The Test's plan was found | there is no plan | **True** |
| This lesson has a Review section | no section is a Review. An empty Review is ticked, and the words allow it | **True** |
| Each part has a spare kind of question, or one that makes new versions | neither is there | **True** |
| MathMaster can grade every kind of question in the Test's plan | the server cannot grade one, or does not hold it | **True** |
| No section of this lesson is marked Test, Retest or Quiz | a section has any of the three | **True** |
| No answer field was found in the Test's plan | a field with an answer's name is there | **True** |
| All 12 questions can be shown with the tools they need / Every question can be shown with the tool it needs | a kind uses a tool that is not approved, or not the one the plan asks for | **True**, for a Test that has a plan |

- **They are my sentences word for word,** and the two lines that tested nothing are gone. What is checked, and what blocks a Test, is unchanged.
- **The new test is a real one.** It runs the check on faulty plans and wants only the line that names the fault crossed. Ten breaks of mine are each red: five checks made always true, the Retest's line given the Test's count, Quiz forgotten, the plan's tool ignored, an old claim put back, a line that tests nothing put back.
- **Seen on Secure Exams' Test at 1366 by 768,** a good plan and a faulty one, in the classic view and the new (Grading, Tests): the same lines and headings in both, nothing cut. The plans were made up in scratch and went through the real check. The second screen, the lesson's own check before publishing, I read and did not open: it draws whatever lines the server sends.
- **The headings** "Ready to assign" and "Not ready to assign yet" are true, as I said before. Q389 speaks of the ten sentences. "Ready to assign" stood in the words the owner was shown for this row under Q356; "Not ready to assign yet" and the message that quotes it I did not find on that page. For the lead to settle; no change to the patch asked.
- **A teacher sees the lines only after a server release.** Until then the new heading stands over the old lines. The note says so.
- **Still as today, because the yes does not name them:** the second screen's headings, and "the secure preflight above" beside the class-wide buttons, which now names a heading that is no longer there.

**Not run:** the full suite, the emulators (one of the four edited tests runs only there), first load. They are the lane's.

## 24 December 2026, 03:07 UTC: row 491 cut again, and a check I had left out

**My miss.** At 02:05 I confirmed `STAAR-ANSWER-BOX-COLOURS` `0f2e8ab1ca89`. **That confirmation is withdrawn.** One ledger record was not in key order, and `tests/platform/switchLedger.test.mjs` is red on it. I had run the ledger command, which does not look at the order, and not that test. The lane found it.

**So I ran that test over every second form I confirmed today, and every joined set I still have built.** On `498674247c56` all pass but the void one. Fourteen second forms and accessibility's four I also ran on `60a4f37aa616`: all pass there too. The test is part of my reading of every cut from now on.

**The new cuts, `claude/lane-polish-fixes-question-screen`: my TAKE carries, with the owner's yes (Q356, item 4).**

| File | sha256 | On `498674247c56` | On `60a4f37aa616` |
| --- | --- | --- | --- |
| `STAAR-ANSWER-BOX-COLOURS`, alone | `ffab5fb68a09` | `3754ac5c683f` | `2938534875e6` |
| `STAAR-ANSWER-BOX-COLOURS-ON-THE-NINE`, the one that lands, on `COMBINED-APPROVED-NINE` `63685c42bde3` | `4dcb61e2d01b` | `baca59fb3682` | `f079574c26f3` |

- All trees are the lane's. Against the void cut, one record line moved. Between the two new files only line places differ: the nine and row 491 share one file, a browser check, in different parts.
- Order test 14 of 14 on all four trees; ledger 0 on the nine and on main; its unit tests pass.
- **In the browser, on the nine with row 491:** its own check `staarBoxColours` passes, and is red with the nine's style sheet put back (typed words 1.01 to 1 in yellow on blue). `sampleIsPaleInDark` and `regressionBoxes`, which stand beside it, pass.
- **Not a result:** the whole file `assignmentChromeJourneys.mjs` ran into my own time limit. It is the lane's to run, with the full suite. Audit two holds the verdict on the nine.

## 24 December 2026, 02:44 UTC: row 471, second form for main `60a4f37aa616`: CONFIRMED

**Covers:** `reset-pin-looks-off` `4b275051ff92` (was `049fb35d4272`), `claude/lane-polish-top-twenty`. Tree `b6afc9eecdbf`, the lane's; ledger 0. Only the ledger record moved, beside #966's, with its line number. Code, test and note are the same. Its test passes, and is red on main's screen. It still waits for the owner's yes. This closes the "no longer applies" in the entry below.

## 24 December 2026, 02:44 UTC: main `60a4f37aa616` (#966, #965): row 364 CONFIRMED; what still applies

**Row 364, `teacher-form-after-failed-sign-in-over-966` `7e5fa3c950f3` (was `314d15b9a377`), `claude/lane-review-teacher-first-hour`: CONFIRMED.** Only one ledger record differs; no line of code or test. Alone on this main: tree `16cc12206f4a`, ledger 0, 2 tests pass, and one goes red with the patch's line taken out.

**#966's change does not meet it.** #966 lets the shared caller take options and gives only the deletion of a student nine minutes. The patch adds one line inside the teacher's password sign-in, far from both places, which does not use that caller. The two share no line and no value.

**The six sign-in patches together:** tree `0b3ab71eb609`, the lane's; ledger 0; their 22 own tests pass. The journeys on a built site, on this main, are the lane's to run.

**The rest, applied only, not run:**

- **No longer applies:** `reset-pin-looks-off` `049fb35d4272` (row 471). It clashes in one ledger record, `src/SignInAccess.jsx.json`, which #966 also changed. Its code goes on. It needs a second form.
- **Apply as they are:** the look set `2fa89781c472`; accessibility's four with the join; the Library's lesson; Math Tools; the class bar; the date boxes' focus; the bell and Warm-Up words; own numbers; `d6c686aa4be0` (already exported); rows 321 and 491; `5516218384f9`; `d1e626d9b1e3` and `5d2b48a6a66c`.

## 24 December 2026, 02:42 UTC: three more seen in the new teacher view: Recovery's cut 10, CR-1, Gate Rider switched on

All on main `498674247c56`, in the local made-up school at 1366 by 768, every address outside this machine refused and logged; the app asked for none. Every tree is the lane's. Main has since moved to `53bbd182c092` (#966, student deletion: server, scripts and sign-in words). CR-1 and CR-1-VITE still apply there; I did not try the other two.

### Recovery's cut 10, the assignment page's live numbers: works the same in both views

**Covers:** `cut-10-HELD-live-numbers-on-the-assignment-page` `53a4ef52828f`, `claude/lane-recovery-turn-in-build`, on the stack without cut 3. Tree `dae88537c372`. Ledger 0 on its parent; its 16 tests pass. Still held: its two sentences need the owner's yes.

Reached from Assignments (new view: Plan, Assignments), pressing the lesson in session, for a class of 8:

| | Main, both views | Cut 10, both views |
| --- | --- | --- |
| Once the class has answered | 0 working now, **8 not signed in** | 3 working now, 1 stuck, 1 on other work, 4 not signed in |
| Before every student has answered | the same wrong numbers | "Checking who is working now…", then the numbers |
| One student cannot be read | | "Could not check 1 student, so that student is not counted here.", 3 not signed in |

I held the answers back, and refused one, in the made-up database, in scratch only.

### CR-1, the sample district, switched on: works the same in both views

**Covers:** `CR-1` `fc6886e5d53a`, tree `e151292111b9`; with `CR-1-VITE` `e8536a47ae07`, `529d8c6e32cc`. My verdict stands: CONFIRMED, held off. New view: Setup, Demo, District. The five cards, both choosers and the "every number here is made up" sign are there, with the same button looks as in the classic view. The lane's own check on this main: exit 0, 90 checks, the new view in light and dark among them.

### Gate Rider switched on: the same in both views, with one wrong sentence to put right before the switch

**Covers:** `claude/lane-build-gate-rider`, 1 to 9F, EXIT-TICKET-TIMING-ENDS, 5 and the join. Tree `8809f3e8b876`. Audit one holds the verdict on the patches; this is the two places the lead named. I sent one wrong try as a made-up student, then opened the same work as the teacher.

| Place | Classic view | New view |
| --- | --- | --- |
| View as Student, from Assignments: draw, press, send a try, read the result | Works | The same, to the pixel in size and place |
| A student's Work, the question's row | 0% credit, both facts marked | The same |
| "View Student Work" on that row | Opens the student's **scratchpad**: "No saved scratchpad is available for this question." | The same |
| "Inspect Response / Override Grade" on that row | Shows the track, p(x) = (x + 2)(x − 1)(x − 4), and its height at each gate | The same |

- **A sentence that is not true.** The tool's note for the teacher (`GateRider.jsx:371`) ends "View Student Work shows the polynomial the student built." It does not: that button opens the scratchpad. The button that shows it is "Inspect Response / Override Grade". **Proposed:** "Inspect Response / Override Grade shows the polynomial the student built." A teacher reads it, so the words are the owner's. It shows only with the switch on. I read where the note is drawn, the check before assigning; I did not open it there.
- **A small one.** In that inspector the saved track stands as code, `{"roots":[-2,1,4],"halves":2}`, beside the polynomial. Other tools show no code there.
- Neither shows while the switch is off.

## 24 December 2026, 02:28 UTC: accessibility's four as one tree: CONFIRMED

**Covers:** `claude/lane-review-accessibility`, on main `498674247c56`, applied in this order. Every tree is the same as the lane's.

| Row | Patch | sha256 (before) | Tree |
| --- | --- | --- | --- |
| 469 | `ATTENDANCE-FIRST-MARK-WORDS` | `fae199d92c6a` (`22f7be631cf3`) | `cebca9f65f2f` |
| N78 | `ADD-A-REWARD-NOT-IN-ERROR` | `2aa3e0ded34d` (unchanged) | `b6c2bed93755` |
| 377 | `TEKS-PATHWAY-WORDS` | `cb6d758ed898` (`895788c09796`) | `b85f1b309458`; alone `662b0d1d5c00` |
| 521 | `ATTENDANCE-MARKS-ONE-MESSAGE-AFTER-FIRST-MARK` | `e7651b238a60` (`a6896fb24a24`) | `fda76566f4ca` |
| | the join | `629657519a40` (`dac01e5fb5c1`) | `9fa8830cb6f4` |

I compared every added and removed line with the forms I had read. Only notes and ledger records differ: "waits for the owner's yes" now names it, and row 521's note says it was audited. No line of code or of a test changed. The ledger is 0 against main for the five, and their 16 own tests pass together. The full suites are the lane's.

## 24 December 2026, 02:27 UTC: one patch per lane in the new teacher view; TEKS & Mastery counts submitted work: CONFIRMED in both views

**Covers:** `TEKS-COUNTS-SUBMITTED-WORK` `5516218384f9`, `claude/lane-demo-evidence-screens`, on main `498674247c56`. Tree `dc81092adf22`, same as the lane's; ledger 0; its 10 tests pass. Audit one read the patch and holds its verdict. This entry is the screen, which nobody had seen.

Local made-up school, 1366 by 768, every address outside this machine refused and logged, none asked for. Two students on a one-question, three-step lesson: one submitted it right, the other has done one right step and not pressed Submit. Classic view: TEKS & Mastery. New view: Grading, Mastery. **Both views show the same:**

| | Main | With the patch |
| --- | --- | --- |
| Student Matrix, the student who only started | 33% | — |
| Item Analysis for the question: responses, right in the end, average tries | 2, 50%, 0.5 | 1, 100%, 1 |
| Both students, once the second has submitted right | 100%; 2, 100%, 1 | the same |

**Outside this patch, by reading only:** the Students screen and a student's page build their own mastery from the same records and are not changed, as the note says for everything outside TEKS & Mastery. Where they read such a question they still count it.

**The new view, one teacher-facing patch per lane, seen by me on this main:**

| Lane | Patch | In the new view |
| --- | --- | --- |
| Demo evidence screens | `5516218384f9` | Works as in classic |
| Teacher data | the look set `2fa89781c472` | Two looks lost without three lines of `teacherNext.css` |
| Assignments and Library | `b33371b554ee` | Works; the notice fits the new filter boxes |
| Accessibility | `a6896fb24a24` | Works on Attendance and in the live room |
| Top twenty | `adde2fbbddea` | Works as in classic |
| First hour | `300ac8f14405` | Made for the new view; works |

**Correction to the entry on row 521:** the lanes lead tells me `ATTENDANCE-FIRST-MARK-WORDS` (row 469) has the owner's yes, Q347. Nothing waits on him there.

## 24 December 2026, 02:20 UTC: totals the lanes sent for patches I had already read

These are the lanes' own runs, on their word. I did not repeat them. No verdict changes.

| Patch | What the lane ran | Result | Still to come |
| --- | --- | --- | --- |
| Sign-in where storage is refused, the six together (tree `e1137dd2e240`) | A built site, a student and a teacher, six ways of refusing storage, on `498674247c56` | 91 of 91; main alone fails where local storage is refused | |
| A new teacher's first hour, ten patches together (tree `93f41b6e27af`) | Full suite, tools, 22 plain checks, lint, build, ledger | 22,575 pass, 0 fail, 2 skipped; tools 2,031 pass | 38 emulator suites, CI's browser list |
| EV-1, CR-1 `fc6886e5d53a` and their companions, switches on | 79 of CI's browser jobs, on `5083a3cd6aac` (four on `716113f5d045`) | 74 pass; 5 red, which the lane calls known local results; one more red once beside another job and green alone, cause not known | The reds on main alone. EV-1 and EV-1C no longer apply on `498674247c56` and need a new cut |
| Late-answer slices 1 to 4 | Ledger, each on its own parent | Slice 1 exits 0; 2, 3 and 4 exit 1. They land as one pull request | |

## 24 December 2026, 02:20 UTC: row 521 cut again, attendance marks share one message: TAKE; both of the owner's conditions hold

**Covers:** `ATTENDANCE-MARKS-ONE-MESSAGE-AFTER-FIRST-MARK` `a6896fb24a24`, `claude/lane-review-accessibility`, on `ATTENDANCE-FIRST-MARK-WORDS` `22f7be631cf3`, on main `498674247c56`. Tree `92106f66e83d`, same as the lane's. With the join `dac01e5fb5c1`: `2f67590ebfe2`, same. Ledger 0 on its parent and against main. It replaces `980fc0664d75` and `354c91e9128b`. Row 510's two patches are not under it.

**It cannot land alone.** It sits on `ATTENDANCE-FIRST-MARK-WORDS`, whose own yes from the owner I have not seen. The two go together, with the join.

| The owner's condition | What I found |
| --- | --- |
| No button behaves differently on any other screen | **Holds.** `Toast.jsx` and `App.jsx` are not touched. Only saved attendance marks go through the new code, and only the two attendance screens and the live room make those. Marks from the gradebook sync are quiet and stay so |
| Nothing added to the first load | **Holds.** By content, names still, against main: sign-in 0, student Home 0, teacher Home 10 bytes less. Against its parent: 0, 0, 15 less |

**On screen,** local made-up school, 1366 by 768, every address outside this machine refused and logged, none asked for. Four marks, one after another:

| Screen | Main | With the patch |
| --- | --- | --- |
| Attendance History, classic view | 4 messages at once | 1 |
| Attendance, new view (Class, Attendance) | 4 | 1 |
| Live room (new view's Home, Live room, Attendance) | 4 | 1 |

I did not reach the classic view's own way into the live room; it draws the same panel.

**The four places the lane asked me to try to break:**

- **The second fetch after a save cannot fail by itself.** The same file must already have loaded for the deadline work just before it, or that step reports its own message and stops there. So a saved mark is never told as not saved because of it.
- **The two values that outlive the screen** do no harm: taking down a message that is gone does nothing, and only a saved mark ever asks.
- **The keyboard rule** works, and is red when removed, in the tests and in the browser check. While the keyboard stays on a message, further marks do pile up as today; it ends when the keyboard leaves.
- **The live room's ignored failure** leaves things as they are today.

**Kept apart, as they should be:** a mark that failed, and an extension that would shorten, each keep their own message.

**Red when broken** (mine): the keyboard rule gone, never taken down, the last one forgotten, an extension's message sharing, a quiet mark speaking, the live room not connected.

**Ran:** 120 attendance tests with its own 8. The whole private-controls job at CI's four sizes, P9 among them: 896 checks, exit 0. That job was still owed by the lane. **Not run:** the full suites, the emulators, a real screen reader. A message replaced quickly may be cut short when read aloud; only a real one can tell.

## 24 December 2026, 02:05 UTC: the second forms for main `498674247c56`, the four extra sentences for row 147, and row 408's three lines

Every tree below is one I built myself on main `498674247c56`. "Same" means it is the lane's tree. Browser steps ran in the local made-up school at 1366 by 768, with every address outside this machine refused and logged; none was asked for.

### Row 408: three lines in `index.html`: CONFIRMED, held for the owner's sentence

**Covers:** `device-too-old-notice.patch` `2b702b345527` over `open-on-older-safari.patch` `ee7f4fb78406`, `claude/lane-safari-firefox-walk`. Trees `66f27f737e51` and `4e2dc712ea52`, both same. I built the site and opened it in Chromium made to behave like the old browsers.

| Device | Stand-in file | What it shows |
| --- | --- | --- |
| Today's | not asked for | Sign-in |
| Old, can be served | arrives | Sign-in |
| Old, can be served | lost, or answered "not found" | **Sign-in** (without the three lines: the "too old" notice) |
| Truly too old | arrives or lost | **The notice**, no sign-in |

- **Yes to both questions**, with one precision. When the file is lost, sign-in opens, but the app itself does not load behind it. The person meets the app's "Something went wrong on this screen" with its **Reload MathMaster** button **after** signing in, not before. I saw the app's file refuse to load in that state, and load once the stand-in arrived; the panel itself I read in the code and did not drive. The test's comment, "the app then fails to start", should say that.
- **Red when broken:** the three lines taken out, the too-old half dropped, the wrong file name, any script accepted. One test fails each time, the right one.
- Not Safari, not an iPad. The sentence on the notice is still a placeholder for the owner.

### Row 147, four more sentences

| Proposed | What the code does there | Verdict |
| --- | --- | --- |
| Ready to publish | The Test's own checks passed. The publish button also waits for the lesson's other checks (`LessonPreflightModal.jsx:1189`) | **Says more.** Use **"The Test's checks passed"** |
| Not ready to publish yet | While this shows, the button is off, also when the check could not be completed | **True** |
| Checking the Test… | The server is being asked | **True** |
| Not available until this Test is ready to assign. See the list above. | The class-wide buttons are off while the list has an error, and the heading above uses the same words | **True** |

### Teacher data's look set, `01-SCREEN-LOOKS` `2fa89781c472`: the joins are right; TAKE, but not before three lines the integrator owns

**Covers:** `claude/lane-polish-fixes-teacher-data`. Tree `a4fffaa0add9`, same. Ledger 0.

- **It is its thirteen patches, line for line,** plus two code joins, and I read both. The Action Center cell keeps the table spacing and the lesson's name; the analytics title keeps #926's words and the course check. Two of the thirteen (`2224b5674932`, `88a3fce2bf8c`) were read by another audit, not by me.
- **109 of its own and the ledger's tests pass.**
- **First load, by content, names still:** student Home 13 bytes less, teacher Home 1,788 less.
- **Known fault, and I see the same.** In the **new** teacher view the chosen TEKS & Mastery tab looks like the other tabs, and Submit on Tests is not red. The lane's own check on the set: 4 pass, 4 fail. With `:not([class*='tw-'])` added to the three lines `src/components/teacher/next/teacherNext.css:439` to `441`: 8 of 8. On main: Submit is not red there today either, but the tab **is** marked, so the set alone would take that mark away.
- **So the three lines go in before it or with it.** They are the integrator's file.
- Not run: the full suite, the other browser jobs.

### Three that are more than a ledger record

**Assignments: `HELD-LIBRARY-OPENS-ITS-LESSON` `b33371b554ee`: CONFIRMED, still held for the owner's yes.** `claude/lane-polish-fixes-assignments-library`. Tree `c2f485af3bf2`, same. 22 tests pass. First load 0.

- **Classic view:** the same code as the form I confirmed, once the new view's value is empty; pressed on all seven lessons, each shown and in focus.
- **New view, pressed on all seven lessons with no class chosen:** each is shown, in sight and in focus. On main the press only opens the list.
- **New view with a class chosen:** the three lessons that class does not have are shown first, under "Opened from Library · not given to this class", with one Clear filter that clears it. With a folder chosen too, there is still one Clear filter, the boxes' own.
- **Nothing #926 shows is lost:** the two filter boxes, the folder kept on the way back to the Library, "Repair Center: <lesson>, Open the questions" and "Not now" all behave as on main, and the list is not moved past that line.

**Top twenty: `math-tools-opens-on-its-list` `adde2fbbddea` (row 162): CONFIRMED, waits as before.** Tree `359329141b8d`, same. The screen's file is byte for byte the one I confirmed before. It replaces main's line for the new view. Seen in both views: the list of 27 tools and "Choose a tool from the list to try it.", no tool open; a press opens one, with "Technical details" closed. 278 related tests pass. First load 0.

**A new teacher's first hour: `new-view-no-class-says-why-BAR-over-926` `300ac8f14405`: CONFIRMED (Q224).** Tree `348d7edd0501`, same. Read beside #926: its new Home says "No classes yet" and "ask your administrator to give you one"; this bar says "No classes yet. You are not the teacher of any class yet. Ask your administrator to give you your class." The two agree, on different screens. Journeys C1 to C12 pass. First load: teacher Home 32 bytes more by content (the note says 34), others 0.

### CONFIRMED: only records or context changed

I compared every added and removed line with the form read before. None differs outside the ledger's record files unless the row says so. Each tree is the same as the lane's, each patch's own tests pass, and each ledger exits 0.

| Lane | Patch | sha256 | Tree | Note |
| --- | --- | --- | --- | --- |
| Demo evidence screens | `MASTERY-MATRIX-SAYS-WEIGHTED` (row 37) | `04a732819a55` | `2710bbe68ead` | |
| Accessibility | `TEKS-PATHWAY-WORDS` (row 377) | `895788c09796` | `ef02adeb81b6` | |
| | `TEKS-COURSE-CHOSEN-SAID` | `d041a1a50094` | `5add53b03492` | |
| | `TEKS-PATHWAY-KEEPS-PLACE` | `79ef6395d0bf` | `99d2efa51ffb` | |
| | `DISCIPLINE-PRESS-SAID` | `696b12980532` | `0792a9171f91` | |
| | `DISCIPLINE-HELD-KEY-ONCE` | `838560a0e620` | `1a63438cdc53` | |
| | `DISCIPLINE-UNDO` with join `10ca4d23c6c6` | `b59197a10948` | `474884073472` | Over PRESS-SAID |
| | `LIVE-ATTENDANCE-KEEPS-PLACE` | `8feb607943de` | `37baa9d0e8fe` | Only lines around the change differ |
| | `ATTENDANCE-HISTORY-KEEPS-PLACE` | `958c4ae38679` | `05c56da5cad4` | One test line opens the classic screen inside #926's wrapper. No assertion changed; both tests red on main's screen |
| Polish fixes, question screen | `STAAR-ANSWER-BOX-COLOURS` (row 491) | `0f2e8ab1ca89` | `6b2a7ad2112a` | **Withdrawn:** see the entry on row 491 above |
| Teacher data | `GRADE-EXPORT-REASON-WORDS` | `d1e626d9b1e3` | `e58ae1ddc161` | |
| | `GRADE-EXPORT-OPEN-GRADES-NAMES` | `5d2b48a6a66c` | `b11c43af84ae` | |
| Demo evidence screens | `GRADE-EXPORT-ALREADY-EXPORTED` | `d6c686aa4be0` | `3b31b886ec22` | See below |
| Chromebook day | `LATE-TEST-ANSWERS-3` | `52da1b54e8f5` | `a6f528c3f0e7` | See below |
| | own numbers | `29e0e064f972` | `f1e6f4ca8763` | |
| First hour | `open-administration-form-f-over-926` | `984893a4865c` | `d3933ce5cc6e` | Earlier form read by another audit, not by me |
| Top twenty | `this-week-for-a-teacher` (row 321) | `b8caddb46522` | `34bba226a742` | One line of its note |
| | `reset-pin-looks-off` (row 471) | `049fb35d4272` | `4a99ba1f9a88` | |
| Assignments | `LIBRARY-FILTERS-SAID` | `e361a3d1669f` | `0d94bc65ecdd` | |
| Solver | Slices 4, 5C, 5D | `145b720223d9`, `1917594013c6`, `88fc633ec708` | `53b76998abda`, `9f131c71cb87`, `7e29621ac005` | Held off |

- **`GRADE-EXPORT-ALREADY-EXPORTED` in the new view: the line stays true.** The new view moves lessons the gradebook sync already has into a group of their own, but they were never exported as a file, so they are not counted as "already exported". What is no longer exact there is a comment in the code: "the two numbers differ by exactly this many" does not hold once some lessons are in the sync's group. Words for whoever cuts it next; no reason to hold it.
- **`LATE-TEST-ANSWERS`, slices 1 to 3 or 1 to 4: one pull request.** Ledger 0 against main for the stack, but slice 3 alone on its own parent exits 1, because it rewrites a line slice 2 has a record for. The lane's note says 0 for each.
- **The new view's own attendance screen** is not covered by the two attendance patches.

### Read in full for the first time

**`BELL-OFFLINE-ANSWER-WORDS` `1da081bd106a`: TAKE (Q155).** `claude/lane-review-student-chromebook-day`. Tree `aca8bb82a826`, same; ledger 0. Words only, in the question, which loads after Home. Its 6 tests pass, and its browser check passes with 152 lines. My breaks: said when online, said once answered, said in a preview, the Warm-Up's line gone, the closed line not joined: each is red in the tests or the browser check. **One break stays green in both:** the line of `QuestionEngine.jsx` that remembers the close was seen offline (`if (closeNow !== sectionClose) setSectionClose(closeNow);`). The check never redraws the question once the connection is back, so it cannot see the sentence vanish. The line is right; the check should redraw. Not a reason to wait.

**`WARMUP-CLOSED-WORDS` `359df050a499`: TAKE (Q217).** Tree `5835ad71fa17`, same; ledger 0. One sentence. It is true: `assignmentLifecycle.js:662` gives "closed" when the teacher closed the Warm-Up and when its time ran out. The words are the ones in the owner's answer. `533dbe66e0e5` is dropped.

**First hour, `assign-to-class-focus-over-926` `46646fc0082f`: TAKE once the owner says yes.** Tree `46d17db032b6`, same; ledger 0. One line. All teacher journeys pass at both sizes, N among them. With a plain `autoFocus` instead, N is red in the way the note says: a due date moves from December to March. The question for the owner: may the keyboard start in "Regular due" when a teacher opens a lesson's dates and classes?

### Solver 5E, read as a new cut: CONFIRMED, held off

**Covers:** `SOLVER-SUPPORT-5E-PREVIEW` `d5b665f1393c`, `claude/lane-solver-anywhere-design`, over 5D. Tree `f339a7bd5a8f`, same; the thirteen `72397f44fd90` and with the alternative records `44d8dbb27299`, both same. Ledger 0 on its parent and for the whole.

- Test files only. The preview now swaps the stand-in the harness really uses.
- **The new test asks the right thing.** Red with the old swap, red with the stand-in turned off, and red when a plain harness has the switch on.
- **The page check had not been run on this tree. I ran it: exit 0, all 16 lines,** phone and laptop, among them no button with the setting off, the district off, no calculator, or on an exit ticket.

### What I did not run

The full suites, the emulators and CI's other browser jobs, for any of these. They remain the lanes'.

## 24 December 2026, 01:33 UTC: row 147, a Test's checks, line by line: NOT YET, nine of the ten lines say more than their check tests

**Covers:** `TEST-CHECKS-WORDS.patch` `158bf53753b9` on `claude/lane-polish-fixes-teacher-data`, on main `498674247c56`; my tree `d92624504447`. It applies, and its own four test files pass (64 tests). Those tests hold that the words are where the screen draws them. None can hold that a sentence is true of its check.

**This replaces my earlier "TAKE once the owner says yes" for this patch.** I had looked for sentences that went further than the old ones, not for sentences that went further than the code. The owner asks the second question, and it is the right one.

**How I read it.** The code from `functions/shared/testCyclePreflight.mjs:435` and everything it calls. Then I ran the patched check on fifteen made-up plans and wrote down which lines it ticked.

| # | New sentence | What the check tests | Verdict | Truest sentence the check supports |
| --- | --- | --- | --- | --- |
| 1 | There are enough equal questions for the Test | Each part of the plan names at least as many approved question kinds as it asks questions. Nothing compares the kinds with each other or with the part's standard and level | **Says more** ("equal") | **Each part of the Test has enough kinds of question** |
| 2 | The Test is set up | A plan with at least one part was found | **Says more**: ticked while line 1 is crossed because no question can be drawn | **The Test's plan was found** |
| 3 | The Review is set up | One section of the lesson has the role Review. A Review with no questions is ticked | **Says more** | **This lesson has a Review section** |
| 4 | Corrections are set up | **Nothing. Always ticked**, also for a Test given outside MathMaster, which has no Corrections | **Says more** | None. **Take the line out** |
| 5 | The Retest is set up | **Nothing. Always ticked** | **Says more** | None. **Take the line out**; line 6 is the Retest's real check |
| 6 | There are enough equal questions for a Retest | Each part has one kind to spare, or one kind that makes new versions. One is enough, however many questions the part asks | **Says more** ("enough", "equal") | **Each part has a spare kind of question, or one that makes new versions** |
| 7 | Every question can be graded without showing its answer | The server can grade every kind the plan names; four versions are tried of a kind that makes its own. Showing is not tested | **Says more** ("without showing its answer") | **MathMaster can grade every kind of question in the Test's plan** |
| 8 | Students cannot see Test questions before the Test | No section of this lesson has the role Test, Retest or Quiz | **Says more** | **No section of this lesson is marked Test, Retest or Quiz** |
| 9 | No Test answers are sent to a student's device | No field in the Test's plan has one of a list of answer names. Only the plan is read, and only the names | **Says more** | **No answer field was found in the Test's plan** |
| 10 | All 12 questions can be shown with the tools they need / Every question can be shown with the tool it needs | Every kind's tool is on MathMaster's approved list for the Test, the Retest and Corrections, and is the tool the plan asks for | **True**, for a Test that has a plan | Keep |

**Lines 1 to 9 say more than they test, two of them because they test nothing. Line 10 is true.**

**With no plan at all,** lines 1, 6, 7, 8, 9 and 10 are all ticked, line 10 as "All 0 questions". Main does the same. The heading is right then ("Not ready to assign yet"), and line 2 is crossed.

**The two headings are true.** "Ready to assign" is shown only when the list of errors is empty, and the server refuses to open a Test on the same list. A Test on hold is on that list.

**The lane's own proposals, against the same code:**

| Lane's proposal | Verdict |
| --- | --- |
| Corrections / The Retest follow MathMaster's rules, with nothing to set up | **No.** An outside Test has no Corrections, and a teacher can change the retest policy on this very screen |
| MathMaster can grade every question | Nearly. The check tries kinds, not every question: use mine |
| No part of this lesson is marked as a Test | True, but the line is also crossed for a Quiz or a Retest, and would then not say why: use mine |
| The Test's plan has no answers in it | **Still says more.** The check reads names of fields, not what is in them: use mine |

The lane found five of these itself, and it called lines 1, 2, 3 and 6 true. I do not agree on those four.

**Two more things for the next cut.** The same ten lines are drawn on a second screen, the lesson's own check before publishing (`LessonPreflightModal.jsx:2575`), which the note does not name and whose heading keeps the old words. And `TestCycleControls.jsx:829` still says "until this Test passes the secure preflight above", a name this patch takes off the screen.

**Lines 4 and 5:** taking them out is two lines of code. No test and no other code on main reads either of them.

**Not run:** the full suite, any emulator, a browser.

## Main `498674247c56` (#964, #925, #926): what still applies, and two re-cuts (24 December 2026, 01:14 UTC)

**Covers:** every set I have taken, from scratch on main `498674247c56` (hash from git), whole-stack ledger against main. 28 apply unchanged. The rest clash, and I joined each in scratch to see how.

**CONFIRMED:** `slow-sign-in-way-on-over-925` `81031426f5a4` (was `616cca50b6b4`) and `step-keeps-the-cursor-over-926` `25fb05b67975` (was `f049628af943`), `claude/lane-review-teacher-first-hour`. Only one ledger record moved in each. Trees: the six sign-in patches with the first `e1137dd2e240`, the lane's; the second alone `b17fe748b5f3`, the same as my own join. Ledger 0; their own tests pass.

**Clash in ledger records only: a re-cut keeps main's rows and adds the patch's**

| Set | Record of | Tree joined |
| --- | --- | --- |
| late answers, slice 3 | `TestCycleCard.jsx` | `a23836ee88f3` |
| STAAR colours, all three | `StaarShell.css` | `1b13f3e1877b` |
| own numbers | `QuestionEngine.jsx` | `f1e6f4ca8763` |
| discipline, with its record join | `DisciplineTracker.jsx` | `474884073472` |
| Grade Export, open grades names | `GradeTransferCenter.jsx` | `f91c1f3813c8` |
| student's profile words (C) | `StudentLearningProfileView.jsx` | `ebb5cd837ab5` |
| Secure Exams' buttons; practice test message | `TeacherSecureExamDashboard.jsx` | `60ba752db68a`; `c77b44170f6a` |
| Students' first line | `StudentsRoster.jsx` | `fa713a552a8d` |

Related tests pass on each join, none skipped; for own numbers only its own 14 finished in my time.

**Clash in code, or more than a record**

| Set | What clashes |
| --- | --- |
| solver slice 4 | one import line in `LessonPreflightModal.jsx`, and three records |
| EV-1 | one import line in `StudentsRoster.jsx`, and records |
| Grade Export reason words | one import line in `GradeTransferCenter.jsx` |
| live attendance keeps its place | the mark buttons in `LiveAttendancePanel.jsx` |
| live room, first of four | imports in `homeModel.js`, and a list in `singleClassGuard.test.mjs` |
| TEKS words (B) | main now says "Course" itself, in the new teacher view only; and "Full JSON" |
| the Library opens its lesson, held | the banner in `assignmentsTabView.jsx` now shows only in the classic view, so "not given to this class" needs a place in the new one |
| **solid task band** | main has taken those colours out of `tokens.css`: see whether #925 already cured it, and drop the patch if so |
| **attendance history keeps its place** | **applies but for a record, and then two of its own tests are red.** The code still does its work in the classic view. Main put that screen inside a wrapper, and the test opens the wrapper and finds no buttons. The test needs to open the inner screen; and the new teacher view has an attendance screen of its own, which the patch does not touch |

Landing 01, the integrator's, clashes in the record of `TexasStandardsDashboard.jsx`.

**Apply unchanged, ledger 0**

| Set | Tree on `498674247c56` |
| --- | --- |
| five | `2d72c21740ec` |
| skiplink | `e7022faa97df` |
| v9alone | `dc93ac22becb` |
| exitpair+join | `565323330f41` |
| FAILURE-NOTICES-NOT-READ | `83d8833bca6a` |
| GRADE-EXPORT-NEEDS-REVIEW-WORDS | `7a53e9712fbe` |
| grades-caught-up | `08ac69904c6e` |
| bell-schedule-save-words | `bc5822552568` |
| reward2 | `a5459c2d6eea` |
| answerbox | `91e867106ac8` |
| classes | `d0dbdeeaf930` |
| N | `40ba602ad554` |
| heldupgrade | `106ff8c19043` |
| EDITOR-SHOWS-THE-QUESTION | `3db1627d225c` |
| REPAIR-SAYS-WHAT-CHANGED | `7322d30c4634` |
| CLIPBOARD-REFUSED-IN-WORDS | `0b98b206671c` |
| REPAIR-CENTER-PLAIN-WORDS | `97f3b2237005` |
| EDITOR-COUNTS-QUESTIONS | `a8c3bee95091` |
| EDITOR-NAMES-GRADE-EXPORT | `ca5b493d90ac` |
| J | `d92624504447` |
| PROCTOR-MONITOR-WORDS | `08553d83a41f` |
| keyboard | `9a2e83a269f8` |
| ANALYTICS-WORDS | `f40e066b4f1f` |
| CASE-REVIEW-WORDS | `98d73c8d6b8e` |
| NOT-ENOUGH-WORK-YET-WORDS | `61af98e9c4a3` |
| PARENT-CONTACTS-WORDS | `102e986bb5ad` |
| signin | `09c2ac2ad227` |
| editor3 | `84d87ad2ea25` |

**Not run on this main:** full suites, emulators, browser jobs, first load. #926 brings a new teacher view: patches to teacher screens may need the same cure there.

## Sign-in where storage is refused, joined over the password reset: TAKE once the owner says yes (24 December 2026, 01:00 UTC)

**Covers:** `sign-in-storage-refused-over-password-reset`, `claude/lane-review-teacher-first-hour` at `fc436aefe`, sha256 `cc5e9a377d01`. Base: main `5083a3cd6aac`, then in order `sign-in-no-firebase-text` `21b79b2b11f3`, `sign-in-numeric-error-code` `4f27de66ba39`, `teacher-form-after-failed-sign-in` `314d15b9a377`, `slow-sign-in-way-on` `616cca50b6b4`, `password-reset-no-connection` `768b568bc2a4`. Trees from scratch, the lane's: the five `361af5a799fa`, with this one `590f914caf28`. Ledger 0 over main and over the five.

- **The claim holds:** no line of `src` differs from `be522d925339`, which audit one took. Only the joined ledger record and a stand-in window in two of the lane's own tests are new. I read the code too.
- **The lane's question, tests or module? The tests.** The product always has a window. A module that bears having none would hide a wrong import of it into server code, and would change audited code for a test's sake. Both tests are as strict as before: with the no-connection branch out, and with ten seconds made seventy, they go red. Without the window all four fail before they can check anything.
- **1,608 related tests** on the six pass, none skipped. **My breaks, each red:** only one of the two storages stood in for; the sentence shown when only the short-lived storage is refused; the sentence never shown; a stand-in that cannot list its keys; the stand-in not loaded by `main.jsx`.
- **Built and driven,** at 1366 by 768, behind the block, four kinds of browser: ordinary; both storages refused; both absent; only the short-lived one refused. With the patch the sentence shows in the second and third only, in place of "Keep me signed in"; the ordinary screen is unchanged. No page error in any.
- **Order in the built site.** The stand-in ends up in the main file, and the sign-in service's file runs before it. I recorded every refused read: two, both the stand-in's own. So nothing reads storage first today. No test holds that of the built site; the lane's test reads the source only. Raise only.
- I could not sign in for real behind the block. That the server's yes is then kept for as long as the page is open rests on audit one's reading and the lane's journeys.

**First load by content, against `5083a3cd6aac`**

| Set | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| the five | +181 | +181 | +181 |
| the six | **-757** | **-776** | **-782** |

The sixth makes it smaller, not larger: three small sign-in files now go into the main file, and it packs better. Nothing moved out of sight to a later file.

**`slow-sign-in-way-on`** is now `616cca50b6b4`; I had taken `e358e2bdfa46`. Only its note and two comments moved, and the note now says what I had asked the owner to be told: it can sign out another open tab.

**For the owner:** the words "This browser is not keeping you signed in. You will need to sign in again if you close or reload this tab.", and the yes each of the other five still needs. **The lane's:** full suite, sign-in journeys and browser jobs on the six.

## Three question editor patches in one file: CONFIRMED (24 December 2026, 00:54 UTC)

**Covers:** `EDITOR-THREE-TOGETHER`, `claude/lane-polish-fixes-assignments-library` at `bee39e7e5`, sha256 `c5e46b44e995`, on main `5083a3cd6aac`, the newest. Tree from scratch, by `git am`, `19e786584b84`: the lane's. Ledger 0.

- It is `EDITOR-SHOWS-THE-QUESTION` `8a0f0d0d5e36`, `EDITOR-COUNTS-QUESTIONS` `68511efb5e64` and `EDITOR-NAMES-GRADE-EXPORT` `bdd4f1023a2b`, all taken before. I applied the three myself without the ledger record they share: every other file is the same, byte for byte.
- **The joined record** holds all five rows, the three, one and one that the patches carry, with their keys and places unchanged.
- **On these three alone:** CI's `question-editor` job on the runner, exit 0, both commands; first load by content 0 bytes, no file changed, on all three pages; 22 tests, theirs and the ledger's, pass, none skipped.

**The owner's yes** is the lane's account (rows 547, 342 and 53); I have not seen it and do not vouch for it. **Still CI's:** the forced-colours case, for formulas on the cards. **Still the lane's:** its other browser jobs.

## The teacher's form after a failed sign-in, re-cut: CONFIRMED (23 December 2026, 21:45 UTC)

**Covers:** `teacher-form-after-failed-sign-in` (P41), `claude/lane-review-teacher-first-hour` at `ee7f21d3e`, sha256 `314d15b9a377` (replaces `77177e681e0c`, which I took), alone on main `5083a3cd6aac`. Tree from scratch `bfc08bb9b77e`; the lane gave none for this main. Ledger 0.

- Only the ledger record moved: #936's row is kept beside this one. The code, the note and the test are as I read them. #936 changed the same file, and the two do not meet.
- Its test passes. With the line taken out it is red, and with the role remembered before the password is accepted it is red. 201 sign-in tests on this main pass, none skipped.
- **First load by content:** 9 bytes more on sign-in and on both Homes, as the note says.

**For the owner, as before:** when a teacher's password is right and the server then cannot be reached, may the screen come back as the teacher's form, for 9 bytes on each first load? No words change.

I did not drive it on screen on this main. **The lane's:** full suite and browser jobs.

## STAAR colours and the step solver's keyboard: both TAKE once the owner says yes; suite totals (23 December 2026, 21:42 UTC)

**Covers:** `claude/lane-polish-fixes-question-screen` at `66cdfae74`, on main `5083a3cd6aac`. Every tree from scratch is the lane's; whole-stack ledger 0.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `STAAR-EVERY-WORD-COLOURS`, after `STAAR-ANSWER-BOX-COLOURS` `3c7a8f2ddc20` | `119ec289ae50` (was `7b02d4aa3a05`) | `57e6f1b12ced` | **TAKE once the owner says yes** |
| `STAAR-COLOURS-AS-ONE-LEDGER-RECORDS`, after both | `3c47664f87c1` (was `782fa35d987d`) | `87e2a47bee2a` | with it |
| `STEP-SOLVER-KEEPS-THE-KEYBOARD` | `eb84fdc7f1a2` | `aeb10d93650a` | **TAKE once the owner says yes** |

All in CI's fonts, behind the block.

- **STAAR colours.** My one change is in, word for word, with a unit test for it, and the browser check now opens the scratchpad. Nothing else moved but the note and one ledger row. The whole check here: 266 pass, 0 fail, 18 of them on the scratchpad. The lane found more than I had: in a dark browser the six light choices had the same blank buttons, and the line mends those too.
- **Step solver.** After a move that leaves terms to cancel, main drops the keyboard's place to the top of the page. Now it goes to the equation, and the next Tab is on a term. It never goes straight to a term, which would show the pair when hints are off. A student who has pressed somewhere else keeps their place. Marking, tries and what is saved do not change.
  - The lane's own journey passes 18 of 18; the whole of `stepAlgebraFirstOperand` 115 of 115, exit 0; `workflowStepEnter` 39 of 39; 794 related tests pass, none skipped.
  - **My breaks:** the cursor not moved, 12 fail; the equation left as a stop of its own, 6 fail; the cursor taken even from a student who is elsewhere, which only the unit test catches.
  - It applies beside the solver set and beside step-keeps-the-cursor.
- **First load** of these with `SOLID-TASK-BAND`, all joined, tree `e10fdee988f1`: 1 byte less on sign-in and both Homes, which is the band's.

**For the owner:** (1) in a STAAR colour choice, right and wrong are told by a tick or a cross and words, not green and red: yes? (2) in the step solver, the keyboard's place goes to the equation after such a move, with only a focus ring to see: yes?

**CI's:** the colour of formulas in the STAAR choices. **The lane's:** the platform suite on these cuts and CI's browser jobs.

**Totals from other lanes, their account, not run by me**

| Lane | Main and tree | Full suite | CI's 38 emulator suites |
| --- | --- | --- | --- |
| Student Chromebook, all its patches | `5083a3cd6aac`, `229e6f8fd76b` | exit 0; 22,522 pass, 0 fail, 2 skipped | exit 0; 1,700 of 1,700 |
| Assignments and Library, all twenty-one | `716113f5d045`, `8ef3225b8f4e` | 22,545 pass, 0 fail, 2 skipped; exit code not kept | exit 0 each |

Both still run their browser lists.

## Seven word patches of teacher data, and two second cuts: TAKE once the owner says yes (23 December 2026, 20:24 UTC)

**Covers:** `claude/lane-polish-fixes-teacher-data`, on main `5083a3cd6aac`, each alone, trees rebuilt from scratch, ledger 0 each. For the seven the lane gave me no trees on this main; for the last two they are the lane's.

| Patch | sha256 | Tree |
| --- | --- | --- |
| `ANALYTICS-WORDS` | `2153a90419a6` | `b8dfb11ebbc9` |
| `CASE-REVIEW-WORDS` | `f07ff2f95263` | `613b2dd5eceb` |
| `GRADE-EXPORT-REASON-WORDS` | `a0e649c3ebc6` | `5cb60ade6f85` |
| `NOT-ENOUGH-WORK-YET-WORDS` | `0cfa2335fc70` | `45dee52dae76` |
| `PARENT-CONTACTS-WORDS` | `3ae5370f92a2` | `d05b3d347d99` |
| `PRACTICE-TEST-MESSAGE-WORDS` | `5155a757ff3b` | `1bf06f977632` |
| `STUDENTS-INTRO-WORDS` | `53561c8f5c36` | `0d5e697ff2e8` |
| `PROCTOR-MONITOR-WORDS-AFTER-SECURE-EXAMS-BUTTONS` | `a393a3daf399` | `9a6e46d52fff` |
| `SECURE-EXAMS-BUTTONS-AFTER-PROCTOR-MONITOR-WORDS` | `1f5662145623` | `0723d276ce50` |

All seven joined: tree `ecc4ef2d5cd2`, ledger 0, 3,075 related tests pass, none skipped.

**Is each sentence true of what stands beside it? Yes.**

- **Analytics,** "12 students have enough work to count": the number is the students whose work covers enough of the exam to be judged.
- **Case review:** a pull request's number is gone from nine labels and one sentence, and nothing else is said.
- **Grade Export,** "No final grade yet" and "This grade needs your review": only what the screen writes changes. The stored reason, which the server compares letter for letter, does not; changing that turns a test red.
- **"Not enough work yet"** for "Establishing Baseline", on teachers' screens only. True, with one remark below.
- **Parent contacts,** "All classes. Contacts follow a student who changes class.": the server moves a contact's readers to the new class's teacher.
- **Practice test,** "It is in the monitor below.": the monitor is drawn anew at once after a test is made. The session's id is no longer shown.
- **Students,** "Open a student to see their work, supports and progress.": the page that opens has all three.

**The two second cuts** give the same files whichever lands first; only the words of one ledger record differ. Their tests pass.

**First load by content, the seven joined, against `5083a3cd6aac`:** sign-in 0, Student Home +5 bytes, Teacher Home +8. It comes from `NOT-ENOUGH-WORK-YET-WORDS`, whose label sits in files every Home loads.

**Edited checks of main's:** eight files, each still as exact. One is stricter: `weeklyPathPlan` now asks for the state itself, not a word on its label.

**My breaks:** five red: the stored reason changed; the new reason words not used; one label left old; the success message drawn as an error; a pull request's number back. One green: "1 students have" in Analytics, which no test holds.

**Raise only**

- "Not enough" also means not enough kinds: a level needs 12 pieces of work, on 3 standards, from 2 kinds of work. A student with 40 pieces of one kind reads "Not enough work yet".
- In the weekly Path grade table that label can stand twice, "Not enough work yet · Not enough work yet", as the old one did.
- Home's class summary still says "still establishing a baseline".

**Order:** `GRADE-EXPORT-REASON-WORDS` clashes with `GRADE-EXPORT-OPEN-GRADES-NAMES`, `PRACTICE-TEST-MESSAGE-WORDS` with `SECURE-EXAMS-BUTTONS`, and `NOT-ENOUGH-WORK-YET-WORDS` with EV-1, each in a ledger record at least. The second to land is cut again.

**Not looked at on screen by me. The lane's:** full suites, browser jobs.

**For the owner:** may teachers read these words? And may each Home grow by 5 and 8 bytes for "Not enough work yet"?

## Exit tickets and the Library's lesson, re-cut for main `5083a3cd6aac`: CONFIRMED (23 December 2026, 20:18 UTC)

**Covers:** `claude/lane-polish-fixes-assignments-library` at `ecfba12f5`, on main `5083a3cd6aac`. Every tree from scratch is the lane's. Line by line, no added or removed line differs from the forms I took: only main's rows around them in the ledger records.

| Patch | New sha256 (was) | Tree | Verdict |
| --- | --- | --- | --- |
| `EXIT-TICKET-TIMING-ENDS` | `06b166a78146` (`bd7687ecd7ad`) | `2610d1b09d96` | CONFIRMED |
| `EXIT-TICKET-BACK-UNTIMED`, after it | `b341b76b5989` (`190d66b0698a`) | `60dd1767703b` | CONFIRMED |
| `LEDGER-EXIT-TICKET-PAIR-TOGETHER`, after both | `cca1ca3b8d01` (`f4850f7d4555`) | `4f0153980d1c` | CONFIRMED |
| `HELD-LIBRARY-OPENS-ITS-LESSON` | `6805efceefd8` (`9b1d4eb99148`) | `fcf619f5ceac` | CONFIRMED, still held for the owner's yes |

- **Ledger:** 0 on each patch over its parent, except the join, which is for one pull request and passes against main with the pair.
- **Tests on this main:** 313 on the pair with its join, 81 on the Library patch with #901's own; none failed or skipped.
- **The Library patch and #901** share `assignmentsTabView.jsx` and do not clash in meaning. #901 changes which classes can be picked, not which lessons are listed; with no class chosen every lesson is still there. A colleague's lesson, with your class chosen, reads "Opened from Library · not given to this class", which is true.
- **Driven here,** at 1366 by 768, no class chosen: six lessons pressed in the Library, and each time Assignments opened with that lesson on screen and the focus on its card. No page error. I did not drive it with a class chosen on this main; tests hold that.

**The lane's account, not run by me:** all 38 emulator suites CI names, all its twenty-one patches joined, on `716113f5d045`: exit 0 each, 1,695 pass, 0 fail. **Still the lane's:** the platform suite, running, and the browser jobs on this main.

## Secure Exams' buttons and words, and the second forms of B and G: four TAKE once the owner says yes (23 December 2026, 20:15 UTC)

**Covers:** `claude/lane-polish-fixes-teacher-data`, on main `5083a3cd6aac`, trees rebuilt from scratch. The lane gave me none for this main, so these are mine.

| Patch | sha256 | Tree | Ledger |
| --- | --- | --- | --- |
| `SECURE-EXAMS-BUTTONS` | `c61bec35c6c4` | `7657230ec560` | 0 |
| `PROCTOR-MONITOR-WORDS` (L) | `5e68de11cd2f` | `b921a8bb1cc0` | 0 |
| `TEKS-WORDS-AFTER-ROW-4-BOTH`, after `TEKS-ROW-4-BOTH` `58928eeaad0d` | `aadf58f34c40` | `fe8883737f28` | 0 on its parent, 1 as one stack |
| `ACTION-CENTER-WORDS-AFTER-TABLE`, after `ACTION-CENTER-TABLE` `5cc2b7d3df14` | `42be09241860` | `472ad60169a6` | 0 on its parent, 1 as one stack |

- **SECURE-EXAMS-BUTTONS.** #944's question is still there: `proctorSubmitJourneys.mjs` passes in both teacher views, at 1366 and 390, in CI's fonts, behind the block. I looked at the monitor and the form at 1366 by 768, light and dark, beside main: the three boxes match, the buttons grow from 21 to 32 pixels high, and Submit is red, 24 pixels from "+5 min". The table is no wider than its place on a Chromebook. 129 related tests pass. My breaks, each red: Submit that does not ask; the danger colour on Pause too; no gap.
- **L:** one sentence, and it is true of the buttons under it. It clashes with SECURE-EXAMS-BUTTONS in the same long line and in one ledger record, whichever comes first, so the second to land is cut again. Joined by hand, the tests of both and of the question pass, 6 of 6; that line's ledger row needs its new key.
- **The second forms say what the first forms say.** Compared line by line, B's differs only in the styled button it sits on and in one label in `teksScreenControls.test.mjs`, a test that `TEKS-ROW-4-BOTH` adds, moved from "Full JSON" to "Export everything" and as exact. G's differs only in the styled table cells. Their tests pass, 48 and 4.
- **How they land:** as two pull requests, one after the other. In a single one the ledger fails, because the second rewrites lines the first adds; that would need a record of its own.
- I did not read `TEKS-ROW-4-BOTH` itself here, nor look at the second forms on screen.

**For the owner:** may Secure Exams' boxes and buttons look like the rest, with Submit in red and apart? May the monitor say "See who is testing now. You can pause a test, add 5 minutes, or submit it."? The words of B and G are the ones already asked about.

**The lane's:** full suites, browser jobs and first load on this main.

## A student's profile (C), re-cut: TAKE once the owner says yes (23 December 2026, 20:08 UTC)

**Covers:** `STUDENT-PROFILE-WORDS`, `claude/lane-polish-fixes-teacher-data`, sha256 `5f67eff6e391` (replaces `572a842f9fc4`), alone on main `5083a3cd6aac`. Tree from scratch `f6b675bc9954`, the lane's; ledger 0; its 7 tests pass. My one sentence is in the code, the test and the note, and nothing else moved but its ledger row. It still clashes with EV-1, held off: whichever lands second is cut again. Not looked at on screen. **For the owner:** the words in the note's table.

## A Test's checks (J), re-cut: TAKE once the owner says yes (23 December 2026, 20:06 UTC)

**Covers:** `TEST-CHECKS-WORDS`, `claude/lane-polish-fixes-teacher-data`, sha256 `158bf53753b9` (replaces `39f8499c3cca`), alone on main `5083a3cd6aac`. Tree from scratch `6247eb52e06e`, the lane's; ledger 0. My one change is made in the code, the test and the note's table, and nothing else moved but that line's ledger row. The four platform files: 64 pass, none skipped. The emulator run was on the cut before; the sentence it reads is the same. **For the owner:** the words in the note's table.

**Landing 02,** which still needs a re-cut, is `slice-patches/landing/02-GROUP-2-grades.patch` on `claude/lane-polish-fixes`. Only the ledger record of `src/app/teacher/gradebookTabView.jsx` clashes: main's 2 rows and its 7 make 9.

## Re-cuts for main `5083a3cd6aac`, and a student's profile (C) (23 December 2026, 20:06 UTC)

**Covers:** main `5083a3cd6aac`. Every tree from scratch is the lane's; ledger 0 on each, and on the whole of the first two sets.

| Patch | New sha256 (was) | Tree | Verdict |
| --- | --- | --- | --- |
| `ATTENDANCE-FIRST-MARK-WORDS` | `22f7be631cf3` (`bf6d36f7ae73`) | alone `2a60a6f3cf19` | **CONFIRMED,** the owner's yes still needed |
| `ATTENDANCE-MARKS-SHARE-ONE-MESSAGE`, after it | `354c91e9128b` (`6fa67f91f007`) | the five `1a1624c64d73` | **CONFIRMED,** the owner's yes still needed |
| solver slice 4 | `176029d02aab` (`a95cf48761d7`) | with the ALTERNATIVE `3da93c06d959` | **CONFIRMED,** held off |
| `GRADES-DETAILS-WORDS` (N) | `83d96966317b` (`f301cd506083`) | `f00a5070b5a7` | **CONFIRMED,** the owner's yes still needed |
| `GRADES-DETAILS-QUESTION-TEXT` | `4271f8502313` (`f5eba2b77e3d`) | `2546121447da` | **CONFIRMED,** the owner's yes still needed |
| `STUDENT-PROFILE-WORDS` (C) | `572a842f9fc4` | `963ec7e72a2c` | **TAKE WITH ONE CHANGE,** then the owner's yes |

- **The first five:** line by line, only the ledger records moved. Main's rows are kept beside the patch's. The trees of the first three equal my own joins; N's differs from mine only in a line number inside the record.
- **Tests on this main,** with #901's own two and the ledger's: the five 1,052, the solver set 920, N 128, C 271; none failed or skipped.
- **Slice 4 and #901:** they do not meet. #901 changes which classes can be picked and which stay on a shared lesson; the solver setting belongs to the lesson, like the calculator.
- **`GRADES-DETAILS-WORDS-NO-BUILD-SETTING` `0d3945d75cd4`:** the same as N without its `vite.config.js` part and that part's test. It applies, tree `bd9b8aa7ff75`, ledger 0. It is another way to land N, not a second patch.

**C, read for the first time.**

- **The change.** Beside "Working difficulty", "how hard the questions are now, from 1 to 5" is not what the number is. It is the hardest band where the student got at least 70% of three or more questions right. A student given band 4 and managing band 2 reads "Band 2". **In `src/components/teacher/StudentLearningProfileView.jsx`, that hint, write** "the hardest questions they get right most of the time, 1 to 5", and the same in `tests/platform/studentProfileWords.test.mjs` and the note. Tried: its 7 tests pass.
- **It clashes with EV-1** (held off) in the same lines of that file. Whichever lands second is cut again, and EV-1's own paragraph there still has the old words.
- **Raise only:** the line now named "My Math Path" still shows the program's words, "Scaffold / repair" or "Establishing baseline". No test holds which value stands beside the new name: I put another there and all 7 passed.
- I did not look at C on screen.

**Still open for a re-cut:** landing 02 and the exit-ticket pair with its join.

## STAAR colours, the task band, a Test's checks; and main `5083a3cd6aac` (23 December 2026, 20:00 UTC)

All read, broken and driven on main `7ce89961f5ce`, in CI's fonts, behind the block. Main moved to `5083a3cd6aac` (#901) as I finished: all four sets below apply there unchanged, alone, ledger 0.

| Patch | sha256 | Tree on `7ce89961f5ce` | On `5083a3cd6aac` | Verdict |
| --- | --- | --- | --- | --- |
| `STAAR-ANSWER-BOX-COLOURS`, alone | `3c7a8f2ddc20` | `36d7a363fa54` | `3740c2a495e2` | TAKE once the owner says yes |
| with `STAAR-EVERY-WORD-COLOURS` and `STAAR-COLOURS-AS-ONE-LEDGER-RECORDS` | `7b02d4aa3a05`, `782fa35d987d` | `347fa24a8844` | `cb1caed7b434` | **TAKE WITH ONE CHANGE**, then the owner's yes |
| `SOLID-TASK-BAND` | `d33bcc32881d` | `6fa52ce7ab0c` | `ba2e362313c2` | TAKE once the owner says yes |
| `TEST-CHECKS-WORDS` (J) | `39f8499c3cca` | `6c0d10aebfed` | `b7c804b5e41e` | **TAKE WITH ONE CHANGE**, then the owner's yes |

The first three trees of the lane, and J's, are what I rebuilt. The joined tree of all of them on `7ce89961f5ce` is `4540d989c9a2`. First load of the join by content: 1 byte less on sign-in and both Homes, one stylesheet.

### STAAR colours

- **The change.** With the second patch, in all three dark choices, the scratchpad's selected **Pen** button is blank: black on black. Main can be read there. Its Eraser, Undo, Close and page arrows are blank on main already. Those buttons name no colour, so the browser's black is used. **In `src/components/staar/StaarShell.css`, before `body.mm-staar-active`, add:** `.staar-shell:not([data-staar-scheme='default']) .staar-scroll [aria-label='Full-screen scratchpad'] button { color: var(--staar-fg); }`. Tried: every scratchpad button can be read, the lane's whole check passes, 248 of 248, and 215 unit tests of the styles pass. A wider rule, for every dialog, blanks Work View's Submit; I tried that first. Please add the scratchpad to the check, which does not open it.
- **What the lane had not looked at, I did,** at 1366 by 768: both calculators and the scratchpad open, and eleven built-in question types with graphs and tools on the STAAR screen. In White on Black, words under 4.5 to 1 fall from 258 to 22 of 716; in Yellow on Blue from 260 to 24. Both calculators can be read. The standard colours: none faint before or after.
- **Left over, the same on main:** the numbers on some graphs' axes (3.47 to 1, and 2.65 in Yellow on Blue), and the "Step 1" heading of the function graph on its pale fade.
- The lane's check on main's stylesheet: 138 of 248 fail, as it says. **My breaks:** five turn the unit test red (typed colour, paler sample, one colour forgotten, no thick edge, windows left out). Two pass it (words on the teal strip, the Help button's ground) and with both in, the browser check fails 42 times. CI runs that file whole.
- **For the owner:** in a colour choice, right and wrong are told by a tick or a cross and words, no longer by green and red. May students see that? Formulas in CI's own browser stay for CI to confirm.

### SOLID-TASK-BAND

Two colours lose their last see-through part, light and dark. The check passes 9 of 9 and fails with one value at 0.99. I looked at a scrolled lesson in light and dark: nothing else moves. **For the owner:** may the grey band beside the fixed task be solid?

### TEST-CHECKS-WORDS (J)

I had not read J before, so I read all of it, not only what was added.

- **The change.** "No answers are sent to a student's device" says more than is checked: the check reads the Test's own plan for its questions, nothing else in the lesson. **In `functions/shared/testCyclePreflight.mjs`, the `noSerializedAnswerKeys` label, write "No Test answers are sent to a student's device"**, and the same in `tests/platform/testChecksWords.test.mjs` and the note's table. Tried: 64 tests in the four platform files pass.
- "Ready to assign" is true of a Test on hold too: a hold is put first in the list and turns the box to "Not ready to assign yet".
- **The four edited tests** compare the new words as exactly as before. The new one, `testCycleRichToolCertification.test.mjs:202`, on the emulator: 8 of 8; main's copy fails at 202 only; one word dropped on the server fails at 202.
- Most of the words come from the server, so they change when the functions are deployed. **For the owner:** the table of words in J's note; and "enough equal questions" may read oddly.

### Main `5083a3cd6aac` (#901, a teacher sees their own classes)

**Five taken sets no longer apply. In each, only a ledger record clashes; every line of code applies.** I joined them in scratch, main's rows and the patch's together, ledger 0 each:

| Set | Clashing patch | Record of | Tree joined |
| --- | --- | --- | --- |
| solver set with the ALTERNATIVE | slice 4 `a95cf48761d7` | `LessonPreflightModal.jsx` | `3da93c06d959` |
| the five that land together | `bf6d36f7ae73`, then `6fa67f91f007` | `attendanceExtensionControls.js` | `1a1624c64d73` |
| landing 01 + 02 | 02 `c3549cfc34b2` | `gradebookTabView.jsx` | `5a34f812d84a` |
| exit tickets and join | `bd7687ecd7ad`, `190d66b0698a`, `f4850f7d4555` | `workspaceAssignmentActions.js` | `4f0153980d1c` |
| teacher data N | `f301cd506083` | `gradebookTabView.jsx` | `43de87074336` |

**Everything else applies unchanged, ledger 0:**

| Stack | Tree on `5083a3cd6aac` |
| --- | --- |
| EV+CR | `7b2850e44da6` |
| skiplink | `e65e18af14ab` |
| slices1-4 | `2f828e7a9016` |
| slices+v9+join | `6ccf0daf2c96` |
| v9alone | `3583c81bf1d8` |
| 092fae713174-FAILURE-NOTICES-NOT-READ | `c7f2eba94a72` |
| 04d7f9cd05b4-GRADE-EXPORT-NEEDS-REVIEW-WORDS | `daa43a9604f2` |
| 5b5abcc081f2-GRADE-EXPORT-OPEN-GRADES-NAMES | `21b58fd30b71` |
| db2e908eb597-LIVE-ATTENDANCE-KEEPS-PLACE | `ba90dbfb28ea` |
| 49d48fb20a98-ATTENDANCE-HISTORY-KEEPS-PLACE | `5cb3247cab97` |
| grades-caught-up | `bcce677c378b` |
| bell-schedule-save-words | `d258f4f0a36e` |
| live4 | `5ba2c20a580f` |
| reward2 | `402681e9fcb5` |
| discipline-PU | `fd004a87f206` |
| answerbox | `22c9c43be020` |
| cursorcure | `82d9d9efb7f0` |
| own | `403f755c5db9` |
| classes | `59699e4cdd9d` |
| B | `8411f8e1c946` |
| onhold | `cc5d6b495c0d` |
| heldupgrade | `293e0aec4964` |
| EDITOR-SHOWS-THE-QUESTION | `66786842f43a` |
| REPAIR-SAYS-WHAT-CHANGED | `be1019201c94` |
| CLIPBOARD-REFUSED-IN-WORDS | `74f431da19a6` |
| REPAIR-CENTER-PLAIN-WORDS | `7dd27013a329` |
| EDITOR-COUNTS-QUESTIONS | `134bfc7420ad` |
| EDITOR-NAMES-GRADE-EXPORT | `d9b4b5b745ae` |

**Not run on this main:** any test, suite, emulator, browser job or build.

## Main `7ce89961f5ce` (#951): everything taken applies (23 December 2026, 19:29 UTC)

**Covers:** every stack I have taken, the six word cuts of the question editor included, from scratch on main `7ce89961f5ce` (hash from git), whole-stack ledger against main: all exit 0. Same patch files as before. None touches a file #951 changed, or its ledger record. No verdict changes.

#951 changes how step credit is given, so I ran its six changed or new test files on the two sets nearest to it: the solver set with the ALTERNATIVE, 378 tests with its own; step-keeps-the-cursor, 614 tests with those that name its files. All pass, none skipped.

| Stack | Tree on `7ce89961f5ce` |
| --- | --- |
| solver13+alt | `e0c4f4cbeeec` |
| EV+CR | `fb7becc477ae` |
| five | `75ae28d5f93c` |
| land01+02 | `4ae3a9d5d194` |
| land01+02+five | `b892e0cf9468` |
| skiplink | `0bad161aae3c` |
| slices1-4 | `63685fc0cdf1` |
| slices+v9+join | `8f04cd81345c` |
| v9alone | `0d7b221ef960` |
| exitpair+join | `a60e0d0feb8a` |
| 092fae713174-FAILURE-NOTICES-NOT-READ | `8ffe3c8dd566` |
| 04d7f9cd05b4-GRADE-EXPORT-NEEDS-REVIEW-WORDS | `1896962f6bc2` |
| 5b5abcc081f2-GRADE-EXPORT-OPEN-GRADES-NAMES | `c138ab5b2c2d` |
| db2e908eb597-LIVE-ATTENDANCE-KEEPS-PLACE | `ac31a252b1d2` |
| 49d48fb20a98-ATTENDANCE-HISTORY-KEEPS-PLACE | `b59504b9f6b6` |
| bf6d36f7ae73-ATTENDANCE-FIRST-MARK-WORDS | `f8cf7440e869` |
| grades-caught-up | `549952b5edae` |
| bell-schedule-save-words | `14827087770f` |
| live4 | `41c9e2a32b5f` |
| reward2 | `5f49f0a7df0e` |
| discipline-PU | `8b49bedb1cc8` |
| answerbox | `ff086e13d544` |
| cursorcure | `8e5644ac17ad` |
| own | `7254dfbc9e40` |
| classes | `ade4f5f19ebe` |
| N | `c51c842326da` |
| B | `18ed01ac7f63` |
| onhold | `bb5509fd953a` |
| heldupgrade | `d1d4c5750cad` |
| EDITOR-SHOWS-THE-QUESTION | `26cd40af4d8d` |
| REPAIR-SAYS-WHAT-CHANGED | `85504ff90c80` |
| CLIPBOARD-REFUSED-IN-WORDS | `bf1d0703cdbf` |
| REPAIR-CENTER-PLAIN-WORDS | `c53a396814e0` |
| EDITOR-COUNTS-QUESTIONS | `5184c403f401` |
| EDITOR-NAMES-GRADE-EXPORT | `79c168a28ba3` |

**Not run on this main:** full suites, emulators, browser jobs, builds.

## The question editor's words, two re-cuts: all six now TAKE once the owner says yes (23 December 2026, 19:12 UTC)

**Covers:** `claude/lane-polish-fixes-assignments-library` at `5cedc24ac`, on main `716113f5d045`, each tree from scratch and the lane's, ledger 0:

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `HELD-REPAIR-SAYS-WHAT-CHANGED` | `93ea12a25912` (replaces `488dd881787d`) | `8efbfee0d11a` | **TAKE once the owner says yes:** both changes are made |
| `HELD-EDITOR-SHOWS-THE-QUESTION` | `8a0f0d0d5e36` (replaces `963978b91d42`) | `ddcbc8e84b4b` | **CONFIRMED,** still for the owner: one new test and one line of a note, no product line |

The other four stand as they were. **All six joined:** tree `d234a4559c19`, ledger 0, no clash in a product or test file.

- **On screen,** in the question editor's own Repair Center, with a flagged question and a pasted repair: a changed equation reads "Question 10", "Changes the mathematics in it."; a lost role reads "Changes the part of the lesson it is in."; the same question back reads "Changes nothing: it is the same as the saved question."
- **"Other parts of the question"** is still what a teacher reads for some mathematics or choices, by my count in 122 of the 1,729 built-in questions (527 before). It is true, only less exact. No change asked.
- **The number:** the one new function gives the same number as the line it replaces, and as the card, for all 1,729 built-in questions.
- **My breaks, each red:** the section's role not returned; a lost role always said; the old fallback words; the row for mathematics gone; the number one too high; the editor's fallback taken out, which no test held before.
- 192 tests that name these files pass, none skipped. CI's `question-editor` job on the runner, on the joined tree: exit 0. First load, names held still: 0 bytes on all three pages.

**For the owner, besides the words already listed:** "the mathematics in it", "the table", "the choices", "other parts of the question".

**Still the lane's:** the full platform suite and the other browser jobs on these cuts, and the forced-colours case in CI.

## Main `716113f5d045` (#949): everything taken applies; the edited checks of teacher data N (23 December 2026, 18:54 UTC)

**Covers:** every stack I have taken, from scratch on main `716113f5d045` (hash from git), whole-stack ledger against main: all exit 0. No patch of mine touches the two files #949 changed. Its new test passes on the solver set, with 299 related tests, none failed or skipped. No verdict changes.

| Stack | Tree on `716113f5d045` |
| --- | --- |
| solver set with the ALTERNATIVE | `f94dcdb8a700` |
| EV-1 and CR-1, all five | `5fe516071ed7` |
| the five that land together | `9658116f353a` |
| landing 01 + 02; with the five | `f1eb35089c45`; `3e2e39791fe2` |
| keyboard link | `762e48180f7a` |
| late answers, four slices; with the on-hold test (ledger not run on that one) | `22fafe86e1f6`; `acdd73eddad8` |
| exit tickets and join; the held upgrade alone (ledger not run) | `b228cd8c8bbe`; `56b67aef2b02` |
| failure notices; needs review; open grades names | `d19588db7ce7`; `50a82d8da968`; `9ab5ebfe7f1f` |
| attendance: keeps place; history; first mark | `8d9a7e130658`; `eb622a696179`; `20125eed04de` |
| grades caught up; bell schedule words; live room four | `8a7b7bb7317c`; `5feb5ace380d`; `6fa922f88f3a` |
| rewards two; discipline with records join | `9e106ffd494e`; `43de71680c7d` |
| answer box; step keeps the cursor; own numbers | `1774932c94ef`; `4f2f04e1c11f`; `318e28af9df3` |
| classes before repairs; teacher data N; B | `5de82c33cfa4`; `d6c47c9b66d3`; `7fefb4c27c8e` |

**My own browser results stay evidence for the mains they name.** Of them, only the question editor's job ran on this main. The run the lanes lead asks for on `716113f5d045` is the lanes'.

**Teacher data N (`f301cd506083`), its edited checks:** the lane reports exit 0, in CI's fonts, for all three edited drivers, with all its patches together. I read the two one-line edits again: each finds the same card by its new name, "Several answers" for "multiAnswer", as exactly as before. The lane did not run main's own copy of them on the patched app, and neither did I; by reading it stops there, because the old name is no longer on the screen. The verdict stands: TAKE once the owner says yes.

**Not run on this main:** full suites, emulators, and all other browser jobs.

## Six held word cuts for the question editor and the Repair Centers: five TAKE once the owner says yes, one TAKE WITH CHANGES (23 December 2026, 18:52 UTC)

**Covers:** `claude/lane-polish-fixes-assignments-library` at `f65a3758c`. On `6cfea1a5890e` all six trees from scratch are the lane's. Main has moved since; on `716113f5d045` each applies unchanged, alone, ledger 0:

| Patch | sha256 | Tree on `6cfea1a5890e` | Tree on `716113f5d045` | Verdict |
| --- | --- | --- | --- | --- |
| `HELD-EDITOR-SHOWS-THE-QUESTION` | `963978b91d42` | `e6ff72ff6a57` | `87f7d1046111` | TAKE once the owner says yes |
| `HELD-CLIPBOARD-REFUSED-IN-WORDS` | `31c06bd9c4ce` | `3e3bd3c92fc7` | `2b652f679d10` | TAKE once the owner says yes |
| `HELD-REPAIR-SAYS-WHAT-CHANGED` | `488dd881787d` | `75bb1552649e` | `d10007cc5114` | **TAKE WITH CHANGES**, then the owner's yes |
| `HELD-REPAIR-CENTER-PLAIN-WORDS` | `e1e9714dcac3` | `47a614a808c2` | `55b4896eb169` | TAKE once the owner says yes |
| `HELD-EDITOR-COUNTS-QUESTIONS` | `68511efb5e64` | `ab674f9a2d11` | `2f0b0e9d8755` | TAKE once the owner says yes |
| `HELD-EDITOR-NAMES-GRADE-EXPORT` | `bdd4f1023a2b` | `c7dd218871a2` | `8bce37befb7e` | TAKE once the owner says yes |

**All six joined** on `716113f5d045`: tree `2ed29fed2393`, ledger 0, no clash in a product or test file; the three ledger records need every row of each. First load by content, names held still: **0 bytes, no file changed**, on sign-in and both Homes. CI's `question-editor` job on the shared runner, CI's fonts: exit 0, both commands. No existing check is edited and no server file changes.

### REPAIR-SAYS-WHAT-CHANGED: the two changes

1. **"Changes other settings." can mean the question's own mathematics.** `repairChangeWords` knows none of `equation`, `equationLatex`, `equations`, `table`, `options` and others. In 527 of the 1,729 built-in questions, mathematics or choices sit in such a field. In the question editor that line is all a teacher sees before applying a repair, on a live lesson too; main at least names the field. **Change:** `src/platform/preflight/questionRepairImport.js`, in `repairChangeWords`, `'other settings'` becomes `'other parts of the question'`. Better still, a row of `CHANGE_WORDS` for the mathematics.
2. **"Changes nothing" can be untrue.** A question can carry a role that is not its section's: main lets a repair reply do that, and `REPAIR-IMPORT-KEEPS-SECTION` is what stops it. For a Quiz question marked "practice", a reply that leaves the role out puts it back under the Quiz's rules, and the new line says "Changes nothing: it is the same as the saved question." No built-in question is like this. **Change, same file:** `stageSingle` also returns `sectionRole: row.section?.role || ''`; `repairChangesToShow` and `repairChangeLine` take it and keep the `activityRole` change when the old role is not the section's; the callers in `AssignmentQuestionEditor.jsx` (one) and `IncompleteAssignmentRepairCenter.jsx` (two) pass it.

**What I tried:** both changes in scratch. The second case then reads "Changes the part of the lesson it is in."; the patch's two assertions that quote the old words move with them; 71 tests around the repair import pass. Please add one test for each.

### The lane's five questions

1. **Formulas on the cards:** I opened all 57 built-in lessons in the editor at 1366 by 768: 1,729 cards, 910 with mathematics, 261 with a fraction. No blank is left. The four-line cut leaves 16 cards short. Because that cut hides what passes its edge, I compared close-ups of settled cards with it on and off: at most one row of pixels under a fraction is lost, and all can be read. The forced-colours case is CI's to answer; I did not run it.
2. **If the file with the words does not load:** I blocked it. The cards show main's words, "Solve {{equation}}." and "stepAlgebra". It works, but no test holds it: with the fallback taken out all four tests stay green. One test would close that.
3. **The blocked clipboard without the repair pair:** confirmed. After Paste AI Weight Review the sentence stands about 11,900 pixels down a 37-question editor, out of sight, where main puts its own error. The pair brings up the error of Paste AI Replacement, not this one.
4. **The Grade Export message:** seen on screen, on a lesson with student work, after changing one weight and pressing Save.
5. **The three ledger records:** joined with every row kept, ledger 0.

**My own breaks.** Red: the example not marked as one; numbers drawn afresh each time; Remove with the stored words; every error reworded; one clipboard call missed; a real move hidden; a wrong question number in the upload's Repair Center; two states swapped; an id back; the counts swapped; the old name back. **Green, so not held:** the fallback above, and the number in the question editor's own Repair Center, which I made one too low.

**Raise only:**
- The box before Remove still shows code for 160 of 1,729 questions, for example "Simplify \dfrac 36a^6b³ 6a²b³", because the plain-text helper does not know `\dfrac` and a few others. Main shows code there too.
- 114 questions are labelled "Math tool", because the list has no name for their tool.

**How I reached the screens:** the real editor on main's own check page (`questionEditorPreflight.html`), with built-in lessons, in CI's fonts, behind the block. I did not drive the unfinished upload's Repair Center on screen; I read it and ran its tests.

**For the owner, in plain words:** may the question editor and the Repair Centers use the new words in the lane's table? The main ones: a question written with blanks is shown as "For example: Solve 4x + 3 = −13."; "37 questions · grade weights add up to 59.5"; "Your browser blocked the clipboard, so nothing was copied or pasted…"; "Needs repair" in place of ids and codes.

**Still the lane's:** the other browser jobs (54 by its count) and the forced-colours case in CI.

## A late answer to a Test on hold, test only: TAKE (23 December 2026, 17:39 UTC)

**Covers:** `LATE-TEST-ANSWERS-ON-HOLD-TEST`, `claude/lane-review-student-chromebook-day` at `909c5dac7`, sha256 `e5b743a749f5`, on main `6cfea1a5890e` over the four late-answer slices. Tree from scratch `eb73d9013b4c`, the lane's. Ledger 0. One new file, no product line; the four confirmed hashes do not move. It lands after the slices or not at all.

- On the Firestore emulator, behind the block, it passes 2 of 2, and `lateTestAnswer.test.mjs` beside it 5 of 5, none skipped.
- **My own breaks, one at a time, each turn both cases red, at the line that should notice:** the late answer refused during a hold (61); a new Test allowed during a hold (55); the student's card not naming the sitting during a hold (59); the teacher's row without the late answer (65).
- CI runs it: `full-platform-suite.yml` calls `test:challenge-finish`, which takes every test in that folder.
- **A nit, no change needed:** a comment says the answer is taken "once". The test sends it once; it does not send it twice.

**The lane's account, not run by me,** all its patches together on `dc8f618d28a3`, exit 0 each: callable isolation 5, automatic turn-in 11, callable boundaries 108, two-district rehearsal 28, student purge 36. **Still the lane's:** the 39 emulator suites CI names, on `6cfea1a5890e`, and the browser list.

## The held exit-ticket patch, re-cut: CONFIRMED, still held (23 December 2026, 17:25 UTC)

**Covers:** `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE`, `claude/lane-polish-fixes-assignments-library` at `af8e03bb5`, sha256 `270aa3cd0a9d` (replaces `9fd427358d3c`), alone on main `6cfea1a5890e`. Tree from scratch `d65ed06f6e20`: the lane's, and the one I had joined myself. Ledger 0. Only the ledger record moved, so the 36 tests I ran on that tree hold. The lane still owes the emulator suites on this main.
It also applies on top of the exit-ticket pair and its join: `ec43ea1c40d2`, ledger 0.

## Late answers and the lane's other patches: first totals are in (23 December 2026, 17:21 UTC)

**The student Chromebook lane's account, not run by me.** All its patches together on `dc8f618d28a3`, tree `4b453f63da95`, exit 0 each: full platform suite 22,361 passed, 0 failed, 2 skipped; emulators: late answers 5, a late answer to a Test begun before a hold 2, the hold's own 6, rules 481, Test Cycle certification 41, secure navigation 26. No verdict changes.

**Still running there:** CI's browser jobs and the emulator suites, both lists now whole (they had been 35 commands and about 30 suites short), then the full suite of each single patch.

The new test for a Test on hold is in no patch and not on the lane's branch yet. I asked for it as a small patch of its own, test only, on top of the four slices, so that the hashes I confirmed do not move. I have not read it.

## Main `6cfea1a5890e` (#952): every taken stack applies; one held patch needs a re-cut (23 December 2026, 17:20 UTC)

**Covers:** every stack I have taken, applied from scratch on main `6cfea1a5890e` (hash from git), each whole stack through the switch ledger: all exit 0. No verdict changes. Main changed `functions/authoringFunctions.js`, its ledger record, a note and three tests; those tests pass on main and on the five stacks I ran them on (solver, late answers, exit tickets, EV-1 with CR-1, live room), 29 of 29 each.

**Needs a re-cut: `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE` `9fd427358d3c`,** held and not in any landing. Only its ledger record of `authoringFunctions.js` clashes; its code applies. With main's 21 rows kept and its 3 added, in scratch, the tree is `d65ed06f6e20`, ledger 0, and its own test with the three changed ones passes, 36 of 36.

| Stack | Tree on `6cfea1a5890e` |
| --- | --- |
| solver set with the ALTERNATIVE | `e39ded85fd25` |
| EV-1 and CR-1, all five | `3ebf9cdbf40c` |
| the five that land together | `6177aae2cdad` |
| landing 01 + 02; with the five | `cbbbd0494083`; `a816bc0f7489` |
| keyboard link | `1d73a323ee13` |
| late answers, four slices | `a485fa8d2451` |
| exit tickets and join | `75b61615832c` |
| failure notices; needs review; open grades names | `d965cdbce4d8`; `e1e3750f20f6`; `d18ee28267ba` |
| attendance: keeps place; history; first mark | `8aa82afb1cbb`; `f0c4252cd0ce`; `87f9c8059178` |
| grades caught up; bell schedule words; live room four | `2e2a69620033`; `e2787c6989da`; `bae4080ba1aa` |
| rewards two; discipline with records join | `f515569c4597`; `a2ae3c21e0c2` |
| answer box; step keeps the cursor; own numbers | `9e5d7c7eaa84`; `e0573885c23b`; `989813de0b2a` |
| classes before repairs; teacher data N; B | `3d70b10f6528`; `4cc4ec5e1898`; `b46772d6059d` |

**Not run on this main:** full suites, emulators, browser jobs, builds.

## The solver set re-cut, and the sample district tab: both CONFIRMED (held off) on `c31cb695c453` (23 December 2026, 17:02 UTC)

### SOLVER-SUPPORT, three re-cut patches: CONFIRMED

**Covers:** `claude/lane-solver-anywhere-design` at `51b75ec25`, folder `restack-c31cb695`, on main `c31cb695c453`: 3A `a6f885a95177`, 3B `6d943029fc16`, 5E `5337062bc454`. The other ten and the ALTERNATIVE records are the bytes I had. Every tree from scratch is the lane's: 3A `10526c8aa758`, 3B `c010dcfcab87`, 5E `3d65ccfcf463`, thirteen `31abebdf3ada`, with the ALTERNATIVE `ab85c4ec4ed2`, ledger 0 there. I did not run the ledger again at each single step.

- I had made the same join on my own before I read theirs. The two differ only by the lane's new test and its note, so what I ran on mine holds for the code: 1,073 related plain tests and 181 emulator tests pass.
- **The question about #948:** the lane is right, they do not meet. Main now decides from the assignment whether a late Warm-Up answer is kept; that is settled before a record is built. The solver flag is read only while the record is built, by the stored question's own role, and only Classwork and Practice may carry it.
- **The new test** (held work is held the same with the flag) passes, 17 of 17 in its file. The five kinds of work give five different reasons, as they should. Letting an admitted flag past the refusal turns it red; so does leaving the flag off the record.
- **Raise only:** all five kinds are stopped at one place, `deviceVerdictRefusal`. The server also holds work when a delivery cannot be trusted and when its own grading fails. I made each of those two answer differently for a flagged attempt, and the file stayed green. The code is right today, because those lines are main's. One more kind of work for each would guard them.

**The lane's:** full suite, `tests/tools`, first load, all emulators and browser jobs on this main.

### CR-1, the sample district tab: CONFIRMED, held off

**Covers:** `claude/lane-coordinator-reports-design` at `e6d7d9e3a`, sha256 `fc6886e5d53a` (replaces the withdrawn `cfb4a9a6fe2a`), on main `c31cb695c453`, with `EV-1` `36a0fefdb5e9`, `EV-1-VITE` `fe997039248a`, `EV-1C` `1d096b288aa3` and `CR-1-VITE` `e8536a47ae07` unchanged. All five from scratch: `ba0ada04a988`, the lane's. Ledger 0. The lane reports its full suite on this cut: 22,365 passed, 0 failed, 2 skipped, on `dc8f618d28a3`. That is its account; I did not run the full suite.

- **What changed:** one word of style, so the six bars stand on one line; the check's picture is taken the way the repository asks; a new line in the check for the bars.
- **The check,** CI's fonts, behind the block, a math font served: 90 of 90 at nine sizes. With the old alignment back it is red 8 times, on a phone at the usual text size too. With the last bar pushed down 9 pixels, my own break, 18 times.
- **The red that withdrew the last cut:** `touchSurvivesScreenshots.test.mjs` passes, and goes red when I put the plain screenshot back. 174 related tests pass, none skipped.
- **Switched off,** the build is main's byte for byte: 784 files, built by me on this main.
- I reached the tab by Demo Experience, District, and looked at 1366 by 768 and at 390 with 200% text: the bars are level at both.

In the tall phone picture "Skip to main content" lies across the page. That is the picture, not the page: on main the link sits 200 pixels above the top at every size I tried.

**Still the lane's:** CI's browser jobs, 43 with the switches on and all 79 off. **The integrator's:** no CI job runs the new check until a line is added to a workflow. **Edited checks:** none of main's.

## Main moved to `c31cb695c453`: one stack needs a re-cut, the rest stand (23 December 2026, 16:52 UTC)

**Covers:** every stack I have taken, applied from scratch on main `c31cb695c453` (hash from git), each whole stack through the switch ledger against main. No verdict changes, except that the solver set cannot land as cut.

**No longer applies: SOLVER-SUPPORT.** Three of its patches clash with the reopened Warm-Up change (#948), none of them in meaning:

| Patch | Where | What clashes |
| --- | --- | --- |
| 3A `ecd86ebd335e` | ledger record of `functions/shared/submissionIngestion.mjs` | both add rows: main's 15 plus the patch's 7, none twice |
| 3B `0130b70d5432` | `functions/gradingFunctions.js`, the first line of `ingestOneSubmission`; and that file's ledger record | main changed the `sectionDeadline` import three lines below |
| 5E `7d828217c2c1` | `tests/browser/teacherWorkflow/fakeServer.js`, the `laterScreenOn` import | main changed the import four lines below |

I joined them in scratch from main's files with the patches' own lines on top, both sides whole. Tree `488fa4e6e5f3`, ledger 0, 1,073 related plain tests pass, and on the emulators 113 (callable boundaries, the new reopened Warm-Up checks included), 1 (Warm-Up reopen) and 67 (late Test answer, solver records, overrides, extensions, secure Test) pass. That shows the join works; the re-cut is the lane's, and I read it as a delta.

**The late answers** apply unchanged, tree `ee66a45592df` with what goes with them, ledger 0. They sit beside the changed deadline files, so I ran the same emulator sets: 113, 1 and 64 pass.

**Apply unchanged, ledger 0:**

| Stack | Tree on `c31cb695c453` |
| --- | --- |
| EV-1 and CR-1 (CR-1 withdrawn by its lane) | `c430403af912` |
| the five that land together | `ae8232c1b5e0` |
| landing 01 + 02; with the five | `3bf6810ba2d1`; `d56ebe0c25e8` |
| keyboard link | `dab2dd4d2be3` |
| late answers, four slices | `65356bae0f28` |
| exit tickets and join | `19b37574d983` |
| failure notices; needs review; open grades names | `cd42e2235672`; `3e6a97ea527c`; `ba46e9b43ba0` |
| attendance: keeps place; history; first mark | `9104a0e041fa`; `eb4bcf018b6b`; `14294faaadea` |
| grades caught up; bell schedule words; live room four | `ed0201e61cd3`; `34ea380a12be`; `56a05e988bcb` |
| rewards two; discipline with records join | `cd64fb53afc3`; `5b7514b24168` |
| answer box; step keeps the cursor; own numbers | `8701dba78354`; `97337857855d`; `8d7556fa488c` |
| classes before repairs; teacher data N; B | `59d09730d0bd`; `307c0ddd056d`; `f89fe3ce6e3a` |

**Browser jobs:** the one built file under `src/` that differs is the generated Path manifest: an id, a hash and a time, each the same length as before.

**Not run on this main:** full suites, browser jobs, and the first load again. The emulators ran behind the block; all it refused was their own look for a cloud machine. The earlier content-fix and hint patches I read are not in the table: part of them is in main now, and the rest is for their lanes to re-cut.

## `newStudentViewSecureTest` goes red by chance on main alone (23 December 2026, 16:30 UTC)

**Not a verdict on a patch.** The student Chromebook lane saw this check red once and suspected chance. I ran it on main `dc8f618d28a3` with no patch, nothing else running, CI's fonts, a real `node_modules`:

| Run | Result |
| --- | --- |
| 1 | red: a course Test at 1366 and a practice test at 1366, today's view one integrity event more |
| 2 | passes |
| 3 | red: a practice test at 390, the **new** view one more |

The extra event is on either side, so neither view nor any patch is the cause. **By reading, not proven:** the line "trying every way out is as many integrity events as today" reads the count straight after three "leave this page?" questions of the browser. Such a question can take the window's focus for a moment, and that is counted, or not, by timing.

**For whoever owns the check:** as it stands a red there says nothing, and CI can go red on any pull request. It passed for the lane four times of four in one evening, so how often it fails depends on the machine. A cure should read the count when it has settled, or leave out the events the check itself causes, and must still go red when one view really counts more.

## The five that land together, private-controls whole in CI's fonts: passes (23 December 2026, 16:15 UTC)

**Covers:** `6b7eff81b5ac`, `024987bce24c`, `980fc0664d75`, `bf6d36f7ae73` and `6fa67f91f007` on main `0d0883f236ff`, tree `c054fe843d82`. They apply on `dc8f618d28a3`, tree `77e95a255ced`, where 261 related tests pass.

CI's `student-teacher-journeys/private-controls`, whole, four sizes, on the shared runner in CI's fonts: **exit 0,** 1,036 checks, 802 seconds. It holds the journeys for the double-click, the Test questions and the attendance messages. Nothing I owed on these five is left.

**They wait for** the owner's yes (230, 235 and 251 bytes on the first pages, and the changes a teacher sees) and for the lane's full suite and other browser jobs.

**With this, every result of mine that was drawn in the wrong font has been run again, or named as replaced by its lane's own runs.**

## The keyboard link and landing 01 with 02, in CI's fonts: both pass (23 December 2026, 16:13 UTC)

### The keyboard link is not printed: TAKE once the owner says yes

**Covers:** `no-skip-link-on-paper`, `4c8cc7176ca5`, tree `342cf0de4f8f` on main `c9734b4b6bbe`; it applies on `dc8f618d28a3`, tree `db279fc89067`. The TAKE had to wait because its eight jobs were drawn in the wrong font. Run again, whole, on the shared runner in CI's fonts: **8 of 8 pass.**

| Job | Seconds |
| --- | --- |
| `browser-accessibility-contrast-and-targets` | 1,306 |
| `browser-large-text` 1, 2, 3 | 373, 277, 721 |
| `browser-teacher-large-text` 1, 2, 3 | 992, 1,339, 1,033 |
| `browser-focus-not-obscured` | passes; its command 952 |

The owner's question: "When a page is printed from the browser, may the words *Skip to main content* no longer be printed on it?" The full platform suite is the lane's.

### Landing files 01 and 02: private-controls passes, without the double-click cure

**Covers:** landing 01 (`af16b8459680`) and 02 (`c3549cfc34b2`) on main `0d0883f236ff`, tree `2669b6ee6d1d`. The runner names the tree `64000a8fd97b`: one unused settings file of my own lay in the folder, and it changes nothing the job loads. They apply on `dc8f618d28a3`, tree `2cadf89165c7`.

CI's `student-teacher-journeys/private-controls`, whole, four sizes, CI's fonts: **exit 0,** 589 seconds. File 02 is not blocked by anything I know of. The same job with the five message and double-click patches is running.

## The answer box, in CI's fonts: CONFIRMED again (23 December 2026, 16:01 UTC)

**Covers:** `ANSWER-BOX-EMPTY-UNDER-EXAMPLE`, `fab13362e842`, tree `83cd21005f23` on main `0d0883f236ff`; it applies on `dc8f618d28a3`, tree `004eb2de02d8`. My CONFIRMED had to wait because its browser jobs were drawn in the wrong font.

All three of CI's jobs, whole, on the shared runner in CI's fonts: **pass.** `browser-accessibility-keyboard-and-names` (1,208 seconds), `student-runtime-4` with `figureDescriptions.mjs` (900), `pass3-student-journeys` with `assignmentChromeJourneys.mjs`. On the newest main its related tests pass, with those of two other patches: 2,720, 0 fail.

It lands once the owner says yes: may the example leave the answer box, now that the line above the box says it?

**Checked on every patch I have taken that touches a browser check:** `touchSurvivesScreenshots.test.mjs`, the test that caught the sample district cut. All pass.

## Late answers, a browser check that could go red or green by chance: CONFIRMED (23 December 2026, 15:58 UTC)

**Covers:** `claude/lane-review-student-chromebook-day` at `3b47537b3`, `slice-patches/on-dc8f618d/`, on main `dc8f618d28a3`. Every tree is the lane's.

| Patch | sha256 | Tree |
| --- | --- | --- |
| Slice 1, unchanged | `1ccae5cb8ff9` | `f8df59f66757` |
| Slice 2, unchanged | `b238ae0a6f21` | `d6bb0a53ecee` |
| `LATE-TEST-ANSWERS-3-DEVICE-COPY` | `dc906f842a66` | `bb5565e2ac0d` |
| `LATE-TEST-ANSWERS-4-STUDENT-WORDS` | `b75b00e38cae` | `eb195af48c0a` |

No product line changed. The held save patch that goes on top changed in the same one check only; with it and the joined records the switch ledger is exit 0 on the whole.

**The edited check, `secureLateAnswer.mjs`: stricter.** It looked for the digits 47 anywhere in the server's reply, and a question's random id can hold them. Now it wants one answer, and exactly "47".

- As cut: 19 of 19 pass.
- The rule "the first copy stays" taken out: 2 red.
- A longer answer sent, "479": 3 red, the third being the one the lane had not broken. The old third check would have passed it, since "479" holds "47".

**The lane's:** the full suites and emulators on this main, and one red it is still looking into: `newStudentViewSecureTest`, 1 of 192, where the same tree had passed an hour before.

## Main is `dc8f618d28a3` now (#936, #946): what still applies (23 December 2026, 15:33 UTC)

Hash from `git ls-remote`. It changes how answers are compared, the Live Challenge student screens, and what is kept on a shared device. **I rebuilt every tree below from scratch on it.** Every patch file is the same bytes and applies clean; the switch ledger on each whole stack against main is exit 0. The verdicts stand for the bytes, with whatever each one still waits for.

| Stack | Tree |
| --- | --- |
| Solver support, thirteen, with its joined records | `1403527e3323` |
| `EV-1` and `CR-1`, all five (`CR-1` has no verdict yet) | `b3f7e8245606` |
| The five that land together (double-click, Test questions, messages) | `77e95a255ced` |
| Landing 01 and 02; with the five on top | `2cadf89165c7`; `b38b3b1c0062` |
| The keyboard link is not printed | `db279fc89067` |
| The answer box | `004eb2de02d8` |
| Own numbers keep the answer | `0c33076e19d8` |
| A step being typed keeps the cursor | `e95189888a14` |
| Late answers, slices 1 to 4 | `a1dba75a5ff7` |
| Exit-ticket pair with its join | `a77a07fe7ae9` |
| Administration opens on classes | `8c4b43fea56f` |
| Grades words; TEKS words | `0c4f6b5816d4`; `c4291f75af27` |
| Failure notices; needs review words; open grades names | `5c2580b62663`; `e7e9ab9fd737`; `3348fca103cb` |
| Live attendance; attendance history | `61cd9f239b8a`; `754061a5887f` |
| Reward pair; discipline pair with its join | `8d33e2336f98`; `1354aeacb05d` |
| Grades caught up; bell schedule words; live room four | `5ce1070f63e1`; `983ac98243ac`; `70986358999e` |

**Related tests on this main, 0 fail and 0 skipped in each:**

| Patches | Tests |
| --- | --- |
| Solver support, with the answer comparison main changed | 2,231 |
| Own numbers, the answer box and the cursor, together | 2,720 |
| Late answers, the save patch and their join | 437 |
| The five that land together | 261 |

The full suites, emulators and browser jobs on this main are the lanes'.

**My browser jobs in CI's fonts** finish on the mains they began on and are labelled by them. Of the eight for the keyboard link, five have passed; of the three for the answer box, two.

## The math fonts: what of mine was drawn without them (23 December 2026, 15:06 UTC)

My scratch trees shared one `node_modules` through a link, and in a tree like that the dev server refuses the math fonts (403). I asked all three servers I use by hand for one: the teacher harness, the secure Test harness and the plain server each refused it through the path a style sheet uses. Formulas in those runs were drawn in a stand-in. Some of the 403 lines I had put down to my own network block may have been this.

**The shared runner is not affected:** it puts the real folder inside each job's copy, and its logs hold no 403.

| Result of mine, made by hand | Does a formula's size enter into it? | Now |
| --- | --- | --- |
| **Landing file 02, journey P4: "not blocked"** | yes, the page shows questions with formulas | **run again with a real copy and CI's fonts: 88 checks pass, four sizes.** It stands |
| Double-click cure and Test questions, P7 to P9 | no formula on those screens, and P7 moves the button itself | stands |
| `EV-1`'s profile and the sample district tab | no formula, only words | stands |
| Administration opens on classes, by hand | no formula | stands; its CI job was on the runner |
| Secure step journeys, own numbers, response inspector, `showTheStep` | they read what the page does | stand |

From now on every tree I drive by hand has a real copy, and I ask for a math font first.

## The sample district tab, cut again for large text: WITHDRAWN by the lane (23 December 2026, 14:57 UTC)

**Covers:** `CR-1`, `claude/lane-coordinator-reports-design` at `52f737e63`, sha256 `cfb4a9a6fe2a`, on main `0d0883f236ff`. Trees from scratch, all the lane's: `e83d89f4de5b`; with `CR-1-VITE` `77df1431b457`; all five `2791b17b8528`. It replaces `1f3f11faaf22`, whose CONFIRMED is void: at 200% text parts of the tab ran past their space, and I had not measured it at that size.

**No verdict word until the lane's full suite on this cut is in,** by the lanes lead's order. I wrote CONFIRMED here first, before I had read that order; that word is taken back. Nothing I ran is against the patch.

**Withdrawn, 16:00 UTC.** The full suite found one red: the lane's new browser check took a plain screenshot on a touch screen, which the repository forbids (`touchSurvivesScreenshots.test.mjs`). I read that check and did not see it, and I had not run that test. Nothing a teacher sees was wrong. The next cut will come after its full suite has passed.

- **The new browser check, in CI's fonts:** nine sizes, both teacher views, 200% text among them: 72 checks pass. Each of the five fixes taken out by itself turns it red: the day cards sized by pixels, 6; the six weeks in one row, 4; long words in the standards list, 2; the campus table as wide as the other table, 2; the campus table without its box, 13.
- I looked at the pictures at 390 with 200% text and at 1366 by 768: it can be read at both, and it says at the top that every number is made up.
- 11 related tests, 0 fail, 0 skipped; ledger exit 0 on it and on the five. Switched off, every file a browser is served is main's byte for byte.
- **The lane's question:** the campus table's box is always a Tab stop, though it scrolls only on a phone with large text. I would keep it. It costs one press, it has a name, and a stop that comes and goes with the text size is worse.

**Raise only:** at 390 with 200% text the bar for "Last week" stands lower than its neighbours, because its label is one line shorter. Its height is right.

**The integrator's:** no CI job runs the new check until a line is added to a workflow. **The lane's:** the full suite, `tests/tools`, plain checks and CI's browser jobs on this cut. **Edited checks:** none of main's.

## Which patches the 230, 235 and 251 bytes are for: the five alone (23 December 2026, 14:50 UTC)

The lanes lead asked, because the accessibility lane gives almost the same figures for all fifteen of its patches. Both are right: the other ten add nothing to a first load. Built and measured on main `0d0883f236ff`, compressed, names held still:

| Set | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| The five alone, tree `c054fe843d82` | 135,257 to 135,487: **+230** | 692,316 to 692,551: **+235** | 803,000 to 803,251: **+251** |
| The other ten alone | 0 | 0 | 0 |

**Why:** the ten change TEKS & Mastery, Discipline Tracker, rewards, Live Attendance and Attendance History, which load only when a teacher opens them. The five change `src/ui/Toast.jsx` and its two helpers, which every page loads first.

## Attendance marks share one message, corrected: TAKE once the owner says yes (23 December 2026, 14:50 UTC)

**Covers:** `claude/lane-review-accessibility` at `93a42ad88`, sha256 `6fa67f91f007` (from `599561a5ff39`), on main `0d0883f236ff` over `6b7eff81b5ac`, `024987bce24c`, `980fc0664d75` and `bf6d36f7ae73`. Tree `c054fe843d82`, the lane's.

My change is in: two students who each need a look are two messages again. The new test goes red when it is taken out. 364 related tests, 0 fail, 0 skipped.

**These five land together,** and `980fc0664d75` not without this one: the switch ledger is exit 0 on the five against main, and 1 on the last against the one before it.

**One question for the owner covers their bytes:** the five add 230 bytes to sign-in, 235 to Student Home and 251 to Teacher Home (compressed, names held still; I measured it). For that:

- a double-click no longer answers "Are you sure?", nor resets a Test;
- the same good news replaces the last message, and attendance marks share one;
- the first attendance mark of a day is no longer called a correction.

**Owed:** CI's whole private-controls job in CI's fonts on this tree, queued here; the lane's full suite and other browser jobs.

## Administration opens on classes, cut again: TAKE once the owner says yes (23 December 2026, 14:49 UTC)

**Covers:** `classes-before-repairs` (row 159), `claude/lane-polish-top-twenty` at `648b757b0`, sha256 `55db92441fe7` (from `83274c2c246b`), on main `0d0883f236ff`, tree `32c38ff6e187`, rebuilt from scratch.

**The owner's question, unchanged:** may Administration open on the classes, with the repair boxes, failures and crash reporting below them, and a crash that needs a look today said first?

**What is new:** in Crash reporting, the fold "Exactly what is sent" is drawn only while the fold round it is open. Shut, it still took a place below the end of the page, and a large-text job counted that as cut-off words.

- **CI's `browser-teacher-large-text/3`, whole, in CI's fonts: passes,** 974 seconds.
- **In the browser,** CI's fonts, 1366 by 768 and 390 by 844, the made-up school's administrator, Administration: the classes come first. Opening the outer fold shows the inner one, which opens and stays open; shutting the outer one takes it away. Nothing goes sideways.
- 226 related tests, 0 fail, 0 skipped; two breaks of mine on the fold, both red. Ledger exit 0. First load by content 0 bytes on every page.

**Edited checks:** none; one test is added. **The lane's:** the full suite and the other browser jobs in CI's fonts.

## The Test questions, with the check corrected: CONFIRMED (23 December 2026, 14:47 UTC)

**Covers:** `TEST-QUESTION-TAKES-NO-EARLY-PRESS-AFTER-QUESTION`, sha256 `024987bce24c` (from `2bece80ad579`), on main `0d0883f236ff` after `6b7eff81b5ac`. Tree `b940d306960b`, the lane's; with `980fc0664d75` on it `8882342da072`, ledger exit 0 on the three.

Only the one line of the check differs, as I wrote it. In CI's fonts, journey P8 at 390 by 844 and 1366 by 768: 38 checks pass. It lands with the double-click cure, once the owner says yes to their bytes. **Owed:** CI's whole private-controls job in CI's fonts on the final set; I will run it when the attendance patch is cut again, since that edits the same file.

## Attendance marks share one message: TAKE WITH CHANGES, and a miss of mine in the patch under it (23 December 2026, 14:40 UTC)

**Covers:** `ATTENDANCE-MARKS-SHARE-ONE-MESSAGE-AFTER-REPEATED-AND-FIRST-MARK`, `claude/lane-review-accessibility` at `e699b648a`, sha256 `599561a5ff39`, on main `0d0883f236ff` with `6b7eff81b5ac`, `2bece80ad579`, `980fc0664d75` and `bf6d36f7ae73` under it. Tree `db2936005a14`, the lane's.

**What is lost.** When a mark would shorten a student's extension, the message says "1 extension would have shortened — review before changing." It names no student. Mark two such students one after the other, and the words are the same, so the second message takes the place of the first: the teacher is told of one, and there are two. On main there are two messages. I added that case to the lane's own test file and it is red.

**It comes from `REPEATED-MESSAGE-REPLACES-THE-LAST` (`980fc0664d75`), which I took.** I wrote there that no screen loses a fact. That was wrong. The reviews are still listed on their own screen, so nothing stored is lost, but the message is how a teacher hears of one.

**The change, `src/app/teacher/controls/attendanceExtensionControls.js`, the last argument of that message:**

In place of `...(reviewCount > 0 ? [] : ['attendance']),`:

```js
reviewCount > 0 ? `review ${record?.id}` : 'attendance',
```

and a test with two such marks. With it, my case and the eight others pass. **`980fc0664d75` must not land without this patch or the same change:** its TAKE now says so.

**The rest holds**

- A first mark and a correction share one message; a failed save keeps its own, and so does an error that names a place. No other caller passes a third word.
- **The edited test, `attendanceFirstMarkWords.test.mjs`:** three expected lists each gain the third word. What a teacher reads is expected as before. Not loosened.
- In the browser, CI's fonts, 1366 by 768 and 390 by 844: journey P9 passes.
- **Switch ledger:** exit 0 on the whole stack against main, but **exit 1 on this patch against the one before it,** because it replaces records of the patches under it. So the five land in one pull request, or the records are cut again.

**Question for the owner:** the same one as for the repeated message. It adds 20 bytes to sign-in and Student Home and 32 to Teacher Home, by the lane's count; I did not measure it.

## The font: which of my results count, and one verdict that was wrong (23 December 2026, 14:39 UTC)

This container draws ordinary text in Inter. CI draws it in DejaVu Sans, which is wider. I checked both. So every check of mine that measures where things are, or whether they fit, was made in the wrong font, and by the lanes lead's ruling it is not counted. My rig and the shared runner (`933dde7ac`) now draw in CI's fonts.

**Landing file 02: my NOT YET was wrong. It is not blocked.** The red in private-controls, journey P4 on a phone, comes only in Inter. On main `0d0883f236ff` with landing 01 and 02 (tree `2669b6ee6d1d`):

| Font | P4 |
| --- | --- |
| Inter | red, both modes, at 390 |
| CI's | 44 checks pass, at 390 and at 1366 by 768 |

It does not need the double-click cure before it or with it. The whole job on that tree is queued here.

**The fault on main is real all the same.** In CI's font, main alone, 1366 by 768: one double-click grants the extra attempt and nobody has read the question. In CI's font too, one double-click on "Reset Test session" resets a released Test, at every size. Where a button lands depends on the font, and each device has its own.

| Verdict | What it rested on | Now |
| --- | --- | --- |
| The keyboard link is not printed, `4c8cc7176ca5` | eight large-text and accessibility jobs | **waits;** the eight are running again |
| The answer box, `fab13362e842` | three browser jobs, some of which measure | **waits;** queued |
| Classes before repairs, `55db92441fe7` | `browser-teacher-large-text/3`, passed in Inter | **no verdict yet;** running again |
| Double-click cure and the Test questions | private-controls | see the next section |
| `EV-1`, held off | its profile check | **stands:** all 34 pass in CI's font. The count of small stops over 28 students was in Inter; a 20-pixel line is one line of text in either |
| Teacher data batch six | 11 browser jobs on an old main | those that measure are not counted; the lane's list in CI's fonts replaces them |
| Repeated message | counts messages | stands; its picture of what is covered was in Inter |

Kept, drawn in Inter, because they read what the page does and not where it is: own numbers, the save retry's checks, late answers, the secure step journeys, the response inspector's journey.

## The Test questions' new check would go red on CI: TAKE WITH CHANGES

**Covers:** `TEST-QUESTION-TAKES-NO-EARLY-PRESS-AFTER-QUESTION`, `2bece80ad579`, on main `0d0883f236ff` with landing 01, 02, the cure `6b7eff81b5ac` and the repeated message `980fc0664d75`, tree `6526b5252297`. CI's whole private-controls job in CI's fonts: 1,031 checks pass, **1 red,** the same each time: journey P8 at 390, "ready for the retest", "Close retest".

**The patch is right; its check is not.** In CI's font that button and the question's "yes" touch by 8 by 2 pixels at a rounded corner. The check taps there, presses neither, and finds no question open.

**The change, `tests/browser/teacherWorkflow/privateControlsJourneys.mjs`, in `testQuestionJourney`:** call it natural only when the button is really there to press:

`const natural = over.width > 1 && over.height > 1 && await button.evaluate((node, point) => node.contains(document.elementFromPoint(point.x, point.y)), at);`

With it, P8 in CI's fonts passes at all four sizes, 76 checks, and with main's Test screen put back it is red at every size, 64 findings. The other two patches: nothing red.

## A step being typed keeps the cursor: TAKE

**Covers:** `step-keeps-the-cursor`, the new-teacher lane at `62fbd4794`, sha256 `f049628af943`. Trees `f6a24c7469a8` on `474dd9eef5ed`, the lane's; `720df707b670` on `0d0883f236ff`. It replaces `secure-step-check-waits-for-the-cursor`.

**It cures the fault I found, and better than my one line,** which would also have kept the cursor from boxes that should have it. The step itself says whether the box may take it.

- **On `0d0883f236ff`,** Chromebook and phone: the step and backtrack journeys, 174 steps pass; with main's app 8 red, "-12|1" in the step and "25" in the answer. `showTheStep.mjs`: every check passes; with main's app 2 red.
- **Main's own copy** of the secure journeys on the patched app: nothing red.
- **My breaks:** only typing counts, and Step Algebra's moves lose the cursor: red. The box never takes the cursor: red at the lane's new check, which nothing in a browser held before.
- 581 related tests, 0 fail, 0 skipped; ledger exit 0.
- **Edited checks:** `answerEntryUx.test.mjs` pins the same expression behind the new condition. In the two browser files `fill` became typing key by key, which asks more, and nothing old is gone.
- **Safari and a real screen reader:** not tried by anyone. By reading, a pressed button that takes no focus leaves the cursor nowhere, so the box still opens with it.

**Owed by the lane:** first load by content, the full suite, and CI's browser jobs in CI's fonts.

## Solver slice 4, cut again: CONFIRMED

**Covers:** `claude/lane-solver-anywhere-design` at `3c72b50b9`, sha256 `a95cf48761d7`. Trees: slice 4 `a4064b92ee3b`, the thirteen `a0aba4045ab1`, with the joined records `c7656e6ba86d`, all the lane's; ledger exit 0 on the whole with the joined records. No product line changed.

**What #944 means for it:** once students have work in a lesson, a teacher can neither turn the solver on nor off there. The save is refused, nothing is changed, and the words say "calculator and tools". I think that is right: the rule a student worked under should not move. The new test asks main's own rule, and goes red when that rule stops holding the tools. 780 related tests, 0 fail, 0 skipped.

**Raise:** those words do not name the solver, so a teacher who only moved that switch may not see what is meant. For the owner when the switch is turned on, not now.

## Grades and TEKS words, new cut: TAKE once the owner says yes

**Covers:** `f301cd506083`, tree `46372ecda6a1`; `eed474506017`, tree `7e5f7687711c`, on `0d0883f236ff`. My raise is mended: all 55 kinds have words, one nobody listed reads "Other kind" and never its code, and a test fails when a new kind has none. The two patches carry the same file of words. 99 related tests, 0 fail; ledger exit 0 on each. The lane ran the edited inspector check in CI's fonts: exit 0. Its other two edited checks are running again there.

## Main `0d0883f236ff` (#944): EV-1 and CR-1, the late answers, the exit tickets, two word patches (23 December 2026, 14:00 UTC)

Everything here is on main `0d0883f236ff`, every tree rebuilt from scratch.

### `EV-1` and `CR-1`, new cut: CONFIRMED, held off

**Covers:** `claude/lane-coordinator-reports-design` at `1155ccab0`. Trees are the lane's.

| Patch | sha256 | Tree, in this order |
| --- | --- | --- |
| `EV-1` | `36a0fefdb5e9` | `0700e10c1054` |
| `EV-1-VITE` | `fe997039248a` | `11145feabf9f` |
| `EV-1C` | `1d096b288aa3` | `1bc4d1dd2dfb` |
| `CR-1` | `1f3f11faaf22` | `792e98199ab0` |
| `CR-1-VITE` | `e8536a47ae07` | `96780d555fa8` |

- **The fault I had missed, first.** With the switch on I opened the learning profile of all 28 students in the made-up school, at 1366 by 768 and at 390. With the old rule, 12 of them, the ones with no counted work, have a keyboard stop 20 pixels tall. With this cut none has, and the 16 with a table keep their box. The rule for the box is the table's own.
- The lane's browser check passes at every size and now reaches the box with the Tab key, as I had asked. `CR-1` changes a test only: every row has as many cells as its heading.
- 130 related tests, 0 fail, 0 skipped; ledger exit 0 on each and on all five. Switched off, every file a browser is served is main's byte for byte.
- **The lane's:** the full suite, plain checks, rules and browser jobs on this main; `browser-teacher-large-text/1` with the switch on is its run, not mine.

### Late answers, slices 1 to 4: CONFIRMED again

`claude/lane-review-student-chromebook-day` at `b331bbd69`: `1ccae5cb8ff9`, `b238ae0a6f21`, `6d56435229da`, `579edbd990d4`. Trees `95849ed5276c`, `6258be9a8c3a`, `54e6fa232950`, `a66558a450f2`. Rows of the ledger, and one paragraph saying that a Test on hold changes nothing here. I read the code for that before, and it is right. With the save patch and the join on top: ledger exit 0.

### The exit tickets: CONFIRMED again

`claude/lane-polish-fixes-assignments-library` at `aaeb29e99`. Ledger rows only, no other line.

| Patch | sha256 | Tree |
| --- | --- | --- |
| `EXIT-TICKET-TIMING-ENDS` | `bd7687ecd7ad` | `9ef97004d48e` |
| `EXIT-TICKET-BACK-UNTIMED`, on it | `190d66b0698a` | `bc1025b1ba09` |
| `LEDGER-EXIT-TICKET-PAIR-TOGETHER`, on both | `f4850f7d4555` | `6fbc3cb1dce7` |

#944 now stops a teacher changing some rules of a lesson once students have work in it. The new message sends a teacher to Review / Edit Setup to turn the exit ticket's timing on. Timing is not one of the rules that are stopped, so the message stays true. 188 related tests, 0 fail. `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE` (`9fd427358d3c`, tree `b183f1511570`) differs in ledger rows only too.

### `GRADES-DETAILS-WORDS` and `TEKS-WORDS`: TAKE once the owner says yes

**Covers:** `claude/lane-polish-fixes-teacher-data`: `88bd34d6c2b8`, tree `0b424fd6dc48`; `b5572f5204e4`, tree `c78b12854204`. Each alone. Together they need the lane's joined records; I did not rebuild that tree.

**Questions for the owner**

1. In Grades, Details for a student: may an unanswered question say "Not answered" instead of "0% credit", and its heading "Typed answer · Counts 1×" instead of "freeResponse · Grade ×1"? No grade changes.
2. In TEKS & Mastery: may the words be the ones in the lane's table ("Export everything" for "Full JSON", "Course" for "Active Texas course registry", and so on)?

**Raise, for whoever puts the words to the owner:** a type with no words of its own is spelled out from its stored name. I ran every type in the repository through it. Two do not read as a teacher's words: **"Literal"** (55 questions) and **"System"** (3). "Literal equation" and "System of equations" would.

**The edited check, `responseInspectorJourneys.mjs`: as strict as before.** The cards are found by the new words instead of the old, and now by "Counts" too. What the inspector must say is untouched. I ran it at 1366 by 768 and at 390:

| What I did | Journey R1 |
| --- | --- |
| The patch as it is | passes, and so do the file's other journeys |
| Main's own copy of the check on the patched app | red, both sizes |
| The build number shown again ("Graphing2") | red |
| Another word for a kind | red |
| The inspector's heading "The submitted work" changed | red |

The patch edits two more browser checks, `accessibilityTeacherScreens.mjs` and `teacherScreensA11ySweep.mjs`, one line each, the same words. I read them and did not run them; the lane is running those jobs.

**Also:** 271 and 117 related tests, 0 fail, 0 skipped; ledger exit 0 on each; first load by content 0 bytes on every page, though the first adds a build setting.

### What applies on this main

**Does not apply:** solver support from slice 4 on (`LessonPreflightModal.jsx`'s ledger rows). Everything else I have taken does, whole-stack ledger exit 0:

| Stack | Tree |
| --- | --- |
| Double-click cure, the Test questions, the repeated message | `40c458e3aeac` |
| Landing 01, 02, then the first two of those | `a04c22d58a3a` |
| The keyboard link is not printed | `001880a95dca` |
| The answer box | `83cd21005f23` |
| Own numbers | `7a179d8ac08e` |
| The secure step check | `e99d01d7f1cf` |
| Failure notices; needs review words; open grades names | `572ec343d384`; `ae1a4e1cacd4`; `2d74c1329dd4` |
| Live attendance; attendance history; first mark words | `90e8842e2d8d`; `153b44917942`; `59849cb81619` |
| Reward pair; discipline pair with its join | `6a5d673afa1d`; `bb89237730dd` |
| Grades caught up; bell schedule words; live room four | `3e3d5a3dbe59`; `b237c1b5d2ea`; `9ef7dc59b69b` |

## Own numbers, second cut: TAKE. Late answers, cut again: CONFIRMED (23 December 2026, 13:46 UTC)

**Covers:** `claude/lane-review-student-chromebook-day` at `805c876ed`. Every tree on `480698680928` is the lane's; I rebuilt all of it on `474dd9eef5ed` too.

### `HELD-OWN-NUMBERS-KEEP-THE-ANSWER`: TAKE

sha256 `8e74bf19423f`. Trees `c8ab38186395` on `480698680928`, `65324ed15a4f` on `474dd9eef5ed`.

- **My change is in as I wrote it,** and the lane's check covers it.
- The rule: a question built again unchanged keeps the answer typed into it, and a new problem starts clean.
- **What I ran on `474dd9eef5ed`,** at 1366 by 768, outside network blocked: 21 checks pass. Some go red with main's file, and one with my change taken out.
- 1,803 tests that read this file, 0 fail, 0 skipped; ledger exit 0; first load by content 0 bytes on every page.

**Owed by the lane:** the full suite and CI's browser jobs. **The integrator's:** a line in a workflow, or nothing in CI holds it.

### Late answers, slices 1 to 4: CONFIRMED

`slice-patches/on-48069868/`: `f692fb7033a8`, `793c0b185484`, `95ca8baa9ad5`, `f4388cee08cf`.

| Slice | Tree on `480698680928` | Tree on `474dd9eef5ed` |
| --- | --- | --- |
| 1 | `fa454c997fc4` | `f099a194bdc3` |
| 2 | `d29a6ed9fc49` | `da4d3603e522` |
| 3 | `2f2037867bf1` | `6f93a8f6269e` |
| 4 | `b507bf1046d5` | `9c9d5753fb06` |

- Against the slices I had confirmed, only the order of rows in one ledger file moved, in slices 1 and 3. No line of code or test.
- **With the new rule that a secure Test can be on hold (#943), the meaning is the same.** The hold stops a Test or Retest from being given or started; one already under way is finished. A late answer is taken only for a Test that was started and whose time ran out, and taking it starts nothing. So a student who sat the Test before the hold keeps the same chance.
- On `474dd9eef5ed`, the four with the save patch and the joined records on top: ledger exit 0, 423 related tests, 0 fail, 0 skipped.

**Owed by the lane:** the full suite, the emulator suites that read `functions/testCycleFunctions.js`, and CI's browser jobs on this main.

## The same good news replaces the last message; solver 5C cut again; EV-1 withdrawn (23 December 2026, 13:26 UTC)

**Main for all of this:** `474dd9eef5ed`, except where a line says otherwise.

### `REPEATED-MESSAGE-REPLACES-THE-LAST-AFTER-QUESTIONS`: TAKE once the owner says yes

**Covers:** `claude/lane-review-accessibility` at `e49b5f246`, sha256 `980fc0664d75`, on the two question patches (`6b7eff81b5ac`, `2bece80ad579`). Trees from scratch: `459c2efc6335` on `480698680928`, the lane's; `9431debdb189` on `474dd9eef5ed`.

**Question for the owner:** when the same "saved" message comes again while the last one is still up, may it take that one's place, instead of a second box on top? It adds about 68 bytes to sign-in, Student Home and Teacher Home. I recommend yes: today four attendance marks leave four boxes over the students still to mark.

**The lane's five points**

1. **Heard again:** the words are drawn anew inside the part of the page a screen reader listens to, and the box and its close button stay. I saw the redraw; no real screen reader was used by anyone.
2. **The clock** starts again and keeps a hold from the mouse or the keyboard. Red with the hold dropped, and red with no restart.
3. **Put away, then the same again:** a new box.
4. **Does one message hide something two would say?** I read all the places that send one. No screen loses a fact. But a teacher who can see gets no sign that the second save was said: the box does not move. The mark or the grade itself changes on the page, so I raise it and do not ask for a change.
5. **Title and words as the identity:** sound here. No success message carries drawn content or a time of its own, and nothing keeps a message's number to close it later.

**What I ran:** 106 related tests, 0 fail, 0 skipped; six breaks, all red; journeys P7 and P9 at 1366 by 768 and 390 by 844, 42 checks pass; without the patch P9 is red at both, four boxes up. Ledger exit 0 alone and on the three together. First load by content, all three patches: 210, 215 and 211 bytes. **Edited checks:** none; P9 is added. **Owed by the lane:** the full suite, `tests/tools`, plain checks, and private-controls whole with P9 in it.

### `SOLVER-SUPPORT-5C-BUTTON`: CONFIRMED

**Covers:** `claude/lane-solver-anywhere-design` at `34540d0d1`, sha256 `55945eb1a877`, from `12383d9308d6`. The two files differ only in places and in the lines of main around one import. No line of the patch itself changed.

- All fourteen trees are the lane's: `5B` `392e9e3e0885`, `5C` `7667e79526f9`, the thirteen `588190112fa2`, with the joined records `e717b58c08d9`. Ledger exit 0 on `5C` to `5F` and on the whole with the joined records.
- 377 related tests, 0 fail, 0 skipped. First load by content 0 bytes on every page. The built site differs from main's in seven later files, the teacher's setup and pre-flight screens, as before.
- **The lane's:** the full suite, `tests/tools`, plain checks and browser jobs on this main.

### `EV-1` `8bbb304d9b64`: my CONFIRMED is void

The coordinator lane has withdrawn it. With its switch on, CI's `browser-teacher-large-text/1` goes red: where a student has no counted work, the new scrolling box is a stop only 20 pixels tall. I had not run that job, and had said CI's browser jobs were still owed; I did not see the fault in reading. I will read the new cut with that case first.

## The secure step check waits for the cursor: TAKE. And the fault on main behind it (23 December 2026, 13:21 UTC)

**Covers:** `secure-step-check-waits-for-the-cursor`, the new-teacher lane's branch at `f2b536b9f`, sha256 `1be9df0239c5`. Trees from scratch: `1c87db58538c` on `5e709c6d28ac`, the lane's; `7a1fd2cb1a3d` on `480698680928`; `5ad710cfbc0b` on `474dd9eef5ed`. It edits one check CI runs, `tests/browser/secureExamNavigation.mjs`, one journey.

**Verdict on the patch: TAKE.** Nothing old is removed or loosened; three checks are added. I ran that journey on `480698680928` at both sizes: it passes. The red "no console errors" lines in my runs are my own network block's, on main too.

- **My break:** a corrected rise is dropped. The new check is red first at the rise and run boxes, then on the reopened Test, then at the record. Main's is red only at the record, so it blamed the wrong thing.
- **The lane's weak spot:** I made the answer box take the cursor 0.9 seconds late. The check still passed, because it fills its boxes at once.
- Switch ledger exit 0.

**But the check went red for a real reason, and this patch steps round it.** On a secure Test, a part can ask for a step first (pick two points, then rise and run). The answer box opens as soon as the step counts as done, **and takes the cursor**. A run of 125 counts as done at its first digit. I typed it on main, with 0.06, 0.15 and 0.3 seconds between keys, at 1366 by 768 and as a phone:

| Box | Typed | On main | With the change below |
| --- | --- | --- | --- |
| Rise | -12 | -12 | -12 |
| Run | 125 | **1** | 125 |
| Answer | nothing | **25** | empty |

So the step is recorded wrong and a stray number sits in the answer. It happened every time.

**Where it can be met:** a secure Test whose part has a typed step. No Test in the repository has one; what teachers have stored I cannot see. Ordinary lessons are not touched: their answer boxes do not take the cursor. The My Math Path fields (`PathResponseFields.jsx:328, 341`) have the same line, read and not driven.

**The change I tried, for a lane to cut,** `src/components/question/RichQuestionRuntime.jsx:494`: put `!step && ( … )` round the value of `autoFocus`. The step already says "Now answer the part below." With it the table's last column, and main's own journey passes. One platform test, "shared student runtimes use the answer-entry behavior", names that line and goes red: it has to move, with its reason. The new check should type a run of two digits.

## The answer box: both leftover breaks are caught

The browser job on the tree with my two breaks is red, at "an empty box says the line that gives its example": the math box not given the line's words is caught by `studentAccessibleNames.mjs`. The other, the graph's line losing its name, is caught by `assignmentChromeJourneys.mjs`: "under a graph the boxes are empty, and heard with the example above them". CI runs both files, so no test is owed. Nothing of mine is open on this patch.

## Main is `474dd9eef5ed` now (#942)

Applied from scratch, whole stacks, ledger exit 0 on each that applies.

**Does not apply, all where #942 added its own switch:** solver support at `5C`, and `EV-1-VITE`, in `vite.config.js`; `CR-1`, in the register of switches (`2026-12-11-what-changes-with-every-switch-off.md`), and `CR-1-VITE` with it. `EV-1` (`ab63f58c0ff8`) and `EV-1C` on it (`d8ba412b5825`) apply. The late answers still wait for their new cut.

| Stack | Tree |
| --- | --- |
| Double-click cure and the Test questions | `73753a155d98` |
| Landing 01, 02, then those two | `7abc0d408cc4` |
| The keyboard link is not printed | `bc48492246e8` |
| The answer box | `58053e412b7f` |
| Exit-ticket pair with its join | `fc24ea81266d` |
| Failure notices; needs review words; open grades names | `23407d6bb6b3`; `60e2435a04d3`; `dcf1986e4ec5` |
| Live attendance; attendance history; first mark words | `85c38304b511`; `e8ec51fbd15d`; `6995d56d26f6` |
| Add a reward and reward suggestion | `80e846a80ab8` |
| Discipline press said and undo, with their join | `3e4538dff9d8` |
| Grades caught up; bell schedule words; live room four | `05dce0c5d463`; `43bce2d92dd8`; `da60d3b4c18a` |

## An answer box is empty under its example, new cut: CONFIRMED (23 December 2026, 13:00 UTC)

**Covers:** `ANSWER-BOX-EMPTY-UNDER-EXAMPLE`, `claude/lane-polish-fixes-question-screen` at `3fd579ad06e4`, sha256 `fab13362e842` (from `64127eca9395`, which I took). Trees from scratch: `51662ade968d` on `c9734b4b6bbe`, the lane's; `207d772cc053` on `5e709c6d28ac`; `41d3fc320e58` on `480698680928`.

**Verdict: CONFIRMED; it lands once the owner says yes,** as before. The question is unchanged: may the example leave the answer box, now that the line above the box says it?

**What is new:** a screen reader now hears that line when it reaches the box, which is what I had raised; the boxes under a graph question are emptied too; the accessibility check for a sample inside a math box opens another question.

**CI's browser jobs on `5e709c6d28ac`, whole: all three pass.** `browser-accessibility-keyboard-and-names`, `student-runtime-4` (with `figureDescriptions.mjs`), `pass3-student-journeys` (with `assignmentChromeJourneys.mjs`).

**Also:** 1,957 related tests, 0 fail, 0 skipped; ledger exit 0 on both newer mains; first load by content 0 bytes on every page.

**Edited checks: I read each one against main's.** Every one moved with the picture on the screen, says why beside it, and still asks as much:

- the tests that read the example in the box now want it above and the box empty;
- `figureDescriptions.mjs` asks more than before: for both boxes the line is whole, on the screen and not covered;
- `studentAccessibleNames.mjs` wants an empty box to say its line and nothing else. By itself it would accept a box with no line at all; `answerExampleHeard.test.mjs` and `figureDescriptions.mjs` hold that there is one;
- the accessibility scene moved from a slope box to an ordered pair, which still shows a sample. The lane asks the integrator to see it. I agree.

**My breaks:** the line loses its name, the line said before the mark, a closed question still saying it: each red. Two stay green in the platform tests: the math box not given the line's words, and the graph's line losing its name. I am running the browser jobs on a tree with both to see whether they catch them; I will add the result.

The out-of-date comment I had raised is corrected.

## Main is `480698680928` now: what still applies

It adds server functions and rules (#902, #943) and nothing under `src/`. Applied from scratch, each stack whole, switch ledger against main:

| Stack | Tree | Ledger |
| --- | --- | --- |
| Solver support, thirteen, with its joined records | `cb3b86ef01fe` | 0 |
| `EV-1` and `CR-1`, all five | `0225f8dbf6ef` | 0 |
| Double-click cure and the Test questions | `151cc2a06c89` | 0 |
| Landing 01, 02, then those two | `6c7c86a5fbc2` | 0 |
| The keyboard link is not printed | `26977392a70c` | 0 |
| Exit-ticket pair with its join | `684414e6ceb1` | 0 |
| Failure notices; needs review words; open grades names | `2a5bb09e0fae`; `07194c629cc8`; `10279ccd4be4` | 0 each |
| Live attendance; attendance history; first mark words | `6c82534e2e5c`; `e04dde5dbb73`; `884e15ad65ed` | 0 each |
| Add a reward and reward suggestion | `0da46615148f` | 0 |
| Discipline press said and undo, with their join | `bf069e8384a6` | 0 |
| Grades caught up; bell schedule words; live room four | `dbebd1a40bb5`; `23c9d0371060`; `8494dfd57e9b` | 0 each |
| **Late answers, slices 1 to 4** | **slice 1 does not apply** | |

**Late answers:** only slice 1's record for `functions/testCycleFunctions.js` clashes. The code of all four goes on clean, and 338 related tests pass with it. It needs a new cut, and the same record in the join for landing it with the save patch. Because #943 changes when a Test may be started, I will read that cut again and not only its records.

**Solver support** touches the server, so I ran its 1,010 related tests here: 0 fail, 0 skipped. **Not run by me on this main:** `tests/tools`, the plain checks, the rules and emulator suites, and browser jobs. They are the lanes'.

## `HELD-OWN-NUMBERS-KEEP-THE-ANSWER`: TAKE WITH CHANGES (23 December 2026, 12:40 UTC)

**Covers:** `HELD-OWN-NUMBERS-KEEP-THE-ANSWER`, `claude/lane-review-student-chromebook-day` at `413c6ce91`, sha256 `62d5a95bc15d`, on main `5e709c6d28ac`, tree `3e0d07af09b0`, the lane's. Held.

**The fault on main is real and the cause is right.** The rule: a question built again unchanged keeps the answer typed into it, and a new problem starts clean. The lane's check is red on main's file and green with the patch, in the browser at 1366 by 768.

**The patch as sent kept the rule only in part.** The change I asked for is in the second cut, above. With it: the lane's check passes; 1,803 tests that read this file, 0 fail; first load by content 0 bytes on every page. The change needs its own ledger record.

**Edited checks:** none. **Owed by the lane:** the full suite and CI's browser checks, on the new cut. No CI job runs its new check until a line is added to a workflow.

## Joined records for late answers and the save patch: TAKE

**Covers:** `JOIN-LATE-ANSWERS-AND-RETRY-V9-LEDGER-ROWS`, the same commit, sha256 `7db26328d4e2`, tree `52010442687e`, mine too. Records only. The whole stack is ledger exit 1 without it and 0 with it. Each joined row names both parts and keeps the box of the one that acts today.

## The double-click cure and landing file 02: the whole job passes

**Covers:** main `5e709c6d28ac`, landing 01 and 02, then `6b7eff81b5ac` and `2bece80ad579`, tree `03a6becf583d`. CI's `student-teacher-journeys/private-controls`, whole, four sizes: exit 0, 859 seconds. Landing file 02 is good as long as the cure lands before it or with it.

## The keyboard link is not printed: every check in (23 December 2026, 12:25 UTC)

**Covers:** `no-skip-link-on-paper` (`4c8cc7176ca5`), unchanged since I read it. Tree `342cf0de4f8f` on main `c9734b4b6bbe`, `ce805e5fb052` on main `5e709c6d28ac`, both from scratch.

**Verdict: TAKE once the owner says yes.** The question: "When a page is printed from the browser, may the words *Skip to main content* no longer be printed on it?"

**CI's large-text and accessibility jobs, on `c9734b4b6bbe`: all eight pass, every command exit 0.** This is where the first cut failed.

| Job | Seconds |
| --- | --- |
| `browser-accessibility-contrast-and-targets` | 1,427 |
| `browser-large-text` 1, 2, 3 | 363, 251, 653 |
| `browser-teacher-large-text` 1, 2, 3 | 860, 1,120, 923 |
| `browser-focus-not-obscured` | 998 |

**On `5e709c6d28ac`:** `tests/tools` 2,031 pass, 0 fail, 0 skipped; 17 of CI's plain checks exit 0, lint among them; switch ledger exit 0; its own test and the ledger test, 15 pass.

**Edited checks:** none. **Not run by me:** the full platform suite, the emulator suites, and the eight browser jobs again on `5e709c6d28ac`, which differs from the main they ran on in four files about a quotient of functions.

## The double-click cure, with my change in it (23 December 2026, 12:25 UTC)

**Covers:** `claude/lane-review-accessibility` at `acf2a5487`, on main `5e709c6d28ac`. Both trees are the lane's.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `QUESTION-TAKES-NO-EARLY-PRESS` | `6b7eff81b5ac` | `39996815c197` | **TAKE** once the owner says yes to its bytes |
| `TEST-QUESTION-TAKES-NO-EARLY-PRESS-AFTER-QUESTION` | `2bece80ad579` | `0084c7c9bbeb` | **CONFIRMED**, with it |

- The change is in as I wrote it, with a unit test and a check in journey P7 that taps Cancel every 300 ms and wants the question gone by the third tap. That check is new and strict enough: the old cut took four. Putting the old line back turns the unit test red.
- 254 related tests, 0 fail, 0 skipped; ledger exit 0 on each and on both together.
- Bytes on the first load, both together: 142 on sign-in, 147 on Student Home, 143 on Teacher Home. The owner's question is in the section on the smaller form.
- **Owed:** CI's whole private-controls job with landing 01 and 02 under both (tree `03a6becf583d`), running here now; the lane's suites and other browser jobs.

## Six records-only joins for the accessibility lane's stacks: TAKE (23 December 2026, 12:13 UTC)

**Covers:** `claude/lane-review-accessibility` at `dfc712a69`, `slice-patches/records-joins/`, on main `5e709c6d28ac`. I rebuilt each group from nothing, in the lane's order. Every tree is the lane's, and the switch ledger on the whole group is exit 0.

| Join | sha256 | Tree |
| --- | --- | --- |
| `PRESS-SAID+UNDO` | `a23f24a083c7` | `afbfd78df39f` |
| `PRESS-SAID+HELD-KEY+UNDO` | `f49d27329cc5` | `c543767399f0` |
| `TEKS-COURSE+PLACE` | `e9e177faca47` | `ee8707fbb1f0` |
| `TEKS-COURSE+WORDS` | `ed0631b047e1` | `bcae5f076ae6` |
| `TEKS-PLACE+WORDS` | `ce1d4781bc97` | `c0365e5ac602` |
| `TEKS-ALL-THREE` | `8a288c983ced` | `fd618287caae` |

All thirteen of the lane's patches with the two large joins last: tree `f129c6637145`, exit 0. That tree holds the double-click cure as cut now; it changes when my one change goes in.

- **Each join is one record file and nothing else.** Every other change keeps the words and the box of the patch it came from.
- **The lane's judgement is right.** Two discipline changes hold both words for the owner and the place-keeping fix. Box a is the stricter of the two.
- **Raise only:** several records say "Waits for the owner's yes". Where the owner has said yes, the integrator should have the lane say so before landing.
- A join is only for landing its group in one pull request.

## A question takes no early press, smaller form, and the Test questions (23 December 2026, 12:12 UTC)

**Covers:** `claude/lane-review-accessibility` at `73810074d`, on main `5e709c6d28ac`. Both trees are the lane's. The first form (`0361ca9c7f71`) is withdrawn, and my verdict and my private-controls run on it do not carry over.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `QUESTION-TAKES-NO-EARLY-PRESS` | `54c384f925ba` | `bc85a267132c` | **TAKE WITH CHANGES** (one, below), then once the owner says yes to its bytes |
| `TEST-QUESTION-TAKES-NO-EARLY-PRESS-AFTER-QUESTION`, on it | `5f10fca1b977` | `eb05ac185840` | **TAKE**, with the one above |

**The change, `src/ui/confirmPress.js`, the two handlers.** For the first half second a tap on a touch screen is not taken. That much is fine: nobody has read the question by then. But the next tap is not always taken either. When a tap is refused and the person taps again quickly, the browser counts the taps as one double tap, and those are refused too, at any time. I tapped Cancel at 390 by 844, beginning about a third of a second after the question was drawn:

| Time between taps | As cut | With the change |
| --- | --- | --- |
| 150 ms | 4 taps, 0.6 s | 3 taps, 0.4 s |
| 200 ms | 4 taps, 0.7 s | 2 taps, 0.3 s |
| 250 ms | 4 taps, 0.9 s | 2 taps, 0.3 s |
| 300 ms | 4 taps, 1.0 s | 2 taps, 0.4 s |
| 400 ms and slower | 2 taps | 2 taps |

Three dead taps in a row look broken. The count of presses should be asked of a mouse only; the half second already covers a double tap:

- add `let mouse = false;` beside `let begun = false;`
- `onPointerDownCapture: (event) => { mouse = event.pointerType === 'mouse'; begun = mouse || Date.now() - drawnAt > 500; }`
- in `onClickCapture`: `if ((mouse && event.detail > 1) || (event.detail && !begun)) event.stopPropagation();`
- and a unit test: after half a second, a touch tap the browser counts as the second is taken.

With it the lane's six unit tests pass, and P7 and P8 pass at both sizes (69 checks). It costs about 19 more bytes.

**Does a tap ever look swallowed to a slow reader?** No. Only taps in the first half second are refused; from then on the first tap is taken (tried at 0.61 and 1.5 seconds).

**Mouse and keyboard answer at once.** At 1366 by 768: a click 9 thousandths of a second after the question was drawn, taken; Enter at once, Cancel; Tab then Enter, yes.

**The lane's other questions**

- A click that counts one press and has no pointer is refused once and taken the second time: true by the unit test, and it goes red with that line out. Some assistive tools may press this way. I have none to try.
- A redraw does not reset the guard and a new question gets a new one: true by reading; tests go red both ways round.
- A held arrow key does not scroll these questions. Neither has anything to type in, so holding a key to type is not lost.

**The Test questions.** On main the question is drawn where the button was, so one double-click on "Reset Test session" resets a released Test with nothing moved. With main's screen put back, the new journey P8 is red; with the patch it passes.

**Question for the owner:** the cure for the double-click adds 114 bytes to sign-in, Student Home and Teacher Home; with the Test questions 123 to 128; with my change 142 to 147. May it land? I recommend yes.

**What I ran:** 253 related tests, 0 fail, 0 skipped; ledger exit 0 on each and on the two together; ten breaks of mine, all red; first load by content, names held still; P4, P7 and P8 at 1366 by 768 and 390 by 844 with landing files 01 and 02 under both, tree `2c1a9bc99474`: 113 checks pass, so file 02 is still cured on this check.

**Edited checks:** P7 waits half a second before its honest tap, on touch only; that follows from the rule and is not a loosening for a mouse. P8 and three calls in the made-up school's Test service are added.

**Owed:** the whole private-controls job on the final cut (mine), and the lane's suites, `tests/tools`, plain checks and other browser jobs.

## Records for stacked patches, and late-answer slice 3 re-cut (23 December 2026)

**The rule from the lanes lead, from now on:** for patches that land in one pull request, the switch ledger is run on the whole stack against main as well as on each patch.

**`LEDGER-EXIT-TICKET-PAIR-TOGETHER`: TAKE.** Branch `claude/lane-polish-fixes-assignments-library` at `5f9c38f68`, sha256 `645afa01a87c`, on main `c9734b4b6bbe` after `EXIT-TICKET-TIMING-ENDS` (`ec991bd71a07`) and `EXIT-TICKET-BACK-UNTIMED` (`6b1f5f8e345f`). Trees `efa091c98108`, `e35e0f26dc97`, `3115bc57a438`; the last is the lane's. It changes one record file and no code. Without it the ledger on the pair is exit 1 (2 changes with no record, 4 records gone); with it, exit 0. Its words name both changes. It is only for landing the two in one pull request.

**Every stack I have confirmed, whole, on main `5e709c6d28ac`:**

| Stack | Ledger on the whole |
| --- | --- |
| Solver support, thirteen, as they are | **exit 1** |
| The same with `ALTERNATIVE-ONE-PULL-REQUEST-LEDGER-RECORDS` | exit 0 |
| Discipline: press said, then undo keeps place | **exit 1**: needs joined records if both go in one pull request |
| Discipline: press said, then held key once | exit 0 |
| Add a reward, then reward suggestion | exit 0 |
| `EV-1` pair; with `EV-1C`; `CR-1` pair; all five | exit 0 each |
| The live room four | exit 0 |
| Landing 01 and 02; 02 with the double-click cure | exit 0 each |

**`LATE-TEST-ANSWERS-3-DEVICE-COPY`, re-cut: CONFIRMED.** Branch `claude/lane-review-student-chromebook-day` at `764244359`, sha256 `b16f67cff3ed`. Trees of slices 1 to 4 on `c9734b4b6bbe`: `9c50dfcdb07e`, `1bec825916c6`, `4acc4b87153a`, `da00458d157a`; on `5e709c6d28ac`: `e8da516745ba`, `84d20abfe11a`, `e3f0f70ce8a1`, `5136b261bdcd`. All are the lane's. Slices 1, 2 and 4 are the files I had confirmed.

- **What was wrong, and I had missed it:** three stand-ins that browser checks use in place of the exam service lacked a function the slice adds, so `secureResults.mjs` never loaded. I confirmed the slice without running that check. It passes now, 350.
- **What changed:** that function in the three stand-ins, and a new test. No line of `src/`.
- **The new test finds the stand-ins by search,** in the checks' own configurations, not by a list. It finds all four of today's. I took the function out of each of the three in turn: red each time, naming the file. Its limit: a future check that swaps the service in some other way than these configurations do is not seen (I tried one; it stays green).
- **What I ran on `5e709c6d28ac`,** with the held save patch on top: 2,125 related tests, 0 fail, 0 skipped; CI's `pass3-secure-screens` job, everything green except the known resize failure, whose journey then ran to its end by the way described to the lead.
- **Owed by the lane:** the full suite and CI's other browser jobs.

## Main moved to `5e709c6d28ac`: what still applies (23 December 2026, 11:40 UTC)

Main differs from `c9734b4b6bbe` in four files, all about the order of a quotient of functions. None of the patches below names that code. Each patch file is unchanged and applies clean from scratch; the verdicts stand. **Applied only:** I ran no test on this main yet.

| Patches, in order | Tree on `5e709c6d28ac` |
| --- | --- |
| Solver support, all thirteen | `37d522ab0396` |
| `EV-1`, `EV-1-VITE`, `EV-1C`, `CR-1`, `CR-1-VITE` | `abd20f6ad20c` |
| A question takes no early press | `5e45f877c48b` |
| Landing 01, 02, then the one above | `4cd6700c426e` |
| The keyboard link is not printed | `ce805e5fb052` |
| Failure notices | `c999fce77b5c` |
| Needs review words | `8de722d6d8bf` |
| Open grades names | `3e9e581c8ee5` |
| Discipline press said | `da2b042f86f5` |
| Live attendance keeps place | `fb9840802165` |
| Attendance history keeps place | `616eab410778` |
| Attendance first mark words | `93ecd85f9954` |
| Add a reward | `cf10dc52fa22` |
| Grades caught up | `36c1cbbe4e26` |
| Bell schedule save words | `ce90cd8e45dd` |
| The live room four | `55028b2e863a` |

The large-text jobs for the keyboard link finish on `c9734b4b6bbe` and will be labelled so.

## Private controls, whole, with the double-click cure: passes (23 December 2026, 11:35 UTC)

**Covers:** main `c9734b4b6bbe`, landing files 01 (`af16b8459680`) and 02 (`c3549cfc34b2`), then `QUESTION-TAKES-NO-EARLY-PRESS` (`0361ca9c7f71`). Tree `658757302953`.

CI's `student-teacher-journeys/private-controls` job, whole, at its four sizes: exit 0, 684 seconds. The same job was red with file 02 and without the cure.

**Landing file 02:** my NOT YET is lifted, as long as the cure lands before it or with it. Alone it is still red.

**The cure:** TAKE, once the owner says yes to its 339 bytes. The lane's own checks are still owed, as listed in the section below.

## A question takes no early press (23 December 2026, 11:23 UTC)

**Covers:** `slice-patches/QUESTION-TAKES-NO-EARLY-PRESS.patch` on `claude/lane-review-accessibility` at `da6325815`, sha256 `0361ca9c7f71`, on main `c9734b4b6bbe`. My tree from scratch is the lane's, `b7d323d97cc1`. With landing files 01 and 02 under it, tree `658757302953`.

**Verdict: TAKE, once the owner says yes to 339 bytes on every first page, and once the checks below marked owed are in.** It cures the fault in the section on the joined morning patches, and it is better than the two lines I tried there.

**Question for the owner:** today a double-click can answer yes to "Are you sure?" before anyone reads it. The cure adds 339 bytes to sign-in, Student Home and Teacher Home (compressed, names held still; sign-in goes from 135,257 to 135,596). May it land? My recommendation is yes. My own two-line version would be smaller but leaves one way in: a finger already down when the question is drawn.

**What I read**

- The guard is on the layer around the question, so the two buttons are as before. Nothing waits: a new press is answered at once.
- I looked for a way it could stick and refuse an honest answer. Each new mouse or finger press is judged afresh, and a press from a screen reader or a script is always taken. I found none.
- One cost, which the lane states: pressing the very same spot again within a double-click's time needs one more press.

**What I ran**

- The new journey, P7, at 1366 by 768 with a mouse and 390 by 844 as a phone, outside network blocked: 31 checks pass. With main's `Toast.jsx` put back it fails, 12 findings, among them "0 open, 1 sent" for a double-click, a double tap and a finger lifted over "yes".
- **With landing files 01 and 02:** the check that was red on them (P4) passes on the phone, with P7, 39 checks. So this patch must land before or with file 02, and then file 02's NOT YET is lifted, on this check.
- Unit test and related tests: 101 pass, 0 fail, 0 skipped. Eleven breaks of mine, all red. Switch ledger exit 0.

**Edited check:** `privateControlsJourneys.mjs` gains a journey. No existing line of it is changed or loosened.

**Owed:** the whole private-controls job at CI's four sizes (I have it running with 01 and 02 under it); from the lane, the full suite, `tests/tools`, plain checks, and CI's other browser jobs that open this component. **Not run by anyone:** a real touch screen, Safari, Firefox. School Chromebooks have no touch screen.

## EV-1, teachers' screens count lessons, fourth cut on the new main (23 December 2026, 11:06 UTC)

**Covers:** branch `claude/lane-coordinator-reports-design` at `c8447978e`, applied from scratch on main `c9734b4b6bbe`, in this order. Every tree is the lane's.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `EV-1` | `8bbb304d9b64` | `43674e8099e7` | **CONFIRMED, held off** |
| `EV-1-VITE` | `f2ef78c5a7f4` | `5b9d53f87e9b` | **CONFIRMED** |
| `EV-1C` | `1d096b288aa3` | `656cc6ba3554` | unchanged, carries over |
| `CR-1` | `3456ece18e76` | `1f57432b3ff8` | unchanged, carries over |
| `CR-1-VITE` | `b7112933531d` | `eaaedb573184` | unchanged, carries over |

**What changed since the third cut:** one new browser check with a server of its own, and words in one ledger note. No line of `src/` differs. `EV-1-VITE`'s own lines are the same.

**The new check does its job.** Exit 0 on this cut: Students, a student, Learning Profile, at 390, at 360, at 360 with 200% text, and at 1366 by 768 at both text sizes. My breaks:

| Break | New browser check |
| --- | --- |
| The cards no longer shrink | red, 3 |
| The table loses its scrolling box | red, 6 |
| The sentence saying what a level needs is taken out | red, 5 |
| The scrolling box taken out of the Tab order | **stays green** |

The last one is caught elsewhere: `lessonWorkScreens.test.mjs` goes red. So it holds nothing up. The browser check puts the focus on the box itself, so it does not show that Tab reaches it; pressing Tab to it would.

**What else I ran on this main:** 211 related tests, 0 fail, 0 skipped; the switch ledger on each of the five, exit 0; the build with the switches off after `EV-1-VITE`, and after all five, the same as main's byte for byte, 784 files.

**Not run:** the first load with the switch on, on this main (the lane reports +15 bytes on Student Home). **The lane's:** the full suite, `tests/tools`, plain checks, rules and emulators, CI's browser jobs, all now running there. **The integrator's:** no CI job runs the new check until a line is added to a workflow.

**Edited checks:** none that was on main.

The questions for the owner are the ones already on this page. Nothing changes for anyone until the switch is turned on.

## The joined morning patches: one red, from two patches together, and a fault already on main (23 December 2026, 10:59 UTC)

**Covers:** the landing files in order on main `2e9ff54b9`, then the two Action Center patches (`e4a1e109293b`, `7ce4c36f7a96`), tree `77113452cb65`; and landing file `02-GROUP-2-grades` (`c3549cfc34b2`) by itself on the new main `c9734b4b6bbe`.

**CI's browser jobs on that joined tree:** four of five pass. `student-teacher-journeys/private-controls` is **red**, exit 1, 852 checks pass and 4 fail. It is not one of the container's known results, and it is not chance: main alone passed twice and the joined tree failed twice, run alone.

**Verdict on landing file 02: NOT YET, on both mains.** CI would be red. The fault it uncovers is main's.

- **What the check does.** On a phone (390 wide), Grades, a class, a lesson, a student's details: it double-clicks "Grant +1 DOL attempt" and wants the question "are you sure" still open.
- **Which patches.** Going through the landing files one at a time, it goes red at file 02. Inside it, taking out the changes to `src/app/teacher/gradebookTabView.jsx`, or the changes to `src/components/teacher/AssignmentGradeOverrideControls.jsx`, turns it green. Each passes without the other, on the old main and the new; together they are red. So neither patch's own run could show it.
- **Why.** The two together move the page, so the button sits where the question's Cancel button is drawn. The second press of the double-click lands on Cancel.

**The fault on main, worse than the red.** `src/ui/Toast.jsx` ignores a double-click's second press on the space around the question (line 28, half a second), but not on the question's two buttons. On main `c9734b4b6bbe` alone, with the page scrolled so the button is under the question's second button, one double-click **answers yes**: the extra attempt was granted, one request sent, and nobody could have read the question. I saw it at 390 by 844 and at 1366 by 768 with a mouse. Every question this component asks has the same two buttons.

**The change I tried, for a lane to cut** (`src/ui/Toast.jsx`, the two buttons, lines 179 and 186):

- `onClick={(event) => { if (event.detail < 2) closeConfirm(false); }}`
- `onClick={(event) => { if (event.detail < 2) closeConfirm(true); }}`

`event.detail` counts the presses of one double-click; a key press gives 0, so the keyboard is not touched. With it, on the new main with file 02: the red check passes in both modes (22 checks), and my three positions (Cancel, yes at 390, yes at 1366) all leave the question open with nothing sent. Not tried: a real touch screen, the whole suite, the first-load bytes. It needs its own test that puts the button under each of the two answers.

**The rest of the joined tree:** `tests/tools` pass and the plain checks exit 0, except the switch ledger on my own hand-joined records, which is not the patches'.

**Landing files on the new main.** 01, 02, 04 to 08, phone rows (`c74ca738`), bell schedule (`8c5e8caa`) and still checking (`e4a1e109`) apply clean. **03 does not** (`workspaceAssignmentActions.js.json` is already on main), and Action Center words (`7ce4c36f`) does not after still checking (its ledger record). Both need a new cut.

## Teacher data, batch six: the held verdicts, now with CI's checks (23 December 2026, 10:59 UTC)

**Covers:** the same patch files as below, each unchanged and applying clean on the new main `c9734b4b6bbe`, from scratch.

| Patch | sha256 | Tree on `c9734b4b6bbe` | Verdict |
| --- | --- | --- | --- |
| `FAILURE-NOTICES-NOT-READ` | `092fae713174` | `64c52ddea6ea` | **TAKE once the owner says yes** |
| `GRADE-EXPORT-NEEDS-REVIEW-WORDS` | `04d7f9cd05b4` | `c5b38ca215a3` | **TAKE once the owner says yes** |
| `GRADE-EXPORT-OPEN-GRADES-NAMES` | `5b5abcc081f2` | `9ec9184bfde5` | **TAKE** |
| `ACTION-CENTER-STILL-CHECKING-AFTER-GROUP-4` | `e4a1e109293b` | in landing order, without 03 | **CONFIRMED**, lands after 04 |
| `ACTION-CENTER-WORDS-AFTER-GROUP-4` | `7ce4c36f7a96` | does not apply after the one above | needs its ledger record cut again |

- **On the new main:** 16, 27 and 238 related tests pass, 0 fail, 0 skipped; switch ledger exit 0 on each.
- **CI's browser jobs, on the old main, six patches joined** (tree `1bfb08adf24c`): 10 of 11 pass. The red one is the family emails page, exit 9, the described container result.
- **`tests/tools`** 2,029 pass, and the 17 plain checks exit 0, on the same tree.
- **Not run by me:** CI's browser jobs again on the new main, and the emulator suites.
- **Carried to the new main as files only** (clean, not read again): press said `ecbadc8551df`, held key after it `3a3659430cc7`, undo keeps place after it `3562f276e7e6`, live attendance `518c67e2eb6c`, attendance history `db28af841bf2`, first mark words `7a185649d9a2`, add a reward `927a4bb23d45`, reward suggestion after it `ebeecc08e41e`, grades caught up `e2bd8c0cb07c`.

## Solver support, all thirteen on the new main (23 December 2026, 11:00 UTC)

**Covers:** `slice-patches/restack-c9734b4b/` at `18b78410d`, thirteen patches in the order of its `ROWS.txt`, applied from scratch on main `c9734b4b6bbe`. Every tree is the lane's. Last tree `b6c587fe7728`; the alternative ledger records, `b56a909927cc`.

**Verdict: CONFIRMED,** as a difference from the cut I took.

| Changed file | sha256 | Tree |
| --- | --- | --- |
| 3A record | `ecd86ebd335e` | `fbcb2f9744f7` |
| 3B caller | `0130b70d5432` | `107358a75e64` |
| 4 preflight setting | `5b6724653000` | `6dd08c14ab94` |
| 5C button | `12383d9308d6` | `d8998c3a0181` |
| 5D student lesson | `7d3e0a6a2f4d` | `18deaead8478` |

The other eight and the alternative are the same bytes as before. In the five, my line by line comparison finds changes in ledger records only: no code, no test.

**The meaning question: work the server now holds for a teacher (#939).** Held work returns before the solver mark is made. I sent five kinds of held work through the builder (a step where none is offered, an old plain answer to a graph, a modeling lab with no evaluation, a calculator technique while off, an answer with nothing in it), each with no flag, a good flag with the switch on, one with it off, and a broken flag. All four gave the same thing every time: held, and the reason, nothing else. The caller then writes nothing to the student's record, and the device keeps the work.

- **So a held submission leaves no "flag ignored" log line, and that is right:** nothing was marked, so nothing was ignored. If the device sends the work again and it can be marked, the flag is judged then, by the same rules.
- Answered work beside it still behaves: flag kept with everything on, dropped with a reason when the switch is off or the flag is broken.
- The lane may add one test for held work with a flag. It is not a condition.

**What I ran:** 804 related tests, 0 fail; the switch ledger on each of the thirteen against the one before, and on the alternative over all, exit 0 each time.

**Edited checks:** none new since the cut I read; 5B's is as strict as main's.

**Not run by me on this main:** the full suite, `tests/tools`, the plain checks, CI's browser jobs, first load, and the byte check with the switch off. They remain the lane's.

## `live-room-counts-answers`, one line of its note: CONFIRMED, once the owner says yes (23 December 2026)

**Covers:** branch `claude/lane-review-teacher-first-hour` at `4359eac60`: sha256 `2c532d826727` (was `1b46c1f8bf5a`), tree of the four live-room patches on main `c9734b4b6bbe` `5ceb978131d1`, the lane's, rebuilt from scratch. One line of the note differs: the four land at once, in order. No code, test or record changed. The switch ledger exits 0 for the four together. It still waits for the lane's full suite and CI's browser jobs; the lane reports `tests/tools` and the plain checks at 0.
## Assignments and Library, six; the live room's count again; EV-1's third cut (23 December 2026, main `c9734b4b6bbe`)

### Assignments and Library

**Covers:** branch `claude/lane-polish-fixes-assignments-library`, folder `slice-patches/assignments-library/`, each on main `c9734b4b6bbe`. I rebuilt every tree from scratch, and all six are the lane's.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `HELD-LIBRARY-OPENS-ITS-LESSON` | `9b1d4eb99148` | `978200b01e06` | **TAKE once the owner says yes**; held |
| `EXIT-TICKET-TIMING-ENDS` (was `864c9a38683a`) | `ec991bd71a07` | `efa091c98108` | **CONFIRMED** |
| `EXIT-TICKET-BACK-UNTIMED` (was `2d3fe252e63e`) | `6b1f5f8e345f` | `e35e0f26dc97` | **CONFIRMED** |
| `REVIEW-ASKS-FIRST` (was `2fc0674915e5`) | `82de1151c609` | `76e8280ab665` | no line differs |
| `REVIEW-TITLE-ONCE` (was `e367349e2095`) | `a7e0900e8d42` | `6f874aee36da` | no line differs |
| `ASSIGNMENT-MENU-FITS` (was `c6cbdd515e64`) | `8303e9a1fd55` | `4c878ea55ced` | four lines differ, a journey's letter, L to M |

**The last three were read by another audit.** I say only that the new files are the old ones; that audit's verdicts are its own. **All six wait** for `tests/platform`, `tests/tools`, the plain checks and CI's browser jobs on this main, which the lane has queued.

**Question for the owner:** "When a teacher presses a lesson's title in the Library, may Assignments open on that lesson, and say *Opened from Library · not given to this class* when the chosen class does not have it?"

**The two cases the lane had not driven, both right** (made-up school, 1366 by 768, blocked and logged):

- **A class chosen, the lesson opened, Assign pressed, then Cancel:** the lesson is shown once throughout, beside the class's own, with the sentence above it. After Cancel its card has the keyboard again. The same for two Library copies and for a lesson of another class.
- **An old search left in Assignments:** it is cleared, and the lesson has the keyboard. Main shows an empty list.
- One small thing: after "Clear filter" the keyboard's place is lost, because the button goes. I did not check main for this.

**The edited expectation**, `teacherScreensAccessibility.test.mjs`: main's copy is red in that one test, and the new one is as strict, with the lesson's id added. Red when the title, or the row, does not name the lesson.

**What I ran on it:** 128 related tests, 0 fail; six breaks, all red; first load by content 0 bytes on every page. Switch ledger: exit 0 on each of the six.

### `live-room-counts-answers`, cut again: CONFIRMED, once the owner says yes

`1b46c1f8bf5a` (was `4a231824eb27`), at `0630abf64`; tree of the four `8c124eb8b8f5`, the lane's. My change is in, word for word, with a test that is red with the old reason. **The ledger exits 0 for the four together, but 1 for this patch over the three beneath it** (three changes with no box, one record gone). So land the four at once, or cut its records again. In the section below I wrote that the lane had not named an edit in `grades-caught-up`; it is named in the patch's own note, and only the message left it out.

### `EV-1`, third cut: CONFIRMED, off

`fefc762d6abd` (was `a090a58c1e0d`), at `ac1589527`; tree on `e9327740c` `21349ab4a8fc`, and all five on `2e9ff54b9927` `01ed715d54c4`, both the lane's. The other four files are the same bytes.

- Behind the switch, "19 of 12 usable pieces of evidence" becomes a sentence that says what is counted and what is missing, and the learning profile is made to fit a phone. **The words are the owner's.** Switched off, the build is main's byte for byte, 784 files.
- Its tests: 18 pass, 0 fail; four breaks, all red; ledger exit 0. The list of files that may ask the switch gains one file, named, and still refuses every other.
- **It does not apply on the new main `c9734b4b6bbe`:** `EV-1` clashes in one planning document and `EV-1-VITE` in `vite.config.js`. `CR-1` and its `-VITE` part apply by themselves.
- **Not run by me:** the page on a phone with the switch on, which the lane says was red before this cut; the full suite, rules, emulators and CI's browser checks, which the lane still owes.
## New-teacher lane: the edited Grades check, the live room, the bell schedule (23 December 2026)

**Covers:** branch `claude/lane-review-teacher-first-hour` at `edbf1b800`. Read and run on main `2e9ff54b9927`, the five in the lane's order. All six also apply clean on the new main `c9734b4b6bbe`; the last column is my tree there.

| Patch | sha256 | Tree on `2e9ff54b9` | On `c9734b4b6` | Verdict |
| --- | --- | --- | --- | --- |
| `grades-caught-up` (was `370ca6153741`) | `6882617213ae` | `6fa8cc1ab264` | `e2bd8c0cb07c` | **CONFIRMED**, once the owner says yes |
| 1 `live-room-off-the-students-download` | `301818f81c9c` | `a3dc0d38c363` | `6c1191ebbd6f` | **TAKE** |
| 2 `live-room-not-in-a-lesson` | `570a50e6ed01` | `7aeabd8ad2a0` | `380a660f38cf` | **TAKE once the owner says yes**, with 3 |
| 3 `live-room-label` | `6049b94d1c76` | `0723bf9c738d` | `c4c8eb22cd35` | **TAKE once the owner says yes**, with 2 |
| 4 `live-room-counts-answers` | `4a231824eb27` | `6d783e251c8a` | `6f35db5944c8` | **TAKE WITH ONE CHANGE**, then once the owner says yes |
| 5 `bell-schedule-save-words` | `908cc0bfa406` | `56caa589ddd4` | `668a2af20dad` | **TAKE once the owner says yes** |

**All six still wait for** the lane's list of CI browser checks, and for `tests/tools` and CI's plain checks, which the lane does not name.

**Questions for the owner**

1. Live room: may a student who is in no lesson read "Not in a lesson now" where it says "Not started"?
2. Live room: may a wrong answer with tries left count as answered? A student with three wrong answers then reads "3 of 6 answered, 0% correct" and needs a look, where today it says "0 of 6 answered". The class average can fall, and a half-right answer counts as not right, as it does today once the question is over.
3. Bell schedule: may saving say when a period has times but "Meets" is ticked on neither day, and say when the save failed?
4. Grades: the sentence already put to the owner, "Nothing to make up right now. You still have open work in Assignments."

### 4, `live-room-counts-answers`: the change

**The support screen gives a reason that is not true.** When the whole room has everything wrong, Watch Practice lists students with "accuracy well below class", beside a class average of 0%. I saw it on the made-up school's Home: four students. The patch adds this case ("nothing right yet") and changed the words in the coaching line, but not here. The reason is also saved in the record if the teacher acts on it.

- `src/platform/teacher/studentSupportSignals.js`, line 211: `reasons.push('accuracy well below class')` becomes `reasons.push(row.counts?.correct === 0 ? 'nothing right yet' : 'accuracy well below class')`.
- Tried: the three nearest test files still pass, 56. It needs a test of its own. The words are for the owner, with question 2.
- The note should also say that Watch Practice lists more students than before.

**What I tried to break, and could not**

- **No one is flagged more easily for an integrity look.** 727,106 made-up live rows, main against the patch, 33,904 of them flagged on main: not one differs, in the flag, its reasons or its numbers. Two breaks of that rule are red.
- **No grade is read or changed.** The two numbers are read by the live tiles, the new view's Home, the flags and the support screens. None of them writes a grade.
- **No existing record is changed.** Only new support records carry the new count, as the lane says.
- **The edited expectation**, `livePresence.test.mjs` line 20: `answered` 3 to 4 and `accuracy` 67 to 50, with the old two numbers held under new names. The copy before this patch is red in that one test only. As strict as before.

### The others

- **1 is a move, word for word.** I compared the lines removed and added: only imports, two `export` words and one comment differ. The lane's own proof passes. It takes 1,491 bytes off student home.
- **2 and 3:** on the made-up Home every "Not started" is gone and nothing else moved. Walkthrough and the new view still say "not started", as the notes say.
- **5: what is stored is the same.** 3,000 made-up schedules saved by main and by the patch: the same document written, the same value kept. My schedules did not reach the case where a changed date is stamped with the server's clock; `abDayLateDesignation.test.mjs` holds that, and went red when I broke it. A failed save was thrown away without a word on main; nothing in the screen depended on it.
- **`grades-caught-up`:** the app's code is what I read before. **The edited check, `studentGradesRaise.mjs`, is stricter:** it holds two whole sentences where it looked for two words. New copy: green on the patched app, red on main's. Main's copy on the patched app: red at that one place, at both sizes. My three faults, always the new sentence, the two swapped, half a sentence dropped: all red. The patch also edits `studentGradeCenterActions.test.mjs` line 247, which the lane did not name. It still pins the whole expression.

**What I ran:** 749 and 450 related tests on `2e9ff54b9`, and the 400 nearest the five on `c9734b4b6`, 0 fail; switch ledger exit 0 on each; nine breaks in the five, seven red in their own tests, and the two on what the bell schedule writes red in others; first load by content, each over the one before (sign-in, student home, teacher home): 1 -1, -1,491, -18; 2 0, 0, +31; 3 0, 0, +2; 4 0, 0, +52; 5 0, 0, +73; a browser at 1366 by 768, blocked and logged. **Not run by me:** the full suite, `tests/tools`, the plain checks, the emulator suites, CI's other browser jobs, and the bell schedule's two new messages on screen.
## Look-back at edited checks, part three: the content patches (23 December 2026)

The lead asked for the earlier copies to be run against the patched lessons too. Each patch was applied in its order on the main it was read on (`870b3d781`; the last two on `32a5b9bb4`). Each test was run in both copies, with the fixtures it reads. **Every edited copy is green. Every red in an earlier copy is at a change the patch was asked to make.**

| Patch | sha256 | Tests red in the earlier copies |
| --- | --- | ---: |
| 1-LESSON-MARKING | `5631867f97b1` | 10 |
| 1-PATH-MARKING | `6be120570aec` | 8 |
| 1B-GRAPH-ESTIMATES | `98900d42b918` | 2 |
| 2-COURSE | `70b131577ec0` | 6 |
| 3-WORDING | `fcf3825ec402` | 47 |
| 4-EXPLANATIONS | `7080f2d4ed80` | 14 |
| 5-TAGS | `8adae35af667` | 5 |
| 2-EXAM | `55da3012f078` | 4 |
| 3-TO-5-EXAM | `3fdced84e4c9` | 9 |
| HINTS 1 to 6 | `00d4858859ae`, `08c66bc24026`, `bf83e5865e2a`, `234b86aaeca4`, `b86b23788f20`, `9a4c09dbaa7b` | 4, 9, 10, 8, 1, 1 |
| SYSTEMS-3X3-LESSON | `968f4b89dca5` | 5 |
| LESSON-FILES-NO-DISTRICT-NAME | `33f5b29051bc` | 0 |

- **How I judged it.** Most of these tests hold content to the letter, so any asked change turns them red. For 2-COURSE, 3, 4, 5 and most of the exam patches I read what the failing tests of behaviour said, and the edits that answer them. For the rest I went by the test's name and the edit. A test stops at its first difference, so a red does not list every one.
- **One red is a fault already owed:** in 2-COURSE, `4x+4y=20` is now refused beside "(it equals 20)". That is the label I asked to have changed.
- **Three places a little looser, each with its reason beside it, none a reason to hold:** in 3-WORDING, one question's worked solution may now also state a 0, for a term the model does not have; in 3-TO-5-EXAM, one ACT question's new hint and feedback are no longer held to main's; in 1-LESSON-MARKING, 40 versions where 50 were asked.
- Trees: 1 to 5, the two exam patches and the last two are those on this page. The hint patches I put on top of the exam patches, so their trees are not the ones listed below.

**And from part two:** the edit in `workViewOpenerCover` is now broken by itself. With a word put under the button in the Transformations Lab, it is red there.
## `no-skip-link-on-paper`, cut again: read right, checks owed (23 December 2026)

**Covers:** branch `claude/lane-polish-top-twenty` at `57209efb5`, on main `2e9ff54b9927`: sha256 `4c8cc7176ca5`, tree `f066a1492358`, the lane's, rebuilt from scratch.

**Verdict: read right. TAKE once the owner says yes and CI's large-text check has passed in full.** I am running that check now, student and teacher, all of it, with the three other CI jobs' commands of the same driver. The first cut passed every other reading and failed there, so I do not give a TAKE before it.

**The owner's question:** "When a page is printed from the browser, may the words *Skip to main content* no longer be printed on it?"

- **The screen is main's.** 132 pairs of pictures, main's rule against the patch's in the same page: a laptop (1366 by 768) and a phone (390 by 844), top of the page and scrolled; no focus, focus put on the link, and Shift+Tab to it. Teacher Home, Grades, Action Center and Students; student Home, Assignments, Grades and My Math Path; the new teacher view's Home. In every pair the page had scrolled as far and the link stood in the same place. 118 pairs are the same to the pixel. The other 14 differ away from the link. I took a second set of those screens with each rule pictured twice, and wherever a pair differed there, two pictures under one rule differed as well.
- **On paper** (the browser's own print, Letter, read back as text): main prints the words on Grades, Action Center, student Home and student Assignments; the patch on none of the pages.
- **One case stays as on main:** printed while the link itself has the keyboard, the words come out on every sheet, or every sheet but one. Hiding the link by a print rule would cure that too, but adds 10 bytes to student home and teacher home; this patch adds none. I agree with the lane's choice.
- **Tests:** its test and two that name the link, 18 pass, 0 fail. The test is red with the old rule back, and red with the link moved off the side. Switch ledger: exit 0. First load by content: 0 bytes, on every page.

**Edited checks:** none. **Not run by me yet:** `tests/tools` and CI's plain checks (queued). **Not run by me at all:** the full platform suite, which the lane owes on this cut, and the emulator suites.
## Solver 5B, cut again: CONFIRMED (23 December 2026)

**Covers:** branch `claude/lane-solver-anywhere-design` at `08970da2c`, folder `slice-patches/restack-2e9ff54b/`, on main `2e9ff54b9927`. I rebuilt the whole stack, all thirteen and the alternative records patch. Every tree from 4 on is the lane's; I applied 1B earlier than it does, so 1B to 3B have other trees and 4 meets it again.

| Patch | sha256 | Tree after it | Verdict |
| --- | --- | --- | --- |
| `SOLVER-SUPPORT-5B-PANEL` (was `9299ae39dcb7`) | `aef291118440` | `b4cc6100ad91` | **CONFIRMED**, off |

**The weaker check of the look-back is cured.** The only difference is the two lines I asked for. I planted four imports: without `.js` for each file, in backquotes through a module list, and by a path that starts with `@`. Each turned one test red.

**`SOLVER-SUPPORT-5F` `a479e78c0548` (TAKE), `3A` `58af43b41db1` and the alternative records `42b99a0fe74f` (both CONFIRMED) are the same files as when I read them**, and those verdicts stand. New trees: 5F `503a1bc44017`, alternative `e8ffbfff03fa`.

**The two edits that change behaviour, broken by themselves:**

- **5B, `2f(x)`.** It was a product, so the solver opened on f times x; now it is refused as function notation. With the old rule put back, the test is red. Only a single letter or number in the brackets is refused: `S = 2h(l + w)` still opens, and so do `S = 2(h)(w)` and `y = 2m(x)`. **What it costs:** `S = 2h(w)`, meant as a product, is refused too, as `S = h(w)` already was. The student is told to write `h*w`.
- **5F, `questionRecord`.** The panel may now hold the word once, for its own equation. Red when more than the equation is handed over, when a number of tries is handed over, and when the word stands a second time. In the look-back it was also red when the student's record was handed over.

**What I ran:** the 250 tests that name the solver or its board, 0 fail; the switch ledger, exit 0 after 5F and after the alternative patch. **Not run by me:** the full suite, the emulator suites, a browser and the build on this cut. The product code of all thirteen is what it was.
## Look-back at edited checks, part two: finished (23 December 2026)

**The solver 5B edit in part one is still the only weaker one.** Everything part one left owed is done.

**Browser checks**, 1366 by 768 where a size is named, outside network blocked. "Earlier copy" is the check as it stood before the patch.

| Patch | Edited check | Earlier copy on the patched app | The edited one, with a fault planted |
| --- | --- | --- | --- |
| `ACTION-CENTER-EMPTY-WORDS` `2e02a29506c3` | `actionCenterReopenJourneys` | green | Red when the empty sentence always shows. **The earlier copy stays green**, so the edit is needed |
| `math-tools-opens-on-its-list` `b3b610b65dee` | `accessibilityTeacherScreens`, the Math Tools screen | green | Red for a picture with no words in the folded part. **The earlier copy stays green**: it never opens a tool |
| the same | `workViewOpenerCover`, the Lab | 1 red: no Work View button to read, as the Lab opens on its list | not planted; the edited one reads one Work View button more than the earlier |
| Save retry version 8, after late answers | `secureLateAnswer` | 1 red, the finished screen's sentence | Red when the student is not told at the end |

One fault I planted first in the Action Center, the empty sentence showing while grade exports are still checked, passed both copies of the browser check. `actionCenterSpeed` catches it.

**Platform tests broken by themselves, all red:**

- `LATE-TEST-ANSWERS-1`: the new function outside the wrapper; its switch not asked; asked before the role; the function not listed.
- `DEACT-2`: the sign-out at a refused start dropped.
- `path-coverage-words`: a table that no longer scrolls. I did not break its other edit, which only follows a new heading.
- Solver 5C and 5D: the setting handed on unread; the off form changed. Solver 5F `a479e78c0548`: the student's own record handed to the board. The copy before 5F is red in that one test only.
- `ACTION-CENTER-EMPTY-WORDS`, `PASTED-QUESTION`, `TEST-TIME-WARNING-WORDS`, `TEST-QUESTION-KEEPS-READABLE-WIDTH`: six breaks.

**Content patches: read, not broken.** I compared the kinds of assertion each edited test holds before and after, by script, and read the ones where any kind became fewer or looser. All are as strict or stricter; several now mark by the nearest tenth or hundredth where they allowed one step either way. One count goes down: `algebra2HonorsRadicalsKeys` asks for at least 40 versions of a question where it asked for 50, because some lengths are no longer drawn; the reason stands beside it. I did not run the earlier copies of these against the patched lessons.
## Look-back at edited checks, part one: app patches (23 December 2026)

The lane rules now ask that every edit to an existing check be read and broken by itself. This looks back at patches I passed earlier. **One edit is weaker than what it replaced.**

**Weaker: `SOLVER-SUPPORT-5B-PANEL` (`9299ae39dcb7`).** I had confirmed it as a re-cut only and had not read it in full.

- **Which checks:** `tests/platform/solverSupportPolicy.test.mjs` line 254, and `tests/platform/solverSupportSetupCheck.test.mjs` line 274. They came with solver slices 1 and 2, not from main. Each lists every file that reaches the solver's rules before the student presses its button.
- **Before:** any mention of the file's name counted. **After:** only an import in plain quotes that ends in `.js`.
- **What gets through:** `import '../policies/solverSupportPolicy';`, the same for `setupCheck`, and an import in backquotes. 685 imports in `src/` leave the ending off. With the first one planted, every test that names the solver stays green (248).
- **The change:** in both lines, `['"][^'"]*` becomes ``['"`][^'"`]*``, the closing `['"]` becomes ``['"`]``, and `\.js` before it becomes `(?:\.js)?`. Tried: green on the clean tree, red on all three and on the `.js` form.
- No fault has got through: the lists are right today.

**As strict as before, or stricter.** For each: main's own copy run against the patched app, and red only in the tests about the change that was asked for.

| Patch | Edited check | Main's own copy |
| --- | --- | --- |
| `ACTION-CENTER-EMPTY-WORDS` `2e02a29506c3` | `actionCenterSpeed` | 1 red, the sentence |
| `ANSWER-BOX-EMPTY-UNDER-EXAMPLE` `64127eca9395` | `answerPlaceholderFits`, `inequalityExample`, `algebra1Module3InequalityLessons` | 3, 1 and 4 red, all on what the empty box shows |
| `PASTED-QUESTION-KEEPS-ITS-SECTION` `cc5b33397b99` | `reducedMotionSites` | 1 red, the count |
| `TEST-TIME-WARNING-WORDS` `9e09b7f05197` | `timeLeftAlerts` | 1 red; the new one asks for the whole sentence |
| `LATE-TEST-ANSWERS-1-CALLABLE` `3728e49e06d1` | `districtFeatureGate`, `districtRequestCoverage`, `districtServerFeatures` | 1 red in each, the new function and switch |
| `TEST-QUESTION-KEEPS-READABLE-WIDTH` `82723d9050e9` | `examToolLayout` | does not load, because a name it imports is gone; with that name taken out, 2 red, on the width and the text size |
| `DEACT-2` `da8e2823ba78` | `studentDeactivationTruth` | 1 red, the second sign-out |
| `path-coverage-words` `8be2387f0bda` | `pathReleaseV2AdminWiring`, `teacherScreensAccessibility` | 1 red in each, the words |
| Solver 5C and 5D `53b2e6b323a2`, `78cde004d7cf` | `assignmentCalculatorSetting`, `graphingCalculatorPromptPreflight` | 1 red in each, the setting handed on |
| Save retry version 8 | `serialDraftSaves` | 1 red, the save call; its breaks are in the section below |

- **Broken by itself:** the answer box. With the example put back in the box, `answerPlaceholderFits` and `inequalityExample` go red. `algebra1Module3InequalityLessons` does not: it now accepts the example in the box or above it. The other two hold that, so nothing gets through.
- For the other rows I read the edit and ran both copies, but have not yet broken each edited check by itself.

**Still to do:** those breaks; the edited browser checks (`actionCenterReopenJourneys`, `accessibilityTeacherScreens`, `workViewOpenerCover`, `secureLateAnswer`); solver 5F; and the content patches, whose tests hold the wording of lessons.
## Accessibility review: the keyboard's place, four patches; and the save retry, version 8 (23 December 2026)

### Accessibility review

**Covers:** branch `claude/lane-review-accessibility` at `b27c28732`, on main `2e9ff54b9927`. I rebuilt every tree from scratch, and all four are the lane's.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `DISCIPLINE-UNDO-KEEPS-PLACE-AFTER-PRESS-SAID` (was `8695885e8083`) | `42dd2d8aa7e7` | `5560c5b93981` | **CONFIRMED** |
| `REWARD-SUGGESTION-KEEPS-PLACE-AFTER-ADD-A-REWARD` (was `9101dacf0098`) | `f1b4933aff41` | `1b964c05a370` | **CONFIRMED** |
| `LIVE-ATTENDANCE-KEEPS-PLACE` | `db2e908eb597` | `17b404b823d1` | **TAKE** |
| `ATTENDANCE-HISTORY-KEEPS-PLACE` | `49d48fb20a98` | `7a03020d4f86` | **TAKE** |

**All four wait for the lane's list of CI browser checks and its full suite.** Both are still owed.

- **The two re-cuts** hold my change and a test for mouse and for key, and nothing else. The lane did not measure the page again, so I did. By mouse, Undo in a long list moves it from 924 to 885, as on main, and adding a suggestion leaves it at 2573. By key, focus goes where it should.
- **The two attendance patches.** On main the button just pressed loses the keyboard while the mark saves; with the patch it keeps it.
- **What is recorded is main's.** On both screens, main beside patch: one press of Enter, one mark; Enter held down past the save, one; a double click, one; three students in quick succession, three, with no button left busy.
- One small thing in the lane's account: in Chromium, Tab still went on from the right place on main. What is lost is focus itself, which a screen reader follows.
- On Attendance History, a button no longer turns grey while its mark saves. It lasts as long as the save. Live Classroom's still fade.
- Tests, with the related ones: 86, 215, 1,247 and 1,247 pass; 0 fail. My eight breaks all went red. Switch ledger: exit 0 on each. First load by content: 0 bytes on every page, for each.
- In a browser at 1366 by 768, outside network blocked and logged, made-up school. Reached from the side menu: Discipline Tracker; Classes, a class, its reward list; Home, Attendance; Attendance History.
- **Not run by me:** the full suite, the emulator suites, CI's browser checks on these four, and a real screen reader.

### Save retry, version 8 (held)

**Covers:** branch `claude/lane-review-student-chromebook-day` at `2331ccb8f`, on main `e9327740c`; the second pair after the late-answer patches 1 to 4. All four trees are the lane's.

| Form | sha256 | Tree |
| --- | --- | --- |
| Alone | `c002b92d5499` | `bbcd5679cd91` |
| Alone, only after the yes | `f5678d2be2d9` | `09d1d28b81ba` |
| After late answers | `ed5f2336ec23` | `22b09b5de6a6` |
| After late answers, only after the yes | `5c9c974c4c64` | `5b31fddeadf6` |

**Read right; checks owed. Not a TAKE yet.** Still owed: the lane's full suites and drives on this version, and CI's browser job for the secure Test. The patch stays held. The server keeps a device's verdict.

- 321 and 330 tests that name the changed code pass on the two forms for after the yes; 0 fail; switch ledger exit 0 on both.
- The lane's browser test passes, 53 of 53 on each form, and the late-answer one 19 of 19. I ran these on version 7, whose product files are the same as version 8's.
- First load by content: 0 bytes, measured on version 6. I have not measured version 8.
- For the owner, when it comes off hold: the sentences a student reads.
## Accessibility review: the conduct press cut again, and three that follow (23 December 2026)

**Every verdict here waits for one thing more: CI's browser checks.** The lane rules now ask for them before a patch is taken. The lane is running them on all nine of its patches together, and its full suite on the re-cut set is owed too. The same holds for my verdicts lower down this page of the same morning: the five of teacher data batch six, `ATTENDANCE-FIRST-MARK-WORDS` and `ADD-A-REWARD-NOT-IN-ERROR`. I am running the jobs that reach those screens myself, and will write the results here.

**Covers:** branch `claude/lane-review-accessibility` at `47c12e98a`, on main `2e9ff54b9927`. I rebuilt every tree from scratch, and all four are the lane's.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `DISCIPLINE-PRESS-SAID` (was `14b3dc5bad07`) | `69048cd17055` | `c5a0e7e55b31` | **CONFIRMED**, once the owner says yes |
| `DISCIPLINE-HELD-KEY-ONCE-AFTER-PRESS-SAID` | `119397925e58` | `17ae434cf148` | **TAKE once the owner says yes** |
| `DISCIPLINE-UNDO-KEEPS-PLACE-AFTER-PRESS-SAID` | `8695885e8083` | `e1677f217fe0` | **TAKE WITH ONE CHANGE** |
| `REWARD-SUGGESTION-KEEPS-PLACE-AFTER-ADD-A-REWARD` | `9101dacf0098` | `1587f59f0f74` | **TAKE WITH ONE CHANGE** |

**Question for the owner, on the held key:** "Today, holding Enter down on a violation button records one violation for every repeat of the key. Should one held press count once?" The first question, on what is said after a press, stands as written below.

### `DISCIPLINE-PRESS-SAID`

- **The lane was right to differ from me.** The line I gave cures the lost mouse press at 1366 and 1024, the two widths I tried; the lane shows it does not at 390. Undo now lies beside the buttons, or above them on a phone, and moves nothing. I pressed all four buttons with the mouse while Undo had the keyboard, at 1366, 800 and 390 wide: each press was recorded. Undo covers no name, button or link at any of the three.
- The other two changes are in. The new test goes red with another student's violations counted, and with another class's. The count is held by a new scene in `teacherScreensA11ySweep.mjs`, which CI runs. I did not run that scene.

### `DISCIPLINE-HELD-KEY-ONCE`

- Enter held for six key events recorded one tardy. Two presses after it recorded two more. Space held recorded one, and a mouse press one. My two breaks went red.

### `DISCIPLINE-UNDO-KEEPS-PLACE`: the change

- **The page jumps for a teacher using the mouse.** With a student's buttons scrolled off the top, pressing Undo in the list with the mouse moved the page from 924 to 211. On main it hardly moves (924 to 885, as the line goes).
- `src/components/teacher/DisciplineTracker.jsx`: `keepPlaceInRow` takes a second argument, `byMouse`, and ends `place.focus({ preventScroll: byMouse });`; the button calls `keepPlaceInRow(event.currentTarget, event.detail > 0)`. A press by key has `detail` 0.
- Tried: by mouse the page then does as main's. By key, focus still goes to the student's group. The tracker's 85 tests pass. It needs a line in its test for each of the two.
- My two breaks of the patch went red.

### `REWARD-SUGGESTION-KEEPS-PLACE`: the change

- **The same with the mouse:** adding a suggestion moved the page from 2573 to 3163. Main stays at 2573.
- `src/components/rewards/ClassRewardCatalogEditor.jsx`: a ref `byMouse`, set in the button's `onClick` to `event.detail > 0`, and `nextPlace.current?.focus({ preventScroll: byMouse.current });`.
- Tried: by mouse the page stays where it was; by key the next suggestion is focused and in view. Its four tests pass. It needs a line in its test too.
- If the lane thinks the move helps a teacher with a mouse, that is a visible change and a question for the owner, not a fix.
- Enter held on a suggestion adds one. After the last suggestion, focus is on the heading. My three breaks went red.

### What I ran

- Tests, with the related ones: 83, 87, 85 and 214 pass; 0 fail. Switch ledger: exit 0 on each. First load by content: 0 bytes on every page, for each.
- In a browser, outside network blocked and logged, made-up school, side menu, Discipline Tracker; and Classes, a class, its reward list. At 1366 by 768, and the first patch at 800 and 390 as well.

**Not run by me:** the full platform suite, the emulator suites, CI's browser checks on these four, the four joined, and a real screen reader.
## Coordinator reports, the two re-cuts: both CONFIRMED (23 December 2026)

**Covers:** branch `claude/lane-coordinator-reports-design` at `fa9ad5c29`, on main `e9327740c`. I rebuilt both trees from scratch, and both are the lane's. All five patches on the newer main `2e9ff54b9927` give `f5b3cc2a25b0`, also the lane's.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `EV-1` (was `751998dcba84`) | `a090a58c1e0d` | `9447dd7d160d` | **CONFIRMED**, off |
| `CR-1` (was `3d722455ade5`) | `3456ece18e76` | `368844ae6fe8` | **CONFIRMED**, off |

`EV-1-VITE` `ee78871d5525`, `CR-1-VITE` `b7112933531d` and `EV-1C` `1d096b288aa3` have the hashes I read before.

- **`EV-1`:** the one line I asked for is back to main's, so the words about My Math Path no longer count lessons. Besides that line: its comment, the ledger note and records, and one test. With the old line put back, that test is red.
- **`CR-1`:** with one campus chosen, the "All campuses" row and column are gone. Besides that: the ledger note and record, and one test. With either panel not told that a campus is chosen, the test is red.
- **A small gap in that test, for the lane's next cut; it does not hold this one.** If only the heading "All campuses" went and its figures stayed, every figure would stand under the wrong campus and the test would stay green. Checking that a row has as many cells as the heading row would catch it.
- **Off:** with all five on the newer main and both switches off, the build is main's byte for byte: 784 files. First load 0.
- **On, in a browser** at 1366 by 768, outside network blocked, made-up school, side menu, Demo Experience, District: every campus, then North. North shows only North, and each row has as many cells as its heading.
- Tests: 15 and 21 pass, 0 fail. Switch ledger: exit 0 on each.

**Not run by me:** the full suite, the rules and emulator suites, and CI's browser checks. **The lane says its own are not finished on the re-cut, and those totals are still owed.** I did not drive `EV-1` again on screen; its three places are held by the new test.

**For the owner, from the lane:** a student can read "Below Level" above a week planned at the middle difficulty, because My Math Path does not count lessons. What should the page say there? `EV-1` should not be switched on before that is answered.
## Accessibility review: the conduct press, the first attendance mark, "Add a reward" (23 December 2026)

**Covers:** branch `claude/lane-review-accessibility` at `e17483141`, each patch alone on main `2e9ff54b9927`. I rebuilt every tree from scratch, and all three are the lane's.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| `DISCIPLINE-PRESS-SAID` | `14b3dc5bad07` | `791d5cf0fa27` | **TAKE WITH CHANGES** (three, below), once the owner says yes |
| `ATTENDANCE-FIRST-MARK-WORDS` | `bf6d36f7ae73` | `ca82f9ac7d39` | **TAKE once the owner says yes** |
| `ADD-A-REWARD-NOT-IN-ERROR` | `2aa3e0ded34d` | `4c88669c2ea6` | **TAKE** (box d, no new words) |

**Questions for the owner**

1. Discipline Tracker: after a violation is saved, may a screen reader say "Tardy recorded for Ada Rivera at 8:05 AM. 1 today.", and may an "Undo" button appear next to it for a teacher who uses the keyboard? A teacher who uses the mouse sees no difference.
2. Attendance: may a student's first mark of the day be answered with "Attendance recorded. Any earned extension was reconciled." in place of "Attendance correction saved. The prior mark stays in the record..."? Live Classroom marks lose the sentence about a prior mark too.

### `DISCIPLINE-PRESS-SAID`: the three changes

1. **A mouse press on "Tardy" can be lost.** With the keyboard on the new Undo, pressing "Tardy" with the mouse records nothing: Undo hides as the mouse goes down, "Tardy" moves from under it, and no message says so. Main records the press. Seen at 1366 and at 1024 wide. The other three buttons do not move.
   - `src/components/teacher/disciplineTracker.css`, line 20: `.tw-discipline-undo-next { min-height: 40px; }` becomes `.tw-discipline-undo-next { min-height: 40px; order: -1; }`, with its reason beside it.
   - Tried: Undo then stands first in the line, whose end is fixed at the right, so no violation button moves. All four presses are recorded at both widths, and the Tab order is unchanged.
2. **Two saves answered together: the count said is one short.** It said "6 today" when seven were recorded and the button said 7. The count is read from the last drawing of the page, which has not had the first of the two yet.
   - `src/components/teacher/DisciplineTracker.jsx`, in `tap`, just before `replace(placeholder.id, saved);`, add: `incidentsRef.current = [...incidentsRef.current.filter((entry) => entry.id !== placeholder.id && entry.id !== saved.id), saved];`
   - Tried: it says 8 when the button says 8. The lane's seven tests and the other tracker tests still pass.
3. **The test cannot see another student's violations being counted.** With the student left out of the count, or the class, all seven tests stay green, because the test has one student and one class.
   - `tests/platform/disciplinePressSaid.test.mjs`: add a second student to `open()`, and a test with the same violation already on the server for that student, and for Ada in another class, then one press; it must say "1 today".
   - Tried: green on the patch, red on both breaks.

**What held when I tried to break it**

- What is sent is unchanged: one call for each press, the same four fields.
- Enter held down on the new Undo (six key events): one violation taken back, nothing recorded, the keyboard on the student's group.
- Saves answered out of order, a refresh in the middle of a save, and Undo followed at once by another press: each violation counted once, and an undone one not counted.

### `ATTENDANCE-FIRST-MARK-WORDS`

- "Any earned extension was reconciled." is true wherever it is said. It is said only after the work on extensions has finished. If that work fails, the teacher reads "Attendance saved; extension update pending" instead. If a mark would shorten an extension, the teacher reads the sentence about reviewing it, as before. A Live Classroom mark goes through the same steps.
- If a teacher presses before the day's marks have loaded, the page takes it as a first mark, as main already records it. The new words claim nothing false then.
- The lane notes that "reconciled" is an accountant's word. I agree; the owner may want "Any deadline this changes was updated."

### `ADD-A-REWARD-NOT-IN-ERROR`

- A new row takes the keyboard and is plain. Left empty it is red. A refused name is red at once. "Save rewards" waits throughout. A blank row kept from before comes back red after leaving the page.
- One small thing, not a fault: going to another window with the name still blank also turns it red.

### What I ran

- Tests, with the related ones: 110, 184 and 210 pass; 0 fail. Switch ledger: exit 0 on each.
- My own breaks: twelve. Ten red; the two that stayed green are change 3.
- First load by content, names held still: 0 bytes on every page for the first and third. The second adds 7 bytes to teacher home and none to sign-in or student home. The first-load budget is the owner's, so I name it.
- In a browser at 1366 by 768, outside network blocked and logged, main beside patch, in the made-up school from the side menu: Discipline Tracker; Attendance History; Classes, a class, its reward list.

**Not run by me:** the full platform suite (the lane reports 22,179 run, 0 fail, 2 skipped on the three together), the emulator suites, the three joined together, and a real screen reader.
## Teacher data, batch six: five small patches (23 December 2026)

**Covers:** branch `claude/lane-polish-fixes-teacher-data` at `6f6667943`. I rebuilt every tree from scratch, and all five are the lane's.

| Patch | sha256 | Applied on | Tree | Verdict |
| --- | --- | --- | --- | --- |
| `FAILURE-NOTICES-NOT-READ` | `092fae713174` | main `2e9ff54b9` | `bd1e32064cb5` | **TAKE once the owner says yes** |
| `GRADE-EXPORT-NEEDS-REVIEW-WORDS` | `04d7f9cd05b4` | main `2e9ff54b9` | `26928334a411` | **TAKE once the owner says yes** |
| `GRADE-EXPORT-OPEN-GRADES-NAMES` | `5b5abcc081f2` | main `2e9ff54b9` | `3445570584ad` | **TAKE** |
| `ACTION-CENTER-STILL-CHECKING-AFTER-GROUP-4` | `e4a1e109293b` | landing order, tree `9408bf36a180` | `b522930b17bf` | **CONFIRMED** (from `4a9b612b`) |
| `ACTION-CENTER-WORDS-AFTER-GROUP-4` | `7ce4c36f7a96` | landing order, tree `9408bf36a180` | `57eb925cd661` | **CONFIRMED** (from `7b20df2d`) |

The landing order is main `2e9ff54b9`, the eight landing files, `ACTION-CENTER-PHONE-ROWS-AFTER-GROUP-4` (`c74ca738`) and `BELL-SCHEDULE-PHONE` (`8c5e8caa`).

**Questions for the owner**

1. Failure notices, for a class TEAMS has not been read for: may the page stop saying "No student is below 70 in TEAMS." and stop counting "0 students"?
2. Grade Export, for a lesson with some final grades and at least one missing: may the line read "At least one final grade is missing. Open the grades to check." in place of "No finalized grade could be produced yet."?
3. The two Action Center patches are the changes already put to the owner; they need no new question.

**What I found**

- **Failure notices.** Before, the page said a class was not read and then said nobody was failing. Now it says only the first. When TEAMS was read, the words and the count are main's.
- **One case is left, the same on main.** A class linked to two TEAMS sections, one read with everyone passing and the other never read, still says "No student is below 70 in TEAMS." The students of the other section are only in the folded "Not listed" line. The page is not told that a section was not read, so this patch cannot cure it. It is worth a patch of its own; it does not hold this one.
- **Needs review.** The new sentence shows only when the lesson has at least one final grade, and every way into it there has one missing or in review. With none, the old sentence stays.
- **Open grades.** Only the name a screen reader hears changes. It begins with the words drawn on the button.
- **The two on the landing order.** Compared line by line with what I read before. Still checking: code and tests the same, only the ledger records are new. Words: the same words, on the table lines as the landing rewrote them, and the test reads those lines. If both land, the second needs its ledger record cut again, as the lane says.

**What I ran**

- Tests, with the related Grade Export and notice tests: 203, 200 and 199 pass on the first three, 44 and 21 on the landing pair; 0 fail.
- Switch ledger: exit 0 on each.
- My own breaks, all red: the "no averages" half of the rule taken out (1 fail); the new sentence shown always (1); the class dropped from the button's name (1); an older read allowed to count (1), a failed read not noted (10), and a server refusal treated as a failure (2) in still checking; the raw status word drawn (1).
- First load by content, names held still: the first three and Action Center words, 0 bytes on sign-in, student home and teacher home. Still checking: sign-in 0, student home 1 less, teacher home 1,775 less.
- In a browser at 1366 by 768, outside network blocked and logged, main beside patch. Made-up school, side menu, Grade Export: 7 "Open grades" buttons had one name between them on main and have 7 now, and pressing one opens the same class's grades. Side menu, Action Center: the last heading reads "Where to finish it" with the patch. Failure notices test page, set to a class not read: main says "0 students" and "No student is below 70 in TEAMS."; the patch says neither. The lane's browser test of that page passes.

**Not run by me:** the full platform suite and the emulator suites. The lane reports 22,303 run, 0 fail, 2 skipped on the five joined, emulators not run. The made-up school has no lesson that reaches the new "Needs review" sentence, so I saw that one in tests only.
## The five demo evidence patches: the suite that was owed has come

The lane reports its full suite on main `2e9ff54b9927` with its twelve standing patches together (tree `8c38a1de3e33`): 22,213 run, 22,211 pass, 0 failed, 2 skipped because they need an emulator. It is the lane's run, not mine, and it is of the twelve together, not of each alone. The five are in it at the hashes I took or confirmed: `f260c7b2afe4`, `e0e46bc785b5`, `8b58c8910835`, `44bcbaf63bb8`, `6e6012fd32a1`.

**So all five verdicts now wait only for the owner's yes.** For Grade Export, the owner still chooses between `GRADE-EXPORT-ALREADY-EXPORTED` and `GRADE-EXPORT-SELECT-WORDS`; the second was not in this run.

## "Reset PIN" looks off when it is: TAKE; the AI check: nothing moved

**Covers:** `claude/lane-polish-top-twenty` @ `2d9e9f1f1`, on main `e9327740c`.

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `reset-pin-looks-off` (AD-8) | `f060207cb96b` | `4fd4263daed2` | **TAKE** once the owner says yes |
| `ai-check-plain-words` (AD-1) | `3cf5c144dbdb` | `7778018ba22a` | **CONFIRMED** still: the same file, byte for byte, that I confirmed on `44403d0d1fe9` |

My trees for AD-8 alone and for the two together (`fb70f5a21916`) are the lane's.

**AD-8 changes looks only.** One value in one line: how faded the button is drawn. When it is off, what pressing it does, who may use it and what is recorded are main's lines, untouched, and no server file changes. On Student Access in the made-up school, 1366 by 768, behind my network block: 28 students have no PIN, and all 28 buttons are off on main and with the patch. On main they are drawn at full strength; with the patch, faded like a button at work.

The tests and the ledger pass on each, and AD-8's test goes red with the old line. First load by content, both together: 0, no file changed.

**Raise only:** over the button that is off, the pointer is still the hand that says "press me", as on main.

**Not run:** the whole suite, which the lane ran on the two together (22,163, 0 failed, 2 skipped), and the same button under Administration, which is the same code. The made-up school has no student with a PIN, so I did not see a live button beside a faded one.

**For the owner:** "May the *Reset PIN* button be drawn faded for a student who has no PIN to reset? It is already off."

## Two demo evidence re-cuts: both CONFIRMED

**Covers:** `claude/lane-demo-evidence-screens` @ `da137b210`, each alone on main `2e9ff54b9927`. Both trees I rebuilt are the lane's.

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `MASTERY-MATRIX-SAYS-WEIGHTED` | `44bcbaf63bb8` | `8fb901b3a1f9` | **CONFIRMED** |
| `ACTION-CENTER-GRADE-EXPORT-NAME` | `6e6012fd32a1` | `f64435fde2b3` | **CONFIRMED** |

- **The matrix:** my sentence, word for word, and the note says why Tests are not named. The test now reads a quiz, and both sides of the 45 days. When I move that line in the engine to 60 days, the test goes red.
- **The Action Center:** no product line differs from the cut I took. Only the note and one test comment changed, and the note is now true.
- **The second cut of it,** for landing after row 167 (`d79c8e1add14`): the same lines but for its one ledger record. I read it; I did not apply it, because I do not have the patch it goes on.

Their tests and the ledger pass. **Still owed:** the lane's full suite, for all five, and then the owner's yes. The lane says it has seen the two lines I had not: "1 already exported, can be exported again" and "Assigned · not open yet".

## The Library's filters, said to a screen reader: TAKE

**Covers:** `claude/lane-polish-fixes-assignments-library` @ `259bfc79b`, `LIBRARY-FILTERS-SAID` `627bef8f9b88`, on main `e9327740c`. My tree is the lane's: `79f6d7232a61`.

I opened the Library in the made-up school (side menu, Library), 1366 by 768, behind my network block, on main and with the patch:

| | Main | The patch |
|---|---|---|
| The filters, in the browser's accessibility tree | nothing said | "Upcoming" reads as pressed once chosen, the others as not pressed |
| After choosing Upcoming with the keyboard | nothing said | the status goes from "7 lessons" to "2 lessons"; focus stays on the filter |
| Folders with none inside | 2 buttons named "·" | none; the mark is hidden from a screen reader |

**Nothing looks different at the usual text size.** The pictures of the whole page are the same to the pixel, before and after choosing a filter. At 200% text the "·" mark grows with the text, where on main it stayed small; nothing else on the page moves.

65 related tests and the ledger pass. Three breaks of mine each turn a test red: the filters silent, the count of every lesson in place of the ones shown, and the mark heard. First load by content: 0, no file changed.

**Raise only:** the chosen folder is still told by its look alone. The same one attribute would say it.

**Not run:** the whole suite, which the lane ran (22,220 run, 0 failed), a real screen reader, and the new teacher view.

## Five demo evidence patches: four TAKE, one TAKE WITH ONE CHANGE

**Covers:** `claude/lane-demo-evidence-screens` @ `ddf1a317b`, each alone on main `2e9ff54b9927`. Every sha256 is the one I was sent. The trees below are mine; I had none of the lane's to compare.

**The full suite is the lane's and was still running when I wrote this.** Each verdict waits for it, and then for the owner's yes.

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `CLASS-PAGE-COUNTS-ALL-SUPPORTS` | `f260c7b2afe4` | `2cf60cced9f4` | **TAKE** |
| `CASE-REVIEW-NOT-OPEN-YET` | `e0e46bc785b5` | `03573112de24` | **TAKE** |
| `ACTION-CENTER-GRADE-EXPORT-NAME` | `a90a614c83af` | `1770717e1ce1` | **TAKE** |
| `GRADE-EXPORT-ALREADY-EXPORTED` | `8b58c8910835` | `ed58085514dd` | **TAKE**, but not together with `GRADE-EXPORT-SELECT-WORDS` |
| `MASTERY-MATRIX-SAYS-WEIGHTED` | `c1788663ed68` | `996cfe389a8c` | **TAKE WITH ONE CHANGE** |

### MASTERY-MATRIX-SAYS-WEIGHTED: "tests" is not true of the Tests teachers give
The sentence says "DOLs, tests, harder questions and newer work count for more". I ran the engine that makes these percentages:

- **A secure Test's answers are not in them at all.** The engine reads ordinary lesson answers only. A student with only a released Test score gets nothing in the matrix. The next sentence on the same screen says so itself: the MathMaster record differs because it counts "released tests". Only a "test" section answered as an ordinary lesson would weigh more, which is not what a teacher means by a test.
- **Quizzes do count for more**, and are not named. One right and one wrong answer, with the wrong one in Classwork: 58.1% when the right one is a DOL, 60% when it is a quiz, 50% when both are Classwork.
- **"Harder"** is really depth (DOK), which the product keeps apart from difficulty everywhere else.
- **"Newer"** means the last 45 days; within them, new and old weigh the same.
- **"Each percentage"** also takes in the "Record" percentages in the same boxes, which the server works out.

**The change,** `MATRIX_SCORE_NOTE` in `src/platform/mastery/serverMasteryRecord.js`, and the note: **"Each assignment percentage is weighted: DOLs, quizzes, higher DOK questions and work from the last 45 days count for more, and work done with help counts for less. It can differ from the share of questions right shown elsewhere."** In `masteryMatrixSaysWeighted.test.mjs`, the "test" line becomes a "quiz" line. Tried: both tests pass.

### The class page
- **One count and its label change, nothing else.** The class list, how it is fetched and sorted, and the INCLUSION mark beside a name are main's lines. No name gains a mark. The number on the tile can now be higher, and this page may be on a projector.
- **It agrees with the Students list always,** word for word the same rule. Analytics would also count a student marked for a program with no support listed; nothing in the product fills in those marks today, so the two agree.

### Grade Export: two patches for one fault
`GRADE-EXPORT-SELECT-WORDS`, which I confirmed, cures the same line another way. With both in, this patch's third test goes red, because it holds the button's old words, and a class would read "1 already exported, can be exported again" beside "Select all 1 already exported". **Take one.** I would take this one: it also explains the mixed case ("Select all 3 exportable" beside "To export 2"), where the other says nothing.

One comment is not quite true: "the two numbers differ by exactly this many" (`gradeTransferHistory.js`). A lesson not due yet with one final grade can be exported too, and is in neither number. Say "for the most part"; no screen changes.

### The other two
- **`CASE-REVIEW-NOT-OPEN-YET`:** true for every kind of unfinished work. Missing work never says "still open", and in-progress and not-started work still do.
- **`ACTION-CENTER-GRADE-EXPORT-NAME`:** right, and the name matches the menu and the page. Its note says "Grade Transfer" is "a name on no screen", which is not so: it is still in the Recovery audit's sentences, two sync errors, a gradebook line, the question editor and two reward messages. Those are a row of their own.

### What I ran
Each patch's own tests and its ledger pass. Five breaks, one in each, all red. 128 related Action Center and teacher view tests pass. On screen in the made-up school at 1366 by 768, behind my network block, all five together: the class tile reads "Students with supports 2", the matrix shows its note, and the Action Center button says "Open Grade Export". That school has nothing exported already, so I did not see that line drawn, nor the case review's. First load by content, all five together: 0, no file changed.

**For the owner:** the four tables in the patches' notes, the matrix sentence as changed above, and: "For a class whose lessons were all exported, which do you want: the class line saying *1 already exported, can be exported again*, or the button saying *Select all 1 already exported*?"

## The solver as a support: 5F TAKE; 3A and the one-pull-request records CONFIRMED

**Covers:** `claude/lane-solver-anywhere-design` @ `464f8c3e1`, `slice-patches/restack-2e9ff54b/`, on main `2e9ff54b9927`. I applied all thirteen in the README's order. Every tree is the lane's.

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `SOLVER-SUPPORT-5F-PANEL-AFTER-THE-WALK` | `a479e78c0548` | `e7396cf5bccd` | **TAKE**, off |
| `SOLVER-SUPPORT-3A-RECORD` | `58af43b41db1` | `753fcc3f7941` | **CONFIRMED** |
| `ALTERNATIVE-ONE-PULL-REQUEST-LEDGER-RECORDS` | `42b99a0fe74f` | `fd1b0ca2f2d7` | **CONFIRMED** |

- **3A:** one ledger file differs, where main's own row now stands beside ours. No code or test line changed.
- **The records patch:** five ledger files and nothing else. With all thirteen as one commit and this last, the ledger passes.
- **The other eleven** are the same bytes as in `restack-44403d0d`.

### 5F
**(a) Enter in the solver cannot spend a try.** The question asks first whether a panel owns the key, and leaves it alone if one does; the whole panel, board included, now says so. The solver opens nothing outside its own panel, where that would not hold. In the browser check, with an answer typed above, Enter is pressed again and again in the solver: no try is spent and the caret never moves to Submit. Pressing Submit itself then spends one.

**(b) Switched off, nothing of it is in a built site.** I built the step before 5F and 5F: **the same, byte for byte**. All thirteen together differ from main's build only in later files that the earlier slices change; the first load is 0 by content.

**(c) Only the panel's own work is kept:** what was typed, the letter, the board's equation and its steps, in the page's memory. Nothing is stored or sent, and a reload clears it. On a student's lesson the key names the student, the lesson, the question and the version, so the next student on a shared Chromebook does not get it.

**(d) The test line that was replaced is not loosened.** It banned one word in the panel. It now allows that word once, and holds exactly what is handed over: the panel's own equation.

**(e) Opening kept work is not a move**, as you asked: the next attempt is not marked.

**My breaks, four, all red:** the panel not owning Enter; kept work counted as a move; one kept work for every question; a changed equation keeping the old board. The third is caught only by a test that reads the code, not by the browser check.

**I ran:** 568 related tests, and the browser check, 16 of 16, on a phone and a laptop, behind my network block. The ledger passes. **Not run:** the long suites, which the lane is running, and the first load with the switch on, which nobody has measured for 5F.

**For the owner, before the button is switched on.** A student solves the equation in the solver, sends a wrong answer, opens the solver again, and it shows the finished work. If they then copy the result, that second try counts as **their own work**, because they made no new move. This was already so while the panel stayed open; 5F makes the finished work easier to come back to. The panel itself says "this question counts as done with help". The question: "Should a later try on the same question also count as done with help, once the solver has been used on it?"

## A repair reply that would move a question, re-cut: CONFIRMED

**Covers:** `claude/lane-polish-fixes-assignments-library` @ `a4d19bd03`, `REPAIR-IMPORT-KEEPS-SECTION` `d1f79850bc56`, on main `44403d0d1fe9` over `PASTED-QUESTION-KEEPS-ITS-SECTION` `cc5b33397b99`. My tree: `19567d5bdb7d`. I also read the cut before it (`7d0b16f64990`): every changed line is the same, so what I say holds for both.

- **My change is in, in a better place.** The rule stands once, where the question editor's paste and the import both use it: a question already marked with another section's role is put right by a reply that names its own section's.
- **Both new tests are red without it.** I took the rule out, and then stopped the import from handing the section over; two tests go red each time.
- 321 related tests and the ledger pass.
- **The patch under it** now also covers a lesson whose sections have no ids, which audit one asked for. I read that difference; its verdict is audit one's.

**Raise only, as before:** a refused restore still says "Ask the AI". After this change that takes an earlier version from a section other than the question's own.

**Not run:** the whole suite on this cut, a screen, first load. The lane ran them on the cut before.

**A suite that was owed:** the accessibility lane reports the full suite on its three TEKS patches together, at the hashes I took: 22,164 tests, 0 failed, 2 skipped. That is the lane's run, not mine.

## The Action Center's missing rows, second re-cut: CONFIRMED

**Covers:** `claude/lane-polish-fixes-teacher-data` @ `fb8f98660`, `ACTION-CENTER-STILL-CHECKING` `4a9b612bf4de`, on main `44403d0d1fe9` after `ACTION-CENTER-TABLE` and `ACTION-CENTER-EMPTY-WORDS`. My tree is the lane's: `3f8c72d73c07`.

The difference is what I asked for: any refused Test with a class of this teacher's says the one sentence, the test expects it, and the note and a comment say why. 40 tests and the ledger pass. When I make such a Test say "could not be loaded" again, two tests go red.

**Not run on this re-cut:** a screen, first load, the whole suite. The lane saw both cases on a screen.

**For the owner:** the questions in the verdicts below, with this sentence for a Test another teacher's class has or has worked on: *Retests are not shown here for a Test that another teacher’s class has, or has already worked on.*

## Grade Export's "Select all" words, re-cut: CONFIRMED

**Covers:** `claude/lane-polish-fixes-teacher-data` @ `8bd2f0b2d`, `GRADE-EXPORT-SELECT-WORDS` `d5bbdeb39b52`, on main `e9327740c`. My tree is the lane's: `18a5240aa393`.

The difference is my condition, my test line, one more test line for a mix of an uploaded lesson and one not due yet, and the note's two rows said to match. 125 related tests and the ledger pass. When I make the button say "already exported" for a mix, the test goes red.

**Not run on the re-cut:** first load, a screen, the whole suite. It still waits for the owner's yes, in the words of the verdict below.

## The Action Center's missing rows, re-cut: TAKE WITH ONE CHANGE

**Covers:** `claude/lane-polish-fixes-teacher-data` @ `b89ecd4a5`, `ACTION-CENTER-STILL-CHECKING` `0a86780e50a9`, on main `44403d0d1fe9` after `ACTION-CENTER-TABLE` and `ACTION-CENTER-EMPTY-WORDS`. My tree is the lane's: `5d977e0ed270`.

My change is in: a Test two teachers' classes share gets its own sentence, said last. 40 tests and the ledger pass.

**The lane's addition brings the old fault back in one case.** When every class on the Test is this teacher's and the server still refuses it, the page says "Some actions could not be loaded. Reload the page to try again." The lane took that for a failure that will pass. It is not: the server also refuses a Test, every time, when its first student work was done in another teacher's class, whatever classes it has now. The server's own test holds that rule (`tests/integration/testCycleOtherTeacher.test.mjs`; I ran it on the emulator, 14 of 14). So the teacher would again be told to reload, for good, and reloading would never help.

The lane is right that "is also given to another teacher's class" would be untrue there. So one sentence should fit both cases:

1. `src/platform/teacher/actionCenterReads.js`: a refused Test with any class of this teacher's is `'shared'`: `return (assignment.assignedClassIds || []).some((classId) => mine.has(classId)) ? 'shared' : 'ready';`
2. `src/components/teacher/TeacherActionCenter.jsx`: **"Retests are not shown here for a Test that another teacher’s class has, or has already worked on."**
3. `tests/platform/actionCenterStillChecking.test.mjs`: the new sentence, and the case where every class is this teacher's expects it.
4. The note's table and paragraph, and the ledger records.

Any refusal that is not one of those two answers still says "could not be loaded". Tried 1 to 3: 40 tests pass.

**Not run:** this re-cut on a screen, its first load, and the whole suite, which the lane is running.

**For the owner, in place of the shared-Test sentence I gave before:** "For a Test another teacher's class has, or has already worked on, may the Action Center say *Retests are not shown here for a Test that another teacher’s class has, or has already worked on.*?"

## Coordinator reports, held and switched off: EV-1, EV-1C and CR-1

**Covers:** `claude/lane-coordinator-reports-design` @ `299157891`, on main `e9327740c`. Every sha256 and tree I rebuilt is the lane's, but for `EV-1C` with `EV-1-VITE`, whose joint tree the lane does not give (mine: `17636fdafb9d`).

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `EV-1`, with `EV-1-VITE` | `751998dcba84`, `ee78871d5525` | `635fbb9234be`, `33f66fa33f31` | **TAKE WITH ONE CHANGE**, off |
| `EV-1C`, on `EV-1` | `1d096b288aa3` | `6387c26e2db5` | **TAKE** once the owner says yes, off; not to go on before the question below is answered |
| `CR-1`, with `CR-1-VITE` | `3d722455ade5`, `b7112933531d` | `1df814cd5449`, `f1395a20bc0c` | **TAKE WITH ONE CHANGE**, off |

### Off means off
I built main, `EV-1`, `CR-1`, and the two together, each with its `-VITE` part. **All three are main's build byte for byte: 784 files, the same names and contents**, so the first load is 0. No server function, rule, index or stored record changes. I did not build `EV-1C`; the lane did.

### EV-1, switched on: more than one contradiction
I gave two made-up Algebra II students five finished lessons, one all right and one all wrong, and opened Students and each student (today's view).

| The student who missed everything | Off | On |
|---|---|---|
| Level | Establishing Baseline | Below Level |
| "Math Path" column, and "Adaptive path" on Overview | Establishing baseline | **Scaffold / repair** |
| My Math Path tab: "Current adaptive posture" | Establishing baseline | **Scaffold / repair** |
| This week's plan | Difficulty 3 | Difficulty 3 |

**My Math Path is not doing what the screen says.** By the owner's EV3 it still does not count lessons, so it is still establishing a baseline and offers Difficulty 3. The patch's own comment says that tab "stays as planned", and its note says the same, but its first line does not. A teacher would believe the student is already getting support.

**The change, `src/components/teacher/StudentsRoster.jsx`, `pathLabel`:** always `profile: learningProfiles[student.id]`. The words about My Math Path then say what it does. Add a test that the path words are the same with the switch on and off. Tried: all 133 lesson tests I ran still pass, so nothing holds this today. I did not open it on screen.

**So the lane's warning is not the only contradiction.** Two more stay after the change, and should be settled before the switch goes on:
- **"Below Level" above a week planned at Difficulty 3**, on one page. It is what EV3 asks for, but nothing on the page says why.
- **The lane's own:** "On Level" on Students and "Establishing Baseline" in the student panel, until EV-2.

### EV-1C
It does what it says: only the "Course mastery" column changes. **The lane is right to want a dash until a student has a level.** With only two answers, both right, the column says 100% while the level says "Establishing Baseline".

### CR-1, switched on: "All campuses" can be one campus
- **The fault:** choose North, and the row and the column headed "All campuses" show North's own figures.

| Active last week | All campuses | North |
|---|---|---|
| Nothing chosen | 79% | 82% |
| North chosen | **82%** | 82% |

- **The change, `src/components/demo/SampleDistrictView.jsx`:** when a campus is chosen, leave out the "All campuses" row in the first table and that column in the second. In `DoingTheWork` and `Standards`, take `one` (true when a campus is chosen) and draw them only when it is false. Add a test. Tried: 22 tests pass, and on screen only North's own figures are left.
- **No student's name can show.** The answer holds no student, class or teacher. The made-up students have only numbers.
- **Every figure has a source.** I worked out the standards figures again from the made-up records: all match. All 46 standards it names are real ones of their course.
- **The printing rule holds.** In 3,000 made-up districts, 27,000 figures, none was printed for fewer than 10 students or fewer than 2 teachers.

### Who sees whom
With the switches on, a teacher's screens use the same list of students as today; nobody is added. The District tab reads no student record.

### What I ran
- 37 tests of `EV-1` and `CR-1` together, and 426 lesson and exam-readiness tests with `EV-1C`, all pass. The ledger passes on every patch.
- **My ten breaks each turn a test red.** Five in `CR-1`: one teacher's campus shown; a small group shown; a hidden campus counted in the total; a share of none or all shown; the switch on. Five in `EV-1`: the week planned from the counted levels; the switch on; the second level chip back; the ACT card back; a stale course kept.
- **Not run:** the full suite, the rules and emulator suites, the new teacher view, the dark theme, a phone. I used the ordinary made-up school with lessons of my own, not the lane's demo school.

**For the owner, before a switch goes on:**
1. "A student can read *Below Level* above a week planned at the middle difficulty, because My Math Path does not count lessons. What should the page say there?"
2. "On CCMR Readiness, should *Course mastery* stay a dash until a student has a level?"

## Two re-cuts with my changes in: both CONFIRMED

| Patch | Branch and base | sha256 | Tree (mine and the lane's) | Verdict |
|---|---|---|---|---|
| `TEKS-PATHWAY-WORDS` | `claude/lane-review-accessibility` @ `0d8120506`, on `e9327740c` | `6fbb15718fa9` | `98d68e82f467` | **CONFIRMED**, then once the owner says yes |
| `ai-check-plain-words` | `claude/lane-polish-top-twenty` @ `9196e1993`, on `44403d0d1fe9` | `3cf5c144dbdb` | `08434e1873b4` | **CONFIRMED**, then once the owner says yes |

- **TEKS:** only my sentence, its row in the note and that line's ledger key changed. 6 tests and the ledger pass.
- **AI check:** only my line, one row in the note, and a new test that draws the page with the server's own no-key reply. 3 tests and the ledger pass, and the test goes red when I take the line out. The build, first load, screen and full suite on it are the lane's to send.

## Grade Export's "Select all" words: TAKE WITH ONE CHANGE

**Covers:** `claude/lane-polish-fixes-teacher-data` @ `c39c86850`, `GRADE-EXPORT-SELECT-WORDS`, `b81d64493ecc`, on main `e9327740c`. My tree is the lane's: `e3902195520d`.

**Nothing about what is selected or exported changes.** One line changes, and only its words. The button, when it is enabled and the list it selects are main's.

**The change: "already exported" can be said of a lesson that never went out.** The patch says it whenever no lesson is under "To export". One other kind can still be selected: a lesson "Not due yet" that already has a final grade for a student. By reading, that takes a lesson with no due date and a student whose own deadline has passed. I gave the page's own status code such a lesson: "Not due yet", never exported, can be exported. The patch calls it "already exported".

In `src/components/teacher/GradeTransferCenter.jsx:967`, say it only when every one was exported:

`exportable.every((unit) => groupOf(summaries.get(unit.key)?.status) === 'exported') ? 'already exported' : 'exportable'`

and in `tests/platform/gradeExportSelectWords.test.mjs` add `assert.equal(says(EXPORT_STATUS.NOT_DUE), 'Select all 1 exportable');`. Tried: that line fails on the patch and passes with the change, and so do the other 125 related tests.

The ledger passes. First load by content: 0. **Not run:** the page on a screen, and the whole suite, which the lane is running.

**For the owner, after the change:** "When every lesson in a class has already been exported, may the button say *Select all 1 already exported* in place of *Select all 1 exportable*?"

## Trying a lost secure Test answer again, version 4: NOT YET

**Covers:** `claude/lane-review-student-chromebook-day` @ `10dbfca3a`, on main `e9327740c`. My trees: `HELD-RETRY-V4-ALONE` (`1ac090c96e74`) gives `1f7cdeed487d`; `HELD-RETRY-V4-AFTER-LATE-ANSWERS` (`734a7e34bb0b`), over late answers 1 to 4, gives `57275feff527`. The lead's message named earlier files; the code differs by one comment. The forms marked "only after the yes" differ only in the note and two ledger files.

### The fault: an older answer can replace a newer one
A student's save fails on Chromebook A. They carry on at another device, B, and save a newer answer. A is left open. When A's line comes back, **A now sends its old answer by itself**, and the server takes a save from a different page as the newer one.

| The student, on a page I left untouched for 15 seconds | Main | Version 4 |
|---|---|---|
| A typed 4, not saved. B then saved 47. A's line is back | 47 stays | **4 replaces it**, and A says "Answer saved" |

With the real server functions on the emulator, the right answer was saved from B, A's older wrong one came after it, and the Test was **graded wrong**. The last try, 4 seconds before the end, makes it worse: nobody has time to notice.

Main has a narrower form: A sends if someone types there, moves on, or the browser says "online". The patch adds the case where nobody does anything.

**What it needs:** a try-again must not write over an answer that a different page saved after this page last looked. It cannot simply refuse every other page's answer: after a reload the stored answer is also from "another page", the old one, and must be replaced. So the try-again has to carry which saved answer this page last saw. The two-device case above needs a test on the emulator and one in the browser. I have not built this.

### Your other questions
- **Two copies of one answer:** cannot both count. The server keeps one answer for each question, and the same or an older save from the same page writes nothing.
- **After turn-in, after the screen is gone, after sign-out:** nothing more goes out. Taking the guards out turns the lane's checks red: a waiting save sent after the screen is gone, the Test turned in after it is gone, a save sent after turn-in.
- **Another student on the same device:** nothing waiting is sent once the first student's screen is gone. By reading, the server would refuse it as well: a save is taken only from the student whose sitting it is. The lane's real sign-out drive was still running; I did not do one.
- **After the end:** a try can go out, and the server refuses it.
- **A class of 30 after an outage:** by reading, each device waits a fifth more or less than 30 seconds, so they come back over about 24 to 36 seconds, not at once. Each sends one request at a time. I did not measure it.
- **What the Test allows and records:** no server file changes. In a locked Test the page may still try, and the server refuses it.
- **The changed line in slice 3's browser test is not loosened.** It used to say no "last answer" sentence is there with the late-answer switch off. It now expects one exact sentence and no other beside it.

### What I ran
- **Both forms:** 363 and 386 related tests pass; the save browser test, 21 of 21 on each; the late-answer browser test, 17 of 17.
- **The Test's own large browser suite:** not claimed. My scratch copy blocks some fonts, so it reports failures of its own; I am running it on main beside version 4 to compare, and will add a line only if they differ.
- **My breaks:** six of seven turn a test red: a waiting save sent after the screen is gone; the Test turned in after it; a save sent after turn-in; the tries going on after a screen is gone; a hung request never given up; no last try. **One stays green:** the page asking the server for the Test again (`refreshSession`) after its screen is gone. The guard is there and right, but nothing tests it. Version 5 should.
- **First load by content:** 0 for the form that goes alone, no file changed. I did not build the other form.
- **The ledger** fails on two rows on purpose, until the owner says yes to the words.
- **Not run:** the whole suite.

**Raise only:** a late reply can still arrive after the page has said "Your last answer may not have reached MathMaster in time. Tell your teacher." The sentence says "may", so it is not false.

**For the owner, not before the fault is mended:** "When a save fails, may the student read *Not saved yet. Trying again. Your answer is kept on this device, so keep this page open.*? If the server refuses it, *Not saved. Your answer is kept on this device. Tell your teacher.*? And if time runs out first, *Your last answer may not have reached MathMaster in time. Tell your teacher.*? There is no switch."

## Three TEKS accessibility patches, and four Administration patches

Every sha256 and every tree I rebuilt is the lanes'. Each patch's ledger passes. Browser runs were on the made-up school at 1366 by 768, behind my network block. First load by content: 0 for all three TEKS patches together and for each of the three on main `44403d0d1fe9`, no file changed. Row 162 I measured before, at 0; only its tests changed since.

### TEKS & Mastery
**Covers:** `claude/lane-review-accessibility` @ `d6a9a873e`, each alone on main `e9327740c`, and the three together (their one shared ledger file joined; it passes).

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `TEKS-COURSE-CHOSEN-SAID` | `d3225ff5109e` | `dbda51517163` | **TAKE** |
| `TEKS-PATHWAY-KEEPS-PLACE` | `25802e7d832a` | `b44d554e1d41` | **TAKE** |
| `TEKS-PATHWAY-WORDS` | `2a1f102abc41` | `7084fdeb2c3d` | **TAKE WITH ONE CHANGE**, then once the owner says yes |

**One course reads as pressed.** In the browser's accessibility tree, main says nothing about any course button. With the patch exactly one of the five buttons is pressed, and in TEKS Pathway one of the cards too, always the same course: on opening, after a course is chosen, and after a card moves to another course.

**Focus lands on the chosen standard.** From A2.4F I pressed Enter on an earlier card:

| | Focus goes to | The next Tab |
|---|---|---|
| Main | nowhere | another earlier standard |
| The patch | the middle card, A.11B, the one chosen, with its ring | the first later standard |

**For a mouse nothing moves:** after a click the page stops at the same place as on main (941 and 793 px in two tries), and no ring is drawn. The middle card does hold focus.

**The change, `TEKS-PATHWAY-WORDS`:** "The arrows follow the grades. Each card names the courses that come before it." is not true of Algebra II. The arrows put Geometry before it, and its card says "After: Alg I". Today's sentence warns of exactly that. Write **"The arrows follow the grades. “After” on a card names the courses a student needs first."** in `src/TexasStandardsDashboard.jsx:550` and the note. The test does not hold this sentence, so nothing else changes; I did not build it.

The other words are true to the data: in all 652 links, every earlier standard is from an earlier course and every later one from a later course.

**My breaks, seven, all red:** the place kept for good; focus taken at every drawing; never taken; the middle card counted as a choice; the course buttons silent; every one pressed; an old word back. **Not run:** the whole suite, which the lane is running, and a real screen reader.

**For the owner:** the table in `teks-pathway-words.md`, with that one sentence changed.

### Administration
**Covers:** `claude/lane-polish-top-twenty` @ `7f8e0cf8d`, on main `44403d0d1fe9`; row 162 over the P18 part, as before.

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `classes-before-repairs` | `83274c2c246b` | `e75b1e8fc29f` | **CONFIRMED**; its words wait for the owner |
| Row 162 | `b3b610b65dee` | `05a2c6d9538f` | **CONFIRMED**; waits for the owner |
| `ai-check-plain-words` | `602dee713aab` | `9b5abc037ada` | **TAKE WITH ONE CHANGE**, then once the owner says yes |
| `course-table-says-what-it-does` | `08c86981a186` | `554fb710716e` | **TAKE** once the owner says yes |

**The two confirmed** hold my changes line for line, with tests of their own added. Row 162's product code is the same as before.

**`ai-check-plain-words`: the command is still in view in one case.** When the server has no key for the AI, its reply is itself a terminal command, and the page prints that reply in the open box. The patch's test reads only the page's code, so it cannot see it. I gave the page each kind of answer:

| The check finds | The box, as patched |
|---|---|
| No key on the server | "The AI is not working right now. … **Set it with: firebase functions:secrets:set …**" |
| The quota is used up | plain words and the provider's sentence |
| Working | "The AI is working." and the provider's sentence |
| The check cannot run | "The check could not run.", the reason, and what to do |

**The change, `src/components/admin/AssignmentAiHealth.jsx`:** `{result.stage !== 'secret' && <div style={{ marginTop: 5 }}>{result.message}</div>}`. Nothing is lost: the same command is already under "Technical details". Add a test that draws the page with that reply. Tried on screen: no command in view, and the lane's tests pass.

**Raise only:** a failed check shows two folds both named "Technical details". And `scripts/deploy-assignment-v5-followup.sh:131` tells whoever deploys to press "Run AI connection check", which would now be "Check the AI now".

**`course-table-says-what-it-does`: the sentence is true.** I followed every reader of this list, on the page and on the server. Each asks the student's class first and uses the list only when there is none, or when a school has no classes at all. One more use, raise only: the administrator's one-time step that makes classes out of periods takes each new class's course from it.

**Not run:** the whole suite on either pair; the lane ran it on the two new ones.

**For the owner:**
1. "The AI check would speak in plain words, with the commands folded away, and say on a failure *Teachers can still build lessons by hand. Tell MathMaster what this box says.* Yes?"
2. "The first table on Class & Bell Schedule would be headed *Course for students who are not in a class yet*, and say it changes nothing for a class. Yes?"

## Two teacher-data patches: when a lesson opens, and the Action Center's missing rows

**Covers:** `claude/lane-polish-fixes-teacher-data` @ `f4e3528e7`. Both sha256 and both trees I rebuilt are the lane's. Browser runs were on the made-up school at 1366 by 768, behind my network block.

| Patch | sha256 | Base | Tree | Verdict |
|---|---|---|---|---|
| `STUDENT-ASSIGNMENTS-OPENS` | `7812a5ab86c8` | `e9327740c` | `22bf00e8a8a4` | **TAKE** once the owner says yes |
| `ACTION-CENTER-STILL-CHECKING` | `15a53a807a15` | `44403d0d1fe9`, then `ACTION-CENTER-TABLE`, then `ACTION-CENTER-EMPTY-WORDS` | `0ac5526e3c7e` | **TAKE WITH ONE CHANGE**, then once the owner says yes |

### STUDENT-ASSIGNMENTS-OPENS
A lesson that opens on June 7 and is due on June 11 (Students, a student):
- **Main:** "Opens Jun 11, 2027, 5:00 PM", which is the due date.
- **The patch:** "Opens Jun 7, 2027, 9:00 AM · Due Jun 11, 2027, 5:00 PM".

The date is the one the lesson's own opening rule uses. Three breaks of mine each turn a test red. Ledger clean. First load by content: 0.

### ACTION-CENTER-STILL-CHECKING
**The change: for a shared Test, "Reload the page to try again" stays for good, and reloading never helps.** The server gives a Test's records only to the teacher of record of **every** class it is assigned to. A Test given to one class of yours and one of another teacher's is refused to both, every time. The patch counts that as a failed read:

| The school also has | Main: own retest rows | Patch: own retest rows | Patch: the line, after 8 seconds |
|---|---|---|---|
| no other Test | 1 | 1 | none |
| another teacher's Test | **0** | 1 | none |
| a Test shared with another teacher | **0** | 1 | "Some actions could not be loaded. Reload the page to try again." |

Some rows really are missing in the last case, so a line is right. It needs its own words:
1. `src/platform/teacher/actionCenterReads.js`: a refused Test with this teacher's class in it returns `'shared'`, not `'failed'`. After the `failed` line: `if (statuses.some((status) => status !== 'ready' && status !== 'shared')) return 'loading';` then `return statuses.includes('shared') ? 'shared' : '';`
2. `src/components/teacher/TeacherActionCenter.jsx`: for `'shared'`, in the muted colour, words such as **"Retests are not shown here for a Test that is also given to another teacher’s class."**
3. `tests/platform/actionCenterStillChecking.test.mjs`: the shared case expects that sentence, and a real failure beside it is still said first.
4. The note's table, and the ledger records.

Tried 1 to 3: 39 tests pass, and on screen the shared case reads the new sentence.

**Your questions**
- **The server's rules and callables: untouched.** No file under `functions/` and no rule changes. It is asked the same questions as before.
- **Another teacher's row can never show.** The server still refuses the whole Test, and a refusal gives no rows. The rows it does give are the same as before, and the page still drops any row for a class that is not this teacher's.
- **"All checked" is never said.** When a source fails the line says so, with rows or without.
- **No Discipline Tracker:** that refused read is not counted, so the line goes away. Held by a test, and it goes red when I break it. The one district here has the tracker on, so I did not see this on a screen.
- **The byte drop on teacher Home is real: 1,775 compressed bytes by content**, with 5,798 fewer before compression. A student's Home loses 1, sign-in 0. The Test records code now loads when the Action Center opens; that is the only place that asked for it through the teacher kit.

**Eight breaks of mine, all red:** every error counted as a refusal; a refused own Test not said; an older read speaking for a newer one; one source enough; the tracker counted when off; support events left out; quiet until the signals load; the kit going round the new read. The ledger and lint pass.

**Raise only, on main too:** family contacts are read up to 2,000 and support events up to a limit. Past it, older rows are missing and no line says so.

**Not run:** the whole suite, which the lane is running.

**For the owner:**
1. "A lesson that has not opened would say when it opens and when it is due. Yes?"
2. "The Action Center may say *Still checking for more actions…*, *Some actions could not be loaded. Reload the page to try again.*, and, for a Test two teachers share, *Retests are not shown here for a Test that is also given to another teacher’s class.* And a teacher's own retest rows, hidden today when the school has another teacher's Test, would appear. Yes?"

## A repair reply that would move a question, and the exit-ticket test line

**Covers:** `claude/lane-polish-fixes-assignments-library` @ `088539ef8`, on main `44403d0d1fe9`. Both sha256 and both trees I rebuilt are the lane's.

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `EXIT-TICKET-BACK-UNTIMED`, over `EXIT-TICKET-TIMING-ENDS` | `2d3fe252e63e` | `da4bb647041d` | **CONFIRMED** |
| `REPAIR-IMPORT-KEEPS-SECTION`, over `PASTED-QUESTION-KEEPS-ITS-SECTION` (`eea345318787`) | `61d042a41777` | `9a5aedfd77d0` | **TAKE WITH ONE CHANGE**, then once the owner says yes |

**`EXIT-TICKET-BACK-UNTIMED`:** the only difference is my test line. 13 tests and the ledger pass.

### REPAIR-IMPORT-KEEPS-SECTION
**The fault it cures is real, and it is cured.** A reply that says "practice", or "dol", for a Quiz question is refused, with the question's number, and nothing is staged. 619 related tests and the ledger pass.

**The change: it also refuses the reply that would put the damage right.** Suppose a Quiz question was already marked "practice" by this very fault:

| The reply says | The patch | With my change |
|---|---|---|
| nothing about the section | staged, still marked wrong | the same |
| "quiz", its own section's role | **refused**: "would take the question out of its section, Quiz" | staged, and marked "quiz" |
| "warmup" | refused | refused |

By reading, the same refusal meets a teacher who restores the question's earlier version from its history in the repair of an unfinished upload (`IncompleteAssignmentRepairCenter.jsx:391`): that door uses the same import. They would also be told to "Ask the AI", though no AI is involved.

In `src/platform/preflight/questionRepairImport.js`, `requireSameSection`, after `const rows = …`:
```js
// A question already marked with another section's role is put right by a reply that names its own section's.
const named = text(replacementQuestion?.activityRole).toLowerCase();
const home = named && named === text(row.section?.role).toLowerCase();
```
and pass `home ? { ...placeOf(row), activityRole: row.section.role } : placeOf(row)` as the first argument of `refuseQuestionMove`. Add a test of the middle row of the table. Tried: the lane's tests and 300 others pass, and so does that test.

**The other doors.** Every caller of the import catches the refusal and shows its words: the question editor, the teacher's review, and the unfinished upload's single, batch and restore. The teacher's review clears what was staged before. I read these and called the import directly. **I did not open the doors on a screen**; the lane did, behind its block.

**Raise only:** a reply may use another spelling of the same section, such as "independent practice". It is now refused where it was taken before. The words tell the teacher what to do.

**Not run:** the whole suite, which is the lane's.

**For the owner:** "When an AI's repair would move a question to another section, may MathMaster refuse it and say *This replacement would take the question out of its section, Quiz. Nothing was changed. Ask the AI to keep the question in the same section, then paste its answer again.*?"

## Four top-twenty patches: two CONFIRMED, two TAKE WITH CHANGES

**Covers:** `claude/lane-polish-top-twenty` @ `ba9bfabab`. The first three on main `44403d0d1fe9`; row 162 on `06dfdc16382a` with the `MathToolsLab.jsx` part of the P18 patch (`07973e339358`). Every sha256 and every tree I rebuilt is the lane's. Browser runs were behind my network block, at 1366 by 768.

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `demo-plain-words` (143) | `f189fbb909dc` | `d503f762bce3` | **CONFIRMED** |
| `this-week-for-a-teacher` (321) | `f58546d7bf9d` | `65db79d09285` | **CONFIRMED** |
| `classes-before-repairs` (159) | `93cd9b087ab1` | `a642f7f431a0` | **TAKE WITH ONE CHANGE**, and I missed it last time |
| Row 162, Math Tools opens on its list | `38024e87c259` | `5de083439b77` | **TAKE WITH TWO CHANGES**, then once the owner says yes |

### Row 162: a check outside the patch goes red
You asked whether anything lost its check. **The accessibility scene kept its check. Another one breaks.** `tests/browser/workViewOpenerCover.mjs` (the work-view browser workflow) also relied on the Transformations Lab opening by itself: its scene for that tool only closes the full-screen view.

| The Lab part, a Chromebook and a phone | Openers read | Result |
|---|---|---|
| Before the patch | 26 | pass |
| With the patch | 25 | **fails at both sizes:** "no opener to read on transformationsLab" |
| With change 1 | 26 | pass |

**Change 1, `tests/browser/workViewOpenerCover.mjs:222-223`.** The scene chooses the tool:
```js
// The Lab opens on its list. The Transformations Lab, which no scene of MATH_TOOLS_LAB_SCREEN has, is chosen here
// (and its Work View closed, where it opens on its own).
const openFirstTool = async () => {
  await page.locator('aside.mm-tools-lab-list').getByRole('button', { name: 'Transformations Lab', exact: true }).evaluate((button) => button.click());
  await settled(page, 1200);
  await closeWorkView();
};
const scenes = [{ id: 'transformationsLab', run: openFirstTool }, ...MATH_TOOLS_LAB_SCREEN.scenes];
```

**Change 2, `tests/browser/accessibilityTeacherScreens.mjs`, at the end of `openMathToolsLab`.** The program code is now folded away, and the accessibility check does not read what is folded. No scene opens the fold, so those two boxes would lose their check. Open it in this scene:
```js
await page.locator('.mm-tools-lab-tool details > summary', { hasText: /^Technical details$/ }).evaluate((summary) => summary.click());
await page.getByRole('heading', { name: 'Capability Contract' }).waitFor({ timeout: 10_000 });
```
Tried: `teacher-math-tools` passes at both sizes with the fold open, with 0 findings.

**The rest is sound.**
- **No expectation moved.** One comment changed and one assertion was added.
- **On screen, today's view:** main opens a full-screen tool over the page. The patch opens on 27 list buttons and "Choose a tool from the list to try it." The fold opens with the keyboard.
- **My breaks:** a tool that opens itself, a fold that starts open, and a scene that does not choose its tool each turn a test red.
- **First load by content: 0**, no file on it changed. The ledger passes.

### classes-before-repairs: a failed read is now out of sight
My earlier change is in as I wrote it. The alert is at 248 px and "Create a class" at 352 px. `textAlign: 'left'` is right.

The lane's flag is a **condition, not a row**, because the patch causes it. I made the read of the crash counts fail:

| | Where the error shows | The page also says |
|---|---|---|
| Main | 536 px, in view | "No failures have been reported." |
| The patch | **4,348 px**, out of view | the same, just above it |
| With the change | 233 px, in view | nothing false |

An owner who sees no alert at the top takes it that nothing failed.

**The change, `src/components/admin/PlatformHealth.jsx`:**
1. Just before `{children}`: `{error && mode === null ? <p role="alert" style={{ ...muted, margin: '0 0 14px', textAlign: 'left', color: 'var(--mm-error-text)' }}>Crash counts could not be read: {error}</p> : null}`
2. The "No failures" line: `!summary.issues.length && busy === '' && mode !== null`
3. The error in the Crash reporting box: `error && mode !== null`, so it is not said twice.
4. `tests/platform/adminClassesBeforeRepairs.test.mjs`: put `'error && mode === null'` in the `order` list between the alert and `{children}`.
5. The ledger records for those lines.

Tried 1 to 4: both tests pass, and the page is as in the last row. "Crash counts could not be read:" is new wording, for the owner's yes with the rest.

### The two confirmed
- **`demo-plain-words`:** only "Graded assignments" became "Graded results".
- **`this-week-for-a-teacher`:** only the note changed, and it is true: the sentence no longer names the test, and the line above still shows the test's code name.

**Not finished:** the whole platform suite on row 162. My own time limit stopped it before it reported anything, so I claim nothing from it; that run stays the lane's.

**For the owner:** "Math Tools would open on its list of tools, not on a full-screen tool, and the program code would be folded under *Technical details*. Yes?" And: "If the crash counts cannot be read, may the top of Administration say *Crash counts could not be read:* and the reason?"

## Late Test answers, the re-cut: all four CONFIRMED

**Covers:** `claude/lane-review-student-chromebook-day` @ `b2ba064d3`, `slice-patches/on-5f52032a5/`. The files are the same at the lane's newer trees.

| Slice | sha256 | Tree on `5f52032a5c5c` | Tree on `e9327740c` | Verdict |
|---|---|---|---|---|
| 1 CALLABLE | `3728e49e06d1` | `14b5a35ee612` | `a1989951f7b5` | **CONFIRMED** |
| 2 TEACHER-ROW | `96d89d89963f` | `fa7740dab5a4` | `b9d51e99279d` | **CONFIRMED**, once the owner says yes to its new words |
| 3 DEVICE-COPY | `4e89439640cb` | `cdd9433b93a7` | `4b478e8c0fd5` | **CONFIRMED** |
| 4 STUDENT-WORDS | `c481ff1728cb` | `6a649c0e4ad5` | `6a1f5f545dcf` | **CONFIRMED**; its words still wait for the owner |

Every tree is the lane's. I compared every changed line with the set I read before.

- **Slice 1:** no code changed; the note is shorter.
- **Slice 2** settles the point I raised. The teacher sees the answer saved in time, then the late one. It does not say which is right. It reads only that student's own sitting.
- **Slice 3** goes further than my change, and rightly: the device's copy no longer looks at the end time at all, so nothing the server says later can replace it. The new browser check pauses the Test after its end, the case I asked for.
- **What that costs, and the note says so:** if a teacher adds time and the student goes offline again before any save gets through, the teacher sees the answer as it stood at the first end. It is not graded either way.

**Your four questions:** a late answer still cannot be graded or replace one saved in time; the first one stays; nobody else sees it; with the switch off nothing changes. The code for all four is what I tested before, but for the lines above.

**I ran:** 402 related tests on the `e9327740c` tree; the late-answer emulator suite, 5 of 5, and all 17 browser checks, on `06dfdc16382a`. The ledger passes on each slice. First load by content on `e9327740c`: 0, no file changed. Four breaks of the new lines each turn a test red: the copy replaced; the answer saved in time never sent; the late answer shown as the graded one; a question left blank counted as answered. **Not run:** the whole suite, a Retest.

**The storage-refusing browser:** a follow-up is right. A late answer is not kept there, as on main today, so nothing gets worse. It should land before the switch goes on for anyone.

**For the owner:** "Beside a late answer, may the teacher's row say *Saved in time, and already graded:* or *No answer to this question was saved in time.*, and *Arrived late, not graded:*?"

## An exit ticket put back while its timing is off

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `EXIT-TICKET-BACK-UNTIMED` | `024f605158ad` | `4fb874a9faaf` | **TAKE WITH ONE CHANGE** (a test line), then once the owner says yes to the words |

**Covers:** `claude/lane-polish-fixes-assignments-library` @ `77acdda99`, on main `06dfdc16382a` over `EXIT-TICKET-TIMING-ENDS` (`864c9a38683a`). I rebuilt the tree and it is the lane's. Both also apply on `44403d0d1fe9`.

**The notice shows exactly when it should, and nothing else changes.** I ran the real save code with and without the patch on the 47 lesson files with an exit ticket: timing off, on, absent or empty; the ticket there or taken out; and six kinds of edit. That is 2,256 saves.

- **What is written is identical in all of them**, by both write routes.
- **The notice shows in the 141 saves** where a lesson with its timing off gets its exit ticket back: alone, with a weight change, and with a live repair. It shows in none of the other 2,115.
- With no timing setting stored at all, the timer turns on by itself when the ticket returns, and the notice rightly stays silent.

**Is "students can open it at any time" true?** Yes, while the lesson is open. By reading, neither the page nor the server's marking holds an untimed exit ticket back. The lane saw a student open one during the Warm-Up.

**One thing the sentence does not say, the same on main today:** on the lesson's day the server still closes the exit ticket at its usual time, even with timing off. I ran its rule for the closing time: 9:45 for a class that ends at 9:50, with timing on or off. By reading, that is when an answer typed but not handed in is submitted for the student. I did not run that job. That is not this patch's to fix, but it is worth a row, because "timing off" does not mean that to a teacher.

**A Library copy** gets the notice too, though it has no students yet. I would keep it: its timing stays off when the copy is assigned.

**The change.** Nothing tests a lesson that has no exit ticket and still has none after the save. I made the notice show there and all 13 tests stayed green. In `tests/platform/exitTicketTimingAfterEdit.test.mjs`, in the last test, before `const timed = await emptied();`, add:

```js
  assert.deepEqual((await save(await emptied(), (questions) => questions)).notices, [], 'a lesson that still has none');
```

Tried: 13 pass, and it goes red on that break.

**Also:** the 13 tests and the ledger pass, three other breaks of mine went red, first load by content is 0. **Not run:** a browser; the lane has a picture of the notice.

**For the owner:** "When a teacher puts an exit ticket back while its timing is off, may MathMaster say: *Exit ticket timing is still off. This lesson has an exit ticket (DOL) now, but students can open it at any time; to open it only at the end of class, turn its timing on in Review / Edit Setup.*?"

## The Action Center sentence, cut again

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `ACTION-CENTER-EMPTY-WORDS` | `2e02a29506c3` | `be20cbc8c2e8` | **CONFIRMED**; TAKE once the owner says yes |

**Covers:** `claude/lane-polish-fixes-teacher-data` @ `7f975567f`, on main `44403d0d1fe9` after `ACTION-CENTER-TABLE` (`5cc2b7d3df14`, unchanged). I rebuilt the tree and it is the lane's. It replaces `120a72b2f5b1`, read in the section below. Difference only.

- With no filter chosen the screen now says **"No open actions to show right now."**, the sentence I asked for. The old one is nowhere left in the code, the tests or the notes. The only product change is those words.
- The note and the new test say why it does not promise that nothing is waiting.
- 13 tests and the ledger pass. With the wait for grade exports taken out, both the changed test and the new one still go red. The browser journey looks for both sentences.

**Not run again:** the browser journey, which I ran on the cut before this one.

**For the owner:** "When no filter is chosen and the list is empty, may the Action Center say *No open actions to show right now.*?"

## Top twenty, second set, and one Action Center sentence

| Patch | sha256 | Tree on `06dfdc16382a` | Verdict |
|---|---|---|---|
| `classes-before-repairs` (159) | `1ab87f4bfcc5` | `7f00710ece90` | **TAKE WITH ONE CHANGE**, then once the owner says yes |
| `demo-plain-words` (143) | `8140706f9df8` | `0bd789a3d56e` | **TAKE** once the owner says yes |
| `path-coverage-words` (152, 160) | `8be2387f0bda` | `f23103209803` | **TAKE** once the owner says yes |
| `this-week-for-a-teacher` (321) | `3365d96f2b85` | `b167b0821eec` | **TAKE** once the owner says yes |
| `graded-means-finished` | `5652f4fce5b7` | `2c39e90a92e4` | **TAKE** once the owner says yes |
| `ACTION-CENTER-EMPTY-WORDS` | `120a72b2f5b1` | `01be2bedf393` on `44403d0d1fe9`, over `ACTION-CENTER-TABLE` | **TAKE WITH ONE CHANGE**, then once the owner says yes |

**Covers:** `claude/lane-polish-top-twenty` @ `052dcdc01` and `claude/lane-polish-fixes-teacher-data` @ `4b60561d8`. I compared main and the patches on the made-up school at 1366 by 768, behind my network block.

### classes-before-repairs: it buries the crash alert
It moves the box that shows crashes to the bottom of the page. The code beside the moved line says that box is there so "the owner sees a crash alert on opening Administration". I put one failure in the made-up school that needs a look today:

| | Alert | "Create a class" |
|---|---|---|
| Main | 348 px down, in view | 3,307 px |
| The patch | **4,160 px down** | 254 px |
| With my change | 248 px, in view | 352 px |

**The change:**
1. `src/components/admin/PlatformHealth.jsx`: `export default function PlatformHealth({ children = null })`. The `summary.alerts.length ? (<div role="alert" …>) : null` block moves, unchanged, from inside the first section to the top of the returned `<div>`, followed by `{children}`.
2. `src/app/teacher/administrationView.jsx`: `<><ClassesAdmin /><PlatformHealth /></>` becomes `<PlatformHealth><ClassesAdmin /></PlatformHealth>`.
3. `tests/platform/adminClassesBeforeRepairs.test.mjs`: the last pattern matches that line, and the test also asserts that in `PlatformHealth.jsx` `role="alert" style` comes before `{children}`, and that before `id="platform-health-today"`.
4. The ledger records for those lines.

Tried 1 to 3: the test passes, and on screen the alert is first and classes come next. With no failure today the page is as the lane made it.

Otherwise the patch only moves boxes: the same 48 controls and the same 37 buttons, and who can open the page does not change.

### ACTION-CENTER-EMPTY-WORDS: the sentence can be false
Your question was whether "Nothing is waiting here right now." can show while something is waiting. **It can.** The screen waits only for grade exports. Family follow-ups, support events, discipline rows and retests load on their own, and the screen is not told when one is late or fails.

I made a school whose one open item is an overdue family follow-up:

| Family contacts load | The patch says |
|---|---|
| Normally | the row is there |
| Six seconds late | "Nothing is waiting here right now.", then the row appears |
| Fails | "Nothing is waiting here right now.", for good |

Main has the same gap, but "No open actions match these filters." promises less.

**The change:** a sentence that stays true, such as **"No open actions to show right now."**, in the five files that hold the line. Tried: all 13 tests pass. Telling the screen when the other four are late or have failed is the real cure, and a row of its own.

**The two existing checks still protect what they did.** With the wait for grade exports taken out, both the changed one and the new one go red. The browser journey passes at both sizes and looks for both sentences.

### The other four
- **`demo-plain-words`:** the same 10 controls and the same numbers on the page; it shows a teacher nothing new. One wording to fix or accept: the overview reads "14 Assignments" and "58 Graded assignments". The 58 are results, one per student and lesson. "Graded results" would be right.
- **`path-coverage-words`:** nothing is hidden and no count changes. The table has 10 cells that said "Needs work" and has 10 that say "Not available yet", in the same red; every other state matches one for one, and the total stays 48. The two existing tests check the same things as before: one finds the folded section by its new title, the other the table by its new name. **Older than this patch:** the total counts 48 missing supports and the table shows 10 of them. Translation, glossary, graphic organizer and large text have no column.
- **`graded-means-finished`:** every percent on the student's Grades page is the same. "3 graded" becomes "2 graded, 1 in progress". By reading, work in progress is always inside the old count, so the two always add up to it.
- **`this-week-for-a-teacher`:** every reason the planner can give has words, and an unknown one still shows. One thing is lost: the student's sentence names the test ("Your … is coming up"), and the teacher's says only "a test". I read this one and ran its tests; I did not open it on screen.

**Also:** each patch's tests and ledger pass. First load by content, the five second-set patches together with my change: 0. **Not run:** the whole suite, a phone.

**For the owner,** each on its own yes: the words and the order in the tables above, plus: "May the Action Center say *No open actions to show right now.* when no filter is chosen?"

## Three re-cuts on main `44403d0d1fe9`

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `assignment-panel-presence` | `27b5f382d742` | `28cb6e5a4c33` | **CONFIRMED** |
| Solver 4, the teacher's setting | `9991bc218d52` | `3cb972b6d54a` | **CONFIRMED as a re-cut** |
| Solver 5B, the panel | `9299ae39dcb7` | `568f0d56bedb` | **CONFIRMED as a re-cut** |

**Covers:** `claude/lane-review-teacher-first-hour` @ `055911b67` and `claude/lane-solver-anywhere-design` @ `0cf1f6efd`, `slice-patches/restack-44403d0d/`. I rebuilt the trees and they are the lanes', to the last of the twelve solver slices (`ad942a59c221`). Difference only. **I have not read solver 4 and 5B in full.** I confirm only that each re-cut says the same as the cut before it.

- **`assignment-panel-presence`:** every line of product, test and note is the one I read. Only the ledger record for `AssignmentHub.jsx` differs: main's 9 rows are all there and the patch adds its 3, sorted. Its 3 tests and the ledger pass.
- **Solver 4 and 5B:** every added and removed line of code, test and note is the same, in the same order. Only ledger records and places differ. The other ten patch files are byte for byte the ones I had. The ledger passes for both.
- **#918 is whole.** With all twelve on, `assignmentAiService.js` and `LessonPreflightModal.jsx` differ from main only by added lines, and every line #918 put in them is there, in order. Its own test passes 6 of 6, so the Honors builder stays off, and the two other tests it changed pass too.

## Number boxes, cut again: read as a new change

| Patch | sha256 | Tree on `06dfdc16382a` | On `44403d0d1fe9` | Verdict |
|---|---|---|---|---|
| `NUMBER-BOX-KEEPS-TYPED-WORDS` | `6c08c163a3b5` | `701ecbc00c71` | `759f95e5ae62` | **TAKE** once the owner says yes |

**Covers:** `claude/lane-answer-checker-survey` @ `36d0eaa09`. The tree is the lane's. My "times" change is met: the lane was right that the one word was not enough.

**What I typed**, into the real boxes on main and with the patch, behind my network block, then marked by the lesson's grader and the server's:

| Answers | Marks | Right on main, wrong now |
|---|---|---|
| My earlier 3,587 | 972,309 | **1**: "2Theta" with a capital, where the answer is 2θ |
| 5,083 new ones: 238 words after four numbers, 22 values joined by "times" in every spacing, products and formulas | 6,633 | 303, every one with a letter in the answer (below) |

- **No word turned into a sign that main left alone.** I looked for this in all 8,670.
- **The 303 all need an answer that holds e, x, i, r, h, θ or "cm" as a letter**, such as "etimes3" for 3e, "3timesx" for 3x, "2pirh", "pi theta". No answer made only of digits, π, roots and logs was lost.
- **No number box in the content has such an answer.** I searched every lesson and bank file: 1,875 number boxes, none with a letter in its key. Generated answers are the lane's count.
- **The secure Test box** sent exactly what the lesson box sent, for all 5,083.
- **Editing holds:** backspacing, filling a numerator later, typing slowly, adding to a stored answer. One small difference: "2pies" with three backspaces leaves "2p"; main leaves "2".

**Still shown as a sign, none worse than main:** one-word units that stop where a product could, such as pint (πnt), pie, pig, pin and pit. "3 pints" is right; "1 pint" shows as 1πnt. The lane's note says one word of its 220 is still garbled, which is true of its list, not of all words.

**Also:** the lane's 4 tests and 46 related ones pass, five breaks of my own each went red, first load by content is 0, the ledger passes. **Not run:** the lane's own browser check on this cut, a phone.

**For the owner,** unchanged: "In a number box, *40 visitors* would stay as typed, instead of turning into 40visit∨s. This narrows your 18 December decision to keep the editor's shortcuts, for number boxes only. Yes?"

## Secure Test: two patches for the open tools

| Patch | sha256 | Tree on `5f52032a5c5c` | On `06dfdc16382a` | On `44403d0d1fe9` | Verdict |
|---|---|---|---|---|---|
| 1. `TEST-TOOLS-ROOM-REMEASURED` | `b5e6b8a6ec24` | `1120cf39c5e7` | `5c639ef16460` | `88bb2374d433` | **TAKE** |
| 2. `TEST-QUESTION-KEEPS-READABLE-WIDTH` | `82723d9050e9` | `da083d7fcf6c` | `3081e29094de` | `ab4c4bcfbc1b` | **TAKE WITH ONE CHANGE** (tests only), then once the owner says yes |

**Covers:** `claude/lane-secure-test-squeeze` @ `be2964f99`. The trees on `5f52032a5c5c` are the lane's. **Both apply cleanly on both newer mains.** I ran them on `06dfdc16382a`; on `44403d0d1fe9` only the three tests nearest the change, which pass.

### Nothing a student did is lost
I walked a secure Test in the browser with patch 1 alone, then with both, behind my network block: 768 by 1024, 820 by 1180, and 1366 by 768 at 150% text. I worked in a tool question, opened the calculator, typed a graph, turned the screen and back, closed it, went on, typed an answer, opened the calculator over it and closed it.

| | Result, the same with and without patch 2 |
| --- | --- |
| The three answers in the tool question | kept |
| The calculator's line, through both turns and on the next question | kept |
| A typed answer with the calculator opened over it | kept, and saved as the draft |
| Keyboard focus after turning the screen | still in the calculator |
| Escape | closes it, focus back on its button |
| Tab, with the calculator over the question | goes round the calculator and the Test's bar, never onto the hidden question |
| Violations recorded | 0, and the Test stays in progress |

The lane's own checks repeat for me: 12 of 12 moves, 354 of 354 widths, 86 of 86 keyboard checks. The last includes "no departure from the test is recorded".

### What a secure Test allows or records does not change
Neither patch touches full screen, leaving, saving, or which calculator is offered. Four files of the built site change, all of them the tools' own. First load by content: 0 on all three pages.

### With other patches
- **Row 33, before and after:** both orders give `37bef069d326`, the lane's tree. On it, 12 of 12 and 354 of 354.
- **`STAAR-REFERENCES-WINDOW-FITS-ALONE`, before and after:** both orders give `790a417be056`, the lane's.
- **STAAR mode itself:** by reading, it has its own windows and takes only the sheet's contents from these files, so nothing there moves. I did not open it.

### The change to patch 2
Three things it promises are held only by a check that is run by hand: the sheet's scroll place, one tool staying when two stop fitting, and the assignment calculator still floating. I broke them four ways and every automatic test stayed green. At the end of `tests/platform/examToolLayout.test.mjs`, add:

```js
test('what a student keeps when a tool gives way: the sheet\'s place, the tool in use, and a calculator that floats', () => {
  const read = (name) => executableSource(readFileSync(new URL(`../../src/components/assessment/${name}`, import.meta.url), 'utf8'));
  // Drawn in a browser by tests/browser/secureExamToolRoom.mjs, which is run by hand.
  const kept = region(HOOKS, 'export const useKeptScroll = (panelRef, open) => {', '\n};\n', 'useKeptScroll');
  assert.match(kept, /if \(!settling\) placeRef\.current = panel\.scrollTop;/, 'the place is kept as the student scrolls');
  assert.match(kept, /if \(settling\) panel\.scrollTop = wanted;/, 'and set again on opening');
  for (const name of ['SatReferenceSheet.jsx', 'AssignmentReferenceSheet.jsx']) assert.match(read(name), /useKeptScroll\(panelRef, open\);/, name);
  const room = region(HOOKS, 'export const useExamToolRoom = (', '\n};\n', 'useExamToolRoom');
  assert.match(room, /if \(examToolsFitSideBySide\(window\.innerWidth, readTextScale\(\)\)\) return;[\s\S]*document\.activeElement\?\.closest\?\.\(EXAM_TOOL_PANEL_SELECTOR\)[\s\S]*lastOpenedRef\.current;\s*window\.dispatchEvent\(new CustomEvent\(EXAM_TOOL_OPEN_EVENT, \{ detail: \{ tool \} \}\)\);/, 'two that stop fitting leave the one in use');
  assert.match(read('GraphingCalculatorPanel.jsx'), /const narrow = useNarrowScreen\(layout === 'floating'\);/, 'an ordinary assignment\'s calculator still floats from 720');
});
```

Tried: it passes, and goes red on all four breaks. Two other breaks of mine were already caught.

### The upright tablet, plainly
I opened a question that gives four data points and asks for a number worked out from them, at 768 by 1024.

- **Today:** the calculator takes the left 480 pixels. The question is a thin column beside it, but the student can read the task, see the points and type the answer while the calculator is open.
- **With the patch:** the calculator fills everything under the black bar. The student sees the clock, the question number, Mark for review and the calculator's button. **They see none of the question: not the task, not the points, not the answer box.** They must remember the numbers, or close and open the calculator for each. Nothing they entered is lost.

**It is not only tablets.** A Chromebook zoomed to 175% in the browser has a window about 780 wide and would get the same. A student who zooms because they see poorly would then lose sight of the question. Text size set in MathMaster is different: at 1366 wide the tool stays beside the question, and the question gets wider.

**For the owner,** as two questions, because the answers may differ:
1. "For students using large text on a Chromebook, may one tool be open at a time, so the question stays wide enough to read?" I would say yes.
2. "On an upright tablet, or a Chromebook zoomed far in, should the calculator cover the whole question until it is closed? Today the question stays beside it as a thin column that can still be read." I would say no: copying numbers into the calculator is what it is for. A no needs another cut.

Both also apply to the reference sheet on ordinary assignments.

### Not run
STAAR mode on screen, a teacher's own Test on the emulators, Safari, Firefox, a real tablet or Chromebook. The Test's long navigation walk gave 531 passes and 33 misses: 2 are the full-screen stop the lane describes, which I did not run on main, and 31 are font files my scratch copy could not serve. The ledger passes for each patch, and 430 related tests pass.

## Teacher data: three re-cuts

| Patch | sha256 | Tree on `06dfdc16382a` | Verdict |
|---|---|---|---|
| `TEST-CHECKS-FOLD` | `a0b95c2dde23` | `f601b4c2b4d0` | **CONFIRMED** |
| `ANALYTICS-FITS-THE-CLASS` | `37d4340a88d4` | `e119fb021cf3` | **CONFIRMED** |
| `GRADES-DETAILS-QUESTION-TEXT` | `f5eba2b77e3d` | `0b087c25a2cc` | **CONFIRMED** (a note only) |

**Covers:** `claude/lane-polish-fixes-teacher-data` @ `0211fb7fb`. The trees are the lane's. Difference only; each is still TAKE once the owner says yes.

- **`TEST-CHECKS-FOLD`** has my change. Its new test runs the screen's own rule on real preflight results, which is better than the pattern I gave. On screen: an all-passed Test folds, the ✗ on an optional Review is in view, and a blocked Test is open.
- **`ANALYTICS-FITS-THE-CLASS`** has my change and a test for it. On screen, an Algebra II class with no Algebra I evidence has no table and an Algebra I class has one. I could not show the third case on screen, an Algebra II class with real numbers: the made-up school has no such evidence and my attempt to add some did not register. The new test covers it.
- Tests and the ledger pass for all three.

## Six patches for the teacher's data screens

| Patch | sha256 | Tree on `06dfdc16382a` | Tree on `5f52032a5c5c` | Verdict |
|---|---|---|---|---|
| `TEST-CHECKS-FOLD` (row 147) | `b2b65a8a4cdb` | `56a1c789394e` | `92a9f3e0da79` | **TAKE WITH ONE CHANGE**, then once the owner says yes |
| `ANALYTICS-FITS-THE-CLASS` (154) | `5512eafef7b3` | `f775d7cf6cda` | `1058e69a22e0` | **TAKE WITH ONE CHANGE**, then once the owner says yes |
| `PARENT-CONTACTS-FORM` (158) | `cb89ecb98c02` | `d2f4d6e151eb` | `8fac73058545` | **TAKE** once the owner says yes |
| `GRADES-DETAILS-QUESTION-TEXT` (42) | `6f042d6d9905` | `cf99d84d130f` | `8a896cf5c68c` | **TAKE** once the owner says yes |
| `ACTION-CENTER-NAMES-THE-LESSON` (169) | `56d91d4abcc1` | `df36bfcffeb1` | `81ca57c43a52` | **TAKE** once the owner says yes |
| `TEKS-PATHWAY-TEST` (test only) | `f729392aeb54` | `3e78d752e6d0` | `fdd97acdae18` | **TAKE**, after `TEKS-OPENS-ON-CLASS-COURSE` |

**Covers:** `claude/lane-polish-fixes-teacher-data` @ `5aed0793a`. All six trees on `5f52032a5c5c` are the lane's; it gives none for the new main, so those are mine. `TEKS-PATHWAY-TEST` sits on `TEKS-OPENS-ON-CLASS-COURSE` (`c925ea7b4a2e`), which audit one read and I did not.

I pressed the five that change a screen, main beside patched, on the made-up school at 1366 by 768, behind my network block, from the teacher's side menu.

### TEST-CHECKS-FOLD: it can hide a failed check
The list folds when the Test is not *blocked*. But a check can fail without blocking. I ran the real preflight code and then the real screen (Secure Exams, the Test panel):

| Test | Main shows | The patch shows |
|---|---|---|
| All checks pass | 10 ticks | one line, "Secure preflight passed" |
| Review optional, and no Review section | "passed", with **✗ Review: configured** in view | "passed", and **the ✗ is folded away**, with nothing else said |
| Blocked | list open, error below | the same |

"Every declared family can be privately graded" can fail the same way, though there a warning stays in view.

**The change:**
1. `src/components/teacher/TestCycleControls.jsx:538`: `<details open={blocked}>` becomes `<details open={blocked || (preflight.checks || []).some((check) => !check.passed)}>`.
2. `tests/platform/testChecksFold.test.mjs`, the first `assert.match`: its pattern becomes `/^<details open=\{blocked \|\| \(preflight\.checks \|\| \[\]\)\.some\(\(check\) => !check\.passed\)\}>\s*<summary /`.
3. The ledger record for that line is written again.

Tried 1 and 2: the test passes. On screen the ✗ is in view again, an all-passed Test still folds to one line, and a blocked one is unchanged.

### ANALYTICS-FITS-THE-CLASS: it can take real numbers off the page
It shows the same students and changes no figure. For an Algebra II class with no Algebra I work, the empty table goes, as intended. But the rule reads only the class's course. **An Algebra II class that has done Algebra I work has real numbers in that table, and they vanish.** I ran it with one such student: 71% and 62% on main, no table with the patch. The lane's own page says a demo Algebra II class shows 42 Algebra I questions on the TEKS screen, so such classes are to be expected.

**The change:**
1. In `src/components/analytics/TeacherAnalyticsDashboard.jsx`, the `algebraOne` line becomes:
```js
  // A class in another course that has done Algebra I work keeps the table: its numbers are real.
  const algebraOne = !courses.length || courses.includes('algebra1')
    || Object.values(analytics.strandAverages).some((strand) => strand.evidenceCount > 0);
```
2. In `tests/platform/analyticsFitsTheClass.test.mjs`, before "both halves of the page start at the left":
```js
test('a class in another course that has done Algebra I work keeps the table: its numbers are real', async () => {
  const Dashboard = (await loader.ssrLoadModule('/src/components/analytics/TeacherAnalyticsDashboard.jsx')).default;
  const { DistrictAnalyticsView } = await loader.ssrLoadModule('/src/components/analytics/DistrictAnalyticsView.jsx');
  const { output } = mount(Dashboard, { students: [{ id: 's0' }], masteryProfilesByStudentId: { s0: { teks: { 'A.5A': { mastery: { estimate: 62 } } } } }, learningProfilesByStudentId: { s0: { courseId: 'algebra2' } } });
  assert.ok(strands(DistrictAnalyticsView(findElement(output, (element) => element.type === DistrictAnalyticsView).props)));
});
```
3. The ledger record for that hunk is written again.

Tried 1 and 2: all pass, the new test is red on the lane's code, and the empty table still goes.

### PARENT-CONTACTS-FORM: layout only
- **What is stored is the same.** I filled every box and saved, on main and with the patch. The two records have the same fields and the same values, apart from times and ids. Nothing new is written, so the data map needs nothing.
- **Who sees it is the same.** The diff touches styles, one class name and nothing that reads or saves. The history list still draws what it drew.
- **The look:** two date boxes stood 3 pixels outside the card on main; now all seven sit inside it on one edge. "Message a family" still opens the message.
- **A gap that was there before:** no test in this patch notices if the Notes box saves into Outcome. I broke it and nothing here went red. I did not look for one elsewhere, and I ask for no change.

### GRADES-DETAILS-QUESTION-TEXT: the right text, and no grade moves
- **The text is what the student read.** I took all 1,729 questions of the 57 lesson files. The patch shows text for 1,227 and none for 502. For each of the 1,227 I made the question for eight students, with retries: the prompt was the stored text every time, and nothing beside it differed.
- **On screen** (Grades, Algebra I Period 1, Slope Foundations, Details): six cards, each with its own question. Every score, try count, time and button is the same as main's. It is drawn from the lesson already open on that page, for the student already chosen.
- **One limit:** if a teacher repairs a question after a student answered, the page shows the repaired words. The older question types that draw their own numbers are in none of those lessons, so I did not check them.

### ACTION-CENTER-NAMES-THE-LESSON
Same three rows, same order, same buttons. Two rows of one class that differed only by date now name their lessons.

### TEKS-PATHWAY-TEST
Green with its course patch, and red when I put main's screen back.

### What else I ran
- **The lane's tests** pass for all six. **My own breaks:** eleven, ten red; the green one is the Notes box above.
- **First load by content**, the five together: 0 on sign-in, student Home and teacher Home. Only the five screens' own files differ.
- **The ledger** passes for each patch.

**Not run:** the whole suite, a phone, the new teacher view, a real Test's preflight from the server (I fed the real panel results made by the real preflight code).

**For the owner,** each on its own yes:
1. "May a Test's passed checks fold into one line, with the list open whenever a check has failed?"
2. "May Analytics leave out the Algebra I table for a class in another course with no Algebra I work?"
3. "May the Parent Contacts form line up, with nothing about what it saves changed?"
4. "May a student's page in Grades show each question's text, except where students got different versions?"
5. "May each Action Center row name its lesson?"

## Two re-cuts: solver 5D, and exit ticket timing

| Patch | sha256 | Tree on `06dfdc16382a` | Verdict |
|---|---|---|---|
| Solver 5D | `78cde004d7cf` | `7d14c777ce54` | **CONFIRMED** |
| `EXIT-TICKET-TIMING-ENDS` | `864c9a38683a` | `1c0f5a8766aa` | **CONFIRMED**; TAKE once the owner says yes |

**Covers:** `claude/lane-solver-anywhere-design` @ `ebe838b98`, `slice-patches/restack-06dfdc16/`, and `claude/lane-polish-fixes-assignments-library` @ `f64802213`. Both on main `06dfdc16382a`. I rebuilt both and the trees are the lanes'. Difference only.

**Solver 5D.** My assertion is in, with a new test that a quiz does not pass the cheap first check. I broke both again: handing Live Challenge the settings turns one red, and letting a quiz through turns the other red. No product file differs from what I read. **The other eleven patch files are byte for byte the ones I had**, and the last tree of the twelve is `64f63879c654`, the lane's. I read only 5C, 5D and 5E of them.

**`EXIT-TICKET-TIMING-ENDS`.** Product code is the same as in `643fa6abfeb8`, which I read (section below). The lane wrote its own tests for the live route: a changed weight, a live repair, and a weight with the exit ticket kept. **They do what my change asked for, so mine is not needed.** When the transaction drops the new field, two of them go red. Every test file that uses the shared helper passes (16 tests), and the ledger passes. The longer note matches what I saw in the browser.

**Not run in a browser by either of us:** the live-repair route. I ran it through the real save code on 47 lessons, where it wrote the same as the weights route.

## Exit ticket timing ends with the last exit ticket (`EXIT-TICKET-TIMING-ENDS`)

**Verdict: TAKE WITH ONE CHANGE (tests only), then once the owner says yes to the words and the change.**

**Covers:** `claude/lane-polish-fixes-assignments-library` @ `a30f2d8dd`, `slice-patches/assignments-library/EXIT-TICKET-TIMING-ENDS.patch`, sha256 `643fa6abfeb8`, on main `06dfdc16382a`. I rebuilt the tree: `74bd6d5e9af5`, the lane's.

### The route the lane did not test: it works
A save that also changes a grade weight, or carries a live repair, is written in a transaction. I ran the real save code of main and of the patch side by side on all 57 lesson files in the repository. 47 of them have an exit ticket.

| What the teacher saved | Lessons | Patch against main |
|---|---|---|
| Last exit ticket out, plain save | 47 | timing off, teacher told once, everything else identical |
| The same, with a grade weight changed | 47 | the same |
| The same, with a live repair | 47 | the same |
| The same, with a graph window repair | 47 | the same, and no student record written |
| One exit ticket left | 47 | **write identical to main** |
| Exit ticket swapped for a new version | 47 | **write identical to main** |
| Nothing, another question out, or a weight only | 47 | **write identical to main** |
| Nothing, another question out, or a weight only, in a lesson with no exit ticket | 9 | **write identical to main** |

One file, a Test Cycle, is refused by both in the same words. The student record written with a weight or a repair is the same on both sides.

I also did it on screen at 1366 by 768: Assignments, the ⋮ menu, edit the questions, all three exit ticket questions of a radicals lesson excluded and one weight changed, Save, Recalculate Grades. Both messages appear and the lesson is stored with its timing off.

**The change.** No test holds that route: I made the transaction drop the new field and all 7 tests stayed green. Three additions:

1. At the end of `tests/platform/helpers/recordingWritesFirebase.mjs`:
```js
// A transaction reads the one document a test puts here, and its updates are kept with the others.
export const live = { document: null };
export const runTransaction = async (_db, work) => work({
  get: async () => ({ id: live.document?.id, exists: () => live.document !== null, data: () => live.document }),
  update: (reference, data) => { updated.push({ path: reference.path, data }); },
});
```
2. In `tests/platform/exitTicketTimingAfterEdit.test.mjs`, in `save`, before `const count = …`:
```js
  app.recording.live.document = assignment;
```
3. In the same file, before the test "one exit ticket question left":
```js
test('the same save also changes a grade weight, so it is written in the live transaction: the timing goes off there too', async () => {
  const heavier = (questions) => questions.map((question, index) => (index === 0 ? { ...question, questionWeight: (Number(question.questionWeight) || 1) + 1 } : question));
  const saved = await save(lesson(), (questions) => heavier(exclude(() => true)(questions)));
  assert.equal(saved.data['dol.enabled'], false);
  assert.equal(saved.data['dol.questionIndex'], null);
  assert.deepEqual(saved.notices, [NOTICE]);
  assert.equal(timerSees(saved.after).enabled, false);
});
```
Tried: 8 pass, the new one goes red on that break, and every test file that uses the helper passes (14 tests).

### A student inside the exit ticket when the teacher saves
Driven in the browser at 1366 by 768, behind my network block, with the exit ticket open and an answer typed but not submitted. I put the write that main makes, then the one the patch makes, into the student's open page.

- **On both:** the student is moved to the last Practice question with no message. The typed answer stays saved on the device, the stored record does not change, and there are no page errors.
- **On main:** the page goes on saying the exit ticket is open, with a running clock and "Start the exit ticket", for a question that is now Practice.
- **With the patch:** every word of that is gone.

So the patch makes this moment better. Being moved without a word is there today and is not this patch's to fix.

### Grades, close times and saved work
Where an exit ticket remains, the write is main's, so nothing can change. The server takes a section's close time and its marking from each question's own role and never reads this switch. By reading, one server rule does use it: for a student with reduced work, main now treats the stand-in question as the exit ticket, and the patch ends that. I did not count those plans.

### The lane's choice: only when this edit took the exit ticket out
**Right, with one case left over.** In an older lesson with no exit ticket section, if the teacher takes out the very question that is being timed, another is still timed in its place and nothing is said. I ran it: question 2 out, question 18 timed. Main does the same. A lesson made or set up today cannot get into that state, because both of those saves allow timing only with an exit ticket section. I do not know if any stored lesson is in it. I would not hold the patch for it.

Also left, by design or outside this patch:
- **A lesson already broken this way** stays so, even after another save in the question editor. Saving its setup is what repairs it, as the lane says.
- **Putting the exit ticket back** no longer brings its timing back, as it does on main. The message says so, but only on the first save, not when the question returns.
- **Another door:** the content update screen's "Retire flawed question only" can also take out a last exit ticket. By reading, that server code never touches the timing. Worth a row of its own.

### What else I ran
- **The lane's 7 tests** pass. **Eight breaks of my own:** seven went red; the eighth is the change above.
- **First load by content:** 0 on sign-in, student Home and teacher Home. One built file differs, `workspaceAssignmentActions`.
- **The ledger** passes. Lint: no errors.

**Not run:** the whole test suite, the new teacher view, a phone.

**For the owner:** "When a teacher takes out a lesson's last exit ticket question, may MathMaster turn its timing off and say: *Exit ticket timing is off. This lesson no longer has an exit ticket (DOL), so its timing is turned off; if you add one back, turn the timing on again in Review / Edit Setup.*? Today another question is locked and timed in its place, and nobody is told."

## The five small polish patches, cut again on main `06dfdc16382a`

| Patch | sha256 | Tree | Verdict |
|---|---|---|---|
| `no-skip-link-on-paper` | `987266f006db` | `1051a2c7d62d` | **CONFIRMED**, my change is in; TAKE once the owner says yes |
| `projector-whole-letters` | `985dda6bace6` | `ad98479d9fb3` | **CONFIRMED** (a note added); TAKE once the owner says yes |
| `tied-medal` | `c691bf14dc09` | `978812d273da` | **CONFIRMED** (base only); TAKE once the owner says yes |
| `integrity-box-aligned` | `19031e4bf3ac` | `ddf42794a45b` | **CONFIRMED** (base only); TAKE once the owner says yes |
| `section-shares-add-up` | `b64f3f00d937` | `164e3122428b` | **CONFIRMED** (base only); TAKE once the owner says yes |

**Covers:** `claude/lane-polish-top-twenty` @ `a75d91db1`, each patch on its own on main `06dfdc16382a`. I rebuilt the five trees and each is the lane's. Difference only: the first reading is in the section on number boxes and small polish patches below.

- **Three patches** differ from the ones I read only in the commit line at the top. **`projector-whole-letters`** also gains a note that an older Safari would let a very long name run out of its box. None of the files these five touch changed between the two mains.
- **`no-skip-link-on-paper`** now has `left: 8px` in `src/index.css` and in its test. Putting `left: 0` back turns the test red. In the browser at 1366 by 768, behind my network block, the link waits beside the page, comes into view when a keyboard reaches it, and has 3 pixels of room round its ring.
- **First load by content, `no-skip-link-on-paper`:** +1 byte on sign-in, student Home and teacher Home. Its note now says so.
- **Tests and ledger** pass for all five on the new main.

**Not run again:** the browser checks of the other four; their code is what I drove before. The second set in the same folder is not read.

**For the owner**, one more question beside those below: "Keeping the *skip to content* link off printed pages adds 1 byte to every first load. Yes?"

## Solver button, slices 5C, 5D and 5E

| Patch | sha256 | Tree on `5f52032a5c5c` | Tree on `06dfdc16382a` | Verdict |
|---|---|---|---|---|
| 5C, the button | `53b2e6b323a2` | `72f8f32b838d` | `0c2fde33556c` | **TAKE** |
| 5D, two lines in the student's lesson | `65fa8a2611ab` | `f0f3fdd6a7c4` | `328e7efa2cd6` | **TAKE WITH ONE CHANGE** (a test only) |
| 5E, the owner's preview | `7d828217c2c1` | `aa3bd655c90e` | `a8ef64e513bd` | **TAKE** |

**Covers:** `claude/lane-solver-anywhere-design` @ `545935752`, `slice-patches/restack-5f52032a/`, on top of slices 0 to 5B. I rebuilt all twelve trees on `5f52032a5c5c`: each is the lane's. **They still apply cleanly on main `06dfdc16382a`**, and the 167 related tests pass there too. This verdict is on 5C, 5D and 5E only, not on slices 0 to 5B.

### Switch off
- **5C, 5D and 5E add nothing to the site.** The build of 5E is byte for byte the build of 5B (`diff -r`), on both mains: 783 files on the old one, 784 on the new one.
- **The whole set of twelve is not byte for byte main's.** With names held still, 7 of 740 files differ: the manifest, `AssignmentAiHealth`, `AssignmentIntake`, `AssignmentQuestionEditor`, `LessonPreflightModal`, `assignmentAiService` and `districtProfile`. All of it comes from the slices before 5C (the teacher's checkbox and the district switch).
- **First load by content, all twelve against new main:** 0 bytes on sign-in, student Home and teacher Home.
- **The server** removes the solver mark while the district's switch is off. Taking that check out turned 5 tests red.

### Switch on
First load by content, against `5f52032a5c5c`: sign-in 0, **student Home +70 bytes, teacher Home +70** (compressed). That is a cost for the day the switch goes on, not for this patch.

### Where the button can appear
I opened both locks in a scratch copy and drew one solving question at 1366 by 768 with the properties each screen passes, copied from its code. I then did it again with the lesson's settings handed to the question as well, to see what else holds.

| Screen | As the screen is today | Even if it were handed the settings |
|---|---|---|
| Classwork (the control) | no button until 5D's line hands the settings | button |
| Quiz, and a quiz after results are released | none | none |
| Test role | none | none |
| Secure Test item | none | none |
| Practice item in a secure Test's screen | none | none |
| DOL, Warm-Up, Test Review, Corrections | none | none |
| Teacher's preview | none | none |
| **Live Challenge** | none | **button** |
| **Recovery** | none | **button** |

**So the button cannot appear in a secure Test, a quiz or Live Challenge.** The first two are refused by several checks. Live Challenge and Recovery are held by one: they do not hand over the lesson's settings.

Recovery's one check has a test, which went red when I broke it. **Live Challenge's has none:** I handed it the settings and all 167 tests stayed green.

### The change to 5D
In `tests/platform/solverSupportButtonGate.test.mjs`, in the test "the student's lesson, in a build with the button only", after its last assertion (the `studentOutbox.js` one), add:

```js
  // Live Challenge runs as Practice with no assessment context, so this is all that keeps the button out of it: only the
  // lesson and Recovery (the calculator setting alone, assignmentCalculatorSetting.test.mjs) hand the question that prop.
  const handing = execFileSync('git', ['grep', '-l', '--untracked', '-E', 'assignmentCalculatorMode=', '--', 'src'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').sort();
  assert.deepEqual(handing, ['src/app/student/assignmentWorkspaceView.jsx', 'src/components/student/SectionRecoveryRunner.jsx']);
```

Tried: it passes as the code is, and goes red when Live Challenge hands the settings over.

### What I ran
- **The lane's tests:** 167 pass, none skipped, on both mains.
- **The lane's browser check**, behind my network block: all 12 parts pass, on a phone and at 1366 by 768. They include no button with the setting off, the district off, no calculator, and on a DOL.
- **Eleven breaks of my own.** Nine turned tests red. The Live Challenge one did not (above). The other was letting "quiz" through the cheap first check only: the rules behind it still refuse, so a quiz would fetch a file and show nothing. I ask for no change there.
- **The ledger** passes for each patch against its parent. Lint: no errors, and the same warnings as without these three patches.
- **Pinned tests:** three lines moved to match the new wording of two lines of code. None is looser.

**Not run:** a real Live Challenge room or a real secure Test session with the locks open (I used those screens' properties, not their servers); slices 0 to 5B; anything on a real Chromebook. The switch-on first load was measured on the older main only.

**For the owner:** nothing now. Turning the switch on is a separate decision, and is what would add the 70 bytes.

## Number boxes that keep words, and five small polish patches

| Patch | sha256 | Base | Tree | Verdict |
|---|---|---|---|---|
| NUMBER-BOX-KEEPS-TYPED-WORDS | `01cc006ff6fe` | main `870b3d78159b` | `e1a9f9c5b0b3` | **TAKE WITH ONE CHANGE**, then once the owner says yes |
| `projector-whole-letters` | `ca54f9a28b9a` | main `5f52032a5c5c` | `2e7b750a4d23` | **TAKE** once the owner says yes |
| `tied-medal` | `0155ab2450c8` | the same | `58aa99b62cf2` | **TAKE** once the owner says yes |
| `integrity-box-aligned` | `d686ecfcbe73` | the same | `bd16ce4e90b8` | **TAKE** once the owner says yes |
| `section-shares-add-up` | `9d5ea2fd1d83` | the same | `7815b02e8c1e` | **TAKE** once the owner says yes |
| `no-skip-link-on-paper` | `8672ce7d32c5` | the same | `0eca5eaf5f49` | **TAKE WITH ONE CHANGE**, then once the owner says yes |

**Covers:** `claude/lane-answer-checker-survey` @ `ba1790a56` and `claude/lane-polish-top-twenty` @ `fc81feee0`. The five trees are the lane's. **NUMBER-BOX was cut again while I read it.** I read and drove the first cut (`4de3a366df35`, tree `0b07f89d9443`, the lane's). The new cut drops the two CI files and changes one sentence of its note; every other line is the same. Every browser run was behind my rig.

### NUMBER-BOX-KEEPS-TYPED-WORDS
**"None becomes wrong" is not true.** I typed 3,587 answers of my own into the real number box, on main and with the patch, and marked every pair that differs with the lesson's grader and the server's. The word **"times"** loses right answers:

| Typed | Key | Main sends | The patch sends | Marked |
|---|---|---|---|---|
| 1.5 times 10^3 | 1500 | `1.5\times10^3` | `1.5times10^3` | right, now **wrong**, by both |
| 9.6 times 10^5 | 960000 | `9.6\times10^5` | `9.6times10^5` | right, now **wrong** (lesson's grader; the texts marked, not typed) |
| 2 times sqrt3 | 2√3 | `2\times\sqrt3` | `2times\sqrt3` | right, now **wrong**, by both |
| 3 times pi | 3π | `3\times\pi` | `3timespi` | right, now **wrong**, by both |

It can happen on a real question: `mm_gen_8_8_2C_context-product`, grade 8, gives a count as c × 10^e and asks for a total in a number box. **A secure Test box does the same.**

**The change:** in `src/platform/math/mathInlineShortcuts.js`, add `'times'` to the end of the list `NUMBER_SIGNS`, after `'deg'`. I tried it: none of these is lost, "sometimes" and "timesheets" stay words, the lane's own test passes, and its browser check passes with all 581 typed answers. "40 times" shows as 40×, as it does today. The lane's list of typed answers has no "times" in it, so it needs a few.

The one other loss I found is a capital "Theta" for the key θ. I would leave it.

**What held:**
- **The secure Test box** sent exactly what the normal number box sent, for all 1,657 answers I typed into both.
- **A stored answer** opens as stored, and typing after it works. So do typing slowly, going back to fill a numerator, and backspacing through "pies".
- **Other kinds of box** send what main sends, by the lane's check, which I ran with the change in.
- **First load by content:** 0. The ledger passes. 82 related test files, 739 tests, all pass on the new cut.

**For the owner:** "In a number box, *40 visitors* would stay as typed, instead of turning into 40visit∨s. This narrows your 18 December decision to keep the editor's shortcuts, for number boxes only. Yes?"

### The five
The lane's browser checks, run by me at 1366 by 768: on main every row is red, and with the five together every row is green. I looked at the pictures too.

- **projector-whole-letters.** The champion's name lost 5 px at the foot and the room title 2; now neither loses any. The two-line title no longer lies on itself. A long name still ends in dots.
- **tied-medal.** "T-1st" stays on one line. A place held alone keeps its round medal.
- **integrity-box-aligned.** Labels share one left edge and lists another. No word, choice or button changes.
- **section-shares-add-up.** **It never shows a total other than 100, and it changes no grade.** I put 388,833 mixes of weights through it: every one adds to 100, no share is a whole point off, and a bigger section never shows less than a smaller one. On main 50,116 of the same mixes did not add to 100. It works on a copy, after the grade is made, and only the printed percent changes. Two sections of equal weight can print one apart, such as 7% and 6%, as the lane says.
- **no-skip-link-on-paper.** On main "Skip to main content" was printed twice; now it is not printed. **But the blue ring round the link is cut off at the left edge of the screen** when a keyboard reaches it, because the link now sits against the edge.

**The change for `no-skip-link-on-paper`:** in `src/index.css:520` write `left: 8px` in place of `left: 0`, and the same in the last line of `tests/platform/skipLinkNotPrinted.test.mjs`. I tried it: the whole ring shows, as on main, and the link stays off the paper. It adds **1 compressed byte** to each first load, so that byte is the owner's to accept.

**First load by content, the five together as cut:** 0 compressed bytes; only the style sheet changes. **Also run:** 70 related test files, 779 tests, all pass on the five together; the ledger passes on each. I broke the five patches 8 ways and every one went red.

**Raise only:** cutting a name "sideways only" needs a browser from about 2022 or later. In an older Safari a very long name would run out of its box. Chromebooks are not affected.

**Not run by me:** the full suite, for any of the six.

**For the owner, on the five:** "These change what people see, with no switch: whole letters on the projector, a wider medal for a tie, the integrity box lined up, section shares that add to 100, and no *Skip to main content* on printed pages. Happy with each?"

## The lesson panel's live counts, and z² in Complex Plane: both TAKE

| Patch | sha256 | On | Tree | Verdict |
|---|---|---|---|---|
| `assignment-panel-presence` | `ade47324092d` | main `870b3d78159b` | `b5bb44ecf750` | **TAKE**, once the lane's heavy gates are green |
| COMPLEX-PLANE-POWERS-NOTATION | `b3d016ffc498` | COMBINED-SEVEN, `414a60f53a6c` | `9965d2127137` | **TAKE** once the owner says yes, with COMPLEX-PLANE-NOTATION |

**Covers:** `claude/lane-review-teacher-first-hour` @ `bd01a9634` and `claude/lane-polish-fixes-question-screen` @ `ee93d1544`. Both trees are the lanes'. On main `5f52032a5c5c` the first patch gives `b60de0f64b55`; I built that tree but ran nothing on it. Every browser run was behind my block-and-log rig: no outside host was tried.

### assignment-panel-presence
**(a) Seen on main, and cured.** A class of 30 with 22 at work, 1366 by 768:

| Panel opened from | View | Main | With the patch |
|---|---|---|---|
| Assignments | both | 0 working, 30 not signed in | **22 working, 8 not signed in** |
| Gradebook (another lesson) | both | 0 on other work, 30 not signed in | **22 on other work, 8 not signed in** |
| Home | usual view | 22 working, 8 not signed in | the same |

**(b) Who it reads.** Only the class the panel shows: 30 students, none from the teacher's other classes. The rules do not change. I ran them on the emulator: a teacher may read their own student's record, and is refused another teacher's student and the whole collection. `App.jsx`, `TeacherWorkspace.jsx` and `useTeacherPresence.js` are not touched, and nothing changes in how class lists are fetched.

**(c) What it costs.** My count agrees with the lane's, with two things to add.

| | Reads |
|---|---|
| Opening the panel | 30 |
| Each minute it stays open, 22 at work | 66 |
| Opening it from Home | 0 more: the real Firestore library asks the server once for two listeners on one student |
| After closing | 0: every listener is let go |

- **The rules read too.** For each student they look up who the teacher is, so expect up to about 30 more reads on opening. Home pays the same today.
- **It does not stop when the tab is hidden.** All 30 listeners stay. Home and Classes do the same on main. A panel left open costs about 66 reads a minute until the students stop work.

**Leaving the four boxes out except on Home and Classes is not the better answer.** It would save these reads, but the teacher would lose the "Stuck" list on the screens where they open a lesson. The cost is small and ends with the panel. Stopping while the tab is hidden would be a good later step, for Home as well.

**(d) The Gradebook** had the same fault, because it opens the same panel. This patch cures it.

**(e) Over #908** (`ff80085ef`): the product code applies. Its ledger file already exists there; I joined the 9 and 3 records, sorted by key, and the ledger passes. 208 related tests pass on the two together.

**(f) My own breaks:** 6 of 8 go red: every class listened to; a closed lesson listened to; listeners not let go; counts shown too early; "none could be read" counted as signed out; a redraw on every heartbeat. Two stay green, neither a fault in the patch:
- **Listening with the panel closed.** The test closes the panel by taking the lesson away too, as the app does, so it cannot see this.
- **The last class's answers kept for a moment when the teacher changes class.** No test changes the class. One that does would be worth adding.

**Also run:** first load by content 0, and no file on it changed; 1,122 related tests pass; lint and the ledger pass. **Not run by me:** the full suite.

### COMPLEX-PLANE-POWERS-NOTATION
- The panel says "Compute z²" and "Compute z³", and so does the answer's point, which only a teacher sees.
- **Screen reader:** the heading's name is "Compute z²", with the real raised-two character. I have no screen reader here, so how it is spoken is not checked.
- **Typed answers:** nobody types a power here. The boxes are the real part, the imaginary part and the size. Marking does not change.
- **Browser check:** 24 of 24 pass; with the old code 6 fail. First load by content: 0. The ledger passes against COMBINED-SEVEN. In one pull request with it the records must be written again, as the lane says.
- **Raise only, on main too:** the third box's name comes out as "|z2|", because its small 2 is a plain 2 made smaller. That one may well be read "z 2".

## Late Test answers, four slices: 1, 2 and 4 TAKE; 3 TAKE WITH ONE CHANGE

**Covers:** `claude/lane-review-student-chromebook-day` @ `c0fef5687`, set B (`slice-patches/on-870b3d781/`). Base main `870b3d78159b`. I applied the four in order; every tree there is the lane's. They also apply cleanly to today's main, `5f52032a5c5c`; I built those trees but ran nothing on them.

| Slice | sha256 | Tree | Tree on `5f52032a5c5c` | Verdict |
|---|---|---|---|---|
| 1 CALLABLE | `09f18f941a5b` | `f0d193de254b` | `e94ed28220f9` | **TAKE** |
| 2 TEACHER-ROW | `ae6be49586cf` | `42074991340b` | `175705a20410` | **TAKE**, with one thing to settle before the switch goes on |
| 3 DEVICE-COPY | `52f8009b78ad` | `b20cf10df968` | `e7b7347f2f88` | **TAKE WITH ONE CHANGE** |
| 4 STUDENT-WORDS | `9442085ac207` | `a4aa18f06c4b` | `0a1a89a7daa4` | **TAKE** once the owner says yes to the sentences |

**The same code lines as set A: yes.** I compared the changed lines of each pair. Only one file differs, in slices 1 to 3: the ledger record for `testCycleFunctions.js`. Slice 4 is the same file in both sets. Set A's slices 3 and 4 do not go onto `32a5b9bb41f4` alone; slice 3 also needs pull request 916, as its note says.

Everything is behind `lateTestAnswers`, which is off for every district, today's included.

### The one change, slice 3
`src/components/assessment/SecureExamContainer.jsx:1031`: write `null` in place of `ended.expiresAt`:

`else if (lateAnswersRef.current) keepUnsentAnswers(ended.examSessionId, null, { over: true });`

**Why.** The device's copy is meant to be fixed when the time runs out: "what is typed later does not replace it". It is replaced if the end it was filed under looks different later, and a teacher's pause that begins after the end makes it look different. On the emulator, with a pause after the end, the finish reply gave an end 2.5 seconds later than the real one. The same step on the device copy then swapped "typed in time" for "typed after the end". With `null`, a copy already kept stays, and one is still made if there is none.

I tried it: the 9 device tests and all 15 browser checks pass. **No test catches the fault today**, so the change needs one: a pause after the end, and the first copy stays.

### (1) The callable
- **Who and what:** only a signed-in student, only for a Test their teacher assigned, only their own sitting, only a question that was in it, and only after its time ran out. Another student is told it is not there. The ownership check is made twice, the second time inside the write.
- **It cannot change a mark, reopen a Test or add to a finished one.** With a late answer stored I released the results: the summary, the graded answers and the grade were what they were without it, and the student's review did not mention it.
- **What is stored:** one answer for each question, when it arrived and when the time ran out, beside the question; and a yes/no on the sitting. Two sent at the same moment: one is kept. Its size is held to the same limits as an ordinary answer.
- **For how long:** until the district's data is deleted, as the data map says. **The data map line is true.** The yes/no on the sitting (`hasLateAnswer`) is not named in the `examSessions` row: raise only.

### (2) The teacher's row
- Only a teacher who may manage the Test gets the list; another teacher was refused. The answer is on that student's row only, and a sitting the teacher has replaced is not shown.
- I put 20,000 malformed answers through the code that builds the row: none broke it, and the longest result was 8,700 characters. In a browser, web code typed as an answer is shown as plain text.
- **To settle before the switch goes on: the row does not say when the question already has a graded answer.** I saved a right answer in time and sent a different one late. The row says "1 answer arrived after time ran out. It is not graded." and nothing about the first, which is in the score. A teacher could give credit twice. One more sentence would do it; the words are the owner's.

### (3) The device copy
- **What is kept:** the answer, the sitting's id and two times. No name, no question, no key.
- **When it goes:** when the server has it or refuses it for good, when a later save of that question succeeds, or when the Test did not run out of time. Any copy older than 7 days goes when anyone next opens a Test there with the switch on.
- **The next student on a shared Chromebook sees nothing of it.** Every read is by the sitting's own id. It does stay in the browser's storage until one of the moments above, and signing out does not clear it.
- **Raise only:** if the switch is turned off while a copy waits, the device deletes the copy, because the server's "off" reads as a final no.

### (4) The student's words
| Sentence | True? |
|---|---|
| "Your last answer had not reached MathMaster. Reconnect… and keep this page open." | yes; shown only while a copy is on the device |
| "Your last answer arrived late, so it is not part of your score. Your teacher can see it." | yes, **only with slice 2**, as the lane says |
| "Your last answer has not reached MathMaster. Tell your teacher." | yes; it changes when the answer arrives |

They agree with the Q215 sentence, "turned in with the answers it has saved".

**Finding 25 is still open, and it leaves one sentence out of date.** A student told "Tell your teacher" who closes the page is told nothing when the Test's card sends the answer later. Nothing false is on the screen, but they may still think it is lost. Not a reason to hold the slice.

### (5) A pause, extra time, a Retest
- **A pause after the end:** the server keeps the true end. The device did not: the change above.
- **Added time:** a late answer is refused while the Test runs on.
- **A Retest:** the same code with its own label. I read this; I did not run one.

### (6) My own breaks, and what I ran
18 of my 20 faults turned a test red, across all four slices. The other two change nothing, because a second check does the same work: the first of the two ownership checks, and dropping a tool's working notes, which are already gone by then.

- **First load by content, all four slices:** 0 bytes, and no file on it changed.
- **Emulator suites:** late answers and secure Test navigation, 31 of 31.
- **Platform tests:** 55 related files, 607 tests, all pass. The ledger passes on each slice.
- **Browser checks:** 15 of 15 at 1366 by 768, behind my block-and-log rig. 1,774 requests, none to an outside host. No workflow runs this check yet.

**Server functions, by name:** new, `sendLateSecureExamAnswer`; changed, `startSecureExamSession`, `getStudentTestCycle` and `listTeacherTestCycleRecords`. The list of switches they share changes too, with one more entry that is off.

**Not run by me:** the full suite, a Retest, and the teacher's whole Test page (I drew the late-answer block by itself).

**For the owner, before the switch is turned on:**
1. "A student whose last Test answer missed the end would read one of these: *Your last answer arrived late, so it is not part of your score. Your teacher can see it.* Or: *Your last answer has not reached MathMaster. Tell your teacher.* Or, still offline: *Time is up. Your last answer had not reached MathMaster. Reconnect to the internet so your test can be turned in, and keep this page open.* Yes?"
2. "When a late answer is for a question that already has a graded answer, should the teacher's row say so?"

## The block-and-log rig, for any lane

Three small files that keep a browser or emulator run on this machine and write down anything that tries to leave. They are here as text because this branch may hold only this one file.

**To use them**
1. Copy each block below into one new folder outside the repository, under the name above it. Call that folder `RIG`.
2. Start the refusing proxy and leave it running: `node $RIG/proxy.cjs &`
3. In the shell that starts the emulators, the functions and the dev server, set these first:
```sh
export RIG=/path/to/the/folder
export HTTP_PROXY=http://127.0.0.1:8899 HTTPS_PROXY=http://127.0.0.1:8899 http_proxy=http://127.0.0.1:8899 https_proxy=http://127.0.0.1:8899
export ALL_PROXY= all_proxy= NO_PROXY=127.0.0.1,localhost no_proxy=127.0.0.1,localhost
export JAVA_TOOL_OPTIONS="-Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=8899 -Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=8899 -Dhttp.nonProxyHosts=localhost|127.*"
export NODE_OPTIONS="--require $RIG/net.cjs"
```
4. Run the browser script with the wrapper: `node --require $RIG/pw.cjs your-script.mjs`
5. **Prove it first.** From a page, fetch `https://control.example/`; from a program, do the same. Both must be refused, and both must be in the logs. An empty log proves nothing until you have seen it catch something.
6. Read `browser.log` (page requests, with headers and contents), `node.log` (direct connections by programs), `proxy.log` (everything sent to the proxy) and `count.log` (how many requests were seen). Do not commit the logs.

**What it does not do**
- It does not point the app at the emulators. The app's own Firebase settings are the real project's, so swap those two files as well, and refuse to start if the real key is still in them.
- **Do not start with this one any more:** use the walk lane's rig (`claude/lane-safari-firefox-walk`). What each of the two covers is with the lanes lead.
- Downloading an emulator for the first time needs the network: do it before step 3.
- `pw.cjs` names where Playwright is installed in these containers. Change that path elsewhere.
- Expect a few tries at `169.254.169.254` and `metadata.google.internal`: the Admin library asks whether it is running in the cloud. They are refused.

`proxy.cjs`
```js
// refuses everything, logs it
const http=require('http'),fs=require('fs');const log=l=>fs.appendFileSync(__dirname+'/proxy.log',new Date().toISOString()+' '+l+'\n');
const s=http.createServer((q,r)=>{log('HTTP '+q.method+' '+q.url+' ua='+(q.headers['user-agent']||''));r.statusCode=403;r.end('blocked')});
s.on('connect',(q,k)=>{log('CONNECT '+q.url+' ua='+(q.headers['user-agent']||''));k.end('HTTP/1.1 403 Blocked\r\n\r\n')});s.listen(8899,'127.0.0.1');
```

`net.cjs`
```js
// node: any direct socket to a non-local host is logged and refused
const net=require('net'),fs=require('fs');const o=net.Socket.prototype.connect;
net.Socket.prototype.connect=function(...a){const f=Array.isArray(a[0])?a[0][0]:a[0];const h=f&&typeof f==='object'?(f.path?null:f.host||'localhost'):typeof a[1]==='string'?a[1]:null;
if(h&&!/^(localhost|127\.|::1$|0\.0\.0\.0|::$|\[::1\])/.test(h)){fs.appendFileSync(__dirname+'/node.log',`${new Date().toISOString()} ${h}:${f.port||f} by ${process.argv.slice(1,3).join(' ').slice(0,90)}\n`);process.nextTick(()=>this.destroy(Object.assign(new Error('blocked by rig'),{code:'ECONNREFUSED'})));return this}return o.apply(this,a)};
```

`pw.cjs`
```js
// every browser: all non-local traffic goes to the refusing proxy, and every page request is logged with its contents, then aborted
const fs=require('fs');const pw=require('/opt/node22/lib/node_modules/playwright');const L=__dirname+'/browser.log';let seen=0;
const local=u=>/^(https?|wss?):\/\/(127\.0\.0\.1|localhost|\[::1\])(:|\/|$)/.test(u)||!/^(https?|wss?):/.test(u);
const launch=pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch=async(o={})=>{const b=await launch({...o,proxy:{server:'http://127.0.0.1:8899',bypass:'127.0.0.1,localhost'}});const nc=b.newContext.bind(b);
 b.newContext=async(c={})=>{const x=await nc({...c,serviceWorkers:'block'});x.on('request',q=>{seen++;if(!local(q.url()))fs.appendFileSync(L,JSON.stringify({page:q.frame()?.url?.().slice(0,60),m:q.method(),url:q.url(),h:q.headers(),body:q.postData()})+'\n')});await x.route(u=>!local(u.href),r=>r.abort());return x};
 b.newPage=async(c)=>(await b.newContext(c)).newPage();return b};
process.on('exit',()=>fs.appendFileSync(__dirname+'/count.log',`${process.argv.slice(1).join(' ').slice(-70)} requests seen ${seen}\n`));
```

## How I keep a browser run away from real servers

**From now on I do no emulator run, and no browser run of the app, without a block that also logs.** Until today some of my runs had none. This says which, and what I found when I ran them again.

### What the rig did before
- **The module swap was always there.** When I drove the real app, `src/firebaseApp.js` and `src/firebase.js` were rewritten as they were served: a made-up key, the project `demo-si`, and Auth, Functions and Firestore pointed at this machine. The page refused to load if the real key was still in the file. The question-screen checks use the harness's own stand-ins for Firebase.
- **The block was not always there.**

| Runs | Block and log |
|---|---|
| Sign-in patch, first cut: email and password, student ID | yes; no outside host was tried |
| The same patch: Google sign-in | **no**; Google's and a style library's hosts were let through for the emulator's pop-up |
| The four sign-in patches | **no** |
| Question-screen patches | **no** |
| The Test's time warning | the check blocks outside hosts itself, but keeps no log |

### What I ran again, blocked and logged
Every request to a host other than this machine is now stopped twice, in the page and by a proxy that refuses everything, and is written down with its headers and contents. The server programs go through the same proxy, and a direct connection is refused and logged. I sent one request of my own from a page and one from a program to prove it: both were refused and logged.

| Run again | Requests seen | Outside hosts tried by the browser |
|---|---:|---|
| The four sign-in patches, and main: every sign-in and password-reset case | 9,630 | none |
| Slow sign-in, and the second tab | 2,351 | none |
| Three question-screen checks | more than 6,600 | none |
| Google sign-in, up to the pop-up | 505 | `apis.google.com`, `unpkg.com`, `fonts.googleapis.com` |

- **The Google requests** were five plain downloads of scripts, styles and fonts. They carried this machine's local address as the referrer and the browser's name, and no cookie, no sign-in, no account and no contents.
- **The server programs** tried only Google's address for "am I running in the cloud?" (`169.254.169.254` and `metadata.google.internal`), four times. The Admin library asks this when it starts. It was refused.
- **No request went to the real project, or to any Firebase address outside this machine.** The results of the checks were the same as before.

### What this does not prove
The earlier runs left no log, so I cannot show what they sent; I can only show that the same rig, run again, tries nothing else. I did not repeat every earlier drive, such as STAAR mode and the sequence card. With the block on, the emulator's Google pop-up does not open, so Google sign-in cannot be driven this way. It stays "not driven behind the block", and one check on a real device is owed.

## Four sign-in patches (P36 re-cut, P39, P41, P42): TAKE, each once the owner says yes

**Covers:** `claude/lane-review-teacher-first-hour` @ `fa9ecc5bd`. Base main `870b3d78159b`. I rebuilt each alone, and all four together in two opposite orders. Every tree is the lane's; the four together make `ab0967362d04` both ways.

| Patch | sha256 | Tree | First load, lane | First load, mine | Verdict |
|---|---|---|---:|---:|---|
| P36 `sign-in-no-firebase-text` | `21b79b2b11f3` | `849a66078d65` | 44 | 44 | **TAKE** once the owner says yes |
| P39 `password-reset-no-connection` | `768b568bc2a4` | `456083c1b65c` | 19 | **17** | **TAKE** once the owner says yes |
| P41 `teacher-form-after-failed-sign-in` | `77177e681e0c` | `20b538acaabe` | 9 | 9 | **TAKE** once the owner says yes |
| P42 `slow-sign-in-way-on` | `e358e2bdfa46` | `0e783b890345` | 93 | 93 | **TAKE** once the owner says yes, **told of the second tab below** |

The figures are compressed bytes by content, the same on sign-in, student Home and teacher Home. All four together add **165**. They also wait on the lane's heavy gates, which are running.

I drove main and all four together at 1366 by 768, with the Auth and Firestore emulators, the real server functions and made-up accounts.

### P36: only sentences written for people
This replaces my verdict below on the first cut (`593f41583bf4`).

- **No server sentence is hidden.** I took the 825 sentences written directly into the server's errors and put each through main's code and this one. None changes. Sentences the server builds from a variable are not in that count.
- **What stops being shown:** the library's texts, the browser's own ("Failed to fetch"), and the database's ("Missing or insufficient permissions."). Each now says the plain sentence. The screens that use this function throw no message of their own that would be lost.
- **A web filter's page:** main says "Response is not valid JSON object."; the patch says "Can't reach MathMaster right now. Check the Wi-Fi and try again."
- **Still shown as written, on main too:** "Request was cancelled." and "Bad Request". By reading, neither comes up in an ordinary sign-in.
- The code now goes to the console, which answers the point I raised.

### P39: a password reset with no connection
With no connection, or behind a web filter, it now says "No connection. Check the network and try again." A known, an unknown, a disabled and a badly formed address all still get the one sentence, and with no connection a known and an unknown address read the same.

### P41: back to the teacher's form
I made the step after a right password fail. Main comes back with the student's form, the patch with the teacher's. The next sign-in works on both. A refused password remembers nothing.

### P42: a way on after ten seconds
With the server not answering, the sentence and the button came at 10.3 seconds.

- **It cannot loop.** Nothing reloads unless the button is pressed: one press, one reload, and none in the 12 seconds after.
- **"The person then signs in again" is not always so.** Straight after a password sign-in, yes, with and without "Keep me signed in". But a student coming back to an old session stayed signed in, and the page tried again by itself. That is the better outcome; the note should say "usually".
- **A second tab is signed out.** A teacher kept signed in, with MathMaster open and working in one tab, opens a second tab while the server is slow and presses "Try again". **The first tab goes to the sign-in screen.** Work not yet saved there can be lost, such as next steps typed in a Case Review, which signing out clears. Main does the same when that page is reloaded by hand, and by reading also when the wait finally fails. So the patch does not create this, but its button invites it, where waiting a few more seconds might have lost nothing.
- **A Test in progress.** The button is never on the screen with a Test: it shows only before the app has loaded. By reading, the copy of an answer kept on the device is cleared only when that Test is finished, not by signing out, so it is there after signing in again. I checked that signing out leaves the device's other stored entries alone; I did not run a real Test through it.

**Raise only:** the button is the browser's plain one, about 21 pixels tall, beside screens whose buttons are 44.

### My own breaks: all 14 go red
P36: the web-filter rule out; raw text shown again; no console line; an unknown email told apart; server sentences hidden. P39: never says "No connection"; every refusal told apart; an unknown address told apart. P41: the role not remembered; remembered before the password is accepted. P42: after 60 seconds; at once; a button that does nothing; shown while the workspace loads.

**Also run, on all four together:** 45 related test files, 457 tests, all pass; lint finds no error. The ledger passes on each and on all four. **Not run by me:** the full suite. **Google sign-in is not driven behind the block on these cuts:** one check on a real device is owed.

**For the owner:**
1. "When something fails at sign-in, we would show only sentences written for people, never the software's own text. It adds 44 bytes to every first page. Yes?"
2. "When someone presses Reset password with no connection, we would say **No connection. Check the network and try again.** instead of promising an email. 17 bytes. Yes?"
3. "When a teacher's sign-in fails halfway, the teacher's form would come back, not the student's. 9 bytes. Yes?"
4. "When signing in takes more than ten seconds, we would say **This is taking longer than usual.** with a **Try again** button. Pressing it usually means signing in again, and it can sign out another MathMaster tab open on the same account. 93 bytes. Yes?"

## Two small question-screen patches: the empty answer box, and the teacher's line check

**Covers:** `claude/lane-polish-fixes-question-screen` @ `f22a51582`. I rebuilt both trees; they are the lane's.

| Patch | sha256 | On | Tree | Verdict |
|---|---|---|---|---|
| ANSWER-BOX-EMPTY-UNDER-EXAMPLE | `64127eca9395` | main `870b3d78159b` | `e31f6202ad16` | **TAKE** once the owner says yes |
| MODELING-LAB-TEACHER-LINE-CHECK | `c1906d45a819` | COMBINED-SEVEN, `414a60f53a6c` | `b5bb5ed59490` | **TAKE** |

### ANSWER-BOX-EMPTY-UNDER-EXAMPLE
When the line above a box says "For example -7", the box is now empty. One line of code does it. The same value decides both: if there is an example, the line shows it and the box is empty; if there is none, the box says "Type your answer". The screen draws the line for every typed box that has an example, so no box loses its example.

**The eight expectations that moved: all true moves, none a loosening.** I ran main's own three test files on the patch: exactly these eight fail, and nothing else.

| # | Test | Before | Now | My reading |
|---|---|---|---|---|
| 1 | `answerPlaceholderFits`: a declared format | the box holds the example | the box is empty; the same four examples are checked in the line | true move |
| 2 | `answerPlaceholderFits`: every format | the box holds the example, never "for example" | empty if there is an example, else "Type your answer"; still ten characters at most | true move, and stricter: it holds both halves of the rule |
| 3 | `answerPlaceholderFits`: a format implied by the box's kind | the box holds `{1, 2, 3}` | empty, with the same example in the line | true move |
| 4 | `inequalityExample`: with and without x and y | the box holds the example | empty, with the same two examples | true move |
| 5 to 8 | `algebra1Module3InequalityLessons`: Lessons 4 and 5, regular and Honors | reads the box | reads the author's words in the box, or else the line | true move: it reads what the student sees, and still checks that it is in x and y and is never marked right |

**The new browser check** (`emptyAnswerBox`, 1366 by 768 and by 633): with main's code 2 of 4 fail, and the box shows -6. With the patch 4 of 4 pass.

| What I broke | Platform tests | Browser check |
|---|---|---|
| Every box is empty, example or not | red | red |
| An author's own words are dropped | red | red |
| The line above is not drawn | **stay green** (the two files I ran) | red |

**First load by content:** 0 bytes on sign-in, student Home and teacher Home. The ledger passes. The 55 related test files, 641 tests, all pass.

**Raise only**
- `src/MultiAnswerGrader.jsx:348` still says "The box keeps the example alone". That comment is now wrong.
- The line above is not tied to the box for a screen reader. A student who moves straight into the box hears its name but not the example. In a plain text box the example inside used to be offered to a screen reader; now it is not.
- An example that an author typed into a box stays there, as the lane says, so some boxes will still look filled in.

**For the owner:** "Where the line above an answer box already says *For example -7*, we would leave the box empty, so it does not look as if an answer is already there. This reverses the earlier choice to show the example in the box too. Yes?"

### MODELING-LAB-TEACHER-LINE-CHECK
This closes the gap I raised. It is a test only; no product file changes. It draws the real lab as a teacher's preview and as a student sees it, using the same setting that `LessonPreflightModal.jsx:2026` gives it. All 6 checks pass.

| What I broke | Result |
|---|---|
| The teacher loses the line | red: 1 check, the teacher's |
| The line goes to students and not to the teacher | red: 4 checks |

It draws the lab by itself, not inside the teacher's whole review window, as the lane says. The ledger passes.

**Not run by me, for either:** the full suite. The lane reports it green for the first patch, and not run for the second.

## The secure Test's time warning (Q215), re-cut: TAKE

**Covers:** `claude/lane-review-student-chromebook-day` @ `be80531e5`, `slice-patches/TEST-TIME-WARNING-WORDS.patch`, sha256 `5ab63357e475`. Base main `870b3d78159b`. My tree is `0ff97d190a9b`, the lane's.

This replaces the verdict below on `9e09b7f05197`. That one asked for a change to win back one byte; the re-cut wins it back another way, so **my change is no longer needed**. The sentence, its test and the browser check are the same as in the first cut, so what I say there about them still holds.

**It waits on** the lane's full suite on this cut, which has not run yet.

### (f) The joined check does the same thing
Main asked "has no mark been passed?" and then "has this one been said?", and returned nothing for either. The re-cut asks both in one line. When no mark has been passed, `due` is empty, and the first half stops there.

- **By my own inputs:** 43,928 calls on main's file and on this one, with odd values, repeated windows and time added part way. None differs; 5,714 of them gave a warning.
- **Each half taken out:** 3 tests go red, both times.

### First load by content
**Nothing is added:** 0 compressed bytes on sign-in, student Home and teacher Home (29 fewer raw on each Home). The lane counts one byte fewer for the file alone; over the whole page my count is 0.

**Also run on this cut:** the new browser check passes 3 of 3 at 1366 by 768; the 288 related tests pass; the ledger passes.

**Still open from below, neither a condition:** no workflow runs the new browser check, and the warning stays up when a teacher adds time (on main too).

## The secure Test's time warning (Q215): TAKE WITH ONE CHANGE, for the one byte

**Covers:** `claude/lane-review-student-chromebook-day` @ `736730606`, `slice-patches/TEST-TIME-WARNING-WORDS.patch`, sha256 `9e09b7f05197`. Base main `870b3d78159b`. My tree is `ec8d14fb88cc`, the lane's. I did not rebuild it on `32a5b9bb41f4`.

The sentence is true, and the owner has said yes to it. The one fault is the first load: the patch adds one byte to both Homes.

**The change:** in `src/platform/student/timeLeftAlerts.js`, line 69, write `UNFINISHED_WORK_LINE = {` in place of `UNFINISHED_WORK_LINE = Object.freeze({`, and end line 72 with `};` in place of `});`. Nothing in the app changes this object. I tried it: both Homes come out one byte **smaller** than main, and the 288 related tests pass. The ledger record needs cutting again. If the owner accepts one more byte instead, the patch is a TAKE as it stands.

### (a) Is the sentence true?
"When time ends, your test is turned in with the answers it has saved."

| Case | What happens | True? |
|---|---|---|
| Secure Test, Retest, practice test | the last saved answer to each question is graded | yes |
| An answer typed but not saved at the bell | the page tries to save it, the server refuses any save after the end, and the last saved answer is graded | yes; the old words were not |
| Extra time | the warning counts to the student's own, longer end | yes |
| The teacher pauses the Test | the clock stops, and the warning's time moves with it | yes |
| The teacher turns the Test in early | saved answers are graded at once | yes; the sentence speaks only of time ending |
| The student is offline or has left at the end | the server turns it in some minutes later, with what was saved | yes |
| One module's time ends in a practice test | this sentence is not shown | does not apply |

The server's part is covered by two emulator suites, which I ran: 26 of 26 and 11 of 11 pass. One of them sends an answer after the end, sees it refused, and sees the earlier saved answer graded. The Retest and the early turn-in I read in the code, which is the same code as for a Test.

### (b) The pinned test
It moved for the owner's reason, which is written beside it. It is stricter: it now checks the whole sentence, where it checked part of it.

### (c) The browser check
It fails on main (2 of 3 checks) and passes with the patch (3 of 3), at 1366 by 768. **No workflow runs it.** `secureExamNavigation.mjs`, which uses the same page, runs in `student-runtime-browser-gates.yml`; this one belongs beside it.

| What I broke | Platform tests | Browser check |
|---|---|---|
| A Test shows the Warm-Up's sentence | red | red |
| The first warning comes at 3 minutes | red | red |
| Nothing is given to a screen reader | red | **stays green** |

### (d) Where else the file's sentences show
Two screens read them. The Test's top bar uses this sentence. The time pill on Exit tickets and Warm-Ups uses the other one, which is unchanged. The teacher's Test preview draws the same top bar with no clock, so it never shows a warning.

### (e) First load by content
| Page | The patch | With my change |
|---|---:|---:|
| Sign-in | 0 | 0 |
| Student Home | **+1** | -1 |
| Teacher Home | **+1** | -1 |

These are compressed bytes against main. The lane's 767 to 768 for the file is right.

### Raise only
**The warning can stay up after it stops being true, on main too.** Nothing clears it when a teacher adds time. A student who has seen "30 seconds left on this test" and is then given five minutes keeps reading "30 seconds left" beside a clock that says more. I read this in `ExamPrepHeader.jsx`; I did not drive it.

**Also run:** the ledger passes. **Not run by me:** the full suite, which the lane reports green on `32a5b9bb41f4`.

## Sign-in never shows "Firebase:" text: TAKE once the owner says yes to the words and the 25 bytes

**Covers:** `claude/lane-review-teacher-first-hour` @ `210da5d42`, `slice-patches/sign-in-no-firebase-text.patch`, sha256 `593f41583bf4`. Base main `870b3d78159b`. My tree is `987a41d6c564`, the lane's. One product file changes: `src/auth/authErrorText.js`.

**It also waits on** the lane's heavy gates, which are still running.

### (a) Did any message become less useful?
The installed library lists 105 sign-in codes. 96 of them say something new, and on main all 96 said only "Firebase: Error (auth/…)." `missing-password` now says "Enter your password."; the other 95 say "Something went wrong. Try again." Every sentence main already had is the same.

What is lost, in two cases:
- **A password that breaks new password rules.** Main showed the library's own text, which names the missing rule. The patch says "Something went wrong. Try again." This can happen only if password rules are enforced at sign-in in the Firebase console. The repository does not show that setting.
- **A failure where trying again never helps**, such as Google sign-in turned off, or browser storage blocked. Main's text was no use to a teacher, but its code could be read out to someone who can help. Now the code is on neither the screen nor the console, because `AuthProvider.jsx` does not log a failed attempt. Raise only.

### (b) Does a message tell a visitor that an account exists?
Answered by message. The patch adds no such message: with no password typed, a known and an unknown email get the same sentence.

### (c) My own breaks
| What I broke | Result |
|---|---|
| The "Firebase:" rule is taken out | red |
| "Enter your password." is taken out | red |
| The rule catches only the short form of the text | red |
| The last sentence shows the code instead | red |
| The rule covers `auth/` codes only | red |
| The server's own sentences are dropped | red |

### (d) First load by content
**25 compressed bytes** (74 raw) on sign-in, student home and teacher home, as the lane says. Only this one file's content changes.

### (e) Real sign-ins
I ran main and the patch in a browser at 1366 by 768, from the app's front page, with the Auth and Firestore emulators and the real server functions. The accounts were made up.

| Sign-in | Main | With the patch |
|---|---|---|
| Teacher, email and password | gets in | gets in |
| Student, ID and PIN | gets in | gets in |
| Teacher, Google | gets in | gets in |
| Student, Google | gets in | gets in |
| Email, no password | "Firebase: Error (auth/missing-password)." | "Enter your password." |

I also tried an empty email, a badly formed email, a wrong password, no network, an empty student ID, a wrong PIN, a first sign-in and a wrong class code. Each says the same on both. Google was the emulator's pop-up, not the real Google, and that run was not behind the block: **one check of Google sign-in on a real device is owed.**

### Raise only
**One kind of library text still reaches students, on main and with the patch.** If a school web filter answers a sign-in with its own page, the student reads "Response is not valid JSON object." It does not start with "Firebase:", so the rule misses it, and the note's "any other failure that has no sentence of its own" is not quite true.

**Also run:** 32 related test files, 329 tests, all pass; lint finds no error; the ledger passes. **Not run by me:** the full suite, the first-load budget script, the redirect form of Google sign-in.

**For the owner:** "When a teacher signs in with no password, we would say **Enter your password.** When something fails that we have no words for, we would say **Something went wrong. Try again.**, never a line of code. It adds 25 bytes to every first page. Yes?"

## Seven question-screen polish patches: TAKE, all seven, each once the owner says yes to how it looks

**Covers:** `claude/lane-polish-fixes-question-screen`, patches as at `cee0024aa` (unchanged at `215054139`). Base main `870b3d78159b`. I applied each alone; every tree is the lane's.

| Patch | sha256 | Tree | On main | With the patches | Verdict |
|---|---|---|---:|---:|---|
| QUESTION-GRAPH-SEEN-WHOLE | `513a362ce19e` | `0e7ceb541b17` | 4 of 9 fail | 9 pass | **TAKE** once the owner says yes |
| NO-EMPTY-FORMULA-BOX | `75d9b64776e8` | `3d08f6bafdfd` | 2 of 6 fail | 6 pass | **TAKE** once the owner says yes |
| COMPLEX-PLANE-NOTATION | `016993dfe091` | `5ba0aeede0c7` | 18 of 18 fail | 18 pass | **TAKE** once the owner says yes |
| FUNCTION-OPERATIONS-BOXES | `7276988ab5af` | `6d2ba153fb7d` | 6 of 8 fail | 8 pass | **TAKE** once the owner says yes |
| SEQUENCE-COMPARISON-IN-VIEW | `94915780c15e` | `1d23d0993204` | 4 of 7 fail | 7 pass | **TAKE** once the owner says yes |
| MODELING-LAB-SUBMIT-IN-WORK-VIEW | `4542473dfec0` | `49aa023f7362` | 5 of 5 fail | 5 pass | **TAKE** once the owner says yes |
| MODELING-LAB-NO-TEKS-LINE | `1489c5f26dbb` | `367707e7838a` | 2 of 4 fail | 4 pass | **TAKE** once the owner says yes |
| COMBINED-SEVEN | `77bd7081931b` | `414a60f53a6c` | | | all seven, and nothing else |

The two middle columns are the browser checks, which I ran both ways myself. I ran them on COMBINED-SEVEN. Five of the single patches have exactly its code. The two Modeling Lab patches share one file, so I also ran each of those alone: 5 of 5 and 4 of 4 pass.

**A TAKE here waits on one thing of the lane's:** its full suite on the final tree, which is running again.

### The lead's questions
**(a) The graph.** I opened Interpret a Point, the worst case, on main and with the patch:

| Window | Main | With the patch |
|---|---|---|
| Laptop 1366 by 768 | 454 px tall | 447 |
| Laptop 1366 by 633 | 454, at most 324 can be seen | 312, all of it |
| Laptop 1280 by 600 | 454 | 279 |
| Phone sideways, 844 by 390 and 932 by 430 | 403 and 448 | the same |
| Phone upright, and tablets 1024 by 768 and 768 by 1024 | 240 and 454 | the same |
| Tablet 1180 by 820; Work View | 454 | the same |

So it changes laptops only, as the lane says. The graph is smaller at 633, but it can still be read.

**(b) The checks both ways:** the table above.

**(c) The Modeling Lab test.** `workViewOpenerCover.test.mjs` is unchanged, and so is every other test in `tests/platform`. The fix is honest: a teacher's preview still shows "No TEKS alignment", in that row, and the test reads the row for those words.

**(d) Submitting twice: no.** A real double click and a third click on the new Submit sent the lab once, and it then leaves the list. Four presses forced in one instant, two on each Submit, sent it four times with one submission number. The server gives a repeated number its first result and counts one try (`functions/mathPathFunctions.js:3566`; read, not run). Main does the same with its one button. While it is sending, the new Submit is off.

**(e) STAAR mode is never worse than main.** Two graph questions at four window sizes, as the most of the graph that can be seen at once:

| Window | Main | With the patch |
|---|---|---|
| 1366 by 768 | 100% | 100% |
| 1366 by 633 | 81% | 98% and 100% |
| 1280 by 600 | 73% | 98% and 100% |
| Phone sideways | 49% | 49% |

My figures at 633 are better than the lane's 79%. I counted what a click would reach in the middle of the graph, so our methods may differ.

**(f) First load by content:** 0 bytes on sign-in, student home and teacher home, and no file's content changed.

**Row 23, the stamp over the answer:** none of the seven touches those lines. The stamp is drawn in `src/QuestionEngine.jsx:4209`, a file no patch here changes.

### My own breaks
I broke each patch once, and its browser check went red each time:

| What I broke | Result |
|---|---|
| The graph's limit no longer applies at 633 high | 4 fail |
| The empty formula box is drawn again | 2 fail |
| The writing turns i back into 1i | 4 fail |
| Four cards go back to three in a row | 2 fail |
| The comparison card no longer stays in view | 1 fails |
| The new Submit is not offered | 5 fail |
| "No TEKS alignment" goes to students and not to the teacher | 2 fail |

### Also run
- **Notation:** thirteen numbers through the new writing. 3 + 1i becomes 3 + i; 11i, 21i, 0.1i and 2.1i are left alone. The labels Re and Im touch nothing at 1366 or at 390 wide.
- **Compare the Sequences:** the card stops just under the task and stays above the work bar at every height I tried. Phones are the same as main.
- **Function Operations:** nothing runs off the side at seven widths, down to 320.
- **Tests:** the 73 related platform test files, 819 tests, all pass. Lint finds no error.
- **Ledger:** passes on each of the eight.

### Raise only
- **No test guards the teacher's half of MODELING-LAB-NO-TEKS-LINE.** With my last break above, the browser check goes red for the student, but `workViewOpenerCover.test.mjs` still passes 20 of 20: it looks for the words in the file, not for who sees them. The code is right today.
- The Complex Plane's Powers panel still writes `z^2` with a caret, and a screen reader still hears x and y for the axes (the lane says so too).
- On an 820 px tablet held upright, the four Function Operations cards go from two by two to one column, so the page is longer. The lane says only the laptop changes.
- `4542473dfec0` and `1489c5f26dbb` conflict in one ledger record if both are applied singly. Use COMBINED-SEVEN.

**Not run by me:** the full platform suite, a real Live Challenge round, a secure Test, the teacher's inspector.

**For the owner,** beside the pictures in the lane's `slice-patches/README.md`: "These seven change what students see straight away, with no switch. Are you happy with each?" One changes words in a box: Function Operations now says "In terms of x" where it said "Enter an expression in x". One is a real choice: on the Complex Plane, should the axes say **Re** and **Im**, or the whole words?

## The six hint patches, grades 6 to 8: all 649 hints read. Seven fail

**Covers:** `claude/lane-content-fixes` at `c0db0c5ee`. Each tree on the lane's base is the lane's. The last column is on main `870b3d78159b`, over every content patch before them.

| Patch | sha256 | Tree, lane's base | Tree on main | Hints | Fail | Verdict |
|---|---|---|---|---:|---:|---|
| 1 | `00d4858859ae` | `f18f6d013c1c` | `6f7f4ce72a44` | 110 | 1 | **TAKE WITH CHANGES** |
| 2 | `08c66bc24026` | `cdf6d680a16c` | `27f2fcb4d9af` | 110 | 1 | **TAKE WITH CHANGES** |
| 3 | `bf83e5865e2a` | `c8f2a9a76597` | `d00be18fd6d0` | 110 | 0 | **TAKE** |
| 4 | `234b86aaeca4` | `33fdd660bb43` | `c615a99b5aef` | 110 | 2 | **TAKE WITH CHANGES** |
| 5 | `b86b23788f20` | `c553676e7098` | `029f5f562f5a` | 110 | 2 | **TAKE WITH CHANGES** |
| 6 | `9a4c09dbaa7b` | `c1f0cc4a69c3` | `b0b22348b41b` | 99 | 1 | **TAKE WITH CHANGES** |

All six verdicts are on the words. The lane will cut the patches again after the grades 6 to 8 lane's three land, and has not run its full gate on them. Each new cut needs its own check. All six also need the owner's yes to the words.

### A wrong question that students can get today
`mm_gen_6_6_7D_identity-inverse`, grade 6, on main now. It asks "which statement shows the **multiplicative** inverse property?" The answer marked right is `20+(-20)=0`, which is the **additive** inverse. No option shows the multiplicative one. Every version is wrong, and no patch in this set corrects it. In all three grade files, change "multiplicative" to "additive" in the question.

### The seven that fail
In every row the new words are ones I put into the banks in scratch. All ten new hints below pass the lane's hint test, which checks the limits and that no hint holds the answer.

| Patch | Question | The hint | Why it fails | Words I tried |
|---|---|---|---|---|
| 1 | `6_6_3C_elevator-subtraction` | "Start at the first floor on a number line. Count down one floor at a time, past the ground floor." | "First floor" reads as floor 1. In 29% of versions the lift never goes below ground. | "Mark the starting floor on a number line. Count down one floor for each floor it moves." |
| 2 | `6_6_7D_identity-inverse` | "Multiplicative tells you the operation. An inverse brings you back to 1." | True of the question's words, but it fits none of the options. | With the question corrected: "Additive tells you the operation. Look for a number and its opposite." |
| 4 | `7_7_10B_equation-point` | "Undo the addition first. Then undo the multiplication." | In 48% of versions it is a subtraction: 7x − 4 = 45. | "Undo the number without x first. Then undo the multiplication." |
| 4 | `7_7_10A_reverse-total` | "What happens to the number next to the x-term?" | Other hints use "the number next to x" for the multiplier. Here it means the number subtracted. | "Do the same thing to both sides. What happens to the number that was subtracted?" |
| 5 | `8_8_2B_pi-comparison` | "Write both numbers as decimals with two places. Then compare the hundredths." | For 3.60 and 3.14 the hundredths digits are 0 and 4, which points to the wrong answer. 38% of versions. | "Write both numbers as decimals with two places. Compare one place at a time, from the left." |
| 5 | `8_8_5I_reverse-rate` | "Undo the addition first, then the multiplication." | In 48% of versions it is a subtraction: y = mx − 15. | "Put the point into the equation. Undo the number without m first, then the multiplication." |
| 6 | `8_8_7D_straight-line-vs-grid-path` | "The two walks are legs of a right triangle." | The two walks in the question are the grid walk and the straight one. The straight one is the longest side. | "The walks east and north are legs of a right triangle. Which side is the straight route?" |

**None of the 649 gives the answer away.** My script flagged two, `6_6_6A_input-output` and `8_8_5B_interpret-the-constant`. I read both and they are sound. Apart from the seven above, I found no hint that contradicts its solution.

### Could be plainer, not owed
- `8_8_8A_verbal-match`: "Which number is multiplied by the number?" Tried: "What is the unknown number multiplied by?"
- `8_8_10C_rotation-table`: "Take that number from the point" leaves out the opposite sign, and "take from" can mean subtract. Tried: "Look at what the rule puts first, and its sign. Then find that number in the point."
- `8_8_10C_translation-rule`: "Does it go up or down?" in a question about moving up. Tried: "Does that number get bigger or smaller?"
- `7_7_7_predict-y` and `7_7_11B_does-the-value-fit` say "add" where about half the versions subtract.

### 649 and not 676: the 27 left out
The lane's page names them, and the count is right.
- **11 already have a hint of their own:** `6_6_2B_opposite`, `6_6_3B_improper-fraction-effect`, `6_6_3B_compare-multipliers`, `6_6_4B_compare-unit-rates`, `6_6_4F_one-percent`, `6_6_4F_ten-percent`, `6_6_4F_twenty-five-percent`, `6_6_4F_seventy-five-percent`, `6_6_12D_percent-bar-largest`, `7_7_4A_graph-point`, `7_7_7_graph-point`.
- **7 get one in CONTENT-FIXES-5-TAGS**, which I have read: `8_8_3B_coordinate-image`, `8_8_3B_table-coordinate`, `8_8_3B_reverse-factor`, `8_8_10A_translate-point`, `8_8_10A_rotation-table`, `8_8_10A_reverse-translation`, `8_8_11A_trend-predict`.
- **9 are the grades 6 to 8 lane's**, hint included. I have not read those: `6_6_7A_prime-factor-power`, `6_6_7A_equivalent-expression-value`, `6_6_10A_solve-addition`, `6_6_10A_solve-subtraction`, `6_6_10A_solve-multiplication`, `8_8_3C_write-image-x`, `8_8_3C_context-vertex`, `8_8_8C_break-even`, `8_8_8C_table-check`. Until that lane lands, these keep the old general sentences.

### What I ran
- **Read:** every hint beside its question, key, number ranges and solution. No hint has a changing number in it.
- **Nothing else moves:** in all 649 questions only the hint and the version number change.
- **A secure Test never sends a hint:** all 676 questions issued as a secure Test and as a retest, 1,352 in all. No hint and no solution was in what the browser gets.
- **Tests:** the lane's hint test, the writing standard, version and release tests, 23 of 23. The long-text list loses two lines and gains none. The ledger passes on patch 6; I did not run it on 1 to 5.
- **Planted faults:** the answer put in a hint, and an old general sentence put back. Both red. No test can see a hint that is untrue, so these need a reader.
- **First load:** the only browser file touched is the release stamp, 1,151 bytes before and after. I did not build or measure it.

**Not run by me:** the full platform suite, a build, a browser.

## CONTENT-FIXES-3, 4 and 5 (wording, explanations, tags)

**Covers:** `claude/lane-content-fixes` at `c0db0c5ee`. All three stand on 2-COURSE.

| Patch | sha256 | Tree on the lane's base | Tree on main `870b3d78159b` | Changed | Verdict |
|---|---|---|---|---|---|
| 3-WORDING | `fcf3825ec402` | `bf18bda3c951`, the lane's | `f5dd64d6d54f` | 497 Path questions | **TAKE WITH CHANGES** |
| 4-EXPLANATIONS | `7080f2d4ed80` | `b7f028ee0777`, the lane's | `f69864a98352` | 221 Path questions, 32 lesson files | **TAKE** once the owner says yes to the words |
| 5-TAGS | `8adae35af667` | `ba618da9891b`, the lane's | `833e3cfae61d` | 10 Path questions, 13 lesson files | **TAKE** once the owner says yes to the words |

4 and 5 stand on 3, so 3's changes come first. The hint patches, further up the stack, still carry both faults of patch 3.

### Owed in 3-WORDING

**1. A right answer is marked wrong, every time, in 1 version in 7 of one Algebra II question.**
`mm_A2_2B_v2_restricted-quadratic-inverse`, first version. When k is 0 the stored key comes out as `f^-1(x)=sqrtx+-3`. The server then marks `f^-1(x)=sqrt(x)-3` wrong, and `f^{-1}(x)=\sqrt{x}-3` too. Main marks both right. The key's own broken spelling is still accepted, so the lane's sweep, which types the key back, stays green.
- **Where:** `drafts/fidelity-v2/algebra2/A2.2B.json:470`
- **Change:** `"expectedEquation": "f^-1(x)=sqrt(x-({{k}}))+{{h}}"`, as on main. Then rebuild.
- **Tried:** both spellings are right again.
- **Add a test** that types `sqrt(x)-3` when k is 0.

**2. Two signs in a row, new in this patch, wherever a coefficient is −1.** Students read "Solve x^2--x=0". On main the page tidied "--1x" into "+ 1x". It does not tidy "--x".

| Question | Seen | How often | File (`drafts/fidelity-v2/`) | Change I tried |
|---|---|---|---|---|
| `A_8A solve-by-factoring`, version 2, prompt and solution | `x^2--x=0` | 6% | `algebra1/A.8A.json:75`, `:121` | add `neg_r = -r`; write `x^2{{neg_r\|xterm}}` |
| `A_10C reverse-quotient`, version 3, prompt | `5x^2+-x^2- 1` | 9% | `algebra1/A.10C.json:441` | `{{a\|coef}}x^2{{b\|xterm}}^2{{c\|term}}` |
| `A_12D nonconsecutive-terms`, version 2, prompt | `f(n)=-2+-n` | 7% | `algebra1/A.12D.json:433` | `+({{d}})n` |
| `A2_7B subtraction-sign-error`, versions 1 and 2, the student's steps and solution | `+ 3--x^3` | 7% and 17% | `algebra2/A2.7B.json:698`, `:757` | add `neg_e = -e` in both versions; write `{{neg_e\|xterm}}^3` in the steps, `{{neg_e\|coef}}x^3` in the solution |
| `A_10B linear-times-quadratic`, solution | `x^3+-x^2` | 7% | `algebra1/A.10B.json:307` | `x^3{{q\|xterm}}^2` |
| `A2_7F sum-rational`, versions 1 and 2, solution | `+-(x + 3)` | 7% and 10% | `algebra2/A2.7F.json:63`, `:64`, `:165`, `:166` | `+{{B}}` in place of `+{{B\|coef}}` before the brackets |

With all of these in, 150 copies of each question show no double sign that main does not also show, and every key I marked is right.

### What I ran
- **Read:** every changed place in all three patches, and every change in the 32 and 13 lesson files. For pure sign and coefficient formatting a script did the comparing: 43,340 pieces of text, old against new from the same draw. 96.7% were the same mathematics to the script. I read one example of each of the 177 kinds left over: only a dropped "1", "+ 0" or "0x", or a new draw.
- **The old key against the new marking, on the server:** 4,180 answers in patch 3, 678 in patch 4. In patch 3, 26 were refused: 1 is the fault above; the others are questions that now draw different numbers. In patch 4, none.
- **The server's marker, new keys:** 2,288, 1,656 and 80 copies, all right; 1,836, 1,800 and 112 other options, all wrong. This leaves out graphing questions, which the line above covers.
- **Every regression solution in patch 4** worked again from the data by my own script: r, the line, the parabola, the growth model and the prediction. 10,400 copies, no error. "Strong" and "weak" are true in every one.
- **Every tag in patch 5** read against its question. All are right.
- **Tests:** every test file the patches change, with the writing test: all pass. Older tests moved with their questions; none is loosened. Ledger, builder and release checks pass.

### Tests that do not see enough
I planted a flipped sign in a printed question (3), a wrong regression slope in a solution (4) and a wrong key (5). **All three passed** the tests I ran, the bank sweep included. The release check does notice a bank changed by hand, but not a mistake written in the draft and then built. Not owed; worth one test that works a printed question from its words.

### Raise only
- **"The first equation" in a solution whose options are shuffled:** `8_5A_compare-representations`, `8_5B_contrast-proportional`, `8_5G_ordered-pair-check`. The student may see that equation second. Name it instead.
- A 1 is still printed in some prompts patch 3 touched: `y=1(2)^x- 4`, `-1(x + 4)(x - 6)>0`, `-1x^{1/3}`.
- Two graph labels still say "Plot the generated point" (`8_5B_graph-line`, `8_5I_from-graph`).
- `fp-cw-6` says "a sum of two squares with no common factor is prime". Not always: x⁴ + 4 is (x² + 2x + 2)(x² − 2x + 2). Say "x² plus a square".

**Not run by me:** the full platform suite (the lane's: 22,269 tests, no failure), a build, first load, a browser. The only browser file touched is the release stamp.

**For the owner:** "My Math Path questions, and some lesson solutions, will read in plainer words. Nothing changes for students until you publish the Path questions. Is that all right?" In patch 5, seven grade 8 questions also ask something new, to fit their Texas standard.

## CONTENT-FIXES-2-COURSE: TAKE WITH CHANGES

**Covers:** `claude/lane-content-fixes` at `c0db0c5ee`, sha256 `70b131577ec0`. Tree on the lane's base: `9a4e568d9b2a`, the lane's. On main `870b3d78159b`, over 1-LESSON-MARKING, 1-PATH-MARKING and 1B: `fc47fbc51c23`. 39 My Math Path questions and 12 lesson files.

**It does not apply over CONTENT-FIXES-1-MARKING-COMBINED.** Only ledger records and the release manifest clash, not questions. The lane must cut a version for that order, or the three separate marking patches go in.

### Owed: one label, in two lessons
The fair question asks for "An expression for the money spent, in dollars **(it equals 20)**". The box takes `4x+4y`. **A student who writes `4x+4y=20` is marked wrong, by the browser and by the server.** Main marks it right. The same holds for `x+y=5` beside "(it equals 5)". The label invites the very answer it refuses, and the next box goes on to say "the money equation".

The reason for the change is sound: on main, `x+y=5` also passed as the money equation. So keep the box and change the words. For example: "Money spent, in dollars, using x and y. Leave out "= 20"." And: "Number of tickets, using x and y. Leave out "= 5"."

- `teacher-import-jsons/algebra1-module3/T2_L2_Solving_Systems_by_Substitution.json:800` and `:807`
- `T2_L2_Solving_Systems_by_Substitution_Honors.json:773` and `:780`

I tried adding `4x+4y=20` as an accepted answer instead: it is still marked wrong, so that is not a cure. The new words are not tried.

### Clean
- **Questions:** all 39 read, and every changed lesson question. Every key is right and one option is right in each choice box, for every version. The numbers that made a student's "mistake" correct are now left out.
- **The fair** now has whole people: 261 adults and 188 children pay $2,767.
- **The server's marker:** 1,360 copies issued. Every key right, all 1,580 other options wrong.
- **Drawn:** 8,640 copies, no blank unfilled, no two options alike.
- **Builders:** the Algebra seeds match their source, the release manifest verifies, and both copies of all five banks are equal. `build-path-bank --check` lists four problems, the same four without this patch.
- **Tests:** 578 of 578, writing standard included. Ledger passes.
- **Tests changed:** the lane's edits to older tests move exact words, numbers or fingerprints with the question they hold. None is loosened.

### Planted faults: seven, five caught
Caught: a repeated option, a limit removed (two), a wrong table, the old $2,768 key. **Not caught:** two factors swapped in the printed `A2_7F` division, and the "wrong sign" in `A2_8B` printed right. Worth two lines each in `contentFixesOneAnswerPath.test.mjs`; not owed.

### Raise only
- `8_5B_interpret_the_constant`: the prompt now says the tank "already contains" the water, and the right option says "the amount already in the tank". The answer can be matched by its words.
- `A2_5A_v2_log-attribute-error-repair`: when k is 0, in 1 version in 11, the student blames a vertical shift that is not there.

**Not run by me:** the full platform suite (the lane's: 22,269 tests, no failure), a build, first load, a browser.

**For the owner:** the words students read change. The Path questions change only when the owner publishes them. TAKE once the label is changed and the owner says yes.

## The two exam patches: TAKE WITH CHANGES, both, once the lane's full run is green

**Covers:** `claude/lane-content-fixes` at `bcb2a5263`. These are the SAT, ACT, TSIA2 and ASVAB practice questions. The two secure course Tests are not touched.

| Patch | sha256 | Tree on the lane's base | Tree on main `870b3d78159b` | Questions changed |
|---|---|---|---|---:|
| CONTENT-FIXES-2-EXAM | `55da3012f078` | `4f769cc8ec2d`, the lane's | `ec439c95f2ba` | 86 |
| CONTENT-FIXES-3-TO-5-EXAM | `3fdced84e4c9` | `51f801c67199`, the lane's | `c7a97f3cb7b1` | 585 |

On main they stand on 1-LESSON-MARKING, 1-PATH-MARKING, 1B, 2-COURSE, 3, 4 and 5, in that order. The lane marks both "not yet gated".

**No stored key is wrong.** What is owed is about other options that are also right, and words. I tried the first seven in scratch: each cures its fault, and every key still passes.

### Owed in 2-EXAM

| Question | Fault | How often | Change (`scripts/author-asvab-mk.mjs`, then rebuild) |
|---|---|---|---|
| `8_6B_thirding_the_radius` | "The height should be divided by three instead" is marked wrong. It gives the right volume. | every version | line 9232: "The height should be divided by nine instead of the radius." |
| `7_3A_balance_after_weekly_falls` | "Where is it now, in cm from the mark?" The key is −28.7, and 28.7 is offered too. Nothing says below is negative. | 46% | line 3911: "Where is it now, in cm above the mark? A negative number means below." |
| `7_9D_what_the_net_of_a_box_holds` | A 9 by 9 by 9 box: "six rectangles all the same size" is right too. | 1.1% | the question at line 5633: add the limit `abs(l-w)+abs(w-h)>0` |
| `8_6A_circumference_used_as_the_base` | Radius 2 reads "4π, not the 4π around the outside". | 9% | the question at line 9072: smallest radius 3 |

The second patch cures none of these.

### Owed in 3-TO-5-EXAM

| Question | Fault | How often | Change |
|---|---|---|---|
| SAT `A_10A_challenge_2_equivalent-sum-parameter` | A bracket is lost: "(−3x+8)−8x+8)=kx+16" | every version | `drafts/digitalSAT.v2.1.json:957`: `({{p\|coef}}x{{r\|term}})+({{q\|coef}}x{{s\|term}})` |
| ASVAB `8_8D_angles_on_a_transversal` | At 90° two options are the same words; one is marked wrong. | 1% | `author-asvab-mk.mjs:10419`: leave out 90 |
| ASVAB `8_8D_corresponding_called_supplementary` | At 90° the key says "two of 90° total 180°, not 180°". | 0.7% | `author-asvab-mk.mjs:10491`: leave out 90 |
| ASVAB `A_12A_a_relation_described_in_words` | The hint now reads "Which distance around is the relation being read?" A find-and-replace turned "Which way round" into nonsense. | every version | `author-asvab-mk.mjs:14570`: "Which way is the relation being read?" |
| SAT `A_7C_challenge-compare-values` | The common error talks of "the square on t". The new question has no t. | every version | `digitalSAT.v2.1.json:13896`: write one for the new question |
| SAT `A2_7E_challenge_quartic` | The common error talks of "the cubes". The new question has none. | every version | `digitalSAT.v2.1.json:35550`: the same |

The lane should also search all its patches for "distance around". I found one bad one in the exam banks.

### What I ran
- **Read:** 583 of the 671 changed questions, one by one, working the mathematics from the number rules, so for every version. For the other 88, all ASVAB, a script showed that only spelling or a sign's form had changed; those I did not read one by one.
- **Drawn:** 40,260 copies. No blank left unfilled, no two options with the same words in those draws, and every key is an option's id. The rare cases above were too rare to show there; I found them by reading, then counted them in up to 4,000 copies of each question.
- **The server's own marker:** 3,613 copies issued and answered. The key is right every time. All 10,122 other options are marked wrong.
- **The probability question** whose prompt now allows a rounded decimal takes one, 300 of 300.
- **The author scripts give back the committed banks exactly,** ASVAB on both patches; the SAT, ACT and TSIA2 release check passes on both.
- **A question already issued keeps its key.** The server marks from the key saved with the question when it was given, not from the bank (`functions/testCycleFunctions.js:664`, `functions/mathPathFunctions.js:3025`). Read in the code, not run.
- **Tests:** the 145 test files on exams, banks and writing: 1,199 tests, all pass, on each patch. Ledger, lint, writing check and family-version check pass on both.
- **Planted faults, five.** Red: a right answer offered twice, a wrong SAT key, and a wrong ASVAB key or formula put in the bank alone. **Not covered:** the patch's own tests stay green on both ASVAB faults. Another test catches them only because the bank no longer matches its script, so the same mistake made in the script and rebuilt would pass.
- **Not run by me:** the full platform suite (the lane's), a build, first load, and any browser.

### For the owner
**A practice exam already open can get a new question part-way.** The lane says one-try exam practice takes the new questions with an ordinary functions deploy, with no publish step. Questions already on a student's screen do not change; the next ones come from the new bank. In plain words: "When the server is next deployed, SAT, ACT, TSIA2 and ASVAB practice changes at once. Is that all right in the middle of a school week?" TAKE only once the owner says yes.

### Raise only
- `6_7A_prime_factorization`: in 16% of versions a wrong option such as "2 × 2 × 3 × 1 × 7" does equal the number.
- `A_2I_system_with_a_refund`: in 76% of versions no whole number of sandwiches fits. `A_2C_standard_form_with_a_discount`: 36%.
- `7_8C_what_the_string_supports`: for a 4 cm can, 13 ÷ 4 is 3.25, and the solution calls it "about 3.14".
- `ar_6_4G_decimal_price_to_total` offers $0 in 6% of versions.

## The two answer-key design pages, corrected: CONFIRMED

**Covers:** `a1928ce5638a`, read against `e3ec2d2f4`, which I had marked NOT YET. All five facts are now right on the pages: 126 the same, 7 different, 3 broken until repaired; the answer-box cases; the cost as about $1,000 to $4,000 a month, probably more; the sentence for another district; and the two dates. What nobody has checked is marked "not verified". They can go to the owner.

**One number still to change:** `2026-12-22-answer-keys-off-the-browser-design.md:35` says "about 18". I count **17**: 16 questions with notes on common mistakes and 1 with a set tolerance.

I read this change; I ran nothing new for it.

## Two design pages about answer keys: facts checked, NOT YET for the owner until four are corrected

**Covers:** `claude/lane-answer-keys-design` at `e3ec2d2f4`, both pages, read against main `3c11bfcefb1f`. Documents only: no patch, no tree. Counts redone with my own scripts; the browser test is the lane's own, run again by me at 1366 by 768. Made-up people, nothing in production.

### Page 1, `2026-12-22-answer-keys-off-the-browser-design.md`

**Wrong, and it matters**
1. **"0 breaking" is not right: 3 Exit Ticket questions cannot be answered.** The totals are as the page says: 126 open the same, 10 differ, and the October way breaks 54 of 90. But in three of the ten, all in the DOL #1 review, the graph itself is gone. The student is asked to read a graph and sees empty axes. The page calls this "a graph read-out goes missing". The test only looked for error words, so it missed it. Say: 126 the same, 7 usable with a difference, 3 broken until repaired.
2. **The three "answer box" cases are two different things.** In one, the example number changes, as the page says. In the other two, both on systems of inequalities, the row of symbol keys (<, ≤, >, ≥) is missing. The four inequality questions do open under the wrong heading, as it says.

**Confirmed**
- An Exit Ticket shows right or wrong at once; a Quiz does not. I read this in the code: one try, and the result is released when that try is used, with no call to the server. The lane saw it on screen; I did not repeat the offline press. So moving the marking to the server **is** a visible change for the Exit Ticket.
- 57 lesson files, 136 Exit Ticket questions, 119 with a stored answer, 90 with numbers that differ by student. Kinds: 149, 95, 73 and 38, as the page says. I count 17 where it says 18 for the last kind.
- The server can mark all 136: 406 of 406 versions I built, and no answer field was left after sealing.
- The blank-submit lane changed 193 files, and the marking fix this design needs is not on its branch.

**Slice 1: safe behind a switch, but less useful alone than the page says**
- Alone it removes no answer from the device. What a student would notice is a wait after Submit, and no result while offline. The gain is one mark instead of two, and a measured wait.
- The wait can be measured without changing the screen. I would do that first, and turn the visible part on only with the sealing.
- **The switch needs a server half.** The file list has only the browser's build switch. The server's reply gains the result too, so the server must also ignore it when off.
- **It meets the blank-submit lane's fix sooner than the page says.** That fix changes `functions/shared/submissionIngestion.mjs`, which slice 1 does not. But it also changes `functions/gradingFunctions.js` and `src/QuestionEngine.jsx`, which slice 1 does. The page holds only slice 2 for it; slice 1 should wait too.
- With that fix, the server answers an empty Submit with a refusal and no mark. A screen waiting for a result would wait for ever. Slice 1's tests need that case, and any other refusal.
- "The screen and the gradebook can never disagree" says too much: a teacher can change a mark later.

**Not verified:** the days; the two press timings; "68 places" the functions open a lesson (I count 78 to 84, depending on what is counted); that answers arrive at sign-in and stay after Log Out (an earlier page on main says the same of the device's copy; I did not run it). **A limit the page should state:** each of the 90 was drawn in one student's version only.

### Page 2, `2026-12-22-question-banks-in-a-public-repository-options.md`

**Wrong, and it matters**
1. **The cost of going private is a range, and higher: about $1,000 to $4,000 a month, not $2,400.**

| Seven days | Runs of the main check | Minutes, every workflow | At $0.006 a minute |
|---|---:|---:|---:|
| 15 to 22 December, every run counted | 249 | about 152,700 | $916, so about **$4,000 a month** |
| 8 to 15 December, estimated from the number of runs | 70 | about 43,000 | about $260, so about **$1,100 a month** |

   - The page took 25 of 200 runs at 470 minutes each. That fits pull request runs (I get 477). Runs on main average 874 minutes, and there were 75.
   - Each job is rounded up to a minute, repeat attempts included. Eight of my 368 requests failed, so the first row is a little low.
   - The price is GitHub's own, for a 2-processor Linux machine: [Actions runner pricing](https://docs.github.com/en/billing/reference/actions-runner-pricing). I read it through search results, not the page itself.
   - **It would cost more than this.** GitHub gives public repositories 4 processors and private ones 2 ([runner reference](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)), so runs would take longer. The page believed this; it is so. How much longer, nobody has measured.
2. **"Secure Test answers never reach a student's device" is not true today, and must not be told to a district.** After the results are released, the server sends the student the right answers and worked solutions, by design. True words: "While a secure Test is open, its answers are never sent to a student's device." Many students can get the same version, so a released answer can also be passed on.
3. **"The secure Tests since 5 October 2026" is true of one.** The Algebra II Honors test was added on 4 December 2026.

**Confirmed**
- 2 secure Tests: 13 and 32 designs, 832 and 2,909 versions, 3,741 in all, each with its answer.
- 57 lessons, 1,729 questions, 1,654 with a stored answer; 3,337 Path designs, 2,176 of them for practice tests; 444 files in all; 238 test files that read lessons.
- The repository is public, with no forks; 41,879 downloads from 2,402 sources and 9 visitors, as GitHub reports.
- Option E: the server looks in the database first and in the file only for what it does not find. The closed collection exists, no browser can read it, and the code never reads it.
- "CI gate must pass" is a repository rule. GitHub's page says such rules work on private repositories only with a paid plan, so that warning is right.

**Not verified:** where Path questions count towards a grade; "128 test files read the banks" (I get 114 to 179, depending on what counts); the days for each option; the owner's GitHub plan; what is in the production database.

**Neither page gives a method for reading a key.** One passage on page 1 went further than kind and count; the lead has it by message.

## LESSON-FILES-NO-DISTRICT-NAME: TAKE

**Covers:** `claude/lane-content-fixes` at `d59fd05a1`, sha256 `33f5b29051bcf1349d39b6fe309d8a98139a955a36bff7468b7971c3cf83f95a`.

| Applied on | Tree I built |
|---|---|
| main `32a5b9bb4` with SYSTEMS-3X3-LESSON under it (the lane's own base) | `77235d6456b6`, the lane's tree |
| main `3c11bfcefb1f` with SYSTEMS-3X3-LESSON under it | `25435370e860` |
| main `3c11bfcefb1f` alone (what I tested) | `fbeb4260045e` |
| today's main `870b3d78159b` alone (applies; not tested again) | `b1f077475514` |

The lane sent it to audit eight. Neither audit eight's page nor the integrator's shows it taken.

- **Every place the name was.** I searched every tracked file, in any letter case. In lessons, lesson pages, builders, drafts, seeds and banks it is in six files on main: two lessons, three README pages and one builder. With the patch it is in none. The spine has the same six.
- **What else could identify the district.** In the same places I looked for school names, the team nickname, nearby towns, email addresses, phone numbers and Classroom or Drive links. The nickname was in the same playoff question and goes with the patch. No school, address or link is there. The few teachers named are in story problems. The teacher notes and one builder's comments keep the school year and the blueprint's item counts, with no district named.
- **The new words are true and plain.** "A basketball team made 34 shots" reads properly, and the story still has one answer (6, 20 and 8 shots). The notes now say "the district's". "District source lesson" replaces the lesson's source: the one piece of code that reads that field looks only for another publisher's name, so nothing changes.
- **No key or grading changes.** I put the old and new files through the platform's own importer and compared everything that came out. The DOL #2 review differs in the one prompt, the teacher's note and the source note. The Module 1 lesson differs in its source line. Nothing else differs. The builder still writes the committed review exactly.
- **An assigned lesson is not changed.** No app or server code reads either file; a teacher has to import it. An assignment already made keeps the name in its question until a teacher makes a new one from the new file. I read this from the code; I did not import the lesson again in a running app.
- **Ran, on main `3c11bfcefb1f` with the patch alone:** the full platform suite, 22,108 tests: 22,105 pass, 2 skipped (they need an emulator), 1 fail. The failure is my checkout, not the patch: `testsAffected.test.mjs` reads past pull requests and my clone was missing them. It failed the same way on untouched main. With the history fetched it passes 5 of 5, with and without the patch. Its new test and the files around it: 125 of 125. Ledger, lint and the writing check pass.
- **Planted faults:** without the patch the new test is red. The district's name put back in a story, in capitals or split in two words: red.
- **Not run:** a build, first load or the browser. The patch changes no file that goes into the site or the server.

**Raise only:**
- The new test's title promises more than it checks. It knows our district's name in any case, but not its nickname. Of other names it sees "Oak Hill ISD" and "St. Mary High School", and misses "Oak Hill HS", "OAK HILL ISD", "Oak Hill I.S.D." and "McAdams Middle School".
- It does not read two other places that hold lessons: `src/demo/demoAssignmentBank.json` and `docs/plans/calculator-techniques/teacher-import/`. Neither has the name today.
- The two DOL #3 reviews tell students the test is "in Eduphoria". That names a product, not the district, but it is not true for every district.
- Outside lessons, the name stays in program files on the guard's list, tests, plans and older pages. The lane says it left these alone.

## The eleven patches, and 2-COURSE: all pushed at 22:43 UTC on 22 December, being read

`claude/lane-content-fixes` at `bcb2a5263`. Every sha256 matches the lane's list, and I rebuilt all eighteen trees in order on the lane's base `4d3a1e29f206`: each matches the lane's. They also apply on main `870b3d78159b` over the three separate marking patches. The two exam patches, 2-COURSE and 3, 4 and 5 have their verdicts above. So have the six hint patches.

**One fault already: 2-COURSE does not apply over CONTENT-FIXES-1-MARKING-COMBINED.** Two ledger records clash (the Algebra I bank's and the release manifest's). If the combined patch goes to main, 2-COURSE and everything above it must be cut again.

## The patches underneath: rebuilt, not judged here

Every sha256 matches the lane's README. I applied each from its patch file and each tree matches the lane's.

| Patch | sha256 | Base | Tree | On main `3c11bfcefb1f` |
|---|---|---|---|---|
| CONTENT-FIXES-1-LESSON-MARKING | `5631867f97b1` | `4d3a1e29f206` | `511a8a15c7d4` | applies, `39eb8043f02e` |
| CONTENT-FIXES-1-PATH-MARKING | `6be120570aec` | on the one above | `3474189723b8` | applies, `494a7ace0922` |
| CONTENT-FIXES-1B-GRAPH-ESTIMATES | `98900d42b918` | on the one above | `7572a17adb04` | applies, `0fe230ec813d` |
| SYSTEMS-3X3-LESSON | `968f4b89dca5` | `32a5b9bb4` | `1b973d8945b4` | applies, `931ff607fad5` |
| LESSON-FILES-NO-DISTRICT-NAME | `33f5b29051bc` | on the one above | `77235d6456b6` | applies, `25435370e860` |

- **1, 2 and 1B: taken by audit six,** on one condition: TAKE all three together once its full suite with 1B on passes. 2 does not go in without 1B (`docs/handoffs/lanes/audit-six.md` on `claude/lane-audit-six`). I did not audit them again.
- **SYSTEMS-3X3-LESSON:** audit ten has a TAKE for its keys. Its words, and the district name patch, are with audit eight.

## Ready for the hints

What is on main `3c11bfcefb1f` today, counted from the three banks:

- Grades 6, 7 and 8 have 676 question families, each with one hint. 665 of them share a hint with another family: 398 have one sentence, 209 another. The lane's figure is 649; I will name the 27 it leaves out, and why.
- None of these families has written versions. What changes between two students is the drawn numbers. No hint uses a drawn number today.
- The server sends the hint after the second miss, never before (`functions/shared/pathSolutionSupport.mjs`). A question that allows one try never shows it.
- `tests/platform/writingStandard.test.mjs` passes on main. A hint may have 20 words, 2 sentences, and 15 words in a sentence.

I have a reading sheet that prints, for each changed hint: the question, its choices, key, number ranges, feedback and solution, and two drawn copies made by the product's own code. It also draws each question 40 times and marks a hint that contains the key, a sum that equals the key, or an unfilled blank. Three planted bad hints were all marked. It is a help to the reading and does not replace it: I read all 649.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| A My Math Path Algebra I question on exponential graphs (read in the bank, not on screen) | "Graph y=1(2)^x- 4": the 1 in front should not be printed | no | student, visitor | `drafts/fidelity-v2/algebra1/`, question `mm_A_9A_v2_growth-graph-domain-range`, prompt | none: the question bank only |
| The assignment's instructions, in either Algebra I DOL #3 review (read in the lesson file, not on screen) | "which you will take in Eduphoria": another company's test product, which a visiting district may not use | yes | student, teacher, visitor | `teacher-import-jsons/algebra1-dol3/Algebra1_DOL3_Review.json:9`, `Algebra1_DOL3_Review_Honors.json:9` | none: the lesson file only |

---

Everything below is from the earlier audit three (17 to 19 December 2026), unchanged.

# Lane: audit three (design documents read against the code)

**Branch:** `claude/lane-audit-three`, from the spine `claude/district-platform-phase2` at `a7558edd`.
**Started:** 2026-12-17, by the lead, to read the learning designs (pages 2 to 5) and the platform AI proposal.
**Work:** read each design page against the code on `main` (`bf0c797f`) and the spine (`a7558edd`), check every claim about today's code, the list of new and changed server functions, the first load, the district on every new record, the owner's decisions, privacy and secure tests, and say where the design is weak for students or teachers. I fix nothing in what I read, and this file holds only verdict rows. Nothing here is a pull request, a merge or a deploy, and nothing is written to production.

## Verdicts (newest first; each also sent to the lead)

Each row gives the sha read, what was checked, and the verdict. "Not checked" names what I did not check.

| What | Sha read | Checked | Verdict |
| --- | --- | --- | --- |
| People-writer lane: DEACT-2's notes page, two changes after my c03681092 (K6) | `slice-patches/DEACT-2.patch` at the branch tip `2a867133d` (eight commits on `main` `51c80e807`; `git am` gives tree `6583a7766`, as stated) | Rebuilt the commits by `git am` on `51c80e807`, then took the diff the lane named, from `704d06cce` to `c5c603741`, on `notes/deact-2.md`. It is exactly two lines. A K6 bullet: student A's check is still unanswered when student B signs in on the same page; A's late refusal leaves B signed in, on Home, with no message; B's own refusal then signs B out. And "the same-session guard removed (K6 alone, at both sizes)" is added to "Mutated red". K6 exists in `tests/browser/teacherWorkflow/studentStartCheckJourneys.mjs`. It asserts that B is the one signed in after A's late refusal, that B's Home is still shown, and that no deactivated message appears, which is what the bullet says. Nothing else on the page changed. Not checked: the journey run and the mutation (not rerun here); the rest of the slice (audit two's). | **CONFIRMED** |
| Readiness lane: the R2 sentences of JANORDER's row G 26, held in beba82e1d | the new `slice-patches/R2.patch` on `claude/lane-first-release-readiness` at `4ae2711d9` (head `2a08b87a5`, 7 commits) | Read in `functions/lib/districtRequest.js` as patched. **"R2 takes a student's district from their class, never from the roster row":** `studentRecordFromClass` reads the row's anchors (`anchorsOf("grades/student", record)`) and returns the record with `district` set to the class's. A row naming another district than its class is refused (`STUDENT_ROSTER_DISAGREES`), and it is used for the wrapper's own-record read, the PIN sign-in and the Google sign-in and link. **"A student in no class, or in a class without a district, is refused at sign-in with 'This student's class is not assigned to a district yet'":** with no anchored district it throws `permission-denied` with `STUDENT_CLASS_HAS_NO_DISTRICT`, "This student's class is not assigned to a district yet. Ask your teacher.", covering no class, a missing class, a class with no district, or classes that disagree. **"A failed read answers 'try again'":** inside `withCallerDistrict`, a failed read of the caller's own record throws `HttpsError("unavailable", ACCOUNT_RECORD_UNAVAILABLE)`, "Your account's record could not be read just now. Try again.", and keeps nothing, so the next call reads again. All of it applies only with `issueDistrictClaim` or `requestDistrictFromAccount` on (`studentDistrictFromClassOn`); with both off, the record is used as given. Not checked: R2's code and tests beyond these sentences (audit four's). | **CONFIRMED.** JANORDER's row G 26 is now confirmed in full (with beba82e1d). |
| People-writer lane: DEACT-2's notes page (`docs/plans/switch-ledger/notes/deact-2.md`, 30 lines) | `slice-patches/DEACT-2.patch` on `claude/lane-people-writer` at `ba31ce8bb` (base `main` `4b8366a01`, head `3102d0d5a`; sha256 `da8e2823…a7e929fc7f`, recomputed; `git am` gives tree `863593e31`, as stated) | **First-load bytes, measured myself.** I built both trees with the fixed stamp `budget:exact` uses (`VITE_MATHMASTER_GIT_SHA=000000000000`, the fixed built-at time), then summed the same gzip -9 sizes `check-first-load-budget.mjs` sums, printed as bytes. `main` `4b8366a01`: 136,888, 707,076 and 820,738. The slice: 136,946, 707,162 and 820,843. So **+58, +86 and +105**, exactly the page's figures. **What a student sees** matches `AuthProvider.jsx` in the patch. The check is `resolveSignedInRole().catch(…)`, never awaited, so the screen is not held. Only `functions/permission-denied` and `functions/failed-precondition` (`STUDENT_REFUSALS`) sign out, with `describeAuthError(refusal)`, the server's own words. Any other failure returns with nothing done, and so does a session for another account signed in since (`sessionUidRef.current !== firebaseUser.uid`). **What it leaves out:** the patch touches no `firestore.rules`, so the rules reading the roster status is not in this slice, as the page says. Not checked: the server side (the turn-off, `accountsTurnedOffAtSignIn`, reactivation), the browser journeys K1 to K5 and the mutations (audit two's, with the code). | **CONFIRMED** |
| Readiness lane: the January order's check before R2 (row G 26 of `docs/plans/2026-12-14-january-switch-order.md`) | `slice-patches/JANORDER.patch` on `claude/lane-first-release-readiness` at `e6671e05f` (sha256 `db5b9fdd…`, recomputed; one commit `0fb19a1d2` on `main` `0b74d2ebe`, one row) | Each "why" against the code. **Line 3** (`main`'s `districtReadiness.mjs`) is "backfill completeness", per collection (:10, :257-262). The reason, that a record left without its own district drops out of the lists once R4 asks by district, matches the `QUERIES_ASK_BY_DISTRICT` header ("a filtered list silently leaves out a record without the field"). **Line 12** is "grades in no class" (:46, :384-388), and its READY text is "every student record is in a class, so the grade triggers can decide its district". **Line 14** is on the spine (`550bfa755`, :65-69, :473-486), not on `main` (no `line(14` there), as the row says. Its own NOT READY text says a class without a district "drops out of its teacher's list and refuses its grade triggers", a class code without one refuses the join, and a staff record without one refuses its teacher, which is the row's reason. **Line 16** is in `LINE16.patch` ("roster in a class without a district"), not on `main`, as the row says. **Not checkable yet:** the R2 claims, namely that a student's district comes from their class, a student in no class or in a class without a district is refused at sign-in with "This student's class is not assigned to a district yet", and a failed read answers `unavailable`. The `R2.patch` on that branch today has no `studentRecordFromClass` and no such message; the lane says the new R2 arrives after its gate. | **CONFIRMED for lines 3, 12, 14 and 16. The R2 sentences are held** until the new `R2.patch` (with `studentRecordFromClass`) is on the branch, when I will check them against it. |
| Two-district rehearsal lane: both pages refreshed for `main` `51c80e807` (what the next release carries; the second-release operator plan) | `2942d3771` on `claude/lane-two-district-rehearsal` (the plan based on the spine's `d962723c7` copy) | Reproduced on a scratch checkout of `51c80e807`. **Merges:** 24 `Merge pull request` lines since `33782fbd1`, and #834 to #839 all merged (API). **Manifest:** 268 → 269 (`added finishLatePass`); Path admin identical. **Plan-only:** 258 changed files, `Functions: 267 of 269`, 41 steps, 36 groups, about 81 minutes, the same counts as on `94ba51c2b`. **Rules and config:** no change to `firestore.rules`, `firestore.indexes.json`, `database.rules.json` or `firebase.json` from `94ba51c2b` to `51c80e807`. **Scripts:** 22 files under `scripts/` differ from live, and no file of the release tool (`release-firebase.mjs`, `releasePlan.mjs`, `releaseExecutor.mjs`, the provenance check, the Hosting wrapper) names any of them. **Switches:** `COURSE_CALCULATOR_RULE` is `true`; `BROWSER_CARRIES_DISTRICT`, `QUERIES_ASK_BY_DISTRICT`, `LATE_PASS_FINISH`, `FOLD_LOOK_ALIKE_CHARACTERS` and `issueRoleClaims` are `false`; `DISTRICT_TENANCY` values are identical to live. **First load** (my build): 133.7, 690.6 and 801.6 KB gzip, against the page's 133.7, 690.5 and 801.5, within 0.1. **CI:** `51c80e807`'s CI run is pending; `94ba51c2b`'s CI completed `success`. **Pull request titles** match the page's reading: #835 changes behaviour with no switch (deactivation, "every sign-in path refuses them"); #837 ("switch off") and #839 ("January switch off") are behind off switches. Not checked: the plan page's line-by-line text beyond these numbers; who sees what in a browser; the live first-load figures. | **CONFIRMED** |
| Two-district rehearsal lane: the second-release operator plan with its stale lines corrected for `main` `94ba51c2b` | `90195af12` on `claude/lane-two-district-rehearsal`; against the spine copy `62a09ceb4` (`git diff --no-index`: 18 insertions, 13 deletions, one file) | Every changed line is one of the listed items, and nothing else was rewritten: line 3 (the scripts list gains `districtReadiness.mjs`), 13, the #832 and #833 rows and the "all merged" paragraph, 67, 69 (269; `added finishLatePass`; the rollback's "one function was added"), 71 and 2.1, 104, 111, 126, 137 and section 8's note. **Numbers checked against my own run on `94ba51c2b`** (`f11b500b0`): the new first row (198, 267, 36 groups, 41 steps, 81 minutes, `calibrateLiveChallengeClock` first); the two left out (`resolveLaunchToken`, `resolveClassroomSectionLaunchToken`); 243 callables; `Labels` 271 and 2, total 273. **The formula's correction holds:** with `platformBuildInfo` inside the 267, D = N = 267, and F = 1, E = 3, L = 1 give 1 + 1 + ⌈262 ÷ 8⌉ + 1 = 36 groups, 41 steps, 81 minutes. The STOP line now reads `all 269`. The stale `a53a3ab0d` rows are kept and marked as the rehearsal's record, which is honest. Not checked: the manifest compare's exit code (the line says exit 1; I saw the text, not the code); the document tests (taken as reported); the page's other sections, unchanged from my `bda1b1d18` and `f1a0c53a2` rows. | **CONFIRMED** |
| Two-district rehearsal lane: what the next release carries (`docs/plans/2026-12-19-what-the-next-release-carries.md`, facts for `main` `94ba51c2b` against live `33782fbd1`) | `c40d2fdb4` on `claude/lane-two-district-rehearsal` | Reproduced in a scratch checkout of `94ba51c2b`: **Manifest:** `268 … at 33782fbd1, 269 in this checkout`, `added finishLatePass` and nothing else; Path admin 4 against 4, identical. **Plan-only** (`release-firebase.mjs --project demo-mm-rehearsal --since 33782fbd1`, no network): 198 changed files, `Functions: 267 of 269`, 41 steps, `36 function groups … about 81 minutes`, with `calibrateLiveChallengeClock` alone as group 1. The two functions not deployed are `resolveLaunchToken` and `resolveClassroomSectionLaunchToken`, so item 10's derived labels (271 at HEAD plus 2 at `33782fbd13e6`, 273 in all) follow. The manifest counts 243 callable triggers (item 9's 243). **Switches:** `COURSE_CALCULATOR_RULE = true` (so "all switches off" is indeed false); `BROWSER_CARRIES_DISTRICT`, `QUERIES_ASK_BY_DISTRICT`, `LATE_PASS_FINISH`, `FOLD_LOOK_ALIKE_CHARACTERS` and `ROLE_SWITCHES.issueRoleClaims` are `false`. **`DISTRICT_TENANCY`:** its nine values are identical to live, all `false`, but the block is not byte-identical: one comment, on creation stamps, was rewritten. Say "values identical". **Rules and config:** `firestore.rules` +146 −89, from the one commit `9efb578e2`; `firestore.indexes.json`, `database.rules.json` and `firebase.json` unchanged. **First load** (`npm run build` then `check:first-load` here): sign-in 133.7, student 690.6 and teacher 801.7 KB gzip, against the page's 133.7, 690.5 and 801.6. That is within 0.1 KB; one build each, as the page says. The live figures are not rebuilt here. **CI** for `94ba51c2b`: one run (`CI`, push) still queued when read. **The stale-sentence list:** items 6, 9 and 10 are confirmed by the run above, and items 2, 3 and 5 by the commit and the manifest. I did not re-read the operator plan's line numbers at `646605c69` or `fde2f3de5`. Not checked: the 96 cells (the rules-promotion lane's, as the page says); who sees what in a browser; the live first-load figures. | **CONFIRMED.** Nit: the `DISTRICT_TENANCY` block's values are identical to live, but one comment differs, so not "identical". |
| Roles lane: my nit from b6ced499c (the `loadClasses` reference) | `d79bf30ee` on `claude/lane-roles-district-admins` (one line of `docs/design/school-admin-2026-12/design.md`) | The S-4 paragraph now cites `loadClasses` in `functionsCommon.js` by name, with no line numbers. Nothing else changed. | **CONFIRMED** |
| Roles lane: two corrections to the school administrators page after the owner's approval (the lead's rulings (a)) | `d731f6c88` and `495ad227b` on `claude/lane-roles-district-admins` (the build at `da2dca905`; its patches are audit four's) | **(1) S-4:** the reason holds. `loadClasses` spreads each class document whole (`{ classId, ...classDoc.data() }`), and `listSignInAccess` and `listClasses` pass those records on without stripping anything. The rules let any sign-in read a class record (`match /classes/{classId}` → `allow read: if signedIn()`). So a `school` id would reach a teacher's own class rows too, and the old "a teacher's answer is unchanged" could not hold. The row now says the id travels like `district`, never a name, and is byte for byte today's with `SCHOOL_SWITCHES.records` off. SA1's `saveClassSchool.test.mjs` pins it ("S-4: a class saved with a school carries its id, never a name, in listSignInAccess and listClasses, for its teacher too"). The added note that `saveClass` is the administrators' only holds: it calls `requireDistrictAdmin`. **Line reference:** the page cites `functionsCommon.js:716-719`; `loadClasses` starts at :712 at `495ad227b` and at :654 on `main`, so cite it by name. **(2) The header:** right. The school is never a sign-in label, and nothing on section 4's list returns a person's own `schoolAdminOf` (S-1 returns the district's schools, not the caller's). So the `schoolStaff` header can show only the address and "School administrator", with the name arriving in function 11's answer. Both changes go to the owner through the decisions page, as the page says. Not checked: the built screen pictures; the patches' code (audit four's). | **CONFIRMED.** Nit: cite `loadClasses` by name, not :716-719. |
| Lead: the roster row's `district` proposal (`docs/plans/2026-12-19-roster-district-rules-proposal.md`, on paper) | `928d1fe74` on `claude/lane-first-release-readiness`; rules and app code at `main` `35c59ffca` | **The browser never writes a roster row's `district`: confirmed.** I searched every reference to a top-level `grades/{id}` in `src/`: literal `doc(db, 'grades', id)` paths, `collection(db, 'grades')`, and any constant set to `'grades'` (none is used for a write). Every write to the row itself is a partial update: `transaction.update(studentRef, studentPatch)` (workspaceAssignmentActions.js:1144), `batch.update(doc(db, 'grades', student.id), gradePatch)` (:1358), `batch.update` in supportEvidenceStore.js:160, `writer.update(…, new FieldPath('gradesByAssignment', …))` (responseDetailStore.js:172 and :199), and `updateDoc` in assignmentActivity.js:63. There is no `setDoc` and no browser create of a roster row. None of those files writes a `district` key: the one `district` in workspaceAssignmentActions.js, :1239, strips it from an assignment copy. R3's 22 writes (`SITES` in `tests/platform/browserCarriesDistrict.test.mjs`, `SITES.length === 22`) include no `grades`. **Citation correction:** the proposal sources this to "the header's last paragraph" of `browserCarriesDistrict.js`. That paragraph is about records under a roster row, not the row itself. The evidence for the row is the test's `SITES` list. **No `get()` added: confirmed.** Both helpers compare `request.resource.data` with `resource.data` only. **Refuses nothing the app writes: confirmed.** A partial update keeps the stored `district`, so "unchanged" holds, and the app never creates a roster row from the browser (the rules allow a teacher's create, `firestore.rules:1001`, but nothing in `src/` makes one). **Rule placement:** the `grades` update block (from :987) has `rosterAuthorizationUnchanged()` and the create block (:1001) has `sisIdentityAbsentOnClientCreate()`, as the proposal says. The KNOWN GAP test is `tests/rules/districtStampRules.test.mjs:116`, with the comment quoted. Not checked: the emulator (the proposal is on paper, with nothing to run); R2's class-based district (audit four's). | **CONFIRMED,** with one citation correction: cite `SITES` in `tests/platform/browserCarriesDistrict.test.mjs` (22 sites, no `grades`), not the header's last paragraph. |
| People-writer lane: my nit from c48759ac3 (the go-ahead runbook's step 4) | `slice-patches/RUNBOOK-NIT.patch` on `claude/lane-people-writer` at `9f4aab476` (one docs commit `612c66829` on `c9cd78220`; patch sha256 `e3c3d8d7…6121eda`, which I recomputed) | Step 4 of the draft runbook now adds: "The dry run reads the record, not the district's data: a database changed since the export is caught only by `--execute`, which refuses it." One file, one line; nothing else changed. Not checked: the lane's gate on the tree (taken as reported). | **CONFIRMED** |
| People-writer lane: follow-up docs on PURGE-DRY-RUN (the go-ahead runbook's steps 4 and 5; the way-back page's account comparison) | `slice-patches/PURGE-DRY-RUN-FOLLOW.patch` on `claude/lane-people-writer` at `5e7f190cb` (base `bdf409fe5`, head `c9cd78220`; two commits) | (1) `415625350`: the go-ahead runbook (DRAFT) steps 4 and 5 now type `--project` on both dry runs and say what each reads: the export plus the district's record, one document; for the accounts purge, no sign-in account or file. That matches the scripts as patched by PURGE-DRY-RUN (`readRecord: !execute && Boolean(project)`; the "NOT READ" and "AS THINGS STAND IT WOULD REFUSE" lines). **One gap:** step 4 says the dry run refuses "where the real run would, retention included". The real run also refuses a database that no longer matches the export, and no dry run checks that. The way-back page says so ("still checked only by `--execute`"); the runbook should too. (2) `c9cd78220`: the page now says every sign-in account is "as it was in full (all but its last sign-in and refresh times)". That matches the test's new `accounts()`, which compares `user.toJSON()` whole, dropping only `metadata.lastSignInTime` and `lastRefreshTime`, in the same `deepEqual`. Not checked: the emulator run (not rerun here). | **CONFIRMED.** Nit: the runbook's step 4 should add that a database changed since the export is caught only by `--execute`. |
| People-writer lane: the way-back page re-cut (the `classJoinedAt` paragraph, finding 1 as the owner's decision, dry runs with `--project`) | `6c4842f49` on `claude/lane-people-writer`; page as in `slice-patches/PURGE-DRY-RUN.patch` (two commits) | **Page against the patch:** step 3's and step 4's new lines are printed by the patched scripts. `THE DISTRICT'S RECORD WAS NOT READ (no --project)` and `AS THINGS STAND IT WOULD REFUSE` come from `purge-district-data.mjs` and `purge-district-accounts.mjs`. With `--project`, the dry run opens the database only to read the district's record (`readRecord: !execute && Boolean(project)`) and prints "only the district's record was read … nothing was written or deleted". **Page against the test:** `demoPeopleWayBack.test.mjs` asserts both dry runs. Without `--project` each says "THE DISTRICT'S RECORD WAS NOT READ". With `--project` and today's end day each says "AS THINGS STAND IT WOULD REFUSE … The retention period has not passed", and `--execute` still refuses. **Finding 1** is now the owner's decision, with both commands: (a) today's date and 30 days' wait; (b) a day 31 or more back, the receipt naming who typed it. That is a fair statement of the choice. **The `classJoinedAt` paragraph** holds: the field appears nowhere in `functions/` on `main`, while the spine stamps it (`CLASS_JOINED_AT_FIELD`, `classModel.mjs:213`). The "still checked only by `--execute`" line, that the database matches the export, is accurate. Not checked: the patch's code and unit tests (audit two's); the emulator run (not rerun here). | **CONFIRMED.** |
| Rules-promotion lane: the rules promotion page (`docs/plans/2026-12-19-rules-promotion.md`, 71 lines; the same text inside `slice-patches/RULESPROMO.patch`) | `55f56f0b3` on `claude/lane-rules-promotion`; code at `main` `a53a3ab0d` | **Section 1, reproduced:** I applied `RULESPROMO.patch` by `git am --3way` on `a53a3ab0d`. `firestore.rules` comes out +371 −211, 2,974 lines. `diff` of the draft before against the promoted file shows exactly the three comment lines (116-118: a blank comment line and "A DRAFT FOR REVIEW…"). The draft file is gone, and the tree is `c8dd0dc23`, the one the cells file names. **Section 3's counts, recounted independently** from `tests/rules/districtIsolationMatrix.expected.json` and `districtIsolationMatrix.enforced.expected.json` on `main` (13,122 cells each): **451 differ.** 368 are district B with the same sign-in (student 60, teacher 113, administrator 20, district administrator 20, root administrator 155) and 64 are district B as a different person, so 432 of district B lose district A's records. All 432 are allowed today and refused with the flag on (377 from allowed, 55 from allowed-without-the-record). The other 19 are district A: `grades` create by an administrator and by a district administrator, allowed to refused, and 17 lists by a district administrator, refused to allowed or allowed-without-the-record, exactly the collections the page names. **Section 4's order against the proposal** (`2026-12-17-rules-promotion-slice-proposal.md` on the spine, section 6): merge the day before the promotion's own flag-off release, after R4 is live; read the flag before releasing; release through the tool. The page keeps that order, adding a school day with the flag off before the flag, as the January page's step 6 does (release, confirm the deployed rules, then the flag). **Section 6** matches: R4 first, so that lists ask by district. The flag step's readiness (lines 1, 3 and 6 READY, under 30 minutes old, `--expect issueDistrictClaim=true`, one report for each district with a record) and the turn-back with no report match `set-district-rules-flag.mjs:9-29` and January step 6. Not checked: the 96 live-against-today cells (#811); the 12,960-request emulator runs and the flag-read counts (12 of 13, 9 of 11); the sorted-permission counts (256: 128, 24, 20, 84); the four "only boolean true" cases. These are audit two's with the patch, and taken as reported here. | **CONFIRMED.** |
| People-writer lane: the demo people writer's way back (`docs/plans/2026-12-19-people-writer-and-its-way-back.md`) | `393a4ac2c` on `claude/lane-people-writer` (page and test as in `slice-patches/PEOPLE-WRITER.patch`); tools at `main` `a53a3ab0d` | **Commands and printed lines:** searched the five tools for 24 flags and strings; every one is in `scripts/` on `main`. That includes `--ended-at`, `--undo`, `--receipt`, `district-end-receipt`, `PLAN FINGERPRINT`, `Exported district … collection files`, `THIS EXPORT IS NOT COMPLETE`, `Verified: every file matches the manifest, and the export is complete.`, `Would DELETE`, `The retention period has not passed`, `deletion-certificate`, `--resume`, `account-purge-plan.json`, `PLAN WRITTEN. Nothing was deleted.`, `--delete-sign-in-accounts-and-files`, `--bucket` (required at `--execute`, purge-district-accounts.mjs:56) and `account-deletion-certificate`. `MARKED ENDED: …` is built from a template (mark-district-ended.mjs:89), and the test asserts the same text. Step 1's `--confirm-project` is required at `--execute` (:48), though the tool's own usage comment (:11) leaves it out; the page is right. **Finding 1 (the 30 days a profile file cannot set), right:** `write-district-record.mjs` passes only `{ aliases }` (:59) to `districtRecordFromProfile`, so `retention.purgeAfterEndDays` is always `DEFAULT_PURGE_AFTER_END_DAYS = 30` (districtRecord.mjs:64, :91). The test asserts `['ended', today, 30]`. **Finding 2 (the record purge's dry run does not see it), right:** `purge-district-data.mjs` opens the database only with `--execute` (:50). The retention check (districtPurge.mjs:142-149) therefore runs only then. The test asserts the dry run passing (exit 0) and `--execute` refusing with "REFUSED. Nothing was deleted. … The retention period has not passed". **The test's assertions** match the page's claims. They include: the undo back to `active` with no `endedAt`; the accounts plan line; "every record of the first district is byte for byte as it was" and "every sign-in account of the first district is exactly as it was" (`deepEqual` of the before and after); the trainee's PIN gone; and no record naming the demo district left but its own ended record. **Precision:** the exact counts on the page (23 written, 27 records in 9 files, 25 deleted, accounts 1, 1 and 0) are what the run printed, not what the test pins, since it matches `\d+`. Say "in the rehearsal" for each, as the page mostly does. Not checked: the test run itself (not rerun here); the mutation claims; the writer's own guards. | **CONFIRMED.** |
| Two-district rehearsal lane: critical-path page corrected (rows 5, 9, 12, 16 and 17; the R2 and R6 rows) | `de9b50fa9` on `claude/lane-two-district-rehearsal` (page diff from `038bb6bbe` only; the branch also carries an unrelated slice patch, not read here) | **Row 16 and R6:** `jobWalksReadiness` (spine `districtTenancy.mjs:155` onward) refuses `scopeJobWalks` without `requestDistrictFromAccount`, `stampNewWrites`, `BROWSER_CARRIES_DISTRICT` and `issueDistrictClaim`, and never reads `claimRequired` (0 mentions in the function), so "it does not need R5" holds. R6-GUARD exists: `slice-patches/R6-GUARD.patch` on `claude/lane-people-writer`, and `c3363b19b` is on that branch. **Row 9:** `functions/shared/assignmentAnchors.mjs` on `main` is slice K2 (its header: "the lead's decision F1 … slice K2"). The January page (line 35) says `requestDistrictFromAccount` does not go on before K2 is deployed. **Row 5:** the new order (re-roster after step 9, with the step-8 backfill covering rows written earlier) follows from where the stamp and the label come from (R1 and R2), as the page now says. **Row 16's place:** the January page puts `scopeJobWalks` at step 4a, the week of 12 Jan, before the rules (lines 33 and 47). **Rows 12 and 17** are preconditions taken from the January page and the demo page, which the page names as its source for readiness-line numbers. I did not re-derive those numbers. The "both, R2 first" answer on the claim issue is the lead's, as recorded. | **CONFIRMED.** |
| Second-release-plan lane: my nit from bda1b1d18, plus one reworded line | `e7b80a84f` on `claude/lane-second-release-plan` (two docs commits on `263a82e46`, one file, 2 lines) | `3cb22a3e7`: the minutes line now cites `release-firebase.mjs` line 352. `e7b80a84f`: the note above the prompt now says `<SPINE>` is the spine commit the lead names on the day, since a commit cannot carry its own id. The prompt itself is unchanged. Nothing else changed. | **CONFIRMED** |
| Second-release-plan lane: the operator plan for the second release (`docs/plans/2026-12-19-second-release-operator-plan.md`, 201 lines) | `263a82e46` on `claude/lane-second-release-plan`; code at `main` `a53a3ab0d` | **(1) R1 refusal:** ran the node one-liner on `a53a3ab0d`: `stampNewWrites=false dualWriteDistrictSettings=false`, `exit 0`; the `#830` grep printed `0`. On #830's head `d17e41243` both switches are `true` (lines 56 and 100 there; 55 and 99 on `main`, as the page says). **(2) The diff:** `--numstat` gives `146 89 firestore.rules` and nothing for `firestore.indexes.json`, `database.rules.json` or `firebase.json`. There is no `storage.rules`, and `firebase.json` has no `storage` key. `git diff --name-only 33782fbd1 a53a3ab0d -- scripts` lists exactly the five files named. **Both manifest compares**, run here: `268 … 268`, `Every function's definition is identical.`, and for `functions-path-admin` `4 … 4`, identical. **(3) The plan-only run, reproduced:** after `npm ci` in a scratch checkout of `a53a3ab0d`, `node scripts/release-firebase.mjs --project demo-mm-rehearsal --since 33782fbd1` (no network; `--since` replaces the live-build fetch) exited 0 and printed the first row exactly. That is 126 changed files, the four targets with `NOTE: … firestore.rules.district-draft`, `Functions: 107 of 268`, `(no function: shared/courseCalculatorRule.mjs: no function loads it)`, 20 steps beginning `functions group 1/15` with `inspectStudentResponse`, `syncGradeToClassroom` and `syncSectionGradeToClassroom`, `closeOverdueLiveChallengeRounds` alone after both checks, `15 function groups … about 34 minutes`, and `Plan only.`. **The formula** reproduces all seven rows by hand: 15, 19, 21, 21, 21, 17 and 17 groups; steps = groups + 5; and minutes = groups × (45 + 90) ÷ 60, rounded (release-firebase.mjs:352). **(4) Labels:** `summarizeFunctionLabels` (releasePlan.mjs:655-675) groups the functions by `mm-git-sha`, and both codebases write that label at deploy (`write-functions-provenance.mjs --codebase default` and `--codebase path-admin` in `firebase.json`). So a partial release shows two rows: D + 4 = 112 at HEAD and 160 at `33782fbd1`, 272 in all. That is read from the code, as the page says. **(5) Cleanup policy:** in firebase-tools 13.35.1 the warning is `containerCleaner.js:71` ("Unhandled error cleaning up build images…"). `functions-artifacts-setpolicy.js` takes `--location`, `--days` and `--none` (refusing both of the last two), requires `artifactregistry.repositories.update` and `artifactregistry.versions.delete`, and asks "Do you want to continue?". **(6) References** spot-checked and correct: :103 (the default project), :129 and :312-314 (`selectFunctions`), :364-367 (plan only), :478-491 ("not in this release, still unreachable"), `RELEASE_TARGETS` :57-64, `rollbackSteps` :623, hosting wrapper :51-71, and `firebase.json` :95-97. **One reference is off by one:** the minutes line is `release-firebase.mjs:352`, not 353. Not checked: rows 2 to 7 (the merges of open PRs; only the formula and `main`'s row were checked); the CI statuses named in section 3; `--execute`, `--whats-live` and the rollback (not rehearsed, as the page says). | **CONFIRMED.** Nit: "line 353" should be 352. |
| Two-district rehearsal lane: the critical path to the demo district (`docs/plans/2026-12-19-critical-path-to-the-demo-district.md`) | `038bb6bbe` on `claude/lane-two-district-rehearsal` (docs only) | (1) **R2 to R7 and the rules promotion are not cut anywhere:** no open pull request is one (I read the list of 13 open PRs through the API), no branch is named for one, and no `slice-patches/` file on any `claude/lane-*` branch names one. R1 is #830, a draft on hold, as the page says. (2) **The `scopeJobWalks` guard is on the spine only.** "scopeJobWalks is on, and issueDistrictClaim is off" is in `functions/shared/districtTenancy.mjs` on the spine and absent on `main` (`a53a3ab0d`). (3) **The people writer is on the spine only:** commit `0c256628e` is an ancestor of the spine and not of `main`, `main`'s `scripts/` has no demo-people file, and no open PR carries it. (4) "The claim issue": the page's reading (R2's label plus `backfill-district-claims.mjs`, which is on `main`) is flagged as a guess, and the alternative is named in the R5 row. That is honest, and only the lead can settle it. Also checked: R3 and R4's code is on `main`, behind off switches (#805 merged; `vite.config.js` defines both). Not checked: the facts the page itself marks as taken from the lead's state page (the live rules, DEACT ordered); each step's undo; the 20-step order against every design. | **CONFIRMED.** For the lead: say which "claim issue" was meant (R2's label and backfill, or R5's staff-record stamp). |
| Readiness lane: two owner decisions written in as decided (the student-accounts file; the scratch project) | `9df2d019` on `claude/lane-first-release-readiness` (one docs commit on `725e13e04`, 2 files, 4 lines) | Read against the decisions page on the spine (`docs/commercial/owner-decisions.md:471-475`, "I accept all 3"). (1) Runbook 1b and Steps page step 10 now say the student-accounts file is kept beside the export until 30 June 2027, student accounts only, and the full accounts file is deleted right after the filter and never uploaded. That matches decision 2. (2) Runbook 2a item 6 and a new bullet in Steps page step 13 say the scratch project is deleted as soon as the live purge's `--verify` passes (step 13), which also deletes its copy of the export. That matches decision 3 as the recommendation the owner accepted put it ("after step 13's `--verify` passes"). The scratch purge's own `--verify` (4b2) comes earlier, so the lane's reading is the one that keeps the copy until the live purge is proven. **One wording risk, on the decisions page, not this commit:** item 2 says "the full export is deleted after filtering". Read literally, that could mean the database export, which the break plan keeps until 30 June 2027. The runbook reads it correctly, as the full accounts file. The decisions page should say "the full accounts file". | **CONFIRMED.** Note for the lead: reword decisions page item 2 to "the full accounts export". |
| Readiness lane: my qualifier from 4a527369a (the purge's account count) | `725e13e04` on `claude/lane-first-release-readiness` (one docs commit on `997ee03ad`, 2 files, 3 lines) | The three places (runbook 1b "Why", rehearsal 6.2, rehearsal 6.3 item 3) now say each student's result and audit line carries `deletedAuthUsers` and the purge never totals it. Nothing else changed. | **CONFIRMED** |
| Readiness lane: the two gaps the purge's yes depends on (runbook 1b, the sign-in accounts; 2a and 2b, the scratch project), the Steps page, and the December rehearsal's new section 6 | `997ee03ad` on `claude/lane-first-release-readiness` (one docs commit on `479428506`, 4 files) | **Code claims at `33782fbd1`:** (a) 2a.4 holds. The deletion's dry run calls `auth.getUser(uid)` for each account and accepts only `auth/user-not-found` (accountsFunctions.js:2858-2875), and readiness lists accounts through `auth.listUsers` with no catch (districtReadiness.mjs:134-135). So a scratch project without sign-in stops at 3a, and 3a is the check. (b) 6.3, the first two findings, hold. `setStudentAccountStatus` reports `sessionsRevoked: uids.length`, whatever happened, with both the disable and the revoke `.catch(() => {})` (from :2054). The Google sign-in path checks only that the roster row exists, never its status (:405-426). (c) **6.3's third finding needs a qualifier.** It is true that the plan, the run and the receipt never sum the accounts, and nothing under `scripts/` reads `deletedAuthUsers`. But each student's batch result (`studentDeletionBatch.js:220`, :248) and each `student_permanently_deleted` audit line (accountsFunctions.js:2922) do carry `deletedAuthUsers`. The count exists per student; the purge just never totals it. **Commands:** every new command is a `gcloud`, `firebase` or `node` line in documented shape. I found no Google rule stated from memory. The one that reads like one ("sets which project is billed for the call") is gcloud's own help text for `set-quota-project`, which I read here. The id rule cites `gcloud projects create --help` and the tool's own check. **The design choice (2a.5)**, copying the export into the scratch project's own bucket rather than granting read access on the live bucket, is right: the grant would change production's access, and the copy changes nothing there. **Privacy:** the full export holds teachers' password hashes, and the runbook says to filter it down to the student accounts (no passwords) and delete both local files. Where to keep the student file, and for how long, is left to the owner, with the export's date (30 June 2027) recommended. The filter refuses to overwrite. Not checked: the emulator rehearsal of 1b (not rerun; its results are taken as reported); real `auth:export` and `auth:import`, project creation and billing (the page says these are not proven anywhere); the doc-reading test count. | **CONFIRMED.** One qualifier for 6.3 item 3: say the count is in each student's audit line and batch result, and the purge only fails to total it. |
| Two-district rehearsal lane: the merge-order page rebased on the new `main` (#815 merged) | `1e4405ca9` on `claude/lane-two-district-rehearsal` (docs only) | **(1) Merges:** I ran `git merge-tree --write-tree` for #811, #816, #818, #819, #820 and #821 against `059916503`. Each exits 0 with no conflict. **(4) The new INEQSOLVED re-cut:** I applied the faults chain's FAULT2 and INEQSOLVED by `git am --3way`. They apply clean on `059916503`, but the recorded box `22d4b21a3ebc65d7` describes one hunk that covered FAULT1's and INEQSOLVED's changes together ("two changes whose hunks touch"). With FAULT1 now on `main`, the first hunk of `functions/shared/solverRaceEquivalence.mjs` shrinks from `+343,37` (against `33782fbd1`) to `+343,15` (against `059916503`). So the recorded hunk is gone, and a smaller one with no box takes its place, which is exactly the failure described. I could not run `ledger:switches` itself here: no checkout in this container has the root dependencies (`vite`), so the exit code is not mine. **The order** is the old one minus #815, with INEQSOLVED added to the re-cuts, now 7 with no roles patch. That follows from the confirmed 6 in `03341b435`. Not checked: (2) the roles chain's 14 patches applied on #811 and their byte-identity; (3) CF1 to CF4 alone; (5) the re-run pair table; (7) the combined tree's lint, build, manifest and 21,451-test run (all taken as reported); the ledger runs. | **CONFIRMED** for what I could check: the six merges and the cause of the INEQSOLVED re-cut. Everything else is taken as reported. |
| Two-district rehearsal lane: "the merge order after the release" (`docs/plans/2026-12-19-merge-order-after-the-release.md`, 160 lines) | `b4f18ebe2` on `claude/lane-two-district-rehearsal` | **The method** (each unit as a commit on `main`, every pair through `git merge-tree`, then the chosen order built end to end and the whole suite run) is sound. It is the only way the page could find the two non-textual collisions (#818 against B1). **Checked myself:** (a) I read the seven pull requests' file lists through the API. No two share a file, and the counts match the table: 25, 4, 14, 4, 30, 3, 26. So 21 of the 55 pairs are clean as claimed. (b) The one code conflict is real. #819 and patch S each add one import and one `define` line in `vite.config.js` (`COURSE_CALCULATOR_RULE` and `DISTRICT_ADMIN_SCREENS`), so "keep both" settles it. (c) CF4 declares `FOLD_LOOK_ALIKE_CHARACTERS = false` and does not touch the switch table, which on `main` has no row for it, so the switch-ledger failure on CF4 alone follows. **The re-cut count:** "each conflicting pair costs exactly one re-cut of the second one" holds per pair. But the page counts units, not pairs, and a unit merged after several partners is re-cut once for all of them (S for #819, #821 and CF2). The vertex-cover argument is right as a lower bound. The smallest cover by units is 5 (the roles chain, #819, CF2, CF3, CF4), and the page says "5 or 6". It picks the 6-unit order because a re-cut of an early roles patch (A2a, B6) forces every later patch to be applied again and re-audited. "Exactly one" is therefore not true of a chain patch, and the page says so in section 3. **Out of date since it was written:** #815 was merged at 22:15 UTC, so `main` is now `059916503`. The page treats #815 as open and `main` as frozen at `33782fbd1`. Its order starts with #815, so nothing in the order changes, but every later unit should now be tried on the new `main`. Not checked: the 34 pairs that involve a chain, beyond the two above; the scratch tree's lint, ledger, build and manifest results and the 21,451-test run (taken as reported); LP2 (not built). | **CONFIRMED,** with one note: say that #815 merged (`main` `059916503`), and re-run the `merge-tree` table on the new `main` before the next merge. |
| Readiness lane: the December steps rehearsal record (steps 10 to 13 and 15 to 17, on the emulators), with runbook and Steps page fixes | `ea9de5dc3` on `claude/lane-first-release-readiness` (one commit on `5247bd094`, docs only: 4 files) | **The record's quotes against the tools:** I searched `scripts/`, `functions/shared` and `functions/lib` at both `33782fbd1` and `de2c5adbe` for each of 15 quoted messages, and every one is there. They include: the 5a refusal "the district, its profile or the aliases changed"; "means nothing against the emulators"; "already holds a receipt"; "needs the journal of a purge that did not finish"; the stamping refusals for backfill and undo; "no record without a district in any collection"; both demo-project guards; `MATHMASTER_BACKFILL_EMULATOR_STAMPING`; line 4's "written to the shared document only"; "expected on"; "still name a planned student"; "counted apart"; and "features not stored, read as off". **The findings against the code:** (1) The fingerprint covers the project (districtRecordWriter.mjs:55-60, "a dry run for one project is never the plan for another"), while the refusal names only district, profile or aliases. So the runbook's old "typed back in 5a" was wrong, and the new warning is right. (4) `districtSettingsCopy.mjs` never reads `dualWriteDistrictSettings` or `stampNewWrites`, so it copies with both off, as found. (8) The spine's `DISTRICT_FEATURES` adds `pilotReport` and `restroomPass` to main's eight, so the record and its fingerprint differ between checkouts. (7) Only the spine's `districtBackfill.mjs` names `test_connection`; main stamps it like any grade. The purge's `student_permanently_deleted` lines carry a receipt id and counts only (accountsFunctions.js:2922-2926), so labelling `adminAuditLog` with the district shows a district administrator no deleted student's name. **Runbook fixes** (sections 2, 3b, 3c, 4a, 4c, 4d, 5b2, 5b3, 5c) and **Steps page fixes** (steps 11, 16, 17) say what the record found, in the order found. Not checked: I did not rerun the rehearsal (the outputs are in the lane's scratch folder). The counts (122 documents, 110 collections, 20 at the end), the fingerprints and the stand-in's refusal are taken as reported. | **CONFIRMED.** The day-stopper stands as the record names it: R1 is not cut, so no backfill can run in December. |
| Roles lane: school administrators design, my four changes from 7b7a4398d | `47220df93` on `claude/lane-roles-district-admins` (one docs commit on `38f05a4fc`, the one page) | **(1) Confirmed, and the lane found a grant I missed:** `assignments` list (firestore.rules:2054 at `de2c5adbe`, `signedIn() && !studentAssignmentListScoped()`). That makes seven grants on `signedIn()` alone. I checked the lane's claim that every other `signedIn()` grant also asks for role `student`: the Live Challenge blocks at :1697, :1719, :1732, :1745 and :1780 and `classPointAnnouncements` at :2479 each add `token.role == 'student'`. The page now makes both scope flags (`studentGetScoped`, `studentListScoped`) a precondition of `ROLE_SWITCHES.schoolAdmins`, with a readiness line that will not show READY without them (turning-on step 4). The other five reads are the owner's O-S12 (suggestion: read as a student does; alternative: a named rule draft). The rules test now holds "only the five records a student reads". (2) S-8: `accountRecordPathFor` gains `schoolStaff` → `teacherDirectory/{email}` with the verified-email check, and S-2 never issues `schoolStaff` without its district label (tested). (3) The `schoolStaff` branch comes before the `isAuthorizedTeacher` call at :359 (tested). (4) AuthProvider re-resolves `schoolStaff` at start-up with `SCHOOL_ADMIN_SCREENS` on, and the page notes the gate reads the staff record on every call. Line numbers are now given for both main and the spine. Not checked: nothing is built, so the readiness line and the tests are design only. | **CONFIRMED** |
| Roles lane: school administrators design page (`docs/design/school-admin-2026-12/design.md`, 252 lines), adversarial read before the lead and the owner | `38f05a4fc` on `claude/lane-roles-district-admins`; code read on the spine `de2c5adbe` | **Holds:** `teacher()` in the rules asks for role `teacher` (firestore.rules:13-15), and `requireTeacher` does too (functionsCommon.js:493). Every role check I swept on the server asks for `teacher` or `student` by name. That covers the 29 callables with no gate in their own body (`assignmentForTeacherCall`, `assertTeacherMayManageAssignment`, `rewardTeacher`, `runAssignmentAiRequest`, `saveTeamsSyncMakeupRule`, Live Challenge's `verifiedTeacherEmail`), the Classroom entries and `retroactiveAccommodation`. So `schoolStaff` is refused by every callable that wants a teacher. `isAuthorizedTeacher` (:77) is used where the page says (:921, :938, :1089, :1158; it cites 1087 and 1156). **Wrong: "The rules grant `schoolStaff` nothing."** Six blocks grant on `signedIn()` alone: `assignments` get (:2046, while `platformFlags/assignmentReadScope.studentGetScoped` is not true, any signed-in account gets any assignment by id), `settings` (:2406), `platformFlags` (:2434), `classes` (:2463, every class), `pathCoverage` (:2503) and `pathReleaseState` (:2516). So until that flag is on, a `schoolStaff` sign-in can read every assignment it can name, answer keys included as far as they are on the document. That is the D1 exposure S-2 exists to stop. **Missing from the named list:** (a) those six rule blocks: either the page depends on `studentGetScoped` being on before `ROLE_SWITCHES.schoolAdmins` (and accepts the other five reads), or it names rule changes, and "rules: none new" goes. (b) `accountRecordPathFor` (districtTenancy.mjs:511-512) finds an account record only for `teacher` and `student`. A `schoolStaff` sign-in with no district label has no record path under `requestDistrictFromAccount`, so it needs a named change, or a rule that `schoolStaff` is never issued without its label. (c) `resolveSignedInRole` itself calls `isAuthorizedTeacher` (:359). With S-6, a `teaches: false` record fails that check, so the S-2 branch must come before :359, or such a person falls through to "not set up". Say the order. (d) Browser: AuthProvider re-resolves a sign-in only when it has no role or is `teacher` (AuthProvider.jsx:121). A `schoolStaff` label is never re-checked at start-up, so a removed role lasts until the token expires (the page's "up to an hour" holds only if that path is named). **Order (§5.3):** sound. The district chain first, then records, the role, screens, and functions 11 and 12. Turning-on step 1 (the labels) before anything passes is right, since S-7 compares the sign-in's label. Not checked: the schools store's switch and `listSchools`; O4's removal against the build plan's text; the pictures (none yet). | **TAKE WITH CHANGES.** (1) §1.1 and the rules line: name the six `signedIn()` blocks. Make `platformFlags/assignmentReadScope.studentGetScoped` = true a precondition of `ROLE_SWITCHES.schoolAdmins`, checked by readiness, or name a rule change so `assignments` get needs a teacher or student. Say whether `schoolStaff` may read `classes`, `settings`, `platformFlags`, `pathCoverage` and `pathReleaseState`. (2) Add to §4: `accountRecordPathFor` for `schoolStaff`, or a stated rule that it is issued only with its district label. (3) S-2: the `schoolStaff` branch comes before the `isAuthorizedTeacher` call at :359, with a test. (4) The browser list: AuthProvider re-resolves `schoolStaff` at start-up like `teacher`, or the page says a removed role lasts until the token expires. |
| Restroom lane: my N7 nit on the steps 5 and 6 page (from 477dd4d16) | `c133f4188` on `claude/lane-restroom-pass` (one docs commit on `5f15d1d6b`, the one page, 3 lines) | A new paragraph, "The log lines", says that functions 11 to 13 writing one `adminAuditLog` line per call is N7's recommendation (design 13.3), with the owner's yes still open. Function 11's row carries the same mark. Nothing else changed. Not checked: the lane's gate (taken as reported). | **CONFIRMED** |
| Classroom-faults lane: my four changes from 8a7b8ce11 | `ec3401023` on `claude/lane-classroom-faults` (one docs commit on `4c45ce742`: the page, the status file, two probes with outputs) | (1) **Fault 2** is corrected. The new reason not to borrow the attendance stub holds: `extensionStub` keeps only `{ dateKey, grantedAt }` (`studentAssignmentOverrides.mjs:175-183`), and the return check-in lists any override with an `extension` as an absence extension (`returnCheckIn.js:120-127`). Option (a), shortening privately and mirroring in the same transaction, states its remaining risk: an old tab can reopen the window until its original end. (2) **Fault 4b:** the `-+` item is removed. (3) **Fault 4a:** NFKC is replaced by a fold of U+1D400 to U+1D7FF (per character) and U+FF01 to U+FF5E, plus ℎ, after `asEditorSpelling`. I reran the lane's `foldProbe` against `matchesFieldAnswer` in a checkout of this head: its output reproduced byte for byte. I added seven pairs of my own. x⁻¹ against x^{-1} stays right. 𝑥⁻¹ against x-1, ｘ₂ against x2 and 𝑥ⁿ against xn stay wrong. Full-width `２＾３` = 8, `３／４` = 0.75 and `𝜋r^2` = πr² become right, which is intended (the student typed ^, / and π). (4) **Fault 1:** the weekly count must read `previousUses`. `latePassStore.mjs:496-500` passes one document per use, and the class line (:843-847) reads uses by class the same way. The owner's question is now explicit. Not checked: the single-fold probe line by line beyond its output; the build order's sizes; the lane's gate (taken as reported). | **CONFIRMED** |
| Restroom lane: steps 5 and 6, and the smallest pilot (new page), plus the turning-on page updated | `5f15d1d6b` on `claude/lane-restroom-pass` (docs only, on spine `ae512cb4a`) | **Indexes:** "none new" holds. `firestore.indexes.json` at `ae512cb4a` already has `restroomPassRequests` on (`district`, `school`, `requestedAt`) and on (`district`, `requestedAt`), and `restroomPassShares` on (`district`, `grantedAt`). "Start time" on the page means `requestedAt`. **Rules:** `restroomPassShares` is `if false`, as built. **The roles lane's parts:** `requireDistrictAdmin` occurs nowhere in `functions/` on `main` (`33782fbd1`) or the spine (`ae512cb4a`); it is on `claude/lane-roles-district-admins` (`7ea7bfd16`, A2a). `requireSchoolAdmin`, `schoolAdminOf` and `listDistrictSchools` are on neither. **Function 12's share read:** `listClassRestroomPasses` already admits a teacher a class is shared with (its refusal names "a teacher it is shared with"). **Pilot table:** the three-district check ("This class cannot use the restroom pass yet") and `timesUnknown` (Approve allowed, no timer) match the store. The `issueDistrictClaim`-before-release order matches my 7630122dc row. `claimRequired` gating `restroomPassAvailable` matches step 1. **Turning-on page:** step 4 is now "on the spine at `ae512cb4a`, not on main", and the R-CLOSE gap is recorded as closed (spine commit `c18fe1927` "R-CLOSE by direct reads"; its code is audit two's). **One nit:** functions 11 to 13 each "write one `adminAuditLog` line", stated as settled. N7 (design :1106) still asks the owner to "confirm that logging each view is wanted". Not checked: step 5's slot contract against `districtConnectors` (design only); R-CLOSE's code; the 7.4 floors' arithmetic. | **CONFIRMED.** Nit: mark the log line on functions 11 to 13 as "per N7, recommended; the owner's yes still open". |
| Classroom-faults lane: five faults from the owner's classroom, investigation page (`docs/plans/2026-12-18-five-classroom-faults.md`, 682 lines) | `4c45ce742` on `claude/lane-classroom-faults` (one docs commit on `main` `33782fbd1`) | Each "what happens and why" claim read against the code at the head. I also ran the shared grader myself, and pulled MathLive 0.110.0 (the lockfile's version) to read its defaults. **1, second Late Pass: confirmed.** The three enforcement points are as stated: `latePass.mjs:334`; `isActiveLatePassUse` at `latePassStore.mjs:128` (redeemed means active for good) and its use at :355; the replay at :467. The per-assignment id is :122, `previousUses` :552, `summarizeUse` :574, the browser list `latePassCandidates.js:27,40-42`, TEAMS `latePassSteps.js:211`. **2, finishing early: confirmed, with one claim wrong.** "One open at a time" is `openLatePassUses` (:200) against `openAtOnce` (:359). `usedOrStillOpen` is :181. The store header (:22-29) says undo does not shorten. `newerDeadline` (:385-411) prefers the newer `grantedAt` and only then the later cutoff, and `sharedRetired` is at :80-102. **Wrong:** "today every change kind refuses to shorten". `ATTENDANCE_EXTENSION` writes `next.lateDueAt` directly, with a fresh `grantedAt` (`studentAssignmentOverrides.mjs:854-856`); only `latePass` and the teacher extension refuse (:868). That kind is also the precedent for the page's own second option. **3, Chromebook: the code claims are confirmed; the cause is not checkable here.** There is no service worker: the only `workBox` hit is an unrelated name. `persistentLocalCache` has no fallback (`firebase.js:16-18`), and there is no `clearIndexedDbPersistence`. The unbounded `getDoc` is at `App.jsx:2293`; only a failure becomes the error screen (:2443-2452). The SessionGate text is at :33. The outbox open has no `onblocked`. The 8-second watchdog keys on `#mathmaster-boot-fallback`, which the first render replaces. `buildFreshness` never reloads, and the chunk guard is 60 s. **4b/c, shortcuts: confirmed.** MathInput never sets `inlineShortcuts`. In 0.110.0, `"xx": "\\times"` is at :11671, `"+-": "\\pm"` :11672 and `"*": "\\cdot"` :11851. Backspace undoes a shortcut only when `lastOp === "insert-shortcut"` (:31618). The secure field adds `and`/`or`. **Small error:** 0.110.0 has no `-+` → ∓ shortcut (the page's own probe shows `x-+3` unchanged), so "drop `-+`" drops nothing. **4a, look-alikes: the folded and not-folded lists are confirmed** with `matchesFieldAnswer` (expression): 𝑥 and ｘ are wrong today, `x+-3` = `x-3` is right, `x\pm3` is wrong. **The NFKC proposal, run both ways:** (i) As written, "before everything else", it turns right answers wrong: `x²+1` against `x^2+1` and `x⁻¹` against `x^{-1}`, both right today. It turns wrong answers right: `5²` against key `52`. So it must run after the superscript step (`asEditorSpelling`), which the page's own caution says but its step order contradicts. (ii) Even after that step, NFKC turns wrong answers right through characters that step does not cover. Superscript letters fold to plain letters: `2ⁿ` passes for key `2n` (exponential against linear, a classic distinct pair), and `eˣ` for `ex`. Subscripts fold to digits: `a₁+a₂` passes for `a1+a2`. (iii) NFKC does not fold ½ or ⅓ (it gives U+2044, not `/`): `½` against `1/2` stays wrong. ÷ and × are untouched by NFKC, as the page says. **5, topics by week: confirmed.** The styles and default are in `classroomTopicNaming.js`. The week is Monday-start, from `releaseAt` or now, and in the teacher's browser time zone (local `Date` getters, :63-71). The label "Week of Oct 12" is :73-76. `ensureTopic` matches trimmed and case-insensitive, then `topics.create`. `America/Chicago` is at `districtProfile.mjs:102`. The topic order is unconfirmed, as the page says. **What a proposal would break:** fault 1's fix overwrites the one use document, and `latePassUsesThisWeek` (:193-198) counts one `usedAtMs` per document. So two uses on one assignment in a week would count once toward the limit of 4, silently answering the page's own open question. Not checked: the reproductions' browser runs (I read their outputs; I did not rerun them); the TEAMS and Classroom passback paths after finishing early (the page says it did not trace them either); production values. | **TAKE WITH CHANGES.** (1) Fault 2: correct "every change kind refuses to shorten". `attendanceExtension` already writes the cutoff it is given, with a new `grantedAt`, and is the model for "I'm done". (2) Fault 4a, NFKC: move it after `asEditorSpelling`, and do not use bare NFKC. It would grade `2ⁿ` = `2n`, `eˣ` = `ex` and `a₁` = `a1`. Fold only the mathematical-alphanumeric block (U+1D400 to U+1D7FF) and the full-width ASCII block (U+FF01 to U+FF5E), and refuse or leave unfolded superscript letters and subscripts. Fold ½ ⅓ … and U+2044 explicitly if wanted. Add these pairs to the tests. (3) Fault 4b: drop "`-+` → ∓" from the list (no such default in 0.110.0). (4) Fault 1: say the overwrite loses the first use from the weekly count, and that the owner's answer to "do both count" must be built in (read `previousUses` in `latePassUsesThisWeek`) rather than falling out of the overwrite. |
| Restroom lane: class settings design note marked built (T1 to T3), function 1's row, status file, ledger note, pictures | `019e69c43` on `claude/lane-restroom-pass` (spine `3b1395acc` merged) | Read the "As built" list against `teacherState`, `classStateOf` and `saveClassPolicy` in `functions/lib/restroomPassStore.js` at the head. **Off:** the answer returns `{ on: false, classes: [] }` when the pass is unavailable, or when no class `mayTurnOn` (`schoolHasRestroomPass`); otherwise it carries `classStates`, `allowed` and `at`, and `schoolYear` only with a class on. **Own district only:** classes are filtered to `district === context.district` before anything is read or named. **Eight fields:** `POLICY_FIELDS` (:146) equals `CLASS_POLICY_KEYS` (restroomPass.mjs:78), the keys `saveClassPolicy` accepts. The policy shown is resolved inside the district's rules, so saving it back passes `classPolicyProblems`. Where a stored policy no longer fits, the answer says "choose again" rather than showing it. **The design's function 1 row** names the same fields. **The ledger note** says no answer changes today: every district has `features.restroomPass` off, so `teacherState` answers off before reading. **Noted, not a change:** "Today is different" takes the device's date, so a teacher whose device clock is a day out would set the wrong day. The note says the district's date waits on the lead's word. Not checked: the pictures; the browser form and its 460 checks (audit two's); the T4 part, which is unchanged. | **CONFIRMED** |
| Readiness lane: done-and-left, the lead's correction (W2, patch S, the restroom pass) | `5247bd094` on `claude/lane-first-release-readiness` (one commit on `cbaf3b03c`, done-and-left only) | Each new claim checked against the branches. **W2 passed:** `93a2727bc` took it with one change, and `cf189dd6e` confirmed the re-cut, nothing owed. **Patch S taken:** `751f9856f` ("off, every built file identical to W2's; the browser driver green; seven mutations red"). Two later rows (`0bfa7959d`, `938c49687`) record what the first load gains with the switch on. These rows are on `claude/lane-rostering-designs`. **Restroom step 4 is on the working branch:** spine commit `cf338548d` ("Take restroom step 4 … behind off switches"). "Not on main, not in the first release" holds. The step 30 and 32 wording and the "Parts not built" bullet are consistent. Not checked: the owner's approval of T1 to T4 (relayed); patches S and W2 themselves (the first audit's). | **CONFIRMED** |
| Readiness lane: done-and-left, my one change from 74536c827 | `cbaf3b03c` on `claude/lane-first-release-readiness` (one commit on `5bfb8c32c`; done-and-left only, 3 lines) | Steps 30 and 32 and the "Parts not built" bullet now say A2 (A2a, A2b) and A3 (C1 to C3, N1) are built as patches on the roles lane, passed by the first audit, and not merged. Slice R (#811) and #816 are open. The screens design is approved, not built. The patch files exist on `claude/lane-roles-district-admins` at its tip: `A2a.patch`, `A2b/*` and `A3/C1` to `C3` and `N1`. That branch also holds `A3/S.patch` and `A3/W2.patch` now, which the page does not mention and I have not read. Nothing else changed. | **CONFIRMED** |
| Readiness lane: the release rehearsal record, the operator plan's nine fixes, and the owner's "done and left" page | `5bfb8c32c` on `claude/lane-first-release-readiness` (one commit on `2ddae7d84`, docs only: 4 files) | **Operator plan against the tool at `33782fbd1`, line by line where I could:** `live build:` prints the build file's `gitSha` plus `(built …)` (release-firebase.mjs:333), so 12 characters, because the web build records 12. `(no function: …)` lines come from releasePlan.mjs:281. The `platformBuildInfo ships in the last group…` line is :355. A failed gate ends `release-firebase: <label> failed; nothing was deployed.` and `fail()` exits 2 (:188 to :195, :380). Pauses default to 45 s (:106). `Browser access verified: ${detail}` (:568) gives `N callable(s)` and `, granted browser access to …` (releaseExecutor.mjs:161). 242 is a count from the code (verify-callable-access.mjs takes callables from each codebase), not from the stand-in. **Both misleading tool lines are real:** deployProvenance.mjs:143 to :148 prints "Deploy refused: this commit has not passed CI" whenever the only problems are CI ones, an unreadable result included. It prints "Provenance OK — this build contains every commit on origin/main" whenever `decision.ok`, which an override makes true (:141 lists it as OVERRIDDEN first). The plan now says to ignore both, and never to use the override. **Done-and-left page:** PR states read through the API: #808, #809, #813 and #817 merged; #811, #815, #816, #818 and #819 open. **One error:** steps 30 and 32 say A2 is "being built in parts" and A3 is "not built". Both are built as patches on `claude/lane-roles-district-admins` and passed by the first audit (A3 C1 to C3 and N1, row `f299b5282`; A2a and A2b earlier), not merged. The screens design is approved; the screens are not built. **Not checked:** the rehearsal itself (I did not run it; its logs are in that lane's scratchpad). The stand-ins' refusal of other project ids, and the call log, are taken as reported. The release-plan tests are taken as reported (58/58). The Steps page's dates are not re-derived. | **CONFIRMED** for the rehearsal record and the operator plan. **Done-and-left: TAKE WITH CHANGES** (one): steps 30 and 32 should say A2 (A2a, A2b) and A3 (C1 to C3, N1) are built as patches and passed by the first audit, not merged. Slice R is open as #811. The district administrator screens are designed and approved, not built. |
| Restroom lane: my 49af742d6 change (the district on every sign-in in the switch order) and the nit | `ef68906cf` on `claude/lane-restroom-pass` (5 commits on `3a6d52825`: 2 pages, readiness line 15 with its test, the teacher's starter with its test, a ledger box) | **Turning-on page:** a new row 2, `DISTRICT_TENANCY.issueDistrictClaim`, before the release, which now names both MAY_ASK constants. Rows are renumbered and the later references follow (rows 5 and 6; "row 5's switch off"). The "Why row 2 comes before the release" paragraph is accurate: `callerDistrict()` is the sign-in's label. "The browser asks nothing without a label" holds for both starters: the student's returns before asking when `callerDistrict()` is empty (restroomPassStart.js:49), and the teacher's returns no strip and fetches no chunk (the new test). The opening now says the strip is built and the class settings wait on the owner (T1 to T4), with eight things in order and four platform-wide yeses. **Readiness line 15** (`scripts/lib/districtReadiness.mjs`, code, with the lead's yes) adds `DISTRICT_TENANCY.issueDistrictClaim` to what is missing, and READY's sentence names it. **Design section 10:** status and marks read `read` (get, and list by one class and the district). **Run:** districtReadiness, restroomPassStep3 and Step4: 53 tests, 53 pass. **Mutation:** removing line 15's `issueDistrictClaim` check turns "15. the restroom pass … not ready with what is missing" red; restored. Not checked: T1 to T4 themselves; the rest of step 4 (audit two's). | **CONFIRMED** |
| Restroom lane: design-page changes inside the step 4 head (the code goes to audit two) | `3a6d52825` on `claude/lane-restroom-pass`; pages `2026-12-16-restroom-pass-district-design.md` (sections 10 and 12) and `2026-12-11-what-changes-with-every-switch-off.md` | Read the page diff from `40d7eecce` and the rules at the head. **Holds:** "Shared with you" moves from step 4 to step 6. `restroomPassShares` is `allow read, write: if false` (firestore.rules:2832), and no `shareRestroomPassClass` exists in `functions/` yet, so step 4 had nothing to show. Section 10 matches the rules: every read-granting block (class policies, boards, requests, tickets, student status, marks; :2777 to :2828) now needs `callerDistrict() != ''` and the record's `district` equal to it. Policies and boards also allow a record not written yet (`resource == null`). The switch-off page's new row matches `RestroomPassTeacherStarter.jsx:13` (`RESTROOM_PASS_TEACHER_MAY_ASK = false`, the import only inside its branch). **Missing, which I also missed at `12772e178` and `edfe8bc2d`:** `callerDistrict()` is the sign-in's own `district` label (firestore.rules:47), which only `issueDistrictClaim` puts on a sign-in. With it off, every one of these reads is refused, so neither the student's card nor the teacher's strip can follow the line or the open passes. Turning on `stampNewWrites` and `claimRequired` alone does not make the pass work in a browser: with `requestDistrictFromAccount` the server can take the district from the account record, but the rules cannot. The turning-on page's switch order (section 2) does not list `issueDistrictClaim`; it names it only as N1's narrower alternative. The design's own Note 1 (line 83) already says the ticket's rule needs it. **Nit:** section 10 gives student status as `get` only, but its rule is `allow read` (list too), as it was before this delta. Not checked: the step 4 code, rules tests and ledger (audit two's); whether readiness line 15 names the claim switch. | **CONFIRMED** for the delta. **One change to the turning-on page:** add `DISTRICT_TENANCY.issueDistrictClaim` to section 2's switch order, before the release with `RESTROOM_PASS_MAY_ASK`, saying the browser's reads compare the sign-in's own district. Also say the same in readiness line 15 if it lists what the pass needs. Nit: section 10's student status reads "get and list by one class". |
| Roles lane: screens design after the owner's yes with W2, and W2's fifth field | `7ba8772ed` on `claude/lane-roles-district-admins` (3 commits on `997f1871a`: the page, 15 lines; the lane status file, 8) | The page changes are as described: the header says it is approved with W2. W2's row names five fields; the fifth, `accessLevel` "districtAdmin" in a district administrator's own list, is by the lead's ruling. The row also says never another district's teacher, never today's administrator's own row, and today's administrator's list unchanged. The "if the owner says no" paragraph is removed. Section 5 item 4 matches. 2.1's empty picker reads "no other active teacher". W7 and N1 now cite the first audit's TAKE. I read that row myself: `f299b5282` on `claude/lane-rostering-designs`, "A3, N1 … TAKE, with two notes on order", six mutations red. The page carries both notes: the index ships with the next release, and must finish building before `districtAdminGates` goes on. The "not yet" card sentence is dropped now that N1 has passed. **One stale line:** the status file's new block says "W2 waits for the owner" beside "the screens design page is CONFIRMED", while the page says the owner approved W2. Not checked: the owner's yes itself (relayed); W2 is not built, so the five fields are design only. Whether a teacher whose staff record has no district is left out of the list is for the build to say and test. | **CONFIRMED.** One nit: the status file's "W2 waits for the owner" line should say approved. |
| Restroom lane: R-CLOSE extended to a class turned off (my change at 68fb26c11) | `40d7eecce` on `claude/lane-restroom-pass` (tree `f068aeb3`; one commit on `edfe8bc2d`) | Docs only (`git diff --stat`: 2 files, 4 lines). R-CLOSE (design, section 12) now covers "the district's switch off, or one class turned off by its teacher". Its reason cites `teacherState` keeping only classes that `restroomPassOnForClass` passes, as I read it at `edfe8bc2d`. Its tests cover both cases. The turning-on page's way back, point 1, says the same. The lane confirms the N14 credit was only in its message, not in any committed file. Not checked: the lane's own gate (lint 0, platform suite 21,619 pass, 0 fail), taken as reported, since this delta is docs only. | **CONFIRMED** |
| Roles lane: screens design, my two changes from 2813b1876 | `997f1871a` on `claude/lane-roles-district-admins` (page at `3361e7751`; `997f1871a` adds `slice-patches/A3/N1.patch` and the README) | (1) W7's district half and N1 now read "approved, built, not yet audited". The Accounts card shows the "not yet" sentence until the audit, and the picture is captioned as after N1. `slice-patches/A3/N1.patch` exists (its header names `0e2e25b22`, a patch commit not pushed as a branch here, so the page should be read as citing the patch). It touches `firestore.indexes.json` (`adminAuditLog` by `district` ascending, `createdAt` descending) and `accountsFunctions.js`, with its tests. (2) Section 1 has "Which students a district administrator sees": reach is through a class carrying the district; no class, an unlabelled class or "out of every class" all take the student off the list; the backfill comes first; the Empty state says so. "Afterwards only today's administrator and the assigned teacher see that student" matches `listSignInAccess` on A2b (`assignedTeacherEmail === caller`, accountsFunctions.js:829). Not checked: N1.patch itself (it goes to the first audit); the d2 pictures. | **CONFIRMED** |
| Restroom lane: the two pages re-cut with my five changes and the lead's rulings, plus ruling B built (operator script) and the starter's fix | `edfe8bc2d` on `claude/lane-restroom-pass` (6 commits on `12772e178`; 11 files: 3 pages, the status file, a ledger box, `scripts/lib/districtRecordWriter.mjs`, `scripts/set-district-restroom-pass.mjs`, `src/platform/restroomPass/restroomPassStart.js`, three test files) | **Pages:** all five changes are in. (1) The way back for a district kept as a record describes ruling B, names A (relaxing `districtProfile.mjs` design 6.2) as the alternative not taken, and limits the pilot until B is audited. (2) The way back now says no screen exists with the switch off, only the nightly job closes an out pass and only from an earlier day, and step 4 gets R-CLOSE (design section 12). (3) S18 is "waiting while `notInSession`"; `timesUnknown` never closes; class-off answers "off" first. (4) The board is read first. (5) tx-desoto "would be set". The corrected sentence is fixed. **Ruling B, read line by line:** `--off` is no longer refused; it removes `values.restroomPass` and the receipt keeps it exactly (`structuredClone`, as `removedSettings`). `--on --restore` is refused without `--on`, with `--schools` or `--keep`, for another district or project, for a receipt not `written` or with no `removedSettings`, and where the district stores pass settings now. The record's own check still runs on the result. The restore writes the whole object; anything else writes only the tool's two fields. The fingerprint covers `removed` and `restored`. **Starter:** a `districtFeatureOff: 'restroomPass'` refusal is kept "off" for the hour, and any other failure keeps nothing. `restroomPassStart.js` is reached only by a dynamic `import()` in WorkAtAGlance.jsx:58 behind `RESTROOM_PASS_MAY_ASK`, so nothing reaches the first load. **Run:** setDistrictRestroomPass, restroomPassStep1/2/3 and districtFeatureGate: 104 tests, 104 pass. **Mutations:** dropping the starter's `keepOff` turns Step3 "an off answer is kept for an hour" red; dropping `removedSettings` from the receipt turns setDistrictRestroomPass "the receipt of turning off holds the stored object exactly" red. Both restored. **New, small:** with the CLASS turned off and a student still out, `teacherState` leaves that class out of its list (it keeps only classes `restroomPassOnForClass` passes). R-CLOSE names only the district's switch. Not checked: the browser journeys; the emulator; `listClassRestroomPasses` for a turned-off class; the whole platform suite. I made no N14 note: the lane credits me with one, but that note is not mine. | **CONFIRMED** (all five changes and ruling B as described). **One change:** extend R-CLOSE to a class the teacher turned off while a student is out. Its strip must still show that student and offer Back, since `teacherState` drops the class today. |
| Roles lane: district administrator screens design, re-cut with my five changes (confirming my 71dbc199f row) | `4990ad6c7` on `claude/lane-roles-district-admins` (server read on the A2b tip, my worktree `daf312b1f`, and the A3 patches C1 to C3 at `4990ad6c7`) | **My correction first:** in 71dbc199f I read the server at `41815dc93` without applying the lane's A2b chain, so my points (a) and (b) described `main`'s answers. On A2b, `listSignInAccess` gives a district administrator their district's students (by their class's district) and classes (accountsFunctions.js:791 to 842); `resetStudentPasscode` (via `requireStudentsTeacherForAccount`, :607), `setStudentName` (:3445) and `setStudentSisId` (:3358) accept one for their own district. The lane was right. **Now confirmed:** all five changes are in. W1 to W7 are named with who gains what. W2 is not built, as the page says (the teacher list is still `isRootAdmin` only). The picker's source is named (`ClassesAdmin.jsx` reads `access.teachers`, lines 56 to 58), with the "no W2" fallback. The platform route (AuthProvider.jsx, App.jsx, a new shell) is behind `DISTRICT_ADMIN_SCREENS` and the files are named. The proof is restated file by file, with the old sentence retracted. Section 1 has the teacher screens and the whole district's students. W5's reasoning holds: the screens read classes from `listSignInAccess`. **Not true at this head:** (a) **W7's district half and N1 are marked "Built"; they are not.** C1 still refuses a district administrator the audit log (`refuseForDistrictAdminYet(request, "read the audit log")`, C1.patch:214, its test :346 "does not read the audit log yet"); no patch at this head touches `firestore.indexes.json`; `slice-patches/README.md:408` still says N1 waits for the owner. C2 covers only today's administrator's Platform lines. So the Accounts mock-up and section 1 show lines the server refuses. (b) **Students with no class are missing.** W1 shows a district administrator a student only through a class stamped with their district (:830). A student with no class, or in a class not yet stamped, is not shown. A3's "out of every class" (`setStudentClass` with none) takes the student off the administrator's list at once. Not checked: the pictures (the two changed d2 pictures not opened); the A2a tools' admitting the platform account beyond my earlier rows. | **TAKE WITH CHANGES** (two). (1) W7 and N1: "approved, not built". C1's refusal stays until W7's district half and the index are built and audited. Until then the Accounts screen shows the audit card's "not yet" state, or the mock-up drops the lines. (2) Section 1 and the Empty state: say a district administrator sees a student only through a class of their district. A student with no class, or before classes carry their district, is not shown, so "out of every class" removes the student from their list (today's administrator still sees them). The district's class backfill comes before the screens are of use. |
| Restroom lane: correction to the turning-on page, section 5 point 2 (sent after my f13d9b33a row) | `710c10a2` (code), page at `12772e178` | Checked: `tests/platform/districtFeatureGate.test.mjs:250` already holds at `710c10a2` that the five closing callables pass the district's switch with `restroomPass` off and go on to their own work, and that the starting ones are refused. So the page's "worth adding" sentence understates what is tested; the lane's correction is right. The untested part is what the store does next with the switch off. The nightly job closes only requests from an earlier day (`dateKey !== today`; `notMarkedBack` for one still out), so a student out when the switch goes off stays "out" in the record until that night. My finding (2) stands: with the switch off the teacher's two reads are refused, so there is no strip to press Back on. Not checked: the test the lane is now building (it goes to audit two). | **Correction CONFIRMED;** the f13d9b33a verdict is unchanged. Fix the sentence in the same docs commit as changes (1) to (5). |
| Restroom lane: two plan pages, "turning it on for one district" and "closed at the bell" (S18, S27) | `12772e178` on `claude/lane-restroom-pass` (docs only, 2 commits on `710c10a2`) | Read both pages in full against the code at the same head. **Holds:** step 4 is the dependency: only `saveClassPolicy` writes `restroomPassClassPolicies` (restroomPassStore.js:615), so no class can be turned on without the teacher's side. `restroomPassAvailable` needs `features.restroomPass`, `stampNewWrites` and `claimRequired` (restroomPass.mjs). The operator script refuses a district of `districtProfileData.mjs` (`restroomPassDistrictProblem`, districtRecordWriter.mjs:244). The gap is real: the tool changes only on/off, entitlement, `schoolsOn` and `keepRecords`; `write-district-record.mjs` never overwrites a record; `copy-district-settings.mjs` copies the ten shared documents, not the district's `policy` document. The closing actions skip the switch: `leaveRestroomPassLine`, `markRestroomPassBack`, and `decideRestroomPass` for `back`, `clear`, `notBackYet` (`CLOSING_ACTIONS`, :439); the nightly job is not behind it. Other timings and refusals: "off" is kept an hour (`OFF_KEPT_MS`); the card refreshes every 15 s; the nightly job runs at 2:41 Chicago and closes a waiting request as `closedAtBell` (:776); Approve refuses outside `open` or `timesUnknown` (:510); the step-3 test names S18 and S27 as not reachable (:108), and their words match. Bell proposal: `studentState` already runs in a transaction, reads the class's open requests and `mine`, and works out the window; the close is an admin write on an existing query, so no new function, rule or index, as it says. **Does not hold, or is missing:** (a) **A district kept as a record cannot be turned off by the tool once its district-wide rules are set.** `--off` refuses when the district's pass settings hold any field other than `schoolsOn` and `keepRecords` ("turning the pass off would lose them", planRestroomPassChange; pinned by the lane's own test, setDistrictRestroomPass.test.mjs:47). Those rules are set by `--profile` and no tool changes them, so for such a district the way back's step 2 ("in the same place it was turned on") has no tool. (b) **With the district's switch off the teacher has no strip to press Back on.** `restroomPassState` and `listClassRestroomPasses` call `requireDistrictFeature` for the teacher too (restroomPassFunctions.js:69, :127), so step 4's strip would read "off" just as the student's card does. The closing actions work, but nothing shows the teacher who is out. Way back step 2 says "their teacher presses Back on the strip". (c) Bell proposal, S18: after the period, `passWindow` answers `notInSession` with no `endsAt` (restroomPass.mjs:219); no "period has ended" state exists. The rule must be "waiting and `notInSession`". A class with `timesUnknown` never closes, and Approve stays allowed there. A class turned off by its teacher while a student waits answers `{ on: false }` before any close (`classPolicyInForce`), so that request waits for the night. (d) The proposal's transaction must also read the board before it writes (Firestore reads come first), as `leaveLine` does. (e) tx-desoto's entry in `districtProfileData.mjs` has no `restroomPass` today, under either `features` or `settings`: the release would add both. Say "would be set". Not checked: step 4's design itself (not built); `knownDistrictsFromRecords` as a need for switch 4; readiness line 15's wording; the rules' eight collections line by line; the pictures. | **TAKE WITH CHANGES.** (1) Way back, district kept as a record: say that `--off` is refused once the district's own rules are set, and either propose the script change (turn off and keep, or drop, the other fields, with its own review) or limit the pilot to tx-desoto or to a record district with no district-wide rules. (2) Way back step 2: replace "the teacher presses Back on the strip" with what is true today, that only the nightly job closes an out pass once the switch is off. Or name the changed function step 4 would need: a closing-only read of who is out, not behind the switch, on the owner's list. (3) Bell proposal: write the S18 trigger as "waiting while `notInSession`". Add tests for a weekend or calendar-closed day, for `timesUnknown` (never closes), and for a class turned off mid-wait (closed at night). (4) Add the board read to the proposal's transaction. (5) tx-desoto: "would be set in `districtProfileData.mjs` (it holds none today)". |
| Readiness lane: CI on the candidate, and the owner's decisions recorded (documents only, on `bb407825d`) | `2ddae7d84` on `claude/lane-first-release-readiness` | One commit, three files, documents only (`git diff --stat bb407825d 2ddae7d84`: lane status +7, operator plan 1 line, readiness page 1 line). Read myself through GitHub's API: run `50201896526` is "CI", a push to `main`, head `33782fbd13e6…` (the candidate), attempt 1, completed, conclusion `success`; its jobs are 89 success and 3 skipped, none failed; the commit's check runs total 92, the same 89 and 3. `origin/main` is still `33782fbd1` when read. The operator plan still tells the operator to read the run again on the day (the provenance check does), and the readiness page's CI line matches. The owner's three decisions are recorded only as relayed by the lead. Not checked: the decisions against the owner's own words (I have only the lead's relay); anything outside these three files. | **CONFIRMED** |
| Roles lane: district administrator screens, design page (`docs/design/district-admin-2026-12/design.md`) | `41815dc93` on `claude/lane-roles-district-admins` | Read in full (104 lines) against the code at the same sha: `functions/accountsFunctions.js`, `functions/shared/platformRoles.mjs`, `src/app/teacher/TeacherWorkspace.jsx`, `src/auth/AuthProvider.jsx`, `src/App.jsx`, `vite.config.js`. **What holds:** the eleven `DISTRICT_ADMIN_OPERATIONS` and the platform's `PLATFORM_OPERATIONS` (`rebuildPathCoverage`, `getPathRuntimeStatus`, `managePlatformHealthReporting`) are as the page says; the Administration piece is loaded on demand (`useOnDemandCode(administrationView, rootAdminUiEligible)`, TeacherWorkspace.jsx:321); `budget:exact` exists; slice N's two switches are build-time defines in vite.config.js:47. **What does not hold: "no new server function, and no new callable input; every screen uses callables that exist today" is wrong for five of them.** None of the five is on `DISTRICT_ADMIN_OPERATIONS`; each treats a district administrator as an ordinary teacher. (a) `listSignInAccess` (:780) gives a caller who is not today's administrator only the students whose `assignedTeacherEmail` is the caller, only the classes they teach, and an **empty teacher list**: the Accounts screen would show the administrator's own class, not their district, and no teachers at all. (b) `resetStudentPasscode` (:616, via `requireStudentsTeacherForAccount` :591), `setStudentName` (:3414) and `setStudentSisId` (:3327) allow only the student's teacher of record or today's administrator, so "reset a PIN" and the name and SIS edits are refused for every other student of the district. (c) `listClasses` (:1111) returns every district's classes while its listing switch is off (`listingDistrictFor`), so the Classes screen would show other districts' classes; and the "change the teacher to another teacher of their district" picker has no source (see (a)). **Browser:** (d) the platform administrator's labels are exactly `{ platformAdmin: true }` with no role (accountsFunctions.js:354), and `AuthProvider.jsx` signs out any token with no role ("Your account is not set up for MathMaster yet"); `App.jsx` renders only the teacher or student branch. So the platform administrator never reaches any screen, and the Coverage and Platform health screens cannot live in the teacher's Administration workspace. (e) Today the Administration workspace opens only for `rootAdminUiEligible` (TeacherWorkspace.jsx:317); widening it to `districtAdmin` is a change to TeacherWorkspace.jsx, and (d) is a change to AuthProvider.jsx and App.jsx, which are first-load files. So "switch on: the growth is in the Administration piece only" cannot be true as written. Not checked: the mock-up pictures (not opened); `listAdminAuditLog`'s C2 answer beyond my A3 row; whether the district administrator's token label refreshes when the operator script removes `districtAdmin` (the server re-reads the staff record, so a stale label shows only refusals). | **TAKE WITH CHANGES.** (1) Withdraw "no new server function, no new callable input" and add to section 4 the changed answers, each under a server switch, off as shipped: `listSignInAccess` returns the caller's district's students, classes and teachers to a district administrator; `resetStudentPasscode`, `setStudentName` and `setStudentSisId` allow a district administrator for their own district's students (or join `DISTRICT_ADMIN_OPERATIONS` with the same district gate); `listClasses` returns only the district administrator's district even while its listing switch is off. Or drop "reset a PIN", name and SIS from the screens for now, and say so. (2) Name the source of the teacher picker on the Classes screen. (3) Give the platform administrator a route: the AuthProvider.jsx no-role sign-out, an App.jsx branch and a shell of its own outside TeacherWorkspace, all behind `DISTRICT_ADMIN_SCREENS`. Name those files in section 3. (4) Restate the switch-on proof: growth in the teacher workspace piece and the sign-in code is named and measured, not "Administration piece only"; switch off stays byte-for-byte today's first load. (5) In section 1, say that a district administrator who teaches keeps their own teacher screens unchanged, and that their students in Accounts are the district's students, not only their own. |
| Roles lane: A3 plan re-cut (confirming my ea2bae89f row) | `d7bedd0ba` on `claude/lane-roles-district-admins` | All three changes are in the plan: (1) `createStudentAccount` is refused outright for a district administrator (only today's administrator adds a student, until `stampNewWrites`); (2) `setStudentClass` with no class means "out of every class" only for a student of the administrator's own district; (3) `assignStudentToTeacher` and `saveClass` read the named teacher's own staff record, so an address with no staff record is refused rather than treated as "no district". The N1 note (audit-log lines are found by district only once new records carry their district) is added. Not checked: no code exists yet for A3, so this confirms the plan only. | **CONFIRMED** |
| Re-cut confirm: the two wording slips | Lane head `bb407825d` on `claude/lane-first-release-readiness` (two one-line edits on `f92acab39`) | The operator plan's 1.1 STOP bullet now names `33782fbd1`; the readiness page now says the two new files are the Deploy guide and the test, with `AGENTS.md` already changed since `7a5d4732a`. Nothing else changed | **CONFIRMED** at `bb407825d` |
| Re-cut confirm: readiness page and operator plan moved to the candidate `33782fbd1` | Lane head `f92acab39` on `claude/lane-first-release-readiness` (documents only, 3 files) | **The move holds.** `main` is `33782fbd1` (#817), tree `1fbb1a5c3439…`, the RELEASEDOCS tree I confirmed (`b479c3b63`). `git diff --stat f27e5a596 33782fbd1` touches only `AGENTS.md`, the Deploy guide and `releaseDocsRoute.test.mjs`: no script, function, rules, index or `src/` file, so every script file:line quote in the operator plan still holds. 686 changed files since `7a5d4732a`, and 36 merged pull requests (counted). Disagreements 2 and 3 are marked closed by #817, and 1, 4 and 5 are kept for after the release: right. The new 12-character note is right: `build-firebase-hosting.mjs:11` writes `rev-parse --short=12`, and `--whats-live` prints that value (`release-firebase.mjs:237`). `main`'s CI on `33782fbd1` is **queued now** (read with `gh api`); the page says it was not read, which is honest. **Two wording slips, not blocking:** (a) the operator plan's 1.1 STOP bullet still says "the provenance check would also refuse `f27e5a596` once `main` has moved past it"; it should name `33782fbd1`. (b) "686 changed files (684 before, plus `AGENTS.md` and the new test)": `AGENTS.md` had already changed in `7a5d4732a..f27e5a596`, so the two new files are the Deploy guide and the test | **CONFIRMED** at `f92acab39`, with the two slips for the lane to fix when convenient. Before running `--execute`, `main`'s CI on `33782fbd1` must be green (the provenance gate enforces it) |
| Design read: district administrators, A3 plan (roles lane), paper first | `docs/plans/2026-12-17-district-admin-a3-plan.md` at `868db50ce` on `claude/lane-roles-district-admins`, against the A2b tip rebuilt here (main `f27e5a596` + R + A2a + B1–B7 by `git am` from the branch's `slice-patches/A2b/`; tree `daf312b1f`, as the README states) | **Section 1, the platform log: CONFIRMED.** `writePlatformAudit` (`functionsCommon.js` 618–631) writes `platformAuditLog` only with `ROLE_SWITCHES.districtAdminGates` on (`platformRoles.mjs:45`, false); off, it writes today's `adminAuditLog` line. There are exactly five writers: four in `mathPathFunctions.js` (713, 800, 923, 1008) and health in `platformFunctions.js:64`. Nothing reads the collection (`git grep`), and the rules refuse every browser (`firestore.rules` 2156–2158). So with the switch on, today's administrator would lose those lines, as the page says. C2 (the existing `listAdminAuditLog` also returning them, for today's administrator, with the switch on) needs no new function, rule or index. **Section 2, the nine: CONFIRMED as the list.** `DISTRICT_ADMIN_OPERATIONS` names the eleven (`platformRoles.mjs` 203–206); B7 covers two; the nine remain. `districtAdminOfRecordFor` exists (`functions/lib/districtAdminOfRecord.js`; off, false for every record). The records each already reads: `createStudentAccount` and `setStudentClass` read the class (`CLASS_COLLECTION`); the student callables read `grades/{id}`; `saveClass` and `setClassStatus` read the class; `listAdminAuditLog` reads `orderBy("createdAt", "desc").limit(…)` over the whole log. **CHANGE, three small points.** (1) **A class is optional in two of them.** `createStudentAccount` takes `classId` only if given (lines ~921–925 at the tip), and `setStudentClass` likewise (~2015–2020). A create with no class, by a district administrator, carries no district until stamping. Say it is refused, as `saveClass` refuses a new class. Say what moving a student to no class means: allowed only for a student of the caller's district. (2) **`assignStudentToTeacher` does not hold the teacher's staff record:** it calls `isAuthorizedTeacher` (`accountsFunctions.js` 79–85), which reads the record and returns only true or false. It also passes bootstrap teacher addresses that have no record. "Nothing new" stands (no function, rule or index), but the helper must hand back the record, and a teacher with no record must be refused for a district administrator. (3) **N1 only shows lines that carry a district.** `adminAuditLog` lines are stamped only once `stampNewWrites` is on, so even with the index a district administrator sees only lines written after stamping. Say so beside N1. **The index itself is right** (`district` ascending, `createdAt` descending, for an equality filter with a descending order). **Owner list:** N1 (index) and N2 (rule) are the owner's, and neither is decided for him. The lead's recommendation (N1 yes, N2 no) is a recommendation. C2 belongs on the owner's list as an answer that changes when the switch is on, as the lead says. No new server function is proposed: right. **Not checked:** the browser section's 32 files and its first-load claim (not built), the C1/C2 patches on the later head `15a9e6718` (not asked) | **TAKE WITH CHANGES** (three small points, to the document) |
| Re-cut confirm: the success line, and RELEASEDOCS re-cut | Lane head `865a54895` on `claude/lane-first-release-readiness`; `slice-patches/RELEASEDOCS.patch` (sha256 `14e15933…3f48`, as claimed; commit `90e01ca4` on `f27e5a596`) | **Fixed in all five places.** The operator plan (line 182, with a note on what `access:functions` is), the readiness page (156, 314), the Steps page step 9 (189) and the patch's Deploy guide (line 140) all read `Release complete: firestore:indexes, functions, access:functions, functions:path-admin, firestore:rules, hosting.` `resumeCommandFor` is cited from 572. **The patch:** `git am` on `f27e5a596` gives tree `1fbb1a5c3439…`, as claimed. The test passes 5/5. **Two mutations of mine, both red:** the guide's line without `access:functions` (4/5), and `release-firebase.mjs`'s `report.targets` changed to drop `access:functions` too (4/5), so the test now pins both the quoted line and the code that prints it. Nothing else changed beyond the lane's status file. **Not run:** the full suite, lint or ledger on `90e01ca4` (the lane reports 21,302 tests, 0 failed) | **CONFIRMED**: the operator plan, the readiness page and the Steps page at `865a54895`; RELEASEDOCS `90e01ca4` (tree `1fbb1a5c`) |
| Read: the first release operator plan, the RELEASEDOCS patch, and the readiness page refreshed on `f27e5a596` (first release readiness lane) | Lane head `acf2f0ec` on `claude/lane-first-release-readiness` (4 commits on `0e9455f7`): `docs/plans/2026-12-17-first-release-operator-plan.md` (new), `slice-patches/RELEASEDOCS.patch` (sha256 `aef1b3c8…`, as claimed; commit `1248199f` on `f27e5a596`), the readiness page, the Steps page's step 9, the lane's status file; against `main` `f27e5a596` | **The operator plan, against the code at `f27e5a596`.** The commit and tree are `f27e5a596b76…` and `a935c4654…`, as stated. 684 changed files and 35 pull requests (#779 to #814, less #811). Checked lines: `release-firebase.mjs` is 588 lines; the project default (103); the live-build read and the "not a commit" refusal (284–291); plan-only exits before anything else at 365–367, and before that line the only network read is the public `mathmaster-build.json` (147; `callBuildInfo` and `gcloud` run only after `--execute` or with `--whats-live`); the typed project id and `--yes` (369–374); the two gates (382–383); the report line (472); the finish block (551–588; exit 0 only on `ok` and no live-site failure); `check-deploy-provenance.mjs` (61 lines; fetches `origin/main` at 29, containment 31–33, porcelain 40, token 42, exit 0 or 5 at 61); the four `MATHMASTER_DEPLOY_ALLOW_*` names (`deployProvenance.mjs` 25–30); `ciGateStatus.mjs` (7–11, 48); `firebase-tools` (`package.json:117`); `npx firebase … --non-interactive` and Hosting only via `deploy:hosting` (`releasePlan.mjs` 394–402); the wrapper's provenance and build (44, 56); the executor's hold (`releaseExecutor.mjs` 132–144); `gcloud` in `verify-callable-access.mjs:71`; `TARGET_ALIASES` includes `rules` and `hosting` (123–130); the rollback lines (`rollbackSteps` 623–648). **42 steps** = 1 index + 36 function groups + verify + access + Path admin + rules + Hosting: right. *"Three reasons, each a predeploy script":* **right.** `write-functions-provenance.mjs` also changed, but `classifyChangedFiles` marks it as deploying nothing (`NO_DEPLOY`, `releasePlan.mjs:153`), so the planner names only the other three. The STOP rules, the "never" list and the rollback stance are sound and strict; the plan says plainly that nothing was run against production. **CHANGE, one real error, in five places: the success line is misquoted.** `report.targets` keeps every step's target except `verify:functions` (`release-firebase.mjs:452`), and the plan always adds an `access:functions` step after the functions (`releasePlan.mjs:370`). **Run through the tool's own `buildReleasePlan` here, the line is `Release complete: firestore:indexes, functions, access:functions, functions:path-admin, firestore:rules, hosting.`** The operator plan (3.6), the readiness page (twice: its section 2 and after-release checklist line 1), the Steps page's step 9 (line 189) and the RELEASEDOCS patch's Deploy guide finish line all quote it without `access:functions`. An agent told to compare the last lines word for word would see a mismatch at the one moment it must not guess. The patch's test cannot catch this, because it matches only the line's start (`/^Release complete: /`). **I missed this in my confirmations of the readiness page (`82445e93e`, `266b5ad0d`); this row corrects them.** Small: `resumeCommandFor` starts at line 572, not 563. **RELEASEDOCS patch.** `git am` on `f27e5a596` gives tree `6f1e908b`, as claimed. Every changed line read: AGENTS's "For a normal release" block now runs the tool and names the five raw deployers; the Deploy guide's line 50 and Block 2 point only at `release-firebase.mjs`, install all three codebases, say why `deploy-v5-preproduction.sh` is not a route, and give its secret check as a separate read; the Hosting-only finish line is the wrapper's real one. The test passes 4/4. **Two mutations of mine both go red:** removing `npm run deploy:persistence` from AGENTS fails the "every raw deployer named" test, and adding a code block that runs the v5 helper fails the Block 2 test. **Refresh on `f27e5a596`:** #813 is a script and #814 changes only `functions/shared/submissionIngestion.mjs` (11 lines), reached through `ingestOneSubmission` by `ingestStudentSubmissions` and `applyWorkspaceDraftRecovery`; the rules, indexes and function list are unchanged (`git diff 92258ee1 f27e5a596`). **Not run:** the patch's whole platform suite (the lane reports 21,301 tests, 0 failed), lint, the ledger, the operator plan's commands against anything | **CHANGE** (one fix, in five places). (1) Quote the success line as the tool prints it, with `access:functions`, in the operator plan 3.6, the readiness page (both places), the Steps page step 9, and the patch's Deploy guide finish line; consider pinning the whole line in `releaseDocsRoute.test.mjs` from `buildReleasePlan`'s targets. (2) `resumeCommandFor` at 572. Everything else CONFIRMED |
| Re-cut confirm: the first release readiness page, its new owner section "The rules change, measured" | `docs/plans/2026-12-17-first-release-readiness.md` at `0e9455f7` on `claude/lane-first-release-readiness` (two commits on `1a88f8e1d`; one file, +18/−1) | The new section's figures match my comparison (91 cells, 87 + 4 to refused, none widened; 24 for today's sign-ins = 9 `pathQuestionBank` writes + 15 `examQuestionBank` operations; 67 with another district's key; #779 outside the table). **The evidence that the live build never uses what it loses, checked at `7a5d4732a`:** `pathBankSimulationService.js:20` is a read; `PreproductionReset.jsx` 58 and 60 are labels, and its reset is the server call `resetPreproductionTestData` (line 121); seeding is a server call (`pathCoverageService.js` 127–128, `httpsCallable(functions, 'seedPathQuestionBank')`, and the starter and refresh calls at 184–214); the other `QuestionBank` matches are comments, screen text and function names; and every `collection(db, <variable>)` in `src/` at `7a5d4732a` uses a named constant for another collection (I listed all of them). The section's "not checked" (console or other tools) is honest. Nothing else changed | **CONFIRMED** at `0e9455f7` |
| Re-cut confirm: the first release readiness page; **two corrections to my own row `aa185af2f`** | `docs/plans/2026-12-17-first-release-readiness.md` at `1a88f8e1d` on `claude/lane-first-release-readiness` (one file, 16 lines; the lane's message named `69b8b45a`, which does not exist: the head is `1a88f8e1d`) | **My two errors, which the lane caught.** (f) **I was wrong:** the default codebase's predeploy runs four scripts (`write-functions-provenance`, `build-ccmr-v2-1-production-release`, `sync-functions-weekly-planner`, `sync-functions-teams-sync`), and all four gained the load-guard line in `7a5d4732a..92258ee1` (checked: one line each). The page's original "three" was short by one; it now names the four. (c) **Half wrong:** `deploy-persistence.sh` deploys rules and indexes raw (68–97), but its functions step names the persistence functions individually ("never `--only functions`", line 150), not the whole fleet. The page now says so. **The other four points are made:** four rules pull requests; the matrix paragraph (91 cells, 87 "allowed" and 4 "allowedWithoutTheRecord" to refused, none widened, 24 in `districtA`, 67 in `districtB`/`districtBOther`, #779 outside the matrix); "the guide's line 56" against the helper's 74–78; the old-tab summary names the two edge answers (#792, #812). Nothing else changed | **CONFIRMED** at `1a88f8e1d` |
| Read: the first release readiness page (first-release readiness lane), for the owner's release | `docs/plans/2026-12-17-first-release-readiness.md` at `32dae2e3` on `claude/lane-first-release-readiness`, against live `7a5d4732a` and `main` `92258ee1` | **(1) What it carries.** *33 merged pull requests, #779 to #812 less #811:* **CONFIRMED** (the merge commits in `7a5d4732a..92258ee1`; #811, #813 and #814 open, checked with `gh api`). *671 files:* **CONFIRMED.** *The functions manifest:* **CONFIRMED by running it**: 267 → 268, only `stampCreatedAskTeacherQuestion` added, nothing removed or changed. *Why all 268 redeploy:* **CONFIRMED.** `scripts/write-functions-provenance.mjs`, the default codebase's first predeploy script, gained the load-guard import (#783), and the planner deploys every function when a predeploy script changes (`functionsImportGraph.mjs` 31–43). The other two changed scripts are Path admin's predeploy, so the default codebase has one changed predeploy script, not three; the conclusion stands. *The new function is inert:* **CONFIRMED** (`creationStamp.js:85` returns `off` unless `requestDistrictFromAccount` and `stampNewWrites`). *Two indexes added, none removed:* **CONFIRMED** (+28 lines to `firestore.indexes.json`, the two named). *Rules +146/−83:* **CONFIRMED**; `database.rules.json` and `firebase.json` unchanged. **The rules, cell by cell (my check; the page should carry it).** I compared the checked-in isolation matrix, measured in the emulator, at both commits (`tests/rules/districtIsolationMatrix.expected.json`: 5 persons × operations × every collection, 10,707 cells). **91 cells differ, every one from allowed (or "allowed without the record") to refused; not one cell goes the other way.** So `main`'s rules give nobody more than the live rules, anywhere. For today's sign-ins (the matrix's `districtA` column) only two collections change: `examQuestionBank` (teacher, administrator and root administrator lose get, list, create, update and delete) and `pathQuestionBank` (they lose create, update and delete; reads stay). All other changed cells are `districtB` / `districtBOther`, i.e. a write carrying another district's key, which needs a district claim no sign-in has today: `assignments`, `assignmentAuthoringDrafts`, `assignmentQuestionReviews`, `assignmentReviewScreenshots`, `liveSpotlightRequests`, `modelingLabDefinitions`, `pathHistory`, `studentResponseCheckpoints`, `studentSupportEvents`, `studentWorkspaceDrafts`, `walkthroughSessions`. **The matrix does not test #779** (its tokens are verified): the unverified-address teacher is the page's step B and the Live-build study's finding, and reading the diff, `verifiedEmail()` only ever turns a match into a refusal. The live build writes neither bank (`git grep` at `7a5d4732a`: `pathQuestionBank` is read only, `pathBankSimulationService.js:20`; `examQuestionBank` is a label only). Nothing on `main` writes `classJoinedAt` (#796), so its rule changes nothing today. **(2) The release order:** **CONFIRMED.** `ORDER` in `releasePlan.mjs` (140–147) is indexes, functions, Path admin, rules, database rules, Hosting, matching AGENTS with the database step added. The first, early and last function groups are as named (94, 95, 112), and 1 + 3 + 263 + 1 = 268. Hosting goes only through `npm run deploy:hosting` (`deployCommandFor`). The rollback overrides exist (`deployProvenance.mjs` 25–30), and `7a5d4732a`'s own CI run on its push to `main` passed, so the functions rollback clears the gate. **The disagreements, each REAL:** (1) the report's rules rollback is the raw `firebase deploy --only firestore:rules` (`releasePlan.mjs:643`): **real, medium**, used only in a rollback, with no provenance check and from a tree it dirties, though the text does say to roll Hosting back with it. (2) AGENTS's "For a normal release" block shows a raw rules command: **real, low for the owner** (he follows this page), medium for any agent. (3) The Deploy guide's Block 2 recommends `deploy-v5-preproduction.sh` (guide 50–53, 80–95): **real, medium.** It skips indexes, Path admin, the `platformBuildInfo` check and the callable-access step that AGENTS says every functions release runs. And the guide's **line 56** (not the helper's) says rules/Hosting then functions, while Block 2 and the script (74–78) do functions first: the page's "Its own line 56" points at the wrong file. The Steps page's step 9 quotes `=== MathMaster production deploy completed === / HTTP 200` (spine Steps page line 189), which `release-firebase.mjs` never prints: **real, low to medium** (the owner would wait for a line that never comes). (4) Scripts deploying rules raw: `deploy:path-admin` (`package.json:52`), `deploy-question-family-recovery.sh:50`, `deploy-response-inspector.sh:39`, `deploy-v5-preproduction.sh:78`: **real, medium. The page misses one:** `npm run deploy:persistence` (`scripts/deploy-persistence.sh` 68–97) deploys `firestore:rules` and indexes raw, then the whole function fleet (151). (5) `--continue-after-function-failure` exists (`release-firebase.mjs` 29, 497): **real, medium if used**; the page's instruction not to pass it is right. **(3) Switches: CONFIRMED.** All nine `DISTRICT_TENANCY` keys are false (`districtTenancy.mjs` 55–123), as are `issueRoleClaims` with `PLATFORM_ADMIN_EMAILS = []`, `BROWSER_CARRIES_DISTRICT`, `QUERIES_ASK_BY_DISTRICT`, `PASTED_LIST_ROSTERING`, `OUTSIDE_ID_SWITCHES.lookup`, `SCHOOL_SWITCHES.records`, `PATH_ACTIVE_TIME_SWITCHES.record` and `SEAL_TEACHER_TOKENS`. I read the values; I did not re-run the 244 tests. **The old tab: CONFIRMED with one wording fix.** The set of function names the browser calls is identical at both commits (my whole-word search: 242 = 242, no difference; the page's method says 240). The old screen's `permanentlyDeleteStudent({studentId, confirmation})` is still accepted. But the summary's "no server function changed what it accepts or answers" overstates its own table: `createStudentAccount` (race → `already-exists`) and `linkGoogleAccount` (the lock can come sooner) answer differently in edge cases. **(4) In/out:** the facts are **CONFIRMED** (#811, #813 and #814 open; the address move not on `main`, `config.js:9` and `firebaseApp.js:27` unchanged; FAULT5's refusal at `liveChallengeFunctions.js:4445`). The recommendations are the owner's to take, and none is decided for him. **(5) Checklists: CONFIRMED that every tool and output exists:** `--whats-live`; `verify:deployed-build` (`package.json:24`); `check-live-site.mjs --project --expect-sha`; `verify-callable-access.mjs` (read-only without `--fix`); `functions-path-admin/package-lock.json` (so `npm ci --prefix functions-path-admin` works); the finish lines `Release complete:`, `Functions verified:`, `Browser access verified:`, `Live site started cleanly`, `Finish with:`, `First, each alone`, `After both checks`, `NOTE: not mapped`; the wrapper's `=== Firebase Hosting deploy completed and verified ===` (`deploy-hosting-resilient.sh:123`); and the report fields `ok`, `failedFunctions`, `heldFunctions`, `verification.status`, `access.status`, `resumeCommand`. `main`'s CI on `92258ee1` is still queued now, as the page says. **CHANGE (small).** (a) "The rules come from five pull requests (#779, #782, #784, #796; …)": four reach the rules at deploy; say four. (b) Add the matrix result: 91 cells, all to refused, none widened; today's sign-ins lose only the two banks' writes and the exam bank's reads; #779 outside the matrix. (c) Disagreement 4: add `npm run deploy:persistence`. (d) Disagreement 3: "the Deploy guide's line 56", not the helper's. (e) The old-tab sentence: "no request a current screen sends changed shape; two edge answers differ (#792, #812)". (f) "the three predeploy scripts": one in the default codebase, two in Path admin. **Not run:** `release-firebase.mjs` in any mode, the 244 tests, `test:rules`, the planner's group count and minutes (81), the Path admin manifest compare, anything against a project | **CHANGE** (six small points, to the document). Every material claim is CONFIRMED, including the order and the five disagreements (all real; one missed script). The release itself as described is sound |
| Re-cut confirm: the demo district's commands page | `docs/plans/2026-12-17-demo-district-dp-commands.md` at `215f1265` on `claude/lane-demo-district-early` (also one line of `2026-12-17-path-3-training-step-runbook.md`) | All four changes are made. (1) A new step 3 runs `district-readiness.mjs --district <first> --project <project> --expect enforced=true` (line 7 READY) before the record's dry run and write (step 18's order); step 5's fresh JSON report for the people writer stays. (2) Step 10's check is "the plan's command without `--delete-kept-records` … with `--verify --plan <sha256>`", citing `purge-students.mjs:83`; the Path 3 runbook's R1 had the same wording and is corrected the same way. (3) Step 11: the end mark first; the export, its check and the purge one straight after another, after the retention wait. (4) Step 12 says the undo only re-opens an empty district, quoting `districtEndMark.mjs`, and that steps 5 to 9 fill it afresh. Nothing else on the page changed | **CONFIRMED** at `215f1265` |
| Read: the demo district's commands page (demo district lane), command lines for the owner's steps page | `docs/plans/2026-12-17-demo-district-dp-commands.md` at the lane head `3e9f9a9a` (unchanged since `74312469`), against the spine `0ed87a91` (DP `0c256628e` is in it) | **Per claim.** *Every flag of `write-demo-people.mjs` (steps 7–9):* **CONFIRMED** against its parser (`readArguments` values and flags, 46–49). The dry run needs `--input`, `--project`, `--confirm-project` (same project), `--operator-email`, `--readiness` and `--out`. `--execute` adds `--plan`, `--operator` and `--confirm`. `--resume` with the cut-off run's `--out` (its journal) is right. *The dry run writes nothing to the project:* **CONFIRMED.** `runDemoPeople` returns at `if (!execute) return { written: false }` after its reads (`demoPeopleWriter.mjs:533`); the only write is the plan file to `--out` (mode 0600), as the page says. *`--execute` needs the project twice, the deployed-commit check and a clean checkout:* **CONFIRMED.** `--confirm-project` is checked against `--project` (59); `deploymentProblems` asks the deployed functions which commit they run, at `--execute` against a live project only (guard 16, `demoPeopleWriter.mjs` 363–367; `readCheckout`); the `--plan` fingerprint must match and `--confirm` must be typed exactly. *The input file's shape (step 6):* **CONFIRMED by running it.** The page's input (with a made-up domain) through the real `readInput` has no problems; `buildPlan` gives 2 teachers, 2 classes, 40 students, 40 aliases, 44 audit entries in 2 batches; and the confirmation is exactly `WRITE 42 DEMO PEOPLE TO mathmaster-demo`. `firstStudentId` defaults to 900000000 (the block 900000000–900009999, `DEMO_STUDENT_ID_RANGE`). The input must be private (`chmod 600`, checked at 84–93) and outside the repository. *The profile file (step 2):* **CONFIRMED by running it.** `readDistrictProfileFile` gives no problems and reads `demo: true` (`PROFILE_FILE_MARKS`). *`write-district-record.mjs` (steps 3–4):* **CONFIRMED.** `--profile` alone with `--project` is a dry run that "reads or writes nothing". `--execute` needs `--confirm-project`, `--plan`, `--operator` and `--out` (67–71), with `--completeness` while another district has a record. It does not read the rules' flag, and it has no checkout check (the page claims none). *The count (step 1) and readiness (step 5):* **CONFIRMED.** `--count-all --project --district --out`. `district-readiness.mjs --json` writes only the JSON to standard output; refusals and the backend notice go to standard error (`districtDataCli.mjs` 131–134), so the redirected file stays clean. *The way back (10–12):* **CONFIRMED for every flag.** `purge-students.mjs` (60–88, managed export required at `studentPurge.mjs:462`, the deployed-commit vouch at 129–131). `mark-district-ended.mjs` needs `--confirm-project` at `--execute`; the page has it, and the tool's own header leaves it out. `export-district-data.mjs`, `verify-district-export.mjs`, `purge-district-data.mjs` (no `--assume-single-district`, rightly). The default retention is 30 days (`DEFAULT_PURGE_AFTER_END_DAYS`). *The order against the steps page:* the references are to the demo page's Path 2 order (steps 16, 16a, 17, 18, 19), which Path 3 uses from about 25 January: right. *Every example value is made up; no real student or teacher data:* **CONFIRMED** (placeholders, `train-a@<the demo domain>`, tool-made ids and names). *Nothing reads as permission to run:* **CONFIRMED** ("Nothing here has been run, and none of it may be run against the live project before its own yes"). **CHANGE (four).** (1) **The order in section 1 contradicts the demo page's step 18.** Step 18 is: count, then readiness with `--expect enforced=true` (line 7 READY), **then** the record. This page writes the record at step 4 and runs readiness at step 5, while telling the reader to "check the flag first (readiness line 7, next step)". Put a readiness run with `--expect enforced=true` before step 4. Step 5's fresh report for the people writer (under 30 minutes) stays where it is. (2) **Step 10's check will be refused as written.** "The same command as the plan with `--verify --plan`" repeats `--delete-kept-records`, and `purge-students.mjs` refuses that with `--verify` (line 83: "`--delete-kept-records` means nothing with `--verify`"). Say: the plan's command without `--delete-kept-records`, with `--verify --plan <sha256>`. (3) **Step 11's export is taken too early.** The purge refuses unless the database still holds exactly what the export holds (`districtPurge.mjs` header, condition 5), and it waits for the retention period (30 days by default). An export taken the day of the end mark will be stale by then if anything was written. Take the export (and its check) after the retention wait, immediately before the purge. (4) **Step 12 uses the end mark's undo after a purge.** The tool says its undo "is for a mistaken mark, before any purge: it does not bring deleted data back" (`districtEndMark.mjs` 27–29). Mechanically it works afterwards (the purge keeps `districts/{id}` unchanged), so say plainly that it only re-opens an empty district, nothing comes back, and the people are written again from step 5 (the page's "then from step 5"). **Not run:** none of the commands against any project or the emulator; the profile and input were checked through the readers only | **CHANGE** (four, to the document). Everything else CONFIRMED |
| Re-cut confirm: the mastery evidence repair and the Modeling Lab options | `e62fd938` on `claude/lane-mastery-evidence-fault` (documents only; the two pages and the lane's status file; neither slice patch changed) | Every CHANGE is made. **Repair page.** (1) The reset is the DOL `clearHistory` replacement only, and the page now adds that an ordinary replacement got a key of its own (the new version, the same attempt number), applied as a 0 until the next answer. That follows from the variant being part of the instance id. (2) "No classifier of any kind covers stepAlgebra, algebra or literal", citing the tool classifiers at 418–519. (3) A section "Rows have three writers"; the repair slice makes `masteryScoringBackfill` honour `stepEvidenceRepair` as it honours `voidedEvidence` (164–165), with a test that a rescore changes no repaired row. (4) Owner decision 0.1 is the deploy of the fix; a new decision is repairing or knowingly leaving the `overwrittenFinal` documents; `firstTryUnsure` moves to 6. **Modeling Lab page.** Option A's registries now name the tenancy inventory and its fail-closed test, the deletion seed and its coverage test, the rules-coverage test, and `PREPRODUCTION_RESET_COLLECTIONS` in `admin.js` (labels in `PreproductionReset.jsx`) | **CONFIRMED**, both pages at `e62fd938` |
| Design read: Modeling Lab written reasoning, options (mastery evidence fault lane), report only | `docs/plans/2026-12-17-modeling-lab-written-reasoning-options.md` at `8e933f43`, against `main` `ab041bd7` | **Per claim.** *`submitModelingLab` and its limits:* **CONFIRMED** (it starts at 3397, "from line 3400" is near enough; 2,000 / 8,000 characters, 50 trials). *Only the evaluation is written, to the marker, the ledger and an evidence event; no student text on the server; the attempt carries `{labId, submissionId}`:* **CONFIRMED.** *`modelingLabSubmissions` rules `allow read, write: if false`:* **CONFIRMED** (`firestore.rules:2719`). *The sentence at `labEvaluation.js:175`, shown as the result's detail:* **CONFIRMED** (the exact words; `modelingLabResultView.js:23`). *`humanReviewRecommended` read by nothing:* **CONFIRMED** (only its definition, `labEvaluation.js:173`). *The words survive only as the student's draft; no teacher screen reads them:* **CONFIRMED** (my inventory row). *Option B: old results keep the old sentence and come back only on a retried request:* **CONFIRMED** (the request-token replay reads the marker, `mathPathFunctions.js` 3437–3438). *No test pins the sentence:* **CONFIRMED** (searched `tests/`). **Option A's registry list: CHANGE, incomplete.** Missing: the **tenancy inventory** (`tests/platform/tenancy/tenancyInventory.mjs`, where `modelingLabSubmissions: 'district'` sits at line 154, with its fail-closed test); the **student deletion seed** (`tests/integration/studentDeletion/studentDeletionSeed.json`, which seeds `modelingLabSubmissions` at 1383) and its coverage test; and the **rules-coverage test** beside `npm run test:rules`. Also, the pre-production reset list is `PREPRODUCTION_RESET_COLLECTIONS` in `functions/lib/admin.js` (line 107 holds `modelingLabSubmissions`); `PreproductionReset.jsx` holds only the labels. Name the list, and the labels file beside it. `districtPurge.mjs` works from the inventory rather than a list of its own, so the inventory entry is what covers purge and export. **The recommendation (B now, A later) is the lead's to take to the owner; the page does not decide it**, and both options' owner points (retention, a new kind of student writing kept, the words) are stated | **CONFIRMED** for every factual claim. **CHANGE** (one): complete option A's registry list with the tenancy inventory, the deletion seed and coverage test, the rules-coverage test, and `PREPRODUCTION_RESET_COLLECTIONS` in `admin.js` |
| Design read: repairing the server's mastery after the step evidence fault (mastery evidence fault lane), paper design | `docs/plans/2026-12-17-mastery-step-evidence-repair.md` at `8e933f43` on `claude/lane-mastery-evidence-fault`, against `main` `ab041bd7` | **Per claim.** *Since #245:* **CONFIRMED.** #245 added `buildAttemptEvidenceEvent` to `buildIngestedAttempt` (its patch to `submissionIngestion.mjs`). It merged 2026-09-15 00:24 UTC, the evening of the 14th in Texas. *A step never adds an attempt; the key is instance plus attempt number (minimum 1); create-only trigger applied once:* **CONFIRMED** (my inventory row `4cc1e6a2`). *A replacement resets the count:* **CONFIRMED for the DOL "new version" only.** `requestReplacementQuestion` sets `totalAttempts` to 0 only with `clearHistory` (`attemptPolicy.mjs` 670–677), and ingestion keeps the smaller of the claimed and stored counts (`submissionIngestion.mjs` 436–451). An ordinary replacement keeps the count, so its next answer is a new key. The page names the DOL case, which is right; say "only". *A step after an answer overwrote its document but did not change mastery:* **CONFIRMED** (create-only). *Attempt 2 is a new key and overwrote the row:* **CONFIRMED**. `applyMasteryEvent` keeps one row per question and replaces it with a later attempt (`isLater`, `masteryScoring.mjs` 144–151, 163–171). *The browser takes the more favourable of the server row and the assignment record:* **CONFIRMED** (`unifiedMastery.js` 12–16, `mergeMasteryProfile`). *No classifier runs on step-taking types:* **CONFIRMED, wording.** The family classifiers need `multiAnswer`. The ordinary classifier is `multiAnswer` only. The tool classifiers (`misconceptionClassifiers.mjs` 418–519) name no Step Algebra, algebra or literal tool. So "every family classifier needs a multiAnswer question" should read "no classifier of any kind covers those types". *Recoverable from the canonical record; same-attempt re-apply works:* **CONFIRMED.** `isLater` accepts the same attempt number with a later or equal time. *Phantoms removable by the `voidedEvidence` precedent:* **CONFIRMED.** `pathChoiceMasteryRemoval.mjs` records `voidedEvidence` (40–50) and deletes the row directly (93–95). The rescoring backfill excludes voided keys (`masteryScoringBackfill.mjs` 42, 164–165). *Not recoverable (earlier attempts' documents, past weekly snapshots):* **CONFIRMED**; the record holds only the latest attempt and the inspector document is one per question. *The repair writes only `studentMasteryProfiles`:* **CONFIRMED as designed, and safe:** no trigger fires on a profile write (none found on that collection). **CHANGE, one technical point:** profile rows are written by three paths, not one: the trigger (`applyMasteryEvent`), the rescoring backfill (`rescoreProfilesFromEvidence`, rebuilding rows from evidence documents), and the Path choice removal (direct delete). A future rescore would rebuild a repaired row from its evidence document. Where a step overwrote that document (the rows built "from the record"), it would put the step back. Either make the rescoring honour `stepEvidenceRepair` as it honours `voidedEvidence`, or state that rescoring is not re-run on repaired profiles. **The five owner decisions are the owner's, and none is decided for him** (each gives a recommendation and leaves the choice). **CHANGE: two are missing.** (a) **Deploying the fix** is listed as step 0.1, not as a decision; it is a deploy and needs his yes by name. (b) **Whether to repair the overwritten evidence documents** (`overwrittenFinal`). The design writes profiles only, so the browser readers the page itself lists (My Math Path's evidence readers, the weekly planner explainer, the roster) stay wrong, though a final answer's document is rebuildable from the canonical record. Leaving them is a choice he should make knowingly. **Not checked:** the count script and its tests (slice MASTERYCOUNT), the screens' lists of server-only readers, real data | **CHANGE** (to the document). (1) Say the reset is the DOL "new version" only. (2) Fix the classifier sentence. (3) Name the three profile writers, and make rescoring honour `stepEvidenceRepair` or rule it out on repaired profiles. (4) Add the two missing owner decisions: deploying the fix, and repairing (or knowingly leaving) the overwritten evidence documents. Everything else CONFIRMED |
| Re-cut confirm: the inventory and the recommendations pages | `854b2f60` on `claude/lane-platform-ai-design` (one commit on `cb07caae`; 3 lines) | The last line is made. C1 names `sweepStudentResponseCheckpoints`, `expediteCheckpointsOnSectionClose` (both feeding the finalizer through `responseCheckpointFinalizer.mjs`) and `applyWorkspaceDraftRecovery`. On combining, `studentAnswerHistory` is recommended to move to the kept account, the page says this differs from mastery and CCMR plans (which stay), and the choice is put to the owner. The recommendations page's 8.1 now names the same three functions; nothing else there changed | **CONFIRMED**: both pages at `854b2f60` |
| Re-cut read: the inventory and the recommendations pages | `cb07caae` on `claude/lane-platform-ai-design` (one commit on `dc94a4dc`; the two pages only) | **Recommendations: every change made.** 8.4 now says the new view's To Review path is behind `nextViewPanels.js:25` (zero first-load bytes), with the classic Home to be measured. The student ids in `assignmentInsights` and `insightDecisions` go through the existing `studentSharedRecordScrub` (it exists: `accountsFunctions.js` 24, 3026), plus combining and class moves. `deleteTeacherInsightRecords` is named, and the wider teacher-deletion path is said to be owed. `purgeExpiredAssignmentInsights` and `purgeExpiredInsightDecisions` are named. Late work marks a card stale and it is recomputed "as of" its time, without rewriting a teacher's decision. 8.1 carries the C1 list and C13 first. The switch requires stamping on. The `pilotReport.mjs` rule is used above the teacher and across districts. The key check's "students who got every other question right on the first try, at least 3, never stored" is not a label. **Inventory: all but one small point made.** C13 is handed to its own fix with the data repair. Modeling Lab is a confirmed live fault, with the C12 choice handed on. C1's key has the variant. `studentAnswerHistory` is in combining, class moves and the reset. `reduceStudentAnswerHistory` and `setStudentDataCaptureSwitch` (refusing while stamping is off) are named. TEKS is corrected. **Left, small:** C1's changed-function list says "the bell-time submission path the third audit names (row `4cc1e6a2`)" instead of naming it. The functions are `sweepStudentResponseCheckpoints` and `expediteCheckpointsOnSectionClose` (feeding the finalizer, already named), and draft recovery `applyWorkspaceDraftRecovery` (through ingestion) is also not named. The owner's standing rule is a named list, so put the three names in. And combining "must move or merge it" leaves a choice open where mastery and CCMR plans stay: state the choice (or make it a decision) | **Recommendations: CONFIRMED.** **Inventory: TAKE WITH CHANGES** (one line). (1) Name `sweepStudentResponseCheckpoints`, `expediteCheckpointsOnSectionClose` and `applyWorkspaceDraftRecovery` in C1, and state move or stay for `studentAnswerHistory` on combining |
| Read: recommendations from student data (platform AI lane), design only | `docs/plans/2026-12-17-recommendations-from-student-data.md` at `dc94a4dc` on `claude/lane-platform-ai-design` | **Claims about today's code.** The Item Analysis tab shows first-try correct rate per question (`TexasStandardsDashboard.jsx` 331, 519, `firstAttemptCorrectRate`) and no wrong answers: right. The Response Inspector shows the latest answer only: right (the inventory row). Secure answers are already stored for a test item analysis: right (inventory 1.3). The switch gate in `districtLaterScreens.js` is in a later chunk: right (audit two measured it in a later chunk). **The first-load statement (8.4) is wrong, in the cautious direction.** It says the new view's To Review path (`ToReview.jsx`, `NewTeacherHome.jsx`, `useWaitingRead.js`, `waitingReads.js`, `waitingModel.js`, `toReviewModel.js`) is "part of a teacher's first load" and that those modules "are static and would change by a few lines". They are not on the first load. The new view is fetched by a dynamic import (`nextViewPanels.js:25` `import('./newViewScreens.jsx')`, which itself `lazy()`-loads `NewTeacherHome.jsx`, `newViewScreens.jsx:35`). Every one of those modules is imported only from inside that tree. `TEACHER_HOME_KEYS` (`scripts/lib/firstLoadBudget.mjs` 41–47) does not list them. So a waiting source added there costs **nothing** on the first load. The one first-load place is the classic `TeacherHome.jsx` (a teacher-home key). Say the card appears in the new view only (zero bytes), or measure the classic Home line. **The function list (9 new) is incomplete on student-record paths.** (a) `assignmentInsights/{assignment}__{class}` stores "student ids for the teacher's groups", and `insightDecisions` holds follow-up results for the students in a reteach. Both are student data inside documents not keyed by a student. Per-student deletion (`permanentlyDeleteStudent`, through `functions/lib/admin.js`) needs a scrub of those ids, or the ids kept in a student-keyed record. Account combining (`studentAccountMerge.mjs`) and class moves (`reauthorizeStudentRecords`) must say what happens to them. None is named. (b) "Deleted with the teacher's account on request": I found no teacher-deletion function, so name the path. (c) Retention ("the school year", "three school years") needs a scheduled clean-up; none exists and none is named. (d) `computeAssignmentInsights` "finds assignments closed since its last run", but a section's close moves with extensions, reopenings and late work (`resolveAuthoritativeClose`, overrides). Say what re-computes a card when work arrives after it was computed, or that the card says "as of" its time. (e) The changed list should carry the inventory's completed C1 list (recovery, the bell path, section recovery, overrides; my inventory row) and the C13 fix, which recommendations rest on. **District from the first write:** stated for the three records. The same caveat applies as the inventory: `stampNewWrites` is off as shipped, so tie the `recommendations` switch to stamping being on (or a known district). **Group-size guards:** 3 for the teacher, 5 above the teacher with counts below 5 suppressed "not rounded", 10 across districts. Sound as policy, but the platform already has a small-numbers rule for views above the teacher (`pilotReport.mjs`: round to 5, under 10 hidden, used by the restroom pass and the goals page). A third rule for administrators invites confusion; adopt the platform's, or say why this one differs. The whole-class rule (≥ 35% on ≥ 8 answering) and "no action" (no wrong answer shared by more than 2) are clear and shown in *Why this?*: good. **Cost arithmetic: right for the stated assumptions.** 15 analyses a week is about 65 a month; at about 450 records each plus bank reads, about 30,000 reads, × $0.06 per 100,000 = $0.018 (stated $0.02). *Add one more*: 2 × $0.30 = $0.60 a teacher; × 100 = $60. $0.30 for two drafted questions is conservative against the AI proposal's $0.15 for a whole assignment draft. Not counted: the hourly scheduler's own scan reads (small) and evaluation of the drafting path (in the AI proposal's evaluation line). **Privacy options: presented correctly as options for a lawyer.** Section 9 says plainly that the lane cannot read the agreements and that every statement needs the owner's lawyer. The draft wording is headed "for the lawyer, not for use as written", and the questions to counsel are listed. Nothing is stated as settled law. Good. **For students and teachers:** "check the key first", "no action needed", first-try analysis and the follow-up check are the right ideas; keep them. Grouping wrong answers by mathematical equivalence is the strongest idea here. One risk to name: "the teacher's own top students all miss it" (key check, section 2 step 3) needs a definition of "top students" that is not a persistent label, or it contradicts section 6; use "students who got every other question right on this assignment". **Not checked:** the mockups, the T-TESS wording (section 7, flagged by the page itself), no build | **TAKE WITH CHANGES** (to the document). (1) Correct 8.4: the new view's To Review path is a later chunk (zero first-load bytes); only the classic `TeacherHome.jsx` is first-load. (2) Name the student-record paths for the student ids inside `assignmentInsights` and `insightDecisions`: deletion scrub, combining, class moves. (3) Name the teacher-deletion path, and the scheduled clean-up behind each retention. (4) Say what refreshes a card when work arrives after its close (extensions, reopenings, late work). (5) Carry the inventory's completed C1 list and the C13 fix into 8.1's changed list. (6) Tie `recommendations` to stamping being on. (7) Use the platform's small-numbers rule (`pilotReport.mjs`) above the teacher, or say why not. (8) Define "top students" in the key check without a persistent label |
| Read: the student data capture inventory (platform AI lane), read-only inventory and proposals | `docs/plans/2026-12-17-student-data-capture-inventory.md` at `dc94a4dc` on `claude/lane-platform-ai-design` (read at its base `3570fab0`; none of the files it cites changed between that base and the spine `ee5f6bfb`, where I read them) | **The lead's named claims, each checked with file and line.** *Assignments keep only the latest attempt:* **confirmed.** `responseInspectionEvidenceDocumentId` is `{assignment}__q{index}` (`responseInspector.mjs` 32–39), written with a full `transaction.set` on each ingestion (`gradingFunctions.js` 921–939). *My Path discards non-final raw answers:* **confirmed.** The recap holding the answer is written only for a closed question (`mathPathFunctions.js` 3388–3395). The per-attempt `pathSubmissions.result.grading.parts` holds only `{id, isCorrect}` for typed fields (`functions/lib/mathPath.js` 900); I did not trace the tool-response branch (`contracts.gradePathResponse`). *Live Challenge classic never stores the answer:* **confirmed.** The receipt is a verdict and points only (`liveChallengeFunctions.js` 4188–4215), by design (`challengeOwnAnswers.js` 1–12). *Rush and Graph the Line attempts deleted with `liveChallengePrivate`:* **confirmed.** `recursiveDelete(liveChallengePrivate/{room})` at finalization (2618–2627); the player's private record is `privateRef.collection("players")` (4037). Rounds are created with `alignmentKeys: []` (399, 454, 505, 590). *TEKS optional:* **confirmed, and weaker than stated.** `getQuestionMetadataIssues` ("No primary TEKS", `questionMetadata.mjs:217`) is exported and **called nowhere**, so there is no advisory at all; with no keys, the mastery trigger returns early (`mathPathFunctions.js` 3619, `masteryEventFacts` 98–101). *No misconception tags:* **confirmed.** No option-level field exists in the contract (only `optionRationales`, shown and not saved, `oneTryChoice.js:51`). The registry `misconceptionCodes.mjs` names Algebra I and II TEKS only, none for grades 6–8 (counted). Classification runs only on the regrade path (`submissionIngestion.mjs` 766–771). *District:* **confirmed.** `stampNewWrites: false` (`districtTenancy.mjs:55`, not :53), and subcollections are never stamped (`placeIsStamped`). **The four defects.** **(i) Modeling Lab written answers: confirmed as a live fault, more precisely than the page says.** `submitModelingLab` takes `studentHypothesis`, `trialHistory` and `studentJustification` (`mathPathFunctions.js` 3458–3517) and evaluates them. It writes only the evaluation (scores, breakdown, counts, feedback) to the marker and the ledger, and no text (3562–3570). The ingestion attempt carries only a `{labId, submissionId}` reference (`modelingLabGrading.mjs:40–46`, `QuestionEngine.jsx` 1883). The student *is* shown "Written reasoning remains available for teacher review" (`labEvaluation.js:175` → `modelingLabResultView.js:23`). The words are not quite gone: the player keeps them as draft state (`usePersistentToolState('hypothesis'/'justification')`, `InteractiveModelingLabPlayer.jsx` 48–49), so they may sit in the student's own device draft and in `studentWorkspaceDrafts` (latest only, under the size caps). But no teacher screen reads them: the Response Inspector reads that draft only for its field, table and step rows. So the promise is not kept. (I did not check whether the draft is cleared after submit.) **(ii) Delivered difficulty dropped: confirmed.** The browser computes `delivered` (`gradingControls.js` 246–252), but its evidence event stays in the outbox action (323) and the envelope carries no such field. The server builds its own event with no `delivered`, in ingestion (`submissionIngestion.mjs:914`) and in the deadline finalizer (`responseCheckpointFinalizer.mjs:473`). **(iii) C13, the step overwrite: CONFIRMED by reading and a local run, and worse than inferred.** `buildIngestedAttempt` builds an evidence event for every ingestion but the Modeling Lab, step submissions included (`submissionIngestion.mjs:914`). Its key is the question instance plus `totalAttempts` (minimum 1, `attemptEvidenceEvent.mjs` 103–113). Steps never add an attempt (`stepActionCountsAttempt = () => false`, `stepAlgebraStepVerification.mjs:149`). The write is a full `set` (`gradingFunctions.js` 941–949). Running `buildAttemptEvidenceEvent` locally: a step before any attempt and the real attempt 1 get the **same key**, with the step's `performance` `{score: 0, isCorrect: false, status: 'in-progress'}`; a step after attempt 1 also gets attempt 1's key. **The mastery consequence the page does not name:** `updateMyMathPathMasteryFromEvidence` runs on **create only** (`onDocumentCreated`, 3608) and applies each key once (`masteryEvidenceApplications`, 3633, `if (application.exists) return`). So on a Step Algebra question where the student takes any step before submitting, `studentMasteryProfiles` applies the first step's snapshot (usually a score of 0) as attempt 1. The real attempt 1 overwrites the document but is never applied. A first-try correct solve is recorded in the server's mastery as a miss. Steps after attempt 1 also erase that attempt's misconception codes from its event. `masteryEventFacts` has no status filter (92–126). I did not check whether the browser's own mastery view (reading current documents) shows the right value, nor how many production profiles are affected. **(iv) Sign-out: confirmed.** `signOutSession` (`authService.js` 377–385) clears the classroom lease, tab-scoped account storage (a prefix in tab storage, `accountTabStorage.js:57`) and TEAMS records. It does not clear the persistent Firestore cache (`firebase.js` 16–18), the question drafts in `localStorage` (`questionDraftStorage.js` 35, 229), support-use memory, or the outbox's `retired` store, which is never pruned (`durableActionOutbox.js` 294–298). **The 13 capture proposals.** The shape is right (top-level records, existing functions, a switch each, retention stated, the full registration list). **Gaps:** (a) **C1's changed functions are incomplete.** Assignment answers are also turned into attempts by `applyWorkspaceDraftRecovery` (through ingestion), `sweepStudentResponseCheckpoints` and `expediteCheckpointsOnSectionClose` (the bell path, beside the finalizer named), section recovery (`advanceSectionRecovery`, `resolveHeldSectionRecovery`), and changed by `overrideStudentResponseGrade` (a teacher's override changes an attempt's score); say whether the history records an override. (b) **C1's key** `{student}__{assignment}__q{index}` mixes variants when a question is replaced; add the variant. (c) **Student-record paths for `studentAnswerHistory`:** deletion is named, but not account combining (`studentAccountMerge.mjs` `COLLECTIONS_THAT_STAY`: move or stay?), class moves (`reauthorizeStudentRecords`, if teachers read it), or the pre-production reset list. (d) **"The school year, then reduced to the first attempt"** needs a scheduled function; none exists and none is named. (e) **District from the first write** is "stamped at its first write", but `stampNewWrites` is off as shipped, so as written the record has no district until stamping is on. Say the capture switch requires stamping on (or a known district), as the goals page and the restroom pass do. (f) **C12 alone does not fix defect (i):** storing the words does nothing for the teacher until a view shows them. Name `inspectStudentResponse` (or the lab's teacher view) as changed, or change the student-facing sentence now. (g) **C13 is a fix to live data, not only to code:** profiles already applied from step snapshots stay wrong after the code is fixed. Name the repair (re-applying assignment evidence for affected questions) as an owner decision. Also note that a fix should stop step submissions building an evidence event rather than re-key them. (h) The platform settings document holding the capture switches has no named writer. **Order:** C13 first is right, and given (iii) it should be raised to the lead as a defect on `main` now, not as a capture | **TAKE WITH CHANGES** (to the document). (1) Restate C13 as confirmed, with the create-only mastery consequence, and add the data repair as an owner decision. (2) Defect (i): the words survive only as a student draft, no teacher view shows them; name the view C12 changes, or correct the sentence shown to students. (3) Complete C1's changed functions (recovery, the bell path, section recovery, overrides) and add the variant to its key. (4) Name combining, class moves and the pre-production reset for `studentAnswerHistory`. (5) Name the scheduled function behind the yearly reduction. (6) Tie each capture switch to stamping being on, or say how the district is known. (7) Name the writer of the capture switches. Small: `districtTenancy.mjs:55`; "advisory" for TEKS should be "an unused check" |
| Re-cut confirm: the platform AI proposal | `docs/plans/2026-12-17-platform-ai-proposal.md` at `dc94a4dc` on `claude/lane-platform-ai-design` (one commit, 2 lines changed from `820016b8`) | The last change is made: version 1's *Check my step* is offered only where there is a previous line (the step solver open, or page 2's "Solve it my way" panel if built, which is on the learning lane, not this branch, as the page says), and not on an ordinary typed question; a work-lines input is not added. Item 22 now says the self-test writes no audit record today. Nothing else moved; the nine changes checked at `820016b8` stand | **CONFIRMED** (as a design for the owner) |
| Re-cut confirm: page 5's district deletion wording, after my correction (`7a3474a4`) | `11cb664e` on `claude/lane-learning-designs` (one file, 2 lines changed from `ed44f42e`) | Page 5 now names district deletion as the operator script `purgeDistrictData` (`scripts/lib/districtPurge.mjs` line 238, checked), which deletes by the district export's walk (`districtExport.mjs`) checked against the tenancy inventory, so the goals' `'district'` collections are covered with no change. It says a district export exists and no per-student one does. The revision note matches. Nothing else moved | **CONFIRMED**: learning pages 2 to 5 at `11cb664e` |
| Re-cut read: the platform AI proposal, against my row `c19e9d0f` | `docs/plans/2026-12-17-platform-ai-proposal.md` at `820016b8` on `claude/lane-platform-ai-design` (only this page changed since `79194769`; the two commits between are other pages, not read) | **Nine of ten changes made, checked.** (1) Finding 1 widened, with the lines (`assignmentAi.js` 8, 9, 149; the shared counter at `entry.js` 187–194), and section 0.1 gives a two-step fix. (2) Finding 3 is withdrawn, citing the parity test. (3) Student Help is buttons only and student suggestions are categories only; typed forms of both are decisions 12–13, gated by `recordStudentAiAgreement`. (4) Student records: `helperConversations`, `studentHelperUsage`, `helperFlags` in deletion (the seed `tests/integration/studentDeletion/studentDeletionSeed.json` exists), combining, `reauthorizeStudentRecords` and the pre-production reset (`preproductionResetPreview` is at 2283 on the spine, within the range given). (5) Signed upload URLs plus a deny-all `storage.rules` as a deploy target. Its note that the live bucket rules are whatever the console holds is right and worth the owner's look; the repository's only `storage.rules` is the emulator one in `tests/integration/districtExportPurge/`. (6) `setPlatformAiKillSwitch`, `setDistrictStudentHelperLevel` (refuses 2–3 without an agreement, re-read on every message), and `notifyTeacherOfHelperFlag` (To Review plus a notice). (7) Reserve-then-settle in one transaction, with a concurrency test. (8, first half) `approveQuestionHints`, with unapproved hints kept in a teacher-only part and a test. (9) The full-version table: sums right for the stated prices, e.g. 30 × 20 × $0.003 = $1.80, and 3,000 × $3.60 = $10,800. (10) Decisions 12–15 added. **One half-change not made:** where version 1's *Check my step* is offered. The page still says "the platform already checks steps in the step solver", but on an ordinary typed question there is no previous line to check against. Say v1 offers it only where a step solver is open (or where page 2's panel is), or name the new input. **Small:** item 22 (`assignmentAiSelfTest` "writes no teacher's email") is moot; it writes no record today. **Not checked:** the mockups, the two other pages on that branch, no build | **TAKE WITH CHANGES** (one sentence). (1) Say where version 1's *Check my step* is offered (where a step solver is open, or page 2's panel), or name the input it needs on an ordinary typed question |
| **Correction to my own rows** (goal setting, `20eb52a4` point (d) and change (4); `caade9fa` page 5 point (1); `5ff26af0`) | `scripts/lib/districtPurge.mjs` and `scripts/lib/districtExport.mjs`, on `main` and the spine | **I was wrong that "no district purge function exists".** I searched only `functions/`. District deletion exists as a script, `purgeDistrictData` (`scripts/lib/districtPurge.mjs`), with its export (`districtExport.mjs`, `districtExportVerify.mjs`) and emulator tests (`tests/integration/districtExportPurge/`). It deletes a district's records by the walk the export makes, checked against the tenancy inventory, so a new collection listed `'district'` is covered. The goals page's first wording ("a district's deletion covers them by their `district` field") was right. The re-cut's "no district purge function exists today" (from my note) should be changed back to name the script. The same goes for "no student data export function": there is a district export (not a per-student one). The platform AI page's "the district export and purge (automatic from the tenancy inventory)" is right. **Not checked:** whether the export and purge walk Storage files (relevant to the AI import's uploads; those are deleted after 30 days in any case) | Correction; the goals page needs a one-line rewording (district deletion is `purgeDistrictData`, by the tenancy inventory) |
| Re-cut confirm: page 4's line labels | `ed44f42e` on `claude/lane-learning-designs` (one file, 3 lines changed from `333f3644`) | The only change: page 4's line notes now give 185 and 140–142 as the spine (the lane's base) and 182 and 137–139 as `main`, which is right (checked on both). Nothing else moved | **CONFIRMED**: pages 2 to 5 at `ed44f42e` |
| Re-cut confirm, pages 3 to 5: my two notes at `8b733642` | `333f3644` on `claude/lane-learning-designs` (10 lines changed from `dd1dcbfa`) | **Both notes are made, and the slice-1 note too.** `listClassTechniqueStages` refuses while `CALCULATOR_TECHNIQUES` is off. D14 is merged into D12, and D16 into D9. `suggestClassGoal` keeps its suggestion in `studentGoalSuggestions/{classId}__{studentId}`: stamped at its first write, `'district'` in the inventory, in `STUDENT_QUERY_COLLECTIONS` and `PREPRODUCTION_RESET_COLLECTIONS`, refused to browsers, expiring when a goal is set or after 21 days. **One wording slip, not blocking:** page 4 now says the inventory line is "185 at this lane's base, 182 on the spine" (and 140–142 / 137–139). It is the other way round: 185 and 140 are on the spine (`a7558edd`, which this lane is based on) and on this head; 182 and 137 are on `main` (`bf0c797f`), which is what I read first. **Not checked:** no build (design only) | **CONFIRMED** (pages 2 to 5 stand; fix "spine" to "`main`" in page 4's two line notes when convenient) |
| Re-cut confirm, pages 2 to 5 (learning designs lane) | `dd1dcbfa` on `claude/lane-learning-designs` (12 lines changed from `8614783f`) | **Pages 2 and 3** (confirmed at `8614783f`): the changes are wording. Page 2 adds items whose own `calculatorPolicy` is `"none"` to the marker, names `buildCheckpointFinalization` and the checkpoint schema on the bell path, and makes the four recovery readers tests, not changes. Page 3 reconciles section 7 with the STAAR item mode (an ordinary item on a secure test, no record). Both stand. **Page 4: the last point is made.** Each reader of `studentSupportEvents` is named with how it treats `calculatorRuleNote`: the teacher's log (`TeacherHome.jsx` 331) shows it; the attendance readers, the per-day reads and the hold builder ignore it, with a test each. The note carries `authorizedTeacherEmails` from its first write, with a fallback to its own collection if a reader does not filter by kind. Line 185 is right at the spine; my 182 was `main`'s. **Page 5: my points are made.** The verdict is the latest history week on or before `endsAt`. No yearly deletion exists, said, and `tidyStudentGoals` is named only if D12 or D14 want it. The printable page leaves out the student's words. District purge is said not to exist. **Two notes, not blocking:** D9 and D16 are still the same decision (keep one). `suggestClassGoal` (only if D17, recommended "later") still names no store for the suggestion between the teacher's tap and the student's next call; it must carry its district from its first write and be in the deletion lists before that function is built. **Not checked:** no build (design only) | **CONFIRMED**, pages 2, 3, 4 and 5 (as designs for the owner), with the two page-5 notes for whoever builds D17 |
| Re-cut read, page 5: student goal setting | `docs/plans/2026-12-17-student-goal-setting.md` at `8614783f` | **My `20eb52a4` points are all made:** the class-move callers named; `STUDENT_QUERY_COLLECTIONS` chosen by key; goals stay on a merge, with the reason; no district purge and no export function, said; status computed at every read; `setMyGoal` accepts any unmastered standard with evidence; "a skill I keep missing"; D14–D17 (retention, the printable page without the student's words, class move, a teacher's one-tap suggestion). **Still open, from `caade9fa` (sent as this head was being cut), all small:** (1) **The verdict week.** "The week that contains `endsAt` decides; no history week at `endsAt` → `notYet`." `studentMasteryHistory` writes a week only when there was an update that week, so a student who worked in weeks 1–2 and not in week 3 would be `notYet` against a standing estimate. Use the latest week on or before `endsAt` (60 weeks are kept, `MASTERY_HISTORY_MAX_WEEKS`). (2) **Duplicated decisions:** D12 (line 153: "deleted with the year's other student records", a mechanism that does not exist) and D14 (end-of-year deletion) say the same thing; so do D9 and D16. Keep one of each, and say an end-of-year deletion is new work (a scheduled function, named) or drop it. (3) **`suggestClassGoal`** says the suggestion is "stored on the student's next `suggestMyGoals` answer only", but it must be kept somewhere between the teacher's tap and the student's next call. Name that record (with its district from its first write, and in the deletion list), or keep the suggestion on the goal-less student's existing record. **Not checked:** no build, T-TESS wording | **TAKE WITH CHANGES** (three small points) |
| Re-cut read, page 4: grades 6 to 8 | `docs/plans/2026-12-17-grades-6-8-teks-tools-and-fluency.md` at `8614783f` | **My `da77068e` points are all made.** `COMPUTATION_FLUENCY_STANDARDS` and `isComputationItem` are read by all three readers (this answers both audits: the re-tag would have worked in `resolveCalculatorPolicy` but not in `supportProfileResolver.js` or the exam path). The rule is keyed to the class the work is given for, with `source` read for Path (D15). The course rule wins over presets (D14). How each server path knows course and accommodations is named. The private plan is kept in `liveChallengePrivate/{roomId}` `privateFields` (checked at 405, 459, 510; `'district'` in the inventory at lines 137–139, not 140–142). The rush functions are named. Personal best is the sprint default. **Still open, from `caade9fa` (sent as this head was being cut):** the note's home. `calculatorRuleNote` goes in `studentSupportEvents`, the teacher's support log, which existing code reads: the teacher's app (`App.jsx` 545 → `TeacherHome.jsx`), attendance (`attendanceDay.mjs`, `teamsAttendance.mjs`, `mathPathFunctions.js:1719`), integrity holds (`integrityReviewHolds.mjs`, `integrityOverridePrivacy.mjs`), section recovery (`gradingFunctions.js:1251`). Its read rule is `authorizedTeacher()`, so the note needs `authorizedTeacherEmails`. The page must name each reader and say it ignores or shows the new kind, or the note could clutter the teacher's log or be read as an integrity incident. Small: that inventory line is 182. **Not checked:** no build; course gating inside the existing rushes (the page defers it to slice 3, honestly) | **TAKE WITH CHANGES** (one point). (1) For `calculatorRuleNote` in `studentSupportEvents`: name each existing reader and how it treats the kind, and that the note carries `authorizedTeacherEmails`. (Or keep the note in its own collection.) |
| Re-cut confirm, page 3: calculator technique trainings | `docs/plans/2026-12-17-staar-calculator-technique-trainings.md` at `8614783f` | **Every point of mine is made** (rows `7e4beebd` and `caade9fa`), and audit two's stand as made at `85c00191`. No technique item is recovered today (slice 2 if wanted). The bell path is named, and the record does reach it: the checkpoint keeps the tool response through `normalizeToolResponse` (`responseCheckpointSchema.mjs:147`, checked). No record is kept on secure tests, so the secure functions do not change. A new read, `listClassTechniqueStages` (counts only, no collection, `withCallerDistrict`, the class's teacher only). "Consistent with the routine, not observed" is stated. Trace or table is accepted for every tap stage (the panel has keyboard trace). G9 joins slice 1 as evidence. Line references are fixed. **Note:** the new read should refuse while `CALCULATOR_TECHNIQUES` is off, like the grader (section 8 lists the grader and Pre-Flight only); a slice-1 detail, not a design gap. **Not checked:** no build | **CONFIRMED** (as a design for the owner; the note above for slice 1) |
| Re-cut confirm, page 2: the solver on any question | `docs/plans/2026-12-17-solver-on-any-question.md` at `8614783f` on `claude/lane-learning-designs` | **Every point of mine is made** (rows `629104b7` and `caade9fa`), and audit two's stand as made at `85c00191`. The guard is now named lists (`COMPUTATION_FLUENCY_STANDARDS`, plus `EQUATION_SOLVING_STANDARDS` with D12) and `ownSolver: false`. The server's "off" is said to be browser-only today, with a named resolver (`resolveOwnSolverAllowed`) as D13. The key is `…:{index}:{variant}:own`, so the index stays third from the end, distinct from the answer's own key. Recovery "no change needed", by `RESPONSE_SUFFIX_TYPES` (checked: line 107), with the four readers kept as tests. No attach for number answers. The bell path is "not changed, carries no panel work", rightly: `finalizeOneResponseCheckpoint` grades through `responseCheckpointFinalizer.mjs`, not ingestion. The recovery report and merge are named. "Put m = 14 in my answer" carries the letter and unit. **Not checked:** no build (design only) | **CONFIRMED** (as a design for the owner) |
| Re-cut read, page 5: student goal setting, against audit two's row and mine (`20eb52a4`) | `docs/plans/2026-12-17-student-goal-setting.md` at `85c00191` | **Audit two's seven points: all made.** Merge is decided (goals stay, added to `COLLECTIONS_THAT_STAY`, D10). Deletion is in `admin.js` (`STUDENT_QUERY_COLLECTIONS`, `PREPRODUCTION_RESET_COLLECTIONS`). The class move goes through `reauthorizeStudentRecords` (an active goal follows, D9). The verdict is read from `studentMasteryHistory` at `endsAt` and settled by any reader, the counts included. D4's server work is named and the grade sentence corrected. The district list is complete (the inventory's function list, `districtDataMapNotes.mjs`, both rules files, an index). Today's goals are corrected. The small-numbers rule now cites `pilotReport.mjs` (round to 5, under 10 hidden). D9–D13 are added. **Mine: (1), (2), (3) and (5) made; three not.** (4) "**A district's deletion covers them by their `district` field**" is still there; no district purge function exists today. Say "when district deletion exists". (6) `setMyGoal` still refuses a standard not among the suggestions "computed on the server at that moment", so an answer landing between the two calls can refuse a fair pick. Keep the suggestions briefly. (7) **The student's own words on the printable appraisal page:** D11 now says the text is "shown only to the student and their teacher", but `listClassGoals` "feeds the printable appraisal page", which is for an appraiser. Say the printable page leaves the student's words out by default. **New, from this re-cut:** (a) "the week that contains `endsAt` decides; a student with no mastery-history week at `endsAt` is `notYet`". The history keeps the last update in a week only when there was one (`masteryHistory.mjs`), so a student who worked in weeks 1 and 2 and not in week 3 has no week-3 entry, and would be `notYet` against a standing estimate. Use the latest week on or before `endsAt` (the history keeps 60 weeks, `MASTERY_HISTORY_MAX_WEEKS`, so that is always there). (b) D12's "deleted with the year's other student records" names no mechanism; I know of no yearly deletion. Name it, or say the goals are kept until the student is deleted, as other records are. **Not checked:** no build, T-TESS wording | **TAKE WITH CHANGES** (to the document; not confirmed; small). (1) Reword district deletion. (2) Keep the suggestions briefly. (3) Keep the student's words off the printable page by default. (4) Judge the verdict on the latest mastery-history week on or before `endsAt`. (5) Name the yearly deletion, or drop it |
| Re-cut read, page 4: grades 6 to 8, against audit two's row and mine (`da77068e`) | `docs/plans/2026-12-17-grades-6-8-teks-tools-and-fluency.md` at `85c00191` | **Audit two's eight points: all made, and checked.** The rule is in its own module, folded out while off. `resolveExamCalculatorPolicy` (`examPolicyResolver.js:131`) gains the step too. **The re-tag works:** `resolveCalculatorPolicy` gives an accommodated student a calculator only if the item does not say `none` or `overrideComputation` is set (`calculatorPolicy.js` 292–293, 333), and the three standards have exactly 17 items in the grade 6 and 7 banks (counted). The server table is right: `submitPathResponse` and `submitModelingLab` store `calculatorUsed`; `liveChallengeFunctions.js` has no `calculatorUsed` at all, so browser-only there is honest. `createLiveChallenge`'s own refusal is at 861–863, as named. The mode tables and the rushes' functions are named. D6 is now a task, and D8–D13 are added. **Mine: (1)–(3) made; three not.** (4) **Where a new rush keeps each student's private plan** ("a server-private seed") is still not said; if it is a new document, it needs its district at its first write. (5) **The rule still follows the student's own class** (D13: "the class's course as it is now"). `resolveStudentCourseContext` returns `algebra1` with `source: 'unassigned'` for a student with no class, so "unknown" (D2) must be read from `source`. Keying the rule to the class the work is given for (the assignment's or the room's class) with the student's class as the fallback stays my recommendation; at least name the choice as a decision. (6) **"Right after the assessment context" in both resolvers** means an exam preset that grants a calculator still gives one to a grade 6 or 7 student. Say whether that is intended. **New, from this re-cut: the note's home has readers.** `studentSupportEvents` is the teacher's support log. It is loaded into the teacher's app (`App.jsx` 545, passed to `TeacherHome.jsx`), read for attendance (`attendanceDay.mjs`, `teamsAttendance.mjs`, `mathPathFunctions.js:1719`), for integrity holds (`integrityReviewHolds.mjs`, `integrityOverridePrivacy.mjs`), and by section recovery (`gradingFunctions.js:1251`). Its rules give reads to `authorizedTeacher()`, so the note must carry `authorizedTeacherEmails`. A new automatic kind, up to one per student per item per day, must be ignored by the hold and attendance readers and shown sensibly (or not at all) in the teacher's log; name each reader. Small: the inventory line is 182, not 185. **Not checked:** no build, the existing rushes' generators | **TAKE WITH CHANGES** (to the document; not confirmed). (1) Say where each new rush's private plan is kept, with its district. (2) Name the decision on which class's course applies, and read "no course" from `source`. (3) Say whether an exam preset's calculator overrides the rule. (4) For `calculatorRuleNote` in `studentSupportEvents`: name every existing reader, say each ignores or shows the new kind, and that the note carries `authorizedTeacherEmails` |
| Re-cut read, page 3: calculator technique trainings, against audit two's row and mine (`7e4beebd`) | `docs/plans/2026-12-17-staar-calculator-technique-trainings.md` at `85c00191` | **Audit two's seven points: all made.** The item is a registry tool (`calculatorTechnique`) whose record rides in the tool response; that limit is real (`TOOL_RESPONSE_LIMITS`, 24,000 characters, `toolResponseContract.mjs:38`; `normalizeToolResponse` 185), so no envelope module changes. Every grading path is named: ingestion, the checkpoint finalizers, section recovery, `overrideStudentResponseGrade`, recovery with a new sixth draft kind in slice 2 (and "not recovered" until then), `inspectStudentResponse`, `loadMyReviewWork`. These reach the tool graders' registry, so the finalizers are rightly included here. The #705 reversal is decision D7, with `calculatorPolicy.js` 184–262 named. G8's adapter is named. The switch has a server side. **Mine: (1), (2) and (5) made; four not.** (3) **STAAR item mode still says "STAAR review, tests"** (the modes table, line 78), while section 7 now says technique items are not offered on secure exams. Say which: the STAAR item mode on secure tests keeps no record (and is not graded by stages), or it is not offered there. (4) **The teacher's class view per technique** (section 5, picture 2) still has no read named. (6) The record is still "observed" (summary item 2). It is reported by the browser, and the server can only check it is consistent; a scripted record passes. Say so; the forged-record test in slice 1 catches only an inconsistent one. (7) **No keyboard route:** a "tap the crossing" stage with no accepted alternative for a student who traces or reads the table measures pointer use. Make trace or table an accepted alternative for every tap stage, not a per-technique choice. (8) `owner-decisions.md` "line 471" is still about 473 (small). **Not checked:** no build | **TAKE WITH CHANGES** (to the document; not confirmed). (1) Reconcile the STAAR item mode with "not offered on secure exams". (2) Name how the class view per technique is read. (3) Say the server checks the record for consistency, not that it was done. (4) Trace or table as an accepted alternative for every tap stage |
| Re-cut read, page 2: the solver on any question, against audit two's row (`02a8afa5`, notes at `f1ebaec0`) and mine (`629104b7`) | `docs/plans/2026-12-17-solver-on-any-question.md` at `85c00191` on `claude/lane-learning-designs` | **Audit two's five points: all made.** Secure work is out of the first build, and what it would need is named (`excludedAsSecureWork` at `submissionIngestion.mjs:164`, `saveSecureExamDraft` 844, `submitSecureExamResponse` 933, `submitTestCycleCorrectionResponse` 2993). The recovery readers are named (`getStudentPersistenceRecoveryReport`, `resolveStudentPersistenceHold`, `syncGradeToClassroom`). The first-load table is exact: only `submissionEnvelope.mjs` changes, folded out by the switch. The switch module is read by both sides. The setting is one value per assignment. D7–D11 are added. **Mine: three of six not made.** (1) **The computation guard is unchanged** (2.3 still says "the same tag the calculator guard reads … keeps it off 6.3D, 6.3E and 7.3A"). The page 4 re-cut now re-tags those 17 items `calculatorPolicy: "none"`, which is the calculator's guard, not a computation tag, so 2.3 should read `calculatorPolicy: "none"` (or `ownSolver: false`) explicitly. (2) **The server's "refuse where the tool is not allowed" still has no resolver named.** No server code reads `toolPolicy` today, so section 6 must name one (over the assignment's `toolPolicy.ownSolver`, the item field and the activity role) or say the teacher's off is browser-only. (3) **Recovery, still partly wrong.** "Attach it to an attempt recovered from the answer box's own draft" never happens for number answers: they have no recoverable suffix (`RESPONSE_SUFFIX_TYPES`). And with `:own` *after* the tool suffix, `questionIndexFromDraftKey` (third part from the end) reads the variant, not the index. Items 5–7 are no-ops today, since an unknown suffix is already `not-a-response-draft` and never counted; keep them as tests, not changes. **New, from this re-cut: the checkpoint finalizers do not reach ingestion.** Section 6 places `finalizeStudentResponseCheckpoints` and `sweepStudentResponseCheckpoints` "through ingestion … reached through `ingestOneSubmission`". They are not: `finalizeOneResponseCheckpoint` (`gradingFunctions.js:178`) takes only `excludedAsSecureWork` from ingestion and grades through `buildCheckpointFinalization` in `functions/shared/responseCheckpointFinalizer.mjs`, from a checkpoint the browser writes itself (`studentResponseCheckpoints`, the browser writes it under its own rules). For `ownSolverWork` to survive a bell submit, the checkpoint schema (`responseCheckpointSchema.mjs`, which audit two found on the first load) and that finalizer must carry it; otherwise say a bell-submitted item keeps no panel work. **Not checked:** no build (design only) | **TAKE WITH CHANGES** (to the document; not confirmed). (1) 2.3: name the marker that keeps the panel off fluency items (the re-tagged `calculatorPolicy: "none"`, or `ownSolver: false`). (2) Name the server's resolver for `toolPolicy.ownSolver`, or say off is browser-only. (3) Fix the key form (`:own` in place of the tool suffix), qualify the attach for number answers, and call items 5–7 tests. (4) Move the checkpoint finalizers out of "through ingestion": name `responseCheckpointFinalizer.mjs` and the checkpoint schema (and its first-load cost), or say the bell keeps no panel work |
| Design read: the platform AI proposal (import from a lesson, Help, the student helper, suggestions, usage by district), design only | `docs/plans/2026-12-17-platform-ai-proposal.md` at `79194769` on `claude/lane-platform-ai-design` (base: the spine at `3570fab0`) | **Read against the spine `a7558edd`** (the AI files are the same on `main` `bf0c797f`). **Finding 1 (browser-built request): CONFIRMED, and wider than stated.** `authorAssignmentWithAI` and `repairAssignmentQuestionWithAI` (`authoringFunctions.js` 324, 339) pass `String(request.data?.prompt)` to `runAssignmentAiRequest` (248), which sends it to the provider after `requireTeacher` and `requireDistrictFeature("aiAssist")`; the only limit on the text is `MAX_PROMPT_CHARS = 240000` (`functions/lib/assignmentAi.js` 8, checked at 29), with up to 30,000 output tokens (line 9). The output schema is `strict: false` with every section typed only `object` (lines 40–60, 149), so it does not confine what comes back. The limits are `ASSIGNMENT_AI_DAILY_LIMIT = 50` and 12 seconds apart (`authoringFunctions.js` 102–103), on one counter per teacher, `assignmentAiUsage/{teacherUid}`, **shared by all three AI callables**: the third, `authorHonorsAssignmentWithGemini` (`functions/entry.js` 187), also takes the browser's text, checking only that it *starts with* `# MathMaster Honors-depth repair` (213). So it is 50 a day across the three, not 50 of each, and the header check is no barrier. **Finding 2 (email in the audit): CONFIRMED.** `teacherEmail: callerEmail(request)` is written to `assignmentAiAudit` on success (284) and failure (308), and by the Honors callable (256, 317). Both collections are `'district'` in the tenancy inventory (60–61). F2 item 18 is moot: `assignmentAiSelfTest` (1757) is root-only and writes no record at all. **Finding 3 (the two catalogues differ): REFUTED.** `src/platform/contract/questionTypeCatalog.js` and `functions/shared/questionTypeCatalog.mjs` are 735 lines each and identical apart from their import lines (the same holds for `analysisRequestCatalog` and `questionRecipes`). `tests/platform/questionTypeCatalogParity.test.mjs` holds exactly that, and says why the copy exists: `functions/` deploys as its own package and cannot import `src/`. The server copy already validates Teacher Question Repair candidates. So it is not a blocker for the import. "Retire the duplicate" (A5) is a packaging change (the browser importing from `functions/shared`, as it already does for `answerUtils.mjs`), not a fix. **Other claims, right:** the four existing AI callables are exactly the ones named (no other server code calls a provider); `aiTutor` exists in `questionRuntimePolicy.mjs` (true in practice and review, false in secure test, corrections and secure retest) and nothing else reads it; an unknown mode is a secure test (214–218); decision 46 and the data-flows section 3 exist. Small: the stamp helper is `stampDistrict` in `districtTenancy.mjs`, and writers use `districtStampFor()` from `functions/lib/districtStamp.js`, not `stamp(place, record)` there. **Version 1 sends no student text: true of the helper, not of the proposal.** The v1 helper as designed calls no provider (approved hints, a glossary, the engine). But B gives **students** typed Help ("where are my grades") through `askPlatformHelp`, which asks the model, and D stores students' *Suggest* text and has `summariseSuggestions` give it to the larger model weekly. Both send student-typed text to the provider in a district with no signed agreement. Either students' Help answers from the help pages by search only (no model) and student suggestions are counted but not given to the model, or both sit behind `recordStudentAiAgreement` like versions 2 and 3. **"Check my step" in v1** exists only where there is a previous line, which today means Step Algebra. On an ordinary typed question there is no step to check; the page should say where v1 offers it, or that it needs the input page 2 designs. **Where the teacher's approval of a hint is enforced** is not named: if unapproved drafted hints ride with the question and the browser hides them, a student can read them. Unapproved hints must be removed on the server before delivery. **The function list (15 new, 3 changed, 1 retired) is incomplete.** (a) Student records: `helperConversations` (90 days) is a student's record; `permanentlyDeleteStudent` deletes through the lists in `functions/lib/admin.js` (`STUDENT_QUERY_COLLECTIONS`), `combineStudentAccounts` through `studentAccountMerge.mjs`, and class moves through `reauthorizeStudentRecords` (`accountsFunctions.js:121`, from `saveClass`, `setStudentClass`, `combineStudentAccounts`), which decides which teacher reads them. None is named, nor `PREPRODUCTION_RESET_COLLECTIONS`. (b) **Per-student limits** (30 a day, 10 per question) need a counter per student, but the ledger line carries "nothing" for students. A new student-keyed collection is needed, with its district and its place in the deletion lists. (c) **The platform kill switch** is "a setting": no function writes it. (d) **The upload.** The repository has no `storage.rules` and `firebase.json` has no storage target. The only Storage writer is server-side (`storeLessonNotesPdf`, `classroomFunctions.js` 1132/1166, keyed by teacher, not district). "Returns an upload place in the district's storage path" needs either Storage rules, a new deploy target and their tests, or a signed upload URL. Either is a security surface the page does not name; and a callable's payload limit rules out sending a 40-slide deck through the function. (e) **District switches and the level.** How `aiLessonImport`, `aiHelp` and `aiStudentHelper`'s level get into a district record, and where "no level above 1 without the agreement" is checked, are not named. I found no callable that writes district features, so it is likely the record tooling; say so. (f) The **distress flag** is "immediate", but the only teacher surface named is the weekly view and the class log. Name how the teacher is told (and when no teacher is signed in). **Metering by district:** sound in shape (district from the caller, never the browser; the switch, then the budget, then the call; a ledger line per request; no per-student cost view). But "nothing is spent past the budget" needs a **reservation** before the call (an upper bound from the maximum reply length, settled after), as `reserveAssignmentAiUsage` does for counts today. A check-then-send lets parallel requests overshoot. **Cost arithmetic: the sums are right** for the stated prices. A draft is about $0.15 before edits (9,000 tokens read at $3 per million, 6,000 cached at $0.30, 8,000 written at $15); $0.40 with a repair round in three and six edits is plausible. Help is $0.005, so about $0.07 rounded up to $0.10. The district's figures ($330, $300, $600) follow. **The assumptions understate the full version:** "15,000 tokens read" is a text-only 10-page file. The full version reads up to 40 slides with a picture of each, which alone is tens of thousands of tokens per file. 40 student messages a month is low against the 30-a-day cap (up to about $1.50 per v2 student at the cap). Each v2 message runs three model calls (reply, the input classifier and the reply safety check), so $0.0025 is optimistic. The evaluation runs (100 files, 300 messages, on every change) are not counted. None of this changes the order of magnitude; the page should give the full-version case as well as the first slice. **District from the first write:** stated for every new collection; F1 leans on "stamping is on by then". It should also refuse where the district is not known, as the goals page and the restroom pass (F1) do. **First load:** the plan (on-demand screens, gates in `districtLaterScreens.js`) is right; nothing to measure yet. **Owner decisions:** F7's twelve are the owner's. Missing: whether **students may type to Help** and whether **student suggestions go to the model** (both above); whether **district administrators may read students' helper conversations** (C2 layer 8 says yes; that is a privacy choice, not a default); and the retention of the **ledger** itself (it holds account ids). **For students and teachers:** version 1 first is the right call, and moving the AI to authoring time is the best idea here. The import's "never dropped silently, the slide beside each question" is strong. One improvement: in v1, let a teacher see which hints students opened per question; that is the cheapest signal of where an item is unclear, and it needs no AI. **Not checked:** the provider's terms, decision 46's choice, the HTML mockups, any build | **TAKE WITH CHANGES** (to the document). (1) Finding 1: say it covers all three AI callables, that the 50 a day is one counter across them, and that the Honors callable's header check is no barrier. (2) Finding 3: replace "two copies that differ" with "two copies kept identical by `questionTypeCatalogParity.test.mjs`, because `functions/` cannot import `src/`"; take it off the list of things to fix first. Item 18: the self-test writes nothing today. (3) Keep student-typed text from the provider without a signed agreement: student Help answers by search only (or sits behind the agreement), and student suggestions are counted, not summarised by the model. Then "version 1 sends no student text" is true of the whole proposal. (4) Name the student-record paths for `helperConversations` and a per-student usage counter: deletion lists, combining, class moves, preproduction reset. (5) Name the upload mechanism (Storage rules and a deploy target, or signed URLs) and its tests. (6) Name the kill switch's writer, where the district level and its agreement check are written, and how a distress flag reaches a teacher. (7) Budgets: reserve before the call, settle after. (8) Enforce hint approval on the server before delivery; say where v1's "Check my step" is offered. (9) Costs: add the full-version case (40 slides with pictures, v2 at its daily cap, three calls per message, evaluation runs). (10) Add the missing decisions: student Help typing, student suggestions to the model, district administrators reading conversations, ledger retention |
| Design read: student goal setting and tracking, learning designs page 5, design only | `docs/plans/2026-12-17-student-goal-setting.md` at `c9b0fb2a` on `claude/lane-learning-designs` | **Read against the spine `a7558edd`.** **Right:** `deriveCompletionsFromEvidence` (`weeklyPathGoal.js:378`); the 0.8 / 0.2 weights (`weeklyPathGrade.mjs` 127–133); Mastered at 85 and four events (`masteryRule.mjs` 31–32); `setMyCcmrPlan` (`mathPathFunctions.js:1466`) with `districtStampFor`, a transaction and `stamp(ref, record, { stored: existing })`; `studentCcmrPlans: 'district'` in `tenancyInventory.mjs` (line 172); `permanentlyDeleteStudent` (`accountsFunctions.js:3072`) and `combineStudentAccounts` (3757) exist. **Small:** `weeklyPathStreak` is defined at `weeklyPathHistory.mjs:164` (226 is a call). **The list of changed functions is incomplete.** (a) **Class moves.** A goal carries `classId` and "the class decides the teacher who sees it". `reauthorizeStudentRecords` (`accountsFunctions.js:121`) is what re-points a student's own records when the class or its teacher changes; it is called by `saveClass` (1188), `setStudentClass` (2017) and `combineStudentAccounts` (3741). The page does not say what a class move does to an active goal (move it, end it as `switched`, or leave it with the old teacher), and names none of these. (b) **Deletion is by list, and the goals need the right list.** `permanentlyDeleteStudent` deletes through `functions/lib/admin.js`: `STUDENT_DIRECT_COLLECTIONS` (documents keyed by the student id) and `STUDENT_QUERY_COLLECTIONS` (queried by `studentId`). `studentGoals/{goalId}` and `studentGoalCheckIns/{goalId}__{weekKey}` are not keyed by the student, so they belong in the query list. `PREPRODUCTION_RESET_COLLECTIONS` (used by `resetPreproductionTestData`, 2352) should gain them too. (c) **Combining accounts.** The page says `combineStudentAccounts` moves goals to the kept account. The pattern it copies does the opposite: `studentAccountMerge.mjs` `COLLECTIONS_THAT_STAY` keeps the CCMR plan and the whole mastery profile with the retired ID (lines 190–200), and the goals' progress is read from that mastery. Moving is defensible, but the page should say why it differs, and that a moved goal's `start` came from the retired account's mastery. (d) **District deletion.** "A district's deletion covers them by their `district` field": no district purge function exists today (I found none). Say "when district deletion exists", or name it. (e) **Export:** I found no student data export function, so nothing to add; the page could say so. **District from the first write:** yes for both records (stamp in the writer's transaction, known-district refusal, the restroom pass's F1 condition). The status written by `listMyGoals` / `listClassGoals` after `endsAt` is an update of a stamped record (with `stored`), which is right. **A real weakness: status set only when someone looks.** With no nightly job, a goal nobody opens after its end stays `active` forever. `getGoalDistrictCounts` (D5) would then undercount met goals and overcount active ones, and the teacher's "stalled" flag ages wrongly. Either compute the status from `endsAt` at every read (counts included) and never trust the stored one, or settle it in the count function too. **Suggest then set.** `setMyGoal` refuses a standard not among the suggestions "computed on the server at that moment"; an answer landing between the two calls can change the middle band and refuse a fair pick. Keep the suggestions for a few minutes (a short-lived record or a signed token) instead. **Rules:** the catch-all at `firestore.rules:2765` already denies; the two blocks are documentation plus rules tests, fine. **First load:** the design follows the restroom pass's later-starter pattern; plausible; not measured. **Owner decisions:** D1–D8 are the owner's. Missing: **retention** (how long a minor's goals, own words and look-backs are kept: the page says "with the student's other records", which today is until deletion); **what a class move does to an active goal**; whether a teacher may **see the student's own words** in the plan (140 characters of free text from a minor, shown to a teacher and printed on an appraisal page: the printable page should leave them out by default). **For students and teachers:** Model A is the right pick and the weaknesses are honestly stated. Two improvements: let the student choose "a skill I keep missing on assignments" from items they got wrong (not only the middle band), since that is what students recognise; and give the teacher one tap to suggest a goal to a student, which keeps the "almost nothing extra" test while letting the teacher steer. **Not checked:** T-TESS wording (D7), the student view and teacher view plans' places, no build | **TAKE WITH CHANGES** (to the document). (1) Name `reauthorizeStudentRecords` and its callers (`saveClass`, `setStudentClass`, `combineStudentAccounts`), and say what a class move does to an active goal. (2) Put both collections in `STUDENT_QUERY_COLLECTIONS` (they are not keyed by the student) and in the preproduction reset list. (3) Say why combining moves goals when the CCMR plan and mastery stay, or keep them with the retired ID. (4) District deletion: no such function today; reword. (5) Compute a goal's status from `endsAt` on every read, counts included, or the counts drift. (6) Keep the server's suggestions briefly so a fair pick is not refused. (7) Add the missing decisions: retention, class moves, and the student's own words on the printable page |
| Design read: grades 6 to 8 against the TEKS, the grade 6 and 7 calculator rule, and fluency rushes, learning designs page 4, design only | `docs/plans/2026-12-17-grades-6-8-teks-tools-and-fluency.md` at `c9b0fb2a` on `claude/lane-learning-designs` | **Read against the spine `a7558edd`.** **Right, and checked by count:** the five courses (`classModel.mjs` 28–34); the banks hold 237, 212 and 227 items, and **every one of the 676 says `calculatorPolicy: "inherit"`**, so today grade 6 and 7 students get the basic default (`defaultForQuestion`, line 133); against `texasMiddleSchoolStandards.mjs` (161 entries, 140 less the 21 process standards), exactly the twelve content standards named have no item; `resolveCalculatorPolicy` at 246 with no rule by course; `challengeCourseId` at 150 turns every course but `algebra2` into `algebra1`; the teacher's class list keeps only Algebra I and II (`LiveChallengeTeacher.jsx` 105, 347); the student screen passes `graphingCalculatorAllowed={false}` (182–186) and keeps the keypad; `createLiveChallenge` 838 (course read at 866), `createChallengeDryRun` 1322, `submitGraphFeatureRushAttempts` 4499, the round timer's `timeMultiplier` near 4063; Live Challenge draws from `pathQuestionBank`, so Standard mode could reach the grade banks. **Wrong: the computation guard in slice 1.** Slice 1's test "a grade 7 fluency item with a basic accommodation gets none, and with `calculator-override-computation` gets basic" rests on "the existing construct guard". That guard reads `assessedConstruct === 'computation'` (`supportProfileResolver.js` 105–117), and every one of the 676 items holds its TEKS code there (`"7.3A"`). So a basic accommodation *would* give a calculator on 6.3D, 6.3E and 7.3A, and the test as written fails. The page needs a named way to mark the fluency items (a list of standards, or a field set by the generators), and the same applies to page 2. **Incomplete: the server check.** The note for "calculator opened where the rule says none" is placed only in `ingestStudentSubmissions` (and recovery through it). But the grade 6 to 8 content is **My Math Path only** (section 1's own finding), and Path answers go through `submitPathResponse` (`mathPathFunctions.js:3003`), not ingestion; Live Challenge through `submitLiveChallengeResponse` (4011); practice tests through the secure callables. As designed, the check never sees the surface these students actually use. Name `submitPathResponse` (and the others, or say they are left out and why). The server must also know the student's course and accommodations at that point; `resolveStudentCourseContext` and the support profile reads should be named. **Incomplete: the rushes opened to new grades.** "Inequality Rush opened to grades 6 and 7 with one- and two-step inequalities", "Solver Race … one-step, two-step and both-sides families" and "Graph the Line opened to grade 8" each need new or re-chosen item families on the server; `previewInequalityRush` (4626), `getLineGraphRound` / `submitLineGraphAttempts` / `previewLineGraph` (4772–4932) and the Standard/Solver judging in `submitLiveChallengeResponse` are not named as changed. I did not check whether each gates on course today. Note too that Inequality and Systems Rush have only a preview function (no round or submit of their own), so "the pattern each existing rush has (round, submit, preview)" is true of two of four. **Six new functions:** plausible on the Graph Feature and Line Graph pattern; each wrapped in `withCallerDistrict`; results go to the existing `liveChallengeMatchResults`, which carry the district. Where the round's private plan is kept is not said; if it is a new document, it needs its district at its first write. **Course source.** `resolveStudentCourseContext` reads only the student's own `classId`, and with no class and no profile returns `algebra1` with `source: 'unassigned'`, not "unknown", so D2's "flag no course" must read `source`. Since `classIdsOfStudent` (`rosterMembership.mjs:22`) is the seam for students in more than one class, the rule is better keyed to **the class the work is given for** (the assignment's class, the room's class), and to the student's own class only where there is none (Path). Otherwise an accelerated grade 7 student placed in an Algebra I section for one period, once that is possible, is wrong in one of the two. **Order against the assessment context.** The rule sits "right after the assessment context", so an exam preset that grants a calculator (an SAT practice test) still gives one to a grade 6 or 7 student. That may be intended; it should be said. **First load:** plausible; not measured. **District:** no new collection named. **Decisions:** D1–D7 are the owner's. Missing: whether the rule follows the student's class or the class the work is for; whether exam presets override it; and how fluency items are marked as computation. **For students and teachers:** the standard-by-standard table is useful and honest. The R4 Fluency Sprint scored by count rewards the already-fast; a personal-best score (improvement against oneself) serves the students the sprint is for, and D5 should offer it as the default, not an add-on. T19 "short written response, teacher-scored" for nine standards is a lot of teacher marking; say so in D7. **Not checked:** the twenty tools' feasibility, the TEKS wording (D6), course gating inside the existing rushes, no build | **TAKE WITH CHANGES** (to the document). (1) Replace "the existing construct guard" with a named way to mark 6.3D, 6.3E, 7.3A (and 8.2C if wanted) as computation, since `assessedConstruct` holds TEKS codes; fix slice 1's test to it. (2) Put the server's calculator note where the content runs: name `submitPathResponse`, and say whether `submitLiveChallengeResponse` and the secure callables carry it; name how each reads the student's course and accommodations. (3) Name the changed functions for opening Inequality Rush, Solver Race and Graph the Line to new grades, or move that to a later page. (4) Say where the new rushes keep each student's private plan, and that it carries its district from its first write. (5) Key the rule to the class the work is given for, with the student's class as the fallback; read "no course" from `source`. (6) Say whether an exam preset's calculator overrides the course rule. (7) Add the three missing decisions above |
| Design read: STAAR calculator technique trainings, learning designs page 3, design only | `docs/plans/2026-12-17-staar-calculator-technique-trainings.md` at `c9b0fb2a` on `claude/lane-learning-designs` | **Read against the spine `a7558edd`.** **Right:** every file named in section 1 exists (the graphing panel and its five model files, `CalculatorPanel.jsx`, `graphingLineMemory.js` in session storage, `regressionCalculator.mjs` with four equal stages, `processFactsEngine.mjs`, `processModePreflight.js`, `technology.operations` in `matrixLabModel.mjs`, `StaarShell.jsx`'s "Choose a Calculator", the Algebra I reference sheet, the capability manifest, the lazy `AssignmentGraphingCalculator.jsx`); the key sets at `calculatorPolicy.js` 17–29; the desmos plan's technique table (114–125) and its decision 12 (line 40); the STAAR plan's section 5 decision 2; the authoring action list at `authoringIntentV5Core.js` 2587–2600; the three function lines (1054, 3506/3661, 1595). **Small:** the two gray-point guards are at `calculatorPolicy.js` 180–262, not 136–200; the owner's request is at `owner-decisions.md` about 473, not 471. **Wrong: draft recovery.** Section 7.2 says a technique item recovered from a draft is graded the same way, and asks for the record to be kept in the workspace draft. `assessWorkspaceDraftEntry` turns only drafts whose suffix is `literal`, `ordered-pair`, `system`, `multi-answer` or `table` into a response (`RESPONSE_SUFFIX_TYPES`); a calculator or tool workspace is `not-a-response-draft`, and a plain number answer has no recoverable suffix. So no technique item is ever recovered today, and the page's "earns only the answer stage" never arises. Either name the change that would make it recoverable or say it is not recovered. **Missed: the deadline path.** Show mode runs on DOL and quiz. Work there is also turned into attempts at the deadline from `studentResponseCheckpoints` by `finalizeStudentResponseCheckpoints` (`gradingFunctions.js:411`), `expediteCheckpointsOnSectionClose` (508) and `sweepStudentResponseCheckpoints` (3023), through `responseCheckpointFinalizer.mjs`, which calls `gradeServerResponse` itself (line 300), not `ingestOneSubmission`. If the record is not in the checkpoint, a technique item auto-submitted at the bell is graded on the answer alone. These three must be named as changed, or the page must say that is the rule. **Missed: secure graders.** The STAAR item mode is offered on "tests"; secure work is drafted and graded through `saveSecureExamDraft` / `submitSecureExamResponse` (`testCycleFunctions.js` 844, 933) and the Test Cycle and Path graders in `functions/lib/secureItems.js` (`gradeItem`, `gradeIssuedItem`), which this list does not name. Since the record is only evidence there, they need a change only if the record is to be kept; the page should say which. **Missed: the teacher's class view.** "A class view per technique: which stage the class falls down on" (section 5, picture 2) needs a read across students' attempts; no function or existing report is named for it. **Not named as an owner decision: opening crossings on assessment work.** `solutionHintsAllowedFor` is false on every DOL, quiz and test by a deliberate rule (PR #705: on a system item the crossing *is* the answer). Section 2.4 opens crossings for a technique item in Show mode, which runs on DOL and quiz. That may well be right (the routine is what is measured), but it reverses a recorded safety rule and is the owner's to decide; D2 covers STAAR items only. **What the server really verifies.** The lines, window and tapped point are reported by the browser. The server can recompute that the reported tap lies on the reported lines and that the lines match the item; it cannot know the student did it. A scripted record passes every stage. That is the regression tool's limit too; the page should say "consistent with the routine", not "observed". **District:** the record lives in the attempt, which carries its district; no new collection. **First load:** plausible (the calculators are lazy; the checklist a new chunk). Not measured. **Decisions:** D1–D6 are the owner's. Missing: the crossing rule above; and whether a keyboard or screen-reader student, who traces or uses the table rather than tapping, passes the "crossing read" stage (an accepted alternative should be the rule, not a per-technique option, or the item measures pointer use). **For students and teachers:** G9 (test the answer choices) is the best idea here and should be slice 1 with G1, not later: it is short, works on any multiple-choice STAAR item, and needs no new graded item type if run in the STAAR item mode as evidence. The ten G1 items as a family is good. **Not checked:** Section Recovery's grading path (`advanceSectionRecovery`), student export, no build, TEKS codes (D6) | **TAKE WITH CHANGES** (to the document). (1) Section 7: correct draft recovery (no tool or number-answer draft is recovered today); name the change or say it is not recovered. (2) Name the deadline finalizers (`finalizeStudentResponseCheckpoints`, `expediteCheckpointsOnSectionClose`, `sweepStudentResponseCheckpoints`, through `responseCheckpointFinalizer.mjs`) as changed for Show mode on DOL and quiz, or state the rule that a bell-submitted technique item is graded on the answer only. (3) Say whether the STAAR item mode keeps the record on secure tests and, if so, name the secure draft and grading callables. (4) Name how the teacher's class view per technique is read. (5) Add the owner decision on opening crossings on DOL and quiz for technique items (a reversal of the #705 rule). (6) Say the server checks the record for consistency, not that it was done. (7) Make a keyboard route (trace or table) an accepted alternative for every "tap" stage. (8) Fix the two line references |
| Design read: the solver on any question ("Solve it my way"), learning designs page 2, design only | `docs/plans/2026-12-17-solver-on-any-question.md` at `c9b0fb2a` on `claude/lane-learning-designs` (base: the spine at `3570fab0`) | **Read against the spine `a7558edd`** (the server files named are the same on `main`). **Right:** `resolveAlgebraWorkspaceRoute` (lines 200–247), `usesLiteralWorkspace` (line 16), the Scratchpad button in `QuestionEngine.jsx` near 3146, `toolPolicy: { calculator, keyboard }` (`assignmentSchemaV5.js` 221–225), the calculator setter in `LessonPreflightModal.jsx` 1040–1043, `stripAssistanceForMode` (`questionRuntimePolicy.mjs:287`), the exam tool and integrity modules, `ingestStudentSubmissions` at `gradingFunctions.js:1054`, `inspectStudentResponse` at 1595, `applyWorkspaceDraftRecovery` at 3506 calling `ingestOneSubmission` at 3661, `draftWrittenBySurface`, `MAX_WORKSPACE_DRAFT_ENTRIES = 120`, `savedWorkSteps` (233), `normalizeStepWork`, `calculatorUsed` in `attemptPolicy.mjs`, the vite fold at 47–50, and `QuestionEngine` is a lazy screen. **Wrong: the computation guard.** The page says an item "tagged as computation construct (the same tag the calculator guard reads)" never offers the panel, and that this keeps it off 6.3D, 6.3E and 7.3A. The calculator has two guards, not one tag: `toolSupportMatrix.js` 125–127 marks a calculator unsafe by **tool id** (`COMPUTATION_TOOLS`, five Rich Tools, none a typed-answer item), and `supportProfileResolver.js` 105–117 reads `questionSpec.assessedConstruct === 'computation'`. In the content `assessedConstruct` holds TEKS codes (`"A.3B"`, `"A2.6L"` …): no seed item says `computation`. So as written the guard matches no typed-answer item, and the fluency standards are not kept out. **Wrong: the server cannot refuse by the teacher's setting today.** No server file reads `toolPolicy` (the only hit is a schema line in `functions/lib/assignmentAi.js:52`): the calculator setting is enforced in the browser only. "`ingestStudentSubmissions` refuses `ownSolverWork` where the tool is not allowed" needs a new server resolver of the assignment's `toolPolicy`, the item field and the activity role; it must be named, and the page should say the teacher's off is otherwise a browser-only control, as the calculator's is. **Draft recovery: right in effect, but for a different reason.** `assessWorkspaceDraftEntry` already returns `not-a-response-draft` for any key whose last part is not `literal`, `ordered-pair`, `system`, `multi-answer` or `table` (`RESPONSE_SUFFIX_TYPES`), before the type check, so an `:own` draft is already skipped; no new kind is needed for that. Two consequences: the key must keep the question index third from the end (`questionIndexFromDraftKey`), so `:own` must replace the tool suffix, not follow it; and a plain number answer (slice 1's target) has no recoverable suffix today, so "attach it to an attempt recovered from the answer box's draft" never happens for those items. **Missed paths (secure).** `studentWorkspaceDrafts` rules require `secure == false` (`firestore.rules` 2243, 2252), so in any secure mode the panel's work cannot go to that collection. Secure items carry their tool drafts through `saveSecureExamDraft` (`testCycleFunctions.js:844`, keeping the key's whole family via `belongsToSecureItemDraft` in `functions/lib/secureItems.js` 191–208) and submit through `submitSecureExamResponse` (933) and the Test Cycle and Path secure graders, not `ingestStudentSubmissions`. D4 recommends allowing it on teacher-made quizzes and tests; the page must say which path those run on and, if secure, name these callables as changed (or say the work stays on the device only, and is not sent). **Other readers of drafts** not named: `getStudentPersistenceRecoveryReport` (3405) reads the same documents; account combining (`studentAccountMerge.mjs:204`) lists drafts as left with the retired ID. Neither breaks, but "Nobody else sees it" (section 7) should account for the recovery report. Deletion: drafts and attempts are already covered by the student delete paths I read (`accountsFunctions.js` around 99 and 2950); export I did not trace. **District:** no new collection; the attempt and draft already carry it. True. **First load:** plausible (the engine is lazy; the panel would be its own chunk). Not measured. **Decisions:** D1–D6 are the owner's. Missing: whether a student may use the panel on an item whose standard *is* solving an equation (the page leaves that to authors' `ownSolver: false` and a warning, but with no construct tag that is a policy choice about the whole Algebra 1 bank), and whether the teacher's off must be server-enforced. **For students and teachers:** the panel never says whether the setup fits the question, which is right for assessment but weak for practice; a better idea for classwork is a teacher-visible "set up a different equation from the model one" flag in item analysis rather than any verdict to the student. "Put 14 in my answer" should carry units or the solved letter's meaning, or students will paste the wrong quantity (the solved m is months, the question asks dollars). **Not checked:** student data export, the Test Cycle path for teacher-made quizzes, no build | **TAKE WITH CHANGES** (to the document). (1) Replace the computation guard: name the standards (or a new item field) that keep the panel off, since `assessedConstruct` holds TEKS codes and the tool-id guard does not reach typed answers. (2) Name the server resolver of `toolPolicy.ownSolver` that `ingestStudentSubmissions` would need, or say the teacher's off is browser-only, as the calculator's is today. (3) Section 3: recovery already skips the draft by its suffix; fix the key form (`:own` in place of the tool suffix) and drop or qualify the "attach to a recovered attempt" claim for number answers. (4) Secure modes: say where the work goes when `secure` is true (not `studentWorkspaceDrafts`), and either name `saveSecureExamDraft`, `submitSecureExamResponse` and the Test Cycle path as changed, or keep the panel's work on the device only there. (5) Add the missing decision on items whose standard is solving an equation, and on server enforcement. (6) Section 7: mention the persistence recovery report |
