# The 15 weak points: who has a patch, and five patches to look at (27 December 2026)

The weak points are the ones listed at the end of [the administrator's walk-through](2026-12-27-administrator-walk-through.md). The patches are in `slice-patches/administrator-small-patches/`. None is merged or applied to `src` on this branch. **The owner has said yes to 2, 5, 7, 10 and the Maintenance box; 13 is left out.** His yes to 5 covers its one new sentence, for a week that could not be loaded (Q610).

## Where each weak point stands

"Fourth set" is the 82 patches waiting to go on main.

| # | Weak point | A patch exists? |
| --- | --- | --- |
| 1 | Analytics and Mastery empty | Yes: `EV-1` and `EV-2`, switched off ([results](2026-12-27-one-level-on-every-screen.md)) |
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

## The set for the next main

Four of the small patches, cut on the next main `54ecf00dc` (tree `ed3346ee1ea3`) after the two My Math Path patches (tree `ce78330ca70a`). In `slice-patches/administrator-small-patches/on-next-main/`, in this order:

| Patch | Tree after it | sha256 begins |
| --- | --- | --- |
| `CLASSES-BEFORE-REPAIRS-2.patch` | `824d0e91a42a` | `167c16fa13a8` |
| `MAINTENANCE-BOX.patch` | `7b9d1c5ddec1` | `adc04cf22c7a` |
| `DELETE-BEHIND-MORE.patch` | `ac1fb6dff8bc` | `733b29fec926` |
| `COVERAGE-TABLE-PLAIN-WORDS.patch` | **`56bc367aa616`** | `0316ec7467ff` |

- The code is line for line the code of the fourth-set cuts. Only the ledger rows and one test differ.
- **The test:** #1020 added one that presses "Permanently delete" in a student's row. That button is now behind the row's "More…", so the test opens "More…" first, and checks that only that row then offers it. The same will be needed when the fourth set meets the next main.
- Checks: 589 related tests pass, none fail; the Administration journey and the private-controls journey pass in the browser; the ledger is complete; lint has no errors; no byte is added to anyone's first Home.
- Audit eight has read all four: TAKE. **The full platform run** on the last tree: 24,965 tests, 24,963 pass, 2 skipped, none fail.

## The five patches

All are cut on the fourth set (tree `88e52fb3442d`). Apply each with `git apply --index`.

| # | Patch | Goes on | Tree after it | sha256 begins | The owner |
| --- | --- | --- | --- | --- | --- |
| 2 | `CLASSES-BEFORE-REPAIRS-2` | the fourth set | `a79e6eebf731` | `5134aae40844` | yes (Q347) |
| 2b | `MAINTENANCE-BOX` | patch 2 | `325ca0541f18` | `41ac4499631a` | yes (Q608) |
| 5 | `ON-TRACK-NOTHING-DONE-5` | the fourth set, **without** `EV-1` | `7d65eda1f62d` | `4a1d15cf23f9` | yes (Q323, Q328, Q399, Q610) |
| 5 | `ON-TRACK-NOTHING-DONE-5-AFTER-EV` | everything below, **with** `EV-1` | `644489e3df95` | `5b40d394e03d` | the same change |
| 7 | `DELETE-BEHIND-MORE` | the fourth set | `1ba1e79e36ba` | `8d1a2766a373` | yes (Q606) |
| 10 | `COVERAGE-TABLE-PLAIN-WORDS` | the fourth set | `c5d354eb9721` | `ada78d781a56` | yes (Q607) |
| 13 | `LIBRARY-VERSION-WHEN-TWO` | the fourth set | `f1368d609626` | `55df37e5b371` | left out |

**2, 2b, 5, 7 and 10 without the level patches:** in that order, to tree `b0a8b1e28677`.
**With them:** `TEACHER-RECORDS-READ-ONCE`, `EV-1`, `EV-1-VITE`, `EV-2`, `ABOVE-LEVEL-NEEDS-COURSE-LEVEL`, `ABOVE-LEVEL-IN-MY-MATH-PATH`, `REVIEW-AT-COURSE-LEVEL`, `WEEKLY-PLANNER-FROM-TEACHER-KIT`, 2, 2b, 7, 10 (tree `b56e28a8d556`), then `ON-TRACK-NOTHING-DONE-5-AFTER-EV`, to tree `644489e3df95`. Without the two My Math Path patches the last one refuses, and I would cut it again. `EV-1` and patch 5 change the same import line of the Students screen, so the first cut of 5 refuses there.

**What changed after audit eight:** patches 2, 7 and 10 no longer say they wait for a yes. Patch 10 counts questions, not question families, with a test of three questions in one family; and it says the full rule for a finished standard.

### 2. Administration opens on classes

| Before | After |
| --- | --- |
| ![](2026-12-27-administrator-small-patches/2-administration-before.jpg) | ![](2026-12-27-administrator-small-patches/2-administration-after.jpg) |

The approved order, unchanged: classes and students, then the four repair boxes, then crash reporting. A crash that needs a look today still comes first on the page.

### 2b. The repair boxes are in one closed box, "Maintenance"

| Closed, as the page opens | Opened |
| --- | --- |
| ![](2026-12-27-administrator-small-patches/maintenance-closed.jpg) | ![](2026-12-27-administrator-small-patches/maintenance-open.jpg) |

- **What needs a person is said outside the closed box.** That covers a school with no classes, a step waiting in "Students' own assignment controls", a status that could not be read, and anything a check finds while the page is open. The other three boxes know nothing until someone presses their check, as today.
- **Keyboard and screen reader:** it is a heading with a button that says it is closed or open. Enter and Space open and close it, and Tab passes over what is inside while it is closed. Checked at 1366, 820 and 390 wide, light and dark. No real screen reader was used.
- **No new read,** and nothing inside the four boxes changed.
- **Three browser checks open the box first,** so that they still read the four boxes: `privateControlsJourneys`, `accessibilityTeacherScreens` and `darkModeCertification`.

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

## What was checked

- **Each patch has its own test.**
- **In a browser,** with 2, 2b, 5, 7 and 10 applied: `adminAnswerInSightJourneys`, `weeklyPathUnknownJourneys`, `privateControlsJourneys` (P5, the repair box) and the 18-step administrator's walk pass. The accessibility sweep of Administration (laptop and phone) finds nothing, and the dark mode check of Administration passes.
- **First load,** compressed, all applied and the level switch off: sign-in the same, a student's Home 1 byte less, a teacher's Home 3 bytes more.
- **The switch ledger** passes for each patch and for all together. Lint has no error.
- **The full platform run,** with the level patches: 24,981 tests, 24,978 pass, 2 skipped, 1 fail. The failure was in `EV-2` and is fixed ([the checks there](2026-12-27-one-level-on-every-screen.md#checks)).
- **Not run:** the emulator suites, and the other browser checks.

**Two platform tests were changed. Please look at both:**

- `assignmentAverageSecureAtMost` (patch 5) holds a fingerprint of 600 made-up students, and the fingerprint included the label "On Track". With that label put back, it is main's to the byte, so nothing else moved. The fingerprint was made again, as was done for "Not enough work yet".
- `newTeacherViewPlan` (patch 13) held on purpose that the classic Library stays as it was, "Content V1" included. It now holds the new behaviour, for one version and for two.

**Browser checks edited for 2 and 7** (for 2b, see above). `adminAnswerInSightJourneys` presses "More…" before the deletion (patch 7), and scrolls to "Create a class" to reach the top of the page, where the roster check used to be (patch 2). What each checks is unchanged.

**Where they meet other patches:**

- On bare main, 2, 7 and 10 apply. 5 and 13 need the fourth set.
- `DELETE-BEHIND-MORE` with `TEACHER-ACCOUNTS-FIRST`, and `COVERAGE-TABLE-PLAIN-WORDS` with `ADMINISTRATION-READS-LEFT`: only the switch-ledger record file refuses. The code does not meet. Whichever goes second needs its records joined by hand.
- `PURGE-DELETION-LEFTOVERS` on `preview-new-student-view` also changes the "Permanently delete" words. Not tried together.
