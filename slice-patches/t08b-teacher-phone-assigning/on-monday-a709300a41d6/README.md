# Track 8, lane B: 06 to 16 on Monday's end tree

**Base:** Monday's end tree `a709300a41d6`, then lane A's five from `slice-patches/t08-teacher-phone/on-monday-a709300a41d6/` (`a95d77f4fdf6`). Plain `git am` in this order. **The files are the very same as in the folder above, byte for byte:** they apply without a change. They are here so that this set stands by itself. OFF: `TEACHER_PHONE_LAYOUT` is false.

| File | sha256 | Tree after |
| --- | --- | --- |
| `06-ASSIGN-TO-CLASS` | `6c04dd81ee1a` | `9205f0f95b18` |
| `07-ASSIGNMENTS` | `10b5fb78e381` | `79dce374348a` |
| `08-LIBRARY` | `f881edb8d604` | `8d02a25310d4` |
| `09-LESSON-REVIEW` | `943d65ec89ba` | `91ae5ff4c718` |
| `10-QUESTION-EDITOR` | `72d80802cca0` | `0b1a020d7b69` |
| `11-WEEKLY-PATH` | `c648dcaaf04d` | `14fa5a3972cc` |
| `12-PACING` | `4bd25e07fd29` | `67164a08ebab` |
| `12b-AFTER-AUDIT` | `8548e401806f` | `a71419a284c3` |
| `12c-AFTER-AUDIT-2` | `1c23fb7779f6` | `9139c61501be` |
| `13-REVIEW-OVER-ANY-TAB` | `48f99868b8cd` | `bf3c6bbd05d5` |
| `14-OVERLAY-TEST-KNOWS-THE-LIVE-ROOM-TESTS-ONLY` | `bf6082d257c7` | `81fe064f5654` |
| `15-MATHEMATICS-ON-A-PHONE` | `9f306264d17f` | `1f312dca232b` |
| `16-RECORDS-ONLY-WHEN-LANE-A-LANDED-BEFORE` | `ffb5d0651c3b` | `0f38db5105ea` |

**`16` ONLY when lane A's five are already in and these land after them.** With A's and these in one landing leave it out. With A, B and C in one landing: lane A's record file, cut for this tree (not yet; `03318f24002a` is for the line). 06, 07, 09 and 10 never without 12b and 12c; 09 never without 15; lane C's C8 never after these without 14.

**Run on this tree, with the tree underneath changed by Monday's patches:**

- The eight browser checks, sealed rig, mathematics fonts served: 52, 42, 43, 47, 25, 21, 21 and 74 parts, no finding. With the switch off: 26, 24, 26, 16, 12, 10, 4 and 24 findings (the first stops early), so each can still fail here.
- Off: the base's build byte for byte, 916 files. First load 138,086 / 669,577 / 760,636, change 0 / 0 / 0, with the switch off and on.
- Ledger 0 after each of the twelve, and in one landing with lane A's. Lane A's in before: fails without 16, passes with it. Lint 0; phone and ledger tests 23 of 23.

**Not run:** the whole suite is running; the breaks were not run again (the same checks and the same sheets); the wide pictures were not taken again (each check still holds "as it was" at 601, on a laptop and in the usual view); a real phone; Safari.
