# Status: the Chromebook-day review lane

As of 2026-12-30 03:44 UTC. Findings: `../review-student-chromebook-day.md` (29). Patches are files under `slice-patches/`,
applied nowhere. Audit three: own numbers `8e74bf19423f` **TAKE**; the late-answer slices **CONFIRMED** as cut on `480698680928` (`on-0d0883f2/` differs by ledger rows and one note paragraph).

## On main `7ee7fe4b1ead` (tree `fdfa6f175641`), 30 December 2026

Row 47, `slice-patches/on-37c44e45/`, sha256 `f4f4d0c823c2`: applies unchanged, end tree **`1c41b79bb4f9`**. Ledger exit 0 in one step from `main`. Near tests 2,710 of 2,710 (251 files). Its browser script was not run again: it loads none of the files that moved.

## On main `98d633ee78cd` (tree `7df50e3edc6e`), 30 December 2026

Row 47, `slice-patches/on-37c44e45/`, sha256 `f4f4d0c823c2`: applies unchanged, end tree **`e3d2a901f436`**. Ledger exit 0 in one step from `main`. Near tests 2,710 of 2,710 (251 files), with this `main`'s `node-forge` 1.5.0 installed. Its browser script was not run again: no app file moved.

## On main `9c66336b559e` (tree `1ed10363a8a9`), 29 December 2026

Row 47, `slice-patches/on-37c44e45/`, sha256 `f4f4d0c823c2`: applies unchanged, end tree **`aa316376a9ff`**. Ledger exit 0 in one step from `main`. Near tests 2,710 of 2,710 (251 files). Its browser script was not run again: it loads none of the files that moved.

## On main `5196b9014aee` (tree `36fa9d9b04d9`), 29 December 2026

Row 47, `slice-patches/on-37c44e45/`, sha256 `f4f4d0c823c2`: applies unchanged, end tree **`c72039e2550e`**. Ledger exit 0 in one step from `main`. Near tests 2,710 of 2,710 (251 files). Its browser script was not run again: it loads none of the files that moved.

## On main `f151716d8ab1` (tree `5cfc0c4172da`), 29 December 2026

Row 47, `slice-patches/on-37c44e45/`, sha256 `f4f4d0c823c2`: applies unchanged, end tree **`ca12de754953`**.

| Check | Result |
|---|---|
| Ledger, one step from `main` | exit 0 |
| Near tests, 251 files | 2,710 of 2,710 |
| Its own browser script, shared rig, "the alarm is proved" first | 21 of 21, exit 0 |

## On main `37c44e455586` (tree `d2ba6e58b6b9`), 28 December 2026

Row 47, words cut again, `slice-patches/on-37c44e45/`, sha256 `f4f4d0c823c2`, end tree **`d765bdf01837`**. No running app code differs from the cut below. Audit two: **CONFIRMED, TAKE**. This is the READY cut; it replaces the one below.

| Check of the new cut | Result |
|---|---|
| Whole build, the cut below against this one | the same in all 830 files |
| Ledger, one step from `main` | exit 0 |
| Near tests, 251 files | 2,710 of 2,710 |
| Its own browser script, shared rig, "the alarm is proved" first | 21 of 21 with the patch; red on `main` alone |
| Mutations | 3 of 3 red |

Row 47, `HELD-OWN-NUMBERS-KEEP-THE-ANSWER`, the superseded cut, sha256 `b398cd51a4dc`: applied unchanged, end tree **`988a5217835c`**. The rule kept: a question built again unchanged keeps the answer typed into it.

| Check | Result |
|---|---|
| Ledger, one step from `main` | exit 0 |
| Near tests, 251 files | 2,710 of 2,710 |
| Its own browser script, shared rig, "the alarm is proved" first | 21 of 21 checks, exit 0 |

Not run on this `main`: the whole suite, the browser jobs and first load. They ran on `e621c17f0d0d`, tree `1b57d754512e`: platform suite 24,926 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165; 8 browser jobs, 128 of 128 commands; first load the same content on all three paths.

## On main `e621c17f0d0d` (tree `ed3346ee1ea3`), 28 December 2026

Two files cut again in `slice-patches/on-e621c17f/`, ledger rows only; every line of code, test and note is the same. One file of each serves both `main` and the fourth set (`f80367512598`, rebuilt here). Ledger 0 in one step from `main` each time. No browser job has run here: the lanes lead names the row first.

| Patch | sha256 | Tree on `main` | Tree on the fourth set | Near tests on `main` |
|---|---|---|---|---|
| `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` (row 47) | `b398cd51a4dc` | `1b57d754512e` | `8d857d4b62cb` | 2,710 of 2,710 |
| `BELL-OFFLINE-ANSWER-WORDS`, held for the owner | `3876b517a83b` | `cdd192e7bd73` | `8ad997a7571e` | 30 of 30 |

`BOX-BELOW-OPEN-WORK-VIEW` is listed after row 30, so it waits for that tree.

`main`'s own rule (`UNCHANGED-QUESTION-KEEPS-WORK`, `2bc5daa2c`) and row 47 sit together: a question built again unchanged keeps the answer typed into it.

## On the new main, `7205e19b49f0` (tree `3e2cb4993522`), 26 December 2026

All three files apply unchanged, same sha256; ledger 0 in one step from `main` each time. Trees given for an older `main` below no longer count. No browser job has run on this `main`: the lanes lead names the row first.

| Patch | sha256 | Tree on `main` | Tree on the fourth set (`88e52fb3442d`) | Near tests |
|---|---|---|---|---|
| `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` (row 47) | `f12bf472ee1d` | `3d137ba9c600` | `184672b614c7` | 2,702 of 2,702 on `main` |
| `BOX-BELOW-OPEN-WORK-VIEW` | `86ffcfcf2e43` | | after row 30 (`cda6c86e3b76`): `36ccfae3ccbf`; without row 30: `193d9b7e1c4b` | 372 of 372, after row 30 |
| `BELL-OFFLINE-ANSWER-WORDS`, held for the owner | `1a18cadb26e9` | `bc45fd0f617f` | `b5fc9233c838` | 30 of 30 on `main` |

None of the three adds a callable, a trigger, a server write or a browser list.

## BOX-BELOW-OPEN-WORK-VIEW, 26 December 2026: ready after the fourth set and row 30

`slice-patches/after-fourth-set/BOX-BELOW-OPEN-WORK-VIEW.patch`, sha256 `86ffcfcf2e431c0c540c57e5a1a79d0cc44aab4db662af558c5fbaba718e5821`. Base: the fourth set `a03ea60b50c3` plus row 30 (`3f66a1305426`). Tree after: `056678f60a8b`. Ledger 0 in one step from `main` `f92c3c2183ee`. **Audit three: TAKE.** The first of the walk's three new faults.

- **What it does:** new student view (switch off), laptop: an answer box starts below "Open Work View", not under its corner. One style rule. Audit three measured what else it reaches: boxes under these headings, systems and ordered pairs among them, start 24 pixels lower; nothing else moves, and nothing is newly covered, at 768 and at 600 tall.
- **CI's browser jobs, once, by the shared rig's own runner (`308fa23a5` with its cure, alarm proved first):** 4 of 4 jobs, 88 of 88 commands, no alarm: pass3-student-screens 7 (24 min), pass3-student-screens-2 22 (39 min here; CI stops it at 35), polish-screens 28 (14 min), polish-screens-2 31 (14 min).
- **Near tests:** 372 of 372. The new checks go red without the rule: "nothing starts under Open Work View" in `newStudentViewQuestion.mjs`, and one in `studentQuestionFrame.test.mjs`.
- **First load:** the built site is the same with and without it, every file.
- Not run: the full suite, and CI's other jobs the planner names for a style file (forced colours, Work View certification and others).

**About the walk's rig:** every non-local request was blocked and logged, inside a network with no way out, and the proof ran before each run; but its line went to `/dev/null`, so it was not seen at the time. From this patch on: the shared rig, with the proof read first.

## The walk of the five, 26 December 2026

**Tree `c6c9d6f60185`, ledger 0:** the fourth set (`a03ea60b50c3`, rebuilt from its 82 files on `main` `f92c3c2183ee`), then rows 30, 34, 48, 57 and 47, 24 files. 23 apply as they are; row 47 needed one ledger record joined. No clash in code. New student view, 1366x768 and 390x844, this lane's rig with its block proved before each run, real lessons and the real server functions on emulators, `rig/walkFive.mjs`. No page error, nothing asked for outside.

| Screen | What was done, at both sizes | Result |
|---|---|---|
| An open Warm-Up | Home, open it, a miss, a right answer, on to Classwork | Works; the server holds the answer and two tries |
| The exit ticket | Home, open it, the only try, right | Works; the first Enter goes to Submit and the second submits. The step after it was not walked |
| A Test | Card, start, three answers, review, submit | Works; submitted, no integrity event |
| Live Challenge, two players | Lobby, a round with both wrong, results, final screen. Laptop: round 2 (five parts) was opened, not answered | Works |
| My Math Path | The week, start a session, a miss, a right answer, the next question, back | Works |

