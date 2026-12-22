# Polish walk two: games, tests, tools, print, phone and dark

- **Found:** 80 things to polish, picked so as not to repeat the first walk's page, and **four real faults**, listed first. 5 more may be deliberate and are questions for the owner.
- **Embarrassing in a demo:** 26. Noticeable: 45. Minor: 9.
- **Not walked:** a Recovery and a Test with its own Test section in the review before assigning (a lesson, a quiz, a practice and a Test Cycle file were walked); a real post to Google Classroom (the test school has a stand-in); sound by ear.

**How this was done.** The real screens of main (d542afea7b2f) were driven in a browser on made-up schools, with up to eight students in one Live Challenge. Sizes: 1366 x 768 and 390 wide. Each teacher page and each student page was also opened in dark mode. Prints were saved as PDF. The demo school, which exists only on `claude/district-platform-phase2`, was opened on 17 pages and showed the same faults of appearance. Inequality Graphing Rush was opened through a page made for this walk, not in a full game. Nothing live was read or changed, and nothing here has been fixed. Every name in a picture is made up. Same row format as [the first walk](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/claude/lane-polish-walk/docs/handoffs/lanes/polish-walk.md).

**The new views.** All 31 screens of the new teacher view on main, plus its account menu and Find, were opened on a laptop in light and dark and on a phone in light. The new student view (`claude/preview-new-student-view`) was opened at Home, three questions, Assignments, Grades, My Path, Tests and Rewards. In the column "In the new view too?", "Yes" means seen there; "Yes, shared (not reopened)" means the new view should use the same screen, but that spot was not opened again.

## Faults (already sent to the lead)

| No. | What goes wrong | How to see it | Who meets it | In the new view too? | Where | Picture |
|---|---|---|---|---|---|---|
| F1 | **Submit with nothing entered spends a try, and on an exit ticket it closes the question as wrong.** Submit is live while blank in 14 of the 27 tools: inverse, function operations, parabola, polynomial, sign analyzer, sequence, complex plane, exponential and log, representation match, function investigation, step algebra, number line, mapping, regression. | Open the tool in a question and press Submit first. Try counting was checked for three tools (inverse, investigation, regression: 3 tries became 2) and the exit ticket for two (inverse, investigation). Seen in the question test page, not yet through the whole app. | some students, often | Yes, shared (not reopened) | `src/QuestionEngine.jsx`, about line 1840 | [picture](polish-walk-two/shots/39-blank-dol.jpg) |
| F2 | **The inverse tool says "The arithmetic is right, but the domain restriction is not" when every box is empty.** The mark (0%) is right; the words are wrong. | Inverse question, press Submit with nothing typed. | some students, now and then | Yes, shared (not reopened) | `src/tools/inverseComposition/InverseCompositionLab.jsx:124` | [picture](polish-walk-two/shots/02-inverse-blank-answer.jpg) |
| F3 | **The Student Support Evidence Report prints as seven blank pages.** | Students, open a student, Support evidence report, Generate, Print. | teachers before a support meeting | Yes: opened there, seven blank pages again | `src/components/teacher/supportEvidencePrint.css:16`: the rule that hides the page outranks the rule that shows the report | [picture](polish-walk-two/shots/01-support-report-prints-blank.jpg) |
| F4 | **In the STAAR screen's question menu, "Strikethrough" and "Notepad" open behind the task card and cannot be clicked on a laptop.** They work on a phone. | STAAR practice at 1366 x 768, press the ≡▾ button by the question number. | every student in STAAR practice who opens the menu | Yes, shared (not reopened) | `src/components/staar/StaarShell.css`, the menu's layer against the sticky task card | [picture](polish-walk-two/shots/03-staar-menu-behind-card.jpg) |

## The top 20

The order changed on 22 December. It now asks how soon a teacher or an instructional coordinator from another district would meet each thing in a first hour.

