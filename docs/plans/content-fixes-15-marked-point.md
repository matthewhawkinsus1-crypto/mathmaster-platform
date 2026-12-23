# Content fixes 15: the marked point is not a point of the student's own

**What reaches students, and when:** at the next site and functions deploy, in assignments already published too, a student can no longer use the point the question marked as "a point of your own". That deploy is the owner's yes.

**For the release note:** a page left open from before the deploy does not show the new sentence, but the server marks by the new rule.

- **Patch:** `slice-patches/CONTENT-FIXES-15-MARKED-POINT.patch`, on top of `CONTENT-FIXES-14-TOOL-TESTS.patch`.
- **Found by:** audit ten, on 6-OWN-POINT. The integrator asked for the fix.

## What the student reads

In the step "Test a point of your own", before any check and on every kind of activity:

> Do not use (−4, 10), the point the question gave you.

If the student checks that point anyway, on work that shows results as they go: "You already tested this point. Choose a different one."

## Which points are the question's own

One: the point the question marks for the student to test (`testPoint`), and only that exact point. A point 0.001 away is the student's own. A question that marks no point refuses none.

## Before and after

Everything else in the work is right. The score is for using the marked point as the student's own, judged correctly. "Before" is with patch 6 in place.

| Question | Marked point | Before | After | Another point, after |
|---|---|---|---|---|
| `m3t2l5-cw-3` | (2, 2) | 100%, right | 75%, not right | 100%, right |
| `m3t2l5h-cw-3` | (2, 2) | 100%, right | 75%, not right | 100%, right |
| `m3t2l5-cw-14` | (−4, 10) | 100%, right | 71%, not right | 100%, right |
| `m3t2l5h-cw-14` | (−4, 10) | 100%, right | 71%, not right | 100%, right |
| `m3t2l5-cw-17` | (0, 0) | 100%, right | 67%, not right | 100%, right |
| `m3t2l5h-cw-17` | (0, 0) | 100%, right | 67%, not right | 100%, right |
| `m3t2l5-cw-5` | (−8, 2) | 100%, right | 75%, not right | 100%, right |
| `m3t2l5h-cw-5` | (−8, 2) | 100%, right | 75%, not right | 100%, right |
| `m3t2l5-cw-10` | (10, 30) | 75%, not right | 50%, not right | 100%, right |
| `m3t2l5h-cw-10` | (10, 30) | 75%, not right | 50%, not right | 100%, right |
| `m3t2l5-p-8` | (6, 12) | 88%, not right | 75%, not right | 100%, right |
| `m3t2l5h-p-8` | (6, 12) | 88%, not right | 75%, not right | 100%, right |

- **The first six rows are the gap.** The marked point there is a solution, so it took full marks.
- **`cw-5`** asks for any point of the student's own, so it had the same gap.
- **`cw-10` and `p-8`** already lost credit, because the marked point is not a solution.
- **`cw-8`, `cw-16`** and their Honors copies mark no point. Nothing changes.
- **Any other point that fits the question** still earns 100%.
- **No other question changes.** These 12 are the only ones in the repository's lessons, packets and Path banks that both mark a point and ask for one of the student's own. A teacher's own question changes only if it does both.

**No key, accepted answer or Path bank changes.** The solution review's example point is never the marked point now; in `cw-17` it could have been (0, 0).

## Work already marked

The deploy marks nothing again. New work is marked by the new rule, a second try included. If a teacher later applies a corrected question to an assignment, that step marks its work with whatever grader is live, as it does today.

## Proof

- `ownPointIsGraded.test.mjs` grades full work for all 16 questions with the server's own grader: every other fitting point on a 21 by 21 grid is right, and the marked point is not.
- Six planted faults each turn a test red: the grader lets the point through, nearby points are refused too, x and y are mixed up, the sentence is gone, the check does not refuse, and the review shows the marked point.
- `m3t2l5-cw-10` was played in a browser at laptop and phone size. The screen said both sentences. Submit gave 50% for the marked point and 100% for another solution.

## Gates

The run covers 14-TOOL-TESTS too: it ran on the tree with both.

- `npm run -s test:platform`: 22,493 tests, 22,491 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.1 KB.
- `node scripts/switch-ledger.mjs --base 145d09011 --head HEAD` exits 0.
