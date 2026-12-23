# Content fixes 6: a point of the student's own is graded when the question asks for it

**What reaches students, and when:**

- **At the next site and functions deploy**, in assignments already published too: a question that asks a student to test a point of their own counts that point. Leaving it out no longer earns full marks.
- **When a teacher re-imports the lesson:** in 14 questions that ask for a *solution* of the student's own, the point must be one.

Each step is the owner's yes. Nothing already marked is marked again. A new submit follows the new rule, a second try on work done before the deploy included.

- **Patch:** `slice-patches/CONTENT-FIXES-6-OWN-POINT.patch`, on top of `CONTENT-FIXES-3-TO-5-EXAM.patch`.
- **Finding:** content review, row 7.

## What was wrong

These questions say "choose a solution of your own". The grader counted the point only after one was placed, so work with no point at all scored 100%. A point outside the overlap also scored 100%, as long as the student judged it correctly.

## What changed

| Work on `m3t2l5-cw-10`, everything else right | Before | After |
|---|---|---|
| No point of the student's own | 100%, right | 50%, not right |
| (10, 20), outside the overlap, judged correctly | 100%, right | 75%, not right |
| (10, 35), a solution, judged correctly | 100%, right | 100%, right |

- **The screen says the same before Submit.** For a point outside the overlap, Check this point says: "Your answers about this point are right, but it is not a solution. Choose a point in the solution region." Where a solution is asked for, the step says "Pick a solution of your own".
- **The questions:** `m3t2l5-cw-3`, `cw-8`, `cw-10`, `cw-14`, `cw-16`, `cw-17` and `p-8` of `T2_L5_Systems_of_Linear_Inequalities.json`, and the same seven tasks in its Honors copy. They now carry `reasoning.ownPointIsSolution`. `cw-5` does not: it asks for any point.
- **No key, accepted answer or My Math Path bank changes.** No Path question asks for a point of the student's own.

## Proof

- `ownPointIsGraded.test.mjs` (49 checks) uses the server's own grader. With the old grader, 30 of them fail.
- The table above was also played in a browser, at laptop and phone size, through Submit.

## For other lanes

- The new field must be named in `docs/architecture/TOOL_QUESTION_FIELDS.md` if the tool-sample lane's patch lands first.
- The blank-submit lane edits `SystemsWorkspace.jsx` and `StudentBuildInequalityMode.jsx` too, at other lines.

## Two tests the first full run failed

The first full run on the stack had 2 failures in 22,460 tests, both from this patch.

- `toolDirectionsNameKeyboardRoute.test.mjs` checks that each direction names a keyboard route. The prompt for the student's own point was put together from pieces, so the test could not read it. Each prompt is now one whole line. The old check is unchanged, and the new prompt has a check of its own.
- `testPointSubstitution.test.mjs` finds a function by its first line, which gained one input here. The test now looks for the new line. What it checks is the same.

## Gates

One run covers 2-EXAM, 3-TO-5-EXAM and patches 6 to 13: it ran on the tree with all of them. The ledger was checked for each patch on its own.

- `npm run -s test:platform`: 22,460 tests, 22,458 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.1 KB.
- `node scripts/switch-ledger.mjs --base 11f6f7968 --head HEAD` exits 0.
