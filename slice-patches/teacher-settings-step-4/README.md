# Teacher settings, step 4, points off for late days: the patch

The page: `docs/handoffs/lanes/teacher-settings-step-4.md`. Everything is behind `LATE_POINTS`, which is off and also needs `LESSON_RULES`. It goes on after step 2.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: step 2's end tree) | | `9ca5d69e4a7290eaa1d0f6a611a90d666bfd05ee` |
| `01-late-points.patch` | `c4786529bb61df8d053778cbe801aabfbc8e630e60c96108cbbb4b11b5f495b3` | `c2d0bcfa9c402da6a84a5dea2f4d191ac6a74740` |

## Before the switch is turned on

- **It goes on together with `LATE_PASS_CHOICES` (step 5), never alone.**
- **It changes grades** on lessons given after it. Turning it on is its own question.
- The server first, then the site.
- **Once an answer has been marked late, do not turn it off.** To stop, a teacher sets the points to 0 for new lessons.
- The page shows a late answer at full credit until the server's record arrives, a moment later.
- Test-Cycle Review works from the credit after late points.

## Results

Cut again after audit nine: a class's students are found by the one filter the platform has for it.

| Check | Result |
|---|---|
| Related unit tests and every guard, on this tree | 622 pass, 0 fail |
| Full platform suite, and emulator groups | the emulator groups ran on step 3's tree; the one full suite is still running there, which holds all of this (`slice-patches/teacher-settings-step-3/README.md`) |
| Late points against the real server functions | 6 of 6 |
| Browser walk, switched on: laptop and phone, axe and sideways scroll | 28 of 28, 37 seconds |
| Broken on purpose | 20 of 20 caught |
| Switch ledger; lint | 0; no error |
| Build, switch off | byte for byte step 2's, 779 files |

One line joins the reviewed list in `gradesIndexExemptions.test.mjs`. That guard asks every read of student records to name its field, except the files on its list, and says "a new call site is a reviewed edit to this list". This patch adds the fourth such file.

## First load, gzip bytes

Off: sign-in 137,451, student Home 665,676, teacher Home 784,157. The same as step 2. On: 137,481, 667,135 and 786,122.
