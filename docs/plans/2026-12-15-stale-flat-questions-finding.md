# Finding for the owner: six readers that see no questions on today's lessons, and old flat copies

2026-12-15. Raised by the audit of decision 74 (the lab-answer fix). This is a finding, not a fix: nothing below changes today's district. The lab-answer part is fixed separately (see "What was fixed" at the end). Read-only investigation; every claim below names its file and call site.

## The bigger finding first: for a lesson saved today, these readers see no questions at all

For a V5 assignment with no stale copy, mastery evidence, the mastery profile, item analytics, the Late Pass assessment test, My Path's skill ids and the rigor sequence see no questions at all. One exception: the Late Pass test also reads `sections`, so it does see them.

**Why.**
- Every lesson published or edited in today's editors is stored with `sections` only.
  - The publish payload (`planAssignmentVariantWrite`, `src/app/teacher/workspaceAssignmentActions.js` ~570) writes `sections` and no `questions`.
  - So does every edit (`canonicalV5PersistencePatch`, `src/platform/contract/storedAssignmentV5.js:304`).
- The app keeps assignments as stored. The teacher listener spreads `assignmentDoc.data()` (`src/app/shell/useAssignmentListeners.js` ~67). The student's copy goes through `studentAssignmentView` (`functions/shared/studentAssignmentOverrides.mjs:572`). The two projections (`projectStudentAssignments`, `projectTeacherAssignments`) add no `questions`.
- The six readers below read `assignment.questions` and nothing else (the Late Pass test excepted).

**Measured.** A V5 lesson with two graded questions, run through each reader as stored, then with `questions` set to `getStoredAssignmentQuestions(assignment)`:

| Reader | As stored (sections only) | With its questions supplied |
|---|---|---|
| mastery evidence rows (`collectStudentEvidence`) | 0 | 2 |
| item analytics (`buildItemAnalytics`) | empty | filled |
| My Path skill ids (`collectAssignmentSkillIds`) | 0 | 1 |
| rigor sequence, questions counted (`summarizeRigorSequence`) | 0 | 2 |
| Late Pass assessment test (`isLatePassAssessment`) | true | true |

**Each reader, by design or a blind spot.** Line numbers are this lane's.

1. **Mastery evidence**, `collectStudentEvidence` (`src/masteryEngine.js:155`; it returns early at :168 when `assignment.questions` is not an array).
   - **Blind spot:**
     - the student's learning profile, `src/App.jsx:1296`;
     - the Students roster's learning profiles, `src/components/teacher/StudentsRoster.jsx:206`;
     - the Weekly Path explainer in the Path simulator, `src/components/teacher/WeeklyPathExplainer.jsx:80`.
     - All three get the stored assignments. Today's lessons add no evidence there.
   - **Covered by another path, in part:** `buildUnifiedMasteryProfiles` (`src/platform/mastery/unifiedMastery.js:113`), used by My Path (`src/components/student/MyMathPathApp.jsx:991`, `src/platform/mastery/studentMasteryState.js:69`).
     - It combines these rows with the server's profiles (`studentMasteryProfiles`).
     - The server builds those from `grades/{studentId}/evidenceEvents`, which grading writes per question. It reads V5 sections (`runtimeQuestionsFromAssignment`, `functions/lib/assignmentRuntime.js`, used at `functions/gradingFunctions.js:648` and :1021). The trigger `updateMyMathPathMasteryFromEvidence` is at `functions/mathPathFunctions.js:3608`.
     - The test `tests/integration/gradeWritesPerSubmit.test.mjs` submits on a `schemaVersion: 5` assignment and reads the `evidenceEvents` written. So a student's My Path mastery does count today's lessons, through the server. The browser half of the same profile does not.