| Rank | What a person sees | Why it matters | When a visitor meets it | In the new view too? | Picture | No. |
|---|---|---|---|---|---|---|
| 1 | **Live Challenge, three players: "Final Podium" with nobody on it.** | Three helpers with phones is what a demo has. | first game | Yes, shared (not reopened) | [picture](polish-walk-two/shots/05-podium-empty-three-players.jpg) | 5 |
| 2 | **Any tool question, press Submit first.** A try is gone; on an exit ticket the question is closed as wrong. | A visitor trying a tool will press Submit first. A real fault. | first tool | Yes, shared (not reopened) | [picture](polish-walk-two/shots/39-blank-dol.jpg) | F1 |
| 3 | **New teacher view: the class at the top is not the class on Home.** It says Algebra I Period 1; the page runs Algebra II Period 3. | A teacher could act on the wrong class. | first minutes | New view only | [picture](polish-walk-two/shots/45-home-shows-another-class.jpg) | 85 |
| 4 | **Review before assigning: "Different versions" is chosen, and just below, "Every student would receive identical questions".** | The last look before the first lesson contradicts itself. | first lesson | Yes, shared (not reopened) | [picture](polish-walk-two/shots/41-review-identical-questions.jpg) | 79 |
| 5 | **Same page: maths printed as code**, `$54x^{4} - 16x$`. | A maths specialist reads this line. | first lesson | Yes, shared (not reopened) | [picture](polish-walk-two/shots/40-review-raw-math.jpg) | 78 |
| 6 | **Real questions: "6x + 0 = 1x + 15", "y = 1x − 1".** | No maths teacher writes 1x or + 0. | first hour | Yes, shared (not reopened) | [picture](polish-walk-two/shots/10-one-x-plus-zero.jpg) | 2 |
| 7 | **Projector: the winner's name is sliced along the bottom.** | The biggest moment, on the biggest screen. | first game | Yes, shared (not reopened) | [picture](polish-walk-two/shots/06-champion-name-cut.jpg) | 6 |
| 8 | **Projector: "Round results · championship points" lies on top of itself.** | Broken lettering in front of a class. | first Grand Prix game | Yes, shared (not reopened) | [picture](polish-walk-two/shots/16-heading-overlaps.jpg) | 7 |
| 9 | **A tie: "T-1st" does not fit in its gold medal.** | The prize looks broken. | first game | Yes, shared (not reopened) | [picture](polish-walk-two/shots/15-t-1st-medal.jpg) | 8 |
| 10 | **Print any page: "Skip to main content" over the names, and the phone menu along the foot.** | A roster or a report on paper is what a coordinator takes home. | first hour | Yes, and worse | [picture](polish-walk-two/shots/46-new-views-on-paper.jpg) | 58, 86 |
| 11 | **Print the support evidence report: seven blank pages.** | It is the page for a support meeting. A real fault. | first hour | Yes | [picture](polish-walk-two/shots/01-support-report-prints-blank.jpg) | F3 |
| 12 | **Review before assigning: grey browser buttons beside a blue one.** | Unfinished at the last step of the main job. | first lesson | Yes, shared (not reopened) | [picture](polish-walk-two/shots/18-pre-flight-grey-buttons.jpg) | 50 |
| 13 | **Complex Plane tool: "Multiply by i^1", axes named x and y.** | Code for maths, and the wrong axis names. | trying the tools | Yes, shared (not reopened) | [picture](polish-walk-two/shots/23-complex-plane.jpg) | 36 |
| 14 | **Dark mode: the sample answer is as bright as a typed one.** | An empty box looks filled in. | a student's screen | Yes | [picture](polish-walk-two/shots/12-dark-sample-looks-typed.jpg) | 66 |
| 15 | **Teacher's page for a Test: ten lines for programmers before the students.** | "No secure answer key is serialized to student clients." | first Test | Yes, shared (not reopened) | [picture](polish-walk-two/shots/09-test-page-for-teachers.jpg) | 31 |
| 16 | **Create a practice test: a long code in the success message, a bare box for the question count.** | A teacher wants "ready". | first Test | Yes: the box was seen there | [picture](polish-walk-two/shots/17-raw-boxes-secure-exams.jpg) | 32, 33 |
| 17 | **TEKS & Mastery, Item Analysis: "gradeLevel · B3", "guidedPractice".** | The report a coordinator asks for, in program words. | first hour | Yes, shared (not reopened) | [picture](polish-walk-two/shots/20-teks-code-words.jpg) | 48 |
| 18 | **A Test question on data: bare browser boxes with a side missing.** | Unstyled in the most serious place. | previewing a Test | Not opened | [picture](polish-walk-two/shots/11-regression-raw-boxes.jpg) | 22 |
| 19 | **A Test question with a tool: Next and "Review and submit" are below the window.** | The way forward cannot be seen. | previewing a Test | Yes, shared (not reopened) | [picture](polish-walk-two/shots/22-test-next-out-of-view.jpg) | 23 |
| 20 | **Printed case review: "Service log (PR #401)".** | A programmer's number on a formal paper. | reports | Yes, shared (not reopened) | [picture](polish-walk-two/shots/07-pr-number-on-case-print.jpg) | 57 |

## Everything, by screen

### Every page

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 1 | Classic teacher Home, a student's question, the Live Challenge games, Pacing, Accounts, Attendance | Some buttons and boxes are in Arial, beside others and beside text in the device's own typeface. On classic Home, 84 controls are in Arial. | Two typefaces on one page. **Corrected:** the first list said every page and every button. The count shows it is uneven: a student's Home has none, a new-view question has 24 of 29, Pacing has 201 of 217. On a Windows laptop the two are Segoe UI and Arial, which are closer to each other than the pair in these pictures. | Partly | most users, daily | noticeable | `src/index.css`: no rule passes the page's typeface on to buttons and boxes | [picture](polish-walk-two/shots/09-test-page-for-teachers.jpg) |

