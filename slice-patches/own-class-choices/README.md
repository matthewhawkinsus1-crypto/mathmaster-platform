# Only a class's own teacher changes its Path, pacing and skills: the patches

The page: `docs/handoffs/lanes/own-class-choices.md`. Part 01 is behind `OWN_CLASS_CHOICES`, which is off. It goes on after step 5.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: step 5's end tree) | | `4eca4d019389146cca93b7faceda6ddf141d618c` |
| `01-own-class-choices.patch` | `0aec3721751e03425373c2075657c4a73ce4b016db91ecb98cd9dbaa58e8dc61` | `a4f3a88cb3e533759ac4660c846317b9dd0d2d62` |
| `02-own-class-choices-rules.patch` | `a8cc8b198d9ad78584a9de4d308227faf6cf3dc25c63792d313c72c6364b7e0e` | `f93c77a09a78299e0c16e2349dfb63fce9dc99f7` |

## The order matters

**Part 02 has no switch: it acts as soon as the rules are released.** Hold it until part 01 is switched on and no older page is open. Before that it would refuse every teacher's save of these three settings.

With both live, a co-teacher who is not the class's teacher of record can no longer change them.

## Results

The code of both parts is the same as in the cut before; this cut puts it on the new steps 4 and 5, and the page says how it meets the rules lane's own-copy settings.

| Check | Result |
|---|---|
| Full platform suite | not run on this tree alone; it ran on step 3's end tree, which holds all of part 01 |
| Settings tests | 29 pass, 0 fail |
| Emulator: rules, with part 02 | still running |
| Emulator: district settings read and settings copy (9 and 9), callable isolation and boundaries (5 and 153) | pass, on the cut before |
| Browser walk, switched on: laptop and phone | 8 of 8, on this cut |
| Broken on purpose | 5 of 5 caught, on the cut before |
| Switch ledger; lint | 0; no error |
| Build of part 01, switch off | byte for byte step 5's, 779 files |

## First load, gzip bytes

Off: the same as step 5. On, with steps 4 and 5: 137,474, 667,295 and 786,268.
