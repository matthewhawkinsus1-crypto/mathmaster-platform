# Slice patches of the mastery-evidence-fault lane, for the lead to apply

Apply a patch with `git am --committer-date-is-author-date` on a checkout of its base, then confirm that `git rev-parse HEAD^{tree}` equals the tree below. This folder is not for `main`: remove it once the slices are open. No pull request is opened and nothing is deployed by this lane.

| Slice | Base | Slice commit (what `git am --committer-date-is-author-date` gives, committer `Claude <noreply@anthropic.com>`) | Tree | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| MASTERYSTEP | `ab041bd724fc95d716d1c5e3203e5dce07be4168` (`main`) | `8bfe5d5d86f6534f953a1b2c4a42a9630e67fead` | `9a268b076d547a5da11ea633afb5d194f3354d89` | `d630258e79dd91eaa8f15989297c49173b6df1e9d8961703a81f1c618d67f637` | the fix: only an answer builds an evidence event (6 files, +506/−3) |
| MASTERYCOUNT | `ab041bd724fc95d716d1c5e3203e5dce07be4168` (`main`) | `0413ac045b7e7e37726b39adda479891bada44d0` | `17089e08626d99e5509ac58b31ebe702a3464e7a` | `d5c05ec8e23189fa31a7beca7ad5d369b9178e5ae70a959e2bb37bda6020bafd` | the read-only count (5 files) |

The two apply in either order and together without a conflict (MASTERYSTEP then MASTERYCOUNT: tree `afe87442d9a15678aea513af18d16f651d0935ac`). MASTERYSTEP is also the first commit of the lane branch `claude/lane-mastery-evidence-fault`.

## MASTERYSTEP: only an answer builds an evidence event

**What it is.** `functions/shared/submissionIngestion.mjs`, one line and its comment: `buildIngestedAttempt` builds an evidence event only for an `ordinarySubmission`. A `stepSubmission` and a `questionReplacement` build none (a Modeling Lab still writes its own, as before). The write in `gradingFunctions.js` already skips a null event, so the callable's request and response, the receipt and every function definition are unchanged (`node scripts/functions-manifest.mjs --compare origin/main`: 268 and 268, every definition identical).

**Why this shape and not a new key.** An evidence event is one attempt: the mastery trigger scores each question by its latest attempt (`masteryScoring.mjs` `isLater`). A step is not an answer. With a key of its own, a step taken after an answer would be a "later" event with the same attempt number and would replace the answer's score with the step's partial credit. With no event, the step's work still reaches the record (its credit, `stepGrades`), which is what the assignment score reads.

**Also fixed by the same line: question replacement.** An authorized replacement (the DOL "new version": attempts reset to 0 on a new variant) built an event keyed as the new variant's attempt 1 (score 0, status `unattempted`), so the new version's real first answer was never applied. Found while reproducing; reported to the lead before building.

**Tests.**
- `tests/platform/stepEvidenceIngestion.test.mjs` (5): the real client builders, the wire normalizer and the real `buildIngestedAttempt`, each event applied as the trigger applies it (create only, each key once, the real `masteryEventFacts` and `applyMasteryEvent`). A step before the first Check then a correct Check counts a correct first try; steps after an answer leave its event exactly as written (every field, so its misconception fields too); a replacement then a correct answer counts; a question with no steps is unchanged.
- `tests/integration/stepEvidenceMastery.test.mjs` (4, emulator): the same cases through the real `ingestStudentSubmissions` callable and the real `updateMyMathPathMasteryFromEvidence`, each evidence document delivered once, when first created. Runs in `npm run test:challenge-finish` (full-platform-suite.yml).
- `tests/platform/misconceptionEvidencePhase2.test.mjs` test 22: its source-text assertion pinned the old expression. The behaviour it protects ("the ingestion path builds its event through that same builder") still holds, so it is rewritten against that, and mutated (a builder other than the shared one: red).

**On `main` before the fix:** the unit file fails 4 of 5, the emulator file 3 of 4 (the no-step case passes, as it should): "an independent success on the first try: 0 !== 1"; the answer's event rewritten by a step (score 0 → 0.67); a replacement writing a fourth event.

