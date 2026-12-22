# Audit eleven: verdicts

Second independent audit lane for the new student view, sharing audit seven's queue. Every number here is this lane's own
unless it says otherwise. No product code is changed here; what is owed is listed for the lane that made the patch.

**22 December, 19:56 UTC.** Audit seven and the question frame lane had not answered when this was written, so the first
two patches are the ones the brief names: 05-A and 05-C. Audit seven read an earlier 05-A (`72d3f394`); this is the cut after it.

| Patch | sha256 | Base | Tree | Verdict |
| --- | --- | --- | --- | --- |
| 05-A question frame and Tools sheet | `6148989e975355ee32b4b2a3d8198d36cc83b85e4a095d60bb5bf1a2cbcbd3d2` | main `53cb8403c` | `e055086f6b57` (matches the lane's) | **TAKE WITH CHANGES** (four, below) |
| 05-C the Up place | `45c92eba8a83de5d94986d9e6c15e0f0f4e6f9554b89da68835939330932e213` | 05-A | `d57eb847afab` (matches) | **TAKE WITH CHANGES** (one test), with 05-A |
| 05-A-on-SV-4 | `83cf6c7172848b96083aea110ff477e0d5c91a4536357525b4c3a1146edfccbc` | SV-3 and SV-4 | not rebuilt | No verdict: see "Not checked" |
| 05-D, 05-E, 05-F, 05-G | | | | Not audited: the lane calls them not final |

**First load: 0 bytes added.** With the switch off, 05-A alone and 05-A with 05-C each build to main's own files.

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

## A secure Test or practice test

Read only, not driven: nothing in 05-A or 05-C draws outside an ordinary assignment question, a STAAR section keeps its own screen (removing that condition turns a test red), and the frame takes back what it told the top bar when the question closes (removing that turns a test red). The secure-Test leave check (SV-0 and TV-1) is not on main and was not run on this cut.

## Not checked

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
