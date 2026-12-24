# The joining-date patches on the main they land on: after polish set A

**Use these.** Base: tree `62ee00308b54` (after #992 and LATE-ANSWERS-ON-RESULTS; see [the Home page](../../teacher-home-truth/after-set-a/README.md)). The files are unchanged from the base before it, `c8c7f3daa0b0`. No code differs from the files already read; one ledger record was joined.

| File | sha256 (first 16) | Tree after, on the base with Home 1 to 8 (`821f6d83c9d9`) | Tree after, on the base alone |
|---|---|---|---|
| `steps-1-and-2a.patch` | `2cbfc54dbff14091` | `990ad2ec8d80` | `7c2dc30b8ad4` |
| `../step-2b-screen-leaves-out-earlier-lessons.patch` | `0f5b79bf343be6d7` | `453605b7561b` | needs Home 6 |
| `../rules-only-the-server-writes-past-classes.patch` | `69f179ab919c2726` | | `5322dc950d32` |

Ledger 0 after each. No patch removes a test. **The full suite of everything of this lane together (`ddd3909d7de5`, on the base before #992) is clean: 25,399 passed, 0 failed, 2 skipped; lint 0; its 7 browser journeys passed.** On this base the whole stack is `4898e61bab39`. Lint (0) and 3,170 related tests (0 failed) were run on the base named just before it, `3641bbfb520f`, where the stack was `ffebee553cc8`; the two bases differ in five files, none of them touched here.
