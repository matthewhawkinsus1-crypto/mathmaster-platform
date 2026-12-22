# Polish fixes: TEKS & Mastery and the other teacher data screens

Newest first.

## 2026-12-22: the claim (step 1). Nothing is cut yet

- **State:** 14 rows claimed, 1 row returned as a question. Waiting for the lanes lead's answer.
- **The list:** `docs/handoffs/lanes/polish-walk.md` is on `claude/lane-polish-walk`, not on `claude/lane-polish-walk-two`. Row numbers below are its "No." column.
- **Main read:** `3c11bfcef`.
- **How each screen was reached:** the real app on the made-up school of `tests/browser/teacherWorkflow` (in-memory stand-ins, no Firebase), signed in as its teacher, today's teacher view, 1366 by 768, through the side menu. Not opened: the new teacher view, a phone, dark mode.
- **What ran:** only those page visits. No test suite, no build, no first-load measure.

"Words" waits for the owner's yes. "Looks" and "behaviour" are visible changes too, so they also need a yes by number before they merge.

| Row | Part | Kind | File(s) | Seen in the demo school? |
| --- | --- | --- | --- | --- |
| 4 | a. Grey export buttons, the six tabs, the class list | looks | `src/TexasStandardsDashboard.jsx` 344-368 | Yes |
| 4 | b. Opens on Algebra I for an Algebra II class | behaviour | same file, from line 142 | Yes |
| 4 | c. "All classes" list under a class already chosen | behaviour | same file, 366 | Yes |
| 4 | d. "Full JSON", "Active Texas course registry" | words | same file, 349 and 354 | Yes |
| 38 | a. "0%" where nobody answered becomes a dash (screen only, not the export) | behaviour | same file, item table | Yes |
| 38 | b. "gradeLevel · B3", "guidedPractice", "freeResponse" | words | same file, item table | Yes |
| 9 | a. Column heads that touch | looks | `src/app/teacher/gradebookTabView.jsx` | Yes |
| 9 | b. "RIGOR UNKNOWN", "Check delivered rigor", "Time not recorded" | words | same file | Yes |
| 9 | c. The title "Gradebook and Evidence" | words | `src/app/teacher/TeacherWorkspace.jsx` 1501 | Yes |
| 10 | a. The integrity box moves below the questions | looks (order) | `gradebookTabView.jsx` | Yes |
| 10 | b. "0% credit" on an unanswered question | words | same file | Yes |
| 42 | "Question 1 · freeResponse · Grade ×1", no question text | words, and behaviour for the text | same file | Yes |
| 41 | "Adaptive posture", "Classifying evidence", "structural complexity…", "append-only", the paragraph on labels | words | `src/components/teacher/StudentProfileDrawer.jsx`, `StudentLearningProfileView.jsx` | Yes, except the run-together "A2.5ACurrent learning": on screen there is an 8-pixel gap; it runs together only in copied text |
| 47 | a. The same label twice on each Students row | behaviour | `src/components/teacher/StudentsRoster.jsx` | Yes |
| 47 | b. "Establishing Baseline" itself | words | `src/platform/profile/studentLearningProfile.js` 47 and 55, `src/components/common/StudentPerformanceBadge.jsx` 57 | Yes |
| 155 | a. "Supports" and "Math Path" heads touch | looks | `StudentsRoster.jsx` | Yes |
| 155 | b. "Compact roster first…" | words | same file | Yes |
| 154 | a. "n=0 evidence-qualified", "Diagnostic Level 6…" | words | `src/components/analytics/DistrictAnalyticsView.jsx` | Yes |
| 154 | b. "Algebra I strand" for an Algebra II class | behaviour | same file, and perhaps one prop in `TeacherWorkspace.jsx` | The heading, yes, with all classes. Not opened with an Algebra II class chosen |
| 169 | a. The plain centred table | looks | `src/components/teacher/TeacherActionCenter.jsx` | Yes |
| 169 | b. "Authoritative workflow", "open" | words | same file | Yes |
| 169 | c. Many rows for the same job | behaviour | same file | Partly: this school has 3 rows, not 18 |
| 227 | "(PR #401)" in the case review | words | `src/platform/caseReview/narrativeFacts.js` 132-255, `studentCaseReview.js` 458 | Yes, on its Print & export tab. Not printed |
| 151 | The session code in the success message | words | `src/components/assessment/TeacherSecureExamDashboard.jsx` 73 | Yes |
| 150 | a. "Question count" as a plain box | looks | same file | Yes |
| 150 | b. Pause, +5 min and Submit in the monitor | looks | `src/components/assessment/ProctorLiveMonitor.jsx` | No: needs a student inside a running session, which this school does not have |
| 147 | Ten ticks above the students | looks (closed by default), words for the ticks | `src/components/teacher/TestCycleControls.jsx` 536; the ticks' words are the server's, `functions/shared/testCyclePreflight.mjs` 438-442 | Partly: the green panel shows, but this school's answer carries no ticks and no students |

