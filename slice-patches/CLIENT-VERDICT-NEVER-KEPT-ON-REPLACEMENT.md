# CLIENT-VERDICT-NEVER-KEPT-ON-REPLACEMENT

A replacement delivery either starts a new version of a finished question or changes nothing. It carries
no answer, so when the server's own record does not authorize the new version, that record stands exactly
as it is. The device gets a receipt.

| | |
| --- | --- |
| Base | main `32a5b9bb4` |
| Head | `a6a5b3b229013b2e04779ef32e7e595c729196d1` |
| Tree after it | `a2c916d35918c9eb5d0ec95c1c0ce2e8225751cb` |
| Patch | `CLIENT-VERDICT-NEVER-KEPT-ON-REPLACEMENT.patch` |
| sha256 | `ce00e34aba2cd99fb88aa048cfcb7a8083287d981bb902060bbaa5c2db9d4418` |
| Switch ledger | box (d), a fix, one hunk |

- One place in `functions/shared/submissionIngestion.mjs` (`buildIngestedAttempt`), beside the existing
  exit for a finished question.
- An honest device sees no difference: what it sends then is a copy of work already delivered.
- **Going forward only.** Nothing stored is graded again or repaired.
- **After a try that was held for review:** the replacement waits in the queue, and is honoured once that
  try is recorded. Tested.

## Checks

- Full platform suite: 22,107 tests, 22,105 pass, 2 skipped, 0 failed.
- Signed-in callable suite (`test:callable-boundaries:emulator`): 104 of 104. It holds the new standing
  test, `replacementVerdictIngestion.test.mjs`, for DOL, Classwork, Practice, Warm-Up and Quiz.
- The 19 other emulator files that go through ingestion: 168 of 168.
- Lint 0, switch ledger 0.
- With the fix removed, 3 platform tests and 1 emulator test fail.

## Not checked

- No browser run: no screen changes.
