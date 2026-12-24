# Polish fixes, teacher data screens

> **Row 147, DO NOT USE** (24 December, 13:21 UTC): `TEST-CHECKS-WORDS-BOTH-SCREENS.patch` in every cut (`b89200a11094`, `8e60c3ccabf3`, `c59aa1e82dce`) and `TEST-CHECKS-WORDS.patch` (`e139bd15dec2` and before). In their place: `TEST-CHECKS-TEN-LINES.patch` (`2c47f15292cf`), the owner's ten lines (Q389) and nothing else. The headings follow in a second patch after his answer to O28.

> **Drawn in the wrong font (23 December, 14:12 UTC).** Every picture on this page, and every measurement made by hand (what fits on a line, what does not scroll sideways), was made in Inter. CI, and a computer without Inter, may draw in DejaVu Sans, which is wider. **The measurements are not counted until they are made again in CI's fonts, and the pictures for the owner are to be taken again.** Formulas in them were also drawn without the math fonts. The words and what each patch does are not affected.

**Audit one passed all seven (2026-12-22, 23:24 UTC), at `af4d2524e`: take, each on the owner's yes by number.** One was re-cut after it, at the audit's request: `RESPONSE-HISTORY-TIMES`, its test only. The test now sets its own time zone, because on a machine that runs in UTC it could not see a time left in UTC. The wording patches are apart, in `WORDS-before-after.md`.

