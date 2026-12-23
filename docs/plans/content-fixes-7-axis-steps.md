# Content fixes 7: a point can be placed where the line really goes

**What reaches students:** nothing at the deploy alone. After the next site deploy, a class gets it when a teacher re-imports the lesson. Both steps are the owner's yes. An assignment already published keeps its own copy, and no stored work or score is touched.

- **Patch:** `slice-patches/CONTENT-FIXES-7-AXIS-STEPS.patch`, on top of `CONTENT-FIXES-6-OWN-POINT.patch`.
- **Finding:** content review, row 43.

## What was wrong

One plotting step served both axes. With x in weeks and y in dollars, a press on the correct point (1, 35) landed on (0, 35) and made a wrong line. The student could type the point, but could not plot it.

## What changed

A question's `graph` may now say `xSnapStep` and `ySnapStep`. Without them every plane works as before. Presses, drags, the keyboard's crosshair, the drawn grid and the spoken description all follow the same two steps.

| Question | One step for both, before | x step | y step |
|---|---|---|---|
| `m3t2l1-cw-7`, `m3t2l1h-cw-6` | 50 | 50 | 25 |
| `m3t2l1-cw-10`, `cw-12` and their Honors copies | 5 | 1 | 5 |
| `m3t2l1-cw-11` and its Honors copy | 5 | 1 | 2 |
| `m3t2l1-pr-8` | 2 | 1 | 2 |
| `m3t2l1h-pr-8` | 5 | 10 | 1 |

`m3t2l1h-pr-8` changes in three more places. Its y-axis stops at 90, not 120, so a dollar is easier to press. Its hint and its answer check used the point (50, 45); they now use (20, 33), which can be plotted.

- **Hint before:** "Find a second point on each line by substituting a number of miles, such as 20 or 50."
- **Hint after:** "Find a second point on each line. Substitute a number of miles, such as 20."

**No key, accepted answer, grader or My Math Path bank changes.**

## Proof

- `planeStepsPerAxis.test.mjs` (22 checks) finds, for all 10 questions, two points on each line that a press can reach, and marks them right with the server's grader.
- In a browser, at laptop and phone size, four questions were plotted by press alone. Every point landed exactly, (1, 35) among them.
- Two older tests held the exact source line with the one step in it. They now hold the lines for both axes.

## For other lanes

`CoordinatePlane` is shared by every graph tool, and the new-courses lane asked for this shape: optional, with `snapStep` as the default. The two new fields must be named in `docs/architecture/TOOL_QUESTION_FIELDS.md` if the tool-sample lane's patch lands first.

## Gates

One run covers 2-EXAM, 3-TO-5-EXAM and patches 6 to 13: it ran on the tree with all of them. The ledger was checked for each patch on its own.

- `npm run -s test:platform`: 22,460 tests, 22,458 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.1 KB.
- `node scripts/switch-ledger.mjs --base 5d8317f20 --head HEAD` exits 0.
