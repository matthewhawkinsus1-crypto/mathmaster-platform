# Track 8, lane B: making and giving work on a phone

Base: `eb49e40c08` (tree `08b3011bee22`), the tip of `claude/lane-after-release-set` at 20:01 UTC, 30 December 2026, **plus lane A's five files from `slice-patches/t08-teacher-phone/on-the-line-afc3f8d44/`** (they apply unchanged; tree `735bc8d821c6`). `git am` in number order, after those five. OFF: `TEACHER_PHONE_LAYOUT` is false. Each piece is a stylesheet, its line in `phoneLayouts.js` and a browser check; no word is added. The question editor opens over any tab, so 10 puts one line, behind the switch, in its own file instead.

**The line's tip since then:** `eb49e40c08` differs from `afc3f8d442e6`, which lane A cut on, only in two files of `slice-patches/launch-trial-other-side/`; no app file.

**On the integrator's tip `0efb9ca4b`** they apply unchanged after lane A's five (tree `06942c2b3f39`): 06 `407d468a1c6d`, 07 `2908325bf435`, 08 `92ea4292bf70`, 09 `88d898b79eae`, 10 `ac93ba093289`, 11 `2bd8c83c9284`, 12 `764ad6aac40f`. (Written before 12b was cut; 12b and 13 apply there too.) Between the two tips only pages and patch files differ, no app file and no test.

**The owner has said yes to PH3 and PH7 to PH12,** as a direction, for a phone's width only. PH1 is open; the switch stays off.

**On the integrator's end `d2941fbe7e47`** (rebuilt from the trial list, 34 to 61) all nine apply as they are after lane A's five: end `6e739cbd10af` after 12b, `145dfc6dd76c` after 13. Lane A's 02 and 04 need `git am -3` there, for one ledger record; nothing was joined by hand. There: switched off, the build is that end's byte for byte, first load change 0 / 0 / 0, ledger 0 in one step from it, the phone unit tests and `switchLedger` 22 of 22. No whole suite and no browser check was run there.

| # | Tree after | What | Waits for |
| --- | --- | --- | --- |
| `06-ASSIGN-TO-CLASS` | `ae92c79b367d` | "Assign to class" and "Dates & Classes" as a page of their own | the audit; turning on waits for the owner (PH1, PH3) |
| `07-ASSIGNMENTS` | `03c203a69d5c` | the Assignments list | the same (PH1, PH7) |
| `08-LIBRARY` | `83057be0f7b8` | the Library | the same (PH1, PH8) |
| `09-LESSON-REVIEW` | `32ea9f766db4` | the lesson review: its notice off its steps, a class a whole line | the audit; PH1, PH9 |
| `10-QUESTION-EDITOR` | `f03abba4f14c` | the question editor, the whole screen | the same (PH1, PH10) |
| `11-WEEKLY-PATH` | `8ab2392ce800` | Weekly Path, one block a student | the same (PH1, PH11) |
| `12-PACING` | `121f107639d8` | Pacing, a skill's actions as an even block | the same (PH1, PH12) |
| `12b-AFTER-AUDIT` | `059aea60e459` | the audit's findings on 06 and 07, cured, and the same cure in 09 and 10. **06, 07, 09 and 10 must not land without it. It goes after 12 and before 13** | the whole suite, the audit |
| `13-REVIEW-OVER-ANY-TAB` | `240c590841cd` | **NOT BEFORE THE INTEGRATOR'S WORD.** One line in `LessonPreflightModal.jsx`, a file the priority list names | that word; then as 09 |

**Without 13:** the review has its phone layout from the Assignments tab, where "Assign to class" lands. Opened from a lesson's details over another tab (Home, say), it is as it is today.

sha256 in `SHA256SUMS`. Pictures, today first, then with the switch on: `pictures/assign-before-after.jpg` (390, 360 dark, 390 at 200% text), `pictures/assignments-before-after.jpg`, `pictures/library-before-after.jpg`, `pictures/review-before-after.jpg`, `pictures/question-editor-before-after.jpg`, `pictures/weekly-path-before-after.jpg`, `pictures/pacing-before-after.jpg`.

**No CI job runs the seven browser checks yet:** they belong in the one WORKFLOW file for lanes A, B and C.

**Possible joins:** `AssignmentQuestionEditor.jsx` (one line after the imports), the list in `phoneLayouts.js` with lane C's lines, and, for 13 only, `LessonPreflightModal.jsx` (one line after the lazy imports). Keep both sides.

**The Assign form at 601 wide** differs from the base in 46 pixels by 1 shade in 255, the same on four loads each way. The rules do not cause it: with the sheet's width set to 1px, so that no rule can ever apply, the picture is the very same as with the real sheet. A like speck was met by lane A.

**First load with the switch ON** is the base's too: 133,820 / 628,908 / 758,421, change 0 / 0 / 0.
