# Mastered needs a harder question right

Lane page: `docs/handoffs/lanes/mastered-needs-right.md`. Owner's ruling, 2026-12-22: to be called Mastered, a student must get a DOK-3 question RIGHT.

Two switches in `functions/shared/learningDesignSwitches.mjs`, both **off** as shipped: `RECORD_RIGHT_BY_DOK` and `MASTERED_NEEDS_HARDER_RIGHT` (which does nothing without the first).

- **Every hunk is box b.** Off, `tests/platform/masteredNeedsHarderRight.test.mjs` runs 4,000 answer sequences (30,003 answers) through the real scorer and nine real readers after every answer, and holds the digest that `main` `7410a50b033d` gives. With the recording alone on, the same table shows every screen unchanged and the stored entry changed only by `accumulator.rightByDok` and the row field `d`.
- **The build:** with both off, the browser carries two unused argument names in `classifyMasteryStatus` and no branch of the rule.
