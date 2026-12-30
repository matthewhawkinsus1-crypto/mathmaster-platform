# Pilots, eighth patch: the command that starts a pilot

**The owner said yes to building it (Q888, 30 December 2026). Placing it and using it on the live site each wait for his yes by number.** One patch. It goes on after the seventh pilot patch (`slice-patches/pilot-7-monday-command`).

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `0001-Start-a-pilot-from-the-terminal.patch` | `7ee99bdaccfb3b79928bdf3d3dbaadc7487f455b` | `90bd3c8fd953f79f259a01df7224921276e4ff41` | `6bef048499b5e7f856639333d8fe127e83c0ee9cc188eb351dff388d5354f9e1` |

**What it does:** writes a pilot's record, once: its first and last weeks, the weeks with no school, its classes, and the share of students it aims to have active. No student is in it. The function `createPilot` writes the same record.

1. The first run says what the record would hold, in counts, and writes nothing. The forms of the command are at the top of `scripts/start-pilot.mjs`.
2. The same command with `--execute`, the plan's code, your name and a folder for the receipt writes it.

- **The record cannot be changed afterwards,** and the first run says so. A correction is a new pilot that names the one it replaces, with a reason. The reason is kept as typed, so put no person's name in it.
- **It says counts only:** "class-2: about 15 students now". A class under 10 is said to be one whose weeks would print "not shown". Class IDs are said only when asked, or when one that was typed is wrong.
- **It refuses** a class that does not exist, is archived or is another district's. The function would take a mistyped class, and every week would then leave it out without a word.
- It also refuses a skipped week that is not a Monday of the pilot, a pilot already written, and everything the Monday command refuses.

**What a student or teacher sees:** nothing. **Release:** the command needs the pilot report's functions released with it. No rule, index, new function or schedule. **Back out:** do not run it.

## Checks

- The real command and the pilot report's functions against the database emulator: five new tests. One writes the record with the command, then with the function, and compares the two.
- Lint: no errors. The switch ledger: every hunk has a box.
- The rest, on all eight patches together: see `slice-patches/pilots-in-order`.
