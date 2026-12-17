# Lane: mastery-evidence-fault (status)

Branch `claude/lane-mastery-evidence-fault`. Base `main` `ab041bd724fc95d716d1c5e3203e5dce07be4168`. Nothing merged, deployed or run against a real project. No pull request.

## Where things are

| Task | State | Where |
|---|---|---|
| 1. Reproduce, and say what it touches | **Done, reported to the lead** before building | below, "The fault" |
| 2. The fix, one commit on `main` | **Done**: commit `8bfe5d5d8` (first commit of this branch), `slice-patches/MASTERYSTEP.patch` | `slice-patches/README.md` |
| 3a. A read-only count | **Done**: `slice-patches/MASTERYCOUNT.patch` (commit `0413ac045` on the same base, not on this branch's history) | `slice-patches/README.md` |
| 3b. The repair, on paper | **Done, for the owner's decision.** Not built | `docs/plans/2026-12-17-mastery-step-evidence-repair.md` |
| 4. Modeling Lab written reasoning | **Report only**: two options | `docs/plans/2026-12-17-modeling-lab-written-reasoning-options.md` |

## The fault (task 1)

**Reproduced on `main`**, through the real server path: the emulator suite `tests/integration/stepEvidenceMastery.test.mjs` drives the real `ingestStudentSubmissions` callable and delivers each evidence document to the real `updateMyMathPathMasteryFromEvidence` once, when first created. On `main`: 3 of 4 fail for the fault's reason; the question with no steps passes. In-process, the step's event and the real first answer's event have the same key; the step's carries `{ score: 0.33, isCorrect: false, status: 'attempted' }` (its step credit: not always 0).

**Wider than the audit said: question replacement.** An authorized replacement that resets the count (only the DOL "new version", `clearHistory`; an ordinary replacement keeps the count and its event got its own key, applied as a 0 until the next answer) builds an event keyed as the new variant's attempt 1 (score 0, `unattempted`); the real first answer on the new version is never applied.

**Only first tries.** The key's attempt number is floored at 1, so only a step before the first answer (or a replacement) creates a key. A step between later attempts writes over the previous answer's document, which mastery had already applied. Mastery scores the final attempt and an attempt 2 is applied, so the profile stays wrong only for a question whose first try is its final attempt.

**Which question types.** Every one whose workspace reports steps through `handleStepGrade`: `stepAlgebra` (equations; inequalities through the relation workspace; intercepts), the legacy `algebra`, and `literal` questions that open the step workspace.

**Which surfaces.** Ordinary, non-secure assignments, every section role (warm-up, classwork, DOL, practice, review), including the same envelopes replayed by draft recovery. **Not:** secure assignments (refused whole), My Math Path, Live Challenge, Section Recovery and Recovery Practice (their step records stay local), late practice, teacher preview, Modeling Lab. The deadline finalizer builds an event only for a real answer.

**Since when.** 2026-09-14, pull request #245 (`7cd4e51cc`, "restore canonical student persistence"): the server began building an event for every kind it ingests. Before it, only the browser's answer path built events, never its step path. Valid steps never spent a try, even before D1 (`f82a1abe0`). The create-only trigger and its application markers are older.

**What people see.**
- The server's row alone is read by: the teacher's Texas Standards dashboard ("server record" column and its CSV), the Path's routing (`submitPathResponse`) and adaptive rigor (`issueNextQuestion`), the weekly freeze inputs, mastery history (growth over time) and the growth rewards minted from it.
- The student's own screens (the wheel, skill card, Path map, Recommended, locks, Challenge, retention) read the more favourable of the server row and the assignment record; the assignment record is right, so they are masked unless the server side is the higher one for that skill.
- The browser's own evidence readers (My Math Path, the weekly planner explainer, the roster) read the documents as they are now: right after "step, then answer" (the answer wrote over the step), wrong after "answer, then step".
- Misconception codes: no classifier runs today on the types that take steps (no classifier of any kind covers stepAlgebra, algebra or literal), so none were lost; what a step erased was the answer's whole document.

## The fix (task 2)

Only an `ordinarySubmission` builds an evidence event. Not re-keyed: a step is not an answer, and with its own key the "latest attempt wins" rule would let a later step's credit replace the answer's score. Details, tests, mutations and the gate: `slice-patches/README.md`.

**Gate on the fix, every step exit 0:** `npm run test:platform` whole: 21,275 tests, 21,273 pass, 0 fail, 2 skipped. `npm run lint`: 0 errors. `npm run ledger:switches`: one hunk, box d. `npm run build`, `npm run build:firebase`. Functions manifest against `origin/main`: identical. Emulator suites: `npm run test:rules` 389 of 389; `test:challenge-finish` 656 of 656 (every `tests/integration/*.test.mjs`, the new suite among them, with `gradeAuthorityEndToEnd`, `gradeWritesPerSubmit`, `pathIndependentFirstTry` and the mastery backfill); `test:canonical-persistence` 35; `test:warmup-reopen:emulator` 1; `test:my-path-journey:emulator` 10; `test:callable-boundaries:emulator` 73; `test:record-district:emulator` 13; `test:classroom-regrade-report:emulator` 7; `test:account-merge:emulator` 4. All 0 failed.

**Not run:** the browser workflows (Playwright journeys) and the other emulator suites not listed above (they do not reach ingestion or the mastery trigger); the whole platform suite on MASTERYCOUNT's own tree.

## For the lead

1. MASTERYSTEP is ready to apply. Deploy is functions only; until it is deployed, new damage continues.
2. Then the owner's read-only count (MASTERYCOUNT), then the repair decisions on the design page.
3. Modeling Lab: option B (change the sentence) is one line and a functions deploy; option A is a new capture.

## After the third audit's read of 8e933f43 (2026-12-17)

The audit confirmed both pages' facts and asked for changes, now made: the reset is the DOL replacement only; no classifier of any kind covers the step types; the repair must make the rescoring backfill honour it (rows have three writers); two owner decisions added (deploying the fix; the overwritten evidence documents); Option A's registry list completed (tenancy inventory, deletion seed and coverage, rules coverage, `PREPRODUCTION_RESET_COLLECTIONS`).

## Re-cut on the first audit's verdicts (2026-12-17, in progress)

Both slices re-cut on `main` `ab041bd72`, one commit each: MASTERYSTEP `44ebac2ce` (+ the Modeling Lab pin), MASTERYCOUNT `659ed4323` (stdout names no id; existing `--out` refused; checkout and deployed commits printed; every district, no filter; and paging by document id, a defect the whole suite found). `slice-patches/` holds the re-cut patches; the first cut (`8bfe5d5d8`, `0413ac045`) is superseded. The repair page adds the question in flight at deploy. The stacked gate was stopped when the priority changed (see below).

## Owner's position and the second re-cut (2026-12-17)

The owner: the mastery repair is redundant while the fresh-start purge removes the old data. So no repair tool is built; MASTERYCOUNT stays a patch on file (its audit changes were in hand and are in it); the repair page stays a plan, with the owner's position as its first line. MASTERYSTEP alone is the priority: re-cut on `main` `92258ee18` (commit `4cfb2daae519e4f8190b61be18ef1003da12bcf3` as `git am --committer-date-is-author-date` gives it, tree `4482def9620113767dc58002d44854afc5ca1ed6`; the cut on `b9349ae34` was superseded when #812 merged). **Gate on the second re-cut (`92258ee18` + MASTERYSTEP, tree `4482def96`), every step exit 0:** `npm run test:platform` whole: 21,284 tests, 21,282 pass, 0 fail, 2 skipped (the existing two), the new Modeling Lab test among them; `npm run lint`: 0 errors; `npm run ledger:switches`: one hunk, box d; `npm run build`; `npm run build:firebase`; `npm run test:rules` 389 of 389; `test:challenge-finish` 656 of 656 (the step evidence emulator suite among them); `test:canonical-persistence` 35; `test:callable-boundaries:emulator` 77; `test:warmup-reopen:emulator` 1; `test:my-path-journey:emulator` 10; `test:record-district:emulator` 13; functions manifest against `origin/main` (`92258ee18`): every definition identical. Not run: the browser workflows, and the emulator suites that do not reach ingestion or the mastery trigger.
