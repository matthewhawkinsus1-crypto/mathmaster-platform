# The landing set, in pull-request-sized groups

Cut on **`main` `bbd2fce5a9fd`** (tree `6af0a9685736`), 25 December. Plain `git apply --index`, in this order, one group per pull request. The switch `NEW_STUDENT_VIEW` stays off.

- **STATUS: CHECKS RUNNING, DO NOT OPEN YET.** After every group: ledger 0, switched-off build identical to `main`'s (812 files), lint 0. The platform tests the set changes, on the end tree: 380 of 380.
- **Groups 2 to 4 are ONE pull request, and can use #950.** Merge `main` into it; git stops at two record files, `App.jsx.json` and `components/student/StudentDashboardView.jsx.json` in `docs/plans/switch-ledger/src/`. Take `main`'s for both (`git checkout <main> -- <files>`), then `git apply --index 950-join.diff` (sha256 `2ac88a0d413843b1814e56ee488435b6d9f94e85d56fdf4731056abc2ba0228d`), and commit. The tree is then the one after `23` below. Then add 31 to 47. Rehearsed. (Alone, group 2 fails CI: with the switch on, a phone loses its way to Tests until group 4.)
- **Outside the ledger's records every patch is, line for line, the one its audit took** (compared by script). `72` and `91` sit next to one import line `main` has added; `main`'s line is kept.
- **Audits:** eleven took the set of 23 December; eight took `46` and `47`. This cut's records have not been read.
- **The records** (`docs/plans/switch-ledger/src/`) are cut for each group against the group before it, because the ledger compares a pull request with the `main` it goes on. Every hunk is in box (b).
- **If #1005 (accessibility groups 2 and 3) lands first**, `22` and `41` need a small join (`StudentDashboardView.jsx`, `newStudentViewBarText.mjs`), and `81` too. The set is cut again then.
- **Land the groups in order, and check the next one again if `main` moved.** If the switch list or `vite.config.js`'s imports clash, run `slice-patches/make-room.mjs`.
- **The switch must not go on without group 9:** "Practice this skill" on the new assignment page opens no skill until then.

| Group | What | Patches | Size | Tree after |
| --- | --- | --- | --- | --- |
| 2 to 4 | Home, the question frame, the frame and one full screen | 12 | 75 files, 4994 added, 123 removed | `0167a8ddaa443d60744324270fee5440c44f6d87` |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1970 added, 33 removed | `34dc3377b5d567963404d4b79b42a2572f008dd3` |
| 6 | Late Passes, the way out, live rounds, a refused full screen | 6 | 36 files, 901 added, 66 removed | `6b4d9e8188af0393616ccb9e968de24fff373106` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1418 added, 33 removed | `83dd311273981930dc5673f4c8c3f7a75afeaed2` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `b3d3ba8f23a0bb899a00204e04f588b391c2d61d` |
| 9 | The new Home under the first-load limit | 2 | 44 files, 838 added, 227 removed | `2c84e4139fcfbfe5bee9c23fcfffb46354158fc2` |

## Group 2 to 4: Home, the question frame, the frame and one full screen

