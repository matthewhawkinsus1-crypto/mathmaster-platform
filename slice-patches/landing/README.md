# The landing set, in pull-request-sized groups

**First `FL-1` lands** (screens lane, `bdbbf151f5e1`, draft #937, the owner's yes, Q272). These groups are cut on `main` `e9327740ce0d` with `FL-1` on it, tree
`a22517f78a15`. Plain `git apply --index`, in this order. Files are in this folder.

- **Outside the ledger's records every patch is, line for line, the one its audit took** (compared by script). "As read" means the very file.
- **"Records cut again":** only `docs/plans/switch-ledger/src/` differs. Each group's records are cut against the group before it, because the ledger
  compares a pull request with the `main` it goes on: once a group has landed, a change beside its lines is a different hunk. Every hunk is in box (b).
  A hunk that got a new record says "Changed by <patch>, inside what is boxed as: <the words as read>".
- The ledger exits 0 after every patch, against the group before.
- **Land the groups in order, and check the next one again if `main` moved.** If the switch list or `vite.config.js`'s imports clash, run `slice-patches/make-room.mjs`.
- **The cut before this one** (dd800a58e, on `main` without `FL-1`) was gated whole: 22,315 pass, 0 fail, 2 skipped; 480 of 480 browser checks; audit eleven confirmed it.
  This one is asked of audit eleven again.
- **`main` moved to `2e9ff54b9` (#929):** `FL-1` and groups 1 to 8 apply there unchanged, ledger 0 after `FL-1` and after each group. The trees there: `FL-1` `e15e103e2571`, then
  `e05006fd8294`, `e74e5d259beb`, `68ed49d078c3`, `751d9e92b2d6`, `8292efef0b60`, `6f131e80e2a9`, `534639774d4c`, `9eb5c42dc8b1`, and `2cd4cd15d759` after group 9. The gate of group 9 below ran on that base.
- **Group 9 is gated, and held until audit eleven has read it.** `SV-4-4` as read is `1bff40b81537` (it replaces `e2e29aa2154d`, which failed the listener guard; the code was
  changed, not the guard). On `main` `2e9ff54b9` with `FL-1` and groups 1 to 8, tree `2cd4cd15d759`: full platform suite 22,334 pass, 0 fail, 2 skipped, exit 0; 480 of 480 browser
  checks; ledger 0; lint 0; switched-off build the same as with `FL-1` alone after group 8 and after group 9 (784 files).
  **With `FL-1` in, the switch must not go on without group 9:** "Practice this skill" on the new assignment page opens no skill until then. With the switch off it makes no difference.

| Group | What | Patches | Size | Tree after |
| --- | --- | --- | --- | --- |
| 1 | Room in two lists; Assignments list and the assignment page | 6 | 32 files, 2192 added, 28 removed | `c16fa64d69e9d78b83cf4aa359e35d0c4c8d8ca5` |
| 2 | Home | 3 | 20 files, 919 added, 22 removed | `46ee1ff74a9925f47f139c0ae62770a561fcc5a2` |
| 3 | The question frame | 2 | 36 files, 2112 added, 11 removed | `cac4b0c43b5bc7c9cd01c7b88233465cb2c3220d` |
| 4 | The frame (1c) and one full screen | 5 | 35 files, 2000 added, 146 removed | `f2573337398fb033a2959cdf449080bb8e6bdd6f` |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1971 added, 34 removed | `9e22dc349d49e80601c759e189bee3eb87bb628c` |
| 6 | Late Passes, the way out, live rounds, a refused full screen | 6 | 36 files, 901 added, 66 removed | `8a27a2840fb3b5062912cc5dc6a1458d657941c9` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1425 added, 32 removed | `05ab18bb907bc1b2ecadbacfde167488d75d31e0` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `bda409ebaf2709dde96f6ac85c1ee3ab27850a8e` |
| 9 | The new Home under the first-load limit | 1 | 44 files, 809 added, 228 removed | `59ecec7d610017b3e586bcac44b4d9a8ca11d839` |

## Group 1: Room in two lists; Assignments list and the assignment page

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `11-SV-M-make-room.patch` | `c7b807baf1d7a75002de0f369f1bc0eea80b59ce9aabe9f3057d8526ac412532` | as read | `0759e2497ca1` |
| `12-T-1-secure-navigation-check.patch` | `8ae4454d87a8cdbb3ec200829966e37e9312ee5c2e49cf907988d9b2633a4bb8` | as read | `542247569b74` |
| `13-SV-3-1-screens.patch` | `3623197e666b2eaa3b85220c8d197b204ccf100fe536bd1b355e969a755609da` | as read | `78478993e475` |
| `14-SV-3-2-mount-after-TV-1.patch` | `ce85693d66a37cd295e5198ab8a5c57b998795f54460d180f59771e3875e2f25` | records cut again; as read: `444b57ede525` | `3f518b156357` |
| `15-SV-3-3-hide-guard.patch` | `f4905ae2d725813eb7c549995258100c63d5fd9cc662b95e8c4dbf6d0e8d24f3` | as read | `023bff32c72a` |
| `16-SV-3-4-audit.patch` | `3780581b15c479eca7e1ddc7e8e144a2311a1c51c6c681066adfd37020e219ef` | as read | `c16fa64d69e9` |

## Group 2: Home

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `21-SV-4-1-screen.patch` | `4e5f9d59864e617a47446a6d660ff8eebe73caca25a44871e075a1d35059e8ee` | records cut again; as read: `615ba8089487` | `992d45e3a26a` |
| `22-SV-4-2-mount-after-TV-1.patch` | `00b65cd9364eb4341548f655e278b659ce478444adcc3304c417cd8c6d03687c` | records cut again; as read: `075df44363b0` | `913bd2b74c81` |
| `23-SV-4-2b-estimate.patch` | `75b478d554e780ac8842830de9e0bcd28068c9d8239305a44d6832eec6e5253d` | records cut again; as read: `13806370ef96` | `46ee1ff74a99` |

## Group 3: The question frame

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `31-05-A-on-SV-4.patch` | `44420841e744a8694d8fd838db2a35756126f36ca0ddcdd94e8d4ffa63b311c5` | as read | `962a341032ff` |
| `32-05-C-on-SV-4.patch` | `45e53d65a418c96e4ea05bf095b0af9014f2c757623201368fe80b07f0e8abeb` | as read | `cac4b0c43b5b` |

## Group 4: The frame (1c) and one full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `41-SV-1c-on-05-C.patch` | `bf7305750fc306c62f704c78e794ae4b9be39073f8a46d1c1a6f985baf89b987` | records cut again; as read: `0213e3480fe8` | `a50eea9acff7` |
| `42-05-D-one-full-screen.patch` | `5018bad4f134bd17357c5318f3d10dc01da8532d711284c0dd9f65b1aca794c6` | records cut again; as read: `66bbe350fa56` | `824840744dd9` |
| `43-05-E-short-window.patch` | `d2dbc0d879fdc623c3378c905505fbcf611ff2cef8446d9a2ed8b11f2444aacc` | records cut again; as read: `880a2bc75603` | `871667407e41` |
| `44-05-F-follow-ups.patch` | `109d7fbabe345598c7a18296288a8f2c21ab227a3d381ed2471c8ea8b1f21e26` | records cut again; as read: `13363c8f0505` | `e7a7eba3b743` |
| `45-05-H-three-owed-checks.patch` | `3d506d39e4f1a292f74435b963caf215e8e679ca384a536093b045d05e3b9469` | records cut again; as read: `9c54ef192b22` | `f2573337398f` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | as read | `a3bec41e54b8` |
| `52-SV-2b-grades.patch` | `6b396faa150bcd85421fafdcde0560806da9a7b699f9575e27fba280ff419c72` | records cut again; as read: `30e81351cde7` | `e1d2d36bb722` |
| `53-SV-2b-join-hide.patch` | `3095b1eddce816aa84d155a31addab0e82d4e0aa5e10f5a3c520f85595e80e96` | records cut again; as read: `96080992f76f` | `9e22dc349d49` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `ec4aa24bf93fd69a1931d1cba14e30b069c898173b5d1bf05afc4b9aadcbec65` | records cut again; as read: `6278b01a8856` | `6d3ad211e2e6` |
| `62-SV-2d-hand-over-the-way-out.patch` | `ac7a67ff6610fd70ce369d885801417d4bf66b4e79c6a934bccb15a3048b0fd2` | records cut again; as read: `57c25ea6fe0c` | `b1c9a8eead21` |
| `63-SV-2f-under-a-live-round.patch` | `e2fde9712d63a25d76ec12323acc38bc6fb7e4a1d9bc6964af9798ee31ead761` | records cut again; as read: `cada5dadb33e` | `707188513db6` |
| `64-T-2-frame-tests.patch` | `2041d905d0ccdc088520feb5598b8982ad39e760860eec7be6080f64c8fb6ec7` | records cut again; as read: `3f7b3f71cfcf` | `dc7c3c7479cb` |
| `65-T-3-grades-tests.patch` | `9354a3810a040d5a9b97d58ab8c4f40411539ea0cf82660f3c34f9386ac9404d` | records cut again; as read: `86133f85b36a` | `e909482b5e3f` |
| `66-SV-2g-full-screen-refused.patch` | `64663d0ae26da293e6fa7093d9c55d55d33d7f592df8ebf962f342d0602b8205` | records cut again; as read: `46c7829e636c` | `8a27a2840fb3` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `71-SV-6-1-places.patch` | `defc8865f570b272ef05431189f661ac1a448164dc8288ac0e36b914a2a887da` | as read | `9b54795930e1` |
| `72-SV-6-2-mount.patch` | `2353e0cac93223faf0609a50d277cc3497e0b5623c7d0cce9f9f8dfad6ed8bad` | records cut again; as read: `85b03843a54b` | `05ab18bb907b` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `a439a5a07343f0e0dc7b1e7f0e86b5fe7b1a76f84f0dd002c101f867cd6f9e51` | records cut again; as read: `ccafdc25c2e3` | `d6f6516eb1b9` |
| `82-SV-6-3-first-load-check.patch` | `73515aad7237d2512189dcb2e34bfd2b6c7f67c3d9d32e766deef6676dde5cc1` | records cut again; as read: `43f63a1d5932` | `782dd64f600a` |
| `83-SV-6-4-live-challenge.patch` | `a364de62e718482c5b1ae35c6c88220f8be15436f67a02fcb416dd597765b2f9` | records cut again; as read: `92277c8d04e1` | `dcc297494d85` |
| `84-SV-6-5-live-challenge-mount.patch` | `6dfbc66850c4067b97a50efef75d9e1e5b818bfac91fb71dfb0b24d55d7c35fe` | records cut again; as read: `f7cf36d7711c` | `bda409ebaf27` |

## Group 9: The new Home under the first-load limit

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `701e66af09ac9eb96e4e46bcbb084b183db69c68abe31855a4e520159dca7f99` | records cut again; as read: `1bff40b81537` | `59ecec7d6100` |
