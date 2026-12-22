# 3×3 Systems lesson: four fixes before a visitor sees it

**What reaches students:** nothing when this is merged. A class gets the corrected lesson only when a teacher imports the file again, and the demo district only when its Library is loaded again; that step is the owner's yes. An assignment already published keeps its own copy, and no stored work, score or mastery is touched.

- **Patch:** `slice-patches/SYSTEMS-3X3-LESSON.patch`, on `main` `32a5b9bb4`.
- **File:** `docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json` (content review V13, V19, V32).

## What changed

| Fix | Before | After |
|---|---|---|
| The right choice was first in all four plane questions | `cw-1`, `cw-3`, `pr-4`, `dol-2`: place 1 | places 3, 2, 4 and 2. The words of the first three questions' choices do not change. |
| The exit ticket's plane question repeated Classwork | `dol-2`: "When all three planes pass through one common point, what does that point mean algebraically?" | "Test the point (5, −3, 1) in all three equations. Rotate the model if it helps. Where is this point?" Key: "On planes 1 and 2 only, so it is not a solution." |
| No hints | none | one hint on each of `cw-2`, `cw-3` and `pr-1` to `pr-6`. Each names the first move and never the answer. `cw-1` and the exit ticket have none. |
| No worked example | none | An 8-step elimination example on `cw-2`. It opens by itself, one step sliding in at a time, and has its own numbers (4, 7, 8). A 5-step 2×2 example is there on request for `pr-6`. |
| Notes to the author in the prompts | `pr-6` "College-readiness transfer: solve…"; `pr-3` "This system requires thoughtful scaling. Enter the multipliers, distribute them…"; `pr-5` "Choose an efficient elimination path instead of following a prescribed pair order…" | `pr-6` "Use elimination to solve x + y = 11 and 2x - y = 4. Then check your ordered pair in both equations." `pr-3` "Solve the system by elimination. You may need to multiply an equation by a number before you add. Then check your ordered triple in all three equations." `pr-5` "Solve the system by elimination. Start with the variable you think is easiest to cancel. Then check your ordered triple in all three equations." |

**One key changes:** `3x3-d1-dol-2`, because it is a new question. A student who already answered the old one keeps that question and that result in the published copy. No system of equations changes.

The new exit question tests the same skill as the lesson: a solution must be on all three planes. The point (5, −3, 1) gives 3 = 3 and 16 = 16 in equations 1 and 2, and −10, not −1, in equation 3. It does not give away `dol-1`, whose answer is (1, −2, 4).

## Proof

`tests/platform/day1V5FinalAssignment.test.mjs` checks, with the server's own grader, that each plane question marks its key right and the other three choices wrong, and that no key is first. It also checks that:

- the examples' lines are true and their numbers are no question of the lesson;
- each example plays on the questions it covers, and gives none of their answers away;
- every hint, step and reason is inside the writing standard.

Pre-Flight finds no error. Its one warning (the exit ticket gives every student the same question) was there before.

The example, the hints' questions and the new exit question were opened in a browser at laptop and phone size. The example's nine screens fit both.

## Tests that changed with the lesson

`day1V5FinalAssignment`, `kSweep_v5DocsAssignments` (the new key), and two exact counts of questions with hints of their own (`hintsThatFit`, `assignmentKeyExposureReport`): eight more. No test was skipped or loosened.

## Gates

One run covers this patch and LESSON-FILES-NO-DISTRICT-NAME together: it ran on the tree with both.

- `npm run -s test:platform`: 22,107 tests, 22,105 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.0 KB.
- `node scripts/switch-ledger.mjs --base 32a5b9bb4 --head HEAD` exits 0.
