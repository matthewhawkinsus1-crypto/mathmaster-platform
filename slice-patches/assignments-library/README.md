# Assignment making and the Library: patches for audit

**Every patch here changes what a teacher sees today, so each needs the owner's own yes before it merges** (box (a) in the switch ledger; there is no switch). None touches a server function, a rule or an index. Each stands alone on its base; apply with `git am`.

| Patch | Walk row | What a teacher sees change | Kind |
| --- | --- | --- | --- |
| `ASSIGNMENT-MENU-FITS` | 32 | An assignment's ⋮ menu opens where the most of it can be seen: all sixteen actions in a window 768 high, at the usual text size. **In a shorter window, such as 600 high, Archive and Delete still need a scroll.** Before, 6 to 10 actions were hidden. | looks |
| `ASSIGNMENT-MENU-EDIT-QUESTIONS` | 32 | The menu says "Edit Questions", not "Repair Center / Edit Questions". | **words: waits for the owner's yes** |
| `REVIEW-FIRST-BOX-QUIET` | 28 | The first box of the review is quiet grey for a lesson with no pictures, or few. It was red, or yellow. | looks |
| `REVIEW-FIRST-BOX-WORDS` | 28 | The same box no longer tells a teacher to have the AI rebuild a good practice. | **words: waits for the owner's yes** |
| `PACING-PLAIN-WORDS` | 156 | Curriculum Pacing says "Parts in the course" and "How far ahead, in parts". | **words: waits for the owner's yes** |
| `REVIEW-ASKS-FIRST` | 12, half | The review opens on the title, folder and dates, then the classes. Two panels of advice move from the first step to the last. No word or check changes. | layout |
| `OLDER-LESSON-WORDS` | 44 | A lesson with no course says so in plain words when a teacher tries to edit it. | **words: waits for the owner's yes** |
| `REVIEW-TITLE-ONCE` | the lead's page, together tester | The review of a Library lesson says its title once, not twice. | a repeat removed |
| `EXIT-TICKET-TIMING-ENDS` | from the Balance lane, by the lead | Taking out a lesson's last exit ticket question turns its timing off and says so. Before, another question was locked and timed in its place, and nobody was told. | behaviour, and **words: waits for the owner's yes** |

| Patch | Base | sha256 | Tree it gives |
| --- | --- | --- | --- |
| `ASSIGNMENT-MENU-FITS` | `870b3d781` | `c6cbdd515e64738cc06011fd3d29970eba4f0b7ed372f882bd80061babbed3de` | `6328e111c6364c532f650da3d1600cc32aeb319b` |
| `ASSIGNMENT-MENU-EDIT-QUESTIONS` | `870b3d781` | `fe26a2397e74b08ae36c271bdcecbe950547468bbd5706c5df233367bbd17d4c` | `70a12a463f50b837cb9b40a0f8ea44cf31305498` |
| `REVIEW-FIRST-BOX-QUIET` | `870b3d781` | `f613ec960deb34dd827f8d6a02f5a8352fd572accc562464c1264e219113186a` | `f107b91c76303c59d4b3ab47567aae5661ebe623` |
| `REVIEW-FIRST-BOX-WORDS` | `870b3d781` | `c8b54a4b7a7fa7eaada4d686baee4dde948cc67235cca1e14b70d2e5667e1acd` | `b1a7d163099291b1d42315f3f00d7db1b1b42210` |
| `PACING-PLAIN-WORDS` | `870b3d781` | `dcaa79376df054e74ca9b8733c93d3beca724890878ff6fd016c3edb34d7d26b` | `f273387676d8fd8d7ff74bac81bbfb0cd81bb015` |
| `REVIEW-ASKS-FIRST` | `870b3d781` | `1aeaba4d5d9b6cf5bf60449a1723ebd8fa80fd3f7cb874af9a0bf09f0c7c53ba` | `a817c4d8f6f521e493fc434db76615bf3698cba0` |
| `OLDER-LESSON-WORDS` | `870b3d781` | `e3ec1512ebf347ecc0aa2001bfc87be7a55473f58d64a07ff604673397386ab6` | `db066fb5e64a01e5376a67fffeb92501f7cd2957` |
| `REVIEW-TITLE-ONCE` | `b73bf72a2` | `3876bcf5b0397f2db37011980bca84d04b8512209a8943ac8ff1f2e5a4bfd913` | `1cbcd71e232b4c7b5d38ced91a3884ef9d531920` |
| `EXIT-TICKET-TIMING-ENDS` | `06dfdc163` | `864c9a38683a55e7a1c9dbfec26bc58dbff9bbea2760efb919fe8d270f7104d0` | `1c0f5a8766aad850b703586be492623a8f311441` |

