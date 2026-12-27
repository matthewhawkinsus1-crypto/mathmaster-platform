# Teacher settings, step 5, what a Late Pass does: the patch

The page: `docs/handoffs/lanes/teacher-settings-step-5.md`. Everything is behind `LATE_PASS_CHOICES`, which is off. It goes on after step 4.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: step 4's end tree) | | `bfa99a2d91a7fb3be43a8a7bb68159115e2b58e5` |
| `01-late-pass-choices.patch` | `052e36dfafe97a5542b23bf9f52c69f1019ba1d9047ee76cdc0c9c2c45cafe9b` | `ea2623a6370dd5b847615df0d17165eed34b97ed` |

## Before the switch is turned on

- **It can change grades:** a pass can take late points off. Turning it on is its own question.
- **It goes on together with `LATE_POINTS`**, which full credit needs.
- The server first, then the site. Not turned off while a pass used under a choice is running.
- **Not built:** the most a passed answer can earn (S12), passes for each marking period (S13), a class-wide answer for make-ups (S14). No question to the owner named them.

## Results

Cut again after audit nine: each section keeps the best date any pass gave it, whichever section came first; an excused student keeps the pass on open work; and a test holds that `LATE_POINTS` is never on without this.

| Check | Result |
|---|---|
| Related unit tests and every guard, on this tree | 639 pass, 0 fail |
| Full platform suite, and emulator groups | the one full suite and the emulator groups ran on step 3's end tree, which holds all of this (`slice-patches/teacher-settings-step-3/README.md`) |
| Browser walk, switched on: laptop and phone, axe and sideways scroll | 22 of 22, 20 seconds |
| Switch ledger; lint | 0; no error |
| Build, switch off | byte for byte step 4's, 779 files |

One existing test changed: `lateArrivals.test.mjs` names the line of source it holds, and now names it with the section's close, as exactly as before.

## First load, gzip bytes

Off: the same as steps 2 and 4 (137,451, 665,676, 784,157). On, with step 4: 137,475, 667,277 and 786,260.
