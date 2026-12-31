# Pilots: only a pilot's teachers can make or give a check

The owner's yes to Q892. **Nothing here is merged, released or turned on before the owner's yes by number.** It is the last patch of release 2, before the turn-on (`pilot-9-turn-on`), though its folder number is higher.

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `0001-Only-a-pilot-s-teachers-can-make-or-give-a-start-che.patch` | `c12a184ed502316a4ba958ed058c97e620af2bb5` | `56094417bfb8531b503ad35300c6f20ebf4254d2` | `379326d12980a9f4b9c1b9d6e01dcdf915a7f6fece2a49da5e16a4dd0ef2a120` |

- **Who sees the "Pilot check" box:** a teacher of record of a class in a started pilot. Nobody else, and nobody at all before a pilot is started.
- **The server refuses everyone else,** not the screen alone: making a start check or an end check, giving one to a class, and giving one by the class-wide action.
- **A started pilot** is one whose record is written. Once a later record replaces it, the later one's classes count.
- **After a pilot's last week** its teachers still have the box: an end check may be given late, and a check must stay theirs to manage.
- **Somebody else who holds a check,** by a copy of an assessment, sees the box with one choice: make it a Test again. They cannot give it as a check.
- **The main administrator** teaches no class, so the classes the assessment is given to decide.
- **What it costs:** on opening a Test Cycle's controls, one read of the teacher's classes and one of the district's pilots, and only while the report is on.

**Release:** with release 2, functions and website. No rule, index, function or schedule.

**Back out:** take the patch out. Then every teacher of the district has the box again while the report is on.

## Checks

- The checks' own emulator tests: 11 of 11, one new. The new test fails with each of the three gates taken out, one at a time.
- Every Test Cycle emulator test: 310 of 310. Lint: no errors. The switch ledger: every hunk has a box. The data map is up to date.
- The full suite on this tree: running; its result is on `slice-patches/pilots-in-order`.
