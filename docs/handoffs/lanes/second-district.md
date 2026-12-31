# Lane: a second district from nothing (track 1): status

**Branch:** `claude/lane-t01-second-district`. **Base:** `ad2e1ba374aa7a25847181ff51889fd07c052b81` (tree `e0e6a530627c`), the tip of `claude/lane-after-release-set` on 30 December 2026. **Reports to:** the lanes lead.

## Now (31 December 2026, 00:04 UTC)

| Piece | State |
| --- | --- |
| The walk and its list | Done, the whole first day included. `slice-patches/second-district-from-nothing/LIST.md`, 22 places. The teacher's screens at a phone's size walked too: nothing runs off the side |
| **02 and 03, a pair on the bare base** (`e0e6a530627c` to `2f9f1541bc78`) | Audit: TAKE, both, switched off, and the pair's trees confirmed. **READY.** The whole unit suite on the pair's end tree: `tests/platform` 25,569, 25,567 passed, 0 failed, 2 skipped, no file killed; `tests/tools` 2,165 of 2,165. Ledger 0, lint 0 |
| 01 | **HELD: needs the integrator's go-ahead by file (lane-rules line 100).** It changes three district tools under `scripts/`; this lane cut it without asking, and has said so. Audit: TAKE WITH CHANGES (one test, two comments), not made while it is held |
| 04, the usual view only, on the trial up to 33b | Audit: **TAKE** for the usual view, its whole unit suite inside the auditor's run on 01 to 04 together. Keep its switch off until the server's gates are in |
| 05, the new view's card (item 16), on the trial up to 33b | **Needs the integrator's word on `NewTeacherHome.jsx`; not to be applied before it.** Cut: sha256 `e5c37e2039e8`, tree `c9ea0f0767e2`. Red first, 5 breaks red, ledger 0; switch-off build the same, first load 0 / 0 / 0; right on the rig. Audit: TAKE, switched off; the whole unit suite on 04, 05 and 06 together (tree `1f9523bdba33`): `tests/platform` 25,707, 25,705 passed, 0 failed, 2 skipped, no file killed; `tests/tools` 2,165 of 2,165. **Nothing owed but that word** |
| 06, no first-day step for an administrator with no class (item 20), on the trial up to 33b | **Needs the integrator's word on `TeacherWorkspace.jsx:560`; not to be applied before it, and with 05 or after it.** Cut: sha256 `609f3a672eb0`, tree `3e9074241c25`. Red first, 5 breaks red, ledger 0; switch-off build the same, first load 0 / 0 / 0. Audit: TAKE, switched off, the rig included; the whole unit suite on 04, 05 and 06 together (tree `1f9523bdba33`): `tests/platform` 25,707, 25,705 passed, 0 failed, 2 skipped, no file killed; `tests/tools` 2,165 of 2,165. **Nothing owed but that word** |
| GRADEBOOK-COUNTS-BELOW-BY-THE-DISTRICTS-PASS-MARK (item 18), on the bare base | **Cut again** after the audit (TAKE WITH CHANGES: the colours did not follow): sha256 `9cb2722ba1b4`, tree `9eaa8bb79d67`; withdrawn: `06d8686b6a75`. Red first, 12 breaks red, 11 near files pass, ledger 0; switch-off build the same, first load 0 / 0 / 0. Audit: TAKE, switched off, the rig included. **READY.** The whole unit suite on its end tree: `tests/platform` 25,570, 25,568 passed, 0 failed, 2 skipped, no file killed; `tests/tools` 2,165 of 2,165 |

One matter with the lead, detail with the owner.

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
- **CI's browser jobs:** `district-id` and `real-rules-browser` passed, on the earlier tree `54924363e6a8`. The planner names 72 more, not run, by the lanes lead's word.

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

- **The auditor, 30 December, on `d3d103523`** (`docs/handoffs/lanes/audit-t01.md` on `claude/lane-audit-t01`): 02 TAKE and 03 TAKE, both switched off; 01 and 04 TAKE WITH CHANGES.
- **The same, on `e7a7b5199973`:** 04 TAKE for the usual view, 05 TAKE switched off, the pass mark TAKE WITH CHANGES (made above). Its whole-suite run on 01 to 04 together is done, with no red from the patches.
- **The same, on `ea2a74f980db`:** the pass mark's second cut TAKE and 06 TAKE, both switched off, driven on the rig together with 02 to 05.
