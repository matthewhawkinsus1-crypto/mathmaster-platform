# The landing set, in pull-request-sized groups

**Groups 2 to 4 are cut on the integrator's firm base** (tree `62ee00308b54`, commit `0ebb7031917e` on `claude/lane-blank-submit`: `main` `094994274` + #994, #955, #960, #962 and polish set A). Place 10 in the landing order of `docs/handoffs/priority-list.md`. Plain `git apply --index`, in this order.

**Groups 5 to 9 are NOT cut on it.** Their files are the cut of 23 December (on tree `015254d46c12`, never landed) and so are their trees below. Tried on `main` `6bb850097`, applying only: every change outside the ledger's records applies, but for one hunk of `tests/platform/secureResultsWiring.test.mjs` in file 72. They are cut again when groups 2 to 4 are in.

- **STATUS, groups 2 to 4 on the firm base, files 21 to 47: every check run so far passes; audit eight takes 46 and 47.** Ledger 0, switched-off build identical to the base's (805 files), lint 0; the platform tests these groups change, with the ledger's own, 110 of 110. Browser checks: BarText 12, Frame 100, Question 287 of 287, SecureTest 193, all pass.
  **Owed before they are opened:** the full suite, when the integrator asks for it by name.
  **A known clash:** the accessibility groups (place 6) land first and touch `tests/browser/newStudentViewBarText.mjs` and the ledger records of `assignmentWorkspaceView.jsx` and `StudentDashboardView.jsx` (audit eight). So this set is cut again on the real `main` when its turn nears; the full suite is worth running only on that cut.
