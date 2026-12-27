# Teacher settings, step 5, what a Late Pass does: the patch

The page: `docs/handoffs/lanes/teacher-settings-step-5.md`. Everything is behind `LATE_PASS_CHOICES`, which is off. It goes on after step 4.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: step 4's end tree) | | `cce0a13782c0d3affd7851c035172f0466910c43` |
| `01-late-pass-choices.patch` | `240765445f28a248f3e8fc97f2592ec837dc3ff0d97f13259701fddcf0cd2c82` | `4eca4d019389146cca93b7faceda6ddf141d618c` |

## Before the switch is turned on

- **It can change grades:** a pass can take late points off. Turning it on is its own question.
- Full credit needs `LATE_POINTS` on too.
- The server first, then the site. Not turned off while a pass used under a choice is running.
- **Not built:** the most a passed answer can earn (S12), passes for each marking period (S13), a class-wide answer for make-ups (S14). No question to the owner named them.

## Results on the end tree

| Check | Result |
|---|---|
| Full platform suite, in 16 shards | still running |
| Emulator groups | still running |
| Browser walk, switched on: laptop and phone, axe and sideways scroll | 22 of 22 |
| Broken on purpose | 5 of 5 caught, on the cut before; this piece's own rules are the same |
| Switch ledger; lint | 0; no error |
| Build, switch off | byte for byte step 4's, 779 files |

One existing test changed: `lateArrivals.test.mjs` names the line of source it holds, and now names it with the section's close, as exactly as before.

## First load, gzip bytes

Off: the same as steps 2 and 4 (137,451, 665,676, 784,157). On, with step 4: 137,475, 667,277 and 786,260.
