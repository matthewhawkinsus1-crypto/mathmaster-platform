# Lane: the new student view's question frame (slice 5)

Branch `claude/lane-student-view-question-frame`, from `main` `c874fbe1d87f`. The switch,
`NEW_STUDENT_VIEW`, is false. To open it: `student-view-question-frame-try-it.md`, beside this file.

## What a student sees, with the switch on

- **Laptop** (1200px wide or more): the task on the left, the work in the middle, Submit and the tools on the right.
  Task and tools stay in place while the work scrolls. The strip above has the sections, the question numbers,
  Previous, Next and Full screen.
- **Phone, upright**: the task, the work, and one bar at the bottom: Tools, previous, next, Submit. Tools opens a
  sheet with every tool the question offers.
- **In between, and a phone on its side**: today's order, the task above the work.
- **One way out** in view at all times: the top bar's, or the strip's once the top bar has scrolled away.
- **A STAAR section** keeps today's STAAR screen, with its notepad and line reader.

The question's own stage, tools and Submit are drawn as they are. The frame passes no answer, check, hint or grade,
and offers no tool of its own, so the calculator rules decide as they do today.

## Lines in shared files

| File | Whose | What |
| --- | --- | --- |
| `src/app/student/assignmentWorkspaceView.jsx` | shared | two imports; one folded branch in the question's stage, before the teacher's answers |
| `src/components/CalculatorPanel.jsx` | shared | two folded lines: where the student left it |
| `src/components/assessment/GraphingCalculatorPanel.jsx` | shared | four folded expressions: the place and size the frame gives |
| `src/components/student/MobileViewportContainer.jsx` | shared | one folded statement before the return, for the upright phone's tools |
| `src/app/student/next/StudentFrameChrome.js` | the frame lane | one import, one hook, the Up place |
| `src/app/student/next/studentFrameSlot.js` | the frame lane | `export` on `StudentFrameBoundary` |
| `tests/browser/teacherWorkflow/fakeFirestore.js`, `fixture.js` | harness | `questions=formats` |
| `.github/workflows/student-runtime-browser-gates.yml`, `scripts/lib/ciAreas.mjs` | CI | the keyboard check's step and paths |

`src/QuestionEngine.jsx` is not touched.

## Every element a lesson carries

**Held**: drawn in the frame as today. **Moved**: this frame gives it another place. **Elsewhere**: not on a question's
screen, today or here. "Checked" means `tests/browser/newStudentViewQuestion.mjs` opens it, on a laptop and a phone
unless a row says otherwise. To see one, add what the last column says to the try-it page's address.

