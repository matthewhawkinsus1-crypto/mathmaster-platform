# Graded for finishing: every place a question's value is used

This is step one of design 2 in `NEXT-TWO-DESIGNS.md`. **No code is written.** It was read from the code of patch 04 (tree `42ec6d63227149aee78ce0ebed5c30bf12751f19`). Nothing was run against a server.

## What I found

1. **The design can be built without making notes a pretend question.** A Live Challenge Warm-Up result is already a graded thing that is not a question. Notes can follow the same path, with one new graded record beside it.
2. **The sums are kept in two copies,** one for the browser and one for the server. Both must learn about notes. Google Classroom uses the server copy. The gradebook, the student's Grades page and TEAMS use the browser copy.
3. **Six things would go wrong if I only added the notes to the sums.** They are listed next. The first is the most serious: a teacher's zero for Classwork would stop being a zero.
4. **Three choices are the owner's,** at the end.

## Six things that would go wrong

| # | What would happen | Where | What I would do |
| --- | --- | --- | --- |
| 1 | A teacher gives a zero for Classwork for cheating. The zero is written question by question, so the notes would keep their credit and the grade would not be 0. | `functions/gradingFunctions.js:2693` | Notes earn 0 while that zero stands, and come back when it is lifted. |
| 2 | A student fills in the notes and answers no question. The gradebook and TEAMS would show no grade. Classroom would send a number. | `src/platform/grading/canonicalGradeProjection.js:150` and `:202` stop when there are no answers. The server starts from an empty list. | One rule for both: filled notes are work. A test holds the two equal. |
| 3 | A student finishes the notes and the grade does not reach Classroom until they next answer something. | Both Classroom senders wake only for named changes: `functions/classroomFunctions.js:3290`, `functions/classroomSectionEntry.js:676` | Add the notes to what wakes them, as a Live Challenge result is (`functions/lib/sectionRecoveryGrades.js:66`). |
| 4 | Each blank filled could send a grade to Classroom. | The same two | Record the credit when the student finishes or leaves the notes, not at each blank. |
| 5 | A late fill could count as on time. The student's page writes the backup, and only the whole backup carries the server's own clock, not each blank. | `firestore.rules:2597` | The server records credit when the notes are saved. It never works it out later from an old backup. |
| 6 | "Only a Recovery is on record" would still be said of a student who did the notes, and their Classwork would be left blank. | `functions/shared/sectionRecoveryProjection.mjs:200` and `:211` | Filled notes count as the student's own work there. |

## Every place, and what notes need there

### A. The sums themselves: must change

| Place | What it does |
| --- | --- |
| `src/platform/grading/questionWeights.js` | The browser's sum. Also the shares the question editor shows. |
| `functions/lib/questionWeights.js` | The server's sum. |
| `src/platform/teacher/gradeEvidence.js` | Whole grade, grade by section, and points. Every browser grade comes through here. |
| `functions/lib/classroomGradeRuntime.js:145` | Server progress and grade, for section columns. |
| `functions/lib/classroomSectionGrade.js:83` and `:134` | The Warm-Up, Classwork, Practice and DOL columns in Classroom, with the teacher's changes. |
| `functions/functionsCommon.js:347`, `:381`, `:420` | Whole-assignment progress, grade, and the grade used by four server jobs in B. |

### B. Places that hand the inputs in: must pass the notes along

| Place | What it does |
| --- | --- |
| `functions/classroomFunctions.js` | The whole-assignment grade sent to Classroom. |
| `functions/classroomSectionEntry.js` | The section grades sent to Classroom. |
| `functions/lib/sectionRecoveryGrades.js`, `src/platform/grading/sectionRecoveryGrades.js` | Put a Recovery and a Live Challenge result into the grade. Notes go in beside them. |
| `src/platform/grading/canonicalGradeProjection.js` | The one grade the gradebook, Grade Export and TEAMS show. |
| `src/App.jsx:990` and `:2578`, `src/app/student/useStudentGradeDocument.js` | Load the student's own record and work out what their screens show. |
| `src/app/student/assignmentWorkspaceView.jsx:144` | The score lines while working. It uses the raw answers, not the shown grade, so notes must be passed here on purpose. |
| `src/app/teacher/gradebookTabView.jsx`, `src/platform/teacher/parentContactCenter.js`, `src/platform/teacher/assignmentProgress.js`, `src/platform/supportEvidence/evidenceAggregation.js`, `src/platform/caseReview/studentCaseReview.js`, `src/components/teacher/SimulatedStudentExperience.jsx` | Teacher screens that split the grade themselves after the shared step. |
| `src/platform/student/studentGradeCenterModel.js`, `src/components/student/GradeSectionBreakdown.jsx` | The student's Grades page: score, points, and each part's share. |
| `functions/gradingFunctions.js:5341`, `functions/rewardsFunctions.js:395`, `functions/accountsFunctions.js:4048`, `functions/lib/retroactiveAccommodation.js` | Would a Practice Pass lower this grade; joining two accounts; a late accommodation change. |

