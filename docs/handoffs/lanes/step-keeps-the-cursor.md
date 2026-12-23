# A step keeps the cursor while the student types in it

**My patch is withdrawn. Use `step-keeps-the-cursor` (sha256 `f049628af943`) on `claude/lane-review-teacher-first-hour`,** which audit three has accepted. It was finished before mine, and I did not know of it. It covers more:

| | Theirs | Mine |
| --- | --- | --- |
| The secure Test fault, Step Algebra included | cured | cured |
| My Math Path, a digit typed and taken back | cured | not touched |
| A Test reopened with its step done and no answer yet | by its code, the cursor goes to the answer box, as on main | the student clicks or tabs to it |

**One thing of mine is offered on top of theirs:** `slice-patches/step-keeps-the-cursor/STEP-CURSOR-platform-test.patch`, a test only, sha256 `ba020190cc8a4ccd6c9ba3d06804c0f8dc31a760a220cf06412f4f4b093d56b9`. It holds the secure Test part of the fix in the platform suite, where theirs holds it in browser checks and one check of the source text. On main `0d0883f236ff` with their patch the tree is `7bbb45bd23aba0718ff1c17651f3a25149362b3c`. Its 4 tests pass there, and 2 go red when their secure line is put back to main's. Ledger and lint exit 0. The step journey of their `secureExamNavigation.mjs` passes, 102 of 102. 

**The full platform suite, at the integrator's request,** on main `dc8f618d28a3` with their patch and this test: 22,328 tests, 22,326 pass, 0 fail, 2 skipped. Tree `4da9ccc50be4faa3e934a7be4224c5a40d84f509`; with their patch alone, `e95189888a14c34b9460170518b7bef999be721b`. Ledger, lint and writing exit 0. The browser checks were not run again on this main.

Everything below is about my withdrawn patch, which is in history at `6c8e9a8ef`.

Polish row 522, found by audit three and given to this lane by the integrator. Built on main `0d0883f236ff`. Nothing is merged or deployed, and nothing was written to production data.

**What was wrong:** in a secure Test, a part can ask "First, show the step" before its answer. The answer box opened as soon as the step counted as finished, which is after the first digit of its last box, and took the cursor. A student typing 125 got 1 in the step and 25 in the answer. In Step Algebra the box took the cursor after the student's first move.

**What changes:** the answer box still opens at the same moment, but the cursor stays in the step. Tab goes on to the answer box. No mark, saved answer or wording changes, and there is no switch.

**What stays as it was:** a box that is on the screen from the start takes the cursor, and so does the one "Check my step" opens in Corrections.

[Before and after](../../../slice-patches/step-keeps-the-cursor/before-after.jpg): the same keys, -250, Tab, 125.

## The patch

| | |
| --- | --- |
| File | `slice-patches/step-keeps-the-cursor/STEP-KEEPS-THE-CURSOR.patch` |
| sha256 | `e0d85554ddbf15e2e8e544f96527c7dc5872d44815744df49c7e06a0952768e4` |
| Tree after, alone on `0d0883f236ff` | `1214c90745b27a3c06670acecb32824d132bd072` |
| Code | `src/components/question/RichQuestionRuntime.jsx`: one rule added, one line changed |
| Ledger | 2 entries, box (d), a fault mended; exits 0 |

**One existing test changed.** `answerEntryUx.test.mjs` holds the exact text of the line this patch changes. It now holds the new line in full, so it asks for everything it did before and the new condition too.

## Checks

| Check | Result |
| --- | --- |
| By keyboard only on main, 1366 by 768 | 1 in the step, 25 in the answer |
| The same with the patch, light and dark | 125 in the step, the answer empty; emptied and typed again, the same; Tab reaches the answer box, and Enter there goes to part 2 |
| Step Algebra, a whole solve | The answer box takes the cursor once on main, never with the patch |
| New platform test, `secureStepKeepsTheCursor.test.mjs` | 4 tests pass; 2 are red on main, and the other 2 hold what must not change |
| Faults planted in the new rule | 6, all red |
| Browser check, the "step" journey of `secureExamNavigation.mjs`, Chromebook and phone sizes | 96 pass; on main 8 fail |
| The whole of `secureExamNavigation.mjs` | 622 pass |
| `secureResults.mjs`, `secureAccessParity.mjs`, `secureTestSavesWhatIsShown.mjs` | 350 pass; 26 pass; all pass |
| Full platform suite | 22,290 tests: 22,288 pass, 0 fail, 2 skipped |
| First load | 0 bytes added on sign-in, student home and teacher home, with file names held still |
| Lint, writing standard | Exit 0 |
| Network | Every request went to this machine; none was refused |

The screens are the real student ones, on the repository's own practice copy of a secure Test with made-up questions. I did not go in through the demo school's sign-in. The faults, screens and builds were checked before the existing test above was updated; the code has not changed since.

**Not checked:** a real Chromebook or screen reader; the emulator suites (no server file changes).

## Two things to know

- A Test reopened with a step done and no answer yet used to put the cursor in the answer box. Now the student clicks or tabs to it.
- My Math Path draws its own boxes in another file, and I did not change or test it. Its box opens on "Check my step", so typing should not set this off. In Step Algebra it can open on the move that solves the equation.
