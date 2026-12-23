# The landing set, in pull-request-sized groups

Cut on **`main` `5083a3cd6aac` with #926 merged** (head `5b741a6d9f5f`, which holds #925 and #964; tree `74a92766b67d`), as the integrator asked. It goes on once #926 has landed, not before. That `main` has `FL-1` (#937) and group 1 (#942). Plain `git apply --index`, in this order. Files are in this folder; group 1's are gone from it, as it has landed.

- **STATUS: CHECKS RUNNING, DO NOT OPEN YET.** On this cut, after every group: ledger 0, switched-off build identical to its base's (789 files), lint 0.
  Still to come on it: the browser checks after groups 2 to 4 and on the end tree, the full suite on the end tree, and audit eleven on the new records.
- **An earlier cut** (`main` `6cfea1a5890e`, commit 7c370634e; the same patches outside the ledger's records): every student-view browser check CI runs passed after every one of the six groups, and audit eleven confirmed it.
- **#958 and #954 change these records again** if they land first: `22` stops applying on `App.jsx.json`. If groups 2 to 4 land before them, groups 5, 6 and 8 share `App.jsx.json` with both and are cut again after them; `72` and `81` also share a file with #954.
- **Groups 2 to 4 are now ONE pull request.** Alone, group 2 fails CI (#950) and so would group 3: with the switch on, a phone loses its way to Tests, because the new Home takes away the old menu and the frame's More button came only with group 4. With the switch off nothing was wrong. #950 can keep its three commits: merged with this base it has no clash and gives the very tree after `23` below. Then add 31 to 45.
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
| 2 to 4 | Home, the question frame, the frame and one full screen | 10 | 75 files, 4948 added, 123 removed | `3e5da0d87151fd0eac6f0117af91d9201f96e56a` |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1971 added, 34 removed | `2fe0b6fca14379aba522132e56afa7f6c2e0b414` |
| 6 | Late Passes, the way out, live rounds, a refused full screen | 6 | 36 files, 901 added, 66 removed | `cc5025392a09b79e43d8c8f299324df362c0ce1f` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1421 added, 32 removed | `d9f6f00a6df71db484c5bdd697c80714c9c46764` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `ab2b8f17ba95a9f86461ad010e435c0955d8d25a` |
| 9 | The new Home under the first-load limit | 2 | 44 files, 839 added, 228 removed | `f07b76630f18ad028a37ef57f7b096f9deb6d95a` |

## Group 2 to 4: Home, the question frame, the frame and one full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `21-SV-4-1-screen.patch` | `4e5f9d59864e617a47446a6d660ff8eebe73caca25a44871e075a1d35059e8ee` | records cut again; as read: `615ba8089487` | `f846f79c5161` |
| `22-SV-4-2-mount-after-TV-1.patch` | `d2083cfdc960ea53793d94f59c1297f608fa66ad158949424b383d9943e244a9` | records cut again; as read: `075df44363b0` | `34e91cdde65b` |
| `23-SV-4-2b-estimate.patch` | `75b478d554e780ac8842830de9e0bcd28068c9d8239305a44d6832eec6e5253d` | records cut again; as read: `13806370ef96` | `3af2dbac148d` |
| `31-05-A-on-SV-4.patch` | `05517af1de15ceb33617cc4f87b94bd6c55cfaf4a1fa18125be2a80434a4d99d` | records cut again; as read: `44420841e744` | `3f50e4aeceac` |
| `32-05-C-on-SV-4.patch` | `2e3f04b298668592761fb03effa0b7ed3b63c72308bc6dd15f02ac5f4ecec068` | records cut again; as read: `45e53d65a418` | `6ce970f8b477` |
| `41-SV-1c-on-05-C.patch` | `d5b3cccefd839e7a7bdc8d7df46c9a84eda7141490bd383a890fc5c9fb93bdd4` | records cut again; as read: `0213e3480fe8` | `58688713dd54` |
| `42-05-D-one-full-screen.patch` | `6fc717886907e344cff886dd58d7686ee0678bd6d36cda3332c50a825f31c2c2` | records cut again; as read: `66bbe350fa56` | `7aa479fa231e` |
| `43-05-E-short-window.patch` | `2d21db48c91f66f86b2026ea96d86cab51187ce2e00a69a59f19e36a0f01d6a8` | records cut again; as read: `880a2bc75603` | `8019a2c201b2` |
| `44-05-F-follow-ups.patch` | `c5b7a1a8e5ae810e9d4be6d580f248ed8068ae6c7e122b7a10554f69b84b9578` | records cut again; as read: `13363c8f0505` | `dfd38c71cef2` |
| `45-05-H-three-owed-checks.patch` | `c94c8abb8010e841357d4c882fa405984a3605e7388a59084d01ec5604250a0f` | records cut again; as read: `9c54ef192b22` | `3e5da0d87151` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | as read | `795182e02187` |
| `52-SV-2b-grades.patch` | `d732e746f87c86d4d64fce8f14f41d4aca1e87bb3822761f5def8a9431e0e75c` | records cut again; as read: `30e81351cde7` | `c173c48519f1` |
| `53-SV-2b-join-hide.patch` | `19e7744d0e443b6bd6b9e26965662c27bec65f21493148fe6f8169237b0aacef` | records cut again; as read: `96080992f76f` | `2fe0b6fca143` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `0b1094fd697c2ad89895269d70b8b8f24ac912d798ca224ed758698a070f04fb` | records cut again; as read: `6278b01a8856` | `a53a941b4ef4` |
| `62-SV-2d-hand-over-the-way-out.patch` | `0b0274e3662776609a5f32f2f14d6fb33d02423a8b490249f37a8114d62ca3cc` | records cut again; as read: `57c25ea6fe0c` | `04fb28f2411f` |
| `63-SV-2f-under-a-live-round.patch` | `3caad0e99df933042541005b8a834719333f5dda85f28c31021857e29383529a` | records cut again; as read: `cada5dadb33e` | `a450ef0ca76e` |
| `64-T-2-frame-tests.patch` | `b30f063385c8e47dd44f1ca9b43972817ed8d59e8d710bc8b6e02bc315269fb4` | records cut again; as read: `3f7b3f71cfcf` | `6885ba6a9f88` |
| `65-T-3-grades-tests.patch` | `92060d25a3812b97dfa4ad4cf82be0af1607e3cfa6b3c9663204a6a4eceda482` | records cut again; as read: `86133f85b36a` | `384fd619d2ac` |
| `66-SV-2g-full-screen-refused.patch` | `fc96886b69ad2d76c3d9826809b6fdb45b68fdd82012d99378d66ffb07962375` | records cut again; as read: `46c7829e636c` | `cc5025392a09` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `71-SV-6-1-places.patch` | `defc8865f570b272ef05431189f661ac1a448164dc8288ac0e36b914a2a887da` | as read | `f922688f6357` |
| `72-SV-6-2-mount.patch` | `7dd4ca0a8887905397b623dd5e12901ba33c3a2d92710faffade302c81402d94` | records cut again; as read: `85b03843a54b` | `d9f6f00a6df7` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `f18792e7594eb40b3cd58ab913d9b4274895a65dbcd6927a98f55b6e2daa6b51` | records cut again; as read: `ccafdc25c2e3` | `040c0b31d9f4` |
| `82-SV-6-3-first-load-check.patch` | `f21f1c5f7046324b3b2f49a786e55d7c8112b15efe76c4e68732f8b805e6fd89` | records cut again; as read: `43f63a1d5932` | `06d1074f7843` |
| `83-SV-6-4-live-challenge.patch` | `268021001480539e2bd8b7fd497907d3c9091d629139b3b6000c92aed99e1e2f` | records cut again; as read: `92277c8d04e1` | `1c9f6cba6bcc` |
| `84-SV-6-5-live-challenge-mount.patch` | `93f827f4d8a62de771df35b7c2b67650f7b1958ad811b937504e6b374cc3257c` | records cut again; as read: `f7cf36d7711c` | `ab2b8f17ba95` |

## Group 9: The new Home under the first-load limit

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `510a5d7958b8b883f0de9bffd530ef0097aacdad804a8c639f15b145ee1f7df6` | records cut again; as read: `1bff40b81537` | `f233c1a5736e` |
| `92-SV-4-5-never-mounted-again.patch` | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | as read | `f07b76630f18` |
