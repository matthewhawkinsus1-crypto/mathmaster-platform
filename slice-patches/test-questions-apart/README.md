# TEST-QUESTIONS-APART

Secure Test questions stay out of practice and live games. Asked for by the integrator.

**Nobody imports new Test numbers until this is on main and released.**

| | |
| --- | --- |
| Base | main `c9734b4b6bbe`, alone. It also applies on SECURE-TEST-ON-HOLD and the other patches that wait here |
| Tree after it | `3edf62d08a7a` |
| sha256 | `e7dbce99d0fd4106fbc54f4ca70ad3e8fa7f91d393c176c1b9238e4b73432c5c` |
| Switch ledger | box (d), a fix. No switch |
| Deploy | **Functions** and **Hosting** |

**To know before merging**

- Students see no difference. Every skill keeps the practice questions it had.
- A live game made before the release that holds such a question cannot open that round. The teacher cancels it and starts another.
- Tests, Retests and Corrections read their questions as before. Whether Corrections should wait during the hold is the owner's to say.

**Checks**

- 13 new tests on the emulator, with the real functions, practice and live games driven from start to finish. They run in the emulator
  suite CI already has for My Math Path, so no workflow line is needed.
- 6 new unit tests. 8 of 8 planted faults red on the emulator, and each red in the unit tests too.
- Ledger 0, lint 0, build 0. First load: at most 37 bytes different.
- Full run: clean on 23 December, with all these patches together (the fourteen, SECURE-TEST-ON-HOLD, CORRECTIONS-ON-HOLD, ODD-ROOT-POWERS, WRITE-IT-AS-A-ROOT and TEST-QUESTIONS-APART), tree `ae21f48092f3`: 22,350 tests, 22,348 pass, 0 fail, 2 skipped (the Classroom emulator).
- Emulator suites on that tree: every integration file 714 of 714, My Math Path 25 of 25, callable isolation 5 of 5, path release 4 of 4.
- Audit four: TAKE. Audit ten: TAKE. Nothing owed.
- The stored coverage counts change only when the administrator rebuilds the coverage.

## TEST-QUESTIONS-APART-2 and -3

Secure Test questions stay out of practice and live games: the next two parts.

| | -2 | -3 |
| --- | --- | --- |
| Base | main `c9734b4b6bbe`, then SECURE-TEST-ON-HOLD, CORRECTIONS-ON-HOLD, TEST-QUESTIONS-APART, WHOLE-SKILL-IS-READ (tree `249ca8861d76`) | -2 |
| Tree after it | `7e67516a75a8` | `a70f8c957435` |
| sha256 | `f9ff46c0ced929db5529c3e05b2528d09ee8808e5e7d294c73805249e5c056a9` | `3c01b20990f2a6860c15b62ce2a2c7685b460e9020c1474e3f5debd79526aa09` |
| Switch ledger | box (d), a fix. No switch | the same |
| Ledger files | Written for the whole set, in this order. If an earlier patch merges by itself, write them again | the same |
| Deploy | **Database rules**, then **Functions** and **Hosting** | **Functions** and **Hosting** |

**Nothing changes for a teacher or a student when these are released.** Two steps come after, and each needs the owner's own yes:

1. Import new Test numbers, once -2 and -4 are released, and while no Test is open. The numbers never go in this repository.
2. Press the button that -3 adds in Administration, once -3 is released. It looks first and says a number. A second button does the work.

**Checks**

- The rules tests: 97 pass, 0 fail. The isolation tables have the new rows. Callable isolation for -2: 5 of 5.
- 17 new tests on the emulator with the real functions, one with a student part way through a Test. The whole My Math Path suite with all
  three: 53 of 53.
- Planted faults: 14 of 14 red for -2, 17 of 17 red for -3.
- The two buttons were pressed in a browser on a practice copy, at 1100 and 390 wide.
- Ledger 0, lint 0, build 0. First load: at most 29 bytes more.
- Audit four on -2: TAKE, once the full run is clean. -3 was cut again after their first two readings. -4: TAKE, once the full run is clean.
- Full run on the cut before (tree `a65577dccb19`), clean: 22,233 tests, 22,231 pass, 0 fail, 2 skipped (the Classroom emulator). Every
  integration file 714 of 714, My Math Path 49 of 49, callable isolation 5 of 5, rules 453 of 453, callable boundaries 108 of 108.
- Audit ten: one change asked for on -2, made in this cut. A full run on this cut (tree `f8fdf03d19fa`) is going now.

## TEST-QUESTIONS-APART-4

The import refuses a known secure Test question that is not marked as one (`activityRole` must be `test`). It names it and stores nothing.

| | |
| --- | --- |
| Base | -3 (tree `a70f8c957435`) |
| Tree after it | `f8fdf03d19fa` |
| sha256 | `fa5e4239eb61cf25423b646b78a2fe05bb69bc60a2f55b94b588b6f683622100` |
| Switch ledger | box (d), a fix. No switch |
| Deploy | **Functions** and **Hosting** |

**Whoever imports new numbers checks the mark first.** The server knows the questions it has seen. It cannot know a new question id, so a
new one without the mark would be stored as practice.

One new test, 2 of 2 planted faults red, ledger 0, lint 0. Release it before any import.
