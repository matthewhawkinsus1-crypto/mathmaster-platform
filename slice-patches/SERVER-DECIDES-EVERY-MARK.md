# SERVER-DECIDES-EVERY-MARK

The server decides the mark on every question it can mark itself, from the work it can read.

| | |
| --- | --- |
| Base | main `32a5b9bb4` + CLIENT-VERDICT-NEVER-KEPT-ON-REPLACEMENT (`a6a5b3b22`) |
| Head | `a28a0bdcee31d6873ef31d214c545cd7b2830793` |
| Tree after it | `9d1481d69ad731324b0590a0e89b1504f2d6d4b9` |
| sha256 | `c46d2edcebda04e09d4f19421a621d6e79af1e050e6886e15ba7ed10b94156fc` |
| On main `e9327740c` + #929's commit | same file, applies as it is; tree after it `bcaaf6b3f75be1ab08bf24aec5f8c8c6527fab20`; ledger 0 |
| Switch ledger | box (d), a fix, measured from main |
| Deploy | **Functions.** The fix is not live until they are deployed |

- **Work it cannot read** is held for a teacher: no mark, no try, and the device keeps the work.
- **A step it cannot check** earns nothing and spends no try. The final answer is marked as always.
- **A question it has no grader or key for** is unchanged: the device's verdict is still all there is.
- **Going forward only.** Nothing stored is graded again.

## What an honest student can notice

- Work still waiting on a device from before October 2026, in the old form, is held instead of recorded. That
  question's later work on the same device waits behind it.
- A step sent from before October earns no partial credit. `scripts/report-legacy-step-queue.mjs` (read-only)
  says how many may still be waiting.
- A very long algebra step (about 1 in 100 to 200 of the long inequality steps) earns no partial credit, and
  neither do the steps after it, until the student is back on a state the server checked (Undo or Reset does it).
  The final answer is marked as always.
- `settings/serverGrading.requireStepWork` is no longer read. The rule it switched on now always applies.

## First load (bytes as written / as downloaded, fixed build stamp)

| | Base | This patch |
| --- | --- | --- |
| Sign in | 431,517 / 137,142 | 431,517 / 137,140 |
| Student home | 2,173,760 / 709,021 | 2,173,819 / 709,049 |
| Teacher home | 2,520,352 / 822,921 | 2,520,411 / 822,934 |

## Checks

- Signed-in callable suite on the emulator: 108 of 108, four of them new, in five sections. All four
  fail on the base.
- The 13 other emulator files that go through submission: 131 of 131.
- Full platform suite, once on all of this lane's patches together: 22,166 tests, 22,164 pass, 2 skipped,
  0 failed.
- Fifteen planted faults, each turn the tests red. Lint 0, switch ledger 0.
- Tests that stated the old rule now state the new one, in eight files. No test was removed but one, whose
  rule is gone (a step without its work was recorded as sent).

## Merging with BLANK-SUBMIT-SPENDS-NO-TRY

Either order. Only ledger records conflict (`submissionIngestion.mjs.json`, `gradingFunctions.js.json`): keep
both sides' lines, then `node scripts/switch-ledger.mjs --base origin/main --head HEAD --write-pending` orders them. With both, the callable suite and the other emulator files pass (118 and 134).
