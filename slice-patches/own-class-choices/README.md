# Only a class's own teacher changes its Path, pacing and skills: the patches

The page: `docs/handoffs/lanes/own-class-choices.md`. Part 01 is behind `OWN_CLASS_CHOICES`, which is off. It goes on after step 5.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: step 5's end tree) | | `ea2623a6370dd5b847615df0d17165eed34b97ed` |
| `01-own-class-choices.patch` | `8ce074199ff4717efe9026e09b27cacec3ec04f2baef4f641c2ca1e2138ec72b` | `49605d1ee1a3e5384dd02386c108aa9e18c97015` |
| `02-own-class-choices-rules.patch` | `a8cc8b198d9ad78584a9de4d308227faf6cf3dc25c63792d313c72c6364b7e0e` | `9c1a09e4cd345b76dfd2abd340b6a56da7607d4e` |

## The order matters

**Part 02 has no switch: it acts as soon as the rules are released.** Hold it until part 01 is switched on and no older page is open. Before that it would refuse every teacher's save of these three settings.

With both live, a co-teacher who is not the class's teacher of record can no longer change them.

## Results

The code is what audit nine took; this cut puts it on the new steps 4 and 5.

| Check | Result |
|---|---|
| Related unit tests and every guard, on part 01's tree | 645 pass, 0 fail |
| Full platform suite, and emulator groups, part 01 | the one full suite and the emulator groups ran on step 3's end tree, which holds all of this (`slice-patches/teacher-settings-step-3/README.md`) |
| Emulator: rules, with part 02 | 497 pass, 0 fail |
| Browser walk, switched on: laptop and phone | 8 of 8, 11 seconds |
| Switch ledger; lint | 0; no error |
| Build of part 01, switch off | byte for byte step 5's, 779 files |

## First load, gzip bytes

Off: the same as step 5. On, with steps 4 and 5: 137,474, 667,295 and 786,268.
