# Polish: student screens

Lane of the lanes lead. Branch `claude/lane-polish-student-screens`. Rules: `docs/handoffs/lanes/lane-rules.md` on `claude/lanes-lead`. Every patch here changes what a student sees, so every one is HELD for the owner's yes.

## Claims, 04:10 UTC on 2026-12-23 (nothing cut yet)

Checked against main `e9327740ce0d`, the rows' HELD BY words, and 1,083 patch files on the 75 most recently changed branches (searched by on-screen words and by file). Numbers are the polish walk's; "gather" means a row on the lanes lead's collecting page. Rows are read in the code so far, not yet reproduced on a screen.

| Order | Row | What | File |
| --- | --- | --- | --- |
| 1 | 24, the rest | "Literal Equations" as the title, "type expression for y" in the box | `src/LiteralGrader.jsx` |
| 2 | 23, the rest; 256, the card's half | Two "Continue to…" buttons after a finished section; "You completed all 1 … question" | `src/QuestionEngine.jsx` |
| 3 | 168 | Assignments opens on "Active · 0" and "Nothing in this group" | `src/components/student/StudentAssignmentsCenter.jsx` |
| 4 | 55 | "Due today" four times on Home for one test | `src/components/student/StudentDashboardView.jsx` |
| 5 | 109, gather P37 | Live Challenge, a wrong answer: "0% credit +0 points" | `src/components/liveChallenge/LiveChallengeStudent.jsx` |
| 6 | 246 | Radical Workshop's task as code on a phone; roots and product boxes broken over two lines | `src/tools/radicalWorkshop/RadicalWorkshop.jsx`, `src/tools/matrixLab/` |
| 7 | 368, 287 | My Math Path: nothing says the answer was wrong | `src/components/student/PathSessionPlayer.jsx` (not the shared server file) |
| 8 | 235 | My Math Path: "an administrator can use the diagnostic ID" | `src/services/pathSessionService.js` |
| 9 | 180 and 82, the button | "Check my answer" and "Lock In Answer" white on pale grey | `src/components/student/PathSessionPlayer.jsx`, `src/components/liveChallenge/LiveChallengeStudent.jsx` |
| 10 | 266 | Grades: "no gradeable questions" beside Start on a Test | `src/platform/student/studentGradeCenterModel.js` |
| 11 | gather (rubric guides) | Grades: section shares add to 101%; two names for the exit ticket | `src/platform/student/studentGradeCenterModel.js`, `src/components/student/StudentGradeCenter.jsx` |
| 12 | 212, gather | British spelling: "practised", "practise" | `src/platform/mastery/progressPresentation.js`, `src/components/student/`, `src/platform/path/` |
| 13 | 176, gather | Grades: "Your class is not connected to TEAMS yet." | `src/components/student/StudentGradeCenter.jsx` |
| 14 | gather P38 | Live Challenge: "T-1st" spills out of its medal | `src/components/liveChallenge/ChallengeShellParts.jsx` |
| 15 | 210, gather | Live Challenge: "Replace this round before students play", shown to a student | `src/components/liveChallenge/LiveChallengeFieldQuestion.jsx` |
| 16 | 388 | STAAR at 1024 wide: two windows hide the question | `src/components/staar/StaarShell.css` (the accessibility lane has colour patches in this file) |
| 17 | gather (solver design) | "Focus on: w." alone after a miss | `src/platform/student/submitCost.js` |

**Looked at and not taken:** 231, 232, 233, 318, 322, 324, 325 and the open halves of 166 and 256 are drawn from `src/app/student` or `src/App.jsx` (the integrator's). 236 is in `SecureExamContainer.jsx`, where three lanes already are. 237 and 238 are Recovery. 387 is held: `LC-SHARED-DEVICE.patch`, `claude/lane-live-challenge-game-design`. The white letters A to D on My Math Path are held: `A11Y-K`. 343 is question content.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
