# The landing set, in pull-request-sized groups

Cut on `main` `c9734b4b6bbe`, which has `FL-1` (#937). Plain `git apply --index`, in this order. Files are in this folder.

- **Outside the ledger's records every patch is, line for line, the one its audit took** (compared by script), except `SV-M`. "As read" means the very file.
- **`SV-M` is cut again for this `main`:** #930 and others put two imports right below `CALCULATOR_TECHNIQUES` in `vite.config.js`. `slice-patches/make-room.mjs` now moves
  those up as well. It still only moves `main`'s own lines: both files hold the same lines before and after.
- **"Records cut again":** only `docs/plans/switch-ledger/src/` differs. Each group's records are cut against the group before it, because the ledger
  compares a pull request with the `main` it goes on: once a group has landed, a change beside its lines is a different hunk. Every hunk is in box (b).
  A hunk that got a new record says "Changed by <patch>, inside what is boxed as: <the words as read>". No record of `main`'s own is lost or reworded.
- **After every group:** ledger 0 after each patch, against the group before; switched-off build identical to `main`'s (784 files); lint 0.
- **Land the groups in order, and check the next one again if `main` moved.** If the switch list or `vite.config.js`'s imports clash, run `slice-patches/make-room.mjs`.
- **On the end tree** (`86cdc22228d8`, all nine groups): full platform suite 22,386 tests, 22,384 pass, 0 fail, 2 skipped, exit 0; 480 of 480 browser checks.
- **Audit eleven confirmed groups 1 to 8 on this cut,** `SV-M` included. **Land them one by one:** over several groups at once the ledger exits 1.
- **Group 9:** `SV-4-4` as read is `1bff40b81537`. Audit eleven: TAKE WITH CHANGES, switch off; one test owed. That test is `92-SV-4-5`: one test file, no build change. Checked here: the auditor's fault goes red 3 times of 3, and with eight copies running at once the file passes 32 times of 32. Audit eleven has it; until it says take, land `91` alone or wait.
- **The switch must not go on without group 9:** "Practice this skill" on the new assignment page opens no skill until then. With the switch off it makes no difference.

| Group | What | Patches | Size | Tree after |
| --- | --- | --- | --- | --- |
| 1 | Room in two lists; Assignments list and the assignment page | 6 | 32 files, 2194 added, 30 removed | `61c243e5e9533a15ac60eb98e0b1193e814f953b` |
| 2 | Home | 3 | 20 files, 919 added, 22 removed | `7946a0cf933fb2ab04e2a64732e09cb7421efa5c` |
| 3 | The question frame | 2 | 36 files, 2110 added, 11 removed | `d2ac4b3616502f17aa97e905c63ab7c2397ef607` |
| 4 | The frame (1c) and one full screen | 5 | 35 files, 2000 added, 146 removed | `de73a49c4bf7ece22e4c22622e7357309b631b9d` |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1971 added, 34 removed | `6d9b3d998c6ce1f5475037c55b3f2f1efd2a35e9` |
| 6 | Late Passes, the way out, live rounds, a refused full screen | 6 | 36 files, 901 added, 66 removed | `ac1aea526f23a0212a1a384f7737e418cefbb2cf` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1425 added, 32 removed | `4c5cde7549c3b5a12b5a1f335de43d61fb855233` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `661dd5dc0d09095a1131211e8046d8e287df7dfc` |
| 9 | The new Home under the first-load limit | 2 | 44 files, 839 added, 228 removed | `b65914de8d586d12e013cd180b47a9233304b6a3` |

## Group 1: Room in two lists; Assignments list and the assignment page

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `11-SV-M-make-room.patch` | `9a126d51467e0e87371ba1c44b732e97aba709432d014079574cb2d7d58976d9` | cut again, moves only; as read: `c7b807baf1d7` | `18ee1c58025f` |
| `12-T-1-secure-navigation-check.patch` | `8ae4454d87a8cdbb3ec200829966e37e9312ee5c2e49cf907988d9b2633a4bb8` | as read | `655b4ad68168` |
| `13-SV-3-1-screens.patch` | `3623197e666b2eaa3b85220c8d197b204ccf100fe536bd1b355e969a755609da` | as read | `86f27a8963fa` |
| `14-SV-3-2-mount-after-TV-1.patch` | `20e42a3b75c5a3294875ecc63d7759b236903d8ca8d8d2201379b5531526f25c` | records cut again; as read: `444b57ede525` | `487f74419c10` |
| `15-SV-3-3-hide-guard.patch` | `f4905ae2d725813eb7c549995258100c63d5fd9cc662b95e8c4dbf6d0e8d24f3` | as read | `35073155b4da` |
| `16-SV-3-4-audit.patch` | `3780581b15c479eca7e1ddc7e8e144a2311a1c51c6c681066adfd37020e219ef` | as read | `61c243e5e953` |

## Group 2: Home

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `21-SV-4-1-screen.patch` | `4e5f9d59864e617a47446a6d660ff8eebe73caca25a44871e075a1d35059e8ee` | records cut again; as read: `615ba8089487` | `5927fce60960` |
| `22-SV-4-2-mount-after-TV-1.patch` | `6b8afa9e839364d4591ae2dabdce6e00fc1b723ce2655352ea2e69549c717752` | records cut again; as read: `075df44363b0` | `ea6c1e163b65` |
| `23-SV-4-2b-estimate.patch` | `75b478d554e780ac8842830de9e0bcd28068c9d8239305a44d6832eec6e5253d` | records cut again; as read: `13806370ef96` | `7946a0cf933f` |

## Group 3: The question frame

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `31-05-A-on-SV-4.patch` | `8e6581954bbd586969052e72924e08a91c526119dfbcde668fa69b728d2c4b7d` | records cut again; as read: `44420841e744` | `71e00d42eb39` |
| `32-05-C-on-SV-4.patch` | `45e53d65a418c96e4ea05bf095b0af9014f2c757623201368fe80b07f0e8abeb` | as read | `d2ac4b361650` |

## Group 4: The frame (1c) and one full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `41-SV-1c-on-05-C.patch` | `7b223e751498030838b7065be8922ba23e18868463596e4a4c429f74bf6db935` | records cut again; as read: `0213e3480fe8` | `d21af3339be4` |
| `42-05-D-one-full-screen.patch` | `1dfa13b1277898da7d262bd6ee858372339403bb7d6632a9eb50d72fe6434970` | records cut again; as read: `66bbe350fa56` | `0c26a248191c` |
| `43-05-E-short-window.patch` | `7710fd04630a3aff434c3c26bfaf143e7145e0f9ce89cea7267ed3c7259a37c0` | records cut again; as read: `880a2bc75603` | `f0949c8cf5e4` |
| `44-05-F-follow-ups.patch` | `b1bd0df2993da5e755a02f08997ce86aa98c5989e9371b5dceed3bc76ffc6e29` | records cut again; as read: `13363c8f0505` | `d8cba10a66f6` |
| `45-05-H-three-owed-checks.patch` | `d10028af6bb0ab3f729428694ce77cd9ab08d4ef0c843ba3e1274608b53dc612` | records cut again; as read: `9c54ef192b22` | `de73a49c4bf7` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | as read | `078b3f5bfc16` |
| `52-SV-2b-grades.patch` | `11359397005353b1250970c2e7e2b94f93792b4d4071aaed9324985a67df67f6` | records cut again; as read: `30e81351cde7` | `4373d85cec86` |
| `53-SV-2b-join-hide.patch` | `3095b1eddce816aa84d155a31addab0e82d4e0aa5e10f5a3c520f85595e80e96` | records cut again; as read: `96080992f76f` | `6d9b3d998c6c` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `df2dc939dda0d4d99a1859784156c65f1b011263a1bb04f5506a51f88dff216d` | records cut again; as read: `6278b01a8856` | `0f45b109499c` |
| `62-SV-2d-hand-over-the-way-out.patch` | `ac7a67ff6610fd70ce369d885801417d4bf66b4e79c6a934bccb15a3048b0fd2` | records cut again; as read: `57c25ea6fe0c` | `1b7d691f35e3` |
| `63-SV-2f-under-a-live-round.patch` | `e2fde9712d63a25d76ec12323acc38bc6fb7e4a1d9bc6964af9798ee31ead761` | records cut again; as read: `cada5dadb33e` | `c79208eb225a` |
| `64-T-2-frame-tests.patch` | `2041d905d0ccdc088520feb5598b8982ad39e760860eec7be6080f64c8fb6ec7` | records cut again; as read: `3f7b3f71cfcf` | `540b2964bb7f` |
| `65-T-3-grades-tests.patch` | `9354a3810a040d5a9b97d58ab8c4f40411539ea0cf82660f3c34f9386ac9404d` | records cut again; as read: `86133f85b36a` | `7cd53f48bb3d` |
| `66-SV-2g-full-screen-refused.patch` | `64663d0ae26da293e6fa7093d9c55d55d33d7f592df8ebf962f342d0602b8205` | records cut again; as read: `46c7829e636c` | `ac1aea526f23` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `71-SV-6-1-places.patch` | `defc8865f570b272ef05431189f661ac1a448164dc8288ac0e36b914a2a887da` | as read | `03d2f35474fb` |
| `72-SV-6-2-mount.patch` | `62f3ba0c4a9988c53772af6f500d1e42ed1280c200c28dd82d0656854e271f97` | records cut again; as read: `85b03843a54b` | `4c5cde7549c3` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `a0876b59f763a928493f1d827dee3a13e35cf140f4c2da8f2545d7fcea97452d` | records cut again; as read: `ccafdc25c2e3` | `d429a4fad6ee` |
| `82-SV-6-3-first-load-check.patch` | `73515aad7237d2512189dcb2e34bfd2b6c7f67c3d9d32e766deef6676dde5cc1` | records cut again; as read: `43f63a1d5932` | `e4f3a8fa1b9d` |
| `83-SV-6-4-live-challenge.patch` | `a364de62e718482c5b1ae35c6c88220f8be15436f67a02fcb416dd597765b2f9` | records cut again; as read: `92277c8d04e1` | `f4644e6faf53` |
| `84-SV-6-5-live-challenge-mount.patch` | `6dfbc66850c4067b97a50efef75d9e1e5b818bfac91fb71dfb0b24d55d7c35fe` | records cut again; as read: `f7cf36d7711c` | `661dd5dc0d09` |

## Group 9: The new Home under the first-load limit

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `2ea8fc462359f9c877af39d89ef2613f65a667df9b16383aa2c92202fc202d8f` | records cut again; as read: `1bff40b81537` | `86cdc22228d8` |
| `92-SV-4-5-never-mounted-again.patch` | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | as its lane wrote it | `b65914de8d58` |
