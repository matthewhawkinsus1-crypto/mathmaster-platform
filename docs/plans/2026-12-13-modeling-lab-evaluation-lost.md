# A modeling lab's scoring targets are lost at publish

Status: design for the owner's decision. No code changes. Written 2026-12-13 by the switches lane, from a finding by the rules lane.

## In plain words

A modeling lab is graded on three things:

- whether the student's model matches the teacher's target (**model accuracy**, half the score by default);
- the student's hypothesis;
- the student's written justification.

The target is private and is kept on the server.

Since 2026-08-29, the browser has dropped that target before it saves the lab for grading. With no target, the grader gives **full marks for model accuracy to any model**, right or wrong. A student who writes enough words therefore scores 100 and is marked as mastering the lab, whatever model they built.

The earlier code was also wrong, the other way round: it graded correctly, but it stored the answer on the assignment, where students can read it. **It has never been both private and graded.**

Fixing it changes grades, so how to fix it, and what to do about work already graded, is the owner's decision.

## 1. What happens today

### Measured case

The lab has one parameter `k` (0 to 10, step 1) and the target `targetParameters: { k: 5 }`. The student answers `k = 0` and writes complete answers. The measurement used the browser's own compile (`scripts/check-teacher-import.mjs`, which calls `parseAssignmentBlueprintText`), the publish rebuild, and the server's grader (`functions/lib/labEvaluation.js`):

| Lab definition graded | Model accuracy | Overall score |
|---|---|---|
| as published today | 100 | 100, mastered |
| as the teacher authored it | 0 | 50, not mastered |

### The lines involved

1. **Compile.** `src/platform/contract/authoringIntentV5Core.js:2019-2037` passes the lab through `normalizeLabDefinition` without `includeEvaluation`, so `evaluation` is dropped. This is deliberate: it keeps the answer out of the package the teacher sees and hands to an AI.
   - Its comment says "the private evaluation is rebuilt where grading actually needs it". Nothing rebuilds it.
2. **Publish.** `src/app/teacher/workspaceAssignmentActions.js:463-475` rebuilds the private definition from that public question, with `normalizeLabDefinition(question.labDefinition, { includeEvaluation: true })`.
   - There is nothing left to rebuild from, so it writes `evaluation: { objectiveExpression: null, targetValue: null, targetTolerance: 0, targetParameters: {} }` to `modelingLabDefinitions/<labId>` (line 601).
3. **Grade.** `functions/lib/labEvaluation.js:136-145`: with no target parameters and no objective, `accuracyScore` falls back to 1.
   - `submitModelingLab` (`functions/mathPathFunctions.js:3447`) stores that evaluation on the attempt's marker in `modelingLabSubmissions`.
   - Submission grading reads it from there into the grade (`functions/gradingFunctions.js:775-808`).

### Since when

- **Commit `ec8b192cd`, 2026-08-29**, "strip a lab answer leak", introduced the public-only compile. It was then carried into `authoringIntentV5Core.js` by `00ee7b571` (2026-09-09).
- **The commit before it (`90d4a2e7a`)** was measured the same way. The targets survived compile, so publish wrote `targetParameters: { k: 5 }` and grading was right. But the same target was also stored on the assignment's question (`sections[].questions[].labDefinition.evaluation`), which students read.
- **So:**
  - before 2026-08-29: graded right, but the answer could be read by students;
  - from then on: the answer is hidden, but model accuracy is always full marks.
- When `ec8b192cd` reached production is for the owner to confirm from the release history.

### Which labs and how much

- **Labs affected:** every `modelingLab` question whose teacher gave a target (`evaluation.targetParameters`, or `objectiveExpression` with `targetValue`). This covers all four lab types: optimization, trajectory, population growth and data fitting.
- **Labs not affected:** a lab authored with no target was always scored 1 on accuracy, so nothing changed for it. No other question type goes through this path.
- **Share of the score:**
  - The default weights are 50% model accuracy, 20% hypothesis and 30% justification (`labDefinitionSchema.js` `normalizeRubric`). The teacher can change them, and the public rubric survives compile.
  - With the default weights, a wrong model with complete writing scores **100 instead of 50**, and is marked mastered (threshold 0.85) instead of not.
  - A model within one step of the target (or 5% of the range) gets partial accuracy today and would still get it after the fix.
  - Constraint penalties still apply today.
- **Lessons in the repository:** none of the lessons in `teacher-import-jsons/` contains a modeling lab. Labs come only from teachers' own files.

