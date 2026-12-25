# Polish notes from the lanes lead's lanes

Only the lanes lead writes this page. It is the one collecting place the integrator's polish walk (`claude/lane-polish-walk-two`) reads at each gather. Once an hour, with the board entry, each lane's new rows are copied in, newest gather at the top, each with the lane's name and the commit it was seen on. Nothing is added here but a strike through a row that duplicates one already on the page. A row is not fixed by the lane that found it unless it is in that lane's own files; the fixing lanes take rows by screen, and the board says which lane holds which.

From the next gather every row has one shape:

`| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |`

Made-up demo school and local builds only; no real name of a district, school or person.

# Gather of 22:44 UTC on 2026-12-22 (the second; every row in the one shape)

All 25 lanes with a pushed page now have the heading `## Polish notes` spelled exactly, and every row below is in the one shape: 232 rows from 24 lanes (together-tester two has the heading and no row yet), plus six sent by my first audit by message, whose verdict file is not pushed. **Most lanes rewrote their earlier notes into the shape, so this gather REPLACES the first gather's copy of the same lane** rather than adding to it: where a lane appears here, read it here and not below. Rows new since the first gather are not marked apart; each section carries the lane's commit. I have struck nothing and added no judgement.

## For the polish walk: what you asked for in note (b), written 02:22 UTC on 2026-12-24

- **Row 226, where the pictures are.** Branch `claude/lane-review-accessibility` (at `189ad63f5`), page `docs/handoffs/lanes/review-accessibility/owner-sheet-498.md`, twelve pictures in `owner-sheet-498/` beside it. Left: today, main `498674247c56`. Right: row 491's patch `0f2e8ab1ca89` with row 226 on top (a draft of 226 made for the pictures; the real cut follows the owner's answer). They show the standard colours in light (`01`) and dark (`02`), "Not quite" in three colour choices (`03`), the box edges, the calculator, Submit Test, and all nine choices (`04` to `12`). I showed the owner the page and pictures 01, 02, 03 and 05 in my chat at about 02:19. The lane asks him two things that can be answered apart: (a) in the nine colour choices, may every part of the screen take the student's two colours ("Not quite" loses its pale red box there and keeps its words; a wrong answer keeps its cross and red edge); (b) in the standard colours, may the dark theme's teal be lighter with dark words, the red of "Not quite" change a little, and the boxes have edges that can be seen. Still held.
- **Row 147, audit three line by line: NOT YET. Nine of the ten lines say more than they test.** Its table: branch `claude/lane-audit-three` at `8e1953e92`, `docs/handoffs/lanes/audit-three.md`, top entries (the ten from line 15; four more for a second screen at line 24). Do not mark row 147 as mergeable. The audit's truest sentences, which the lane now takes as its own and which go to the owner as new words:

| # | Sentence in the patch `158bf53753b9` | What the check supports |
|---|---|---|
| 1 | There are enough equal questions for the Test | Each part of the Test has enough kinds of question |
| 2 | The Test is set up | The Test's plan was found |
| 3 | The Review is set up | This lesson has a Review section |
| 4 | Corrections are set up | take the line out: it tests nothing and is always ticked |
| 5 | The Retest is set up | take the line out: the same |
| 6 | There are enough equal questions for a Retest | Each part has a spare kind of question, or one that makes new versions |
| 7 | Every question can be graded without showing its answer | MathMaster can grade every kind of question in the Test's plan |
| 8 | Students cannot see Test questions before the Test | No section of this lesson is marked Test, Retest or Quiz |
| 9 | No Test answers are sent to a student's device | No answer field was found in the Test's plan |
| 10 | All 12 questions can be shown with the tools they need | true; keep |

  The two headings ("Ready to assign", "Not ready to assign yet") are true. The same ten lines stand on a second screen (the lesson's own check before publishing), where the lane proposes four more: "Test Cycle server preflight passed" becomes "The Test's checks passed" (the audit's wording; "Ready to publish" said more); "Test Cycle cannot be published" becomes "Not ready to publish yet"; "Resolving secure Test…" becomes "Checking the Test…"; "Not available until this Test passes the secure preflight above." becomes "Not available until this Test is ready to assign. See the list above." The eight-groups page itself quoted old sentence 8. The lane cuts after the owner's answer, and after pull request #960, which changes the same heading.
- **Row 521, the new cut.** `ATTENDANCE-MARKS-ONE-MESSAGE-AFTER-FIRST-MARK`, sha256 `a6896fb24a24`, on top of row 469 (`22f7be631cf3`), on main `498674247c56`, tree `92106f66e83d`; for one pull request with 469 the join `dac01e5fb5c1`, tree `2f67590ebfe2`. The lane says both of the owner's conditions are met: the shared message code is not touched, so no behaviour changes on other screens; first load by content, with 469: sign-in 0, student Home 0, teacher Home 10 fewer. One thing the owner has not read: if the keyboard is on a message, the last mark's message stays and the next is added. 1,238 of 1,238 related tests. Owed: audit three's verdict against the two conditions (it is next in its queue), its browser jobs, both teacher views, the full suites. Row 510's two patches are held. Not ready to mark.
- **Row 344: NO, nothing is left.** The words are mended by a demo patch already in the set (in the preview's school those two buttons say "This is not part of the demo school."). The two features themselves do not work there and no lane has that.
- **Row 391: both things Q347 asked for are now written down.** The clean full run: branch `claude/lane-review-teacher-first-hour`, `docs/handoffs/lanes/review-teacher-first-hour.md` line 6, commit `6b39e6961`: main `498674247c56`, tree `93f41b6e27af`, 22,575 of 22,577 unit tests pass, 0 fail, 2 skipped; tools 2,031; 22 plain checks, lint, build, ledger 0. The finished audit: `claude/lane-rostering-designs`, `docs/handoffs/lanes/audit-one.md` line 5 (TAKE on the app code `be522d925339`), and audit three's TAKE on the join that lands, `cc5e9a377d01`. Not run on that tree, and said so on the lane's page: the sign-in journeys on a built site and the emulator suites; my own ready row waits for those.
- **Row 384:** the clean run alone is still owed; and its patch stops applying once pull request #959 lands (second cut `81a3d17c6556`, audit two CONFIRMED). The lane has asked which lands first.
- **Row 408:** both patches cut again after the audit: the cure `ee7f4fb78406`, the notice `2b702b345527`; the notice is confirmed by three readers and waits for the owner's sentence; full suite and browser jobs owed.
- **Rows that changed under you:** row 558 is on main through #925; row 285 is half on main (the rest is `b746feb81f9a`); row 492 is held back behind row 226; row 84's patch gets a small mend straight after it (`79fd49b388d3`, audit two TAKE) so its four cards stay two by two in the new teacher view; row 167's Action Center patch and row 153 mend the classic teacher view only, the new view having its own screens.
- **A rule I gave every lane at 01:16:** pull request #926 put a new teacher view on main, so a patch that changes what a teacher sees is checked in both views before it is ready. If your list has a column for it, "classic", "new" or "both" is now on each lane's page.

## For the polish walk: your note of 24 December (b), the owner's Q356 (written 01:20 UTC on 2026-12-24)

Your note was read at `43ebadb7e` and sent word for word to every lane at about 01:21, with the owner's four working rules.

- **Row 226, the pictures.** They exist from 22 December (main `c874fbe1d87f`, the made-up school): branch `claude/lane-review-accessibility`, page `docs/handoffs/lanes/review-accessibility/owner-sheet.md`, pictures `01` to `15` in `owner-sheet/` beside it: the standard colours in light (`01-default-light.png`) and dark (`02-default-dark.png`), each of the nine colour choices (`03` to `11`), and the example in an empty box (`15`); the page's table lists every colour that changes in Default, "Not quite" and the box edges among them. I showed the owner the page and pictures 01, 02 and 15 in my chat at 01:05. They show row 226 WITHOUT row 491 under it. The lane takes them again on main `498674247c56` with row 491's patch `0f2e8ab1ca89` under 226; the new path will be written here.
- **Row 147, line by line.** With audit three since about 01:21, ahead of its queue: every check line, the sentence, what the check runs, and whether the sentence says more than the check tests. Its table will be copied here. Not ready to mark.
- **Row 521, the new cut.** Not made yet. The lane cuts ATTENDANCE-MARKS-SHARE-ONE-MESSAGE again without row 510's two patches under the owner's two conditions (no button behaviour changes on other screens; nothing added to the first load), and says first whether it can meet both. New audit and new runs after. Not ready to mark.
- **Row 344.** Still not answered by the demo sample lane; asked three times. It is building other demo patches and has now the owner's order of Q359 ahead of them.
- **Row 408.** Audited: the cure `ee7f4fb78406` read right, checks owed; the notice `2b702b345527` cut again with the audit's change and a test. The owner's two questions (support those iPads; the notice's words) are on my board as O1.
- **Recovery cuts 7 and 9.** Thank you; noted as corrected.
- **Rows 558 and 285.** Row 558 (the solid task band) is on main through #925; half of row 285 is too, and the lane has cut the other half again as `b746feb81f9a`.
- **Row 492.** Held back by its own lane: row 226 covers much of the same ground and goes first; 492 is then cut again with only what is left, or dropped.

## Answers for the polish walk: the owner's yes of Q347 and the nine half-fixed rows (begun 00:50 UTC on 2026-12-24)

Your note reached me at 00:42 UTC on 24 December, pasted into my chat by the owner. I read Q347 on `docs/commercial/owner-decisions.md` at `915c89bdc` and the eight-groups page on `claude/lane-polish-walk` at `dd806fbbd`. At 00:47 each lane named was sent its rows, told to read the page against its present patches and to list anything that now shows a person something different (several patches had words changed by an audit on 23 December), and each of the nine half-fixed rows was put to its lane as a yes or no. Answers are written here as they come; an empty cell means not answered yet.

| Row | Lane asked | Takes the rest? | Note |
|---|---|---|---|
| 451 | teacher first hour | YES, as a proposal first | The rest is in `ClassesAdmin.jsx` and a sign-in access file, which are the integrator's ground: the lane writes what it would change and waits for the integrator's word by file before building. |
| 446 | row 167 | YES | The rest is in `StudentsRoster.jsx`, which needs the integrator's word by file; #925 changed that file on main at 00:52 on the 24th, so the lane reads main first. |
| 344 | demo sample work | not answered | Asked at 00:47 and again at about 00:56. |
| 361 | worksheet | YES | Its patch 13; it waits for the owner's choice on how the two sheets print without graphs. |
| 360 | worksheet | YES | It takes the rest. |
| 456 | worksheet | IN PART | The sheet's own words: yes. The card order and the give-away in the question: NO, those are lesson content and no lane of mine owns them. |
| 506 | worksheet | its own fault, being mended | The lane found its own patches cause it, so it mends it without asking; it holds its patches from 4 onward until then. Patches 1, 2.R2 with 2B, and 3 are not touched by it. |
| 416 | polish student screens | YES | It takes the rest. |
| 508 | coordinator reports | YES | It has a draft; I told it to show the fault on main first, then the patch goes to an audit. |

Held row 391 (teacher first hour, `SIGN-IN-STORAGE-REFUSED` `be522d925339`). The finished audit is written down: branch `claude/lane-rostering-designs`, commit `885daa9d7965`, `docs/handoffs/lanes/audit-one.md` line 5, TAKE. The clean full run is NOT yet written down on the newest main: the lane was asked at about 00:56 on the 24th to write main, tree, counts and date at the top of its page; main has changed the sign-in files since, so it runs the suite again there first. One thing for the owner's page: the patch takes a tick box away, because the box would offer what the browser will not do. Not ready to mark.

Held row 384 (whole-bank checker, `ASVAB-1` `cd2942f8bb35`). The finished audit is written down: audit two's page, lines 54, 1392 and 1406 at `e2015dfbc` on its branch, TAKE. The clean full run of that patch alone is owed and the lane expects it at about 06:30 UTC on the 24th. Four additions in the patch go beyond the owner's page and are with him as a question. Not ready to mark.

Row 408 (older Safari): the two patches are `a0bbac88b485` (the cure alone) and `597c52a94c0c` (with the notice); on main `498674247c56` they give trees `2794564aedc8` and `efabb50eb4f6`, own tests 15 of 15. The audit is named (the student polish audit) and has not given a verdict. Owed: the full test run and the browser checks, which start after the lane's running list. They change `index.html` and `vite.config.js`, which need the integrator's word by file, and add 105 bytes to each Home's first load, which the owner's rule does not allow without his yes. There is no Safari in our containers: only a real iPad on iPadOS 15.4 to 16.3 can confirm the cure.

Row 37 (why TEKS & Mastery and Analytics disagree): no lane asked, as you say. The demo evidence lane holds a patch that names the weighting on the matrix (`44bcbaf63bb8`); it does not settle the disagreement.

Three more things for your list.

- Recovery: your note said I withdrew its cuts 7 and 9. I did not; cuts 7, 9 and 8B are kept. Where did that line come from?
- Row 189: the demo evidence lane holds part of it; ask before another lane starts on it.
- Rows 226 and 491 (both in the yes) change the same lines of the STAAR answer box and do not apply together. Both stand: 491's patch `3c7a8f2ddc20` first, 226's three cut again on top after the owner answers on each one's look. Row 521 does not apply without row 510's two patches, and 510 is not in the yes: I am asking the owner for it by number. Row 414 (the label beside its box) must merge before the student screens' nine, in its own pull request, or the ledger fails.

Main moved to `498674247c56` at 00:53 UTC (#964, #925, #926). Every lane is trying its patches there now; hashes and trees on my board change with that.

## Sixty-sixth gather, 18:13 UTC on 2026-12-25: the new lanes' rows since the sixty-fifth gather

### lane-polish-row-167-action-center-phone @ `037b79c71` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| New student view, an open question, a tablet held upright (820 by 1180) | "Classwork, Question 3 of 4" at the top is under the Previous button: it reads "Class". Seen on main `bbd2fce5a9fd`, in the picture above. Today's view draws it whole | yes | student, visitor | `assignmentWorkspaceView.jsx`, the class `mathmaster-collapsed-current-location`; that file and `App.css` are in pull request #1005, so nothing is cut until it lands | the plain test school |


### lane-walk-new-student-view @ `c704ed3a3` (4 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| New student view, laptop, a student with larger text | "Assignments" in the side menu is cut at the edge of the window and runs past the menu. [Picture](walk-new-student-view/12-side-menu-larger-text.jpg). **Fixed, patch 8** | yes | student | `studentNext.css`, `.sv-place` | Kai Price |
| Any question, a student with larger text | Sizes do not agree: the hint card and "Start question over" are very large, the task and the answer's label stay small. **Left:** open pull request #1005 changes how larger text is sized | yes | student | | Kai Price, Solving for a Variable |
| Question tools, More | It opens to one button, "Start question over", laid over the other tools | no | student | | Classwork 3 |


### lane-walk-coordinator-admin @ `aa0c37682` (18 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| 1. Grading, Readiness, All classes, "Establishing baseline" | One sentence printed 51 times, once per student, in a narrow column; the page is 6,518 pixels long. [Picture](walk-coordinator-admin/01-readiness-before-after.jpg). **Fixed in `READINESS-BASELINE-SAID-ONCE`** | yes | teacher, administrator, visitor | `src/components/analytics/TeacherAnalyticsDashboard.jsx:95` | demo school, 51 students |
| 2. Grading, Mastery, Student Matrix (row 587) | "Insufficient", "Band 3" and "0%" for students with no work in the course. [Picture](walk-coordinator-admin/05-mastery-before-after.jpg). **Fixed in `MASTERY-BAND-NEEDS-WORK`** | yes | teacher, administrator, visitor | `src/TexasStandardsDashboard.jsx:451` | demo school |
| 3. Case review, every table of numbers | Headings stand at the left of a wide column and the numbers at the right. [Picture](walk-coordinator-admin/02-case-dol-before-after.jpg). **Fixed in `CASE-REVIEW-READS-CLEAR`** | no | teacher, administrator, visitor | `src/components/teacher/caseReview/caseReview.css:69` | Morgan Garza |
| 4. Case review, Work-pattern signals, none recorded (row 658) | "(0) · Not conclusive", then six dense points. [Picture](walk-coordinator-admin/03-case-signals-before-after.jpg). **Fixed, the same patch** | no | teacher, visitor | `src/components/teacher/caseReview/CaseSignalsTab.jsx:31` | Morgan Garza |
| 5. Case review, Skills beside Summary (row 589) | A trend from two days of one lesson, where Summary says two weeks are needed. [Picture](walk-coordinator-admin/07-case-skills-before-after.jpg). **Fixed, the same patch** | yes | teacher, visitor | `src/platform/caseReview/skillAnalysis.js:80` | Morgan Garza |
| 6. Case review, Completion beside Summary (row 591) | The same 51 minutes are a "Direct platform record" on one tab and a "Legacy record with limitation" on the other. **Fixed, the same patch** | yes | teacher, visitor | `src/platform/caseReview/completionAnalysis.js:267` | Morgan Garza |
| 7. Case review, on a phone (row 662) | Fourteen tabs in five rows push the evidence to the lower half. [Picture](walk-coordinator-admin/04-case-phone-before-after.jpg). **Open: my fix was taken out, `main` wraps the tabs on purpose** | yes | teacher, visitor | `src/components/teacher/caseReview/caseReview.css:39` | Morgan Garza |
| 8. Case review, heading and paper; and DOL vs instruction (rows 656, 657) | "2026-11-26 to 2026-12-16"; a tab called by a name it does not have. **Fixed, the same patch** | no | teacher, visitor | `src/components/teacher/caseReview/StudentCaseReviewView.jsx:437`; `CaseDolTab.jsx:49` | Morgan Garza |
| 10. Administration, the dark heading | "ROOT ADMINISTRATOR" and the address are centered over a title that starts at the left | no | administrator, visitor | `src/app/teacher/administrationView.jsx:80` | the same. **Cut in `ADMINISTRATION-READS-LEFT`** |
| 12. Administration, Path content coverage | "the canonical Texas standards registry → the secure pathQuestionBank" | yes | administrator, visitor | `src/components/teacher/PathCoverageAudit.jsx:445` | the same. **Cut in the same patch** |
| 13. Families, Contact (row 158, held in part by another lane) | "records stay connected by canonical student ID" | no | teacher, administrator, visitor | not looked up | demo school |
| 14. Plan, Library (near row 25, another lane's) | Each lesson says "onTime", a program word | yes | teacher, administrator, visitor | not looked up | demo school |
| 15. Case review, Supports, a student with no support | "No support profile is recorded in MathMaster for this period." twice, one under the other. The file is in open pull request #1005, so it waits | no | teacher, visitor | `src/components/teacher/caseReview/CaseSupportTab.jsx` | Morgan Garza |
| 17. Grading, Readiness, the cards | "n=0 evidence-qualified" (row 154, held in part by another lane) | yes | teacher, administrator, visitor | `src/components/analytics/DistrictAnalyticsView.jsx` | demo school |
| 18. New teacher view, Grading, Mastery | None of the six view buttons looks chosen, so nothing says which report is open. [Picture](walk-coordinator-admin/09-mastery-chosen-before-after.jpg). **Left to the first-hour lane's `shared-button-look`** | yes | teacher, administrator, visitor | `src/components/teacher/next/teacherNext.css:439` | demo school |


### lane-chromebook-heights-new-views @ `fa1c5e932` (7 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **1.** New student view, any question with tools, 600 to 768 tall: Shift+Tab back up the question ([picture, before and after](chromebook-heights-new-views/shots/01-button-under-the-task-card-600.jpg)) | The button the keyboard is on (here "Check boundary") is hidden under the pinned task card. **Fixed in this cut** | no | student | `src/components/student/next/studentNext.css:23` | Systems lesson, Classwork Q2, student 910002 |
| **2.** A question, Calculator, 600 and 560 tall, both student views ([picture](chromebook-heights-new-views/shots/02-calculator-560.jpg)) | Its top is under the name bar; at 560 the row with 0 and = is cut in half. At any height it could be dragged under the bar, out of reach of the mouse. **Fixed in this cut** | yes | student | `src/components/CalculatorPanel.jsx:588` | Classwork Q1, student 910002 |
| **3.** New student view with "Larger text", every screen (row N35 of the walk) | "Assignments" runs off both sides of the rail and loses its first letter. Left to `8-SIDE-MENU-AT-LARGER-TEXT`, the same repair | yes | student | `studentNext.css:147` | student 910005 |
| **5.** Plan, Assignments, More actions, Print / Answer Key, 600 and 560 tall, both teacher views ([picture](chromebook-heights-new-views/shots/05-print-window-560.jpg)) | Cancel and Export are off the bottom. At 560 nothing can bring them into sight. **Fixed in this cut** | yes | teacher | `src/components/teacher/TeacherAssignmentPdfDialog.jsx:53` | Systems lesson 2 |
| STAAR view, a question just opened, 768 to 633 tall | The "Language tools" row is half under the task card until the page is scrolled. Not fixed: the STAAR view is not one of the new views | no | student | not looked for | STAAR lesson, Practice Q4 |
| New student view, all six supports, a question | The tool row wraps to three lines and takes the room. Not ours: gone with pull request #1005 applied (measured) | yes | student | | student 910005 |


### lane-keyboard-names-new-views @ `36da2336c` (17 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| K1. New teacher view: "Live room" on Home, a class chosen on Attendance, Class page or Points & passes, "Failure notices" on Contact | By keyboard, the ring vanishes and nothing says where you are. **Patch 1** | no | teacher | the whole view | test school |
| K2. Class, Attendance: any mark (row N88, F60) | The ring vanishes after every mark. [Before](keyboard-names-new-views/attendance-mark-before.jpg), [after](keyboard-names-new-views/attendance-mark-after.jpg). **Patch 1** | no | teacher | src/components/teacher/next/ClassAttendance.jsx | test school |
| K3. Grading, To review: "Close review"; Class, Conduct: "Undo" | The ring vanishes with the row. [Before](keyboard-names-new-views/review-closed-before.jpg), [after](keyboard-names-new-views/review-closed-after.jpg). **Patch 1** | no | teacher | ToReview.jsx, DisciplineTracker.jsx | test school, open reviews on |
| K4. New student view: the first Tab (row N30), and "Continue" (row N81) | Six places come before "Skip to main content"; an assignment whose question takes no typing opens with the keyboard nowhere. [Before](keyboard-names-new-views/student-first-tab-before.jpg), [after](keyboard-names-new-views/student-first-tab-after.jpg). **Patch 1** | no | student | src/app/student/next/StudentFrameChrome.js | test school |
| K5. TEAMS, Sync (F48) | Four each of "Send now", "Save sections", "TEAMS section(s)", "Details and TEAMS sections", no class named. **Patch 2** | no | teacher | TeamsSyncClassCard.jsx | test school |
| K6. Plan, Pacing | 49 each of "Open now", "Recommend", "Make priority", "Hide", no skill named. **Patch 2** | no | teacher | PacingControls.jsx | test school |
| K8. Home's lesson controls (F42); To review | "Close", "Open now", "Details", "+1 attempt" name no lesson; "Open work" and "Close review" name no student. **Patch 2** | no | teacher | ClassLessonControls.jsx, ToReview.jsx | test school |
| K9. Class page, "View Grades"; an assignment's details, "Work" | The same name for every student. **Patch 2** | no | teacher | src/ClassesWorkspace.jsx, AssignmentHub.jsx | test school |
| K11. Live room, Attendance | "Present", "Late", "Absent" eight times, tied to no student. **Patch 2** | no | teacher | LiveAttendancePanel.jsx | test school |
| K12. Find (Ctrl K) | A screen reader hears nothing: not the results, not the one the arrows are on, not "Nothing matches". **Patch 3** | no | teacher | TeacherQuickSearch.jsx | test school |
| K13. The browser tab, any screen of the new teacher view | "Grade Transfer" for all six TEAMS tabs, "Discipline" for Conduct, "Access" for Accounts. **Patch 4** | yes | teacher, visitor | src/components/common/pageChrome.jsx | test school |
| K14. Class, Conduct: a violation pressed (F59) | Recorded in silence. **Not mine:** the accessibility lane's DISCIPLINE-PRESS-SAID is audited and not on main | no | teacher | DisciplineTracker.jsx | test school |
| K15. Students, 28 buttons named only "Open" | No student named. **Left:** #1003 holds the file | no | teacher | StudentsRoster.jsx | test school |
| K16. A student's page, "Work" beside each assignment | No assignment named. **Left:** main's teacherSignalsJourneys.mjs asks for exactly "Work", and a check is not edited to pass | no | teacher | StudentAssignmentsList.jsx:83 | test school |
| K17. Student, Grades, three buttons "See results" | The button does not say which assignment, though its card does. **Left:** #1005 holds the file | no | student | StudentGradeCenter.jsx | test school |


### lane-empty-loading-error-states @ `a01ff3018` (33 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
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
| 13. Class, Conduct (`09`) | "0 violations · 0 sent to the form", "0 repeat offenders", under its own error. **Fixed**, first | yes | teacher | DisciplineTracker.jsx | Algebra II, Period 3 |
| 14. Grading, Tests; Families, Contact | "No secure exam sessions yet." and "No contacts recorded yet." of lists that were not read. **Fixed**, first | yes | teacher | ProctorLiveMonitor.jsx, ParentContactCenter.jsx | the same |
| 17. Student, Rewards, not read (`13`) | "0 available", "100 more to go", and "Temporarily unavailable" while it is only slow. **Fixed** in the second patch | yes | student | StudentRewardsCenter.jsx | Oakley Garza |
| 18. Student, Tests, not read (`14`) | "Nothing here yet." twice, under an error line that can be a programmer's. **Fixed**, second | yes | student | StudentSecureExamDashboard.jsx | the same |
| 19. Student in no class (`15`, `16`) | "No assignments have been given to your class yet", "Period Unassigned", Class Points "Temporarily unavailable… check back soon" for good. **Fixed**, second | yes | student | StudentDashboardView.jsx, StudentIdentityBar.jsx | the same |
| 20. Sign-in, the account slow or failed (`18`) | "Loading your MathMaster workspace…" for ever. Failed: only "Return to sign in", which signs out a student who then has no connection to sign in with. **Fixed**, second | yes | student, teacher | app/shell/SessionGate.jsx | the same |
| 21. Students, a teacher with classes and no student (`17`) | "No students match that search." Nobody searched. Not fixed: `StudentsRoster.jsx` is #1003's until it lands | yes | teacher | StudentsRoster.jsx | an emptied school |
| 22. Students, the grades refused or on their way | "Establishing Baseline" beside every student. Not fixed, for the same reason | yes | teacher | StudentsRoster.jsx | Algebra II, Period 3 |
| 23. Student, My Path, no connection | "0 of 48 skills mastered" under "Can't reach MathMaster right now". Not touched: #1003 and #1006 hold those files | yes | student | MyMathPathApp.jsx | Oakley Garza |
| 25. Attendance, support notes, Contact, a save refused (`20`, `22`) | "Missing or insufficient permissions." The same could show on some 30 other teacher screens. **Fixed**, fourth, with a test that lists the eight files that still print an error's own text and why | yes | teacher | attendanceExtensionControls.js, ParentContactCenter.jsx and others | every write refused |
| 26. Weekly Path, Pacing, a save refused (`21`) | "The change is showing locally but did not reach the server", and the new value stays on screen as if saved. **Fixed**, fourth | yes | teacher | pathPacingControls.js | the same |
| 27. Contact, Save contact with no answer yet (`23`) | Nothing says it is being saved, and nothing stops a second press, which writes a second contact (read in the code, not pressed). **Fixed**, fourth | yes | teacher | ParentContactCenter.jsx | writes held |
| 28. Any teacher screen with no internet connection (`23`) | "Saving…" for as long as it lasts, or nothing; no word that the connection is gone. **Fixed**, fourth, new view only | yes | teacher | next/TeacherTopBar.jsx | the browser set offline |
| 29. Home in class, the statuses only slow (`24`; refused, `25`) | "0 working, 8 not started" of students at work. **Fixed**, fourth | yes | teacher | next/NewTeacherHome.jsx | the class in session, reads held |
| 30. Student, no connection, work not sent yet | "Offline, your work is saved on this device and will send when you reconnect" (as `main` says it). True; not changed | no | student | saveStatusModel.js | read in the code, not walked |
| 31. Plan, Library, a school with no assignments (`26`) | "No assignments match this filter." No filter is on. The Gradebook's chooser asks for an assignment when there is none. **Fixed**, fifth | yes | teacher | AssignmentLibraryBase.jsx 371, GradebookAssignmentBar.jsx 121, 152 | the test school with its assignments taken out |
| 33. Library, Assignments, Gradebook, signed in with no connection and nothing kept (`27`) | "No assignments yet" of assignments nobody read (audit one's finding, in this lane's own new words). **Fixed**, last | yes | teacher | AssignmentLibraryBase.jsx, assignmentsTabView.jsx, GradebookAssignmentBar.jsx | the assignments' read answered by an empty cache |
| 32. Home, the class list refused at sign-in | "No classes yet… Only an administrator can create one." of a teacher who has four. It does add "If you should have a class, reload this page." Not touched: that screen is the first-hour lane's | yes | teacher | next/NewTeacherHome.jsx | the classes read refused |

## Sixty-fifth gather, 16:13 UTC on 2026-12-25: the new lanes' first rows since the sixty-fourth gather

### lane-walk-new-student-view @ `043729e5e` (17 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| New student view, Assignments, phone, any started work or a Test | No due date: "In progress", or "Review · 0 of 1" for a Test due tonight. [Picture](walk-new-student-view/1-phone-row-due.jpg). **Fixed, patch 1** | yes | student | `studentNextWork.js`, `nextChipFor` | Theo Standin, Unit 4 Test |
| New student view, an assignment not started, laptop | The trail at the top ends "This result". [Picture](walk-new-student-view/2-crumb.jpg). **Fixed, patch 2** | no | student | `studentFramePlaces.js`, `studentFrameCrumbs` | Devon Hale, Everything in One Lesson |
| An assignment's page or Grades, a Test not taken yet | "Not counted — this assignment has no gradeable questions." [Picture](walk-new-student-view/3-test-grade.jpg). **Held:** the student screens lane's ROW-266, audited | yes | student | `studentGradeCenterModel.js`, `buildStudentGradeCenter` | Unit 4 Test |
| A Test, Review and submit, phone | "Go" with its arrow on the line below. [Picture](walk-new-student-view/4-review-go.jpg). **Fixed, patch 4** | no | student | `SecureExamSubmitReview.jsx:50` | Unit 4 Test |
| Live Challenge, between rounds, after a wrong answer | "You placed 1st of 1", "+0 points this round", a big "1st". [Picture](walk-new-student-view/5-live-before.jpg). **Fixed, patch 5** | yes | student | `ChallengeStudentShell.jsx`, `StudentRoundResultsCard` | Devon Hale as Prime Ranger 18 |
| A drop-down question, or a worked example, phone | A full stop alone on a line; a line that starts with a colon. [Picture](walk-new-student-view/6-marks.jpg). **Fixed, patch 6** | no | student, teacher | `MathText.jsx` | Everything in One Lesson, Classwork 2 and 6 |
| New student view on main, any page, phone, while a Warm-Up is open | The notice "Warm-Up is active" slides under the name bar: its title and its × cannot be reached. [Picture](walk-new-student-view/7-notice-under-the-bar.jpg), main left, preview right. **Left:** the unlanded groups take that bar away. The notice still covers the first card there | yes | student | | Devon Hale |
| New student view on main, any question, phone | Submit and the tools are below the screen, under the bar of places, until the page is scrolled. [Picture](walk-new-student-view/8-submit-under-the-places.jpg), main left, preview right. **Left:** the unlanded question frame cures it. The switch must not go on before it lands | yes | student | | Devon Hale, Warm-Up |
| Any question, Scratchpad, phone and laptop | The card reads "Responses: Slope=, y-intercept="; on a phone it sticks out past the paper. [Picture](walk-new-student-view/11-scratchpad.jpg). Polish walk row 247. **Fixed, patch 7** | yes | student | `ScratchpadOverlay.jsx` | Classwork 3 |
| New student view on main, the results page after the last question | It opens a little way down, so on a phone the assignment's name is hidden under the bars. **Left:** right in the preview, on a phone | no | student | | One-Step Equations, Quiz: Slope |
| A Quiz whose grade the teacher holds, before the first answer | "Grade so far: Awaiting teacher release", with nothing done yet | no | student | | Yael Castillo, Quiz: Slope |
| Its results page | "Held by your teacher", then two sentences that say it again | no | student | `StudentNextAssignment.jsx:227` | Quiz: Slope |
| Any answer box's keypad, phone | Digits run 7 8 9 4 5 6 / 1 2 3 0; in a Test, 7 8 9 4 / 5 6 1 2. [Picture](walk-new-student-view/9-keypad-order.jpg). Already row 261 of the polish walk, held by nobody. **Waits:** `MathInput.jsx` is in open pull requests #1005 and #970 | yes | student | `MathInput.jsx:47` | any |
| End of a section, phone | "Shortcut: press Enter again to continue." on a screen with no keyboard. **Waits:** the polish fixes lane's `ONE-NEXT-BUTTON` changes the same lines | no | student | `answerEntryUx.js:227` | Warm-Up |
| Live Challenge, worked solution after a round | Mathematics typed, not set: "x+2 and x-2", "(2)(-2)=-4"; and an answer of three parts gives only the third, "Constant term -4." | yes | student, teacher | the question bank | A.7B |
| My Math Path, first page (NOT this lane's to fix while #1003 and #1006 are open) | All four weekly sessions say "Practice for this skill is being prepared", yet the page says "0 / 100" and "Finish 4 more sessions to earn at least 80." Below, "Pick any of these" stands over tiles that all say "Coming soon". [Picture](walk-new-student-view/10-path-coming-soon.jpg). The stand-ins hold no practice questions, so check it on real ones first | yes | student | | Devon Hale |


### lane-safari-firefox-new-views @ `5a72275d4` (6 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| New student view, Assignments, on a Mac or iPad in Safari (laptop and tablet layout) | Whatever is pressed on the page, a tab, the search box or another assignment, the LAST assignment in the list opens. Only the side menu, the blue bar and "Continue" work. Safari long ignored "position: relative" on a table row (WebKit bug 240961); which version cures it is not known here. Copied in Chromium at 1366 and 1024, not seen in Safari; the red area in the picture is the last row's button. `safari-firefox-new-views/pictures/safari-last-row-covers-the-page.png` | yes | student, visitor; the view's switch is off today | `studentNextScreens.css:87` to `:91`; `StudentNextAssignments.jsx:140`. Cured by SAFARI-ROW-PRESS | main's made-up school, student Oakley Garza |
| New teacher view on an iPhone: tap the class menu (every screen) or any search, date or number box | The page jumps in and stays zoomed, so the right side is off the screen until it is pinched back. Safari does this for text under 16px; the class menu is 14 and most boxes 13. The picture is Chromium zoomed by the same amount. `safari-firefox-new-views/pictures/iphone-zoomed-after-a-tap-imitated.png`. The new student view's own boxes are already 16 | yes | teacher, administrator, visitor | `teacherNext.css:87`, `teacherWorkspace.css:158` to `:166`. Cured by IPHONE-BOX-ZOOM | main's made-up school, Class, Conduct |
| Files and exports: contact history, Classroom check, TEKS and mastery exports, Live Challenge results, grade files, case review, printed worksheet; in Safari, most of all on an iPad | The file may not be saved, with no message, if the page lets its address go before Safari has read it. Read in the code, no picture: nothing shows | yes | teacher, administrator | `ParentContactCenter.jsx:135`, `ClassroomSyncReview.jsx:52`, `TexasStandardsDashboard.jsx:44`, `LiveChallengeTeacher.jsx:204` at once; `GradeTransferCenter.jsx:97`, `StudentCaseReviewView.jsx:84`, `assignmentWorksheetPdf.js:368` after one second. Cured by SAFARI-KEEPS-THE-DOWNLOAD | none needed |
| New teacher view, a phone held sideways (844x390), every browser | The side menu is cut off after Students. Plan and Setup cannot be reached, and nothing scrolls to them. `safari-firefox-new-views/pictures/phone-sideways-rail-cut-off.png` | yes | teacher, administrator, visitor | `teacherNext.css:45` to `:52`. Cured by TEACHER-RAIL-SCROLLS | main's made-up school |
| New teacher view, Class, Attendance: type a later day in the day box, or pick one on an iPhone, whose picker is documented to allow it | The class is shown for that day and a mark is saved under it: here a student is Absent on Friday 18 December, on the 16th. Typed, it happens in every browser. `safari-firefox-new-views/pictures/attendance-marked-for-a-day-to-come.png` | no | teacher | `src/components/teacher/next/ClassAttendance.jsx:187`. Cured by ATTENDANCE-NO-DAY-TO-COME. Conduct also opens a later day, but records only for today | main's made-up school, Algebra II, Period 3 |
| Dragging on a calculator, the readiness wheel or a graph outside a question, in Safari | The words around it may be selected in blue. Read in the code, not seen. Graphs inside a student's question are already guarded | no | student, teacher | `CoordinatePlane.jsx:1005`, `GraphingCalculatorPanel.jsx:1264`, `CalculatorPanel.jsx:605`, `ResponsiveMathCanvas.jsx:19`, `CCMRReadinessWheel.jsx:89`. Cured by SAFARI-DRAG-SELECTS-NO-WORDS | none needed |


### lane-chance-failures @ `0aa0e6583` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| none yet | | | | | |

## Sixty-fourth gather, 15:21 UTC on 2026-12-25: no new rows since the sixty-third gather

Every lane page was read again; none has a new polish row.

## Sixty-third gather, 12:18 UTC on 2026-12-25: no new rows since the sixty-second gather

Every lane page was read again; none has a new polish row.

## Sixty-second gather, 09:14 UTC on 2026-12-25: no new rows since the sixty-first gather

Every lane page was read again; none has a new polish row.

## Sixty-first gather, 07:12 UTC on 2026-12-25: no new rows since the sixtieth gather

Every lane page was read again; none has a new polish row.

## Sixtieth gather, 03:07 UTC on 2026-12-25: no new rows since the fifty-ninth gather

Every lane page was read again; none has a new polish row.

## Fifty-ninth gather, 01:04 UTC on 2026-12-25: no new rows since the fifty-eighth gather

Every lane page was read again; none has a new polish row.

## Fifty-eighth gather, 21:02 UTC on 2026-12-24: no new rows since the fifty-seventh gather

Every lane page was read again; none has a new polish row.

## Fifty-seventh gather, 20:01 UTC on 2026-12-24: no new rows since the fifty-sixth gather

Every lane page was read again; none has a new polish row.

## Fifty-sixth gather, 19:02 UTC on 2026-12-24: no new rows since the fifty-fifth gather

Every lane page was read again; none has a new polish row.

## Fifty-fifth gather, 18:01 UTC on 2026-12-24: 11 rows since the fifty-fourth gather

### lane-review-student-chromebook-day @ `5e3254532` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Once the late Test answers switch is on: the teacher's list the list of late answers, and the Test's own row | Two places for late answers, and neither says which work it covers. The list holds ordinary work only, so the new view can say "No answer is waiting." while a Test row says "1 late answer, in Actions" | no (the switch is off for every district) | teacher | `src/components/teacher/LateAnswersPanel.jsx`; `src/components/teacher/TestCycleControls.jsx` (slice 2) | none: read in the code of main `df50a21a8c9c`, not seen in a browser |


### lane-review-teacher-first-hour @ `cc7b4775f` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P83. New view, Home, both widths, while a late answer waits for the teacher (S78, S79) | "GRADING. No review, question or retest waiting" and "Needs you: No integrity review, family follow-up or question from a student is waiting." The answer is listed only in Grading, "To review". The usual Home does show it | yes | teacher, visitor | `src/platform/teacher/nextView/homeModel.js:318` (the integrator's file) | made-up class of six on the emulators, main `df50a21a8c9c` |
| P80. Usual Home and new "To review", the list of late answers | The row gives three times but not the student's answer, or whether it is right. It says "Question 3"; the tiles below say "PRACTICE Q1". "Count them", for one answer, acts at once; "Do not count" asks first: "This cannot be undone here." | no | teacher | `src/components/teacher/LateAnswersPanel.jsx`, `functions/shared/lateArrivals.mjs` | made-up class of six on the emulators, main `df50a21a8c9c` |


### lane-review-accessibility @ `a9df5cf1d` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P77. Late answers, the class changed while a decision is being saved | The last class's late answers are drawn under the new class. Seen once, new view. Part 41. | yes | teacher | src/components/teacher/LateAnswersPanel.jsx | teacher test harness, made-up class |
| P76. Late answers, "Count them", then a slow second click | **Another student's answer is counted.** The list closes up and the next "Count them" is under the still mouse. No undo. Found by audit three; 4 of 4 on main, new view. Part 41. | yes, wrong marking | teacher | src/components/teacher/LateAnswersPanel.jsx | teacher test harness, made-up class |
| P61 (**fixed on main by #991**, part 41). Classic Home, and Grading, To review: the list of late answers, "Do not count" | **A double press makes the final decision.** The first press swaps in "This cannot be undone here. / Yes, do not count / Cancel" and the keyboard is already on "Yes, do not count". Enter twice, or held down: the answers are discarded, both views, 1366 and 390. A double click does the same where the new button comes up under the pointer, which depends on the length of the row's words and on the part of the button pressed (corrected 07:42 UTC; audit three saw it in both views). WCAG 3.3.4. New with #958. | yes | teacher | src/components/teacher/LateAnswersPanel.jsx:97 | teacher test harness, made-up class; the decision itself was a stand-in |


### lane-recovery-turn-in-build @ `e80f69dfd` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Student, a Recovery handed in as a whole, a question with more than one part, after the last part | "Review all parts, then submit" just above a button that says "Save answer". Pressing the Recovery's own Submit there, then "Submit anyway", hands it in without the answer on the screen. On main `8397800f19fe` alone (`recovery-turn-in-build/pictures/submit-or-save/question-2-saved-1366-main-alone.jpg`) | yes | student | `src/MultiAnswerGrader.jsx`:404 and `src/components/question/RichQuestionRuntime.jsx`:324, `reviewHeading` | demo-school test page, a made-up student, rig `ea9fbd901` |


### lane-checker-findings-build @ `b1cd6f2b4` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher, "View as Student" on a phone (seen in the harness at 390 by 844, classic and new view, light and dark: Assignments, a lesson's menu, "View as Student", any question) | The blue "Teacher review" button lies over Submit, all of it (five points across it, all under the other button), so a tap on Submit opens the teacher panel instead. At 820 and 1366 wide it is clear | yes | teacher | `src/components/teacher/TeacherQuestionReviewPanel.jsx:844`; held by polish fixes, `20-TEACHER-REVIEW-CLEARS-SUBMIT` (Q441); the same on main alone, so from no patch of this lane | the harness's made-up teacher and lesson |


### lane-demo-evidence-screens @ `083242c6d` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A student → Assignments, against Case review, closed lessons | "In progress · 25/29" and "Not started" for lessons marked Closed. Case review calls them "Closed incomplete" and "Missing", and that lesson's grade "70% so far" | no | teacher, visitor | `src/components/teacher/StudentAssignmentsList.jsx:25` | demo school's files on `main` `df50a21a8c9c` |


### lane-polish-student-screens @ `35244767c` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| View as Student on a phone (390 wide), any question | The teacher's floating "Teacher review" button lies over nearly all of Submit: about 6px at its left edge is left to press. The owner's Q441 covers it, so it is not this lane's | yes | teacher | `src/components/teacher/TeacherQuestionReviewPanel.jsx:844` | teacher harness |
| An equation question whose lesson gives no formula | A small empty grey box above "y =", where the formula would be | yes | student, teacher | `src/LiteralGrader.jsx:48`, on main | teacher harness |

## Fifty-fourth gather, 17:01 UTC on 2026-12-24: no new row since the fifty-third gather

Every lane page was read again; none has a new polish row.

## Fifty-third gather, 16:01 UTC on 2026-12-24: 2 rows since the fifty-second gather

### lane-review-accessibility @ `31c1f6cc0` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P75. Attendance marks by keyboard, on the firm base (set A), not on main | **Seen, 15:34 UTC.** One press of Enter held for 3 seconds on "Late" records the mark 5 or 6 times when a save takes half a second, and up to 59 times when it is quick. On main it is recorded once. The live room in both views, and classic Attendance History. Part 41. | yes | teacher | src/components/teacher/LiveAttendancePanel.jsx, AttendanceHistoryPanel.jsx | teacher test harness, made-up class |
| P74. Late answers, after any decision (new with #991) | The page jumps up to the message above the list, by mouse too: on the new view 756 px at 1366 and 1,527 at 390 for row 11 of 12. The next student's row is out of sight. | yes | teacher, administrator |  |  |
| P61 (**fixed on main by #991**, part 41). Classic Home, and Grading, To review: "the list of late answers", "Do not count" | **A double press makes the final decision.** The first press swaps in "This cannot be undone here. / Yes, do not count / Cancel" and the keyboard is already on "Yes, do not count". Enter twice, or held down: the answers are discarded, both views, 1366 and 390. A double click does the same where the new button comes up under the pointer, which depends on the length of the row's words and on the part of the button pressed (corrected 07:42 UTC; audit three saw it in both views). WCAG 3.3.4. New with #958. | yes | teacher | src/components/teacher/LateAnswersPanel.jsx:97 | teacher test harness, made-up class; the decision itself was a stand-in |

## Fifty-second gather, 15:04 UTC on 2026-12-24: 1 row since the fifty-first gather

### lane-recovery-turn-in-build @ `06d4503f6` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Student, a secure Test, a question with more than one part answered in a tool, after the last part | "Review all parts, then submit" above a button that says "Save answer". Nothing is lost: by the code the Test saves as the student types, before every move and before its own Submit. From before #954. Read in the code, not watched | no | student | heading `src/MultiAnswerGrader.jsx`:404, button `src/components/question/RichQuestionRuntime.jsx`:705 | none |

## Fifty-first gather, 14:46 UTC on 2026-12-24: 1 row since the fiftieth gather

### lane-recovery-turn-in-build @ `6c226429c` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Student, a Recovery handed in as a whole, a question with more than one part, after the last part | "Review all parts, then submit" just above a button that says "Save answer". Pressing the Recovery's own Submit there, then "Submit anyway", turns it in without the answer on the screen. On main `8397800f19fe` alone (`recovery-turn-in-build/pictures/submit-or-save/question-2-saved-1366-main-alone.jpg`) | yes | student | `src/MultiAnswerGrader.jsx`:404 and `src/components/question/RichQuestionRuntime.jsx`:324, `reviewHeading` | demo-school test page, a made-up student, rig `ea9fbd901` |

## Fiftieth gather, 14:06 UTC on 2026-12-24: 1 row since the forty-ninth gather

### lane-recovery-turn-in-build @ `ceed1b349` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Student, a Recovery on a phone (390 x 844), just after saving an answer, not scrolled | "Answer saved… you can change it until you submit", but no Submit button: it is 434 px below the edge, and "Save answer" is out of sight too. On main `45f9341d7e24` alone (`recovery-turn-in-build/pictures/submit-or-save/side-by-side-one-saved-390.jpg`, left) | no | student | `src/components/student/SectionRecoveryRunner.jsx`, the last row of `AssessmentRunner` | demo-school test page, a made-up student, rig `ea9fbd901` |

## Forty-ninth gather, 13:12 UTC on 2026-12-24: 2 rows since the forty-eighth gather

### lane-safari-firefox-walk @ `18412d310` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| New teacher view on a phone, 390x844: open a screen with Find (Ctrl K, "Readiness") rather than by its tab | The row of tabs stays at its start, so the tab you are on is out of sight to the right and no tab looks chosen. At ordinary text size. Chromium and Firefox 155, `45f9341d7e24`. Picture: `pictures/phone-no-tab-marked.png` | no | teacher, visitor | `src/components/teacher/next/TeacherTopBar.jsx:85`; nothing in that file scrolls the row | main's made-up school |
| New teacher view on a phone, 390x844, with the browser's text at 200%: Plan, Assignments and Library; Families, Failure notices; Setup, Schedule | The search boxes, the class list and the course-level lists run off the right edge and are cut there; the page does not scroll sideways to show the rest. Chromium and Firefox 155, `96734c77e0d3`. Picture: `pictures/phone-large-text-boxes-cut.png` | no | teacher | not looked up | main's made-up school |

## Forty-eighth gather, 11:57 UTC on 2026-12-24: 3 rows since the forty-seventh gather

### lane-review-student-chromebook-day @ `f0864dcc9` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| ~~The same closed Warm-Up, any student~~ | **Changed on main `45f9341d7e24` (#954), read in its style sheet, not yet seen in a browser:** a closed section's answer box is now grey with a dashed edge. Before: it looked open, bright blue border, cursor-ready | no | student | `src/index.css` | demo school, first seen on main `32a5b9bb` |

### lane-demo-evidence-screens @ `65f155800` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **Cured on `main` `45f9341d7e24` (954).** TEKS & Mastery (Grading → Mastery), Algebra II, against the Gradebook, one student | Uri Flores: "Meets", High confidence, 77% on A2.7D. The Gradebook has 26% on that lesson: 9 of 29 answered. The matrix never says that questions not answered are left out | yes | teacher, visitor | `src/masteryEngine.js`; the sentence would go in `src/TexasStandardsDashboard.jsx` | demo school's files on `main` `df50a21a8c9c` |

### lane-safari-firefox-walk @ `daf9c5f4c` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Classic teacher view on a phone, 390x844: Library, Assign to class, Save Dates on a lesson the app cannot open | Two messages fill the top of the screen and lie over the menu, so no other screen can be opened until they go, about 10 seconds, or are closed one by one. Both have a close button. Chromium and Firefox 155, `96734c77e0d3`. Picture: `pictures/phone-messages-over-menu.png` | no | teacher | the message stack, `src/ui/Toast.jsx`; the same stack as the first note | main's made-up school, Quadratics — Lesson 1 |

## Forty-seventh gather, 11:03 UTC on 2026-12-24: 1 row since the forty-sixth gather

### lane-safari-firefox-walk @ `f81cdfbf6` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| New student view, Assignments, open one, at 1024x768 | In the Sections table "Classwork" breaks in the middle of the word, "Classwo / rk", and "Warm-Up" takes two lines. Whole at 1366. Seen in Chromium and Firefox 155 on `96734c77e0d3`. Picture: `pictures/new-student-view-classwork-broken.png` | yes | student, visitor; not students today, the view is off | `src/components/student/next/studentNextScreens.css:80` lets a title break anywhere; read, not proved | Systems of Equations — Lesson 3, student Oakley Garza |

## Forty-sixth gather, 10:06 UTC on 2026-12-24: 3 rows since the forty-fifth gather

### lane-coordinator-reports-design @ `aa2e5fa24` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Students, a student with counted work, Learning Profile, on a phone (390 wide, both views); seen with row 508 in, on 24 December | In the Depth of Knowledge table "DOK" and its number stand on two lines | no | teacher | `StudentLearningProfileView.jsx`, `DokTable`; a one-line held patch is being tested | yes |

### lane-safari-firefox-walk @ `26364b966` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A lesson on a phone, 360 wide (and 390 wide in Firefox 155 here): a question whose task text takes four lines | The second row of Language Tools is cut through the middle: only the top half of "Read a part" shows at the edge of the task band. The band does scroll, but nothing says so. Seen in Chromium at 360 and in Firefox at 360 and 390. Picture: `pictures/phone-read-a-part-cut.png` | yes | student | the band's limit of a quarter of the screen, `src/components/student/MathToolMobileLayout.css:276`, still so on `df50a21a8c9c`; the screen itself was seen on `5f52032`, whose demo school has that lesson | demo school, 3×3 Systems: Planes & Elimination, Classwork Q1 |
| A lesson on a phone, 390 wide: a short task with a fraction in it | The bottom of the fraction touches the "Vocabulary" button under it. Seen in Chromium and Firefox 155, on `df50a21a8c9c`. Picture: `pictures/phone-fraction-touches-button.png` | no | student | not looked up | the lesson with "Write 6/8 in lowest terms", Classwork Q1 |

## Forty-fifth gather, 09:07 UTC on 2026-12-24: 3 rows since the forty-fourth gather

### lane-recovery-turn-in-build @ `599152807` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Home and a class page, when the teacher's connection drops for more than 75 seconds, or is slow just after opening | The last known answers age: students who are working turn into "not signed in" or "Disconnected", and nothing says the connection is gone. Seen in the assignment panel over the class page; for Home itself read in the code, not watched | yes | teacher, visitor | `src/app/teacher/useTeacherPresence.js` | nine made-up students on the emulators |

### lane-demo-evidence-screens @ `a97f009a3` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A student → Assignments, against Case review, closed lessons | "In progress · 25/29" and "Not started" for lessons marked Closed. Case review calls them "Closed incomplete" and "Missing", and its grade once closed "70% so far" | no | teacher, visitor | `src/components/teacher/StudentAssignmentsList.jsx:25` | demo school's files on `main` `df50a21a8c9c` |

### lane-secure-test-squeeze @ `10872062f` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Phone, a teacher previews a lesson and presses References, with the four sheet patches | The blue "Teacher review" button lies over the sheet's lower right corner; the formulas scroll clear of it | no | teacher | `src/components/teacher/TeacherQuestionReviewPanel.jsx:587` (its place on the screen) | harness lesson with made-up people |

## Forty-fourth gather, 08:20 UTC on 2026-12-24: no new rows since the forty-third gather

Every lane page was read again; none has a new polish row.

## Forty-third gather, 08:09 UTC on 2026-12-24: 91 rows since the forty-second gather

Rows on four lane pages repeat rows already gathered and are not copied again. The coordinator walk's 38 rows have pictures: docs/handoffs/lanes/coordinator-first-hour-walk/WALK.md on claude/lane-coordinator-first-hour-walk.

### lane-review-teacher-first-hour @ `306fbc05f` (10 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P83. New view, Home, both widths, while an answer that arrived after the cutoff waits for the teacher (S78, S79) | "GRADING. No review, question or retest waiting" and "Needs you: No integrity review, family follow-up or question from a student is waiting." The answer is listed only in Grading, "To review". The usual Home does show it | yes | teacher, visitor | `src/platform/teacher/nextView/homeModel.js:318` (the integrator's file) | made-up class of six on the emulators, main `df50a21a8c9c` |
| P82. Grade Export and TEAMS, "Files (CSV)", with that answer still waiting (S80) | "24 finalized grades · Final grades are ready to export." The window says "HELD BACK None". Eli's Practice stands at 0% and his right answer waits. Nothing says so, here or in Grades ("2 of 4 answered, 0% correct on those"). I did not download the files | yes | teacher | `src/components/teacher/GradeTransferCenter.jsx:1040` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P81. Student, the same answer, on Home and Grades | The question page says "Your answer arrived after the assignment closed. Your teacher will decide if it counts." Home says "✓ All work saved". Grades says "Not counted — this closed with no recorded work, so it is practice only now.", "PRACTICE Not attempted", "0 pending". Eli, who had an earlier wrong try, reads "0% GRADED", "0 pending" | yes | student | `src/platform/student/studentGradeCenterModel.js:142` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P80. Usual Home and new "To review", the list of late answers | The row gives three times but not the student's answer, or whether it is right. It says "Question 3"; the tiles below say "PRACTICE Q1". "Count them", for one answer, acts at once; "Do not count" asks first: "This cannot be undone here." | no | teacher | `src/components/teacher/LateAnswersPanel.jsx`, `functions/shared/lateArrivals.mjs` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P79. Review, a DOL question MathMaster cannot mark (#945; S81), both widths | "Question 5 (DOL Q2) cannot be in a DOL: MathMaster cannot check its answer, so the score would come from the student's device. Use a Question Family, write one question with its answer, or move this question to Classwork or Practice." Review has no control for any of the three, only "Repair with AI". A replacement marked Classwork is refused with the same sentence. "Question Family" is not explained. **What works:** copy the request to an AI, paste its corrected question: "MathMaster rechecked the assignment.", "Ready to create." | yes | teacher | `functions/shared/serverGrading/serverMarkedSections.mjs:65`, `src/components/teacher/LessonPreflightModal.jsx:2512` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P78. Assignments, the lesson creator | For the DOL and the Quiz it offers "Adaptive within the standard". The request it writes for the AI does not say that a DOL or Quiz question MathMaster cannot mark will be refused (the text of the request is READ, not copied from the screen) | no | teacher | `src/components/teacher/assignmentCreatorPlan.js`, `src/platform/contract/authoringContract.js` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P77. Review with something to fix, then "Back to Creator" | The lesson is gone and must be brought in again. The page below says "An assignment with questions that still need fixing is kept here." and "No incomplete assignments are waiting for repair." | yes | teacher | `src/AssignmentIntake.jsx:189`, `:202` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P76. Live Challenge, Pace Race, teacher's screen | The setup says "unlimited solving time"; the round says "The round ends when time runs out or everyone has answered." The student's lobby says "ANSWER FAST" | yes | teacher, student, visitor | `src/platform/liveChallenge/challengeShellModel.js:386` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P75. Live Challenge, after the game | "HARDEST FOR THIS CLASS: texas:A.6B — 0% correct", and "texas:" again in the table of standards | yes | teacher, visitor | `src/components/liveChallenge/LiveChallengeTeacher.jsx` | made-up class of six on the emulators, main `df50a21a8c9c` |
| P74. Live Challenge, "Convert … to COMPLETE standard form", field "Standard-form equation" | 2x^2-8x+12 gets "0% credit", "Not correct". The worked solution ends "y equals 2x squared minus 8x plus 12". Nothing says the "y =" was missing. That this is the reason is my reading, not checked | no | student | Algebra I bank, A.6B; not traced | made-up class of six on the emulators, main `df50a21a8c9c` |


### lane-review-accessibility @ `22e1b3cfd` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P61. Classic Home, and Grading, To review: the list of late answers, "Do not count" | **A double press makes the final decision.** The first press swaps in "This cannot be undone here. / Yes, do not count / Cancel" and the keyboard is already on "Yes, do not count". Enter twice, or held down: the answers are discarded, both views, 1366 and 390. A double click does the same where the new button comes up under the pointer, which depends on the length of the row's words and on the part of the button pressed (corrected 07:42 UTC; audit three saw it in both views). WCAG 3.3.4. New with #958. | yes | teacher | src/components/teacher/LateAnswersPanel.jsx:97 | teacher test harness, made-up class; the decision itself was a stand-in |


### lane-build-balance @ `c173cd95e` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Classic teacher view, Math Tools Lab, out of full screen, The Balance (switch on), a short wide window, 1366 by 490 (audit one) | "Place on the left pan" is written on five lines in a narrow button | no | teacher | `src/tools/balanceScale/balanceScale.css`, not landed | the Lab's own sample |


### lane-demo-evidence-screens @ `28f92663a` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A student → Assignments, against Case review, closed lessons | "In progress · 25/29" and "Not started" for lessons marked Closed. Case review calls them "Closed incomplete" and "Missing", and the Closed grade "70% so far" | no | teacher, visitor | `src/components/teacher/StudentAssignmentsList.jsx:25` | demo school's files on `main` `df50a21a8c9c` |
| Home (new view), with late answers waiting | The Grading card says "No review, question or retest waiting", and Needs you does not name them. The Action Center in today's view has no row for them. The Home half is already cut by the blank submit lane, `HOME-SAYS-LATE-ANSWERS-WAIT` | no | teacher, visitor | `src/platform/teacher/nextView/homeModel.js:318` | the same, with three late answers put in by hand |
| Case review → Completion and Timeline, a student with more than 500 submission receipts in a group of 30 assignments | The count of late answers "not counted" can stop short. The server says it stopped; no screen does | no | teacher | `functions/gradingFunctions.js:1946`; `src/platform/caseReview/studentCaseReview.js:462` does not read `truncated.receipts` | none: read in the code; the limit itself reached on the emulator |


### lane-ll-audit-demo-school @ `afdd8e08e` (36 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Plan → Assignments → ⋮ → Print / Answer Key → Student Worksheet | Four questions cannot be answered on paper. "Spin it, and switch planes off and on", "Look at the model again", "Turn this model", "The model shows the system": no model is printed, and no answer choices. **Real product too, for any question whose choices sit in its answer fields** | yes | teacher, student, visitor | `src/platform/resources/assignmentWorksheetPdfModel.js` lines 24 to 26 read `choices`, `options` and `answerChoices` only | Three Equations, Three Unknowns; Kai Adler |
| The same printed worksheet | The headings "Practice" and "Exit ticket (DOL)" stand alone at the foot of pages 3 and 6, and the next page says "continued". Half of page 1 is empty. The file is pictures: no word in it can be searched or read aloud | yes | teacher, visitor | `src/platform/resources/assignmentWorksheetPdf.js` lines 245 to 263 | the same |
| Mastery → Demand & Complexity, then Item Analysis | "DOK 1, 2, 3: Never asked of this class. That is an assignment-design finding." The other tab lists DOK 1, 2 and 3 beside the questions they answered (cause: decision 69 (B)) | yes | teacher, visitor | `src/components/teacher/CognitiveDemandView.jsx` line 53; `src/platform/teacher/cognitiveDemand.js` line 145 | Algebra II, Period 3 |
| Mastery → Student Matrix, against Students, Learning Profile, Readiness | "Masters · High · 5" and "Record 100% · Mastered", for students whom every other screen calls "Establishing Baseline", "No evidence yet", "0 of 12" | yes | teacher, visitor | decision 69 (B) for the other screens | Algebra II, Period 3 |
| Mastery → Student Matrix, a cell | "100% Insufficient Record 100% · Secure"; "— Record 100% · Not Enough Evidence". Two verdicts in one cell, and nothing near it says which to believe | yes | teacher, visitor | not found | Algebra II, Period 3 |
| Mastery, as it opens with All classes | Algebra II students are given an "Algebra I estimate": "Meets" | no | teacher, visitor | not found | Kai Adler, Quinn Adler |
| Mastery → CCMR Readiness, against Tests | "30 students have met no exam-style question", while Tests shows SAT, ACT and TSIA2 practice tests handed in, and an "SAT-Style Practice" lesson is graded | yes | teacher, visitor | `src/platform/teacher/ccmrReadiness.js` line 206 | Kai Price and others |
| Mastery → Goals | "0 reached their goal, 1 moved up" above a first row that says "Reached". The count goes by each student's newest goal and does not say so | yes | teacher, visitor | not found | Wren Quade |
| Plan → Assignments → ⋮ → Review / Edit Setup, against Print and View as Student | The review says "Every student would receive identical questions. Nothing in this assignment adapts", and each row says "SAME FOR ALL" beside "personalized". Print says "This assignment contains personalized or adaptive sections. Select a student". The student's view says "WARM-UP · PERSONALIZED VERSIONS" | yes | teacher, visitor | `src/platform/assignments/adaptivePreview.js` line 109; `TeacherAssignmentPdfDialog.jsx` line 111; `assignmentWorkspaceView.jsx` line 1042 | Three Equations, Three Unknowns |
| The same review, Details | "AI-prepared Classroom and notes package. MathMaster carries the AI-written topic", on every lesson, whoever wrote it, with nothing written there but its title | yes | teacher, visitor | `src/components/teacher/LessonPreflightModal.jsx` line 1391 | both lessons opened |
| Plan → Library → Assign to class → Save Dates, the review | "No visual questions. This assignment has flattened them into prose — ask the AI to rebuild those questions", though three of its four questions are solved on a drawn balance. Beside it: Classwork 0 questions, "RICH TOOLS 100%" | yes | teacher, visitor | `src/components/teacher/RepresentationAudit.jsx` line 78 | Two-Step Equations — Practice |
| The review, whole screen | A very long page of terms never explained: Band 2, weighted opportunities, NEEDS BALANCE, representation, page-fit, server-resolved. "Create & Assign" is at the end | no | teacher, visitor | `LessonPreflightModal.jsx` | any lesson |
| Gradebook → a student's name | "No TEAMS average: the student's record is not in this class", for a student who is in it | yes | teacher, visitor | `src/platform/teacher/nextView/studentPageModel.js` line 137 | Oakley Garza |
| The same window, Support & intervention history | Raw words: "liveAttendance · Present for 2026-12-16" | yes | teacher, visitor | not found | Oakley Garza |
| Case review, how to reach it | Opened here from a name in the Gradebook. The student's own page in Students, where a visitor would look, has no way to it, nor has the Class page. (Home's names and Find were not tried) | yes | teacher, visitor | none | any student |
| Case review → Summary, Active time | "Server-timed: 0 min on 0 assignments", then "Browser-counted (earlier method): 143 min, Legacy record with limitation". The Completion tab calls the same minutes a "Direct platform record" | yes | teacher, visitor | `src/components/teacher/caseReview/CaseSummaryTab.jsx` line 83 | Oakley Garza |
| Case review → Summary, Trends | "Completed on time: later half 50% (lower by 50 points)", beside "0 completed after the student's due date". The missing lesson is counted in one, not the other | yes | teacher, visitor | not found | Oakley Garza |
| Case review → Questions & attempts, Error patterns | "“Your number” marked not correct on 11 questions", "“Choose one” marked not correct": the label of an answer box shown as if it were a kind of mistake | yes | teacher, visitor | answer-field labels of the made-up lessons | Oakley Garza |
| Students → a student, top and Account tab | "Class membership is managed in Administration" and "Student Access". This teacher has no place with either name; the second is Setup → Accounts | yes | teacher, visitor | `src/components/teacher/StudentsRoster.jsx` lines 305 and 358 | any student |
| Students → support evidence report | "Text-to-speech: available in 0 of 6 eligible", with 1 use counted; "Extra time: provided in 0 assignments", while Home says the DOL is open longer for 1 student with extra time | yes | teacher, visitor | not found | Oakley Garza |
| Plan → Pacing | "2026-27 district calendar is active", with that calendar's module titles, in a made-up school. The question about the titles went to the lead by message | yes | teacher, visitor | `src/curriculum/calendars/algebra1-2026-2027.js` lines 71 to 76 | Period 1 |
| Plan → Pacing, against the lessons | "Today your classes are on Module 3", in December, though Period 1 did Powers and Exponents and Growth Patterns, Module 4's subject, in November | no | teacher, visitor | the same file | Period 1 |
| Plan → Library, Assignments, Gradebook details, Item Analysis | Code words: "onTime", "late", "ONTIME", "multiAnswer", "polynomialWorkshop", "guidedPractice", "gradeLevel · B3" | yes | teacher, visitor | not found | every lesson |
| TEAMS, the whole place | Never says what TEAMS is. Another district will think of Microsoft Teams, and its tab "Outlook", a forecast of grades, makes that worse. Two of three classes are "Not linked" | yes | teacher, visitor | none | all three classes |
| Families → Contact | "records stay connected by canonical student ID"; dates as "2026-12-14", while lessons say "Dec 17, 2026" | no | teacher, visitor | `src/components/teacher/ParentContactCenter.jsx` line 155 | Blake Ortiz, Val Jensen |
| Families → Failure notices | A red box: "Emails to families through TEAMS are turned off. Nothing can be sent yet." True, but it reads as broken | no | teacher, visitor | none | Period 1 |
| Readiness | "— n=0 evidence-qualified" three times, and "1 unique students" | yes | teacher, visitor | `src/components/analytics/DistrictAnalyticsView.jsx` line 8 | whole school |
| Gradebook, above the names | "RIGOR UNKNOWN: not enough delivery history", on a finished lesson | no | teacher, visitor | decision 69 (B), likely | Polynomial Division and Zeros |
| Grading → To review | "2 shown here when no class is in session and the room tiles are off": the two questions are counted, not listed | yes | teacher, visitor | not found | two students' questions |
| Students → a student → My Math Path | "Exponential and Logarithmic: 1 of 5 mastered" beside "0 of 4 sessions". The class had no such lesson; it comes from a practice test | no | teacher, visitor | not found | an Algebra II student |
| Setup → Accounts, Schedule, Google Classroom | "46 still to set a PIN", every class code "none yet", eight periods for a teacher of three classes, "ACTION NEEDED". In December the school looks half set up | yes | teacher, visitor | `src/demo` records | whole school |
| Class → Live Challenge → Create Lobby | "Start Challenge" stays grey until a student joins, so a visitor alone stops here. The screen says why, but not that the start page opens a student. "Closing at 70%" and "Round closing threshold" are not explained | no | teacher, visitor | none | Algebra I, Period 1 |
| Find (Ctrl K) | "print", "matrix", "school": "Nothing matches that". It finds people, classes and TEKS codes only, not screens | no | teacher, visitor | none | none |
| Finding a school | There is one school and only a class chooser. No school's name is on Home, and no view for a coordinator or an administrator | no | visitor | none | none |
| 390 px: Students, Readiness, Weekly Path, Mastery, Schedule | Tables are cut at the right edge ("Establishing Baseli", "Not enough evidenc"). They slide sideways, but nothing shows it | yes | teacher, visitor | Readiness table 540 px in a box of 366 | all |
| 390 px: Grading, TEAMS, Setup tabs | The last tabs are off the edge, some cut mid-word, so Mastery and Readiness are easy to miss | no | teacher, visitor | none | none |


### lane-foundation-gaps-design @ `ba36bd265` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Home, the "needs attention" list | The learning alerts (below level, reasoning, retention, earlier-grade gaps) can never be listed, because the list is only built on screens that do not load students' full records. Home's own text does say academic history is not checked there. | no | teacher, administrator | `src/app/teacher/useTeacherAnalytics.js:96`, `src/app/screenScopes.js:43-46` | none |
| Analytics, suggested groups | "Intensive support" can never have a student in it: it depends only on the number that is always 0. An empty group reads as "nobody needs this". | yes | teacher, administrator | `src/platform/teacher/instructionalGroups.js:96-104` | none |


### lane-coordinator-first-hour-walk @ `03601f37e` (38 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| 1. Sign-in → I'm a teacher → Use email and password instead (before sign-in; 1366, 390) | The teacher's password box has no "Show". The student's PIN box beside it has one | no | teacher, visitor | src/LoginScreen.jsx:321 | made-up teacher Pat Sample |
| 2. The same, a wrong password, Enter (before sign-in; 1366) | The message is good, but it pushes the form down: "Sign in" is now below the edge of a 768-pixel window (its top at 790). It was in view before. "Reset password", the thing now wanted, is below it | no | teacher, visitor | src/LoginScreen.jsx | Pat Sample |
| 3. Home, a class in session; then the foot of the page (new; 1366) | At the top, in red: "23 need you". At the foot, under the heading "Needs you": "No integrity review, family follow-up or question from a student is waiting. Students who are falling behind are not checked on Home" | yes | teacher, visitor | src/platform/teacher/nextView/homeModel.js:347 | Algebra II, Period 3 |
| 4. Home, the same class at the same minute, in the two views (both; 1366) | Classic: "4 of 26 present students working · 22 need a look". New: "3 working", "23 need you". The student who is stuck counts as working in one and as needing help in the other | yes | teacher, visitor | src/components/teacher/LiveClassMonitor.jsx:1169; src/platform/teacher/nextView/homeModel.js | Algebra II, Period 3 |
| 5. Home → Live Class → Walkthrough (Classic; 1366) | "3 of 25 present students working", and a few lines down "26 present students monitored". One press earlier, on Room, it was "4 of 26". Nobody left the room | yes | teacher, visitor | src/components/teacher/LiveClassMonitor.jsx:1169, 1358 | Algebra II, Period 3 |
| 6. Home → Live Class → a student's tile → Parent follow-up (Classic; 1366) | One press puts the student on the Parent Follow-Up list. Nothing is asked first and no way to take it back is shown. The card says it "Requires repeated teacher-confirmed productivity concerns", and under it stands the student with "0 confirmed days". The history says "Teacher reviewed / confirmed" | yes | teacher, visitor | src/components/teacher/StudentSupportDashboard.jsx:336; src/app/teacher/controls/attendanceExtensionControls.js:263 | Arden Fernhill |
| 7. Home, a class of 26 in session (Classic; 390) | The page is 14,873 pixels long, about 18 screens. Each student who has not started is a full red card with the same advice and six buttons. The new view's Home is 3,552 | yes | teacher, visitor | src/components/teacher/LiveClassMonitor.jsx | Algebra II, Period 3 |
| 8. Grades, All classes (Classic; 1366, 390) | The bar says "Showing grades across all classes". The next box says "Grades are one class at a time", and no grade is shown | yes | teacher, visitor | src/app/screenScopes.js:35; src/components/teacher/GradebookAssignmentBar.jsx:35 | whole school |
| 9. Grading → Gradebook, All classes (new; 1366, 390) | "The class you pick stays chosen across Home, Classes, Grades and Grade Export." The new view has no place called Classes, Grades or Grade Export | no | teacher, visitor | src/components/teacher/GradebookAssignmentBar.jsx:35 | whole school |
| 10. Gradebook: choose a lesson and open a student. Go to Students or to Export grades, then come back to the Gradebook (both; 1366) | The Gradebook is on another lesson and the student is closed. "Linear Functions — Review" had become "Nth Roots (M3 T3 L2)". Nothing says it changed | yes | teacher, visitor | src/app/teacher/TeacherWorkspace.jsx:1000 to 1013 (the lesson is cleared on every move) | Algebra II, Period 3, Oakley Garza |
| 11. Gradebook, a lesson, press a number that is 0 ("0 In progress") (both; 1366, 390) | The table keeps its headings and has no row and no word under them | yes | teacher, visitor | src/app/teacher/gradebookTabView.jsx | Algebra II, Period 3 |
| 12. Gradebook, a finished lesson, Check delivered rigor (both; 1366, 390) | Pressed, nothing changes: the same words and the same button, no message. This is a lesson with no delivery record. (Row 375 is the other case, where it answers and is wrong) | yes | teacher, visitor | src/app/teacher/gradebookTabView.jsx:195 to 208 | Algebra II, Period 3 |
| 13. Gradebook, a lesson, Details for a student low in the list (both; 1366, 390) | The student's page opens part-way down: only question cards show. The name, the score and "Back to class list" are above the window (1366: 392 pixels above in the new view, 667 in Classic; 390: 1,292 and 1,797) | yes | teacher, visitor | src/app/teacher/gradebookTabView.jsx:167, 247 | Reese Sato |
| 14. Gradebook, Details, "What this student was given" (both; 1366) | "All 9 questions were delivered exactly as authored", above six question cards. It counts every try: 1 + 1 + 3 + 2 + 1 + 1. (Row 466 is the same slip on another screen; its patch should be checked against this one) | yes | teacher, visitor | src/platform/teacher/gradeEvidence.js:341 to 356 | Oakley Garza |
| 15. Gradebook, Details, top (both; 1366) | "Engagement time not recorded", with each question below it showing its own time ("Time: 40s", "1m 30s") | no | teacher, visitor | src/app/teacher/gradebookTabView.jsx:247 | Oakley Garza |
| 16. Gradebook, Details, Inspect Response / Override Grade (both; 1366) | "Saved Workspace is the latest server-backed graded-session workspace. Submitted Snapshot is immutable when available. Legacy values are historical grader-recorded fields and are not claimed as exact snapshots." Above it: "Warm-Up · warmup · Question a-lastweek-w1" | yes | teacher, visitor | src/components/teacher/StudentResponseInspector.jsx:46 | Oakley Garza |
| 17. Gradebook, Details, any question card (both; 1366) | "Inspect Response / Override Grade" sits 8 pixels to the right of "View Student Work" above it, and its label breaks over two lines, on every card | no | teacher, visitor | src/app/teacher/gradebookTabView.jsx:247 | Oakley Garza |
| 18. Gradebook, Weekly learning path grade (both; 1366) | "week of 2026-12-14"; students as "Nico Ashdown". The table above it on the same page has "Ashdown, Nico" and "Dec 9, 2026" | no | teacher, visitor | src/components/teacher/WeeklyPathGradePanel.jsx:83 | Algebra II, Period 3 |
| 19. Gradebook, Marking periods, nothing left to file (both; 1366) | "No assignments match this search and filter", though nothing was searched; "0 using default current period"; "1st Marking Period — explicit only (9)" | no | teacher, visitor | src/components/teacher/MarkingPeriodSettings.jsx:263, 286, 319 | whole school |
| 20. Students → a student → Open full student record (both; 1366, 390) | The "full" record opens on four short facts and an empty page, two of them "Establishing Baseline" and one "No evidence yet". The panel it was opened from showed 40 lessons with grades. No grade, average or recent work here | yes | teacher, visitor | src/components/teacher/StudentsRoster.jsx:313 | Oakley Garza |
| 21. A student → Learning Profile, "Planned from today's evidence" (both; 1366) | The four skills are codes only: "A2.5A", "A2.8A", "A2.2A", "A2.3A". My Math Path, two tabs away, gives the same four their names | yes | teacher, visitor | src/components/teacher/StudentLearningProfileView.jsx | Oakley Garza |
| 22. A student → Progress (both; 1366) | The whole tab: "Domain readiness. Advanced is evidence-driven by domain and never changes this student's Standard/Honors enrollment. Not enough tagged evidence yet." | yes | teacher, visitor | src/components/teacher/StudentsRoster.jsx:332 | Oakley Garza |
| 23. A student → My Math Path (the teacher's read-only view) → Start quick practice (both; 1366) | A bright blue button that seems dead. The answer, "Teacher view is read-only…", appears above the window (522 pixels up in the new view, 337 in Classic) | yes | teacher, visitor | src/components/student/MyMathPathApp.jsx:266; src/platform/path/pathSessionLaunch.js:116 | Oakley Garza |
| 24. The same, the key beside the wheel (both; 1366) | "What the colours mean": British spelling | no | teacher, student, visitor | src/components/student/MyMathPathDashboard.jsx:160 | Oakley Garza |
| 25. Case review, heading of every tab and first lines of the printed page (both; 1366, 390) | "2026-10-12 to 2026-12-16", with "Built Dec 16, 11:14 AM" on the next line | no | teacher, visitor | src/components/teacher/caseReview/StudentCaseReviewView.jsx; src/components/teacher/caseReview/CasePrintView.jsx | Oakley Garza |
| 26. Case review → DOL vs instruction (both; 1366) | "Supports recorded by the Student Support Evidence system are on the Support evidence tab." The tab is called "Supports" | no | teacher, visitor | src/components/teacher/caseReview/CaseDolTab.jsx:49 | Oakley Garza |
| 27. Case review → Work-pattern signals, a student with none (both; 1366) | "Work-pattern signals (0)", then six dense bullets of what the records cannot show, to explain an empty list | no | teacher, visitor | src/components/teacher/caseReview/CaseSignalsTab.jsx:155 | Oakley Garza |
| 28. Case review → Timeline, a whole marking period (both; 1366, 390) | 59 closed bars that say only a date and "1 event". What happened is hidden until each is opened, or "Expand every day" is found | yes | teacher, visitor | src/components/teacher/caseReview/CaseTimelineTab.jsx:50 | Oakley Garza |
| 29. Case review → Grades → press a lesson (both; 1366) | A column headed TYPE that says "freeResponse" on every line (listed for other screens, not for this one) | yes | teacher, visitor | src/components/teacher/caseReview/CaseQuestionsTab.jsx:95 | Oakley Garza |
| 30. Case review → Skills (both; 1366) | It opens with "persistent errors when ≥ 2 questions and ≥ 40% end not correct; improvement after retries when ≥ 2 and ≥ 30% are corrected later", then "(teacher-reviewable; not a TEA claim)" | yes | teacher, visitor | src/components/teacher/caseReview/CaseSkillsTab.jsx:50 | Oakley Garza |
| 31. Case review, any tab (both; 390) | The heading, three buttons and fourteen tabs on five lines stay at the top of every tab. What was asked for starts half way down the screen (413 of 844) | yes | teacher, visitor | src/components/teacher/caseReview/caseReview.css | Oakley Garza |
| 32. Mastery → Item Analysis, with one class chosen in the top bar (both; 1366) | The first lines are a lesson given to no class. All of the school's lessons are listed, not the class's: 474 lines, 240 of them "0%" and "Not enough data"; the page is 35,620 pixels long | yes | teacher, visitor | src/TexasStandardsDashboard.jsx:176 to 179 (all assignments are passed, not the class's) | Algebra II, Period 3 |
| 33. Mastery → Student Matrix (both; 1366) | Only two standards have results, and the second is cut in half at the table's edge ("71%" shows as "7"). The space beside it goes to a panel about one student. Nothing says the table slides. (Row 446 is the phone) | yes | teacher, visitor | src/TexasStandardsDashboard.jsx | Algebra II, Period 3 |
| 34. Mastery → Student Matrix, press a name low in the list (both; 1366, 390) | The line turns blue and nothing else is seen to happen. The panel for that student is out of view: 663 pixels up in the new view, 1,225 in Classic; on a phone it is below the table | yes | teacher, visitor | src/TexasStandardsDashboard.jsx | Reese Sato |
| 35. Mastery → CCMR Readiness, a class with no exam-style work (both; 1366) | "…no conclusion should be drawn from their absence from the lists above." There are no lists above | no | teacher, visitor | src/platform/teacher/ccmrReadiness.js:207 | Algebra II, Period 3 |
| 36. Grading → Mastery (new; 390) | The tab the visitor is on is off the screen: the strip shows "M". It does not slide to the chosen tab | no | teacher, visitor | src/components/teacher/next/TeacherTopBar.jsx:85 | whole school |
| 37. Gradebook, a class with no lessons yet (the real app on the emulators) (new; 1366) | "Choose an assignment…" opens to nothing, and no sentence says that the class has no lessons or where to make one | yes | teacher, visitor | src/components/teacher/GradebookAssignmentBar.jsx | Algebra I, Period 1, made-up |
| 38. Case review → Print & export → Print / Save PDF (both; paper) | Ten pages. Pages 2 to 10 carry no student's name, no page number and no title | yes | teacher, visitor | src/components/teacher/caseReview/CasePrintView.jsx; src/components/teacher/caseReview/caseReview.css:204 | Oakley Garza |

## Forty-second gather, 07:42 UTC on 2026-12-24: no rows copied (the demo audit's 36 rows are on its own page; copied at the next gather) since the forty-first gather

Every lane page was read again; none has a new polish row.

## Forty-first gather, 07:14 UTC on 2026-12-24: no new rows since the fortieth gather

Every lane page was read again; none has a new polish row.

## Fortieth gather, 07:05 UTC on 2026-12-24: 29 rows since the thirty-ninth gather

Rows on three lane pages repeat rows already gathered and are not copied again.

### lane-review-student-chromebook-day @ `7e00cb320` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Once the late Test answers switch is on: the teacher's list the list of late answers, and the Test's own row | Two places for late answers, and neither says which work it covers. The list holds ordinary work only, so the new view can say "No answer is waiting." while a Test row says "1 late answer, in Actions" | no (the switch is off for every district) | teacher | `src/components/teacher/LateAnswersPanel.jsx`; `src/components/teacher/TestCycleControls.jsx` (slice 2) | none: read in the code of main `df50a21a8c9c`, not seen in a browser |


### lane-review-accessibility @ `78ad41374` (13 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P73. Live Challenge at 200% text | Podium on a 1366 projector: "Clever Pa…", and "Play Again" sits on top of second place. Student's results on a phone: "Clev…", "Nim…". The console during a round on a phone runs off the right side, 457 px in 390. WCAG 1.4.4, 1.4.10. Older than #956; see also F46. | yes | teacher, student, visitor | src/components/liveChallenge/LiveChallengeArenaProjector.jsx | Live Challenge on the local emulator with the real server functions, made-up class |
| P72. The same standings, the "Practice Pass" label | Hard to read: 2.38:1 in the dark theme, 4.11:1 in the light one. 4.5:1 is needed. WCAG 1.4.3. Older than #956. | yes | teacher | src/components/liveChallenge/ChallengeShellParts.jsx:32 | Live Challenge on the local emulator with the real server functions, made-up class |
| P71. Live Challenge, the teacher's console on a phone, Final standings | **The winners have no names.** The "Practice Pass" label takes the whole space: the name is 0 px wide at 360 and 390, and 5 px at 412. At 600 and wider it shows. Older than #956. | yes | teacher, visitor | src/components/liveChallenge/LiveChallengeTeacher.jsx | Live Challenge on the local emulator with the real server functions, made-up class |
| P70. Live Challenge, Pace Race, the last five seconds, heard | The student's screen shows "Round closes in 0:04", but nothing is spoken until "Time is up!". The big clock reads "Elapsed: 0:07" while its spoken name says "4 seconds left", so the two disagree. WCAG 4.1.3. The spoken name came with #956; the silence is older. | no | student | src/components/liveChallenge/LiveChallengeStudent.jsx:648-664 | Live Challenge on the local emulator with the real server functions, made-up class |
| P69. Transformations lab, "match the graph", heard | The graph's whole name is "Coordinate plane". Nothing says where the target or the student's own curve is, before or after a number changes, so the task cannot be done by ear. WCAG 1.1.1. Older than #968. | no | student | src/tools/transformations/TransformationsLab.jsx:235 | question harness, made-up question |
| P68. Transformations lab at 200% text | **The graph gets smaller when the text gets bigger:** 413 px wide becomes 340 on a 1366 laptop, because its size is what the pinned bars leave, and they grow. Its axis numbers do not grow, nor do the graphing calculator's. WCAG 1.4.4. The size rule came with #968. | no | student | src/tools/transformations/labPlaneShape.js:36-46 | question harness, made-up question |
| P67. Graphing calculator at 200% text, Graph settings | The settings box scrolls sideways as well as down: 323 px of content in 248 on a phone, in 211 on a laptop. "Largest x" is cut to "Large". WCAG 1.4.10. Older than #969. | no | student | src/components/assessment/GraphingCalculatorPanel.jsx:1684 | question harness, made-up question |
| P66. Graphing calculator in a secure Test, on a small phone | **The calculator's own keypad covers the line being typed.** At 360 x 740 and 375 x 667, normal text, none of line 1 shows: the student types blind. At 375 x 667 the button that puts the keypad away is out of sight too. At 390 x 844 the line shows, but not at 200% text. The same calculator in a lesson shows the line. WCAG 2.4.11 (2.2), 1.4.4. Older than #969. | yes | student | src/components/assessment/GraphingCalculatorPanel.jsx | secure Test harness, made-up Test |
| P65. Graphing calculator in a lesson, Graph settings (the wrench) | Escape or "Done" from inside the settings closes them and drops the keyboard to the top of the page, not back on the wrench. The calculator stays open. The settings also come after the zoom buttons in the Tab order. WCAG 2.4.3. Older than #969. | no | student | src/components/assessment/GraphingCalculatorPanel.jsx:1106, 1718 | question harness, made-up question |
| P64. The same list, looks | At 390 on classic Home the list touches the card under it, with no gap. At 1366 the two buttons are stacked with a ragged edge, in both views. Each row is one run of text with three full dates. New with #958. | yes | teacher, visitor | src/components/teacher/LateAnswersPanel.jsx | teacher test harness, made-up class |
| P63. The same list, heard or listed | Every row's buttons have the same two names, "Count them" and "Do not count", with no student. "This cannot be undone here." is shown and never spoken. "Count them" asks nothing and does not say whether it can be taken back. WCAG 2.4.6, 4.1.3. New with #958. | no | teacher | src/components/teacher/LateAnswersPanel.jsx:97-107 | teacher test harness, made-up class |
| P62. The same list, by keyboard | The keyboard falls off the page after Cancel, while "Saving…" shows, after a save that failed, and after every decision. The next Tab went back to a button in the list each time it was pressed. WCAG 2.4.3. New with #958. | no | teacher | src/components/teacher/LateAnswersPanel.jsx:97-107 | teacher test harness, made-up class |
| P61. Classic Home, and Grading, To review: the list of late answers, "Do not count" | **A double press makes the final decision.** The first press swaps in "This cannot be undone here. / Yes, do not count / Cancel" and the keyboard is already on "Yes, do not count". Enter twice, or held down: the answers are discarded, both views, 1366 and 390. A double click does the same on classic Home at 1366, where the new button comes up under the pointer; not in the new view, and not at 390. WCAG 3.3.4. New with #958. | yes | teacher | src/components/teacher/LateAnswersPanel.jsx:97 | teacher test harness, made-up class; the decision itself was a stand-in |


### lane-polish-fixes-assignments-library @ `119854e51` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| The question editor and the Repair Center, a DOL or Quiz question MathMaster cannot mark itself (new with #945); read in the code on main `df50a21a8c9c`, the sentence printed by a script, not seen on a screen | "… or move this question to Classwork or Practice." The editor only moves a question up or down, and I found no control that moves it to another section | no | teacher | `functions/shared/serverGrading/serverMarkedSections.mjs:65`, `src/AssignmentQuestionEditorBase.jsx:338` | made-up Quiz |


### lane-demo-evidence-screens @ `5fc4046bc` (14 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Grading → To review (today's view: Home) and Case review, one student with answers waiting | The list says Morgan Garza's Questions 1, 2 and 3 on Variables on Both Sides wait for the teacher ([picture](demo-evidence-screens/45-late-list.jpg)). Case review calls that lesson "Missing", "no answers", and offers this fact to copy: "MathMaster records no answers on 1 assigned activity whose final cutoff has passed" ([picture](demo-evidence-screens/46-case-facts-with-late-answers.jpg)). Nothing there says answers wait | yes | teacher, visitor | `functions/shared/caseReviewEvidence.mjs:203` counts a waiting answer as "other", which no screen shows; `src/platform/caseReview/narrativeFacts.js:27` | the same, with three late answers put in by hand |
| TEKS & Mastery (Grading → Mastery), Algebra II, against the Gradebook, one student | Uri Flores: "Meets", High confidence, 77% on A2.7D. The Gradebook has 26% on that lesson: 9 of 29 answered. The matrix never says that questions not answered are left out | yes | teacher, visitor | `src/masteryEngine.js`; the sentence would go in `src/TexasStandardsDashboard.jsx` | demo school's files on `main` `df50a21a8c9c` |
| Case review → What needs attention?, and → Supports, one support | "Text-to-speech / read aloud · available on 0 · provided on 0 · 1 recorded use". The Supports tab says provided "n/a" for the same support | yes | teacher, visitor | `src/platform/caseReview/attentionSummary.js:100`; `src/components/teacher/caseReview/CaseSupportTab.jsx:41` | demo school's files on `main` `df50a21a8c9c` |
| Case review → Skills, and → Summary | Skills shows a trend for A2.7D, "75% → 91%", from two days of one lesson. Summary says a trend needs "4 dated values across two or more weeks" | yes | teacher, visitor | `src/platform/caseReview/skillAnalysis.js:86`; `src/platform/caseReview/studentCaseReview.js:76` | demo school's files on `main` `df50a21a8c9c` |
| Case review → Timeline | On 16 December it lists "Dec 18 — Solving Inequalities assigned. Released to the student's class", as a direct record. It has not opened | yes | teacher, visitor | `src/platform/caseReview/caseTimeline.js:116` | demo school's files on `main` `df50a21a8c9c` |
| Case review → Completion, and → Summary, active time | The same browser-counted minutes are a "Direct platform record" on one tab and a "Legacy record with limitation" on the other | yes | teacher, visitor | `src/platform/supportEvidence/evidenceAggregation.js:464` | demo school's files on `main` `df50a21a8c9c` |
| Case review → Narrative facts, the first fact | "The student was assigned 7 MathMaster activities… and completed 0". Four of the seven are still open to the student and one has not opened | yes | teacher, visitor | `src/platform/caseReview/narrativeFacts.js` | demo school's files on `main` `df50a21a8c9c` |
| A student → Assignments, against Case review, closed lessons | "In progress · 25/29" and "Not started" for lessons marked Closed. Case review calls them "Closed incomplete" and "Missing", and the Closed grade "70% so far" | no | teacher, visitor | `src/components/teacher/StudentAssignmentsList.jsx:25` | demo school's files on `main` `df50a21a8c9c` |
| A student → Learning Profile | "FOUNDATION GAPS 0, none blocking current work", beside "no evidence yet" | yes | teacher, visitor | `src/components/teacher/StudentLearningProfileView.jsx:178` | demo school's files on `main` `df50a21a8c9c` |
| TEKS & Mastery, a student with no evidence in the course | Estimate "Insufficient", and "Band 3" as the next recommendation. The two exports carry the 3 as well | no | teacher, visitor | `src/TexasStandardsDashboard.jsx:424`, `:452`, `:279` | demo school's files on `main` `df50a21a8c9c` |
| Home (new view), with late answers waiting | The Grading card says "No review, question or retest waiting", and Needs you does not name them. The Action Center in today's view has no row for them | no | teacher, visitor | `src/platform/teacher/nextView/homeModel.js:318` | the same, with three late answers put in by hand |
| Home (today's view), with late answers waiting, while any class is in session | Nothing at all. The list appears after the last bell. Student questions, held back the same way, still show a count | no | teacher, visitor | `src/TeacherHome.jsx:259` | the same, with three late answers put in by hand |
| Classes → a class (today's view), the class bar | "Showing the class for this class" | no | teacher, visitor | `src/app/screenScopes.js:33` | demo school's files on `main` `df50a21a8c9c` |
| Students → a student (new view) | "No TEAMS average: the student's record is not in this class", for a student in the class. The demo's stand-in server refuses the call; the product is not at fault | yes | visitor | `tests/browser/teacherWorkflow/fakeFunctions.js:1122` | demo school's files on `main` `df50a21a8c9c` |

## Thirty-ninth gather, 06:34 UTC on 2026-12-24: 2 rows since the thirty-eighth gather

### by message, on no lane page (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher, the list of late answers (classic Home; Grading, To review in the new view), on main since #958 | A double press on "Do not count" makes the final decision: Enter twice or held, in both views; a double click on classic Home at 1366, where "Yes, do not count" appears under the pointer. The page offers no way back. Seen by the accessibility lane. | yes | teacher | src/components/teacher/LateAnswersPanel.jsx | the made-up school, sealed rig; the decision itself was a stand-in |
| Teacher, publishing a DOL or Quiz with a question MathMaster cannot mark, on main since #945 | The sentence tells the teacher to "move this question to Classwork or Practice"; no control in the question editor or the Repair Center does that. Seen by the assignments lane, by script. | yes | teacher | not known | a made-up Quiz |

## Thirty-eighth gather, 06:10 UTC on 2026-12-24: no new rows since the thirty-seventh gather

Every lane page was read again; none has a new polish row.

## Thirty-seventh gather, 06:07 UTC on 2026-12-24: 2 rows since the thirty-sixth gather

Three rows on lane pages this hour repeat rows already gathered ("Teacher review" over Submit on a phone, now the owner's Q441, twice; the empty grey box above an equation answer, now with its line: `src/LiteralGrader.jsx:48`); they are not copied again.

### by message, on no lane page (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher, creating a Test: the review before Create, when the Test's own check blocks | The foot of the review says "Ready to create" while the Test is blocked and the Create button is off; it counts only the review's own list. Main's own; seen by audit three in both teacher views. | yes | teacher | src/components/teacher/LessonPreflightModal.jsx:2815 on main 60a4f37aa616 | a made-up plan |
| Teacher, creating a Test: when the Test's check fails on the server | The teacher reads the server's bare word, for example "internal", with no advice to try again. Main's own; seen by audit three. | yes | teacher | src/components/teacher/LessonPreflightModal.jsx | a made-up plan |

## Thirty-sixth gather, 05:05 UTC on 2026-12-24: 4 rows since the thirty-fifth gather

### lane-goal-setting-build @ `81cafa245` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Student, My Math Path, a new student who has done nothing yet: the reason under session 1 | "Review, after how your recent work on this went." There is no recent work: the page above it says 0 of 4 done | yes | student, visitor | `src/platform/path/recommendationV2.js:62` (main `60a4f37aa616`). Not claimed by this lane | made-up school on the emulators, in the browser |


### lane-checker-findings-build @ `1234b0cb3` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher, "View as Student" on a phone (seen in the harness at 390 by 844, classic and new view, light and dark: Assignments, a lesson's menu, "View as Student", any question) | The blue "Teacher review" button lies over Submit, so the teacher can hardly press Submit when trying a question | yes | teacher | `src/components/teacher/TeacherQuestionReviewPanel.jsx:844`; no patch of this lane touches it; a run on main alone is queued | the harness's made-up teacher and lesson |

### by message, on no lane page (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A lesson question of the equation kind that has no formula (student, in a lesson) | An empty grey box above the answer box. Main's own; seen by the student-polish audit. | yes | student | src/LiteralGrader.jsx | a made-up lesson |
| Students screen and a student's own page (teacher) | They build their own mastery and still count work that was started and not submitted, where TEKS and Mastery would not once TEKS-COUNTS-SUBMITTED-WORK lands; the two would then disagree. Read only, by audit three. | no | teacher | not known | none |

## Thirty-fifth gather, 04:06 UTC on 2026-12-24: new rows since the thirty-fourth gather

### lane-whole-bank-checker @ `0a02fe59b` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| My Math Path, CCMR, search a skill. Also as a teacher sees it: Students, a student's full record, My Math Path, CCMR | The skill cards stick out past the right edge of their panel. The same in CI's fonts, in the classic and the new teacher view | yes | student, teacher | not traced; there on `main` too | made-up students, 390; for the teacher 1366 and 390 |

## Thirty-fourth gather, 03:29 UTC on 2026-12-24: no new rows since the thirty-third gather

No new rows this hour.

## Thirty-third gather, 03:20 UTC on 2026-12-24: no new rows since the thirty-second gather

No new rows this hour.

## Thirty-second gather, 03:10 UTC on 2026-12-24: 2 rows new since the thirty-first gather

### lane-coordinator-reports-design @ `ab57b38f9` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Students, press a student's name: the panel (new view: the student's page) | The cards' text is centered while the lists under it read from the left, and in the Depth of Knowledge table the first column is centered under a left-hand heading. It looks unfinished | a little | teacher | `StudentProfileDrawer.jsx`, text alignment not set on the panel (likely, not traced) | the test school's student 910001, at 1366 by 768 and 390 by 844, on `498674247c56` |
| Students, a student's Learning Profile | "across 1 standards" | a little | teacher | `StudentLearningProfileView.jsx`, the hint under Course mastery | the same student |

## Thirty-first gather, 02:22 UTC on 2026-12-24: no new rows since the thirtieth gather

No new rows this hour.

## Thirtieth gather, 01:20 UTC on 2026-12-24: no new rows since the twenty-ninth gather

No new rows this hour.

## Twenty-ninth gather, 00:58 UTC on 2026-12-24: no new rows since the twenty-eighth gather

No new rows this hour.

## Twenty-eighth gather, 00:16 UTC on 2026-12-24: no new rows since the twenty-seventh gather

No new rows this hour.

## Twenty-seventh gather, 23:19 UTC on 2026-12-23: no new rows since the twenty-sixth gather

No new rows this hour.

## Twenty-sixth gather, 22:16 UTC on 2026-12-23: no new rows new since the twenty-fifth gather

No new rows this hour. (The answer-forms survey lane's two rows on set answers are already in the twenty-second gather.)

## Twenty-fifth gather, 21:16 UTC on 2026-12-23: 2 rows new since the twenty-fourth gather

### lane-polish-fixes-teacher-data @ `a1b9d732e` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Home, the class summary (audit three, 23 December, from the code) | "3 students are still establishing a baseline", when other screens would say "Not enough work yet" | no | teacher | `src/platform/teacher/classOverview.js` 211 | none: read in code |
| Weekly Path, the table (audit three, 23 December) | The label can stand twice in one cell: "Not enough work yet · Not enough work yet"; today "Establishing baseline" does the same | not judged | teacher | not given | none: read in code |

## Twenty-fourth gather, 20:17 UTC on 2026-12-23: 3 rows new since the twenty-third gather

### lane-answer-checker-survey @ `78d2d2393` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any lesson question that asks for a set, with a fraction in the answer. Type `{3, 1/2, -2}` as the box's own example is written, with spaces | The curly brackets close after the 3 and the fraction swallows them: {3,}1 over 2, then −2}. Marked wrong. Without spaces, a set that ends in a fraction gets a second closing brace | yes | student, teacher (preview) | `src/MathInput.jsx`, the space key; `src/platform/math/typedFractionEntry.js`, `AFTER_FRACTION_KEY` | the lesson's own question `rfh-cw-4`, typed in the app's question component in the sealed rig, main `c31cb695c` |
| Any lesson question that asks for a set | The empty box shows `1, 2, 3` as its example. Typed that way, without curly brackets, a right answer is marked wrong. The sentence above the box does say curly brackets | yes | student, teacher (preview) | `describeBoxPlaceholder`, `src/platform/interaction/answerFormatHints.js`, line 260 | the same question and rig |

### lane-polish-fixes-teacher-data @ `e176472b2` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A student's profile, "My Math Path" (raised by audit three on 23 December from the code, main `5083a3cd6aac`; not seen on screen by this lane) | "Scaffold / repair" or "Establishing baseline" beside the name; no test holds which value stands there | not judged | teacher | `src/components/teacher/StudentLearningProfileView.jsx`, per audit three | none: read in code |

## Twenty-third gather, 19:17 UTC on 2026-12-23: 4 rows new since the twenty-second gather

### lane-answer-checker-survey @ `7a9654d8e` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any lesson question that asks for a set, with a fraction in the answer. Type `{3, 1/2, -2}` as the box's own example is written, with spaces | The curly brackets close after the 3 and the fraction swallows them: {3,}1 over 2, then −2}. Marked wrong. Without spaces, a set that ends in a fraction gets a second closing brace | yes | student, teacher (preview) | `src/MathInput.jsx`, the space key; `src/platform/math/typedFractionEntry.js`, `AFTER_FRACTION_KEY` | the lesson's own question `rfh-cw-4`, typed in the app's question component in the sealed rig, main `c31cb695c` |
| Any lesson question that asks for a set | The empty box shows `1, 2, 3` as its example. Typed that way, without curly brackets, a right answer is marked wrong. The sentence above the box does say curly brackets | yes | student, teacher (preview) | `describeBoxPlaceholder`, `src/platform/interaction/answerFormatHints.js`, line 260 | the same question and rig |

### lane-polish-fixes-assignments-library @ `9a115c129` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Assignments, a lesson's ⋮, Edit Questions, Remove, by audit three, 2026-12-23, with HELD-EDITOR-SHOWS-THE-QUESTION; not driven by me | The box that asks still shows code for 160 of the 1,729 built-in questions, for example "Simplify \dfrac 36a^6b³ 6a²b³". Main shows code there too: the plain-text helper does not know `\dfrac` and a few others | yes | teacher, visitor | `toPlainMath`, `src/components/common/mathSegments.js` | built-in lessons |
| Assignments, a lesson's ⋮, Edit Questions, the cards, by audit three, 2026-12-23, with the same patch; not driven by me | 114 questions are labelled "Math tool": the list has no name for their tool | no | teacher, visitor | the tool names in `EditorQuestionWords.jsx`'s source | built-in lessons |

## Twenty-second gather, 18:17 UTC on 2026-12-23: 4 rows new since the twenty-first gather

### lane-answer-checker-survey @ `f283d9e09` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any lesson question that asks for a set, with a fraction in the answer. Type `{3, 1/2, -2}` as the box's own example is written, with spaces | the curly brackets close after the 3 and the fraction swallows them: {3,}1 over 2, then −2}. Marked wrong. Without spaces, a set that ends in a fraction gets a second closing brace | yes | student, teacher (preview) | `src/MathInput.jsx`, the space key; `src/platform/math/typedFractionEntry.js`, `AFTER_FRACTION_KEY` | the lesson's own question `rfh-cw-4`, typed in the app's question component in the sealed rig, main `c31cb695c` |
| Any lesson question that asks for a set | The empty box shows `1, 2, 3` as its example. Typed that way, without curly brackets, a right answer is marked wrong. The sentence above the box does say curly brackets | yes | student, teacher (preview) | `describeBoxPlaceholder`, `src/platform/interaction/answerFormatHints.js`, line 260 | the same question and rig |
| My Math Path, any question that asks for a point | `-2, 0` without brackets is marked wrong; the same answer is right in every lesson | no | student | not traced | the bank's own questions, marked by the server's code |

### lane-review-student-chromebook-day @ `909c5dac7` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| ~~A Warm-Up question after the Warm-Up closed, for a student with large text~~ | **No longer so on main `0d0883f236ff`** (measured in CI's fonts): the sentence now sits above the answer box, in full view and clear of the toolbar (`shots/warmup-closed-large-text-ci-fonts.png`) | no | student |  | demo school, first seen on main `32a5b9bb` |

## Twenty-first gather, 17:18 UTC on 2026-12-23: no rows new since the twentieth gather

Every lane page was read again; none has a new polish row.

## Twentieth gather, 16:17 UTC on 2026-12-23: 1 row new since the nineteenth gather

### lane-whole-bank-checker @ `ec2e12ce1` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| My Math Path, CCMR, search a skill, on a phone | The skill cards stick out past the right edge of their panel. The same in CI's fonts | yes | student | not traced; there on `main` too | made-up students, 390 |

## Nineteenth gather, 15:18 UTC on 2026-12-23: no rows new since the eighteenth gather

Every lane page was read again; none has a new polish row. Many lanes are retaking pictures and measurements in CI's fonts and with the math fonts loaded; rows whose sizes were measured before that are to be read as "drawn in Inter" until the lane says otherwise.

## Eighteenth gather, 14:15 UTC on 2026-12-23: 6 rows new since the seventeenth gather (pictures and measured layouts before 14:10 were drawn in Inter, not CI's fonts)

### lane-review-student-chromebook-day @ `4ee72a410` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A question with the student's own numbers, the first time it is opened, today's view and the new one: open the scratchpad, calculator, hint or reference sheet at once | About a second later it closes by itself. Strokes drawn on the scratchpad are gone, and "Save your work first?" is not asked | yes | student, visitor | `src/QuestionEngine.jsx:943` (HELD patch, findings 28 and 29) | demo school, `Algebra1_DOL5_Review` Practice Q26, main `0d0883f236ff` |

### lane-review-teacher-first-hour @ `5ba0242cd` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P72. A secure Test, a part with "First, show the step": type a run of two or more digits | After the first digit the answer box opens and takes the cursor; the other digits go into the answer (finding 77) | yes (first marked no: I had seen only a moment's clash; the audit typed as a student does) | student, visitor | `src/components/question/RichQuestionRuntime.jsx:494` | the browser check's own sample Test |

### lane-polish-fixes-assignments-library @ `5c72f54de` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Assignments, a lesson's ⋮, Review / Edit Setup, main `0d0883f236ff`, 2026-12-23, by audit two; the line read by me, the screen not driven | The lesson's title twice at the top: "title · Existing · title". REVIEW-TITLE-ONCE mends the same thing for a Library lesson. The integrator's file | no | teacher | `src/app/teacher/TeacherWorkspace.jsx:495` | made-up school |

### lane-audit-two @ `19d22c3ac` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Assignments, an assignment's menu, Review / Edit Setup | The line under the heading says the lesson's title twice: "title · Existing · title" | yes | teacher | `src/app/teacher/TeacherWorkspace.jsx` line 495; on main today. REVIEW-TITLE-ONCE mends the Library's line only | a lesson imported in the made-up school |
| My Math Path, College & Career, search for a skill the class has not reached | One row says "Not started · Start assessment practice" and, under it, "Not available" | no | student, teacher | the row in `src/components/student/CCMRHub.jsx`; the words are in `src/platform/ccmr/assessmentFidelity.js` lines 138 and 139; on main today | a made-up Grade 8 student on a test page |

### lane-ll-audit-worksheets @ `1aeb9f505` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher > Assignments > Library copies > ⋯ > Print / Answer Key, answer key, 3 Radical Expressions, practice question 2, with patch 9.R9 | The bar of √15a touches √y on the line above: it reads like y over 15a | yes | teacher | `src/platform/resources/assignmentWorksheetPdf.js`, the rows of the answer box | built-in lesson, "Sample Student" |

## Seventeenth gather, 13:16 UTC on 2026-12-23: 5 rows new since the sixteenth gather

### lane-review-teacher-first-hour @ `ad53668a9` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P72. A secure Test, a part with "First, show the step": take back a picked point, then pick another | The answer box opens again and takes the cursor, so keys pressed at that moment go into the answer and not into "Rise" | no | student | `src/components/question/RichQuestionRuntime.jsx:494` | the browser check's own sample Test |

### lane-review-accessibility @ `b79bd4343` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P60. Attendance History, or Home, Live Classroom, Attendance: mark a student | A message covers the attendance buttons of students further down. It is 420 px wide and about 99 px tall at the bottom right (at 390: 366 by 96 at the top), and stays 5 seconds. **Marks made one after another stack:** four in three seconds cover half or more of the buttons of all five students in view at 1366, so the teacher must wait or close them one by one ([picture](review-accessibility/f63-four-marks-in-a-row.png)). At 820 one message covers nothing; four do | yes | teacher | `src/ui/Toast.jsx:23`, `src/ui/uiKit.css:15`; not fixed, every screen uses it (F63) | the repository's plain test school, main `480698680928` |

### lane-build-gate-rider @ `d54f3c716` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **Switch on only.** 390x844, just after Submit (found by audit one) | While the cart rides there is an empty space under the picture, where the result comes when the cart stops | no | student, visitor on a phone | `src/tools/gateRider/gateRider.css` (.gr-result[data-waiting]) | made-up lesson, made-up student |
| **On main today.** Any tool, Submit pressed twice with nothing changed in between (found by audit one) | The second press uses another try, with no question first | no | student, visitor | the shared submit path; not traced | made-up lesson, made-up student |

### lane-ll-audit-worksheets @ `99e64175b` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher > Assignments > Library copies > ⋯ > Print / Answer Key, answer key, Algebra 2 Honors L3 Rational Exponents, warm-up 2 | Two answers that are fractions stand almost on each other: 1/8 over 1/x⁸ reads as one tower. Tighter still on `main`. 50 questions on 26 keys | yes | teacher | `src/platform/resources/assignmentWorksheetPdf.js`, the rows of the answer box | built-in lesson, "Sample Student" |

## Sixteenth gather, 12:14 UTC on 2026-12-23: 7 rows new since the fifteenth gather

### lane-whole-bank-checker @ `146cdabdf` (5 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher, Weekly Path, "Sessions per week" set to 5 or 6. Then a student of the class opens My Math Path and starts a weekly session | "This skill could not start. This weekly commitment has not been assigned yet." | yes | student | `src/App.jsx:2282` | made-up class, settings saved on the teacher's own screen, 1366 |
| Teacher, Curriculum Pacing, "What a student in [the class] would be offered" | "This is the same answer a student in [the class] gets". It is not: the student never gets the saved position or overrides | yes | teacher | `src/components/teacher/PacingControls.jsx:355` | the same class, 1366 |
| My Math Path, CCMR, search a skill, on a phone | The skill cards stick out past the right edge of their panel | yes | student | not traced; there on `main` too | made-up students, 390 |
| My Math Path, CCMR, any skill that is closed | "Not started · Start assessment practice" is printed just above "Not available" | yes | student | `src/components/student/CCMRHub.jsx` | made-up students, 1366 and 390 |
| Teacher, Curriculum Pacing: save the class at window 5. Then sign in as a student of that class and open My Math Path | The student's page still shows window 1 work as current | yes | teacher, student | `src/App.jsx:2282` | made-up class and student, position saved on the teacher's own screen, 1366 |

### lane-ll-audit-worksheets @ `91b242e46` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher > Assignments > Library copies > ⋯ > Print / Answer Key, student sheet, T1 L3 classwork 12 and DOL3 Review 2, with the stack | "Build the graph of the relationship" on a page with no plane; the plane is on the page before and nothing says so | no | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `continuedCard` | built-in lesson, "Sample Student" |
| The same, Algebra 2 Honors T2 L3, classwork 1 and 3, live on `main` | Paper says "click or tap it, or Tab to it and press Enter" | yes | student, teacher | lesson wording | built-in lesson, "Sample Student" |

## Fifteenth gather, 11:12 UTC on 2026-12-23: 27 rows new since the fourteenth gather

### lane-goal-setting-build @ `c756ef6bb` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher: Students, a student, My Math Path | "0 of 4 sessions complete" and "Grade so far 0 / 100" for a student who has done sessions this week. Weekly Path shows the right count | yes | teacher, visitor | `src/components/student/MyMathPathApp.jsx:467` (main `2e9ff54b9927`). This lane's held patch `WEEKLY-PATH-TEACHER-SEES-THE-GIVEN-WEEK` | made-up school in the real app, in the browser |
| Teacher: Students, a student, Learning Profile (and the student drawer), "This week" | It lists a newly planned week under "This week", not the one the student was given: a student given A.2A, A.3B and A.5A was shown A2.5A and A2.8A | yes | teacher, visitor | `src/components/teacher/StudentLearningProfileView.jsx:204`. This lane's held patch `PLANNED-IS-NOT-THE-GIVEN-WEEK` | made-up school in the real app, in the browser; the drawer seen for another student |
| Teacher: Students, a student, My Math Path, the greeting | "Welcome back, Dunn, Harper!" and "Your weekly target": the student's own words, name turned round, on a teacher's screen | yes | teacher, visitor | `src/components/student/MyMathPathDashboard.jsx:72-73`. This lane's held patch `TEACHER-IS-NOT-GREETED-AS-THE-STUDENT` | made-up school in the real app, in the browser |

### lane-box-options-shuffle-build @ `4c6c1fecd` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A student's question answered in parts, a choice that is an interval with one square and one round end: for example Algebra II Honors, "For the absolute value parent function f(x)=\|x\|, identify its vertex, domain, and range" | An end is wrong: "[0, ∞)" reads "0, ∞)", beside "(0, ∞)", and "(−∞, 1]" reads "(−∞, 1])". The screen reader's words are right. On main, 12 of the 18 choices that begin with "[" lose it, and 2 more gain a bracket. **Cured by a held patch of the student screens lane,** INTERVAL-KEEPS-BOTH-ENDS (`b56985893d5c`): with it all of them are drawn right | yes | student, teacher | `src/MathDisplay.jsx` | built-in lessons, made-up students |

### lane-checker-findings-build @ `480e3fec1` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Student, a lesson question after the page is reloaded or opened by its address (seen on main in the sealed rig, `Algebra1_DOL5_Review`, Practice Q26, twice at 1366 and once at 390 wide) | About a second after a complete answer is typed, Submit goes grey and stays grey for at least 5 seconds, with "Draft saved." and nothing to say why. By the question menu it stays on. Whether typing again brings it back was not tried | yes | student | not looked for | Sam Example, Period 1 |

### lane-build-gate-rider @ `346604573` (11 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **Switch on only.** 844x390, once a question has closed or a hint is offered | The closed card and the "Not quite" box are taller than the room between the lesson's bars, so "Show a hint" and the end of the card need a scroll; the label "This question is closed" alone takes 70 pixels | no | student on a phone held sideways | the shared lesson screen; `src/QuestionEngine.jsx:3546` for the label | made-up lesson, made-up student |
| **Switch on only.** 1366x768 with the reference sheet open | The numbers on the picture's edges are very small, because the picture shrinks to make room for the buttons | no | student, visitor | `src/tools/gateRider/gateRider.css` | made-up lesson, made-up student |
| **Fixed in 9C, held.** **Switch on only.** Any Gate Rider question, 1024x768 and 768x1024; also 1366x768 with the reference sheet open | "Stretch" is cut to "Stretc" by its own − button, and "Peg 1", "Peg 2", "Peg 3" break onto two lines | yes | student, visitor | `src/tools/gateRider/gateRider.css` (.gr-steppers, .gr-name) | made-up lesson, made-up student |
| **Fixed in 9B, held.** **Switch on only.** Any size, just after Submit | "The cart stopped." or "Every gate cleared." shows while the cart is still rolling, up to 3 seconds | yes | student, visitor | `src/tools/gateRider/GateRider.jsx` (.gr-result) | made-up lesson, made-up student |
| **Fixed in 9B, held.** **Switch on only.** Any size, during a ride | Where the track is above or below the picture, the cart slides along the edge with no track under it; after a right answer it can end half cut off in the corner | yes | student, visitor | `src/tools/gateRider/gateRiderScene.js` (cartAt) | made-up lesson, made-up student |
| **Fixed in 9A, held.** **Switch on only.** Right answer, 1366x768 (1024x768: a sliver shows) | The platform's "Correct! This question is complete." is behind the bottom bar, which grows a second row when a question closes | yes | student, visitor | `src/tools/gateRider/GateRider.jsx`, patch 6; the bar is shared | made-up lesson, made-up student |
| **Fixed in 9C, held.** **Switch on only.** 844x390 | The "+" of Peg 2 and of Stretch is off the right side, with p(…) at each gate and part of "Start over"; no sideways scroll reaches them. Work View shows them all | yes | student, visitor on a phone | `src/tools/gateRider/gateRider.css` (columns change at 760px of window, not of the tool's own width) | made-up lesson, made-up student |
| **Fixed in 9C, held.** **Switch on only.** 390x844, after Submit | The top of the picture is behind the "tries left" label; after the first miss the result is below the edge; after the last miss the closed card shows while the cart is still rolling; after a right answer the cart ends out of sight | yes | student, visitor on a phone | `src/tools/gateRider/GateRider.jsx`, patch 6 | made-up lesson, made-up student |
| **Fixed in 9A, held.** **Switch on only.** Reduced motion, 1366x768, three misses on one question | Only the first line of the closed card shows; the page does not go on to the rest | yes, for a visitor with reduced motion on | student, visitor | `src/tools/gateRider/GateRider.jsx`, patch 6 (what comes next is read before the question has closed) | made-up lesson, made-up student |
| **Fixed in 9C, held.** **Switch on only.** 200% text, 1366, 1024 and 390 wide | "Peg 1" to "Peg 3" and "Stretch" are covered by the − buttons; the numbers on the pegs are cut; after a miss the picture is under the task box | yes, if text size is shown | student, visitor | `src/tools/gateRider/gateRider.css` | made-up lesson, made-up student |
| **Fixed in 9C, held.** **Switch on only.** 390x844, Submit before anything is moved | Nothing seems to happen; "Nothing has been moved yet…" is below the edge (it is said to a screen reader). At 844x390 half of it shows | yes, on a phone | student, visitor on a phone | `src/tools/gateRider/GateRider.jsx` (.gr-note) | made-up lesson, made-up student |

### lane-coordinator-reports-design @ `51f300f5c` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Students, Open a student, Learning Profile tab, on a phone | Every card runs off the right side once the student has counted work, because the Depth of Knowledge table is 640 pixels wide. EV-1's third cut fixes it behind its switch; today's screen keeps it | yes, on a phone | teacher | `StudentLearningProfileView.jsx:129` and `:184`, `App.css:389` on `main` | the test school's student 910001, at 390 by 844 |
| Students, Open a student, Learning Profile tab; also the hover text on the level badge | "19 of 12 usable pieces of evidence", nineteen out of twelve. Common once EV-1 is on; with it off this student reads "0 of 12" | yes | teacher, administrator | `StudentLearningProfileView.jsx:146`, `StudentPerformanceBadge.jsx:90` on `main` | the test school's student 910001 |

### lane-demo-sample-work @ `cf55cf6c5` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Grading → Tests → Live proctor monitor | "Controls require the signed-in teacher role; there is no browser-stored proctor PIN.": a note for programmers, under the title | yes | teacher, visitor | `src/components/assessment/ProctorLiveMonitor.jsx` | preview `6816b351a`, 1366 by 768, practice tests patch (not delivered yet) |
| The same, a test "Not started" | **Pause** is offered. By the server's rule it is refused: "Only an exam in progress can be paused." Read in the code, not pressed | yes, if pressed | teacher, visitor | the same file; `functions/testCycleFunctions.js`, `proctorExamAction` | same |
| The same, a TSIA2 test (no time limit) | **+5 min** is offered. By the server's rule it is refused: "This exam is untimed; there is no time limit to extend." Read in the code, not pressed | yes, if pressed | teacher, visitor | the same two files | same |

### lane-polish-fixes-assignments-library @ `0887c474d` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Assignments, opened from the Library with a folder or filter: press "Clear filter", main `c9734b4b6bbe`, 2026-12-23. Audit three saw it with HELD-LIBRARY-OPENS-ITS-LESSON; the button is main's own (read in the code, not driven on main alone) | The keyboard's place is lost: the button goes, and focus falls to the page | no | teacher | `src/app/teacher/assignmentsTabView.jsx:184` | made-up school |

### lane-whole-bank-checker @ `e5869d42b` (5 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| My Math Path, grade 8: "Start Level 1" on "Approximating irrational numbers", or "Start session 4 of 4" on the weekly card | "This skill could not start. No active secure question family is published for texas:8.2B." | yes | student | `functions/mathPathFunctions.js:2686` | made-up grade 8 students, whole bank loaded, 1366 and 390 |
| My Math Path, CCMR, search 8.8C in grade 8 | "This skill is not part of ASVAB math practice." It is, but the class has not reached it yet | yes | student | `src/platform/ccmr/assessmentPathways.js:512` | made-up grade 8 student, 1366 and 390 |
| Teacher, Pacing: save the class at window 5. Then sign in as a student of that class and open My Math Path | The student's page still shows window 1 work as current | yes | teacher, student | `src/App.jsx:2282` | made-up class and student, position written into the emulator, 1366 |
| My Math Path, an exam session the server refuses | "digitalSAT practice for A.5A is not published yet." The exam is named by its code name | yes | student | `functions/mathPathFunctions.js:2408` | made-up Algebra I students, index corrected by hand, 1366 and 390 |
| My Math Path, open any multiple-choice question, pick a wrong option, press "Check my answer" | The wrong option the student picked carries a ✓, and the right option is not marked. The solution below does give the right answer | yes | student | not traced | made-up students in the emulator, 1366 and 390 |

## Fourteenth gather, 10:17 UTC on 2026-12-23: 10 rows new since the thirteenth gather

### lane-coordinator-reports-design @ `7feb45f9d` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Students, Open a student, Profile tab; also the hover text on the level badge | "19 of 12 usable pieces of evidence", nineteen out of twelve. Common once EV-1 is on; with it off this student reads "0 of 12" | yes | teacher, administrator | `StudentLearningProfileView.jsx:146`, `StudentPerformanceBadge.jsx:90` on `main` | the test school's student 910001 |

### lane-whole-bank-checker @ `ce88b3048` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| My Math Path, a skill's College & Career page | "ASVAB practice is not available for this skill", and, by the code, the same for SAT, ACT and TSIA2 on every skill | yes | student | `functions/mathPathFunctions.js:535` | made-up students in the emulator, 1366 and 390 |
| My Math Path, multiple choice: pick a wrong option | The wrong option the student picked carries a ✓, and the right option is not marked. The solution below does give the right answer | yes | student | not traced | made-up students in the emulator, 1366 and 390 |
| Secure Test player, large headings | Letters are set so close that the words of a heading seem to run together | no | student | not traced | made-up students in the emulator |

### lane-ll-audit-demo-school @ `740f4ffe7` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **With `DEMO-PATH`.** Students → a student → My Math Path | "0 of 4 sessions complete", "Grade so far 0 / 100", for a student with a session done. **The real product's fault** | yes | teacher, visitor | `src/components/student/MyMathPathApp.jsx` line 386 | Quinn Adler |
| **With `DEMO-PATH`.** Weekly Path | Every student "On Track", at 0% and at 100% alike, on a Wednesday | no | teacher, visitor | product wording | Algebra II, Period 3 |

### lane-ll-audit-worksheets @ `0e5f9a431` (4 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher > Assignments > Library copies > ⋯ > Print / Answer Key, any export, with patch 11 (page 2 of DOL5 STAAR practice) | The bottom edge of the question's box is drawn across the line above the page foot | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `CONTENT_BOTTOM` and `FOOT_MARGIN`, lines 17 and 19 | built-in lesson, "Sample Student" |
| The same, District DOL1 review, classwork 7, student sheet, with patch 8 | The last three parts, "axis of symmetry" among them, stand on a page of their own with no graph, and the rest of the page is empty | yes | student, teacher | `src/platform/resources/worksheetPageFlow.js`, `carryOver` | built-in lesson, "Sample Student" |
| The same, teacher copy, live on `main` | An empty box to work in under an answer already printed | yes | teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `questionNode` | built-in lesson, "Sample Student" |
| The same, District DOL1 review, student sheet, live on `main` | "Use the graph shown to describe this quadratic function completely", a graph and a box: none of the parts it asks | yes | student, teacher | the worksheet lane's patches 4 and 8 mend it | built-in lesson, "Sample Student" |

## Thirteenth gather, 09:21 UTC on 2026-12-23: 11 rows new since the twelfth gather

### lane-demo-sample-work @ `1cb5867be` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Students → a student → My Math Path | "0 of 4 sessions complete" for a student who has done sessions this week. The tab plans the week again instead of reading the one the student was given: 27 of the 32 students with a session this week no longer have it in the new plan. Weekly Path shows the right count | yes | teacher, visitor | `src/components/student/MyMathPathApp.jsx`, `readOnly` | demo school, with `DEMO-PATH` |

### lane-polish-fixes-question-screen @ `73641add3` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| STAAR view, standard colours, light browser, after a wrong answer | "Not quite. You have 2 tries left." and "Focus on" are faint, 4.05 to 1, and so is the scroll-down arrow, 3.36, where 4.5 is the least | no | student | `src/components/staar/StaarShell.css` for the arrow; the words' red is the ordinary screen's | the made-up STAAR lesson, 1366 by 768, main `2e9ff54b9` |
| STAAR view, System Settings, Yellow on Blue | The words on the buttons are too faint: "Hide task", "Open Work View", "Vocabulary", "Undo", "Hint" and "More" at 2.04 to 1, the question's number at 1.07, where 4.5 is the least. The lead is asked whether to widen the held answer box patch to them | yes | student | `src/components/staar/StaarShell.css`, the block that recolours the question | the made-up STAAR lesson, 1366 by 768, main `2e9ff54b9`. Only this choice was measured |

### lane-audit-two @ `2b563fbbb` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| STAAR view, System Settings, a color choice with light text (White on Black, Yellow on Blue, White on Red), then type in a math box | The typed answer is dark gray on black, dark blue or dark red: almost invisible | yes | student | the box keeps the ordinary text color `--mm-input-text`; the choices are set in `src/components/staar/StaarShell.css` lines 87 to 95; on main today | the made-up STAAR lesson of the browser drivers, "25" typed |

### lane-secure-test-squeeze @ `d4d783c4c` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| My Math Path, Corrections or Recovery: draw on the scratchpad, Save & Close, open it again | The drawing is gone | yes | student | `PathSessionPlayer.jsx`, `TestCycleCorrections.jsx` and `SectionRecoveryRunner.jsx:264` give the scratchpad nowhere to keep pages | made-up questions |
| Ordinary assignment, reference sheet open, then Work View | The sheet covers Close, Submit and part of the answer box | yes | student | `src/components/assessment/AssignmentReferenceSheet.jsx` (patch `ASSIGNMENT-SHEET-BESIDE-WORK-VIEW`) | made-up question |

### lane-ll-audit-student-polish @ `d282cab56` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A lesson question with a reference sheet, laptop, References | On the sheet's own Close button the word "Close" runs out over the button's right edge | yes | student, visitor | `src/components/assessment/AssignmentReferenceSheet.jsx`, the header's button | the made-up school at 1366 by 768, main `2e9ff54b9`, with a sheet put on a question for the audit |

### lane-ll-audit-demo-school @ `0cba1125b` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **Fixed by `DEMO-KEEP-ON-RELOAD`.** The tab opened by Start fresh, reloaded | The whole day begins again, and everything done so far is gone, because its address keeps `reset=1` | yes | visitor | `teacherQuery({ fresh: true })`, `scripts/lib/demoSchoolPreviewPage.mjs` | whole school |

### lane-ll-audit-worksheets @ `45bdad2a4` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Answer Key, Your turn (Modeling and Solving Linear Inequalities, classwork 17), "Given" box, with patch 9 | "5x + 2 >= 3x − 10": typed signs, where the question above it has ≥ | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdfModel.js`, `structuredGivenLinesFromResolvedQuestion` | built-in lesson |
| Printed worksheet, Rewriting Square Roots (honors), classwork 2, part (d) | Of four choices, two are typeset with real root signs and two are plain text, "√(ab) = √a · √b" | no | student, teacher | `src/platform/resources/assignmentWorksheetParts.js`, `choiceText` | built-in lesson |
| Answer Key, Solving Systems by Substitution (honors), classwork 18 | "Write the equation in x you get.: 2x + 1 = −x + 7": a full stop and then a colon | no | teacher | `src/platform/resources/answerLineWords.js` | built-in lesson |

## Twelfth gather, 08:22 UTC on 2026-12-23: 39 rows new since the eleventh gather

### lane-review-accessibility @ `e17483141` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P57. New teacher view, Families, Points & passes, "Add a reward" | The new form opens already showing a red error, "Give the reward a name.", before anything is typed, and the button that was pressed slides out of sight below (F61). Held patch: `ADD-A-REWARD-NOT-IN-ERROR.patch`. | yes | teacher, visitor | src/components/rewards/ClassRewardCatalogEditor.jsx:248 | the made-up demo school, the preview's own build |
| P58. New teacher view, Class, Attendance, the first mark of the day | "Attendance correction saved. The prior mark stays in the record; any earned extension was reconciled." There was no prior mark: the student was "Not marked". It comes up for every student marked. Held patch, waiting for the owner's words: `ATTENDANCE-FIRST-MARK-WORDS.patch`. | yes | teacher, visitor | src/app/teacher/controls/attendanceExtensionControls.js:253-256 | the made-up demo school, the preview's own build |

### lane-recovery-turn-in-build @ `e3795a9bb` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A teacher whose lesson is also given to another teacher's class: Assignments, press the lesson | A button for the other teacher's class, and the page may open on it: "Students · live now, 0 in class", all zeros, as if the class were empty | no | teacher | `src/components/teacher/AssignmentHub.jsx`, `assignedClasses` | two made-up teachers sharing a lesson, on the emulators |

### lane-build-gate-rider @ `58475abcd` (23 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **Switch on only.** Any Gate Rider question, 1024x768 and 768x1024; also 1366x768 with the reference sheet open | "Stretch" is cut to "Stretc" by its own − button, and "Peg 1", "Peg 2", "Peg 3" break onto two lines | yes | student, visitor | `src/tools/gateRider/gateRider.css` (.gr-steppers, .gr-name) | made-up lesson, made-up student |
| **Switch on only.** Any size, just after Submit | "The cart stopped." or "Every gate cleared." shows while the cart is still rolling, up to 3 seconds | yes | student, visitor | `src/tools/gateRider/GateRider.jsx` (.gr-result) | made-up lesson, made-up student |
| **Switch on only.** Any size, during a ride | Where the track is above or below the picture, the cart slides along the edge with no track under it; after a right answer it can end half cut off in the corner | yes | student, visitor | `src/tools/gateRider/gateRiderScene.js` (cartAt) | made-up lesson, made-up student |
| **Switch on only.** Right answer, 1366x768 (1024x768: a sliver shows) | The platform's "Correct! This question is complete." is behind the bottom bar, which grows a second row when a question closes | yes | student, visitor | `src/tools/gateRider/GateRider.jsx`, patch 6; the bar is shared | made-up lesson, made-up student |
| **Switch on only.** 844x390 | The "+" of Peg 2 and of Stretch is off the right side, with p(…) at each gate and part of "Start over"; no sideways scroll reaches them. Work View shows them all | yes | student, visitor on a phone | `src/tools/gateRider/gateRider.css` (columns change at 760px of window, not of the tool's own width) | made-up lesson, made-up student |
| **Switch on only.** 390x844, after Submit | The top of the picture is behind the "tries left" label; after the first miss the result is below the edge; after the last miss the closed card shows while the cart is still rolling; after a right answer the cart ends out of sight | yes | student, visitor on a phone | `src/tools/gateRider/GateRider.jsx`, patch 6 | made-up lesson, made-up student |
| **Switch on only.** Reduced motion, 1366x768, three misses on one question | Only the first line of the closed card shows; the page does not go on to the rest | yes, for a visitor with reduced motion on | student, visitor | `src/tools/gateRider/GateRider.jsx`, patch 6 (what comes next is read before the question has closed) | made-up lesson, made-up student |
| **Switch on only.** 200% text, 1366, 1024 and 390 wide | "Peg 1" to "Peg 3" and "Stretch" are covered by the − buttons; the numbers on the pegs are cut; after a miss the picture is under the task box | yes, if text size is shown | student, visitor | `src/tools/gateRider/gateRider.css` | made-up lesson, made-up student |
| **Switch on only.** 390x844, Submit before anything is moved | Nothing seems to happen; "Nothing has been moved yet…" is below the edge (it is said to a screen reader). At 844x390 half of it shows | yes, on a phone | student, visitor on a phone | `src/tools/gateRider/GateRider.jsx` (.gr-note) | made-up lesson, made-up student |
| **Switch on only.** 390x844 and 768x1024 | The numbers and gate names in the picture are about 7 to 8 pixels high | no | student, visitor | `src/tools/gateRider/gateRider.css` (.gr-number, .gr-gate-words) | made-up lesson, made-up student |
| **Switch on only.** The first question, any size | Nothing on the screen says how to begin: that a peg slides, or what a gate is. The three steps are behind the Notes button | yes | student, visitor | `src/tools/gateRider/GateRider.jsx` (STEPS, drawn by the shared TaskCard) | made-up lesson, made-up student |
| **Switch on only.** Five gates, 1024x768 | "Sound: off" is under the bottom bar until the page is scrolled; one fact takes two lines | no | student, visitor | `src/tools/gateRider/gateRider.css` | made-up lesson, made-up student |
| **Switch on only.** Closed question, any size | "The track" breaks onto two lines beside the polynomial, though there is room | no | student, visitor | the shared closed card draws it; the label is patch 7's | made-up lesson, made-up student |
| **Switch on only.** After a miss, any size | The missed fact is written three times: in the list, under "The cart stopped.", and after "Focus on:" | no | student, visitor | `src/tools/gateRider/GateRider.jsx` (.gr-why) beside the shared result line | made-up lesson, made-up student |
| **Switch on only.** Last miss, by keyboard or screen reader | Only "That was your last try (3 in all)." is said, not which fact was missed; and while the cart rolls the focus is on the closed card, which is still below the edge | no | student using a screen reader or keyboard | `src/tools/gateRider/GateRider.jsx`; the words are the shared card's | made-up lesson, made-up student |
| **Switch on only.** On a phone, Notes, step 1 | It says to slide a peg "with the arrow keys"; a phone has none | no | student on a phone | `src/tools/gateRider/GateRider.jsx` (STEPS) | made-up lesson, made-up student |
| **On main today.** After any miss, before the answer is changed | "This is the same answer as your last try. Submitting it again uses another try." shows under the tool at once, though the student has not tried again | no | student, visitor | `src/platform/student/submitCost.js:138` | made-up lesson, made-up student |
| **On main today.** Reference sheet, any size | "× Close" runs over the right edge of its own button | yes | student, visitor | not traced | made-up lesson, made-up student |
| **On main today.** Graphing calculator, 1366x768 | It opens over the tool's controls and Submit; it can be moved | no | student, visitor | not traced | made-up lesson, made-up student |
| **On main today.** 844x390, and 200% text at 1366 and 1024 wide | In the lesson's top bar, "Question 1 of 4" is cut by "Previous", and "More" reads "Mo…"; at 200% on a 390 phone "Show progress" is cut off | no | student on a phone or with large text | not traced | made-up lesson, made-up student |
| **On main today.** Scratchpad opened from a tool question | "Current question" says "Gate Rider work in progress." and not the question | no | student, visitor | `src/QuestionEngine.jsx:1812` | made-up lesson, made-up student |
| **On main today.** Lesson opened, or Next question used, by keyboard | The focus goes to the top of the page, so it takes 8 presses of Tab to reach the tool. The new question is said | no | student using a keyboard | not traced | made-up lesson, made-up student |
| Any tool question answered right, 1366 by 768 (same page) | "Correct! This question is complete." appears under the tool, and the page scrolls so the top of the picture goes under the pinned task (for Gate Rider, patch 6 keeps the picture; see the walk's row on "Correct!"; not looked at in other tools) | no | student, visitor | `src/platform/student/attemptResultsReveal.js:37` | made-up question |

### lane-demo-evidence-screens @ `30309a609` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Home (today's view) and the live room, the badge by each student | "Establishing Baseline" for everyone, however much they have done: the levels are not loaded there | yes | teacher, visitor | `src/components/common/StudentPerformanceBadge.jsx:54` | demo school on `main` `2e9ff54b9`, not the preview's own build |

### lane-ll-audit-student-polish @ `5fc9337d0` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| The screen shown when an account does not load | The heading "MathMaster could not load your account" takes two lines, and the lines overlap | yes | student, visitor | `src/app/shell/SessionGate.jsx:26` | the rig's made-up school, main `2e9ff54b9` with row 33 |

### lane-polish-row-167-action-center-phone @ `dc2d556a2` (11 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **1.** A question, wrong on the last try, in dark mode | "Incorrect — review below" is pale pink on pale pink and cannot be read (contrast 1.4). Its background is a fixed light colour. "Almost" is built the same way (read in the code) | yes | student, visitor | `src/QuestionEngine.jsx:4073` (file held by pull requests #923 and #925 and the accessibility lane; none of the patch files I searched changes this line) | a choice question with one try |
| **2.** The same, on a phone, light or dark | The page moves down to the solution, so "Incorrect" is out of sight above the work at 390 and 360 (and at 768 upright: seen later). The first thing seen is "This question is closed" | yes | student, visitor | the same | the same |
| **3.** Sign-in, "First time here?", PINs that differ or a wrong class code, at 360 or with text at 200% | The message is above the screen, so pressing "Set my PIN and sign in" seems to do nothing. At 200% every message I tried is out of sight. The same fault as P50 on a short laptop | yes | student, teacher | `src/LoginScreen.jsx`; pull request #928 scrolls to the error (read, not run). It does not do so for the notices, such as "First time here? Enter your class code" | the made-up class |
| **4.** Sign-in, teacher, "Reset password" with a long email, text at 200% on a phone | The sentence repeats the email, which does not wrap. The whole form is pushed off the right edge and cut | no | teacher | `src/LoginScreen.css:475` (pull request #928 changes the page, not this rule that I saw) | an invented address of 26 letters |
| **5.** Administration, Classes & rosters, a class's list, text at 200% on a phone | The card is wider than the screen: teacher's name, "Move to" and "Remove from class" are cut at the right, and the page does not scroll sideways | no | administrator | `src/components/admin/ClassesAdmin.jsx` (held by polish fixes, polish top twenty, first release readiness and district roles) | a class of 6 |
| **6.** Any question at 360 | "Show progress" drops to a row of its own. With the task and the tools, about 400 of 740 pixels are left for the work. Seen before in the new view only | yes | student | `src/app/student/assignmentWorkspaceView.jsx` (the integrator's file) | four question kinds |
| **7.** A question on a phone, Calculator open | It covers the answer box and most of the number keys. With text at 200% it covers nearly all the work and part of the task. It has a handle to move it | no | student | `src/components/CalculatorPanel.jsx` (held by classroom faults and the two student view frame lanes) | the same |
| **8.** A graph question, text at 200% on a phone | The instruction is a tall blue oval, with "0/2" run up against its words and its edge. The graph starts below the middle of the screen | no | student | `src/tools/graphing2/Graphing2.jsx:83` (file held by the accessibility, blank submit, grades 6 to 8 tools and question screen polish lanes) | "Graph the line y = −2x + 3" |
| **9.** Grades, a lesson's details, text at 200% on a phone | "CLASSWORK" sticks out of its box | no | student | `src/components/student/StudentAssignmentResult.jsx` (held by pull request #937 and the accessibility lane) | a closed lesson |
| **10.** Buttons under 44 pixels high on a phone | Sign-in: "First time here?", "Reset password" and "Back to Google" are 35. Administration: "Teacher View" is 27, "Log Out" 35, its tabs 40, and most buttons 38 to 42. The calculator's keys are 42 | no | student, teacher, administrator | the files above | none needed |
| **11.** Any student page, text at 200% on a phone | The student's name is cut to "Harper D…" and the period does not show | no | student | `src/components/student/StudentIdentityBar.jsx` (held by the accessibility lane) | an invented student |

## Eleventh gather, 07:21 UTC on 2026-12-23: 73 rows new since the tenth gather

### lane-review-teacher-first-hour @ `f4032d1a5` (22 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P71. Home, Live Class, a student who logs out within seconds of answering (S76) | "Behind — 0 answered", "Behind the class on questions, not necessarily on understanding", and a button "Confirm off-task", of a student who had just finished the Warm-Up | yes | teacher, visitor | `src/App.jsx` (the presence effect) | made-up class of six on the emulators |
| P70. Home, a new teacher's first morning, before any lesson exists | Six red tiles: "Not started", "Check the device and the sign-in", and "6 need a look" | yes | teacher, visitor | `src/platform/teacher/liveCoaching.js:61` | made-up class of six on the emulators |
| P69. Student's panel, "Recent class-session summaries" | "0 active min of 1 elapsed · 1 answered · 100% correct" | no | teacher | `src/components/teacher/StudentProfileDrawer.jsx:329` | made-up class of six on the emulators |
| P68. Grades, class list | Dev opened the lesson and worked 2 minutes without answering: "NOT STARTED", beside "Total 2m 1s" | no | teacher | `src/platform/teacher/assignmentProgress.js` | made-up class of six on the emulators |
| P67. Review assignment, dates, for a teacher who takes no late work | "The final late due date must be after the regular due date." There is no way to say "no late work": I set 11:00 PM and 11:59 PM | no | teacher | `src/components/teacher/preflightSteps.js:175` | made-up class of six on the emulators |
| P66. Assignments, on creating the first lesson with no Google Classroom | A warning comes before the good news: "MathMaster assignment published; Classroom needs a mapping", "no saved Google Classroom mapping matches Period 3" | yes | teacher | `src/app/teacher/workspaceAssignmentActions.js:642` | made-up class of six on the emulators |
| P65. Assignments, "Paste AI Assignment" when the browser is not allowed to read the clipboard | "Could not read the clipboard. Failed to execute 'readText' on 'Clipboard': Read permission denied." No box to paste into instead | yes | teacher | `src/AssignmentIntakeBase.jsx:257` | made-up class of six on the emulators |
| P64. Student, exit ticket | Before it opens: "Score shows after your teacher releases it". On submitting: "Correct! This question is complete." or "Incorrect" at once. The Review said "DOL · 1 attempt · afterAssignmentSubmit" | no | student, teacher | `src/app/student/assignmentWorkspaceView.jsx:1338` | made-up class of six on the emulators |
| P63. TEKS & Mastery after a teacher raises a score | Ben's Classwork was set from 0% to 50% (it wrote the override, and an audit line "0% → 50% · Partial credit awarded"). Grades says 50%; Mastery still says A.11A "0% Did Not Meet", "Record 0% · Needs Attention", that day and the next | no | teacher | not traced: it may be meant, but nothing says so | made-up class of six on the emulators |
| P62. TEKS & Mastery, Item Analysis | "Q2 · multiAnswer", "developing · B2", purpose "independentPractice" for the Classwork and the exit ticket too. Three of the lesson's four questions; the Warm-Up is left out and nothing says so (its standard is 8.2B) | yes | teacher, administrator | `src/TexasStandardsDashboard.jsx`, `functions/shared/questionMetadata.mjs:22` | made-up class of six on the emulators |
| P61. Home, Live Class, any student's tile | "Working · Q3" above "PRACTICE Q1": one question, two numbers. And the question as code, "Simplify $\sqrt{ {{N}} }$." (finding 12) | yes | teacher, visitor | `src/livePresence.js:327` | made-up class of six on the emulators |
| P60. Grades, Details, "Inspect Response / Override Grade", before any teacher has touched the grade | "Automatic result: Incorrect / 0% · Teacher-assigned result: Incorrect / 0%". No teacher assigned anything. Also "Audit History: Unavailable" for "nobody has changed it" | yes | teacher | `src/components/teacher/StudentResponseInspector.jsx:45` | made-up class of six on the emulators |
| P59. Action Center, the day after | One row: "Finalized grades are ready in Grade Transfer.", column "Authoritative workflow", button "Open Grade Transfer". No screen has that name; the menu says "Grade Export". Nothing about Fay and Dev, who did nothing, or Ben at 30%. After exporting: "Exported package still needs upload acknowledgement." | yes | teacher | `src/platform/teacher/teacherActionCenter.js:188`, `src/components/teacher/TeacherActionCenter.jsx:20`, `:78` | made-up class of six on the emulators |
| P58. Class & Bell Schedule: type a period's start and end, leave "Meets" empty, save (S75) | "A/B schedule saved. DOL windows now use the selected A/B day…" It wrote the times with `enabled:false`, so nothing changed: Home said "0 classes today" and the Warm-Up never opened. I did this by mistake and lost five minutes | yes | teacher | `src/app/teacher/controls/classSettingsControls.js:66` | made-up class of six on the emulators |
| P57. Next day, Home, usual view | Nothing says what came back. "No active assignments for Algebra I — 3rd Period.", yet the tiles still show yesterday's closed lesson: "DOL Q1 · Simplify $\sqrt{ {{N}} }$.", "Disconnected", "Ask to Present". "6 need a look" | yes | teacher | `src/TeacherHome.jsx`, `src/components/teacher/LiveClassMonitor.jsx` | made-up class of six on the emulators |
| P56. Next day, Home, new view, class in session (S71) | "6 need you", "0 not started", "6 all here"; the list under it says "Not started" three times and "Disconnected" three times. Ben is signed in and reading his grades: "Not started". "Grading: Nothing waiting", with a lesson closed overnight, two students who did nothing and grades ready to export | yes | teacher, visitor | `src/platform/teacher/nextView/homeModel.js:105`, `src/components/teacher/next/NewTeacherHome.jsx:155` | made-up class of six on the emulators |
| P55. Next day, the closed lesson's details, "Show who can recover" (S72) | "Recovery readiness. Ready: a student who needs it can recover the Warm-Up and the DOL with fresh questions." Under it, both lines: "0 unlocked", "6 closed". Nobody can | yes | teacher | `src/platform/recovery/recoveryReadinessCopy.js:64`, `src/components/teacher/AssignmentHub.jsx` | made-up class of six on the emulators |
| P54. TEKS & Mastery beside Analytics and the student's panel, the same minute (S73, S74) | Mastery: Ada A.11A "100% Meets", "Record 100% · Secure"; Ben "Did Not Meet", "Needs Attention". Analytics, of Ada: "0 of 12 pieces of classifying evidence so far. Not placed". Cleo's panel: "SKILLS WITH EVIDENCE 0", "No cognitive-demand evidence yet." | yes | teacher, administrator | `src/TexasStandardsDashboard.jsx`, `src/platform/teacher/instructionalGroups.js:88`, `src/components/teacher/StudentLearningProfileView.jsx:146`. Cause: see "What came of the ten" | made-up class of six on the emulators |
| P53. Grade Export's files beside Grades | Grades shows Cleo "—" for Practice and DOL: "The 2 unanswered questions are missing evidence, not wrong evidence." The files send 0 for both (`Practice.csv`: `910003,0`; `DOL.csv`: `910003,0`). Dev, who opened the lesson and answered nothing, gets no line at all | yes | teacher | `src/platform/teacher/gradeEvidence.js:270`; the files, `gradeTransferModel.js` | made-up class of six on the emulators |
| P52. Grade Export, after the final deadline, Export (S70) | The lesson's row says "Held back, excused or needing review (2)": "Fay Lund: No finalized canonical grade", "Dev Okoro: No finalized canonical grade". The window that asks to confirm says "HELD BACK None". The four files then hold four students of six, and the MANIFEST names nobody left out | yes | teacher | `src/components/teacher/GradeTransferCenter.jsx:1009`, `src/platform/gradeTransfer/gradeTransferModel.js:324`, `:471` | made-up class of six on the emulators |
| P51. Home, Live Class, the line above the tiles, and Ben's tile (S69) | "4 of 6 present students working · 2 need a look · class average 100%" while Ben has every question wrong. His tile: "0 of 4 answered" after three submitted answers, in no red, and he is not in "Attention". Only a finished question counts as answered, and only students with enough finished questions count in the average | yes | teacher, visitor | `src/livePresence.js:191` (`countQuestionStates`), `:373`; the line is `LiveClassMonitor.jsx:1173` | made-up class of six on the emulators |
| P50. Home, Live Class, while a student who finished two sections has logged out (S69) | Cleo has Warm-Up and Classwork at 100%. Her tile is red: "Not started", "No assignment open", "Has not started. No activity recorded for this assignment. Check the device and the sign-in before assuming this is about the mathematics." It wrote nothing wrong: Grades has her 60% | yes | teacher, visitor | `src/App.jsx` (`clearLiveStatus` deletes `presence/<id>` on leaving a lesson), `src/livePresence.js:239` | made-up class of six on the emulators |

### lane-review-accessibility @ `5f756cc14` (10 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Row | On the preview's build |
| P36 | **Changed:** no student is "Name unavailable" there (0 found). That part of the row falls; the looks and the missing title stand |
| P46 (F58) | **Stands:** the button says "Give Class Points to Avery Price", the window "Award this student, Name unavailable · ID 910025" |
| P47 | Stands: "stepAlgebra", "gradeLevel · B3", "guidedPractice" |
| P48 | **Not seen there:** the preview's buttons are already styled, by patches main does not have. Stands for main |
| P49 (F56) | Stands, and is wider: "Distributing to Solve" and "Remainder & Factor Theorems" were not on the page that opened |
| P51 | **Narrower:** the classic view only. In the new teacher view the headings have room |
| P57. New teacher view, Families, Points & passes, "Add a reward" | The new form opens already showing a red error, "Give the reward a name.", before anything is typed, and the button that was pressed slides out of sight below (F61). | yes | teacher, visitor | src/components/rewards/ClassRewardCatalogEditor.jsx:248 | the made-up demo school, the preview's own build |
| P58. New teacher view, Class, Attendance, the first mark of the day | "Attendance correction saved. The prior mark stays in the record; any earned extension was reconciled." There was no prior mark: the student was "Not marked". It comes up for every student marked. | yes | teacher, visitor | src/app/teacher/controls/attendanceExtensionControls.js:253-256 | the made-up demo school, the preview's own build |
| P59. Class page and TEAMS, Files (CSV) | A column of buttons that all read the same: "View Grades" for each of 12 students, "Open grades" for each of 17 lessons. | no | teacher | src/ClassesWorkspace.jsx:281; src/components/teacher/GradeTransferCenter.jsx:194 | the made-up demo school, the preview's own build |

### lane-polish-fixes-question-screen @ `7cc850fa2` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Grades, See results, Continue Exit ticket Recovery, laptop | The "2 Recovery opportunities" notice sits over the end of the page and covers Submit until it is closed | yes | student | not traced | the repo's made-up Recovery student, 1366 by 768, main `2e9ff54b9` |

### lane-audit-two @ `8440961da` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Case review, "What needs attention?", an assignment that is not open yet | Its status reads "Scheduled · still open" | no | teacher | `src/components/teacher/caseReview/CaseAttentionTab.jsx`, the Status cell; on main today | a made-up case with one scheduled lesson, the tab on a test page |

### lane-worksheet-whole @ `8119301cc` (4 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| The worksheet, any question | The box for the work is meant to have writing lines, and prints empty | no | teacher, student, visitor | `src/platform/resources/assignmentWorksheetPdf.js`, `linedWorkspace`; patch 13, for the owner to decide | any built-in lesson |
| Any worksheet PDF, answer boxes | The boxes are written to have ruled lines, and print empty | no | student, teacher | same file, `linedWorkspace`; patch 13, for the owner to decide | same |
| Any worksheet made while the site is in the dark theme | The lesson's title is near white on white | yes | teacher, student, visitor | `src/platform/resources/assignmentWorksheetPdf.js`, `pageNode`; fixed by patch 4E | any lesson |
| A label with an exponent to find, "x^5 · x^3 = x^?" | The question mark stands on the line: "x?". Paper and screen | no | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`; paper fixed by patch 4E, the screen told to its lane | built-in lesson L3_Rational_Exponents |

### lane-polish-top-twenty @ `493cf4acb` (5 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| AF-11. Evidence & mastery access, Check, with 5 records to update | "Not ready — finish assigning teachers of record, then run this again", in red, though it has just said that no class is without a teacher. What is needed is the button beside it, Backfill record access | yes | administrator | `src/components/admin/ClassesAdmin.jsx` | made-up work on the emulator rig |
| AF-12. Combine with another account, two accounts with work | The table heads break inside words: "Assignmen / t", "accoun / t" | no | administrator | `src/components/admin/CombineAccountsDialog.jsx` | made-up work on the emulator rig |
| AF-13. Students' own assignment controls | Times in computer form: "Waiting for 2026-12-24 to end (2026-12-25T06:00:00.000Z)". "1 assignments would be stripped" | no | administrator | `functions/shared/overrideRetirementGate.mjs`, `src/components/admin/StudentControlsMigrationCard.jsx` | made-up work on the emulator rig |
| AF-14. Sign-in, teacher or student, Continue with Google, where the network refuses Google's script | "Firebase: Error (auth/internal-error)." and no window. Seen here because the rig refuses every outside address; a school filter that refuses the same address should show the same | yes | student, teacher | `src/auth/authService.js` | made-up project on the emulator rig |
| AF-15. Pre-production reset, after "Lock Bulk Reset for Production" | The page says the reset is locked, and under it still shows a red box "What will be permanently deleted", a phrase to type and the reset button, switched off. The live school never sees those: there only the lock is drawn | no | administrator | `src/components/admin/PreproductionReset.jsx` | made-up project on the emulator rig |

### lane-demo-evidence-screens @ `08ca95c08` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| "Grade Transfer", for the page the menu calls Grade Export: the held Recovery mark in the Gradebook and the Recovery audit's sentences; the question editor's note on new weights; TEAMS sync errors; Practice Pass and Class Points messages; errors from saving an export | A name the menu does not have | no | teacher, administrator, visitor | `src/app/teacher/gradebookTabView.jsx:213`; `src/platform/recovery/teacherRecoveryAudit.js:169`, `:170`, `:187`, `:321`; `src/AssignmentQuestionEditorBase.jsx:637`; `src/platform/gradeTransfer/teamsSyncBridge.js:64`, `:104`, `:105`; `functions/shared/rewardGrants.mjs:111`, `:140`; `functions/gradingFunctions.js:3856`, `:3917`, `:3924` | none: read in the code of `main` `2e9ff54b9`, not seen on screen |
| Action Center, a grade export row after the export, before it is marked uploaded | "Exported package still needs upload acknowledgement." Our words, not a teacher's | yes | teacher, visitor | `src/platform/teacher/teacherActionCenter.js:188` | seen by the teacher first hour lane, the real app on the emulators, `main` `2e9ff54b9`; not seen by me |

### lane-secure-test-squeeze @ `51710ce99` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Phone, ordinary assignment, press References | The sheet covers the whole question, so formulas and numbers are never seen together | no | student | `src/components/assessment/AssignmentReferenceSheet.jsx` (patch `ASSIGNMENT-SHEET-ON-A-PHONE`) | made-up lesson |
| The same sheet, phone, text at 200% | A long formula runs past the right edge of the sheet | no | student | the same file | made-up lesson |

### lane-polish-student-screens @ `fdd08e222` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| My Math Path, an answer the server marks wrong, with several boxes | It does not say which box was wrong: the server does not send that to this screen (row 287, what is left) | no | student | `functions/mathPathFunctions.js`, the reply to an answer | none; read in the code |

### lane-ll-audit-student-polish @ `cfe07e09d` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| My Math Path, the skill cards | "Transformations of exponential and logarithmic graphs" says Start in session 1 and COMING SOON, "Practice for this skill is being prepared", lower on the same page. **Seen again on the preview's own build** (`claude/preview-new-student-view` @ `19a69d6a`, phone width, both views): seven COMING SOON cards beside four Start buttons, so a visitor does see it. Whether it happens with a filled question bank is still not checked | yes | visitor; student not known | `src/platform/path/pathMap.js:200` | Devon Hale and Yael Castillo, the preview's students |
| Read aloud and screen readers, any question with an open interval among its choices | (0, 5) is spoken as "the point 0, 5", while [0, 5) beside it is spoken as an interval. Found while reading the interval patch, by running the app's own wording code; not heard on a screen | no | student using Read aloud or a screen reader | `src/platform/language/mathSpeechLabel.js` | made-up intervals; no build needed |

### lane-ll-audit-demo-school @ `2e543334b` (11 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **All eight patches.** The tab opened by Start fresh, reloaded | The whole day begins again, and everything done so far is gone, because its address keeps `reset=1` | yes | visitor | `teacherQuery({ fresh: true })`, `scripts/lib/demoSchoolPreviewPage.mjs` | whole school |
| **All eight patches.** Today's view, Home → Live Class | "class average 100%", while Class grid shows 15 to 29 for the same lesson, which nobody has finished | yes | teacher, visitor | not found | Algebra II, Period 3 |
| **All eight patches.** Class → Attendance, Period 3 | "0 late, 30 not marked", while Conduct has two tardies and Home says "30 all here" | yes | teacher, visitor | no attendance records in the school | Yael Tran, Wren Quade |
| **After slice 4.** Families → Failure notices, a class linked but not read | "TEAMS has not been read for this class", then "No student is below 70 in TEAMS". It cannot know. **The real product's words** | yes | teacher, visitor | Failure notices screen | Algebra II, Period 3 |
| **After slice 4.** TEAMS → Files (CSV), Factoring Polynomials | "112 finalized grades · exported 1 time · No finalized grade could be produced yet". Two students who did nothing cause it. **The real product's words** | yes | teacher, visitor | `src/platform/gradeTransfer/gradeTransferHistory.js` line 249 | Emery Hale, Quinn Ibarra |
| **After slice 4.** Class page against Readiness | "Inclusion supports 0" beside "Students with supports 1". They count different things. **The real product's words** | yes | teacher, visitor | not found | Oakley Garza |
| **After slice 4.** Class → Attendance, Period 1 | "0 late, 12 not marked", while Conduct has two tardies and Home says "12 all here" | yes | teacher, visitor | no attendance records in the school | Blake Ortiz, Harper Sato |
| **After slice 4.** Mastery → Goals, "Class work on this skill" | Two lessons opened at the weekend: Saturday Dec 12 and Sunday Dec 13 | no | teacher, visitor | `demoSchoolStates.js` release dates | Algebra I and II |
| **After slice 4.** Class grid, Algebra I, Period 1 | Today's lesson shows 5 and 0 for students who have only done the Warm-Up, beside 90s | yes | teacher, visitor | an unfinished lesson's grade so far | Period 1 |
| **After slice 4.** Setup → Schedule | Period 1's normal time is 7:30 AM. Today it meets at 10:55, "modified today" | no | teacher, visitor | `demoWork/classroom.js` | Period 1 |
| **After slice 4.** Oakley → Assignments, "What this student received" | "40 questions delivered, none adapted", beside "MOD · Reduced mathematical complexity" | yes | teacher, visitor | true of the records | Oakley Garza |

### lane-polish-row-167-action-center-phone @ `05f279267` (10 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Class & Bell Schedule, on a phone: the bell times | Start and end times are off the right edge. **Cured by `BELL-SCHEDULE-PHONE`, held** | yes | teacher | `ClassScheduleSettings.jsx:32` | the plain test school |
| Class & Bell Schedule, on a phone: Course & rigor by class | Each class's course level is off the right edge | yes | teacher | `ClassCourseSettings.jsx:16` (held by the polish top twenty lane) | the plain test school |
| Weekly Path, on a phone | The weekly goals table is cut after "Complete" | yes | teacher | `WeeklyPathControls.jsx:260` (held, see above) | the plain test school |
| Analytics, on a phone | The strand table's figures are off the edge | yes | teacher | `src/components/analytics/DistrictAnalyticsView.jsx:8` (held, see above) | the plain test school |
| Secure Exams, on a phone | The Test progress and proctor tables are cut. With no rows, even "No students are assigned this Test Cycle yet" is cut | yes | teacher | `TestCycleControls.jsx:849`, `ProctorLiveMonitor.jsx:48` (held, see above) | the test school with `innerScreens=1` |
| Review before assigning, Delivery, on a phone | The "Adaptive preview by question" table is cut at "Developing": 294 of 620 pixels show, and nothing says it scrolls. The same fault as row 167 | yes | teacher | `src/components/teacher/AdaptivePreview.jsx:66` (held by pull requests #925 and #928) | a lesson file from the repository |
| Home, the live room, a student's tile, at 360, 390 and 768 | The lesson's name is cut to "Systems of Equations…", so Lesson 2 and Lesson 3 read the same | yes | teacher | `src/components/teacher/LiveClassMonitor.jsx:263` (held by pull request #926) | the test school with a full class |
| Review before assigning, every step, on a phone | The assignment's name is cut in the blue bar, and the file's name after it does not show | no | teacher | `src/components/teacher/LessonPreflightModal.jsx:2680` (held by pull requests #901, #923, #926 and #928) | a lesson file from the repository |
| Review before assigning, every step, on a phone | The bar at the foot, with two sentences and two buttons, takes about a quarter of a 740 pixel screen, so little of the review shows at once | no | teacher | the same file | the same |
| Parent Contacts, Record contact, at 360 | The two date boxes stick out of their card's right edge by 3 pixels | yes | teacher | `src/components/teacher/ParentContactCenter.jsx:161` (`PARENT-CONTACTS-FORM`, in landing file 04, changes this form; not checked whether it cures this) | the plain test school |

### lane-ll-audit-row-167 @ `d1f61e389` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Action Center, Status set to Completed | A finished retest is not listed: its rows are left out before the Status choice is applied | no | teacher | `src/platform/teacher/teacherActionCenter.js:193` | a retest record with stage "passed" |
| Class & Bell Schedule on a phone (menu, Class & Bell Schedule) | Start and end times are off the right edge. `BELL-SCHEDULE-PHONE` cures it | yes | teacher | `src/components/teacher/ClassScheduleSettings.jsx`, `PeriodTable` | the test school's bell times |

## Tenth gather, 06:18 UTC on 2026-12-23: 101 rows new since the ninth gather

### lane-goal-setting-build @ `42b88c57b` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher: Weekly Path, "Sessions per week", choose 5 or 6 for a regular class; then a student opens My Math Path and presses Start session 1 | The student reads "This skill could not start. This weekly commitment has not been assigned yet." and can start none of the week. The teacher sees 0% for everyone, and no reason | yes | teacher; student | `src/App.jsx:2282` (main `e9327740ce0d`). Raised to the integrator | made-up school on the emulators, in the browser |
| Teacher: Weekly Path, change something for one class, then move to another class | The second class shows the FIRST class's settings, and the next click saves them all onto it: due day, readiness, intervention mode | yes | teacher | `src/components/teacher/WeeklyPathControls.jsx:79`. This lane's held patch `WEEKLY-PATH-SETTINGS-STAY-WITH-THEIR-CLASS` | made-up school on the emulators, in the browser |
| Teacher: Weekly Path, "Who selects the standards", choose "You select every session" | No screen lets the teacher pick the skills, and nothing says so. MathMaster goes on choosing. (This row first said the class gets no sessions; that was wrong) | yes | teacher | `src/components/teacher/WeeklyPathControls.jsx:173`. This lane's held patch `WEEKLY-PATH-NO-EMPTY-CHOICE` | made-up school on the emulators, in the browser |

### lane-solver-anywhere-design @ `464f8c3e1` (25 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **switch on only; mended in 5F.** The solver's "Your equation" box: type an answer above, open the solver, type an equation, press Enter twice | The first Enter jumps to Submit; the second submits the question. A try is spent on a student who meant Start | yes | student | `src/QuestionEngine.jsx:3941` takes Enter from any one-line box in the question; the panel's box is one | the demo lesson, 3(w + 3) = 2(w − 8), answer 99 |
| **switch on only.** Assignment review, step 3 Delivery: tick "Solve it step by step" on Solving Linear Equations (M3 T1 L1) | It can be ticked, but none of that lesson's 37 questions will show the button, and nothing says so. Only 16 built-in questions take it | yes | teacher | `src/components/teacher/SolverSupportSetting.jsx` | that built-in lesson, imported |
| **switch on only.** Tick it, save, open View as Student | The button never appears in a teacher's preview, so a teacher cannot see what they turned on | yes | teacher | `solverSupportCandidate.js` (`executionScope`) | the same lesson; on a question that takes the solver this is read from the code, not walked |
| **on main today.** Any number box in dark mode, empty | The example "-7" is as bright as a typed answer, so an empty box looks answered. The solver's "Simplified expression" box too. In light mode it is grey | yes | student | `src/index.css:208` to `219`; not traced | an empty box beside one with −7 typed: `walk-dark-example-looks-typed.png` |
| **switch on only; mended in 5F.** Open the solver at 200% text, 1366x768 | The equation box opens under the pinned "Your task" card; what the student types is hidden | yes | student | `SolverSupportPanel.jsx` (it scrolls to Start, not to the box) | the demo lesson, 3(w + 3) = 2(w − 8): `walk-large-text-equation-box-hidden.png` |
| **on main today.** Any question at 200% text, 1366x768 | The pinned bars at the top and the bottom leave about a third of the screen for the work. The step solver's equation slides under "Your task" | yes | student | not traced | the step solver, 3w + 9 = 2w − 16 |
| **on main today.** Any question at 200% text on a phone (390x844), scrolled down | The tool bar at the bottom is cut in half by the menu, which wraps to two rows; the end of the question is cut off under the top bar | yes | student | not traced | the same |
| **switch on only.** Submit a second try with the solved board still open | The screen no longer says "done with help", and the try is recorded as the student's own work, with the solved answer still showing | no | student, teacher | built this way until the owner answers the second-try question | the demo lesson, 3(w + 3) = 2(w − 8) |
| **switch on only.** A teacher looks for who used the solver | Nothing on a teacher screen says a question was done with help, though the student is told it counts that way (audit three found it; not walked again) | yes | teacher | a later slice | none |
| **switch on only.** Solve 3w + 9 = 2w − 16, keeping each step as written | The board says "solved" over 3w − 2w = −9 − 16, but the panel shows no result and does not say "done with help". The letter-alone patch settles it | yes | student | `SolverSupportPanel.jsx` (`solverSupportResult`) | the demo lesson, 3(w + 3) = 2(w − 8) |
| **switch on only; mended in 5F.** Press Start on a phone (390x844) | The page does not move: only the + − × ÷ buttons show, and the equation is below the screen | yes | student | `SolverSupportPanel.jsx` | the demo lesson, 3(w + 3) = 2(w − 8) |
| **switch on only; mended in 5F.** Press Start with the keyboard | The keyboard's place is lost: a screen reader is back at the page, not on the board. The next Tab does reach the board | no | student | `SolverSupportPanel.jsx` | w + 9 = −16 |
| **on main today.** The step solver by keyboard, after placing a move on both sides | The same loss. The message says to Tab to a term, but from there Tab went to other parts of the page and did not reach one in 20 presses | no | student | `src/StepByStepAlgebraCore.jsx`; the 20 presses were in the solver panel, the lost place on both | w + 9 = −16 |
| **switch on only; mended in 5F.** Close the solver, then open it again | The equation and every move are gone, with no warning; the question still counts as done with help | yes | student | `SolverSupportPanel.jsx` | w + 9 = −16 |
| **switch on only.** Make a move, then look for Undo | Undo in the tool bar stays grey for solver moves. The panel's only way back is Start over. In a lesson's own step solver, Undo works | yes | student | not traced | the demo lesson, 3(w + 3) = 2(w − 8) |
| **switch on only.** Submit a wrong answer with the solver open | "Not quite" is drawn under the solver, a whole board away from the answer box it speaks of | no | student | `src/QuestionEngine.jsx` | 99 |
| **switch on only.** The board's messages in the solver | "cancel them directly — hints are off", while a Hint button sits right below | no | student | `src/StepByStepAlgebraCore.jsx:1686` | the demo lesson, 3(w + 3) = 2(w − 8) |
| **on main today.** The step solver where hints are off | "Cancellation is active directly on the equation." No student would know what to do | yes | student | `src/StepByStepAlgebraCore.jsx:3160` | the demo lesson, 3(w + 3) = 2(w − 8) |
| **on main today.** The step solver, before a move | "Choose an operation. The value field will activate automatically." It reads like a note to a programmer | no | student | `src/StepByStepAlgebraCore.jsx:3280` | the demo lesson, 3(w + 3) = 2(w − 8) |
| **on main today.** The step solver, under the equation | A thick grey line, meant as a balance beam, looks like a stuck scroll bar | no | student | `src/StepByStepAlgebraCore.jsx:3172` | the demo lesson, 3(w + 3) = 2(w − 8) |
| **on main today.** The step solver at 200% text on a phone | "LEFT SIDE" and "RIGHT SIDE" are covered or cut off, and the equation is smaller than the words around it | no | student | not traced | 3w + 9 = 2w − 16 |
| **switch on only.** The solver's box with "w =" typed | "MathMaster could not read what you typed for the right side yet. Enter only the expression for that side, without an equals sign." The box asks for a whole equation | yes | student | `setupCheck.js` passes on the shared message | "3w+9=" |
| **switch on only.** The solver's box with w + 1 = w + 2 | Start is offered for an equation that has no solution | no | student | `setupCheck.js` | w + 1 = w + 2 |
| **switch on only.** The setting's explanation in the assignment review | Seven sentences of small grey print under one tick box, with a blank line's space inside the box | no | teacher | `SolverSupportSetting.jsx` | the same lesson |
| **on main today.** Assignment review, bottom bar | "Back to Creator" is a plain grey browser button beside a styled blue one; clearest in dark mode | yes | teacher | `src/components/teacher/LessonPreflightModal.jsx` (not traced) | the same lesson |

### lane-recovery-turn-in-build @ `122921970` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Grades, Algebra II — Period 3, Remainder & Factor Theorems, Assignment details, Warm-Up & DOL Recovery | In green: "Ready: a student who needs it can recover the Warm-Up and the DOL with fresh questions." Now cut 7, held. The lesson closed on Dec 18, so nobody can. Press "Show who can recover" and the numbers right below say 30 closed and 29 closed (`recovery-turn-in-build/visitor-walk/15-hub-roster.jpg`) | yes | teacher, visitor | `src/platform/recovery/recoveryReadinessCopy.js:64` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Same place, press the Completed number | "Adler, Quinn. Finished. The higher of the original and the Recovery is recorded." The student's Recovery was 100% and 90% is recorded: the 90% cap is not mentioned. Now cut 9, held (`recovery-turn-in-build/visitor-walk/18-hub-roster-end.jpg`) | yes | teacher, visitor | `src/platform/recovery/teacherRecoveryRoster.js` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Same place, the list under "Ready" | "Warm-Up Q1: ready — its own Question Family", five times: our own word, which no visitor knows. Now cut 8, held | yes | teacher, visitor | `src/platform/recovery/recoveryReadinessCopy.js:32` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |

### lane-build-gate-rider @ `2e95de3be` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Gate Rider with its switch on, a question closed after the last miss, 1366 by 768 (local test page) | The student's own answer is labelled "The track the student built", words meant for the teacher | yes | student, visitor | `functions/shared/serverGrading/tools/gateRider.mjs:49` in patch 2 (this lane's own; fixed by patch 7) | made-up question |

### lane-coordinator-reports-design @ `fa9ad5c29` (6 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| New teacher view, Grading, Mastery, CCMR Readiness, a class | Names are "Kai Adler" here and "Adler, Kai" on Students, and they sit in the middle of a column whose heading is at the left | no | teacher, visitor | `src/components/teacher/CcmrDashboard.jsx`; `src/platform/teacher/ccmrReadiness.js` (name order) | yes, the demo school |
| New teacher view, Grading, Mastery, Demand & Complexity and CCMR Readiness | The heading is centred over the whole page and its paragraph over the left half, so they do not line up | no | teacher, visitor | `src/components/teacher/CognitiveDemandView.jsx`, `CcmrDashboard.jsx` | yes, the demo school |
| Analytics (new view: Grading, Readiness), under the cards | "Rates use only students with sufficient domain coverage; projections are instructional, not official exam scores." Program words, and with the lessons switch on they stand under three blank cards | yes | teacher, visitor | `src/components/analytics/DistrictAnalyticsView.jsx` | yes, the demo school |
| Analytics, the strand table | The rows are centred and the headings are at the left, so no column lines up | yes | teacher, visitor | `src/components/analytics/DistrictAnalyticsView.jsx` | yes, the demo school |
| New teacher view, Find (Ctrl K), type "TEKS & Mastery" | "Nothing matches that." The screen is there under Grading, Mastery | no | teacher | not known | yes, the demo school |
| New teacher view, Students, open a student | "No TEAMS average: the student's record is not in this class" near the top. Probably the demo's records, not the product; not traced | yes | teacher, visitor | not known | yes, the demo school |

### lane-demo-sample-work @ `985a346c1` (5 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| TEAMS → Files → Needs fixing | "112 finalized grades · exported 1 time · No finalized grade could be produced yet": the line contradicts itself, for a lesson two students never began | yes | teacher, visitor | not looked up | demo school, Factoring Polynomials |
| Class → Attendance → Class day before | All 12 students "Not marked" for yesterday | yes | teacher, visitor | no attendance records in the demo. Demo only; a next slice | demo school, preview `19a69d6ac` with these patches |
| Grading → Readiness | "1 unique students" | no | teacher | not looked up | same |
| Gradebook, any lesson | "RIGOR UNKNOWN" and "Establishing Baseline" beside a finished class | yes | teacher, visitor | known: the evidence lane, and decision 69 (B) | same |
| Class → Conduct | "MathMaster saves the time and sends each student's violations to the district's Campus Violation Tracker form": one district's own form, by name | yes | teacher, visitor from another district | `src/components/teacher/DisciplineTracker.jsx` | same |

### lane-polish-fixes-teacher-data @ `a6f7e0590` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Class, TEAMS, Families and Weekly Path, both views | 17 rows, ranked | see there | see there | in the table "The walk, ranked", at the top of this page | the demo school |

### lane-worksheet-whole @ `6d56b1633` (6 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| The worksheet, any question | The box for the work is meant to have writing lines, and prints empty | no | teacher, student, visitor | `src/platform/resources/assignmentWorksheetPdf.js`, `linedWorkspace`; fixed by patch 11 | any built-in lesson |
| Any worksheet PDF, answer boxes | The boxes are written to have ruled lines, and print empty | no | student, teacher | same file, `linedWorkspace`; fixed by patch 11 | same |
| Worksheet PDF, some relationship questions | The situation is printed twice, one copy above the other (3 questions) | yes | student, teacher | `assignmentWorksheetPdfModel.js`, `printableQuestionFromResolved`; fixed by patch 11 | same |
| Printed worksheet, a question whose first words are taller than page 1 has room for | With patches 3 to 9, page 1 holds only the sheet's title. With patch 10 the words start on page 1 | no | student, teacher | `src/platform/resources/worksheetPageFlow.js` | made-up lesson |
| Printed worksheet, a question about quadrants | The screen names the four quadrants on the graph; the sheet does not. No built-in question asks it | no | student | `src/platform/resources/assignmentWorksheetVisuals.js` | none |
| Printed worksheet, a question with graphs to choose from | The screen shuffles the graphs; the sheet prints them as written. Found by the first-hour review; fixed by patch 12 | no | student, teacher | `src/MultiAnswerGrader.jsx`, `candidateGraphs` | none |

### lane-polish-top-twenty @ `8ba61eaff` (11 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| AD-9. The same page, the audit log | Stored names in small letters: "sis student id set", "class archived" | no | administrator | the same | the in-memory test school |
| AF-1. Administration, any save on Classes & rosters or Accounts & sign-in | The answer appears at the top of the page, out of sight. Create a class: 2,538 px above the window. Reset PIN: 758 px. Grant a teacher: 1,716 px. Refusals too: "9 students are still in this class" is 2,564 px up, so Delete seems to do nothing | yes | administrator | `src/components/admin/ClassesAdmin.jsx`, `src/SignInAccess.jsx` | the made-up school on the emulator rig |
| AF-2. Roster migration check, Run migration, in a school with one class | It made a class for every period nobody has: 7 empty "Algebra I" classes with no teacher. The box says a run over a migrated school changes nothing. The check before it says "Classes created 7" and "Nothing was written" together | yes | administrator | `functions/accountsFunctions.js`, the migration plan; words in `ClassesAdmin.jsx` | the made-up school on the emulator rig |
| AF-3. Revoke a teacher who has a class | The class and its students keep that teacher, and nothing says so. Edit then shows "No teacher yet", and saving is refused: "Add them under Teachers first". No screen is called Teachers | yes | administrator | `src/components/admin/ClassesAdmin.jsx`, `src/SignInAccess.jsx`, the reply in `functions/` | the made-up school on the emulator rig |
| AF-4. Archive a class that has students | Its teacher signs in and reads "No classes yet. Create a class in Administration", over a live room that still says "9 need a look". Its student reads "Nothing assigned yet" | yes | administrator | Home and the student screens: not this lane's | the made-up school on the emulator rig |
| AF-5. Create a class with a name and period that exist | A second "Geometry, Period 2" is made without a word, and the two cannot be told apart | yes | administrator | `src/components/admin/ClassesAdmin.jsx` | the made-up school on the emulator rig |
| AF-6. Class & Bell Schedule, both saves | Course table: "Course settings saved. Honors preflight now follows these class designations." Bell times: a start with no end, and "Meets" not ticked, is saved in green | yes | administrator | `src/app/teacher/controls/classSettingsControls.js`, `src/components/teacher/ClassScheduleSettings.jsx` | the made-up school on the emulator rig |
| AF-7. Teacher accounts, Grant teacher access | "someone@nowhere can now sign in as a teacher." A slip in typing is accepted as readily as a good address | no | administrator | `src/SignInAccess.jsx` | the made-up school on the emulator rig |
| AF-8. Classes, Delete on an empty class | Gone on one click. Deactivating a student asks first; this does not | no | administrator | `src/components/admin/ClassesAdmin.jsx` | the made-up school on the emulator rig |
| AF-9. Accounts, Save class with nothing changed | "was moved to Algebra I, Period 1", the class they were in, and a line in the audit log | no | administrator | `src/SignInAccess.jsx` | the made-up school on the emulator rig |
| AF-10. Combine with another account | "District ID: changes from 9111366 to 9111366", "0 other assignments only on … are not touched" | no | administrator | `src/components/admin/CombineAccountsDialog.jsx` | the made-up school on the emulator rig |

### lane-demo-evidence-screens @ `70673ee82` (12 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Home (new view), a class with grades to export → the Grading card. On `main` only: cured by `P19-owed` | "Nothing waiting", with two lessons ready to export | yes, until that lands | teacher, visitor | `src/platform/teacher/nextView/homeModel.js:240` | demo school on `main` `e9327740c` |
| Class & Bell Schedule → Course & rigor by class | Period 3 says Algebra I; its classes are Algebra II | yes | teacher, visitor | `src/platform/rigor/courseProfiles.js:37` | the same |
| Class page → Inclusion supports; Analytics → Students with supports | 1 on one, 2 on the other | yes | teacher, visitor | `src/ClassesWorkspace.jsx:94` | the same |
| A student → Learning Profile → This week | "Review, after how your recent work on this went", with no evidence yet | yes | student, teacher, visitor | `src/platform/path/recommendationV2.js:173` | the same |
| A student → My Math Path → next focus | "Your class is working on this now", for something the class is not on | yes | student, teacher, visitor | `src/platform/path/recommendationEngine.js:505` | the same |
| Grade Export | "To export 0" above "Select all 1 exportable" | no | teacher, visitor | `src/components/teacher/GradeTransferCenter.jsx:959` | the same |
| Mastery matrix and Case review, one standard | 92%, 93% and 89% for one student | no | teacher, visitor | not one line | the same |
| Gradebook, as it opens | A lesson nobody has started, past its due date: 30 not started. The finished one is six down in the list | yes | teacher, visitor | `src/platform/teacher/gradebookScope.js:16` | the same |
| Action Center → a grade export row | "Grade Transfer", for the screen the menu calls Grade Export | no | teacher, visitor | `src/platform/teacher/teacherActionCenter.js:187` | the same |
| Case review → What needs attention?, a lesson not open yet | "Assigned · not open yet · still open" | no | teacher, visitor | `src/components/teacher/caseReview/CaseAttentionTab.jsx` | the same |
| A student → My Math Path | "Welcome back, Garza, Morgan!" to the teacher | no | teacher, visitor | not looked up | the same |
| Demo Experience, two class cards | "1 students" | no | visitor | not looked up | the same |

### lane-secure-test-squeeze @ `4295d8e22` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Secure test, a question with a tool: draw on the scratchpad, Save & Close, open it again | The drawing is gone | yes | student | the Test gave the scratchpad nowhere to keep pages (patch `TEST-SCRATCHPAD-KEEPS-DRAWING`) | sandbox Test, made-up question |

### lane-ll-audit-worksheets @ `fce029c30` (10 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **Student's question screen, live on `main`:** Algebra 2 Honors, Inverse Linear Functions, warm-up 3, and six more domain and range questions | The choice [0, ∞) reads "0, ∞)", and [2, ∞) reads "2, ∞)": the opening bracket is gone | yes | student, teacher, visitor | `src/MathDisplay.jsx`, its `ascii-math` format, through MathLive | built-in lesson, made-up viewer |
| Printed worksheet, "Analyze the exponential parent function f(x)=2ˣ" (graph analysis) | The y-axis runs to 2000, so the curve lies flat on the x-axis and the y-intercept cannot be read. The screen's own window is −2 to 6 | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdfModel.js`, `graphBounds` | built-in lesson, "Sample Student" |
| Printed worksheet, District DOL1 review, warm-up question 4 (with patch 7) | A page with one sentence on it and nothing else. The six graphs are on the next page and the two answer lines on the page after | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `cardsNode`: the cards are one block that cannot part | built-in lesson, "Sample Student" |
| Printed worksheet, District DOL1 review, warm-up question 1 | "Build the mapping for this relation" and no relation | yes | student, teacher | mappings, listed by the lane as not whole yet | built-in lesson |
| Print, a long lesson | A 34-page sheet took 85 seconds here, on a busy machine, with "Building PDF…" and no progress | yes | teacher, student | `src/platform/resources/assignmentWorksheetPdf.js`, one drawing per page | built-in lesson |
| Printed worksheet, some questions in parts | A later part gives an earlier one away: part c asks for the sum of "−2y³ − 16y² + 3y − 9", which is the answer to part a. The screen shows the same words | no | student | lesson content: `L1_Operations_on_Polynomials`, stored question 18 | built-in lesson |
| Printed worksheet, controlled sorts | The cards stand in answer order (the seven named under patch 7). The screen does the same | yes | student, teacher | lesson content, and `src/platform/workflow/sortCardOrder.js` | built-in lessons |
| Printed worksheet, domain and range of a graph | "Domain and range … use the All Real Numbers button where it applies": there is no button on paper | no | student | lesson wording | built-in lesson |
| Answer key, geometric sequences, classwork 1 | Stacked fractions touch the lines above and below | no | teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `appendRichText` | built-in lesson |
| Answer key, District DOL2 review | "Domain: (-∞, ∞)" has a short hyphen and the lines around it a true minus sign | no | teacher | `src/platform/resources/assignmentAnswerKeyLines.js`, `setText` | built-in lesson |

### lane-ll-audit-worksheet-text @ `0c639c564` (5 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any worksheet PDF made while the app is in its dark theme | The sheet's title prints almost white on white paper | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `pageNode`: the `h1` sets no colour, so `src/index.css` line 93 gives it the theme's | built-in lesson L1_nth_Roots, "Sample Student" |
| Any worksheet PDF, page 1 | The title is squeezed: its letters nearly touch | no | student, teacher | same `h1`; `src/index.css` line 102 sets -1.68 px spacing, meant for a much larger title | same |
| Some worksheet PDFs, for example L1_nth_Roots, foot of page 1 | A section heading ("Classwork") alone above an empty space. The worksheet lane's patch 3 is for this | yes | student, teacher | same file, `buildPages` | same |
| Worksheet PDFs, the boxes for work | Boxes are empty; the code asks for ruled lines | no | student, teacher | same file, `linedWorkspace` | same |
| Student sheet of T1_L3 Modeling and Solving Linear Inequalities, Practice 2 | "<=" printed instead of "≤", and the same inequality given twice, as "Equation" and "Inequality" | yes | student, teacher | `assignmentWorksheetPdfModel.js`, `structuredGivenLinesFromResolvedQuestion`. Seen on `main`; not checked with the worksheet lane's patches | same |

### lane-polish-row-167-action-center-phone @ `5eb7f4bf7` (7 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Class & Bell Schedule, on a phone | Each class's course level and its start and end times are off the right edge. Nothing says the tables scroll | yes | teacher | `ClassCourseSettings.jsx`, `ClassScheduleSettings.jsx`; `src/App.css:389` | the plain test school |
| Students, on a phone | Mastery is cut, and Supports, Math Path and Open are off the edge. The student's name opens the same page and is in reach | yes | teacher | `StudentsRoster.jsx` (held by pull request #925 and the teacher data lane) | the plain test school |
| Weekly Path, on a phone | The weekly goals table is cut after "Complete" | yes | teacher | `src/App.css:389` | the plain test school |
| TEKS & Mastery, on a phone | The matrix shows only the students' names; every figure is off the edge | yes | teacher | `TexasStandardsDashboard.jsx` (held by the teacher data lane) | the plain test school |
| Analytics, on a phone | The strand table's figures are off the edge | yes | teacher | `TeacherAnalyticsDashboard.jsx` (held by the teacher data lane) | the plain test school |
| Secure Exams, on a phone | The Test progress and proctor tables are cut. With no rows, even "No students are assigned this Test Cycle yet" is cut | yes | teacher | `TeacherSecureExamDashboard.jsx` (held by the teacher data lane) | the test school with `innerScreens=1` |
| Action Center, Status "Completed" | A finished retest is never listed, though finished follow-ups and check-ins are | no | teacher | `src/platform/teacher/teacherActionCenter.js`, the retest rows' `actionRequired` filter | a made-up finished retest |

### lane-ll-audit-row-167 @ `ea73b71dd` (5 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Action Center on a phone, 360 or 390 wide (menu, Action Center) | Row 167: every reason is cut and every button is out of the window. Nothing says the table scrolls | yes | teacher | `src/components/teacher/TeacherActionCenter.jsx:77` | the 34 rows above |
| Action Center in a window 480 to 700 wide | The reason can be read, but the button is still out of the window | yes | teacher | the same line | the same |
| Action Center at 1366 with the browser's text at 200% | Every button is out of the window | no | teacher | the same line | the same |
| Action Center with text at 200% | The words on the row buttons stay small while everything round them doubles | no | teacher | `src/components/teacher/TeacherActionCenter.jsx:25` | the same |
| Action Center, Status set to Completed | A finished retest is not listed: its rows are left out before the Status choice is applied | no | teacher | `src/platform/teacher/teacherActionCenter.js`, the line that reads `actionRequired !== false` | a retest record with stage "passed" |

## Ninth gather, 05:19 UTC on 2026-12-23: 49 rows new since the eighth gather

### lane-review-teacher-first-hour @ `f6b39846b` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P49. Grades, a student's name, then "Worth a conversation" in the side panel | "Nothing from Stone, Ben's attempts needs attention." The name is turned round in the middle of a sentence | no | teacher | `WorthAConversation.jsx:196` | "Stone, Ben" |
| P48. Student's Home, side panel, "THIS WEEK" | "A.12A Review … after how your recent work on this went." beside "no evidence yet" | no | student | not looked up | Ben Stone |
| P47. Setup, Class & Bell Schedule Settings, on a B Day | Opens on the A Day tab, so I saved my times on the wrong day | no | teacher | not looked up | made-up school |

### lane-review-accessibility @ `d6a9a873e` (11 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P46. New teacher view, Home, the class in session, "+ Points" beside a student | The window says "Award this student" and "Name unavailable · ID 910003", though the button pressed was "Give Class Points to Val Jensen" (F58). The teacher cannot check who gets the points. The classic Home says "Award Gray Ellis". | yes | teacher, visitor | src/components/teacher/next/NewTeacherHome.jsx:323 passes the student without `name`; StudentPageParts.jsx:44 is written the same way, not opened | made-up school of the test harness |
| P47. TEKS & Mastery (new view: Grading, Mastery), view Item Analysis | A table of the program's own code words on every row: "freeResponse", "gradeLevel · B3", "guidedPractice". | yes | teacher, administrator, visitor | src/TexasStandardsDashboard.jsx:513, 516, 517 | made-up school of the test harness |
| P48. TEKS & Mastery, the top of the screen | The four export buttons and the six view buttons are the browser's bare grey bevelled buttons, beside styled rounded ones. "Full JSON" is offered to a teacher. | yes | teacher, administrator, visitor | src/TexasStandardsDashboard.jsx:346-349, 363 | made-up school of the test harness |
| P49. Library, a lesson's title ("Open Quadratics — Lesson 1 in Assignments") | It opens the Assignments list, not the lesson. For Quadratics the lesson is not in sight: it is inside a closed group, "Library copies" (F56). | yes | teacher, visitor | src/AssignmentLibraryBase.jsx:399-400 (it is given the folder, not the lesson) | made-up school of the test harness |
| P50. Sign-in on a short laptop screen (1366 by 633), any failed try | The message is above the top of the window. The person presses Sign in and sees nothing change (F4, again on the real build). Draft #928 has a fix for it. | yes | student, teacher, visitor | src/LoginScreen.jsx:487 | made-up school of the test harness |
| P51. Gradebook, the score table at 1366 wide | Headings run into each other, "ClassworkPracticeDOL"; the badge "0/6 answered" breaks onto two lines in its pill. | yes | teacher, visitor | src/app/teacher/gradebookTabView.jsx:213 | made-up school of the test harness |
| P52. TEKS & Mastery, under the course buttons | "56 TEKS expectations loaded · current STAAR readiness/supporting metadata available"; for other courses "tracked without inventing Algebra I STAAR readiness/supporting labels". Notes to a developer. | yes | teacher, administrator, visitor | src/TexasStandardsDashboard.jsx:357-358 | made-up school of the test harness |
| P53. TEKS & Mastery, TEKS Pathway | "TEKS loaded", "planned registry", "Auto-differentiation may change generator band…". The program talks about itself. | yes | teacher, administrator, visitor | src/TexasStandardsDashboard.jsx:561, 598 | made-up school of the test harness |
| P54. Step-by-step algebra, "Start over" | The browser's own plain question box, not the product's. | no | student | src/StepByStepAlgebraCore.jsx:1592 | made-up school of the test harness |
| P55. Library, the folder list | A folder with no folders inside has a tiny "·" button beside it that does nothing, and that is its whole name to a screen reader. | no | teacher | src/AssignmentLibraryBase.jsx:84 | made-up school of the test harness |
| P56. Student Access, class join codes | Four buttons all named "Create code"; heard or listed, they do not say which class. | no | teacher | src/SignInAccess.jsx:375 | made-up school of the test harness |

### lane-goal-setting-build @ `cd393c59d` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher: a class, Weekly Path, "Who selects the standards", choose "You select every session" | Nothing on any screen lets the teacher pick the skills, and nothing says so. Each student whose week is not frozen yet then gets no sessions: "MathMaster could not build any weekly Path sessions for this week" is the server's answer | yes | teacher; student | `src/components/teacher/WeeklyPathControls.jsx:173`, `src/platform/path/weeklyPathGoal.js:301` (main `e9327740ce0d`). Raised: not this lane's file | made-up students run through the real planner and freeze; not clicked through in a browser |

### lane-recovery-turn-in-build @ `5101173c0` (5 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Student, a Recovery just turned in, phone, 200% text | "Original", "Recovery" and "Final" run into each other above the scores: "OriginaRecoveryFinal" (`recovery-turn-in-build/pictures/held/finished-phone-large-text.jpg`) | no | student | `src/components/student/SectionRecoveryRunner.jsx`, the three columns on the finished page | test school, tests/browser/teacherWorkflow fixture, behind the proved block |
| Grades, any class, Details for a student, the question cards | Our own code names in each card's title: "Question 28 · polynomialWorkshop · Grade ×1.75", "Question 29 · multiAnswer". At 200% text on a phone the long one runs out of its card (`recovery-turn-in-build/pictures/held/headings-last-laptop.jpg`, `headings-last-phone-large-text.jpg`) | yes | teacher, visitor | `src/app/teacher/gradebookTabView.jsx` | demo school: preview `19a69d6ac` with my six cuts, behind the proved block |
| Same Details, the question cards | The note says "Exit ticket: ... The questions below show the original answers." It stands above Question 1, a Warm-Up question. The exit ticket is Questions 28 and 29, at the far end, and no card says which part of the lesson it belongs to. The missing labels are on main; the note is my cut 2. Now cut 5, held (`recovery-turn-in-build/visitor-walk/13-details-questions.jpg`) | yes | teacher, visitor | `src/app/teacher/gradebookTabView.jsx` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| As the student Quinn Adler: Grades, See results, Remainder & Factor Theorems | "Original 21%, Recovery 100%, Final 90%", with no word on why 100% became 90%. Now cut 6, held (`recovery-turn-in-build/visitor-walk/22-student-results.jpg`) | yes | student, visitor | `src/components/student/SectionRecoveryPanel.jsx:141` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Same page, "Your answers and solutions" | "Your answers could not be loaded right now. Try again." Pressing Try again three times changes nothing. Checked: the demo only; the real server answers. Any closed lesson with Practice questions is affected (`recovery-turn-in-build/visitor-walk/22-student-results.jpg`) | yes | visitor | `scripts/lib/previewReviewMyWork.mjs`, preview branch: `createHash` is not there in a page | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |

### lane-build-gate-rider @ `477565ea3` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Gate Rider with its switch on, a question closed after the last miss, 1366 by 768 (local test page) | The student's own answer is labelled "The track the student built", words meant for the teacher | yes | student, visitor | `functions/shared/serverGrading/tools/gateRider.mjs:49` in patch 2 (this lane's own; not changed, because patch 2 is audited) | made-up question |
| Same page and moment | "There is no worked solution for this question yet. Your teacher can go over it with you.", when the author wrote no steps: this tool has none of its own | yes | student, visitor | `src/platform/supports/review/closedQuestionReview.js:223` | made-up question |

### lane-polish-fixes-assignments-library @ `24e856e1e` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Library, the folder list (All, Uncategorized, each folder), main `e9327740c`, 2026-12-23 | The chosen folder is told by colour and weight alone, as the filters were | no | teacher | `src/AssignmentLibraryBase.jsx:96` and the two buttons above the folders | made-up school |
| A student in an exit ticket whose timing is off, at the usual close, main `44403d0d1`, 2026-12-23 | An answer only chosen is handed in, marked wrong and closed, and the exit ticket's grade is 0. No word why. [The note](polish-fixes-assignments-library/exit-ticket-closed-with-timing-off.md) | yes | student, teacher | `functions/shared/sectionDeadline.mjs:532`, the integrator's | made-up class and lesson |
| Teacher review (View as Student, Teacher review), after Stage Pasted Repair | What it answers is small grey text at the foot of a long panel, far from the button | no | teacher | `src/components/teacher/TeacherQuestionReviewPanel.jsx` | made-up lesson |

### lane-worksheet-whole @ `f5cde54a1` (8 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher copy or answer key of a lesson on exponents | "n²/n¹⁰" prints with its exponent in pieces, n^1^0 | yes | teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `appendRichText`; fixed by patch 7 | built-in lesson L3_Rational_Exponents |
| The same | An answer written with a caret prints it: "= 1/n^8", "x^4" | yes | teacher | `src/platform/resources/assignmentWorksheetPdfModel.js`, answer lines; fixed by patch 9 | built-in lesson L3_Rational_Exponents |
| The worksheet, a step-by-step inequality | The "Given" box says the same line twice, as "Equation" and as "Inequality" | yes | teacher, student, visitor | `src/platform/resources/assignmentWorksheetPdfModel.js`, `structuredGivenLinesFromResolvedQuestion`; fixed by patch 9 | built-in question m3l3-cw-14 |
| Any worksheet PDF, "Given" box | An inequality is printed twice, once as "Equation" and once as "Inequality" (44 questions); 21 show `>=` or `<=` for ≥ or ≤ | yes | student, teacher | same file, `structuredGivenLinesFromResolvedQuestion`; the inequality printed twice is fixed by patch 9 | same |
| Worksheet PDF, steep exponential graph | Axis numbers such as 42.333333 | yes | student, teacher | `src/platform/resources/assignmentWorksheetVisuals.js`, `ticks`; fixed by patch 5 | same |
| Worksheet PDF, matrices | Each row of numbers sits in a full box, not between brackets | no | student, teacher | same file, `matrixNode`; fixed by patch 10 | same |
| Answer Key and Teacher Copy, the table of a modeling question (Modeling and Solving Linear Inequalities, classwork 1, and its honors version; Function Attributes Day 2, classwork 7) | A decimal shows as a fraction: (10, 125/2) where a teacher would write $62.50, and (0.5, 9/10) | yes | teacher | `src/platform/resources/assignmentAnswerKeyLines.js`, `relationshipTable` (patch 2B, not on `main`); fixed by patch 9 | built-in lessons, made-up viewer |
| Bringing in a lesson whose questions hold a picture (`image` or `imageUrl`), or a `scenario` on a question in parts | The lesson is accepted with no warning, and the picture or story is gone from the screen and the paper: "Use the picture. How tall is the tree?" and no picture | yes | teacher, student | the lesson reader, `src/platform/contract/authoringIntentV5Core.js` (outside this lane) | made-up lesson "Made-up lesson with pictures" |

### lane-polish-top-twenty @ `7f8e0cf8d` (7 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| AD-8. Administration, Accounts & sign-in, a student with no PIN | "Reset PIN" is switched off but looks like a live button | no | administrator | `src/SignInAccess.jsx:509` | the in-memory test school |
| AD-15. Administration, Accounts & sign-in, Paste a list, Preview, phone size (switched off on main) | Names and headings break inside words: "Av / ery" | yes | administrator | `src/components/admin/PastedRosterDialog.jsx` | the in-memory test school |
| AD-16. The same, Preview with no class chosen | Every good row turns red and the button reads "Create 0 accounts…" | no | administrator | `src/components/admin/PastedRosterDialog.jsx` | the in-memory test school |
| AD-17. The same, every step | The period is said twice | no | administrator | `src/components/admin/PastedRosterDialog.jsx` | the in-memory test school |
| AD-18. Administration, Accounts & sign-in and AI health, phone size | Long paragraphs are centred | no | administrator | `src/SignInAccess.jsx, AssignmentAiHealth.jsx` | the in-memory test school |
| AD-19. Administration, Accounts & sign-in, phone size | 28 students make a page 16,708 px long | yes | administrator | `src/SignInAccess.jsx` | the in-memory test school |
| AD-20. Administration, Path content coverage, phone size | Code names break inside words | yes | administrator | `src/components/teacher/PathCoverageAudit.jsx` | the in-memory test school |

### lane-safari-firefox-walk @ `162ee41b0` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Library, Assign to class, Save Dates, at 1024x768 | Two pop-up messages sit over the blue "Create & Assign" button on the last step. It cannot be seen or pressed until they go, about 9 seconds, or for as long as a mouse rests on them. Picture: `pictures/ipad-assign-button-covered.png` | yes | teacher | the message stack; `LessonPreflightModal.jsx` for the button | demo school, Two-Step Equations — Practice |

### lane-secure-test-squeeze @ `ae57b8295` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Ordinary assignment, upright tablet, 175% zoom or a phone held sideways, press References | The sheet lies over half the task, the table and the answer box | yes | student | `src/components/student/MathToolMobileLayout.css:53` clears the room; the cure is in `AssignmentReferenceSheet.jsx` (patch `ASSIGNMENT-SHEET-BESIDE-QUESTION`) | found by this lane's audit, made-up lesson |
| Phone, ordinary assignment, press References | The sheet covers the whole question, so formulas and numbers are never seen together | no | student | `src/components/assessment/AssignmentReferenceSheet.jsx` | made-up lesson |

### lane-polish-student-screens @ `2dd596ca9` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any equation question on a laptop | "y =" stands far to the left of its answer box, with a wide gap between | yes | student, visitor | `src/LiteralGrader.jsx:52` | demo school |
| Any question that is not the section's last, after it closes | A big blue "Next Question" card, and "Next question →" in the bar just under it | yes | student | `src/QuestionEngine.jsx:3825`; read in the code | none |
| My Math Path, a skill's name | "Recognising linear data": British spelling | no | student | `functions/shared/pathSkillLabels.mjs:90` | none; read in the code |

### lane-ll-audit-browser-walk @ `886f24f2c` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Sign in on an iPad or Mac with Safari older than 16.4 (imitated in Chromium) | After signing in: "Something went wrong on this screen", and again after every reload | yes | student, teacher | the five first-load files named in the second verdict | emulator, made-up student and teacher |

### lane-ll-audit-test-squeeze @ `aa294aad8` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Secure Test, More or work bar, Scratchpad: draw, Save & Close, open again | The drawing is gone | yes | student | `src/QuestionEngine.jsx:2117` | made-up student and question |
| Ordinary assignment, upright tablet or 175% zoom, press References | The sheet covers half of the task, the table and the answer box | yes | student | `src/App.css:1091` at 768 upright; at 781, `src/components/student/MathToolMobileLayout.css:53` (found by the lane) | made-up lesson with a table |

## Eighth gather, 04:30 UTC on 2026-12-23: 86 rows new since the seventh gather

Includes the first rows from the six audits opened at 04:05 and the top-twenty lane's Administration walk.

### lane-solver-anywhere-design @ `ad161dcd1` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Step Algebra, (5x − 3x)/2 = (−14 + 18)/2, with the letter-alone patch on, after pressing Simplify (audit two saw it) | The board says to simplify the left side, but Simplify highlights only the right side's fraction; the left side is offered lower down, to type | no | student | `src/platform/algebra/simplify/` (not traced) | a made-up equation |

### lane-recovery-turn-in-build @ `b1da7f8f1` (10 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Grades, Algebra II — Period 3, Remainder & Factor Theorems, Assignment details, Warm-Up & DOL Recovery | In green: "Ready: a student who needs it can recover the Warm-Up and the DOL with fresh questions." The lesson closed on Dec 18, so nobody can. Press "Show who can recover" and the numbers right below say 30 closed and 29 closed (`recovery-turn-in-build/visitor-walk/15-hub-roster.jpg`) | yes | teacher, visitor | `src/platform/recovery/recoveryReadinessCopy.js:64` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Same place, press the Completed number | "Adler, Quinn. Finished. The higher of the original and the Recovery is recorded." The student's Recovery was 100% and 90% is recorded: the 90% cap is not mentioned (`recovery-turn-in-build/visitor-walk/18-hub-roster-end.jpg`) | yes | teacher, visitor | `src/platform/recovery/teacherRecoveryRoster.js` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Same place, the list under "Ready" | "Warm-Up Q1: ready — its own Question Family", five times: our own word, which no visitor knows | yes | teacher, visitor | `src/platform/recovery/recoveryReadinessCopy.js:32` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Grades, same lesson, Details for Adler, Quinn | The first thing in a good student's record is "Academic integrity consequence", with "Prohibited cellphone use" already chosen. The Recovery and the answers are below it (`recovery-turn-in-build/visitor-walk/12-details-recovery.jpg`) | yes | teacher, visitor | `src/app/teacher/gradebookTabView.jsx`, `AssignmentGradeOverrideControls` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Same Details, the question cards | The note says "Exit ticket: ... The questions below show the original answers." It stands above Question 1, a Warm-Up question. The exit ticket is Questions 28 and 29, at the far end, and no card says which part of the lesson it belongs to. The missing labels are on main; the note is my cut 2 (`recovery-turn-in-build/visitor-walk/13-details-questions.jpg`) | yes | teacher, visitor | `src/app/teacher/gradebookTabView.jsx` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Same Details, "Back to class list" | A plain grey browser button among styled ones | no | teacher | `src/app/teacher/gradebookTabView.jsx` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Grades, class table, the DOL column | A small "R" touching the next column's "Standard". What it means shows only when a mouse rests on it (`recovery-turn-in-build/visitor-walk/11-gradebook-row.jpg`) | no | teacher | `src/app/teacher/gradebookTabView.jsx` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| As the student Quinn Adler: Grades, See results, Remainder & Factor Theorems | "Original 21%, Recovery 100%, Final 90%", with no word on why 100% became 90% (`recovery-turn-in-build/visitor-walk/22-student-results.jpg`) | yes | student, visitor | `src/components/student/SectionRecoveryPanel.jsx:141` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Same page, "Your answers and solutions" | "Your answers could not be loaded right now. Try again." Pressing Try again three times changes nothing. Seen in the demo school only, whose stand-in server seems to have no answer for it; not checked on the real one (`recovery-turn-in-build/visitor-walk/22-student-results.jpg`) | yes | visitor | `src/platform/student/reviewMyWorkModel.js:55`; the demo school's `fakeFunctions.js` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| The whole demo school | One student has a finished Recovery and none has one open, so a visitor can never be shown a student taking one | no | visitor | `tests/browser/teacherWorkflow/demoSchoolAlgebraTwo.js:300` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |

### lane-build-gate-rider @ `6539903f5` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any tool question answered right, 1366 by 768 (same page) | "Correct! This question is complete." appears under the tool, and the page scrolls so the top of the picture goes under the pinned task (fixed for Gate Rider by its patch 6; not looked at in other tools) | no | student, visitor | `src/platform/student/attemptResultsReveal.js:37` | made-up question |

### lane-polish-fixes-teacher-data @ `f4e3528e7` (4 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Students, a student, Assignments, a lesson that has not opened yet. **Cut: `STUDENT-ASSIGNMENTS-OPENS`** | "Opens" followed by the day it is due | yes | teacher | `src/components/teacher/StudentAssignmentsList.jsx` 68 | the test school, with one lesson moved two days ahead |
| Action Center, retests, when another teacher has a Test too, or a Test has no class. **Cut: in `ACTION-CENTER-STILL-CHECKING`** | None of the teacher's own retest rows; nothing says so | yes | teacher | `src/app/teacher/useTeacherActionCenterData.js` 222 | the test school with `innerScreens=1` and a second teacher's Test |
| Side menu, the count beside Action Center. **Claimed by this lane, 03:45 UTC; not built: it needs the workspace, which is the integrator's** | The number is short while family follow-ups, support events, discipline rows or retests are late or have failed, and nothing says so. Only grade exports hold the last full count until they are in | yes | teacher | `src/app/teacher/useTeacherActionCenterData.js` 166 to 177 | none: read in the code |
| Action Center, from the side menu, when family follow-ups, support events, discipline rows or retests are late or fail. **Claimed by this lane, 03:41 UTC** | Rows are missing and nothing says so; the side menu's count is short too | yes | teacher | `src/app/teacher/useTeacherActionCenterData.js` 45, 66, 154, 226 (failures go to the log only); `src/components/teacher/TeacherActionCenter.jsx` | audit three's school with one overdue family follow-up |

### lane-polish-fixes-assignments-library @ `830a1b5b5` (4 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| The content update screen (Assignments, ⋮, Upgrade to Content V2), after the save, 1366 by 768, 2026-12-23, main `06dfdc163` | The pop-up "Upgraded to Content V2" covers the lower Done button and the end of the green box, still so six seconds later. The box says "Upgrade complete." twice | yes | teacher | `src/components/teacher/AssignmentContentUpgradeModal.jsx`; `src/app/teacher/TeacherWorkspace.jsx:783` | Solving Linear Equations, a made-up class |
| The same screen | "Fundamental correction", "Solve {{equation}}." and "m3l1-dol-1" are shown to the teacher as they are | yes | teacher | `src/components/teacher/AssignmentContentUpgradeModal.jsx` | the same |
| Repair Center import, a reply that names another role | Taken with no word in plain language: the question stays in the Quiz and follows Practice's rules. Shown by running the code, not on a screen. Now REPAIR-IMPORT-KEEPS-SECTION | no | teacher, student | `src/platform/preflight/questionRepairImport.js:206` | made-up lesson |
| Question editor, an exit ticket put back while its timing is off | Nothing says students can open it at any time. Raised by audit three; now EXIT-TICKET-BACK-UNTIMED | no | teacher | `src/app/teacher/workspaceAssignmentActions.js` | Solving Linear Equations, in a test |

### lane-answer-keys-design @ `90cfd384c` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Exit Ticket or Quiz question, connection lost, after Submit. Signed in as a student, question opened by its link, 1366 by 768 | A line meant for engineers: "Device reporting unavailable (callable-internal); locally saved work is unchanged." It sits under the plain line that already says the answer is saved | yes | student | `src/app/student/assignmentWorkspaceView.jsx:1614` | Made-up school and questions |
| The same question, connection lost, before answering | Nothing on the page says the connection is gone until the student presses Submit | no | student | not known | The same |

### lane-worksheet-whole @ `22f9dafa2` (6 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| The worksheet or answer key, a fraction in plain words with a raised number | "x¹²/x²" prints as x^1^2 over x^2 | yes | teacher, student, visitor | `src/platform/resources/assignmentWorksheetPdf.js`, `appendRichText`; fixed by patch 7 | built-in questions dp-pr-13, m4t1l1-cw-5 |
| The worksheet, any export, the first one after the page is opened | Variables in bold mathematics print low, like subscripts: "4800 − 20m" with a low m. The second export is right | yes | teacher, student, visitor | `src/platform/resources/assignmentWorksheetPdf.js`; fixed by patch 6 | built-in question m3l3-cw-14 |
| The worksheet, a step-by-step inequality | The "Given" box says the same line twice, as "Equation" and as "Inequality" | yes | teacher, student, visitor | `src/platform/resources/assignmentWorksheetPdfModel.js`, `structuredGivenLinesFromResolvedQuestion` | built-in question m3l3-cw-14 |
| The worksheet, any question | The box for the work is meant to have writing lines, and prints empty | no | teacher, student, visitor | `src/platform/resources/assignmentWorksheetPdf.js`, `linedWorkspace` | any built-in lesson |
| Any worksheet PDF with a decimal raised to a power written in words, such as 5.20^(2/3) | A small gap after the decimal point: the power is set on "20" alone | no | student, teacher | `src/components/common/mathSegments.js`, `splitProseFractionRuns` (shared with student screens, so not changed here) | built-in lesson 4_Rational_Exponents_Honors |
| Answer Key and Teacher Copy, the table of a modeling question (Modeling and Solving Linear Inequalities, classwork 1, and its honors version; Function Attributes Day 2, classwork 7) | A decimal shows as a fraction: (10, 125/2) where a teacher would write $62.50, and (0.5, 9/10) | yes | teacher | `src/platform/resources/assignmentAnswerKeyLines.js`, `relationshipTable` (patch 2B, not on `main`) | built-in lessons, made-up viewer |

### lane-polish-top-twenty @ `840430e5d` (14 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| AD-1. Administration, Assignment AI health, Run AI connection check | It speaks of credentials, entitlements and egress; a failed check gives a command to type into a terminal | yes | administrator | `src/components/admin/AssignmentAiHealth.jsx` | the in-memory test school |
| AD-2. Class & Bell Schedule, "Course & rigor by class" | Period 3 reads Algebra I while the class of Period 3 is Algebra II. Saving a change here changes nothing for a class | yes | administrator | `src/components/teacher/ClassCourseSettings.jsx` | the in-memory test school |
| AD-3. The same table | No Grade 6, 7 or 8 to choose, though a class can be created for them | no | administrator | `src/platform/rigor/courseProfiles.js` | the in-memory test school |
| AD-4. Administration, Classes & rosters, the four repair boxes | "Backfill record access", "Strip dry run", "deploying the scoped rules": 2,700 pixels written for whoever runs the platform | yes | administrator | `src/components/admin/ClassesAdmin.jsx`, `StudentControlsMigrationCard.jsx` | the in-memory test school |
| AD-5. Administration, Create a class, with no teacher yet | "Add a teacher under Sign-in access before assigning one." No screen has that name: the tab is "Accounts & sign-in". The same at the foot of the page | yes | administrator | `src/components/admin/ClassesAdmin.jsx` | the in-memory test school |
| AD-6. Administration, Accounts & sign-in | Teacher accounts come after every student account: about 5,900 pixels down with 28 students. A new administrator adds teachers first | yes | administrator | `src/SignInAccess.jsx` | the in-memory test school |
| AD-7. The same page, top | "Root administration is server-authorized", "permanent erasure", "SIS"; TEAMS named to a district that may not have it | yes | administrator | the same | the in-memory test school |
| AD-8. The same page, a student who never set a PIN | "NO PIN YET" beside a "Reset PIN" button | no | administrator | the same | the in-memory test school |
| AD-9. The same page, the audit log | "student passcode reset", "student district id changed", in small letters; the buttons say PIN | no | administrator | the same | the in-memory test school |
| AD-10. The same page, Create student account | The example name in the empty boxes is not an invented one. Kind: a name | yes | administrator | the same | the in-memory test school |
| AD-11. Anywhere in Administration | No page for the school or district: its name, time zone, terms or number of periods. The bell schedule is only in the teacher's menu, under Setup | yes | administrator | none | the in-memory test school |
| AD-12. Path content coverage, below the table | "The SAT/ACT/TSIA2 action is atomic", "seed package", release names with long codes | yes | administrator | `src/components/teacher/PathCoverageAudit.jsx`, `PathReleaseV2Panel.jsx` | the in-memory test school |
| AD-13. Administration, first box | "Days are UTC." | no | administrator | `src/components/admin/PlatformHealth.jsx` | the in-memory test school |
| AD-14. Administration, Accounts & sign-in, the class lists | Each choice says the period twice: "Algebra I — Period 1 · Period 1" | no | administrator | `src/SignInAccess.jsx` | the in-memory test school |

### lane-secure-test-squeeze @ `ce78bb7d1` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Ordinary assignment, upright tablet, 175% zoom or a phone held sideways, press References | The sheet lies over half the task, the table and the answer box | yes | student | `src/components/student/MathToolMobileLayout.css:53` clears the room; the cure is in `AssignmentReferenceSheet.jsx` (being cut) | found by this lane's audit, made-up lesson |
| Digital SAT practice test, one tool open, upright tablet | The question is a thin column, two to four words a line | yes | student | `src/platform/assessment/examToolLayout.js` (form 1; form 2 leaves it) | made-up student, long question |
| Digital SAT practice test, both tools open, text at 200% | Two words a line between the tools | no | student | the same file (either form) | the same |

### lane-ll-audit-student-polish @ `f1d327a67` (10 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Lesson on a phone, Home, Continue, Classwork 1 | The bottom of the fraction 6/8 in the task touches the Vocabulary button, and its foot is cut. [Picture](ll-audit-student-polish-pictures/phone-fraction-touches-vocabulary.png) | yes | student, visitor | the task panel: `src/components/student/MobileViewportContainer.jsx:533` (the rule that does it was not traced) | Systems of Equations, Lesson 3 |
| Lesson on a laptop, any typed answer | The blue glow round the answer box is missing on the left and top, because the box around it cuts it off | no | student | `src/MathInput.jsx:881` (that box has overflow hidden) | the same |
| My Math Path, laptop | In the "This week" box and the session cards, titles and sentences are centred while the labels above them are at the left; "Your path" below is all at the left | yes | student, visitor | `src/components/student/WeeklyPathGoalPanel.jsx`; centring comes from `src/index.css:82`. The new student view has a like row | the same school |
| My Math Path, phone | The page title sits hard against the blue bar, the buttons are pushed to the right in two rows, and the five tabs take two more rows, so the week starts half way down | yes | student, visitor | not looked up | the same school |
| My Math Path, "This week" | "0 of 4 done", "Finish 4 more sessions" and "0 of 4 weekly sessions done — 4 to go" say one thing three times; "Practising" is the British spelling | no | student | `src/components/student/WeeklyPathGoalPanel.jsx:438` | the same school |
| My Math Path, the skill cards | "Transformations of exponential and logarithmic graphs" says Start in session 1 and COMING SOON, "Practice for this skill is being prepared", lower on the same page. The demo's empty question bank probably causes it; not checked on a filled bank | yes | student, visitor | `src/platform/path/pathMap.js:200` | the same school |
| Grades | "What changed" and "Ways to raise your grade" are two boxes that touch, one title bold and one not. Already noted for the new student view; today's view has it too | yes | student, visitor | `src/components/student/WhatChangedList.jsx:65`, `src/components/student/StudentGradeCenter.jsx:226` | the same school |
| Grades, foot of the page | "Past Marking Periods" is centred while every other heading is at the left | no | student | `src/components/student/StudentGradeCenter.jsx:664` | the same school |
| Tests & Exams | The page title is at the left; "My Course Tests" and "College & Career Practice Tests" under it are centred, and the row of buttons starts further left than the title | yes | student, visitor | `src/components/assessment/StudentSecureExamDashboard.jsx:145` | the same school, no tests given |
| My Rewards, phone | The page has a different header from Grades and Assignments: the title is in a card above the buttons, and the student's name is said twice | no | student | not looked up | the same school |

### lane-ll-audit-demo-school @ `104e3c135` (24 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Student → Tests | Red text: "The teacher harness has no fake for the callable…". **With slice 1 it is still red:** "This is not part of the demo school.", above two boxes saying "Nothing here yet." The teacher's Tests page was cured; the student's was not | yes | student, visitor | `listStudentSecureExamSessions` has no answer in `tests/browser/teacherWorkflow/fakeFunctions.js` | Devon Hale, Oakley Garza |
| Teacher → Grading → Tests | The same test tool error. Slice 1 fixes | yes | teacher, visitor | `fakeFunctions.js`, `listProctorExamSessions` | whole school |
| Home, as it opens | "Good evening", and three classes of one teacher all "Now", at 10:08 PM. Periods 1 and 3 run at the same time, so removing the Lab leaves two at once | yes | teacher, visitor | bell times set from the clock when the school starts | Periods 1 and 3 |
| Class → Attendance | "This class does not meet on Tuesday, December 22", while Home has it in session with "30 all here" | yes | teacher, visitor | real school calendar against the demo's bell times | Algebra II, Period 3 |
| Class → Attendance → Class day before | Friday, December 18: all 30 "Not marked" | yes | teacher, visitor | no attendance records in the school | Algebra II, Period 3 |
| Students → Oakley → Supports, and its report | "IEP amendment (synthetic)". Slice 1 fixes | yes | teacher, visitor | `fixture.js`, `addSupportEvidence` | Oakley Garza |
| Students → Oakley → Support evidence report → Generate | "Inclusion / support status: No", two lines above "Inclusion / provider support present: 100 min/week", with 70 minutes recorded | yes | teacher, visitor | `inclusionStatus: false` in the student's profile | Oakley Garza |
| Class page against Readiness | Class page: "Inclusion supports 1". Readiness: "Students with supports 7%, 2 unique students" | yes | teacher, visitor | `fixture.js` line 1100 | Oakley Garza, Kai Price |
| Students → a student → Assignments | "Solving Inequalities. Opens Dec 26, 11:59 PM". The Class page says it opens Dec 24, 12:00 AM. The first prints the due date after the word "Opens". **This is the real product's screen**, so a real teacher reads it too | yes | teacher | `src/components/teacher/StudentAssignmentsList.jsx` line 68 (`assignment.dueAt`) | any student |
| Families → Failure notices | Three people not in the school, and a TEAMS reading for an unlinked class. Slice 1 fixes | yes | teacher, visitor | `fakeAdminScreens.js` | "Example, Avery" and two more |
| Mastery → Goals | A class of 12 strangers. With slice 1: the right 30, "0 set a goal" | yes | teacher, visitor | `goalFunctions.js` | Algebra II, Period 3 |
| Class grid, Algebra II | Seven lessons, five of them Algebra I. Only Oakley has any grade in those five | yes | teacher, visitor | `demoSchoolStates.js` | Algebra II, Period 3 |
| Class grid, Algebra I, Period 1 | Nine lessons. Eleven of 12 students have a grade in only one | yes | teacher, visitor | `demoSchoolStates.js` | Algebra I, Period 1 |
| Class grid, Algebra I, Period 5 | One lesson, every student blank | yes | teacher, visitor | no work made for it | Period 5 |
| Students, Readiness, Learning Profile | "Establishing Baseline" for every student and "0 of 12 usable pieces of evidence", beside a finished 29-question lesson | yes | teacher, visitor | known: decision 69 (B) | whole school |
| A student → Learning Profile | "No evidence yet", then "Review, after how your recent work on this went" | yes | teacher | product wording | Oakley Garza, Devon Hale |
| Weekly Path | All 30 at 0 of 4 and 0%, and each marked "On Track" | yes | teacher, visitor | no path sessions in the school | Algebra II, Period 3 |
| Home, "1 need you" | Oakley: "Behind, 0 answered". Eight students have not started, and only the one with a support plan is named | yes | teacher, visitor | live room data | Oakley Garza |
| Home, "RUN CLASS" card | Says "Algebra I, Period 1 is in session" when another class is chosen above it | no | teacher | not found | Period 3 chosen |
| Setup → Demo | A second made-up teacher, "Avery Daniels", with 4 classes and 9 students, beside Elena Navarro and 51 | no | visitor | `src/demo/demoExperienceData.js` line 7 | Avery Daniels |
| Setup → Accounts | "51 students on the roster · 50 still to set a PIN", in December | yes | teacher, visitor | only Yael Castillo has a PIN | whole school |
| Action Center (today's view) against To review (new view) | The first lists two grade exports as ready. The second says nothing is waiting | no | teacher | two screens that count different things | whole school |
| To review, Contact, Points & passes, Conduct | Nothing waiting, no contact, no reward, no violation | yes | teacher, visitor | no records in the school | Algebra II, Period 3 |
| Start page | "Class starts now", at any hour. The approved Wednesday opening must be said here too | no | visitor | `scripts/lib/demoSchoolPreviewPage.mjs` | none |

### lane-ll-audit-answers-measure @ `c264606d3` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| None: no screen opened | | | | | |

### lane-ll-audit-browser-walk @ `5365fd6f5` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Library, Assign to class, Save Dates, last step, at 1024x768 with a mouse | Two messages cover "Create & Assign", and stay for as long as the mouse rests there | yes | teacher | `src/ui/Toast.jsx:206`, `src/ui/uiKit.css:15` | demo school at `f5ce6a633` |
| Math Tools Lab, Graphing, at 1024x768 | The open tool lies over 8 of the 27 names in the list | yes | teacher | the panel is `.mathmaster-tool-panel`; its cause was not traced | demo school |
| Sign in, in a browser that blocks all site data | Pressing Sign in does nothing and says nothing | yes, but rare | student, teacher | `src/auth/authErrorText.js:36` | emulator, made-up student and teacher |

### lane-ll-audit-test-squeeze @ `c278ea40a` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Ordinary assignment, upright tablet or 175% zoom, press References | The sheet covers half of the task, the table and the answer box | yes | student | `src/App.css:1091` at 768 upright; the rule at 781 not found | made-up lesson with a table |
| Ordinary assignment, 1366 wide, browser text at 200%, scroll to the answer box | The button bar at the bottom covers the answer box | yes | student | the bar is `mathmaster-desktop-action-bar`; line not looked for | the same |
| The same sheet | "Close" runs over the edge of its button | no | student | `src/components/assessment/AssignmentReferenceSheet.jsx` | the same |

## Seventh gather, 03:22 UTC on 2026-12-23: 8 rows new since the sixth gather

Copied as written by each lane, no judgement.

### lane-polish-fixes-assignments-library @ `341f44966` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| The content update screen (Assignments, ⋮, Upgrade to a newer version), "Retire flawed question only" on a lesson's last exit ticket questions | Nothing is said. The exit ticket timing stays on, and another question is timed in its place (Classwork 18 in the lesson tried). Found by audit three; reproduced by running the real functions on main `06dfdc163`, not on a screen | yes | teacher, student | `functions/authoringFunctions.js:942`; the lead has it | Solving Linear Equations, from the repository's files |
| Question editor, an exit ticket put back while its timing is off | Nothing says students can open it at any time. Raised by audit three; a small patch is drafted | no | teacher | `src/app/teacher/workspaceAssignmentActions.js` | Solving Linear Equations, in a test |

### lane-together-tester-two @ `71f7e60e7` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Edit questions on a Library lesson, ↓ on the last question of a section | The card moves below the next section's question; Save puts it back and says nothing | no | teacher | `AssignmentQuestionEditorBase.jsx:320` | Elena Navarro; a made-up two-section lesson; all on |
| Edit questions, after an AI reply is pasted | The green "Question replacement accepted" notice, which says to save, lies over Save Assignment Questions. [Picture](together-tester-two/pictures/F6-pasted-main.png) | yes | teacher | | Elena Navarro; plain `main`, all off |
| Last question of a section, new student view, after Submit | "Continue to your results" is cut off in the right-hand column: "Continue to your re" | yes | student | | Kai Adler; all on; one look |

### lane-secure-test-squeeze @ `be2964f99` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Digital SAT practice test with a wide tool in it, 1400 wide and up, tools left open while moving (row 353) | The question is one word a line, or a tool covers its start | yes | student, once a practice test has such a question | `src/components/assessment/examToolDrawerHooks.js` (patch 1) | made-up student and question |
| Digital SAT practice test, one tool open, upright tablet | The question is a thin column, two to four words a line | yes | student | `src/platform/assessment/examToolLayout.js` (patch 2) | made-up student, long question |
| Digital SAT practice test, both tools open, text at 200% | Two words a line between the tools | no | student | the same file (patch 2) | the same |

## Sixth gather, 02:40 UTC on 2026-12-23: 12 rows new since the fifth gather

Copied as written by each lane, no judgement.

### lane-solver-anywhere-design @ `ebe838b98` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Solver Race, a round with the variable on both sides (10x − 9 = 5x − 24), after subtracting 5x | 5x − 5x stays on the right and cannot be crossed out; Simplify does take it | no | student | not known (seen on main; the round writes 5*x) | made-up race rounds |

### lane-recovery-turn-in-build @ `e20246a92` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Student, any page just after signing in, with two Recoveries open; phone, large text | The "2 Recovery opportunities" pop-up covers 53% of the window for 10 seconds, the sentence being read included (claim and pictures: entry of 2026-12-23, "a pop-up covers half the page") | no | student | `src/platform/recovery/studentRecoveryNotices.js:133`, `src/ui/uiKit.css:15` | invented school, tests/browser/teacherWorkflow fixture |

### lane-polish-fixes-question-screen @ `81656ed03` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Secure Test, windows 1400 px and wider, both tools open, after a question with a wide tool | The question is squeezed. Not at 1366, as this row first said: that came from my script | yes | student | held by `claude/lane-secure-test-squeeze` | that lane's page, picture 06 |
| My Math Path and secure Test, mapping diagram (row 295, claimed) | The top circles spill over the rim of the oval | no | student | `src/tools/relationMapping/RelationMapping.jsx:299` | the tool's sample question |

### lane-polish-fixes-assignments-library @ `f64802213` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A student in an exit ticket question that the teacher excludes and saves | The question vanishes and the student is on another question, with no word why. Seen on main `06dfdc163`, 2026-12-23 | no | student | the file is not known | demo school, 3×3 Systems |
| A student page with the pop-up "Exit ticket (DOL) is open… 14m remains", after the timing goes off | The pop-up stays and is no longer true (the integrator's TIMED-NOTICES-CLOSE may cover it; not checked). Same main and day | no | student | `src/app/student/useTimedSectionReminders.js` | demo school, 3×3 Systems |

### lane-audit-two @ `875c08494` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Solver Race, a round with the letter on both sides: subtract, add, divide, and press Keep as written each time | The board says "solved" and "Solved — sending your answer…", then the server marks it wrong | yes | student, visitor | `gradeSolverRaceRelation` in `functions/shared/solverRaceEquivalence.mjs`; on main today | rounds as the race deals them, on the auto-submit test page |

### lane-whole-bank-checker @ `2747e9e16` (5 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| My Math Path, grade 7 or 8: answer a multiple-choice question, then read the solution | The answer line reads "correctOrder", "piSmaller" or "planA" instead of the answer. 102 questions | yes | student; teacher in the Path preview | `functions/seeds/pathQuestionBank/grade8_pathQuestionBank_seed.json`, `answerSummary`. Fixed in a content-fixes patch, not yet on `main` | none: read from the bank, not in a browser |
| ASVAB practice, `mk_6_2D_least_of_four_negatives` | A right answer is marked wrong: −76 is refused, −75.75 is taken as the least | yes | student | `scripts/author-asvab-mk.mjs`, `least-of-four-negatives`. Fixed in ASVAB-5 | none: read from the bank, not in a browser |
| My Math Path, Algebra II, `A2_7G_v2_radical-quotient-variable-powers` | x to the 10th is shown as x¹0 | yes | student | fixed in a content-fixes patch, not yet on `main` | none: read from the bank and the display code, not in a browser |
| ASVAB practice, `mk_8_8C_solve_across_a_bracket` | A right answer is marked wrong | yes | student | `scripts/author-asvab-mk-challenge.mjs:6637` | none: read from the bank, not in a browser |
| ASVAB practice, `mk_6_7B_evaluating_rather_than_solving` | The solution says "9 × 5 = 95" | yes | student | fixed in a content-fixes patch, not yet on `main` | none: read from the bank, not in a browser |

## Fifth gather, 01:42 UTC on 2026-12-23: 59 rows new since the fourth gather

Copied as written by each lane, no judgement. `lane-whole-bank-checker` has not pushed a branch yet; `lane-polish-top-twenty` has no polish table yet. The integrator's page (State 01:20) says its own lanes hold Pacing's calendar, "On Track" beside 0 of 4, "Larger text", the time-up warning, findings 56 to 58 and the new student view's first-load size; rows below on those are for its lanes, not mine.

### lane-answer-checker-survey @ `88eea403b` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any math answer box, worst in a number box: open a question that asks for a number and type the number and its unit in words. Polish walk row 335; claimed above | Letters turn into math symbols while typing. "40 visitors" shows as "40visit ∨ s", "40 candles" as "40c ∧ les", "40 adults" as "40adu < s", "40 points" as "40po" and an integral sign with an empty box, "40 floors" as "40" and an s in floor brackets. The space after the number is lost as well. The unit patch marks these right; it does not change how they look | yes | student, teacher (preview), visitor | `src/platform/math/mathInlineShortcuts.js`, which already turns off two such shortcuts | the words typed into the real answer box on the test page `tests/browser/answerRoundTrip.html`, main `53cb8403c` and `870b3d781`; 121 of 215 words garbled |

### lane-together-tester-two @ `46879a939` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Shapes on the Plane on a phone | The directions tell a phone's owner to "focus the grid and use the arrow keys and Enter" | no | student | | New Tools Tour, question 2; all on, both student views |
| Shapes, name the moves, on a phone | With a second move open, the triangle and its image have scrolled away, so the moves are chosen without seeing them. [Picture](together-tester-two/pictures/P-shapes-moves-phone.png) | no | student | | New Tools Tour, question 4; all on, both student views |

### lane-worksheet-whole @ `e3e1a998d` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Answer Key and Teacher Copy export, Systems of Linear Inequalities (T2_L5) and its honors version; Teacher Copy also for Graphing Inequalities in Two Variables (T2_L4) and its honors version | No PDF: a message that a question is taller than one printable page | yes | teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `buildPages` | same |
| Print Assignment dialog, while a PDF is being built | "Building PDF…" is pale grey on grey and hard to read | no | teacher | `src/components/teacher/TeacherAssignmentPdfDialog.jsx`, the export button | made-up student "Sample Student" |

### lane-demo-evidence-screens @ `06158fca8` (7 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Gradebook → a finished lesson → Check delivered rigor | "RIGOR VARIED… not directly comparable", when every student got the same questions | yes | teacher, visitor | `src/platform/teacher/gradeEvidence.js:291` | demo school, preview `adf44521d` |
| Path Simulator → Question bench | "No classroom assignment exists yet", with 13 lessons in the school | yes | teacher, visitor | `src/components/teacher/PathSimulator.jsx:111` | demo school, preview `adf44521d` |
| Mastery → CCMR Readiness, one student | "1 student have met no exam-style question" | no | teacher, visitor | `src/platform/teacher/ccmrReadiness.js` | one made-up student, in Node |
| Administration → Path content coverage | "misconfigured mode" and "Set VITE_MATHMASTER_EXECUTION_MODE=… and redeploy". Our own set-up words; probably the demo build only, not checked | yes | administrator, visitor | not looked up | demo school, preview `adf44521d` |
| Path Simulator → Question bench → Submit | A right answer is recorded as skipped | yes, once the bench opens | teacher, visitor | `src/components/teacher/PathSimulator.jsx:965` | a made-up lesson, in a test |
| Path Simulator → Question bench, the question list | Raw math marks, such as "Factor completely: $8c^3 - g^3$" | no | teacher, visitor | `src/components/teacher/PathSimulator.jsx`, the question list | demo school, preview `adf44521d` with the bench patch |
| Mastery matrix, A2.7E | "100%" above "Insufficient" for most students: there are only a few questions on it, and nothing says so | yes | teacher, visitor | `src/masteryEngine.js:56` | demo school, preview `adf44521d` |

### lane-safari-firefox-walk @ `72cab5909` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Library, Assign to class, Save Dates, at 1024x768 | Two pop-up messages sit over the blue "Create & Assign" button on the last step. It cannot be seen or pressed until they are closed; still covered after 9 seconds. Picture: `pictures/ipad-assign-button-covered.png` | yes | teacher | the message stack; `LessonPreflightModal.jsx` for the button | demo school, Two-Step Equations — Practice |
| Math Tools Lab, Graphing, at 1024x768 | The tool is drawn over the list of tools, so the names under it cannot be pressed. Picture: `pictures/ipad-tool-over-list.png` | yes | teacher | not looked up | demo school |

### lane-coordinator-first-hour @ `2cb71f9aa` (40 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| 1. Sign-in, then everywhere | "I'm a student", "I'm a teacher". No door for a coordinator. Inside, no teacher's screen lists other teachers or schools; the five screens I searched for a school's or district's name do not have one. Kind: dead end. Row 217 (no coordinator's view). New: no school's name | yes | visitor | `src/LoginScreen.jsx` | demo school |
| 2. Any screen, the Find box (today's view), and the menu | "help", "privacy", "coordinator", "standards" and "export" each answer "Nothing matches that. Try a surname, a class name, or a TEKS code such as A.5C." No help, contact, privacy or terms link. Kind: dead end. Rows 17 and 18. New: "standards" and "export" fail too (the new view does find "standards") | yes | visitor, teacher | not looked up | demo school |
| 3. TEKS & Mastery (Algebra II), beside Analytics, Students and one student's page | For the same student: "Masters", confidence "High" on one; "0 of 12 pieces of classifying evidence", "No evidence yet" and "Establishing Baseline" on the others. Kind: untrue. Row 37 | yes | teacher, visitor | `src/masteryEngine.js`, `collectStudentEvidence` | demo school |
| 4. TEKS & Mastery, first look | Opens on Algebra I with all 51 students, 34 of them in Algebra II. Row after row says "Insufficient". Grey, unstyled buttons above. Kind: empty screen. Row 4 | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx:155` | demo school |
| 5. TEKS & Mastery, all six tabs; Find "common core" | Only Texas standards. Nothing says whether another state's can be used. A search of `src/` and `functions/` for "Common Core" and "CCSS" finds none. Kind: dead end. **NEW** | yes | visitor | `functions/shared/texasStandards.mjs` | none needed |
| 6. Library, press a lesson's title | I land on Assignments, at the top of the list of all six. The lesson does not open, is not marked, and nothing is said. The way to see it (Assignments, ⋮, "View as Student") is on another page, in a menu of 16. Kind: dead end. **NEW**. (Row 27 is the "Assign to class" button; row 32 the menu) | yes | visitor, teacher | `src/AssignmentLibraryBase.jsx:377`, `:400` | demo school |
| 7. Assignments, press the lesson in session | "0 working now", "30 not signed in". Home at the same moment: "22 of 30 present students working". The same panel opened from Home says 22 and 8. Still wrong after 18 seconds. Kind: untrue. **NEW** | yes | teacher, visitor | `src/app/teacher/useTeacherPresence.js:12` (reads only while the live grid is on screen); `src/components/teacher/AssignmentHub.jsx:425` | demo school |
| 8. My Math Path (student) and Path Simulator, "Start session 1 of 4" | "does not have enough published course practice to start a full session". The Simulator adds "The secure Path bank is empty. Initialize it in Administration". Kind: dead end. Row 26. The empty bank is the demo's; the refusal and the words are the product's | yes | visitor, teacher, student | not looked up | demo school, empty bank |
| 9. TEKS & Mastery, TEKS Pathway, "Trace a TEKS vertically" | The box says **A.1A**. The cards under it trace **A2.4F**, "Solve quadratic and square root equations", as the "current instructional target" of Algebra I. After I choose a standard it is right, and good. Kind: untrue. **NEW** | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx:156` starts on an Algebra II code while `:155` starts on Algebra I | demo school |
| 10. "How do we get our students in?": Student Access; Google Classroom; Administration | Teacher: join codes "none yet" four times, about 10,000 pixels of names. Google Classroom: "Not connected", steps 1 and 8. Administration, which a visitor is not shown: one student at a time. No screen explains the whole way in. Kind: dead end. Row 157 (the page's look). **NEW**: no answer to the question | yes | visitor, administrator | `src/SignInAccess.jsx` | demo school |
| 11. TEKS & Mastery, Demand & Complexity | "Never asked of this class" for every depth (seen with Algebra I, all classes). Item Analysis lists questions at DOK 1, 2 and 3 that up to 30 students answered (seen with Algebra II). Kind: untrue. Same cause as row 37; listed on the lanes lead's page (from coordinator-reports-design) | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx:491` | demo school |
| 12. Secure Exams; Parent Contacts, "Message a family"; Google Classroom, "Connection Check"; a student's Tests & Exams; Live Challenge, "Try it yourself first" | Four screens say "The teacher harness has no fake for the callable…". The fifth: "The dry run could not be started." Kind: dead end. Row 344 (the Tests page). **NEW**: the other four | yes | visitor, teacher, student | `tests/browser/teacherWorkflow/fakeFunctions.js` (demo only) | demo school |
| 13. Weekly Path, a class | "On Track" beside 0 sessions and 0%, for all 30 students. Kind: untrue. Row 196 | yes | teacher, visitor | `src/platform/profile/studentLearningProfile.js:435` | demo school |
| 14. Demo Experience, "Start Guided Presentation" | "Start with a real synthetic teacher identity"; "14 Live JSON assignments"; "1 students". Kind: confusing word. Row 143; P35 on the lanes lead's page | yes | visitor | `src/components/demo/DemoExperience.jsx` | built-in demo |
| 15. "What does it cost my teachers in time?": Create and Assign | A plan to fill in, then "Copy Complete AI Build Request", "paste or upload a finished assignment from ChatGPT, Claude, or Gemini", "drag a .json file here". No screen says what a normal week takes. Kind: confusing word. Rows 136 and 137 (the words). **NEW**: nothing says what a week takes | yes | visitor, teacher | `src/AssignmentIntakeBase.jsx` | demo school |
| 16. TEKS & Mastery, Item Analysis, Algebra I | Average attempts "0.8" and "0.75". Nobody can answer in fewer than one try. Students who began but did not submit are counted as responses with 0 tries, which also pulls the percentages down ("80%" where all 8 who submitted were right). Kind: untrue. **NEW** | yes | teacher, visitor | `src/masteryEngine.js:405` to `:416` | demo school |
| 17. A student's Grades | "2 graded" when one of the two is "In progress" and due tomorrow. The unfinished one counts at 29%, so a student with 100% on finished work reads 73%. Kind: untrue. **NEW** | yes | student, visitor | `src/platform/student/studentGradeCenterModel.js:331` | demo school |
| 18. TEKS & Mastery, the three CSV files | Student ID and "Period 3" only: no student's name, teacher, school or class name. Two classes here meet in Period 3, so they cannot be told apart. The fourth file is program text ("Full JSON"). Kind: dead end. **NEW**. ("Full JSON" is row 4) | no | teacher, visitor | `src/TexasStandardsDashboard.jsx:235`, `:269` | demo school |
| 19. TEKS Pathway; Class & Bell Schedule | Geometry and Precalculus: "planned registry". Grades 6 to 8 are "loaded", but a class can only be Algebra I or Algebra II. Kind: confusing word. **NEW** | yes | visitor | `src/platform/rigor/courseProfiles.js:18`; `src/TexasStandardsDashboard.jsx:561` | none needed |
| 20. Find, "report" | The only answers are two grade 6 standards about credit reports. Kind: dead end. **NEW** (row 17 is "help") | yes | visitor, teacher | not looked up | demo school |
| 21. Library, first look | "Library Repair Center" and "AI repair uploads" above six lessons. Each lesson says "Content V1" and "onTime". No standard, no length, no level. Kind: confusing word. Rows 43 and 11. New: with six lessons, nothing says this is a sample | yes | visitor, teacher | `src/AssignmentLibrary.jsx:107` | demo school |
| 22. Discipline Tracker; Grade Export | "the district's Campus Violation Tracker form"; "Final grades as Frontline TEAMS files". Kind: confusing word. **NEW** as a visitor's question (row 163 is a district with them off) | yes | visitor | not looked up | demo school |
| 23. Action Center | "No open actions match these filters." I had set no filter. Home says 9 students "need a look". Kind: empty screen. **NEW** | no | teacher, visitor | `src/components/teacher/TeacherActionCenter.jsx` | demo school |
| 24. Analytics | Three dashes, "n=0 evidence-qualified", and 51 students "Not placed". Kind: empty screen. Row 154; cause, row 37 | yes | teacher, visitor | `src/components/analytics/TeacherAnalyticsDashboard.jsx:66` | demo school |
| 25. A student's question, Warm-Up open | The Warm-Up band covers Previous and Next, the tool bar covers the work, and the three planes are cut off at the bottom. Kind: dead end. Rows 1, 5, 6 and 19 | yes | student, visitor | rows 5 and 6 give the files | demo school |
| 26. Home | "class average 100%" beside "9 need a look" and 8 not started. Kind: untrue. Row 93 | yes | teacher, visitor | `src/components/teacher/LiveClassMonitor.jsx:1173` | demo school |
| 27. Curriculum Pacing | "2026-27 district calendar is active". The visitor's district gave no calendar. Kind: untrue. Row 334 | yes | teacher, visitor | `src/components/teacher/PacingControls.jsx:223` | demo school |
| 28. Student Access | "NO PIN YET" for all 51 students, many with finished work. Kind: untrue. **NEW** (demo data) | no | visitor, teacher | demo school's own data; file not looked up | demo school |
| 29. Assignments, press the main demo lesson, lower down | Recovery "not ready" for all four questions: "not a kind of question any certified Recovery family can recognize yet". Kind: confusing word. Row 91 | yes | teacher, visitor | not looked up | demo school |
| 30. New teacher view: Class grid; the five TEAMS tabs | "Choose a class in the top bar." and nothing else; "not linked to TEAMS yet" for each class on four tabs. Kind: empty screen. TEAMS: finding 38 of the teacher's first hour, seen there with no classes. **NEW**: Class grid; TEAMS with four classes | no | teacher, visitor | not looked up | demo school |
| 31. Administration (only with a word added to the address) | Opens on "Failures, last 14 days" and "Run migration"; "Create class" is 3,384 pixels down; a tab offers "Pre-production reset". Kind: confusing word. Row 161; finding 43 of the teacher's first hour | yes | administrator | `src/app/teacher/administrationView.jsx` | demo school |
| 32. A student finishes one question right; the teacher opens that answer | The board caught a one-sided move while the student worked: "Balance not restored". The teacher sees two correct steps and nothing about the slip. Kind: dead end. **NEW** as a row (the demo school's own notes say it) | no | teacher, visitor | `src/components/teacher/ResponseInspectorFieldView.jsx:224` | demo school, both copies |
| 33. The same screen, a correct answer | "Why was this marked wrong?", "Recorded grader response (legacy)", "responses recorded by the historical grader", and the lesson's database id. Kind: confusing word. Row 333, and the lanes lead's page | yes | teacher, visitor | `src/components/teacher/StudentResponseInspector.jsx:45`, `:50` | demo school, both copies |
| 34. TEKS & Mastery beside the new view's Class grid, one student | Mastery: "Meets", confidence "High". Class grid, the lesson most of that rests on: a red 26. The grade counts what was left blank, the mastery does not, and neither screen says so. Kind: confusing word. **NEW** | yes | teacher, visitor | not looked up | demo school |
| 35. Administration, Manage roster | Each student has "Move to", "Remove from class" and "Deactivate". No search, no "add a student", no file. "Add a teacher under Sign-in access" names a tab that is called "Accounts & sign-in". Kind: dead end. **NEW** | yes | administrator | `src/app/teacher/administrationView.jsx` (the tab) | demo school |
| 36. Right after Create & Assign | "MathMaster assignment published; Classroom needs a mapping" above "Published". The lesson did reach the student's Home at once, but the student's "What changed" list does not name it. Kind: confusing word. Rows 115 and 194. **NEW**: "What changed" | yes | teacher, student, visitor | `src/app/teacher/workspaceAssignmentActions.js:642` | demo school |
| 37. Live Challenge, a student after round 1, six players | "You tied for 1st of 4" in large type, "of 4 this round" in small. Four had answered; six were playing. Kind: confusing word. **NEW** | no | student, visitor | not looked up | emulator, invented players |
| 38. Live Challenge, the projector | Two unexplained marks beside the question, "6.2A" and "4", on a function composition question in an Algebra I game. The question may come from the test's own setup; I did not trace it. Kind: confusing word. **NEW**, not confirmed | no | visitor, teacher | not looked up | emulator, invented players |
| 39. Preview school, Home | It opens on Algebra I, Period 1: "0 working", "12 not started". The class with 22 at work is one press away. Three classes read "Now" for one teacher. Kind: empty screen. **NEW** (demo data) | yes | visitor | demo school's own data; file not looked up | preview school |
| 40. Preview school, Class grid, Algebra II | Its columns include "One-Step Equations" and "Variables on Both Sides", which are Algebra I lessons. Kind: untrue. **NEW** (demo data) | yes | visitor, teacher | demo school's own data; file not looked up | preview school |

### lane-secure-test-squeeze @ `b79a279e8` (5 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Secure test, calculator open, Next to a Data Modeling question, 1440 wide | The calculator covers the start of the task | yes | student | `src/components/assessment/examToolDrawerHooks.js` (fault C) | made-up student and question |
| Digital SAT practice test, one tool open, upright tablet | The question is a thin column, two to four words a line | yes | student | `src/platform/assessment/examToolLayout.js` (fault A) | made-up student, long question |
| Digital SAT practice test, both tools open, text at 200% | Two words a line between the tools | no | student | the same file (fault B) | the same |
| Digital SAT practice test, reference sheet open, text at 200% | "Close" touches the right edge of its button | no | student | `src/components/assessment/SatReferenceSheet.jsx` | the same |
| STAAR mode, References and calculator both open, 1024 wide | The two windows hide nearly the whole question until one is moved or closed | yes | student | `src/components/staar/StaarShell.css` | the in-memory school's STAAR lesson |

## Fourth gather, 00:39 UTC on 2026-12-23: 48 rows new since the third gather (`74d289f4e`)

Rows are copied as the lanes wrote them, no judgement. Where they come from: question-screen 24 (its table was rebuilt after it lost the heading: its seven earlier rows are in it again, now naming the patch that fixes each, beside new ones from the tools inside a Test and My Math Path); first hour 11 (sign-in as a visitor meets it, and the new teacher view's windows and forms); worksheet lane 8 (new lane, the printed worksheet and Answer Key); together-tester two 3; parent access 2. All 26 lanes with a pushed page have the exact heading.

### lane-review-teacher-first-hour @ `fa9ecc5bd` (11 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P46. New view, Plan, Pacing, "Show preview" | "Confidence: low — Here are several good places to begin." and "(score 0.42)" after each reason | no | teacher | not looked up | harness school |
| P45. New view, "+ Points", "Award +1" with no reason chosen | "Choose a reason for this award.", good, but the button now says "Retry", as if something had failed (S47) | no | teacher | `src/components/teacher/ClassPointsAwardDialog.jsx:217` | harness school |
| P44. New view, Grading, Tests, "Create session" | "Secure session created for Parker Adler: exam_mock_d827d0fd-72ad-4f76-8ffd-9369c467b2d4"; and "there is no browser-stored proctor PIN" (S48) | yes | teacher, visitor | `src/components/assessment/TeacherSecureExamDashboard.jsx:73` | harness school |
| P43. New view, "+ Points" | "Award this student", "Name unavailable" for a student with a name (finding 56, S47) | yes | teacher, visitor | `src/components/teacher/next/NewTeacherHome.jsx:322`, `StudentPageParts.jsx:44` | harness school |
| P42. Sign-in, server answers nothing after a right password | "Finishing sign in…" alone on the page for 70 seconds, then "MathMaster took too long to answer. Check the Wi-Fi and try again." Nothing to press meanwhile (S46, after 30 seconds). **Cut, waits for the owner's yes: `slice-patches/slow-sign-in-way-on.patch` (S52)** | yes | teacher, visitor | `src/app/shell/SessionGate.jsx:33` | emulator, server call held back |
| P41. Sign-in, "I'm a teacher", right password, then the server cannot be reached | The message is good, but the screen has gone back to "I'm a student" with Student ID and PIN boxes; the email is gone too. The choice is remembered only after a success. S45. **Cut, waits for the owner's yes: `slice-patches/teacher-form-after-failed-sign-in.patch` (S51)** | yes | teacher, visitor | `src/LoginScreen.jsx`, `useState(hints.role…)`; `src/auth/AuthProvider.jsx`, `writeLoginHints` | emulator, server call stopped |
| P40. Sign-in, a visitor whose email was never added (S42) | "that account is not connected to a MathMaster student yet", boxes for Student ID and Class code, and "Teachers: ask an existing teacher to add your email in Access." Only the administrator can add one, and no screen is called Access (finding 9) | yes | visitor, teacher | `src/LoginScreen.jsx:408` | emulator, invented visitor |
| P39. Sign-in, "Reset password" with no connection, or with "pat.newton" as the email | "If pat.newton has an account, a password reset email is on its way." With no connection no email can be on its way, yet the promise is made. Smallest fix: keep the one sentence for every answer from the server, and say "No connection. Check the network and try again." when there was none (S44). **Cut, waits for the owner's yes: `slice-patches/password-reset-no-connection.patch` (S50)** | yes | teacher, visitor | `src/LoginScreen.jsx`, `handleResetPassword` | emulator, connection cut |
| P38. Sign-in, student, "Sign in" with the boxes empty; also "Connect my account" | "Student ID must be 2-64 letters, numbers, dots, dashes or underscores." Setting up with the class code left empty only repeats "First time here? Enter your class code and choose a PIN." | no | student, visitor | the server's text, `functions/accountsFunctions.js` (`normalizeStudentId`) | emulator class of two |
| P37. The sign-in page at 1440 (S41) | "Welcome back" to someone who has never been here, beside "pick up exactly where you left off". The page stops short of the window: white strips left and right of the blue panel | no | everyone | `src/LoginScreen.jsx:449` | none needed |
| **P36. Sign-in, "I'm a teacher", "Use email and password instead", email typed, password empty, "Sign in" (S40)** | **"Firebase: Error (auth/missing-password)."** Any code missing from the list of sentences shows the supplier's own text the same way (by reading). Smallest fix: one line, `'auth/missing-password': 'Enter your password.'`, and no text that starts with "Firebase:". **Cut, waits for the owner's yes: `slice-patches/sign-in-no-firebase-text.patch` (S43)** | yes | teacher, visitor | `src/auth/authErrorText.js`, `FRIENDLY_ERRORS` and the last line of `describeAuthError` | emulator, invented teacher |

### lane-parent-access-design @ `6996c94ed` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A teacher prints the student worksheet of an assignment | Questions with several answer parts print without the parts' labels or choices, and sorting questions print without their cards: 975 of the 1,729 built-in questions are missing something a student needs | yes | teacher, student | `src/platform/resources/assignmentWorksheetPdfModel.js:444` | the 57 built-in lesson files, a made-up viewer |
| The same worksheet, number line questions from a word problem | Under "Given", 5 questions print the inequality the student is meant to work out | yes | teacher, student | `src/platform/resources/assignmentWorksheetPdfModel.js:264` | the same |

### lane-polish-fixes-question-screen @ `041a3b36c` (24 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Secure Test, 11 of 12 tool questions, laptop | Next, Previous and "Review and submit" are below the window when the question opens | yes | student | `src/components/assessment/SecureExamContainer.jsx` (claim 9, held) | Test practice sandbox, tool sample questions |
| Secure Test, calculator and reference sheet both open, laptop | The question is squeezed to one word a line between them | yes | student | `src/index.css`, the `#root` width (row 33, held) | Digital SAT practice in the sandbox |
| My Math Path and lessons, Complex Plane | "Multiply by i^1", "3 + 1i", axes x and y | yes | student | `src/tools/complexPlane/ComplexPlaneLab.jsx` | the tool's sample question. Patch: COMPLEX-PLANE-NOTATION |
| My Math Path and lessons, Function Operations | "Enter an express" cut off in every box, and the fourth card alone beside a blank | no | student | `src/tools/functionOperations/FunctionOperationsLab.jsx` | the tool's sample question. Patch: FUNCTION-OPERATIONS-BOXES |
| My Math Path and lessons, Compare the Sequences, at the foot of the plotting | An empty card where Submit was; Submit is behind the bars at the top | yes | student | `src/tools/sequenceExplorer/SequenceExplorer.jsx` | the tool's sample question. Patch: SEQUENCE-COMPARISON-IN-VIEW |
| My Math Path, any question | "CCMR connection · 4 assessments" beside the standard: a student does not know what CCMR is | no | student | `src/components/common/StandardBadge.jsx` | the Path's question screen on a test page |
| My Math Path and secure Test, mapping diagram | The top circles spill over the rim of the oval | no | student | `src/tools/relationMapping/RelationMapping.jsx` | the tool's sample question |
| Three-planes question, laptop: Classwork 1 of the 3×3 Planes lesson | The question about the model sits below it, so the model is off the screen when the student answers | yes | student | `src/tools/systemsWorkspace/SystemsWorkspace.jsx` | the real lesson's questions, demo school |
| Step Algebra inside a secure Test | "A longer route is still correct algebra and never uses a try", where a Test has no tries | no | student | `src/StepByStepAlgebraCore.jsx` | Test practice sandbox |
| STAAR mode, any tool question, scrolled | The task card is pinned too low, and work shows through the gap above it | yes | student | `src/components/staar/StaarShell.css` | demo school |
| Any tool while it loads | "Opening Work View…", though no Work View is opening | no | student | `src/QuestionEngine.jsx:2816` | demo school |
| Live Challenge, multiple choice, inner height 633 | "Lock In Answer" is below the window, and is white on pale grey | yes | student | not known | made-up room in the demo school |
| My Math Path and lessons, Regression Calculator | "Submit — uses 1 of 3 tries" breaks over two lines | no | student | `src/tools/regressionCalculator/RegressionCalculator.jsx` | the tool's sample question |
| Complex Plane question, read by a screen reader | The points are still called x and y, not real and imaginary | no | student | `src/tools/shared/CoordinatePlane.jsx` | demo school, one-question lesson |
| Radical Workshop on a phone (the tool-opening audit finds it on main too) | The task is written as code: `3\sqrt{72x^5y^2}` | yes | student | not known | the tool's sample question |
| Matrix Lab, laptop (same audit, same on main) | The task scrolls away while the student is at the answer boxes | no | student | not known | the tool's sample question |
| A lesson question on a phone held sideways, 844 by 390 | "Question 1 of 1" runs under Previous, and "More" is cut to "Mo…" | yes | student | not known | demo school, one-question lesson |
| Work View, 14 of the 51 scenes walked | Submit appears twice: in the side list and in the work | no | student | `src/components/common/EnlargeableFigure.jsx` | demo school, one-question lesson |
| Compare the Sequences, Work View | The side list says "Check comparison" and the work says "Submit — uses 1 of 3 tries": two names for one button | no | student | `src/tools/sequenceExplorer/SequenceExplorer.jsx:716` | demo school, one-question lesson |
| Transformations Lab, laptop | The right half of the page is empty beside the graph | yes | student | the Grab the Graph lane's file | demo school, one-question lesson |
| Graphing (plot a line), at the foot of the work | Submit is behind the pinned bars, because it sits beside the top of the graph | no | student | `src/tools/graphing2/Graphing2.jsx` | demo school, one-question lesson |
| Graph and story matching, laptop | The two banks scroll inside a page that also scrolls, and the second graph is cut | yes | student | `src/GraphScenarioMatch.jsx` | demo school, one-question lesson |
| Staged questions, laptop | The row of steps is cut off by "Open Work View" | no | student | `src/platform/workflow/WorkflowFocusMode.css` | demo school, one-question lesson |
| Every question, laptop | The lesson card and question bar take the first 250 pixels, so work starts about 370 pixels down | no | student | `src/app/student/assignmentWorkspaceView.jsx` | demo school, one-question lesson |

### lane-together-tester-two @ `9cebc1654` (3 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| My Path, a session, a wrong answer on a data display | One amber line, "The bar gives a number of students, not a percent." Nothing says the answer was wrong, and the count of tries has scrolled away | yes | student | | the rig's made-up student; all on |
| My Path, any question before an answer is typed | "Check my answer" is white on pale grey: it looks missing, not waiting | yes | student | | the same |
| Grades on a phone, new student view | "Hide grade" wraps onto three lines: an eye, "Hide", "grade" | no | student | `[data-hide-grade]` | Kai Adler; all on |

### lane-worksheet-whole @ `24fe12945` (8 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Answer Key PDF, exported from an assignment | 652 of the 1,729 built-in questions show no answer at all, among them every step-by-step algebra and systems question | yes | teacher | `src/platform/resources/assignmentWorksheetPdfModel.js`, `answerLinesFromResolvedQuestion` | built-in lessons, made-up viewer |
| Any worksheet PDF, "Given" box | An inequality is printed twice, once as "Equation" and once as "Inequality" (44 questions); 21 show `>=` or `<=` for ≥ or ≤ | yes | student, teacher | same file, `structuredGivenLinesFromResolvedQuestion` | same |
| Worksheet PDF, radical equations (honors, step algebra) | `sqrt(x + 4)` or `nthRoot(3x + 4, 3)` in place of a root sign (10 questions); one shows bare dollar signs | yes | student, teacher | same function | same |
| Any worksheet PDF, page ends | A section heading alone at the foot of a page, with its first question on the next | yes | student, teacher | `src/platform/resources/assignmentWorksheetPdf.js`, `buildPages` | same |
| Any worksheet PDF, answer boxes | The boxes are written to have ruled lines, and print empty | no | student, teacher | same file, `linedWorkspace` | same |
| Worksheet PDF, some relationship questions | The situation is printed twice, one copy above the other (3 questions) | yes | student, teacher | `assignmentWorksheetPdfModel.js`, `printableQuestionFromResolved` | same |
| Worksheet PDF, steep exponential graph | Axis numbers such as 42.333333 | yes | student, teacher | `src/platform/resources/assignmentWorksheetVisuals.js`, `ticks` | same |
| Worksheet PDF, matrices | Each row of numbers sits in a full box, not between brackets | no | student, teacher | same file, `matrixNode` | same |

## Third gather, 23:43 UTC on 2026-12-22: 30 rows new since the second gather (`fa17f6642`)

Rows are copied as the lanes wrote them, no judgement. 26 from ten lanes' pages, 4 from my first audit by message. The lane name and commit are over each table. Every lane's page still has the exact heading except the question-screen lane, whose heading is missing at `215054139` (told to put it back); its seven earlier rows stand in the second gather below.

### lane-goal-setting-build @ `8dbc45d95` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Student, My Math Path, "Start session 1 of 4" (both student views; polish walk row 26) | The skill marked "Recommended for you" is refused when pressed: "does not have enough published course practice". Every skill in the made-up school; with the seeded bank, 12 personal finance skills in grades 6 to 8, where it can also cost weekly grade points | yes | student, visitor | `src/platform/path/weeklyPathPlan.js` (`buildWeeklyPathPlan`), `src/components/student/MyMathPathApp.jsx:668` | harness school |

### lane-build-gate-rider @ `b5cfdeab0` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any tool question answered wrong (same page) | The message says "Not quite." and how many tries are left, and "Read" sits in a tall box of its own beside it, so a one-line message takes 88 pixels | no | student, visitor | not traced | made-up question |

### lane-parent-access-design @ `52de79f72` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Student goal setting, the box for a student's own words (design and mock-up only, not built) | "Only you and your teacher can read this", which is not true if a parent asks the school. New words settled (Q232) | no, not on a screen yet | student | `docs/plans/2026-12-20-student-goal-setting-design.md:335` on `claude/lane-goal-setting-design` | none (read in the design) |

### lane-coordinator-reports-design @ `9751eaa15` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Analytics, the strand table, with an Algebra II class chosen | It lists Algebra I strands only, so it is empty for an Algebra II class whatever work was done | yes | teacher, visitor | `src/platform/analytics/multiStakeholderAnalytics.js` | yes, the demo school |

### lane-polish-fixes-teacher-data @ `1503153a0` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| TEKS & Mastery, an Algebra II class, with the course fix applied. **Corrected 23:20 UTC: not a demo fault** | "0 Algebra II question records", only in the plain test school on main, whose lessons are all Algebra I. The demo school has 42 | no | nobody in a demo | none | the teacher workflow test school |

### lane-polish-fixes-assignments-library @ `d0f09abe9` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Curriculum Pacing, any Algebra I or II class in the school year | "Windows in the course" and "Acceleration radius" can be changed, and change nothing while the district calendar is in use. The new words say so; greying the boxes would be better | no | teacher | `src/components/teacher/PacingControls.jsx:253`; `src/platform/path/curriculumPacing.js:121` | demo school, Algebra II Period 3 |
| Curriculum Pacing, the green box | "Module 3: Analyzing Structure (second window)": the word is in the calendar's own titles. And "runs this class autonomously" | no | teacher | `src/components/teacher/PacingControls.jsx`; the calendar data | demo school, Algebra II Period 3 |

### lane-audit-two @ `b387ae459` (2 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| The step solver, no patch needed: `3w + 9 = 2w − 16`, subtract 2w, then 9 | "The requested variable is isolated. The equation is solved" while the board still shows 3w − 2w = −9 − 16 | yes | student | `equationIsSolved` in `src/platform/algebra/committedEquationFacts.js` | an equation typed by hand on a test page |
| The solver support panel (cut 5B, on no screen yet), after a finished move | "Your result: w = -(9)-(16)" where the board shows −9 − 16 | yes | student | `solverSupportResult` in `src/platform/algebra/solverSupport/SolverSupportPanel.jsx` (on the lane's branch); **mended in the re-cut of 5B** | the same |

### lane-audit-three @ `48a776ac1` (1 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A My Math Path Algebra I question on exponential graphs (read in the bank, not on screen) | "Graph y=1(2)^x- 4": the 1 in front should not be printed | no | student, visitor | `drafts/fidelity-v2/algebra1/`, question `mm_A_9A_v2_growth-graph-domain-range`, prompt | none: the question bank only |

### lane-together-tester-two @ `a20a11526` (16 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Plane Space or Shapes, student with the Larger text support, new student view | Buttons and tabs grow a great deal; the task, the directions and the words beside the controls do not. "More" is cut to "Mo…", "Assignments" fills the rail edge to edge. [Picture](together-tester-two/pictures/P-larger-text-plane-space.png) | yes | student | `studentQuestion.css` | Quinn Adler; all on |
| Any question, new student view, while the Warm-Up is open | "Warm-Up is active" lies over half of Submit in Build it until it is closed | yes | student | | Kai Adler; all on |
| Any question, new student view | "Warm-Up open" twice and "Full screen" twice on one screen; "Open Work View" hangs over the edge of the tool's blue title bar | yes | student | | Kai Adler; all on |
| Graph match, as opened | The words "vertex" and "arm" lie on the axis numbers and touch each other | yes | student | `GrabTheGraph.jsx` | New Tools Tour, question 1; all on |
| Graph match, right after a wrong Submit | "This is the same answer as your last try. Submitting it again uses another try." shows at once, before the student has done anything | no | student | | the same; all on |
| Shapes, "Name one move, or two in a row" | The image is labelled A″, B″, C″, which says two moves were used | no | student | `PlaneFigures.jsx:46` | New Tools Tour, question 4; all on |
| Plan → Library | Each lesson says "onTime" or "closed", a code word. Five of the six lessons have no button to assign them. The most visible button beside "Library" is "Repair Center". [Picture](together-tester-two/pictures/P-library-ontime.png) | yes | teacher, visitor | | six-lesson demo Library; all on |
| Plan → Assignments | "ONTIME" on every lesson, also on one "not assigned" | yes | teacher, visitor | | demo school; all on |
| Right after Create & Assign | Four notices down the right side, over the search box and the lessons; the good news is last, under a warning about Google Classroom. [Picture](together-tester-two/pictures/P-four-notices-after-assigning.png) | yes | teacher, visitor | | Two-Step Equations: Practice; all on |
| Grading → Mastery, class "Algebra II, Period 3" chosen | The page opens on Algebra I and "All classes": three different answers to "which class is this?" Every student reads "Insufficient". [Picture](together-tester-two/pictures/P-mastery-wrong-course.png) | yes | teacher, visitor | | demo school; all on |
| A student's work, View Student Work, on any new tool | "No saved scratchpad is available for this question", though the work is there: it is under Inspect Response | yes | teacher, visitor | | Kai Adler; all on |
| A student's work, the list of questions | Tools by their code names: "transformationsLab", "planeFigures" | yes | teacher, visitor | | Kai Adler; all on |
| Inspect Response on a right answer | "Why was this marked wrong?" under a question marked Correct; "Recorded grader response (legacy)"; the lesson's database id beside its title | yes | teacher, visitor | | Kai Adler; all on |
| A student's work, top | "Back to class list" is a grey browser button; the student's name and score are centred in one half of a wide blue box. [Picture](together-tester-two/pictures/P-back-to-class-list.png) | yes | teacher | | Kai Adler; all on |
| Students | "Compact roster first. Open a student only when you need details.": a designer's note, not a teacher's words. Every row says "Establishing Baseline" twice | yes | teacher, visitor | | demo school; all on |
| Class, "All classes" | Each card says the period twice; its typeface is not the rest of the page's | no | teacher | | demo school; all on |

### my first audit (verdict file not pushed; rows by message), read on `claude/lane-polish-fixes-teacher-data` @ `af4d2524e` (4 new)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| TEKS & Mastery, any class | "0% TEKS + DOK metadata coverage" beside the counts | yes | teacher | src/TexasStandardsDashboard.jsx, line not looked up | teacher harness, Algebra II, Period 3 |
| TEKS & Mastery, Algebra II chosen | "course TEKS tracked without inventing Algebra I STAAR readiness/supporting labels" | yes | teacher | same file, line not looked up | the same |
| Secure Exams, live monitor | "there is no browser-stored proctor PIN" | yes | teacher | src/components/assessment/ProctorLiveMonitor.jsx:49 | the same |
| Action Center | "Authoritative workflow" as a heading, and "open" in small letters under Status | yes | teacher | src/components/teacher/TeacherActionCenter.jsx | the same |

Of these four: the first and fourth are covered by that lane's wording patches B and G, the third by its new patch L, the second by the integrator's STAAR wording lane.

## From the lanes lead's first audit (rostering-designs audit; rows sent by message at 21:46 and 21:55 UTC; its verdict file is not pushed)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| New teacher view, Home, for a teacher who teaches no class (with #901) | "No classes meet today." and "No more classes today". Nothing says the teacher has no class, or whom to ask | yes | teacher | src/components/teacher/next, line not looked up | teacher harness, `?colleague=all` |
| New teacher view, TEAMS, Sync, for a teacher who teaches no class | the one word "Sync" and nothing under it | yes | teacher | not looked up | the same; the same on main with every class given to another teacher |
| New teacher view, TEAMS, Differences, for a teacher who teaches no class | the one word "Differences" and nothing under it | yes | teacher | not looked up | the same |
| Weekly Path for a teacher with no class, in a school with no classes | "Create a class first.", which an ordinary teacher cannot do | no | teacher | src/components/teacher/WeeklyPathControls.jsx:112 | read in the code during the form F audit |
| Classic Home, Needs your attention, in a school with no classes | an "Open Administration" button that does nothing for a teacher | yes | teacher | src/components/teacher/NeedsAttentionQueue.jsx:125 | teacher harness with its classes removed |
| Students, open any student, as an ordinary teacher | a button "Class membership is managed in Administration" that by reading does nothing | yes | teacher | src/components/teacher/StudentsRoster.jsx:279 | read in the code |

## From `claude/lane-answer-checker-survey` @ `a06d64c55` (`docs/handoffs/lanes/answer-checker-survey.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any number answer box: open a question that asks for a number and type the number and its unit in words | Letters turn into math symbols while typing. "40 visitors" shows as "40visit ∨ s", "40 candles" as "40c ∧ les", "40 adults" as "40adu < s", "40 points" as "40po" and an integral sign with an empty box, "40 floors" as "40" and an s in floor brackets. The space after the number is lost as well. The unit patch marks these right; it does not change how they look | yes | student, teacher (preview), visitor | `src/platform/math/mathInlineShortcuts.js`, which already turns off two such shortcuts | the words typed into the real answer box on the test page `tests/browser/answerRoundTrip.html`, main `53cb8403c` |
| My Math Path, Algebra I, the question about a line's intercepts and features (`mm_A_3C_v2_multi-feature-intercepts`), its 2nd version | Six answer boxes that are never marked: only the graph counts. A student can fill them wrongly and hear nothing about it | yes | student | `functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json`, from line 7767 | the bank's own question, issued and marked by the server's code; not looked at on screen |
| Live Challenge, a student's round, on a question the round cannot draw | A red box: "This question cannot be answered safely in Live Challenge. Replace this round before students play." It is written for the teacher and shown to the student, who cannot replace a round | yes, if it appears. Main's own draws from the bank never reach it; the Live Challenge patch adds a safeguard | student | `src/components/liveChallenge/LiveChallengeFieldQuestion.jsx`, line 274 | none; read in the code |

## From `claude/lane-review-student-chromebook-day` @ `a8d56a788` (`docs/handoffs/lanes/review-student-chromebook-day/STATUS.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A Warm-Up question after the Warm-Up closed, for a student with large text: open the assignment's Warm-Up | The sentence saying it is closed sits underneath the toolbar, which is two rows tall. The student sees only an answer box and "Next question" | yes | student | `src/app/student/assignmentWorkspaceView.jsx:1505` (the words); the toolbar covers them | demo school, main `32a5b9bb` |
| The same closed Warm-Up, any student | The answer box still looks open: bright blue border, cursor-ready, "type expression for y", though nothing can be sent | no | student |  | demo school, main `32a5b9bb` |
| A question left alone for 2 minutes | A dark page and "Are you still working?" in red, over work already marked "Question complete" | no | student | `src/app/student/studentShellViews.jsx:265` | demo school, main `32a5b9bb` |
| New student view: Home, and every place | Two sets of navigation at once: the new rail, and six coloured buttons for the same six places (`shots/new-view-home.png`) | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: the rail beside the page | One place, two names: My Path and My Math Path, Rewards and My Rewards, Tests and Tests & Exams | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: Home | "All work saved" twice, top right and under the buttons | no | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: Grades, My Path, Rewards | The page's name two or three times: top bar, the way back, the page's own title (`shots/new-view-my-path.png`) | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: Home, Rewards | The student's name and period in the dark bar and again in the page | no | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: top of every page | A white bar, a dark blue bar, then the page's own header: about 290 pixels of a 768 screen before Home's first useful line | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: My Path | Centred text on the left half, left-aligned labels below, and a page width unlike the other places | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: Grades | "What changed" and "Ways to raise your grade" are two boxes that touch, one title bold and one not | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| New student view: a lesson question | The top bar scrolls away as the question opens, so the way back is not on screen | no | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| Grades and Rewards, both views | "Your class is not connected to TEAMS yet." One district's gradebook, unknown to a visitor from another | yes | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| Everywhere, both views | Coloured emoji beside drawn icons | no | student, visitor |  | demo school, new student view (switch on in a local build), main `53cb8403` |
| Any question that is an equation to solve (classwork, Warm-Up, exit ticket) | An empty pale rounded square under the title, like a picture that did not load (`shots/words3-warmup-with-and-without.png`) | yes | student, visitor |  | demo school, main `53cb8403` or earlier today |
| The same questions | The title "Literal Equations" over "Solve 2y = 10 for y.": the lesson tool's name, not the student's | yes | student, visitor |  | demo school, main `53cb8403` or earlier today |
| The same questions, the answer box | "type expression for y": no capital letter, and it asks for an expression where the answer is a number | yes | student, visitor | `src/LiteralGrader.jsx:58` | demo school, main `53cb8403` or earlier today |
| Exit ticket, on opening | Three invitations to do what the student is doing: "The exit ticket is open now", "Start the exit ticket", and a pop-up saying "start now" | yes | student, visitor |  | demo school, main `53cb8403` or earlier today |
| Exit ticket with one question | "Answer all 1 question before the timer reaches zero." | yes | student, visitor | `src/app/student/assignmentWorkspaceView.jsx:984` | demo school, main `53cb8403` or earlier today |
| The bar over an exit ticket question | "Exit ticket (DOL)": DOL is staff shorthand | no | student, visitor |  | demo school, main `53cb8403` or earlier today |
| Any page with the large-text support on | The toolbar's words double and take two rows; the question stays the same size (findings 18 and 23) | yes | student, visitor |  | demo school, main `53cb8403` or earlier today |
| Any question while offline | "Device reporting unavailable (callable-internal); locally saved work is unchanged." (finding 7) | yes | student | `src/app/student/assignmentWorkspaceView.jsx:1614` | demo school, main `53cb8403` or earlier today |
| A Test, "Submit test" while offline | One word: "internal" (finding 16) | yes | student |  | demo school, main `53cb8403` or earlier today |
| The sign-in page | "interactive graphing and daily exit tickets (DOL) — on whatever device is in front of you.": selling words on a page students see daily | no | student, visitor |  | demo school, main `53cb8403` or earlier today |

## From `claude/lane-review-teacher-first-hour` @ `2621d2f36` (`docs/handoffs/lanes/review-teacher-first-hour.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P35. New view, Demo, "Start Guided Presentation" | "Start with a real synthetic teacher identity…", "The entire session stays client-only and never touches production path services." Notes for engineers on the page made for visitors (finding 50) | yes | visitor, teacher | `src/components/demo/DemoExperience.jsx:231`, `:233` | the Demo's own |
| P34. New view, Setup, Accounts, teacher with no class | "No students match that search." though nothing was searched, and an empty list under "Class join codes" with no reason | yes | teacher | `src/SignInAccess.jsx:420` | harness school |
| P33. New view, Setup, Google Classroom, teacher with no class | "Connect Google Classroom" with nothing to say there is no class to connect | no | teacher | `src/ClassroomManagerV2.jsx:640` | harness school |
| P32. New view, Setup, Schedule | "Students can still receive individual enrichment when evidence shows advanced readiness." eight times, once a row | no | teacher | not looked up | harness school |
| P31. Administration, first screen | "Failures, last 14 days", "Run migration", "Backfill record access" before "Create class" (finding 43) | yes | administrator | not looked up | emulator class of three |
| P30. New student Home (off in every release) | Two menus with the same six places, and "All work saved" twice (finding 46) | yes | student, visitor | not looked up | emulator class of three |
| P29. New view, Grading, Class grid | The lesson's title is cut across its last line in the column head | yes | teacher | not looked up | emulator class of three |
| P28. New view, Families, Contact | "Families to contact (0)" on top of an older page with its own title, "Parent Contact Center": two designs on one screen | yes | teacher | not looked up | harness school |
| P27. New view, Plan, Library | "Library Repair Center" and "No V5 Library assignments" come first: repairs before lessons, and a version number | yes | teacher | `src/AssignmentLibrary.jsx:107` | harness school |
| P26. New view, Class, Attendance | "This class did not meet on 2026-12-22." A computer's date | no | teacher | `src/components/teacher/AttendanceHistoryPanel.jsx:230` | harness school |
| P25. New view, Class, Live Challenge | "Correct at 0s → 1,200", "Correct at 11s → 1,151" and three more lines before "Create Lobby" | no | teacher | not looked up | harness school |
| P24. New view, Grading, Tests | The tab says "Tests"; the page is "College & Career Simulations" | yes | teacher | not looked up | harness school |
| P23. New view, Grading, Readiness | "n=0 evidence-qualified", "Diagnostic Level 6 is an alternate official pathway": a statistician's note | yes | teacher | `src/components/analytics/TeacherAnalyticsDashboard.jsx:66` (the page) | harness school |
| P22. New view, Setup, Math Tools, below a tool | "Capability Contract { "supportsAttempts": true, … }" and "Attempt Event Preview": program output | yes | teacher, visitor | `src/dev/MathToolsLab.jsx:144` | harness school |
| P21. New view, Setup, Google Classroom, not connected | "1. Classroom connection", then "8. Grade passback monitor": steps 2 to 7 are hidden | yes | teacher | `src/ClassroomManagerV2.jsx:640`, `:1127` | harness school |
| P20. Classic Home and the new view's Live room, below the student tiles | "Home is using the lightweight live roster so it does not keep every student's historical grade record in memory." A note between programmers | yes | teacher | `src/components/teacher/NeedsAttentionQueue.jsx:113` | emulator class of three |
| P19. Gradebook, a section score after a Recovery | "67%R": the R is not explained, not even on hover | no | teacher | not looked up | emulator class of three |
| P18. Student's result page after a regrade | "(Questions 17, 18 and 19)", which the student knows as "Exit ticket Q1" to "Q3" | no | student | `src/platform/student/whatChangedModel.js:218` | emulator class of three |
| P17. New view, moving between places | Some titles are centred ("Gradebook and Evidence"), others on the left ("Students", "Sync") | yes | teacher, visitor | not looked up | harness school |
| P16. New view, places with tabs, on a tablet or phone | The last tab is cut mid-word ("Liv", "Pa", "Outl") with no arrow or fade; "Ctrl K" wraps onto two lines on the tablet | yes | teacher | `src/components/teacher/next/teacherNext.css` | harness school |
| P15. New view, Families, Contact | "records stay connected by canonical student ID."; the "Date and time" box sticks out past its card | yes | teacher | `src/components/teacher/ParentContactCenter.jsx:155` | harness school |
| P14. Classic view, Action Center, and TEKS & Mastery | "Each row links back to its authoritative workflow."; plain grey browser buttons "Export TEKS CSV", "Export Matrix", "Full JSON" | yes | teacher | `src/components/teacher/TeacherActionCenter.jsx:66`, `src/TexasStandardsDashboard.jsx:346` | harness school |
| P13. Classic view, every screen, top left | "Instructor Dashboard" and "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports": a list of features, not the teacher's name | yes | teacher, visitor | `src/app/teacher/TeacherWorkspace.jsx:1042` | harness school |
| P12. Classic view, Grades, on an upright tablet, and at 1366 px (S20) | Column heads run together, "ClassworkPracticeDOL"; "1/6 ANSWERED" wraps into an oval; rows up to 280 px tall | yes | teacher | `src/app/teacher/gradebookTabView.jsx:213` | harness school |
| P11. Grade Export, a student who never started | "No finalized canonical grade" (finding 21) | yes | teacher | `src/platform/gradeTransfer/gradeTransferModel.js:324` | emulator class of three |
| P10. Students, Open, My Math Path, a new student | A red box starting "evaluation error at L2677:22" (finding 8). The emulator's wording; production's differs | yes | teacher | `src/components/student/MyMathPathApp.jsx:964` (line as of `dc3ce3280`) | emulator class of three |
| P9. Paste AI Assignment, with ordinary text | "Unexpected token 'S', "Slope less"... is not valid JSON" (finding 10) | yes | teacher | `src/AssignmentIntakeBase.jsx:677` (line as of `dc3ce3280`) | emulator class of three |
| P8. Any classic screen on a phone | Title and header buttons fill about 310 px, more than a third of the screen | yes | teacher | `src/app/teacher/TeacherWorkspace.jsx:1042` | emulator class of three |
| P7. Classes, when the school has none | Eight cards, "Period 1" to "Period 8", "0 students", under "No classes yet." (findings 19 and 41) | yes | teacher, visitor | not looked up | harness school |
| P6. Right after assigning, Google Classroom never connected | "MathMaster assignment published; Classroom needs a mapping" (finding 15): success reads like a fault | yes | teacher, visitor | `src/app/teacher/workspaceAssignmentActions.js:642` | emulator class of three |
| P5. Assignment cards and gradebook badges | "RIGOR UNKNOWN", "Content V1", "ONTIME", "SECTION VERSIONS" (finding 20) | yes | teacher, visitor | `src/app/teacher/gradebookTabView.jsx:196` (the first) | emulator class of three |
| P4. Gradebook, a response, its history | "2026-12-22T11:07:44.865Z" (finding 18) | no | teacher | not looked up | emulator class of three |
| P3. Gradebook, Details | "Question 1 · multiAnswer · Grade ×1.5" (finding 13): an internal type name, and no question text | yes | teacher | `src/app/teacher/gradebookTabView.jsx:246` | emulator class of three |
| P2. Assignment review, preview table | "Evaluate $\sqrt{ {{s2}} }$ and $ {{t}}^2 $.", "translations.es", "solutionReview" (finding 11) | yes | teacher, visitor | not looked up | emulator class of three |
| P1. Home, with a student working | Raw math code in the student tiles: "Isaiah says $\sqrt{20} = 10$, because…" (finding 16), and the unfilled "{{top}}" (finding 48) | yes | teacher, visitor | not looked up | emulator class of three |

## From `claude/lane-review-accessibility` @ `b81754a68` (`docs/handoffs/lanes/review-accessibility.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P45. STAAR view with a colour choice such as Yellow on Blue: Calculator, Graphing, type y = 2x + 1 | "Tap a gray point on line 1 to see its coordinates", and the points are yellow (F54). The instruction names something that is not there. | yes | student | src/platform/assessment/graphingCalculatorPoints.js:210 | test harness, STAAR practice lesson, made-up student |
| P44. My Math Path, any question with choices, light theme | An empty circle beside each choice; its letter, A to D, is white on white and shows only once the choice is picked (F49). Looks as if something did not load. | yes | student, visitor | src/components/student/PathResponseFields.jsx:154 | two questions from the product's own seed bank, made-up students |
| P43. "Support tools" on a lesson | A list of sentences ("Use Calculator when a question allows it"), nothing in it can be pressed. Looks like a menu, is a note. | no | student | src/components/student/StudentSupportTools.jsx:25 | teacher test harness, made-up class |
| P42. "Directions broken into short steps", question "Words to symbols. Write each statement…" | Step 1 is "Words to symbols.", the question's title. A step with nothing to do. | no | student | not known | teacher test harness, made-up class |
| P41. My Math Path, two bank questions as the generator fills them | "f(x) = (x − (1))² + 5", "√(x − (5))"; another begins with a small letter, "cold drink sales and…". Looks machine-made. | yes | student, visitor | functions/seeds/pathQuestionBank/algebra1_… and algebra2_… (`mm_A_4B_v2_confounder-season`, `mm_A2_2C_v2_left-quadratic-branch`) | two questions from the product's own seed bank, made-up students |
| P40. New student view with "Larger text" | "Assignments" is wider than its place on the rail and touches both edges. Cramped. | no | student | src/components/student/next/studentNext.css:147 | teacher test harness, made-up class |
| P39. A lesson while the Warm-Up is open | A yellow bar says "Warm-Up active, 9:36 remaining" and a pop-up says the same again, over the question, for about ten seconds on each page load. Said twice, and in the way (F52). | yes | student | src/app/student/useTimedSectionReminders.js:147 | teacher test harness, made-up class |
| P38. Live Challenge, round results | The "T-1st" medal wraps to two lines and spills out of its circle. Overflowing badge. | yes | student | not known | Live Challenge on the local emulator, made-up class |
| P37. Live Challenge, a wrong answer | The student is told "0% credit +0 points", never that the answer is not right. Cold, and unclear beside "Correct! +1146 points". | yes | student | src/components/liveChallenge/LiveChallengeStudent.jsx:504 | Live Challenge on the local emulator, made-up class |
| P36. New teacher view, Grading, Readiness | Row names and explanations are centred under left-aligned headings; the page has no "Readiness" title as the other tabs do; two students are "Name unavailable" (this may be the harness's data). Reads like an older screen. | yes | teacher, administrator, visitor | src/components/analytics/TeacherAnalyticsDashboard.jsx:66; DistrictAnalyticsView.jsx | teacher test harness, made-up class |
| P35. New teacher view, Families, Contact | Labels centred over left-aligned boxes; the follow-up date box is square and runs past the card's edge. Unstyled beside its neighbours. | yes | teacher | src/components/teacher/ParentContactCenter.jsx:166 | teacher test harness, made-up class |
| P34. Live Challenge projector, text at 150% | The title is cut: "Period 3 Warm-Up C…" with room below it. Cut in front of the class. | yes | teacher, student | src/components/liveChallenge/LiveChallengeArenaProjector.jsx:1165 | teacher test harness, made-up class |
| P33. Student question, window at 200% zoom | "More" in the question bar is cut to "M…" or "Mo". A button with half a word. | yes | student | not known | teacher test harness, made-up class |
| P32. New student view, after choosing Assignments or Grades by the rail; the current view's first hint | A black box is drawn round the page heading, or round the hint. It is the browser's own focus outline, not the product's blue ring; it looks like a mistake. | yes | student | not known | teacher test harness, made-up class |
| P31. New student view, browser text at 200% | The top of the "M" mark is cut off. Clipped logo. | no | student | src/components/student/next/studentNext.css (`.sv-rail__mark`) | teacher test harness, made-up class |
| P30. New student view, Home | "All work saved" twice, in the top bar and under the coloured buttons. Repeated. | yes | student, visitor | src/app/student/next/StudentFrameChrome.js; src/platform/student/saveStatusModel.js | teacher test harness, made-up class |
| P29. New student view, the places | The rail says "My Path", "Rewards", "Tests"; the coloured buttons and the page titles say "My Math Path", "My Rewards", "Tests & Exams". The same place under two names on one screen. | no | student, visitor | not known | teacher test harness, made-up class |
| P28. New teacher view, a lesson's "More actions" | Sixteen choices in one list, "Delete" last after "Archive". Long, ungrouped. | no | teacher | src/AssignmentCardMenu.jsx; src/app/teacher/assignmentsTabView.jsx:252 | teacher test harness, made-up class |
| P27. New teacher view, Plan, the first screen | Making a new lesson is a closed grey row, "Create and Assign", with no button. The main job of the page is easy to miss. | no | teacher, visitor | src/app/teacher/assignmentsTabView.jsx:109 | teacher test harness, made-up class |
| P26. Create and Assign, step 1 | "NO CODE REQUIRED", "one complete AI build request", "CCMR fidelity requirements". Talks about how it is made, not what the teacher gets. | yes | teacher | src/AssignmentIntakeBase.jsx:339 | teacher test harness, made-up class |
| P25. Create and Assign, Build with nothing filled in | "…before copying the AI build request" though Build was pressed (F41). Another button's words. | yes | teacher | src/components/teacher/assignmentCreatorPlan.js:125 | teacher test harness, made-up class |
| P24. Create and Assign, "Paste AI Assignment" with the browser's clipboard blocked | "Failed to execute 'readText' on 'Clipboard': Read permission denied.". A programmer's message shown to a teacher. | yes | teacher | src/AssignmentIntakeBase.jsx:86 | teacher test harness, made-up class |
| P23. The same form | The date boxes are plain, square and in a typewriter font beside rounded, styled controls. Unstyled. | no | teacher | not known | teacher test harness, made-up class |
| P22. New teacher view, Plan, Library, "Assign to class" | The page jumps to another tab and scrolls down, then a notice covers part of the form (F39). Feels like something went wrong. | yes | teacher | not known | teacher test harness, made-up class |
| P21. New teacher view, Plan, Library | "Library Repair Center" is the first and largest thing, above the lessons. It opens a new product by offering to repair it. | yes | teacher, visitor | src/AssignmentLibrary.jsx:107 | teacher test harness, made-up class |
| P20. New teacher view, Plan and Library, each lesson | Labels "Content V1" and "ONTIME" (in Library, "onTime"). The program's own codes, not a teacher's words. | yes | teacher | functions/shared/assignmentContentVersion.mjs:28 ("Content V") | teacher test harness, made-up class |
| P19. Live Challenge lobby | A dot beside "players in" pulses without end (F11). Movement that means nothing. | no | student | not known | teacher test harness, made-up class |
| P18. Teacher sidebar with wider text spacing | Five names cut with "…" though there is room for a second line (F19). Names cut in the main menu. | no | teacher | src/TeacherSidebar.jsx | teacher test harness, made-up class |
| P17. Pre-Flight, the adaptive preview; the gradebook table | 17 buttons that say only "Why" (F18); eight that say only "Details" (F16). A wall of identical buttons. | no | teacher | src/app/teacher/gradebookTabView.jsx ("Details") | teacher test harness, made-up class |
| P16. Pre-Flight, no class chosen | "Ready to create. These reviewed choices are what MathMaster will publish." and "No classes selected. The assignment is saved unassigned, with no due date.". "Publish" and "saved unassigned" disagree about what the button does. | yes | teacher | src/platform/grading/gradingContract.js:42 | teacher test harness, made-up class |
| P15. Pre-Flight on a phone | The four tab names sit at the top of tall, half-empty tabs. Misaligned. | no | teacher | not known | teacher test harness, made-up class |
| P14. Teacher dashboard, the header | "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" under "Instructor Dashboard". A list of features where a finished product shows the day. | no | teacher, visitor | src/app/teacher/TeacherWorkspace.jsx:1042 | teacher test harness, made-up class |
| P13. Teacher view, the first visit to a screen | "Loading your MathMaster workspace…" replaces the page (F23). The page goes away and comes back instead of filling in. | yes | teacher | src/app/shell/SessionGate.jsx:33 | teacher test harness, made-up class |
| P12. STAAR view, a graph on a dark page | The grid is brighter than the student's own line (F28). The least important thing stands out most. | no | student | not known | test harness, STAAR practice lesson, made-up student |
| P11. STAAR view on a phone, held sideways, scrolling | The keypad and "Open Work View" slide over the question's header (F31). Layers in the wrong order. | yes | student | not known | test harness, STAAR practice lesson, made-up student |
| P10. STAAR view, References in a window under 714 px tall | The last formula runs off the bottom (F30; patch 4 of the set). A window that does not fit its screen. Patch ready, waiting to land. | no | student | src/components/staar/StaarShell.css (`.staar-floating`) | test harness, STAAR practice lesson, made-up student |
| P9. STAAR view, the review page with nothing answered | "Congratulations, you reached the end of the test!" above nine unanswered questions. Praise for an empty test. If the wording follows the state's test, that is the owner's call. | yes | student | src/platform/staar/staarTestModel.js:135 | test harness, STAAR practice lesson, made-up student |
| P8. STAAR view, the same question at 1366 by 768 | The bar with Undo, Notes and Hint lies over the question's Submit and the line under it. The main button is half hidden until the student scrolls. | yes | student | not known | test harness, STAAR practice lesson, made-up student |
| P7. STAAR view, a "Select TWO" question | A chip reading "Multiselect" (others: "Drag and drop") beside the heading. An author's word, not a student's. | no | student | functions/shared/toolMath/responseFormats/responseFormatsModel.mjs (the kind's name) | test harness, STAAR practice lesson, made-up student |
| P6. The same question, answered wrong | "Check this", then "Not quite. You have 2 tries left.", then "Focus on: w.". Three messages for one mistake; "Focus on: w." says nothing when w is the only box. | no | student | not known | teacher test harness, made-up class |
| P5. A question with one number answer, before typing | The box shows "-2" in grey, under "For example -2.". It looks already answered, and the example is given twice. | yes | student | not known | teacher test harness, made-up class |
| P4. A lesson on a phone, held sideways | The "More" button reads "Mo…". A four-letter word cut short. | no | student | not known | teacher test harness, made-up class |
| P3. A lesson on a phone, held upright, with a fraction in the task | The bottom of the fraction touches and is cut by the Vocabulary button. Two things drawn on top of each other. | yes | student | not known | teacher test harness, made-up class |
| P2. Exit ticket, while already in it | A notice, "Exit ticket (DOL) is open — start now", over the question, and over the countdown on a phone (F9). It tells the student to do what they are doing. | yes | student | src/app/student/useTimedSectionReminders.js:66 | teacher test harness, made-up class |
| P1. Graphing calculator: type a line, close it, open it again (seen on the STAAR screen) | The equation is in its row, but no line is drawn until the row is edited. It looks broken, and a student may think the line is wrong. With the student Chromebook lane. **Mended on main since 32a5b9bb (#900).** | yes | student | not known | test harness, STAAR practice lesson, made-up student |

## From `claude/lane-goal-setting-build` @ `e810df5f1` (`docs/handoffs/lanes/goal-setting-build.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| New teacher view (or today's), Grading, Mastery (phone and laptop) | Seven small grey browser buttons, four more for exports, centred paragraphs and two class choosers: an older-looking product inside the new frame | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx:324`, `:346` | harness school |
| The same Mastery screen | "Active Texas course registry" and "0% TEKS + DOK metadata coverage": the builders' words, not a teacher's | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx:354`, `:375` | harness school |
| New student view, My Path (phone and laptop) | Two menus for the same places: the new frame's, and today's coloured buttons. On a phone they push the page's content to the lower half | yes | student, visitor | `src/components/student/MyMathPathApp.jsx:803` | harness school |
| The same My Path screen | One place with two names: "My Path" and "My Math Path". Also "Tests" and "Tests & Exams", "Rewards" and "My Rewards" | yes | student, visitor | `src/platform/student/nextView/studentFramePlaces.js:32` | harness school |
| My Path, My Progress, "Practice this skill", for a skill with no published practice (both student views; a phone, and a Chromebook once scrolled). Needs goals on | The button seems to do nothing: its explanation appears above the part of the page on the screen | yes | student, visitor | `src/components/student/MyMathPathApp.jsx:828` | harness school |
| The same My Path screen, laptop, a student with late work | The late count twice: a red dot in the frame and a yellow one on the old button | no | student | not looked up | preview's demo school |
| My Path's tabs on a phone | Five tabs wrap onto two uneven lines | no | student | `src/components/student/MyMathPathApp.jsx:814` | harness school |
| My Path's tabs, and the buttons on My Progress | Their words are in a different typeface from the rest of the page (the browser's own button font) | no | student | `src/components/student/MyMathPathApp.jsx:814` | harness school |
| My Path, My Progress, the heading | "How your skills have grown, and the weeks you've hit.": "hit" is slang, and hard for a student learning English | no | student | `src/components/student/MyMathPathProgress.jsx:229` | harness school |
| New teacher view, Find (Ctrl K), type "goals". Needs goals on | "Nothing matches that", though the page exists; "goal" offers only Weekly Path | yes | teacher, visitor | `src/platform/teacher/nextView/teacherPlaces.js:72` | harness school |
| New teacher view, Grading, Mastery, Goals, then the browser's Back button. Needs goals on | It skips Mastery and lands on the Gradebook. Pressing the Mastery tab while Goals is open does nothing | no | teacher | `src/TexasStandardsDashboard.jsx`, its views have no address | harness school |
| New teacher view, Goals page, with "All classes" in the top bar. Needs goals on | The bar says all classes; the page shows the first one | no | teacher | this lane's, E3 (`GoalEvidencePage.jsx`) | harness school |
| New teacher view, Goals page. Needs goals on | The button says "Back to TEKS & Mastery"; the tab says "Mastery" | no | teacher | this lane's, E3 (`GoalEvidencePage.jsx:211`) | harness school |
| My goal panel, first card. Needs goals on | "Set a goal" and "Not now" look the same, so the main action does not stand out; its buttons also use the browser's font | no | student, visitor | this lane's, E2 (`MyGoalPanel.jsx:196`) | harness school |

## From `claude/lane-solver-anywhere-design` @ `3d65e91af` (`docs/handoffs/lanes/solver-anywhere-design.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| A question after a wrong answer (demo student, Classwork, submit a wrong number) | Under "Not quite. You have 2 tries left." it says only "Focus on: w." | yes | student | `src/QuestionEngine.jsx` (not traced) | one number box labelled w |
| The worked solution after the last try | The answer reads "w: -25", not "w = -25" | no | student | not known | the same question |
| A question on a laptop, scrolled down (1366x768) | Page text shows faintly at both sides of the pinned "Your task" card, over grey bands | yes | student | not known | demo school lesson |
| A question on a phone in the new view (`?studentView=new`, 390x844) | Two bars stacked at the bottom, tools and Submit over the places bar, and two at the top: a little over half the screen is left for the work | yes | student | not known | demo school lesson |
| A number answer box (any question) | The example "-7" sits in the box in large type, under a line that already says "For example -7": it can be taken for an answer already typed | yes | student | not known | demo school lesson |
| Pre-Flight, "Tips by section" (teacher, creating an assignment) | "Tips should teach the mathematics, not narrate the interface… tool/workflow-aware tips": a note to the builders, not help | yes | teacher | not known | demo school lesson |
| A DOL question on a phone (new view, 390x844) | "Show progress" sits alone on a row of its own under the back and next buttons | no | student | not known | demo school DOL |
| A question on a phone with accommodations on, when a reminder appears | "Warm-Up is active — start now" covers the question until it is closed | yes | student | not known | demo student with every accommodation |
| The end of a one-question DOL | "You completed all 1 Exit ticket (DOL) question." | yes | student | not known | demo school DOL |
| Ours, not opened: Pre-Flight, "Tools for this assignment" (cut 4) | One checkbox followed by a paragraph of five sentences | no | teacher | `src/components/teacher/LessonPreflightModal.jsx` | demo school lesson |

## From `claude/lane-recovery-turn-in-build` @ `2b4d38618` (`docs/handoffs/lanes/recovery-turn-in-build.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Teacher dashboard, top of every page | "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" under the title, whatever the class or school | yes | teacher, visitor | `src/app/teacher/TeacherWorkspace.jsx:1042` | invented school, tests/browser/teacherWorkflow fixture |
| Grades, class table, Overall column, laptop | "1/6 ANSWERED" and "100% ON THOSE" break over two lines inside tall ovals, so a row fills a third of the window | yes | teacher | `src/app/teacher/gradebookTabView.jsx` | invented school, tests/browser/teacherWorkflow fixture |
| Student: Grades, See results, Continue, a finished Recovery; phone, large text | "Original", "Recovery" and "Final" run into each other | no | student | `src/components/student/SectionRecoveryRunner.jsx:758` | invented school, tests/browser/teacherWorkflow fixture |
| Student: the same page, when time ran out (only once cut 1 is live) | "Nice work finishing your Recovery." above "Time ended, so your saved answers were turned in." | no | student | `src/components/student/SectionRecoveryRunner.jsx:755` | invented school, tests/browser/teacherWorkflow fixture |
| Teacher Home, live tiles; laptop, large text | The "Establishing Baseline" pill runs past the edge of its tile | no | teacher | `src/components/common/StudentPerformanceBadge.jsx:57` | invented school, tests/browser/teacherWorkflow fixture |
| Grades, class table; phone | Columns to the right are cut off mid-word | yes | teacher | `src/app/teacher/gradebookTabView.jsx`:213 | invented school, tests/browser/teacherWorkflow fixture |
| Teacher Home, a live tile for a student with no lesson open | A red tile with the same label twice, "No assignment open", an advice box and five buttons, one of them "Parent follow-up". For a student who finished, it reads as an alarm | yes | teacher | `src/components/teacher/LiveClassMonitor.jsx` | invented school, tests/browser/teacherWorkflow fixture |
| Grades, Details, question cards | "Question 1 · multiAnswer · Grade ×4": an internal code for the kind of question | yes | teacher | `src/app/teacher/gradebookTabView.jsx`:246 | invented school, tests/browser/teacherWorkflow fixture |
| Grades, class table; laptop, 1366 wide | Column headings run together: "ClassworkPracticeDOL" | yes | teacher | `src/app/teacher/gradebookTabView.jsx`:213 | invented school, tests/browser/teacherWorkflow fixture |
| Grades, Details | "DOL Recovery" in one box and "Exit ticket" in the next name the same thing | no | teacher | not looked up | invented school, tests/browser/teacherWorkflow fixture |

## From `claude/lane-box-options-shuffle-build` @ `2675963ce` (`docs/handoffs/lanes/box-options-shuffle-build.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Student Experience, a teacher's simulated My Math Path, a question whose boxes have their own options (after this lane's cut lands) | The right option is still usually first, though students see it move. The preview does not match what a student gets | no | teacher, administrator | `src/platform/simulation/teacherPathRuntime.js:139` | none; the question banks only |
| District DOL 2 retest, questions 1, 7, 11 and 12 | The numbers change from one version to the next, but the answers to the choice boxes never do. Question 12 is always Function, Not a function, Function | yes, if two versions are shown side by side | student, teacher | `functions/seeds/secureAssessments/algebra1_district_dol2.json` | none; the question banks only |
| Algebra II Honors polynomials and radicals Test, or a teacher's preview of it, the synthetic division item that ends "Is x + 3 a factor of P(x)?" | Yes and No are both marked wrong, so a fully right answer scores 0.667. The answer-checker lane is repairing it | yes | student, teacher | `scripts/content/algebra2HonorsPolyRadicalsTest/kit.mjs:122` | none; the question banks only |

## From `claude/lane-together-tester` @ `77de0ca85` (`docs/handoffs/lanes/together-tester.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Home, a teacher with no classes; sign in | The first line says "Create a class in Administration so rosters, pacing and grades have somewhere to live." With form F in, a line further down says "Only an administrator can create one." This teacher has no Administration (finding T3) | yes | teacher | `src/components/teacher/ClassContextBar.jsx:108` | Yes: the test rig's made-up school, classes and people, on a local build; its classes deleted |
| STAAR question, a colour choice such as Yellow on Blue, calculator, select a line | "Tap a gray point on line 1 to see its coordinates." The points are yellow (finding T5; not checked on `main`) | no | student | `src/components/assessment/GraphingCalculatorPanel.jsx`, line not found | Yes: the test rig's made-up school, classes and people, on a local build |
| Classic teacher view, every page, top | "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" under "Instructor Dashboard". A fixed sentence: this school has four classes | yes | teacher | `src/app/teacher/TeacherWorkspace.jsx:1042` | Yes: the test rig's made-up school, classes and people, on a local build |
| Library, Assign to class, tick a class, Save Dates | The review is headed "Solving Linear Equations (M3 T1 L1) · Library · Solving Linear Equations (M3 T1 L1)": the title twice | yes | teacher | not known | Yes: the test rig's made-up school, classes and people, on a local build; the lesson is a real one from the repository |
| Library, Assign to class, right after Create & Assign | Three notices at once, oldest on top: "Review before assigning", still there after assigning; "Classroom needs a mapping"; then, lowest, "Published". The good news is last, under a warning about a service the teacher may not use | yes | teacher | `src/app/teacher/workspaceAssignmentActions.js:1423` and `:642` | Yes: the test rig's made-up school, classes and people, on a local build |
| Library, Assign to class, the date and class boxes, 1366 by 768 | The notice "Choose the class and dates" lies over the bottom right of the form until it is closed | yes | teacher | `src/app/teacher/TeacherWorkspace.jsx:517` | Yes: the test rig's made-up school, classes and people, on a local build |
| My Math Path, My Progress, a student with no scored work, press "Set a goal" (goals switched on) | "There is no skill to suggest yet…" with the "Set a goal" button still under it; pressing it again changes nothing | no | student | `src/components/student/goals/MyGoalPanel.jsx:136` | Yes: the test rig's made-up school, classes and people, on a local build |
| My Math Path, My Progress | "SKILLS PRACTISED": British spelling; the rest of the product says "practice" | yes | student | `src/platform/mastery/progressPresentation.js:76` and `:110` | Yes: the test rig's made-up school, classes and people, on a local build |
| My Math Path, a two-box choice question, one box wrong on the first try | "That is the last attempt for this question." and the general method; not which box was wrong, nor that it was wrong | yes | student | `functions/shared/pathSolutionSupport.mjs:213` | Yes: the test rig's made-up school, classes and people, on a local build; the question is made up too |
| Goals page, class bar on "All classes" (goals switched on) | The bar says "Showing mastery across all classes"; the page is one class, Algebra I, Period 1. The goal lane found the same in the new view | yes | teacher | `src/components/teacher/ClassContextBar.jsx:219` | Yes: the test rig's made-up school, classes and people, on a local build |
| New teacher view, Home, a teacher with no classes | "Needs you (1): 1 student to check on" and no word that a class is missing. Known: first-hour lane row 37; still so with form F in | yes | teacher | `src/platform/teacher/nextView/homeModel.js:207` | Yes: the test rig's made-up school, classes and people, on a local build; its classes deleted |

## From `claude/lane-checker-findings-build` @ `c86293ddd` (`docs/handoffs/lanes/checker-findings-build.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Lesson question `m3t2l5-cw-15` and its Honors twin, "Get to Know the Region". Read from the lesson file, not seen on a screen | "Rewrite each system with y alone", though some of the printed inequalities, such as 10 − 3x > y, already have y alone | no | student, teacher | `teacher-import-jsons`, T2 L5 Systems of Linear Inequalities | none |
| My Math Path, grade 8 mean absolute deviation (`mm_gen_8_8_11B_table-deviation`, `context-mad`, `mad-symmetric`), grade 7 `mm_gen_7_7_3A_mixed-operation`, grade 6 `mm_gen_6_6_2C_greatest-rational`. Read from the bank, not seen on a screen | Where the screen shows the stored answer, it is a fraction not worked out, such as 30/3 for 10 | yes, if the answer is shown | student, teacher | `functions/seeds/pathQuestionBank`, the grade 6, 7 and 8 files | none |

## From `claude/lane-build-gate-rider` @ `277926210` (`docs/handoffs/lanes/build-gate-rider.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any tool question, scrolled to work on it, 1366 by 768 (local test page with a copy of the lesson's bars) | The pinned task box covers part of the tool's title row and of the "Open Work View" button | no | student, visitor | not traced | made-up question |
| Any tool question answered right, 1366 by 768 (same page) | "Correct! This question is complete." appears under the tool, and the page scrolls so the top of the picture goes under the pinned task | no | student, visitor | `src/platform/student/attemptResultsReveal.js:37` | made-up question |
| Any tool question answered wrong (same page) | The message says "Not quite. You have 3 tries left." and "Read" sits in a tall box of its own beside it, so a one-line message takes 88 pixels | no | student, visitor | not traced | made-up question |

## From `claude/lane-build-balance` @ `1e2855d25` (`docs/handoffs/lanes/build-balance.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any tool question in a lesson, 1366 by 768, scrolled down to work | The tool's title and "Open Work View" show faintly behind the fixed task card, cut off by it | yes | student, visitor | not traced | the browser check's question inside a copy of the lesson's bars |
| The Balance, an equation in another letter, such as 3n + 5 = 20 | Pre-Flight refuses it: the scale reads x only | no | teacher | `balanceScaleMath.mjs`, not landed | none |
| The Balance, equations with brackets or fractions | Refused: whole weights, one x term and one number on each side | no | teacher | `balanceScaleMath.mjs`, not landed | none |
| The Balance, a student whose profile names Spanish | The tool's own words are in English | no | student | `BalanceScale.jsx`, not landed | none |

## From `claude/lane-rubric-guides` @ `7a11be785` (`docs/handoffs/lanes/rubric-guides.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| TEKS & Mastery, Student Matrix (left menu, then one class) | "100%" with "Insufficient" under it. Correct (too few questions), but it reads as a mistake. "1 question so far" would help. | yes | teacher | `src/TexasStandardsDashboard.jsx`, matrix cell; `src/masteryEngine.js:55` | Algebra I Period 1 |
| Student Grades (student menu, Grades) | The four section shares add to 101% (9, 9, 74 and 9), from rounding | yes | student | not traced | Student in Algebra I Period 1 |
| Student Grades (student menu, Grades) | Two names for one section on the same page: "Exit ticket (DOL)" and "Exit ticket" | yes | student | not traced | Student in Algebra I Period 1 |
| Teacher dashboard header (every screen, today's teacher view) | "Assignments, eight class periods, DOL schedules…" for a teacher with four classes | yes | teacher | not traced | Demo teacher, four classes |
| Weekly Path (left menu) | "Weekly Path goal" is a session count for a class. Once students can set goals, two different things will be called a goal. | no | teacher | `src/components/teacher/WeeklyPathControls.jsx:120` | Algebra II Period 3 |

## From `claude/lane-parent-access-design` @ `b189085cd` (`docs/handoffs/lanes/parent-access-design.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Parent Contact, "Record contact", choose a student, press "Generate progress brief" | The brief has a "Copy brief" button and nothing says it is for staff only, yet it can include integrity actions, support history and earlier contact notes | yes | teacher | `src/components/teacher/ParentContactCenter.jsx:98`, `src/platform/teacher/parentContactCenter.js:138` | none (read in code) |
| The same brief | It always prints "Neutral class context: not shown (fewer than 5 values or insufficient data)", because the screen never passes it the class's grades | yes | teacher | `src/platform/teacher/parentContactCenter.js:148` | none (read in code) |
| Student goal setting, the box for a student's own words (design and mock-up only, not built) | "Only you and your teacher can read this", which is not true if a parent asks the school | no, not on a screen yet | student | `docs/plans/2026-12-20-student-goal-setting-design.md:335` on `claude/lane-goal-setting-design` | none (read in the design) |

## From `claude/lane-coordinator-reports-design` @ `337682d4b` (`docs/handoffs/lanes/coordinator-reports-design.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Administration, Accounts & sign-in, "Create student account" | The grey example text in the first and last name boxes is a real person's name. **Product. #921 covers exactly these two boxes** (commit SAMPLE-NAME-IN-CREATE-ACCOUNT); it is an open draft on hold, so `main` still shows the name | yes | administrator, visitor | `src/SignInAccess.jsx:326` and `:327` | yes, the demo school |
| TEKS & Mastery, Algebra II, class Period 3, Demand & Complexity | "Never asked of this class" for DOK 1, 2 and 3, while Item Analysis beside it shows about 30 students answering them. **Product, not demo data.** Cause below | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx:491`; `src/app/teacher/useTeacherLearningPaths.js:48`; `src/masteryEngine.js`, `collectStudentEvidence` | yes, the demo school |
| Curriculum Pacing, a class | "2026-27 district calendar is active": it is the first district's calendar. **Product, not demo data:** the calendar is chosen by course alone, so every district's Algebra I and II classes get it, and students' My Math Path timing reads the same one | yes | teacher, visitor; student through My Math Path | `src/components/teacher/PacingControls.jsx:223` (words); `src/platform/path/districtUnits.js`, `DISTRICT_CALENDAR_COURSES`; `src/platform/path/studentPathOptions.js:42` | yes, the demo school |
| Weekly Path, a class, "This week" | Every student has 0 of 4 sessions and 0%, and reads "On Track". **The zeros are the demo's; the words are the product:** this screen is never given completion, so every student always reads "On Track", whatever they did | yes | teacher, visitor | `src/platform/profile/studentLearningProfile.js:435`; `src/app/teacher/useTeacherLearningPaths.js:51` (no completion passed); `src/platform/path/weeklyPathGoal.js:468` | yes, the demo school |
| Administration (opens first) | "Failures, last 14 days" and a "Run migration" button above the classes | yes | administrator, visitor | not known | yes, the demo school |
| TEKS & Mastery | Opens on Algebra I although the class in session is Algebra II, so most rows say "Insufficient" | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx` | yes, the demo school |
| TEKS & Mastery, Student Matrix | Performance labels "Masters" and "Meets" are state test words | no | teacher, visitor | `src/masteryEngine.js` | yes, the demo school |
| TEKS & Mastery, Item Analysis | Results columns cut off at the right. "guidedPractice", "multiAnswer", "developing · B2" are program words. Questions nobody reached show 0% | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx` | yes, the demo school |
| Analytics; Students, one student's panel | "Establishing baseline" and "0 skills with evidence" for students with finished, scored work. **Product:** the same cause as Demand & Complexity | yes | teacher, visitor | `src/app/teacher/useTeacherLearningPaths.js:48` | yes, the demo school |
| Every teacher screen, old view | "Instructor Dashboard" and a long list of features head every page and take a large part of the height | yes | teacher, visitor | not known | yes, the demo school |
| Demo Experience, Overview | "1 students"; "Live JSON assignments" | yes | teacher, visitor | `src/components/demo/DemoExperience.jsx` | yes, the demo school |
| Sign-in, signed out | "I'm a student" and "I'm a teacher" only: a coordinator cannot tell which to choose | no | visitor | not known | yes, the demo school |
| New teacher view, from Home | The standards report is a tab named "Mastery" under Grading, not visible from Home. Read in the code, not opened | no | teacher, visitor | `src/platform/teacher/nextView/teacherPlaces.js:72` | yes, the demo school |

## From `claude/lane-demo-sample-work` @ `9bc526c5e` (`docs/handoffs/lanes/demo-sample-work.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Grading → Tests, new view; Secure Exams, today's view | Red text from our own test tool: "The teacher harness has no fake for the callable…" | yes | teacher, visitor | `tests/browser/teacherWorkflow/fakeFunctions.js` (the missing answer); shown by `src/components/assessment/ProctorLiveMonitor.jsx:36`. Demo only. In this lane's plan | demo school, preview `11e828a6e` |
| Families → Failure notices, new view | "Example, Avery", "Sample, Jordan", "Placeholder, Kai", below 70 in TEAMS, for a class that is not linked to TEAMS | yes | teacher, visitor | `tests/browser/teacherWorkflow/fakeAdminScreens.js` (`NOTICE_STUDENTS`). Demo only. In this lane's plan | demo school, preview `11e828a6e` |
| Mastery → Goals, any class | The same twelve invented students for every class, and "12 students in the class" for a class of 30 | yes | teacher, visitor | `tests/browser/teacherWorkflow/goalFunctions.js` (`MADE_UP_CLASS`). Demo only. In this lane's plan | demo school, preview `11e828a6e` |
| Class → Attendance, new view, on a school holiday | "This class does not meet", while Home says the class is in session now | yes | teacher, visitor | demo bell times against the real calendar. Demo only. In this lane's plan | demo school, preview `11e828a6e` |
| Students → a student with supports → Supports, or Support evidence report | "IEP amendment (synthetic)" | yes | teacher, visitor | `tests/browser/teacherWorkflow/fixture.js` (`sourceLabel`). Demo only. In this lane's plan | demo school, preview `11e828a6e` |
| Students, Readiness, a student's Learning Profile, Mastery → Demand & Complexity | "Establishing Baseline" and "0 of 12" for students who finished a 29-question lesson | yes | teacher, visitor | `src/masteryEngine.js:168`. Decision 69 (B), with the owner | demo school, preview `11e828a6e` |
| A student's work → Inspect Response, on a **correct** answer | A heading that asks "Why was this marked wrong?" | yes | teacher | `src/components/teacher/StudentResponseInspector.jsx:50` | demo school, preview `11e828a6e` |
| A student's work → Inspect Response, the question's text | Raw math code: `$f(x) = 2x^4 - 5x^2 + 8x - 7$` | yes | teacher | `src/components/teacher/StudentResponseInspector.jsx:45` | demo school, preview `11e828a6e` |
| A student's work → Inspect Response, first line | The lesson's database id after its title | yes | teacher | `src/components/teacher/StudentResponseInspector.jsx:45` | demo school, preview `11e828a6e` |
| Gradebook → a student → each question's title | "polynomialWorkshop · Grade ×2": a program name | yes | teacher | `src/app/teacher/gradebookTabView.jsx:246` | demo school, preview `11e828a6e` |
| Home → Algebra II, Period 3, today's view | "class average 100%" beside "9 need a look" | yes | teacher | `src/components/teacher/LiveClassMonitor.jsx:1173` | demo school, preview `11e828a6e` |
| Any screen, today's view, the header | "eight class periods", for a teacher with four classes | no | teacher | `src/app/teacher/TeacherWorkspace.jsx:1042` | demo school, preview `11e828a6e` |
| Plan → Weekly Path | "On Track" beside every student with 0 of 4 sessions and 0% | yes | teacher | not looked up | demo school, preview `11e828a6e` |
| Demo Experience, today's view | A second, separate demo with a different teacher and nine other students | no | teacher, visitor | `src/components/demo/DemoExperience.jsx:263` | demo school, preview `11e828a6e` |
| Math Tools Lab, today's view, then any menu entry | In one scripted run an enlarged tool covered the menu, and clicks on it failed. Not confirmed by hand | yes, if confirmed | teacher | not looked up | demo school, preview `11e828a6e` |

## From `claude/lane-polish-fixes-teacher-data` @ `868406f16` (`docs/handoffs/lanes/polish-fixes-teacher-data.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Secure Exams, the live proctor monitor, a running practice test | Submit ends the student's test at once; nothing asks "are you sure?" | yes | teacher | `src/components/assessment/ProctorLiveMonitor.jsx` 48 (read in the code) | none |
| TEKS & Mastery, an Algebra II class, with the course fix applied | "0 Algebra II question records" and no levels: the made-up class has only Algebra I work | yes | teacher, visitor | the demo data | the teacher workflow school |
| Secure Exams, from the side menu, a Test with nobody assigned | A large blue button "Open secure Test sessions for this class" above "Who is assigned · 0" | no | teacher | `src/components/teacher/TestCycleControls.jsx` | the teacher workflow school with `innerScreens=1` |
| Secure Exams, from the side menu | "My Course Tests" starts at the left; "College & Career Simulations" below it is centred | no | teacher | `src/components/assessment/TeacherSecureExamDashboard.jsx` | the same |
| Grades, a class, a lesson, Details for a student: the integrity box | Its labels, lists and tick box are centred one under another, with no shared edge | yes | teacher | `src/components/teacher/AssignmentGradeOverrideControls.jsx` | the teacher workflow school |
| Grades, a class, a lesson, scrolled down | The side menu's panel stops part of the way down and leaves a tall white column beside the table | no | teacher | not looked for | the same |
| Students, a student's name, "This week" | Notes written to the student ("This supports what you are learning right now.") on a panel only the teacher reads | yes | teacher | `src/platform/path/recommendationV2.js` 61 | the same |
| Students, a student's name, "This week" | "Difficulty and depth: core expectation at stable band" | yes | teacher | `src/components/teacher/StudentLearningProfileView.jsx` | the same |
| TEKS & Mastery, from the side menu | Headings and paragraphs are centred; tables and buttons start at the left | no | teacher | `src/TexasStandardsDashboard.jsx` | the same |
| TEKS & Mastery, the line under the tabs | "0% TEKS + DOK metadata coverage" | yes | teacher | `src/TexasStandardsDashboard.jsx` 375 | the same |

## From `claude/lane-polish-fixes-question-screen` @ `60b610c3f` (`docs/handoffs/lanes/polish-fixes-question-screen.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Where | What |
| Work View, 14 of the 51 scenes | Submit appears twice: in the side list and in the work |
| Transformations Lab, laptop | The right half of the page is empty beside the graph (the Grab the Graph lane's file) |
| Graphing (plot a line) | Submit is beside the top of the graph, so it is behind the pinned bars at the foot of the work (the grades 6 to 8 tools lane has a patch in this file) |
| Graph and story matching | The two banks scroll inside a page that also scrolls, and the second graph is cut |
| Staged questions | The row of steps is cut off by "Open Work View" |
| Every question | The lesson card and question bar take the first 250 pixels, so work starts about 370 pixels down |

## From `claude/lane-polish-fixes-assignments-library` @ `41f7f89a7` (`docs/handoffs/lanes/polish-fixes-assignments-library.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Question editor: Assignments, ⋮, "Repair Center / Edit Questions" | "Copy Safe Repair Pack Prompt", "Paste JSON instead of uploading a file", "59.5 total grade-weight units" | yes | teacher, visitor | `src/AssignmentQuestionEditorBase.jsx:666` and `:695`, `src/AssignmentQuestionEditor.jsx:436` | demo school, Solving Linear Equations |
| Library, the line under every lesson | "Algebra II · onTime" (also P20 on the lead's page) | yes | teacher, visitor | `src/AssignmentLibraryBase.jsx:425` | demo school |
| The class tick boxes, in the review's Classes step and in "Assign to class" | "Algebra I — Period 1 · Period 1": the period said twice (walk row 92 has the second place only) | no | teacher, visitor | `src/components/teacher/LessonPreflightModal.jsx`, renderClasses; `src/app/teacher/assignmentsTabView.jsx`, the date form | demo school classes |
| Library, Assign to class, tick a class, Save Dates: the review opens | Two notices stacked at the bottom right cover the review's footer line and part of a panel (walk rows 28 and 116, seen again) | yes | teacher, visitor | `src/app/teacher/TeacherWorkspace.jsx:517`, `src/app/teacher/workspaceAssignmentActions.js:1423` | demo school, Two-Step Equations — Practice |
| The review's footer, no class chosen | "These reviewed choices are what MathMaster will publish" beside "saved unassigned" (walk row 73, seen again) | no | teacher, visitor | `src/platform/grading/gradingContract.js:42` | demo school |

## From `claude/lane-audit-two` @ `47f2c5b75` (`docs/handoffs/lanes/audit-two.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Transformations Lab in the student app, Grab the Graph on: Continue on the assignment, before scrolling | The question opens part-way down: the equation, the boxes and the top of the grid are under the bars and the pinned task until the student scrolls | yes | student | not known | the in-memory school, one made-up absolute value match |
| The same screen, after one scroll | Slices of the page show between the top bar, the question bar and the pinned task: half of "Transformations Lab" and half of the "Open Work View" button | yes | student | not known | the same |
| Transformations Lab after a wrong Submit (one-question test page, not the app) | Two messages under each other say the same thing: "Not yet", then "Not quite" in a red box | no | student | `src/tools/transformations/TransformationsLab.jsx`, `feedbackBlock`; the red box's file is not known | one made-up match question |
| Transformations Lab, Grab the Graph on, as the question opens | The names "vertex" and "arm" sit on the axis numbers and the target line | no | student | `src/tools/transformations/grab/GrabTheGraph.jsx`, `place` in `handle` (on the lane's branch) | the same |

## From `claude/lane-audit-three` @ `a74464908` (`docs/handoffs/lanes/audit-three.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| The assignment's instructions, in either Algebra I DOL #3 review (read in the lesson file, not on screen) | "which you will take in Eduphoria": another company's test product, which a visiting district may not use | yes | student, teacher, visitor | `teacher-import-jsons/algebra1-dol3/Algebra1_DOL3_Review.json:9`, `Algebra1_DOL3_Review_Honors.json:9` | none: the lesson file only |

## From `claude/lane-answer-keys-design` @ `cb81f54a6` (`docs/handoffs/lanes/answer-keys-design.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Exit Ticket, a choice question, after a wrong answer. Signed in as a student, question opened by its link, 1366 by 768 | All three options get a red outline, not only the one chosen, so it is unclear what was wrong. Picture: `answer-keys-design/dol-choice-wrong.png` | yes | student | not known | One made-up lesson, "Pick one." with three options |
| The same screen, and a Quiz question after Submit | The "Exit ticket (DOL) is open, start now" notice covers part of the result, even when the student is already in the Exit Ticket. Pictures: `dol-choice-wrong.png`, `quiz-right.png` | yes | student | not known | The same made-up lesson and a made-up quiz |

## From `claude/lane-server-guards-build` @ `c1506903d` (`docs/handoffs/lanes/server-guards-build.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| An open question in an assignment, the save line under it, after the server refuses an answer for a reason other than a closed assignment | "This change was not accepted because the assignment is no longer available", though the assignment is open. Found by reading the code, not seen on screen. | yes | student | `src/platform/student/saveStatusModel.js:168`, `src/app/student/assignmentWorkspaceView.jsx:1593` | none; read only |

## From `claude/lane-live-challenge-modes-design` @ `08d1b1364` (`docs/handoffs/lanes/live-challenge-modes-design.md`), copied 22:43 UTC on 2026-12-22

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Live Challenge results after a Rush or Graph the Line round (teacher: Live Challenge, create the game, play a round) | Two students with the same work and the same share right get different places, because the earlier finish wins. The accepted rule (LC-6) says they tie. It is on the game design page's build list, step 3, not started | no | student, teacher, visitor | `functions/shared/liveChallengeModes.mjs`, the `questionSet.round` ranking, `lastCorrectCompletionElapsedMs` | none: read in code |
| Student's first page after sign-in | Nothing to see. The page probably loads the server calls for the Rush and Graph the Line games before any game is opened. Not measured | no | student | `src/App.jsx:338`, `src/app/student/useLiveChallengeInvite.js:9`, `src/platform/liveChallenge/liveChallengeService.js` | none: read in code |


# Gather of 21:44 UTC on 2026-12-22 (the first)

This first gather copies every lane's whole `## Polish notes` section as the lane wrote it, before the one shape was asked for, so the rows below are in each lane's own form: about 144 rows from thirteen lanes. Every lane has now been told the shape; rows from the next gather on are in it, and each lane is asked to rewrite its older rows into it. Lanes with a heading and no row yet: Gate Rider build, Balance build. Lanes with no page or no heading yet are listed on the board.

## From the together-tester lane (`claude/lane-together-tester` @ `30b36c304`, `docs/handoffs/lanes/together-tester.md`), copied 21:44 UTC on 2026-12-22

| Screen, and how to reach it | What a person sees | Why it reads unfinished | Who meets it |
|---|---|---|---|
| Classic teacher view, every page, top | "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" under "Instructor Dashboard" | A fixed sentence: this school has four classes | Every visiting teacher |
| Library, Assign to class, tick a class, Save Dates | The review is headed "Solving Linear Equations (M3 T1 L1) · Library · Solving Linear Equations (M3 T1 L1)" | The title twice | A teacher's first lesson |
| Right after Create & Assign | Three notices at once, oldest on top: "Review before assigning", still there after assigning; "Classroom needs a mapping"; then, lowest, "Published" | The good news is last, under a warning about a service the teacher may not use | A teacher's first lesson |
| Assign to class, the date and class boxes, 1366 by 768 | The notice "Choose the class and dates" lies over the bottom right of the form until it is closed | A notice about the form covers part of it | A teacher's first lesson |
| My Math Path, My Progress, a student with no scored work, press "Set a goal" (goals on) | "There is no skill to suggest yet…" with the "Set a goal" button still under it | Pressing it again changes nothing | A new student, when goals are on |
| My Progress | "SKILLS PRACTISED" | British spelling; the rest of the product says "practice" | Every student |
| My Math Path, a two-box choice question, one box wrong, first try | "That is the last attempt for this question." and the general method; not which box was wrong, nor that it was wrong | The student is told it is over, not what happened. Seen on a made-up question | Every student on Path |
| Goals page, class bar on "All classes" (goals on) | The bar says "Showing mastery across all classes"; the page is one class, Algebra I, Period 1 | The two name different things (the goal lane found the same in the new view) | A teacher, when goals are on |
| New teacher view, Home, no classes | "Needs you (1): 1 student to check on" and no word that a class is missing | Known, first-hour lane row 37; still so with form F in | A teacher with no classes |

## From the teacher first hour lane (`claude/lane-review-teacher-first-hour` @ `3507a7bc0`, `docs/handoffs/lanes/review-teacher-first-hour.md`), copied 21:44 UTC on 2026-12-22

Raised only; nothing here is being fixed. "Finding" means a row in the tables above has the detail.

| # | Screen, and how to reach it | What a person sees | Why it reads unfinished | Who meets it |
|---|---|---|---|---|
| P1 | Home, with a student working | Raw math code in the student tiles: "Isaiah says $\sqrt{20} = 10$, because…" (finding 16) | Looks like a broken page | Every teacher during class |
| P2 | Assignment review, preview table | "Evaluate $\sqrt{ {{s2}} }$ and $ {{t}}^2 $.", "translations.es", "solutionReview" (finding 11) | Code on a teacher's screen | Every teacher who assigns |
| P3 | Gradebook, Details | "Question 1 · multiAnswer · Grade ×1.5" (finding 13) | An internal type name, and no question text | Every teacher who grades |
| P4 | Gradebook, a response, its history | "2026-12-22T11:07:44.865Z" (finding 18) | A machine's time, not a clock time | A teacher who has regraded |
| P5 | Review and gradebook badges | "RIGOR UNKNOWN", "Content V1", "ONTIME", "SECTION VERSIONS" (finding 20) | Labels for the makers, in capitals | Every teacher |
| P6 | Right after assigning, Google Classroom never connected | "MathMaster assignment published; Classroom needs a mapping" (finding 15) | Success reads like a fault | Teachers without Google Classroom |
| P7 | Classes, when the project has none | "No classes yet." above eight cards, "Period 1" to "Period 8", "0 students" (finding 19) | The page contradicts itself | The first teacher of a new district |
| P8 | Any teacher screen on a phone | Title and header buttons fill about 310 px before the content (second pass) | More than a third of the screen is header | Teachers on a phone |
| P9 | Paste AI Assignment, with ordinary text | "Unexpected token 'S', "Slope less"... is not valid JSON" (finding 10) | A programmer's error message | A teacher pasting their own lesson |
| P10 | Students, Open, My Math Path, new student | A red box starting "evaluation error at L2677:22" (finding 8). Emulator wording; production's differs | A database message on screen | Every teacher of a new student |
| P11 | Grade Export, a student who never started | "No finalized canonical grade" (finding 21) | "Canonical" means nothing to a teacher | Every teacher at export time |
| P12 | Classic view, Grades, on an upright tablet (S20) | Column heads run together, "ClassworkPracticeDOL"; the "1/6 ANSWERED" badge wraps into an oval; each row is up to 280 px tall | The table does not fit and was not made to | Teachers on a tablet, and at 1366 px too |
| P13 | Classic view, every screen, top left | "Instructor Dashboard" and "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" | A list of features, not the teacher's name or class, on three lines of every screen | Every teacher in the classic view |
| P14 | Classic: Action Center, TEKS & Mastery | "Each row links back to its authoritative workflow."; plain grey browser buttons "Export TEKS CSV", "Export Matrix", "Full JSON" | Developer wording, and buttons unlike the rest of the product | Every teacher in the classic view |
| P15 | New view, Families | "records stay connected by canonical student ID."; the "Date and time" box sticks out past its card | Developer wording, and a box out of line | Every teacher who records a contact |
| P16 | New view, any place with tabs, on a tablet or phone | The last tab is cut mid-word ("Liv", "Pa", "Outl") with no arrow or fade; "Ctrl K" wraps onto two lines on the tablet | Reads as a mistake, and hides that there are more tabs | Teachers on a tablet or phone |
| P17 | New view, moving between places | Some titles are centred ("Gradebook and Evidence", "Class & Bell Schedule Settings"), others are on the left ("Classes", "Students", "Sync") | The screens look made at different times | Every teacher in the new view |
| P18 | Student's result page after a regrade | "Your teacher updated your grade … (Questions 17, 18 and 19)" | Everywhere else the student knows these as "Exit ticket Q1" to "Q3" | Any student who was regraded |
| P19 | Gradebook, a section score after a Recovery | "67%R" | The R is not explained, not even on hover | Every teacher once a Recovery is done |
| P20 | Home, below the student tiles | "Home is using the lightweight live roster so it does not keep every student's historical grade record in memory." | A note between programmers | Every teacher, every day |
| P21 | New view, Setup, Google Classroom, not connected | "1. Classroom connection", then "8. Grade passback monitor" | Steps 2 to 7 are hidden, so it looks like a mistake | Anyone before connecting |
| P22 | New view, Setup, Math Tools, below a tool | "Capability Contract { "supportsAttempts": true, … }" and "Attempt Event Preview" | Program output on a teacher's screen | Anyone trying a tool |
| P23 | New view, Grading, Readiness | "n=0 evidence-qualified", "TSIA2 CRC ON TRACK", "Diagnostic Level 6 is an alternate official pathway" | A statistician's note | Every teacher who opens it |
| P24 | New view, Grading, Tests | The tab says "Tests"; the page is "College & Career Simulations" | A teacher looking for a unit test is in the wrong place | Every teacher |
| P25 | New view, Class, Live Challenge | "Correct at 0s → 1,200", "Correct at 11s → 1,151" and three more lines, before "Create Lobby" | A scoring table before the one button | Every teacher starting a game |
| P26 | New view, Class, Attendance | "This class did not meet on 2026-12-22." | A computer's date | Every teacher |
| P27 | New view, Plan, Library | "Library Repair Center" and "No V5 Library assignments" come first | Repairs before lessons, and a version number | Every teacher |
| P28 | New view, Families, Contact | "Families to contact (0)" on top of an older page with its own title, "Parent Contact Center" | Two designs on one screen | Every teacher |

## From the student Chromebook day lane (`claude/lane-review-student-chromebook-day` @ `180a1762d`, `docs/handoffs/lanes/review-student-chromebook-day/STATUS.md`), copied 21:44 UTC on 2026-12-22

The new student view has its own list, in `new-student-view.md`.

Raised only. Things seen in passing that fall short of a finished product.

| Screen, and how to reach it | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| Any classwork, Warm-Up or exit ticket question that is an equation to solve | An empty pale rounded square under the title "Literal Equations", above the answer box (`shots/words3-warmup-with-and-without.png`) | It looks like a picture that did not load | Every student |
| The same questions | The title "Literal Equations" over "Solve 2y = 10 for y." | It is the lesson tool's name, not something a student needs | Every student |
| Answer box, the same questions | The gray words "type expression for y" | No capital letter; it asks for an expression where the answer is a number | Every student |
| Exit ticket, on opening | "The exit ticket is open now" with "Start the exit ticket" above the exit ticket already open, and a pop-up saying "start now" as well | Three invitations to do what the student is doing | Every student, every exit ticket |
| Exit ticket | "Answer all 1 question before the timer reaches zero." | "all 1 question" | Every one-question exit ticket |
| The bar over the question | "Exit ticket (DOL)" | DOL is staff shorthand | Every student |
| Any page with the large-text support | The toolbar's words double in size and take two rows; the question stays small (findings 18 and 23) | The support enlarges the wrong things | Students with that support |
| Any question while offline | "Device reporting unavailable (callable-internal); locally saved work is unchanged." (finding 7) | An engineer's sentence | Every student who loses Wi-Fi |
| Test, "Submit test" while offline | One word: "internal" (finding 16) | An error code | Every student who loses Wi-Fi |
| The sign-in page | "guided notes, interactive graphing and daily exit tickets (DOL) — on whatever device is in front of you." | Selling words on a page students see daily | Every student |

## From the accessibility lane (`claude/lane-review-accessibility` @ `6c8171592`, `docs/handoffs/lanes/review-accessibility.md`), copied 21:44 UTC on 2026-12-22

Kept for the owner's standing instruction: what falls short of a finished commercial product, in look or in working. **Raised only;
nothing here is fixed or patched.** Seen in the harness with made-up students, on main of 22 December, before `d542afea`. "F" numbers are findings above.

| # | Screen, and how to reach it | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- | --- |
| P1 | Graphing calculator: type a line, close it, open it again (seen on the STAAR screen) | The equation is in its row, but no line is drawn until the row is edited | It looks broken, and a student may think the line is wrong. With the student Chromebook lane | Students who close the calculator between questions |
| P2 | Exit ticket, while already in it | A notice, "Exit ticket (DOL) is open — start now", over the question, and over the countdown on a phone (F9) | It tells the student to do what they are doing | Every student whose exit ticket opens |
| P3 | A lesson on a phone, held upright, with a fraction in the task | The bottom of the fraction touches and is cut by the Vocabulary button | Two things drawn on top of each other | Students on phones |
| P4 | A lesson on a phone, held sideways | The "More" button reads "Mo…" | A four-letter word cut short | Students on phones |
| P5 | A question with one number answer, before typing | The box shows "-2" in grey, under "For example -2." | It looks already answered, and the example is given twice | Every student on a typed answer |
| P6 | The same question, answered wrong | "Check this", then "Not quite. You have 2 tries left.", then "Focus on: w." | Three messages for one mistake; "Focus on: w." says nothing when w is the only box | Every student who misses one |
| P7 | STAAR view, a "Select TWO" question | A chip reading "Multiselect" (others: "Drag and drop") beside the heading | An author's word, not a student's | Students in the STAAR view |
| P8 | STAAR view, the same question at 1366 by 768 | The bar with Undo, Notes and Hint lies over the question's Submit and the line under it | The main button is half hidden until the student scrolls | Students on laptops |
| P9 | STAAR view, the review page with nothing answered | "Congratulations, you reached the end of the test!" above nine unanswered questions | Praise for an empty test. If the wording follows the state's test, that is the owner's call | Students in the STAAR view |
| P10 | STAAR view, References in a window under 714 px tall | The last formula runs off the bottom (F30; patch 4 of the set) | A window that does not fit its screen | Students on short laptop screens |
| P11 | STAAR view on a phone, held sideways, scrolling | The keypad and "Open Work View" slide over the question's header (F31) | Layers in the wrong order | Students on phones |
| P12 | STAAR view, a graph on a dark page | The grid is brighter than the student's own line (F28) | The least important thing stands out most | Students in the dark theme |
| P13 | Teacher view, the first visit to a screen | "Loading your MathMaster workspace…" replaces the page (F23) | The page goes away and comes back instead of filling in | Teachers |
| P14 | Teacher dashboard, the header | "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" under "Instructor Dashboard" | A list of features where a finished product shows the day | Teachers in the classic view |
| P15 | Pre-Flight on a phone | The four tab names sit at the top of tall, half-empty tabs | Misaligned | Teachers on phones |
| P16 | Pre-Flight, no class chosen | "Ready to create. These reviewed choices are what MathMaster will publish." and "No classes selected. The assignment is saved unassigned, with no due date." | "Publish" and "saved unassigned" disagree about what the button does | Teachers |
| P17 | Pre-Flight, the adaptive preview; the gradebook table | 17 buttons that say only "Why" (F18); eight that say only "Details" (F16) | A wall of identical buttons | Teachers |
| P18 | Teacher sidebar with wider text spacing | Five names cut with "…" though there is room for a second line (F19) | Names cut in the main menu | Teachers who widen spacing |
| P19 | Live Challenge lobby | A dot beside "players in" pulses without end (F11) | Movement that means nothing | Students waiting |
| P20 | New teacher view, Plan and Library, each lesson | Labels "Content V1" and "ONTIME" (in Library, "onTime") | The program's own codes, not a teacher's words | Every teacher, on the first lesson list they see |
| P21 | New teacher view, Plan, Library | "Library Repair Center" is the first and largest thing, above the lessons | It opens a new product by offering to repair it | A visitor opening the Library |
| P22 | New teacher view, Plan, Library, "Assign to class" | The page jumps to another tab and scrolls down, then a notice covers part of the form (F39) | Feels like something went wrong | A teacher assigning a first lesson |
| P23 | The same form | The date boxes are plain, square and in a typewriter font beside rounded, styled controls | Unstyled | The same teacher |
| P24 | Create and Assign, "Paste AI Assignment" with the browser's clipboard blocked | "Failed to execute 'readText' on 'Clipboard': Read permission denied." | A programmer's message shown to a teacher | Teachers whose browser asks or refuses |
| P25 | Create and Assign, Build with nothing filled in | "…before copying the AI build request" though Build was pressed (F41) | Another button's words | A teacher building a first lesson |
| P26 | Create and Assign, step 1 | "NO CODE REQUIRED", "one complete AI build request", "CCMR fidelity requirements" | Talks about how it is made, not what the teacher gets | A teacher building a first lesson |
| P27 | New teacher view, Plan, the first screen | Making a new lesson is a closed grey row, "Create and Assign", with no button | The main job of the page is easy to miss | A visitor building a first lesson |
| P28 | New teacher view, a lesson's "More actions" | Sixteen choices in one list, "Delete" last after "Archive" | Long, ungrouped | Teachers |
| P29 | New student view, the places | The rail says "My Path", "Rewards", "Tests"; the coloured buttons and the page titles say "My Math Path", "My Rewards", "Tests & Exams" | The same place under two names on one screen | Every student |
| P30 | New student view, Home | "All work saved" twice, in the top bar and under the coloured buttons | Repeated | Every student |
| P31 | New student view, browser text at 200% | The top of the "M" mark is cut off | Clipped logo | Students who enlarge text |
| P32 | New student view, after choosing Assignments or Grades by the rail; the current view's first hint | A black box is drawn round the page heading, or round the hint | It is the browser's own focus outline, not the product's blue ring; it looks like a mistake | Every student |
| P33 | Student question, window at 200% zoom | "More" in the question bar is cut to "M…" or "Mo" | A button with half a word | Students who zoom |
| P34 | Live Challenge projector, text at 150% | The title is cut: "Period 3 Warm-Up C…" with room below it | Cut in front of the class | Teachers who enlarge text |
| P35 | New teacher view, Families, Contact | Labels centred over left-aligned boxes; the follow-up date box is square and runs past the card's edge | Unstyled beside its neighbours | Teachers |
| P36 | New teacher view, Grading, Readiness | Row names and explanations are centred under left-aligned headings; the page has no "Readiness" title as the other tabs do; two students are "Name unavailable" (this may be the harness's data) | Reads like an older screen | Coordinators, who will look here |
| P37 | Live Challenge, a wrong answer | The student is told "0% credit +0 points", never that the answer is not right | Cold, and unclear beside "Correct! +1146 points" | Every student who misses a round |
| P38 | Live Challenge, round results | The "T-1st" medal wraps to two lines and spills out of its circle | Overflowing badge | Students who tie |
| P39 | A lesson while the Warm-Up is open | A yellow bar says "Warm-Up active, 9:36 remaining" and a pop-up says the same again, over the question, for about ten seconds on each page load | Said twice, and in the way (F52) | Every student in the first minutes of class |
| P40 | New student view with "Larger text" | "Assignments" is wider than its place on the rail and touches both edges | Cramped | Students with that support |
| P41 | My Math Path, two bank questions as the generator fills them | "f(x) = (x − (1))² + 5", "√(x − (5))"; another begins with a small letter, "cold drink sales and…" | Looks machine-made | Every student, and a visitor on a first Path question |
| P42 | "Directions broken into short steps", question "Words to symbols. Write each statement…" | Step 1 is "Words to symbols.", the question's title | A step with nothing to do | Students with that support |
| P43 | "Support tools" on a lesson | A list of sentences ("Use Calculator when a question allows it"), nothing in it can be pressed | Looks like a menu, is a note | Students with supports |

## From the answer checker lane (`claude/lane-answer-checker-survey` @ `118a0ed43`, `docs/handoffs/lanes/answer-checker-survey.md`), copied 21:44 UTC on 2026-12-22

Things seen in passing that fall short of a commercial product. Raised only; nothing here is fixed by this lane.

| Screen, and how to reach it | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| Live Challenge, a student's round, on a question the round cannot draw | A red box: "This question cannot be answered safely in Live Challenge. Replace this round before students play." | It is written for the teacher but shown to the student, who cannot replace a round | Students. Main's own draws never reach it from the bank; a safeguard is part of the Live Challenge patch |

## From the goal setting build lane (`claude/lane-goal-setting-build` @ `cd72d9415`, `docs/handoffs/lanes/goal-setting-build.md`), copied 21:44 UTC on 2026-12-22

Standing instruction from the owner: raised only, nothing fixed. Seen on 22 December with made-up students.

| Screen, and how to reach it | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| New student view, My Path (phone and laptop) | Two sets of the same links: the new frame's places, and today's coloured buttons Home, Assignments, Grades, My Math Path | Two menus for the same places; on a phone they push the page's content to the lower half | Every student in the new view |
| The same screen | Three title lines: "My Path", the blue bar, "My Math Path" | One place has two names ("My Path" and "My Math Path", "Tests" and "Tests & Exams", "Rewards" and "My Rewards") | Every student in the new view |
| The same screen, laptop, with late work | The late count twice: a red dot in the frame, a yellow one on the old button | The same fact in two colours | A student with late work |
| My Path, My Progress, "Practice this skill", when a skill has no published practice (both views: a phone, and a Chromebook once scrolled) | Nothing seems to happen; the explanation is above the screen | A button that looks dead | A student whose goal or skill has no practice yet |
| My Path's tabs, and the buttons on My Progress, including this lane's My goal panel | These words are in a different typeface from the rest of the page | The browser's own button font shows through (`font-family` is not inherited) | Every student; the panel's part is this lane's, in E2, which is frozen |
| My Path's tabs on a phone | Five tabs wrap onto two uneven lines | No planned phone layout | Every student on a phone |
| New teacher view, Grading, Mastery | Seven small grey browser buttons (Student Matrix to Goals), four more for exports, centred paragraphs, and two class choosers | It looks like a different, older product inside the new frame | Every teacher who opens Mastery |
| The same screen | "Active Texas course registry", "0% TEKS + DOK metadata coverage" | Words for the people who built it, not for a teacher | Every teacher who opens Mastery |
| New teacher view, Find, typing "goals" | "Nothing matches that" | The feature exists but cannot be found by its name | A teacher looking for goals, once they are on |
| New teacher view, Goals page | The button says "Back to TEKS & Mastery"; the tab says "Mastery" | Two names for one place | Teachers, once goals are on; this lane's own |
| My goal, first card | "Set a goal" and "Not now" look the same | The main action does not stand out | Every student, once goals are on; this lane's own |
| My Progress, heading | "How your skills have grown, and the weeks you've hit." | "Hit" is slang, and hard for a student learning English | Every student |

## From the solver support lane (`claude/lane-solver-anywhere-design` @ `41af0b69c`, `docs/handoffs/lanes/solver-anywhere-design.md`), copied 21:44 UTC on 2026-12-22

Raise only; nothing here is fixed by this lane. Seen in the harness on `d542afea`.

| Screen and how to reach it | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| A question on a laptop, scrolled down (1366x768) | Page text shows faintly at both sides of the pinned "Your task" card ("If you m…", "…toward") | Half-hidden words behind a pinned card look like a drawing fault | Every student who scrolls a long question |
| A question on a phone in the new view (`?studentView=new`, 390x844) | Two bars stacked at the bottom, tools and Submit over the places bar, about 124 px, with the navy bar and the task pinned above | A little over half the screen is left for the work | Every phone student, once the new view is on |
| A number answer box (any question) | The placeholder "-7" sits in the box in large type, under a line that already says "For example -7" | It can be taken for an answer already typed | Every student |
| Pre-Flight, "Tips by section" | "Tips should teach the mathematics, not narrate the interface… tool/workflow-aware tips" | It reads as a note to the builders, not help for a teacher | Every teacher creating an assignment with Classwork or Practice |
| A DOL question on a phone (new view, 390x844) | "Show progress" drops onto a row of its own under the back and next buttons | A lone button on an empty row looks like a layout slip, and it takes space from the question | Phone students, where the section's name is long |
| A question on a phone, when a reminder appears ("Warm-Up is active — start now"), with accommodations on | The reminder covers the question's text | The student cannot read the task until they close it | Phone students while a timed section is open |
| The end of a one-question DOL | "You completed all 1 Exit ticket (DOL) question." | The sentence is built for many questions | Every student with a one-question DOL |
| Ours, not opened: "Solve it step by step" under the answer box (slice 5) | A grey button with the browser's own bevel, beside the platform's rounded blue ones; the equation box has a bevelled edge too | It looks unstyled | Students, once the solver is on |
| Ours, not opened: the solver's panel just after it opens (slice 5) | Phone: the equation box is at the bottom edge and Start is below it. Laptop: the tools bar covers part of the row with Start | The next step is hidden at the moment it is needed | Students, once the solver is on |
| Ours, not opened: Pre-Flight, "Tools for this assignment" (slice 4) | One checkbox followed by a paragraph of five sentences | Too much to read for one switch | Teachers, once the solver is on |

## From the Recovery turn-in build lane (`claude/lane-recovery-turn-in-build` @ `f49e159b2`, `docs/handoffs/lanes/recovery-turn-in-build.md`), copied 21:44 UTC on 2026-12-22

- **Teacher Home, Live Class tile.** A student with no lesson open gets a red tile, the same label twice, "No assignment open", an advice box and five buttons, one of them "Parent follow-up". For a student who finished, it reads as an alarm. Every teacher meets it each period.
- **Grades, Details, question cards.** "Question 1 · multiAnswer · Grade ×4" shows an internal code for the kind of question. Every teacher who opens Details.
- **Grades, class table.** The column headings run together at 1366 wide ("ClassworkPracticeDOL"). Every teacher.
- **Grades, Details.** "DOL Recovery" in one box and "Exit ticket" in the next name the same thing.

## From the options shuffle build lane (`claude/lane-box-options-shuffle-build` @ `5c31a5ea6`, `docs/handoffs/lanes/box-options-shuffle-build.md`), copied 21:44 UTC on 2026-12-22

| Screen, and how to reach it | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| Student Experience, a teacher's simulated My Math Path, a question whose boxes have their own options | Once this lands, the right option is still usually first there, though students see it moved | The preview does not match what a student gets | Teachers and instructional coordinators |
| Honors polynomials and radicals Test, the synthetic division item that ends "Is x + 3 a factor of P(x)?" | Yes and No; either one is marked wrong | A right answer loses a third of the item | Honors Algebra II students, and a teacher checking the item in the Test preview |
| District DOL 2 retest, question 12 (and 1, 7 and 11) | The numbers change from one version to the next, but the boxes' answers never do | A repeat of the item can be answered from memory | Algebra I students who take a retest |

## From the checker findings build lane (`claude/lane-checker-findings-build` @ `b42c4faa1`, `docs/handoffs/lanes/checker-findings-build.md`), copied 21:44 UTC on 2026-12-22

Raised only; nothing here is fixed by this lane.

| Where | What a person sees | Why it reads unfinished | Who meets it |
|---|---|---|---|
| My Math Path, grade 8 8.11B (`table-deviation`, `context-mad`, `mad-symmetric`), grade 7 7.3A `mixed-operation`, grade 6 6.2C `greatest-rational`. Read from the bank, not on a screen | The stored key is a fraction not worked out, such as `30/3` | If a screen shows the key, it shows `30/3` where 10 is meant | Students, if the key is shown |
| Lesson `m3t2l5-cw-15` and its Honors twin. Read from the lesson file, not on a screen | "Rewrite each system with y alone", and some of the printed inequalities already have y alone | There is nothing to rewrite | Students |

## From the Gate Rider build lane (`claude/lane-build-gate-rider` @ `547b8a5bc`, `docs/handoffs/lanes/build-gate-rider.md`), copied 21:44 UTC on 2026-12-22

None yet.

## From the Balance build lane (`claude/lane-build-balance` @ `9c7b17d11`, `docs/handoffs/lanes/build-balance.md`), copied 21:44 UTC on 2026-12-22

None yet.

## From the parent access design lane (`claude/lane-parent-access-design` @ `2e1545772`, `docs/handoffs/lanes/parent-access-design.md`), copied 21:44 UTC on 2026-12-22

1. An account-linking check is missing; details with the lanes lead.
2. **The student goal design's line "Only you and your teacher can read this"** (section 4.1, `claude/lane-goal-setting-design`) is not true if a parent asks the school. The legal research record (its question 4) suggests other words. Fix before goals are switched on.
3. **The Progress brief** (`src/platform/teacher/parentContactCenter.js`) sits in Parent Contact and has a copy button, but can carry integrity actions, support history and contact notes. A line saying "for you, not for the family" would help. Its class-median line is not fed by today's screen, so it prints "not shown".
4. **`docs/authentication.md`** says any teacher may read `grades/{studentId}`. The rules now limit it to the student's own teacher and administrators (`firestore.rules`, `match /grades/{studentId}`).

