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
| 05-A, cut again (second round, below) | `bca72b7b2e98f84f587e8866511f53689d2c87211892334aa149f57dfdaaad0f` | main `32a5b9bb4` | `42f9589e562c` (matches) | **TAKE**, with 05-C; what was owed is done |
| 05-C, cut again | `7ad6706bbf647e8f0515d74932f88419f05f9a6c2d0f14846600ad6da2518d8f` | that 05-A | `5ebb5aebdc51` (matches) | **TAKE**, with 05-A; the test owed is there and goes red |
| 05-A-on-SV-4, 05-C-on-SV-4, SV-1c-on-05-C | `44420841e744`, `45e53d65a418`, `0213e3480fe8` | the landing base `1494b09497d0` | `f4ac63df48fd`, `f33b635b4839`, `67efa528a2f0` (all match) | Rebuilt as the base for E and F; same lines as the cuts above |
| 05-D | `66bbe350fa56` | SV-1c | `5860ba17b64d` (matches) | Audit seven's; rebuilt here only as a base |
| 05-E short window | `880a2bc7560317782072cd4434805c0807b59ac059bccd5e62af2fa2700a8b55` | 05-D | `a7670bf209a7` (matches) | **TAKE**, with 05-D; two small tests owed |
| 05-F follow-ups | `13363c8f0505877c448cec5cfa870f5767e22693bf0b262a479fbd33397abfb9` | 05-E | `11412b4f3f46` (matches) | **TAKE**; one test owed, one limit to know |
| 05-G larger text once | `8cf91b5470fc3d78d7c0afd78393da2dbadab815e98ca3c287d264b49720d186` | 05-F and A11Y-M | not rebuilt | **NOT YET**: nobody has put A11Y-M under this stack |
| SV-6-1 places | `985cffa650cc9532724c93e11bbf0e02523cda9f2918a77c5533bd95a5d3626d` | combined copy, row 22 (`6a4dc8242e88`) | `f1c008b32d4a` (matches) | **TAKE WITH CHANGES** (three, below), only together with SV-6-2 |
| SV-6-2 mount | `231e4621809747ece606dd48b685fe2186b88553957d6146927d69ba028474d1` | SV-6-1 | `1f27785897d8` (matches) | **TAKE WITH CHANGES**, the same three |
| SV-6-3 first-load check | `3cc25c2114f156486e7ac6fc1ab3efd6840de93fd8c19aa6f5ff2335f341373d` | the lane's SV-4-3 copy (`4a7f6e4a752c`) | `14c8008c84b4` (matches) | **TAKE** |
| SV-4-3 (the places lane's copy, `f763f53149f7`) | | SV-6-2 | `4a7f6e4a752c` (matches) | No verdict: built and counted, not read hunk by hunk |
| LC-19 step 1, the careful clock | `5df6767481e006675767b5c7c8d8f5bb617773a0c9c92b05f866f2459877e753` | main `32a5b9bb4` | `253bf8adaeb2` (matches) | **TAKE WITH CHANGES** (two, below), switch off |

**First load: 0 bytes added by any patch here with its switch off.** Each builds to the same files as the tree under it.
With the new student view's switch ON (nobody has it on), the counts are in "Second round" below: the owner's yes by number
is needed before that switch is turned on, not before these land.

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

## Second round, 22 December: 05-A and 05-C again, 05-E, 05-F, 05-G, and slice 6

Every patch was fetched from its lane's branch, its sha256 checked, and the whole landing order rebuilt here from main
`32a5b9bb4`: all 26 trees match the lanes' numbers. Two stacks were built: the question frame lane's own (landing base, A, C,
SV-1c, D, E, F) and the places lane's combined copy (rows 1 to 26).

**One thing the integrator should know first.** With every switch off, the landing base does not build to main's files:
`App` differs by 5 characters. That is TV-1 (`!secureExamActive &&`, today's places hidden over a practice test), a change to
today's view and not a fault of any patch read here. Every tree above it builds to exactly the landing base's files (783
files, `diff -r` 0, fixed build stamp), so each patch below adds nothing with the switch off. Also: one test,
`switchLedger.test.mjs` ("key order"), fails on the landing base and on A-on-SV-4 and C-on-SV-4, and passes from SV-1c
on. The question frame lane says the same.

### 05-A and 05-C, cut again

What changed since the cuts read above, by diffing the patch files: one style rule (Hide task), its browser check, the
"Daily classwork" test, the ledger record that #900 also makes, C's test, and then the order of two ledger lines. Nothing else.

| Owed | Now |
| --- | --- |
| Cut again on current main | Applies on `32a5b9bb4`; trees `42f9589e562c` and `5ebb5aebdc51` |
| "Hide task" lay under Submit beside an open calculator | Fixed. Put back, the browser check goes red ("Hide task is on the task and nothing is over it") |
| No test for "Daily classwork" on a lesson with none | There. Put back, 1 of 15 fails |
| No test that the top bar's way out is the question's own (C) | There. Put back, 1 of 16 fails |
| The strip at 200% zoom | Moved to 05-E, below |
| Tab reached the tools before the work | Moved to 05-F, below |

Run on the cut before the ledger lines were reordered (`bdbfc623`, tree `0d5b69cc`): switch ledger exit 0, lint exit 0,
first load within baseline, and A and then A with C both build to main's own files (783, `diff -r` 0). The newest cut
differs from that one only in two lines of one ledger file, so the builds were not run a third time; `switchLedger.test.mjs`
passes on it (14 of 14).

**Verdict: TAKE both, together.** The lane says its own full suites are still running and it will call the cuts final when
they end; these verdicts are for the checksums in the table and no others.

### 05-E, the short window

Read: every hunk (one `<span>` in `StudentQuestionFrame.jsx`, 31 lines of style, the browser checks).

| Check | Result |
| --- | --- |
| Tree | `a7670bf209a7` on D (matches) |
| Switch-off build | The same files as D's and as the landing base's |
| Switch ledger | Exit 0 against main. Against its parent alone it exits 1: a new file's record is counted from main, so the ledger can only be run over the whole stack |
| Lint | Exit 0 |
| The frame's platform tests | 16 of 16 |
| The lane's browser check (run on F) | 263 of 263 |
| `newStudentViewSecureTest.mjs` (run on F) | 193 of 193 |

Driven by keyboard at 683 x 384 (a 1366 x 768 Chromebook at 200%) and 546 x 307 (250%): no places and no top bar over the
work, one way out, every button of the strip inside the window, no sideways scroll, More opens and Log Out is reached by
Tab and seen. This is the fault found on 05-A; it is fixed. Tab order and headings there are the same as today's view at
that size (checked side by side).

Faults put back: the places and top bar left on in a short window, red; the References column rule, red; **the strip's
full-screen button given its words back, green; More's minimum width, green**. Two small checks owed; neither blocks.

**Verdict: TAKE, with 05-D** (the lane and audit seven say D alone fails one check at 683 x 384 until E).

### 05-F, the follow-ups

Read: every hunk. One word in `assignmentWorkspaceView.jsx` (`late`, inside the fold), 5 lines in the frame, 11 of style.

Trees, build, ledger, lint, tests and browser checks as for E (tree `11412b4f3f46`).

Driven: the due time is on the screen at 1366, 683, 546 and 390 wide. Tab going task, work, tools at 1366 x 768, and
nothing said with no due date, rest on the lane's checks, each of which went red below.

Faults put back: Tab order, red; `late` not handed over, red; "No due date" said, red; a long heading under Open Work
View, red; the due line not wrapping, red; **the rule that leaves one main heading for a screen reader, green** (no check
reads it; four other checks timed out in that run from load).

**One limit to know.** The Tab order is set by the style `reading-flow`, which only Chrome 137 and later obey. With that
rule taken out the order is tools first. So on an older Chrome, and on any Safari or Firefox, Tab still reaches the tools
before the work. Chromebooks that update are fine. Not tested here on any browser but this Chromium.

**Verdict: TAKE.** One test owed (one main heading).

### 05-G

Read only. It removes two larger-text rules that A11Y-M is meant to make unnecessary. Its base is F with A11Y-M under it;
the lane has not built that and neither has this audit. **NOT YET**: it needs the accessibility lane's M in the landing
order first, then a look at the tools column and the phone's dock at larger text.

### Slice 6: SV-6-1, SV-6-2, SV-6-3 (My Path, Recovery, the Test Cycle, Tests, Rewards)

Read: every hunk of product code in all three; the tests were read where a fault was planted.

| Check | Result |
| --- | --- |
| Trees | `f1c008b32d4a`, `1f27785897d8`, `14c8008c84b4` (match) |
| Switch-off build | SV-6-1, SV-6-2 and SV-6-3 each build to the same 783 files as the tree under them |
| Switch ledger against main | **SV-6-1 alone exits 1 (5 hunks with no box)**; exit 0 from SV-6-2 on. They must land together |
| Lint | Exit 0 on each |
| The eight test files the patches touch | 125 of 125 |
| The lane's browser driver, 1366 x 768 and 390 wide, light and dark | 405 of 405 on a quiet machine. A first run beside the full suite had 6 timeouts, all at "Start Corrections" |
| `newStudentViewSecureTest.mjs` | 193 of 193 |
| Full platform suite, `npm run test:platform`, on tree `14c8008c84b4` (so with E and F in it) | 22,242 tests, 22,239 pass, 1 fail, 2 skipped. The one is `testsAffected.test.mjs`, which fails on plain main in this shallow copy |

**First load, exact, gzip bytes, counted by SV-6-3's own check.** A student's Home:

| Build | Bytes |
| --- | --- |
| Switch off, main | 707,552 |
| Switch off, after SV-6-3 | 707,528 |
| Switch ON, before slice 6 | 751,678 |
| Switch ON, after SV-6-2 | 751,849: **slice 6 adds 171** (58 to a teacher's Home) |
| Switch ON, after the lane's SV-4-3 copy and SV-6-3 | 737,779: **30,251 more than today**, all slices together |

With the switch on, the first-load check then fails (35.5 KB over its baseline), as it should: the owner's yes by number
is needed at that point. The lane's page says 736,145; this count is 1,634 higher and the difference was not traced.

Driven by keyboard alone at 1366 x 768 and 390 x 844: My Path, Tests, Rewards, the Test Cycle page, Corrections and
back, a Recovery question and back. Focus is always on something seen, with a ring; one way out everywhere; no sideways
scroll; no page error.

**Changes owed (none is seen with the switch off):**

1. **A Recovery question in full screen has no button to leave it.** At 1366 x 768, Tab to "Full screen" in the top
   bar, Enter: the top bar goes, and nothing on the screen says "Exit full screen". Esc is the only way out. An
   assignment question has the button in its strip; a place's question has no strip. By the code's own note the choice is remembered on the
   device, so a later press takes the student back there (read, not driven).
2. **Focus is lost on that press.** After Enter on "Full screen" the focus is on the page, on nothing.
3. **A screen reader hears two main headings in a Recovery question** (the frame's own, and today's "Exit ticket
   Recovery"). Today's view has one. The driver's "a heading" check does not count them.

**Faults put back:** 12 of 12 red in the node tests (a box with no frame, the screen drawn afresh, a style outside the
frame, a style outside the box, a box that fails taking the screen with it, the way out pressing the wrong button, the
box in the first load, a fold dropped, a mark outside a fold, the new Home not counted, a teacher counted with the
student's Home, the grade-words rule). In the browser: a grade not masked, red; a way out not marked, red; two ways out,
red; **Recovery's Previous not handed to the phone's dock, green in the node tests and in the driver**. One test owed.

**Verdict: SV-6-1 and SV-6-2, TAKE WITH CHANGES** (the three above, and the one test), landed together.
**SV-6-3: TAKE.**

### Not checked in this round

- The full suite on the question frame lane's own shorter stack, or on the newest A with C on main: it was run once, on
  the combined order after SV-6-3.
- SV-4-3 hunk by hunk; SV-6-4 and SV-6-5 (Live Challenge's way out).
- A real Chromebook, a screen reader's own speech, Safari, Firefox, a touch screen.
- A switched-on build with a student who has not opted in, against a switched-off build: the lane compares against
  "today's view" inside a switched-on build.
- A teacher's preview of a Test Cycle after the same page has shown a student's place.
- Grades 6 and 7 without a calculator in a Path session: the lane's driver passes it; not driven by hand.
- Nothing was written to any real data; every run used the made-up school.

## Polish notes

Raised only; none holds a patch.

| Screen | What a person sees | Why it reads unfinished |
| --- | --- | --- |
| A question, tablet or zoomed laptop (05-C) | Two ways out at once, "‹ Home" in the top bar and "←" in the strip under it | The same door twice, a row apart |
| A question, laptop (05-A) | The strip's way out is a bare arrow with no word | Every other control in the strip has its word |
| A question with a calculator docked (05-A) | A sliver of "Hide task" shows above the tools column | See change 2 |
| A question at 200% zoom (05-A) | The strip's section name is hidden under "Previous", and "More" is squeezed to "M" | See change 3 |
| Live Challenge setup, careful clock on (LC-19) | "Time per round: 45 seconds" above a line saying each question gets the time it needs | The choice names seconds no round runs |
| A question, laptop (05-D with 05-A) | Two "Full screen" buttons at once, one in the top bar and one in the strip under it | The same control twice, a row apart |
| A question at 250% zoom (05-E) | More's panel runs 32 pixels below the window until it is scrolled | The last line looks cut off |
| A Recovery question, full screen (slice 6) | No "Exit full screen" anywhere | See slice 6, change 1 |
| The Test Cycle page, laptop (slice 6) | A narrow card in the middle of a wide page; My Path beside it fills the width | Two places of one app at two widths |
| A Recovery, phone, opened or left (today's view too) | Focus is on the page, not on the heading | Not this slice's; the same today |
