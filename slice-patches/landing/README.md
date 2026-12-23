# The landing set, in pull-request-sized groups

Cut on **`main` `5083a3cd6aac` with #926 and then #958 merged** (tree `272a602a8726`), the integrator's order: #926, #958, groups 2 to 4, #954, then the rest. It goes on once `main` has that tree, not before. That `main` has `FL-1` (#937) and group 1 (#942). Plain `git apply --index`, in this order. Files are in this folder; group 1's are gone from it, as it has landed.

- **STATUS: CHECKS RUNNING, DO NOT OPEN YET.** On this cut, after every group: ledger 0, switched-off build identical to its base's (793 files), lint 0. Audit eleven is asked to confirm the records.
  The full suite and the browser checks (after groups 2 to 4, and on the end tree) are running on the cut just before, on `main` with #926 only (commit 6fdea8771, end tree `f07b76630f18`): the same patches outside the ledger's records. CI is the second run.
- **An earlier cut** (`main` `6cfea1a5890e`, commit 7c370634e; the same patches outside the ledger's records): every student-view browser check CI runs passed after every one of the six groups, and audit eleven confirmed it.
- **#954 lands after groups 2 to 4,** and shares `App.jsx.json` with groups 5, 6 and 8, and one file each with `72` and `81`. So groups 5 to 9 are checked, and most likely cut, once more after it.
- **Groups 2 to 4 are now ONE pull request.** Alone, group 2 fails CI (#950) and so would group 3: with the switch on, a phone loses its way to Tests, because the new Home takes away the old menu and the frame's More button came only with group 4. With the switch off nothing was wrong. #950 can keep its three commits: merge this `main` into it; git stops at one file, the record `docs/plans/switch-ledger/src/App.jsx.json`. Take `main`'s (`git checkout <main> -- <file>`), then `git apply --index 950-join.diff` (sha256 `3eb9de3c963de0b6fb7639c4bb26b40d472007fd59ac4880dff7284c277871b9`), and commit. The tree is then the one after `23` below. Then add 31 to 45.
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
| 2 to 4 | Home, the question frame, the frame and one full screen | 10 | 75 files, 4948 added, 123 removed | `ff7de4b19f3da0e64ee0a57a6e1e3ef52bf887ff` |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1971 added, 34 removed | `5cf2ac1b215f8b2fddd63a8537ee80ba750a7800` |
| 6 | Late Passes, the way out, live rounds, a refused full screen | 6 | 36 files, 901 added, 66 removed | `04fdde1a465c1fb87bb90a223fa8f782ec801ea6` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1421 added, 32 removed | `0a9c38cbb1acc6e8ab8628782ee261eb7dc97c4b` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `dbc06c8fd49d08c9220ba1ef4cbdf469c7a294d5` |
| 9 | The new Home under the first-load limit | 2 | 44 files, 839 added, 228 removed | `4c6b63094bead0ee23ffd5922a1f78553832e5c2` |

## Group 2 to 4: Home, the question frame, the frame and one full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `21-SV-4-1-screen.patch` | `4e5f9d59864e617a47446a6d660ff8eebe73caca25a44871e075a1d35059e8ee` | records cut again; as read: `615ba8089487` | `74508f1fc8d3` |
| `22-SV-4-2-mount-after-TV-1.patch` | `104b027ab50848b98682ca636c3dfbc598d69b54c2eae4a1d62e0b4d9e628f95` | records cut again; as read: `075df44363b0` | `758c988002b9` |
| `23-SV-4-2b-estimate.patch` | `75b478d554e780ac8842830de9e0bcd28068c9d8239305a44d6832eec6e5253d` | records cut again; as read: `13806370ef96` | `f2b728fa1641` |
| `31-05-A-on-SV-4.patch` | `05517af1de15ceb33617cc4f87b94bd6c55cfaf4a1fa18125be2a80434a4d99d` | records cut again; as read: `44420841e744` | `d4a89054ff15` |
| `32-05-C-on-SV-4.patch` | `2e3f04b298668592761fb03effa0b7ed3b63c72308bc6dd15f02ac5f4ecec068` | records cut again; as read: `45e53d65a418` | `95e8eb7cb153` |
| `41-SV-1c-on-05-C.patch` | `d5b3cccefd839e7a7bdc8d7df46c9a84eda7141490bd383a890fc5c9fb93bdd4` | records cut again; as read: `0213e3480fe8` | `e4c29aa0721b` |
| `42-05-D-one-full-screen.patch` | `6fc717886907e344cff886dd58d7686ee0678bd6d36cda3332c50a825f31c2c2` | records cut again; as read: `66bbe350fa56` | `fd81a3599a7d` |
| `43-05-E-short-window.patch` | `2d21db48c91f66f86b2026ea96d86cab51187ce2e00a69a59f19e36a0f01d6a8` | records cut again; as read: `880a2bc75603` | `77fab56025e8` |
| `44-05-F-follow-ups.patch` | `c5b7a1a8e5ae810e9d4be6d580f248ed8068ae6c7e122b7a10554f69b84b9578` | records cut again; as read: `13363c8f0505` | `033bb6dc5810` |
| `45-05-H-three-owed-checks.patch` | `c94c8abb8010e841357d4c882fa405984a3605e7388a59084d01ec5604250a0f` | records cut again; as read: `9c54ef192b22` | `ff7de4b19f3d` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | as read | `8b70500db1b9` |
| `52-SV-2b-grades.patch` | `672dd8f2021759dae6158a16196dad154de11cff63cd311fe3dfa01d66237be9` | records cut again; as read: `30e81351cde7` | `85b864bfd82d` |
| `53-SV-2b-join-hide.patch` | `19e7744d0e443b6bd6b9e26965662c27bec65f21493148fe6f8169237b0aacef` | records cut again; as read: `96080992f76f` | `5cf2ac1b215f` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `955ded2bafce7a15062b92f1b9977d2f5a93d1f2d752647944a60a1b753a2737` | records cut again; as read: `6278b01a8856` | `6ddc111e950e` |
| `62-SV-2d-hand-over-the-way-out.patch` | `7fe5fa41a8674132028982e62b0aa1a74170bd28acfea89cc59b30537886be8f` | records cut again; as read: `57c25ea6fe0c` | `15e5f6015cf2` |
| `63-SV-2f-under-a-live-round.patch` | `c5746b6e576740c7c3f894e29ec61e9f457546dc47729813eb114e4a684356d7` | records cut again; as read: `cada5dadb33e` | `728628ddf320` |
| `64-T-2-frame-tests.patch` | `6186994beb499b3bbf422898ca6581d1afe99373b5a26d71b38c988fe35aad19` | records cut again; as read: `3f7b3f71cfcf` | `9f98f7906e6d` |
| `65-T-3-grades-tests.patch` | `debabd4df2aa8a92ac8f4e7189962a5b03085c64f07d7f7c0f77970ba856be98` | records cut again; as read: `86133f85b36a` | `d5fc11e2f9f0` |
| `66-SV-2g-full-screen-refused.patch` | `3ccfc7c04344011f6500b18b82de239fa3512aa121b839ba84d00e604cb1e0a4` | records cut again; as read: `46c7829e636c` | `04fdde1a465c` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `71-SV-6-1-places.patch` | `defc8865f570b272ef05431189f661ac1a448164dc8288ac0e36b914a2a887da` | as read | `6e2d945f0f8d` |
| `72-SV-6-2-mount.patch` | `7dd4ca0a8887905397b623dd5e12901ba33c3a2d92710faffade302c81402d94` | records cut again; as read: `85b03843a54b` | `0a9c38cbb1ac` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `9b9d8d3c4f3b6494c38875e4610330a23603691081a5a5133c4994f19972c2ef` | records cut again; as read: `ccafdc25c2e3` | `0a506d4e1967` |
| `82-SV-6-3-first-load-check.patch` | `500531e4b239c61c434bd99f2ae6fa9d803334d83c6f1e98b48b0da7f6b8e4ed` | records cut again; as read: `43f63a1d5932` | `ab6faf7ba786` |
| `83-SV-6-4-live-challenge.patch` | `4ea0182799f3112427c0f0508669d60d6ef081abc9d29fe0c8745407933e0641` | records cut again; as read: `92277c8d04e1` | `2a35db59e7b4` |
| `84-SV-6-5-live-challenge-mount.patch` | `edc936dd41afe4eca08fb481895f24debfcd1eca972407fc971616c7eff9a54b` | records cut again; as read: `f7cf36d7711c` | `dbc06c8fd49d` |

## Group 9: The new Home under the first-load limit

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `510a5d7958b8b883f0de9bffd530ef0097aacdad804a8c639f15b145ee1f7df6` | records cut again; as read: `1bff40b81537` | `be98d3830415` |
| `92-SV-4-5-never-mounted-again.patch` | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | as read | `4c6b63094bea` |
