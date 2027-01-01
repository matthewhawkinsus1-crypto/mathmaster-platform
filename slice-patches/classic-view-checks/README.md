# The classic view is really checked

**Tests only. Nothing here is merged before the owner's yes by number.** One patch, a pull request of its own, after Monday's five sets and before the release, because the classic view is every student's way back.

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `CLASSIC-VIEW-IS-CHECKED.patch` | `7f01064137d2` (Monday's end tree) | `a87b3492e4f5cc9be942dad9d5c39794bee95e60` | `1b9bb9c56bb27b4cf8bcf650e8fec1026e485f1b1fc44400ce65f481f226d677` |

**What was wrong:** nothing a student meets. Once the new view is every student's, the blank Submit check (`tests/browser/blankSubmit.mjs`) opened the new view where it says "today's view". It stayed green, with the classic view not looked at.

**What it changes:**

- The blank Submit check asks for the classic view by name.
- At every page it opens as today's, it first checks that today's view is on screen.
- The check of the new view's places (`newStudentViewPlaces.mjs`) already asks for the classic view. It now checks the same thing, at every page it opens as today's.
- That check's own page for a My Path session asks for the classic view too. This changes no result: nothing the page draws reads it.

It takes the place of `MONDAY-TODAY-VIEW-IS-TODAYS.patch` and `BLANK-SUBMIT-CHECKS-TODAYS-VIEW.patch` (`slice-patches/for-monday` on `claude/lane-after-release-set`). No wait is longer, and no check is taken away.

## Checks, 1 January

- On the tree after it, both scripts whole: 217 checks and 522 checks, all green. Today's view was seen on all 16 of the blank Submit check's pages and all 36 of the other's.
- Without the address, the new check goes red: on the one blank Submit page tried, and on all 12 of the app's pages tried in the other script. On a My Path session's own page it cannot go red that way, as that page never draws the new frame as today's.
- 341 platform test files that name these scripts or the browser tests: 3,406 passed, none failed. Lint clean. Switch ledger clean on `7f01064137d2`.