### C. TEAMS: follows by itself, but needs a test

| Place | What it does |
| --- | --- |
| `src/platform/gradeTransfer/gradeTransferProjection.js`, `teamsSync.js` | Take the grade from `canonicalGradeProjection.js`. |
| `functions/lib/teamsSyncScheduledTargets.js` | The 30-minute send. It runs a copy of the browser's code on the server, so that copy must be made again. |
| `src/platform/grading/practicePassTeamsGrade.js` | The Practice Pass grade for TEAMS. It takes its points from `gradeEvidence.js`. |

### D. Places the new record itself must be named

| Place | Why |
| --- | --- |
| `firestore.rules:545` and `:645`, `functions/shared/gradeDocumentAuthority.mjs` | No student or teacher page may write it. |
| `functions/shared/studentAccountMerge.mjs:86` | It moves with the assignment when two accounts are joined. |
| `functions/authoringFunctions.js:2153` | It counts as student work, so the lesson cannot be deleted. |
| `src/platform/preflight/setupEditGuard.js` | It asks the server if any student has work, and the server looks at grade records. Notes filled in while they were not graded are only in the student's backup, so it would miss them and let grading be switched on afterwards. It must ask about those too. |
| `functions/lib/retroactiveAccommodation.js:32` | It is part of the check that a grade has not moved since the teacher approved it. |

### E. Uses question values, and must not change

- **DOL only:** `functions/gradingFunctions.js:328`, `:1281`, `:2545`; `src/app/student/assignmentRuntimeHelpers.js:121`; `scripts/lib/upwardRegrade.mjs:293`.
- **Test Cycles:** `functions/lib/testCycle.js`, `functions/shared/testCycleReviewScore.mjs`, `src/platform/student/testCycleDiscovery.js`.
- **Recovery** (Warm-Up and DOL only): `functions/shared/sectionRecoveryService.mjs:63`, `sectionRecoveryActions.mjs:160`, `functions/gradingFunctions.js:527`, `:1728`, `:1924`.
- **Live games:** `functions/shared/graphFeatureRush.mjs`, `liveChallengeResponses.mjs`, `lineGraphAttempts.mjs`, `src/platform/liveChallenge/rushSession.js`.
- **Setting a value, not grading with it:** `functions/shared/questionValue.mjs`, `questionValueLimits.mjs`, `src/platform/grading/weightReviewPack.js`, `questionWeightSuggestion.js`, `src/platform/preflight/questionValuePreflight.js`, `processModePreflight.js`, `src/app/teacher/workspaceAssignmentActions.js:1093`, the assignment file readers in `src/platform/contract/`, and the question copy and repair code.
- **Showing one question's value:** `src/QuestionEngine.jsx:618`, `src/app/student/assignmentWorkspaceView.jsx:716`, `src/app/teacher/gradebookTabView.jsx:263`.
- **Mastery and My Math Path:** `src/masteryEngine.js`, `src/platform/mastery/`. They read answers by question number. This is why notes must not be stored as a question.
- **Opening the next lesson:** `functions/shared/assignmentProjections.mjs`. It asks for 80% of Classwork questions and 10 minutes. It uses no values.

One screen needs its words changed, not its sums: the question editor shows each question's share of Classwork, which would be too high by the notes' part.

## What the notes would do to a Classwork grade

Every question at the ordinary value (×1), and notes worth one of them. I ran these through the browser's own sum.

| Classwork questions | All right, no notes | 70% right, no notes | 70% right, notes finished |
| --- | --- | --- | --- |
| 4 | 80 | 56 | 76 |
| 6 | 86 | 60 | 74 |
| 10 | 91 | 64 | 73 |
| 15 | 94 | 66 | 72 |

**In a short lesson the notes count for a lot.** With 4 questions, a student with every answer right and no notes gets 80. The same is true for a student whose plan gives them fewer questions: the notes become a larger part of their grade than of their classmates'.

## For the owner to decide

1. **Should notes be held to a smaller part when Classwork is short?** Recommended: yes, never more than a tenth of Classwork. With 4 questions, all right and no notes would then be 90, not 80.
2. **When every question is done but the notes are not, does the grade go back to the student at once, or wait for the due date?** Recommended: wait, as it does today when a question is left. The student can still finish.
3. **Do the notes count toward opening the next lesson?** Recommended: no. That rule stays about questions and time.

Already asked: Q734, full credit when a student's plan gives the notes filled in.

## The order I would build it in

1. The record, its rules, and the places in D. Nothing reads it yet.
2. Both sums, and the four-way test: the gradebook, the student's Grades page, Classroom and TEAMS show the same Classwork grade. It covers the six problems above, a Practice Pass, a plan with fewer questions, a late change by the teacher, and two joined accounts.
3. The server recording the credit.
4. The teacher's choice in Pre-Flight, and what the student is told.

All behind its own switch, off. The server release goes first.

**Not checked:** how the real Classroom and TEAMS behave, and any lesson a teacher has really used. The list comes from searching for the values and following each caller, so a place that worked out a grade without either would not be found this way.
