# The polish walk's open rows: built, blocked, or free

Read only. Asked by the lanes lead, 25 December 2026, 23:31 UTC. The page read: `docs/handoffs/lanes/polish-walk.md` on `claude/lane-polish-walk` at `e49656119` (22:04 UTC). Base: `1d0c8fcc1c88` (#1015).

**271 rows say NOBODY in "HELD BY", 19 of them after other words.** The page counts the other 252.

| | Rows |
| --- | --- |
| Gone already, on the base or in the third set | 10 |
| Already built, the whole row or all that the page gives to nobody | 26 |
| Built in part: only the last column is still free | 25 |
| On files that are not in the base: nobody can build these now | 15 |
| Old screen only: left, by the page's own rule | 8 |
| Open, but not simply free to claim | 28 |
| Free, as far as this search shows | 159 |

## Before you claim a row

- **159 rows are free by this search. 9 of them have been claimed since** (named in the last column), which leaves 150.
- **28 were looked at by the solver lane on 26 December,** on main with the fourth set (`a03ea60b50c3`); the last column says what it found. Sizes and exact words: `docs/handoffs/lanes/solver-anywhere-design.md` on `claude/lane-solver-anywhere-design`, "The free survey rows".
- **118 say "Check first".** Another lane has an unmerged patch in the same file. The list at the foot of this page names each patch. It is a reason to look, not a sign that the row is cured.
- **14 have no file I could fix on,** so nothing could be checked for them. The rest had no such patch.
- **I read the opening lines of every patch's note on that list** against the rows, and the code of the likely ones. Five rows left the free table: N9 and 735 (built), 484 (already on `main`), 199 and 211 (built in part). Two that came close stay free, 277 and 98: `SETTINGS-NOT-SAVED-OVER` says when a folder is not added, renamed or removed, not when a lesson is not moved; `CASE-REVIEW-READS-CLEAR` changes that page and leaves the 14 tabs.
- **Which file:** the page names it for some rows. For the others I found it by the words on the screen, so a cure in a second file can still be missed.

## How far to trust it

- **Searched:** 2,716 different patch files on 771 pushed `claude/` branches, 158 of them lanes; every lane page; the lead's board; and the code of every branch that changes the app, which covers the 36 open pull requests.
- **Three ways for each row:** its number, its own sentence in the lines a patch takes out, and my reading of the names of the 722 patches that are not on the base. For most rows I also searched other words from the row.
- **No row marked embarrassing is truly free.** Six are built (696, 708, 711, 740, 742, N105), five are built in part (9, 37, 344, 380, 456), 642 is on an old screen, and 713 is the question bank's own text.
- **"Built" means the patch's note says it cures this fault.** I ran none of these patches and pressed none of these rows on a screen, but for N87. Most wait for the owner's yes.
- **"Free" means nothing was found. It is not proof.** A cure under quite different words, or not pushed yet, would be missed. Post the claim line first, as always.
- **sha256** is the first 12 characters. Where a patch was cut more than once I give one cut; its lane's page names the newest.
- **On #1015's head `07714767a9ef`,** these do not go on by themselves, because of code, a test or a CI file, and need the patch before them or a new cut: rows 93, 218, 250, 679, 696, 708 (its first half), N4, N41, 172 and 490. The others do, some of them with their ledger records to be made again.
- **Corrected 26 December, from the solver lane's look at the screens:** 397 is gone and left the free table. That lane also called 75 gone; it is not: the card is in `QuestionEngine.jsx`, line 3905, and shows after a last miss too.
- **Corrected again 25 December, 23:51 UTC:** N9, 735, 484, 199 and 211 left the free table; the file check and the column of rows held since were added.
- **Corrected 25 December, 23:43 UTC:** the first version called row 108 and part of row 189 built by patches that had been withdrawn. No other patch named here is under a ruling of that kind that I could find.

## Gone already, on the base or in the third set (10)

| Row | What the page says | Where it went |
| --- | --- | --- |
| 76 | Small tags "6.2A" and "3". | Third set (#1015): `13-ROWS-76-381` `ff1332788772`, `lane-live-challenge-game-design` |
| 108 | The teacher sees "Not started"; the student's own page says in progress. | `LEFT-THE-LESSON` `21897d53da5c`, `lane-polish-fixes` (row 406, #995): "No assignment open · 2 answered". Left: a student who opened the lesson and finished no question still reads "Not started" |
| 191 | "This supports what you are learning right now", written to the student on the teacher's | Coordinator reports lane, 25 December: nothing left to build. "0 revisions · immutable" is row 743 |
| 381 | "You tied for 1st of 4". | Third set (#1015): `13-ROWS-76-381` `ff1332788772`, `lane-live-challenge-game-design` |
| 484 | A button for the other teacher's class, and the page may open on it: "0 in class", all z | `TEACHER-SEES-OWN-CLASSES`, on `main` through #901, merged after the row was seen: a teacher's screens offer only their own classes. Read in the code. A root administrator still sees them all. `A-LESSON-TWO-TEACHERS-SHARE` `547e6974ee45`, `lane-build-gate-rider` adds the rest: Grades opens the teacher's own class, and a lesson only others have says so |
| 595 | "Showing the class for this class". | Read in the code: `src/app/screenScopes.js` took the line out |
| 687 | A small empty grey box stands above "y =", where the formula would be. | Read in the code: `src/LiteralGrader.jsx` draws the box only for a formula |
| 651 | "week of 2026-12-14" and "Nico Ashdown", under a table with "Dec 9, 2026" and "Ashdown,  | The names: third set (#1015), `WEEKLY-PATH-NAMES-LAST-FIRST` `c53d63677975`, `lane-student-view-screens`. The date: `STUDENT-RECORDS-IN-WORDS` `c79f56c70964`, `lane-walk-coordinator-admin` (not merged) |
| N87 | The "Question complete" label sits half under the lesson strip. | Not seen by the worksheet lane, nor by this one in 8 runs, both student views; on a laptop the whole label can be behind the pinned task card |
| 397 | 5x − 5x stays on the right and cannot be crossed out. Simplify does clear it. | The solver lane, 26 December, on a screen: the race board lets the two terms be crossed out. `lane-solver-anywhere-design` |

## Already built, the whole row or all that the page gives to nobody (26)

| Row | What the page says | Patch, sha256, branch |
| --- | --- | --- |
| 93 | "class average 100%" beside "8 need a look" and eight students who have not started. | `live-room-counts-answers` `2c532d826727`, `lane-review-teacher-first-hour`. HELD for the owner, and it must be cut again: it does not apply on #1015. The same patch answers row 458 |
| 218 | The skills follow one district's Algebra I calendar. | `PACING-CALENDAR-BY-DISTRICT` `d19016e5314f`, `lane-last-three-switches` |
| 696 | Headings with no row and no word under them. | `GRADEBOOK-SAYS-WHAT-IT-FOUND` `58ed9ad0b2b5`, `lane-build-grab-the-graph` |
| 708 | "No students match that search." Nobody searched. "Establishing Baseline" beside every s | `NO-STUDENTS-YET` `0fd9fd9698aa`, `lane-polish-fixes`; `NOT-READ-IS-NOT-NONE-HOME-AND-STUDENTS` `a614ab5c6c13`, `lane-build-gate-rider` |
| 711 | "0 of 48 skills mastered" under "Can't reach MathMaster right now". | `PATH-UNREAD-IS-NOT-ZERO` `2ec3197a21fa`, `lane-solver-anywhere-design` |
| 740 | Three of the five cards are SAT, ACT and TSIA2. | `READINESS-FITS-A-MIDDLE-SCHOOL` `2d924d54173b`, `lane-coordinator-reports-design` |
| 742 | The table is cut in the middle of "Mastery". "View as Student" is out of sight, and noth | `DEMO-STUDENTS-ON-A-PHONE` `09ae18d5d172`, `lane-coordinator-reports-design` |
| 267 | "Period Unassigned" and "No assignments have been given to your class yet." | `STUDENT-NOT-READ-IS-NOT-NONE` `66d75be4cb49`, `lane-empty-loading-error-states` |
| 270 | "Only the teacher of record for every assigned class may publish this lesson's generated | `A-LESSON-TWO-TEACHERS-SHARE` `547e6974ee45`, `lane-build-gate-rider` |
| 286 | A wrong answer says "The graph is right but…", though no graph was asked for. | `23-ROW-286-NO-GRAPH-PRAISED` `417cd6067350`, `lane-polish-student-screens` |
| 679 | "Answer saved… you can change it until you submit", but there is no Submit button in sig | `OWNER-GATED-recovery-fits-a-phone-THIRD-AFTER-O80-AND-TEST-ONLY` `9b9528bceda6`, `lane-recovery-turn-in-build` |
| 432 | A "·" button beside an empty folder does nothing. Four buttons are all named "Create cod | The Library: LIBRARY-FILTERS-SAID (as the page says). "Create code": `2-NEW-VIEWS-NAMES-SAY-WHO` `b51307dd9a93`, `lane-keyboard-names-new-views` |
| 453 | Delete on an empty class acts on one click. Saving a class with nothing changed says the | `ADMINISTRATION-SAYS-WHAT-HAPPENED` `11afe234df54`, `lane-walk-coordinator-admin`. The row says so itself, after the word NOBODY |
| 487 | "View Grades" for each of 12 students and "Open grades" for each of 17 lessons, all with | "Open grades": GRADE-EXPORT-OPEN-GRADES-NAMES (as the page says). "View Grades": `2-NEW-VIEWS-NAMES-SAY-WHO` `b51307dd9a93`, `lane-keyboard-names-new-views` |
| 735 | The Calculator button touches the bottom edge of the question's card. | `14-TEST-CALCULATOR-OFF-THE-CARD` `b6df64592b0a`, `lane-walk-new-student-view`. Claimed by the student walk after the survey, and built since |
| 743 | "History: 0 revisions · immutable" | `SUPPORTS-HISTORY-WORDS` `30ff7866a0dc`, `lane-coordinator-reports-design` |
| N9 | Every student is listed as not started, then the list shrinks from 30 names. | `REFUSED-SAVES-SAID-PLAINLY` `649483290c32`, `lane-empty-loading-error-states`: no student is counted as not started before the statuses arrive. The lane's fourth patch; `STUDENT-NOT-READ-IS-NOT-NONE` is its student half and does not touch this |
| N27 | The heading breaks across the top edge of its own box. | `WHY-THIS-STEP-INSIDE-ITS-BOX.OWNER-GATED` `8998b952f05c`, `lane-worksheet-whole` |
| N29 | A black box is drawn round the page heading. | `HEADING-WEARS-OUR-RING` `9b25433b5100`, `lane-worksheet-whole` |
| N82 | "Can reopen 7", and under it "A Late Pass can reopen this work. You do not have one righ | `CAN-REOPEN-NEEDS-A-PASS` `582bdfe7555c`, `lane-worksheet-whole` |
| N42 | "Grade so far", a long dash in large type, then "Not counted yet — nothing has been reco | `GRADE-CARD-SAYS-IT-ONCE.ON-FOURTH-SET` `c88e6fcc0a6b`, `lane-worksheet-whole` |
| N105 | "No classes yet… Only an administrator can create one." of a teacher who has four. | `NOT-READ-IS-NOT-NONE-HOME-AND-STUDENTS` `a614ab5c6c13`, `lane-build-gate-rider` |
| N92 | "2 shown here when no class is in session and the room tiles are off". They are counted  | `QUESTIONS-KEPT-CLOSED-IN-CLASS` `aca8f05dce36`, `lane-build-gate-rider` |
| N95 | The chosen tab is off the edge: the strip shows "M". | `1-TAB-IN-SIGHT` `d5011bfcaf3c`, `lane-walk-new-teacher-view` |
| N96 | In the Sections table "Classwork" breaks inside the word: "Classwo / rk". "Warm-Up" take | `10-N96-SECTION-NAMES-WHOLE` `e4e4fb2c4c4a`, `lane-polish-student-screens` |
| N86 | "Continue to your results" is on the screen twice: in the side column and in the gold ca | `16-ROW-23-ONE-CONTINUE` `e6202e9eb969`, `lane-polish-student-screens`: the gold card loses its button. Its note names today's view; not seen in the new one |

## Built in part: only the last column is still free (25)

| Row | What the page says | Built | Still free |
| --- | --- | --- | --- |
| 9 | Titled "Gradebook and Evidence". Column heads run together: "ClassworkPracticeDOL". "RIG | GRADEBOOK-TABLE, on `main` (as the page says) | the title; "RIGOR UNKNOWN" |
| 37 | One says every student "Meets"; the other says "Not enough evidence" and "Establishing b | MASTERY-MATRIX-SAYS-WEIGHTED (as the page says) | why the two pages disagree: a question for the owner |
| 67 | Submit is sometimes in the bottom bar, sometimes inside the work panel ("Submit — uses 1 | `ONE-SUBMIT-IN-WORK-VIEW` `7f7c1913cb9e`, `lane-polish-fixes-question-screen`: one Submit in Work View | where Submit sits outside Work View |
| 82 | "Lock In Answer" is white on pale grey until an answer is picked, and again once it is l | `12-ROW-180-WAITING-BUTTONS` `c60c4e57986e`, `lane-polish-student-screens`; the Chromebook lane's `LIVE-CHALLENGE-LOCK-IN-SIGHT` | the tag shown twice; "Multiple choice · 4 choices" |
| 91 | "This live screen keeps grades out of memory"; "not a kind of question any certified Rec | `OWNER-GATED-RECOVERY-PLAIN-WORDS-ON-bbd2fce5a` `72b82d986ec0`, `lane-recovery-turn-in-build` | "This live screen keeps grades out of memory" |
| 172 | "Student ID" at sign-in, "MathMaster ID" in Accounts, "canonical student ID" in one mess | `PARENT-CONTACTS-WORDS` `3ae5370f92a2`, `lane-polish-fixes-teacher-data` | "Student ID" beside "MathMaster ID" |
| 181 | The "Skip to main content" button from the second walk's no. 58 is on these too, over th | On the base: the "Skip to main content" link is no longer printed (`src/index.css`) | "Continue" printed as pale words; the empty last page |
| 187 | "Unit 3 Test Cycle", "SECURE EXAM QUESTION" and "Back to my assessment": three names for | `20-ROW-212-PRACTICE-SPELLING` `1cefc7bcc2e6`, `lane-polish-student-screens` | three names for one test; the retest sentence |
| 189 | "No classroom assignment exists yet." "Its job is to QA a particular authored assignment | `QUESTION-BENCH-LESSONS`, `lane-student-view-screens`, on `main` through #999 | the developer's two sentences, `PathSimulator.jsx` lines 898 and 899 |
| 199 | One sentence, "Meaning: …", printed eight times. "resolve to A Day". Nothing says the ti | `5-SETUP-AND-WEEKLY-PATH-FIT` `1b81ae9052e0`, `lane-walk-new-teacher-view`: the sentence printed eight times | "resolve to A Day"; the times are shared by every teacher |
| 208 | About 18% of rounds repeat an equation, sometimes in a row. Choosing "Challenge" gives o | LIVE-CHALLENGE-LEVEL-NOT-ASKED (as the page says) | repeated equations |
| 211 | "0 of 4 done", "0 of 4 weekly sessions done — 4 to go" and "Finish 4 more sessions", all | `WORDS-START-AT-THE-LEFT` `283dccb7ef4f`, `lane-polish-student-screens`: headings start at the left | the same count said three times |
| 344 | Red text from our own test tool on the Tests page. Failure notices below 70 in TEAMS for | DEMO-TRUE-SCREENS (as the page says) | the features that do not work in the demo |
| 380 | No search, no "add a student", no file. It sends you to a tab by the wrong name. "Add a  | ACCOUNTS-TAB-NAMED, on `main`; the search is claimed (as the page says) | "Add a student", and a file |
| 456 | "Build the mapping for this relation" with no relation. "use the All Real Numbers button | worksheet lane (as the page says) | the card order and the answer given away: lesson content |
| 250 | Tables cut at the edge: "Establis", "Cla", "No sec". No shadow, arrow or hint. On a phon | `8-TABLES-ON-A-PHONE` `32f63237de87`, `lane-walk-new-teacher-view`: new teacher view, on a phone | a laptop, and today's view |
| 259 | A fraction in the task is cut by the Vocabulary button. Held sideways, "More" reads "Mo… | polish student screens lane: PHONE-TASK-FRACTION (as the page says) | the bar held sideways |
| 287 | "That is the last attempt for this question." and the general method. It does not say wh | `15-ROW-368-PATH-SAYS-NOT-CORRECT` `dc7f2fab4fe4`, `lane-polish-student-screens` | which box was wrong: the server does not send it |
| 492 | "Not quite. You have 2 tries left.", "Focus on" and the scroll-down arrow are faint. | STAAR-EVERY-WORD-COLOURS (as the page says) | the standard colors; its lane says it waits for row 226 |
| 300 | "0 OF 2 COMPLETE" above "(1 so far)". "Practise it here". A full-width grey Submit bar,  | `20-ROW-212-PRACTICE-SPELLING` `1cefc7bcc2e6`, `lane-polish-student-screens` | the two counts, the Submit bar, the praise after time ran out |
| 433 | "Start over" asks in the browser's own plain box. The blue glow of the answer box is cut | solver lane: START-OVER-ASKS-IN-OUR-DIALOG (as the page says) | the blue glow cut off |
| 490 | Table heads break inside words: "Assignmen / t". Under "locked", the red box "What will  | `COMBINE-HEADS-WHOLE` `0c94dbb61d44`, `lane-polish-fixes` | the red box once locked: someone must decide what stands there |
| N4 | Two messages for one press, one saying "append-only student support history". They cover | `04-ATTENDANCE-MARKS-ONE-MESSAGE` `0ff027725f74`, `lane-review-accessibility`: one message at a time for marks one after another | two messages for one press; look again first |
| N23 | "Needs you (1): 1 student to check on", and no word that a class is missing. | `new-view-no-class-says-why-BAR-over-1013` `57e54b3a390c`, `lane-review-teacher-first-hour` | Home itself: three other pages are cured |
| N115 | "Grade so far: Awaiting teacher release" before the first answer. The results page says  | `GRADE-CARD-SAYS-IT-ONCE.ON-FOURTH-SET` `c88e6fcc0a6b`, `lane-worksheet-whole` | "Grade so far: Awaiting teacher release" before the first answer |

## On files that are not in the base: nobody can build these now (15)

| Row | What the page says | Which files |
| --- | --- | --- |
| 634 | "Place on the left pan" is written on five lines in a narrow button. | The Balance: patches on `claude/lane-build-balance` |
| N85 | It writes the four quarter turns around the circle. Asked to turn to π/2, π or 3π/2, a s | The Unit Circle: patches on `claude/lane-new-courses-geometry-precalc-calculus` |
| N32 | "0 of 11 done · 11 left", "QUESTION 1 OF 11" in tiny type, eleven numbered circles, a dr | The question frame, `StudentQuestionFrame.jsx` |
| N33 | "3. State the d" cut by Open Work View, "Continue to Classw" cut in its button, and "War | The question frame, `StudentQuestionFrame.jsx` |
| N34 | Two buttons named "More": one for dates and grades, one for tools. | The question frame, `StudentQuestionFrame.jsx` |
| N36 | Three numbers stacked above a five-line sentence, so the list starts at the bottom. | `StudentGradesNext.jsx` |
| N37 | Name bar, question bar, task card, tool bar and Submit are all pinned. | The question frame and `studentQuestion.css`, by my reading; not on the board's list |
| N41 | Two ways out at once, "‹ Home" and a bare "←" with no word. At 200% the section name is  | The question frame, `StudentQuestionFrame.jsx`. The section name under Previous: `NEW-VIEW-SAYS-WHERE-AT-LARGER-TEXT` `eff158cdb04e`, `lane-worksheet-whole` |
| N43 | "Show progress" drops onto a row of its own. | The question frame and `studentQuestion.css`, by my reading; not on the board's list |
| N45 | The red "Late · open until Sat, Dec 19" tag wraps to two lines in a narrow column. "Math | `StudentNextHome.jsx` |
| N48 | A sliver of "Hide task" shows above the tools column. | The question frame and `studentQuestion.css`, by my reading; not on the board's list |
| N61 | The late count twice: a red dot in the frame and a yellow one on the old button. | `StudentPlace.jsx`, by my reading; not on the board's list |
| N68 | "Hide grade" wraps onto three lines. | `StudentGradesNext.jsx` |
| N100 | The button says "All 2". The page it opens says "To do 3", because the Weekly Math Path  | `StudentNextHome.jsx` |
| N101 | On Grades the button has a monkey picture character. On Home the same button has none. | `StudentGradesNext.jsx` |

## Old screen only: left, by the page's own rule (8)

| Row | What the page says |
| --- | --- |
| 110 | One bar holds a bare back arrow, Previous, a drop-down list, Next, "Overview ▾" and "Sho |
| 111 | The list of work open now is headed "Assigned — due later", with an OPEN NOW tag on each |
| 112 | The main button is purple for one card, blue for another, and outlined on the cards belo |
| 219 | Heading and three buttons fill the top third of every page. The menu is a sideways strip |
| 642 | "Showing grades across all classes", then "Grades are one class at a time". No grade is  |
| 445 | At 200% every button is out of the window. A finished retest is not listed under Complet |
| 675 | Two messages fill the top of the screen and lie over the menu for about 10 seconds. No o |
| 585 | Nothing. The list appears only after the last bell. Student questions, held back the sam |

## Open, but not simply free to claim (28)

| Row | What the page says | Why | Held since the survey |
| --- | --- | --- | --- |
| 105 | Grades 6 to 8 have practice but no lessons. | Lessons for Grades 6 to 8: content |  |
| 106 | Titles carry module numbers and "Honors". Few Algebra II lessons are on-level. | Lesson titles: content |  |
| 121 | Equations are typed as words, so they break across lines: "x =" then "2.", and "18" then | The lesson's own text |  |
| 124 | "-6" with a short hyphen beside "−6" with a real minus sign, in one solution. | The lesson's own text; given back by polish fixes |  |
| 125 | "This DISCRETE linear function is defined only by the displayed ordered pairs…" | The question's own text |  |
| 176 | "TEAMS" on a student's page. "Your class is not connected to TEAMS yet." | A question for the owner: the sentence was written on purpose (polish student screens lane) |  |
| 161 | A tab that offers to delete all 51 students and 27 assignments, beside Classes and Accou | None needed: the live site leaves the tab out |  |
| 713 | Mathematics is typed, not set: "x+2 and x-2", "(2)(-2)=-4". An answer of three parts giv | The cause is the text of the question bank, not the screen (solver lane, 25 December) |  |
| 274 | 88 questions about shapes, none with a drawing. | Drawings for 88 questions: content |  |
| 325 | A dark page and "Are you still working?" in red, over work marked "Question complete". | Left by polish student screens: code every page loads first |  |
| 327 | "…so use planners causes improvement". | The question's own text, built from parts |  |
| 463 | Grades says 50%. Mastery still says 0%, that day and the next. | Left by polish fixes, teacher data: grading code, rule not proved |  |
| 488 | A long email pushes the sign-in form off the screen. A class list is cut at "Remove from | One design is agreed and not built |  |
| 531 | "Go back to Classwork Q1 (not answered)" is on the screen twice, one above the other. | Left by polish student screens while #1005 held its files | student screens |
| 535 | "-2, 0" without brackets is marked wrong. The same answer is right in every lesson. | Confirmed by this lane: the server refuses 51 of 51 bank points typed without brackets. Marking code: ask the integrator first |  |
| 544 | The parabola is a few straight lines, because only 4 or 5 points are joined. One was see | The questions' own points |  |
| 552 | "Scaffold / repair" stands as the answer for a student who is behind. | Row 41's patch changes the heading and leaves this answer |  |
| 596 | "No TEAMS average: the student's record is not in this class", for a student who is in i | The made-up demo school only |  |
| 611 | "0 reached their goal, 1 moved up", above a first row that says "Reached". | The made-up demo school only |  |
| 613 | "liveAttendance · Present for 2026-12-16". | Built, then taken out: it added to every teacher's first load |  |
| 619 | "46 still to set a PIN", every class code "none yet", "ACTION NEEDED", in December. | The made-up demo school only |  |
| 662 | The heading, three buttons and fourteen tabs fill the top half of the screen. | Built, then taken out: `main` wraps the tabs on purpose |  |
| 328 | The stored answer is a fraction not worked out, such as "30/3". One lesson says "Rewrite | The bank's and a lesson's own text |  |
| 551 | "3 students are still establishing a baseline." | Row 47's words leave this line out |  |
| 559 | The level can stand twice in one cell: "Establishing baseline · Establishing baseline".  | Row 47's patch changes these words and leaves the repeat |  |
| 618 | "1 of 5 mastered" in a topic, beside "0 of 4 sessions". It came from a practice test. | The made-up demo school only |  |
| 622 | "Module 3" in December. The class did Module 4's subject in November. | The made-up demo school only |  |
| 716 | "Shortcut: press Enter again to continue." on a screen with no keyboard. | Waits for ONE-NEXT-BUTTON, which changes the same lines |  |

## Free, as far as this search shows (159)

| Row | What the page says | Unmerged patches of other lanes in its file (how many) | Held, or looked at, since the survey |
| --- | --- | --- | --- |
| 66 | On the basic calculator the blue "=" sits alone on a last row at the left. The drag hand | **Check first:** `CalculatorPanel.jsx` (7) | Seen: mostly gone on the scientific calculator; the small handle stays. The four-function one was not seen |
| 70 | "Draft saved on this device. You may keep working." before anything is typed. In a Warm- | **Check first:** `saveStatusModel.js` (1) | Seen: gone on a classwork question, laptop, both views. The Warm-Up line was not looked at |
| 71 | Before the question: "This has one try — a hint is available. Hints never lower your gra | **Check first:** `QuestionEngine.jsx` (19) | Seen: real |
| 75 | "Exit ticket (DOL) complete ✓ section milestone" directly under "That was your only try. | **Check first:** `QuestionEngine.jsx` (19) | Real, by reading the code; not seen |
| 74 | Three or four lines of instructions above every question. In the inequality game, "Tap t | **Check first:** `GraphFeatureRushRound.jsx` (1) |  |
| 77 | Tied champions stand at different heights, and others tied for first are listed below as | **Check first:** `LiveChallengeArenaProjector.jsx` (6) |  |
| 78 | "T-1st" on one board, "T-1" on the other; names centred on one and left on the other; ti | **Check first:** `challengeStandingsModel.js` (2), `LiveChallengeArenaProjector.jsx` (6) |  |
| 79 | "1,200 pts" for all five, then +15, +12, +10, +9, +8. | **Check first:** `challengeStandingsModel.js` (2) |  |
| 80 | "Round closing threshold", "End Game" and advice to the teacher are on the class's scree | **Check first:** `LiveChallengeArenaProjector.jsx` (6) |  |
| 81 | A small podium in a wide empty page; half-empty result panels. | **Check first:** `LiveChallengeArenaProjector.jsx` (6) |  |
| 98 | 14 tabs on two rows. Every number carries "Direct platform record" or "Derived from plat | **Check first:** `StudentCaseReviewView.jsx` (3) |  |
| 99 | "4x +7": a gap before the plus and none after. A short hyphen in some places, a true min | file not found; not checked |  |
| 100 | "Exit ticket (DOL)" on the first card, "Exit ticket" on the next, "DOL" on Rewards. | **Check first:** `StudentDashboardView.jsx` (4) |  |
| 102 | "That split is not equivalent to the original absolute-value relation." It opens under t | **Check first:** `MultiRelationAlgebraCore.jsx` (1) | solver |
| 103 | The work panel changes width between moves (845, 925, 1,085, then 630 pixels), so the bu | **Check first:** `MultiRelationAlgebraCore.jsx` (1), `StepByStepAlgebraCore.jsx` (4) | solver |
| 113 | The number box is below the bottom of the screen. The game header and a Warm-Up band fil | **Check first:** `LiveChallengeStudent.jsx` (5) |  |
| 120 | "DOL Recovery" in one box and "Exit ticket" in the next. | **Check first:** `StudentGradeCenter.jsx` (6) |  |
| 122 | Its number pad stays open and covers the result until Done is pressed. | **Check first:** `RegressionCalculator.jsx` (1) | heights |
| 366 | "Welcome back" to someone who has never been here. White strips left and right of the bl | **Check first:** `LoginScreen.jsx` (3) |  |
| 126 | Notes, Hint and Read use emoji; Calculator and Full screen use drawn icons. | **Check first:** `QuestionEngine.jsx` (19) | Seen: real |
| 129 | "Build dev" (a build number on the live site). | file not found; not checked |  |
| 130 | "Due: Dec 21, 2026, 11:59 PM" in one place, "Fri, Dec 18, 11:59 PM" in another. | **Check first:** `studentNextWork.js` (3) |  |
| 131 | "This question counts 1.5 times a standard-weight question…" | **Check first:** `QuestionEngine.jsx` (19), `assignmentWorkspaceView.jsx` (17) | Seen: real |
| 132 | A menu with one entry, "Start question over", which repeats the "Start over" button on t | **Check first:** `QuestionEngine.jsx` (19) | Seen: real |
| 133 | "Open Work View" floats at a different height each time, and "Work View" is never explai | **Check first:** `WorkViewShell.css` (4), `EnlargeableFigure.jsx` (2) | Seen: the jump is gone in the new view, still there in today's. "Work View" is not explained in either |
| 134 | A key named "move out". | **Check first:** `MathInput.jsx` (8) | Seen: real |
| 135 | A lone "2 updates →" button above, and a "What changed" box below that is the same thing | **Check first:** `StudentDashboardView.jsx` (4) |  |
| 173 | Some buttons and boxes are in Arial, beside others and beside text in the device's own t | **Check first:** `index.css` (3) |  |
| 174 | "Upload Assignment File" is at the bottom of the long form, under "4. Review the AI resu | none found in `AssignmentIntakeBase.jsx` |  |
| 175 | Nothing says it is the demo. | file not found; not checked |  |
| 178 | No screen excuses one student from an assignment. | file not found; not checked |  |
| 182 | A scoring table, "Correct at 0s → 1,200", "Correct at 11s → 1,151" and three more lines, | **Check first:** `LiveChallengeTeacher.jsx` (2) |  |
| 183 | "67%R". | **Check first:** `gradebookTabView.jsx` (14) |  |
| 184 | "Review answers →" and "Review and submit", which do the same thing. | **Check first:** `SecureExamContainer.jsx` (6) |  |
| 185 | A red crossed-out Calculator button stays on every question. | **Check first:** `CalculatorPanel.jsx` (7), `QuestionEngine.jsx` (19) | Code read only; not settled |
| 186 | "Save answer" beside a page that promises "Your answers save automatically". | **Check first:** `secureExamNavigationModel.js` (1) |  |
| 188 | "Retest raw", "Retest capped", "Recorded"; the tick box and the Actions button on separa | **Check first:** `TestCycleControls.jsx` (8) |  |
| 192 | Seven pages, about six students on each: one sentence is squeezed into a tall thin colum | **Check first:** `App.css` (7) |  |
| 198 | "MathMaster repaired 35 authoring details automatically." "You no longer need to choose  | none found in `AssignmentIntakeBase.jsx` |  |
| 201 | "MathMaster checks the words you type, but it cannot read your mind". Purple buttons, un | **Check first:** `ClassRewardCatalogEditor.jsx` (2) |  |
| 206 | 15 choices before a game can start. One help note is squeezed eight lines tall into a na | **Check first:** `LiveChallengeTeacher.jsx` (2) |  |
| 207 | The last 4 of 10 rounds are Algebra II. Only a small grey line says so. | **Check first:** `LiveChallengeTeacher.jsx` (2) |  |
| 209 | "You can still answer" directly above "Time is up." | **Check first:** `LiveChallengeStudent.jsx` (5) | student screens |
| 213 | A tab named only "CCMR". The box below asks for "an ACT standard number (like F 502)". | **Check first:** `CCMRHub.jsx` (2) |  |
| 214 | A wheel of 49 thin blank slices with small numbers outside it, and a six-part colour key | **Check first:** `MyMathPathApp.jsx` (8) |  |
| 216 | No page shows the year at a glance: which lessons, in what order, for which standards. | file not found; not checked |  |
| 221 | Long lines such as "mixes one solution, no solution, infinitely many solutions in equal  | **Check first:** `questionGenerationPreflight.js` (3), `recoveryReadinessCopy.js` (2) |  |
| 367 | "Student ID must be 2-64 letters, numbers, dots, dashes or underscores." | none found in `auth.js` |  |
| 222 | Good overall. Small things: the headline touches the paragraph below it, "(DOL)" is unex | **Check first:** `LoginScreen.jsx` (3) |  |
| 223 | "CCMR connection · 4 assessments ›" under every question, and on some "A worked solution | **Check first:** `StandardBadge.jsx` (1) |  |
| 225 | The Practice Pass rule explained twice in one card, above and below a greyed purple butt | file not found; not checked |  |
| 245 | The yellow "Stay in the test window" notice covers the test's name and part of the clock | **Check first:** `SecureExamContainer.jsx` (6) | heights |
| 251 | Each lesson has a lone tick box on one line and a lone ⋮ on another, so one lesson fills | **Check first:** `AssignmentHub.jsx` (10), `assignmentsTabView.jsx` (10) |  |
| 253 | Two blues for the main button: pale with dark words ("Export", "Create session") and bri | file not found; not checked |  |
| 255 | The page says 1 available; the notice in the corner still says "You have 2 new Late Pass | none found in `rewardWallet.js` |  |
| 257 | "This question could not be displayed", with Hint and "Submit, uses 1 of 3 tries" still  | **Check first:** `QuestionEngine.jsx` (19) |  |
| 258 | "Congratulations, you reached the end of the test!" above nine unanswered questions. | none found in `staarTestModel.js` | Real, by reading the code; not seen |
| 260 | "Not saved" is below the window, and on a two-part question it does not show at all. | none found in `draftSaveHealth.js` | Seen: gone in the new view. Still there in today's view |
| 263 | A STAAR look-alike with MathMaster buttons laid over it, 9-point labels, bright pink axe | none found in `StaarShell.jsx` | Seen: real |
| 264 | Three wordings for one offer: "try again (no credit)", "try it again — no credit", "Try  | **Check first:** `StudentAssignmentResult.jsx` (2) |  |
| 265 | "1 grade can be locked in." with a button "Show it". "How to raise a grade" and "Ways to | none found in `MyTeamsGrade.jsx` |  |
| 268 | The notice is drawn at the top of the page, above what the student can see. | **Check first:** `MyMathPathApp.jsx` (8) |  |
| 269 | A huge slanted "MATHMASTER SECURE" runs behind every question. "SECURE EXAM QUESTION" si | **Check first:** `SecureExamContainer.jsx` (6) |  |
| 276 | "0 of 6 present students working · 6 need a look", and a card of advice for each. | **Check first:** `LiveClassMonitor.jsx` (5) |  |
| 277 | Nothing at all; the lesson stays where it was. | **Check first:** `assignmentsTabView.jsx` (10), `assignmentLibraryControls.js` (1) |  |
| 278 | "Every assigned student has finished." The colleague's class was never checked. | none found in `feedbackReleaseHold.js` |  |
| 279 | One right assignment answer shows the skill as Mastered. | **Check first:** `progressPresentation.js` (2) |  |
| 280 | "First time here? Enter your class code and choose a PIN." | **Check first:** `accountsFunctions.js` (16), `LoginScreen.jsx` (3) |  |
| 282 | A list of sentences, such as "Use Calculator when a question allows it". None can be pre | none found in `StudentSupportTools.jsx` | Seen: real |
| 284 | The first line says every account was deleted. Any left over are listed far below, by an | file not found; not checked |  |
| 330 | It can hold integrity actions, support history and private notes, and nothing says "for  | **Check first:** `parentContactCenter.js` (1) |  |
| 331 | A large blue "Open secure Test sessions for this class" above "Who is assigned · 0". | **Check first:** `TestCycleControls.jsx` (8) |  |
| 347 | Nothing says not to type student information. | file not found; not checked |  |
| 355 | "2 Recovery opportunities" covers the title, score and Sound button while the clock runs | none found in `studentRecoveryNotices.js` | heights |
| 394 | The question vanishes and the student is on another, with no word why. | **Check first:** `assignmentWorkspaceView.jsx` (17) |  |
| 395 | It saves. The check that should stop it does not work on that screen. | **Check first:** `FullAssignmentAudit.jsx` (7) |  |
| 428 | Nothing says the connection is gone until the student presses Submit. | **Check first:** `assignmentWorkspaceView.jsx` (17), `App.jsx` (11) |  |
| 470 | No way to say "no late work". The student reads "Score shows after your teacher releases | **Check first:** `assignmentWorkspaceView.jsx` (17), `preflightSteps.js` (1) |  |
| 474 | Spoken as "the point 0, 5", while [0, 5) beside it is spoken as an interval. (Read in th | none found in `mathSpeechLabel.js` | True in the code; no question was found that shows it |
| 483 | "Show progress" takes a row of its own, and the Calculator covers the answer box and the | **Check first:** `assignmentWorkspaceView.jsx` (17), `CalculatorPanel.jsx` (7) | Seen: real on a phone, both views, the Calculator covers the box. "Show progress" is gone in the new view only |
| 486 | "Export again" is gone, and only "Download last file" is left. | none found in `gradeTransferModel.js` | Recovery |
| 505 | The lesson title is squeezed into a narrow column, and "Show your work…" wraps beside a  | **Check first:** `assignmentWorksheetPdf.js` (5) |  |
| 513 | The same row says "Not started · Start assessment practice". | **Check first:** `CCMRHub.jsx` (2) |  |
| 529 | The student table and the live proctor monitor run off the right edge. "No secure exam s | **Check first:** `ProctorLiveMonitor.jsx` (4), `TeacherSecureExamDashboard.jsx` (5) |  |
| 532 | "A vetted no-AI Honors replacement is not yet available" and "the vetted recipe for its  | none found in `honorsExtensionSwap.js` |  |
| 545 | A red box says "Nothing was saved". Just under it, beside the button, it still says "Rea | **Check first:** `LessonPreflightModal.jsx` (13) |  |
| 566 | The card says SAME FOR ALL, and "personalized" just below, for the same question. | **Check first:** `AdaptivePreview.jsx` (1) |  |
| 570 | "Open Work View" lies over the top right corner of the answer box. | **Check first:** `WorkViewShell.css` (4), `EnlargeableFigure.jsx` (2) |  |
| 571 | "84 dollars" is refused, though "84" and "$84" are right. The explanation itself says "8 | **Check first:** `answerEquivalence.mjs` (6) | Real, by running the marker. Marking code or question content: ask the integrator first |
| 572 | Zoom keeps to the middle of the graph and cannot be moved, so a point near the edge cann | **Check first:** `CoordinatePlane.jsx` (1), `InteractiveGraphWorkspace.jsx` (3) | Code read only; not settled |
| 574 | An unfinished answer is marked right. Detail with the owner. | **Check first:** `simplifiedPolynomialForm.mjs` (2), `answerFormRules.mjs` (1) | Real, by running the marker. Marking code or question content: ask the integrator first |
| 579 | By reading the code: they still count work that was started and not submitted. TEKS & Ma | file not found; not checked |  |
| 583 | The two buttons are stacked with a ragged edge. Each row is one long line with three ful | **Check first:** `LateAnswersPanel.jsx` (2) |  |
| 597 | "…or move this question to Classwork or Practice." No control does that, in the editor,  | **Check first:** `serverMarkedSections.mjs` (2) |  |
| 598 | The foot says "Ready to create" while the Create button is off. | **Check first:** `LessonPreflightModal.jsx` (13) |  |
| 599 | One bare word, such as "internal". | **Check first:** `LessonPreflightModal.jsx` (13) |  |
| 602 | On the podium, "Clever Pa…" and "Play Again" on top of second place. On a phone, names a | **Check first:** `LiveChallengeArenaProjector.jsx` (6) |  |
| 604 | The graph is named only "Coordinate plane". Nothing says where either curve is. | **Check first:** `TransformationsLab.jsx` (5) | Code read only; not settled |
| 625 | "Unlimited solving time", then "The round ends when time runs out". The student reads "A | none found in `challengeShellModel.js` |  |
| 627 | It gives three times, but not the student's answer or whether it is right. It says "Ques | **Check first:** `LateAnswersPanel.jsx` (2) |  |
| 630 | "Intensive support" is always empty, because the number behind it is never worked out. ( | **Check first:** `instructionalGroups.js` (2) |  |
| 637 | The message pushes "Sign in" and "Reset password" off the bottom of the screen. | **Check first:** `LoginScreen.jsx` (3) |  |
| 678 | For 2/3 a student types 0.667. It earns the mark only if the student then calls it "extr | none found in `signSolutionMath.mjs`, `signSolutionAnalyzer.mjs`, `signSolutionAnalyzer.mjs` | Real, by running the marker. Marking code or question content: ask the integrator first |
| 291 | "4th of 4 this round" with "Overall 5th" beside it. | file not found; not checked |  |
| 292 | The projector calls it "Second Chance · Final round 1" on one screen and "Second Chance  | **Check first:** `LiveChallengeArenaProjector.jsx` (6) |  |
| 293 | "No graphs completed this round", then "Overall: tied for 1st · 0 championship points". | **Check first:** `LiveChallengeStudent.jsx` (5) |  |
| 294 | The pause page says the same thing twice. | **Check first:** `SecureExamContainer.jsx` (6) |  |
| 296 | The page turns from grey to near-black. | **Check first:** `MyMathPathProductionContainer.jsx` (2) |  |
| 298 | The keypad slides over the question header. In the dark, the grid is brighter than the s | none found in `StaarShell.jsx` | Seen in part: the keypad did not cover the header, phone sideways. The dark grid was not seen |
| 299 | Close, Save, and Save & Close side by side. | **Check first:** `ScratchpadOverlay.jsx` (1) | Seen: mostly gone. Close is apart at the top right |
| 301 | The steps are clear. One line needs two readings: "If you see the solutions for a closed | none found in `latePassCandidates.js` |  |
| 304 | Step 1 is only the question's title, "Words to symbols." | none found in `supportCatalog.mjs`, `StudentSupportTools.jsx` |  |
| 311 | The right option is usually first, though students see it moved. | **Check first:** `PathSimulator.jsx` (8), `SimulatedStudentExperience.jsx` (1) |  |
| 329 | "…and the weeks you've hit." The tabs and buttons are in the browser's own typeface. | **Check first:** `MyMathPathProgress.jsx` (1) |  |
| 403 | A gap after the decimal point. The power sits on "20" alone. | none found in `mathSegments.js` | Real, by running the code |
| 422 | A small "R" touches the next column. Its meaning shows only under a mouse. | **Check first:** `gradebookTabView.jsx` (14) |  |
| 464 | "NOT STARTED" beside "Total 2m 1s". "0 active min of 1 elapsed · 1 answered". | **Check first:** `assignmentProgress.js` (3) |  |
| 489 | "First time here?", "Reset password", "Log Out", Administration's tabs and the calculato | **Check first:** `LoginScreen.jsx` (3), `CalculatorPanel.jsx` (7) |  |
| 497 | Of four choices, two have real root signs and two are plain text. The key says "Write th | **Check first:** `assignmentWorksheetParts.js` (1) |  |
| 503 | The letters are so close that the words seem to run together. | file not found; not checked |  |
| 528 | After Enter on a question's button, the keyboard is on the page itself and not on the qu | **Check first:** `assignmentWorkspaceView.jsx` (17) | Seen: real |
| 530 | In the red box "Cannot be assigned while it is on hold" there is still a tick, "The secu | **Check first:** `TestCycleControls.jsx` (8) |  |
| 560 | Hover text: "Credit earned from valid algebra steps so far." Since #951 (released 24 Dec | **Check first:** `StepByStepAlgebraCore.jsx` (4) | Real, by reading the code; not seen |
| 565 | The page is one pixel wider than the screen, so it can slide sideways. | **Check first:** `CCMRHub.jsx` (2), `MyMathPathApp.jsx` (8) |  |
| 580 | Once a waiting fix lands, -2^n is marked wrong, as it should be, and the student reads o | **Check first:** `answerEquivalence.mjs` (6) | Real, by running the marker. Marking code or question content: ask the integrator first |
| 601 | Pale letters on a pale label, hard to read, worst in the dark colours. | none found in `ChallengeShellParts.jsx` |  |
| 603 | Nothing is spoken until "Time is up!". The clock shows time passed, and its spoken name  | **Check first:** `LiveChallengeStudent.jsx` (5) |  |
| 605 | The graph gets smaller when the text gets bigger: 413 dots wide becomes 340 on a laptop. | none found in `labPlaneShape.js` |  |
| 606 | With large text the box scrolls sideways and "Largest x" is cut to "Large". Closing it s | **Check first:** `GraphingCalculatorPanel.jsx` (8) |  |
| 620 | "Start Challenge" stays grey until a student joins. The screen does not say where to fin | **Check first:** `LiveChallengeTeacher.jsx` (2) |  |
| 624 | The request it writes for the AI does not say that some questions will be refused there. | none found in `assignmentCreatorPlan.js` |  |
| 626 | 2x² − 8x + 12 gets "0% credit". The solution ends "y equals 2x squared minus 8x plus 12" | **Check first:** `answerEquivalence.mjs` (6), `answerFormRules.mjs` (1) | Real, by running the marker. Marking code or question content: ask the integrator first |
| 631 | Alerts for a student below level, or with gaps from earlier grades, can never appear the | none found in `useTeacherAnalytics.js` |  |
| 632 | The count of late answers "not counted" can stop short, and no screen says so. (Read in  | **Check first:** `gradingFunctions.js` (5) |  |
| 636 | The password box has no "Show". The student's PIN box beside it has one. | **Check first:** `LoginScreen.jsx` (3) |  |
| 650 | "Inspect Response / Override Grade" is a little out of line with the button above, and b | **Check first:** `gradebookTabView.jsx` (14) |  |
| 684 | "Language tools" loads after the question and pushes the page down 52 pixels. The result | **Check first:** `MathToolMobileLayout.css` (7) |  |
| 736 | "Grade so far: 0%" before anything is answered. "This question counts 1.5 times a standa | **Check first:** `assignmentWorkspaceView.jsx` (17) |  |
| 746 | The last stage's name is cut: "4. State the rang". The row slides, and nothing says so. | file not found; not checked |  |
| N6 | With no class in session the right half of the page is blank below the counts. "30 all h | **Check first:** `NewTeacherHome.jsx` (4), `homeModel.js` (1) |  |
| N7 | A title and an entirely white page until the data arrives. No spinner and no grey shapes | **Check first:** `NewTeacherHome.jsx` (4), `newViewScreens.jsx` (1) |  |
| N70 | "Choose a class in the top bar." and nothing else. | **Check first:** `ToReview.jsx` (2), `GradebookGrid.jsx` (1) |  |
| N73 | The last tab in the top bar is cut to one letter. "Ctrl K" breaks onto two lines. | **Check first:** `TeacherTopBar.jsx` (8) |  |
| N17 | A class is "Now" by the bells, while Attendance says the class did not meet. | **Check first:** `homeModel.js` (1), `NewTeacherHome.jsx` (4) |  |
| N18 | The heading slides under the top bar, and two buttons with the same words sit side by si | **Check first:** `NewTeacherHome.jsx` (4), `StudentExtraTimeControl.jsx` (1), `teacherNext.css` (11) | teacher walk |
| N21 | The bars leave about half the height to work in. | **Check first:** `teacherNext.css` (11) |  |
| N22 | Rows are 81 pixels high; on a laptop they are under 60. | **Check first:** `GradebookGrid.jsx` (1) |  |
| N84 | The last line of the "For the teacher" note sits partly under the bar of support buttons | none found in `PlaneSpace.jsx` |  |
| N26 | Only the answer is given, not a reason. | none found in `SolutionReviewPanel.jsx`, `PathSolutionReview.jsx` |  |
| N28 | The same open Warm-Up is announced three times: at the top, in a pop-up, and above the b | **Check first:** `assignmentWorkspaceView.jsx` (17) |  |
| N31 | "2 of 3 tries left", "Submit — uses 1 of 2 tries left", "Not yet" and "Not quite. You ha | **Check first:** `QuestionEngine.jsx` (19), `submitCost.js` (1) |  |
| N39 | "Some work needs attention", "Not saved" and "work that hasn't been sent". | **Check first:** `saveStatusModel.js` (1) |  |
| N71 | The picture scrolls off above the buttons that turn it. | none found in `PlaneSpace.jsx` |  |
| N80 | The whole app, bar and side menu included, is replaced by "Loading your MathMaster works | **Check first:** `App.jsx` (11), `SessionGate.jsx` (3) |  |
| N46 | Two counts at once: "Step 1 of 3" and "2 of 5". The first two pages both say "1 of 5". | file not found; not checked |  |
| N47 | Different actions for the same student, and two names for one action. | **Check first:** `StudentDolRecoveryRow.jsx` (1) |  |
| N77 | On a phone, names break inside a word: "Av / ery". With no class chosen, every good row  | **Check first:** `PastedRosterDialog.jsx` (5) |  |
| N90 | "No answer is waiting" in the list, while a Test row says "1 late answer, in Actions". | **Check first:** `LateAnswersPanel.jsx` (2) |  |
| N98 | The search boxes, the class list and the course lists run off the right edge. The page d | **Check first:** `ParentContactCenter.jsx` (18) | coordinator reports |

## The patches behind "Check first"

Patches of other lanes that are not on the base, by file. One cut of each is given: a set and its single patches can both be here. The lane's own page names the newest cut.

- **`functions/accountsFunctions.js`** (16): `A2a` `ef1d04f3f379`, roles-district-admins; `B3` `811815f3d99e`, roles-district-admins; `B7` `834bff2afd4b`, roles-district-admins; `C1` `c91b463c34e9`, roles-district-admins; `C2` `e3ff9e7a21bd`, roles-district-admins; `DEACT-2` `a214a9d5e47d`, people-writer; `GOOGLE-LINK-PAIR` `350f084f3458`, server-guards-build; `GOOGLE-LINK-PIN-NEEDS-TEACHER` `de5303052a30`, server-guards-build; `GOOGLE-LINK-PIN-NEEDS-TEACHER-A` `75a1b5e39bd6`, server-guards-build; `LOGGER-MESSAGE-KEY` `69ea8207daf4`, review-operations; `N1` `9f0cd55ac086`, roles-district-admins; `Q` `4d2353b9c98b`, report-a-question-design; `R2` `7c01dd9cd8fb`, first-release-readiness; `SA1` `1fb9cd9ef27c`, roles-district-admins; `SA2` `189ba749a1ea`, roles-district-admins; `W2` `bdb73492f5c4`, roles-district-admins
- **`src/components/teacher/AdaptivePreview.jsx`** (1): `HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS` `0e114b97c210`, polish-fixes-assignments-library
- **`functions/shared/answerEquivalence.mjs`** (6): `CHECKER-FINDINGS-A2.DRAFT-NOT-FOR-AUDIT` `107e0e46249f`, checker-findings-build; `CHECKER-FINDINGS-B2.HELD-DRAFT-NOT-FOR-AUDIT` `8e4ed6daefa7`, checker-findings-build; `CHECKER-FINDINGS-B3.HELD-DRAFT-NOT-FOR-AUDIT` `7097dfb9d3a0`, checker-findings-build; `CHECKER-FINDINGS-B4.HELD-DRAFT-NOT-FOR-AUDIT` `7bb3c659f811`, checker-findings-build; `CHECKER-FINDINGS-B5.HELD-DRAFT-NOT-FOR-AUDIT` `a182e541e296`, checker-findings-build; `ROW-549` `03e062de413d`, tool-sample-never-graded
- **`functions/shared/answerFormRules.mjs`** (1): `PRECALCULUS-E-EXACT-ANSWERS` `be561ffd8fba`, new-courses-geometry-precalc-calculus
- **`src/App.css`** (7): `48-settling-in` `d8c6e687226f`, teacher-view-standard; `A11Y-REPORT-GAPS` `465365946652`, accessibility-fixes; `POLISH-33-PAGE-WIDTH` `7611b7ad67c4`, teacher-view-standard; `POLISH-48-SETTLING-IN` `a10db263d9ab`, teacher-view-standard; `ROW-23-ONE-CONTINUE` `de313d828628`, polish-student-screens; `ROW-412-LAPTOP` `1699bf8535c9`, tool-sample-never-graded; `STUDENT-PAGES-FILL-THE-WINDOW` `b259d26e7eb0`, polish-fixes-question-screen
- **`src/App.jsx`** (11): `COURSES-FIRST-LOAD` `1d1901d2a59b`, new-courses-geometry-precalc-calculus; `EMPTY-SCHOOL-SENTENCES` `77da1493db0e`, empty-loading-error-states; `R4` `b82bf77d18fa`, first-release-readiness; `ROW-324` `db8f2b2f760a`, tool-sample-never-graded; `S` `aa31b8d1f3fa`, roles-district-admins; `SA3` `5184b89ac4a4`, roles-district-admins; `SETTINGS-NOT-SAVED-OVER` `b1689f4a11a3`, empty-loading-error-states; `52-SV-2b-grades` `22a33381019a`, student-view-places; `61-SV-2c-late-passes` `fe129073f34f`, student-view-places; `SV-4-2-mount` `d0ad905ecb47`, student-view-screens; `SV-4-3-home-on-demand` `ccafdc25c2e3`, student-view-screens
- **`src/components/teacher/AssignmentHub.jsx`** (10): `A-LESSON-TWO-TEACHERS-SHARE` `547e6974ee45`, build-gate-rider; `assignment-panel-presence` `27b5f382d742`, review-teacher-first-hour; `OWNER-GATED-cut-10-assignment-page-working-now-ON-bbd2fce5a` `5b36523844b6`, recovery-turn-in-build; `cut-10-HELD-live-numbers-on-the-assignment-page-ON-TOP-OF-ALL` `53a4ef52828f`, recovery-turn-in-build; `cut-10A-assignment-page-counts-its-own-class-NO-NEW-WORDS-ON-60a4f37aa` `55e367aa82dd`, recovery-turn-in-build; `cut-10B-HELD-says-when-it-is-checking-ON-TOP-OF-CUT-10A` `57461a93a574`, recovery-turn-in-build; `2-NEW-VIEWS-NAMES-SAY-WHO` `b51307dd9a93`, keyboard-names-new-views; `ONE-PULL-REQUEST-cut-10-with-10A-10B-and-10C-ON-df50a21a8` `4fbb7bbac433`, recovery-turn-in-build; `ONE-PULL-REQUEST-cut-10A-with-10B-ON-60a4f37aa` `a6b26b2b2895`, recovery-turn-in-build; `REFUSED-SAVES-SAID-PLAINLY` `649483290c32`, empty-loading-error-states
- **`src/app/teacher/controls/assignmentLibraryControls.js`** (1): `SETTINGS-NOT-SAVED-OVER` `b1689f4a11a3`, empty-loading-error-states
- **`src/platform/teacher/assignmentProgress.js`** (3): `live-room-counts-answers` `2c532d826727`, review-teacher-first-hour; `live-room-not-in-a-lesson` `570a50e6ed01`, review-teacher-first-hour; `live-room-off-the-students-download` `301818f81c9c`, review-teacher-first-hour
- **`src/app/teacher/assignmentsTabView.jsx`** (10): `A-LESSON-TWO-TEACHERS-SHARE` `547e6974ee45`, build-gate-rider; `ALL-FIVE-SETS` `cd644c8370e2`, walk-new-teacher-view; `assign-to-class-focus` `75645374940d`, review-teacher-first-hour; `ASSIGNMENT-ROWS` `50b0d10f3342`, polish-fixes; `CLEAR-FILTER-KEEPS-PLACE` `cfda07422545`, polish-fixes; `EMPTY-SCHOOL-SENTENCES` `77da1493db0e`, empty-loading-error-states; `HELD-LIBRARY-OPENS-ITS-LESSON` `b33371b554ee`, polish-fixes-assignments-library; `10-LESSON-CARD-WORDS` `2a47cbf53e29`, walk-new-teacher-view; `SETS-2-TO-5` `8d89ff1811f8`, walk-new-teacher-view; `SETS-2-TO-6` `a1a399207698`, walk-new-teacher-view
- **`src/platform/resources/assignmentWorksheetParts.js`** (1): `WORKSHEET-4B-SCREEN-ORDER.ON-4D.R11.HELD` `2f1757586c42`, worksheet-whole
- **`src/platform/resources/assignmentWorksheetPdf.js`** (5): `PRECALCULUS-F3-CIRCLE-ON-PAPER` `ef18be474a7c`, new-courses-geometry-precalc-calculus; `PRECALCULUS-F4-WAVES` `1bc180aabe42`, new-courses-geometry-precalc-calculus; `PRECALCULUS-F5-PIECEWISE` `be5370a07b51`, new-courses-geometry-precalc-calculus; `SAFARI-KEEPS-THE-DOWNLOAD` `42eb71fdec0b`, safari-firefox-new-views; `worksheet-prints-every-part` `1ecd338e7887`, review-teacher-first-hour
- **`src/app/student/assignmentWorkspaceView.jsx`** (17): `08-05-A-on-SV-4` `62b226b6e464`, student-view-frame; `31-05-A-on-SV-4` `ffde4892e017`, student-view-places; `42-05-D-one-full-screen` `21bf94b124ea`, student-view-places; `44-05-F-follow-ups` `8ff10d64a058`, student-view-places; `05-A-on-SV-4` `44420841e744`, student-view-question-frame; `05-A-question-frame-and-tools-sheet` `bca72b7b2e98`, student-view-question-frame; `05-D-one-full-screen` `66bbe350fa56`, student-view-question-frame; `EVEN-CHOICE-SHUFFLE-2A-BARE-PROP.HELD` `c1ea450af310`, box-options-shuffle-build; `EVEN-CHOICE-SHUFFLE-2B-PROP-PAID-FOR.HELD` `e6a089234e8c`, box-options-shuffle-build; `EVEN-CHOICE-SHUFFLE-2C-MIN-ONE-LINE.HELD` `fb2e04cd8c2e`, box-options-shuffle-build; `EVEN-CHOICE-SHUFFLE-2C-NOTHING-ADDED.HELD` `1ff2c000f49f`, box-options-shuffle-build; `10-EXIT-TICKET-NOT-ALL-1` `0ed0667bb98d`, walk-new-student-view; `05-F-follow-ups` `13363c8f0505`, student-view-question-frame; `QUESTION-OPENS-IN-PLACE` `72cb22cef75c`, polish-fixes; `ROW-324` `db8f2b2f760a`, tool-sample-never-graded; `SOLVER-SUPPORT-5-WIRING.WIP-NOT-FOR-AUDIT` `3eb9080329b2`, solver-anywhere-design; `SOLVER-SUPPORT-5D-STUDENT-LESSON` `01dd6d634cc0`, solver-anywhere-design
- **`src/components/CalculatorPanel.jsx`** (7): `08-05-A-on-SV-4` `62b226b6e464`, student-view-frame; `31-05-A-on-SV-4` `ffde4892e017`, student-view-places; `05-A-on-SV-4` `44420841e744`, student-view-question-frame; `05-A-question-frame-and-tools-sheet` `bca72b7b2e98`, student-view-question-frame; `LEFT-BOX-STAYS-PUT` `34b7d8504221`, chromebook-heights-new-views; `NEW-VIEWS-SCHOOL-HEIGHTS` `b95dcbfd36c4`, chromebook-heights-new-views; `SAFARI-DRAG-SELECTS-NO-WORDS` `1e4860baa07a`, safari-firefox-new-views
- **`src/components/student/CCMRHub.jsx`** (2): `ROW-212-PRACTICE-SPELLING` `3cbdf5c9cf0d`, polish-student-screens; `ROW-212-PRACTICE-SPELLING-df50a21a` `4f3ae57e3adf`, polish-student-screens
- **`src/platform/liveChallenge/challengeStandingsModel.js`** (2): `13-ALONE-IN-A-ROUND-ON-5` `ce36b42b0e65`, walk-new-student-view; `5-LIVE-ROUND-NO-POINTS-NO-PLACE` `bbdba141ac79`, walk-new-student-view
- **`src/components/rewards/ClassRewardCatalogEditor.jsx`** (2): `02-ADD-A-REWARD-NOT-IN-ERROR` `2c47b79b1801`, review-accessibility; `07-REWARD-SUGGESTION-KEEPS-PLACE` `e56f2f25f2a6`, review-accessibility
- **`src/tools/shared/CoordinatePlane.jsx`** (1): `SAFARI-DRAG-SELECTS-NO-WORDS` `1e4860baa07a`, safari-firefox-new-views
- **`src/components/common/EnlargeableFigure.jsx`** (2): `ONE-SUBMIT-AFTER-THE-ELEVEN` `f90223a59a04`, polish-fixes-question-screen; `ONE-SUBMIT-IN-WORK-VIEW` `7f7c1913cb9e`, polish-fixes-question-screen
- **`src/components/teacher/FullAssignmentAudit.jsx`** (7): `ALL-FIVE-SETS` `cd644c8370e2`, walk-new-teacher-view; `BALANCE-3-TOOL` `088787b6eece`, build-balance; `0068-Gate-Rider-3-the-tool-its-question-check-and-its-pla` `21d8ef276043`, polish-fixes-assignments-library; `GATE-RIDER-3-TOOL` `b228a338dfc1`, build-gate-rider; `14-OWN-BUTTONS` `10d30c53e684`, walk-new-teacher-view; `SETS-2-TO-5` `8d89ff1811f8`, walk-new-teacher-view; `SETS-2-TO-6` `a1a399207698`, walk-new-teacher-view
- **`src/components/teacher/next/GradebookGrid.jsx`** (1): `NOT-READ-IS-NOT-NONE` `a5d6083998ca`, empty-loading-error-states
- **`src/app/teacher/gradebookTabView.jsx`** (14): `1-contacts-and-follow-ups` `acd0b7073d8a`, polish-top-twenty; `ALL-contacts-and-follow-ups` `3ee3e99925c4`, polish-top-twenty; `cut-2-gradebook-recovery-rows` `1b680cc39652`, recovery-turn-in-build; `cut-4-gradebook-after-final-deadline-ON-TOP-OF-CUT-2` `93ee4b57fe06`, recovery-turn-in-build; `cut-5-HELD-gradebook-part-headings` `429aa9247e35`, recovery-turn-in-build; `gradebook-keeps-its-lesson` `1f34114245e9`, polish-top-twenty; `GRADEBOOK-SAYS-WHAT-IT-FOUND` `58ed9ad0b2b5`, build-grab-the-graph; `OWNER-GATED-GRADEBOOK-WORDS-cuts-2-4-5-ONE-PULL-REQUEST-ON-bbd2fce5a` `7a4d494c2446`, recovery-turn-in-build; `GRADES-DETAILS-WORDS` `83d96966317b`, polish-fixes-teacher-data; `GRADES-DETAILS-WORDS-NO-BUILD-SETTING` `0d3945d75cd4`, polish-fixes-teacher-data; `INTEGRITY-BOX-AFTER-WORK` `38f7f453e619`, polish-fixes; `01-SCREEN-LOOKS` `8b30c9c8d812`, polish-fixes-teacher-data; `0058-Set-F-08-TEACHER-SCREEN-WORDS` `a3fc280beecc`, polish-fixes-assignments-library; `0008-TEACHER-SCREEN-WORDS` `a6e8e13cdf79`, polish-fixes-teacher-data
- **`functions/gradingFunctions.js`** (5): `B2` `471a5076c514`, roles-district-admins; `HELD-CASE-REVIEW-READS-HELD-RECEIPTS` `d607bc2ed24d`, demo-evidence-screens; `LOGGER-MESSAGE-KEY` `69ea8207daf4`, review-operations; `REPLACEMENT-ASKS-THE-SECTION` `a42f90dc88c7`, blank-submit; `SOLVER-SUPPORT-3B-CALLER` `f9c97b2a5e2c`, solver-anywhere-design
- **`src/components/liveChallenge/GraphFeatureRushRound.jsx`** (1): `A11Y-REPORT-GAPS` `465365946652`, accessibility-fixes
- **`src/components/assessment/GraphingCalculatorPanel.jsx`** (8): `08-05-A-on-SV-4` `62b226b6e464`, student-view-frame; `31-05-A-on-SV-4` `ffde4892e017`, student-view-places; `05-A-on-SV-4` `44420841e744`, student-view-question-frame; `05-A-question-frame-and-tools-sheet` `bca72b7b2e98`, student-view-question-frame; `SAFARI-DRAG-SELECTS-NO-WORDS` `1e4860baa07a`, safari-firefox-new-views; `STAAR-COLOUR-CHOICES-COMPLETE` `8b683ebc7264`, review-accessibility; `TEST-ONE-TOOL-FOR-LARGE-TEXT` `ba0cc3d8e232`, secure-test-squeeze; `TEST-QUESTION-KEEPS-READABLE-WIDTH` `82482607924d`, secure-test-squeeze
- **`src/platform/teacher/nextView/homeModel.js`** (1): `live-room-off-the-students-download` `301818f81c9c`, review-teacher-first-hour
- **`src/index.css`** (3): `no-skip-link-on-paper` `4c8cc7176ca5`, polish-top-twenty; `POLISH-33-PAGE-WIDTH` `7611b7ad67c4`, teacher-view-standard; `STUDENT-PAGES-FILL-THE-WINDOW` `b259d26e7eb0`, polish-fixes-question-screen
- **`src/platform/teacher/instructionalGroups.js`** (2): `0009-NOT-ENOUGH-WORK-YET-WORDS` `89f3923a3f72`, polish-fixes-teacher-data; `0059-Set-F-09-NOT-ENOUGH-WORK-YET-WORDS` `019e64d06737`, polish-fixes-assignments-library
- **`src/InteractiveGraphWorkspace.jsx`** (3): `EXAMPLE-ABOVE-IS-HEARD` `2204563d5dad`, polish-fixes-question-screen; `POINT-CARD-SAYS-X-ONCE` `fd77669c2513`, polish-fixes-question-screen; `ROW-556` `1983d2f0f7fa`, tool-sample-never-graded
- **`src/components/teacher/LateAnswersPanel.jsx`** (2): `LATE-ANSWERS-DOUBLE-PRESS` `6677932225af`, review-accessibility; `LATE-ANSWERS-KEYBOARD-AND-NAMES-AFTER-DOUBLE-PRESS` `633e6ffa8271`, review-accessibility
- **`src/components/teacher/LessonPreflightModal.jsx`** (13): `ALL-FIVE-SETS` `cd644c8370e2`, walk-new-teacher-view; `GEOMETRY-B2-PROOF-LINES` `03cce235b997`, new-courses-geometry-precalc-calculus; `HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS` `0e114b97c210`, polish-fixes-assignments-library; `14-OWN-BUTTONS` `10d30c53e684`, walk-new-teacher-view; `PRECALCULUS-E2-AUDIT-FIXES` `6095c64cbea3`, new-courses-geometry-precalc-calculus; `OWNER-GATED-recovery-plain-words` `1606d97b4227`, recovery-turn-in-build; `0053-Set-F-03-TEST-CHECKS-HEADINGS` `5a7b68063fba`, polish-fixes-assignments-library; `SETS-2-TO-5` `8d89ff1811f8`, walk-new-teacher-view; `SETS-2-TO-6` `a1a399207698`, walk-new-teacher-view; `SOLVER-SUPPORT-4-PREFLIGHT-SETTING` `7ab09a533460`, solver-anywhere-design; `SOLVER-SUPPORT-6-SETTING-LOCKED` `552c7b67ef5f`, solver-anywhere-design; `0003-TEST-CHECKS-HEADINGS` `7f83343044ea`, polish-fixes-teacher-data; `TEST-CHECKS-WORDS-BOTH-SCREENS` `c59aa1e82dce`, polish-fixes-teacher-data
- **`src/components/liveChallenge/LiveChallengeArenaProjector.jsx`** (6): `2-rows-34-35-36-projector-and-medal` `c384ed976a26`, polish-top-twenty; `A11Y-REPORT-GAPS` `465365946652`, accessibility-fixes; `LC-DEMO-10-PROJECTOR-LETTERS` `7f96c4778e2a`, live-challenge-game-design; `PROJECTOR-TITLE-WHOLE` `c891c3138892`, polish-fixes; `projector-whole-letters` `985dda6bace6`, polish-top-twenty; `rows-34-35-36-projector-and-medal` `4ac9b3a63a10`, polish-top-twenty
- **`src/components/liveChallenge/LiveChallengeStudent.jsx`** (5): `A11Y-REPORT-GAPS` `465365946652`, accessibility-fixes; `final-repair-count` `54b8d9e0e03d`, ci-repair; `ROW-109-LIVE-NOT-CORRECT` `33d06e7b2e50`, polish-student-screens; `ROW-109-LIVE-NOT-CORRECT-df50a21a` `713566990a65`, polish-student-screens; `84-SV-6-5-live-challenge-mount` `cc6ec9d7cc59`, student-view-places
- **`src/components/liveChallenge/LiveChallengeTeacher.jsx`** (2): `LC-DEMO-08-SMALL-CLASS-WORDS` `33525fd3dcdd`, live-challenge-game-design; `SAFARI-KEEPS-THE-DOWNLOAD` `42eb71fdec0b`, safari-firefox-new-views
- **`src/components/teacher/LiveClassMonitor.jsx`** (5): `48-settling-in` `d8c6e687226f`, teacher-view-standard; `live-room-label` `6049b94d1c76`, review-teacher-first-hour; `live-room-off-the-students-download` `301818f81c9c`, review-teacher-first-hour; `POLISH-48-SETTLING-IN` `a10db263d9ab`, teacher-view-standard; `TIMERS-NAME-THEIR-LESSONS` `b8e733522b3b`, polish-fixes
- **`src/LoginScreen.jsx`** (3): `password-reset-no-connection` `768b568bc2a4`, review-teacher-first-hour; `PUBLIC-PAGES` `92b40f892f9e`, public-pages; `sign-in-storage-refused` `be522d925339`, review-teacher-first-hour
- **`src/MathInput.jsx`** (8): `A11Y-REPORT-GAPS` `465365946652`, accessibility-fixes; `EXAMPLE-ABOVE-IS-HEARD` `2204563d5dad`, polish-fixes-question-screen; `12-KEYPAD-LABELS-WHOLE` `35532248eafe`, walk-new-student-view; `LEFT-BOX-STAYS-PUT` `34b7d8504221`, chromebook-heights-new-views; `PRECALCULUS-E-EXACT-ANSWERS` `be561ffd8fba`, new-courses-geometry-precalc-calculus; `14-ROW-261-PHONE-DIGIT-PAD` `8317c03542f3`, polish-student-screens; `ROW-533-534` `52bb841b56bb`, tool-sample-never-graded; `ROW-546` `530dd48db109`, tool-sample-never-graded
- **`src/components/student/MathToolMobileLayout.css`** (7): `BREAK-IT-DOWN-IN-SIGHT` `71355b85b17a`, safari-firefox-new-views; `12-KEYPAD-LABELS-WHOLE` `35532248eafe`, walk-new-student-view; `NEW-VIEWS-SCHOOL-HEIGHTS` `b95dcbfd36c4`, chromebook-heights-new-views; `PHONE-TASK-FRACTION` `7b67937ccf1d`, polish-student-screens; `OWNER-GATED-recovery-fits-a-phone-SECOND-AFTER-O80-AND-TEST-ONLY` `1016e0c6dc61`, recovery-turn-in-build; `OWNER-GATED-recovery-fits-a-phone-THIRD-AFTER-O80-AND-TEST-ONLY` `9b9528bceda6`, recovery-turn-in-build; `ROW-556` `1983d2f0f7fa`, tool-sample-never-graded
- **`src/MultiRelationAlgebraCore.jsx`** (1): `STEP-WORDS-ABOUT-THE-MATH` `f292cf9d60fc`, polish-fixes-question-screen
- **`src/components/student/MyMathPathApp.jsx`** (8): `E2` `c5c827cf46a6`, goal-setting-build; `5-NEW-VIEWS-STUDENT-HEARD` `a55402e6b621`, keyboard-names-new-views; `PATH-MENU-AT-THE-LEFT` `3517b32ef530`, polish-student-screens; `PATH-UNREAD-IS-NOT-ZERO` `2ec3197a21fa`, solver-anywhere-design; `R4` `b82bf77d18fa`, first-release-readiness; `ROW-416-PATH-TABS-ONE-ROW` `01e38a1fd358`, polish-student-screens; `3-TEACHER-SEES-NO-COUNT-FOR-A-STUDENT-NOT-COUNTED` `92e732f06b3f`, goal-setting-build; `WEEKLY-PATH-PRACTICE-EXISTS` `8d75f6153d32`, goal-setting-build
- **`src/components/student/MyMathPathProductionContainer.jsx`** (2): `ROW-212-PRACTICE-SPELLING` `3cbdf5c9cf0d`, polish-student-screens; `ROW-212-PRACTICE-SPELLING-df50a21a` `4f3ae57e3adf`, polish-student-screens
- **`src/components/student/MyMathPathProgress.jsx`** (1): `E2` `c5c827cf46a6`, goal-setting-build
- **`src/components/teacher/next/NewTeacherHome.jsx`** (4): `NOT-READ-IS-NOT-NONE` `a5d6083998ca`, empty-loading-error-states; `NOT-READ-IS-NOT-NONE-HOME-AND-STUDENTS` `a614ab5c6c13`, build-gate-rider; `REFUSED-SAVES-SAID-PLAINLY` `649483290c32`, empty-loading-error-states; `SETTINGS-NOT-SAVED-OVER` `b1689f4a11a3`, empty-loading-error-states
- **`src/app/teacher/newViewScreens.jsx`** (1): `NOT-READ-IS-NOT-NONE` `a5d6083998ca`, empty-loading-error-states
- **`src/platform/teacher/parentContactCenter.js`** (1): `1-contacts-and-follow-ups` `acd0b7073d8a`, polish-top-twenty
- **`src/components/teacher/ParentContactCenter.jsx`** (18): `1-contact-stack` `1ba65e9eb8b9`, polish-top-twenty; `1-contacts-and-follow-ups` `acd0b7073d8a`, polish-top-twenty; `ALL-contacts-and-follow-ups` `3ee3e99925c4`, polish-top-twenty; `contact-closes-its-follow-up` `d0a0b423989b`, polish-top-twenty; `contact-form-empties-at-the-press` `0095829a2357`, polish-top-twenty; `contact-form-keeps-the-next-words` `220321e2bc94`, polish-top-twenty; `contact-refused-elsewhere` `1a525ef7476e`, polish-top-twenty; `NOT-READ-IS-NOT-NONE` `a5d6083998ca`, empty-loading-error-states; `O65-contact-closes-its-follow-up` `e65c0596f614`, polish-top-twenty; `2-O76-contact-form-empties-at-the-press` `2e9b7ce17b69`, polish-top-twenty; `3-O82-contact-refused-elsewhere` `7b15ef197e51`, polish-top-twenty; `PARENT-CONTACTS-WORDS` `3ae5370f92a2`, polish-fixes-teacher-data; `REFUSED-SAVES-SAID-PLAINLY` `649483290c32`, empty-loading-error-states; `SAFARI-KEEPS-THE-DOWNLOAD` `42eb71fdec0b`, safari-firefox-new-views; `save-contact-once` `e0ddd0c62c34`, polish-top-twenty; `01-SCREEN-LOOKS` `8b30c9c8d812`, polish-fixes-teacher-data; `0058-Set-F-08-TEACHER-SCREEN-WORDS` `a3fc280beecc`, polish-fixes-assignments-library; `0008-TEACHER-SCREEN-WORDS` `a6e8e13cdf79`, polish-fixes-teacher-data
- **`src/components/admin/PastedRosterDialog.jsx`** (5): `PASTED-LIST-FIXES` `7b41c8c6919e`, pasted-list-switch-on; `PASTED-LIST-NAME-WARNING` `cff5d80d7094`, pasted-list-switch-on; `PASTED-LIST-NAME-WARNING-2` `1859e086fc00`, pasted-list-switch-on; `PASTED-LIST-NAME-WARNING-3` `cf05652022e4`, pasted-list-switch-on; `SAMPLE-NAME-IN-CREATE-ACCOUNT` `64285ae0e681`, polish-fixes
- **`src/components/teacher/PathSimulator.jsx`** (8): `ALL-FIVE-SETS` `cd644c8370e2`, walk-new-teacher-view; `NEW-VIEWS-SCHOOL-HEIGHTS` `b95dcbfd36c4`, chromebook-heights-new-views; `14-OWN-BUTTONS` `10d30c53e684`, walk-new-teacher-view; `7-PANEL-LEFT-AND-RENAME` `fd173240145a`, walk-new-teacher-view; `QUESTION-BENCH-READS-SECTIONS` `156fedfe668d`, demo-evidence-screens; `QUESTION-BENCH-SUBMIT-COUNTS` `af92b432e522`, demo-evidence-screens; `SETS-2-TO-5` `8d89ff1811f8`, walk-new-teacher-view; `SETS-2-TO-6` `a1a399207698`, walk-new-teacher-view
- **`src/components/teacher/preflightSteps.js`** (1): `HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS` `0e114b97c210`, polish-fixes-assignments-library
- **`src/components/assessment/ProctorLiveMonitor.jsx`** (4): `NOT-READ-IS-NOT-NONE` `a5d6083998ca`, empty-loading-error-states; `0011-PROCTOR-MONITOR-WORDS` `1e21c8dc6898`, polish-fixes-teacher-data; `01-SCREEN-LOOKS` `8b30c9c8d812`, polish-fixes-teacher-data; `0061-Set-F-11-PROCTOR-MONITOR-WORDS` `2e42a9f5f4c0`, polish-fixes-assignments-library
- **`src/platform/mastery/progressPresentation.js`** (2): `ROW-212-PRACTICE-SPELLING` `3cbdf5c9cf0d`, polish-student-screens; `ROW-212-PRACTICE-SPELLING-df50a21a` `4f3ae57e3adf`, polish-student-screens
- **`src/QuestionEngine.jsx`** (19): `BELL-OFFLINE-ANSWER-WORDS` `acd1254eca23`, review-student-chromebook-day; `EVEN-CHOICE-SHUFFLE-1.HELD` `4047cd73c22c`, box-options-shuffle-build; `EVEN-CHOICE-SHUFFLE-2C-MIN-ONE-LINE.HELD` `fb2e04cd8c2e`, box-options-shuffle-build; `EVEN-CHOICE-SHUFFLE-2C-NOTHING-ADDED.HELD` `1ff2c000f49f`, box-options-shuffle-build; `FOCUS-ON-ONE-BOX` `982cec5afca5`, polish-student-screens; `HELD-ENTER-ONE-SUBMIT` `917bf5edc868`, review-accessibility; `HELD-OWN-NUMBERS-KEEP-THE-ANSWER` `83834d71dd97`, review-student-chromebook-day; `LOADING-THE-TOOL` `65a0b4bef456`, polish-fixes-question-screen; `O80-ON-TOP-OF-row-10` `4fad46bf9410`, recovery-turn-in-build; `O80-recovery-unsaved-answer-ON-TOP-OF-O78-O79-AND-O2` `2f2f40c8c23d`, recovery-turn-in-build; `O80-recovery-unsaved-answer-ALONE` `7a851a7230c0`, recovery-turn-in-build; `ROW-23-ONE-CONTINUE` `de313d828628`, polish-student-screens; `25-ROW-514-UNCHANGED-ANSWER-ASKS-AFTER-HELD-ENTER` `a4ce25c32c18`, polish-student-screens; `SOLVER-SUPPORT-5-WIRING.WIP-NOT-FOR-AUDIT` `3eb9080329b2`, solver-anywhere-design; `SOLVER-SUPPORT-5C-BUTTON` `e4bf89b146a8`, solver-anywhere-design; `VERDICT-IN-SIGHT-ON-A-LAPTOP` `a84751ecc688`, polish-row-167-action-center-phone; `VERDICT-IN-THE-LAST-TRY-LINE` `6d5d8b834fe7`, polish-row-167-action-center-phone; `VERDICT-IN-THE-STRIP` `fb2c67c47a08`, polish-row-167-action-center-phone; `VERDICT-READABLE-IN-DARK` `2c66b6dcf519`, polish-row-167-action-center-phone
- **`src/platform/preflight/questionGenerationPreflight.js`** (3): `KG24` `7cd8651a7fe7`, district-export-purge; `OWNER-GATED-recovery-plain-words` `1606d97b4227`, recovery-turn-in-build; `TEST-SERVER-MARKED-ONLY` `22054d05dbfb`, built-in-ai-design
- **`src/platform/recovery/recoveryReadinessCopy.js`** (2): `cut-8-HELD-fresh-versions-words-ON-TOP-OF-CUT-7` `25ec7799eb4a`, recovery-turn-in-build; `OWNER-GATED-recovery-plain-words` `1606d97b4227`, recovery-turn-in-build
- **`src/tools/regressionCalculator/RegressionCalculator.jsx`** (1): `REGRESSION-HEADER` `571af19472cd`, polish-fixes
- **`src/platform/student/saveStatusModel.js`** (1): `ROW-324` `db8f2b2f760a`, tool-sample-never-graded
- **`src/ScratchpadOverlay.jsx`** (1): `7-SCRATCHPAD-SHOWS-THE-QUESTION` `ab80a1260384`, walk-new-student-view
- **`src/components/assessment/SecureExamContainer.jsx`** (6): `EXAM-ESCAPE-KEY-PROTOTYPE` `e51148274bc2`, accessibility-fixes; `LATE-TEST-ANSWERS-3-DEVICE-COPY` `dc906f842a66`, review-student-chromebook-day; `LATE-TEST-ANSWERS-4-STUDENT-WORDS` `b75b00e38cae`, review-student-chromebook-day; `5-NEW-VIEWS-STUDENT-HEARD` `a55402e6b621`, keyboard-names-new-views; `sign-in-storage-refused` `be522d925339`, review-teacher-first-hour; `TEST-SCRATCHPAD-KEEPS-DRAWING` `2d6b9f928f42`, secure-test-squeeze
- **`src/platform/assessment/secureExamNavigationModel.js`** (1): `LATE-TEST-ANSWERS-4-STUDENT-WORDS` `b75b00e38cae`, review-student-chromebook-day
- **`functions/shared/serverGrading/serverMarkedSections.mjs`** (2): `AUDIT-SERVER-MARKED-ONLY` `531187fc7358`, blank-submit; `TEST-SERVER-MARKED-ONLY` `22054d05dbfb`, built-in-ai-design
- **`src/app/shell/SessionGate.jsx`** (3): `slow-sign-in-way-on-over-925` `81031426f5a4`, review-teacher-first-hour; `slow-sign-in-way-on` `616cca50b6b4`, review-teacher-first-hour; `STUDENT-NOT-READ-IS-NOT-NONE` `66d75be4cb49`, empty-loading-error-states
- **`functions/shared/simplifiedPolynomialForm.mjs`** (2): `CHECKER-FINDINGS-A3.DRAFT-NOT-FOR-AUDIT` `b426ca804dff`, checker-findings-build; `CHECKER-FINDINGS-B1.HELD-DRAFT-NOT-FOR-AUDIT` `33e8f1882b43`, checker-findings-build
- **`src/components/teacher/SimulatedStudentExperience.jsx`** (1): `REFUSED-SAVES-SAID-PLAINLY` `649483290c32`, empty-loading-error-states
- **`src/components/common/StandardBadge.jsx`** (1): `COURSES-FIRST-LOAD` `1d1901d2a59b`, new-courses-geometry-precalc-calculus
- **`src/StepByStepAlgebraCore.jsx`** (4): `SAFARI-DRAG-SELECTS-NO-WORDS` `1e4860baa07a`, safari-firefox-new-views; `SOLVED-BOARD-WORDS` `f6b79031b312`, solver-anywhere-design; `STEP-SOLVER-KEEPS-THE-KEYBOARD` `e24c6b5f9598`, polish-fixes-question-screen; `STEP-WORDS-ABOUT-THE-MATH` `f292cf9d60fc`, polish-fixes-question-screen
- **`src/components/student/StudentAssignmentResult.jsx`** (2): `grades-say-late-answer-waits-2` `6d14e0f7682c`, review-teacher-first-hour; `grades-say-late-answer-waits-3` `9a947594d8e3`, review-teacher-first-hour
- **`src/components/teacher/caseReview/StudentCaseReviewView.jsx`** (3): `CASE-REVIEW-READS-CLEAR` `23b35026aa0e`, walk-coordinator-admin; `REFUSED-SAVES-SAID-PLAINLY` `649483290c32`, empty-loading-error-states; `SAFARI-KEEPS-THE-DOWNLOAD` `42eb71fdec0b`, safari-firefox-new-views
- **`src/components/student/StudentDashboardView.jsx`** (4): `ROW-55-DUE-TODAY-ONCE` `e4c29963408f`, polish-student-screens; `STUDENT-NOT-READ-IS-NOT-NONE` `66d75be4cb49`, empty-loading-error-states; `SV-4-2-mount` `d0ad905ecb47`, student-view-screens; `SV-4-3-home-on-demand` `ccafdc25c2e3`, student-view-screens
- **`src/components/teacher/StudentDolRecoveryRow.jsx`** (1): `REFUSED-SAVES-SAID-PLAINLY` `649483290c32`, empty-loading-error-states
- **`src/components/teacher/StudentExtraTimeControl.jsx`** (1): `REFUSED-SAVES-SAID-PLAINLY` `649483290c32`, empty-loading-error-states
- **`src/components/student/StudentGradeCenter.jsx`** (6): `graded-means-finished` `24e3a52fd64f`, polish-top-twenty; `GRADES-BOXES-APART` `2f63877cdf7b`, polish-student-screens; `grades-caught-up` `6882617213ae`, review-teacher-first-hour; `grades-say-late-answer-waits` `2d3ede31c492`, review-teacher-first-hour; `grades-say-late-answer-waits-2` `6d14e0f7682c`, review-teacher-first-hour; `grades-say-late-answer-waits-3` `9a947594d8e3`, review-teacher-first-hour
- **`src/platform/student/nextView/studentNextWork.js`** (3): `CAN-REOPEN-NEEDS-A-PASS` `582bdfe7555c`, worksheet-whole; `1-PHONE-ROW-SAYS-WHEN-DUE` `842632059494`, walk-new-student-view; `SV-4-4-first-load` `1bff40b81537`, student-view-screens
- **`src/platform/student/submitCost.js`** (1): `25-ROW-514-UNCHANGED-ANSWER-ASKS-AFTER-HELD-ENTER` `a4ce25c32c18`, polish-student-screens
- **`src/components/teacher/next/teacherNext.css`** (11): `ALL-FIVE-SETS` `cd644c8370e2`, walk-new-teacher-view; `0030-In-the-new-teacher-view-a-shared-button-keeps-the-lo` `d9ff4b89f6f9`, polish-fixes-assignments-library; `new-view-keeps-shared-button-look` `806312391fd9`, review-teacher-first-hour; `1-NEW-VIEWS-KEEP-KEYBOARD-PLACE` `e1c5cc10da1c`, keyboard-names-new-views; `NEW-VIEWS-SCHOOL-HEIGHTS` `b95dcbfd36c4`, chromebook-heights-new-views; `2-READS-FROM-THE-LEFT` `6ae9f8b2c868`, walk-new-teacher-view; `REFUSED-SAVES-SAID-PLAINLY` `649483290c32`, empty-loading-error-states; `SETS-2-TO-5` `8d89ff1811f8`, walk-new-teacher-view; `SETS-2-TO-6` `a1a399207698`, walk-new-teacher-view; `8-TABLES-ON-A-PHONE` `32f63237de87`, walk-new-teacher-view; `0031-The-new-teacher-view-walk-set-1-a-strip-that-follows` `eb8608a7d216`, polish-fixes-assignments-library
- **`src/components/assessment/TeacherSecureExamDashboard.jsx`** (5): `PRACTICE-TEST-MESSAGE-WORDS` `5155a757ff3b`, polish-fixes-teacher-data; `REFUSED-SAVES-SAID-PLAINLY` `649483290c32`, empty-loading-error-states; `01-SCREEN-LOOKS` `8b30c9c8d812`, polish-fixes-teacher-data; `0058-Set-F-08-TEACHER-SCREEN-WORDS` `a3fc280beecc`, polish-fixes-assignments-library; `0008-TEACHER-SCREEN-WORDS` `a6e8e13cdf79`, polish-fixes-teacher-data
- **`src/components/teacher/next/TeacherTopBar.jsx`** (8): `ALL-FIVE-SETS` `cd644c8370e2`, walk-new-teacher-view; `EMPTY-SCHOOL-SENTENCES` `77da1493db0e`, empty-loading-error-states; `4-NEW-TEACHER-VIEW-PAGE-TITLES` `7f79afa95021`, keyboard-names-new-views; `1-NEW-VIEWS-KEEP-KEYBOARD-PLACE` `e1c5cc10da1c`, keyboard-names-new-views; `REFUSED-SAVES-SAID-PLAINLY` `649483290c32`, empty-loading-error-states; `1-TAB-IN-SIGHT` `d5011bfcaf3c`, walk-new-teacher-view; `TG-B2-on-main` `e348c3dc6d78`, teacher-view-standard; `0031-The-new-teacher-view-walk-set-1-a-strip-that-follows` `eb8608a7d216`, polish-fixes-assignments-library
- **`src/components/teacher/TestCycleControls.jsx`** (8): `LATE-TEST-ANSWERS-2-TEACHER-ROW` `96d89d89963f`, review-student-chromebook-day; `01-SCREEN-LOOKS` `8b30c9c8d812`, polish-fixes-teacher-data; `0053-Set-F-03-TEST-CHECKS-HEADINGS` `5a7b68063fba`, polish-fixes-assignments-library; `TEST-CHECKS-FOLD` `a0b95c2dde23`, polish-fixes-teacher-data; `0003-TEST-CHECKS-HEADINGS` `7f83343044ea`, polish-fixes-teacher-data; `TEST-CHECKS-WORDS` `e139bd15dec2`, polish-fixes-teacher-data; `TEST-CHECKS-WORDS-BOTH-SCREENS` `c59aa1e82dce`, polish-fixes-teacher-data; `TEST-QUESTION-TAKES-NO-EARLY-PRESS-AFTER-QUESTION` `024987bce24c`, review-accessibility
- **`src/components/teacher/next/ToReview.jsx`** (2): `2-NEW-VIEWS-NAMES-SAY-WHO` `b51307dd9a93`, keyboard-names-new-views; `NOT-READ-IS-NOT-NONE` `a5d6083998ca`, empty-loading-error-states
- **`src/tools/transformations/TransformationsLab.jsx`** (5): `01-grab-the-graph` `66e413fc7cf4`, build-grab-the-graph; `03-grab-the-graph-message-and-hints` `75ce6a2a3659`, build-grab-the-graph; `ONE-SUBMIT-AFTER-THE-ELEVEN` `f90223a59a04`, polish-fixes-question-screen; `ONE-SUBMIT-IN-WORK-VIEW` `7f7c1913cb9e`, polish-fixes-question-screen; `ROW-556` `1983d2f0f7fa`, tool-sample-never-graded
- **`src/components/common/WorkViewShell.css`** (4): `ONE-SUBMIT-AFTER-THE-ELEVEN` `f90223a59a04`, polish-fixes-question-screen; `ONE-SUBMIT-IN-WORK-VIEW` `7f7c1913cb9e`, polish-fixes-question-screen; `ROWS-148-229` `c781892be483`, polish-fixes-question-screen; `STUDENT-PAGES-FILL-THE-WINDOW` `b259d26e7eb0`, polish-fixes-question-screen
