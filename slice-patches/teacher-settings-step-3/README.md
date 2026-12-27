# Teacher settings, step 3, Recovery, tries, the weekly Path mix and a Test's retest: the patch

The page, with how each choice reads to a student: `docs/handoffs/lanes/teacher-settings-step-3.md`. Everything is behind `CLASS_RULES`, which is off and also needs `LESSON_RULES`. It goes on after part 01 of a class's own choices, not part 02 (that one goes last).

| Patch | sha256 | Tree |
|---|---|---|
| (the base: `own-class-choices/01`'s end tree) | | `49605d1ee1a3e5384dd02386c108aa9e18c97015` |
| `01-class-rules.patch` | `8632c92cef791ca278dc1c5c25d6a3364d8e8767101720fc7b92aaf09b840db0` | `76f434dd0f13da1f692dab1f211b35183a966f62` |
| `02-walk-in-the-workflow.patch` | `1fe55f2863fc5ca9a3393284b0c4a5f3c73b681e1852ded4e7d95b58d6f0e1ae` | `e422a4a2eb18ebbc1440b5a5fbd42d5b6e34956d` |

**Patch 02 is apart on purpose:** it adds the browser walk to a workflow, 41 seconds plus the start of its page, and needs the owner's yes by number.

## Before the switch is turned on

- **It changes grades** on lessons given, weeks begun and Tests made after it. Turning it on is its own question.
- The server first, then the site. Not turned off while lessons given under a choice are open.

## Results on the end tree of 01, which holds steps 4 and 5 and part 01 of a class's own choices

| Check | Result |
|---|---|
| Related unit tests and every guard | 1,735 pass, 0 fail |
| Full platform suite, in 16 shards | still running |
| The real server functions: a fourth try; Recovery off, on and after an excused absence | 2 of 2 |
| Emulator groups | record-district 15, grade-authority 14, canonical-persistence 35, callable-boundaries 153, challenge-finish 867, push-drain 6, callable-isolation 5: all pass. The first callable-boundaries run had 4 failures from one setup hook (a made-up account was already there) while the machine was busy; the second had none. Only a page file and a test changed after these ran, except callable-boundaries, run again on this tree |
| Browser walk, switched on: laptop and phone, axe and sideways scroll | 24 of 24, 41 seconds |
| Broken on purpose | 13 of 13 caught, on the cut before |
| Switch ledger; lint | 0; no error |
| Build, switch off | byte for byte step 2's, 779 files |

Two existing tests changed: `lessonRules.test.mjs` and `recordDistrict.test.mjs` name every rule on a lesson, and now name these four too, each at today's value. No other test changed.

## First load, gzip bytes

Off: sign-in 137,451, student Home 665,676, teacher Home 784,157, the same as every step before it. On, with all of them: 137,490, 668,139 and 787,104.
