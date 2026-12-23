# ROW-517: assigning a Library lesson needs a class

Polish walk row 517. Waits for the owner's yes. No server change, no Firestore read added.

**For the owner:** a teacher who presses Save Dates without ticking a class is now told to choose one. Before, the boxes closed as if the lesson had been assigned.

| | |
| --- | --- |
| Patch | `ROW-517-assign-needs-a-class.patch` |
| sha256 | `de315e7f53ccaefd64e4501b44c6a7fdb5f2d266d0ff90165004e431f5d1076c` |
| Base | `main` `0d0883f23` |
| Resulting tree | `29a3171f56814d8a8891962e527c30964b899343` |
| Lands on | `main`. Rows 517, 194, 518, 519 and 520 also apply together, in that order, with nothing to change |

## Old and new words

| Where | Old | New |
| --- | --- | --- |
| Library, Assign to class, Save Dates with no class ticked | Nothing. The boxes closed, and the Library copy took the dates | "Choose a class. Tick at least one class, then press Save Dates again. Nothing is saved yet." The boxes stay open |
| The same, for a teacher with no classes | Nothing | "You have no classes yet. Add a class first, then assign this lesson. Nothing is saved yet." |

Pictures: `ROW-517-shots/`.

## Checks

- `tests/platform/assignNeedsAClass.test.mjs`: 3 pass; on main's code 2 fail.
- `tests/browser/teacherWorkflow/journeys.mjs`, journey L: passes at 1366 and 390; on main's code 3 findings at each size.
- 2,760 related platform tests pass.
- Ledger exit 0, ledger tests 14 pass, lint 0.
- First load, compressed / written: student Home -27 / 0 bytes, teacher Home -36 / 0, sign-in -6 / 0.
- Full platform suite: queued, not run yet.


## Not checked

- The message for a teacher with no classes was tested in code, not seen on a screen.
- Dark mode, a real server, a screen reader.