**Mutations, each red and restored:** steps allowed an event again (unit 3 red, emulator 2 red); replacements allowed again (unit 1 red); no event at all (every case red, plus three misconception tests); an event not from the shared builder (test 22 and 7 others red).

**Gate, on the slice (`8bfe5d5d8`, the lane branch's working tree), every step exit 0:**
- `npm run test:platform`, whole: 21,275 tests, 21,273 pass, 0 fail, 2 skipped (the existing two);
- `npm run lint`: 0 errors; `npm run ledger:switches`: one hunk, box d; `npm run build`; `npm run build:firebase`;
- `node scripts/functions-manifest.mjs --compare origin/main`: identical;
- the emulator suites that reach ingestion or the mastery trigger: `npm run test:rules` 389 of 389; `test:challenge-finish` 656 of 656 (every `tests/integration/*.test.mjs`, the new suite among them, with `gradeAuthorityEndToEnd`, `gradeWritesPerSubmit`, `pathIndependentFirstTry` and the mastery backfill); `test:canonical-persistence` 35; `test:warmup-reopen:emulator` 1; `test:my-path-journey:emulator` 10; `test:callable-boundaries:emulator` 73; `test:record-district:emulator` 13; `test:classroom-regrade-report:emulator` 7; `test:account-merge:emulator` 4. All 0 failed.

## MASTERYCOUNT: the read-only count

**What it is.** `scripts/report-step-evidence-mastery.mjs` and `scripts/lib/stepEvidenceMasteryCount.mjs`, its test `tests/platform/stepEvidenceMasteryCount.test.mjs`, and one line each in the operator tool inventory (`operatorToolDefaults`, as `refuses`) and the `--out` writers (`operatorToolPrivacy`). Nothing under `src/` or `functions/`, no ledger record, no workflow change.

- The command: `--project <id> --confirm-project <id>` (typed twice), optionally `--out <new-directory>` and `--page-size <n>`. There is no `--execute`.
- What it reads: the `grades` collection a page at a time (by id), each student's `studentMasteryProfiles` document (`getAll` per page) and, for a student who has one, their `evidenceEvents`. Nothing else.
- What it prints: counts only. Per assignment question and skill: a correct first try the server did not count as correct (`wrongFirstTry`, the harm itself); a first try not correct after steps or a replacement whose score may be the step's (`firstTryUnsure`); a row for a question never answered on its current version (`phantom`); rows that agree; rows it cannot judge; and final answers whose evidence document a later step wrote over.
- With `--out`: one file, 0600, in a new 0700 directory outside the repository: student id, assignment id, question index, skill, verdict. No name is read.

**Why only first tries.** A step before the first answer, or a replacement, creates attempt 1's key (the count is floored at 1); a step between later attempts only writes over an existing document, which mastery had already applied. Mastery scores the final attempt, and an attempt 2 is a new key that overwrote the row correctly, so a row is still wrong only when attempt 1 is the final attempt.

**That it only reads, three ways.** (1) The unit test runs `gatherStepEvidenceCounts` against a database on which every member but `collection`, `doc`, `getAll` and the paged query's `orderBy`, `limit`, `startAfter`, `get` throws and is written down: nothing touched, nothing changed, three pages read. (2) It scans both files: no write member (`set`, `update`, `delete`, `create`, `add`, `batch`, `runTransaction`, `recursiveDelete`, `bulkWriter`, `commit`), no `--execute`, Firestore alone through `openDatabase`. (3) An ad-hoc emulator run (`demo-step-count`): three seeded students, the real command with `--out` and a page size of 2, every document dumped before and after: identical (9 documents); the counts were 1 taken-over first try, 1 phantom, 1 agreeing; the directory 0700 and the file 0600. This run is not a CI suite (it would need its own npm script and a workflow step; not added, to keep the slice off the workflow files).

**Mutation-checked**, each red and restored: a document written during the read; every correct first try counted as taken over; phantoms not counted; overwritten documents not counted; only the first page read.

**Checked on the slice:** its test file, the operator tool inventory, privacy and one-opener tests (35 of 35), and with MASTERYSTEP stacked (64 of 64); `oxlint` on its files: 0 warnings; `npm run ledger:switches`: nothing beyond `main`. The whole platform suite was not run on this slice's own tree.

**Never run against a real project by this lane.** The owner's run is read only, with a viewer role on Firestore.
