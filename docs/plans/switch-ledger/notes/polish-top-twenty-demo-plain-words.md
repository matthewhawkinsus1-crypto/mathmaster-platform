# Demo Experience in plain words (lane: polish top twenty)

Box **a**, a visible change with no switch. **Waits for the owner's yes.** From row 143.

**Where:** Demo Experience.

**What was wrong:** The page made for demos had the most technical words.

| Today | Proposed |
| --- | --- |
| DEMO MODE — Everything below is synthetic and isolated from production student data. | Demo: every person, class and grade below is made up. No real student is shown. |
| Live JSON assignments | Assignments |
| Seeded results backed by answers | Graded results |
| Honors rigor contract · 1 students | Honors course · 1 student |
| Prebuilt live assignment JSON | Ready-made assignments |
| Every card below has a real question set. Open a student to run the same QuestionEngine used by the platform. | Each one has real questions. Open a student to answer them as a student would. |
| Start with a real synthetic teacher identity, four classes, live assignments, student records, and Math Path state. | Start with a made-up teacher who has four classes, assignments, students and their My Math Path. |
| 2. Live assignment engine | 2. Answer an assignment |
| Historical students can reopen expired work in no-credit Practice Mode. | Other students can reopen closed work to practice, for no credit. |
| The entire session stays client-only and never touches production path services. | Nothing you do here is saved to a real class. |
| 4. Differentiation story | 4. Three students compared |
| Seeded historical result: | Earlier result: |
| It does not change the seeded grade, mastery, path recommendations, teacher analytics, or any server data. | It changes no grade, mastery, path or report. |
| Responses update only this synthetic demo student in browser storage—never production data. | Answers change only this made-up student, in this browser. |
| The demo runner never imports the production path-session service and never sends path attempts to the server. | Answers here stay in this browser. |

**What does not change:** What the page does and who can open it. **The owner's other choice (form B), not built:** show this tab only to the platform administrator. Today every teacher sees it. That is in `src/TeacherSidebar.jsx` and `src/app/teacher/TeacherWorkspace.jsx`, the integrator's to clear.