### Questions

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 2 | A secure Test drawn from the question bank | "6x + 0 = 1x + 15", "y = 1x − 1", "y ≥ −1x + 4", "y ≥ −2x + 0", "−6x + 0 ≥ −6". The task card says −1x while the box beside it says −x. | Numbers dropped into a sentence and not tidied. The step tool then makes the student cancel "1x". | Yes, shared (not reopened) | every Algebra I student, often | embarrassing in a demo | templates such as "{{a}}x {{b\|signed}}" in `functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json` | [picture](polish-walk-two/shots/10-one-x-plus-zero.jpg) |
| 3 | Miss a select, tile or table question once | "2 of 3 tries left", "Submit — uses 1 of 2 tries left", "Not yet", "Not quite. You have 2 tries left." and "This is the same answer as your last try", all at once, before the student touches anything. | Five messages for one miss. The first two numbers seem to disagree. | Yes, shared (not reopened) | every student, often | noticeable |  | [picture](polish-walk-two/shots/36-tries-said-four-times.jpg) |
| 4 | A mapping question from the bank | "This DISCRETE linear function is defined only by the displayed ordered pairs…" | Shouting capitals, and a sentence nobody says. | Yes, shared (not reopened) | some students, often | minor | same file as no. 2 |  |

### Live Challenge, projector

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 5 | Finish a game with three players | "Final Podium" and no names: "3 players finished. Everyone sees their own final place on their device." The live standings and round results are empty panels too. With four players, one name shows. | The rule that protects students at the bottom hides everyone in a small game. | Yes, shared (not reopened) | every small demo or small group | embarrassing in a demo |  | [picture](polish-walk-two/shots/05-podium-empty-three-players.jpg) |
| 6 | Final podium, a champion whose name has a g, y or p | The bottom of "Logic Ranger" is sliced off. | The winner's name, on the big screen. | Yes, shared (not reopened) | every class that plays | embarrassing in a demo |  | [picture](polish-walk-two/shots/06-champion-name-cut.jpg) |
| 7 | Round results in Grand Prix scoring | "Round results · championship points" wraps, and its two lines overlap. | Broken lettering. | Yes, shared (not reopened) | every Grand Prix game | embarrassing in a demo |  | [picture](polish-walk-two/shots/16-heading-overlaps.jpg) |
| 8 | Tie for a place (student's results) | "T-1st" breaks over two lines and spills out of its gold medal. | The prize looks broken. | Yes, shared (not reopened) | tied students, often | embarrassing in a demo |  | [picture](polish-walk-two/shots/15-t-1st-medal.jpg) |
| 9 | Any round | Small tags "6.2A" and "3". | A standards code, and a number with no name. | Yes, shared (not reopened) | every class that plays | noticeable | `src/platform/liveChallenge/liveChallengeProjectorModel.js:47` | [picture](polish-walk-two/shots/26-projector-round-chips.jpg) |
| 10 | Two or more students tied for first | Tied champions stand at different heights, and others tied for first are listed below as "T-1" with no medal. | The podium says one won; the list says they all did. | Yes, shared (not reopened) | many classes, often | noticeable |  |  |
| 11 | Round results beside standings | "T-1st" on one board, "T-1" on the other; names centred on one and left on the other; tied students in a different order. | Two halves that do not match. | Yes, shared (not reopened) | every class that plays | noticeable |  |  |
| 12 | Grand Prix, every student on the same score | "1,200 pts" for all five, then +15, +12, +10, +9, +8. | Looks unfair; speed breaks the tie, and nothing says so. | Yes, shared (not reopened) | many classes, often | noticeable |  | [picture](polish-walk-two/shots/16-heading-overlaps.jpg) |
| 13 | Projector View, any stage | "Round closing threshold", "End Game" and advice to the teacher are on the class's screen. "Live Challenge" is said twice at the top. | The teacher's controls belong on the teacher's screen. | Yes, shared (not reopened) | every class that plays | noticeable |  | [picture](polish-walk-two/shots/26-projector-round-chips.jpg) |
| 14 | Projector on a large screen (1920 x 1080) | A small podium in a wide empty page; half-empty result panels. | Made for a laptop, not for a room. | Yes, shared (not reopened) | many classes | noticeable |  |  |
| 15 | Worked solution | "-6" with a short hyphen beside "−6" with a real minus sign, in one solution. | Uneven maths. | Yes, shared (not reopened) | every class that plays | minor |  |  |

### Live Challenge, student

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 16 | Any multiple-choice round | "Lock In Answer" is white on pale grey until an answer is picked, and again once it is locked. "6.2A" shows twice, and "Multiple choice · 4 choices" sits over four choices. | The main button is unreadable; the labels say what is plain to see. | Yes, shared (not reopened) | every player | noticeable |  | [picture](polish-walk-two/shots/27-lock-in-pale.jpg) |
| 17 | The 3-2-1 before a round, on a laptop | The big number and "Get ready…" fall out of the bottom of their box. | Looks like a drawing fault, before every round. | Yes, shared (not reopened) | every player on a laptop | noticeable |  | [picture](polish-walk-two/shots/32-countdown-out-of-box.jpg) |
| 18 | Lose the connection on a phone | The "Offline — reconnecting…" tag lies on top of "Back to Home". | Two things in one place, at a worrying moment. | Yes, shared (not reopened) | phone players, now and then | noticeable |  |  |
| 19 | Results after a player leaves | "4th of 4 this round" with "Overall 5th" beside it. | Two totals for one class. | Yes, shared (not reopened) | some players, often | minor |  |  |
| 20 | A second-chance round | The projector calls it "Second Chance · Final round 1" on one screen and "Second Chance round 1" on another. (Read in the code, not seen.) | Two names for one round. | Yes, shared (not reopened) | some players, often | minor | `src/components/liveChallenge/LiveChallengeArenaProjector.jsx:558` and `:864` |  |
| 21 | Graph games, a round nobody scored in | "No graphs completed this round", then "Overall: tied for 1st · 0 championship points". | First place for nothing. | Yes, shared (not reopened) | some players, now and then | minor |  |  |

**Sound.** On main, the teacher's computer plays everything, students' effects included. The waiting re-cut (`claude/lane-live-challenge-sound`) follows the owner's ruling: music, "new leader" once at a round's end and "challenge complete" on the teacher's computer; 3-2-1, GO and right or wrong on each student's own device, with a sound button there. Read, not listened to. Its own page says Graph the Line and Solver Race were not played with sound counted.

### Secure Test, student

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 22 | A Test question on a line of best fit | A table of bare browser boxes, each missing a side, and a grey "Calculate linear regression" button. | No styling at all. | Not opened | students on that question | embarrassing in a demo |  | [picture](polish-walk-two/shots/11-regression-raw-boxes.jpg) |
| 23 | Any tool question in a Test, 1366 x 768 | Next, Previous and "Review and submit" sit about 1,000 pixels down, after a blank gap. The floating tool bar cuts the graph and its instructions in half. | The way forward cannot be seen. | Yes, shared (not reopened) | every tested student | embarrassing in a demo |  | [picture](polish-walk-two/shots/22-test-next-out-of-view.jpg) |
| 24 | The last question | "Review answers →" and "Review and submit", which do the same thing. | A student must guess which is safe. | Yes, shared (not reopened) | every tested student | noticeable |  | [picture](polish-walk-two/shots/22-test-next-out-of-view.jpg) |
| 25 | A Test with no calculator | A red crossed-out Calculator button stays on every question. | The loudest thing on the bar is something you cannot use. | Yes, shared (not reopened) | every tested student | noticeable |  | [picture](polish-walk-two/shots/10-one-x-plus-zero.jpg) |
| 26 | A tool question in a Test | "Save answer" beside a page that promises "Your answers save automatically". | The student wonders which is true. | Yes, shared (not reopened) | every tested student | noticeable |  | [picture](polish-walk-two/shots/22-test-next-out-of-view.jpg) |
| 27 | Open the review page after leaving the window once | The yellow "Stay in the test window" notice covers the test's name and part of the clock's row. The header still says "Question 3 of 5". "Question 4 · not opened yet (questions 4–5)" is one row for two questions. | Things on top of each other in the last step before submitting. | Yes, shared (not reopened) | some tested students | noticeable |  |  |
| 28 | The Test's card, start and end | "Unit 3 Test Cycle", "SECURE EXAM QUESTION" and "Back to my assessment": three names for one test. "Retest raw 88% recorded at the 70% retest cap." "Practise" in the British spelling. | A student should read "Test", and "Your retest was 88%. The most it can count is 70%." | Yes, shared (not reopened) | every tested student | noticeable |  | [picture](polish-walk-two/shots/28-test-card.jpg) |
| 29 | The Test is paused by the teacher | The pause page says the same thing twice. | Untidy at a tense moment. | Yes, shared (not reopened) | some tested students | minor |  |  |
| 30 | Released results | "CCMR connection · 4 assessments ›" under every question, and on some "A worked solution isn't available for this question". | A student does not know what CCMR is, and the second line is an apology. | Yes, shared (not reopened) | every tested student | minor | `src/components/common/StandardBadge.jsx:241` |  |

### Secure Test, teacher

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 31 | Secure Exams, open a Test's results | "Secure preflight passed" and ten ticks: "No secure stage is authored as client-visible content", "Corrections: policy-driven". Then the timing rules, twice. The students start about 1,500 pixels down. | The teacher wants names and scores first. | Yes, shared (not reopened) | every teacher giving a test | embarrassing in a demo |  | [picture](polish-walk-two/shots/09-test-page-for-teachers.jpg) |
| 32 | Secure Exams, create a practice test | "Secure session created for Parker Adler: exam_mock_8f9e1ce7-feb9-4340…" | A program's code in a success message. | Yes, shared (not reopened) | some teachers, weekly | embarrassing in a demo | `src/components/assessment/TeacherSecureExamDashboard.jsx:73` | [picture](polish-walk-two/shots/17-raw-boxes-secure-exams.jpg) |
| 33 | Same page, "Question count", and Pause, +5 min, Submit in the monitor | Plain browser box and tiny grey browser buttons. Submit, which ends a student's test, is the same size as +5 min and right beside it. | Unstyled, and easy to press by mistake. | Yes | some teachers, weekly | embarrassing in a demo | same file | [picture](polish-walk-two/shots/17-raw-boxes-secure-exams.jpg) |
| 34 | Test results table | "Retest raw", "Retest capped", "Recorded"; the tick box and the Actions button on separate lines; four lines of small print under each Review score. | The one table a teacher grades from is hard to read across. | Yes, shared (not reopened) | every teacher giving a test | noticeable |  |  |

### Tools, one by one

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 35 | Function Operations | "Enter an expressio" cut off in all four boxes. | Clipped in the first thing you look at. | Yes, shared (not reopened) | Algebra II students | noticeable |  | [picture](polish-walk-two/shots/24-function-operations.jpg) |
| 36 | Complex Plane | "Multiply by i^1", "3 + 1i", and axes named x and y, not real and imaginary. | Typed code, not maths; the wrong axis names for the topic. | Yes, shared (not reopened) | Algebra II students | embarrassing in a demo |  | [picture](polish-walk-two/shots/23-complex-plane.jpg) |
| 37 | Constraint-Based Function Builder | Opens on a "quadratic" with a = 0: a flat line, "f(x) = 0(x)²". | The first picture is not a quadratic. | Yes, shared (not reopened) | some students, often | noticeable |  | [picture](polish-walk-two/shots/38-constraint-builder.jpg) |
| 38 | Sign and Solution Analyzer | "-2 · expression = 0" without showing the expression; "tap or press Enter to select" in every tile. | The student is not told what is being solved. | Yes, shared (not reopened) | Algebra II students | noticeable |  | [picture](polish-walk-two/shots/34-sign-analyzer.jpg) |
| 39 | Data Modeling Lab | About 1,800 pixels long, with "RMSE", "MAE" and "Residual evidence", and half-empty cards. | College words and a very long page for one question. | Yes, shared (not reopened) | Algebra I and II students | noticeable |  | [picture](polish-walk-two/shots/35-data-modeling.jpg) |
| 40 | Function Investigation, plotting | "Plot the point where x = 2: x = 2". The help says "Clear Sketch lets you move a point again", but the button is called "Start over". | A label that says itself twice, and help for a button that is not there. | Yes, shared (not reopened) | students, often | noticeable | `src/InteractiveGraphWorkspace.jsx:1238` | [picture](polish-walk-two/shots/22-test-next-out-of-view.jpg) |
| 41 | Regression calculator in classwork | "Assessment Mode" on ordinary classwork; its own dark blue header; Submit wraps to two lines. | Belongs to a different product. | Yes, shared (not reopened) | some students, often | noticeable |  |  |
| 42 | Mapping diagram | The top circles spill over the rim of the oval. | Drawing out of true. | Yes, shared (not reopened) | some students, often | minor |  |  |
| 43 | Move from tool to tool | Submit is centred, left, full width, grey or pale blue; in several tools cards touch with no gap. | 27 tools, many hands. | Yes, shared (not reopened) | every student, often | noticeable |  | [picture](polish-walk-two/shots/24-function-operations.jpg) |
| 44 | Radical Workshop and Matrix Lab on a phone | Square roots and product boxes break over two lines. | The maths falls apart. | Yes, shared (not reopened) | phone students | noticeable |  |  |

### STAAR screen, tool by tool

References, calculator chooser, notepad, line reader and zoom all opened and looked sound.

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 45 | System Settings, Yellow on Blue or White on Black | Dark blue "Hide task", "Open Work View", "See why it works" and "More" on dark blue or black. Pale words on a white strip and in white pills. The top bar does not change colour. | An aid for low vision that hides the buttons. | Yes, shared (not reopened) | students with a contrast support | embarrassing in a demo | `src/components/staar/StaarShell.css` | [picture](polish-walk-two/shots/04-staar-colours-unreadable.jpg) |
| 46 | Graph/Draw | Opens "Student Scratchpad", with the question flattened into "Responses: An equation for the cost of Pass A=, An equation for the cost of Pass B=". | The button promises a graph; the words are broken code. | Yes, shared (not reopened) | students, now and then | noticeable |  |  |

### Teacher, usual view

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 47 | TEKS & Mastery beside Analytics, same class | One says every student "Meets"; the other says "Not enough evidence" and "Establishing baseline" for all 30. (Made-up data; the two pages may count different work.) | Two pages, two answers. | Yes, shared (not reopened) | some teachers, weekly | embarrassing in a demo |  |  |
| 48 | TEKS & Mastery, Item Analysis | "gradeLevel · B3", "guidedPractice", "freeResponse", and "0%" first attempt where nobody answered. | Internal names, and a zero that reads as failure. | Yes, shared (not reopened) | some teachers, weekly | embarrassing in a demo |  | [picture](polish-walk-two/shots/20-teks-code-words.jpg) |
| 49 | Path Simulator, Question bench, a class with seven lessons | "No classroom assignment exists yet." "Its job is to QA a particular authored assignment question." | Untrue on the page, and "QA" is not a teacher's word. | Yes, shared (not reopened) | some teachers, now and then | noticeable | `src/components/teacher/PathSimulator.jsx:893` | [picture](polish-walk-two/shots/33-question-bench.jpg) |
| 50 | Review before assigning, Classes | "Select all", "Clear" and "Back to Creator" are grey browser buttons beside a blue one. "Assignments are targeted by MathMaster class ID." | Unfinished at the last step of the main job. | Yes, shared (not reopened) | every teacher, weekly | embarrassing in a demo |  | [picture](polish-walk-two/shots/18-pre-flight-grey-buttons.jpg) |
| 51 | Review before assigning, Delivery | "Classwork planned time: 0:00 / 20:00" in a green box: "No Classwork question times are authored yet." | Green for something missing. | Yes, shared (not reopened) | every teacher, weekly | noticeable |  |  |
| 52 | Students, open a student, Account | "Student PIN and Google-link support is available from Student Access." Nothing to press. | An empty tab. | Not reached: the new view opens a side panel first | some teachers, weekly | noticeable |  | [picture](polish-walk-two/shots/21-student-account-tab.jpg) |
| 53 | Same page, above the tabs | "Class membership is managed in Administration" is drawn as a button. | A notice dressed as a control. | Not reached: the new view opens a side panel first | some teachers, weekly | noticeable |  | [picture](polish-walk-two/shots/21-student-account-tab.jpg) |
| 54 | Same page, Learning Profile | "This supports what you are learning right now", written to the student on the teacher's page. "Difficulty and depth: core expectation at stable band." "0 revisions · immutable." | Wrong reader, and words only their author knows. | Partly: the side panel has the same kind of words | some teachers, weekly | noticeable | `src/components/teacher/StudentLearningProfileView.jsx` |  |
| 55 | Case review, What needs attention? | "Lowest DOLs" lists two scores of 100%. | Full marks under a heading about trouble. | Yes, shared (not reopened) | some teachers, now and then | noticeable | `src/components/teacher/caseReview/CaseAttentionTab.jsx:73` | [picture](polish-walk-two/shots/30-lowest-dols-100.jpg) |
| 56 | Case review, Grades, on a laptop | The last column is cut: "Exporte", "Not exportec". | A clipped table inside a window with room to spare. | Yes, shared (not reopened) | some teachers, now and then | noticeable |  |  |

### Printed pages

The assignment worksheet, teacher copy and answer key are tidy: a header, page numbers and the student's name.

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 57 | Case review, Print | Lines end "(PR #401)": "Service log (PR #401)", "Support evidence (PR #401)". | A programmer's change number on a formal paper. | Yes, shared (not reopened) | some teachers, now and then | embarrassing in a demo | `src/platform/caseReview/narrativeFacts.js:132-255`, `studentCaseReview.js:458` | [picture](polish-walk-two/shots/07-pr-number-on-case-print.jpg) |
| 58 | Print Home, Grades or Action Center from the browser | "Skip to main content" is printed over the page near the foot of every sheet. | A hidden link for keyboard users turns up on paper. | Yes | some teachers, weekly | embarrassing in a demo | `src/index.css:505` has no print rule | [picture](polish-walk-two/shots/08-skip-link-on-paper.jpg) |
| 59 | Print Grades for 30 students | Seven pages, about six students on each: one sentence is squeezed into a tall thin column. Empty "Details" buttons print too, and rows split across pages. | A class list should fit on one or two sheets. | Yes, shared (not reopened) | some teachers, weekly | noticeable | `src/App.css`, the print rules | [picture](polish-walk-two/shots/08-skip-link-on-paper.jpg) |
| 60 | Print / Answer Key, any version | "Practice" alone at the foot of page 1, its questions on page 2. "Due: 12/16/2026, 11:59:00 PM", with seconds. | A heading cut off from its work. | Yes, shared (not reopened) | some teachers, weekly | noticeable | `src/platform/resources/assignmentWorksheetPdf.js` | [picture](polish-walk-two/shots/19-worksheet-lone-heading.jpg) |

### Teacher pages on a phone

No page scrolled sideways as a whole. Discipline Tracker is good and could be the model.

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 61 | Action Center | The reason is cut at "Prepare gra" and the button is off the right edge. About 15 rows look the same. | Cannot be used, and nothing says it scrolls. | No: replaced by To review | teachers on a phone | embarrassing in a demo |  | [picture](polish-walk-two/shots/13-phone-action-center.jpg) |
| 62 | Grades | "1 of 6 answered, 100% correct on those…" runs ten lines tall in a column 75 pixels wide. | One student fills half the screen. | Yes | teachers on a phone | embarrassing in a demo |  | [picture](polish-walk-two/shots/14-phone-grades-column.jpg) |
| 63 | Students, Weekly Path, Analytics, Secure Exams | Tables cut at the edge: "Establis", "Cla", "No sec". No shadow, arrow or hint. | Looks broken, not scrollable. | Yes | teachers on a phone | noticeable |  |  |
| 64 | Assignments | Each lesson has a lone tick box on one line and a lone ⋮ on another, so one lesson fills half the screen. | Controls stranded on their own rows. | Yes, shared (not reopened) | teachers on a phone | noticeable |  | [picture](polish-walk-two/shots/31-phone-assignments.jpg) |
| 65 | Math Tools Lab | The heading "Math Tools Preview Bench" overlaps itself. | Broken lettering. | Yes | rare | noticeable |  |  |

### Dark mode

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 66 | Student, any question with an answer box | "Type your answer" and "(x, y)" in full white, the colour of a typed answer. | An empty box looks filled in. (In light mode the sample is grey.) | Yes | every student in dark mode, daily | embarrassing in a demo |  | [picture](polish-walk-two/shots/12-dark-sample-looks-typed.jpg) |
| 67 | Function Investigation | The graph is a bright white slab in a dark page. | The other graph tools turn dark; this one was missed. | Yes, shared (not reopened) | students in dark mode, often | embarrassing in a demo |  | [picture](polish-walk-two/shots/25-white-graph-in-dark.jpg) |
| 68 | Teacher pages | Two blues for the main button: pale with dark words ("Export", "Create session") and bright with white words ("Details", "Save contact"). | Two designs on one screen. | Yes | teachers in dark mode, daily | noticeable |  | [picture](polish-walk-two/shots/29-dark-two-blues.jpg) |
| 69 | Move from Home to Rewards or My Math Path (student) | The page turns from grey to near-black. | The colour of the room changes at every door. | Yes | students in dark mode, daily | minor |  |  |
| 70 | TEKS & Mastery, Secure Exams | Grey browser buttons on a dark page look switched off. | A live button that seems dead. | Yes | teachers in dark mode, weekly | noticeable |  |  |

### Late Pass and rewards

Using a Late Pass is clear from start to finish: what opens, until when, and that the grade can only go up.

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 71 | Use one of two passes | The page says 1 available; the notice in the corner still says "You have 2 new Late Passes." On a phone it covers the top of the page while the student chooses. | An old message that is now wrong. | Yes, shared (not reopened) | students, now and then | noticeable |  | [picture](polish-walk-two/shots/37-late-pass-notice.jpg) |

### Administration, other tabs

The first walk has these five tabs (its 167 to 172). One thing to add:

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 72 | Path content coverage | "Keyboard operable 11 of 11" beside "Support gaps 48" and rows of red "Needs work" for read aloud and large text. | A buyer reads this as a list of accessibility failures. | Yes, shared (not reopened) | administrators, rarely | embarrassing in a demo |  |  |

### Added in the second list

| No. | Screen, and how to reach it | What a person sees | Why it reads as unfinished | In the new view too? | Who meets it | How bad | Where, if known | Picture |
|---|---|---|---|---|---|---|---|---|
| 78 | Review before assigning, Delivery, Adaptive preview (a real unit test file) | "Factor completely: $54x^{4} - 16x$." The maths is printed as code, in the preview's list of questions. | The teacher's last look before assigning shows broken maths. | Yes, shared (not reopened) | every teacher whose questions hold exponents, weekly | embarrassing in a demo | `src/platform/assignments/adaptivePreview.js:135` passes the raw words | [picture](polish-walk-two/shots/40-review-raw-math.jpg) |
| 79 | Same place, any section set to "Different versions, same difficulty" | Just under that choice: "Every student would receive identical questions. Nothing in this assignment adapts", and SAME FOR ALL on each question. | The two lines contradict each other. The preview compares only difficulty and depth, so it calls the questions identical even when the numbers change. | Yes, shared (not reopened) | every teacher, weekly | embarrassing in a demo | `src/platform/assignments/adaptivePreview.js:146` and `:164` | [picture](polish-walk-two/shots/41-review-identical-questions.jpg) |
| 80 | Review before assigning, Check (quiz and unit test) | "3 questions — 1, 2, 3 have no solutionReview.commonError", "add them to the question as translations.es", "1 attempt · teacherRelease", and "review" in small letters as a heading. | Names from inside the program, in advice meant for a teacher. | Yes, shared (not reopened) | every teacher, weekly | noticeable |  |  |
| 81 | Review before assigning, a quiz | "This assignment has no Warm-Up section, so no class-start Warm-Up window will be created", the same for the DOL, and a "Separate Practice due date" box for a quiz with no practice. | Settings for things that are not there make the page long. | Yes, shared (not reopened) | every teacher, weekly | noticeable |  |  |
| 82 | Inequality Graphing Rush and Systems of Equations Rush, every question | Three or four lines of instructions above every question. In the inequality game, "Tap the number line, or use the arrow keys and Enter" is said twice on one screen. | In a race nobody reads four lines, and phone players are told about arrow keys. | Yes, shared (not reopened) | every player | noticeable |  | [picture](polish-walk-two/shots/42-inequality-rush.jpg) |
| 83 | Print a student's Grades or Assignments, or Analytics, TEKS, Weekly Path, Discipline and Parent Contacts | The "Skip to main content" button from no. 58 is on these too, over the student's own grade. The main "Continue" button prints as pale words with no button. Assignments and Parent Contacts end with an empty page. | A parent may be handed this page. | Yes | some families and teachers, now and then | noticeable | see no. 58 | [picture](polish-walk-two/shots/44-student-grades-print.jpg) |
| 85 | New teacher view, choose Algebra I Period 1 at the top, then look at Home | The box at the top says "Algebra I — Period 1". The page shows Algebra II Period 3, its lesson and its students. Tests likewise offers a Period 5 student first. | The class at the top is not the class on the page. A teacher could close the wrong class's Warm-Up. (Home may mean to follow the bell; if so it should say it.) | New view only | every teacher in the new view, daily | embarrassing in a demo |  | [picture](polish-walk-two/shots/45-home-shows-another-class.jpg) |
| 86 | New views, print any page | On top of no. 58: the teacher's phone menu (Home, Class, Grading, TEAMS, More) is printed across the foot of every sheet. A student's Grades prints the side menu, two name bars and the old row of buttons. | Menus on paper, over a roster or a report for a parent. | New view only | some teachers and families, weekly | embarrassing in a demo |  | [picture](polish-walk-two/shots/46-new-views-on-paper.jpg) |

## Looks wrong, may be deliberate (please say)

| No. | What | Why ask |
|---|---|---|
| 73 | Live standings on the projector move while the round is still open. | The room can see who already has it right, but the race may be the point. |
| 74 | A student who came fifth of five is told "You placed 5th of 5", +0. | Private to that student. Still a hard sentence for a 12-year-old. |
| 75 | "Notes" and "Scratchpad" are offered inside a secure Test. | They may be allowed; nothing tells the teacher. |
| 76 | A red Start Test button and "Secure · monitored" in red on the test card. | Red may be meant to slow a student down. It also reads as an error. |
| 77 | Hiding everyone below the top three on the projector. | A kind rule, but see no. 5 for small games. |

## Walked and found sound

- **Keyboard only, on a laptop.** Home to a question took nine presses of Tab and one of Enter. Every stop had a clear blue ring.
- **Missing a round.** A student who dropped out is told "Round 2 closed while you were away, so no answer was recorded for it."
- **A test question that fails to load** says so plainly, offers "Try again" and keeps the other answers.
- **A lost connection in a Test** says "your answer is kept on this device and will save when you reconnect."

## What the test runs showed

Passed: projector privacy (144 checks), teaching (68), results after a test, rewards, line graph game, tools inside a Test, the Test Cycle from start to finish (81), STAAR mode. These did not finish clean, and none of it is counted above as a product fault:

- **Secure Test navigation** and **Test Cycle teacher workflow** (66 checks passed first) each stopped on a browser window-size error, so the later screens of both were not reached.
- **Live Challenge shell** gave 8 findings in a sealed network, where the browser believes it is offline. Run again on the normal network, it passed with no findings.
- **Graph Feature Rush** gave one finding: on a 360-wide phone, no inequality with a two-line prompt came up, so that check had nothing to measure.
- **Answer formats** was cut off by my own time limit; the pictures it took first were used.
