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
| `src/app/student/assignmentWorkspaceView.jsx` | shared | two imports; one folded branch in `placeQuestionStage` |
| `src/components/student/MobileViewportContainer.jsx` | shared | one folded expression round the upright phone's tools |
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
| Scratchpad, calculator, references, More | Moved: beside the work, or the Tools sheet | yes | `classwork/1` |
| Notepad, line reader | Held, on the STAAR screen | yes, laptop | `practice/1` |
| Read aloud, vocabulary, translation | Held | yes | `a-eb/classwork/1` with `studentId=910960&eb=1` |
| Large text, high contrast | Held | yes | `studentId=910005` |
| Calculator accommodation in grades 6 and 7 | Held | yes | the check sets it |
| Warm-Up time and its close | Held | yes | `warmup/1` with `p3StartMin=2` |
| Exit ticket time and its close | Held | yes | `dol/1` with `p3StartMin=60&p3EndMin=9`; `p3Over=1` |
| Recovery doors | Held (the closed section's tab) | the door shows; the second try itself is its own screen | `recovery=doors`, `studentId=910982`, `a-section-doors/practice/1` |
| Draft and save status, offline | Held; a warning that work is not saved stays at the bottom of a laptop's window (today it can be below it) | a refused save, yes; offline, no | the check sets it |
| Due dates, Google Classroom's grade, daily classwork | Moved: in the strip's More panel | yes, but not Classroom's grade | More |
| Late, closed, reopened and Live Challenge notices | Moved: the strip's button names the most urgent | the Warm-Up's, yes; the others, no | |
| Raise a hand, ask my teacher | Held (More) | no | |
| Start | Elsewhere: Home and Assignments | | |
| Pre-Flight | Elsewhere: a teacher's screen; no student screen has it | | |
| Review My Work | Elsewhere: the assignment's results | | |
| My goal | Elsewhere: My Math Path (`claude/lane-goal-setting-build`) | | |
| Step help, "Tips" | Not found by either name in `main`'s student screens. To place when it lands | | |
| Moving mini explanations, fill-in guided notes | To place with `claude/lane-design-moving-explanations` | | |

## Questions for the owner, each with a recommendation

1. Notepad and line reader on ordinary questions? They are on the STAAR screen only, today and here. **Keep that.**
2. Mock-up p05 hides the task in full screen on a phone. For a typed question the task is the question, so it is kept,
   with Minimize. **Keep it.**
3. The frame lane also plans a full-screen button, in the top bar. This one is in the strip and in Tools.
   **Keep this one only**: the top bar scrolls away.
4. Mock-up 05 hides the name bar in full screen; the lead's ruling A keeps it in view everywhere else.
   **Follow the mock-up.**

## Seen, and not this slice's

- With large text, "Assignments" is slightly wider than its place in the rail (the frame lane's stylesheet).
- On two formats focus starts on Hint, and after "Next step" it falls to the page. Today's view does the same.
