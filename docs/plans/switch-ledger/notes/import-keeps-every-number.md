# IMPORT-KEEPS-EVERY-NUMBER: why the boxes

Box d (always on, a real change): a line written a(x - h) + k is imported as that line, where the import used to drop h. It runs only when a lesson is imported. No stored question is read or changed by it, no switch is behind it, and every committed lesson compiles as before. Proof: `tests/platform/importKeepsEveryNumber.test.mjs`.
