# Track 4, a parent's view: status

**Branch:** `claude/lane-t04-parent-view`. **Base:** Monday's end tree `a709300a41d6`, rebuilt here from `FINAL-LIST.tsv`, each sha256 and each tree as listed. **Started:** 02:54 UTC, 2 January 2027.

## Now

| Piece | State |
| --- | --- |
| The owner's answers | **Yes to all ten** (Q993 to Q1002, 2 January 2027). PV11, accommodations, is posted. |
| 01, the one decision | Audited (TAKE, 30 December) on its first base. Cut again on Monday's tree: the same change. |
| 02 to 06 | **Cut, and with the auditor.** Not READY: the whole suite is running. |
| The database rules step | Detail with the owner |
| Not built yet | The Cloud Functions that call 06, the families page, and question 4's grades and due dates |

## The patches

| # | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| 01 (on Monday) | `175f22923725` | `a709300a41d6` | `f6e0587ea3ed` |
| 02 | `75a94bfd6fb8` | `f6e0587ea3ed` | `b4cc665ff0d2` |
| 03 | `a873e8b319ad` | `b4cc665ff0d2` | `4b8adc3c2736` |
| 04 | `448084bb7a56` | `4b8adc3c2736` | `505aa34b7e9b` |
| 05 | `c133a6a405cc` | `505aa34b7e9b` | `91254f663a6a` |
| 06 | `347e474482be` | `91254f663a6a` | `ec21acac4fdc` |

The full sums are in `slice-patches/parent-view/SHA256SUMS`. All six were applied in order from the base and gave these trees.

## What was run

| Check | Result |
| --- | --- |
| Their own tests, and the switch table's | 135 pass, 0 fail |
| 06 on the Firestore emulator | 21 pass, 0 fail |
| Breaks: 02 | 80 of 80 red |
| Breaks: 03 | 40 of 40, and 17 of 17 for the pictures |
| Breaks: 04 | 37 of 38. The one left guards a day that is empty, which nothing produces today. |
| Breaks: 05 | 55 of 55 |
| Breaks: 06 | 40 of 42. The two left are second locks behind a first: a query by district whose rows are checked again, and an account's district behind its ties. |
| Switch ledger, each patch from the one before | 0 without a box |
| Whole unit suite, `tests/tools`, lint | **running** |

**Not run:** the built site and first-load bytes on this base; any browser job; the other emulator suites. No file under `src/` is changed.

## On a recommendation, not yet the owner's

A parent's sign-in lasts two hours; stopping more than one parent in ten asks for a second yes; each parent needs the district's own number for them; parents who share one email address each need an office code.

## Files I will need, not touched

To connect 06: `functions/index.js`, `functions/shared/districtServerFeatures.mjs`, `functions/shared/districtTenancy.mjs`, `functions/lib/districtRequest.js`, `functions/accountsFunctions.js`, `firebase.json`, and `firestore.rules`. The exact lines go to the lanes lead first.

## Polish notes

| Where | What a visitor sees | Embarrassing in a demo | Who sees it | File and line | Made-up data |
| --- | --- | --- | --- | --- | --- |
| none: no screen was opened | | | | | |
