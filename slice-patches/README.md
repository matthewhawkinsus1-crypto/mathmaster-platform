# Polish fixes, ready for audit

**Every patch here changes what people see today, so each needs the owner's own yes before it merges** (box (a) in the switch ledger). Each stands alone on its base. Apply with `git am`, or `git am -3` where another patch here is already in.

**The whole set by number, for the owner:** [FOR-THE-OWNER.md](FOR-THE-OWNER.md).

**`PROJECTOR-EQUATION` (row 3) is withdrawn.** The integrator ruled that the Live Challenge lane's LC-DEMO-02 stands. It was in no landing file. LC-DEMO-02 now also fits long equations to the width and carries this patch's browser check.

**`PROJECTOR-TITLE-WHOLE` meets the top twenty lane's `projector-whole-letters`** (`985dda6bace6`, rows 34 and 35) on one line, the projector's title. Both give its letters room for their tails. Whichever lands second: keep this lane's title line, and all the other changes of both. The join has not been cut or tested. (LC-DEMO-10 is dropped by its lane.)

**`COUNTDOWN-IN-ITS-BOX` (row 83, fix 61) is withdrawn.** The integrator ruled that the Live Challenge lane's LC-DEMO-06 stands. It carries this patch's browser check. The joined trees tested below still hold this lane's version.

**`SESSIONS-PER-WEEK-NAMED` was cut again.** The name of its step in the workflow held a colon and a space, which GitHub cannot read; none of that workflow's checks would have run. Only the step's name changed. The first cut (`17cf9bfd0aa0`) is void, and so is landing file 7 of the third cut.

## Batch nineteen: `REFUSED-CONTROLS-IN-WORDS` (row 241, part)

**For the owner: when a class control does not save, the pop-up says so in the app's own words, not the database's. This changes what teachers see today, so it needs your own yes.**

![The pop-up after Close Classwork is refused, before and after](pictures/refused-controls-in-words.jpg)

- It covers Warm-Up, Classwork, Practice and DOL controls, "Release Feedback to Students", and changing several lessons at once. The app already uses both sentences elsewhere. A sentence MathMaster's own server wrote about why still shows.
- **sha256** `690a85ba0c6ed042fae3cbb0be3909408ae12b964ee61e6ebc5971def061a7f6`. **Base:** the tree the twelve landing files start from, `70fba0babe18086961f92151c84ba7f0f1833600`. **It gives:** `dc284e16436bb17bf14e4e6099d7634409d94697`.
- **To land after the whole set,** use `if-196-stays-out/18-REFUSED-CONTROLS-IN-WORDS.patch` instead: the same change, with the list of browser checks joined.
- **This is the second cut.** Audit nine found that a server failure with no words of its own ("internal") was still called a Wi-Fi problem by the first cut (`f751a5931a4c`). It now says "Something went wrong on our side", as other teacher screens do, with a test.
- **Full run of the first cut:** 22,700 tests, 22,698 pass, 0 fail, 2 skipped; tool tests 2,047 of 2,047; 21 plain checks exit 0. The second cut's full run is to come. No emulator suite was run.
- **Browser check:** `refusedControlsInWordsJourneys.mjs`, laptop and phone, in GitHub's fonts: 14 pass. On the old code 12 fail.
- **First load,** as written: teacher +244 bytes (the first cut, +47), student 0.
- **Left of row 241:** one more DOL attempt for a single student (`dolAttemptGrantClient.js`), marking periods, course settings, and other teacher screens that can show a raw message.

## The full run

`npm run -s test:platform` on batches five to seventeen joined, on main `0d0883f236ff`, tree `fe1fadceb08c`, 23 December: **22,367 tests, 22,365 pass, 0 fail, 2 skipped.** It holds every patch on this page at its latest cut, but for `PROJECTOR-LOBBY-START` (its first cut) and `SUBMIT-STAYS-READY-TESTS` and `TEKS-AND-TEST-BUTTONS-ON-ROW-509` (not in it).

