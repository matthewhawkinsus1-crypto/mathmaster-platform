# Teacher settings, step 3, Recovery, tries, the weekly Path mix and a Test's retest: the patch

The page, with how each choice reads to a student: `docs/handoffs/lanes/teacher-settings-step-3.md`. Everything is behind `CLASS_RULES`, which is off and also needs `LESSON_RULES`. It goes on after part 01 of a class's own choices, not part 02 (that one goes last).

| Patch | sha256 | Tree |
|---|---|---|
| (the base: `own-class-choices/01`'s end tree) | | `931a92f4759c8eebd6520ad596aa08de6b48c24e` |
| `01-class-rules.patch` | `169ce4193a08e50b5b931440e2bf56468d61437b237f129a31a9f1a10f4b4b69` | `909ab62fc69b8806f814d6e9cf915f54282d5f8d` |
| `02-walk-in-the-workflow.patch` | `1fe55f2863fc5ca9a3393284b0c4a5f3c73b681e1852ded4e7d95b58d6f0e1ae` | `c4d914c7506d9d5264631d92ab20c4a3d594f4c0` |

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
| Emulator groups | still running |
| Browser walk, switched on: laptop and phone, axe and sideways scroll | 24 of 24, 41 seconds |
| Broken on purpose | 13 of 13 caught, on the cut before |
| Switch ledger; lint | 0; no error |
| Build, switch off | byte for byte step 2's, 779 files |

Two existing tests changed: `lessonRules.test.mjs` and `recordDistrict.test.mjs` name every rule on a lesson, and now name these four too, each at today's value. No other test changed.

## First load, gzip bytes

Off: sign-in 137,451, student Home 665,676, teacher Home 784,157, the same as every step before it. On, with all of them: 137,489, 668,120 and 787,106.
