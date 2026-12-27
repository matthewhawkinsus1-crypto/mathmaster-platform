# The 15 weak points: who has a patch, and five patches to look at (27 December 2026)

The weak points are the ones listed at the end of [the administrator's walk-through](2026-12-27-administrator-walk-through.md). The patches are proposals in `slice-patches/administrator-small-patches/`. None is merged or applied to `src` on this branch.

## Where each weak point stands

"Fourth set" is the 82 patches waiting to go on main.

| # | Weak point | A patch exists? |
| --- | --- | --- |
| 1 | Analytics and Mastery empty | Half. `EV-1` fills Students and Demand; `EV-2`, for Analytics, is **not built** ([what I saw](2026-12-27-evidence-switch-on.md)) |
| 2 | Administration opens on repair tools | Yes: `classes-before-repairs`, the owner said yes (Q347). It no longer fitted. **Cut again here** |
| 3 | "ROOT ADMINISTRATOR" | For its place on the page, `ADMINISTRATION-READS-LEFT`, waiting for the owner. For the words: nobody |
| 4 | Nothing by school | `CR-1` is a sample district report, switched off. No real page by school: nobody |
| 5 | "On Track" at 1 of 4 | Yes: `ON-TRACK-NOTHING-DONE-4`, in the owner's words (Q323, Q328, Q399). It no longer fitted. **Cut again here** |
| 6 | Teacher accounts come last | Yes: `TEACHER-ACCOUNTS-FIRST`, waiting for the owner |
| 7 | "Permanently delete" on every row | Nobody. **Built here** |
| 8 | "RIGOR UNKNOWN" | Yes: `GRADEBOOK-SAYS-WHAT-IT-KNOWS`, waiting for the owner (polish row 621) |
| 9 | Item Analysis's program words | Yes, in the fourth set |
| 10 | Path content coverage's words | The two opening boxes: `ADMINISTRATION-READS-LEFT`. The counts and the table: nobody. **Built here** |
| 11 | "2026-27 district calendar" | Yes: `PACING-CALENDAR-BY-DISTRICT`, switched off; the words are to come back for a yes (polish row 334) |
| 12 | "Instructor Dashboard … eight class periods" | Yes: `POLISH-7-PAGE-HEADING`, the owner said yes (Q347) |
| 13 | Library's "onTime" and "Content V1" | "onTime": in the fourth set. "Content V1": nobody for the Library. **Built here** |
| 14 | Action Center's 79 rows | A fix is kept but left, by the rule for old screens (polish row 169); the new teacher view has its own list |
| 15 | Long lists are slow | Nobody |

## The five patches

All are cut on the fourth set (tree `88e52fb3442d`). They join in either order, all five to tree `71c06b4d4dba`. Apply each with `git apply --index`.

| # | Patch | Tree, alone | sha256 | The owner |
| --- | --- | --- | --- | --- |
| 2 | `CLASSES-BEFORE-REPAIRS-2` | `8512be458530` | `f025ed3adaeb394986f0bb6e42bcf96f20e08c1c5ee86e5a7f90cba70439eb01` | said yes (Q347) |
| 5 | `ON-TRACK-NOTHING-DONE-5` | `6778d8d239a0` | `479e060da257124cd8e68caf1eb9fd3467e691393d5fd915074d113bcf04774c` | said yes (Q323, Q328, Q399) |
| 7 | `DELETE-BEHIND-MORE` | `69849915b805` | `7e3c8443df4e670953b8b301d733e379957a01e70fab27b20e62436197bee9a4` | **question 1** |
| 10 | `COVERAGE-TABLE-PLAIN-WORDS` | `fbdbb71145ed` | `238c372cb054bddf090b8bb8fd0b4b0674335db26f5736a7cf8f773300fe626c` | **question 2** |
| 13 | `LIBRARY-VERSION-WHEN-TWO` | `f1368d609626` | `55df37e5b371ee7044ff43fe25f4f560a7eb81e53b3c2d67a06d16bc4dc090a9` | **question 3** |

### 2. Administration opens on classes

| Before | After |
| --- | --- |
| ![](2026-12-27-administrator-small-patches/2-administration-before.jpg) | ![](2026-12-27-administrator-small-patches/2-administration-after.jpg) |

The approved order, unchanged: classes and students, then the four repair boxes, then crash reporting. A crash that needs a look today still comes first on the page. The repair boxes are not folded away under "Maintenance": the owner did not say yes to that, so it is question 4.

### 5. "On Track" only when the week is done

| Before | After |
| --- | --- |
| ![](2026-12-27-administrator-small-patches/5-weekly-path-before.jpg) | ![](2026-12-27-administrator-small-patches/5-weekly-path-after.jpg) |

### 7. Permanent deletion is behind "More…"

| Before | After ("More…" pressed on the second student) |
| --- | --- |
| ![](2026-12-27-administrator-small-patches/7-student-rows-before.jpg) | ![](2026-12-27-administrator-small-patches/7-student-rows-after.jpg) |

The deletion still asks for the student ID to be typed.

### 10. Path content coverage in plain words

| Before | After |
| --- | --- |
| ![](2026-12-27-administrator-small-patches/10-coverage-table-before.jpg) | ![](2026-12-27-administrator-small-patches/10-coverage-table-after.jpg) |
| ![](2026-12-27-administrator-small-patches/10-coverage-tests-before.jpg) | ![](2026-12-27-administrator-small-patches/10-coverage-tests-after.jpg) |

No word breaks in half, and no number changes. Every word is in the patch's note. The rows are taller than before, because "Band 1: 1" is longer than "B1×1". The words above the green line are the ones `ADMINISTRATION-READS-LEFT` changes.

### 13. The Library names a version once there are two

| Before | After |
| --- | --- |
| ![](2026-12-27-administrator-small-patches/13-library-before.jpg) | ![](2026-12-27-administrator-small-patches/13-library-after.jpg) |

Classic view only; the new view does this already. Another lane kept the classic view as it was on purpose, and it is to be replaced, so **I would leave this one out**.

## Questions for the owner

1. **"Permanently delete" behind "More…"**, with this line beside it: "Deleting erases the student's account and their work, and cannot be undone. To only take them out of a class or stop their sign-in, use Classes & rosters." Yes or no?
2. **Path content coverage:** "Standards in this course" for "Wheel standards", "Finished" for "Production quality", "In progress" for "Candidate content", and the rest as pictured. Yes or no?
3. **The classic Library shows "Content V2" only on a lesson with more than one version.** Yes or no?
4. **Fold the repair boxes into one closed box titled "Maintenance"?** Not built. I recommend yes: they are one-off tools, and closed they cannot worry a visitor.

## What was checked

- **Each patch has a test that fails without it.** The three new ones were run both ways. The two cut again keep the tests they came with.
- **In a browser,** with all five applied: `adminAnswerInSightJourneys` (laptop, tablet, phone), `weeklyPathUnknownJourneys` and the 18-step administrator's walk pass. At 390 and 820 pixels wide the page does not scroll sideways; the coverage table scrolls in its own box.
- **First load:** 134.3, 650.1 and 764.0 KB for sign-in, student and teacher, the same with and without the five.
- **The switch ledger** passes for each patch and for the five together. Lint has no error.
- **The full platform run, all five applied:** 24,947 tests, 24,943 pass, 2 skipped, 2 fail. Both failures came from these patches (below). Both tests are updated and pass; since that run only tests and a note have changed, so the whole run was not repeated.
- **Not run:** the emulator suites, and the other browser checks.

**Two platform tests were changed. Please look at both:**

- `assignmentAverageSecureAtMost` (patch 5) holds a fingerprint of 600 made-up students, and the fingerprint included the label "On Track". With that label put back, it is main's to the byte, so nothing else moved. The fingerprint was made again, as was done for "Not enough work yet".
- `newTeacherViewPlan` (patch 13) held on purpose that the classic Library stays as it was, "Content V1" included. It now holds the new behaviour, for one version and for two.

**Two browser checks were edited.** `adminAnswerInSightJourneys` presses "More…" before the deletion (patch 7), and scrolls to "Create a class" to reach the top of the page, where the roster check used to be (patch 2). What each checks is unchanged.

**Where they meet other patches:**

- On bare main, 2, 7 and 10 apply. 5 and 13 need the fourth set.
- `DELETE-BEHIND-MORE` with `TEACHER-ACCOUNTS-FIRST`, and `COVERAGE-TABLE-PLAIN-WORDS` with `ADMINISTRATION-READS-LEFT`: only the switch-ledger record file refuses. The code does not meet. Whichever goes second needs its records joined by hand.
- `PURGE-DELETION-LEFTOVERS` on `preview-new-student-view` also changes the "Permanently delete" words. Not tried together.