`870b3d781` is main (tree `64b45191617c`). `b73bf72a2` is #901's branch, as the lead asked for that file. It changes one line, in a place neither #901 nor #923 touches, and its product change also applies on main alone (its ledger record does not: #901 creates that file).

**Two pairs meet.** The two menu patches, and the two first-box patches, change different lines of one product file and merge there without a conflict. Each pair adds the same new ledger record, so the second of a pair conflicts in that record only: keep every entry.

**On main `06dfdc163` (tree `27839cff8fbb`):** the seven patches cut on `870b3d781` apply cleanly, one at a time. `REVIEW-TITLE-ONCE` still needs #901 first.

## `EXIT-TICKET-TIMING-ENDS`

Reproduced in the demo school on this main, on the shared sealed rig (`claude/lane-safari-firefox-walk` @ `e502f146b`), 1366 by 768. The teacher excludes both exit ticket questions of 3×3 Systems in the question editor, during class.

| | Before | After |
| --- | --- | --- |
| Teacher, on Save | Nothing is said | "Exit ticket timing is off. This lesson no longer has an exit ticket (DOL), so its timing is turned off; if you add one back, turn the timing on again in Review / Edit Setup." |
| Teacher, Home | The DOL row stays: "Opens automatically at 8:55 PM", with "Open now" | No DOL row |
| Student, question list | "Practice Q1 · Opens 8:55 PM": locked until then | All six Practice questions open |
| Student, when it opens | "Your exit ticket (DOL) is open… do this one first", "Answer all 1 question before the timer reaches zero", on Practice 1 | Nothing opens as an exit ticket |

- **The notice's advice was followed:** one question put back, the box in Review / Edit Setup was there and unticked, and ticking it brought the DOL row back.
- **Left alone:** a lesson that keeps an exit ticket question, and an older lesson with no exit ticket section, which may time one question on purpose.
- **Not mended by this:** a lesson already in this state stays so until its setup is saved again. From the lesson alone it cannot be told from an older one that times a question on purpose.
- **The other save, with a changed grade weight or a live repair:** the timing goes off there too. The product code did this already; three tests hold it now, and the grade weight one was done in the browser. The teacher is told both things: "Grade weights saved" and "Exit ticket timing is off".
- **A student in the exit ticket at the moment the teacher saves:** the question goes from the screen and the list, and they are put on the lesson's last question that is left (here Practice 6). Nothing tells them why. That move is main's own and is not changed. On main the banner stays: "The exit ticket is open now. Answer all 1 question before the timer reaches zero", for Practice 1. With the patch the banner and the timer go.
- **A student in the wrongly timed Practice 1 when the timing goes off** (a lesson left that way before this patch, whose setup is saved again): they stay on the question with the steps they had done, and the banner and timer go. A pop-up that was already open, "Exit ticket (DOL) is open… 14m remains", stays until it is closed.
- **How the student's page was updated:** the harness's pages do not share a live database, so the record the teacher's save wrote was put into the student's open page by script. In the last case the script turned the timing off itself.
- **Beside #901 and #923:** the product change applies on both branches as it is.
- **Tests:** `exitTicketTimingAfterEdit.test.mjs`, 10, running the editor's real Save; seven planted faults, each red. The 2,512 tests in files that name this code or the timer passed before the last three tests were added, and `switchLedger.test.mjs` after. First load 0 bytes, no file changed.

## Where `REVIEW-ASKS-FIRST` meets the teacher view lane's `P22-teks`

