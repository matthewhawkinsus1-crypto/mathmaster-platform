# Teacher settings, step 3, Recovery, tries, the weekly Path mix and a Test's retest: the patch

The page, with how each choice reads to a student: `docs/handoffs/lanes/teacher-settings-step-3.md`. Everything is behind `CLASS_RULES`, which is off and also needs `LESSON_RULES`. It goes on after part 01 of a class's own choices, not part 02 (that one goes last).

| Patch | sha256 | Tree |
|---|---|---|
| (the base: `own-class-choices/01`'s end tree) | | `a4f3a88cb3e533759ac4660c846317b9dd0d2d62` |
| `01-class-rules.patch` | `a105742611466103982becad0f14d9e9adddfeeea2ccdc405c2b91a054b36349` | `05871094b1cd62c3eb34e05026c0eee2eb047c6e` |

## Before the switch is turned on

- **It changes grades** on lessons given, weeks begun and Tests made after it. Turning it on is its own question.
- The server first, then the site. Not turned off while lessons given under a choice are open.

## Results on the end tree

| Check | Result |
|---|---|
| Full platform suite, in 16 shards | still running |
| The real server functions: a fourth try; Recovery off, on and after an excused absence | 2 of 2 |
| Emulator groups | still running |
| Browser walk, switched on: laptop and phone, axe and sideways scroll | 24 of 24 |
| Broken on purpose | 13 of 13 caught |
| Switch ledger; lint | 0; no error |
| Build, switch off | byte for byte its base, 779 files |

## First load, gzip bytes

Off: sign-in 137,451, student Home 665,676, teacher Home 784,157, the same as every step before it. On, with all of them: 137,483, 668,051 and 787,023.
