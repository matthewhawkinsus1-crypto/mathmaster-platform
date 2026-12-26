# Teacher settings, step 1: the patch

The page: `docs/handoffs/lanes/teacher-settings-step-1.md`. Everything is behind `TEACHING_SETTINGS`, which is off.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: `claude/pr-third-set-next` `8c0fd06e7f1383639d09770528e9f52aeee8e0de`) | | `7acb9d364353da6c7f23fceada7a63c7288722ec` |
| `01-teacher-settings-step-1.patch` | `02bb0bd3cf09a5f1c5eed6b0cccd0a1857bb3d9cb6224758e9a9f59fc9d4c938` | `59f7cba6a988ef4c6538b1bd6efa7c60bbcce3fa` |

The tree is `git write-tree` after `git apply --index`: the branch's own tree at `4d938c86`, before this folder was added.

## Results on the end tree

| Check | Result |
|---|---|
| `npm run test:platform` | exit 0: 24,636 tests, 24,632 pass, 4 skipped (none of them this lane's), 0 fail |
| `npm run test:rules` | exit 0: 495 pass, 0 fail |
| Emulator: callable isolation; district export and purge; account merge | exit 0: 5, 6 and 16 pass, 0 fail |
| Browser, switch on (`startingValuesJourneys.mjs`): laptop 1366 light, phone 390 dark, both teacher views | exit 0: 76 checks, 0 findings |
| Switch ledger | 0: every hunk has box b |
| Lint | exit 0 |
| Build, switch off | All 825 files are byte for byte the base's |
| Broken on purpose | 6 of 6 caught, in the store, the switch and the filling. Run before the last fixes, which did not touch those three files |

## First load, gzip bytes

| | Base | End | Growth |
|---|---:|---:|---:|
| Sign-in | 137,460 | 137,460 | 0 |
| Student Home | 665,664 | 665,664 | 0 |
| Teacher Home | 784,119 | 784,119 | 0 |

First load with the switch **on** was not measured. Its screens load when opened; turning it on is its own question.

**Not run:** `npm run build:firebase`, the other browser journeys (with the switch off the built site is the base's), and the rest of `tests/integration`.

**Tables regenerated because a callable and four record paths are new:** callable isolation, touched before refusing, the two district isolation matrices, the rules permissions, the data map. In the two isolation tables and the matrices, only new rows were added; no existing row changed.
