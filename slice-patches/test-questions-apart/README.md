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

## On today's `main` (24 December): -2, -3 and -4

`main` is `df50a21a8` (tree `1219022437d2`), with TEST-QUESTIONS-APART and WHOLE-SKILL-IS-READ on it (#957). The trees further down are older.

| Order | Patch | sha256 | Tree after it | Against the cut the audit read |
| --- | --- | --- | --- | --- |
| 1 | -2 | `5c08ac70d695` | `ed00d92b1a17` | the same file |
| 2 | -3 | `1c657efff6cb` | `2c935bb0e989` | one line of one test, and one word on the server |
| 3 | -4 | `d310dfc2e439` | `93d80ae6784f` | the same file |

**The one line.** A test counts the server's functions. `main` gained one since, and -3 adds one, so the right count is 254, not 253. Ledger 0 after each, lint 0. 

**The one word.** The first full run had one red test. `main` has a new rule: each action in the administrators' log must be known to be about a student, or not. The entry -3 writes, `test_questions_removal_started`, was on neither list. It names the question bank, never a student, so it is now on the "no student" list. The first cut (`9275a20b84ce`) must not be used.

**Full run on `93d80ae6784f`: clean.** 22,898 tests, 22,896 pass, 0 fail, 2 skipped (the Classroom emulator). With the emulator: My Math Path 53 of 53, callable isolation 5 of 5, rules 481 of 481, challenge finish 710 of 710, callable boundaries 132 of 132. Build 0. **Audit four: take on all three, waiting only for this run.** They land together. The preview lane's STUDENT-PURGE-SPEED changes one of the same ledger files: whichever lands second is cut again. The owner's yes (Q326) is to merge only. The release, the import and the button each need their own yes.

## TEST-QUESTIONS-APART-2 and -3

Secure Test questions stay out of practice and live games: the next two parts.

| | -2 | -3 |
| --- | --- | --- |
| Base | main `dc8f618d28a3` with #957 merged (TEST-QUESTIONS-APART, then WHOLE-SKILL-IS-READ; tree `1cbb78ec1252`) | -2 |
| Tree after it | `19e69e082dc2` | `20c64aecb20d` |
| sha256 | `5c08ac70d695788de5202413a35cea96d91ed22f12187f35d1e3874c413bcb6c` | `c9351909dc350b62d1a69c8651232209ca9b6d3e8618e5c77b39399d1f4b242d` |
| Switch ledger | box (d), a fix. No switch | the same |
| Ledger files | Written for a main that holds #957, with -2, -3 and -4 in one pull request. They fail before #957 is merged. If -2 merges by itself, write them again | the same |
| Deploy | **Database rules**, then **Functions** and **Hosting** | **Functions** and **Hosting** |

**Nothing changes for a teacher or a student when these are released.** Two steps come after, and each needs the owner's own yes:

1. Import new Test numbers, once -2 and -4 are released, and while no Test is open. The numbers never go in this repository.
2. Press the button that -3 adds in Administration, once -3 is released. It looks first and says a number. A second button does the work.

**Importing a file again brings back any question in it that was withdrawn,** as it does today. To keep one withdrawn, take it out of the
file, or withdraw it again after the import.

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
- Audit ten: one change asked for on -2, made in this cut. The code is the same in the cut for #957; only the
  ledger files moved. **A full run on it (tree `65a372ddbb53`) is clean:** 22,333 tests, 22,331 pass, 0 fail,
  2 skipped (the Classroom emulator). Every integration file 710 of 710, My Math Path 53 of 53, callable isolation 5 of 5, rules 481 of
  481, callable boundaries 108 of 108. On main `6cfea1a5890e` all apply cleanly (tree `acbbdb097690`), and My Math Path is 53 of 53.
- Audit four and audit ten on all three, the withdrawal fix included: TAKE, once the full run is clean. It is.

## TEST-QUESTIONS-APART-4

The import refuses a known secure Test question that is not marked as one (`activityRole` must be `test`). It names it and stores nothing.

| | |
| --- | --- |
| Base | -3 (tree `20c64aecb20d`) |
| Tree after it | `65a372ddbb53` |
| sha256 | `d310dfc2e439cd16562fd2cbb5c6e092e855ea9bdd6bd1e48266ed39ab1d0a7a` |
| Switch ledger | box (d), a fix. No switch |
| Deploy | **Functions** and **Hosting** |

**Whoever imports new numbers checks the mark first.** The server knows the questions it has seen. It cannot know a new question id, so a
new one without the mark would be stored as practice.

One new test, 2 of 2 planted faults red, ledger 0, lint 0. Release it before any import.
