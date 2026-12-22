# GEOMETRY-B-PROOF-BUILDER: delivery note

Piece B of the plan: a new Geometry tool, the **Proof Builder**, behind `NEW_COURSES`, which ships **off**. On top of `GEOMETRY-A2-ISSUED-AND-STANDARDS`.

- **Base:** `99803550891fe886967bd1fc88c40d3df9fd50a6` (the head of GEOMETRY-A2), tree `711c126702313ad684289279f73bd0b4c9c7423c`.
- **Patch:** `slice-patches/GEOMETRY-B-PROOF-BUILDER.patch` (6 commits). `git am` on the base gives the same tree.
- **Head commit:** `6b607d0aada33b03425c29a4fd30b695c51efa7f`; **tree:** `43408d81afadf88a378dbe7f48675dc9f9860613`.
- **sha256:** `0db07ae4ef653cf3859d36e6d404e30ab0f633d23c250bc7427148495c20b33e`.

## What a student does

| Kind | The student | `studentActions` |
|---|---|---|
| Write it | picks each line's statement, its reason and the earlier lines it uses | `writeTwoColumnProof` |
| Put it in order | presses the mixed-up lines in an order that works | `orderProofLines` |
| Link the steps | presses the earlier lines that each marked line uses | `linkProofSteps` |

Buttons and drop-downs only: no typing, no dragging. On the ordering cards, a screen reader says the line in words ("triangle ABD is congruent to triangle CBD"), not signs.

## For the grading audit: what is right

The author stores, for each statement, every reason accepted for it and the exact lines each reason uses.

- **Write it:** a line is right when its statement, reason and set of used lines match one stored way, and every used line is above it. The proof is right when every line is right and the last thing to prove is among them. Lines that are right but not needed are allowed. The order the lines are used in does not matter.
- **Put it in order:** any order in which each line has what it needs above it, not only the author's.
- **Link the steps:** exactly the lines of one stored way. One more or one fewer is wrong.
- **Wording:** never "false", only "not one of this question's steps", because the tool knows only what was stored.

**A right step that nobody stored is not accepted.** That is this tool's real risk, and it is why each proof needs a teacher's check.

One row in the grading manifest, authority `shared-server-authoritative`. The browser and the server run the same grader. What is right, part by part, is in `toolMath/proofBuilder/proofMarks.mjs`, which My Math Path also marks from, so it loads no lesson grader. Issued by the server, the browser never gets what follows from what, or the author's ids. No question in use names the tool, so no mark in use can change. Off, a submission in it is held for the teacher.

## What ran

| Check | Result |
|---|---|
| Off build against main | all 782 files of `dist/` byte for byte the same (all but Vite's own manifest) |
| Full platform suite, on the final commit's code | 22,147 tests, 22,145 pass, 0 fail, 2 skipped |
| Switch ledger | exit 0; every hunk box (b) |
| Lint | exit 0 |
| Planted faults | 43, planted again on the final code: 42 red, and one that changes no verdict |
| Browser, keyboard only, 1366x768 and 390x844, authored and issued (`tests/browser/proofBuilder.mjs`) | pass |

The commits were moved onto the last GEOMETRY-A2 commits. After the move, everything in this table ran again; the browser run was on the top of the stack, with GEOMETRY-C, PRECALCULUS-E and GEOMETRY-B2 on it.

## With BLANK-SUBMIT-SPENDS-NO-TRY

That lane makes every tool say what a blank answer is. The Proof Builder's line is in `GEOMETRY-B2-PROOF-LINES`, three patches on; `planeFigures` is in that lane's own patch. **If the blank-submit patch lands before GEOMETRY-B2, its test fails until GEOMETRY-B2 is in.**

## Not done, not checked

- **It shows no picture in this patch.** GEOMETRY-C-DRAWINGS, next, adds one.
- The six example proofs and the names of their reasons need a teacher's check.
- No decoys when putting lines in order, and no generator for the Live Challenge game Proof Order.
- No emulator, deploy or production project. No teacher or student has tried it.
