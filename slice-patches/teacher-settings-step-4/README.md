# Teacher settings, step 4, points off for late days: the patch

The page: `docs/handoffs/lanes/teacher-settings-step-4.md`. Everything is behind `LATE_POINTS`, which is off and also needs `LESSON_RULES`. It goes on after step 2.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: step 2's end tree) | | `9ca5d69e4a7290eaa1d0f6a611a90d666bfd05ee` |
| `01-late-points.patch` | `246678702106733f6bd2549b9599f5915aa27886fcb47b330ac748f2789ad8d0` | `4568681ec167684cdb587a480f24bec70e80aee5` |

## Before the switch is turned on

- **It changes grades** on lessons given after it. Turning it on is its own question.
- The server first, then the site.
- **Once an answer has been marked late, do not turn it off.** To stop, a teacher sets the points to 0 for new lessons.
- The page shows a late answer at full credit until the server's record arrives, a moment later.
- Test-Cycle Review works from the credit after late points.

## Results on the end tree

| Check | Result |
|---|---|
| Full platform suite, in 16 shards | exit 0: 24,742 tests, 24,740 pass, 2 skipped, 0 fail |
| Emulator: Live Challenge finish, grade authority, stored grade records | 859, 14 and 35 pass, 0 fail |
| Emulator: the record's district, callable boundaries, Classroom returns | 15, 153 and 6 pass, 0 fail |
| Browser walk, switched on: laptop and phone, axe and sideways scroll | 28 of 28 (run before the last recut, which changed only step 2's own files) |
| Broken on purpose | 12 of 12 caught |
| Switch ledger; lint | 0; no error |
| Build, switch off | byte for byte step 2's, 779 files |

**The last recut** changed only `scripts/lib/upwardRegrade.mjs`, a script an operator runs by hand, and its test. The emulator groups, the walk and the builds ran just before it, and use neither file.

## First load, gzip bytes

Off: sign-in 137,451, student Home 665,676, teacher Home 784,157. The same as step 2. On: 137,491, 667,606 and 786,588.
