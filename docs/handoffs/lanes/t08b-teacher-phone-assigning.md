# Track 8, lane B: a phone's own layout for making and giving work

Branch `claude/lane-t08b-teacher-phone-assigning`. **Base: `eb49e40c0b33` (tree `08b3011bee22`), the tip of `claude/lane-after-release-set` when this lane started (20:01 UTC, 30 December 2026), plus lane A's pieces 01 to 05 as cut on the line; tree `735bc8d821c6`.** Patches and pictures: `slice-patches/t08b-teacher-phone-assigning/`.

Order: 1 Assign to class, 2 Assignments, 3 Library, 4 Lesson review, 5 question editor, 6 Weekly Path, 7 Pacing. One patch a page.

**READY, 06 to 15, 31 December 2026. 09 never without 15.** 14 and 15 have their own sections. Of 06 to 13: the audit's TAKE on every one, the whole suite green on both ends. The counts are under "The audit". Where a section below says NOT READY, it was so when written.

## On Monday's end tree `a709300a41d6` (2 January 2027): NOT READY (the audit and the whole suite owed)

`slice-patches/t08b-teacher-phone-assigning/on-monday-a709300a41d6/`. The twelve files and 16 apply unchanged after lane A's Monday five: `a95d77f4fdf6` to `1f312dca232b`, with 16 `0f38db5105ea`. Its README has every tree and what was run. The sets above and below stand for the line.

**The owner has answered PH1 yes** (and PH2, PH4 to PH6), by the lanes lead's word of 2 January. So every question of this lane is answered. The switch stays off; turning it on is its own step.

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
- **Ledger** from `eb49e40c0b33` in one step: 0. From `9c9f13f819e7` the base itself is not 0: 2 hunks without a box and 4 gone, before this lane; not mine to mend. **Lint** exit 0. `switchLedger` and the phone unit test: 19 of 19.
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
| 4b | `13-REVIEW-OVER-ANY-TAB.patch` | `48f99868b8cd` | `121f107639d8` | `094d97b1336f` |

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
- **Ledger** 0 after each, from `eb49e40c0b33`. **Lint** exit 0. Phone unit tests and `switchLedger` pass on every tree. After the second cut the checks of pieces 1, 2, 4 and 5 were run again: no finding. The 20 pictures and the breaks are from the first cut; the stylesheets are the same.

**Not seen:** the editor on a lesson students have worked on, or with a replaced question; Weekly Path with a short week, a swap or a mastery band that is a button. No made-up lesson or student here has them.

## The audit: TAKE on all ten files; the whole suite green; READY

`docs/handoffs/lanes/audit-t10.md` on `claude/lane-audit-t10` at `3b6ca9c48`: TAKE on 06 to 12 with 12b. At `6e98f9bf6`: **TAKE on 06 to 12 with 12b and 12c, nothing asked;** it saw the foot's buttons free with a notice up at six sizes. 13's guard holds; **the integrator ruled on 31 December that its file is not ask-first (`priority-list.md` at `6c182e583`), and at `9db36a0bb` the auditor has seen it over Home, with the patch and without: TAKE.** The steps: `t08b-teacher-phone-assigning/rig/review-over-home.mjs`. **06, 07, 09 and 10 never without 12b and 12c.**

| File | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| `12b-AFTER-AUDIT.patch` | `8548e401806f` | `121f107639d8` | `57aec3faa31f` |
| `12c-AFTER-AUDIT-2.patch` | `1c23fb7779f6` | `57aec3faa31f` | `aa69b624c2fe` |
| `13-REVIEW-OVER-ANY-TAB.patch`, the same file | `48f99868b8cd` | `aa69b624c2fe` | `309d3aa3ec3d` |

**A slip, put right:** 12b was withdrawn for a recut, `a66ebf37b43f`, while the audit was giving the first one its TAKE. The first one is back, as audited. The recut is withdrawn, and it had a fault of its own: at 320 by 568 and 200% text, with a notice up, it pushed Cancel and Next off the screen. The new check found that. It was in no other file.

**12b cures:** the notice that ran off the top and could not be closed (06, 09, 10); the keyboard under the bar (07); the filter rules that reached TEAMS, Routes & make-ups (07).

**12c cures:**

- the keyboard no longer lands under a notice in 06, 09 and 10;
- on a phone on its side, 568 by 320, it no longer lands under the tabs at the top in 07, at 100 and 150% text. At 200% there the bar and the navigation still take 213 of 320px;
- `pointer-events: auto` on the notice is gone from all three: nothing needed it;
- the checks now scroll a long notice by hand to its last words, and see that the foot stays free.

