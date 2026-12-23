# The landing set, in pull-request-sized groups

Cut on `main` `5083a3cd6aac`, which has `FL-1` (#937) and group 1 (#942). Plain `git apply --index`, in this order. Files are in this folder; group 1's are gone from it, as it has landed.

- **STATUS: CHECKS RUNNING, DO NOT OPEN YET.** On this cut, after every group: ledger 0, switched-off build identical to `main`'s (785 files), lint 0.
  Still to come on it: the browser checks after groups 2 to 4 and on the end tree, the full suite on the end tree, and audit eleven on the new records.
- **The cut before** (`main` `6cfea1a5890e`, commit 7c370634e; the same patches outside the ledger's records): every student-view browser check CI runs passed after every one of the six groups, and audit eleven confirmed it.
  It was cut again because #901 changed the record file `App.jsx.json`, which `22` changes too.
- **Groups 2 to 4 are now ONE pull request.** Alone, group 2 fails CI (#950) and so would group 3: with the switch on, a phone loses its way to Tests, because the new Home takes away the old menu and the frame's More button came only with group 4. With the switch off nothing was wrong. #950 can keep its three commits: bring it up to `main`; the one clash is the record file `docs/plans/switch-ledger/src/App.jsx.json`. The tree must then be the one after `23` below. Then add 31 to 45.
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
| 2 to 4 | Home, the question frame, the frame and one full screen | 10 | 75 files, 4950 added, 123 removed | `61e72dbe10b807c132a729fa3bdc3a9ae03a0f1a` |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1971 added, 34 removed | `197b83575ebddba58c16b8f919e7dab11f77b17a` |
| 6 | Late Passes, the way out, live rounds, a refused full screen | 6 | 36 files, 901 added, 66 removed | `d8f121d6ca68d1a28a0d166cd20e45e797d761a6` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1425 added, 32 removed | `1182eb38a0d0ba2c39d32d4096a52aa5232469ba` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `7d4ad9702937396692aa6631407cb4ce31a66c78` |
| 9 | The new Home under the first-load limit | 2 | 44 files, 839 added, 228 removed | `46994feca6539fdbb37e4d9342e1689be4ce54b8` |

## Group 2 to 4: Home, the question frame, the frame and one full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `21-SV-4-1-screen.patch` | `4e5f9d59864e617a47446a6d660ff8eebe73caca25a44871e075a1d35059e8ee` | records cut again; as read: `615ba8089487` | `ccb089fa8355` |
| `22-SV-4-2-mount-after-TV-1.patch` | `390c5dfb7cbcbf10ea311a3b1ffd20b29d1c175248fa24d01f077514b15d1f4d` | records cut again; as read: `075df44363b0` | `09d0b00cad12` |
| `23-SV-4-2b-estimate.patch` | `75b478d554e780ac8842830de9e0bcd28068c9d8239305a44d6832eec6e5253d` | records cut again; as read: `13806370ef96` | `7ada6c78479c` |
| `31-05-A-on-SV-4.patch` | `a2184a221e67316310d92a475c2e66e9786dc17ba72f5f7dfe7208edb49dc693` | records cut again; as read: `44420841e744` | `fa008d7f7b92` |
| `32-05-C-on-SV-4.patch` | `2e3f04b298668592761fb03effa0b7ed3b63c72308bc6dd15f02ac5f4ecec068` | records cut again; as read: `45e53d65a418` | `4c2cff9cca9a` |
| `41-SV-1c-on-05-C.patch` | `baa02925c4d8eb5c52b3d435f0b7d97507e462b407f097cc61c673d153e5b492` | records cut again; as read: `0213e3480fe8` | `a0a629901a35` |
| `42-05-D-one-full-screen.patch` | `ae36b4a6f4fae16ad3a233863d670b18db8a76c10fd8b25767228aa5dd1bf93e` | records cut again; as read: `66bbe350fa56` | `2ab2ac779635` |
| `43-05-E-short-window.patch` | `2d21db48c91f66f86b2026ea96d86cab51187ce2e00a69a59f19e36a0f01d6a8` | records cut again; as read: `880a2bc75603` | `8ed4e8321496` |
| `44-05-F-follow-ups.patch` | `2dcad69dc259e904e437314d601128cdd8c7f57e75a1e9a06eb443322457bc51` | records cut again; as read: `13363c8f0505` | `ce3ce42ed5f8` |
| `45-05-H-three-owed-checks.patch` | `c94c8abb8010e841357d4c882fa405984a3605e7388a59084d01ec5604250a0f` | records cut again; as read: `9c54ef192b22` | `61e72dbe10b8` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | as read | `04b2560cace2` |
| `52-SV-2b-grades.patch` | `41ac172ffcb421c28c3564c8c5635da17ad9c1cd5154347dd76f654dacba1713` | records cut again; as read: `30e81351cde7` | `b0676b8c2854` |
| `53-SV-2b-join-hide.patch` | `19e7744d0e443b6bd6b9e26965662c27bec65f21493148fe6f8169237b0aacef` | records cut again; as read: `96080992f76f` | `197b83575ebd` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `09c864fabadafe5f4b8c7e482674f34e8ef6f4bdb7e566800dab1d2c7a21a61f` | records cut again; as read: `6278b01a8856` | `cdccd954c830` |
| `62-SV-2d-hand-over-the-way-out.patch` | `e42792e4e80ce951abd9164d8e335dc220e4a90bf71b6db943bf83aff0c2c691` | records cut again; as read: `57c25ea6fe0c` | `6a7f13649ba3` |
| `63-SV-2f-under-a-live-round.patch` | `b0d8d92542cd834f52016f460cda4bfef66a41ad68f23b4396be929120119e22` | records cut again; as read: `cada5dadb33e` | `dd5bb36fce04` |
| `64-T-2-frame-tests.patch` | `644fe6e483851fe0662a0731ef57ebec9d4478ade97634e0dc8859dcbb5600b1` | records cut again; as read: `3f7b3f71cfcf` | `c7fc6233bce2` |
| `65-T-3-grades-tests.patch` | `fb448ddc638f5817e1932c0dd9ba7d69c26ad2f1d636bf68fd8858f025edd12a` | records cut again; as read: `86133f85b36a` | `1f88cb7eac43` |
| `66-SV-2g-full-screen-refused.patch` | `7ad98c66f598ab2f190dfbf3a2df75375b777d800f86d591fe25f4ab24fe554c` | records cut again; as read: `46c7829e636c` | `d8f121d6ca68` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `71-SV-6-1-places.patch` | `defc8865f570b272ef05431189f661ac1a448164dc8288ac0e36b914a2a887da` | as read | `21f370b9f099` |
| `72-SV-6-2-mount.patch` | `c87821220ed085db79bfe0dcf54fefb9203cd5b5fc19ffa884427e558cfbabe9` | records cut again; as read: `85b03843a54b` | `1182eb38a0d0` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `43b2f1a6a5d7f6c4af1291b7fc56ad82523e8ef764d7060d1cc741263107fd29` | records cut again; as read: `ccafdc25c2e3` | `8ced095b9d73` |
| `82-SV-6-3-first-load-check.patch` | `aef209ae4a968b9e4fef3de347ceb030c5aa9d52bb13c83782f2753ad06c6d22` | records cut again; as read: `43f63a1d5932` | `b896f1061b9d` |
| `83-SV-6-4-live-challenge.patch` | `7e78e6ca63f68de42cfaeb432b600e731a579853c31878a0c9f33aa466c382dd` | records cut again; as read: `92277c8d04e1` | `e567681a1e71` |
| `84-SV-6-5-live-challenge-mount.patch` | `5fb97897a5085b29c5368bb46fce74fd6d1756a43e7240184df2bbfa2a3d8abf` | records cut again; as read: `f7cf36d7711c` | `7d4ad9702937` |

## Group 9: The new Home under the first-load limit

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `510a5d7958b8b883f0de9bffd530ef0097aacdad804a8c639f15b145ee1f7df6` | records cut again; as read: `1bff40b81537` | `85f9fc78624c` |
| `92-SV-4-5-never-mounted-again.patch` | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | as read | `46994feca653` |
