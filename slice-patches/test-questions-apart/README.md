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