**New** (not found on the walk pages searched): the first three rows of the Polish notes below. **Known and still there:** the lobby says "about 60s each" and the round opens at 0:32 (finding 11); "Shortcut: press Enter again" on a phone; the notice "Warm-Up is active" over the first card on a phone; headings on Tests & Exams partly centred (the student screens lane's `WORDS-START-AT-THE-LEFT` waits for the owner); "Go" with its arrow on the line below in a Test's review (the student walk's patch 4). **Gone on this tree:** the second menu, the name bar outside a Test, and Submit below the screen on a phone.

## On main, 26 December 2026

`main` is `f92c3c2183ee` (tree `ad62c9cc72ec`; #1015 to #1017 merged). On it already: `PATH-KEEPS-TYPED-ANSWER`, `WARMUP-CLOSED-WORDS`, `TEST-TIME-WARNING-WORDS`, `RETRY-A-FAILED-TEST-SAVE` with its CI step, `TEST-IN-CLASS-READS-THE-OPENED-CARDS`. Two are left, in `slice-patches/on-1d0c8fcc/`; both apply unchanged, same sha256, ledger 0.

| Patch | sha256 | Tree on `main` | Tree on the fourth set (`25d7b23ae8eb`) | Where it stands |
|---|---|---|---|---|
| `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` (O84, yes) | `f12bf472ee1d` | `ec453f54626c` | `18f005bb1de6` | **READY.** Audit three CONFIRMED on `main` |
| `BELL-OFFLINE-ANSWER-WORDS` (O39) | `1a18cadb26e9` | `14d5fd174132` | `915b0468e329` | Held: one matter with the owner |

- **Own numbers on `main`, one run:** its own browser test, clean; CI's browser commands 69 of 69 (polish-screens 28 in 858 s, polish-screens-2 31 in 879 s, student-runtime-3 9, submit-and-finish 1), nothing reached outside; platform tests naming the question screen or the ledger, 2,795 of 2,795. On the fourth set: that it applies and ledger 0, no test.
- **The bell words:** own test and the ledger test, 21 of 21. No browser job, as it waits.

**The together tree's results** (`8eea5d13fa45`, on the older base): polish-screens 59 of 59 in 21 minutes. The walk at 1366x768 and 390x844: no page error, and no fault put down to the joining. Home, every place in the menu, both assignments' pages, two Classwork and two Practice questions, a miss then a right answer, Hint, calculator and scratchpad. **Not reached:** an open Warm-Up, the exit ticket, a Test, a Live Challenge, and a My Math Path session (this lane's made-up practice left every weekly session "being prepared").

## The together tree, 25 December 2026

By the lanes lead's order: the audited student-side fixes that are not in #1015, on the fourth set (`1b5c06bf98b3`, 82 commits on `1d0c8fcc1c88`). **38 of 43 files join: tree `8eea5d13fa45`, ledger 0 in one step, lint 0.** No patch was changed. Whether the joined app works is not known yet: polish-screens, then the walk (`rig/togetherWalk.mjs`, 1366x768 and 390x844), are running.

| Left out | Where it clashes | With |
|---|---|---|
| Row 167: `BELL-SCHEDULE-PHONE` `bf81076676f3` | product code, `ClassScheduleSettings.jsx` | the new teacher view walk's set 1 (fourth set) |
| Heights: `LIVE-CHALLENGE-LOCK-IN-SIGHT` `c18df4f7d70e` | a test, `liveChallengeChoiceKeyboard.mjs` | student screens 12 |
| Keyboard: patch 1 `e1c5cc10da1c` | a test, `newStudentViewBarText.mjs` | row 167's sixth, the worksheet lane's larger-text patch |
| Keyboard: patch 4 `7f79afa95021` | none of its own; it needs patch 1 | |
| Heights: the CI step `e06c99ea34fd` | a list, `ciAreas.mjs` | Gate Rider (fourth set) |

**Own numbers, first load** against `1d0c8fcc1c88`: every file on the three pages has identical content. Raw gzip totals move by hashed file names only: sign-in +3 bytes, student Home +41, teacher Home +52.

## On the third joined set, 25 December 2026

The base is `1d0c8fcc1c88` (pull request #1015, tree `8ef06aa10ad9`). It already holds five of this lane's patches: `PATH-KEEPS-TYPED-ANSWER`, `WARMUP-CLOSED-WORDS`, `TEST-TIME-WARNING-WORDS`, `RETRY-A-FAILED-TEST-SAVE` with its CI step, and the tests-only `TEST-IN-CLASS-READS-THE-OPENED-CARDS`. Two are left, cut in `slice-patches/on-1d0c8fcc/`; only ledger rows moved. Ledger 0 for each.

| Patch | sha256 | Tree | Where it stands |
|---|---|---|---|
| `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` (O84, yes) | `f12bf472ee1d` | `79e66285db82` | **Every run is in and clean.** Audit three's word on this cut is owed |
| `BELL-OFFLINE-ANSWER-WORDS` (O39) | `1a18cadb26e9` | `86547123ba1e` | Held: one matter with the owner |

- **Own numbers on `1d0c8fcc1c88`, alone:** its own browser test 21 of 21; CI's browser commands 70 of 70 (polish-screens 59, student-runtime-3 9, submit-and-finish 1, `testInClassJourneys` 1); the two moving-examples replays, by hand; platform tests naming the question screen or the ledger 2,776 of 2,776.
- **#1015's head is now `07714767a9ef`** (two test files changed). Both files apply unchanged: own numbers tree `966d4cb25b2b`, bell words `bd2b37784bf6`.
- **Own numbers on `92c7fee40ce2`** (tree `7a9bda76b45b`, with Test time and the retry): 68 student commands ran, 67 passed. The one failure, `testInClassJourneys.mjs`, was the base's own: a test that had not followed polish walk row 641. This lane's tests-only patch mended it. Of 3,075 platform tests one failed, `worksheetPrintsCards.test.mjs`, also the base's own: it fails there without this lane's patches and passes on `1d0c8fcc1c88`.
- Not run: the full suite, and the first-load measure.

## On the second joined set, 25 December 2026

The base is `92c7fee40ce2` (branch `claude/pr-second-set-25-december`, tree `4332f4695177`). It already holds `PATH-KEEPS-TYPED-ANSWER` (O40) and `WARMUP-CLOSED-WORDS` (Q217). The other four are cut on it in `slice-patches/on-92c7fee4/`. Ledger 0 for each.

| Patch | sha256 | Tree | Where it stands |
|---|---|---|---|
| `TEST-TIME-WARNING-WORDS` | `64c64d0125f1` | `3990990668e4` | Row 24 of set F; the owner's yes to merge, Q555 |
| `RETRY-A-FAILED-TEST-SAVE` (WORKFLOW) | `3602d60439c0` | `85f429f3fd7c` | Row 24 of set F, Q555. New: its step in CI's `pass3-secure-screens`. The step is running on this base |
| `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` | `e417af21a5ac` | `c4121534e570` | Released. Its remaining student commands are queued on this base |
| `BELL-OFFLINE-ANSWER-WORDS` | `66811fd51aaf` | `38377eee3b6b` | Held: one matter with the owner |

- **Row 24 together:** tree `5e1287bd4a7d`. With own numbers: `7a9bda76b45b`. Ledger 0 for both.
- **On `3ddc815015ae`, own numbers, Test time and the retry together** (tree `82996ccf6e5f`): 65 of 65 CI browser commands passed (polish-screens 58, pass3-secure-screens 4, three others), then 4 of 4 more (restored-draft-focus 2, step-algebra-operand 2). Audit three confirmed all three there.

## On the head of pull request #1013, 25 December 2026

The base for new cuts is `3ddc815015ae` (tree `5093e2820604`), by the lanes lead's order. All six are cut on it in `slice-patches/on-3ddc8150/`. Every line of code, test and note is the same as in `on-bbd2fce5/`; only ledger rows moved. Ledger 0 for each.

| Patch | sha256 | Tree | Where it stands |
|---|---|---|---|
| `PATH-KEEPS-TYPED-ANSWER` | `2ca300b1261e` | `e88a6988951a` | Row 5 of joined set A; the listed file `36ea9a13352c` meets this base in one ledger record |
| `WARMUP-CLOSED-WORDS` | `e76809147721` | `569867085c44` | Row 6 of joined set A; the listed file `20f4c3c8146d` meets this base in one ledger record |
| `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` | `2ce175e1709d` | `de6e1305a0a6` | Released; browser jobs running |
| `TEST-TIME-WARNING-WORDS` | `ea364b36bb45` | `d33c55b4b935` | Browser jobs running |
| `RETRY-A-FAILED-TEST-SAVE` | `f3651fb894cb` | `8869370ba49f` | Browser jobs running; audit three is reading |
| `BELL-OFFLINE-ANSWER-WORDS` | `91bd58f5c5a8` | `06b26f1e70b8` | Held: one matter with the owner |

- **Own numbers, Test time and the retry together** (tree `82996ccf6e5f`, ledger 0): the browser jobs run on this tree.
- **Own numbers alone, on `ec2d0ec5700a`** (tree `f677b243e81d`): stopped when the base changed. Of its list 53 commands ran and 53 passed: student-runtime 12, -2 7, -3 7, -4 7, pass3-student-screens 4, -2 13, response-formats 1, submit-and-finish 1, restored-draft-focus 1 (of 2). Its own browser test there: clean. On `bbd2fce5a9fd`: platform tests naming the question screen, 2,656 of 2,656.

## On main, 25 December 2026

Cut on `bbd2fce5a9fd`, in `slice-patches/on-bbd2fce5/`. `main` is now `ec2d0ec5700a` (#1006), and every file applies there with the same sha256. Ledger 0 for each, on both. The older base `0ebb7031917e` below is dead.

| Patch | sha256 | Tree on `bbd2fce5a9fd` | Tree on `ec2d0ec5700a` | Owner | Audit three | Where it stands |
|---|---|---|---|---|---|---|
| `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` | `83834d71dd97` | `6c273fac0c60` | `f677b243e81d` | O84, yes | CONFIRMED | Released by the lead, goes first. Its browser jobs are queued |
| `PATH-KEEPS-TYPED-ANSWER` | `36ea9a13352c` | `4732aa167305` | `59dce501f159` | O40, yes | CONFIRMED | **Ready** |
| `WARMUP-CLOSED-WORDS` | `20f4c3c8146d` | `985f0070dc1e` | `90c90f33b495` | Q217, yes | TAKE | **Ready** |
| `TEST-TIME-WARNING-WORDS` | `5ab63357e475` | `960678ffabf4` | `20a0c1749aa8` | Q215, yes | CONFIRMED | CI's job `pass3-secure-screens` is owed, queued |
| `RETRY-A-FAILED-TEST-SAVE` | `37ed2a01b8a6` | `975b29e2c6df` | `9278eadd9ceb` | O24, yes | Reading | Its browser test and jobs are queued |
| `BELL-OFFLINE-ANSWER-WORDS` | `acd1254eca23` | `b0568f487545` | `3e725ca22421` | O39, yes | TAKE on the code | Held: one matter with the owner |

- **Path, Warm-Up and Test time together** (tree `9a20ed1034cd` on `bbd2fce5a9fd`): CI's browser commands, 74 asked for, 74 ran, 74 passed, nothing reached outside. By job: polish-screens 54, pass3-student-screens-2 5, app-urls 4, browser-accessibility-keyboard-and-names 3, student-runtime-4 2, student 2, student-runtime-3 1, student-teaching 1, teacher-drafts 1, pass3-student-journeys 1. Platform tests naming their files: 1,059 of 1,059. Not in CI, run by hand: `secureTimeWarning.mjs` and `secureTimeWarningAddedTime.mjs`, both clean.
- **Own numbers, its own browser test:** red on `main` alone; with the patch 21 of 21.
- **Beside #1005** (`1cea3328f2d0`): Path, Warm-Up, own numbers, the retry and the bell words each conflict in one ledger file and in no code. Test time does not conflict.
- **Each patch's own test goes red** with its product change taken out: Path, Warm-Up, Test time and the bell words, checked again on this cut.
- Not done on this main: the full suite, and the first-load measure.

**The firm base** is commit `0ebb7031917e` (tree `62ee00308b54`: `main` `0949942742b6` with polish set A). The cheap check there, 24 December, 15:07 UTC; nothing was cut, and no patch here is already inside it:

| Patch | On the firm base |
|---|---|
| `TEST-TIME-WARNING-WORDS` (Q215) `5ab63357e475` | Applies, same sha256; tree `79d70f96f3f3`; ledger 0; 20 of 20 |
| `PATH-KEEPS-TYPED-ANSWER` (O40) | **Cut again:** `on-0ebb7031/PATH-KEEPS-TYPED-ANSWER.patch` `89b29cc28fb6`, tree `a1d2b00218a6`; replaces `a916fb11e5f8`. Ledger 0; 956 of 956. Results below |
| `on-45f9341d/WARMUP-CLOSED-WORDS` (Q217) `21437f2af273` | Needs a new cut. Set A brings #955's sentence for a closed Warm-Up with no answer beside it; the one this patch changes is still there. Its own lines merge as they are |
| `on-45f9341d/HELD-OWN-NUMBERS-KEEP-THE-ANSWER` `df2ac5f6a0f2` (HELD) | Needs a new cut, ledger rows of `QuestionEngine.jsx` only |
| Late answers, slice 1 `ac03985b0a86` | Applies, same sha256; tree `ad642d2914f8`; ledger 0; 48 of 48 |
| Late answers, slices 2 to 4, and the retry (held) | Need a new cut, ledger rows only |

**`PATH-KEEPS-TYPED-ANSWER` `89b29cc28fb6` on the firm base: every check asked for has run.** It waits for the owner's yes (O40), and it goes after set A. No full suite was run on this cut.

- **Audit three: TAKE** once the owner says yes.
- **Its one new line, mutation-checked:** without it, 4 of 56 checks fail in the browser (a wrong choice that was kept, then checked untouched, still showed a tick); with it, 56 of 56.
- **Own drive, `rig/journeys/pathKeeps.mjs`:** today's view 7 of 7, the new view 7 of 7. The new view's first run stopped on a wrong step in the drive itself, since corrected; the 7 of 7 is the full run after that.
- **CI's browser commands that open these screens: 33 runs asked for, 33 ran, 32 passed, 1 failed.** Nothing reached an outside address.

| CI job | Runs | Passed |
|---|---|---|
| student-runtime-3 | 1 | 1 |
| student-runtime-4 | 1 | 1 |
| pass3-student-screens-2 | 5 | 5 |
| app-urls | 9 | 9 |
| student-teaching | 1 | 1 |
| browser-accessibility-contrast-and-targets | 1 | 1 |
| browser-accessibility-keyboard-and-names | 5 | 4 |
| browser-large-text, 3 shards | 3 | 3 |
| browser-focus-not-obscured | 1 | 1 |
| browser-readability | 1 | 1 |
| forced-colours, desktop and phone | 2 | 2 |
| forced-colours-lab, desktop and phone | 2 | 2 |
| work-view-opener-cover | 1 | 1 |

**The one failure is set A's, not this patch's:** `tests/browser/myMathPathLandmarks.mjs`, 8 checks (4 on desktop, the same 4 on phone).

- The firm base without this patch fails the same 8, in 2 runs of 2.
- With only `WeeklyPathGoalPanel.jsx` put back as it is on `0949942742b6`, the test passes (1 run).
- By reading: set A no longer offers Start where a session's practice is not published, which is what it means to do. The test still looks for "Start session 1 of 4" on a screen whose sample data has no published practice. The repair belongs with set A: give that screen published practice, and keep the checks as they are.
- Set A's pull request will fail this job until then.

**`main` is `0949942742b6`** (#990 to #993; from `git ls-remote`).

**The late-answer work is stopped and waiting, by the lanes lead's order (14:44 UTC).** No run is under way in this lane and none is queued. Late answers, slices 1 to 4, stand as recorded for `8397800f19fe` below: cut, audited, not tried on a newer `main`. What finished and what was stopped is said there.

**Kept, audited and waiting, on `0949942742b6` with the same sha256.** Each: ledger 0, `switchLedger.test.mjs` and its own platform tests exit 0. No full suite or browser run on this `main`. Each changes both student views: the new view (off as shipped) puts its frame round these same screens. That is from reading the code; none was driven in the new view.

| Patch | sha256 | Tree | Own tests |
|---|---|---|---|
| `PATH-KEEPS-TYPED-ANSWER` (O40) | `a916fb11e5f8` | `f123a5fead98` | 37 of 37 |
| `TEST-TIME-WARNING-WORDS` (Q215) | `5ab63357e475` | `44a8a177f6f7` | 20 of 20 |
| `on-45f9341d/WARMUP-CLOSED-WORDS` (Q217) | `21437f2af273` | `e3e6389ad7a3` | 15 of 15 |

**`main` was `8397800f19fe`** (tree `e27e20318380`; #988, who teaches a student now; from `git ls-remote`). Not green yet: its own CI, run 51591620183, had only started (the lead, 13:12 UTC). It changes the server file and the teacher panel that late-answer slices 1 to 3 also change, in other places.
- **Cut again, `slice-patches/on-8397800f/`; every added and removed line of code, test and note is the same.** **Audit three: all three CONFIRMED** (24 December, by message 13:23 UTC), with slice 4 and the on-hold test on top; it did not check the trees of the other patches on this `main`:
  - `LATE-TEST-ANSWERS-1-CALLABLE` `ac03985b0a860f4f6b8e3a32eaa906961a5a552fbddd71e3e4663075351628b7` (only lines around it moved)
  - `LATE-TEST-ANSWERS-2-TEACHER-ROW` `5298576a984a812246fee07761d8fa33d2ef483135fcc2f72752cc5c8ff5ec91` (ledger rows of `TestCycleControls.jsx` moved)
  - `LATE-TEST-ANSWERS-3-DEVICE-COPY` `2bf24731263780a0f0991a23e9e3b0f3f99f1b995fb3aa81e65da62d2696ba7d` (only lines around it moved)
- **The same sha256:** slice 4, the on-hold test, Q215, Warm-Up, own numbers, both retry forms and their join, `PATH-KEEPS-TYPED-ANSWER`. The bell words are withdrawn, do not apply, and are not cut again before the owner's answer.
- **Trees:** slices 1 to 4 in order `dc6f2b533df9`, `d1d44fcc8096`, `b9506cb053fc`, `13e0f9a61b49`; with the on-hold test `426851b54beb`; slices with the retry and its join `89020222e1a0`; own numbers `acfa1e936243`; retry alone, filled in, `55210c385467`; Q215 `e88a7bfe9bba`; Warm-Up `48a1a8705e83`; Path `a4607e84b745`; **everything but the bell words `5cb65d794658`**. Ledger 0 against `main` for each. `switchLedger.test.mjs` with each patch's own platform tests exit 0; on everything, those and every platform test naming the Test Cycle or secure Test files: 666 of 666.
- **On everything (`5cb65d794658`), the four emulator suites that reach the Test functions: exit 0.** `test:challenge-finish` 760 of 760, `test:callable-isolation:emulator` 5, `test:test-cycle-certification` 41, `test:secure-exam-navigation` 26.
- **New, tests only: `LATE-TEST-ANSWERS-MOVED-STUDENT-TEST.patch`.** After slices 1 to 4: a student who has another teacher now is not on the former teacher's list, nor is their late answer. The same check passed in a first form (759 of 759); the file as cut has not run and its mutation check was stopped before it began, so it is **not offered**.
- **Stopped on 24 December by the lead's order, not finished:** the full suite of everything (11,154 passed and none failed when it was stopped; no result). **Not begun:** the browser commands, first load, the full suite of each cut alone. All are still owed before late answers can be called ready.

**`main` was `45f9341d7e24`** (tree `91a552ff0ea1`; #954; from `git ls-remote`). Green by its own CI, run 51573339698 (read by the lead, 11:56 UTC). #954 changes three code files this lane's patches also change (`QuestionEngine.jsx`, `assignmentWorkspaceView.jsx`, `secureExamNavigationModel.js`), in other places.
- **Cut again, `slice-patches/on-45f9341d/`, ledger rows only; every added and removed line of code, test and note is the same.** **Audit three: all CONFIRMED** (24 December, by message 11:34 UTC), with slices 1 to 3, the on-hold test and the Path patch as they are; Q215's tree not checked by it:
  - `LATE-TEST-ANSWERS-4-STUDENT-WORDS` `0a7ea5298e85fa4abeb1990d65cf1f363e9862f2f471868c3ddc129d8a5976df`
  - `WARMUP-CLOSED-WORDS` `21437f2af27341cf9927439fdaa9d665e3b8c9bad334d9e7d4c8044a8767ee0e`
  - `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` `df2ac5f6a0f275d79cf3bd7947f12e7bf94b7660b97d8b4e604e89989baa80dd` (still HELD)
  - `HELD-RETRY-V9-ALONE` `10f97f5224e9`, `-ONLY-AFTER-THE-YES` `a7b6fbc736a7`; `HELD-RETRY-V9-AFTER-LATE-ANSWERS` `f8564dff6965`, `-ONLY-AFTER-THE-YES` `d1c99373d38e`; `JOIN-LATE-ANSWERS-AND-RETRY-V9-LEDGER-ROWS` `5417e5483c11` (all still held for the owner's words)
- **The same sha256:** slices 1, 2 and 3, the on-hold test, Q215, `PATH-KEEPS-TYPED-ANSWER`. The bell words are withdrawn and are not cut again before the owner's answer.
- **Trees:** slices 1 to 4 in order `9b6747c795ec`, `d662f199ac0d`, `1aa7492c9da4`, `603f0beddfea`; with the on-hold test `747a09dcd8f6`; own numbers `befc488932d3`; retry alone, filled in, `7f6f53a9ed9e`; Q215 `de9bff27293b`; Warm-Up `ebd7642bfac8`; Path `928d08d99e87`; **everything but the bell words `9ec688ebdae7`**. Ledger 0 against `main` for each; `switchLedger.test.mjs` and each patch's own platform tests exit 0 (106 of 106 on everything). The two retry forms not filled in stay red on the ledger by design, until the owner's yes.
- **`PATH-KEEPS-TYPED-ANSWER` (`a916fb11e5f8`) alone: every run asked for is done and green.**
  - On `df50a21a8c9c` (tree `21f776f5f37e`): full suite exit 0, 22,904 tests, 0 fail, 2 skipped; first load the same by content; the 21 CI browser commands that open My Math Path, 25 runs at CI's sizes, all exit 0, no alarm (rig `ea9fbd901`).
  - On `45f9341d7e24` (tree `928d08d99e87`): ledger 0, `switchLedger.test.mjs` and its own tests exit 0; `rig/journeys/pathKeeps.mjs` on the emulators with the real app, rules and functions (this lane's own rig): **7 of 7 with the patch; on `main` the first two are red**, the answer gone after a refresh and after leaving and coming back, and the drive cannot go on from there.
  - Its full suite alone has not run on `45f9341d7e24`; it is inside the suite of everything together, green (below).
- **On `45f9341d7e24`, everything but the bell words (`9ec688ebdae7`):** tests/tools 2,051 of 2,051 and the 21 other plain checks exit 0. The two teacher views again the same, words and styles (`603f0beddfea`).
- **The full suite of everything: exit 0**, 23,042 tests, 23,040 pass, 0 fail, 2 skipped (12:35 UTC). **All 42 emulator suites on it: exit 0** (13:51 UTC). What had not begun runs on `8397800f19fe`.

**`main` was `96734c77e0d3`** (tree `445bad634391`; #928; from `git ls-remote`). Green by its own CI, run 51557320966 (read by the lead, 10:39 UTC). **Every patch applies with the same sha256** and none shares a file with #928. Ledger 0 against `main` for each and for all together; `switchLedger.test.mjs` exit 0 on each tree.
- **Trees:** slices 1 to 4 in order `54b07987e59d`, `ac681ca464f5`, `509d9f1e4893`, `c618349e1c2c`; with the on-hold test `9ce848456c81`; own numbers `1ffce26bc2d7`; retry alone, filled in, `2e4d801dc5cd`; Q215 `07aa2bfd145b`; Warm-Up `81628d392eca`; bell (withdrawn) `9d0c8c68f6a1`; `PATH-KEEPS-TYPED-ANSWER` `899d18dc39f7`; whole stack `3e142006d26c`, with the Warm-Up and bell words `e03dada548f7`.
- **`PATH-KEEPS-TYPED-ANSWER` alone stays on `df50a21a8c9c`, where it began** (tree `21f776f5f37e`): full suite exit 0, 22,904 tests, 22,902 pass, 0 fail, 2 skipped; first load the same by content on sign-in, student Home and teacher Home (build time and commit number apart). Its browser commands are running.
- **Everything else not yet started runs once on `96734c77e0d3`:** plain checks, full suite, emulator suites, browser commands, first load, each cut's own suite. The two teacher views are looked at again there, because #928 changes a style sheet of theirs. **Risk:** #928's own new browser check of a Path screen (`accessibilityFixes.mjs`) is not run here with the Path patch; CI on the pull request has the last word.

**`main` was `df50a21a8c9c`** (tree `1219022437d2`; nine merges, #956 to #959, #963, #967 to #969, #945; from `git ls-remote`). Green by its own CI, run 51521541943 (read by the lead, 08:12 UTC).
- **Slice 1 is cut again:** `on-df50a21a/LATE-TEST-ANSWERS-1-CALLABLE.patch`, `23ed250f260928021e3d3fa69806648b98a53c5b926b52497796104243ffc7f3`. #958 added a callable beside this one, so a count in one test is 253 to 254 (was 252 to 253) and a name sits on another line in two tests. No other line differs. **Audit three: CONFIRMED** (24 December, 06:27 UTC), with slices 2, 3 and 4 on top of it.
- **Every other patch applies with the same sha256.** Ledger 0 against `main` for each and for all together; `switchLedger.test.mjs` exit 0 on each tree; the platform tests the patches add or change pass on each tree (75 of 75 with everything together).
- **Trees:** slices 1 to 4 in order `1432ee1282d7`, `5a46b8676d25`, `34e0626dba6a`, `711292d81ff7`; with the on-hold test `3f372eef3988`; own numbers `6a58a5aad1fc`; retry alone, filled in, `f1bcd469e6f2`; Q215 `b8ba8ce4963c`; Warm-Up `279ca8f4447f`; bell `a263037f0793`, with its new test `6a0c19fcece9`; whole stack `99d3463c40a5`, with the Warm-Up and bell words `191505309327`.
- **`BELL-OFFLINE-ANSWER-WORDS` is WITHDRAWN from ready: its open sentence is no longer true.** It says an answer you pressed Submit for "is sure to count". Since #958 (Q278) a submitted answer that reaches MathMaster more than 10 minutes after the assignment's final close waits for the teacher, unless the server already held the same answer. The closed sentence is still true. New words are with the lead for the owner; the patch is cut again when they are chosen.
- **Browser list on `5083a3cd6aac` with everything (tree `229e6f8fd76b`, old rig): done.** Of 180 commands listed, some run more than once by CI at different sizes, two were never tested and two were red; the rest passed.
  - `newStudentViewSecureTest.mjs`, one check of 192 ("a practice test at 1366: trying every way out is as many integrity events as today"), red once. Repeated on rig `ea9fbd901`, turn about: `main` `df50a21a8c9c` 3 of 3 exit 0, everything together (`191505309327`) 3 of 3 exit 0, 192 checks each. **Not seen again, so not laid to the patches;** audit three has seen the same check red on a `main` with no patch.
  - `forcedColorsSelfTest.mjs`, one planted page, red in all four of its jobs. Repeated the same way: red 3 of 3 on `main` and 3 of 3 with everything, the same line. A known local row; CI passes it. `forcedColorsCertification.mjs` passed beside it in all four.
  - Never tested, this lane's runner's fault: `certify-interactive-capabilities.mjs`, and `stepAlgebraReplayMoving.mjs` with `planeReplayMoving.mjs`. Both are queued on `df50a21a8c9c`, rig `ea9fbd901`.
  - No alarm rang in any of the repeats.
- **Rig for CI's browser commands from here on: `ea9fbd901`** (`claude/lane-safari-firefox-walk`), its alarm proved here and real Firebase hosts seen refused first. The two teacher views and `pathKeeps.mjs` stay on this lane's own rig.
- **`PATH-KEEPS-TYPED-ANSWER`** `a916fb11e5f8` (finding 3) applies unchanged: tree `21f776f5f37e`, ledger 0, its own tests green. The lead has put it in the queue: alone on this `main`, the full suite, first load, the 21 CI browser commands that open My Math Path, and `rig/journeys/pathKeeps.mjs` on `main` and on the patch. **Not run yet.**
- **The runs not yet started move here** (they were to run on `60a4f37aa616`), once, after the browser list: the `newStudentViewSecureTest` reruns (three on `main`, three with everything), the two teacher views, the bell test, then the plain checks, full suite, emulator suites, 21 browser commands, first load, and each cut's own full suite except the bell's. **Risk:** other browser jobs that open a screen the nine merges changed are not run here; CI on the pull request has the last word.

**`main` was `60a4f37aa616`** (tree `65da90c03a85`; #966, #965; from `git ls-remote`). Every patch applies with the same sha256. One file is shared, in another place: `districtDataMapNotes.mjs` (and `data-map.md`, made from it), with
slice 1. Ledger 0 against `main` for each and all together. Trees: slices 1 to 4 in order `79461a22cf44`, `13b60276a169`, `f4ec40587471`, `ec1709d35669`; own numbers `5f0c2da1ae57`; retry alone, filled in, `4cc0dc4922e7`; Q215
`34d630f460c6`; Warm-Up `b5d597cf0a4d`; bell `4913cccd6780`; whole stack `61188f04a63d`, with the Warm-Up and bell words `aa0615e3fc8a`.
**`tests/platform/switchLedger.test.mjs`** (it also holds the order of the records): 14 of 14, exit 0, on `60a4f37aa616` for every tree above and on `498674247c56` for each of the four second forms.
**All that is listed below as waiting for `498674247c56` had not started, and runs on `60a4f37aa616` instead:** the move changed the calculator panel, which a question and a Test draw, and the student deletion code.

**`main` was `498674247c56`** (green by its own CI, run 51477178190, by the lead) (tree `74a92766b67d`; #964, #925, #926; from `git ls-remote`). Nothing of this lane's is on `main`. **Four patches no longer applied, on ledger rows only,** and are cut again in
`slice-patches/on-49867424/`; every line they add to or remove from code and tests is the same, and in three of the four the notes too. They go back to audit three as second forms:
- `LATE-TEST-ANSWERS-3-DEVICE-COPY` `52da1b54e8f5d31c5b066165ce3588df4d7907e9afc60b1bc8127c1c6de1f6e6`
- `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` `29e0e064f97299ed85db8fde126ffd240eecf62c612b3d0083c72468040a955b` (still HELD)
- `WARMUP-CLOSED-WORDS` `359df050a49915223e57150f43e6cb3e871ddfe9ddf01b5b6f85cfc9eea4d4d2`: its note and ledger row now also name the owner's yes, Q217; they still said it had not been given (replaces `533dbe66e0e5`)
- `BELL-OFFLINE-ANSWER-WORDS` `1da081bd106a8d4a8b61e0c7b8c06467d1ac0007f7c78f0b4dbe2be7ddbe41d7`

The rest apply with the same sha256: slices 1, 2 and 4, the test on hold, the retry (alone, and after the slices), the join, Q215. Ledger 0 for each and for all together. Trees: slices 1 to 4 in order `75405beb44ff`,
`2b48aa64b282`, `a6f528c3f0e7`, `a23836ee88f3`; with the on-hold test `5af0c59c65fc`; own numbers `f1e6f4ca8763`; retry alone, filled in, `dc93ac22becb`; Q215 `17d2cf0c7c2b`; Warm-Up `5835ad71fa17`; bell `aca8bb82a826`; whole
stack `efd3311ba98f`, with the Warm-Up and bell words `875d41672eb1`. `main` changed three code files these four also change (`QuestionEngine.jsx`, `assignmentWorkspaceView.jsx`, `TestCycleCard.jsx`), in other places.

**Audit three on `498674247c56`** (its page, `8e1953e92`): Warm-Up `359df050a499` **TAKE**; bell `1da081bd106a` **TAKE**; slice 3 `52da1b54e8f5` and own numbers `29e0e064f972` **CONFIRMED**.

**The four late-answer slices land as ONE pull request.** The ledger is 0 for slice 1 alone, and after each slice when measured against `main`. Measured against the slice before it, slices 2, 3 and 4 each exit 1, because each
rewrites lines an earlier one has a record for. "Ledger 0 for each" on this page means against `main`. The retry, if it lands after them, goes in the same pull request, with the join.

**`on-49867424/BELL-DRAWN-AGAIN-ONLINE-TEST.patch`**, a test only, on top of the bell words, for a gap audit three found: with the line that remembers the close taken out, every check stayed green, because none draws the question again
once the connection is back. This one does. Tree `c85e01bc5536`, ledger 0. **Run on `df50a21a8c9c`** (tree `6a0c19fcece9`, rig `ea9fbd901`, no alarm): exit 0 as cut; with that line taken out, exit 1 at both sizes on one check only, "closes-offline: the same once the connection is back". It goes with the bell words when they are cut again.

**Which teacher view was checked.** Only `LATE-TEST-ANSWERS-2-TEACHER-ROW` changes what a teacher sees (behind `lateTestAnswers`, off for every district).
- **Classic:** checked before. A line under the student's Test or Retest, "1 late answer, in Actions"; in Actions, the panel "arrived after time ran out" (`shots/late-answers-teacher-row.png`).
- **New: checked 24 December** on slices 1 to 4 on `main` `df50a21a8c9c` (tree `711292d81ff7`), Grading, Tests, against the classic view, at 1366 and 390 wide, in CI's fonts, with a made-up listing (`rig/lateAnswersTeacherViews.mjs`, this lane's own rig, exit 0). **A teacher sees the same in both:** "1 late answer, in Actions" under the Test and the Retest, and in Actions the same panel, word for word and in the same styles, whole on the screen. Only the table around it differs: the new view is wider, so the line does not wrap (`shots/late-answers-teacher-classic-1366.png`, `shots/late-answers-teacher-new-1366.png`).

All the other patches change student screens only.

**Runs.** The browser list and the reruns under way stay on `5083a3cd6aac`. On `498674247c56`, once, after them: the plain checks, the full suite of everything together, the 38 emulator suites and the four CI does not run, 21
browser commands (this lane's own checks; the Test, exit ticket and Warm-Up drivers; of CI's new ones `calculatorKeypadJourneys` and the two in `teacher-new-view`, which open screens these patches change), first load, and
the full suite of each cut alone (these no longer run on `dc8f618d28a3`). **Risk:** the other browser jobs that open a question are not run again on this `main`; CI on the pull request has the last word on them.

**`main` was `0d0883f236ff`** (from `git ls-remote`), after `480698680928` (#902, #943) and `474dd9eef5ed` (#942). The held retry draft, the join, the
Q215 words and the own-numbers fix apply to all three unchanged. The late-answer slices did not: their rows in one ledger file met #943's. They are cut
again in `on-0d0883f2/`: ledger rows, and a paragraph in the note on a Test on hold; no line of code or test. Everything together
on `0d0883f236ff`: tree `27e6e5c4f89a`, ledger 0.

**`main` moved to `5083a3cd6aac` at 19:27 UTC** (#901), before anything had started on `7ce89961f5ce`, so all that was owed to that `main` runs on this one. Every patch applies with the same sha256, none shares a
file with it; ledger 0 for each alone and all together: `944742d3f69c`, with the Warm-Up and bell words `229e6f8fd76b`. Slices 1 to 4 in order `3c38d526fe0b`, `762bfdde7ec9`, `dcbc6d24ebeb`, `2f828e7a9016`; own
numbers `403f755c5db9`, retry filled in `3583c81bf1d8`, Q215 `1aa2726f9289`, Warm-Up `386b5b20a5cb`, bell `e99fff096034`.

**Finished on `716113f5d045`** (tree `3ce8549a5e10`): 44 of the 45 commands that stay there, all exit 0. The 45th, `durableOutboxRecovery.mjs`, never ran: this lane's runner stopped without a word at a workflow step
that ends its wait with `exit 0` inside an `if`. The runner is cured, a check now names any listed command without a result, and this one runs on `5083a3cd6aac`.
**On `5083a3cd6aac`** (tree `229e6f8fd76b`): tests/tools 2,031 of 2,031 and the 21 other plain checks exit 0. Full suite, all patches together: exit 0, 22,524 tests, 22,522 pass, 0 failed, 2 skipped.
All 38 emulator suites of `full-platform-suite.yml`: exit 0, 1,700 tests, 1,700 pass. (Earlier notes here said 39: the count had taken in `test:platform`, which is the full suite.) `package.json` has four more that
no workflow runs: `test:test-cycle-certification` and `test:secure-exam-navigation`, green on `dc8f618d28a3`, and `test:canonical-persistence` and `test:grade-authority`, **not yet run with these patches**. All four run here
last, after the full suites of the single patches. **One red, open:** `newStudentViewSecureTest.mjs`, 1 of 192, "a practice test at 1366: trying every way out is as many integrity
events as today" (today's view 0, new view 1). Audit three saw the same assertion red on `dc8f618d28a3` with no patch, in both directions, on the practice test. It reruns alone here, three times on `main` and three on the
patched tree, when the list ends; nothing is READY before that. At 00:23 UTC 24 December: 78 commands exit 0, that one red, 101 to go. Running since 21:25 UTC: 180 browser commands: the 177
below, `durableOutboxRecovery`, `newStudentViewBarText` again (it opens teacher screens #901 changed) and CI's new `colleagueClassJourneys`.

**`main` moved to `7ce89961f5ce` at 19:13 UTC** (#951). Every patch applies with the same sha256; none touches a file it changed; ledger 0 for each alone and all together: `c5dee79c2e1d`, with the Warm-Up and
bell words `81037c269e52`. Slices 1 to 4 in order `cf21863c6407`, `22287684ac0b`, `6871a8e34fdd`, `63685fc0cdf1`; own numbers `7254dfbc9e40`, retry filled in `0d7b221ef960`, Q215 `2ba3317c18d9`,
Warm-Up `efb96f56022e`, bell `a9e8477ba06e`. **Moved to the newest `main`, each once (the lead's
saving, 19:28 UTC):** 177 of the 222 commands, in the jobs accommodation-review, app-urls, browser, browser-accessibility-contrast-and-targets, browser-accessibility-contrast-dark, browser-accessibility-keyboard-and-names, browser-accessibility-math-tools-lab, browser-accessibility-math-tools-lab-contrast, browser-accessibility-math-tools-lab-contrast-dark, browser-accessibility-new-teacher-view, browser-accessibility-ratchet, browser-focus-not-obscured, browser-keyboard-sweep, browser-large-text, browser-readability, browser-teacher-a11y-sweep, browser-teacher-large-text, certify, district-id, every-question-renders, forced-colours, forced-colours-lab, honors-ccmr, journeys, pass3-graph-feature-rush, pass3-graph-the-line, pass3-live-challenge-shell, pass3-secure-screens, pass3-student-journeys, pass3-student-screens, pass3-student-screens-2, pass3-test-cycle-lifecycle, pass3-test-cycle-rich-tools, private-controls, question-editor, radical-server-grading, radical-step-algebra, radical-workshop, response-formats, restored-draft-focus, secured-tool-browser-contract, step-algebra-operand, student, student-grade-journeys, student-replays, student-representations, student-runtime, student-runtime-2, student-runtime-3, student-runtime-4, student-teaching, submit-and-finish, substitution-browser, teacher, teacher-case-review, teacher-drafts, work-view-matrix, work-view-opener-cover. Their driver, its helpers or its test pages name step algebra, multi-relation algebra, linear intercepts, radicals, `equationWorkspacePlanner` or `stepAlgebraDriver`
(ignoring case), or they mark through a test server or the real functions, or I was in doubt. **The other 45 commands stay on `716113f5d045`;** that search finds none of the words in them: accessibilityKeyboardReachSelfTest.mjs, accessiblePrimitives.mjs, assignmentGraphingCalculator.mjs, assignmentMobile.mjs, clickMapLetterbox.mjs, dolCloseCopy.mjs, durableOutboxRecovery.mjs, errorRecovery.mjs, figureDescriptions.mjs, fractionTemplateGrading.mjs, gradeCenterMobile.mjs, graphDescription.mjs, graphKeyboardRoute.mjs, graphPointCheck.mjs, graphingCalculatorDesmos.mjs, hintsThatFit.mjs, mathBoxFocus.mjs, mathKeypadToolbar.mjs, mathSpeech.mjs, matrixLabFeedback.mjs, moduleRecoveryLock.mjs, myPathFreezeFailure.mjs, newStudentViewBarText.mjs, planePhoneReach.mjs, planeReadoutEscape.mjs, plotInteraction.mjs, questionEditorSupersession.mjs, relationPlotGrading.mjs, secureExamToolFocus.mjs, stagedQuestion.mjs, staleTabRecord.mjs, submitNotQueued.mjs, systemsRushScreens.mjs, targetSizePinnedBar.mjs, teamsEmailPage.mjs, teamsFailureNotices.mjs, teamsReportCardPage.mjs, typedEntryRefusal.mjs, unansweredChoiceGates.mjs, undoTyping.mjs, warmupReopenDraft.mjs, warmupReopenDraft.mjs --family, wheelEscape.mjs, workBarPrimaryLabel.mjs, workViewReference.mjs.
The plain checks, the full suite of the whole stack and all 38 emulator suites also run on the newest `main`.

**`main` moved to `716113f5d045` at 18:02 UTC** (#949). Every patch applies unchanged; ledger 0 for each alone and all together: `1870b6bb1d43`, with the Warm-Up and bell words `3ce8549a5e10`. Slices 1 to 4
in order `42d5e243bc8c`, `abf309beb28f`, `facb540cc381`, `22fafe86e1f6`; own numbers `318e28af9df3`, retry filled in `b5161d8396e0`, Q215 `b9d8afef352b`, Warm-Up `7823be2caf53`, bell `9ad9b54101ff`. Its
new test: 8 of 8 on the whole stack. Built with name and time held still, two of 783 files differ from `6cfea1a5890e`: `stepAlgebraEquationVerdict` and `editorPreflightWorker`. **From 18:22 UTC the whole browser
list runs on this `main`**, every patch together, by the lead's ruling of 18:25: 58 jobs not finished before, then the three finished ones again, because each marks a step or opens the systems tools
(pass3-secure-screens, pass3-student-screens-2, browser-accessibility-keyboard-and-names). Then the plain checks, the full suite of the whole stack, all 38 emulator suites, and the full suites of the single patches
(those on `dc8f618d28a3`). This replaces the split between two mains given further down.

**`main` moved to `6cfea1a5890e` at 17:09 UTC** (#952). Every patch applies unchanged; ledger 0 for each alone and all together: `401248348d29`, with the Warm-Up and bell words
`efc303654cba`. Slices 1 to 4 in order `a10211c99daf`, `454273f27862`, `a3bd5efe52c0`, `a485fa8d2451`; own numbers `989813de0b2a`, retry filled in `2c10af10e161`, Q215 `696954afe8be`, Warm-Up
`b1cff834081e`, bell `2b420a92276f`. The three platform tests #952 changed: 29 of 29 on the whole stack.

**This lane's list of CI's browser jobs was short, and is now whole.** Compared with the shared rig's unfiltered list (82 jobs): 35 commands were missing, among them three whole jobs
(pass3-systems-rush-screens, question-editor, teams-family-emails). They reach none of the changed files by import, which is why they had been left out; CI runs them all the same. All are added. The emulator
suites were short too: all of `full-platform-suite.yml`'s now run, on `6cfea1a5890e`. The browser list goes before the full suites of single patches.

**Full suite, all patches together, on `dc8f618d28a3` (tree `4b453f63da95`): exit 0, 22,363 tests, 22,361 pass, 0 failed, 2 skipped.** Emulators there so far, all exit 0: late answers 5, a late answer to a
Test that went on hold 2, the hold's own 6, rules 481, Test Cycle 41, secure navigation 26, callable isolation 5, automatic turn-in 11, callable boundaries 108, two-district rehearsal 28, student purge 36.

**`LATE-TEST-ANSWERS-ON-HOLD-TEST.patch`**, a test only, on top of the four slices (audit three asked for it apart): `e5b743a749f597261d5eb19ebc5ded0a1b895abfa4e771762dd9829142f49d8c`, on `6cfea1a5890e`, tree
`eb73d9013b4c`. 2 of 2; both red when a late answer is refused during a hold, and both red when a new Test is allowed. `npm run test:challenge-finish`, which CI runs, picks it up.

**`main` moved to `c31cb695c453` at 16:32 UTC** (#948, #941). Every patch applies unchanged, same files; no file overlaps; ledger 0 for each and for all together: `bd86823c495f`, with the
Warm-Up and bell words `8d1f936c4d1f`. Slices 1 to 4 in order `2fce1cc9cf4b`, `d9ec989c7cc9`, `e4fad3a772be`, `65356bae0f28`; alone: own numbers `8d7556fa488c`, retry filled in
`aa69bf037278`, Q215 `32c743b40ace`, Warm-Up `5de933777746`, bell `f7b1f8835edd`. The run on `dc8f618d28a3` finishes first, but
CI jobs that the move reaches and that have not started run once, on `c31cb695c453`, not twice. **Which, and why:**
- The teacher-workflow harness, whose server marks with the changed code: student-grade-journeys, pass3-student-journeys, teacher, teacher-case-review, teacher-drafts, district-id, honors-ccmr, radical-server-grading, submit-and-finish, private-controls, restored-draft-focus, step-algebra-operand, app-urls.
- Real functions on emulators, which load the changed grading functions: both Test Cycle jobs, accommodation-review, live-challenge-option-b, pass3-live-challenge-shell, pass3-graph-feature-rush, pass3-graph-the-line. Also the late-answer emulator tests, again.
- Jobs that import `accessibilityTeacherScreens.mjs`, which opens Path coverage, the one built file that differs: browser-accessibility-contrast-and-targets, -contrast-dark, browser-focus-not-obscured, browser-large-text, browser-teacher-a11y-sweep, browser-teacher-large-text, forced-colours, forced-colours-lab, work-view-opener-cover. (browser-accessibility-keyboard-and-names had finished; its result stays on `dc8f618d28a3`.)
- Lesson files that changed: pass3-student-screens-2, student-teaching, student-replays.
All others stay on `dc8f618d28a3`. The full suites and the first emulator round are there too.

**Results on `dc8f618d28a3`, all patches together (tree `4b453f63da95`):** tests/tools 2,031 of 2,031; 21 other plain checks exit 0; CI job browser-accessibility-keyboard-and-names 21 of 21 (the bell
words' `dolCloseCopy` among them). First load: no file more or fewer; identical by content for the slices, the retry, own numbers and the bell words; Q215 changes one file, 1,317 to
1,288 bytes; the Warm-Up words one, 296,946 to 296,936. `newStudentViewSecureTest`: the red is chance, `main`'s own (audit three: 2 of 3 red on `main` alone); here 2 of 2 on `main` and 2 of 2 with the patches.

**Everything is on `main` `dc8f618d28a3` from 15:52 UTC**, tree `4b453f63da95` (all patches), ledger 0. The run on `0d0883f236ff` was ended early: every remaining browser job loads the answer
checking that #946 changed, so each would have run twice, and one test of this lane had to change. **Its results, all patches together (tree `e322e224dafc`):**
tests/tools 2,031 of 2,031; 21 other plain checks exit 0; the CI browser jobs nearest the patches, in CI's fonts: 42 of 43 checks exit 0.
- **Red, since shown to be chance (above):** `newStudentViewSecureTest.mjs`, 1 of 192 ("trying every way out is as many integrity events as today"). The same tree passed 192 of 192 an hour earlier.
- **Red by chance, a fault in this lane's own test, cured:** `secureLateAnswer.mjs` looked for the digits "479" in a whole reply, and a question's random id held them. It now reads the
  answer itself, and goes red when the later answer is sent instead. Slices 3 and 4 and the retry draft after the slices carry it, so they are cut again in `on-dc8f618d/`. Slices 1 and 2 are the files in `on-0d0883f2/`.
- `secureSaveRetry` 53, `ownNumbersKeepAnswer` 21 and `secureTimeWarning` 3 checks, all pass, in CI's fonts.

| Cut on `dc8f618d28a3` | sha256 | tree |
| --- | --- | --- |
| `on-0d0883f2/` slices 1, 2 | as below | `f8df59f66757`, `d6bb0a53ecee` |
| `on-dc8f618d/LATE-TEST-ANSWERS-3-DEVICE-COPY` | `dc906f842a66b38efae291ceb883b6d646dacf7ef8dc6749bf6f8dea20e7da24` | `bb5565e2ac0d` |
| `on-dc8f618d/LATE-TEST-ANSWERS-4-STUDENT-WORDS` | `b75b00e38caeafe93dea8ea55c47e58542637be987430c92f6ebf652db945840` | `eb195af48c0a` |
| `on-dc8f618d/HELD-RETRY-V9-AFTER-LATE-ANSWERS` | `7558b2b46f891f57607999f9ca1fc9289e1aa65dcf67510a322082b94179200f` | `6b8078d25614` |
| the same, -ONLY-AFTER-THE-YES | `d11a85bf3fdf0eb27a3c656873e7e99d5d022b01db37c5753b8d7137ea480d7d` | `3aa70096031f` |
| the join, Q215 and own numbers on top, files unchanged | | `031e853ff3ec` |

**The new student view (#942)** draws questions with the same engine. Driven with its switch on in a local build: findings 28 and 29 are there on `main`, and gone with the
own-numbers fix.

**Fonts (from 14:14 UTC).** Until then this lane's browsers drew in Inter; CI draws `system-ui` in DejaVu Sans (wider) and
"Segoe UI" text, most screens, in Liberation Sans (narrower), so a layout result in Inter says little either way. No patch was changed or held for a layout red seen in Inter. `rig/inside.sh` now draws in CI's
fonts, says so in its log, and refuses to run if it cannot. **Not counted until run again:** every check that measures layout made before that, and the measured
parts of findings 18 and 23 and of "Chrome's own zoom" (rows of toolbar, what covers what). Letter sizes in pixels do not depend on the font. Every
picture in `shots/` so far is in Inter. Checks that read behaviour or data keep their result, "drawn in Inter".

**Math fonts (15:00 UTC).** Until 23 December several scratch trees had `node_modules` as a link, and there the dev server refuses the math fonts. Waiting because of it: the
layout checks in `dolCloseCopy.mjs` (bell words), first run in such a tree; queued again in a tree with a real copy. The rig's drives use a built app,
which carries its own math fonts. The run on `0d0883f236ff` uses real copies throughout.

*Corrected:* this file and the first line of the own-numbers patch wrote that commit as "48069868092b", which is no commit; it is `480698680928`.

| Patch | Finding | State | sha256 | Cut on, tree |
| --- | --- | --- | --- | --- |
| SUBMIT-GRADES-WHAT-IS-SHOWN | 1 | **Merged as pull request 895** | `b199795bb690102f3a9d97b65dad18dbbf8de2649564eea9c546d70c08928302` | `c874fbe1`, `c654d3e3527d` |
| SUBMIT-WHAT-IS-SHOWN-COMPOSED-CASE | 1 | **Audit: CONFIRMED.** Opens after 895 | `2f7b8fbf4559deb21c356c4c52ba8fe0cf290fbba88180913369570e44a73af8` | on the fix, `b8cb8e3a8329` |
| SECURE-TEST-NEXT-SAVES-WHAT-IS-SHOWN | 22 | **Audit: TAKE. Open as pull request 916; the owner said yes (Q195). Frozen.** three secure-exam emulator suites exit 0; full platform suite on tree `eb1d76eb693f` (this patch less 14 lines of notes): exit 0, 22,081 tests, 22,079 pass, 0 failed, 2 skipped | `4caab40f3de7ff333d4c78f2d1de39e0cec6f08c69697d33dd0af1d07a5b98d2` | `d542afea`, `236aa5918fce` |
| BELL-OFFLINE-ANSWER-WORDS | 2 | **Cut again on `0d0883f236ff`, ledger rows only: `on-0d0883f2/BELL-OFFLINE-ANSWER-WORDS.patch`, `02fa00d72c24a10b52347ecd57b2a46a47c89caf4e5a335780222d15ce380478`, tree `15c7a8955632`; suites running.** Before that: Recut, stacked on the Submit fix; the closing words only for a student offline at the close; **full suite exit 0: 22,099 tests, 22,097 pass, 0 failed, 2 skipped, on `4dbae08c01d0` (the patch on `6279164f`). Audit: TAKE.** Then 9 lines added to its note, nothing else (`bell-offline-answer-words.delta.txt`): **the audit confirmed that delta, 19:25 UTC.** Its browser test, `dolCloseCopy.mjs`, must stay in CI: two of the audit's ten mutations are caught only there | `4285d0cb36c3f24d24f0d12e0369ef0eb0aa60ba027c48afcfe5f1d86beb47ee` | `6279164f`, `7b7b870ad5de`; on `4d3a1e29`, `755137034ca1` |
| WARMUP-CLOSED-WORDS | 21 | **Cut again on `0d0883f236ff`, ledger rows only: `on-0d0883f2/WARMUP-CLOSED-WORDS.patch`, `b89a8a364ef3b0345324de3023a186f2270bfeca51b750ce5873b17cc5900b73`, tree `31573c03492b`; suites running.** Before that: One line. **Q217: the owner said YES ("Accept 213-220", about 20:30 UTC). Audit: TAKE.** The lead's full run on it is queued. Pictures of the closed Warm-Up, the page as the student gets it: `shots/warmup-closed-before.png`, `shots/warmup-closed-after.png`. On `32a5b9bb`: tree `4eb0886fe7a7`. Full suite exit 0: 22,094 tests, 22,092 pass, 0 failed, 2 skipped, on `322991a79d79` | `3c5b3854ccbcb703be8bd04eb2cae02bdedd8a0b6e353975f73f4991902a8691` | `d542afea`, `33626118ddcd` |
| PATH-KEEPS-TYPED-ANSWER | 3 | Audit: TAKE WITH ONE CHANGE. **The first re-cut failed the full suite (1 of 22,088, exit 1):** it read old copies past the checked reader, which `moduleDraftDamagedRestore.test.mjs` forbids. Fixed (`path-keeps-typed-answer.delta-2.txt`); **full suite then exit 0: 22,100 tests, 22,098 pass, 0 failed, 2 skipped, on this tree. Audit: CONFIRMED, TAKE. Frozen** | `a916fb11e5f84ccffeaae0cdaaa0880f2e21aa4f814e86d23c81b702c28942cd` | `6279164f`, `b0a9448b84cb` |
| HELD-OWN-NUMBERS-KEEP-THE-ANSWER | 28, 29 | Superseded; the READY cut is in `slice-patches/on-37c44e45/` | | |
| JOIN-LATE-ANSWERS-AND-RETRY-V9-LEDGER-ROWS | 19, 26 | Records only, for landing both in one pull request, after the owner's yes to the draft's words. Ledger 0 | `7db26328d4e25f1fa22c140077a30519493b6c7c6a506bf576c72ab737fe0f0e` | on both, `52010442687e` |
| HELD-RETRY-V9-ALONE, and -AFTER-LATE-ANSWERS (each also as -ONLY-AFTER-THE-YES, its two word rows filled in) | 26 | **HELD, version 9; versions 1 to 8 are withdrawn.** Product code as in version 8. Every platform test naming a changed file passes (321 alone, 906 after the slices); browser test 53 of 53 in both cuts, on UTC. CI's browser checks and the full suites are running | `da0e4e2b71aa438062260f7b5b6faf5003e477a9ca07c9d3495e510804677afe`; `f8ca194f5a58220b7597c8271e727f7db57f6627f277c1d86d9839acd4144e6b` | `c9734b4b`, `35882c8fe22b`; + the four, `233f5c9d4154` |
| on-0d0883f2/LATE-TEST-ANSWERS-1-CALLABLE | 19 | 1 of 4, behind `lateTestAnswers`, off. As `on-c9734b4b6/` in every line of code and test; only ledger rows and the note differ. Suites running on `480698680928` | `1ccae5cb8ff932ee23cd9784bf1269556ed6221558646aee935b5018337f27f6` | `0d0883f2`, `95849ed5276c` |
| on-0d0883f2/LATE-TEST-ANSWERS-2-TEACHER-ROW | 19 | 2 of 4, behind `lateTestAnswers`, off. As `on-c9734b4b6/` in every line of code and test; only ledger rows and the note differ. Suites running on `480698680928` | `b238ae0a6f216147fe294bcee31cb4191c1034da2c4a86e94ef8ccc6378a5ad9` | `0d0883f2`, `6258be9a8c3a` |
| on-0d0883f2/LATE-TEST-ANSWERS-3-DEVICE-COPY | 19 | 3 of 4, behind `lateTestAnswers`, off. As `on-c9734b4b6/` in every line of code and test; only ledger rows and the note differ. Suites running on `480698680928` | `6d56435229da4240f1235c47b84ca384149010a34dc93873e16f98636f1dd660` | `0d0883f2`, `54e6fa232950` |
| on-0d0883f2/LATE-TEST-ANSWERS-4-STUDENT-WORDS | 19 | 4 of 4, behind `lateTestAnswers`, off. As `on-c9734b4b6/` in every line of code and test; only ledger rows and the note differ. Suites running on `480698680928` | `579edbd990d49837f57c6bad9a6051dd76f2991c799cbd18dedfb4a805324dfb` | `0d0883f2`, `a66558a450f2` |
| GRAPH-CALCULATOR-REDRAWS-ON-REOPEN | 20 | With the lead | `bc2c7d326ea0692d02233ab2051ffa9c086454a5fd3074aceee2067f25aac489` | `c874fbe1`, `6a620ffb853a` |
| chromebook-day-0001-submit-what-is-shown | 1 | The test alone, already inside the first patch | | |

`main` is now `6279164f`. The three waiting patches apply to it, ledger exit 0, and their suites run on these trees: Path `b0a9448b84cb`,
bell words `4dbae08c01d0`, Warm-Up words `322991a79d79`.

**The integrator's written answer on what the late-answer build touched beyond the go-ahead** (sent on by the lead, 20:01 UTC): AGREED, all of
it, on conditions. (1) The audit proves byte for byte that `startSecureExamSession` and `getStudentTestCycle` reply as on `main` with
the switch off. (2) `TestLateAnswers.jsx`, `TestCycleCard.jsx`, `useLateTestAnswers.js` and `lateTestAnswer.js` agreed, with the first load
measured by content on each slice. *Done, hashes in names blanked: slices 1, 2, 3 and 4 each identical to `main` `32a5b9bb` on every path
(sign-in 19 files, student Home 193, teacher Home 232).* (3) The tests that only learn the new name: agreed. (4) This lane adds the
data-map row for `examSessions/items` to slice 1. *Done:* the integrator's written yes for `scripts/lib/districtDataMapNotes.mjs`
line 418 (sent on 21:13 UTC), that line and nothing else, and the page as its generator writes it; in slice 1 itself, before its suite.
(5) `tests/browser/secureLateAnswer.mjs` goes into a workflow in a patch of the integrator's after slice 3 lands;
until then no workflow runs it.
**To know:** the integrator's blank-submit lane has four patches whose `SecureExamContainer.jsx` lines meet slice 3; whichever lands
second is re-cut. 
**The owner's answers** (recorded by the integrator, "Accept 213-220", about 20:30 UTC): Q215 YES, the secure Test warning reads "When time
ends, your test is turned in with the answers it has saved."; Q217 YES, the closed Warm-Up's words.

**Q215, `TEST-TIME-WARNING-WORDS`, as first cut** on `32a5b9bb` (re-cut since; see above). Its file is on both Homes' first load: 1,317 to
1,313 bytes as written, 767 to 768 compressed. The lead has put that byte to the integrator; the words are the owner's and stay.

**Late Test answers on the real build, rules and functions** (emulators, the switch on in a scratch copy only, `rig/timeUpLoss.mjs`). Finding 19 as
first driven: 0 of 6 answers kept when the connection came back after the end. Now, of 18 answers, **none lost:**

| Typed | Result |
| --- | --- |
| Online, 10, 4, 2 and 1 s before the end (5 students) | Graded |
| Offline, back before the end | Graded |
| Offline, back 5 s or 30 s after the end (4) | With the teacher, late; the student is told |
| Offline, the tab closed and opened again after the end | With the teacher, late; the student is told |
| Offline, the tab closed, another device finished the Test first (2) | With the teacher, sent by the Test's card; the student is not told (finding 25) |
| Slow line, typed 6 s before | Graded |
| Slow line, typed 3 s before | With the teacher, late; the student is told |
| Next pressed 0.3 s before the end (3) | Two graded, one with the teacher, late |

Nothing was left on the device in any of them. One more run of the tab-closed case is not counted: the driver pressed Resume once where
the page asks twice, so the Test was never finished.

**A run that does not count:** slice 4's first full suite showed 13 failures: one process killed for memory, and twelve 60-second timeouts,
on a machine this lane had overloaded by running emulators, browsers and that suite at once. The kill and two of the
timeouts are in `overloaded-run.txt`; the whole log goes when the session ends. It runs again, whole. One heavy run at a time from here.

**On the newest `main`, `870b3d781` (916 merged, so the slices sit straight on it).** The four slices are in `slice-patches/on-870b3d781/`: every
code line is the same as the tested set, and only ledger records differ, because `main` now has a record for
`testCycleFunctions.js` too. Ledger exit 0 after each. The platform files naming the code pass there, 577 of 577; the emulator test
waits for the full suites. Offered 01:16 UTC, 23 December: this is the set to land.

| Patch | sha256 | Tree on `870b3d781` |
| --- | --- | --- |
| 1 | `09f18f941a5b0f899ddbf690f5cdb354225b0657cc12e99ca9bb543563cc6526` | `f0d193de254b` |
| 2, on 1 | `ae6be49586cf5023ac2bb82db1bf28a99e833d1171f36e6a158f1c6cdc7a5ed8` | `42074991340b` |
| 3, on 2 | `52f8009b78ade3f8651c1ec683668e91c99272fd6a377789810d767f777ec103` | `b20cf10df968` |
| 4, on 3 | `9442085ac207a9ef10c294e42c8d43bc4bb74198daa0cc5ed35d5a4e3c742435` (unchanged) | `a4aa18f06c4b` |
| `TEST-TIME-WARNING-WORDS`, re-cut | `5ab63357e4758324d4aff59d0fadb2e9fe02de3c27d6887729d64e18ef24adc1` (the same file on `32a5b9bb`) | `0ff97d190a9b` |

**Full platform suites on `32a5b9bb`,** each exit 0, 0 failed, 2 skipped: slice 4 (all four together), tree `37f4e40f6777`, 22,123 tests, 22,121
pass; Q215, tree `091442b6e4c8`, 22,101 and 22,099; slice 1, tree `4c90f702c312`, 22,109 and 22,107; slice 2, tree `4256d10a0817`, 22,114 and 22,112; slice 3, tree
`c1f95413e5d7`, 22,122 and 22,120. The emulator test passes 5 of 5 on the four slices on `870b3d781`.
**ALL FOUR LATE-ANSWER SLICES WERE OFFERED TO THE LEAD FOR THE AUDIT at 01:16 UTC, 23 December.**
**`TEST-TIME-WARNING-WORDS` was sent to the lead for the audit at 00:20 UTC, 23 December,** and the lead asked for its first-load byte back. Found
and re-cut: two checks in the same function that both return nothing, joined; no words and no behaviour changed. The file is now smaller
than on `main`: 1,303 to 1,274 bytes, 723 to 722 gzip, 645 to 644 brotli, hashes in names blanked. (The sentence alone added 2 by that
measure; the "767 to 768" below was taken with the hashes in.) Tree `cd0cf7668f4b` on `32a5b9bb`. Its browser check and full suite
run again after the late-answer suites.

**Q215, audit three on the FIRST cut** (sent on by the lead, 00:23 UTC): the sentence is true in every case; the pinned test is stricter; the
browser check fails on `main` (2 of 3) and passes with the patch. It is now reading only the difference in the re-cut. The workflow lines
for the integrator are in `README.md`.
**Next, after the late-answer suites (not a finding yet: read by the audit, not driven):** on `main`, nothing seems to clear the time warning
when a teacher adds time, so "30 seconds left on this test" may stay beside a clock that says more (`ExamPrepHeader.jsx`). To be driven on
the emulators, then a polish row with a picture and the smallest fix. Nothing cut until the lead says.

**AUDIT THREE on the four slices** (its page at `66d26d98f`; sent on by the lead, 01:27 UTC, 23 December): **slices 1, 2 and 4 TAKE** (4 on the owner's yes to
its sentences); **slice 3 TAKE WITH ONE CHANGE.** Re-cut on `5f52032a5c5c`, in `slice-patches/on-5f52032a5/`; **not offered yet:** the suites are running.

| Slice | sha256 | Tree | What changed |
| --- | --- | --- | --- |
| 1 | `3728e49e06d12d1291957c80cf834a206d01afa2ceea84f9a490810bd4ae61f6` | `14b5a35ee612` | Words of its note only |
| 2 | `96d89d89963fb4990fbfa55f9882a75f3a8a78ad47218a092b1aca254f9be72f` | `fa7740dab5a4` | The teacher's row shows the answer saved in time and already graded beside the late one, so credit is not given twice (`shots/late-answers-teacher-row.png`; words for the owner) |
| 3 | `4e89439640cbaaab0999967d0e7999b60cb93af096929760027c8ba7fafd9abc` | `cdd9433b93a7` | A pause that begins after the end no longer lets later typing replace the copy fixed at the end. Two lines of `SecureExamContainer.jsx`, both this lane's own, each with the lead's yes; the first alone was not enough, shown by the new browser test |
| 4 | `c481ff1728cb04e2f89b8c953d0126cbacdfb5f9354e302cb3b5c24f8eb8d680` | `6a649c0e4ad5` | Nothing |

The earlier cuts (on `32a5b9bb` and `870b3d781`, named below by sha256) are no longer in `slice-patches/`: this set replaces them.

**The odd result, run down** (a student back online 10 seconds before the end, marked late once): not the slices and not `main`, but this lane's
new closed network, in which the browser always believed it was offline and so never saved on coming back. With the rig mended the save
leaves at once and is graded: 9 of 9 with the slices, 6 of 6 on `main`. The slices are not held by it.
The shared rig (`claude/lane-safari-firefox-walk`, `e502f146b`) and this lane's now agree: a closed network where the browser says it is online and
nothing can leave. They differ only in the dead-end card (theirs a bridge, this one a tap), and this lane has taken over their check
that the browser says it is online (`rig/proveBlock.mjs`).

**Owed to the data map:** `hasLateAnswer` on the session, `scripts/lib/districtDataMapNotes.mjs` line 410; asked of the integrator by line (`README.md`).

**On `main` `5f52032a5c5c`, before that re-cut** (the lead's ask, 01:16 UTC, 23 December; all four slices received, set B with audit three): the same files apply,
ledger exit 0 after each. Trees: slice 1 `e94ed28220f9`, 2 `175705a20410`, 3 `e7b7347f2f88`, 4 `0a1a89a7daa4`; Q215 `4a3bfd2fd690`. Queued there, one at a
time, after the blocked drive: Q215's browser check, the full suite on all four slices together, Q215's full suite.

**Audit verdict on the late-answer slices as first sent** (sent on by the lead, 19:53 UTC; every change below ruled to be made).

- **Slice 1: TAKE WITH TWO CHANGES.** (1) The stored end was wrong if a teacher paused the Test just after its time ran out: the pause
  stays on the Test turned in, and the end moved forward with the clock. Driven through the real functions, 3 days late read "4
  minutes after the end", and 30 days late was accepted. The audit's own fix needed `secureExam.js`, outside the go-ahead.
  *Mended without that file:* the end is asked for as at the moment the pause began. (2) `integrationFixtureNamespaces` was red:
  the emulator test used the shared `cert_` families. *Mended:* its own prefix.
- **Slice 2: the code reads right; TAKE once 1 is mended and its own run is reported.**
- **Slice 3: THREE FAULTS, not yet.** (1) `districtFeatureEnabled` is async and both new places compared it without `await`: with the
  switch on, nothing was ever kept or sent. (2) With the switch **off**, an account that call refuses left a rejected promise with nobody
  listening; `districtWrappedTestCycle` was red. *Both mended:* one helper, `await` inside try/catch, false on error. (3) The lane's own
  test released every student's results (`studentId` for `studentIds`). *Mended.* (4) With the device's storage full, the Test's
  card deleted the only copy. *Mended:* a draft goes only once its copy is kept, and a test holds it. Also the browser test's stand-in
  server said the switch was on by itself. *Mended:* it says what a shared fixture holds, and the emulator test holds the real
  callable to that fixture.
- **Slice 4: the words are right; it waits on 3.**
- **Added to the note:** a late answer is never graded and MathMaster cannot tell when it was typed; the teacher decides. And that the card can
  send twice at once: the server keeps the first.
- **The lesson, in force from here:** nothing goes to the lead before every test written for it has run and the platform files naming the
  code are green, and each message says so. The first cuts were sent with emulator tests that had never run.

**Go-ahead for the late-answer build** (the integrator's, in writing, sent on by the lead at 19:06 UTC): the owner said yes to all
three questions (Q197). Files: `functions/testCycleFunctions.js`, `functions/shared/districtServerFeatures.mjs` in place of
`districtFeatures.mjs`, the one entry in `functions/shared/districtFeatureGate.mjs`, and the named lines of `SecureExamContainer.jsx`
(kept small: the blank-submit lane cuts after this). The flag on the session and the two extra refusals are agreed. Each slice is
cut on the `main` of the moment, and names it. Plan: `late-test-answer-design.md`.

Waiting on the lead's word, nothing cut: finding 23 (large text; the accessibility lane is taking a second look), finding 19 (`time-up-offline-note.md`: the exact words, and keeping the device's
copy). `told-plainly-proposal.md` and `test-next-while-offline-design.md` stay proposals.

## Polish notes

Raised only, newest at the top. "Demo school" is the made-up fixture school on local builds and emulators.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| New student view, laptop, an equation question (Warm-Up or exit ticket) | "Open Work View" sits on the top right corner of the answer box and hides part of its edge (`shots/work-view-over-the-answer-box.png`) | yes | student, visitor |  | plain test school, "Solve 2y = 10 for y.", tree `c6c9d6f60185` |
| Live Challenge, a round everyone got wrong, and the final screen | "You tied for 1st of the 2 who answered" and a large "T-1st" beside "not correct"; at the end "tied for 1st" with 0 correct answers. The student walk's patch 5 is about places without points; whether it covers this game was not checked | yes | student, visitor |  | two made-up players, tree `c6c9d6f60185` |
| Exit ticket finished with time left | "Exit ticket open · 2 min" stays above "Question complete" | no | student |  | plain test school, tree `c6c9d6f60185` |
| A question, laptop: a notice comes while the calculator is open | "That question has moved" lies over the calculator's lower keys until it goes | no | student |  | plain test school, together tree `8eea5d13fa45` |
| Once the late Test answers switch is on: the teacher's list "Answers that arrived after the close", and the Test's own row | Two places for late answers, and neither says which work it covers. The list holds ordinary work only, so the new view can say "No answer is waiting." while a Test row says "1 late answer, in Actions" | no (the switch is off for every district) | teacher | `src/components/teacher/LateAnswersPanel.jsx`; `src/components/teacher/TestCycleControls.jsx` (slice 2) | none: read in the code of main `df50a21a8c9c`, not seen in a browser |
| What the student has open stays open (findings 28 and 29) | Row 47 | yes | student, visitor | `slice-patches/on-37c44e45/` | |
| ~~A Warm-Up question after the Warm-Up closed, for a student with large text~~ | **No longer so on main `0d0883f236ff`** (measured in CI's fonts): the sentence now sits above the answer box, in full view and clear of the toolbar (`shots/warmup-closed-large-text-ci-fonts.png`) | no | student |  | demo school, first seen on main `32a5b9bb` |
| ~~The same closed Warm-Up, any student~~ | **Changed on main `45f9341d7e24` (#954), read in its style sheet, not yet seen in a browser:** a closed section's answer box is now grey with a dashed edge. Before: it looked open, bright blue border, cursor-ready | no | student | `src/index.css` | demo school, first seen on main `32a5b9bb` |
| A question left alone for 2 minutes | A dark page and "Are you still working?" in red, over work already marked "Question complete" | no | student | `src/app/student/studentShellViews.jsx:265` | demo school, main `32a5b9bb` |
| New student view: Home, and every place | Two sets of navigation at once: the new rail, and six coloured buttons for the same six places (`shots/new-view-home.png`) | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: the rail beside the page | One place, two names: My Path and My Math Path, Rewards and My Rewards, Tests and Tests & Exams | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: Home | "All work saved" twice, top right and under the buttons | no | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: Grades, My Path, Rewards | The page's name two or three times: top bar, the way back, the page's own title (`shots/new-view-my-path.png`) | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: Home, Rewards | The student's name and period in the dark bar and again in the page | no | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: top of every page | A white bar, a dark blue bar, then the page's own header: about 290 pixels of a 768 screen before Home's first useful line | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: My Path | Centred text on the left half, left-aligned labels below, and a page width unlike the other places | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: Grades | "What changed" and "Ways to raise your grade" are two boxes that touch, one title bold and one not | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: a lesson question | The top bar scrolls away as the question opens, so the way back is not on screen | no | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| Grades and Rewards, both views | "Your class is not connected to TEAMS yet." One district's gradebook, unknown to a visitor from another | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| Everywhere, both views | Coloured emoji beside drawn icons | no | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| Any question that is an equation to solve (classwork, Warm-Up, exit ticket) | An empty pale rounded square under the title, like a picture that did not load (`shots/words3-warmup-with-and-without.png`) | yes | student, visitor |  | demo school, main `53cb8403` or earlier today |
| The same questions | The title "Literal Equations" over "Solve 2y = 10 for y.": the lesson tool's name, not the student's | yes | student, visitor |  | demo school, main `53cb8403` or earlier today |
| The same questions, the answer box | "type expression for y": no capital letter, and it asks for an expression where the answer is a number | yes | student, visitor | `src/LiteralGrader.jsx:58` | demo school, main `53cb8403` or earlier today |
| Exit ticket, on opening | Three invitations to do what the student is doing: "The exit ticket is open now", "Start the exit ticket", and a pop-up saying "start now" | yes | student, visitor |  | demo school, main `53cb8403` or earlier today |
| Exit ticket with one question | "Answer all 1 question before the timer reaches zero." | yes | student, visitor | `src/app/student/assignmentWorkspaceView.jsx:984` | demo school, main `53cb8403` or earlier today |
| The bar over an exit ticket question | "Exit ticket (DOL)": DOL is staff shorthand | no | student, visitor |  | demo school, main `53cb8403` or earlier today |
| Any page with the large-text support on | The toolbar's words double and take two rows; the question stays the same size (findings 18 and 23) | yes | student, visitor |  | demo school, main `53cb8403` or earlier today |
| Any question while offline | "Device reporting unavailable (callable-internal); locally saved work is unchanged." (finding 7) | yes | student | `src/app/student/assignmentWorkspaceView.jsx:1614` | demo school, main `53cb8403` or earlier today |
| A Test, "Submit test" while offline | One word: "internal" (finding 16) | yes | student |  | demo school, main `53cb8403` or earlier today |
| The sign-in page | "interactive graphing and daily exit tickets (DOL) — on whatever device is in front of you.": selling words on a page students see daily | no | student, visitor |  | demo school, main `53cb8403` or earlier today |
