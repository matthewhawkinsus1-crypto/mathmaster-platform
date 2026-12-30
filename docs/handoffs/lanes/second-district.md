# Lane: a second district from nothing (track 1): status

**Branch:** `claude/lane-t01-second-district`. **Base:** `ad2e1ba374aa7a25847181ff51889fd07c052b81` (tree `e0e6a530627c`), the tip of `claude/lane-after-release-set` on 30 December 2026. **Reports to:** the lanes lead.

## Now (30 December 2026, 17:15 UTC)

| Piece | State |
| --- | --- |
| The walk and its list | Done twice, the second time from an empty rig. `slice-patches/second-district-from-nothing/LIST.md`, 15 places |
| Patches 01, 02, 03, on the base | With the auditor. One browser job still running. NOT READY until its word |
| Patch 04, on the launch trial up to 33b | Cut, with the auditor. The whole unit suite was not run on its tree |

## The patches

| Patch | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| 01 OPERATOR-TOLD-WHAT-THE-RECORD-DOES | `00ccb65ca997` (withdrawn: `c1fd017dc014`) | `e0e6a530627c` | `13770d3a1276` |
| 02 ACTION-CENTER-KINDS-FOLLOW-THE-DISTRICT | `d9b1be506ae8` | `13770d3a1276` | `d2c783723b10` |
| 03 NO-GRADEBOOK-QUESTION-WHERE-THERE-IS-NONE | `ba1c93cb80c6` | `d2c783723b10` | `eb959001d565` |
| 04 ON-THE-TRIAL-NEW-DISTRICT-SAYS-WHAT-IS-TRUE | `aa7ceb8b8a88` | `613edd3ebc52` | `0b0138ce10a4` |

Full sums: `slice-patches/second-district-from-nothing/SHA256SUMS`.

## Run, 01 to 03

- **The whole unit suite, on `54924363e6a8`** (01 before its note said "within a minute"; two files differ, a tool's sentence and its test): `tests/platform` 25,556 counted, 25,551 passed, 2 skipped, and 3 files killed when this machine ran out of memory (`districtWrappedGrading`, `districtWrappedLiveChallenge`, `districtWrappedMathPath`: up to 4 GB each, four at once). Each passed alone on the same tree: 8 of 8, 6 of 6, 6 of 6; and on the bare base. `tests/tools` 2,165 of 2,165.
- **On the new end tree `eb959001d565`:** the four test files nearest the change, 72 of 72; two-district-rehearsal 28 of 28; district-records 7 of 7; lint 0; ledger 0 in one step.
- **District-readiness suite** 14 of 14, and the ledger from the chain's end `9c9f13f819e7` 0, both on the earlier tree.
- **Switch off:** 830 built files, 0 differ. First load 138,273 / 663,035 / 789,202 before and after.
- **Switch on,** sealed rig: right. **Breaks:** 14, all red.
- **CI's browser jobs:** `district-id` passed. `real-rules-browser` running. The planner names 72 more, not run, by the lanes lead's word.

## Run, 04

- **Switch off:** 744 built files, the same. First load 133,820 / 628,908 / 758,421 before and after. **Switch on,** sealed rig: both sentences right, and today's administrator reads theirs as before.
- 36 near test files passed; `switchLedger` 14 of 14; ledger 0 from 33b; lint clean on its files. **Breaks:** 6, all red.
- **Not run:** the whole unit suite, the browser jobs.

## Known from this track

- Before running emulator suites side by side, give each its own network: they share default ports, and knock each other over.
- Four unit shards at once need more than 15 GB: the `districtWrapped…` files meet.

## Questions for the owner (sent to the lanes lead)

1. May the screens use a district's own words for its term and its class period ("quarter", "block") where they now say "marking period" and "Period"? Recommended: yes, for new districts only; the current district's words stay.
2. May a new district's administrator add students by pasting a list, instead of one at a time? Recommended: yes, once the pasting screen has been walked in a new district.
3. May the sign-in page stop naming Google Classroom, since a new district may not have it? Recommended: yes.

## Verdicts

None yet. All four are with the auditor (`claude/lane-audit-t01`).
