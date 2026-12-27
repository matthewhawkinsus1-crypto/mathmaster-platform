# Teacher settings, step 3, Recovery, tries, the weekly Path mix and a Test's retest: the patch

The page, with how each choice reads to a student: `docs/handoffs/lanes/teacher-settings-step-3.md`. Everything is behind `CLASS_RULES`, which is off and also needs `LESSON_RULES`. It goes on after part 01 of a class's own choices, not part 02 (that one goes last).

| Patch | sha256 | Tree |
|---|---|---|
| (the base: `own-class-choices/01`'s end tree) | | `b66ceff8a92af0dd1d5c8ccd13d975f4b1bf22e3` |
| `01-class-rules.patch` | `8954601e2af0171200812812182d5a5258e5bde67cd1db7af3a1ce889239a15d` | `e234c3109226c638b0c83851c2c93f68450ccdaa` |
| `02-walk-in-the-workflow.patch` | `1fe55f2863fc5ca9a3393284b0c4a5f3c73b681e1852ded4e7d95b58d6f0e1ae` | `22ad9b8ea55e892a133b7f8b2a4d2e408949fe16` |

**Patch 02 is apart on purpose:** it adds the browser walk to a workflow, 41 seconds plus the start of its page, and needs the owner's yes by number.

## Before the switch is turned on

- **It changes grades** on lessons given, weeks begun and Tests made after it. Turning it on is its own question.
- The server first, then the site. Not turned off while lessons given under a choice are open.

## Results on the end tree of 01, which holds steps 4 and 5 and part 01 of a class's own choices

| Check | Result |
|---|---|
| Related unit tests and every guard | 2,862 pass, 0 fail |
| Full platform suite, in 16 shards | 24,782 pass, 0 fail, 2 skipped (they need an emulator and skip on main too) |
| The real server functions: a fourth try; Recovery off, on and after an excused absence | 2 of 2 |
| Emulator groups | record-district 15, grade-authority 14, canonical-persistence 35, callable-boundaries 153, challenge-finish 867, push-drain 6, callable-isolation 5: all pass. The first callable-boundaries run had 4 failures from one setup hook (a made-up account was already there) while the machine was busy; the second had none. After these ran, only a page file and tests changed |
| Browser walk, switched on: laptop and phone, axe and sideways scroll | 24 of 24, 41 seconds |
| Broken on purpose | 13 of 13 caught, on the cut before |
| Switch ledger; lint | 0; no error |
| Build, switch off | byte for byte step 2's, 779 files |

Two existing tests changed: `lessonRules.test.mjs` and `recordDistrict.test.mjs` name every rule on a lesson, and now name these four too, each at today's value. No other test that existed was changed for step 3.

## First load, gzip bytes

Off: sign-in 137,451, student Home 665,676, teacher Home 784,157, the same as every step before it. On, with all of them: 137,490, 668,139 and 787,104.
