# The landing set, in pull-request-sized groups

Cut on **`main` `5083a3cd6aac` with #926, then #958, then #954 merged** (tree `5484d6cba793`), the integrator's order. It goes on once `main` has that tree, not before. That `main` has `FL-1` (#937) and group 1 (#942). Plain `git apply --index`, in this order. Files are in this folder; group 1's are gone from it, as it has landed.

- **STATUS: FULL SUITE RUNNING, DO NOT OPEN YET.** On this base, after every group: ledger 0, switched-off build identical to the base's (797 files), lint 0.
  #954's join was cut again (`29a1c4f6fc05` became `5484d6cba793`): one line of one test, `administrationPlainWords.test.mjs`. Every patch file here and `950-join.diff` are unchanged; only the trees differ, by that one file. Audit eleven confirmed these files on the first join.
  The browser checks after groups 2 to 4 all pass with #954 in (run on the first join, `baf57f2eb80b`; the test file is no part of them), SecureTest 193 of 193. Running: the full suite on the end tree `e07de29714c8`.
- **The cut just before** (commit 1145ca5c4, without #954; the same patches outside the ledger's records; audit eleven confirmed it): full suite on its end tree `4c6b63094bea` 22,704 tests, 22,702 pass, 0 fail, 2 skipped, exit 0;
  the browser checks after groups 2 to 4 all pass, SecureTest 193 of 193.
- **An earlier cut** (`main` `6cfea1a5890e`, commit 7c370634e; the same patches outside the ledger's records): every student-view browser check CI runs passed after every one of the six groups, and audit eleven confirmed it.
- **Groups 2 to 4 are now ONE pull request.** Alone, group 2 fails CI (#950) and so would group 3: with the switch on, a phone loses its way to Tests, because the new Home takes away the old menu and the frame's More button came only with group 4. With the switch off nothing was wrong. #950 can keep its three commits: merge this `main` into it; git stops at two record files, `App.jsx.json` and `components/student/StudentDashboardView.jsx.json` in `docs/plans/switch-ledger/src/`. Take `main`'s for both (`git checkout <main> -- <files>`), then `git apply --index 950-join.diff` (sha256 `e33b3647aaffaf4ac23867ee4240f3e92227cc0623868e4a4e5945dd876568b0`), and commit. The tree is then the one after `23` below. Then add 31 to 45.
- **How it was missed:** the browser checks had been run on the end tree only, not after each group. They now run after every group.
- **Outside the ledger's records every patch is, line for line, the one its audit took** (compared by script). "As read" means the very file.
- **"Records cut again":** only `docs/plans/switch-ledger/src/` differs. Each group's records are cut against the group before it, because the ledger
  compares a pull request with the `main` it goes on. Every hunk is in box (b). A hunk that got a new record says "Changed by <patch>, inside what is boxed as: <the words as read>".
- **`84` is cut again** because #936 changed the same Live Challenge file's records.
- **Land the groups in order, one by one, and check the next one again if `main` moved.** Over several groups at once the ledger exits 1. If the switch list or `vite.config.js`'s imports clash, run `slice-patches/make-room.mjs`.
- **Group 9:** `92-SV-4-5` is the one test audit eleven asked for on `SV-4-4`. Both were taken, nothing owed.
- **The switch must not go on without group 9:** "Practice this skill" on the new assignment page opens no skill until then. With the switch off it makes no difference.

| Group | What | Patches | Size | Tree after |
| --- | --- | --- | --- | --- |
| 2 to 4 | Home, the question frame, the frame and one full screen | 10 | 75 files, 4946 added, 123 removed | `ff260aa9c623f5498e684aa63a4bdfc629af880b` |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1971 added, 34 removed | `e30d965a67feb466065f23950b9d451de444bc47` |
| 6 | Late Passes, the way out, live rounds, a refused full screen | 6 | 36 files, 901 added, 66 removed | `4a85239c967037d62f1ca6a761b10b1809177e0b` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1420 added, 33 removed | `643a1794ecbead532adb8be5742d971f6d876f1b` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `527e3f6a191b1711643c27e5d68030141deb51f7` |
| 9 | The new Home under the first-load limit | 2 | 44 files, 839 added, 228 removed | `e07de29714c83b40fec498bf0d91785324694b0e` |

## Group 2 to 4: Home, the question frame, the frame and one full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `21-SV-4-1-screen.patch` | `4e5f9d59864e617a47446a6d660ff8eebe73caca25a44871e075a1d35059e8ee` | records cut again; as read: `615ba8089487` | `5a5f7ef8d58e` |
| `22-SV-4-2-mount-after-TV-1.patch` | `b92c2a48cd418dd04f18eadc79d918090703fae9bda27eaae32ab5976d841cf2` | records cut again; as read: `075df44363b0` | `5a92d7506d5e` |
| `23-SV-4-2b-estimate.patch` | `75b478d554e780ac8842830de9e0bcd28068c9d8239305a44d6832eec6e5253d` | records cut again; as read: `13806370ef96` | `c2b511de5c6b` |
| `31-05-A-on-SV-4.patch` | `14e790878a47834b949499f31c97cca6bbe11a107909e71624dbcf395c455b28` | records cut again; as read: `44420841e744` | `49afb2280765` |
| `32-05-C-on-SV-4.patch` | `2e3f04b298668592761fb03effa0b7ed3b63c72308bc6dd15f02ac5f4ecec068` | records cut again; as read: `45e53d65a418` | `f6e5e1003796` |
| `41-SV-1c-on-05-C.patch` | `b9d7d5b94a23aacb70e7a13d524881ce5a682170edda72f5929acc747bb709ff` | records cut again; as read: `0213e3480fe8` | `53e631d7af4d` |
| `42-05-D-one-full-screen.patch` | `0d91a53b75fa991da8dee43f3df601008b7c69bb80118cb34d35666c9fb8fbc2` | records cut again; as read: `66bbe350fa56` | `364350184645` |
| `43-05-E-short-window.patch` | `2d21db48c91f66f86b2026ea96d86cab51187ce2e00a69a59f19e36a0f01d6a8` | records cut again; as read: `880a2bc75603` | `0dbf0f3f8573` |
| `44-05-F-follow-ups.patch` | `5893f509f742daba00d94f1f356deea18f41b31a77e53fcddb51396b890d19ee` | records cut again; as read: `13363c8f0505` | `b83b4a3a90ad` |
| `45-05-H-three-owed-checks.patch` | `c94c8abb8010e841357d4c882fa405984a3605e7388a59084d01ec5604250a0f` | records cut again; as read: `9c54ef192b22` | `ff260aa9c623` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | as read | `fdee01f95fff` |
| `52-SV-2b-grades.patch` | `3f3d46279b122f2017141e765ed878ad0f5d1c8593958043c6b5c65fba80f069` | records cut again; as read: `30e81351cde7` | `22f494dd10bf` |
| `53-SV-2b-join-hide.patch` | `19e7744d0e443b6bd6b9e26965662c27bec65f21493148fe6f8169237b0aacef` | records cut again; as read: `96080992f76f` | `e30d965a67fe` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `683bfb19f1936dcfb56db47c44ddcb8298c3ec81879dafe57639698b7955fe09` | records cut again; as read: `6278b01a8856` | `f4db6e44889c` |
| `62-SV-2d-hand-over-the-way-out.patch` | `9b33babe9c2078ff853f8640db04b99d8fcee5191cb3ec81e961506d9964f3ca` | records cut again; as read: `57c25ea6fe0c` | `3591b48cbb26` |
| `63-SV-2f-under-a-live-round.patch` | `305922f5b9cf6729ee10a32cd82687d30402abfb424012289945eef60e5ef410` | records cut again; as read: `cada5dadb33e` | `5404d8025435` |
| `64-T-2-frame-tests.patch` | `9dbb6231e53c7b2f672b8bec9e033b44fbf0503b7deb17caae649e4fc51fcef9` | records cut again; as read: `3f7b3f71cfcf` | `eef21c507440` |
| `65-T-3-grades-tests.patch` | `109c501ca6517595e5f8653c68bda85ca442aef870ead32e776fe14428e8d293` | records cut again; as read: `86133f85b36a` | `188792c67010` |
| `66-SV-2g-full-screen-refused.patch` | `e3fb3b74417848377e0d9a203bf862854fc4def7e4d1c25902049ede01a70a08` | records cut again; as read: `46c7829e636c` | `4a85239c9670` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `71-SV-6-1-places.patch` | `defc8865f570b272ef05431189f661ac1a448164dc8288ac0e36b914a2a887da` | as read | `62b7148431ca` |
| `72-SV-6-2-mount.patch` | `980a37ab3a5d5b97767c6c8e2aa3723e67d2b8a26dce4a00657b02f8f5852685` | records cut again; as read: `85b03843a54b` | `643a1794ecbe` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `cfc0a8e72c924540905cc542b9659cbc63fa857dc2b4930d0fe078a6cf9d8ee4` | records cut again; as read: `ccafdc25c2e3` | `52e7cca191dd` |
| `82-SV-6-3-first-load-check.patch` | `ee39602dafe76ff49c8a02b5c159e70c28d0735eafdee476c16f68ff186ef302` | records cut again; as read: `43f63a1d5932` | `ab60f9a115a2` |
| `83-SV-6-4-live-challenge.patch` | `f9c51003fa644c9530bdda5ea9ceb1760043b2feda77f95ebd48be8793d23810` | records cut again; as read: `92277c8d04e1` | `b22f9897e959` |
| `84-SV-6-5-live-challenge-mount.patch` | `2f28d1d328fad89c654005cf8667b74d725aa001e6bbb6f54d693d76fc628bfd` | records cut again; as read: `f7cf36d7711c` | `527e3f6a191b` |

## Group 9: The new Home under the first-load limit

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `510a5d7958b8b883f0de9bffd530ef0097aacdad804a8c639f15b145ee1f7df6` | records cut again; as read: `1bff40b81537` | `08643b95cd5c` |
| `92-SV-4-5-never-mounted-again.patch` | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | as read | `e07de29714c8` |
