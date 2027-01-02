# Audit, track 7: set-up codes, one switch per district

Branch `claude/lane-audit-t07`. The lane: `claude/lane-t07-setup-codes`.

## State, 2 January 2027: STARTED, waiting for the first piece of SC1 to SC4 (Q1009 to Q1012)

No verdict of this page's own has been given. The audit of 30 December (TAKE on `f2bc65c773f3`, `21b3160bec77`, `29134d5e23d6`) is track 4's auditor's; it was not repeated here.

### The base: RULED by the lanes lead, 2 January, 02:57 UTC: `b27256ecaeb3`, the launch line's tip

Each verdict here is on that commit (tree `a643a2611d11`) and says so. Track 7 is re-based once, when step 1 and Monday's list are really joined.

| Tree | Rebuilt or checked out here | Set-up codes in it | The lane's three patches |
|---|---|---|---|
| Monday's end tree `a709300a41d6` | rebuilt from `79087a5276b4`, 46 patches, every sha256 and tree equal | **none** | none of the three applies; 02 and 03 change code that is not there |
| Launch line's tip `b27256eca` | checked out | yes | 01 and 02 apply; 03 does not, in `functions/classroomFunctions.js` and its ledger record |

Only the applying was tried with the lane's patches.

**The bare base, run here before any piece:** first sign-in emulator suite 40 of 40, 0 skipped; `switchLedger.test.mjs` 14 of 14; build exit 0; first load 133,811 / 628,899 / 758,412. **The switch ledger in one step from `9c9f13f819e7` ends in exit 1 on the bare base:** 3 hunks without a box, 5 gone. None is track 7's; a piece must add nothing to that list. Not run on it: the whole unit suite, lint, browser jobs, other emulator suites.

### This auditor's own answer, written before reading any new piece

- **SC1, a new district starts with codes off.** No stored setting, an empty one, and anything that is not exactly `true` all mean off. A new district must not take the current district's setting. Nothing has to be written for a new district for this to hold.
- **SC2, only the platform's administrator turns it, "for now".** The server refuses a teacher, a district's own administrator and a coordinator, whatever the page shows. The administrator names the district; one the platform does not know is refused and nothing is written. The log says which district was turned, which way, and by whom.
- **SC3, turned off and on again.** Off: an unused code opens nothing, by PIN or by Google, from the next request. On again before its last day: the same code works once. On again after it: refused. Turning it off deletes no code and moves no last day, and turning one district's does neither to another's.
- **SC4, one line for everyone.** "Enter the code your teacher gave you" on the first sign-in, the same words whatever the ID typed and whatever the district. It changes the current district's page, so it ships behind a switch that is off, and today's line stands until then.
- **Switch off:** every answer of the functions as today, and the built site byte for byte the base's.

## Before any piece, 30 December 2026

**Launch line read:** `origin/claude/lane-after-release-set` at `ad2e1ba374aa`. Each verdict will name the base the lane cut on.

## Run on the launch line alone, before any piece

| What | Result |
|---|---|
| `npm ci` at the root and in `functions/` | both exit 0 |
| Shared sealed rig (`8590bdb9345e`) on that commit | started; last line "proved" |
| `npm run test:student-first-sign-in:emulator` | 39 tests, 39 pass, 0 skipped |
| `npm run build` | exit 0 |

NOT run: the whole unit suite, lint, the ledger, the browser jobs, the other emulator suites. They wait for a piece.

## What will be checked on every piece, besides the common list

1. Two made-up districts, all four pairs of settings: on/on, on/off, off/on, off/off. In each: PIN set-up, connecting a Google account, a class sheet, Reset PIN, the teacher's list, the administrator's card.
2. Turning one district's setting changes no answer, no stored record and no screen of the other, in both directions, and the turn is logged for its own district.
3. Whose district decides at a first sign-in, where the student has no district yet: the server's own record of the student, never what was typed.
4. A district with no setting stored, and a setting stored before this change, each have one stated answer, with a test.
5. With this piece's switch off: today's answers from the functions, and the built site byte for byte the base's.

## Polish notes

| where | what a visitor sees | embarrassing in a demo | who sees it | file and line | made-up data used |
|---|---|---|---|---|---|
| none yet | | | | | |
