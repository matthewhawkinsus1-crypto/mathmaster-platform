# Track 5, maintenance: the company account, the owner's words, every clock, and the button

**Base:** `b27256ecaeb3899a687668e0106050e0ffd7fd82`, tree `a643a2611d11`, the tip of `claude/lane-after-release-set` on 2 January 2027. To be re-based once, when step 1 joins Monday's list. **Every switch is off.**

Apply in this order with `git apply --index`. The first four are other audited files, unchanged; the tip does not hold them yet.

| # | File | sha256 | Tree after |
| --- | --- | --- | --- |
| a | `MEND-CLOSED-SCREEN-AT-ITS-TIME.patch` (`claude/lane-polish-student-screens`, `slice-patches/student-screens/finding-closed-screen-a-minute-late/`) | `7eb60732cdd7` | `cb1b3320f055` |
| b | `MEND-RECORDS-ONLY-FOR-A-LANDING-OF-ITS-OWN.patch` (beside it) | `ecae6dc9114c` | `90e35abc4ab0` |
| c | `../01-CLOSED-WRITES-NOTHING-LOSES-NOTHING.patch` (row 90) | `37238302b197` | `ba8dadbcc731` |
| d | `../02-NAMES-THE-JOBS-A-CLOSING-SKIPS.patch` (row 90) | `a9bf59d737d5` | `6c11ad2d013e` |
| 3 | `3-THE-COMPANY-ACCOUNT-IS-LET-IN.patch` (Q1005) | `c0716234cc32` | `0712c79ed78d` |
| 4 | `4-THE-OWNERS-WORDS-AND-THE-LISTENER.patch` (Q1006, Q1007) | `87a5e940f19b` | `d7a64fbe7efa` |
| 5 | `5-A-CLOSING-REACHES-EVERY-CLOCK.patch` (before M7) | `0b5675f748cd` | `d616e733a518` |
| 6 | `6-THE-BUTTON.patch` (Q1004) | `8986050b7dc8` | `616dfc0ad7a9` |

## What each does, once switched on

- **3.** While closed, the company's own account is let in like the administrator. Who it is stays the owner's word: nobody is named, and its labels are off.
- **4.** The closed screen and the notice say the owner's words, from one file, the last 15 minutes included. A time less than 12 hours off names no day, as in the owner's own example. A listener that was refused starts again when the sign-in changes.
- **5.** A page whose own clock is behind or far ahead gets the notice and the closed screen like any other.
- **6.** A card on Administration, Classes & rosters, for the platform administrator: close, the last look, a later return time, open. Two presses each time: the first looks and changes nothing, the second writes what was looked at, with a line in the audit log. What it looks at and decides is the typed command's own code, moved to `functions/shared/maintenancePlan.mjs`. One new server function, `maintenanceControl`, so functions go out with the website or before it. It needs two switches of its own: `closeFromThePage` (server, first), then `MAINTENANCE_BUTTON`.

Patch 6 changes `vite.config.js` (one import, one constant).

## Checks

| What | Result |
| --- | --- |
| Switched off, the built site against the base | 744 files, byte for byte the same |
| First load, sign-in / student Home / teacher Home | 0 / 0 / 0 |
| Switch ledger in one step from the base | 0 after every patch |
| `maintenanceNotice.mjs`, Chromium (its own harness; it blocks every non-local request), a laptop and a dark phone | 42 of 42 |
| `maintenanceButton.test.mjs`, emulators | 8 of 8 |
| `tests/rules/maintenanceTool.test.mjs`, emulator | 5 of 5 |
| Near unit tests | 216 of 216 |
| Broken on purpose | 26 breaks, 26 red. One stayed green at first; its test was added |
| Whole suite, `tests/platform` and `tests/tools` | running |

**Not run:** the whole callable-isolation, district-jobs and rules suites on this base, the other emulator and browser jobs, Safari and Firefox, first load with the switches on.
