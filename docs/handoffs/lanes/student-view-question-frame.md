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

## Not the same as today, on a laptop and in full screen

The assignment's header and banners are not drawn; what they say is in the strip's status chip, as on a phone. Three
things are not in it yet: the "Daily classwork" line, the grade shown in Google Classroom, and the due-date lines.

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
