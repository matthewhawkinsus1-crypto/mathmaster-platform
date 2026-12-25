# The polish walk's open rows: built, blocked, or free

Read only. Asked by the lanes lead, 25 December 2026, 23:31 UTC. The page read: `docs/handoffs/lanes/polish-walk.md` on `claude/lane-polish-walk` at `e49656119` (22:04 UTC). Base: `1d0c8fcc1c88` (#1015).

**271 rows say NOBODY in "HELD BY", 19 of them after other words.** The page counts the other 252.

| | Rows |
| --- | --- |
| Gone already, on the base or in the third set | 8 |
| Already built, the whole row or all that the page gives to nobody | 24 |
| Built in part: only the last column is still free | 23 |
| On files that are not in the base: nobody can build these now | 15 |
| Old screen only: left, by the page's own rule | 8 |
| Open, but not simply free to claim | 28 |
| Truly free, as far as this search shows | 165 |

## How far to trust it

- **Searched:** 2,701 different patch files on 771 pushed `claude/` branches, 157 of them lanes; every lane page; the lead's board; and the code of every branch that changes the app, which covers the 36 open pull requests.
- **Three ways for each row:** its number, its own sentence in the lines a patch takes out, and my reading of the names of the 722 patches that are not on the base. For most rows I also searched other words from the row.
- **No row marked embarrassing is truly free.** Six are built (696, 708, 711, 740, 742, N105), five are built in part (9, 37, 344, 380, 456), 642 is on an old screen, and 713 is the question bank's own text.
- **"Built" means the patch's note says it cures this fault.** I ran none of these patches and pressed none of these rows on a screen, but for N87. Most wait for the owner's yes.
- **"Free" means nothing was found. It is not proof.** A cure under quite different words, or not pushed yet, would be missed. Post the claim line first, as always.
- **sha256** is the first 12 characters. Where a patch was cut more than once I give one cut; its lane's page names the newest.
- **On #1015's head `07714767a9ef`,** these do not go on by themselves, because of code, a test or a CI file, and need the patch before them or a new cut: rows 93, 218, 250, 679, 696, 708 (its first half), N4, N41, 172 and 490. The others do, some of them with their ledger records to be made again.
- **Corrected 25 December, 23:43 UTC:** the first version called row 108 and part of row 189 built by patches that had been withdrawn. No other patch named here is under a ruling of that kind that I could find.

## Gone already, on the base or in the third set (8)

| Row | What the page says | Where it went |
| --- | --- | --- |
| 76 | Small tags "6.2A" and "3". | Third set (#1015): `13-ROWS-76-381` `ff1332788772`, `lane-live-challenge-game-design` |
| 108 | The teacher sees "Not started"; the student's own page says in progress. | `LEFT-THE-LESSON` `21897d53da5c`, `lane-polish-fixes` (row 406, #995): "No assignment open · 2 answered". Left: a student who opened the lesson and finished no question still reads "Not started" |
| 191 | "This supports what you are learning right now", written to the student on the teacher's | Coordinator reports lane, 25 December: nothing left to build. "0 revisions · immutable" is row 743 |
| 381 | "You tied for 1st of 4". | Third set (#1015): `13-ROWS-76-381` `ff1332788772`, `lane-live-challenge-game-design` |
| 595 | "Showing the class for this class". | Read in the code: `src/app/screenScopes.js` took the line out |
| 687 | A small empty grey box stands above "y =", where the formula would be. | Read in the code: `src/LiteralGrader.jsx` draws the box only for a formula |
| 651 | "week of 2026-12-14" and "Nico Ashdown", under a table with "Dec 9, 2026" and "Ashdown,  | The names: third set (#1015), `WEEKLY-PATH-NAMES-LAST-FIRST` `c53d63677975`, `lane-student-view-screens`. The date: `STUDENT-RECORDS-IN-WORDS` `c79f56c70964`, `lane-walk-coordinator-admin` (not merged) |
| N87 | The "Question complete" label sits half under the lesson strip. | Not seen by the worksheet lane, nor by this one in 8 runs, both student views; on a laptop the whole label can be behind the pinned task card |

## Already built, the whole row or all that the page gives to nobody (24)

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
| 743 | "History: 0 revisions · immutable" | `SUPPORTS-HISTORY-WORDS` `30ff7866a0dc`, `lane-coordinator-reports-design` |
| N27 | The heading breaks across the top edge of its own box. | `WHY-THIS-STEP-INSIDE-ITS-BOX.OWNER-GATED` `8998b952f05c`, `lane-worksheet-whole` |
| N29 | A black box is drawn round the page heading. | `HEADING-WEARS-OUR-RING` `9b25433b5100`, `lane-worksheet-whole` |
| N82 | "Can reopen 7", and under it "A Late Pass can reopen this work. You do not have one righ | `CAN-REOPEN-NEEDS-A-PASS` `582bdfe7555c`, `lane-worksheet-whole` |
| N42 | "Grade so far", a long dash in large type, then "Not counted yet — nothing has been reco | `GRADE-CARD-SAYS-IT-ONCE.ON-FOURTH-SET` `c88e6fcc0a6b`, `lane-worksheet-whole` |
| N105 | "No classes yet… Only an administrator can create one." of a teacher who has four. | `NOT-READ-IS-NOT-NONE-HOME-AND-STUDENTS` `a614ab5c6c13`, `lane-build-gate-rider` |
| N92 | "2 shown here when no class is in session and the room tiles are off". They are counted  | `QUESTIONS-KEPT-CLOSED-IN-CLASS` `aca8f05dce36`, `lane-build-gate-rider` |
| N95 | The chosen tab is off the edge: the strip shows "M". | `1-TAB-IN-SIGHT` `d5011bfcaf3c`, `lane-walk-new-teacher-view` |
| N96 | In the Sections table "Classwork" breaks inside the word: "Classwo / rk". "Warm-Up" take | `10-N96-SECTION-NAMES-WHOLE` `e4e4fb2c4c4a`, `lane-polish-student-screens` |
| N86 | "Continue to your results" is on the screen twice: in the side column and in the gold ca | `16-ROW-23-ONE-CONTINUE` `e6202e9eb969`, `lane-polish-student-screens`: the gold card loses its button. Its note names today's view; not seen in the new one |

## Built in part: only the last column is still free (23)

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
| 208 | About 18% of rounds repeat an equation, sometimes in a row. Choosing "Challenge" gives o | LIVE-CHALLENGE-LEVEL-NOT-ASKED (as the page says) | repeated equations |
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

| Row | What the page says | Why |
| --- | --- | --- |
| 105 | Grades 6 to 8 have practice but no lessons. | Lessons for Grades 6 to 8: content |
| 106 | Titles carry module numbers and "Honors". Few Algebra II lessons are on-level. | Lesson titles: content |
| 121 | Equations are typed as words, so they break across lines: "x =" then "2.", and "18" then | The lesson's own text |
| 124 | "-6" with a short hyphen beside "−6" with a real minus sign, in one solution. | The lesson's own text; given back by polish fixes |
| 125 | "This DISCRETE linear function is defined only by the displayed ordered pairs…" | The question's own text |
| 176 | "TEAMS" on a student's page. "Your class is not connected to TEAMS yet." | A question for the owner: the sentence was written on purpose (polish student screens lane) |
| 161 | A tab that offers to delete all 51 students and 27 assignments, beside Classes and Accou | None needed: the live site leaves the tab out |
| 713 | Mathematics is typed, not set: "x+2 and x-2", "(2)(-2)=-4". An answer of three parts giv | The cause is the text of the question bank, not the screen (solver lane, 25 December) |
| 274 | 88 questions about shapes, none with a drawing. | Drawings for 88 questions: content |
| 325 | A dark page and "Are you still working?" in red, over work marked "Question complete". | Left by polish student screens: code every page loads first |
| 327 | "…so use planners causes improvement". | The question's own text, built from parts |
| 463 | Grades says 50%. Mastery still says 0%, that day and the next. | Left by polish fixes, teacher data: grading code, rule not proved |
| 488 | A long email pushes the sign-in form off the screen. A class list is cut at "Remove from | One design is agreed and not built |
| 531 | "Go back to Classwork Q1 (not answered)" is on the screen twice, one above the other. | Left by polish student screens while #1005 held its files |
| 535 | "-2, 0" without brackets is marked wrong. The same answer is right in every lesson. | Confirmed by this lane: the server refuses 51 of 51 bank points typed without brackets. Marking code: ask the integrator first |
| 544 | The parabola is a few straight lines, because only 4 or 5 points are joined. One was see | The questions' own points |
| 552 | "Scaffold / repair" stands as the answer for a student who is behind. | Row 41's patch changes the heading and leaves this answer |
| 596 | "No TEAMS average: the student's record is not in this class", for a student who is in i | The made-up demo school only |
| 611 | "0 reached their goal, 1 moved up", above a first row that says "Reached". | The made-up demo school only |
| 613 | "liveAttendance · Present for 2026-12-16". | Built, then taken out: it added to every teacher's first load |
| 619 | "46 still to set a PIN", every class code "none yet", "ACTION NEEDED", in December. | The made-up demo school only |
| 662 | The heading, three buttons and fourteen tabs fill the top half of the screen. | Built, then taken out: `main` wraps the tabs on purpose |
| 328 | The stored answer is a fraction not worked out, such as "30/3". One lesson says "Rewrite | The bank's and a lesson's own text |
| 551 | "3 students are still establishing a baseline." | Row 47's words leave this line out |
| 559 | The level can stand twice in one cell: "Establishing baseline · Establishing baseline".  | Row 47's patch changes these words and leaves the repeat |
| 618 | "1 of 5 mastered" in a topic, beside "0 of 4 sessions". It came from a practice test. | The made-up demo school only |
| 622 | "Module 3" in December. The class did Module 4's subject in November. | The made-up demo school only |
| 716 | "Shortcut: press Enter again to continue." on a screen with no keyboard. | Waits for ONE-NEXT-BUTTON, which changes the same lines |

## Truly free, as far as this search shows (165)

| Row | What the page says | Its file, where the page names one | Unmerged patches in that file |
| --- | --- | --- | --- |
| 66 | On the basic calculator the blue "=" sits alone on a last row at the left. The drag hand |  |  |
| 70 | "Draft saved on this device. You may keep working." before anything is typed. In a Warm- |  |  |
| 71 | Before the question: "This has one try — a hint is available. Hints never lower your gra |  |  |
| 74 | Three or four lines of instructions above every question. In the inequality game, "Tap t |  |  |
| 75 | "Exit ticket (DOL) complete ✓ section milestone" directly under "That was your only try. |  |  |
| 77 | Tied champions stand at different heights, and others tied for first are listed below as |  |  |
| 78 | "T-1st" on one board, "T-1" on the other; names centred on one and left on the other; ti |  |  |
| 79 | "1,200 pts" for all five, then +15, +12, +10, +9, +8. |  |  |
| 80 | "Round closing threshold", "End Game" and advice to the teacher are on the class's scree |  |  |
| 81 | A small podium in a wide empty page; half-empty result panels. |  |  |
| 98 | 14 tabs on two rows. Every number carries "Direct platform record" or "Derived from plat |  |  |
| 99 | "4x +7": a gap before the plus and none after. A short hyphen in some places, a true min |  |  |
| 100 | "Exit ticket (DOL)" on the first card, "Exit ticket" on the next, "DOL" on Rewards. |  |  |
| 102 | "That split is not equivalent to the original absolute-value relation." It opens under t |  |  |
| 103 | The work panel changes width between moves (845, 925, 1,085, then 630 pixels), so the bu |  |  |
| 113 | The number box is below the bottom of the screen. The game header and a Warm-Up band fil |  |  |
| 120 | "DOL Recovery" in one box and "Exit ticket" in the next. |  |  |
| 122 | Its number pad stays open and covers the result until Done is pressed. |  |  |
| 366 | "Welcome back" to someone who has never been here. White strips left and right of the bl | `LoginScreen.jsx` | 3 |
| 126 | Notes, Hint and Read use emoji; Calculator and Full screen use drawn icons. |  |  |
| 129 | "Build dev" (a build number on the live site). |  |  |
| 130 | "Due: Dec 21, 2026, 11:59 PM" in one place, "Fri, Dec 18, 11:59 PM" in another. |  |  |
| 131 | "This question counts 1.5 times a standard-weight question…" |  |  |
| 132 | A menu with one entry, "Start question over", which repeats the "Start over" button on t |  |  |
| 133 | "Open Work View" floats at a different height each time, and "Work View" is never explai |  |  |
| 134 | A key named "move out". |  |  |
| 135 | A lone "2 updates →" button above, and a "What changed" box below that is the same thing | `StudentDashboardView.jsx` | 8 |
| 173 | Some buttons and boxes are in Arial, beside others and beside text in the device's own t | `index.css` | 3 |
| 174 | "Upload Assignment File" is at the bottom of the long form, under "4. Review the AI resu |  |  |
| 175 | Nothing says it is the demo. |  |  |
| 178 | No screen excuses one student from an assignment. |  |  |
| 182 | A scoring table, "Correct at 0s → 1,200", "Correct at 11s → 1,151" and three more lines, |  |  |
| 183 | "67%R". |  |  |
| 184 | "Review answers →" and "Review and submit", which do the same thing. |  |  |
| 185 | A red crossed-out Calculator button stays on every question. |  |  |
| 186 | "Save answer" beside a page that promises "Your answers save automatically". |  |  |
| 188 | "Retest raw", "Retest capped", "Recorded"; the tick box and the Actions button on separa |  |  |
| 192 | Seven pages, about six students on each: one sentence is squeezed into a tall thin colum | `App.css` | 6 |
| 198 | "MathMaster repaired 35 authoring details automatically." "You no longer need to choose  |  |  |
| 199 | One sentence, "Meaning: …", printed eight times. "resolve to A Day". Nothing says the ti |  |  |
| 201 | "MathMaster checks the words you type, but it cannot read your mind". Purple buttons, un | `ClassRewardCatalogEditor.jsx` | 2 |
| 206 | 15 choices before a game can start. One help note is squeezed eight lines tall into a na |  |  |
| 207 | The last 4 of 10 rounds are Algebra II. Only a small grey line says so. |  |  |
| 209 | "You can still answer" directly above "Time is up." |  |  |
| 211 | "0 of 4 done", "0 of 4 weekly sessions done — 4 to go" and "Finish 4 more sessions", all | `WeeklyPathGoalPanel.jsx` | 4 |
| 213 | A tab named only "CCMR". The box below asks for "an ACT standard number (like F 502)". |  |  |
| 214 | A wheel of 49 thin blank slices with small numbers outside it, and a six-part colour key |  |  |
| 216 | No page shows the year at a glance: which lessons, in what order, for which standards. |  |  |
| 221 | Long lines such as "mixes one solution, no solution, infinitely many solutions in equal  |  |  |
| 367 | "Student ID must be 2-64 letters, numbers, dots, dashes or underscores." |  |  |
| 222 | Good overall. Small things: the headline touches the paragraph below it, "(DOL)" is unex |  |  |
| 223 | "CCMR connection · 4 assessments ›" under every question, and on some "A worked solution | `StandardBadge.jsx` | 1 |
| 225 | The Practice Pass rule explained twice in one card, above and below a greyed purple butt |  |  |
| 245 | The yellow "Stay in the test window" notice covers the test's name and part of the clock |  |  |
| 251 | Each lesson has a lone tick box on one line and a lone ⋮ on another, so one lesson fills |  |  |
| 253 | Two blues for the main button: pale with dark words ("Export", "Create session") and bri |  |  |
| 255 | The page says 1 available; the notice in the corner still says "You have 2 new Late Pass |  |  |
| 257 | "This question could not be displayed", with Hint and "Submit, uses 1 of 3 tries" still  |  |  |
| 258 | "Congratulations, you reached the end of the test!" above nine unanswered questions. |  |  |
| 260 | "Not saved" is below the window, and on a two-part question it does not show at all. |  |  |
| 263 | A STAAR look-alike with MathMaster buttons laid over it, 9-point labels, bright pink axe |  |  |
| 264 | Three wordings for one offer: "try again (no credit)", "try it again — no credit", "Try  |  |  |
| 265 | "1 grade can be locked in." with a button "Show it". "How to raise a grade" and "Ways to | `MyTeamsGrade.jsx` | 0 |
| 268 | The notice is drawn at the top of the page, above what the student can see. | `MyMathPathApp.jsx` | 8 |
| 269 | A huge slanted "MATHMASTER SECURE" runs behind every question. "SECURE EXAM QUESTION" si | `SecureExamContainer.jsx` | 6 |
| 276 | "0 of 6 present students working · 6 need a look", and a card of advice for each. |  |  |
| 277 | Nothing at all; the lesson stays where it was. |  |  |
| 278 | "Every assigned student has finished." The colleague's class was never checked. |  |  |
| 279 | One right assignment answer shows the skill as Mastered. |  |  |
| 280 | "First time here? Enter your class code and choose a PIN." |  |  |
| 282 | A list of sentences, such as "Use Calculator when a question allows it". None can be pre |  |  |
| 284 | The first line says every account was deleted. Any left over are listed far below, by an |  |  |
| 330 | It can hold integrity actions, support history and private notes, and nothing says "for  | `parentContactCenter.js` | 1 |
| 331 | A large blue "Open secure Test sessions for this class" above "Who is assigned · 0". | `TestCycleControls.jsx` | 8 |
| 347 | Nothing says not to type student information. |  |  |
| 355 | "2 Recovery opportunities" covers the title, score and Sound button while the clock runs |  |  |
| 394 | The question vanishes and the student is on another, with no word why. |  |  |
| 395 | It saves. The check that should stop it does not work on that screen. |  |  |
| 428 | Nothing says the connection is gone until the student presses Submit. |  |  |
| 470 | No way to say "no late work". The student reads "Score shows after your teacher releases | `assignmentWorkspaceView.jsx`, `preflightSteps.js` | 18 |
| 474 | Spoken as "the point 0, 5", while [0, 5) beside it is spoken as an interval. (Read in th | `mathSpeechLabel.js` | 0 |
| 483 | "Show progress" takes a row of its own, and the Calculator covers the answer box and the | `assignmentWorkspaceView.jsx`, `CalculatorPanel.jsx` | 20 |
| 484 | A button for the other teacher's class, and the page may open on it: "0 in class", all z | `AssignmentHub.jsx` | 11 |
| 486 | "Export again" is gone, and only "Download last file" is left. | `gradeTransferModel.js` | 0 |
| 505 | The lesson title is squeezed into a narrow column, and "Show your work…" wraps beside a  | `assignmentWorksheetPdf.js` | 7 |
| 513 | The same row says "Not started · Start assessment practice". | `CCMRHub.jsx` | 2 |
| 529 | The student table and the live proctor monitor run off the right edge. "No secure exam s |  |  |
| 532 | "A vetted no-AI Honors replacement is not yet available" and "the vetted recipe for its  |  |  |
| 545 | A red box says "Nothing was saved". Just under it, beside the button, it still says "Rea | `LessonPreflightModal.jsx` | 9 |
| 566 | The card says SAME FOR ALL, and "personalized" just below, for the same question. |  |  |
| 570 | "Open Work View" lies over the top right corner of the answer box. |  |  |
| 571 | "84 dollars" is refused, though "84" and "$84" are right. The explanation itself says "8 |  |  |
| 572 | Zoom keeps to the middle of the graph and cannot be moved, so a point near the edge cann |  |  |
| 574 | 6x^2+6x-4x+5 is marked right for 6x^2+2x+5. |  |  |
| 579 | By reading the code: they still count work that was started and not submitted. TEKS & Ma |  |  |
| 583 | The two buttons are stacked with a ragged edge. Each row is one long line with three ful | `LateAnswersPanel.jsx` | 2 |
| 597 | "…or move this question to Classwork or Practice." No control does that, in the editor,  | `serverMarkedSections.mjs` | 2 |
| 598 | The foot says "Ready to create" while the Create button is off. | `LessonPreflightModal.jsx` | 9 |
| 599 | One bare word, such as "internal". | `LessonPreflightModal.jsx` | 9 |
| 602 | On the podium, "Clever Pa…" and "Play Again" on top of second place. On a phone, names a | `LiveChallengeArenaProjector.jsx` | 5 |
| 604 | The graph is named only "Coordinate plane". Nothing says where either curve is. | `TransformationsLab.jsx` | 5 |
| 625 | "Unlimited solving time", then "The round ends when time runs out". The student reads "A | `challengeShellModel.js` | 0 |
| 627 | It gives three times, but not the student's answer or whether it is right. It says "Ques | `LateAnswersPanel.jsx` | 2 |
| 630 | "Intensive support" is always empty, because the number behind it is never worked out. ( | `instructionalGroups.js` | 2 |
| 637 | The message pushes "Sign in" and "Reset password" off the bottom of the screen. | `LoginScreen.jsx` | 3 |
| 678 | For 2/3 a student types 0.667. It earns the mark only if the student then calls it "extr |  |  |
| 291 | "4th of 4 this round" with "Overall 5th" beside it. |  |  |
| 292 | The projector calls it "Second Chance · Final round 1" on one screen and "Second Chance  | `LiveChallengeArenaProjector.jsx` | 5 |
| 293 | "No graphs completed this round", then "Overall: tied for 1st · 0 championship points". |  |  |
| 294 | The pause page says the same thing twice. |  |  |
| 296 | The page turns from grey to near-black. |  |  |
| 298 | The keypad slides over the question header. In the dark, the grid is brighter than the s |  |  |
| 299 | Close, Save, and Save & Close side by side. |  |  |
| 301 | The steps are clear. One line needs two readings: "If you see the solutions for a closed |  |  |
| 304 | Step 1 is only the question's title, "Words to symbols." |  |  |
| 311 | The right option is usually first, though students see it moved. |  |  |
| 329 | "…and the weeks you've hit." The tabs and buttons are in the browser's own typeface. | `MyMathPathProgress.jsx` | 1 |
| 397 | 5x − 5x stays on the right and cannot be crossed out. Simplify does clear it. |  |  |
| 403 | A gap after the decimal point. The power sits on "20" alone. | `mathSegments.js` | 0 |
| 422 | A small "R" touches the next column. Its meaning shows only under a mouse. | `gradebookTabView.jsx` | 13 |
| 464 | "NOT STARTED" beside "Total 2m 1s". "0 active min of 1 elapsed · 1 answered". | `assignmentProgress.js` | 3 |
| 489 | "First time here?", "Reset password", "Log Out", Administration's tabs and the calculato |  |  |
| 497 | Of four choices, two have real root signs and two are plain text. The key says "Write th | `answerLineWords.js`, `assignmentWorksheetParts.js` | 1 |
| 503 | The letters are so close that the words seem to run together. |  |  |
| 528 | After Enter on a question's button, the keyboard is on the page itself and not on the qu |  |  |
| 530 | In the red box "Cannot be assigned while it is on hold" there is still a tick, "The secu |  |  |
| 560 | Hover text: "Credit earned from valid algebra steps so far." Since #951 (released 24 Dec | `StepByStepAlgebraCore.jsx` | 4 |
| 565 | The page is one pixel wider than the screen, so it can slide sideways. |  |  |
| 580 | Once a waiting fix lands, -2^n is marked wrong, as it should be, and the student reads o |  |  |
| 601 | Pale letters on a pale label, hard to read, worst in the dark colours. | `ChallengeShellParts.jsx` | 1 |
| 603 | Nothing is spoken until "Time is up!". The clock shows time passed, and its spoken name  | `LiveChallengeStudent.jsx` | 5 |
| 605 | The graph gets smaller when the text gets bigger: 413 dots wide becomes 340 on a laptop. | `labPlaneShape.js` | 0 |
| 606 | With large text the box scrolls sideways and "Largest x" is cut to "Large". Closing it s | `GraphingCalculatorPanel.jsx` | 8 |
| 620 | "Start Challenge" stays grey until a student joins. The screen does not say where to fin |  |  |
| 624 | The request it writes for the AI does not say that some questions will be refused there. | `assignmentCreatorPlan.js` | 0 |
| 626 | 2x² − 8x + 12 gets "0% credit". The solution ends "y equals 2x squared minus 8x plus 12" |  |  |
| 631 | Alerts for a student below level, or with gaps from earlier grades, can never appear the | `useTeacherAnalytics.js` | 0 |
| 632 | The count of late answers "not counted" can stop short, and no screen says so. (Read in  | `gradingFunctions.js` | 5 |
| 636 | The password box has no "Show". The student's PIN box beside it has one. | `LoginScreen.jsx` | 3 |
| 650 | "Inspect Response / Override Grade" is a little out of line with the button above, and b | `gradebookTabView.jsx` | 13 |
| 684 | "Language tools" loads after the question and pushes the page down 52 pixels. The result |  |  |
| 735 | The Calculator button touches the bottom edge of the question's card. | `CalculatorPanel.jsx` | 7 |
| 736 | "Grade so far: 0%" before anything is answered. "This question counts 1.5 times a standa | `assignmentWorkspaceView.jsx` | 17 |
| 746 | The last stage's name is cut: "4. State the rang". The row slides, and nothing says so. |  |  |
| N6 | With no class in session the right half of the page is blank below the counts. "30 all h |  |  |
| N7 | A title and an entirely white page until the data arrives. No spinner and no grey shapes |  |  |
| N9 | Every student is listed as not started, then the list shrinks from 30 names. |  |  |
| N70 | "Choose a class in the top bar." and nothing else. |  |  |
| N73 | The last tab in the top bar is cut to one letter. "Ctrl K" breaks onto two lines. |  |  |
| N17 | A class is "Now" by the bells, while Attendance says the class did not meet. |  |  |
| N18 | The heading slides under the top bar, and two buttons with the same words sit side by si |  |  |
| N21 | The bars leave about half the height to work in. |  |  |
| N22 | Rows are 81 pixels high; on a laptop they are under 60. |  |  |
| N84 | The last line of the "For the teacher" note sits partly under the bar of support buttons |  |  |
| N26 | Only the answer is given, not a reason. |  |  |
| N28 | The same open Warm-Up is announced three times: at the top, in a pop-up, and above the b |  |  |
| N31 | "2 of 3 tries left", "Submit — uses 1 of 2 tries left", "Not yet" and "Not quite. You ha |  |  |
| N39 | "Some work needs attention", "Not saved" and "work that hasn't been sent". |  |  |
| N71 | The picture scrolls off above the buttons that turn it. |  |  |
| N80 | The whole app, bar and side menu included, is replaced by "Loading your MathMaster works |  |  |
| N46 | Two counts at once: "Step 1 of 3" and "2 of 5". The first two pages both say "1 of 5". |  |  |
| N47 | Different actions for the same student, and two names for one action. |  |  |
| N77 | On a phone, names break inside a word: "Av / ery". With no class chosen, every good row  | `PastedRosterDialog.jsx` | 5 |
| N90 | "No answer is waiting" in the list, while a Test row says "1 late answer, in Actions". | `LateAnswersPanel.jsx` | 2 |
| N98 | The search boxes, the class list and the course lists run off the right edge. The page d |  |  |
