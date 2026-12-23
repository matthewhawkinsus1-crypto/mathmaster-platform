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

## TEST-QUESTIONS-APART-2 and -3

Secure Test questions stay out of practice and live games: the next two parts.

| | -2 | -3 |
| --- | --- | --- |
| Base | main `c9734b4b6bbe`, then SECURE-TEST-ON-HOLD, CORRECTIONS-ON-HOLD, TEST-QUESTIONS-APART, WHOLE-SKILL-IS-READ (tree `249ca8861d76`) | -2 |
| Tree after it | `293cf1aa7488` | `1ce70e9eecae` |
| sha256 | `87cb15b3df38f19e95598b986de4d653d4f582a39e3f054ad97eddd824efb5bf` | `491858d883559645e7a4bc5a56dfb0859e6082b889586b1e0d99dfb176898518` |
| Switch ledger | box (d), a fix. No switch | the same |
| Deploy | **Database rules**, then **Functions** and **Hosting** | **Functions** and **Hosting** |

**Nothing changes for a teacher or a student when these are released.** Two steps come after, and each needs the owner's own yes:

1. Import new Test numbers, once -2 is released. The numbers never go in this repository.
2. Press the button that -3 adds in Administration, once -3 is released. It looks first and says a number. A second button does the work.

**Checks**

- The rules tests: 97 pass, 0 fail. The isolation tables have the new rows. Callable isolation for -2: 5 of 5.
- 9 new tests on the emulator with the real functions, one with a student part way through a Test. The whole My Math Path suite with -2:
  42 of 42.
- Planted faults for -2: 12 of 12 red. For -3: 2 of 2 red so far; seven more run on the emulator now.
- Ledger 0, lint 0, build 0. First load: at most 39 bytes more.
- Full run with both: going now.