**Again on the newer main** `c31cb695c453` (after #941 and #948), tree `279287a20171`: **22,529 tests, 22,527 pass, 0 fail, 2 skipped.** This one holds `PROJECTOR-LOBBY-START` at its second cut. The two files named above as not in it are not in this one either.

**The walks and browser checks were run again.** This lane drew them in Inter, which is narrower than the font GitHub's checks draw. So the older results further down about what fits, wraps or is cut do not count. They were run again in GitHub's fonts, all clean, on main `6cfea1a5890e` with batches five to seventeen (tree `f7b45131beae2ff36befa0ce3b7fd701992bfd1a`, ledger exit 0). The platform tests are not affected.

**The audits' own runs in GitHub's fonts:** batches five to twelve, 41 checks, all exit 0 (audit eight); batch seventeen, 4 checks, all exit 0 (audit eleven).

**This lane's run in GitHub's fonts:** the 62 browser checks of batches five to seventeen and three of main's own all exit 0. All five walks exit 0: accessibility sweep, accessibility certification, large text for teachers, large text for students, forced colours.

**On that same tree:** the tool tests (`tests/tools`), 2,031 run, 2,031 pass; the 16 plain checks of `full-platform-suite.yml`, all exit 0; both builds, the first-load check and lint, exit 0. The emulator suites were not run. The platform tests: 22,532 run, 22,530 pass, 0 fail, 2 skipped.

In Inter, for the record. Shared walks on batches five to sixteen: accessibility sweep, accessibility certification and large text for teachers exit 0. With batch seventeen, on the newer tree: large text for students and forced colours exit 0.

**On main `dc8f618d28a3`** (after #936 and #946), 23 December: every patch and landing file applies cleanly, except two that clash in one ledger record file each: `COUNTDOWN-IN-ITS-BOX` (`LiveChallengeStudent.jsx.json`) and `GRADES-OPENS-ON-WORK` (`TeacherWorkspace.jsx.json`). For the first, keep main's records and add only the patch's own two; keeping both sides whole brings back ten records that #936 removed. For the second, keep both sides. Records stay sorted by key. Merged so, the ledger check exits 0 for each: trees `368aade6d987` and `96d4bfa4c03b`. The program files do not clash. Batches five to twelve were tried in order, each other patch alone. The full run on the next main is below.

## Batches five to twelve, as landing files

`landing-five-to-twelve/` holds one file for each batch, on main `0d0883f236ff`. They wait for the owner's yes.

This is the fourth cut, on main `5083a3cd6aac`, after #901. The full runs below hold the third; the runs on the fourth are going now.

## Row 525, by itself

Cut on main `716113f5d` with pull request #901 merged (tree `e5071da8307fc923c947056d79382f31f0de57d6`), as the integrator asked. It waits for its audit and for the owner's yes. No new words.

| Patch | Walk row | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `SETUP-TITLE-ONCE` | 525 | Review / Edit Setup says the lesson's title once under its heading: "title · Existing". Before, "title · Existing · title". | Teachers, laptop and phone |
| `NO-CLASS-TO-CHOOSE` `42db73ba0675` (tree `a625635b3bc2` on main `5083a3cd6aac`) | 550 | Home no longer asks for a class when the teacher has none. Its browser check fails on main and with two planted faults; first load +3 bytes for a teacher. Full run clean, together with row 553 (tree `77d02bbc640a`): 22,486 run, 22,484 pass, 0 fail, 2 skipped. Audit eight: TAKE with the owner's yes. If the landing files go in first, it needs a new cut: the workflow file, its test and one ledger record clash | Teachers with no class of their own, laptop and phone |
| `NO-ROSTER-NOTICE-SPACE` `2bbef1563b2c` (tree `54dfdaf30c5f` on main `5083a3cd6aac`) | 553 | The class bar's notice about a student on no roster has a space between its two sentences. #901's own check of that notice now reads it whole, and fails on main; first load +4 bytes for a teacher. Full run clean, with row 550. Audit eight: TAKE with the owner's yes | Teachers, laptop and phone |

sha256 `5681f7a348267c5014ee5a3c00f58281c61465c2dc452f0041e6c25567464d3e`, tree `d4ee682500d78cd7f8cdb805fe7d5d3022823b45`. First load as written: teacher home −14, the other two 0.

Its browser check, in GitHub's fonts, passes at both sizes and fails at both on the old code. `setupGuardJourneys` and `practicePassSwitchJourneys`, main's own checks of this review, pass. Ledger exit 0, lint clean. Platform tests: 22,469 run, 22,467 pass, 0 fail, 2 skipped. Tool tests: 2,031 run, 2,031 pass.

The program line also goes on main alone, on #926 and on batches five to seventeen. There, the ledger record file `TeacherWorkspace.jsx.json` clashes (keep both sides' records), and on #926 the workflow file does too. On a base other than this one the ledger must be checked again.

**On a phone** a long title is cut short before "Existing", with this patch and without it. The change shows there only for short titles. The patch's own note does not say so.

**Audit eight:** nothing wrong; its verdict waited for the full run, which is clean. Beside the eight landing files it clashes only in that ledger record.

The Library's review had the same slip (row 340, in landing group 3). It is mended the same way there.

![Review / Edit Setup before and after: the title twice, then once](pictures/setup-title.jpg)

## Batch seventeen

On main `0d0883f236ff`. Each patch stands alone and waits for the owner's yes. No new words.

| Patch | Walk row | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `CLEAR-FILTER-KEEPS-PLACE` | 511 | Assignments, opened from the Library: after "Clear filter" by keyboard, the keyboard is on the heading "Assignments", which shows its outline. It was nowhere before. With a mouse nothing looks different. | Teachers, laptop and phone |
| `COMBINE-HEADS-WHOLE` | 490, first half | Combine accounts: the table's headings break only between words. They read "Retir / ed acco / unt". At 320 pixels wide the last column is now reached by a sideways swipe. | Root administrators, phone |
| `PROJECTOR-TITLE-WHOLE` | 290 | The Live Challenge projector shows its whole title, on a line of its own. The buttons sit a little higher. Before, the title was cut at 150% text, its letters lost their tails at any size, and a long title pushed "Exit Projector View" off the screen. | Teachers and classes, projector, all widths |
| `PROJECTOR-LOBBY-START` | none, found beside 290 | At large text, "Start Challenge" is always there, and the words above it scroll. Before, it was cut off and could not be reached: at 150% text on a laptop, and at 150% and 200% on a phone. At normal text size nothing looks different. | Teachers, projector, laptop and phone |

| Patch | sha256 | Tree it gives on `0d0883f236ff` |
| --- | --- | --- |
| `CLEAR-FILTER-KEEPS-PLACE` | `cfda074225458b3d1bc26d36fd511eec735abce21bfa5a723f26e6dc160075dd` | `450f2910836719151640f02a45fe6b213661ba30` |
| `COMBINE-HEADS-WHOLE` | `0c94dbb61d443fad5bb7311be3bc9f5a6fd9a457922fcbf514342f9d9a2bb43a` | `39412ae42013a4aff37a51d5d423e9155c450ce1` |
| `PROJECTOR-TITLE-WHOLE` | `c891c313889263ef1cf4c9cd6c5de960fb8bbf182120c84c90c688dd57ad304a` | `875d99598cfcedd84d1027651102a6f78c5646e7` |
| `PROJECTOR-LOBBY-START` | `776ba2afe433a12aaf7675f58ffdc98fd145ec5cfbc4a9ad952b51a704ffe081` | `0fe335ab0fa7b1333b495f51ef50023d1d3b6325` |

First load as written is the same as main for each. Each has its own browser check, which passes with the patch, fails on main, and is in the workflow. Planted faults are red in each patch, seven in all. Ledger exit 0 and lint clean on each. No existing test was changed.

The full run and the walks are at the top of this page.

**A very long projector title** still ends in "…" on a wide screen, so that the round below keeps its height.

**Audit eleven:** the first three TAKE once a full run is clean. `PROJECTOR-LOBBY-START`, second cut: TAKE once a full run that holds it is clean; that run is clean. In the first cut, Tab skipped "Start Challenge" where the words above it scroll. Now Tab stops once on those words, at every text size, then on the button. The browser check also presses the button by keyboard alone.

**Row 116 waits.** The notice "Choose the class and dates" belongs in the form it covers, in the same words. `A11Y-W-ASSIGN-FROM-LIBRARY` and `assign-to-class-focus` (two other lanes) change that form, and one checks the notice. It is to be built once they land.

**Row 124 goes back to the walk.** The short hyphen is in the lesson's own stored text. A fix belongs to the text or to how every screen draws maths, not to the projector.

**Row 490, second half** (the red box on the reset page once it is locked) needs a decision on what to show there, so it is not in this patch.

![After Clear filter: the heading holds the keyboard](pictures/clear-filter.jpg)

![Combine accounts on a phone, before and after](pictures/combine-heads.jpg)

![The projector's title at 150% text, before and after](pictures/projector-title.jpg)

![The projector's lobby at 150% text, before and after](pictures/projector-lobby.jpg)

## Batch sixteen: words the owner chose

On main `0d0883f236ff`. The owner said yes to these three sentences on 23 December (questions 292, 293 and 294). Each patch stands alone.

| Patch | Question | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `CONDUCT-FORM-WORDS` | 292 | The Discipline Tracker's opening sentence ends "...to the district's conduct form after the class period ends." It named one district's own form. | Teachers in a district with such a form, laptop and phone |
| `GRADE-EXPORT-WORDS` | 293 | Grade Export begins "Final grades as files for the district's gradebook (TEAMS format): one folder per lesson..." On a laptop the sentence is one line longer. | Teachers, laptop and phone |
| `NO-STUDENTS-YET` | 294 | Students with no one on it reads "No students yet. Students appear here once they are added to one of your classes." A search that finds no one still says so. | Teachers with no students, or with an empty class chosen, laptop and phone |

| Patch | sha256 | Tree it gives on `0d0883f236ff` |
| --- | --- | --- |
| `CONDUCT-FORM-WORDS` | `b98c4cab321e67c937d0115d6e16faedb8c9e0effad3fa08b8b316ba88062413` | `51847b54dd2392e20cc672f12a1d37ee6c12510e` |
| `GRADE-EXPORT-WORDS` | `883e2de72103694181883a8f7e77c85d68a12e00e44369783862780fd9954b26` | `00ae823e230f59fda668c1591b63aad7427d7cdc` |
| `NO-STUDENTS-YET` | `0fd9fd9698aa2a386fba6740ede2968b521df680a9fc572b4610412e47885f05` | `77823d1c57db8b34e4de4ee78211e963ffcfa771` |

First load as written is the same as main for each. Each has its own browser check, which passes with the patch and fails on main. `NO-STUDENTS-YET` has a planted fault, which is red. For the other two the fault is main's own sentence.

**Two existing tests hold the old sentences.** `disciplineTrackerScreen.test.mjs` and `gradeExportDistrict.test.mjs` each have one line changed to the owner's new words. They match as strictly as before.

**An empty class.** With one empty class chosen at the top, Students shows the same sentence, "No students yet...", even when the teacher has students in other classes. The owner's words were for the empty page. If they want other words there, that is a small change.

![The Discipline Tracker's opening sentence before and after](pictures/conduct-form.jpg)

![Grade Export's opening sentence before and after](pictures/export-words.jpg)

![Students with no students, before and after](pictures/no-students.jpg)

## Batch fifteen

On main `0d0883f236ff`. Each patch is one row, stands alone, and waits for the owner's yes.

| Patch | Walk row | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `TEKS-AND-TEST-BUTTONS` | 254 | The buttons on the Texas standards page and the live test monitor look like the app's other buttons, in light and dark. | Teachers, laptop and phone |
| `TOOL-BENCH-TITLE` | 252 | On a phone the two lines of "Math Tools Preview Bench" no longer lie over each other. | Teachers, phone |
| `TIMERS-NAME-THEIR-LESSONS` | 127 | Two timers of one kind at once each give their lesson's title. One timer looks as it did. | Teachers in the live room, laptop and phone |
| `LOWEST-DOLS-BELOW-FULL` | 248 | Case review's "Lowest DOLs" lists no DOL of 100%. **Two sentences are new.** | Teachers, laptop and phone |
| `COUNTDOWN-IN-ITS-BOX` | 83 | Before a Live Challenge round, the big number and "Get ready…" stay inside their box. On a laptop the box is about 90 pixels taller until GO. | Students, laptop, tablet and phone, and with 200% text |
| `OFFLINE-WORDS-CLEAR-OF-BUTTONS` | 244 | "Offline — reconnecting…" is one line and sits lower, so the buttons and the score can be read. It still crosses the buttons' bottom outline. | Students in a Live Challenge, tablet and phone |

| Patch | sha256 | Tree it gives on `0d0883f236ff` |
| --- | --- | --- |
| `TEKS-AND-TEST-BUTTONS` | `3098827b523808594349460b38450682996d58285ac7252792a0822c0cd021b4` | `03a11166aa8e1670c5ea648e87a65d02570841f0` |
| `TOOL-BENCH-TITLE` | `4ffcd9b5a6546922275743ce95d3fffdf036d3a03426a02b0e04d6909265c4b4` | `dd635de063afe34cb7ca5303d8f1700e22cb9840` |
| `TIMERS-NAME-THEIR-LESSONS` | `b8e733522b3b08fa635abe17eaf0ef9e660cd46e23e9b6aabdb852ce507b9eb0` | `bcb2bf3d3aad946c2a649ca3d5a61c68245ff854` |
| `LOWEST-DOLS-BELOW-FULL` | `113be64e8c8f1f7f7962dc4ca127f99f9521124f6ee9055f7aa321f947dde175` | `7f2c7d5d391f72dae2b61603160fd9e44c6d1f64` |
| `COUNTDOWN-IN-ITS-BOX` | `1d22e46b4aa8334bb2aa498da3f743f5112c1151e17fad43a54262851d440ca6` | `c763c4b678ff74c3c621534c8927f59ed682f555` |
| `OFFLINE-WORDS-CLEAR-OF-BUTTONS` | `0f6db06ce58dc928f7f1ee749ed1e5eb99a456f107d0909f8e2ef8cdecdad425` | `a52230a90e76151835414727497e7c0a73dd8dce` |

| First load, against main, as written | Sign-in | Student home | Teacher home |
| --- | --- | --- | --- |
| `TIMERS-NAME-THEIR-LESSONS` | 0 | 0 | +68 (about +17 downloaded) |
| Each of the other five | 0 | 0 | 0 |

Each has its own browser check, which passes with the patch, fails on main, and is in the workflow. Planted faults are red for all but `TOOL-BENCH-TITLE`, whose fault is main's own code (one line). Ledger exit 0 and lint clean on each. The full run and the walks are at the top of this page. The Live Challenge emulator check was not run for rows 83 and 244; the platform tests for Live Challenge pass (885).

**`TEKS-AND-TEST-BUTTONS` has a second file, for after row 509.** The tool-sample lane's `ROW-509` rewrites the same line of the test monitor and lands first. `TEKS-AND-TEST-BUTTONS-ON-ROW-509` goes on top of it and keeps its rule for which buttons show; what a person sees change is the same. sha256 `73c3b2d810774d702a39d1d4b362fcd61c6d75349f19622979a4daf87f53b6a6`, tree `68297b5590fa42111537fd5f9bac15de80241af7`, on main `c31cb695c453` with `ROW-509` (`74f4a8f3afd0`) alone (on `dc8f618d28a3` it is `b8da01cb48b8`). Audit eleven: TAKE once a full run is clean, and only after `ROW-509` is on main; the new cut goes back for its tree. Its browser check now starts the test, so Pause and Unlock are tried too: 72 checks pass, and a planted fault is red. Use the first file only if `ROW-509` does not land. The tool-sample lane tried it on their whole series: the program goes on cleanly, and one ledger file clashes (`TexasStandardsDashboard.jsx.json`: keep both sides' records). It must land after their series is on main, not in the same branch, or the ledger check fails. It is to be cut again once their series is on main.

Audit eleven: all nine (batches fifteen and sixteen) TAKE, once a full run is clean. `LOWEST-DOLS-BELOW-FULL` and `TOOL-BENCH-TITLE` are second cuts.

### New words in `LOWEST-DOLS-BELOW-FULL`, for the owner to choose

| Where | Now | Proposed |
| --- | --- | --- |
| Under "Lowest DOLs", when there are none | "No DOL grade is recorded in this selection." | "No DOL grade below 100% is recorded in this selection." |
| The rule under the list | "DOL section grades (MathMaster grade contributions) on DOLs the student answered, lowest first; at most five." | "DOL section grades (MathMaster grade contributions) on DOLs the student answered, below 100%, lowest first; at most five." |

![Buttons on the Texas standards page before and after](pictures/teks-buttons.jpg)

![Math Tools Lab's title on a phone before and after](pictures/tool-bench.jpg)

![Two Warm-Up timers before and after](pictures/two-timers.jpg)

![Case review's Lowest DOLs before and after](pictures/lowest-dols.jpg)

![The countdown before a round, before and after](pictures/countdown-box.jpg)

![The offline notice on a phone before and after](pictures/offline-words.jpg)

## Batch fourteen

On main `480698680`. No new words. Each patch is one row, stands alone, and waits for the owner's yes.

| Patch | Walk row | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `STUDENT-ACCESS-READS-LEFT` | 157 | Student Access: the opening words start at the left, "none yet" is not in the large letters of a real code, a period is said once, and a row no longer repeats the teacher's own email. The page still lists every student, so it is still long. | Teachers, laptop and phone |
| `REFERENCE-CLOSE-FITS` | 482 | The Close button on the reference sheet is as wide as its words. Before, "Close" ran past its edge. | Students, laptop, tablet and phone, and with 200% text |
| `ONE-UNIQUE-STUDENT` | 442 | Analytics says "1 unique student", not "1 unique students". The table in the same row, with rows centered under headings at the left, is already fixed in landing group 1. | Teachers, laptop and phone |
| `INSPECTOR-SAYS-WHO-GRADED` | 462 | Inspect Response shows "Teacher-assigned result" and the audit history only after a teacher has changed the grade. No grade changes. | Teachers, laptop and phone |

| Patch | sha256 | Tree it gives on `480698680` |
| --- | --- | --- |
| `STUDENT-ACCESS-READS-LEFT` | `8b946fdb03786b5726aabd1b7b0b372a36a3d62a17edef1e177472befac9b13c` | `966241fd754540d0a56438fb7232312fd52a3b73` |
| `REFERENCE-CLOSE-FITS` | `f0fcf407095cda628c0af3a0dd97de9a0af4cb4d022912c4cb4d58e9abfad218` | `3c1b267bcbc835aa2a6c4a74de6ccde867077831` |
| `ONE-UNIQUE-STUDENT` | `01c4016ec2dff37007392dedd8929f83ea7514698021057d92733ad8700b6b8f` | `546e84ee8cce3c12e420c2d2e14e079dc5bf6327` |
| `INSPECTOR-SAYS-WHO-GRADED` | `17054a2bdcc610b0208831a3f90fe5255eb6d729db2c9c1e5c77ef2f1f5cd33a` | `c07b07ccb3df4aedb57f62629da15a4d2e505017` |

| First load, against main, as written / as downloaded | Sign-in | Student home | Teacher home |
| --- | --- | --- | --- |
| `STUDENT-ACCESS-READS-LEFT` | 0 / −1 | 0 / +15 | 0 / +9 |
| `REFERENCE-CLOSE-FITS` | 0 / −4 | 0 / +3 | 0 / −7 |
| `ONE-UNIQUE-STUDENT` | 0 / 0 | 0 / −9 | 0 / −13 |
| `INSPECTOR-SAYS-WHO-GRADED` | 0 / 0 | 0 / −15 | 0 / −27 |

Each has its own browser check, which passes with the patch, fails on main, and is in the workflow. Planted faults are red for all but `REFERENCE-CLOSE-FITS`, whose fault is main's own code (one line). Its same line for the SAT sheet has no browser check of its own. Ledger exit 0 and lint clean on each. The full run and the walks are at the top of this page.

**`ONE-UNIQUE-STUDENT` meets landing group 1** on one long line of `DistrictAnalyticsView.jsx`. When group 1 is cut again, that line takes both changes.

### Row 378: words for the owner to choose

**Answered 23 December and built, in batch sixteen.** The Discipline Tracker already leaves the form out for a district that has none.

| Screen | Now | Proposed |
| --- | --- | --- |
| Discipline Tracker, for a district with a form | "MathMaster saves the time and sends each student's violations to the district's Campus Violation Tracker form after the class period ends." | "MathMaster saves the time and sends each student's violations to the district's conduct form after the class period ends." |
| Grade Export | "Final grades as Frontline TEAMS files: one folder per lesson with separate two-column CSVs for Warm-Up, Classwork, Practice and DOL." | "Final grades as files for the district's gradebook: one folder per lesson with separate two-column CSVs for Warm-Up, Classwork, Practice and DOL." |

The second one takes away a true fact: the files are made for TEAMS. A district that uses TEAMS may want to read that.

![Student Access before and after: the opening words at the left, "none yet" in ordinary letters, each period once](pictures/student-access.jpg)

![The reference sheet on a phone: "Close" past the edge of its button, then inside it](pictures/reference-close.jpg)

![Analytics with one student counted under Students with supports](pictures/one-student.jpg)

![Inspect Response before a teacher has changed the grade: the automatic result alone](pictures/inspector-untouched.jpg)

## Batch thirteen

On main `c9734b4b6bbe`. No new words.

**Row 493 is withdrawn.** The goal setting lane already has it, as `WEEKLY-PATH-TEACHER-SEES-THE-GIVEN-WEEK`. This lane's cut is not published.

| Patch | Walk row | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `ONE-NEXT-BUTTON` | 415 | A closed question has one Next button, in the bar where Submit was. Before, a big "Next Question" card stood just above it with the same job. Enter still goes on. | Students, laptop, tablet and phone, light and dark |
| `PATH-WRONG-CHOICE-NO-TICK` | 498 | On My Math Path, a choice marked wrong shows a red ✗. Before, it kept the ✓ that means "you chose this one", and read as right. | Students, laptop, tablet and phone, light and dark |
| `HOME-LEVEL-ONLY-WHEN-KNOWN` | 477 | Home and the live room no longer say "Establishing Baseline" beside every student. Those screens do not load the level, so the words were not a fact about the student. Screens that load it still show it. | Teachers, today's and new view, laptop and phone |
| `GRADES-OPENS-ON-WORK` | 439 | Grades opens on the first lesson someone in the class has begun. Before, it could open on one where all 8 students were "not started". | Teachers, laptop and phone |

| Patch | sha256 | Tree it gives on `c9734b4b6bbe` |
| --- | --- | --- |
| `ONE-NEXT-BUTTON` | `a9a29c5a2d55d54ff35bf87b6eef5a4f3e3554e2bf94f4c9b4528993205f5a48` | `017edc852c82f91f2bbc17f0a6d260729dcbe17c` |
| `PATH-WRONG-CHOICE-NO-TICK` | `5e6aa941a7da6c53b8cad9fd1f411d46b057c53c386eed42e11c234d9b33f69b` | `b3e8179ed74c089ed95d2bd12a31ce50dedf1c41` |
| `HOME-LEVEL-ONLY-WHEN-KNOWN` | `54bafdab66226c54f3dc2a64626d65478c50f7a548abd0c157b707b09d416450` | `b478824d1299500ab7c9030000744cd152b4342e` |
| `GRADES-OPENS-ON-WORK` | `9ee8cc3736f6abf7e728adf006538616988cd0abc8666c871726d8487f3573bf` | `a091f19fb9dd8450fac39311f88041278da6894d` |

| First load, against main, as written / as downloaded | Sign-in | Student home | Teacher home |
| --- | --- | --- | --- |
| `ONE-NEXT-BUTTON` | −426 / −101 | −505 / −134 | −505 / −163 |
| `PATH-WRONG-CHOICE-NO-TICK` | 0 / −2 | 0 / −3 | 0 / −29 |
| `HOME-LEVEL-ONLY-WHEN-KNOWN` | 0 / 0 | 0 / 0 | +3 / −24 |
| `GRADES-OPENS-ON-WORK` | 0 / −5 | 0 / −16 | +178 / +27 |

**`ONE-NEXT-BUTTON` changes tests, because the design changes, not to get them to pass.** Six test files held the big card, not three. Each now asks for exactly one way on, or no longer names the card. The patch's note lists each one, before and now. Three things the card said go with it: "keep going", which question is next, and "Shortcut: press Enter again to continue." The student screens lane's `ROW-23-ONE-CONTINUE` does the same for the card at the end of a section, on nearby lines.

**`PATH-WRONG-CHOICE-NO-TICK` is a second cut.** Its browser check took a phone's touch away when it made a picture, and one existing test forbids that. Only the check changed.

**`PATH-WRONG-CHOICE-NO-TICK` changes no grade.** The grade was always right. The right choice is still not marked among the cards: the server does not say which one it is. The letters B, C and D, white on white today, are fixed by the accessibility lane's `02-A11Y-K-PATH-LETTERS`.

**`SUBMIT-STAYS-READY` is withdrawn (row 499).** Where a class has more students than a question has versions, Submit still went gray. Audit ten found it. The Chromebook day lane's `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` (sha256 `8e74bf19423f`) covers that case too and is the one to land, if the integrator agrees.

`SUBMIT-STAYS-READY-TESTS` is this lane's browser check alone, with its workflow line. It goes on top of that patch and does not stand alone: on main it is red. All 44 checks pass on that patch, on main `dc8f618d28a3`. sha256 `7dbafcfd0c7838ed478e0303f33cf7df8837df9ce1a14b73c843ef2150fa156c`, tree `141f4b69b572aea3def4b1a8cfb7365dad64d554` (on `0d0883f236ff` it is `481de0ada3df`). Audit ten: TAKE on that patch. Ledger exit 0, lint clean. No one sees a change.

**Seen on the way, not changed:** if one engine is handed a new version in place, the old answer is dropped and Submit goes off, but the old text stays in its box. Main does the same. In an assignment the app starts a new engine for a new version, so a student does not meet this there.

**`GRADES-OPENS-ON-WORK` changes which lesson Grades opens on.** The list and its order are the same. A lesson the teacher chooses stays chosen, even if grades finish loading afterwards.

For the first two, the browser check passes (`oneNextButtonJourneys.mjs`, `pathMarkedChoiceJourneys.mjs`), fails on main (14 and 12 checks), and fails on planted faults: a second button, Enter dead, a verdict in the button's words, a mark on a choice not checked, and one verdict for two boxes. Ledger exit 0, lint clean. The full run is at the top of this page.

![The end of a closed question. Before, a big blue Next Question card just above the bar's Next question button. After, the bar's button only](pictures/one-next-button.jpg)

![Home before and after: "Establishing Baseline" beside every student, then only the names](pictures/home-badge.jpg)

![A finished answer a moment after its draft is saved: Submit gray before, on after](pictures/submit-ready.jpg)

![Grades as it opens: before, a lesson nobody has begun; after, one with work](pictures/grades-opens.jpg)

![My Math Path after a wrong answer. Before, a tick on the wrong choice. After, a red cross and a red edge](pictures/path-marked-choice.jpg)

## Batch twelve

Six patches on main `2e9ff54b9927`. No new words.

| Patch | Walk row | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `QUESTION-ARROWS-IN-SECTION` | 400 | In Edit Questions, before any student work, the arrows are off at a section's edges. Before, a question could be moved past the next section's; Save put it back and said nothing. | Teachers, laptop and phone |
| `PACING-PREVIEW-IN-WORDS` | N67 | In Curriculum Pacing, "Show preview" no longer says "Confidence: low" or "(score 0.42)". | Teachers, laptop and phone |
| `FAILURE-NOTICES-TITLED-ONCE` | 202 | Families, Failure notices shows its title once. | Teachers and coordinators in the new view, laptop and phone |
| `GRADES-TABLE-FITS` | 249 | In a case review, Grades, the last column is whole. Before, "Exporte". | Teachers, laptop, 1366 and 1280 wide |
| `COMBINE-SAME-NUMBER` | 453 | When two accounts are combined and the district ID stays, the plan says "District ID: 1234567." Before, "changes from 1234567 to 1234567". | Root administrators, laptop and phone |
| `REPAIR-ANSWER-BESIDE-BUTTON` | 431 | In Teacher review, the answer to "Stage Pasted Repair" is just under that button. Before, about 450 pixels lower, at the foot of the panel. | Teachers, laptop and phone |

| Patch | sha256 | Tree it gives on `2e9ff54b9927` |
| --- | --- | --- |
| `QUESTION-ARROWS-IN-SECTION` | `3213d91e5aa663a804b7b86959aa2f211d6da1271943c6fb307e7a4f2f2a2425` | `8f6761b50d55914aaca333381a133a108f36fb73` |
| `PACING-PREVIEW-IN-WORDS` | `17c1855303f4eb58544ccdca6da917bf93e964929462131e7e6833c62f792958` | `8e479055d5edf8dda9cf02b7ee309c6a15f237e9` |
| `FAILURE-NOTICES-TITLED-ONCE` | `40e2513b2fd5e0c0a4f0ffb4d62338be958cb5f1a41e059eea66e75ddaa49da3` | `da491988ded0a15db12436f606763f52bf58b904` |
| `GRADES-TABLE-FITS` | `050f2a63625be67bf50eefc308fdc3b94787f9d2d70f21259f7bba040fd0c1b6` | `273004cff1956c3d5298032eb8eee61ca8464def` |
| `COMBINE-SAME-NUMBER` | `690b15a16819b4ab6da3dc8bfe24dcbb1554ac87dc089c75deaa09588c82c180` | `c0c2b25388368b8a4905f31a4cc85113f02ed233` |
| `REPAIR-ANSWER-BESIDE-BUTTON` | `cce791e14a73dbe24b2ea071fd552e02ed7bab75757915c6b1a3779ce7063528` | `6da18414bb5028640683a06f41bcdc8fecd641e0` |

| Check, on batches seven to twelve together, on main `2e9ff54b9927` (tree `909b84592e92`) | Result |
| --- | --- |
| Platform tests | On the landing files, tree `40ed712c5f5b`: 22,275 tests, 22,273 pass, 0 fail, 2 skipped |
| Lint, build, switch ledger | Clean; built; exit 0 |
| Browser checks | Each patch's own passes, failed on the old code, and failed on a planted fault |
| Shared walks (forced colors, large text, teacher screens, accessibility) | Owed; they start when those on batches seven to eleven finish |

**First load:** nothing added or taken away.

**`QUESTION-ARROWS-IN-SECTION`:** a question could never be moved to another section here, and still cannot; nothing on the screen says so. A sentence that did would be the owner's to write.

**`FAILURE-NOTICES-TITLED-ONCE`:** the row also names the red box and "Tick all / Untick all". They are not changed. This is a second cut, as audit nine asked: in the new view the headings under the title are now level 3, so no level is skipped, and the check holds that. The first cut is void. Audit nine takes it.

**`COMBINE-SAME-NUMBER`:** only that part of the row. Deleting an empty class on one press, and "was moved" when nothing changed, are not touched. The test school has no server for combining, so the check answers for it.

**`GRADES-TABLE-FITS`:** in a window narrower than 1280 the table can still scroll sideways.

| Patch | Browser check |
| --- | --- |
| `QUESTION-ARROWS-IN-SECTION` | `reorderWithinTheSectionJourneys.mjs` |
| `PACING-PREVIEW-IN-WORDS` | `pacingPreviewInWordsJourneys.mjs` |
| `FAILURE-NOTICES-TITLED-ONCE` | `failureNoticesTitledOnceJourneys.mjs` |
| `GRADES-TABLE-FITS` | `gradesTableFitsJourneys.mjs` |
| `COMBINE-SAME-NUMBER` | `combineSameNumberJourneys.mjs` |
| `REPAIR-ANSWER-BESIDE-BUTTON` | `repairAnswerBesideButtonJourneys.mjs` |

**QUESTION-ARROWS-IN-SECTION**

![In Edit Questions, before any student work, the arrows are off at a section's edges. Before, a question could be moved past the next section's; Save put it back and said nothing](pictures/question-arrows-in-section.jpg)

**PACING-PREVIEW-IN-WORDS**

![In Curriculum Pacing, "Show preview" no longer says "Confidence: low" or "(score 0.42)"](pictures/pacing-preview-in-words.jpg)

**FAILURE-NOTICES-TITLED-ONCE**

![Families, Failure notices shows its title once](pictures/failure-notices-titled-once.jpg)

**GRADES-TABLE-FITS**

![In a case review, Grades, the last column is whole. Before, "Exporte"](pictures/grades-table-fits.jpg)

**COMBINE-SAME-NUMBER**

![When two accounts are combined and the district ID stays, the plan says "District ID: 1234567." Before, "changes from 1234567 to 1234567"](pictures/combine-same-number.jpg)

**REPAIR-ANSWER-BESIDE-BUTTON**

![In Teacher review, the answer to "Stage Pasted Repair" is just under that button. Before, about 450 pixels lower, at the foot of the panel](pictures/repair-answer-beside-button.jpg)


## Batch eleven

Six patches on main `2e9ff54b9927`. No new words.

| Patch | Walk row | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `SESSIONS-PER-WEEK-NAMED` | 457 | On Weekly Path, a press on the words "Sessions per week" does nothing. Before, it set the class to 3 sessions and saved that at once. A screen reader now reads each button as its number. | Teachers, laptop and phone |
| `BELL-TIMES-FOLLOW-THE-DAY` | 429 | On Class & Bell Schedule, after "Use B Day Today" the times below are for B Day. Before, they stayed on A Day. | Teachers, laptop and phone |
| `AWARD-BUTTON-SAYS-AWARD` | N66 | In "+ Points", pressing "Award +1" with no reason chosen no longer turns the button into "Retry". | Teachers, laptop and phone |
| `CONVERSATION-NAMES-THE-STUDENT` | 434 | "Worth a conversation" reads "Nothing from Gray Ellis's attempts needs attention." Before, "Ellis, Gray's attempts". | Teachers, laptop and phone |
| `STATUS-UNDER-ITS-HEADING` | 309 | On Google Classroom, step 1, "Not connected" starts where its heading starts. | Teachers, laptop and phone |
| `PREVIEW-SECTION-NAMED` | 310 | In the student preview of the review before assigning, a press on the word "Section" goes to its menu, and a screen reader reads the menu by that name. | Teachers, laptop and phone |

| Patch | sha256 | Tree it gives on `2e9ff54b9927` |
| --- | --- | --- |
| `SESSIONS-PER-WEEK-NAMED` | `d39c6ecd2c2ca65f36227b33311d5281f24dfbf6c2aca98718b0aecb6d0b6637` | `201d4f55006b` |
| `BELL-TIMES-FOLLOW-THE-DAY` | `08e235ba3fb2d9d7decec9c66d9f1035942e1af4133efb44c8c26ed9bf629812` | `f43560115dd3` |
| `AWARD-BUTTON-SAYS-AWARD` | `a6dbbea1e9be2bc2ae03ffef60f69769207d227e370cd8dac47e84dba410d667` | `d585db24a0e2` |
| `CONVERSATION-NAMES-THE-STUDENT` | `d2e0e45f45be087f3e07f1ea494467f4bce4abdf636052a7cb3a199d2fa4b2d3` | `31e9a3fa2fad` |
| `STATUS-UNDER-ITS-HEADING` | `5fb38ff024f3ef19b977845e323c9ccb8e6421bba1185a06cd4751e890395276` | `a5de6b31830a` |
| `PREVIEW-SECTION-NAMED` | `f7a3e1b3a1faea9d41e93241aec18bcf92864cbbbd213e329df825f150d6c049` | `5d53d07365f7` |

The full run and the joined checks are in the table of batch ten: that tree holds both batches. Each patch alone: ledger 0, lint 0, its browser check passes, failed on the old code and failed on a planted fault.

**First load:** `CONVERSATION-NAMES-THE-STUDENT` adds 8 bytes to teacher home. Everything else is 0.

**Tested in today's teacher view only.** The "after" pictures were taken with batches seven to eleven together, so they also show "Ctrl K" from batch ten.

**`BELL-TIMES-FOLLOW-THE-DAY` is a second cut:** in the first, now void, "Clear Today Override" left the times on the other day. They now go back to the day the week's pattern gives. On a day with no A or B day, such as a Saturday, they stay where they are.

**The row for it:** the row says the page opens on A Day on a B Day. That did not happen here. What did: after "Use B Day Today" the times stayed on A Day.

**`AWARD-BUTTON-SAYS-AWARD`:** the test school has no server for awards, so the check sees the award sent again after a failure, not the points arriving.

| Patch | Browser check |
| --- | --- |
| `SESSIONS-PER-WEEK-NAMED` | `sessionsPerWeekNamedJourneys.mjs` |
| `BELL-TIMES-FOLLOW-THE-DAY` | `bellTimesFollowTheDayJourneys.mjs` |
| `AWARD-BUTTON-SAYS-AWARD` | `awardButtonSaysAwardJourneys.mjs` |
| `CONVERSATION-NAMES-THE-STUDENT` | `conversationNamesTheStudentJourneys.mjs` |
| `STATUS-UNDER-ITS-HEADING` | `statusUnderItsHeadingJourneys.mjs` |
| `PREVIEW-SECTION-NAMED` | `previewSectionNamedJourneys.mjs` |

**SESSIONS-PER-WEEK-NAMED**

![On Weekly Path, a press on the words "Sessions per week" does nothing. Before, it set the class to 3 sessions and saved that at once. A screen reader now reads each button as its number](pictures/sessions-per-week-named.jpg)

**BELL-TIMES-FOLLOW-THE-DAY**

![On Class & Bell Schedule, after "Use B Day Today" the times below are for B Day. Before, they stayed on A Day](pictures/bell-times-follow-the-day.jpg)

**AWARD-BUTTON-SAYS-AWARD**

![In "+ Points", pressing "Award +1" with no reason chosen no longer turns the button into "Retry"](pictures/award-button-says-award.jpg)

**CONVERSATION-NAMES-THE-STUDENT**

!["Worth a conversation" reads "Nothing from Gray Ellis's attempts needs attention." Before, "Ellis, Gray's attempts"](pictures/conversation-names-the-student.jpg)

**STATUS-UNDER-ITS-HEADING**

![On Google Classroom, step 1, "Not connected" starts where its heading starts](pictures/status-under-its-heading.jpg)

**PREVIEW-SECTION-NAMED**

![In the student preview of the review before assigning, a press on the word "Section" goes to its menu, and a screen reader reads the menu by that name](pictures/preview-section-named.jpg)


## Batch ten

Six patches on main `2e9ff54b9927`. No new sentences: "Ctrl K" is what the new teacher view already says.

| Patch | Walk row | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `ATTENDANCE-KEEPS-PLACE` | 179 | After a mark made by keyboard, the button just pressed keeps its blue outline and the keyboard stays on it. Before, nothing was marked. While a mark saves in Attendance History, the buttons fade. In the live room and Attendance History. | Teachers who use the keyboard, laptop and phone |
| `ATTENDANCE-BY-LAST-NAME` | 220 | The live attendance list and Attendance History go by last name, as the roster does. Before, by first name. | Teachers, laptop and phone |
| `CLASSES-SAID-ONCE` | 200 | On Classes, a card whose name holds its period says it once, and the line "Showing the class across all classes" is gone. | Teachers, laptop and phone |
| `CLASS-MEMBERSHIP-IS-TEXT` | 190 | "Class membership is managed in Administration" is a line of text. Before, it was a button that did nothing. | Teachers who are not administrators, laptop and phone |
| `FIND-KEY-FOR-THIS-COMPUTER` | 96 | "Find…" shows "Ctrl K" on a Chromebook or Windows. A Mac still shows its own key. | Teachers in today's view, laptop |
| `PERIOD-ONCE-IN-CHOICES` | 92 | In "Dates & Classes" and the review before assigning, a class reads "Algebra II — Period 3". Before, "Algebra II — Period 3 · Period 3". | Teachers, laptop and phone |

| Patch | sha256 | Tree it gives on `2e9ff54b9927` |
| --- | --- | --- |
| `ATTENDANCE-KEEPS-PLACE` | `befb89474e9210725418da92bac7cc2a25217f1c364dd23ef9f0f7da4c24df21` | `80880280eb40` |
| `ATTENDANCE-BY-LAST-NAME` | `c4bb0c877291f2dd9ac03b0261c0ba70ba2b6f1d4cf36af65b0c22b03c8075a9` | `0012e706e747` |
| `CLASSES-SAID-ONCE` | `dc7913f753a20a50fa735a3d3123ee643eade2e886eb5f60fa0eec0610a05860` | `25f56676766a` |
| `CLASS-MEMBERSHIP-IS-TEXT` | `153ea5df0b399fef525de398d45bf780a4f763ee7b6b34596e14ae0746abd1bf` | `d3847a30ea9a` |
| `FIND-KEY-FOR-THIS-COMPUTER` | `2063f3c0522a317c0fd676e072f2604c6a379c53cbc31851068d4476c1f14c0e` | `4042fe345f5e` |
| `PERIOD-ONCE-IN-CHOICES` | `5de0397ab53249c490251b2b7f01765258f59ec67b988a651865f8ea33048511` | `8a46c31e2c99` |

| Check, on batches seven to eleven together, on main `2e9ff54b9927` (tree `43d47ba90ebd`) | Result |
| --- | --- |
| Platform tests | 22,206 run, 22,204 passed, 0 failed, 2 skipped |
| Lint, build, switch ledger | Clean; built; exit 0 |
| Browser checks | Each patch's own passes, failed on the old code, and failed on a planted fault |
| Shared walks (forced colors, large text, teacher screens, accessibility) | Teacher screens: exit 0, 1,260 checks. Accessibility: exit 0, no new violations. Large text on student screens (batches seven to ten): exit 0. Large text on teacher screens: exit 0. Forced colors: exit 0 |

This tree holds the second cuts of `CLOSED-RECOVERY-NOT-READY`, `ATTENDANCE-KEEPS-PLACE` and `BELL-TIMES-FOLLOW-THE-DAY`.

| First load, bytes as written | Student home | Teacher home |
| --- | --- | --- |
| `CLASSES-SAID-ONCE` | -30 | -30 |
| `FIND-KEY-FOR-THIS-COMPUTER` | 0 | +41 |
| The other four | 0 | 0 |
| All six | -30 | +11 |

Sign-in does not change.

**Tested in today's teacher view only.** The new view draws the same attendance, Classes and student pages, but they were not opened there.

**`ATTENDANCE-KEEPS-PLACE` is a second cut,** as audit nine asked: it tests that more presses while a mark is saving save nothing more, and it fades the buttons in Attendance History. The first cut is void.

**The row for it:** the row says Tab starts again from the top of the page. In Chromium it does not: Tab went on to the next button before this patch too. What was lost was the outline and the focus. Other browsers and screen readers were not tried.

**`ATTENDANCE-BY-LAST-NAME`:** names still read first name first ("Oakley Garza"), because existing tests hold that.

| Patch | Browser check |
| --- | --- |
| `ATTENDANCE-KEEPS-PLACE` | `attendanceKeepsPlaceJourneys.mjs` |
| `ATTENDANCE-BY-LAST-NAME` | `attendanceByLastNameJourneys.mjs` |
| `CLASSES-SAID-ONCE` | `classesSaidOnceJourneys.mjs` |
| `CLASS-MEMBERSHIP-IS-TEXT` | `classMembershipIsTextJourneys.mjs` |
| `FIND-KEY-FOR-THIS-COMPUTER` | `findKeyForThisComputerJourneys.mjs` |
| `PERIOD-ONCE-IN-CHOICES` | `periodOnceInChoicesJourneys.mjs` |

**ATTENDANCE-KEEPS-PLACE**

![After a mark made by keyboard, the button just pressed keeps its blue outline and the keyboard stays on it. Before, nothing was marked. While a mark saves in Attendance History, the buttons fade. In the live room and Attendance History](pictures/attendance-keeps-place.jpg)

**ATTENDANCE-BY-LAST-NAME**

![The live attendance list and Attendance History go by last name, as the roster does. Before, by first name](pictures/attendance-by-last-name.jpg)

**CLASSES-SAID-ONCE**

![On Classes, a card whose name holds its period says it once, and the line "Showing the class across all classes" is gone](pictures/classes-said-once.jpg)

**CLASS-MEMBERSHIP-IS-TEXT**

!["Class membership is managed in Administration" is a line of text. Before, it was a button that did nothing](pictures/class-membership-is-text.jpg)

**FIND-KEY-FOR-THIS-COMPUTER**

!["Find…" shows "Ctrl K" on a Chromebook or Windows. A Mac still shows its own key](pictures/find-key-for-this-computer.jpg)

**PERIOD-ONCE-IN-CHOICES**

![In "Dates & Classes" and the review before assigning, a class reads "Algebra II — Period 3". Before, "Algebra II — Period 3 · Period 3"](pictures/period-once-in-choices.jpg)


## Batch nine

Six patches on main `2e9ff54b9927`. No new words: two sentences are said less often.

| Patch | Walk row | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `LABEL-BESIDE-ITS-BOX` | 414 | On an equation question, "y =" stands beside its answer box. Before, it stood at the far left, 238 pixels away on a laptop. | Students, laptop and tablet; the phone is as before |
| `NEEDS-REVIEW-AGREES` | 441 | In Grade Export, a lesson with finalized grades no longer says "No finalized grade could be produced yet." It says "Open the grades to check." | Teachers, both views, laptop and phone |
| `PATH-GREETS-BY-NAME` | 444, the name | A teacher who opens a student's My Math Path reads "Welcome back, Oakley Garza!", not "Welcome back, Garza, Oakley!" | Teachers, both views, laptop and phone |
| `CLASS-PAGE-FOLLOWS-THE-BAR` | 447, and N5 | On Classes, choosing a class in the bar at the top shows that class. Before, the list of all classes stayed. | Teachers, both views, laptop and phone |
| `NO-SEARCH-NO-MATCH` | N59 | Student Access and Accounts & sign-in, with no students yet, no longer say "No students match that search" when nothing was searched. | Teachers and administrators with an empty roster, laptop and phone |
| `FIND-WITH-AND` | N75, the Find part | In Find, typing "TEKS & Mastery" finds the page. Before, "Nothing matches that." | Teachers in the new teacher view, laptop and phone |

| Patch | sha256 | Tree it gives on `2e9ff54b9927` |
| --- | --- | --- |
| `LABEL-BESIDE-ITS-BOX` | `7cef6ad5f5bb85e1d36cd6b96e84802e95e2d24e37ef8bca0a1cc73ef357113c` | `992d7b838f8a` |
| `NEEDS-REVIEW-AGREES` | `bea0ca7c4cf4d5e9e1773437688082a6ef4bd0c3c1634068365e0030942fc180` | `fe205d6abe61` |
| `PATH-GREETS-BY-NAME` | `747a3a769da19baad1854338d726663e876c7ebac80d55c142c579d161cd7643` | `d87e83c6d63d` |
| `CLASS-PAGE-FOLLOWS-THE-BAR` | `0ba8571d9c2ef589cbfa785c9797786bf17fd154b3644aa647d8db46597abc17` | `9e0a4646b12b` |
| `NO-SEARCH-NO-MATCH` | `98bc248c2ffa689e6123cd7dc06788c261d752735b5d653fb6bf6bb99b8b722d` | `a94cf541b999` |
| `FIND-WITH-AND` | `f5154e7e89d14c35305d5a726b1d0fea17338f67d2fac30d8322acdfdf87d336` | `3a26fb6c6b16` |

| Check, on batches seven, eight and nine together, on main `2e9ff54b9927` (tree `d3d7c27cdc2d`) | Result |
| --- | --- |
| Platform tests | 22,194 run, 22,192 passed, 0 failed, 2 skipped |
| Lint, build, switch ledger | Clean; built; exit 0 |
| Browser checks | Each patch's own passes and failed on the old code. Each but `TEAMS-TAB-WITHOUT-CLASSES` also failed on a planted fault |
| Shared walks (forced colors, large text, teacher screens, accessibility) | In the table of batch ten, on a tree that holds these too |

**First load:** 0 bytes on sign-in, student home and teacher home, each patch and all six together.

**Tested in the new teacher view:** only `FIND-WITH-AND`. The others change a page both views draw, and were opened in today's view.

**Not done:** row 444 also names "Your class is working on this now", and N75 the order of names and the centered headings on two pages. The Students page also says "No students match that search." when nothing was searched; without it that page would have no words at all, so it needs a sentence from the owner.

| Patch | Browser check |
| --- | --- |
| `LABEL-BESIDE-ITS-BOX` | `labelBesideItsBoxJourneys.mjs` |
| `NEEDS-REVIEW-AGREES` | `needsReviewAgreesJourneys.mjs` |
| `PATH-GREETS-BY-NAME` | `pathGreetsByNameJourneys.mjs` |
| `CLASS-PAGE-FOLLOWS-THE-BAR` | `classPageFollowsTheBarJourneys.mjs` |
| `NO-SEARCH-NO-MATCH` | `noSearchNoMatchJourneys.mjs` |
| `FIND-WITH-AND` | `findWithAndJourneys.mjs` |

**LABEL-BESIDE-ITS-BOX**

![On an equation question, "y =" stands beside its answer box. Before, it stood at the far left, 238 pixels away on a laptop](pictures/label-beside-its-box.jpg)

**NEEDS-REVIEW-AGREES**

![In Grade Export, a lesson with finalized grades no longer says "No finalized grade could be produced yet." It says "Open the grades to check."](pictures/needs-review-agrees.jpg)

**PATH-GREETS-BY-NAME**

![A teacher who opens a student's My Math Path reads "Welcome back, Oakley Garza!", not "Welcome back, Garza, Oakley!"](pictures/path-greets-by-name.jpg)

**CLASS-PAGE-FOLLOWS-THE-BAR**

![On Classes, choosing a class in the bar at the top shows that class. Before, the list of all classes stayed](pictures/class-page-follows-the-bar.jpg)

**NO-SEARCH-NO-MATCH**

![Student Access and Accounts & sign-in, with no students yet, no longer say "No students match that search" when nothing was searched](pictures/no-search-no-match.jpg)

**FIND-WITH-AND**

![In Find, typing "TEKS & Mastery" finds the page. Before, "Nothing matches that."](pictures/find-with-and.jpg)


## Batch eight

Four patches on main `2e9ff54b9927`. Every word in them is already in the product.

| Patch | Walk row | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `WEEKLY-COUNT-AS-SET` | 436 | In a class set to 5 or 6 sessions a week, a student is asked for 5 or 6 and can start the week. Before, the week asked for 4 and could not be started. | Students, laptop and phone |
| `LEFT-THE-LESSON` | 406 | A student who worked in class and left the lesson reads "No assignment open", with the lesson and the number answered, not "Not started" in red. | Teachers, both views, laptop and phone |
| `ADMIN-ANSWER-IN-SIGHT` | 449 | On Classes & rosters, Accounts & sign-in and Student Access, the answer to a press shows in the corner notice when its box is out of sight. | Administrators, and teachers on Student Access; laptop, tablet and phone |
| `ONE-COLOUR-MENU` | 164 | The student menu is one plain set of buttons, and the page the student is on is blue. Before, six solid colors. | Students, today's view, light and dark, laptop, tablet and phone |

| Patch | sha256 | Tree it gives on `2e9ff54b9927` |
| --- | --- | --- |
| `WEEKLY-COUNT-AS-SET` | `cd4a1d7caaa240fce8b73455dd89a78942d7c5470700de8e543bbdfc9353ac21` | `a6b73b1cfc2893c76122785458b4edd8e700764e` |
| `LEFT-THE-LESSON` | `21897d53da5c9ca9e6cab4c3a89ee10af334a656add7a2d21736d68bf2dd3462` | `5ab0bc00996255a3e7e0cb92872e8ed3668c3435` |
| `ADMIN-ANSWER-IN-SIGHT` | `9221de0f0fc0808fc1cf2d18f512ec39fd636804a2768dff9a31ebbce255a648` | `903e96c1bd9acb8a480dd54ea2bfcd0121386fe1` |
| `ONE-COLOUR-MENU` | `043c7e945ad76b77c021cb9c9e7891fd093cb90211ee7c1bc18dd42ebe746efe` | `01784fa64f5fcb828d86764cd83056155f92f955` |

| Check, on batches seven, eight and nine together, on main `2e9ff54b9927` (tree `d3d7c27cdc2d`) | Result |
| --- | --- |
| Platform tests | 22,194 run, 22,192 passed, 0 failed, 2 skipped |
| Lint, build, switch ledger | Clean; built; exit 0 |
| Browser checks | Each patch's own passes and failed on the old code. Each but `TEAMS-TAB-WITHOUT-CLASSES` also failed on a planted fault |
| Shared walks (forced colors, large text, teacher screens, accessibility) | In the table of batch ten, on a tree that holds these too |

| First load, bytes as written | Student home | Teacher home |
| --- | --- | --- |
| `WEEKLY-COUNT-AS-SET` | +17 | +17 |
| `LEFT-THE-LESSON` | +14 | +876 |
| `ADMIN-ANSWER-IN-SIGHT` | 0 | 0 |
| `ONE-COLOUR-MENU` | -322 | -322 |
| All four | -291 | +571 |

Sign-in does not change. Batch seven adds nothing to any of them.

**Not fixed by `WEEKLY-COUNT-AS-SET`:** a student's app still does not read the due day, "You select every session" or college readiness. They change what is given or what counts as late, so they are the owner's to decide. The page also reads one more settings record when My Math Path opens.

**`ADMIN-ANSWER-IN-SIGHT`:** a screen reader may read an answer twice when it shows in both places.

**Row 415** (two "Next question" buttons) is not here: three existing tests hold the card that would go, so it waited for the lead. It is built now, in batch thirteen.

| Patch | Browser check |
| --- | --- |
| `WEEKLY-COUNT-AS-SET` | `weeklyCountAsSetJourneys.mjs` |
| `LEFT-THE-LESSON` | `leftTheLessonJourneys.mjs` |
| `ADMIN-ANSWER-IN-SIGHT` | `adminAnswerInSightJourneys.mjs` |
| `ONE-COLOUR-MENU` | `oneColourMenuJourneys.mjs` |

**WEEKLY-COUNT-AS-SET**

![In a class set to 5 or 6 sessions a week, a student is asked for 5 or 6 and can start the week. Before, the week asked for 4 and could not be started](pictures/weekly-count-as-set.jpg)

**LEFT-THE-LESSON**

![A student who worked in class and left the lesson reads "No assignment open", with the lesson and the number answered, not "Not started" in red](pictures/left-the-lesson.jpg)

**ADMIN-ANSWER-IN-SIGHT**

![On Classes & rosters, Accounts & sign-in and Student Access, the answer to a press shows in the corner notice when its box is out of sight](pictures/admin-answer-in-sight.jpg)

**ONE-COLOUR-MENU**

![The student menu is one plain set of buttons, and the page the student is on is blue. Before, six solid colors](pictures/one-colour-menu.jpg)


## Batch seven

Three patches. The first two are on main `e9327740c` and also apply on `2e9ff54b9927`. `CLOSED-RECOVERY-NOT-READY` is a second cut, on `2e9ff54b9927`: for a class it now says "The final submission date has passed, so Recovery is closed." The first cut said "the original stands", untrue where a student had finished a Recovery in time.

| Patch | Walk row | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `RECOVERY-SAYS-THE-CAP` | 420 | When a Recovery scored above its limit, Assignment details gives the reason: "Finished. Recovery 100% recorded at the 90% recovery cap (original 30%)." Before, the 90% looked like a mistake. | Teachers, both views, laptop and phone |
| `TEAMS-TAB-WITHOUT-CLASSES` | N62 | In TEAMS, a teacher with no class yet reads "You have no classes yet." Before, the page was empty under its title. | Teachers, new view, laptop and phone |
| `CLOSED-RECOVERY-NOT-READY` | 419 | Past a lesson's final date, the Recovery box says "Closed", not a green "Ready". | Teachers, both views, laptop and phone |

| Patch | sha256 | Tree it gives on `e9327740c`, the third on `2e9ff54b9927` |
| --- | --- | --- |
| `RECOVERY-SAYS-THE-CAP` | `2388f236dbd7dbec50abbe8aa0815188c5783d5d19fd5a232888385cd8cd7243` | `ce9423fb8a350e9d8acea043aca255ea5735b01e` |
| `TEAMS-TAB-WITHOUT-CLASSES` | `4647690e33571f226b542b34217c7f7be15ddd7f2bf26012ca612d9ed4eaf6ea` | `37066a93d6c48fb15b2c61eb3a3c116110c64bba` |
| `CLOSED-RECOVERY-NOT-READY` | `04d653f0c27a4f13872fec8ae02c92a5d79c2b118dfffd86156cd46f9af8833d` | `8e6578b9dc1dceb0b23373176f43649260239ee7` |

Checked together with batches eight and nine; the numbers are there. That run holds the first cut of `CLOSED-RECOVERY-NOT-READY`. The second cut has passed its browser check, a planted fault and the 217 tests that read its files; its full run, with batches ten and eleven, is clean too.

A fourth, `POINTS-NAME-THE-STUDENT`, was dropped: the grades 6 to 8 tools lane has a fuller fix, already audited.

| Patch | Browser check |
| --- | --- |
| `RECOVERY-SAYS-THE-CAP` | `recoverySaysTheCapJourneys.mjs` |
| `TEAMS-TAB-WITHOUT-CLASSES` | `teamsTabWithoutClassesJourneys.mjs` |
| `CLOSED-RECOVERY-NOT-READY` | `closedRecoveryNotReadyJourneys.mjs` |

**RECOVERY-SAYS-THE-CAP**

![When a Recovery scored above its limit, Assignment details gives the reason: "Finished. Recovery 100% recorded at the 90% recovery cap (original 30%)." Before, the 90% looked like a mistake](pictures/recovery-says-the-cap.jpg)

**TEAMS-TAB-WITHOUT-CLASSES**

![In TEAMS, a teacher with no class yet reads "You have no classes yet." Before, the page was empty under its title](pictures/teams-tab-without-classes.jpg)

**CLOSED-RECOVERY-NOT-READY**

![Past a lesson's final date, the Recovery box says "Closed", not a green "Ready"](pictures/closed-recovery-not-ready.jpg)


## Batch six

Four patches on main `e9327740c`. No new sentence: "Question 1", "For example:", "VIEW AS DEMO STUDENT" and both "unavailable" sentences are already in the product or in a patch here.

| Patch | Walk row | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `DEMO-PATH-NAMED` | 404 | In the demo school, a My Math Path session is headed with its skill, not "this skill", and "CLIENT ONLY · NO SERVER DATA" is gone. | Visitors and teachers, laptop and phone |
| `UPGRADE-NAMES-THE-QUESTION` | 398, the rest | "Upgrade to Content V2" says "Question 1" and shows an example equation, not "m3l1-dol-1" and "Solve {{equation}}". | Teachers, both views, laptop and phone |
| `ACCOUNTS-TAB-NAMED` | 380, the name | Administration, Classes & rosters, names the "Accounts & sign-in" tab by its own name. | Administrators |
| `NO-DATABASE-TEXT` | 241 | When the server refuses, My Math Path says "Mastery data is unavailable.", not "evaluation error at L1204". | Teachers and students, laptop and phone |

| Patch | sha256 | Tree it gives on `e9327740c` |
| --- | --- | --- |
| `DEMO-PATH-NAMED` | `5eef9f58acd01f36ec3e9cd48d3c7d752684fa64cf7a60f1156f580a276dffbb` | `17744838c5957048893315e2c771aa484bddfed3` |
| `UPGRADE-NAMES-THE-QUESTION` | `d55d617b1e38359c891c64e99acc96007df877279a57e7a2bf3a52d39a92697d` | `8626838e9a42e84b964034992ddf50d5af4a25fc` |
| `ACCOUNTS-TAB-NAMED` | `8683e4d17f6e3e505555116346477e2fb637e44dbf8f6006c719e3d86b9b5a90` | `ad322fab312fc071933f31621734ba53966d86e3` |
| `NO-DATABASE-TEXT` | `99dbf60ede8b01a4d75bd0e6a5b5cec4bba386f8ff367b0020522590fc7d5c68` | `68f80f844c850e40cce205373d22f6aa5cca6a2f` |

Checked together with batch five; the numbers are there.

| Patch | Browser check |
| --- | --- |
| `DEMO-PATH-NAMED` | `demoPathNamedJourneys.mjs` |
| `UPGRADE-NAMES-THE-QUESTION` | `upgradeNamesTheQuestionJourneys.mjs` |
| `ACCOUNTS-TAB-NAMED` | `accountsTabNamedJourneys.mjs` |
| `NO-DATABASE-TEXT` | `noDatabaseTextJourneys.mjs` |

`DEMO-PATH-NAMED` changes one platform test: it asked for the words "CLIENT ONLY" on the screen. It now asks for the sentence that says the demo runs only in this browser, and that the programmer's labels are gone.

**Of these rows, not done here:** 380 also asks for a search and an "add a student" on Classes & rosters, which is a feature. Rows 55 and 246 are the student screens lane's, which built them first; my two patches for them are dropped.

**DEMO-PATH-NAMED**

![In the demo school, a My Math Path session is headed with its skill, not "this skill", and "CLIENT ONLY · NO SERVER DATA" is gone](pictures/demo-path-named.jpg)

**UPGRADE-NAMES-THE-QUESTION**

!["Upgrade to Content V2" says "Question 1" and shows an example equation, not "m3l1-dol-1" and "Solve {{equation}}"](pictures/upgrade-names-the-question.jpg)

**ACCOUNTS-TAB-NAMED**

![Administration, Classes & rosters, names the "Accounts & sign-in" tab by its own name](pictures/accounts-tab-named.jpg)

**NO-DATABASE-TEXT**

![When the server refuses, My Math Path says "Mastery data is unavailable.", not "evaluation error at L1204"](pictures/no-database-text.jpg)


## Batch five

Six patches on main `e9327740c`. Every word in them is already in the product.

| Patch | Walk row | What a person sees change | Who sees it |
| --- | --- | --- | --- |
| `UPGRADE-SAYS-IT-ONCE` | 398, half | After "Upgrade to Content V2" the dialog says it saved once, and nothing covers its Done button. | Teachers, both views, laptop and phone |
| `NOTICES-ABOVE-THE-BUTTONS` | 399 | A notice sits above the buttons of the question editor and of Assignment Review, not over them. | Teachers, both views, laptop and phone |
| `PUBLISHED-COMES-FIRST` | 115 | After Create & Assign, "Published" comes first, then what Google Classroom said. The notices of the steps already done are gone. | Teachers, both views, laptop and phone |
| `MATRIX-TOO-FEW` | 338 | In the TEKS matrix, a student with too few questions reads "Insufficient Evidence" first, with the percent small under it. | Teachers, both views, laptop and phone |
| `HOME-BEFORE-FIRST-CLASS` | 57 | Home for a teacher with no class yet shows no live room and no invented periods. | Teachers, today's view, laptop and phone |
| `TOOLS-LIST-STAYS-PUT` | 389 | In the Math Tools Lab at 1100 wide and under, the list of tools stays above the tool; before, the tool slid under it. | Teachers, tablet and phone widths |

| Patch | sha256 | Tree it gives on `e9327740c` |
| --- | --- | --- |
| `UPGRADE-SAYS-IT-ONCE` | `c20f2efde84a6515d1087b329464070218cfe9e81a7658a9c9d838138a530e4a` | `c84d53f6edd47c098268651683113f49d9a5c50d` |
| `NOTICES-ABOVE-THE-BUTTONS` | `524258a3a257a53d54a6c67eb949f2ea4fb3969bb61315b0ac0301a530d4c06c` | `6f59f3ae8ae34c43fc7238cf50d1274900bd5a03` |
| `PUBLISHED-COMES-FIRST` | `5dbab76735c3a6da1e821f3682bc3eb7028970e36004cc00eacb9dfb4576728c` | `65aac54ef4366ad256e661e2e25b72d34fd487f9` |
| `MATRIX-TOO-FEW` | `900f036160258c7fe70e4e99afd96df51cea06342927e8d4c62b47b9c2ab40b3` | `a9e01e0d0f75226a54f338008462c9a404136e88` |
| `HOME-BEFORE-FIRST-CLASS` | `8459e0e5ec7f891523615e08f7df1ac08e2b56b937decf4db8bdfa82b275974d` | `64164bc48c45077b4492c8759f102b9acc051d03` |
| `TOOLS-LIST-STAYS-PUT` | `9021b0ce57ca7a8b25ae10a014bb613b5de9d3d8db5550f1ef477dce3e0dad78` | `7b5e2c89e9da938d9774193e59110cfbae595d98` |

| Check, on all six with batch six's four (tree `c59c2709a079`) | Result |
| --- | --- |
| Platform tests | 22,273 run, 22,271 passed, 0 failed, 2 skipped, on a tree that also holds batch seven and the landing set (`2311708b1f9e`) |
| Lint, build, switch ledger | Clean; built; exit 0 |
| Browser checks | Each patch's own passes there, and failed on the old code |
| Shared walks, with the landing set | Forced colors and the teacher screen sweep pass. The two large-text walks fail only on the skip link of landing file 04, which is not in these patches; audit nine ran teacher Home without it and it passes. The accessibility check is running |

**First load, these six and batch six's four together:** 0 bytes as written on sign-in, student home and teacher home.

`PUBLISHED-COMES-FIRST` was cut again after a full run: two tests hold where the TEAMS bridges are drawn, and the first cut moved them. It now leaves them where they were. No test was changed for it.

| Patch | Browser check |
| --- | --- |
| `UPGRADE-SAYS-IT-ONCE` | `contentUpgradeSaidOnceJourneys.mjs` |
| `NOTICES-ABOVE-THE-BUTTONS` | `noticesAboveFooterJourneys.mjs` |
| `PUBLISHED-COMES-FIRST` | `publishedComesFirstJourneys.mjs` |
| `MATRIX-TOO-FEW` | `matrixTooFewQuestionsJourneys.mjs` |
| `HOME-BEFORE-FIRST-CLASS` | `homeBeforeFirstClassJourneys.mjs` |
| `TOOLS-LIST-STAYS-PUT` | `mathToolsListStaysPutJourneys.mjs` |

Two of them, `UPGRADE-SAYS-IT-ONCE` and `UPGRADE-NAMES-THE-QUESTION` of batch six, change the same dialog in different places. `UPGRADE-SAYS-IT-ONCE` moves one platform test with it: the test looked for the first line of the code the patch rewrites. It now looks for the new line, and also checks that a refresh that failed is reported as "the save succeeded, but…".

**UPGRADE-SAYS-IT-ONCE**

![After "Upgrade to Content V2" the dialog says it saved once, and nothing covers its Done button](pictures/upgrade-says-it-once.jpg)

**NOTICES-ABOVE-THE-BUTTONS**

![A notice sits above the buttons of the question editor and of Assignment Review, not over them](pictures/notices-above-the-buttons.jpg)

**PUBLISHED-COMES-FIRST**

![After Create & Assign, "Published" comes first, then what Google Classroom said. The notices of the steps already done are gone](pictures/published-comes-first.jpg)

**MATRIX-TOO-FEW**

![In the TEKS matrix, a student with too few questions reads "Insufficient Evidence" first, with the percent small under it](pictures/matrix-too-few.jpg)

**HOME-BEFORE-FIRST-CLASS**

![Home for a teacher with no class yet shows no live room and no invented periods](pictures/home-before-first-class.jpg)

**TOOLS-LIST-STAYS-PUT**

![In the Math Tools Lab at 1100 wide and under, the list of tools stays above the tool; before, the tool slid under it](pictures/tools-list-stays-put.jpg)


## Which patches add to a student's first load

Each patch alone on main `e9327740c`, bytes as written, which repeat exactly. Downloaded sizes wander by up to about 30 bytes when nothing changed, so only the larger ones mean anything.

| Patch | As written | Downloaded, about |
| --- | --- | --- |
| `TEACHER-NOT-ADDED-YET` | +325 | +97 |
| `WARMUP-BAND-COVERS-NOTHING` (in the fourteen) | +253 | +75 |
| `TIMED-NOTICES-CLOSE` (in the fourteen) | +218 | +78 |
| `QUESTION-OPENS-IN-PLACE` | +187 | +74 |
| `ACCOUNT-ERROR-TITLE` (in the fourteen) | +106 | +24 |
| `SUPPORT-REPORT-PRINTS` (in the fourteen) | +100 | +61 |
| `VIEW-STUDENT-WORK` | +55 | +42 |
| `GAME-OVER-PRIZE-LINE` | +29 | +16 |
| `PRINT-FROM-DARK-THEME` | -253 | -2 |
| `PINNED-BARS-CLEAN-EDGES` (in the fourteen) | -268 | -69 |

`LIVE-TILE-MATH` takes 11 off. Every other patch adds 0 as written. Not measured alone: `GRADE-EXPORT-WITHOUT-TEAMS`, which is held, and `REVIEW-FILLED-EXAMPLE`, which needs the fourteen first.

## Batch four

Twelve patches.

| Patch | What a person sees change | Who sees it |
| --- | --- | --- |
| `NO-STAMP-OVER-ANSWER` | A right answer no longer has a large tilted "CORRECT" drawn across it. | Students, laptop and phone |
| `REVIEW-FILLED-EXAMPLE` | Reviewing a lesson before assigning, each question is read with its numbers in ("For example: Solve 4x + 3 = −13"), not as "Solve {{equation}}", and the review counts the questions that differ one way. | Teachers, both views, laptop and phone |
| `WEEKLY-PATH-WEEK` | Weekly Path says "Not started yet", "In progress" or "On Track" from the week's sessions; before, everyone read "On Track" beside 0 done and 0%. | Teachers, both views, laptop and phone |
| `PLAIN-HOME-WORDS` | The foot of Home and the class page say what a teacher can do, not how the program loads. | Teachers, today's view, laptop and phone |
| `LIVE-TILE-MATH` | A live tile reads "√20 = 10", not its code, and gives a question one number. "Inspect answer" typesets the question. | Teachers, both views, laptop and phone |
| `GAME-OVER-PRIZE-LINE` | At the end of a Live Challenge, the line about the rewards can be read; it was near-white on white. | Students, laptop and phone |
| `SIGN-CHART-WORDS` | A sign chart names its expression and says once how to choose an interval; before, it said "-2 · expression = 0" and repeated the directions on every interval. | Students, laptop and phone |
| `REGRESSION-HEADER` | In classwork, the regression tool no longer says "Assessment Mode", its header is light, and Submit is on one line. | Students, laptop and phone |
| `INTEGRITY-BOX-AFTER-WORK` | In a student's grade details, the student's work comes first and the box that gives a 0% comes after it. | Teachers, both views, laptop and phone |
| `WEEKLY-PATH-READY` | My Math Path offers Start only for a skill that has practice. A session without any says it is being prepared. | Students, laptop and phone |
| `PRINT-FROM-DARK-THEME` | From the dark theme, a worksheet and a printed screen have dark ink; before, the title was almost white on white paper. | Teachers and students in the dark theme, on paper only |
| `QUESTION-OPENS-IN-PLACE` | On a slow computer, a question opens on its work; before, the page could scroll past it, and the turning planes opened with their top above the screen. | Students, laptop |

| Patch | sha256 | Cut on | Tree it gives |
| --- | --- | --- | --- |
| `NO-STAMP-OVER-ANSWER` | `59c3babfa76ae3502f83bbbd1427b705be8262e764123f167a250b32b9cca9e4` | `32a5b9bb4` | `db0861efcfecd0afa18e66df17a21d880b1d065a` |
| `REVIEW-FILLED-EXAMPLE` | `dbdd30f679a1c9eb65f63ea91b6127db37ee6bde5b93e296dfc437b59bb57da0` | the fourteen (`63a1f35add8d`) | `5ad412b0161b26fd87ebae15a37fa701fd0a4348` |
| `WEEKLY-PATH-WEEK` | `c0412f64e661629091439e1960191f298447dd6d1046e34876c2469edbdb8694` | `870b3d781` | `7a343388f65aa305e04212370a96c619b2c2891a` |
| `PLAIN-HOME-WORDS` | `97a2faaba1da86a3208f3d91ca8a2a4791e87fbb786bff2e2f5718b5e2548bc4` | `870b3d781` | `f58fb566498feb87741a772bf1e316b3de8bbbc2` |
| `LIVE-TILE-MATH` | `5726c7b2cbe48c3d9bc2ecd784d9f0742b7fd2a0a6af32ecfce9a579efb2b8b0` | `870b3d781` | `dcab0ae0a46d19629a2995938c34f50fcfc68b66` |
| `GAME-OVER-PRIZE-LINE` | `13d29cf329397ef106a1d0bd3655c6e0b79fa9b3a58b926c11fa9d51811a0fe0` | `870b3d781` | `c29db6ad726a5fadf0f3349516671e5c8c4a8c69` |
| `SIGN-CHART-WORDS` | `7b59f650e0d6bc4686a04154e71ff8e39d577c0762667174e6c301ece44b5118` | `870b3d781` | `de0b280fdb87322991f815d187cfb0980703c409` |
| `REGRESSION-HEADER` | `571af19472cde46b4df70b188f5624357203c938d1701d28896a2a1064618730` | `870b3d781` | `05e97626079ab01041119b396af48781abcc793d` |
| `INTEGRITY-BOX-AFTER-WORK` | `38f7f453e6191a302e2c3704a50288e82b6e48b623625d26519b05458a8bff20` | `870b3d781` | `2e541a84d88ba0116d31df0b32ff6c8930190723` |
| `WEEKLY-PATH-READY` | `073c3d9efe22ddf432b901ff077c52aaa8bdc1dfec46ca9cb6ab485ab18bb75c` | `870b3d781` | `fd2b4396ecb35a037278190c9afc8889e1c7272b` |
| `PRINT-FROM-DARK-THEME` | `2b35d3573a92053daf079f80a605c52f0308333ae8e326d8237fd68cb316aafa` | `870b3d781` | `351213652efa252582713c52a938ad61e655ebfb` |
| `QUESTION-OPENS-IN-PLACE` | `72cb22cef75ca938dce36aa29e21dcdff8d030626c2d96dfb78a6ab20f8922f2` | `5f52032a5` | `39760e9cbefc835f6a2d542c0df13a6580b484bd` |

Each applies alone on main `5f52032a5`, except `REVIEW-FILLED-EXAMPLE`, which needs `COMBINED-FOURTEEN` first: it carries on from `DIFFERENT-VERSIONS-SAID`.

`LIVE-TILE-MATH` was cut again after audit eight: an amount of money stays on a tile ("each have $40 left"), and a fraction that holds a root or a power is still a fraction. `PLAIN-HOME-WORDS` was cut again with a stricter browser check; what people see is the same.

`LIVE-TILE-MATH` and `VIEW-STUDENT-WORK` (batch three) each add a name to one list in `src/app/teacher/teacherPanelPrefetch.js`. Whichever lands second joins the two lists by hand.

`QUESTION-OPENS-IN-PLACE` changes one line of `src/app/student/assignmentWorkspaceView.jsx`, "Loading this question…", which gains a class name. Alone, it adds 187 bytes as written and 67 downloaded to the student home.

| Check, on main `5f52032a5` with the fourteen, batch three and these twelve (tree `c34eb17d9fc7`) | Result |
| --- | --- |
| Platform tests | 22,161 run, 22,159 pass, 0 fail, 2 skipped |
| Lint, build, switch ledger | Clean; built; exit 0 |
| Shared walks | Pass: forced colors (388 readings of 97 screens), large text for students and teachers, target sizes, nothing hidden under a bar. The accessibility certification and the teacher screen sweep (48 screens, 0 findings) ran before the projector was cut again, the scroll fix was added and EMPTY-ANSWER-BOX was taken out |

On main `e9327740c` all twelve still apply, `REVIEW-FILLED-EXAMPLE` after the fourteen. From batch three, `AI-NOT-SET-UP` and `PROJECTOR-EQUATION` clash there only in the switch ledger's records: keep both sides' lines, sorted by key.

**First load, fourteen and batches three and four together, against main:** downloaded, sign-in +80 bytes, student home +302, teacher home +520. As written: +363, +724 and +1,522. No baseline was raised.

| Patch | Browser check |
| --- | --- |
| `NO-STAMP-OVER-ANSWER` | `submitAndFinishJourneys.mjs` |
| `REVIEW-FILLED-EXAMPLE` | `reviewFilledExampleJourneys.mjs` |
| `WEEKLY-PATH-WEEK` | `weeklyPathThisWeekJourneys.mjs` |
| `PLAIN-HOME-WORDS` | `plainHomeWordsJourneys.mjs` |
| `LIVE-TILE-MATH` | `liveTileMathJourneys.mjs` |
| `GAME-OVER-PRIZE-LINE` | `assignmentChromeJourneys.mjs` |
| `SIGN-CHART-WORDS` | `signChartWords.mjs` |
| `REGRESSION-HEADER` | `regressionHeader.mjs` |
| `INTEGRITY-BOX-AFTER-WORK` | `integrityBoxAfterWork.mjs` |
| `WEEKLY-PATH-READY` | `weeklyPathReadySkills.mjs` |
| `PRINT-FROM-DARK-THEME` | `printFromDarkTheme.mjs` |
| `QUESTION-OPENS-IN-PLACE` | `questionOpensInPlace.mjs` |

**NO-STAMP-OVER-ANSWER**

![A right answer no longer has a large tilted "CORRECT" drawn across it](pictures/no-stamp-over-answer.jpg)

**REVIEW-FILLED-EXAMPLE**

![Reviewing a lesson before assigning, each question is read with its numbers in ("For example: Solve 4x + 3 = −13"), not as "Solve {{equation}}", and the review counts the questions that differ one way](pictures/review-filled-example.jpg)

**WEEKLY-PATH-WEEK**

![Weekly Path says "Not started yet", "In progress" or "On Track" from the week's sessions; before, everyone read "On Track" beside 0 done and 0%](pictures/weekly-path-week.jpg)

**PLAIN-HOME-WORDS**

![The foot of Home and the class page say what a teacher can do, not how the program loads](pictures/plain-home-words.jpg)

![The foot of Home and the class page say what a teacher can do, not how the program loads](pictures/plain-class-words.jpg)

**LIVE-TILE-MATH**

![A live tile reads "√20 = 10", not its code, and gives a question one number. "Inspect answer" typesets the question](pictures/live-tile-math.jpg)

![A live tile reads "√20 = 10", not its code, and gives a question one number. "Inspect answer" typesets the question](pictures/inspector-math.jpg)

**GAME-OVER-PRIZE-LINE**

![At the end of a Live Challenge, the line about the rewards can be read; it was near-white on white](pictures/game-over-prize-line.jpg)

**SIGN-CHART-WORDS**

![A sign chart names its expression and says once how to choose an interval; before, it said "-2 · expression = 0" and repeated the directions on every interval](pictures/sign-chart-words.jpg)

**REGRESSION-HEADER**

![In classwork, the regression tool no longer says "Assessment Mode", its header is light, and Submit is on one line](pictures/regression-header.jpg)

**INTEGRITY-BOX-AFTER-WORK**

![In a student's grade details, the student's work comes first and the box that gives a 0% comes after it](pictures/integrity-box-after-work.jpg)

**WEEKLY-PATH-READY**

![My Math Path offers Start only for a skill that has practice. A session without any says it is being prepared](pictures/weekly-path-ready-skills.jpg)

**PRINT-FROM-DARK-THEME**

![From the dark theme, a worksheet and a printed screen have dark ink; before, the title was almost white on white paper](pictures/print-from-dark-theme.jpg)

**QUESTION-OPENS-IN-PLACE**

![On a slow computer, a question opens on its work; before, the page could scroll past it, and the turning planes opened with their top above the screen](pictures/question-opens-in-place.jpg)

## Batch three

**Changed after the audit (2026-12-23).** All seven apply on main `5f52032a5`; the table below gives the main each was cut on.

| Patch | The change |
| --- | --- |
| `PROJECTOR-EQUATION` | Every equation is drawn whole. 4,363 different equations were measured and none is wider than its room; 299 were drawn on the real projector at five sizes. The cut before this one could lose the last digit: do not use it |
| `ASSIGNMENT-ROWS` | A paused, archived or Library row no longer also reads "OPEN" or "LATE" |
| `PLANES-FIT` | The axis names are at least 12 pixels tall on screen and the plane names 10.5, and no name is hidden behind a plane |
| `TEACHER-NOT-ADDED-YET` | The product is unchanged; a check was added that the sign-in card goes as soon as a role is chosen |
| `VIEW-STUDENT-WORK` | Re-cut on main `5f52032a5`, keeping main's new sentence for work that could not be opened |

| Patch | What a person sees change | Who sees it |
| --- | --- | --- |
| `PLANES-FIT` | The turning planes fit the screen: the whole picture and its three equations are in sight as the question opens, and no corner is cut. | Students, laptop and phone |
| `VIEW-STUDENT-WORK` | "View Student Work" shows the student's answer, the result and each step, to read only; before, it was an empty scratchpad box. | Teachers, both views, laptop and phone |
| `PROJECTOR-EQUATION` | In Solver Race, the projector shows the equation the class is solving; before, it showed only the directions. | The class projector and the teacher's round panel, every width |
| `GRADEBOOK-TABLE` | The gradebook's column heads no longer run together, and its pills stay on one line. | Teachers, both views, laptop and phone |
| `ASSIGNMENT-ROWS` | A row of the assignments list drops "Content V1" and "ONTIME", and an open one reads "OPEN". | Teachers, both views, laptop and phone |
| `TEACHER-NOT-ADDED-YET` | A teacher whose email is not added yet is told who can add it; before, they were asked for a student ID and a class code. | A new teacher, before they are in, laptop and phone |
| `AI-NOT-SET-UP` | Where the built-in AI is not set up, a teacher reads who to ask; before, the message named a server setting. | Teachers, both views, laptop and phone |

| Patch | sha256 | Applies on main | Tree it gives |
| --- | --- | --- | --- |
| `PLANES-FIT` | `cdc860c344691e780c4d1ca408d01f8c74cf1535f9d31d7689d191052c86ca8a` | `870b3d781` | `8fd404692a43fd34814e5414c3c2d35cac6da96e` |
| `VIEW-STUDENT-WORK` | `c3270de89f9c6e5db1f942e41739ff016da6beb7427039930ab67667c20b9862` | `5f52032a5` | `21d38627a83be3316538a69820080c1934d0ecf5` |
| `PROJECTOR-EQUATION` | `5c5bdfb8ba3c6238d78184c30eeaa73a184a71aed02b006f585e3d261766f248` | `870b3d781` | `0c258204b34fea37f29f37c5dd48e5dd7de9bbec` |
| `GRADEBOOK-TABLE` | `633aae768acb01780288fb6dff72e282e607aaf4f1acda470c6b4325f938b774` | `32a5b9bb4` | `dc2817fce2b9b7b9e315ed6a7384b0ea79ddbd2d` |
| `ASSIGNMENT-ROWS` | `50b0d10f3342d508578f859542d14c1f30a3562a03a67c55aa006a0d0301dc09` | `870b3d781` | `4e62e4d36d844becefd6f31e9b543e07a2b759bd` |
| `TEACHER-NOT-ADDED-YET` | `faa10d35b51cd5e488328a325ada9f82a00757ffa5c37c3cfe86d1bf0796f422` | `870b3d781` | `d359c3e980a59e35d78f658d8cac447b4bc57d0c` |
| `AI-NOT-SET-UP` | `f1264da670ec5f9f11902a18a88352fce7702b1efe9150c8a44a2b3f98231549` | `32a5b9bb4` | `008a8a82acfb118a37ea736fe56bb2765230a1c9` |

`AI-NOT-SET-UP` changes words the server sends, so they reach a teacher only after a functions deploy.

**Where they meet.** Each applies alone. Together they add tests side by side in the same two files, as batch two does. In `ASSIGNMENT-ROWS` one ledger record meets batch two's as well.

| Check, on the fourteen and these seven together (tree `329ac99ef47f`) | Result |
| --- | --- |
| Platform tests | 22,116 run, 22,114 pass, 0 fail, 2 skipped |
| Lint, build, switch ledger | Clean; built; exit 0 |
| Browser checks | The seven below pass there, and each failed on the old code |

| Patch | Browser check | Downloaded at first load: student home | teacher home |
| --- | --- | --- | --- |
| `PLANES-FIT` | `planesFitJourneys.mjs` | +13 | +17 |
| `VIEW-STUDENT-WORK` | `responseInspectorJourneys.mjs (R3)` | +22 | +285 |
| `PROJECTOR-EQUATION` | `liveChallengeProjectorEquation.mjs` | -7 | -21 |
| `GRADEBOOK-TABLE` | `gradebookTableJourneys.mjs` | -6 | -15 |
| `ASSIGNMENT-ROWS` | `assignmentRowsJourneys.mjs` | +15 | +8 |
| `TEACHER-NOT-ADDED-YET` | `teacherNotAddedJourneys.mjs` | +50 | +22 |
| `AI-NOT-SET-UP` | `aiNotSetUpJourneys.mjs` | -12 | -19 |

**First load of these seven, on top of `COMBINED-FOURTEEN`:**

| Page | As written | Downloaded |
| --- | --- | --- |
| Sign-in | 431,435 to 431,760 (+325) | 136,869 to 136,945 (+76) |
| Student home | 2,174,152 to 2,174,532 (+380) | 707,666 to 707,787 (+121) |
| Teacher home | 2,520,883 to 2,521,979 (+1,096) | 821,420 to 821,822 (+402) |

The aim is zero, and this misses it. The growth is two patches: TEACHER-NOT-ADDED-YET, whose page is part of what everyone loads before they are signed in, and VIEW-STUDENT-WORK, on the teacher's side. The single numbers above do not add up to these, because a compressed file moves by a few bytes whenever its text does. No baseline was raised.

**PLANES-FIT**

![The turning planes fit the screen: the whole picture and its three equations are in sight as the question opens, and no corner is cut](pictures/planes-fit.jpg)

**VIEW-STUDENT-WORK**

!["View Student Work" shows the student's answer, the result and each step, to read only; before, it was an empty scratchpad box](pictures/view-student-work.jpg)

**PROJECTOR-EQUATION**

![In Solver Race, the projector shows the equation the class is solving; before, it showed only the directions](pictures/projector-equation.jpg)

**GRADEBOOK-TABLE**

![The gradebook's column heads no longer run together, and its pills stay on one line](pictures/gradebook-table.jpg)

**ASSIGNMENT-ROWS**

![A row of the assignments list drops "Content V1" and "ONTIME", and an open one reads "OPEN"](pictures/assignment-rows.jpg)

**TEACHER-NOT-ADDED-YET**

![A teacher whose email is not added yet is told who can add it; before, they were asked for a student ID and a class code](pictures/teacher-not-added-yet.jpg)

**AI-NOT-SET-UP**

![Where the built-in AI is not set up, a teacher reads who to ask; before, the message named a server setting](pictures/ai-not-set-up.jpg)

## Batch two, on main `4d3a1e29f`

| Patch | What a person sees change | Who sees it |
| --- | --- | --- |
| `OPEN-FULL-STUDENT-RECORD` | "Open full student record" opens that student's record; before, it dropped the teacher back in the list. | Teachers, both views, every width |
| `SUPPORT-REPORT-PRINTS` | The Support Evidence Report prints; before, it came out as blank pages. | Teachers, both views, on paper only |
| `STAAR-QUESTION-MENU` | In STAAR practice, the menu by the question number opens over the question, not behind it. | Students, laptop |
| `TIMED-NOTICES-CLOSE` | "Warm-Up is active" and "Exit ticket is open" close when the student arrives; a student whose plan hides countdowns is not told the time left. | Students, laptop and phone |
| `DIFFERENT-VERSIONS-SAID` | The review before assigning says when questions come in different versions; before, it said "identical". | Teachers, both views, every width |
| `WARMUP-BAND-COVERS-NOTHING` | The yellow Warm-Up band no longer covers Previous, the question list and Next. | Students, laptop |
| `PINNED-BARS-CLEAN-EDGES` | The task card and the tool bar no longer cut the work into pieces. | Students, laptop |
| `START-TEST-CALM` | "Start Test" is the usual blue, and "Secure" is a grey label with a lock; both were red. | Students, laptop and phone |
| `ACCOUNT-ERROR-TITLE` | The title of "MathMaster could not load your account" can be read; its lines were printed over each other. | A student not yet in a class, laptop and phone |
| `CREATE-AND-ASSIGN-PLAIN-WORDS` | Create and Assign speaks to a teacher, not a programmer, and a first try that cannot work says what to do. | Teachers, both views, laptop and phone |
| `TEST-TOOL-DIRECTIONS-NAMED` | In a secure Test, the button "Notes" reads "How to use this tool", which is what it holds. | Students in a secure Test, laptop and phone |
| `CLASSROOM-STEPS-IN-ORDER` | The Google Classroom page counts its steps 1, 2, 3; before, it went from 1 to 8. | Teachers, both views, laptop and phone |
| `GRADE-EXPORT-WITHOUT-TEAMS` | In a district with no TEAMS link, Grade export opens the grade files; before, it opened a nearly empty page called "Sync". | Teachers in the new view, in a district with no TEAMS link |

| Patch | sha256 | Tree it gives on `4d3a1e29f` |
| --- | --- | --- |
| `OPEN-FULL-STUDENT-RECORD` | `649f843370f24c78466bb4f7e208c0e2cf1f5634f373a57ecaee287509ad63db` | `4a042904c1928c4cc6adc80a026dcfff8f1a242e` |
| `SUPPORT-REPORT-PRINTS` | `d4486cd230b2c35ace5fc737283bc82c95ac22693176b40abb199f4f270d6334` | `bc9485f76c251e47ee8f9ad171cf8359f2985454` |
| `STAAR-QUESTION-MENU` | `44728bc401b28f6ca970bb2ec129edf197287a34ceabb29294a1dc33df41d635` | `1aa06f1bf7663b746abacfcc4e4377b4a5467767` |
| `TIMED-NOTICES-CLOSE` | `8aa705ab16f37367251cb22b30896eb7a65b28c2fd220a7705504142047a9835` | `d07ab1396747e331a880f88982dca6aa363e296f` |
| `DIFFERENT-VERSIONS-SAID` | `c92d52d3bf86e5da42cf493a1feadc0b3e2ce5d2444b11752fffce77008e7425` | `95e3ec2176289c8fafbbb93b5b892991dd2d93c1` |
| `WARMUP-BAND-COVERS-NOTHING` | `934aead72d7d343ddd3e502be108ec3cf587f3794e79216a8708190ddc8e7af9` | `661bfe23b8e9d8556a2e8a2905994efdacefb181` |
| `PINNED-BARS-CLEAN-EDGES` | `26cca1babb41d1a4efdcb211e99a588a4eb92fe7b273113b6d14152510d4a8a6` | `4430bee1ea069ec3884d95b11d72efec607fe0a0` |
| `START-TEST-CALM` | `a2151dfda1f32bbc5a533b1807c407d8db39406691b82787c5f40b3a74077877` | `398f055f2ef5c2035ec27aea42d9434bf6267352` |
| `ACCOUNT-ERROR-TITLE` | `34be0e5cd299febb24a6477e657c005fd40721379c8d7c82540090b031d19e6b` | `dd86f9ccc08600ac8bcda4923ee42d2d44ecf1a9` |
| `CREATE-AND-ASSIGN-PLAIN-WORDS` | `20dfc5f45386bc7eff798fbda2c99cb25f1319c11cf4490874fddd9cdaa665bd` | `e41aad7a839217532407b770b3e71af401982a9e` |
| `TEST-TOOL-DIRECTIONS-NAMED` | `ffff51ce74b3c9ffaa36fef6f31f5201209086f42d7503cc0072e5c0977857e6` | `384b6da61f2c20351398dbf7896a3a66e41ce285` |
| `CLASSROOM-STEPS-IN-ORDER` | `85f34bfe8d4b6cccb66fa2b3b4fb5d9e6430a40643674d425143820f9aa783c2` | `1650c9c1e3871337e4f2fe96423c5a44e047ba4c` |
| `GRADE-EXPORT-WITHOUT-TEAMS` | `fbcb7b50a0db5bbaa7a208e6fdfecda6e1dc66191f95bfb6313a1c77a21f08fa` | `718cddb8290e695fa67f656f0a2d95aa2bfe6e5c` |
| `COMBINED-FIFTEEN` | `26f58cb609102d6d301ba8094f3441281719b777b16a6166374fc3f2a9f56ac0` | `2148f5027191de687125e9c975ccf12b3329bf43` |

### The one to open: `COMBINED-FOURTEEN`, on main `32a5b9bb4`

The fifteen without `GRADE-EXPORT-WITHOUT-TEAMS`, which is held: the teacher view stack carries that fix.

| | |
| --- | --- |
| sha256 | `33d0cc628c1668d2c8462fe9a6db5a357b3449366f3d867c34f0caab85a1bd65` |
| Tree it gives on `32a5b9bb4` | `63a1f35add8d81ef76a1f9ae60c45962b664c89d` |
| Platform tests on that tree | 22,110 run, 22,108 pass, 0 fail, 2 skipped |

| First load against `32a5b9bb4` | As written | Downloaded |
| --- | --- | --- |
| Sign-in | 431,517 to 431,435 (-82) | 136,884 to 136,869 (-15) |
| Student home | 2,173,760 to 2,174,152 (+392) | 707,552 to 707,666 (+114) |
| Teacher home | 2,520,352 to 2,520,883 (+531) | 821,251 to 821,420 (+169) |

**OPEN-FULL-STUDENT-RECORD is a new cut.** It replaces the one audit eight passed (`44cb712c…`), so it needs a second look. The new cut adds nothing to what a student downloads: which record to open is held by the teacher's screens, no longer by App.

**Patches that meet.** Several of these add tests side by side in the same files, and lines to the same ledger records. Alone, each applies cleanly. Together they conflict there, though never in what the product does. So `COMBINED-FIFTEEN.patch` holds all thirteen above and both of batch one with every conflict resolved: every test and every ledger line is kept. The checks below ran on its tree.

## The checks

Run on the tree of all fifteen together:

| Check | Result |
| --- | --- |
| Platform tests | 22,103 run, 22,100 pass, 1 fail, 2 skipped |
| The one failure | The lines of three ledger records were out of order in the combined series. Now in order, and `switchLedger.test.mjs` passes. No product file changed after the full run. Each patch alone passes that test too |
| Lint, build, switch ledger | Clean; built; exit 0 |
| First-load check | Within the baseline |
| Browser checks | Each one in the table below passes. `workViewOpenerCover.mjs`, a neighbour, passes on the combined tree. `secureExamNavigation.mjs` has 33 findings there. 31 are web fonts this container blocks. The other two are its backtrack journey, which stops at the same place on main |

Every browser check named below failed on the old code.

| Patch | Browser check | First load as written: student home | teacher home |
| --- | --- | --- | --- |
| `OPEN-FULL-STUDENT-RECORD` | `fullStudentRecordJourneys.mjs` | 0 | +139 |
| `SUPPORT-REPORT-PRINTS` | `supportReportPrintJourneys.mjs` | +100 | +100 |
| `STAAR-QUESTION-MENU` | `staarModeJourneys.mjs` | 0 | 0 |
| `TIMED-NOTICES-CLOSE` | `assignmentChromeJourneys.mjs (carriedIn)` | +219 | +219 |
| `DIFFERENT-VERSIONS-SAID` | `dol2ReviewHonorsJourneys.mjs` | 0 | 0 |
| `WARMUP-BAND-COVERS-NOTHING` | `assignmentChromeJourneys.mjs (warmupBand)` | +244 | +244 |
| `PINNED-BARS-CLEAN-EDGES` | `assignmentChromeJourneys.mjs (cleanEdges)` | -268 | -268 |
| `START-TEST-CALM` | `testCycleDevice.mjs` | 0 | 0 |
| `ACCOUNT-ERROR-TITLE` | `studentNameJourneys.mjs (N5)` | +106 | +106 |
| `CREATE-AND-ASSIGN-PLAIN-WORDS` | `createAndAssignWordsJourneys.mjs` | 0 | 0 |
| `TEST-TOOL-DIRECTIONS-NAMED` | `secureExamNavigation.mjs (toolTries)` | 0 | 0 |
| `CLASSROOM-STEPS-IN-ORDER` | `classroomStepsJourneys.mjs` | 0 | 0 |
| `GRADE-EXPORT-WITHOUT-TEAMS` | `gradeExportWithoutTeamsJourneys.mjs` | 0 | +53 |

**First load of everything here together, before to after:**

| Page | As written | Downloaded |
| --- | --- | --- |
| Sign in | 431,517 to 431,435 (-82) | 136,885 to 136,869 (-16) |
| Student home | 2,173,760 to 2,174,152 (+392) | 707,549 to 707,692 (+143) |
| Teacher home | 2,520,352 to 2,520,936 (+584) | 821,236 to 821,491 (+255) |

The aim is zero, and this misses it by 143 downloaded bytes for a student. The growth is TIMED-NOTICES-CLOSE and WARMUP-BAND-COVERS-NOTHING (the code that closes the pop-ups and moves the band), and smaller parts of SUPPORT-REPORT-PRINTS and ACCOUNT-ERROR-TITLE. No baseline was raised.

## The pictures, before and after

**OPEN-FULL-STUDENT-RECORD**

!["Open full student record" opens that student's record; before, it dropped the teacher back in the list](pictures/open-full-student-record.jpg)

**SUPPORT-REPORT-PRINTS**

![The Support Evidence Report prints; before, it came out as blank pages](pictures/support-report-prints.jpg)

**STAAR-QUESTION-MENU**

![In STAAR practice, the menu by the question number opens over the question, not behind it](pictures/staar-question-menu.jpg)

**TIMED-NOTICES-CLOSE**

!["Warm-Up is active" and "Exit ticket is open" close when the student arrives; a student whose plan hides countdowns is not told the time left](pictures/timed-notices-close.jpg)

**DIFFERENT-VERSIONS-SAID**

![The review before assigning says when questions come in different versions; before, it said "identical"](pictures/different-versions-said.jpg)

**WARMUP-BAND-COVERS-NOTHING**

![The yellow Warm-Up band no longer covers Previous, the question list and Next](pictures/warmup-band-below-nothing.jpg)

**PINNED-BARS-CLEAN-EDGES**

![The task card and the tool bar no longer cut the work into pieces](pictures/pinned-bars-clean-edges.jpg)

**START-TEST-CALM**

!["Start Test" is the usual blue, and "Secure" is a grey label with a lock; both were red](pictures/start-test-calm.jpg)

**ACCOUNT-ERROR-TITLE**

![The title of "MathMaster could not load your account" can be read; its lines were printed over each other](pictures/account-error-title.jpg)

**CREATE-AND-ASSIGN-PLAIN-WORDS**

![Create and Assign speaks to a teacher, not a programmer, and a first try that cannot work says what to do](pictures/create-and-assign-plain-words.jpg)

**TEST-TOOL-DIRECTIONS-NAMED**

![In a secure Test, the button "Notes" reads "How to use this tool", which is what it holds](pictures/test-tool-directions-named.jpg)

**CLASSROOM-STEPS-IN-ORDER**

![The Google Classroom page counts its steps 1, 2, 3; before, it went from 1 to 8](pictures/classroom-steps-in-order.jpg)

**GRADE-EXPORT-WITHOUT-TEAMS**

![In a district with no TEAMS link, Grade export opens the grade files; before, it opened a nearly empty page called "Sync"](pictures/grade-export-without-teams.jpg)

## Batch one, on main `d542afea7b2f`

Audit eight passed both of these as they are. They also apply on `4d3a1e29f`.

| Patch | sha256 | Tree it gives on `d542afea7` |
| --- | --- | --- |
| `CALC-KEYS-IN-ORDER.patch` | `2706968ae162ccdd254bf8586298947da096c34837a28a59f3e6408ae387e0e8` | `159327b1378a0eff566989ebd0de5541dc178d04` |
| `SAMPLE-NAME-IN-CREATE-ACCOUNT.patch` | `64285ae0e6814dbeb5d30abcb1dd6ee88aef217d42fd8980da42555211a21473` | `91c0df58d8e8dcff7f910d52c712c4ed64c16d82` |

### CALC-KEYS-IN-ORDER

**For the owner: the number keys on the student calculator now sit in the usual order, 7 8 9 over 4 5 6 over 1 2 3. This changes what students see today, so it needs your own yes.**

![Scientific calculator, before and after](pictures/calc-keys-staar.jpg)
![Square root calculator, before and after](pictures/calc-keys-square-root.jpg)

- Every calculator keeps exactly the keys it had. The basic calculator is unchanged, and grades 6 and 7 still get none.
- **Test:** `tests/browser/teacherWorkflow/calculatorKeypadJourneys.mjs` reads where the keys are on the screen: the four calculators at 1366x768, 390x844, 320x640 and with text at 200%, then My Math Path, an assignment and STAAR practice.
- **It fails when it should:** 16 findings on the old layout, and red on each of four planted faults (x to the y left out of the function rows, the root key first again, two numbers swapped, two signs swapped).

### SAMPLE-NAME-IN-CREATE-ACCOUNT

**For the owner: the example names shown in empty boxes, such as in Create student account, are now plainly made up. This changes what staff see today, so it needs your own yes.**

![Create student account, before and after](pictures/create-student-account.jpg)

- The old name is covered in the "before" picture on purpose.
- **To review the names:** the four source files are in the patch as binary changes, so the names being removed cannot be read in it. Apply it, then run `git diff d542afea7 -- src` on your own machine. Please do not paste that output anywhere public.
- **Test:** `tests/platform/sampleNamesAreInvented.test.mjs`. Its three tests all fail on the old names. A failure gives the file and line, never the name.

Batch one was checked with the old OPEN-FULL-STUDENT-RECORD on `d542afea7`: 22,085 platform tests, 22,083 pass, 0 fail, 2 skipped.