**Checked:** the four checks have 52, 42, 47 and 25 parts, none red. **Broken on purpose:** 12b 5, 5 red; 12c 8, 8 red. **Off:** the base's byte for byte. **Ledger** 0, **lint** exit 0, phone unit tests and `switchLedger` 22 of 22. **Wider, and the usual view:** 15 of 16 pictures the same; the Assign form at 601 is off by 1 shade in 10 pixels.

**On the line's tip `ca7dc16a5`:** all apply as they are after lane A's five, `652103b56023` after 12c, `0c128b898c89` after 13, ledger 0.

**The whole suite, each end alone, all ten files in:**

- `309d3aa3ec3d`: `tests/platform` 25,717 tests, 25,715 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165.
- `0c128b898c89`, on the line's tip: `tests/platform` 25,728 tests, 25,726 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165.

The trees between were not run whole.

## 14, tests only, for lane C's Live room: TAKE; the whole suite green; READY

`14-OVERLAY-TEST-KNOWS-THE-LIVE-ROOM-TESTS-ONLY.patch`, sha256 `bf6082d257c7`. After 13. **C8 must not land after 06 to 13 without it.** The audit found that with these files beneath, C8 (`720f564d6b45`) turns `teacherPhoneOverlaySheets.test.mjs` red: the Live room asks for its sheet inside a loader, and the test knew only a line of its own. No page is wrong. The audit's cure is the ground of this one. This one is also green before C8 is there, so it can land first; and it holds the sheet inside the one loader.

| On | Before | After |
| --- | --- | --- |
| this lane's end | `309d3aa3ec3d` | `58685fcfabfa` |
| the line at `ca7dc16a5` | `0c128b898c89` | `0ff98d6cd5ae` |
| the line at `293a25167` | `bbc86ef2c350` | `99b7a8fc0946` |

- **Red first:** the old test, with C8's files there, 1 of 3 red. The new one green, with C8's files and without. C8's files were laid on this lane's end for this without their ledger records.
- **Broken on purpose:** with C8 21, 21 red; without 13, 13 red. Among them all it caught before: no guard, another switch, a failure not caught, an import at the top, a sheet nobody asks for.
- On `0ff98d6cd5ae`: phone and ledger tests 23 of 23, `tests/tools` 2,165 of 2,165, ledger 0. On lane C's files, its phone tests too: 17 of 17.
- **The whole suite on `0ff98d6cd5ae`:** `tests/platform` 25,729 tests, 25,727 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165.
- Not tried on the integrator's end `d2941fbe7e47`.
- **Read by lane C's auditor: TAKE** (`claude/lane-ll-audit-student-polish` at `39f492568b`), on a true join with lanes A and C and C8: 4 of 4, phone unit tests 12 of 12, 11 breaks 11 red.
- **The lanes lead's ruling, 31 December, 02:17 UTC:** of two cuts of this cure this one lands, after 13, with the ten. Lane A's `3f27672cdb00` is withdrawn: three of the auditor's breaks slip past it. For some minutes before that this file was off the branch; it is the very same file.

## One landing: the ledger in one step, and 16 (records only)

`node scripts/switch-ledger.mjs --base <base>`, all files squashed into one commit on the base. `switchLedger` 14 of 14 on every passing row with 16, and on every A-and-B-together row without it.

| Line | Lane A's five and these twelve in one landing, no 16 | Lane A's in before, these twelve after, no 16 | The same, with 16 |
| --- | --- | --- | --- |
| `eb49e40c0b33` | passes, `f96d0091d109` | FAILS | passes, `2d4f24179797` |
| `ca7dc16a5` | passes, `b909f1103776` | FAILS | passes, `478767be10a8` |
| `293a25167` | passes, `58e8d980585e` | FAILS | passes, `8bbc7101fb91` |
| `50432559f` | passes, `abd84ae588f4` | FAILS | passes, `d321ebc4dd2e` |
| the integrator's end `d2941fbe7e47` | passes, `533256e0b0bb` | FAILS | passes, `6b26b257827b` |

What fails is one record, `phoneLayouts.js`: lane A makes that file and these files add lines to it, so what the change is depends on where it is counted from. "Ledger 0 after each", said above, was counted from the line each time, never from a base with lane A's in it.

`16-RECORDS-ONLY-WHEN-LANE-A-LANDED-BEFORE.patch`, sha256 `ffb5d0651c3b`, goes last. **With A's and these together it must be left out: the ledger fails with it.** **The audit's TAKE is in, for that one case,** tried by it on `eb49e40c0b33` and `50432559f`.

