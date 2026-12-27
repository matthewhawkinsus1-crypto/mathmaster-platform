# Teacher settings, step 5, what a Late Pass does: the patch

The page: `docs/handoffs/lanes/teacher-settings-step-5.md`. Everything is behind `LATE_PASS_CHOICES`, which is off. It goes on after step 4.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: step 4's end tree) | | `4568681ec167684cdb587a480f24bec70e80aee5` |
| `01-late-pass-choices.patch` | `e84281412873005e7758f41b3138438b2535c33722bc157fc53d4ae11a7e9c12` | `12f80d3717ca6319418057a75d0964f0b12dda97` |

## Before the switch is turned on

- **It can change grades:** a pass can take late points off. Turning it on is its own question.
- Full credit needs `LATE_POINTS` on too.
- The server first, then the site. Not turned off while a pass used under a choice is running.
- **Not built:** the most a passed answer can earn (S12), passes for each marking period (S13), a class-wide answer for make-ups (S14). No question to the owner named them.

## Results on the end tree

| Check | Result |
|---|---|
| Full platform suite, in 16 shards | not in yet (SUITE5) |
| Emulator: Live Challenge finish, grade authority, stored grade records | 859, 14 and 35 pass, 0 fail |
| Emulator: the record's district, callable boundaries, Classroom returns | 15, 153 and 6 pass, 0 fail |
| Emulator: callable isolation, student deletion | 5 and 78 pass, 0 fail |
| Browser walk, switched on: laptop and phone, axe and sideways scroll | 22 of 22 (run before the last recut, and before one heading was reworded and the boxes lined up) |
| Broken on purpose | 5 of 5 caught |
| Switch ledger; lint | 0; no error |
| Build, switch off | byte for byte step 4's, 779 files |

**The last recut** changed only `scripts/lib/upwardRegrade.mjs`, a script an operator runs by hand, and its test. The emulator groups, the walk and the builds ran just before it, and use neither file.

## First load, gzip bytes

Off: the same as steps 2 and 4 (137,451, 665,676, 784,157). On, with step 4: 137,496, 667,779 and 786,769.