**Main now: `5f52032a5c5c39744a0ab0a6c81463e450dfc3f5`** (tree `d9c2ff481b78`; #906, #912, #915 and #920 merged). It changes no file these patches touch, so each patch file is unchanged and applies there with `git am`. The trees below are on it, and each ledger check exits 0. They were cut on `3c11bfcef` or `870b3d781`.

**Each patch changes what teachers see today, so each needs the owner's own yes, by number, before it merges** (box (a) in the switch ledger). None has a switch, and none changes a word.

| Patch | What a teacher sees change | Walk row |
| --- | --- | --- |
| `TEKS-OPENS-ON-CLASS-COURSE` | TEKS & Mastery opens on the course of the class chosen; before, always on Algebra I. | 4 (behaviour) |
| `TEKS-SCREEN-BUTTONS` | Its exports and views look like the rest of the product, and "All classes" no longer stands under a class already chosen. | 4 (looks, and the list) |
| `TEKS-ROW-4-BOTH` | The two together. | 4 |
| `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO` | Item Analysis shows a dash, not 0%, where nobody has answered. | 38 (behaviour) |
| `STUDENTS-LIST-READS-CLEAR` | Headings on Students no longer touch, and "Establishing baseline" is said once a row. | 155 (looks) and 47 (behaviour) |
| `ACTION-CENTER-TABLE` | The Action Center's headings stand over their columns, and its lists are styled. | 169 (looks) |
| `SECURE-EXAMS-BUTTONS` | Boxes and buttons are styled, and Submit stands apart in red. | 150 (looks) |
| `RESPONSE-HISTORY-TIMES` | A response's history shows a date and time a person can read. | teacher first hour P4 |

| Patch | sha256 | Tree on main `5f52032a5` |
| --- | --- | --- |
| `TEKS-OPENS-ON-CLASS-COURSE` | `c925ea7b4a2e48a50712e8755b204bcac04fbab338da2a12f114ef992d7ef1a1` | `e80cb20a5fbb8617db0b58ce68bb8f734494f633` |
| `TEKS-SCREEN-BUTTONS` (cut again 23 December, on main `2e9ff54b9`: one test stricter, product the same) | `e715a97276bc35f0813baf665c0b9dd0446d801355cb3d8ab0402d6477cfc186` | `b0352a5cf8e535008f46475102b0f2d7d2fbe96b` |
| `TEKS-ROW-4-BOTH` (the same) | `58928eeaad0dccf531237f8e5d5f1aacc2dc1ee2b5345943ff31c735a7e4c9b4` | `b0eb5faacad291fa772699c915f56dff21eb7110` |
| `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO` | `2224b56749325637b3797ccf4ec3f2a59061e36857ee33e6698e212706e9306f` | `862fd33d73df42f8359bfcae2438409ea954e62c` |
| `STUDENTS-LIST-READS-CLEAR` | `88a3fce2bf8c95a27bf4908394f9cfecd5c22c4e00b24113f2f0a05e94136da3` | `d708fe3a0d3ffe7e6e31cac782d4f1c2552f1633` |
| `ACTION-CENTER-TABLE` | `5cc2b7d3df14c977b95cfe37e784acfe72ff5af8e3f5af18171bb80d3529bf1a` | `d056954032c8b74ab21330c1fb06487e9ddb9976` |
| `SECURE-EXAMS-BUTTONS` | `c61bec35c6c4660b552eb890974ae7616fb38a68b8093441d9511b7d5c6aa928` | `fa3a5d8da0de08c0aa0e891412a8b9c168da5769` on main `0d0883f236ff` (cut again for main's new question before Submit) |
| `RESPONSE-HISTORY-TIMES` | `991bfbd534cf497ad94ae086600c1309657f8bfd7fa1e84ce677fb387d48d637` | `60377409757be7cf94d42b85d74c4eb83efd749c` |

**If both are wanted, use `TEKS-ROW-4-BOTH`.** The product files of the two merge without a conflict. Both add the same ledger file, `docs/plans/switch-ledger/src/TexasStandardsDashboard.jsx.json`, and there the second one conflicts.

**Server functions:** none. No functions deploy, no rules, nothing under `.github/`.

## The lines touched in `src/TexasStandardsDashboard.jsx`, as numbered on main

| Patch | Lines |
| --- | --- |
| `TEKS-OPENS-ON-CLASS-COURSE` | after 25; 155-163; after 183; 221-225; 230-231. New file `src/platform/mastery/teksScreenCourse.js` |
| `TEKS-SCREEN-BUTTONS` | 150; after 167; 346-349; 363-369 |

- **STAAR wording lane (342 and 358):** neither line is touched.
- **Goal setting `E3`:** meets `TEKS-SCREEN-BUTTONS` at the line that draws the views (363). `E3` keeps its own list there; its button takes the new look when it is re-cut.
- **Teacher view `P20`:** its lines (354-358) are not changed, but they sit close to 349 and 363. Check it still applies.

## What ran

All seven together on `870b3d781` (tree `bb65caf6f88010690ab9183fdf160ecd6cc7b056`). The first run, before the re-cut above:

| Check | Result |
| --- | --- |
| Full platform suite | 22,127 run, 22,124 pass, 1 fail, 2 skipped |
| The one failure | `testsAffected.test.mjs`, "a real sample was checked (38)". It samples past pull requests from git's history, and this container held a short copy. Plain main fails the same way here. With the history fetched, it passes 5 of 5 on the seven together |
| Accessibility scenes | Action Center, Secure Exams, Students and TEKS & Mastery, 13 scenes on a laptop and a phone: no violation |
| **Full platform suite on the final tree, alone, with git's history fetched** (`870b3d781` plus the seven, tree `bc0cd56615cee60c413ec763105b98177328e652`, 00:14 to 01:02 UTC, 23 December) | **22,127 run, 22,125 pass, 0 fail, 2 skipped, exit 0** |
| Lint, whole repository | Exit 0 |

| Check | Result |
| --- | --- |
| The new tests, on each patch | All pass: `teksScreenOpensOnCourse` 6, `teksScreenControls` 3, `teksItemAnalysisNoFalseZero` 1, `studentsListReadsClear` 2, `actionCenterTable` 1, `secureExamsButtons` 2, `responseHistoryTimes` 3 |
| The same tests with the change taken out | Red. In `teksScreenOpensOnCourse`, 3 of 6: the other 3 test the new rule file itself and are red under the planted faults. `responseHistoryTimes` was checked with planted faults only |
| Planted faults | 8, 6, 4, 4, 4, 5 and 4, in the order of the first table without the combined patch: every one red |
| Switch ledger | Exit 0 for each patch and for both together |
| Build and first-load check | Exit 0 for each patch |

| First load, by content with file names held still | Sign-in | Student home | Teacher home |
| --- | --- | --- | --- |
| Main | 135,287 | 697,343 | 807,538 |
| Each patch | 0 more | 0 more | 0 more |

No first-load file's content changed.

**One expectation moved**, in `tests/platform/accessibilityNamedControls.test.mjs`. It pinned the views and the class list to an inline height of 24px. They wear shared classes now, so the test reads the height from the stylesheet and still asks for 24px or more. The reason is beside it.

## Where they meet other lanes

- **`STUDENTS-LIST-READS-CLEAR`** changes lines 233-236 and 352 of `StudentsRoster.jsx`, clear of form F's line 279. It applies on top of form F's change to that file.
- **Pull request #925** (the fourteen polish fixes): merged by git against each patch. Five merge cleanly. `STUDENTS-LIST-READS-CLEAR` meets it only in the ledger file `docs/plans/switch-ledger/src/components/teacher/StudentsRoster.jsx.json`; the product file merges. Whichever lands first, I re-cut that one record.
- **Form F** adds that same ledger file, so `STUDENTS-LIST-READS-CLEAR` clashes with it there too. The product file does not. Re-cut after whichever lands first.
- **`TEKS-ROW-4-BOTH` and `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO`** clash in one ledger file, `docs/plans/switch-ledger/src/TexasStandardsDashboard.jsx.json`. Join the two lists of records, sorted by key. The product file merges.

## Pictures

The made-up school of `tests/browser/teacherWorkflow`, signed in as its teacher, today's teacher view, 1366 by 768: TEKS & Mastery from the side menu, then "Algebra II — Period 3" in the class bar.

**TEKS-OPENS-ON-CLASS-COURSE**

![Before, an Algebra II class opened on Algebra I; after, on Algebra II](pictures/teks-opens-on-class-course.jpg)

**TEKS-SCREEN-BUTTONS**

![Before, grey browser buttons and an All classes list; after, the product's own buttons and no list](pictures/teks-screen-buttons.jpg)

**TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO** (TEKS & Mastery, Item Analysis, all classes, the table scrolled right)

![Before, 0% where nobody answered; after, a dash](pictures/teks-item-analysis-no-false-zero.jpg)

**STUDENTS-LIST-READS-CLEAR** (Students, all classes)

![Before, Supports and Math Path touch and the label is there twice; after, neither](pictures/students-list-reads-clear.jpg)

**ACTION-CENTER-TABLE** (Action Center)

![Before, a centred table; after, headings over their columns](pictures/action-center-table.jpg)

**SECURE-EXAMS-BUTTONS** (Secure Exams, after creating a practice session for a made-up student)

![Before, bare boxes and grey buttons; after, styled, with Submit apart](pictures/secure-exams-buttons.jpg)

`RESPONSE-HISTORY-TIMES` has no picture yet: I have not opened a response with a history on screen.

Students, Action Center and Secure Exams were also opened on a phone at 390 by 844: the page does not scroll sideways; the tables scroll in their own box.

Also opened with `TEKS-SCREEN-BUTTONS`: all classes at 1366, dark at 1366, and a phone at 390 by 844. Nothing scrolls sideways. The six views stay on one line at 1366; my first cut dropped the last one to a second line, and that was corrected. **Measured again in CI's fonts, 23 December: still one line at 1366, and the larger size still drops the last one.** Dark and phone were opened before that correction, which only made the buttons smaller.

## For the owner and the audit

- **In the demo school this patch fills the page.** The demo's Algebra II class has 42 Algebra II question records; today the screen opens on Algebra I, where those students are blank (demo sample work lane, design `cb0d40c3a`; not opened by this lane). The pictures here are of the plain test school on main, whose lessons are all Algebra I, so there the page reads "0 Algebra II question records".
- **For the owner's question on `TEKS-OPENS-ON-CLASS-COURSE`, from audit one:** a class working on another course's standards now looks as if it did nothing until the teacher presses that course. Before, it showed 42 Algebra I questions.
- **Support from the coordinator's first hour lane** (`568bb605b`, rank 4): the screen "opens on Algebra I with all 51 students, 34 of them in Algebra II"; the coordinator's words were "This is the page I came for, and it looks as if nothing was learned."
- **TEKS Pathway:** for Algebra I it used to start at an Algebra II standard. It now starts at an Algebra I one.
- **Several classes at once:** it opens on Algebra I if any of them teaches it, as today.

## Not run

- The new teacher view was not opened with these patches. It uses the same screen.

## Batches three and four: audit three, and what changed after it

Audit three (`claude/lane-audit-three` at `9d9fd582c`): take `PARENT-CONTACTS-FORM`, `GRADES-DETAILS-QUESTION-TEXT`, `ACTION-CENTER-NAMES-THE-LESSON`, and `TEKS-PATHWAY-TEST` after its course patch. Two needed one change each. Both are re-cut on `06dfdc163`; the first cuts are withdrawn.

| Patch | What the audit found | What changed |
| --- | --- | --- |
| `TEST-CHECKS-FOLD` | A check can fail without stopping the Test (a Review that is optional and missing), and its ✗ was folded away | The list is open when any check has failed. A new test runs the real checks on three Tests: that one, one where all pass, one that is blocked |
| `ANALYTICS-FITS-THE-CLASS` | An Algebra II class that has done Algebra I work lost real figures | The table stays when any strand has evidence. A new test holds it, with its number |
| `GRADES-DETAILS-QUESTION-TEXT` | If a question is repaired after a student answered, the page shows the repaired words | Said in the patch's note. No code or test changed; the hash did |

Ran on the re-cuts: their own tests 3, 4 and 3, all pass, and each of six planted faults in the first two turns one red; the test files that read the changed screens 156, 19 and 94, all pass; ledger exit 0; first load 0 bytes for each and for the three together. They also apply on main `44403d0d1`, ledger exit 0. **Full platform suite of all six with `TEKS-OPENS-ON-CLASS-COURSE`, on main `44403d0d1`** (tree `5c5d1fabe23fa23f695924356d56a59234148008`), 23 December, 02:57 to 03:33 UTC: 22,179 run, 22,177 pass, 0 fail, 2 skipped, in 24 parts, counts added up. Lint exit 0. The two changed screens were not opened again in a browser by this lane; the audit saw the same fold rule on screen.

## Batch three: ready for audit

**Ready for audit.** Base main `870b3d781`. Each has its own tests (red without the change and under planted faults), its ledger record (exit 0), and passes the existing tests that read its files. First load: 0 bytes more for each, by content. No word changes. Server functions: none.

**Full platform suite on the first cuts, 23 December, 02:03 to 02:33 UTC, batches three and four together with `TEKS-OPENS-ON-CLASS-COURSE`** on `5f52032a5` (tree `8699da4032972a7c864ed8788458d77d5f80adb0`): 22,143 run, 22,141 pass, 0 fail, 2 skipped. It ran in 24 parts, four at a time, one worker each; every part exited 0 and the counts are the parts added up. Lint exits 0. The two skipped are the Teams grade tests "real callable transaction" and "real callable uses canonical Challenge credit"; no patch here touches them.

**On main `06dfdc163`,** which moved during the run: all 28 patch files here apply, each with ledger exit 0 (`TEKS-PATHWAY-TEST` after its course patch), and main changed none of the files they change. The suite was not run again there.

| Patch | What a teacher sees change | Row |
| --- | --- | --- |
| `ACTION-CENTER-NAMES-THE-LESSON` | Each row names its lesson; before, every grade export of a class read the same. | 169 (behaviour) |
| `TEST-CHECKS-FOLD` | When every check of a Test has passed, the checks are one line that opens. With any check failed, the list is open. | 147 (looks) |
| `ANALYTICS-FITS-THE-CLASS` | The Algebra I table is not drawn for a class in another course that has done no Algebra I work, and the page starts at the left. | 154 (behaviour), accessibility P36 (looks) |
| `PARENT-CONTACTS-FORM` | Names over their boxes, boxes inside their card. | 158 (looks) |

| Patch | sha256 | Tree on main `5f52032a5` |
| --- | --- | --- |
| `ACTION-CENTER-NAMES-THE-LESSON` | `56d91d4abcc15c591f9ee2b2f9048bae76502fa99ccbe88cb7beafc7c396f4b9` | `81ca57c43a5235ee767778d71e2a2a2de1bdae24` |
| `TEST-CHECKS-FOLD` | `a0b95c2dde23658da9571d37479d27032084e42c9b142cd8e8a79f2654aad15c` | `f601b4c2b4d0ece4a06acb01d5f59d9d3368344b`, on `06dfdc163` |
| `ANALYTICS-FITS-THE-CLASS` | `37d4340a88d4faa1bf7c0270c51387751ac5d2d845b555a3937800e6d4252ba7` | `e119fb021cf326a6cab2eb439196404bec6842b4`, on `06dfdc163` |
| `PARENT-CONTACTS-FORM` | `cb89ecb98c02b153a42a414eed3b53922c7eea4a780ee9a200e6886eafe577b2` | `8fac73058545793c483ac2bf8ec5a26b6458f0d5` |

`ANALYTICS-FITS-THE-CLASS` needs no change in `TeacherWorkspace.jsx` after all: each student's course is already on their learning profile. It changes the line that teacher view `P20` also changes in `TeacherAnalyticsDashboard.jsx`.

![Each row names its lesson](pictures/action-center-names-the-lesson.jpg)

![An Algebra II class sees no Algebra I table](pictures/analytics-fits-the-class.jpg)

![The Parent Contacts form lines up](pictures/parent-contacts-form.jpg)

`TEST-CHECKS-FOLD` has no picture that shows it: the test school's Test carries no checks. The three above were also opened on a phone at 390 by 844; the page does not scroll sideways.

## Batch four: ready for audit

**Ready for audit.** Base main `5f52032a5`. Server functions: none. The full suite and the check on main `06dfdc163` are under batch three.

| Patch | What it does | Row | sha256 | Tree |
| --- | --- | --- | --- | --- |
| `GRADES-DETAILS-QUESTION-TEXT` | On a student's page in Grades, each question's text is under its number. Where students were dealt different versions there is none, because the stored text is not what that student read. | 42 (behaviour) | `4271f8502313a6e09685227a2bf7c6b33444dfb986e39fce4c68602863f2f2de` | `2546121447da506e8a7760e87d4e8d27dd38e333`, on `5083a3cd6aac` (cut again 23 December, ledger record only) |
| `TEKS-PATHWAY-TEST` | A test only, on top of `TEKS-OPENS-ON-CLASS-COURSE` (or `TEKS-ROW-4-BOTH`): TEKS Pathway opens tracing the standard its box shows. Red on main, where the box says A.1A over cards that trace A2.4F; green with the course patch, which cures it. | coordinator's first hour, rank 9 | `f729392aeb54114dace59def3d14f6469596be69f3910c98d9030345a5554161` | `fdd97acdae18ec0264fc4229fd67a120c635985a`, after `TEKS-OPENS-ON-CLASS-COURSE` |

Line 246 of `gradebookTabView.jsx` is also changed by A11Y-D-GRADEBOOK and Recovery cut 2. Whichever lands second is re-cut by its own lane.

**First load, by content, names held still:** 0 bytes on sign-in, Student home and Teacher home for `GRADES-DETAILS-QUESTION-TEXT`, and 0 for batches three and four with `TEKS-OPENS-ON-CLASS-COURSE` together (tree `8699da4032972a7c864ed8788458d77d5f80adb0`). `TEKS-PATHWAY-TEST` changes no product file.

![Each question's text is under its number](pictures/grades-details-question-text.jpg)

The plain test school, today's teacher view, 1366 by 768, through Grades, Algebra I Period 1, Slope Foundations, Details. Also opened at 390 by 844: the text is there and the page does not scroll sideways. Every address outside this machine was blocked and logged, and the block was seen to refuse six real hosts first (`docs/handoffs/lanes/polish-fixes-teacher-data/block-and-log.jsonl`).

## Batch five: ready for audit

**Full platform suite of the final cuts**, with `ACTION-CENTER-TABLE`, patch O and patch P, on main `e9327740c` (tree `cf14585af174ebea48820a738f79385803ae1972`), 23 December, 05:55 to 06:26 UTC: 22,195 run, 22,193 pass, 0 fail, 2 skipped, in 24 parts, counts added up. Lint exit 0. **On the first cut: full platform suite of both, with `ACTION-CENTER-TABLE` and `ACTION-CENTER-EMPTY-WORDS`, on main `e9327740c`** (tree `d791e86e4c850aad6e4f2825072bd699ec2cebdd`), 23 December, 04:30 to 05:00 UTC: 22,192 run, 22,190 pass, 0 fail, 2 skipped, in 24 parts, counts added up. Lint exit 0. Server functions: none. Each waits for the owner's yes.

| Patch | Base | sha256 | Tree |
| --- | --- | --- | --- |
| `ACTION-CENTER-STILL-CHECKING` | main `44403d0d1`, then `ACTION-CENTER-TABLE`, then `ACTION-CENTER-EMPTY-WORDS` | `4a9b612bf4de47c638c46950376b89c01a64e36500d53c449c609515415b0d40` | `3f8c72d73c076df33ae738279c27309f619cb0c5` |
| `STUDENT-ASSIGNMENTS-OPENS` | main `e9327740c` | `7812a5ab86c8b95ed4607dc3acddcd82995f028777ef2a0e6170058a32336873` | `22bf00e8a8a466a7f5a1afb58e3bfae8687505f8` |

All four also apply in that order on main `e9327740c`, ledger exit 0 each.

### ACTION-CENTER-STILL-CHECKING

**Re-cut twice after audit three; `15a53a80` and `0a86780e` are withdrawn.** The server refuses a Test every time while another teacher's class has it, and also when another teacher's class has already worked on it, whatever classes it has now. "Reload the page to try again" would then stay for good and never help. So any refused Test with one of this teacher's classes has a sentence of its own, said only when nothing has failed and nothing is still out. The second cut treated a Test with only this teacher's classes as a failure. That was this lane's own addition, and it was wrong. The sentence and the rule are now the audit's.

**Difference from `0a86780e`:** the rule for a refused Test in `actionCenterReads.js`, the sentence in `TeacherActionCenter.jsx`, the tests, the note and the ledger records.

| When | One line above the filters, with rows or without |
| --- | --- |
| Family follow-ups, support events, discipline rows or retests still loading | Still checking for more actions… |
| Any of them could not be read | Some actions could not be loaded. Reload the page to try again. |
| All have arrived, but the server refuses a Test that has this teacher's class | Retests are not shown here for a Test that another teacher’s class has, or has already worked on. |
| All four have arrived | No line |

**A second change, needed for the line to be true: lost retest rows.** The page asks the server about every Test in the school's shared list. The server refuses one that is another teacher's, or that has no class yet, and on main one refusal drops every retest row. On screen, with a second teacher's Test in the made-up school: 0 retest rows without the patch, 1 with it. **So a teacher's own retest rows can appear that did not show before.** What the server allows is unchanged. A refused Test counts as missing only for a teacher with a class in it.

**A district with no Discipline Tracker** has that read refused every time. It is not counted there.

| Check | Result |
| --- | --- |
| Its own test | 26 pass: each source late, each failed, each failing while the page is open, all arrived, a shared Test, and with one failed the page says nothing else but "No open actions to show right now." 25 planted faults, all red |
| Test files that read the changed code | 1,291 run, 1,291 pass |
| First load, by content | Student home 1 compressed byte less, teacher Home 1,775 less, sign-in 0. The Test records service no longer loads with Home. The first draft added 61 for a student: the signals are now fetched on demand, and a test holds that |
| On screen, 1366 by 768 | The line shows as the page opens and goes within a tenth of a second in the test school; with the discipline read made to fail, the second sentence stays, also at 390 by 844. No sideways scrolling. With a refused Test (shared rig, proved), once with another teacher's class in it and once with only this teacher's: the same sentence at 1366 by 768 and 390 by 844, and the teacher's own retest row still there |
| `actionCenterReopenJourneys.mjs` | Passes at both sizes |

**Limits:** when the lesson list changes while the page is open, retests are asked for again and the first line can show for a moment. If the code for the signals cannot load, the first line stays.

![A source failed; all four arrived](pictures/action-center-still-checking.jpg)

![A Test the server refuses](pictures/action-center-shared-test.jpg)

![Without the patch the retest row is missing; with it, it is there](pictures/action-center-retest-rows.jpg)

The right-hand counts and rows are the made-up school's. The failure, the second teacher's Test and the retest were made in scratch copies.

### STUDENT-ASSIGNMENTS-OPENS

A teacher's list of one student's assignments (Students, a student; and the student drawer elsewhere). A lesson that has not opened read "Opens" followed by the day it is **due**. It now reads "Opens (opening day) · Due (due day)", as the Assignment Hub does. One line. An open, a late and a closed lesson read as before.

Its own test: 3 pass; red on the old line and under three more planted faults. The 279 tests in the files that read this list pass. First load 0 on all three pages. No branch changed since 15 December (288 looked at) touches the file or has a patch that does.

![Before, Opens Dec 29, the due date; after, Opens Dec 25, Due Dec 29](pictures/student-assignments-opens.jpg)

The plain test school has no lesson that is still to open, so one was moved two days ahead in scratch copies of main and of the patch. Also opened at 390 by 844.

## Batch six: ready for audit

Three patches on main `2e9ff54b9927`, and two Action Center patches cut again for the landing order. Shas and trees: the status page, 23 December, 07:35 UTC. Each waits for the owner's yes. No server functions, no rules.

| Patch | What changes | Exact words |
| --- | --- | --- |
| `FAILURE-NOTICES-NOT-READ` | Families, Failure notices, for a class TEAMS was not read for, or read without averages: the page no longer says who is not failing | "No student is below 70 in TEAMS.", "No students found in TEAMS." and "· 0 students" are left out. No new words |
| `GRADE-EXPORT-NEEDS-REVIEW-WORDS` | TEAMS, Files (CSV), a lesson with final grades that needs review | Before: "No finalized grade could be produced yet. Open the grades to check." After: "At least one final grade is missing. Open the grades to check." With no final grade at all, as before |
| `GRADE-EXPORT-OPEN-GRADES-NAMES` | Nothing on the screen. A screen reader hears which lesson each button opens (accessibility row P59) | "Open grades: Slope Foundations for Period 1" |
| `ACTION-CENTER-STILL-CHECKING-AFTER-GROUP-4` | Code and tests as in `4a9b612b`, line for line; new ledger records | As before |
| `ACTION-CENTER-WORDS-AFTER-GROUP-4` | Wording patch G on the rewritten table lines; its test reads those lines | As in G |

| Check | Result |
| --- | --- |
| Their own tests | 6, 3, 2, 26 and 3 pass. Planted faults for the first three and G, all red. For the "still checking" patch they were not planted again: its code is the same |
| Full suite, all five joined, tree `d516f726b143cc2a8beebbbee93d95b5e08319f5` | 22,303 run, 22,301 pass, 0 fail, 2 skipped, 24 parts, counts added up. Lint exit 0 |
| First load, by content | First three on main: 0 on all three pages. All five on the landing order: sign-in 0, Student home 1 byte less, teacher Home 1,775 less |
| Browser checks on the joined tree | Pass: `actionCenterPhoneRows` (ten sizes), `actionCenterReopenJourneys`, `districtIdJourneys`, `teamsFailureNotices` (97 checks) |
| On screen, 1366 by 768 | Both faults seen on main and gone with the patches. No sideways scroll, no page error |

**How the two screens were reached.** The shared rig, proved. Failure notices: the repository's own page for that screen, by its button, with its made-up answer changed in a scratch copy to "never read". Grade Export: the plain test school, side menu, all marking periods; in a scratch copy, two students had their grades taken out of a lesson already uploaded, which gave the audit's line word for word.

![Failure notices](pictures/failure-notices-not-read.jpg)

![Grade Export](pictures/grade-export-needs-review.jpg)

**Whichever of the two Action Center patches lands second needs its ledger record cut again.** The two Grade Export ones change different files.
