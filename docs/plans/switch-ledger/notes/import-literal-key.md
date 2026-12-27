# SOLVELITERAL-KEEPS-ITS-KEY: why the boxes

Box d (always on, a real change): a question the import used to store wrongly is stored right. It runs only when a lesson is imported. No stored question is read or changed by it, no switch is behind it, and no committed lesson has the shape, so every one of them compiles as before.

Proof: `tests/platform/literalImportKeepsItsKey.test.mjs`. The owner's read-only count of questions already stored is `scripts/report-literal-questions-without-a-key.mjs`; repairing them is his choice.

No lesson committed here uses `solveLiteral`, and the authoring card for it must stay off until LITERAL-SAME-ALGEBRA is on main (`literal-same-algebra.md`): until then a right formula written another way is marked wrong.
