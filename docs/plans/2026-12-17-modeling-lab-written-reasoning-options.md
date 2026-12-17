# Modeling Lab: the written reasoning the student is told a teacher will see (options, report only)

Lane `mastery-evidence-fault`, 2026-12-17. Report only: neither option is built.

## What is true on `main` (ab041bd7)

- `submitModelingLab` (`functions/mathPathFunctions.js`, from line 3400) takes the student's `studentHypothesis` (at most 2,000 characters), `studentJustification` (at most 8,000) and `trialHistory` (at most 50 trials), and evaluates them (`functions/lib/labEvaluation.js` `evaluateLabSubmission`: hypothesis and justification completeness, model accuracy, distinct trials).
- It writes the evaluation only (scores, rubric breakdown, trial counts, feedback): to the attempt's marker and ledger in `modelingLabSubmissions` (rules: `allow read, write: if false`, so no screen reads them), and to an evidence event (`modeling: { rubricBreakdown, trialCount, ... }`). **No text the student wrote is stored on the server.** The assignment attempt carries only `{ labId, submissionId }`.
- When the model meets the automatic criteria the student is shown: **"The submitted model met the automatic mathematical criteria. Written reasoning remains available for teacher review."** (`functions/lib/labEvaluation.js:175`, shown by `src/components/labs/modelingLabResultView.js` as the result's detail). The evaluation also sets `humanReviewRecommended` when the lab's rubric weighs the justification; nothing reads it.
- The words survive only as the student's own draft state (`usePersistentToolState('hypothesis' / 'justification')` in the lab player): on the device, and in `studentWorkspaceDrafts` (latest only, under the size caps). No teacher screen reads them; the Response Inspector reads that draft only for its field, table and step rows.

So the sentence is not true today.

## Option A: store the text and show it to the teacher (makes the sentence true)

A new capture. What it touches:

1. **The write.** `submitModelingLab` writes the hypothesis, the justification (and the trial table, if wanted) in the same transaction as the marker, to a new top-level collection, e.g. `modelingLabResponses/{opaqueId(student, assignment, lab, submissionId)}`, one document per attempt (at most `MODELING_LAB_MAX_ATTEMPTS`), bounded by the existing limits (about 10 KB of text). Behind a switch that is off (switch ledger box b until the owner turns it on; turning it on is a visible change, box a).
2. **District stamp.** Written through `districtStampFor` like the marker. Stamping new writes is off as shipped (`stampNewWrites: false`), so as built the record has no district until stamping is on: either the switch requires stamping on, or the district is known some other way (the third audit's point (e) on the capture inventory).
3. **Rules.** A new collection needs its block in `firestore.rules` (and in the district draft rules), cases in `npm run test:rules`, and its deploy needs `firestore:rules`. Either no client read (the teacher reads through a callable), or a teacher read scoped like `studentMasteryProfiles` (`authorizedTeacherEmails`).
4. **Records registries,** each a list with a test that fails when a student collection is missing from it: student deletion and purge (`functions/accountsFunctions.js` collection lists, `functions/lib/admin.js`, `scripts/lib/districtPurge.mjs`), the district export (`scripts/lib/districtExport.mjs`) and data map notes, account combining (`functions/shared/studentAccountMerge.mjs`: move with the student, or stay), class moves (`reauthorizeStudentRecords`, if the teacher read is by email), the pre-production reset list (`PREPRODUCTION_RESET_COLLECTIONS` in `functions/lib/admin.js`, line 107; `src/components/admin/PreproductionReset.jsx` holds only its labels), the tenancy inventory (`tests/platform/tenancy/tenancyInventory.mjs`, where `modelingLabSubmissions` is at line 154) and its fail-closed test, the student deletion seed (`tests/integration/studentDeletion/studentDeletionSeed.json`, which seeds `modelingLabSubmissions` at line 1383) and the deletion coverage test, the rules-coverage test, callable isolation cases if a callable reads it, and the student data inventory.
5. **Retention.** How long the text is kept (the school year, like other attempt records?), and whether anything prunes it.
6. **A teacher view.** Storing it does nothing until a screen shows it: the Response Inspector (`inspectStudentResponse` and its panel) for the lab question, or a lab-specific panel. That is a callable change and a `src/` change, with its own browser check.
7. **The student's draft.** Whether the device draft is cleared after a submit (not checked by the audit).

Size: a server change, a rules change, a new collection on half a dozen registries, a teacher screen. Several days, and an owner decision on retention and on a new kind of student writing being kept.

## Option B: change the sentence so it is true today

1. `functions/lib/labEvaluation.js:175`: replace the second sentence. For example: **"The submitted model met the automatic mathematical criteria."** alone, or **"The submitted model met the automatic mathematical criteria. Your written reasoning was checked for completeness; it is not saved for your teacher."** (the owner picks the words).
2. It is a deployed function's output, so a `functions/` hunk (switch ledger box d, a fix, or a if the owner counts the wording as a visible change) and a functions deploy. No rules, no data, no new collection.
3. Results already stored keep the old sentence: an attempt's marker holds `publicResult` and is returned again on a retried request. Old attempts are not shown again from the marker except on such a retry, so nothing needs repairing.
4. Tests: none pins the sentence today (searched `tests/`); add one that the feedback promises nothing that is not stored (a test that reads the evaluation's feedback and fails on "teacher review" unless the text is stored).

Size: one line, one test, a functions deploy.

## For the lead

B is small and makes the screen honest now; A is a capture with its own decisions and can follow later (if A is built, the sentence comes back with it). The two do not conflict: B first, A when the owner wants teachers to read lab reasoning.
