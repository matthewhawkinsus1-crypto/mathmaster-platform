# Lane: a second district from nothing (track 1): status

**Branch:** `claude/lane-t01-second-district`. **Base:** `ad2e1ba374aa7a25847181ff51889fd07c052b81` (tree `e0e6a530627c`), the tip of `claude/lane-after-release-set` on 30 December 2026. **Reports to:** the lanes lead.

## Now (30 December 2026)

| Piece | State |
| --- | --- |
| The walk and its list | Done once. `slice-patches/second-district-from-nothing/LIST.md`, 14 places, with what was not walked |
| Patches 01, 02, 03 | Cut, on the base. NOT READY: not audited, and the whole unit suite is still running |
| Two wording patches (items 9 and 11), behind `DISTRICT_SETUP_SCREENS`, off | Being cut on the launch trial up to 33b, tree `613edd3ebc52`: they change files its patch 11 changes |

## The patches

| Patch | sha256 | Tree after |
| --- | --- | --- |
| 01 OPERATOR-TOLD-WHAT-THE-RECORD-DOES | `c1fd017dc014` | `f2897c2c7edd` |
| 02 ACTION-CENTER-KINDS-FOLLOW-THE-DISTRICT | `d9b1be506ae8` | `33fd9f8aace8` |
| 03 NO-GRADEBOOK-QUESTION-WHERE-THERE-IS-NONE | `ba1c93cb80c6` | `54924363e6a8` |

Full sums: `slice-patches/second-district-from-nothing/SHA256SUMS`.

## Run, on the end tree `54924363e6a8`

- **Switch off:** 830 built files, 0 differ from the base's. First load 138,273 / 663,035 / 789,202 (sign-in, student Home, teacher Home), 0 / 0 / 0.
- **Switch on,** on the launch trial's end with the three patches, sealed rig: the Action Center offers six choices; the student's device asks for no gradebook average, is refused nothing, and Grades shows MathMaster's own.
- **Breaks:** 14, all red; the same copies unbroken, 62 of 62.
- **Emulator suites:** two-district-rehearsal 28 of 28, district-readiness 14 of 14, district-records 7 of 7. On the base: two-district-rehearsal 28, district-backfill 11, district-settings-copy 9, record-district 16, all passed.
- **Lint** exit 0. **Switch ledger** exit 0 in one step, from the base and from the chain's end `9c9f13f819e7`.

## Not run

- The whole unit suite: running.
- CI's browser jobs: its planner names 74 for these files. With the switch off no built file differs. `district-id` and `real-rules-browser` are to be run; the other 72 are not.

## Questions for the owner (sent to the lanes lead)

1. May the screens use a district's own words for its term and its class period ("quarter", "block") where they now say "marking period" and "Period"? Recommended: yes, for new districts only; the current district's words stay.
2. May a new district's administrator add students by pasting a list, instead of one at a time? Recommended: yes, once the pasting screen has been walked in a new district.
3. May the sign-in page stop naming Google Classroom, since a new district may not have it? Recommended: yes.

## Verdicts

None yet. Sent to the auditor (`claude/lane-audit-t01`) at commit `6ed72703d`.