**Which record of `phoneLayouts.js` for which landing** (the audit's table; `docs/handoffs/lanes/audit-t10.md`):

| What lands in one merge | What to put in |
| --- | --- |
| lanes A, B and C | lane A's record file `03318f24002a`, in `slice-patches/t08-teacher-phone/records-for-one-landing/` on `claude/lane-t08-teacher-phone`. **NOT 16** |
| lanes A and B | nothing. **NOT 16** |
| these twelve, with lane A's five already in | `16` |
| anything else with lane C in it, or in before | neither: make the record with the ledger's `--write-pending --prune`, once the join is committed (a rule, not run) |

## The mathematics fonts (the integrator's note, 31 December, 04:55 UTC)

`node_modules` was never a link where a browser was used: a fresh `npm ci`, and hard-link copies of it. "outside of Vite" counts 0 in every log kept, and 0 in a new run. All 20 font faces load from this server. The seven checks were run again that way, 251 parts, no finding, and **not one of them asked for a mathematics font: none of their screens draws mathematics.** So no width here was measured in a stand-in font, and **the review and the editor on a phone, with a lesson whose questions show mathematics, have not been measured at all.** Seen since: file 15, below.

## 15, mathematics on a phone: TAKE; the whole suite green; READY

`15-MATHEMATICS-ON-A-PHONE.patch`, sha256 `9f306264d17f`. After 14. (First cut `141d179822af`, withdrawn: the audit's one change, in the check only.) By the lanes lead: 09 is never taken without 15. **The audit's TAKE is in** on this cut, 31 December. **The whole suite on `b909f1103776`:** `tests/platform` 25,729 tests, 25,727 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165.

| On | Before | After |
| --- | --- | --- |
| this lane's end | `58685fcfabfa` | `f96d0091d109` |
| the line at `ca7dc16a5` | `0ff98d6cd5ae` | `b909f1103776` |
| the line at `293a25167` | `99b7a8fc0946` | `58e8d980585e` |

An eighth browser check, `teacherPhoneMathsJourneys.mjs`: a lesson with built fractions, a root, a long equation and a system, at 390 and 360 wide, 100 to 200% text, in the mathematics fonts (7 faces, all served; it is red if one is refused). 74 parts. Before the cures, 9 of them red (A 1, B 6, C 2):

- **A, a fault of 09:** at 360 the system's first equation lost its right side in "See it as a student". The sheet's padding reached the preview and the question in it. With the layout off it fits.
- **B, there before:** a long sum typed without spaces made the whole editor slide.
- **C, there before:** one unbroken word in "Preview controls" at 200% text made the review slide.

Pictures, before the cure and after: `pictures/maths-before-after.jpg`. **Broken on purpose:** 5, 5 red (each cure, a font refused, a long line that cannot be slid). The review's and the editor's own checks 47 and 25, no finding. Off: the base's byte for byte, 744 files. Ledger 0, lint 0, phone and ledger tests 23 of 23.

**Not cured here, `src/MathDisplay.jsx`, with the lanes lead for the owner (EX1):**

- D: a long equation on a line of its own is cut at its box's edge and slides inside it, with nothing to show that. The check holds that it can be slid to its end, and prints how much is out of sight.
- E: a long equation inside a sentence is cut and cannot be slid, on a student's own page too. The check prints it as NOT CURED, and lets by only that: not drawn, cut below or cut at the left are red, 3 of 3. Letting it slide the simple way was tried in a break: it then clips fractions in a sentence.

## Owner questions

**Answered: the owner's yes to PH3 and PH7 to PH12** (his Q855 to Q861), read in `docs/handoffs/priority-list.md` on `claude/district-platform-phase2` at `6f7699136`. In the integrator's words, "a yes to the direction, for a phone's width only; each piece still needs its audit's TAKE and its runs." It does not turn the switch on. PH1, whether the phone layout is for the new teacher view only, was open then; he has since said yes. A change to what a teacher sees after this is asked again.

The questions as they were put:

- **PH3** (sent by lane A; the real picture is now `pictures/assign-before-after.jpg`): "Assign to class" on a phone as a page of its own? Recommended: yes.
- **PH7** Assignments on a phone with shorter lessons and the buttons for ticked lessons at the foot, as in `pictures/assignments-before-after.jpg`? Recommended: yes.
- **PH8** The Library on a phone with shorter lessons and folders two to a line, as in `pictures/library-before-after.jpg`? Recommended: yes.
- **PH9** The lesson review on a phone with its notice above the buttons at the foot, as in `pictures/review-before-after.jpg`? Recommended: yes.
- **PH10** The question editor on a phone as the whole screen with larger buttons, as in `pictures/question-editor-before-after.jpg`? Recommended: yes.
- **PH11** Weekly Path on a phone as one block a student, though the list is about twice as long, as in `pictures/weekly-path-before-after.jpg`? Recommended: yes.
- **PH12** Pacing on a phone with a skill's four buttons as an even block, as in `pictures/pacing-before-after.jpg`? Recommended: yes.