## 2. How the owner can see the size in production (read-only)

All of these are counts in the Firebase console's Firestore query builder (the "Count" result). They read without changing anything, and a count costs about one read per 1,000 documents.

| Question | Where to count |
|---|---|
| How many labs were published? | `modelingLabDefinitions`, all documents. Each has an `assignmentId`. |
| How many of them lost their targets? | `modelingLabDefinitions` where `evaluation.objectiveExpression == null`. Then open a few and check `evaluation.targetParameters` is `{}`. |
| How many published assignments carry a lab? | The distinct `assignmentId` values in `modelingLabDefinitions`. Counting them needs a short read-only export, or the documents can be read by eye if there are few. |
| How many lab attempts were graded? | `modelingLabSubmissions` where `result` exists. Each such document is one counted attempt. The attempt ledgers (ids starting `labledger`) carry no `result`. |
| How many students were affected? | The distinct `studentId` values among those attempts. |

If the first count is 0, no lab was ever published and the decision in section 4 is only about the future.

## 3. Fix options

Whatever the fix, the rule is the same: **the target must never reach a student's browser.** Students cannot read `modelingLabDefinitions` (`firestore.rules:2494`, teachers only), and the assignment a student reads must carry only the public half.

### (a) The browser keeps the target beside the package and publish writes it — recommended

- **What changes:**
  - Compile keeps returning the public lab in the package.
  - It also returns the private evaluations separately, keyed by lab id. They are held in the teacher's page only for the length of the review: never stored on the assignment, never in the package shown or sent to an AI.
  - Publish writes them to `modelingLabDefinitions` in the batch it already commits with the assignment (`workspaceAssignmentActions.js:598-611`).
- **New server function:** none. The publish path already writes the lab definitions.
- **What a student could see:** nothing new. The target goes only into `modelingLabDefinitions`.
- **Library items, added classes and Duplicate:**
  - A stored question carries only the public half, so publishing from a stored assignment has to carry the private definition over from the source's own `modelingLabDefinitions/<labId>`. Today publish rebuilds it from the public question, which is the same loss again.
  - This is the single helper shared by publish and Duplicate: re-point the lab ids to the new assignment and write the new lab definitions in the same batch, carrying the district as the other writes do.
  - Lab ids grow by one suffix per copy, so the helper must keep an id within 120 characters (for example with a short hash). Past 120, `normalizeLabDefinition` makes up a new id and the question and its lab stop matching.
- **The rules lane's proposal:** a lab definition may be created only in the same commit as its assignment, and the browser may not read or rewrite one.
  - The first half fits (a) as it stands.
  - The second half means the browser cannot read the source's lab definition to copy it. Copying would then have to be a callable that copies the private definitions from the source assignment to the new one on the server, for example `copyModelingLabDefinitions({ sourceAssignmentId, targetAssignmentId })`. It would check that the caller manages both assignments and that the copy is in the same district.
  - The alternative is to keep a teacher-only read of lab definitions for assignments the teacher manages.

### (b) The server recompiles the private definition from the authored file at publish

- **What changes:** the browser sends the teacher's authored file. A new callable (for example `publishModelingLabDefinitions`) runs the same compile with `includeEvaluation` and writes the lab definitions.
- **What a student could see:** nothing new.
- **What it needs:** the authored file at every publish. Today it is kept only for drafts that needed repair (`assignmentAuthoringDrafts.sourceJson`). A library item, an added class or a copy has no authored file, so (b) would need either the file stored privately for each assignment, or the same copy-from-source step as (a).
- **Cost:** a new callable on the publish path, and the publish commit is no longer one browser batch.

**Recommendation: (a).** It is the smaller change and keeps publish as one commit. Its copy step can be the callable whenever the rules lane's no-browser-read rule lands.

## 4. Work already graded

The targets of labs published since the change were never stored anywhere: not in `modelingLabDefinitions`, not on the assignment. Only drafts that needed repair keep the teacher's file. So nothing on the platform can recompute a correct score by itself; the teacher would have to give the target again.

**Options:**

1. **Leave graded work as it is.** Fix publishing going forward and tell affected teachers which of their labs scored model accuracy as full marks.
2. **Going forward only, including labs already published.** After the teacher re-enters the target on an existing lab, later attempts are graded against it, and earlier attempts keep their scores.
3. **A regrade the teacher approves.** After re-entering the target, the teacher sees each student's recomputed score and chooses which to apply.
   - The platform's corrected-grade tool, "Apply Corrected Grade", never lowers a score (`functions/shared/responseInspector.mjs:322`). It points the teacher to "Set Score" to lower one by hand.
   - A regrade here would mostly lower scores, so it would need either a new, teacher-approved lowering step or Set Score student by student.

