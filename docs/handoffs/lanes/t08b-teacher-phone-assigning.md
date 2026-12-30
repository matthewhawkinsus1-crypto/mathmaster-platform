# Track 8, lane B: a phone's own layout for making and giving work

Branch `claude/lane-t08b-teacher-phone-assigning`. **Base: `eb49e40c08` (tree `08b3011bee22`), the tip of `claude/lane-after-release-set` when this lane started (20:01 UTC, 30 December 2026), plus lane A's pieces 01 to 05 as cut on the line; tree `735bc8d821c6`.** Patches and pictures: `slice-patches/t08b-teacher-phone-assigning/`.

Order: 1 Assign to class, 2 Assignments, 3 Library, 4 Lesson review, 5 question editor, 6 Weekly Path, 7 Pacing. One patch a page.

## Pieces 1 to 3: CUT, NOT READY (whole suite running; audit owed)

| Piece | File | sha256 | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| 1 | `06-ASSIGN-TO-CLASS.patch` | `6c04dd81ee1a` | `735bc8d821c6` | `ae92c79b367d` |
| 2 | `07-ASSIGNMENTS.patch` | `10b5fb78e381` | `ae92c79b367d` | `03c203a69d5c` |
| 3 | `08-LIBRARY.patch` | `f881edb8d604` | `03c203a69d5c` | `83057be0f7b8` |

**On, on a phone (600px or less, new teacher view only):**

1. **Assign to class, and "Dates & Classes" (the same form).** It fills the screen. Dates in short rows, every class in sight, "Save Dates" and "Cancel" always at the foot, a notice above them. What is behind it is out of a thumb's, the keyboard's and a screen reader's reach until it closes.
2. **Assignments.** A lesson's box, name and menu on one line, facts under them. A lesson took 332px at 390 wide and takes under 225. Archive, Unarchive, Move to folder and Clear are a bar above the navigation: today they are at the top of the list, out of sight from the lesson just ticked.
3. **Library.** A lesson was 86px and is under 74. Folders take the width, two to a line; one line when folded. Every button is 44px (32 today).

**Two differences from the PH3 drawing.** The heading is the form's own name ("Dates and classes: ..."), so no word is new. The dates stay above the classes: put the other way by a stylesheet, the keyboard and a screen reader would go in another order than the eye.

**Checked, each piece:**

- **Red first:** the check run with the switch off: 29, 16 and 26 findings.
- **On, sealed rig (`946e22f43098`, "proved"), 390 by 844 light and 360 by 740 dark, text at 100, 150 and 200%:** no finding in any of the three.
- **Off:** the whole build is the base's, byte for byte (`diff -r`, same stamp, 744 files). First load 133,820 / 628,908 / 758,421, change 0 / 0 / 0.
- **601, 768 and 1366 wide, and the usual view at 390, full page, off against on:** 15 of 16 pictures the same to the pixel. **One is not: the Assign form at 601**, 46 pixels by 1 shade in 255. The rules do not cause it: the same sheet with a width that can never apply gives the very same picture.
- **Broken on purpose, in the stylesheets:** piece 1, 7 breaks, 6 red (the seventh, dates not wrapping, breaks nothing a reader sees); piece 2, 7 of 7; piece 3, 6 of 6.
- **Ledger** from `eb49e40c08` in one step: 0. From `9c9f13f819e7` the base itself is not 0: 2 hunks without a box and 4 gone, before this lane; not mine to mend. **Lint** exit 0. `switchLedger` and the phone unit test: 19 of 19.
- **Piece 3 was cut once more after its browser run:** one rule written another way, the same effect, because the unit test could not read it. To be run again on the final file.

**Not run, or not finished:** `tests/platform` and `tests/tools` whole (running on `83057be0f7b8`); the jobs CI's planner names; a real phone, Safari, a real keyboard. Chromium only.

## Owner questions

- **PH3** (sent by lane A; the real picture is now `pictures/assign-before-after.jpg`): "Assign to class" on a phone as a page of its own? Recommended: yes.
- **PH7** Assignments on a phone with shorter lessons and the buttons for ticked lessons at the foot, as in `pictures/assignments-before-after.jpg`? Recommended: yes.
- **PH8** The Library on a phone with shorter lessons and folders two to a line, as in `pictures/library-before-after.jpg`? Recommended: yes.
