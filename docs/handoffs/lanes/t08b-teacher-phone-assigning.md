# Track 8, lane B: a phone's own layout for making and giving work

Branch `claude/lane-t08b-teacher-phone-assigning`. **Base: `eb49e40c08` (tree `08b3011bee22`), the tip of `claude/lane-after-release-set` when this lane started (20:01 UTC, 30 December 2026), plus lane A's pieces 01 to 05 as cut on the line; tree `735bc8d821c6`.** Patches and pictures: `slice-patches/t08b-teacher-phone-assigning/`.

Order: 1 Assign to class, 2 Assignments, 3 Library, 4 Lesson review, 5 question editor, 6 Weekly Path, 7 Pacing. One patch a page.

## Pieces 1 to 3: cut, the whole suite green, NOT READY (audit owed)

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
- **Broken on purpose, in the stylesheets:** piece 1, 8 breaks, 7 red (dates not wrapping breaks nothing a reader sees; a form that cannot scroll was found only after the check was made to scroll by hand; a ninth break showed a rule that did nothing, now out); piece 2, 7 of 7; piece 3, 6 of 6.
- **Ledger** from `eb49e40c08` in one step: 0. From `9c9f13f819e7` the base itself is not 0: 2 hunks without a box and 4 gone, before this lane; not mine to mend. **Lint** exit 0. `switchLedger` and the phone unit test: 19 of 19.
- **Piece 3 was cut once more after its browser run:** one rule written another way, the same effect, because the unit test could not read it. Run again on the final file: 43 of 43.

**The whole suite on `83057be0f7b8`:** `tests/platform` 25,714 tests, 25,712 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. An earlier try on `ae92c79b367d` was stopped: one file was killed for memory while the rig ran beside it.

**Not run:** the jobs CI's planner names; a real phone, Safari, a real keyboard. Chromium only.

## Pieces 4 to 7, and 4b: cut, the whole suite green, NOT READY (audit owed)

**The whole suite on `094d97b1336f`, all eight files, alone:** `tests/platform` 25,717 tests, 25,715 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. The trees between were not run whole.

| Piece | File | sha256 | Tree before | Tree after |
| --- | --- | --- | --- | --- |
| 4 | `09-LESSON-REVIEW.patch` | `943d65ec89ba` | `83057be0f7b8` | `32ea9f766db4` |
| 5 | `10-QUESTION-EDITOR.patch` | `72d80802cca0` | `32ea9f766db4` | `f03abba4f14c` |
| 6 | `11-WEEKLY-PATH.patch` | `c648dcaaf04d` | `f03abba4f14c` | `8ab2392ce800` |
| 7 | `12-PACING.patch` | `4bd25e07fd29` | `8ab2392ce800` | `121f107639d8` |
| 4b | `13-REVIEW-OVER-ANY-TAB.patch`, not before the integrator's word | `48f99868b8cd` | `121f107639d8` | `094d97b1336f` |

**Cut again on the lanes lead's word:** 4 to 7 as first pushed (`f6a00bec1cea`, `7219aaca8747`, `f6ee24dfef18`, `3caef67e52fd`) are withdrawn. The priority list names `LessonPreflightModal.jsx`, so its one line is now 4b, by itself; piece 4 takes its sheet from the Assignments tab. Nothing else changed. Seen on the rig: opened from a lesson's details over Home, the review has the phone layout with 4b and not without it.

**On, on a phone:**

4. **Lesson review.** Its notice lay over the title, the way out and all four steps; it sits above Cancel and Next now. A class is a whole line to press. With large text the steps wrap and no date box runs off the screen. No word is changed.
5. **Question editor.** It fills the screen. A question's buttons were 21px high; they are 44px, two to a line. Close and Save stay in reach. The walk could not open this page; a made-up lesson given a course opens it.
6. **Weekly Path.** One block a student: goal, sessions done, profile, grade and engagement in sight, where the last three were off the edge. **A cost to weigh:** a student takes about 112px, 53 today, so the list is about twice as long.
7. **Pacing.** A skill's four actions are two even lines of 44px buttons. Nothing was out of reach before; this is the smallest gain of the seven.

**One screen's own file is touched by piece 5, one line** (`AssignmentQuestionEditor.jsx`), and one by 4b: both screens open over any tab. `tests/platform/teacherPhoneOverlaySheets.test.mjs` holds such a line behind the switch: 3 breaks, 3 red.

**Checked, each piece:**

