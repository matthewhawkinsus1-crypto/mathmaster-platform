# ROW-517: assigning a Library lesson needs a class

Polish walk row 517. No server change, no Firestore read added.

**The integrator, 16:58 UTC: the owner said yes (Q322). Open as #960.** `ROWS-517-194-518-519-520-Q322-notes.patch` lands last there and puts that in the ledger.

**For the owner:** a teacher who presses Save Dates without ticking a class is now told to choose one. Before, the boxes closed as if the lesson had been assigned.

| | |
| --- | --- |
| Patch | `ROW-517-assign-needs-a-class.patch` |
| sha256 | `36997b290ebe83de5176a29682c07c8bd008bcb57ebf4f1dd0bb627cfd500a15` |
| Base | `main` `0d0883f23` |
| Resulting tree | `4dfa70802dde66b4984924a1c6893bbe71d6b3f2` |
| Lands on | `main`. Rows 517, 194, 518, 519 and 520 also apply together, in that order, with nothing to change |

## Old and new words

| Where | Old | New |
| --- | --- | --- |
| Library, Assign to class, Save Dates with no class ticked | Nothing. The boxes closed, and the Library copy took the dates | "Choose a class. Tick at least one class, then press Save Dates again. Nothing is saved yet." The boxes stay open |
| The same, for a teacher with no classes | Nothing | "You have no classes yet. Add a class first, then assign this lesson. Nothing is saved yet." |

Pictures: `ROW-517-shots/`.

## Checks

- `tests/platform/assignNeedsAClass.test.mjs`: 4 pass; on main's code 2 fail. The fourth is the one audit eleven asked for: a lesson a class already has still saves its dates with every class unticked. It fails when the stop is made to fire for every lesson.
- `tests/browser/teacherWorkflow/journeys.mjs`, journey L: passes at 1366 and 390; on main's code 3 findings at each size.
- 2,760 related platform tests pass.
- Ledger exit 0, ledger tests 14 pass, lint 0.
- First load, compressed / written: student Home -27 / 0 bytes, teacher Home -36 / 0, sign-in -6 / 0.
- Full platform suite, on the five rows joined (517, 194, 518, 519, 520; tree `d1aab40969c6` on main `0d0883f23`): 22,293 tests, 22,291 pass, 0 fail, 2 skipped (the two always skipped).


## Not checked

- The message for a teacher with no classes was tested in code, not seen on a screen.
- Dark mode, a real server, a screen reader.