**Recommendation: 1 now, with 2 available.** Never lower a recorded grade automatically. The owner decides whether option 3 is worth building, once the counts in section 2 show the size.

The wording of any notice a teacher sees is the owner's.

## 5. A note on Duplicate and the notes PDF

- **Lab ids.** Duplicate's copy is a library item. It reaches students only through Preflight and publish, which write the copy's labs anew (from the public half: the loss above). So Duplicate does not cause a refusal on its own. With fix (a), it uses the shared helper so the private definition comes across.
- **Notes PDF.** Duplicate, and publishing from a library item, carry `lessonResources.notesPdf` (`asset` and `driveAsset`) by reference. It points to the source's stored file, `classroomResources/<teacherUid>/<sourceAssignmentId>/<file>` (`functions/classroomFunctions.js:1130`), and its Google Drive copy. If the source's files are ever purged, the copy's notes link breaks. It works today; this is listed, not fixed.

## Built (2026-12-14): option (a), the owner's decision 74

The owner chose (a), and (b) of section 4: every recorded grade stays as it is, with no automatic lowering or regrade. Built by the rules lane on the spine at `5628febc8`.

- **Compile.** `compileAuthoringIntentV5` still puts only the public lab in the package. Beside it, it now returns `labEvaluations`: each lab's private evaluation, keyed by the lab id its public half compiled to. `parseAssignmentBlueprintText` passes it on. The intake hands it to the review just opened, in the teacher's page (`workspaceAssignmentActions.js`, `holdLabEvaluations`). Nothing stores it on the assignment or puts it in the package or its text. It sits in the actions' own chunk, which loads after Home, so no first-load file grows.
- **Publish.** `handleCreateAssignment` writes each lab's definition to `modelingLabDefinitions` in the batch it already commits. It takes the target from the review's `labEvaluations`. For a review opened from a stored assignment, it takes it from the source's own `modelingLabDefinitions/<labId>`.
- **One helper for every copy** (`src/platform/labs/privateLabDefinitions.js`). A library item given to classes and a class added to an assignment both come through publish. Duplicate now writes its copy and the copy's definitions in one batch. Each copy's lab ids are re-pointed (`labIdForCopy`), stay within 120 characters (a short hash past that), and carry the district as the other writes do.
- **Labs published before the fix** keep grading as today. Their stored definitions have no target. A copy carries that definition unchanged and makes up no target. No stored definition or recorded grade is touched, and there is no regrade and no backfill. A fresh review whose lab no longer matches its compile is refused rather than published without its target.
- **Measured** with the real intake, compile, review and publish, and the real grader (`tests/platform/modelingLabPrivateEvaluation.test.mjs`). The case of section 1 (target `k = 5`, answer `k = 0`, complete writing) now scores model accuracy 0 and 50 overall, not mastered. A right model scores 100. A lab authored with no target still scores full accuracy. Nothing a student reads carries the target: the assignment, the package, the review's questions and the grader's reply.
- **Rules** (`firestore.rules` and the draft; `tests/rules/modelingLabDefinitionRules.test.mjs`):
  - A definition is created only in the same commit as its new assignment, under its own id.
  - No browser updates or deletes one.
  - A teacher still reads them, because a copy carries the source's definition over. A student never does.
  - An assignment records no teacher, so "the teacher of that assignment" is any teacher of the caller's district (with the draft enforced). The `copyModelingLabDefinitions` callable of section 3 is not built.
- **The audit's fixes (2026-12-15).**
  - A lab's answer still on a question is taken off it and held on every route: an import the compile refused (opened as written), an answer pasted into a review, a source saved before 2026-08-29 being copied, and the Honors version.
  - A lab whose answer is found nowhere is refused, never published without its target.
  - A setup or question edit that would add an answer to a saved assignment is refused.
  - Two labs that compile to one id with different answers refuse the import, naming both questions. The id still leaves the answer out, so a small target cannot be recovered from the visible id.
  - The routes into a review were checked: paste, upload and the built-in AI author all go through one intake, as does resuming an incomplete draft. A retry after a refused publish finds the review as it was, still holding its answers. Reuse of a stored assignment reads the source's definitions. An edit of a saved assignment writes no definition and refuses an added answer.

