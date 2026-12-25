# The landing set, in pull-request-sized groups

Cut on **`main` `6542e086487e`**, 25 December. Plain `git apply --index`, in this order, one group per pull request. The switch `NEW_STUDENT_VIEW` stays off.

- **STATUS: DO NOT OPEN YET; the last browser run is under way.** On this base, after every group: ledger 0, switched-off build identical to `main`'s (812 files), lint 0. The platform tests the set changes, with the ledger's and the colour stylesheet's, on the end tree: 431 of 431.
  On `main` one merge earlier (`ec2d0ec5700a`; #1007, Plane Space, since): one full suite on groups 2 to 4, 23,524 tests, 23,522 pass, 0 fail, 2 skipped; Places passes after groups 7, 8 and 9; every other student-view browser check and all 54 checks of CI's `polish-screens` pass on the end tree. Groups 2 to 6 pass theirs on `bbd2fce5a9fd`.
  Running: the browser checks and `polish-screens` for groups 2 to 4 on this base.
- **Groups 2 to 4 are ONE pull request, and can use #950.** Merge `main` into it; git stops at two record files, `App.jsx.json` and `components/student/StudentDashboardView.jsx.json` in `docs/plans/switch-ledger/src/`. Take `main`'s for both (`git checkout <main> -- <files>`), then `git apply --index 950-join.diff` (sha256 `2ac88a0d413843b1814e56ee488435b6d9f94e85d56fdf4731056abc2ba0228d`), and commit. The tree is then the one after `23` below. Then add 31 to 47. Rehearsed. (Alone, group 2 fails CI: with the switch on, a phone loses its way to Tests until group 4.)
- **`71`, one browser driver only, differs from the audited file (audit eleven took the change).** `main` no longer offers a Start for a skill with no practice, so the check that a refused Start says why where the student is looking had no button to press. It now holds back the read of what is ready, as on a slow connection, and waits for that notice; with the style rule it guards taken out, it fails. The count of reads now waits for the late-answer listener, which differed by chance. Earlier: the button named "Save answer".
- **Outside the ledger's records every other patch is, line for line, the one its audit took** (compared by script). `72` and `91` sit next to one import line `main` has added; `main`'s line is kept.
- **Audits:** eleven took the set of 23 December; eight took `46` and `47`. Eleven also took groups 2 to 4 and file `71` as cut on `ec2d0ec5700a`, and matched every checksum and tree. Since then only `81` and `91` changed, by one import line `main` added beside theirs; those two have not been read again.
- **The records** (`docs/plans/switch-ledger/src/`) are cut for each group against the group before it, because the ledger compares a pull request with the `main` it goes on. Every hunk is in box (b).
- **If #1005 (accessibility groups 2 and 3) lands first**, `22` and `41` need a small join (`StudentDashboardView.jsx`, `newStudentViewBarText.mjs`), and `81` too. The set is cut again then.
- **Land the groups in order, and check the next one again if `main` moved.** If the switch list or `vite.config.js`'s imports clash, run `slice-patches/make-room.mjs`.
- **The switch must not go on without group 9:** "Practice this skill" on the new assignment page opens no skill until then.

| Group | What | Patches | Size | Tree after |
| --- | --- | --- | --- | --- |
| 2 to 4 | Home, the question frame, the frame and one full screen | 12 | 75 files, 4994 added, 123 removed | `c28e88e1d18799c0bf447e5148f30c33780115e0` |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1970 added, 33 removed | `be6a0cc77b2427059ef3582185f93db069688438` |
| 6 | Late Passes, the way out, live rounds, a refused full screen | 6 | 36 files, 901 added, 66 removed | `a31b9b1de694f51744a1e32a489a97bbc94b9373` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1429 added, 33 removed | `4ea972666d9b10fc12f75260cd2717b3b177ec3c` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `2837bdfbb95e7fbdb9c25f5395c60ff61e8b7298` |
| 9 | The new Home under the first-load limit | 2 | 44 files, 838 added, 227 removed | `3274d6e12824814a2679c23ce6b9ed8205c3a262` |

## Group 2 to 4: Home, the question frame, the frame and one full screen

| File | sha256 | Tree after |
| --- | --- | --- |
| `21-SV-4-1-screen.patch` | `4e5f9d59864e617a47446a6d660ff8eebe73caca25a44871e075a1d35059e8ee` | `86aa2c8c9bb2` |
| `22-SV-4-2-mount-after-TV-1.patch` | `6c94ab730b77dac1c27c9512669933aa008d7a5f83814eeffd2c85b14c4d407b` | `380cf33cd956` |
| `23-SV-4-2b-estimate.patch` | `3cc70f849f5066549715666de88a22e63d65686e46aa577da1aaad73de143012` | `2b0f80e68627` |
| `31-05-A-on-SV-4.patch` | `d8d5a854be8a6dc7d53a30461db657f76aa658167ac3d708b4fa63834980c481` | `1383086c2f89` |
| `32-05-C-on-SV-4.patch` | `5078f76fe28a14e0d5f7a73c9112fad1530fe21b57b02414a2ef982ae9c94006` | `81879fd67f6a` |
| `41-SV-1c-on-05-C.patch` | `ef7a63142f2a5047dd8314f249d50f625112f6e70794c52593e0058a2d0d35c3` | `5c6d576592ae` |
| `42-05-D-one-full-screen.patch` | `a78d54a4e6bd6da81db4225839617dddd451bed47885c822e71718029eb44021` | `cd68e237eb64` |
| `43-05-E-short-window.patch` | `3c5e5e5fc04998843fd191307b3580068631eb38f4725702015cc04dcf83f1f7` | `05b5202227eb` |
| `44-05-F-follow-ups.patch` | `8e54207872fd7242e7399edbdcf985e6072187da1c83b509f12eb280a30d1643` | `b21e1e9e8c5c` |
| `45-05-H-three-owed-checks.patch` | `e15f1ba100c5e90ff6044b40a677742ee72db90b88aaf0419913404a1b312a09` | `673286084afe` |
| `46-TOOLS-SHEET-CLOSES-FIRST.patch` | `76288d78a549dddeb6154d271701d8f1112f68f9efbdab0eac352a2a1c436e45` | `16501ee89539` |
| `47-05-I-way-on-is-whole.patch` | `082d27eb3ba8f7f695adcd43685c723cbe38ad432b4ceb07413dc3c64a673645` | `c28e88e1d187` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Tree after |
| --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | `1df03c4b72ae` |
| `52-SV-2b-grades.patch` | `cad535fc5355976ab1698abd8b3750a99399033a1ad778af05c92056936fe1c6` | `88c8ff4e8260` |
| `53-SV-2b-join-hide.patch` | `b52735e2c91615393da22b5df510b959b581b6ba44336b89c38a9e998dacc0c8` | `be6a0cc77b24` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen

| File | sha256 | Tree after |
| --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `5cf7918d864f2f7d48992223ae1f9e69300da73e0878ccc4aa4754245c561250` | `8b449a7c11e3` |
| `62-SV-2d-hand-over-the-way-out.patch` | `0ef7dd79e0bac2dc1897435bd53f4288491ba5401736ff60a5368c4a7318e8fe` | `fd27182509b1` |
| `63-SV-2f-under-a-live-round.patch` | `8fc2b2096992ce2c4dd2c72aeee4dd4bd97863a85ea7e70b3643530c45e2e2de` | `f62cd9ed11a9` |
| `64-T-2-frame-tests.patch` | `5ecc7a2bc18d3fe302cb8aec0b3ebf48498e9f431808eb4a7ec13ccde8818cce` | `66ab14758a10` |
| `65-T-3-grades-tests.patch` | `725a1792e22cce7d8ae917b3f2bd32d932413a340a9335fcaa8f7fd1354dbe94` | `705611d2570d` |
| `66-SV-2g-full-screen-refused.patch` | `bb8a9b936d08deb9adb4b6fc21c5469b672203fef36a4249ef291bfcca36caa2` | `a31b9b1de694` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Tree after |
| --- | --- | --- |
| `71-SV-6-1-places.patch` | `06c94b2bfd5182ef634fefea4df6894ed1746885c9c055f849c74503fe96d6cd` | `ca7319d3a26d` |
| `72-SV-6-2-mount.patch` | `4daaa3f46ae0d680e8443b42e519d3b6ee08ebb9c24da24c905256fca9dd7d58` | `4ea972666d9b` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Tree after |
| --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `a3e4f3c49fe30a84cf78a48cf1df3a731a4d9b11001749a103a1480f332affe1` | `17bdd9d4b0b1` |
| `82-SV-6-3-first-load-check.patch` | `6a2bf433a62f35a60ed2a20add43955a831a6d31fbe6cca897fc5fc32288a2a5` | `9ff894c41f7b` |
| `83-SV-6-4-live-challenge.patch` | `f42a56a33139ff65235f62dfb0cf175629428991bbaae9841500f82b6345c0dc` | `85b14473d5b2` |
| `84-SV-6-5-live-challenge-mount.patch` | `c817820b76938965c04e5e3d4f85b2cad47ddecbf6e238dda42f8e92eef090c6` | `2837bdfbb95e` |

## Group 9: The new Home under the first-load limit

| File | sha256 | Tree after |
| --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `c5dae72def57949d3cfda0dce33c2154c71a6e429571589f448fc887ba4d723f` | `a3cc3c5c8dee` |
| `92-SV-4-5-never-mounted-again.patch` | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | `3274d6e12824` |
