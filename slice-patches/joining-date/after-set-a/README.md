# The joining-date patches on the main they land on: after polish set A

**Use these.** Base: tree `e583a335b045` (after #992 and LATE-ANSWERS-ON-RESULTS; see [the Home page](../../teacher-home-truth/after-set-a/README.md)). The files are unchanged from the base before it, `c8c7f3daa0b0`. No code differs from the files already read; one ledger record was joined.

| File | sha256 (first 16) | Tree after, on the base with Home 1 to 8 (`23c7b3b72d40`) | Tree after, on the base alone |
|---|---|---|---|
| `steps-1-and-2a.patch` | `2cbfc54dbff14091` | `05425c28f2a4` | `19f16c0e2f76` |
| `../step-2b-screen-leaves-out-earlier-lessons.patch` | `0f5b79bf343be6d7` | `abe29342a364` | needs Home 6 |
| `../rules-only-the-server-writes-past-classes.patch` | `69f179ab919c2726` | | `9732c060c540` |

Ledger 0 after each. No patch removes a test. The full suite of everything together is queued, on the older base (`ddd3909d7de5`). On this base the whole stack is `bea0598abfac`. Lint (0) and 3,170 related tests (0 failed) were run on the base named just before it, `3641bbfb520f`, where the stack was `ffebee553cc8`; the two bases differ in four files, none of them touched here.
