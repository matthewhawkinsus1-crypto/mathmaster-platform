# Track 4, a parent's view: status

**Branch:** `claude/lane-t04-parent-view`. **Base:** `ad2e1ba374aa7a25847181ff51889fd07c052b81` (tree `e0e6a530627c`), the tip of `claude/lane-after-release-set` when this started, 30 December 2026.

## Now

| Piece | State |
| --- | --- |
| Ten owner questions | Posted for the owner by the lanes lead as PV1 to PV10, 30 December. **None answered yet.** |
| The design, `docs/plans/2026-12-30-parent-view-design.md` | Written. It points to the audited design of 22 December, which stays the build plan. |
| Patch 01, a model of what a parent may read | Cut. **Not READY:** the audit said TAKE WITH CHANGES on the first cut (`docs/handoffs/lanes/audit-t04.md` on `claude/lane-audit-t04`). The second cut had them in: TAKE, on condition that the whole suite ended green. **It did not: one test was red,** because the new switch had no row in the switch table. This is the third cut: that row, and one comment line the auditor asked for. Its whole suite is running, and the auditor has not read it. The lanes lead said yes to the new files on 30 December. |

## The patch

| File | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| `slice-patches/parent-view/01-WHAT-A-PARENT-MAY-READ.patch` | `b133e0f46c7991f84b2573147181ced897e6fca80f2795e8301e035393faf3f1` | `e0e6a530627c` | `3e9fcff0f765` |

The first cut was `afb8df3297e6`, tree `ba583c6a0c26`; the second `d01bf1b9af3b`, tree `6e4baab3cf93`; both are replaced.

Four new files, and one row added to `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`: `functions/shared/parentAccess.mjs`, `tests/platform/parentAccess.test.mjs`, one switch-ledger record and one note. The switch, `PARENT_VIEW`, is off, and nothing imports the file.

## What was run, on the tree after

| Check | Result |
| --- | --- |
| Its own tests | 22 pass, 0 fail |
| Breaks: 54 single changes to the model | 54 of 54 turn the tests red (`slice-patches/parent-view/breaks.mjs.txt`) |
| Lint, on the two new files | exit 0; the whole of it is running |
| Switch ledger, one step from the base | exit 0 |
| Built site against the base's | running again on this cut (the second cut: the same, byte for byte) |
| First load, sign-in / student Home / teacher Home | running again on this cut (the second cut: 138,273 / 663,035 / 789,202 before and after) |
| Whole unit suite and `tests/tools` | running again on this cut. The second cut: 25,587 tests, 25,584 pass, 1 fail (above), 2 skipped; tools 2,165 of 2,165 |

**Not run:** any browser job or emulator suite. CI's planner would choose `answer-acceptance-audit`, `live-challenge-option-b`, `student-pass3-emulator-journeys`, `student-runtime-browser-gates` and `student-teacher-journeys`, because the new file is under `functions/shared/`. No page or function loads it.

## Questions for the owner

The ten are in the design page, in the order they are posted; PV4 was reworded by the lanes lead on 30 December. I recommend yes to each. **Held for a second round:** PA1, PA5, PA6, PA9, PA12, PA14 to PA16, PA18's teacher preview and PA20 to PA24 of the 22 December design, and whether parent sign-ins are included in the price.

## Files I will need, not touched

A rules step comes before any parent can sign in: detail with the owner. The exact lines go to the lanes lead first.

`firestore.rules`, `functions/lib/districtRequest.js`, `functions/accountsFunctions.js` and `functions/shared/districtServerFeatures.mjs`. All wait for question 10 and the lanes lead's word.

## Polish notes

| Where | What a visitor sees | Embarrassing in a demo | Who sees it | File and line | Made-up data |
| --- | --- | --- | --- | --- | --- |
| none: no screen was opened | | | | | |
