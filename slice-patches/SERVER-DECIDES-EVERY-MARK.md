# SERVER-DECIDES-EVERY-MARK

On main the server keeps a device's verdict for some work on questions it can mark itself. With this patch the
server decides every one of those marks.

| | |
| --- | --- |
| Base | main `32a5b9bb4` + CLIENT-VERDICT-NEVER-KEPT-ON-REPLACEMENT (`a6a5b3b22`) |
| Head | `a39e0a069606536aeb8af614dd3a5879b6d851a9` |
| Tree after it | `c8c414a5ec3367a72cdb8e33d8a46e6da76692b9` |
| sha256 | `9e4bec4419dce8aa3d716da7fa7e7bdf7f430c9210684a8846930d2913dea3a0` |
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
- A very long algebra step (about 1 in 100 to 200 of the long inequality steps) earns no partial credit for that
  step. The state it reached is kept, so the steps after it still count.
- `settings/serverGrading.requireStepWork` is no longer read. The rule it switched on now always applies.

## First load (bytes as written / as downloaded, fixed build stamp)

| | Base | This patch |
| --- | --- | --- |
| Sign in | 431,517 / 137,142 | 431,517 / 137,140 |
| Student home | 2,173,760 / 709,021 | 2,173,819 / 709,049 |
| Teacher home | 2,520,352 / 822,921 | 2,520,411 / 822,934 |

## Checks

- Signed-in callable suite on the emulator: 107 of 107, three of them new, in five sections. Against the code
  before this patch the three fail.
- The 13 other emulator files that go through submission: 131 of 131.
- Full platform suite: run once on all of this lane's patches together: 22,165 tests, 22,158 pass, 2 skipped,
  5 failed. Four were the older fixtures of DOL-QUIZ-SERVER-MARKED-ONLY, since corrected (tests only): those files
  now pass on the same combined code, and the whole suite was not run again. The fifth is the order of ledger
  lines where patches were merged side by side; it passes on each patch alone.
- Nine planted faults, one per rule, each turn the tests red. Lint 0, switch ledger 0.
- Tests that stated the old rule now state the new one, in seven files. No test was removed but one, whose
  rule is gone (a step without its work was recorded as sent).

## Merging with BLANK-SUBMIT-SPENDS-NO-TRY

Either order. Only ledger records conflict (`submissionIngestion.mjs.json`, `gradingFunctions.js.json`): keep
both sides' lines, then `node scripts/switch-ledger.mjs --base origin/main --head HEAD --write-pending` orders them. With both, the callable suite and the other emulator files pass (117 and 134).
