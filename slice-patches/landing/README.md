# The landing set, in pull-request-sized groups

Cut on `main` `6cfea1a5890e`, which has `FL-1` (#937) and group 1 (#942). Plain `git apply --index`, in this order. Files are in this folder; group 1's are gone from it, as it has landed.

- **STATUS: CHECKS RUNNING, DO NOT OPEN YET.** Done on this cut: after every group, ledger 0, switched-off build identical to `main`'s (784 files), lint 0; audit eleven confirmed the records, checksums and trees. Still to come: every student-view browser check CI runs, after each group; then the full suite on the end tree.
- **Groups 2 to 4 are now ONE pull request.** Alone, group 2 fails CI (#950) and so would group 3: with the switch on, a phone loses its way to Tests, because the new Home takes away the old menu and the frame's More button came only with group 4. With the switch off nothing was wrong. #950 can keep its three commits (21 to 23 are the same files) and get 31 to 45 on top.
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
| 2 to 4 | Home, the question frame, the frame and one full screen | 10 | 75 files, 4950 added, 123 removed | `a889d5e45c70fa9a47e1bb2a197d7dae62217556` |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1971 added, 34 removed | `ea1cd19940ba7d97c9771ebf3ca6ecc90f78c5d9` |
| 6 | Late Passes, the way out, live rounds, a refused full screen | 6 | 36 files, 901 added, 66 removed | `38a68c53eae62c6fcdb0cc36050056f371998395` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1425 added, 32 removed | `c8a9c9158685296f820ca976777cdff3582347bc` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `dea8da8a7477fd860448c17abe498b89b22c1631` |
| 9 | The new Home under the first-load limit | 2 | 44 files, 839 added, 228 removed | `cd1c5df6869599a90a0d976ef7e23fd2df35cd72` |

## Group 2 to 4: Home, the question frame, the frame and one full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `21-SV-4-1-screen.patch` | `4e5f9d59864e617a47446a6d660ff8eebe73caca25a44871e075a1d35059e8ee` | records cut again; as read: `615ba8089487` | `9684b506ae55` |
| `22-SV-4-2-mount-after-TV-1.patch` | `6b8afa9e839364d4591ae2dabdce6e00fc1b723ce2655352ea2e69549c717752` | records cut again; as read: `075df44363b0` | `937e06250b2f` |
| `23-SV-4-2b-estimate.patch` | `75b478d554e780ac8842830de9e0bcd28068c9d8239305a44d6832eec6e5253d` | records cut again; as read: `13806370ef96` | `fa13039704c6` |
| `31-05-A-on-SV-4.patch` | `f8b6f9a9193387aa30c9551b3f4f11081222eeda391b3e049cffad04b487245d` | records cut again; as read: `44420841e744` | `b536524ab8ff` |
| `32-05-C-on-SV-4.patch` | `2e3f04b298668592761fb03effa0b7ed3b63c72308bc6dd15f02ac5f4ecec068` | records cut again; as read: `45e53d65a418` | `54f7facda4fa` |
| `41-SV-1c-on-05-C.patch` | `baa02925c4d8eb5c52b3d435f0b7d97507e462b407f097cc61c673d153e5b492` | records cut again; as read: `0213e3480fe8` | `3efa71364a39` |
| `42-05-D-one-full-screen.patch` | `ae36b4a6f4fae16ad3a233863d670b18db8a76c10fd8b25767228aa5dd1bf93e` | records cut again; as read: `66bbe350fa56` | `64c0a4eb5d64` |
| `43-05-E-short-window.patch` | `2d21db48c91f66f86b2026ea96d86cab51187ce2e00a69a59f19e36a0f01d6a8` | records cut again; as read: `880a2bc75603` | `59fc2a82d400` |
| `44-05-F-follow-ups.patch` | `2dcad69dc259e904e437314d601128cdd8c7f57e75a1e9a06eb443322457bc51` | records cut again; as read: `13363c8f0505` | `68e1ba554f76` |
| `45-05-H-three-owed-checks.patch` | `c94c8abb8010e841357d4c882fa405984a3605e7388a59084d01ec5604250a0f` | records cut again; as read: `9c54ef192b22` | `a889d5e45c70` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | as read | `08a9225b6069` |
| `52-SV-2b-grades.patch` | `54a8d18c97ae1a471a51bdbb312b70e3f593bca04054c0318ec3e63876eb8d48` | records cut again; as read: `30e81351cde7` | `677c4ecb6dc3` |
| `53-SV-2b-join-hide.patch` | `19e7744d0e443b6bd6b9e26965662c27bec65f21493148fe6f8169237b0aacef` | records cut again; as read: `96080992f76f` | `ea1cd19940ba` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `df2dc939dda0d4d99a1859784156c65f1b011263a1bb04f5506a51f88dff216d` | records cut again; as read: `6278b01a8856` | `ed27ddf9974a` |
| `62-SV-2d-hand-over-the-way-out.patch` | `b9c26af231f765b90984371bd62f669e500884ef6bd41090dfde5bf0caa61784` | records cut again; as read: `57c25ea6fe0c` | `98544b1593ea` |
| `63-SV-2f-under-a-live-round.patch` | `d8b46a7841b7878245c3354b0e95ef4ae12b294fe993e2714e64a1465583dccf` | records cut again; as read: `cada5dadb33e` | `6bf420454e95` |
| `64-T-2-frame-tests.patch` | `7568a4d13a16bfe1ffc27431a031205513b39bed23c29b53f666b5857d57ba93` | records cut again; as read: `3f7b3f71cfcf` | `dd4cec52279a` |
| `65-T-3-grades-tests.patch` | `424c75975fd744104916d58e5a0eba51eb1f83050a6b675386ee8273e39df34f` | records cut again; as read: `86133f85b36a` | `f575efc85710` |
| `66-SV-2g-full-screen-refused.patch` | `5872c95bb0ebf52e13f49162c15b06b0c74abd36d4c612b71a98c07b3c066da6` | records cut again; as read: `46c7829e636c` | `38a68c53eae6` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `71-SV-6-1-places.patch` | `defc8865f570b272ef05431189f661ac1a448164dc8288ac0e36b914a2a887da` | as read | `17986be4a85c` |
| `72-SV-6-2-mount.patch` | `c87821220ed085db79bfe0dcf54fefb9203cd5b5fc19ffa884427e558cfbabe9` | records cut again; as read: `85b03843a54b` | `c8a9c9158685` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `fb055d025068f7a5f659f88d8305e7d60b6d48710bb982271b490e9784c6e876` | records cut again; as read: `ccafdc25c2e3` | `0112addb010d` |
| `82-SV-6-3-first-load-check.patch` | `829ea7021cc56da7586e2c4017c981dee7d02a69c73aa2b59643b2b12197dd47` | records cut again; as read: `43f63a1d5932` | `a460e8cd5b9f` |
| `83-SV-6-4-live-challenge.patch` | `509eb80b2cb260cb5a13d309964a7370ab399d988013d77463376901082ca5b7` | records cut again; as read: `92277c8d04e1` | `d3bb0f93b8a8` |
| `84-SV-6-5-live-challenge-mount.patch` | `4835ccc83952f33e8fe3177dd0b403637bdf1b31262b19568c3e551a4a5d5073` | records cut again; as read: `f7cf36d7711c` | `dea8da8a7477` |

## Group 9: The new Home under the first-load limit

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `510a5d7958b8b883f0de9bffd530ef0097aacdad804a8c639f15b145ee1f7df6` | records cut again; as read: `1bff40b81537` | `8c83cc6e3b68` |
| `92-SV-4-5-never-mounted-again.patch` | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | as read | `cd1c5df68695` |