- **The spot:** `src/components/teacher/LessonPreflightModal.jsx:2119`, the first line of the Check step after its list of what to fix. This patch puts the two advice panels there. `P22-teks` (`slice-patches/P22-teks/P22-teks.patch` on `claude/lane-teacher-view-standard`) puts its box "TEKS, question by question" at the same line.
- **A plain apply conflicts; a three-way one does not.** `git apply --3way`, which `git am -3` also does, joins the two by itself, in either order, with both kept: the two panels first, then the TEKS box. Audit two found this and it was tried again here with this cut. Putting the TEKS box first would be a choice of look, not a need.
- **Clear of the rest:** the same lines apply on #901, #918 and #923, and `SOLVER-SUPPORT-4` applies after them.
- **`RepresentationAudit.jsx`:** the panel now takes its heading level from the review: one below the Check step for a screen reader, as the warnings beside it do. Not lines the two first-box patches change.

## For the audit to weigh

- **`REVIEW-ASKS-FIRST`, for the owner with the picture:** on a laptop the button that creates or saves the lesson is always in the bottom bar, so a teacher can press it without scrolling to the advice, which used to be the first thing they saw. Nothing that stops a lesson has moved.
- **A window shorter than 768 still scrolls the menu.** Audit two measured 1366 by 600, nearer a real Chromebook window with the browser's own bars: the last two actions, Archive and Delete, are out of sight until the teacher scrolls.

- **`REVIEW-FIRST-BOX-QUIET` also changes yellow to grey** for a lesson with a few pictures, such as Solving Linear Equations (2 of 37). Red alone made grey, a lesson with none would have looked better than a lesson with some. Notes from the import stay yellow.
- **`PACING-PLAIN-WORDS` goes past the three phrases on the owner's list**, because the page says "window" and "provisional" in six other places. For a class with saved numbers while a calendar is in use, the top now says "Your own numbers are saved, but not in use. The district calendar sets the timing for this class." (audit two's words; it said the override was active, which was not true). It also adds one sentence: with a calendar in use, "The two numbers above count only when no calendar is in use." That was already so, for any class whose course has a calendar, during the school year; a test holds it for Algebra I.
- **`ASSIGNMENT-MENU-EDIT-QUESTIONS` leaves two old mentions** in `src/AssignmentLibrary.jsx`, which is held with row 43. Both are messages set as the page is left, or when it cannot be.
- **The menu can open beside its button**, over the lesson's own title line, when all of it fits neither above nor below.

## The checks

| Check | Result |
| --- | --- |
| Full platform run, alone, on the final tree of the six (`77d5f172cf90`), 22 December 23:40 to 00:30 UTC | 22,125 run: **22,123 pass, 0 fail, 2 skipped** (exit 0). The two skipped are main's own (`real callable…`, marked SKIP) |
| Full platform run, alone, on the final tree of all eight (`16371313990a`), 23 December 00:30 to 01:16 UTC | 22,127 run: **22,125 pass, 0 fail, 2 skipped** (exit 0), the same two skipped |
| Full platform run, alone, on main `06dfdc163` with all nine (tree `5d2c95cc27d6`), 23 December 02:38 to 03:24 UTC | 22,180 run: **22,178 pass, 0 fail, 2 skipped** (exit 0), the same two skipped |
| Browser, all eight together, every request to another machine blocked and logged | `journeys.mjs`, all 13 journeys at 1366 x 768: pass. The pictures' screens opened again too. No request left for another machine but the rig's own proof calls, all refused |
| `REVIEW-ASKS-FIRST`, `OLDER-LESSON-WORDS` | Not in the run on the six. The tests that name the files they change passed (646 and 674) before the last re-cut, and the tests changed by it pass after. First load measured again on these cuts |
| Each patch alone | Its own tests pass; lint of the combined tree, and of the re-cut pacing patch, is clean; switch ledger exit 0; build and first-load check exit 0 |
| `REVIEW-TITLE-ONCE` | Cut and tested alone on #901's branch. In the full run its product line was on main |
| Browser, all six together | `journeys.mjs`: 13 journeys at 1440 x 900; D, E, K and L at 1366 x 768 and 1024 x 768; all pass |
| Not run | Any other browser driver, a phone, dark mode, larger text, the new teacher view; the rules and emulator suites (nothing here touches them) |