| Element | In the frame | Checked | To see it |
| --- | --- | --- | --- |
| Sections, question numbers, Previous and Next | Held (the strip; on a phone, the dock and Show progress) | yes | any question |
| The nine ways to answer, tries, Submit | Held; Submit moved to the tools column | yes, keyboard; the answers on a laptop | `classwork/1` to `9` |
| Feedback after a miss, the worked solution | Held | yes | a wrong answer on `classwork/2` |
| Hint | Held | yes | any question |
| Worked example ("A similar problem, worked out") | Held, over the frame | yes | `classwork/1` in the preview; the harness closes it by itself |
| Notes | Held | yes | `classwork/3` |
| Scratchpad, calculator, references, More | Moved: beside the work, or the Tools sheet. On a laptop the calculator opens beside the work, over nothing, and stays where a student drags it until the page is loaded again | yes | `classwork/1` |
| Notepad, line reader | Held, on the STAAR screen | yes, laptop | `practice/1` |
| Read aloud, vocabulary, translation | Held | yes | `a-eb/classwork/1` with `studentId=910960&eb=1` |
| Large text, high contrast | Held | yes | `studentId=910005` |
| Calculator accommodation in grades 6 and 7 | Held | yes | the check sets it |
| Warm-Up time and its close | Held | yes | `warmup/1` with `p3StartMin=2` |
| Exit ticket time and its close | Held | yes | `dol/1` with `p3StartMin=60&p3EndMin=9`; `p3Over=1` |
| Recovery doors | Held (the closed section's tab) | the door shows; the second try itself is its own screen | `recovery=doors`, `studentId=910982`, `a-section-doors/practice/1` |
| Draft and save status, offline | Held; a warning that work is not saved stays at the bottom of a laptop's window (today it can be below it) | a refused save, yes; offline, no | the check sets it |
| Due dates, Google Classroom's grade, daily classwork | Moved: in the strip's More panel; the due time also in the strip itself (05-F) | yes; Classroom's grade by a platform test only | More |
| Late, closed, reopened and Live Challenge notices | Moved: the strip's button names the most urgent | the Warm-Up's, yes; the others, no | |
| Drawn work as an answer | Not this lane's: a new way to answer, with its own storage and marking. The frame would hold it as it holds the nine | | |
| Raise a hand, ask my teacher | Held (More) | no | |
| Start, before the first question | Elsewhere: the button on Home and Assignments; `main` has no Start step on a question's screen | | |
| **What Pre-Flight settings change for the student** | | | |
| – Calculator: none, basic, basic with square root, scientific, graphing | Held: the tool says it is not available, or opens the one set | yes, all five | `classwork/2` none, `classwork/1` graphing |
| – Tips on or off | Held (off by default in Practice, as today) | yes, both | `classwork/3` on |
| – Tries allowed | Held, on Submit. Not a choice in Pre-Flight: the app sets them by section and kind of question, and Pre-Flight shows them | yes: three and an only try | `classwork/1`, `classwork/2` |
| – Warm-Up and exit ticket times | Held: the two rows above | yes | |
| – A section opened or closed by the teacher | Held (the section's tab) | yes: by time and by the teacher | |
| – Question versions, Practice Passes | Nothing in the frame changes | no | |
| Review My Work | Elsewhere: the assignment's results | | |
| My goal | Elsewhere: My Math Path (`claude/lane-goal-setting-build`) | | |
| Tips (the lesson files' `guidedNotes`; "Guided Notes" before #894) | Held, in the Notes pop-up | yes | `classwork/3`, Notes |
| Moving mini explanations, first-time Classwork notes | Held: the example over everything, the notes in the question's place, later behind Notes | by that lane, on `28c95fdb3`: `movingNotesInNewView.mjs` on `claude/lane-design-moving-explanations` | |

## Questions for the owner, each with a recommendation

1. Notepad and line reader on ordinary questions? They are on the STAAR screen only, today and here. **Keep that.**
2. Mock-up p05 hides the task in full screen on a phone. For a typed question the task is the question, so it is kept,
   with Minimize. **Keep it.**
3. The frame lane also plans a full-screen button, in the top bar. This one is in the strip and in Tools.
   **Keep this one only**: the top bar scrolls away.
4. Mock-up 05 hides the name bar in full screen; the lead's ruling A keeps it in view everywhere else.
   **Follow the mock-up.**
5. On a laptop an opened calculator has the left column, and the task goes above the work while it is there. It covers
   neither the work nor the tools (the lead's ruling, 2026-12-22). The mock-ups do not show an opened calculator, and
   this is not today's place, so it is a **departure for you to see**. A phone keeps today's.
   ![The graphing and the keypad calculator, open at 1366 by 768](student-view-question-frame-calculator.jpg)
6. **A laptop at 200% or 250% zoom** (683 by 384, 546 by 307). It gets the sideways-phone layout, as today, and the new
   view's own bars are on top of that: at 250% the work shows for about 90 of 307 pixels. The mock-ups have no such
   screen. **The lead's ruling, 2026-12-22:** while a question is open and the window is under 500 pixels
   high, the places and the top bar are hidden, as on an upright phone, and the strip's Back is the way out. Built as 05-E.
   The strip there drops the words "Classwork, Question 1 of 9": the list beside it says "Classwork Q1", so only "of 9" is
   lost, and More keeps its word. A **departure for you to see**: at 200% on the left, at 250% on the right.
   ![A question at 200% and at 250% zoom](student-view-question-frame-zoom.jpg)
7. **Where the keyboard starts after the worked example closes**, on work that takes no typing (Graph a line, Step by
   step). It goes to Hint, by a written rule in `yourTurnFocus.js`, in both views. *Recommendation:* the heading of the
   work instead. That file is shared, and the change would be seen today, so it is not this lane's to make.
8. **The due time on an open question** is in the strip, at every size, wherever one is set; once it has passed,
   the last day for late work (the lead's ruling, 2026-12-22, from Q191: due times are always kept). The mock-ups' strip
   has none, so it is a **departure for you to see**. Built as 05-F.
   ![The due time on a laptop and a phone](student-view-question-frame-due.jpg)

## Known gaps, until 05-D

With the frame lane's shared full screen (their 1c and 1d) in and 05-D not yet, closing a question forgets a student's
full-screen choice: the frame ends full screen itself, and their helper reads that as the student ending it. 05-D uses
their one helper and lands with them (the lead's order, 2026-12-22).

The second: with 05-C in, if the top bar loads after the question, both it and the strip show a way out. The frame
looked for the bar once. 05-D has a style rule instead, which does not depend on the order.

The third, until 05-D: a phone has no Log Out while a question is open. 05-D puts it in the strip's More, on a phone, in a
short window and in full screen.

With References **and** a calculator open on a laptop, the work is narrow again and Open Work View may cover its title.

Before the switch goes on: the accessibility lane's A11Y-M, or a laptop with larger text cuts the strip's More to "Mo…"; and
Chrome 137 or newer, or Tab reaches the tools before the work.

If the polish lane's PLANES-FIT is on main by then: it sizes the three-planes picture from today's bars and task card (the window
less 485px, and less 230px in Work View). This frame's bars are different, so the picture has to be looked at here and the
two numbers set again if it is too small or cut. Not tried.

Owed before the switch goes on, once #954 and these patches are both on main (found by the places lane; read in the code, not run):
#954 stops today's page saying "You may keep working." in a section that has closed. This frame is handed the save line without
that change, so in full screen its strip can still say it. The fix is one line in `assignmentWorkspaceView.jsx`: `saveText` gets
`currentSectionClosed ? saveLineWhenClosed(studentSaveLine) : studentSaveLine`, with a browser check in a closed section. The
audited patches are not changed for it.

## Kept true for the moving explanations lane

The worked example stays above the dock and the Tools sheet; the question's place may hold something that is not a
question; Notes stays among the tools when a question has notes. Both lanes add a lesson to the same list in
`fakeFirestore.js` and `fixture.js`: where they conflict, keep both.

## Polish notes

- With the switch on, the slot (under 1 KB as downloaded, by the places lane's measure) is in the first load, though only an open
  question needs it. Off, nothing is there. To settle before the switch is turned on.
- On a laptop there are two Full screen buttons, the top bar's and the strip's, for one thing (audit eleven).
- At 250% zoom the strip's More panel runs 32px below the window; it scrolls (audit eleven).

- Today's view, in a short window (a laptop at 200% zoom): "Continue to your results" is cut in the 153px column (72px
  past its button). 05-I mends the new view only; `QuestionEngine.jsx` gives the button `nowrap`.

Raised only, not fixed. Seen in the made-up demo school on `main` `c874fbe1d` with this frame. "Today" is the view
students have now.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
| --- | --- | --- | --- |
| A typed question on a 1366 by 768 laptop, today, when the device cannot store work | "Not saved · this device could not store your last change" is below the window | A warning about lost work is out of sight | Students, today |
| A question with two typed parts, same fault, first part typed | No "Not saved" line within 12 seconds, today or in the new view; a one-part question shows it | The same fault is told on one question and not on another | Students, both views |
| Any question on a phone while the Warm-Up is open | The "Warm-Up is active" notice covers the strip: the way back and "Challenge lobby open", until it is closed. Measured at 360 by 740: the same place in both views | It hides the button it is talking about | Students, both views |
| Opening an open exit ticket on a phone | The "Exit ticket (DOL) is open" notice covers the timer and the way back | It hides the time left just as the clock matters | Students, both views |
| Graph a line, and Step by step, on opening | The keyboard focus starts on Hint, not on the work | A keyboard student starts on help | Students, both views |
| A question in steps, after Next step | The keyboard focus is nowhere | Tab starts again from the top of the page | Keyboard students, both views |
| Any question on a laptop, new view | Two "More" buttons: the strip's (dates, grades) and the tools' (start over, raise a hand) | One word for two things | Students, new view |
| The section tabs and notices | "Exit ticket (DOL)" and "Exit ticket" for one thing | "DOL" is a teacher's word | Students |
| More, on any weighted question | "This question counts 1.5 times a standard-weight question in this section's grade and in the assignment grade." | Written for a gradebook, not a student | Students |
| Select two, drop-down, tiles and table questions | The Submit is inside the question, and the tools column or the phone's bar has none; on others it is there | Submit moves from question to question | Students, both views |
| Select two | A badge says "Multiselect" beside "Select the answers" | A software word, and a second title | Students |
| Notes, on a question with tips | A purple heading and a purple "I wrote it down", over a page whose buttons are blue; "Previous note" looks the same when it cannot be pressed | Two colours for the main button; a dead control that looks live | Students, both views |
| The keypad under an answer box | A key named "move out" | It does not say what it moves, or out of what | Students |
| The rail with large text on, new view | "Assignments" is wider than its button | The word touches the edges | Students with large text, new view |
| First-time Classwork notes in the new view (reported by the moving explanations lane) | The strip says "Question 1 of 2" with no question on the screen | It names something that is not there | Students, when both switches are on |
