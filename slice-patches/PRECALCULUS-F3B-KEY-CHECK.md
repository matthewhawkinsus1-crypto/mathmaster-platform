# PRECALCULUS-F3B-KEY-CHECK: delivery note

Tests only: what audit eight owed the printed Unit Circle before `NEW_COURSES` goes on. No app file changes.

- **Base:** `810158ec519c3a364a6de018bbc5c5d579ff69cf` (the head of PRECALCULUS-F3-CIRCLE-ON-PAPER), tree `6ca81088ff08b7027494c0ccf35f6221002b6872`.
- **Patch:** `slice-patches/PRECALCULUS-F3B-KEY-CHECK.patch` (1 commit). `git am` on the base gives the same tree.
- **Head commit:** `fa77132fac405d747a5b2ff8f241989a78ed97b3`; **tree:** `43b0f51a0b76de2189708e6173075e875cf5a99a`.
- **sha256:** `8cae62057c6a201301c765a6398476b3258007a518bf098cae87bfa31821bb77`.

`tests/browser/newCourseWorksheet.mjs` now finds each printed circle by its question's own words and compares it with an answer worked by hand: which marks are filled, where the side ends, how far and which way the curve turns, and which way the arrow points. A student's circle has none of these, and no empty answer box under it.

| Check | Result |
|---|---|
| The driver | passes: student, key and teacher copies, seven circles |
| Planted faults | 5 of 5 red: the next mark filled, the arrow the other way, the side three marks on, an empty box under a student's circle, the wrong angles marked |
| Full platform suite | 22318 tests, 22316 pass, 0 fail, 2 skipped |
| Switch ledger; lint | exit 0; exit 0 |