| Patch | Red without the fix |
| --- | --- |
| `ASSIGNMENT-MENU-FITS` | Journey L: "not: Force New Classroom Post…, Move to Folder, Duplicate, Pause, Archive, Delete"; the placement test, for each of five changes to the rule |
| `ASSIGNMENT-MENU-EDIT-QUESTIONS` | `assignmentCardMenu.test.mjs`, 1 |
| `REVIEW-FIRST-BOX-QUIET` | `representationAuditTone.test.mjs`, 3 of 4 |
| `REVIEW-FIRST-BOX-WORDS` | `districtDOL2Import.test.mjs`, 1. Its old check named the old words, so it could no longer have failed; it names the new ones now, with the reason beside it |
| `PACING-PLAIN-WORDS` | `pacingPlainWords.test.mjs`, 3 of the first 3 with the words as on main; the new fourth is red for each of three faults: the old bold words, the old sentence, the two swapped |
| `REVIEW-ASKS-FIRST` | `reviewAsksFirst.test.mjs`, 2 of 2. For the heading level: that test and `accessibilityNamedControls.test.mjs` go red with no level given and with the two swapped; the first alone when the panel ignores it |
| `OLDER-LESSON-WORDS` | `repairCenterLegacyAssignment.test.mjs` and `storedAssignmentV5.test.mjs`, 1 each. Both named the old words; the reason is beside each |
| `REVIEW-TITLE-ONCE` | `reviewHeadingTitleOnce.test.mjs`, 1 of 1 |

## First load, by content

Measured with `compare.mjs`, both builds with the same commit and time, file names held still. For seven of the eight: sign-in, student Home and teacher Home **0 bytes, no file changed**. `OLDER-LESSON-WORDS`: student Home and teacher Home **40 bytes smaller** as written (4 compressed, names held still), sign-in 0; the one file is `storedAssignmentV5`.

## The pictures, before and after

Demo school data on main's screens, today's teacher view, light, 1366 by 768, development server.

Before on the left, after on the right. "After" has all the patches in, so a picture can show more than one.

**`ASSIGNMENT-MENU-FITS` and `ASSIGNMENT-MENU-EDIT-QUESTIONS`** (Assignments, ⋮ on the first lesson)

![](pictures/assignment-menu.jpg)

**`REVIEW-FIRST-BOX-QUIET`, `REVIEW-FIRST-BOX-WORDS` and `REVIEW-TITLE-ONCE`** (Library, Assign to class, tick Algebra I Period 1, Save Dates)

![](pictures/review-library-practice.jpg)

**`REVIEW-FIRST-BOX-QUIET`, a lesson with a few pictures** (Create and Assign, upload Solving Linear Equations)

![](pictures/review-few-pictures.jpg)

**`PACING-PLAIN-WORDS`** (Curriculum Pacing, Algebra II Period 3)

![](pictures/pacing.jpg)

**`PACING-PLAIN-WORDS`, a class with saved numbers while the calendar is in use** (the same page, after typing 6 in the first box)

![](pictures/pacing-saved-numbers.jpg)

**`REVIEW-ASKS-FIRST`** (Create and Assign, upload Solving Linear Equations: before, after, and after pressing "4. Check")

![](pictures/review-asks-first.jpg)

**`OLDER-LESSON-WORDS`** (the test school, Assignments, ⋮, Edit Questions)

![](pictures/older-lesson.jpg)

**`EXIT-TICKET-TIMING-ENDS`** (left: before, a student's Practice 1 with "Exit ticket open"; right: after, what the teacher is told on Save)

![](pictures/exit-ticket-timing-ends.jpg)

**`EXIT-TICKET-TIMING-ENDS`, a student who was in the exit ticket, just after the teacher's save** (left: main; right: with the patch)

![](pictures/exit-ticket-student-at-the-save.jpg)
