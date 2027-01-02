# Mastered needs a harder question right

Lane page: `docs/handoffs/lanes/mastered-needs-right.md`. Owner's ruling, 2026-12-22: to be called Mastered, a student must get a DOK-3 question RIGHT.

Two switches in `functions/shared/learningDesignSwitches.mjs`, `RECORD_RIGHT_BY_DOK` and `MASTERED_NEEDS_HARDER_RIGHT` (which does nothing without the first). Both came **off**.

**`RECORD_RIGHT_BY_DOK` on, as a patch of its own (box a; Q912).** From then on, each skill's record also keeps how many questions the student got right at each DOK level. Nobody sees a change: no level, no number and no screen. It counts from the day it goes on; answers given before that day are not counted. `MASTERED_NEEDS_HARDER_RIGHT` stays off. To turn it back: the constant to false and a release; the counts already kept are then not read.

- **Every hunk is box b.** Off, `tests/platform/masteredNeedsHarderRight.test.mjs` runs 4,000 answer sequences (30,003 answers) through the real scorer and nine real readers after every answer, and holds the digest that `main` `7410a50b033d` gives. With the recording alone on, the same table shows every screen unchanged and the stored entry changed only by `accumulator.rightByDok` and the row field `d`.
- **The build:** with both off, every built file is byte for byte `main`'s (patch 3; patch 1 alone carries two unused argument names in `classifyMasteryStatus`).
- **The assignment average shows Secure at most** (the owner, "Yes to 167", 2026-12-22), behind the same switch. Off, `tests/platform/assignmentAverageSecureAtMost.test.mjs` builds 600 students with both records and holds every reader of the better of the two to the digest `main` `53cb8403c` gives.
