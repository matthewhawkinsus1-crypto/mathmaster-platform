# Polish notes from the lanes lead's lanes

Only the lanes lead writes this page. It is the one collecting place the integrator's polish walk (`claude/lane-polish-walk-two`) reads at each gather. Once an hour, with the board entry, each lane's new rows are copied in, newest gather at the top, each with the lane's name and the commit it was seen on. Nothing is added here but a strike through a row that duplicates one already on the page. A row is not fixed by the lane that found it unless it is in that lane's own files; the fixing lanes take rows by screen, and the board says which lane holds which.

From the next gather every row has one shape:

`| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |`

Made-up demo school and local builds only; no real name of a district, school or person.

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

