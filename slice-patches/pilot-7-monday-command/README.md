# Pilots, seventh patch: the Monday command

**The owner said yes to building it (Q835, 30 December 2026). Placing it and using it on the live site each wait for his yes by number.** One patch. It goes on after the fifth pilot patch (`slice-patches/pilot-5-growth`).

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `0001-The-Monday-command-store-a-pilot-s-ended-weeks-from-.patch` | `6bbb26eeff1de42e0dd4c5096e8bf37c6067b2e7` | `a5fca319ec2d2eafbc2d156ae047f59476162e24` | `c83072874f860e685f353cb5e7105fad8b218f106cde06c70427c56c468d3a9e` |

**What it does:** counts a pilot's ended weeks and stores them, and its growth once every week is stored. It is run each Monday, in two steps:

1. `node scripts/store-pilot-weeks.mjs --project <project> --confirm-project <project> --district <district> --pilot <pilot>` says what would be stored, in counts, and writes nothing.
2. The same command with `--execute`, the plan's code, your name and a folder for the receipt stores it.

- **It is the function's own code.** `storePilotWeeks` and the command now run the same file, so they read and write the same records.
- **It says counts only,** as the report prints them: "about 75", "fewer than 10". Classes go by their keys (class-1). A class's ID is said only when asked (`--show-class-ids`). No student, teacher or class name.
- **What cannot be undone is said first.** A stored week and the growth are each written once. When growth would be counted, the first step says so in capitals. Growth is never counted in the run that stores the last week, by the command or by the function: that run's first step could not have said it. It is counted in the next run.
- **It refuses** while the pilot report is off for the district, when something changed since the first step, and on the live site when this computer's copy is not exactly what is released.

**What a student or teacher sees:** nothing.

**Release:** the function's code moved to a file of its own, so it goes out with the pilot report's functions. No rule, index, new function or schedule. **Back out:** do not run it.

**Starting a pilot,** once for each, is the eighth patch.

## Checks

- The real command and the pilot report's functions against the database emulator: 48 of 48, six of them new. The growth tests now store the weeks first, then count, because growth waits for the next run. One runs the command, then the function on the same records, and compares every record in the database.
- Lint: no errors. The data map is up to date. The switch ledger: every hunk has a box.
- The tests every operator tool is held to, and the pilot, district and tenancy tests round it: 858 of 858 before growth was moved to the next run. One of them lists the files that may load the report; it now names the shared file too, and holds that only the functions and this command load it.
