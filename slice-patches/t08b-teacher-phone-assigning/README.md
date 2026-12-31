# Track 8, lane B: making and giving work on a phone

**READY, 06 to 15, 31 December 2026. 09 NEVER WITHOUT 15.** With 15 in, on `b909f1103776`: `tests/platform` 25,729 tests, 25,727 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. With 14 in, on `0ff98d6cd5ae`: `tests/platform` 25,729 tests, 25,727 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. Of 06 to 13: The audit's TAKE is in on every one (`docs/handoffs/lanes/audit-t10.md` on `claude/lane-audit-t10` at `9db36a0bb`), and the whole suite is green on both ends: `309d3aa3ec3d` `tests/platform` 25,717 tests, 25,715 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165; `0c128b898c89`, the line's tip `ca7dc16a5`, `tests/platform` 25,728 tests, 25,726 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. The switch stays off; turning it on waits for PH1.

**06, 07, 09 and 10 NEVER WITHOUT `12b` AND `12c`** (the audit's findings, cured). Order: 06 to 12, 12b, 12c, then 13. 14 goes after 13, before or after C8. 15 goes after 14.

Base: `eb49e40c0b33` (tree `08b3011bee22`), the tip of `claude/lane-after-release-set` at 20:01 UTC, 30 December 2026, **plus lane A's five files from `slice-patches/t08-teacher-phone/on-the-line-afc3f8d44/`** (they apply unchanged; tree `735bc8d821c6`). `git am` in number order, after those five. OFF: `TEACHER_PHONE_LAYOUT` is false. Each piece is a stylesheet, its line in `phoneLayouts.js` and a browser check; no word is added. The question editor opens over any tab, so 10 puts one line, behind the switch, in its own file instead.

**The line's tip since then:** `eb49e40c0b33` differs from `afc3f8d442e6`, which lane A cut on, only in two files of `slice-patches/launch-trial-other-side/`; no app file.

**On the integrator's tip `0efb9ca4b`** they apply unchanged after lane A's five (tree `06942c2b3f39`): 06 `407d468a1c6d`, 07 `2908325bf435`, 08 `92ea4292bf70`, 09 `88d898b79eae`, 10 `ac93ba093289`, 11 `2bd8c83c9284`, 12 `764ad6aac40f`. (Written before 12b was cut; 12b and 13 apply there too.) Between the two tips only pages and patch files differ, no app file and no test.

**The owner has said yes to PH3 and PH7 to PH12,** as a direction, for a phone's width only. PH1 is open; the switch stays off.

**On the integrator's end `d2941fbe7e47`** all fifteen, lane A's five and these, apply by plain `git am`, with 02 and 04 taken from `lane-a-02-and-04-on-d2941fbe7e47/`: `77363118f503` after 12c, `9175674fb4de` after 13. Ledger 0. No whole suite was run there.

**On the line's tip `ca7dc16a5`** all of them apply as they are after lane A's five: `652103b56023` after 12c, `0c128b898c89` after 13; ledger 0 in one step from it. The whole suite is green there.

**On `293a25167`,** where the line stood when this was marked READY (four code and test files changed since `ca7dc16a5`, none of them touched here), all fifteen apply unchanged by plain `git am`: `60501f236f8b` after lane A's five, `107a595ee7d3` after 12c, `bbc86ef2c350` after 13. Ledger 0; the phone and switch ledger unit tests pass. No whole suite and no browser check was run there.

| # | Tree after | What | Waits for |
| --- | --- | --- | --- |
| `06-ASSIGN-TO-CLASS` | `ae92c79b367d` | "Assign to class" and "Dates & Classes" as a page of their own | landing: nothing. Turning on: PH1 |
| `07-ASSIGNMENTS` | `03c203a69d5c` | the Assignments list | the same |
| `08-LIBRARY` | `83057be0f7b8` | the Library | the same |
| `09-LESSON-REVIEW` | `32ea9f766db4` | the lesson review: its notice off its steps, a class a whole line | the same |
| `10-QUESTION-EDITOR` | `f03abba4f14c` | the question editor, the whole screen | the same |
| `11-WEEKLY-PATH` | `8ab2392ce800` | Weekly Path, one block a student | the same |
| `12-PACING` | `121f107639d8` | Pacing, a skill's actions as an even block | the same |
| `12b-AFTER-AUDIT` | `57aec3faa31f` | the audit's findings on 06 and 07, cured, and the same cure in 09 and 10. **06, 07, 09 and 10 must not land without it. It goes after 12 and before 13** | the same |
| `12c-AFTER-AUDIT-2` | `aa69b624c2fe` | the audit's three small points after 12b, and the keyboard under a notice | the same |
| `13-REVIEW-OVER-ANY-TAB` | `309d3aa3ec3d` | the lesson review's layout over any tab: one line in `LessonPreflightModal.jsx`. The integrator's ruling, 31 December: that file is not ask-first, go on | the same |
| `14-OVERLAY-TEST-KNOWS-THE-LIVE-ROOM-TESTS-ONLY` | `58685fcfabfa` | one unit test, no page: it knows how lane C's Live room (C8) asks for its sheet. **C8 must not land after these without it** | nothing |
| `15-MATHEMATICS-ON-A-PHONE` | `f96d0091d109` | mathematics in the lesson review and the editor: a check in the real fonts, and three cures in 09's and 10's own sheets. **09 never without 15** | nothing |
| `16-RECORDS-ONLY-WHEN-LANE-A-LANDED-BEFORE` | `2d4f24179797` | one ledger record, nothing else. **Only when lane A's five are already in and these twelve land after them, in one landing. When A's and these land together, LEAVE IT OUT: the ledger fails with it. When A, B and C land together, neither 16 nor nothing, but lane A's record file `03318f24002a`** | nothing |

**Which record of `phoneLayouts.js` for which landing** (the audit's table; `docs/handoffs/lanes/audit-t10.md`):

| What lands in one merge | What to put in |
| --- | --- |
| lanes A, B and C | lane A's record file `03318f24002a`, in `slice-patches/t08-teacher-phone/records-for-one-landing/` on `claude/lane-t08-teacher-phone`. **NOT 16** |
| lanes A and B | nothing. **NOT 16** |
| these twelve, with lane A's five already in | `16` |
| anything else with lane C in it, or in before | neither: make the record with the ledger's `--write-pending --prune`, once the join is committed (a rule, not run) |

**Without 13:** the review has its phone layout from the Assignments tab, where "Assign to class" lands. Opened from a lesson's details over another tab (Home, say), it is as it is today.

sha256 in `SHA256SUMS`. Pictures, today first, then with the switch on: `pictures/assign-before-after.jpg` (390, 360 dark, 390 at 200% text), `pictures/assignments-before-after.jpg`, `pictures/library-before-after.jpg`, `pictures/review-before-after.jpg`, `pictures/question-editor-before-after.jpg`, `pictures/weekly-path-before-after.jpg`, `pictures/pacing-before-after.jpg`.

**No CI job runs the seven browser checks yet:** they belong in the one WORKFLOW file for lanes A, B and C.

**Possible joins:** `AssignmentQuestionEditor.jsx` (one line after the imports), the list in `phoneLayouts.js` with lane C's lines, and, for 13 only, `LessonPreflightModal.jsx` (one line after the lazy imports). Keep both sides.

**The Assign form at 601 wide** differs from the base in 46 pixels by 1 shade in 255, the same on four loads each way. The rules do not cause it: with the sheet's width set to 1px, so that no rule can ever apply, the picture is the very same as with the real sheet. A like speck was met by lane A.

**First load with the switch ON** is the base's too: 133,820 / 628,908 / 758,421, change 0 / 0 / 0.
