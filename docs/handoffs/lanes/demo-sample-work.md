# Lane: demo-sample-work (status)

Branch `claude/lane-demo-sample-work`, from `main` `3c11bfcef`. Newest first. Documents and pictures only so far.

## 22 December 2026: the design page is ready; no seed data written

**Design:** `docs/plans/2026-12-22-demo-sample-work-design.md`, with 26 pictures beside it.

**Found**
- Grades, Class grid, the Mastery matrix and Item Analysis hold real graded work. About half the other teacher screens are empty.
- Untrue, or showing our own machinery: Tests (prints the test harness's error), Failure notices (three names not in the school, and a TEAMS reading for a class that is not linked), Goals (the same invented class for every class), Attendance in the break, and "(synthetic)" on a support plan.
- Students, Readiness, Learning Profile and Demand & Complexity cannot be filled by any seed: decision 69 (B), a product fault still with the owner.
- `claude/lane-demo-district-sample-work` does not exist on the remote.

**Trial, in scratch only:** the server's own mastery, goal, goal report, practice test and Path session functions run unmodified over the made-up school. Not tried: submitting a Path answer, finishing a test, a Test Cycle, a goal over four weeks.

**What ran**

| Run | On | Result |
| --- | --- | --- |
| The three demo test files (`demoSchoolSeed`, `demoSchoolFixture`, `demoSchoolStates`) | preview `11e828a6e` | 20 of 20 |
| `npm run test:demo-district-seed:emulator` (holds the PIN, passcode and hash search) | integrator's branch `bed2fbb92`, with `main`'s functions packages | 7 of 7, 50 s |
| The walk: both teacher views, 1366 by 768, mouse and keyboard, a fresh school | preview `11e828a6e`, built | Done |

**Not run:** the full platform suite, lint and builds of this branch (it changes documents only), and `demoSchoolJourneys.mjs`.

**Waiting for**
1. The integrator's word, by file, on the list in the design's section 4. `scripts/demo-school.mjs` and `scripts/lib/demoSchoolPreviewPage.mjs` are the ones in his area.
2. The lanes lead's word on the base: the demo's files are not on `main`, so the patch would be cut on the preview branch.
3. The owner's answers.

## Verdicts and rulings received

- **22 December 2026, 21:46 UTC, the lanes lead (the owner's standing instruction to every lane):** "While you work, note anything that lacks commercial polish, in looks or in function, on any screen you pass. Do not stop to fix it. Write it on your lane page under the heading `## Polish notes`, one row each." One table shape; newest rows at the top; push the page with each new row; keep the heading even when empty; fix a row only if it is in this lane's own files; a security weakness goes to the lanes lead by message only, never in anything pushed.

## Questions for the owner

In the design, section 6. In short, each with the recommendation:
1. Let graded lessons count on Students, Readiness, Learning Profile and Demand & Complexity (decision 69 (B))? Yes, behind a switch, on in the demo first.
2. Open the demo on an ordinary school day even in a break? Yes.
3. Show the demo's own students on the Goals page? Yes.
4. Keep one named student with a support plan? Yes, with no condition named.
5. Conduct: empty, or two tardies? Two tardies.
6. Remove the empty Algebra II Lab class from the preview? Yes.

## Polish notes

Raised only. Rows marked "in this lane's plan" are in the design and wait for clearance. All seen at 1366 by 768.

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