Rows 147, 150 and 151 are Secure Exams. They are claimed because no other lane was given them.

### Row 37 is a question, not a polish fix

TEKS & Mastery says "Meets" while Analytics says "Not enough evidence". Seen: with all classes, TEKS & Mastery shows levels and Analytics shows 0 evidence points and all 28 students at baseline. From reading the code, the likely cause is that decision 69 let TEKS & Mastery alone read today's lessons from their sections; Analytics still reads the older flat list. That cause is not proven by a run.

**For the owner:** should Analytics count the same work as TEKS & Mastery? Recommendation: yes, but as its own piece of work with its own review, because the same reading also feeds the student's level and what My Math Path picks.

### Files another lane is also changing

| File | Who | Where they meet |
| --- | --- | --- |
| `TexasStandardsDashboard.jsx` | STAAR wording lane | Lines 342 and 358. Not touched here |
| same | teacher view `P20-titles` | Lines 354-358, new view only. Meets 4d on line 354 |
| same | teacher view `P10-tidy` | Line 337 |
| same | goal setting `E3` | The line that draws the tabs. Meets 4a |
| `gradebookTabView.jsx` | accessibility `A11Y-D-GRADEBOOK` | The table and the student's page: the same long lines as rows 9, 10 and 42 |
| same | `pr-teacher-sees-own-classes`, calculator techniques `T5` | Other lines (lines 25-41 and 230 for `T5`) |
| `StudentProfileDrawer.jsx` | `pr-teacher-sees-own-classes` | The "no class record" sentence only |
| `StudentsRoster.jsx` | polish fixes `OPEN-FULL-STUDENT-RECORD`, `pr-polish-three` | Lines 1-277. The heading (340) and the table (352) are not in them |
| `TestCycleControls.jsx` | `ITA-secure-test-item-analysis`, `LATE-TEST-ANSWERS-2` | Other lines (1-182, 674, 964, 1003). The green panel (536) is not in them |
| `TeacherSecureExamDashboard.jsx` | teacher view `P10-tidy`, `P20-titles` | Lines 76-87. Line 73 is just above them |

### Integrator's territory: written go-ahead needed

- `src/app/teacher/TeacherWorkspace.jsx`: line 1501 for row 9c, and one prop for row 154b if it is needed. It is listed because of its class lists; neither change touches them.
- `functions/shared/testCyclePreflight.mjs`, for the words of row 147. It needs a functions deploy. Without it, only the closed-by-default part is cut.

### Rows near this group that are not claimed

- 30 and 145: already patched by the polish fixes lane.
- 49 (raw code in Home tiles and Inspect Response), 152 and 160 (Path content coverage), 156 (Curriculum Pacing), 157 (Student Access), 158 (Parent Contacts): no lane was named for them in this lane's brief.

### Order proposed

1. Row 4, a to c. 2. Row 9a. 3. Row 10a. 4. Row 38a. 5. Rows 155a and 47a. 6. Row 169a. 7. Row 150a. Then the words, cut and marked as waiting for the owner.

## Verdicts and rulings received

None yet.

## Polish notes (raised only)

- On TEKS & Mastery, headings and paragraphs are centred while tables and buttons start at the left.
- The student profile's "This week" notes are written to the student ("Review, after how your recent work on this went") on a page only the teacher reads.
- TEKS & Mastery shows a teacher "0% TEKS + DOK metadata coverage" under the tabs.
