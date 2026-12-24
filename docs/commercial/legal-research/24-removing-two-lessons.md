# 24. Removing two Algebra II lessons: what it touches

*Research record, 24 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.*

**A list for the lane that cuts the patch. Nothing has been removed.** Checked on `main` at `498674247`.

The two files, both in `teacher-import-jsons/algebra2-honors-module2/`:

- `L1_Operations_on_Polynomials.json`
- `L2_Dividing_Polynomials.json`

## Short answer

- **The website itself does not load either file.** Nothing in `src/` or `functions/` imports them. [CODE]
- **No builder in `scripts/content/` makes them**, so nothing would write them back. [CODE]
- **31 test files fail** when the two files are gone. I ran the tests both ways in a separate copy.
- **6 browser test files load them.** One is shared by the whole teacher test harness, so that harness would not build.
- **Deleting the two files is not enough.** Parts of their text are copied into tests, one fixture and some shared code.
- **Keep the shared recovery code.** Lessons already given to classes may depend on it.

## How this was checked

A script listed every file that names the two lessons, their folder or their question ids, and every test that can reach a lesson file. Then **293 test files** in `tests/platform` and `tests/tools` were run twice: with the lessons, and without them. Three failed both times in my copy, so they show nothing here: `choiceFieldGrading`, `operatorToolDefaults` and `auditSystemsShapes`. Run those three again in a normal checkout.

**Not run:** browser tests, emulator tests, and any test the script did not find a path to.

## Tests that fail

**Built around one of these lessons (8).** They also guard shared code, such as hints, grading and recovery. Give them new questions. Do not just delete them.

- `tests/platform/algebra2DividingPolynomialsLesson.test.mjs`
- `tests/platform/algebra2OperationsOnPolynomialsHints.test.mjs`
- `tests/platform/algebra2OperationsOnPolynomialsLesson.test.mjs`
- `tests/platform/practiceLikeThisPolynomials.test.mjs`
- `tests/platform/recoveryPolynomialDivisionFamilies.test.mjs`
- `tests/platform/recoveryPolynomialFamilies.test.mjs`
- `tests/tools/polynomialWorkshopAddSubtractHints.test.mjs`
- `tests/tools/polynomialWorkshopAreaModelHints.test.mjs`

**Use one of the lessons as an example (11).** Point them at another lesson or a new test question.

- `tests/platform/closedReviewAnswerKeys.test.mjs`
- `tests/platform/contentFixesMarking.test.mjs`
- `tests/platform/hintGuardTerms.test.mjs`
- `tests/platform/honorsImportCheck.test.mjs`
- `tests/platform/honorsImportFilesAssignable.test.mjs`
- `tests/platform/honorsModelingTaskType.test.mjs`
- `tests/platform/kSteps_lessonWorkedSteps.test.mjs`
- `tests/platform/neededForThisAnswerRow.test.mjs`
- `tests/platform/proseChoiceLongestOption.test.mjs`
- `tests/platform/sortCardOrder.test.mjs`
- `tests/platform/syntheticDivisionViewRouting.test.mjs`

**Count or sweep every lesson (12).** Update the pinned lists and totals. Some also check a named question from these lessons.

- `tests/platform/afterLastMiss.test.mjs`
- `tests/platform/algebra2AnswerBoxExamples.test.mjs`
- `tests/platform/assignmentKeyExposureReport.test.mjs`
- `tests/platform/classworkExampleCoverage.test.mjs`
- `tests/platform/divisionReplay.test.mjs`
- `tests/platform/gradingParityRealItems.test.mjs`
- `tests/platform/hintsThatFit.test.mjs`
- `tests/platform/kSteps_answerOnlyInventory.test.mjs`
- `tests/platform/recoveryCoverageReport.test.mjs`
- `tests/platform/toolBackUpSteps.test.mjs`
- `tests/platform/workedExampleSiblingIdentities.test.mjs`
- `tests/platform/writingStandard.test.mjs`

## Browser tests that load the files

| File | Loads | What it affects |
| --- | --- | --- |
| `tests/browser/teacherWorkflow/lessonFixtures.js` | Lesson 2 | **The whole teacher harness**, through `fixture.js`. The demo school uses this harness too. |
| `tests/browser/teacherWorkflow/colleagueClassJourneys.mjs` | Lesson 2 | That journey |
| `tests/browser/feedbackTeachesMain.jsx` | Lesson 2 | 16 browser scripts that open `feedbackTeaches.html` |
| `tests/browser/afterLastMissMain.jsx` | Lesson 1 | `afterLastMiss.mjs` |
| `tests/browser/algebra2PolynomialsLessonMain.jsx` | Lesson 1 | `algebra2PolynomialsLesson.mjs` |
| `tests/browser/algebra2DividingPolynomialsLessonMain.jsx` | Lesson 2 | `algebra2DividingPolynomialsLesson.mjs` |

`tests/browser/teacherWorkflow/dividingPolynomialsPhoneJourneys.mjs` uses Lesson 2 through `lessonFixtures.js`. `tests/browser/everyQuestionRendersMain.jsx` reads the whole folder, so it needs no change to its list of files.

## Lists and records to edit

- `scripts/lib/ciAreas.mjs:57-58`: remove both names.
- `scripts/grading-parity-real-items-review.json:8`: remove the entry for Lesson 1.
- `docs/platform/writing-standard/long-explanations.txt`: rebuild with its own script.
- **Do not edit** `docs/platform/writing-standard/first-list.txt`. A test pins it, and it holds ids and codes, not lesson text. *(Corrected 24 December: this page first said to rebuild it.)*

## Copies of the text

A script looked for runs of ten words or numbers that match the lessons. Many matches are ordinary math phrases, so **a person must look at each file**.

- **Largest:** `tests/platform/fixtures/module2SupportSurfaces.json` (149 matching runs). It is a saved copy of both lessons' hints and examples.
- **Shared code to compare:** `functions/shared/questionFamiliesPolynomials.mjs` (32), `functions/shared/questionFamiliesPolynomialDivision.mjs` (25), `src/platform/supports/workedExample/polynomialVariant.js` (5).
- **Tests with questions typed in:** `honorsModelingTaskType` (23), `polynomialWorkshopDivision` (11), `otherQuestionReferencePreflight` (6), and the tests named after the lessons.
- **Records that describe the lessons:** `docs/handoffs/ALGEBRA2_OPERATIONS_ON_POLYNOMIALS_2026-10-22.md`, `docs/handoffs/ALGEBRA2_DIVIDING_POLYNOMIALS_2026-10-22.md`, two audits dated 28 November, and walkthrough notes in `docs/qa/`.
- **The Thanksgiving packet:** 2 matching runs, both an ordinary phrase about subtracting. It does not look copied.

## Before the patch

1. **Save a private copy of both files** for the teacher whose classes use them.
2. **Keep the question families** in `functions/shared/`. They recognise these questions so a student can get a fresh version for Recovery. Removing them could take that away from assignments already given.
3. **Check pull request #959.** Its branch edits Lesson 2 and the saved fixture, so the two changes will conflict.
4. **Do not break the demo school.** Fix `lessonFixtures.js` in the same patch.

## Suggested order

1. Write new questions of our own for the tests, under the [lesson rule](25-writing-our-own-lessons.md).
2. In one patch: delete the two files, move the tests to the new questions, replace the fixture, and edit the lists.
3. Run the full tests, browser tests included.
4. Later, add two complete lessons of our own on the same standards, A2.7B and A2.7C.

**What removal cannot do:** old versions stay in the repository's public history. Changing that means rewriting history, which is a separate decision for the owner.
