# The four empty-answer patches, cut for the end of the landing order

Base: main with #954 and #988 (tree `e27e20318380`), then #990's after-988 cut, LATE-ANSWER-MOVES,
HOME-SAYS-LATE-ANSWERS-WAIT, #955, #960, #962 and polish set A. That main was rebuilt here: tree
`c8c7f3daa0b0b8f90c34019446260c81ce04a128`. Each patch goes on the one above it.

| Patch | sha256 | Tree after it | Its merge |
| --- | --- | --- | --- |
| `1-BLANK-SUBMIT-SPENDS-NO-TRY` | `107da5381af07e9c25d0b98422251eb2c5e571d523274baa63caaaa559c4423c` | `1afa36af69ce6e51858eac054531925936e456d1` | The owner's, by number |
| `2-GREYED-SUBMIT-IS-REACHABLE` | `ae11036766a52ab84d95c7ef1d59e3823cd094f63ec7b865c27f405c213022d7` | `00732ceea1b25444a1f41c4f76e4ce549cfe6e1c` | The owner's, by number |
| `3-BLANK-ATTEMPTS-COUNT` | `11bb3b223695026445c0eff028c5bdd759d430b8d08ed47b7042fdec92b70379` | `7a05fb56a0fc4148da1c37ec9938290b869547c2` | A read-only script; nothing on a screen |
| `4-TEST-BLANK-IS-UNANSWERED` | `7608ca8cb60563509bafb59c5b95f006655d01df49dc8533395364eab05ecb47` | `8f54634345958facc3cc1289e328659176b757ea` | Behind a switch that is off |

Audit ten: TAKE to all four, nothing owed.

## What differs from the cuts before

- **1.** The same program lines as the cut audit ten read (`809756063734`, on main `df50a21a8`). Nine ledger records
  are joined, the late-answer test's list of students is joined, and one check is new: the four question types that
  share one workspace share one rule.
- **2 and 4.** The same program lines. The ledger records are joined.
- **3.** One import and one call follow the rules to their new file, `blankRules.mjs`. Its own server test failed without
  that and passes with it.

## Checks

Each ledger is clean from the patch before it. Lint 0.

| Check | On | Result |
| --- | --- | --- |
| Late answers, on the emulator | 1 | 31 of 31 |
| Six platform files nearest to it | 1 | 88 of 88 |
| The platform files the three later patches change, and four near them | 4 | 62 of 62 |
| A secure Test's empty answer and the submission's, on the emulator | 4 | 4 of 4 |
| The count of empty attempts, on the emulator | 4 | 2 of 2 |
| Full platform suite | 4 | 23,271 tests, 23,269 pass, 2 skipped, 0 failed |
| `tests/browser/blankSubmit.mjs` | 4 | All pass |
| 95 browser files where a student presses Submit | The cut before of 1, on `df50a21a8` | All pass |

## First load (bytes downloaded, against the base above)

| | Base | With 1 | With 1 and 2 |
| --- | --- | --- | --- |
| Sign in | 137,304 | 137,311 (+7) | 137,305 (+1) |
| Student Home | 707,619 | 706,824 (-795) | 706,774 (-845) |
| Teacher Home | 823,589 | 822,779 (-810) | 822,735 (-854) |

3 and 4 change no file a browser loads.

The page of each patch says what it does: `../BLANK-SUBMIT-SPENDS-NO-TRY.md`, `../GREYED-SUBMIT-IS-REACHABLE.md`, and
[the lane's page](../../docs/handoffs/lanes/blank-submit.md) for the last two.
