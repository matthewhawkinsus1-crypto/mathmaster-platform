# Pilots: only a pilot's classes can have a check

The owner's yes to Q892, in the integrator's narrower reading. **Nothing here is merged, released or turned on before the owner's yes by number.** It is the last patch of release 2, before the turn-on (`pilot-9-turn-on`), though its folder number is higher.

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `0001-Only-a-class-in-a-started-pilot-can-have-a-start-che.patch` | `c12a184ed502316a4ba958ed058c97e620af2bb5` | `a54df087b340857e46582474c13bfe30b90628ce` | `b8108a7691463c5114595aadf12feb00476f88c19b4c255fde91e3ecffb332db` |

- **Where the "Pilot check" box shows:** only on a Test Cycle given to classes that are all in a started pilot. Not on one of the same teacher's other classes, not on one that a pilot class and another class share, and nowhere before a pilot is started.
- **The server refuses the rest,** not the screen alone: making a check, giving one to a class or to named students, and adding a class or a student to one, if a class outside the pilots is in it. So a real Test of another class cannot be taken out of the gradebook this way.
- **A started pilot** is one whose record is written. Once a later record replaces it, the later one's classes count.
- **After a pilot's last week** its classes can still have a check: an end check may be given late.
- **Somebody who holds a check for another class,** by a copy of an assessment, sees the box with one choice: make it a Test again. They cannot give it as a check.
- **The main administrator** is held to the same rule.
- **If a corrected pilot leaves out a class that already has a check:** the teacher can still open its results. After a reset it cannot be given to that student again.

**Release:** with release 2, functions and website. No rule, index, function or schedule.

**Back out:** take the patch out. Then every teacher of the district has the box again while the report is on.

## Checks

- The checks' own emulator tests: 12 of 12, two new. A new test fails with each of the seven gates taken out, one at a time.
- Every Test Cycle emulator test: 311 of 311. Lint: no errors. The switch ledger: every hunk has a box. The data map is up to date.
- The full suite on this tree: running; its result is on `slice-patches/pilots-in-order`.