2. **Mastery profile**, `buildStudentMasteryProfile` (`src/masteryEngine.js:290`).
   - **Blind spot:** `teacherMasteryProfilesByStudentId` (`src/App.jsx:1319`), built in the browser from the stored assignments.
     - It is the one set of profiles the teacher workspace hands to the Students roster and the Weekly Path table (`src/app/teacher/TeacherWorkspace.jsx:1303`, :1390, :1441).
     - So the teacher's mastery badges count no lesson saved in today's editors.
     - Also the legacy half of the unified profile (`unifiedMastery.js:112`, `src/platform/path/masteryAdapter.js:166`) and the Path explainer (:83).
   - Covered by the server only where the unified profile is used (above).
3. **Item analytics**, `buildItemAnalytics` (`src/masteryEngine.js:396`), and with it `buildClassMasteryProfiles` and `buildStandardsExportPayload` (:454).
   - The TEKS & Mastery dashboard, `src/TexasStandardsDashboard.jsx:177`, :179, :312.
   - **On `main` a blind spot:** it passes the stored assignments. This is decision 69: the Student Matrix and Item Analysis read "0 question records" on today's lessons.
   - **Fixed on the spine by slice O:** `teksDashboardAssignments` (`src/platform/mastery/teksDashboardAssignments.js`) gives each V5 assignment its current questions before these readers run (`tests/platform/teksDashboardAssignments.test.mjs`).
   - **Decision 69 fixed this one screen. Items 1, 2, 5 and 6 are the same fault on other screens, not yet fixed.**
4. **Late Pass assessment test**, `isLatePassAssessment` (`src/platform/rewards/latePassNotAllowed.js:71`, called at :182).
   - **By design, not blind:** it reads the roles of `sections` and of their questions as well as `questions` (:75-80). Test: `tests/platform/latePassNotAllowed.test.mjs`.
   - Its only effect here is the stale copy below.
5. **My Path skill ids**, `collectAssignmentSkillIds` (`src/platform/path/masteryAdapter.js:174`), called at `src/platform/path/studentPathOptions.js:109` and :216 with the student's assignments.
   - **Blind spot:** My Path's list of skills "from your assignments" gets none from a lesson saved today.
6. **Rigor sequence**, `summarizeRigorSequence` (`src/platform/rigor/courseRigor.js:293`), shown for an Honors class in its course settings (`src/components/teacher/ClassCourseSettings.jsx:21`).
   - **Blind spot:** today's lessons count as empty, so the core / prerequisite / CCMR balance is computed from older lessons only, or reads as nothing.

**Plainly, for the owner:**
- On today's lessons, the teacher's mastery badges in the Students roster and the Weekly Path table, the browser-built half of a student's mastery, My Path's skills from assignments, and the Honors rigor balance do not count the questions. Only older (flat) lessons, and stale copies, are counted there.
- A student's My Path mastery still counts them, through the server.
- The TEKS & Mastery dashboard counts them once slice O (decision 69) is merged.
- This is larger than the stale copies below. It affects every current lesson.
- The fix has the same shape as decision 69: give each V5 assignment its current questions before these readers run.
  - That changes what those screens show for every class, so it is the owner's decision.
  - It should be measured (which badges and balances move, and by how much) before it ships.

## The smaller finding: assignments that keep an old flat copy of their questions

An assignment is stored in one of two shapes:

- **Older assignments** keep their questions in one flat list, `questions`.
- **Current assignments (V5)** keep them in `sections`.

When an older assignment is edited and saved in today's editors, it is saved as V5. The save writes `sections`, but it never deletes the old `questions` list (`canonicalV5PersistencePatch` in `src/platform/contract/storedAssignmentV5.js` has no `questions` key, and nothing in the code writes `questions: deleteField()`). So the assignment ends up with both:

- `sections`, the questions as they are now;
- `questions`, the questions as they were before that save, kept unchanged ever since.

The student's question screen reads `sections` only, so students answer the current questions. But four parts of the app read `assignment.questions` directly, on the assignment as stored. For these assignments they read **the old copy**.

## What a teacher or student could notice

