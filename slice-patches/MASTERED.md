# What counts as a harder question for Mastered: the recut

Three patches, two switches, both off. They are the audited cut from the lane `mastered-needs-right`, moved to a newer base. Its page says what they do. Nothing here is merged or turned on.

| Patch, in order | sha256 | Tree after it |
| --- | --- | --- |
| `MASTERED-1-MASTERED-NEEDS-HARDER-RIGHT.patch` | `b836d3bf1cfaaa040328888f3828474b3bbd501f7718dc08bbd1732c3421c032` | `976bec699f898fa046972df0ff27d722716d9e2f` |
| `MASTERED-2-COUNT-MASTERED-WITHOUT-HARDER-RIGHT.patch` | `0b23601ae45bea4c469fa8204106ab4fe696c2fc288d79c4192defce1810256a` | `b5daef40e0654e57be82830443561c72638af166` |
| `MASTERED-3-ASSIGNMENT-AVERAGE-SECURE-AT-MOST.patch` | `952c53f0f496a9fd3a3eb4754ad8fab68e7aa4e3614e302e147d83b4bc3e62c4` | `353aabc1267425a31895c67e533b6398851fbac8` |

Base: main `45f9341d7e24` (#954 merged), tree `91a552ff0ea13ee37342bb017966aa2f999ae92c`.

## What changed in the recut

No added or removed line. In `vite.config.js` the two imports beside patch 1's own import had moved, so its place was set by hand.

## Checks, all three applied

| Check | Result |
| --- | --- |
| Full platform suite | exit 0: 23,035 tests, 23,033 pass, 0 fail, 2 skipped |
| 21 emulator suites (mastery, goals, grades, Path), as shipped | 116 pass, 0 fail |
| Build, switches off, against the base | identical, all 797 files |
| Build, switches on | the new checklist words are in it |
| Switch ledger against the base | exit 0 |
| Lint | exit 0 |

**Not run:** the browser journeys, the rules tests (no rule changes), the whole integration folder. The faults planted by the first lane were not planted again.

**Audited:** audit nine, 24 December 2026: TAKE, switched off. Not a yes to a merge or to either switch.

## What else it clashes with

- **#989 (Grab the Graph):** `vite.config.js` and the switch list page. The lines sit side by side; both stay.
- **`PLANE-SPACE-1-SWITCH.patch`:** the same two files and one ledger file. Both stay.
- **`LC-LANDING-2-CLOCKS` (either cut):** `vite.config.js` and the switch list page, again side by side; both stay. `LC-LANDING-4-DEMO-2-TO-9`: none, all three apply after it (tree `f9fb58f695e7`). `LC-LANDING-3` and row 600 add no clash of their own.
- A patch that lands after the clocks does not apply as it is. Merge the two, keep both sides in those two files, and run the suite on the result.
- **Patches that add an operator tool** all add a line to one list in `operatorToolDefaults.test.mjs`. Whichever lands later keeps both lines.

## Before the rule is switched on (not needed for the merge)

1. **The owner's choices first.** Recording stays off until the owner has answered the integrator's question about it.
2. **Run the read-only count before that day.** Once records have been scored under the rule, its number for "that day" is no longer true.
3. **The patch that turns the rule on restates about 20 tests**, or it lands red. With both switches forced on, 18 platform tests fail, in these files: `assignmentAverageSecureAtMost`, `masteredNeedsHarderRight`, `masteredWithoutHarderRightReport` (5), `masteryScoringBackfill` (2), `pathAssignmentEvidence`, `pathFavourableMastery` (2), `pathServerOneRule` (2), `pathSessionEnd`, `serverMasteryScoring` (2), `weeklyPathShortWeek`. Audit nine found two more in the emulator suites, `masteredNeedsHarderRight` and `masteredWithoutHarderRightReport`. Each states today's rule, or a count or record made under it. None shows a fault.
4. **To get the list again:** put `globalThis.__RECORD_RIGHT_BY_DOK__ = true` and `globalThis.__MASTERED_NEEDS_HARDER_RIGHT__ = true` in a file and run the tests with `node --import <that file> --test`.
5. **Release the server and the app together, the server first.** In between, or in a tab left open, a page can still say Mastered where the server says Secure, or offer a retention check the server then says is not due. A reload ends it. Read in the code, not run.
