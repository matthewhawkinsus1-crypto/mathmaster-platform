# Lane: demo-sample-work (status)

Branch `claude/lane-demo-sample-work`, from `main` `3c11bfcef`. Newest first. Documents and pictures only so far.

## 23 December 2026: the evidence lane's three additions are in slice 2

From `docs/handoffs/lanes/demo-evidence-screens.md` on `claude/lane-demo-evidence-screens` at `0c257c87c16a`. In the design, section 2:
- **Evidence events for all 30 students.** Planned.
- **One lesson with SAT-style questions.** Planned as a short practice of the demo's own. I compiled every Algebra lesson in `teacher-import-jsons/`, except the files with "District" in the name: only Honors lessons carry exam-style questions.
- **One Honors class. Waits for the owner** (question 8).

The last two show nothing until product fixes land: the evidence lane's patches 2 and 3.

## 22 December 2026, 23:20 UTC: the teacher-data polish lane's list, answered in the design

- **Algebra II work:** the demo school has it (42 question records, seen on the preview). "0 Algebra II question records" is the plain test school on `main`. Two more Algebra II lessons come in slice 2.
- **Its other states** are placed in slices 2 and 4 (design, section 2).
- **Two faults raised for the integrator, not fixed:** the demo does not open with Plane Space on (reported by together-tester two; not reproduced here), and one lesson is missing from `DRIVER_LESSONS`. That test was run here and is red on the preview `adf44521d` and on the integrator's branch `26175204c`.
- **One file added to the clearance list:** `scripts/lib/ciAreas.mjs`, for slice 2.

## 22 December 2026: the check that opens every teacher screen, built in scratch

**A draft, not ready to apply:** it is red on purpose until slice 1's fixes, which wait for the integrator's go-ahead.

| | |
| --- | --- |
| Patch | `slice-patches/DEMO-EVERY-SCREEN.draft.patch`, one new file: `tests/browser/teacherWorkflow/demoEveryScreen.mjs` |
| sha256 | `340bcddb0f07dd0c3cad2d323ee1cc50dc8e67ba6c8f2fcb80dcd6547a35a256` |
| Base | branch `claude/preview-new-student-view`, commit `adf44521d7390b09b664e1530e9fb0ab2689c80a`, tree `036f7f6fc50c4cc5aa0903b902b43fdfd427c149` |
| Tree after | `20bf6c8c9a27885b22958d8e16229794d2b0c986` |
| Server functions, first load | None changed; nothing under `src/` or `functions/` |
| Switch record | Not made yet; it comes with the finished slice |

**What it does.** Opens 62 screens in both teacher views at 1366 by 768, on a school Wednesday, in about a minute. The list of screens is the app's own, so a new screen with no entry fails. *Untrue* always fails. *Empty* fails unless the screen is on a list that says what it waits for, and a listed screen that fills up fails until its line is removed. It refuses to start if any of its facts would pass on a blank page.

**Run on today's preview: red**, on Tests (both views), Failure notices, Goals and the "(synthetic)" support plan. 18 more are empty and listed as waiting: 6 for decision 69 (B), 12 for slices 2 to 5. No other screen failed. `npm run lint` on the new file: exit 0, no warnings.

*Correction:* this page's first version (`cc74154e0`) said "Lint: clean" before lint had run. It has run now, two style warnings were fixed, and the patch was cut again on the newer preview commit above, built and checked there.

**Not done.** Attendance during the break is not checked (the owner's question 2). Beyond the blank page, no single fact has been broken on purpose yet.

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
1. The integrator's word, by file, on the list in the design's section 4. `scripts/demo-school.mjs`, `scripts/lib/demoSchoolPreviewPage.mjs` and `scripts/lib/ciAreas.mjs` are the ones in his area.
2. The owner's answers.

(The base is settled: the preview branch. See the rulings.)

## Verdicts and rulings received

- **23 December 2026, 01:05 UTC, the lanes lead:** "Take its three additions into slice 2 (they are on its page): evidence events kept for all 30 students; one lesson with SAT-style questions (CCMR Readiness says "met no exam-style question" even for a student who answered six, a product fault held for EV1, but the school still needs such a lesson); and one Honors class, which is the owner's call: mark it "waits for the owner"."
- **22 December 2026, 23:18 UTC, the lanes lead:** passes on the teacher-data polish lane's list ("Add Algebra II sample work to your slice plan and tell me where it sits"), and two faults from together-tester two: "Those two are in the integrator's demo school files: note them in your design, do not fix them."
- **22 December 2026, 21:56 UTC, the lanes lead, on the design:**
  - Base: "yes, cut on the preview branch at a stated commit (name the branch and the full commit in every patch; the integrator applies them there, you never push to it)".
  - "Until its go-ahead: write nothing under scripts/ and change none of the existing tests/browser/teacherWorkflow files; you MAY build the wholly new files in scratch (tests/browser/teacherWorkflow/demoWork/, demoEveryScreen.mjs, tests/platform/demoSchoolWork.test.mjs) and run them there."
  - "Order: slice 1 first (the five untrue screens and the check that opens every teacher screen in both views and fails on an empty or untrue one), leaving its Attendance part for the owner."
  - Decision 69 (B) goes to the owner as one question, with the reports of three other lanes.
  - Four states to add "if they can be made truthfully": a student inside a running secure session; a Test Cycle with students; an Action Center with many rows (18); TEAMS Sync and Differences. Answered in the design, section 2.
  - "Never a real name; "Example, Avery" and the like are exactly what to replace with plainly invented people."
- **22 December 2026, 21:46 UTC, the lanes lead (the owner's standing instruction to every lane):** "While you work, note anything that lacks commercial polish, in looks or in function, on any screen you pass. Do not stop to fix it. Write it on your lane page under the heading `## Polish notes`, one row each." One table shape; newest rows at the top; push the page with each new row; keep the heading even when empty; fix a row only if it is in this lane's own files; a security weakness goes to the lanes lead by message only, never in anything pushed.

## Questions for the owner

In the design, section 6. In short, each with the recommendation:
1. Let graded lessons count on Students, Readiness, Learning Profile and Demand & Complexity (decision 69 (B))? Yes, behind a switch, on in the demo first.
2. Open the demo on an ordinary school day even in a break? Yes.
3. Show the demo's own students on the Goals page? Yes.
4. Keep one named student with a support plan? Yes, with no condition named.
5. Conduct: empty, or two tardies? Two tardies.
6. Remove the empty Algebra II Lab class from the preview? Yes.
7. TEAMS: show one class with its section entered and nothing read back? Yes.
8. Make Algebra I, Period 5 an Honors class, in the preview school only? Yes. **Waits for the owner.**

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
