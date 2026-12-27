# Teacher settings, step 5, what a Late Pass does: the patch

The page: `docs/handoffs/lanes/teacher-settings-step-5.md`. Everything is behind `LATE_PASS_CHOICES`, which is off. It goes on after step 4.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: step 4's end tree) | | `4568681ec167684cdb587a480f24bec70e80aee5` |
| `01-late-pass-choices.patch` | `48250228a8c38bed30f4810173451e02d83241fb9d2310adba53096517fce243` | `3fb384d4ede19b88890fe206c883d1296c92c1c5` |

## Before the switch is turned on

- **It can change grades:** a pass can take late points off. Turning it on is its own question.
- Full credit needs `LATE_POINTS` on too.
- The server first, then the site. Not turned off while a pass used under a choice is running.
- **Not built:** the most a passed answer can earn (S12), passes for each marking period (S13), a class-wide answer for make-ups (S14). No question to the owner named them.

## Results on the end tree

| Check | Result |
|---|---|
| Full platform suite, in 16 shards | exit 0: 24,756 tests, 24,754 pass, 2 skipped, 0 fail |
| Emulator: Live Challenge finish, grade authority, stored grade records | 859, 14 and 35 pass, 0 fail |
| Emulator: the record's district, callable boundaries, Classroom returns | 15, 153 and 6 pass, 0 fail |
| Emulator: callable isolation, student deletion | 5 and 78 pass, 0 fail |
| Browser walk, switched on: laptop and phone, axe and sideways scroll | 22 of 22 (run before the last recut, and before one heading was reworded and the boxes lined up) |
| Broken on purpose | 5 of 5 caught |
| Switch ledger; lint | 0; no error |
| Build, switch off | byte for byte step 4's, 779 files |

**The last recut** changed `functions/gradingFunctions.js`: the section's own close has its own name, `sectionCloseAtMs`, and nothing is decided differently. The suite and the first six emulator groups ran after it. Callable isolation, student deletion, the walk and the builds ran just before it.

One existing test changed: `lateArrivals.test.mjs` names the line of source it holds, and now names it with the section's close, as exactly as before.

## First load, gzip bytes

Off: the same as steps 2 and 4 (137,451, 665,676, 784,157). On, with step 4: 137,496, 667,779 and 786,769.