The four readers, and what each does with the old copy:

1. **Mastery** (`src/masteryEngine.js`: `collectStudentEvidence`, `buildStudentMasteryProfile`, `buildItemAnalytics`).
   - It pairs each saved answer, by its position, with the question at that position in `assignment.questions`.
   - The student's answers are saved by position in the current version. So an answer can be credited to the old question at that position, with the old question's TEKS, difficulty and type.
   - Old questions past the end of the current version, or current questions past the end of the old list, are mismatched or skipped.
   - **What could be seen:** a student's mastery on a TEKS that the current version no longer asks, or a missing one it does ask. Seen in the Students roster's mastery, the Weekly Path explainer, and the student's own mastery (`unifiedMastery.js`), all of which pass the stored assignments.
   - The TEKS & Mastery dashboard is not affected once slice O is in: it reads the current questions (`teksDashboardAssignments.js`).
2. **Late Passes** (`src/platform/rewards/latePassNotAllowed.js`, `isLatePassAssessment`).
   - It reads the roles of both lists. If the old copy has a question marked `quiz`, `test`, `retest` or `corrections`, the assignment counts as an assessment.
   - **What could be seen:** a student is told a Late Pass cannot be used on an assignment whose current version has no assessment question.
3. **My Path's skills** (`src/platform/path/masteryAdapter.js`, `collectAssignmentSkillIds`).
   - **What could be seen:** My Path offers or weighs skills (TEKS) from the old version of an assignment.
4. **The Honors rigor summary** (`src/platform/rigor/courseRigor.js`, `summarizeRigorSequence`, shown in a class's course settings).
   - **What could be seen:** the core / prerequisite / CCMR balance counts the old version's questions, not the current ones.

So, on those screens, the assignments that keep an old copy are the only V5 assignments counted at all, and they are counted in their old form (see the first section).

## How many there may be

The read-only report counts them, with or without a lab answer:

```
node scripts/report-lab-answers-on-questions.mjs --project <project-id>
```

It prints a line `Of them, with sections that still keep an older flat questions copy (with or without a lab's answer): N.` It writes nothing.

This lane has not run it against the real project. Only assignments that were created in the old shape and later edited can have a copy, so N is at most the number of older assignments edited since V5.

## Options (none is done)

- **A. Leave it.** The screens above keep reading the old copies. No change for anyone, and the old metadata stays.
- **B. Make the readers read the current questions** (`getStoredAssignmentQuestions`, which reads `sections` on a V5 assignment), as decision 69 did for the TEKS dashboard. The screens then match what students answer.
  - This is the fix for the first section too.
  - It changes the numbers on those screens for every V5 assignment, not only these.
  - It needs a study of which mastery and rigor figures move, by how much, and for whom, before it ships.
- **C. Delete the old copies** with a one-time server migration (a dry run first, as with the other repair tools).
  - Alone, it makes those assignments count as empty on the four screens (see the related fact above). So it belongs after B, not before.
- **D. B, then C.** The screens read the current questions, then the copies are removed as dead data. This is the clean end state.
  - Run the report first to see N, and measure the change B makes before deciding.

The lane's recommendation is to run the report to learn N. If N is small, D can be planned calmly. If N is large, measure B's effect on mastery before choosing.

## What was fixed (decision 74, the lab answer only)

The old copy can carry a modeling lab's answer, which students' devices receive with the rest of the assignment. That part is fixed on the lane:

- **Duplicate** never copies the flat list: a copy is a new record with no student work, written as a plain V5 assignment.
- **The setup and question editors**, saving an assignment whose old copy carries a lab's answer, write the copy back with only the answer taken out. Everything else stays as it was, in its order, so the four readers above compute exactly what they did (`tests/platform/staleFlatQuestionsReaders.test.mjs`). When the copy has no answer, nothing about it is written.
- **The report** lists every assignment with a lab's answer in either place, and says where it sits.
