# GEOMETRY-B2-PROOF-LINES: delivery note

The owner's Q200, behind `NEW_COURSES`, which ships **off**: a proof asks the student to name the earlier lines each step uses, and the teacher can turn that off for an assignment. On top of `PRECALCULUS-E-EXACT-ANSWERS`.

- **Base:** `72ff0b1c7e0a32f5ceb2b4038ff373a1176be88d` (the head of PRECALCULUS-E), tree `4a4930af868e5bf936281fe5416bbea080014401`.
- **Patch:** `slice-patches/GEOMETRY-B2-PROOF-LINES.patch` (5 commits). `git am` on the base gives the same tree.
- **Head commit:** `527e79ea4c03e5412549dc6e6d29c978ab3bfee2`; **tree:** `fc8101acbe5cc81b6f06f02fb9eeba249d2b2ed1`.
- **sha256:** `03cce235b99733ddc05ac0f5aad8e392d4f486c5ef9305398a0ba2291c8a7181`.

## What a teacher and a student see

- **Pre-Flight** has one tick, "Students name the earlier lines each step uses". It is on unless the teacher turns it off, and it shows only when the assignment has a proof to write.
- **Off,** the line numbers are gone and the student reads: "You do not have to say which earlier lines it uses this time. They must still come above it."
- **Correction, 2026-12-23 (audit eight):** the tick says it cannot change once a student has started. In Assignments it can, because main's guard on question changes does not fire there. PRECALCULUS-E2-AUDIT-FIXES takes the sentence out.

## One choice for the owner

The ruling says a relaxed step is "graded on statement and reason only". **One rule was kept: what a step needs must still be somewhere above it.** Without that rule, a student could write only the last line, "the triangles are congruent, SAS", and the whole proof would be marked right. The student never has to say which lines those are.

The integrator has ruled to keep it, open to the owner's overrule. If the owner wants no order rule at all, it is one line in `proofMath.mjs` (`reasonWith`), and the words on the screen and in Pre-Flight.

## For the grading audit

The setting is `nameLines: false` on each `writeProof` question, so the lesson, the server and My Math Path all read it from the question they mark. Nothing else about the question changes.

| Work | Asked for (default) | Turned off |
|---|---|---|
| right statements and reasons, no lines named | the steps that use a line are wrong | right |
| a step above something it needs | that step is wrong | that step is wrong |
| only the last line | wrong | wrong |
| another reason, a statement written twice, a decoy | wrong | wrong |
| lines named before the teacher turned it off | counted | ignored |

A value that is not true or false, or the setting on an ordering or linking question, is refused in Pre-Flight. No question in use names the tool, so no mark in use can change.

## With BLANK-SUBMIT-SPENDS-NO-TRY

`declarations/proofBuilder.mjs` now has `blank: { ignore: [] }`, which is what that lane calls `ANY_ENTRY`, written out because its file is not on this base. Until that lane lands, the field is passed over. Run against that lane's own `blankWork.mjs`: each of the three screens as it opens is blank, and one thing entered on any of them is not. Its test also needs an opening question for each mode once the switch is on; that is not here.

## What ran

| Check | Result |
|---|---|
| Off build against main with the three other lanes' patches PRECALCULUS-E names | all 782 files of `dist/` byte for byte the same (all but Vite's own manifest) |
| Full platform suite, on the final commit's code | 22,222 tests, 22,220 pass, 0 fail, 2 skipped |
| Switch ledger | exit 0; every hunk box (b) |
| Lint, first-load budget | exit 0; within baseline |
| Planted faults | 14, all red |
| Browser, keyboard only (`tests/browser/proofBuilder.mjs`) | pass: a proof with the setting off at 1366x768 and 390x844, authored and issued; and the tick itself at 390x844, on, off and on again |

## Not done, not checked

- The tick was driven on its own page, not inside the whole Pre-Flight window.
- The AI that writes questions is told to leave the setting out; the teacher decides it.
- No emulator, deploy or production project. No teacher or student has tried it.
