# SERVER-DECIDES-EVERY-MARK

The server decides the mark on every question it can mark itself, from the work it can read.

| | |
| --- | --- |
| Base | main `32a5b9bb4` + CLIENT-VERDICT-NEVER-KEPT-ON-REPLACEMENT (`a6a5b3b22`) |
| Head | `6dac1dfdfc68bfbe12d876549d59f5571e4c88ad` |
| Tree after it | `abbb4dc570a338f7e9d6115c83ceaeafb3880950` |
| sha256 | `899a315159d84835708224c97c8c40de47bfdf27706b7d8eb887301dfa56b1d0` |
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
- Full platform suite: running on this cut with the lane's other patches; the result will be added here.
- Fifteen planted faults, each turn the tests red. Lint 0, switch ledger 0.
- Tests that stated the old rule now state the new one, in seven files. No test was removed but one, whose
  rule is gone (a step without its work was recorded as sent).

## Merging with BLANK-SUBMIT-SPENDS-NO-TRY

Either order. Only ledger records conflict (`submissionIngestion.mjs.json`, `gradingFunctions.js.json`): keep
both sides' lines, then `node scripts/switch-ledger.mjs --base origin/main --head HEAD --write-pending` orders them. With both, the callable suite and the other emulator files pass (118 and 134).
