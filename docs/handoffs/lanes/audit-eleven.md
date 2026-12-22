# Audit eleven: verdicts

Second independent audit lane for the new student view, sharing audit seven's queue. Every number here is this lane's own
unless it says otherwise. No product code is changed here; what is owed is listed for the lane that made the patch.

**22 December.** Audit seven's answer reached this lane an hour late, after 05-A and 05-C had been read as the brief's
default. **Audit seven holds 05-A, 05-C and 05-D**; what is below on them is a second read, for it and the integrator to
use. This lane's queue: SV-4-3, the places lane's slice 6, and 05-E, 05-F and 05-G, each when its lane calls it final.
LC-19 step 1 was taken from audit ten on the integrator's word.

| Patch | sha256 | Base | Tree | Verdict |
| --- | --- | --- | --- | --- |
| 05-A question frame and Tools sheet | `6148989e975355ee32b4b2a3d8198d36cc83b85e4a095d60bb5bf1a2cbcbd3d2` | main `53cb8403c` | `e055086f6b57` (matches the lane's) | **TAKE WITH CHANGES** (four, below) |
| 05-C the Up place | `45c92eba8a83de5d94986d9e6c15e0f0f4e6f9554b89da68835939330932e213` | 05-A | `d57eb847afab` (matches) | **TAKE WITH CHANGES** (one test), with 05-A |
| 05-A-on-SV-4 | `83cf6c7172848b96083aea110ff477e0d5c91a4536357525b4c3a1146edfccbc` | SV-3 and SV-4 | not rebuilt | No verdict: see "Not checked" |
| 05-D, 05-E, 05-F, 05-G | | | | Not audited: the lane calls them not final |
| LC-19 step 1, the careful clock | `5df6767481e006675767b5c7c8d8f5bb617773a0c9c92b05f866f2459877e753` | main `32a5b9bb4` | `253bf8adaeb2` (matches) | **TAKE WITH CHANGES** (two, below), switch off |

**First load: 0 bytes added by any patch here.** With its switch off, each builds to main's own files.

## 05-A

**What I ran**

- Applied on main `53cb8403c`: tree `e055086f6b57`. On main `4d3a1e29f`: tree `a93b7a3efbd1`.
- **On main `32a5b9bb4` (now) it does not apply.** See change 1.
- Switch off, built twice with the build stamp held fixed (`VITE_MATHMASTER_GIT_SHA`, `VITE_MATHMASTER_BUILT_AT`): 783 files, `diff -r` against main `53cb8403c` empty. Without the fixed stamp every file differs; that is the stamp, not the patch.
- `node scripts/switch-ledger.mjs --base 53cb8403c --head HEAD`: exit 0, every hunk boxed. Lint: exit 0. First-load check: within baseline.
- Its own tests (`studentQuestionFrame`, `forcedColorsStylesheet`): 42 of 42.
- **Full platform suite**, `npm run test:platform`, on 05-A over main `4d3a1e29f` (tree `a93b7a3efbd1`): 22,107 tests, 22,104 pass, 1 fail, 2 skipped. The one failure is `testsAffected.test.mjs` ("a real sample was checked (0)"). It fails the same way on plain main `4d3a1e29f` here: this container's clone is shallow and holds no past pull requests. It is not the patch's.
- The lane's keyboard check (`tests/browser/newStudentViewQuestion.mjs`, development build, switch forced on): 192 of 193 on 05-A alone. The one miss is the check that needs 05-C, as the lane says. With 05-C: 193 of 193.
- By hand, Chromium, keyboard only, no touch, 1366x768 and 390x844: the Tab order; full screen on and off by its button; the graphing calculator docked (it does not cover the work; focus goes in, Escape closes it and focus returns to its button); the phone's Tools sheet (focus stays inside, Escape returns it to Tools, a tool pressed closes the sheet and focus comes back to Tools after); leaving a question in full screen (full screen ends, nothing of the layout is left on the page); no sideways scroll.

**Read, hunk by hunk.** The frame mounts in one place, an ordinary question of an assignment, never in a preview, a STAAR section, or for a student not opted in. It holds no answer, check, hint or grade. The grade lines it shows use the header's own conditions (a held grade and a grade hidden in Classroom are not shown). The navigator's fold it presses is not saved anywhere. Nothing is written to stored data.

**Changes owed**

1. **Cut it again on main.** Main is `32a5b9bb4`. #900 added `docs/plans/switch-ledger/src/components/assessment/GraphingCalculatorPanel.jsx.json`, which 05-A also creates, so `git apply` refuses. Every other hunk applies. #900 also moved lines in `GraphingCalculatorPanel.jsx`, so the record's places need checking.
2. **"Hide task" goes under Submit when a calculator is docked.** 1366x768, columns: open `classwork/1`, Tab to Graphing calculator, Enter. "Hide task" is then at 1265 to 1340 across, 233 to 277 down, behind the tools column; Submit covers it. A keyboard student's focus on it cannot be seen, and a pointer cannot press it.
3. **At 200% zoom on a 1366x768 screen (683x384) the strip does not fit.** "Show progress" is cut by the window edge and "Full screen" is wholly off the window, with no scroll to reach them. Today's view fits at that size. The lane's 05-E is written for this; 05-E must be in before the switch is turned on, and the lane's page should list this as a known gap until then, as it does the two for 05-D.
4. **Tab reaches the tools before the work** (Scratchpad, the calculator, References, Hint, More, then the answer box). The lane says today's order is the work first and that 05-F restores it; I did not compare with today's view. The same condition as 3.

**Planted faults: 17.** 14 turned the node tests red. Of the other three:

| Fault | Node tests | Keyboard check |
| --- | --- | --- |
| The workspace's Next wired to Previous | green | red ("› in the dock goes to the next question") |
| Full screen left on when a question closes | green | green |
| "Daily classwork" given to the frame on a lesson with none | green | green |

Suggested tests for the last two. 05-D rewrites the full-screen code and tests that case.

## 05-C

- Tree `d57eb847afab` on 05-A. Ledger exit 0, lint exit 0. Switch off, 05-A with 05-C builds to main's files (783, `diff -r` empty). Applies on 05-A over main `4d3a1e29f`.
- By hand at 1366x768: the top bar's way out is reached by Tab, Enter leaves the question to Home, and the question's layout is gone from the page.

**Owed: one test.** I made the top bar's way out call the frame's own `go()` in place of the question's `leave`. The node tests (47) and the keyboard check's frame part (60 of 60) all stayed green. The question's `leave` is what saves the student's work before leaving (`flushAssignmentActivity`), so a test should hold that the top bar calls it. Whoever cuts 05-C again owes it.

## LC-19 step 1, the careful clock (Live Challenge)

Switch `LIVE_CHALLENGE_CAREFUL_CLOCK`, off as shipped. Lane: `claude/lane-live-challenge-game-design` at `d9782af12`.

**What I ran, all on tree `253bf8adaeb2` (the patch on main `32a5b9bb4`)**

- **Switch off, the build is main's.** Both built with the stamp held fixed: 783 files (counting `dist/.vite/manifest.json`; the lane's note says 782), `diff -r` empty. First-load check: within baseline.
- **Switch off, the server answers as main does.** My own script, not the lane's, ran on main and on the patch: the round opening and the import check for all 3,200 playable seed questions and 49 races at seven settings, timed and Pace; the candidate list for each course at eight settings; the length a submission is scored on, for 105 stored values; the setup choices, the authoring words and the replay line. 91,227 outputs, one sha256 on both (`306e6d5d…`).
- **The one change not behind the switch** (a submission is timed on the round's stored length, no longer cut to 120): the same for every stored value up to 120 in that run. By reading, main has one writer of that length and it never passes 120.
- Ledger exit 0, lint exit 0.
- The patch's tests and the four it edits: 69 of 69. The edits move four source-text assertions to the new text and add four more; none is loosened.
- **Emulator:** `npm run test:challenge-finish` (every `tests/integration/*.test.mjs`, real Firestore emulator): 677 of 677.
- **Full platform suite**, `npm run test:platform`: 22,115 tests, 22,112 pass, 1 fail, 2 skipped. The one failure is `testsAffected.test.mjs`, the shallow-clone failure described under 05-A; it fails the same on plain main `32a5b9bb4` here.
- **A real browser round, switch on** (the lane ran none). On a local copy with the constant set to true and the harness told the same: `tests/browser/liveChallengeTeachingQa.mjs`, the real server behind the emulator, one student at 1366x768 and one at 390x844 with extended time, three bots, three rounds and a Second Chance. 66 checks pass. Its 2 findings are console errors from this container's blocked network (a 403 on an outside address). Rounds ran on the question's clock (1:30 on round 1 where the setting was 20), and the extended-time student's clock ran half as long again (82 seconds against 54).
- **The teacher's setup, switch on**, in the teacher harness at 1366x768 and 390 wide: "Time per round" offers 45, 60 and 90, the help line is drawn, the arrow keys change it, Pace Race disables it and shows the Pace sentence. No sideways scroll.

**Planted faults: 24.** 22 turned the patch's tests red. The two that stayed green are change 2.

**Changes owed**

1. **Switch on, a round has no upper limit.** In the bank the longest is 300 seconds (`mm_A2_7D_v2_synthetic-sign-error-full-repair`, at 90 or 120). At the 45 setting, 61 of 3,249 questions run over two minutes and 2 over three. A question that records 500 steps opens a round of 9,765 seconds and is scored on it. A 3,000-word prompt opens 2,030 seconds, and the import check answers "ok", because the limit on reading is a share of a round that now grows with the words. A ceiling and a test are owed before the switch is turned on. The number is the owner's.
2. **Nothing but a build comparison holds two screens still with the switch off.** I drew the teacher's help line without the switch (`LiveChallengeTeacher.jsx`), and dropped the dry run's fold (`ChallengeDryRun.jsx`). Every test stayed green. A test is owed that each folded line in the five changed files under `src/` reads the build's constant.

**For the owner and the lane, switch on** (not faults in the code)

- The setup says "45 seconds" for a choice under which no round runs 45 seconds. The help line explains it; the choice itself still reads as a promise.
- `liveChallengeClassMemory.mjs` is not touched, so a remembered game would still read "10 × 45 s" and suggest "try 60 s rounds". Read, not driven.
- Nothing tells the teacher how long the game will be. The lane's note says ten Algebra II rounds go from about 4 minutes of clock to 18 to 20.
- The patch and LIVE-CHALLENGE-LEVEL-NOT-ASKED both create `docs/plans/switch-ledger/functions/liveChallengeFunctions.js.json`. The second to land will not apply as cut (the same clash 05-A now has with #900).

**Not checked:** a Solver Race or a dry run in a browser (the teacher harness stubs those callables); the projector; a screen reader; a real class; the careful seconds themselves, which are estimates no class has timed.

## A secure Test or practice test (05-A and 05-C)

Read only, not driven: nothing in 05-A or 05-C draws outside an ordinary assignment question, a STAAR section keeps its own screen (removing that condition turns a test red), and the frame takes back what it told the top bar when the question closes (removing that turns a test red). The secure-Test leave check (SV-0 and TV-1) is not on main and was not run on this cut.

## Not checked (05-A and 05-C)

- 05-A-on-SV-4: its checksum matches the lane's and it differs from 05-A in one hunk's context lines only. I did not rebuild its tree, which needs SV-3 and SV-4.
- 05-D to 05-G.
- A real Chromebook, a screen reader, a live account, a production build with the switch on (the browser checks use the development build).
- High contrast, large text and dark mode by hand (the lane's check covers them and passed here).
- The keypad calculator by hand (only the graphing one).
- The full suite on main `32a5b9bb4`: the patch does not apply there.

## Polish notes

Raised only; none holds a patch.

| Screen | What a person sees | Why it reads unfinished |
| --- | --- | --- |
| A question, tablet or zoomed laptop (05-C) | Two ways out at once, "‹ Home" in the top bar and "←" in the strip under it | The same door twice, a row apart |
| A question, laptop (05-A) | The strip's way out is a bare arrow with no word | Every other control in the strip has its word |
| A question with a calculator docked (05-A) | A sliver of "Hide task" shows above the tools column | See change 2 |
| A question at 200% zoom (05-A) | The strip's section name is hidden under "Previous", and "More" is squeezed to "M" | See change 3 |
| Live Challenge setup, careful clock on (LC-19) | "Time per round: 45 seconds" above a line saying each question gets the time it needs | The choice names seconds no round runs |
