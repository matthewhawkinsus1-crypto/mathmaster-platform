# Lane: empty-loading-error-states

Branch `claude/lane-empty-loading-error-states`. Audit: audit one. What every screen of the new teacher view and the new student view says when there is nothing, when a read is slow, refused, or has no connection, and when a save fails. Newest entry on top.

## 30 December 2026, 06:52 UTC: E1 to E6 restated for the owner; none of the files fits the launch line as cut

E1 to E6 were sent to the lanes lead as one plain yes-or-no sentence each. None is answered on `docs/commercial/owner-decisions.md`; three are answered in part:

- E5: Q430 (the sentence when a class control does not save) and Q535 (the offline line on Home and Classes). Still open: the same on the other screens.
- E6: FD2, 29 December (the empty Library of a teacher's first day, another lane's patch). Still open: the Gradebook, and the Library where that lesson is not offered.
- E4: Q611 (one notice when a school's settings cannot be read). Still open: the setting shown as not read, and no save until it is read.

This page has no E7.

**Fit only, on `claude/lane-after-release-set` at `7e54fc738c6c`, nothing cut:** none of the five files applies as it is; each needs one new cut there. The fourth set is not on that line. Joins needed in code or tests: the guard, one test helper; `NOT-READ-IS-NOT-NONE`, none by hand; `STUDENT-NOT-READ-IS-NOT-NONE`, one import; `REFUSED-SAVES-SAID-PLAINLY`, five files, imports but for one message in `workspaceAssignmentActions.js`; `EMPTY-SCHOOL-SENTENCES`, none by hand. The ledger records are made again in all five. No test has run there.

## 28 December 2026, 01:40 UTC: cut again on the fourth set on `main` `e621c17f0`

`main` is `e621c17f0d0d` (tree `ed3346ee1ea3`). The fourth set on it ends at tree `f80367512598`. The goal lane's 437 (tree after `d5775fc802ef`) and 417 (`de4b2b2c1713`) apply unchanged, then these six, each with a plain `git apply`. The trees in the entries below no longer count.

**The settings guard is ready to be read now, on bare `main`: ledger records only. The other files wait for the fourth set's final tree;** the trees below show that they apply on the set as it stands.

**A. If the fourth set lands first, as its own pull request.** The ledger exits 0 at each step measured from the set's end tree.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `slice-patches/SETTINGS-NOT-SAVED-OVER.patch` | `1215e034a5bf0fbbe326d252572e7ec5f9e80768d26db66ca138536303313f3d` | `da6a1d2611f4e3b14a1ba5a1e53e19a530b8b273` |
| `slice-patches/if-437-lands/WEEKLY-GOAL-JOURNEY.patch` | `3c5eb8064dee59d0b1849b376533aa1ddfb2ae6d190f83e8ba911354d8cc66a8` | `ce126a62c5b8d2fb16b4c1ebf5fb6a10cae61609` |
| `slice-patches/NOT-READ-IS-NOT-NONE.patch` | `efae6a5bdbd9767e93944e7cfecd2dd135418c8647fe84b6f8c1d10c63993c55` | `793354763497b5484a6a4df4dc791e9c31387523` |
| `slice-patches/STUDENT-NOT-READ-IS-NOT-NONE.patch` | `4e950d8e4f29519e0d6381e2135912b7a6fe42f0d9769c08dcddb35025ae2000` | `efde8d08f9425fc9b826451b88be1997e2b2aef5` |
| `slice-patches/REFUSED-SAVES-SAID-PLAINLY.patch` | `753100784fbe3a4b623cde67e8e7d51b102bb955b6fae4f3908908124d3a6815` | `90417dd88fa21b26f72e5e855fc57bd9f6f6ee4b` |
| `slice-patches/EMPTY-SCHOOL-SENTENCES.patch` | `d7c2655b06f3b31790a32a2facdb144245edb85abcc64da5b3e7cfa152e4d6f2` | `14dc29856b4ce766e8a480a8544a1534e1767c89` |

**B. If they go in one pull request with the fourth set.** The guard and the journey as above, then these four. The ledger exits 0 at each step measured from `main` in one step. The end trees of A and B differ in three ledger record files only.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `slice-patches/if-one-request-with-the-set/NOT-READ-IS-NOT-NONE.patch` | `4f0b68211a8ab2c99896ec4e6ef30778c497975c20560fc5db39ca67b8c67c28` | `3128130909b8fb885542945f063d25c4fb145923` |
| `slice-patches/if-one-request-with-the-set/STUDENT-NOT-READ-IS-NOT-NONE.patch` | `4e950d8e4f29519e0d6381e2135912b7a6fe42f0d9769c08dcddb35025ae2000` | `aeadd2c2301760aab6cfad4188dca309b60dd1b9` |
| `slice-patches/if-one-request-with-the-set/REFUSED-SAVES-SAID-PLAINLY.patch` | `fedd2e2d7a16ba11e69e951de2c184e26431829a4d6a72a471d6bd8442cac363` | `a5201b87a807fb8b9aec85de9a4393403c79f9c7` |
| `slice-patches/if-one-request-with-the-set/EMPTY-SCHOOL-SENTENCES.patch` | `74a0a095ac9ff57ba111f557e8a58a77884377ceefb5d317abd040fab167a97b` | `5c25b24f87006d7869611054ccdc2faa56dd1f08` |

The guard alone applies on bare `main` (tree `965747edf1a8`) and on the set without 437 and 417 (`5835c08c9771`).

**What moved.**

- The settings guard, `REFUSED-SAVES-SAID-PLAINLY` and `EMPTY-SCHOOL-SENTENCES`: ledger records only. The journey and `STUDENT-NOT-READ-IS-NOT-NONE`: the same files as before.
- `NOT-READ-IS-NOT-NONE`: ledger records, **one line of code** and one new test file. In `useTeacherRosterData.js` `main` now reads again only the records that changed, on the lines where this lane adds its check. The check ("no connection, and nothing kept on this device, is not no students") stands first and reads `latest`, `main`'s new name for the snapshot; `main`'s lines follow it unchanged.
- No test held that line, before or after: `tests/platform/gradesNotReadOnThisDevice.test.mjs` is new and holds it, and "Try again" after a failed read (3 tests; each of the two fails without its line).

**What ran:** near tests of 1,341 files on A's end tree before the new test file was added: 12,706 of 12,707. The one failure is the fourth set's own check `gradeExportReasonWords.test.mjs`, which fails the same way on the set alone; the lanes lead has the cause. The new test file 3 of 3, lint 0. The guard alone on bare `main`: ledger 0 (44 hunks in 9 files), lint 0, near tests of 994 files, 10,147 of 10,147, none skipped. No browser job and no whole unit suite: the lanes lead names the rows. No callable, trigger, server write or new list read is added; no file under `functions/`, no rule and no district file is touched.

## 26 December 2026, 23:11 UTC: re-based on the fourth set on the new `main`; every file unchanged

`main` is `7205e19b49f0` (tree `3e2cb4993522`). The fourth set on it ends at tree `88e52fb3442d`. The goal lane's 437 (tree after `3f9c53bbb000`) and 417 (`d0a63a46571c`) apply unchanged, then these six, each with a plain `git apply`, no line moved. The trees in the entries below are on the old `main` and no longer count.

**A. If the fourth set lands first, as its own pull request.** The ledger exits 0 at each step measured from the set's end tree.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `slice-patches/SETTINGS-NOT-SAVED-OVER.patch` | `4cebbb979b4f2ab57f4f02a637fc39335e3dcbffc5041590a677143423112211` | `0424a2713443cb5aa4377575089c71dc1d45048f` |
| `slice-patches/if-437-lands/WEEKLY-GOAL-JOURNEY.patch` | `3c5eb8064dee59d0b1849b376533aa1ddfb2ae6d190f83e8ba911354d8cc66a8` | `71e2ebae9890beb99ffbf5466fe0b04831ce65ce` |
| `slice-patches/NOT-READ-IS-NOT-NONE.patch` | `1fa658fe81c033b0685d4b12f986eee01b5fc855c7e1b5ba2bb8aae7e2392ef7` | `b21dc3a3e7b1f527b8ddb6cb7fcaeca8272cbebb` |
| `slice-patches/STUDENT-NOT-READ-IS-NOT-NONE.patch` | `4e950d8e4f29519e0d6381e2135912b7a6fe42f0d9769c08dcddb35025ae2000` | `aa0df5c1d9e985daa162983a0e548ec13b5f0748` |
| `slice-patches/REFUSED-SAVES-SAID-PLAINLY.patch` | `9a2f60494c0402fd5112d87df857f6e46722b04e1f438245414a15d449a60b14` | `08b6e4e100db3b7f7b8060f24243ba517ef05255` |
| `slice-patches/EMPTY-SCHOOL-SENTENCES.patch` | `c53cd9eb2932415d97ed8ac94ee247a6f1617a9aef04dcc28097ee5e4f2b0f7a` | `c5f9cec4807da730570145050f7c40674b6a6245` |

**B. If they go in one pull request with the fourth set.** The guard and the journey as above, then these four. The ledger exits 0 at each step measured from `main` in one step. Three of them differ from A in ledger records only; the student patch is the same file in both.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `slice-patches/if-one-request-with-the-set/NOT-READ-IS-NOT-NONE.patch` | `254c5a3319b10cff758337d1a6ca47e040edf89e68762813668335b17266b943` | `91653abd74322ff083452988719af7f089137b56` |
| `slice-patches/if-one-request-with-the-set/STUDENT-NOT-READ-IS-NOT-NONE.patch` | `4e950d8e4f29519e0d6381e2135912b7a6fe42f0d9769c08dcddb35025ae2000` | `d3e7c2158d6eca2279a77f9b469ef3b4eab47cfb` |
| `slice-patches/if-one-request-with-the-set/REFUSED-SAVES-SAID-PLAINLY.patch` | `1ce7b080e60f97d0506dd1fbe7d8386bf85263f9d534934a16e03d98e22d32b8` | `7730e7f55280f934e04436f0877f363fda2cfc2e` |
| `slice-patches/if-one-request-with-the-set/EMPTY-SCHOOL-SENTENCES.patch` | `17d76aa318e978c8ea600ee68259e2db2153259f94a7597d1b31384584980b52` | `eac5a56257339407ad4d6f4e1597effe9adb0a7b` |

Form A measured from `main` is red (records only), as is form B measured from the set: use the form that fits how they land.

**What ran on A's end tree:** near tests of 1,329 files, 12,603 of 12,603, none skipped, lint 0. No browser job was run again: the lanes lead names the rows. No callable, trigger, server write or new list read is added, and no file under `functions/`, no rule and no district file is touched.

## 26 December 2026, 17:06 UTC (on the old `main`): The ledger is clean measured from the fourth set; audit one: take, on the owner's yes

**Audit one, 17:12 UTC: take, on the owner's yes.** If 437, 417 or the guard merge on their own first, measure the ledger again: these records are for all of them in one pull request after the fourth set.

The fourth set lands first, as its own pull request. These follow it: base `a03ea60b50c3`, then 437 and 417 as in the entry below, in this order. **The switch ledger exits 0 at each step measured from `a03ea60b50c3`.**

| Patch | Against the cut audit one took | sha256 | Tree after |
| --- | --- | --- | --- |
| `slice-patches/SETTINGS-NOT-SAVED-OVER.patch` | unchanged | `4cebbb979b4f2ab57f4f02a637fc39335e3dcbffc5041590a677143423112211` | `80463124a6a6d9b8db6f9cb01962cc07eed4e70d` |
| `slice-patches/if-437-lands/WEEKLY-GOAL-JOURNEY.patch` | unchanged | `3c5eb8064dee59d0b1849b376533aa1ddfb2ae6d190f83e8ba911354d8cc66a8` | `06be18636ce3c7b59f5a3f2c4a37974daef4e29e` |
| `slice-patches/NOT-READ-IS-NOT-NONE.patch` | records only | `1fa658fe81c033b0685d4b12f986eee01b5fc855c7e1b5ba2bb8aae7e2392ef7` | `f16c6bc462c63c320bae9fe89980640d6c98c5ec` |
| `slice-patches/STUDENT-NOT-READ-IS-NOT-NONE.patch` | one line of code and its test | `4e950d8e4f29519e0d6381e2135912b7a6fe42f0d9769c08dcddb35025ae2000` | `45daac573867fc1f02caa9034c7ec64742530764` |
| `slice-patches/REFUSED-SAVES-SAID-PLAINLY.patch` | records only | `9a2f60494c0402fd5112d87df857f6e46722b04e1f438245414a15d449a60b14` | `9d9f089241b432a6762c4c4dc30d2d38900adba2` |
| `slice-patches/EMPTY-SCHOOL-SENTENCES.patch` | records only | `c53cd9eb2932415d97ed8ac94ee247a6f1617a9aef04dcc28097ee5e4f2b0f7a` | `6692eb952d5206f1848f7bd88adf45615d197ea6` |

**The one line of code** (`studentGradeCenterModel.js`): `inNoClass` is now `!classId`; it also asked for the period "Unassigned". Work is given by class only, so a student with a period on record but no class now reads the same sentence on Grades as on Home. No new words. The test in `emptyLoadingErrorStatesStudent.test.mjs` fails without it.

**What ran:** the 58 test files that name that model, the Grades page, the ledger or these states: 766 of 766, none skipped. The full near tests and browser jobs were not run again: they are the ones in the entry below, on the same code but for that line.

The cuts of the entry below are kept in `slice-patches/if-one-request-with-the-set/`, for use only if they go in one pull request with the fourth set. The student patch there now has the line above too.

## 26 December 2026, 15:40 UTC: everything cut to follow the fourth set; it waits for the owner's E1 to E6

The lanes lead settled the order: the fourth set lands first. Base: its end tree `a03ea60b50c3`, then the goal lane's 437 (`e3b380449bdf`, tree `5f180e1ebf40`) and 417 (`fe3984b095ae`, tree `7af51d92b38c`), both unchanged. Nothing of this lane is on `main` yet. They apply in this order.

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `slice-patches/SETTINGS-NOT-SAVED-OVER.patch` (the settings guard: detail with the owner. **Alone, first**; unchanged since the cut on `main`) | `4cebbb979b4f2ab57f4f02a637fc39335e3dcbffc5041590a677143423112211` | `80463124a6a6d9b8db6f9cb01962cc07eed4e70d` |
| `slice-patches/if-437-lands/WEEKLY-GOAL-JOURNEY.patch` (tests only: the journey for the goal lane's 437) | `3c5eb8064dee59d0b1849b376533aa1ddfb2ae6d190f83e8ba911354d8cc66a8` | `06be18636ce3c7b59f5a3f2c4a37974daef4e29e` |
| `slice-patches/if-one-request-with-the-set/NOT-READ-IS-NOT-NONE.patch` (teacher's screens) | `254c5a3319b10cff758337d1a6ca47e040edf89e68762813668335b17266b943` | `c9fe3decc961fd5b943ff4be91f1253cc02bbab5` |
| `slice-patches/if-one-request-with-the-set/STUDENT-NOT-READ-IS-NOT-NONE.patch` (student's screens, sign-in) | `303466b0734012fcf5920d051841b8dc4cd6d5bcdcffb94c7b4a65f3d4477891` | `db8d438280ad7a595a725e85fcb9bc8ab9c5363c` |
| `slice-patches/if-one-request-with-the-set/REFUSED-SAVES-SAID-PLAINLY.patch` (refused saves, no connection) | `1ce7b080e60f97d0506dd1fbe7d8386bf85263f9d534934a16e03d98e22d32b8` | `095ba2143560a7f7ded58dc7d53e0447cc0434c4` |
| `slice-patches/if-one-request-with-the-set/EMPTY-SCHOOL-SENTENCES.patch` (empty Library and Gradebook, assignments not read) | `17d76aa318e978c8ea600ee68259e2db2153259f94a7597d1b31384584980b52` | `d904719d4babe02d4417d5e38b864016b4390487` |

**What moved in this cut.** Line for line, the code and tests these six add and take away are the same as in the cut on `main`, but for one line. Three places were joined:

- `ProctorLiveMonitor.jsx`, the `return` line: the fourth set's sentence "See who is testing now. You can pause a test, add 5 minutes to a timed one, or submit it." and this lane's line for a list that is empty, not read, or still being read.
- `GradeTransferCenter.jsx`: two import lines on one spot, both kept (`transferReasonWords`, `teacherErrorSentence`).
- `newTeacherViewParityJourneys.mjs`: the fourth set's journeys `tabInSight`, `left` and `unlinked` stand before `weeklyGoalOfItsClass`.

`workspaceAssignmentActions.js` needed no join by hand: the fourth set adds the notice about exit ticket timing (`exitTicketReturnsUntimed`, two places in the save of a lesson's questions); `REFUSED-SAVES-SAID-PLAINLY` changes one import and the words of six error messages elsewhere in the file (create twice, duplicate, repair, Preflight, added class). No line is in both.

**What ran on the end tree:** ledger exit 0 at each step, lint 0. Near tests of 1,329 files: 12,600 of 12,600, none skipped. The set's eight browser jobs once, 88 commands, all exit 0, no alarm (`polish-screens`, `polish-screens-2`, `teacher-new-view`, `teacher-case-review`, `district-id`, `teams-family-emails`, `live-challenge-option-b`, `pass3-secure-screens`). The student driver `newStudentViewScreens.mjs`, which no job runs, whole: exit 0.

**Audit one, 17:01 UTC: take, on the owner's yes, each and as a whole.** Its two notes are answered in the entry above.

### Before: the cut on `main` `f92c3c218`, 14:35 UTC

The guard alone on `main`: tree `fdd73ad447ee`. The other five on `main` with 437, 417 and the guard: end tree `add61ff9c1b8`; those files are in this branch's history at `90a25ef79`.

**What moved in this cut.** The guard: ledger records and one import line of the test harness; its screen code is the same. Patches 3, 5 and 6: ledger records and where the tests stand. **Patch 4 has new code**, because the new student Home came to `main` meanwhile and did not have its words: a student in no class now reads the same sentence on the new Home and on Grades, and neither says "Unassigned" (`StudentNextHome.jsx`, `StudentGradeCenter.jsx`, `studentGradeCenterModel.js`; pictures `28`, `29`). No new words.

**What ran on this end tree:** ledger exit 0 at each step (44 hunks in 9 files for the guard alone; 336 in 78 for all, with the goal lane's), lint 0, all seven journeys at 1366 and 390 (14 of 14), the student driver's `unread` and `home` jobs, near tests of 1,287 files: 12,413 of 12,413, none skipped. The settings guard alone on `main` (tree `fdd73ad447ee`): near tests of 985 files, 10,062 of 10,062, none skipped, and its three browser jobs (`polish-screens`, `polish-screens-2`, `teacher-new-view`) once, 62 commands, all exit 0 (ended 15:36 UTC). For the whole set no browser job was run again: the lanes lead's order is not to, for work that waits for the owner.

**Before this, on the third set, all green:** the guard alone (tree `2d5914c56a68`): near tests 9,986 of 9,986, `polish-screens` 59 commands, `teacher-new-view` 3; audit one: take. The whole set (tree `c1f3fadbd5fe`, and `29402a7610f4` for `teacher-case-review`): near tests 11,995 of 11,995 and seven browser jobs, 86 commands, all exit 0, no alarm.

**Files the fourth set or the teacher walk's sets also change** (cut for the fourth set above; not for the teacher walk). Fourth set: `AssignmentLibraryBase.jsx`, `workspaceAssignmentActions.js`, `ProctorLiveMonitor.jsx`, `TeacherSecureExamDashboard.jsx`, `GradeTransferCenter.jsx`, `GradebookAssignmentBar.jsx`, `IncompleteAssignmentRepairCenter.jsx`, `ParentContactCenter.jsx`, `TeamsSyncClassCard.jsx`, `TeacherTopBar.jsx`, `teacherNext.css`, `studentGradeCenterModel.js`, `newStudentViewScreens.mjs`, `newTeacherViewParityJourneys.mjs`. Teacher walk: `ClassesWorkspace.jsx`, `SignInAccess.jsx`, `TeacherWorkspace.jsx`, `assignmentsTabView.jsx`, `GradeTransferCenter.jsx`, `StudentExtraTimeControl.jsx`, `WeeklyPathControls.jsx`, `teacherNext.css`, `newTeacherViewParityJourneys.mjs`. The guard itself meets them only in `TeacherWorkspace.jsx` and the journeys file. `NOT-READ-IS-NOT-NONE-HOME-AND-STUDENTS` (`a614ab5c6c13`, another lane) stands on neighbouring lines of `NewTeacherHome.jsx`: keep both.

**One check edited (named up front):** `tests/platform/teamsSyncPanel.test.mjs` line 121. Old: `ready={stateLoaded}`. New: `ready={stateLoaded && recordsRead}`. Stricter: nothing is sent to TEAMS before the students' grades are read, as well as the export history. `main`'s own copy of that check is red on the patched app at that one line.

**No server function, rule or index is touched.** Files other open work also changes: `TeacherWorkspace.jsx` (#1003, #1005), `App.jsx`, `StudentDashboardView.jsx`, `StudentIdentityBar.jsx` and `StudentRewardsCenter.jsx` (#1005). The lines are different ones, but a join is likely if they land first.

### Questions for the owner (all are OWNER-GATED)

| # | Question | Recommendation |
| --- | --- | --- |
| E1 | When something could not be read, may the teacher's screens say so, with Try again, in place of "0", "none" or a wait with no end? | Yes |
| E2 | The same for the student's My Rewards and Tests & Exams, and may a student in no class be told that? | Yes |
| E3 | After a failed account load, may "Try again" stand before "Return to sign in", and may a sign-in that takes over 12 seconds say so? | Yes |
| E4 | May a school setting that could not be read be shown as not read, with Try again, and refused a save until it is read? | Yes, first of the six |
| E5 | When a save is refused, may the screen say what was not saved in plain words and go back to what is stored, and may a line say when there is no internet connection? | Yes |
| E6 | With no assignments, may the Library and the Gradebook say "No assignments yet", not that none match a filter? | Yes |

### The exact new words

| Where | Words |
| --- | --- |
| Gradebook, Class grid, Mastery, Readiness, Weekly Path, TEAMS, To review | "Reading students' grades…", after 12 seconds "Still reading students' grades…", "This device is offline. Students' grades show here when it is back online.", "Students' grades could not be read, so they are not shown here. Try again" |
| Class grid with all periods shown | "No assignments for this class." |
| To review | "Retest and Recovery follow-ups could not be read. Try again" |
| Home in class, Live room, Class page | "Who is working right now could not be read. Try again" |
| Tests | "Reading the tests in progress…", "The tests in progress could not be read." |
| Accounts | "Loading your classes…", "Your classes and their codes could not be read. Press Refresh below to try again.", "The roster could not be read. Press Refresh to try again." |
| Google Classroom | "Checking the connection…", "The connection could not be checked", "Checking the grades sent…", "The grades sent could not be read.", "Could not be read: (the parts). (why) Try again" |
| Conduct | "Reading…", "Not read", "This day's violations could not be read, so none are shown. (why) Try again", "The newest violations could not be read, so this list may be out of date.", "after this day's violations are read" |
| Contact | "Reading the contact history…", "The contact history could not be read. Reload this page to try again." |
| My Rewards | "Reading your passes…", "Your passes could not be read right now. Nothing is lost.", "Passes belong to a class. You are not in a class yet.", "Reading your points…", "Class Points belong to a class. You are not in a class yet." |
| Student's Tests & Exams | "Your tests could not be read. (why) Try again", "This list may be out of date." |
| Student's Home (old and new) and Grades, in no class | "You are not in a class yet, so there is no work to show. Ask your teacher to add you to their class." |
| Sign-in | "MathMaster is still loading. Check the Wi-Fi. If this stays, reload the page." Reload. "Something went wrong while loading your account. Try again, or return to sign in." |
| Setup, Weekly Path, Pacing | "The course settings / The bell schedule / The weekly goals / The pacing settings could not be read, so they are not shown and cannot be changed here yet. Try again" |
| Home | "The bell schedule could not be read, so today's classes are not shown. Try again", "The bell schedule could not be read" |
| A save refused | "Not saved. The saved settings could not be read, so nothing was changed. They are being read again: check them, then save.", "The folder was not added / renamed / removed" |
| A save refused, everywhere on the teacher's side | "Something went wrong on our side. Try again in a moment." (already on `main`), in place of the database's own words. "Pacing is / The weekly goal is what it was. Try again.", "The skill overrides are what they were. Try again." |
| Contact, Export all | "The contact history could not be read, so no file was made. Try again." |
| Conduct, a save | "The violation was not undone. It is still on the record; try again.", "The detail was not saved. Try again.", "Nothing was sent to the district form. Try again.", "No message was queued. Try again.", "That was not saved. Try again.", "The SchoolStatus switch was not saved. It is what it was.", "This was not logged in Parent Contacts. Try again.", "The principal report was not marked sent. Try again.", "The settings were not saved. Try again." |
| Files and TEAMS, a save | "The grade files could not be made. Try again.", "The upload was not marked. Try again.", "The district ID was not saved. Try again.", "The TEAMS link was not saved. Try again.", "The grades were not made ready for TEAMS. Try again.", "The choice of lessons was not saved. Try again." |
| The new view's top bar, on every screen but Home and Classes | "No internet connection. What you see may be out of date, and a change is not saved until the connection is back." |
| Home and Live room, statuses on their way | "Checking who is working…", after 12 seconds "Still loading who is working…" |
| Library and Gradebook, nothing in them | "No assignments yet. Create one under Assignments and it shows here.", "No assignments yet", "This class has no students yet." |
| Every teacher screen, the assignments not read | "Your assignments could not be read, so none are shown. Try again"; in the lists "Your assignments could not be read", "They show here once they are read.", "Assignments not read" |

## Polish notes

Pictures: `docs/handoffs/lanes/empty-loading-error-states/pictures/`. All on `main` `bbd2fce5a`, the teacher and student test school with every read refused, held, or answered by an empty cache; drawn in CI's fonts. Nothing left the machine: the shared rig's sealed network.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| 1. Grading, Gradebook, the grades refused or still on their way (`01`) | "0/6 ANSWERED" beside every student, and a dash for every grade. **Fixed** in the first patch | yes | teacher | src/app/teacher/useTeacherRosterData.js, gradebookTabView.jsx | Algebra II, Period 3 |
| 2. Grading, Mastery and Readiness, the same (`02`) | "0 question records", "Insufficient", "Band 3", "No students in this group right now". **Fixed**, first | yes | teacher | TeacherWorkspace.jsx | the same |
| 3. Grading, Class grid, the grades refused | "Getting this class's grades…" for ever. With no connection: "No students in this class." **Fixed**, first | yes | teacher | next/GradebookGrid.jsx | the same |
| 4. TEAMS, Files (CSV) (`03`) | Refused: a lesson "Needs review: No finalized grade could be produced". With no connection: "To export 1 · 0 finalized grades · Final grades are ready to export". "..Nothing is exported" with two full stops. **Fixed**, first | yes | teacher | GradeTransferCenter.jsx | the same |
| 5. Plan, Weekly Path (`04`) | 0 done, 0% and "On Track" for every student whose work was not read. **Fixed**, first | yes | teacher | WeeklyPathControls.jsx | the same |
| 6. Grading, To review (`05`) | "Checking Recoveries…" and "Retest and Recovery follow-ups (0) Checking follow-ups…" for ever; a failed Retest read leaves the section out. **Fixed**, first | yes | teacher | next/ToReview.jsx, useTeacherActionCenterData.js | the same |
| 7. Home, "could not be read. Try again" | The press asked for all but the Retests and the students' questions, so the line stayed. **Fixed**, first | yes | teacher | next/NewTeacherHome.jsx, useRetestFollowUps.js | the same |
| 8. Home in class, and the Class page, nobody's status read (`06`) | "0 working, 8 not started", "Nobody needs you yet", "NOT ACTIVE" on each student. **Fixed**, first | yes | teacher | useTeacherPresence.js, ClassesWorkspace.jsx | the same |
| 9. Class, Attendance, no connection (`10`) | "8 not marked", though three were marked. **Fixed**, first | yes | teacher | studentSupportStore.js | the same |
| 10. Class, Attendance, a mark that was refused | A corner notice only. The screen took it for saved and cleared the reason typed for it. **Fixed**, first | no | teacher | next/ClassAttendance.jsx | Avery Adler |
| 11. Setup, Accounts (`07`) | "0 students on the roster · 0 still to set a PIN", and no class under Class join codes. **Fixed**, first | yes | teacher | SignInAccess.jsx | the whole school |
| 12. Setup, Google Classroom (`08`) | "Connection status: … \| Saved course mappings: … \| Published assignments: …" on one line, "Not connected · ACTION NEEDED", "No grades have been sent yet." **Fixed**, first | yes | teacher | ClassroomManagerV2.jsx | the test teacher |
| 13. Class, Conduct (`09`) | "0 violations · 0 sent to the form", "0 repeat offenders", under its own error. **Fixed**, first | yes | teacher | DisciplineTracker.jsx | Algebra II, Period 3 |
| 14. Grading, Tests; Families, Contact | "No secure exam sessions yet." and "No contacts recorded yet." of lists that were not read. **Fixed**, first | yes | teacher | ProctorLiveMonitor.jsx, ParentContactCenter.jsx | the same |
| 15. Setup, Weekly Path, Pacing, Library, marking periods (`11`, `12`) | The settings guard: detail with the owner. The rule enforced: a setting that was not read is shown as not read and is never saved over. **Fixed**, the guard | yes | teacher | app/teacher/unreadSetting.js | the test school |
| 16. The bell schedule or a Library folder, a save that is refused | Nothing at all. **Fixed**, the guard | yes | teacher | classSettingsControls.js, assignmentLibraryControls.js | the same |
| 17. Student, Rewards, not read (`13`) | "0 available", "100 more to go", and "Temporarily unavailable" while it is only slow. **Fixed** in the second patch | yes | student | StudentRewardsCenter.jsx | Oakley Garza |
| 18. Student, Tests, not read (`14`) | "Nothing here yet." twice, under an error line that can be a programmer's. **Fixed**, second | yes | student | StudentSecureExamDashboard.jsx | the same |
| 19. Student in no class (`15`, `16`) | "No assignments have been given to your class yet", "Period Unassigned", Class Points "Temporarily unavailable… check back soon" for good. **Fixed**, second | yes | student | StudentDashboardView.jsx, StudentIdentityBar.jsx | the same |
| 20. Sign-in, the account slow or failed (`18`) | "Loading your MathMaster workspace…" for ever. Failed: only "Return to sign in", which signs out a student who then has no connection to sign in with. **Fixed**, second | yes | student, teacher | app/shell/SessionGate.jsx | the same |
| 21. Students, a teacher with classes and no student (`17`) | "No students match that search." Nobody searched. Built by another lane: NO-STUDENTS-YET (`0fd9fd9698aa`, claude/lane-polish-fixes) | yes | teacher | StudentsRoster.jsx | an emptied school |
| 22. Students, the grades refused or on their way | "Establishing Baseline" beside every student. Built by another lane: NOT-READ-IS-NOT-NONE-HOME-AND-STUDENTS (`a614ab5c6c13`, claude/lane-build-gate-rider) | yes | teacher | StudentsRoster.jsx | Algebra II, Period 3 |
| 23. Student, My Path, no connection | "0 of 48 skills mastered" under "Can't reach MathMaster right now". Built by another lane: PATH-UNREAD-IS-NOT-ZERO (`2ec3197a21fa`, claude/lane-solver-anywhere-design) | yes | student | MyMathPathApp.jsx | Oakley Garza |
| 24. Plan, Weekly Path, choosing another class | After a class's weekly goal is changed, another class shows a goal that is not its own. The rule: a class's goal is only ever its own. **Fixed**, alone | yes | teacher | WeeklyPathControls.jsx | the test school |
| 25. Attendance, support notes, a save refused (`20`) | "Missing or insufficient permissions." The same could show on some 30 other teacher screens. **Fixed**, fourth, with a test that lists the files that still print an error's own text and why | yes | teacher | attendanceExtensionControls.js, ParentContactCenter.jsx and others | every write refused |
| 26. Weekly Path, Pacing, a save refused (`21`) | "The change is showing locally but did not reach the server", and the new value stays on screen as if saved. **Fixed**, fourth | yes | teacher | pathPacingControls.js | the same |
| 27. Contact, Save contact with no answer yet | Nothing says it is being saved, and nothing stops a second press. The top-twenty lane holds it (its contacts set); not in these patches | yes | teacher | ParentContactCenter.jsx | writes held |
| 28. Any teacher screen with no internet connection (`23`) | "Saving…" for as long as it lasts, or nothing; no word that the connection is gone. **Fixed**, fourth, new view only | yes | teacher | next/TeacherTopBar.jsx | the browser set offline |
| 29. Home in class, the statuses only slow (`24`; refused, `25`) | "0 working, 8 not started" of students at work. **Fixed**, fourth | yes | teacher | next/NewTeacherHome.jsx | the class in session, reads held |
| 30. Student, no connection, work not sent yet | "Offline, your work is saved on this device and will send when you reconnect" (as `main` says it). True; not changed | no | student | saveStatusModel.js | read in the code, not walked |
| 31. Plan, Library, a school with no assignments (`26`) | "No assignments match this filter." No filter is on. The Gradebook's chooser asks for an assignment when there is none. **Fixed**, fifth | yes | teacher | AssignmentLibraryBase.jsx 371, GradebookAssignmentBar.jsx 121, 152 | the test school with its assignments taken out |
| 33. Library, Assignments, Gradebook, signed in with no connection and nothing kept (`27`) | "No assignments yet" of assignments nobody read (audit one's finding, in this lane's own new words). **Fixed**, last | yes | teacher | AssignmentLibraryBase.jsx, assignmentsTabView.jsx, GradebookAssignmentBar.jsx | the assignments' read answered by an empty cache |
| 32. Home, the class list refused at sign-in | "No classes yet… Only an administrator can create one." of a teacher who has four. It does add "If you should have a class, reload this page." Built by another lane, in the same patch as row 22 (`a614ab5c6c13`) | yes | teacher | next/NewTeacherHome.jsx | the classes read refused |
| 34. New student Home and Grades, a student in no class (`28`, `29`) | "Nothing to do right now.", "My grade Unassigned", "Nothing has been assigned to your class yet". **Fixed**, patch 4 | yes | student | next/StudentNextHome.jsx, StudentGradeCenter.jsx | Oakley Garza, taken out of the class |
