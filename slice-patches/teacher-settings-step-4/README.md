# Teacher settings, step 4, points off for late days: the patch

The page: `docs/handoffs/lanes/teacher-settings-step-4.md`. Everything is behind `LATE_POINTS`, which is off and also needs `LESSON_RULES`. It goes on after step 2.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: step 2's end tree) | | `9ca5d69e4a7290eaa1d0f6a611a90d666bfd05ee` |
| `01-late-points.patch` | `87b0e6140fe5a12df51a702e3b5f28ab1a9028cea366f490556e1acd0fd2b1a0` | `cce0a13782c0d3affd7851c035172f0466910c43` |

## Before the switch is turned on

- **It changes grades** on lessons given after it. Turning it on is its own question.
- The server first, then the site.
- **Once an answer has been marked late, do not turn it off.** To stop, a teacher sets the points to 0 for new lessons.
- The page shows a late answer at full credit until the server's record arrives, a moment later.
- Test-Cycle Review works from the credit after late points.

## Results on the end tree

Cut again after the audit's CHANGES: when an answer counts as given, points given back when time is given afterwards by any road, and the words for part credit.

| Check | Result |
|---|---|
| Full platform suite | not run on this tree alone; it runs on step 5's, which holds all of this |
| Late points against the real server functions | 6 of 6 |
| Emulator: Live Challenge finish, grade authority, stored grade records | 864, 14 and 35 pass, 0 fail |
| Emulator: the record's district, callable boundaries, Classroom returns | 15, 153 and 6 pass, 0 fail |
| Browser walk, switched on: laptop and phone, axe and sideways scroll | 28 of 28 |
| Broken on purpose | 20 of 20 caught, one after a test was added for it |
| Switch ledger; lint | 0; no error |
| Build, switch off | byte for byte step 2's, 779 files |

## First load, gzip bytes

Off: sign-in 137,451, student Home 665,676, teacher Home 784,157. The same as step 2. On: 137,481, 667,135 and 786,122.