| File | sha256 | Tree after |
| --- | --- | --- |
| `21-SV-4-1-screen.patch` | `4e5f9d59864e617a47446a6d660ff8eebe73caca25a44871e075a1d35059e8ee` | `2396c821c40e` |
| `22-SV-4-2-mount-after-TV-1.patch` | `6c94ab730b77dac1c27c9512669933aa008d7a5f83814eeffd2c85b14c4d407b` | `c18dc4d75afe` |
| `23-SV-4-2b-estimate.patch` | `3cc70f849f5066549715666de88a22e63d65686e46aa577da1aaad73de143012` | `e9b35a8cf6eb` |
| `31-05-A-on-SV-4.patch` | `d8d5a854be8a6dc7d53a30461db657f76aa658167ac3d708b4fa63834980c481` | `da7e370ecb97` |
| `32-05-C-on-SV-4.patch` | `5078f76fe28a14e0d5f7a73c9112fad1530fe21b57b02414a2ef982ae9c94006` | `9311b29b7aa5` |
| `41-SV-1c-on-05-C.patch` | `ef7a63142f2a5047dd8314f249d50f625112f6e70794c52593e0058a2d0d35c3` | `d9d7d2f88f4a` |
| `42-05-D-one-full-screen.patch` | `a78d54a4e6bd6da81db4225839617dddd451bed47885c822e71718029eb44021` | `50116141e78e` |
| `43-05-E-short-window.patch` | `3c5e5e5fc04998843fd191307b3580068631eb38f4725702015cc04dcf83f1f7` | `82b8dca06aca` |
| `44-05-F-follow-ups.patch` | `8e54207872fd7242e7399edbdcf985e6072187da1c83b509f12eb280a30d1643` | `4ff3e8ef4e39` |
| `45-05-H-three-owed-checks.patch` | `e15f1ba100c5e90ff6044b40a677742ee72db90b88aaf0419913404a1b312a09` | `c00cf44492a6` |
| `46-TOOLS-SHEET-CLOSES-FIRST.patch` | `76288d78a549dddeb6154d271701d8f1112f68f9efbdab0eac352a2a1c436e45` | `daa1357579b5` |
| `47-05-I-way-on-is-whole.patch` | `082d27eb3ba8f7f695adcd43685c723cbe38ad432b4ceb07413dc3c64a673645` | `0167a8ddaa44` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Tree after |
| --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | `4c808a755131` |
| `52-SV-2b-grades.patch` | `cad535fc5355976ab1698abd8b3750a99399033a1ad778af05c92056936fe1c6` | `df6c20601b1a` |
| `53-SV-2b-join-hide.patch` | `b52735e2c91615393da22b5df510b959b581b6ba44336b89c38a9e998dacc0c8` | `34dc3377b5d5` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen

| File | sha256 | Tree after |
| --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `5cf7918d864f2f7d48992223ae1f9e69300da73e0878ccc4aa4754245c561250` | `5aedeea0d714` |
| `62-SV-2d-hand-over-the-way-out.patch` | `0ef7dd79e0bac2dc1897435bd53f4288491ba5401736ff60a5368c4a7318e8fe` | `a05fb35f3854` |
| `63-SV-2f-under-a-live-round.patch` | `8fc2b2096992ce2c4dd2c72aeee4dd4bd97863a85ea7e70b3643530c45e2e2de` | `778f896c6201` |
| `64-T-2-frame-tests.patch` | `5ecc7a2bc18d3fe302cb8aec0b3ebf48498e9f431808eb4a7ec13ccde8818cce` | `6a736df0ce64` |
| `65-T-3-grades-tests.patch` | `725a1792e22cce7d8ae917b3f2bd32d932413a340a9335fcaa8f7fd1354dbe94` | `2169304fa188` |
| `66-SV-2g-full-screen-refused.patch` | `bb8a9b936d08deb9adb4b6fc21c5469b672203fef36a4249ef291bfcca36caa2` | `6b4d9e8188af` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Tree after |
| --- | --- | --- |
| `71-SV-6-1-places.patch` | `44bf929bdb6cc202d0356971fd4bb32976fc79838d20d28c0689ca5342b7defd` | `97f97e834ea7` |
| `72-SV-6-2-mount.patch` | `4daaa3f46ae0d680e8443b42e519d3b6ee08ebb9c24da24c905256fca9dd7d58` | `83dd31127398` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Tree after |
| --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `aa9960a0fc418e81d7f8cf54dda9a1cee0e77cefe8465501ef4228bea1a7252d` | `c4cf5f7df6e3` |
| `82-SV-6-3-first-load-check.patch` | `6a2bf433a62f35a60ed2a20add43955a831a6d31fbe6cca897fc5fc32288a2a5` | `b0ea0efe3b0c` |
| `83-SV-6-4-live-challenge.patch` | `f42a56a33139ff65235f62dfb0cf175629428991bbaae9841500f82b6345c0dc` | `4bd945df8408` |
| `84-SV-6-5-live-challenge-mount.patch` | `c817820b76938965c04e5e3d4f85b2cad47ddecbf6e238dda42f8e92eef090c6` | `b3d3ba8f23a0` |

## Group 9: The new Home under the first-load limit

| File | sha256 | Tree after |
| --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `d73138d2bfae7388e79c99f07a861d9f93b9017365734bd5a4077b700683b961` | `3498d4c41b09` |
| `92-SV-4-5-never-mounted-again.patch` | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | `2c84e4139fcf` |