- **46 and 47 are new.** 46 is the question-frame lane's fix for a fault these checks found on the firm base: on a phone, by keyboard, focus was lost after the calculator closed, because #969 has the calculator note where focus is while the Tools sheet is still closing. 47 is its `05-I` with the ledger record cut for this place. Groups 5 to 9 need their ledger records for `StudentQuestionFrame.jsx` and `studentQuestion.css` cut again.
- **Against the cut before:** 22, 31, 41, 42 and 44 changed, in the ledger's records only; 21, 23, 32, 43 and 45 are the same files. `950-join.diff` changed.
- **The cut before, on tree `015254d46c12`:** every check passed on every group, the browser checks after each one. The full suite passed on #954's join before that: 22,809 tests, 22,807 pass, 0 fail, 2 skipped. Audit eleven confirmed it.
- **File 71 changed: one line of `newStudentViewPlaces.mjs`.** #954 renames Recovery's per-question button from "Submit ..." to "Save answer". The driver looked for the old name, so 6 Places checks failed on the end tree. It now looks for exactly "Save answer". Nothing under `src/` changed. Group 7 is the first with this driver, so groups 2 to 6 are not affected.
- **Groups 2 to 4 are now ONE pull request.** Alone, group 2 fails CI (#950) and so would group 3: with the switch on, a phone loses its way to Tests, because the new Home takes away the old menu and the frame's More button came only with group 4. With the switch off nothing was wrong. #950 can keep its three commits: merge this `main` into it; git stops at two record files, `App.jsx.json` and `components/student/StudentDashboardView.jsx.json` in `docs/plans/switch-ledger/src/`. Take `main`'s for both (`git checkout <main> -- <files>`), then `git apply --index 950-join.diff` (sha256 `da742a82110803a1104a37da510acc4cfb99fb9273c101c47548985eba57b7bd`), and commit. The tree is then the one after `23` below. Then add 31 to 47.
- **How it was missed:** the browser checks had been run on the end tree only, not after each group. They now run after every group.
- **Outside the ledger's records every patch but `71` (one driver line, above) is, line for line, the one its audit took** (compared by script). "As read" means the very file.
- **"Records cut again":** only `docs/plans/switch-ledger/src/` differs. Each group's records are cut against the group before it, because the ledger
  compares a pull request with the `main` it goes on. Every hunk is in box (b). A hunk that got a new record says "Changed by <patch>, inside what is boxed as: <the words as read>".
- **`84` is cut again** because #936 changed the same Live Challenge file's records.
- **Land the groups in order, one by one, and check the next one again if `main` moved.** Over several groups at once the ledger exits 1. If the switch list or `vite.config.js`'s imports clash, run `slice-patches/make-room.mjs`.
- **Group 9:** `92-SV-4-5` is the one test audit eleven asked for on `SV-4-4`. Both were taken, nothing owed.
- **The switch must not go on without group 9:** "Practice this skill" on the new assignment page opens no skill until then. With the switch off it makes no difference.

| Group | What | Patches | Size | Tree after |
| --- | --- | --- | --- | --- |
| 2 to 4 | Home, the question frame, the frame and one full screen | 12 | 75 files, 4994 added, 123 removed | `9d543f05f0468ae87388816f566abf01c66de467` |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1971 added, 34 removed | `e545313f92cc43b495e93c7c01999cc120d6884e` |
| 6 | Late Passes, the way out, live rounds, a refused full screen | 6 | 36 files, 901 added, 66 removed | `5226d3ef273149ae89e59c138a6f25ace53c3561` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1420 added, 33 removed | `d1e239a20ce635a8becbb900a27f56f5a7dbbe51` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `6f45fec5c880528ea398feb6299c079bbbd4d6e7` |
| 9 | The new Home under the first-load limit | 2 | 44 files, 839 added, 228 removed | `ad1b1a37d7c2c9f2379756d15505dd4d6f4b9644` |

## Group 2 to 4: Home, the question frame, the frame and one full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `21-SV-4-1-screen.patch` | `4e5f9d59864e617a47446a6d660ff8eebe73caca25a44871e075a1d35059e8ee` | records cut again; as read: `615ba8089487` | `c907016b622e` |
| `22-SV-4-2-mount-after-TV-1.patch` | `9043a024ebe0cfab9d7f9bb89f83f593e25f9656e3eba9fabad8cb592e6c2e49` | records cut again; as read: `075df44363b0` | `e0be42bfc344` |
| `23-SV-4-2b-estimate.patch` | `75b478d554e780ac8842830de9e0bcd28068c9d8239305a44d6832eec6e5253d` | records cut again; as read: `13806370ef96` | `662eefc8c30c` |
| `31-05-A-on-SV-4.patch` | `c22b490cffdaae50c48223ce5cc0a0e53a12dac0e50e92bd6b6d5f3ecc7ff3a9` | records cut again; as read: `44420841e744` | `405d3889555e` |
| `32-05-C-on-SV-4.patch` | `2e3f04b298668592761fb03effa0b7ed3b63c72308bc6dd15f02ac5f4ecec068` | records cut again; as read: `45e53d65a418` | `0c29cd4ba832` |
| `41-SV-1c-on-05-C.patch` | `a10bef6612316a12e2577ae10238a5a9e6b71387d59ab8848713ea68d9e83ded` | records cut again; as read: `0213e3480fe8` | `4e83b481a026` |
| `42-05-D-one-full-screen.patch` | `a8bcd4d6f97bfb3d1b4d103a21b689b315e6382f457f783bbf722dbf7467302c` | records cut again; as read: `66bbe350fa56` | `252d3cf41ee9` |
| `43-05-E-short-window.patch` | `2d21db48c91f66f86b2026ea96d86cab51187ce2e00a69a59f19e36a0f01d6a8` | records cut again; as read: `880a2bc75603` | `42d82d9cceac` |
| `44-05-F-follow-ups.patch` | `80f0834d0914cdb7950136e5336a15a38f8ab9340be937cc3c458f0e6457c7f4` | records cut again; as read: `13363c8f0505` | `386148b5af7e` |
| `45-05-H-three-owed-checks.patch` | `c94c8abb8010e841357d4c882fa405984a3605e7388a59084d01ec5604250a0f` | records cut again; as read: `9c54ef192b22` | `1a39e4fe77a2` |
| `46-TOOLS-SHEET-CLOSES-FIRST.patch` | `76288d78a549dddeb6154d271701d8f1112f68f9efbdab0eac352a2a1c436e45` | as sent by the question-frame lane | `56df60d1bf38` |
| `47-05-I-way-on-is-whole.patch` | `082d27eb3ba8f7f695adcd43685c723cbe38ad432b4ceb07413dc3c64a673645` | as sent by the question-frame lane | `9d543f05f046` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | as read | `9b14dd3b0c6d` |
| `52-SV-2b-grades.patch` | `3f3d46279b122f2017141e765ed878ad0f5d1c8593958043c6b5c65fba80f069` | records cut again; as read: `30e81351cde7` | `8026db6e8a1f` |
| `53-SV-2b-join-hide.patch` | `19e7744d0e443b6bd6b9e26965662c27bec65f21493148fe6f8169237b0aacef` | records cut again; as read: `96080992f76f` | `e545313f92cc` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `683bfb19f1936dcfb56db47c44ddcb8298c3ec81879dafe57639698b7955fe09` | records cut again; as read: `6278b01a8856` | `14ed40595104` |
| `62-SV-2d-hand-over-the-way-out.patch` | `9b33babe9c2078ff853f8640db04b99d8fcee5191cb3ec81e961506d9964f3ca` | records cut again; as read: `57c25ea6fe0c` | `386ff6d9403a` |
| `63-SV-2f-under-a-live-round.patch` | `305922f5b9cf6729ee10a32cd82687d30402abfb424012289945eef60e5ef410` | records cut again; as read: `cada5dadb33e` | `14f72d3acfa2` |
| `64-T-2-frame-tests.patch` | `9dbb6231e53c7b2f672b8bec9e033b44fbf0503b7deb17caae649e4fc51fcef9` | records cut again; as read: `3f7b3f71cfcf` | `995130a5f4d9` |
| `65-T-3-grades-tests.patch` | `109c501ca6517595e5f8653c68bda85ca442aef870ead32e776fe14428e8d293` | records cut again; as read: `86133f85b36a` | `8de28694079a` |
| `66-SV-2g-full-screen-refused.patch` | `e3fb3b74417848377e0d9a203bf862854fc4def7e4d1c25902049ede01a70a08` | records cut again; as read: `46c7829e636c` | `5226d3ef2731` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `71-SV-6-1-places.patch` | `44bf929bdb6cc202d0356971fd4bb32976fc79838d20d28c0689ca5342b7defd` | one line of the browser driver changed (see STATUS); as read: `defc8865f570` | `35014f574518` |
| `72-SV-6-2-mount.patch` | `980a37ab3a5d5b97767c6c8e2aa3723e67d2b8a26dce4a00657b02f8f5852685` | records cut again; as read: `85b03843a54b` | `d1e239a20ce6` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `cfc0a8e72c924540905cc542b9659cbc63fa857dc2b4930d0fe078a6cf9d8ee4` | records cut again; as read: `ccafdc25c2e3` | `a0d7232ecde2` |
| `82-SV-6-3-first-load-check.patch` | `ee39602dafe76ff49c8a02b5c159e70c28d0735eafdee476c16f68ff186ef302` | records cut again; as read: `43f63a1d5932` | `c1addee6f93e` |
| `83-SV-6-4-live-challenge.patch` | `f9c51003fa644c9530bdda5ea9ceb1760043b2feda77f95ebd48be8793d23810` | records cut again; as read: `92277c8d04e1` | `4956325affeb` |
| `84-SV-6-5-live-challenge-mount.patch` | `2f28d1d328fad89c654005cf8667b74d725aa001e6bbb6f54d693d76fc628bfd` | records cut again; as read: `f7cf36d7711c` | `6f45fec5c880` |

## Group 9: The new Home under the first-load limit

| File | sha256 | Compared with the patch as read | Tree after |
| --- | --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `510a5d7958b8b883f0de9bffd530ef0097aacdad804a8c639f15b145ee1f7df6` | records cut again; as read: `1bff40b81537` | `32d1d1ba4d69` |
| `92-SV-4-5-never-mounted-again.patch` | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | as read | `ad1b1a37d7c2` |
