# REPLACEMENT-ASKS-THE-SECTION

**The cut to use is in [after-release](after-release/README.md).** The table below is the first cut.

The server now starts a new version of a finished question by the same rule the student's screen offers one:
the section allows it, and the question can produce a different version. Otherwise the record stands as it is
and the device gets a receipt.

| | |
| --- | --- |
| Base | main `32a5b9bb4` + CLIENT-VERDICT-NEVER-KEPT-ON-REPLACEMENT (`a6a5b3b22`) |
| Head | `d39356ed856bc092d0876cddf390624f11ac15d4` |
| Tree after it | `6dd42f9ace4d8792ad0f8eb558e9e66bf4839f95` |
| Patch | `REPLACEMENT-ASKS-THE-SECTION.patch` |
| sha256 | `a42f90dc88c7836fe456e08f9b79a2482ff6e5749b5a89f631d32705acdc0cd9` |
| Switch ledger | box (d), a fix; measure from `a6a5b3b22` |

- **An older device that queued one the section does not allow** gets a receipt, never an error, and nothing
  of the student's is lost: a replacement holds no answer. Tested.
- **Going forward only.** Nothing stored is graded again or repaired. No screen changes.

## Two decisions the audit should read

**A limit raised after the student asked.** In a section that allows replacements, the replacement is still
honoured. The student asked while the question was finished, and the screen had offered it. Refusing would
hand back the old question to someone who was told they had a new one. The extra tries still apply to it.

**One existing test is reversed.** In `tests/platform/canonicalStudentPersistence.test.mjs`, "a DOL
replacement keeps its attempt reset, so the next answer is graded rather than retired" expected the server to
start a DOL question again. A DOL does not allow that, and the screen never offers it, so the test held the
behaviour this patch stops. It now makes the same check in Classwork, where a replacement is allowed.
`replacementRecordsNothingClaimed.test.mjs` holds the DOL and Quiz refusals. The other changed tests give
their question a second version, so that it can be replaced; one follows the call's new arguments; and in the
step evidence suite the next answer's verdict is the device's, since the server cannot mark that question.

## Checks

- Full platform suite, run once on this patch merged with its two neighbours (combined tree `5290b92e0b01`): 22,117
  tests, 22,115 pass, 2 skipped, 0 failed.
- Signed-in callable suite on the same combined tree: 114 of 114.
- The 19 other emulator files that go through ingestion: 168 of 168.
- Lint 0, switch ledger 0. Three planted faults turned the tests red.

## Merging with BLANK-SUBMIT-SPENDS-NO-TRY

Only two ledger records conflict (`functions/gradingFunctions.js.json`,
`functions/shared/submissionIngestion.mjs.json`): keep both sides' lines, then run the ledger with
`--write-pending`. The nearby tests pass on the merged tree, 186 of 186.

## Not checked

- No browser run: no screen changes.