- **Red first,** switch off: 14, 10, 10 and 4 findings. **On,** 390 light and 360 dark, 100 to 200% text: none; 43, 21, 21 and 21 checks.
- **Off:** the whole build is the base's, byte for byte, 744 files; first load change 0 / 0 / 0, and with the switch on too.
- **601, 768, 1366 and the usual view at 390, full page, off against on:** 20 of 20 pictures the same to the pixel (three on a second try, the page still loading on the first).
- **Broken on purpose:** 18 breaks in the stylesheets, 16 red. The two that stayed green were rules that did nothing; both are taken out.
- **Ledger** 0 after each, from `eb49e40c08`. **Lint** exit 0. Phone unit tests and `switchLedger` pass on every tree. After the second cut the checks of pieces 1, 2, 4 and 5 were run again: no finding. The 20 pictures and the breaks are from the first cut; the stylesheets are the same.

**Not seen:** the editor on a lesson students have worked on, or with a replaced question; Weekly Path with a short week, a swap or a mastery band that is a button. No made-up lesson or student here has them.

## The audit's verdict, and 12b, its findings cured: CUT, NOT READY (whole suite running; the audit of 12b owed)

`docs/handoffs/lanes/audit-t10.md` on `claude/lane-audit-t10` at `13e86e047`: **TAKE: 08, 11, 12. TAKE WITH CHANGES: 06, 07, 09, 10.** 13 waits for the integrator.

`12b-AFTER-AUDIT.patch`, sha256 `a66ebf37b43f`, tree `059aea60e459` from `121f107639d8`; 13, the same file, now ends at `240c590841cd`. (`8548e401806f`, the first 12b, is withdrawn.) The cures are one file on top, so the seven files the audit has read stay as they are. **06, 07, 09 and 10 must not land without it.**

- **The notice,** in 06, 09 and 10: on a short phone at large text it ran off the top and could not be closed. It scrolls inside itself now. Held at 320 by 568, 200%.
- **The keyboard under the notice,** in the same three: up at the foot, the notice hid some of what Tab came to. The page stops it above the notice now, and leaves room there.
- **The keyboard under the bar,** in 07, with a lesson ticked: it stops above it now.
- **The filter rules,** in 07, also reached TEAMS, Routes & make-ups after a visit to Assignments. They reach this page only now.
- **Each red first, then green:** the checks have 51, 40, 46 and 24 parts. **Broken on purpose:** 8, 8 red. **Off:** the base's byte for byte. **Ledger** 0, **lint** exit 0. **Wider, and the usual view** (on the first 12b): 15 of 16 pictures the same; the Assign form at 601 is again off by 1 shade, in 16 pixels.
- **Not cured:** at 568 by 320 and 200% text, 07's bar and the navigation take 213 of 320px. The auditor does not hold the piece for it.

**On the integrator's end `d2941fbe7e47`:** all nine apply as they are; see the README.

## Owner questions

**Answered: the owner's yes to PH3 and PH7 to PH12** (his Q855 to Q861), read in `docs/handoffs/priority-list.md` on `claude/district-platform-phase2` at `6f7699136`. In the integrator's words, "a yes to the direction, for a phone's width only; each piece still needs its audit's TAKE and its runs." It does not turn the switch on. PH1, whether the phone layout is for the new teacher view only, is still open and is lane A's. A change to what a teacher sees after this is asked again.

The questions as they were put:

- **PH3** (sent by lane A; the real picture is now `pictures/assign-before-after.jpg`): "Assign to class" on a phone as a page of its own? Recommended: yes.
- **PH7** Assignments on a phone with shorter lessons and the buttons for ticked lessons at the foot, as in `pictures/assignments-before-after.jpg`? Recommended: yes.
- **PH8** The Library on a phone with shorter lessons and folders two to a line, as in `pictures/library-before-after.jpg`? Recommended: yes.
- **PH9** The lesson review on a phone with its notice above the buttons at the foot, as in `pictures/review-before-after.jpg`? Recommended: yes.
- **PH10** The question editor on a phone as the whole screen with larger buttons, as in `pictures/question-editor-before-after.jpg`? Recommended: yes.
- **PH11** Weekly Path on a phone as one block a student, though the list is about twice as long, as in `pictures/weekly-path-before-after.jpg`? Recommended: yes.
- **PH12** Pacing on a phone with a skill's four buttons as an even block, as in `pictures/pacing-before-after.jpg`? Recommended: yes.
