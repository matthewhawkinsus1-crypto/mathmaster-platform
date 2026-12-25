# The landing set, in pull-request-sized groups

Cut on **`main` `c87620a6588f`**, 25 December. Plain `git apply --index`, in this order, one group per pull request. The switch `NEW_STUDENT_VIEW` stays off.

- **STATUS: GROUPS 2 TO 4 ARE READY (one pull request); 5 TO 9 ARE NOT YET.** Groups 2 to 4 on this base: ledger 0 from `main`, switched-off build identical to `main`'s (813 files), lint 0; BarText, Frame, SecureTest and Question (289 of 289) pass, and all 58 checks of CI's `polish-screens`; the #950 join rehearsed; both audits TAKE.
  One full suite: 23,815 tests, 23,807 pass, 6 fail, 2 skipped. The six are the server's Anthropic provider tests (`anthropicProvider`, `lessonDraftFunction`): the copy lacked `@anthropic-ai/sdk`, new with #1013. They fail alike on plain `main` there; with the locked packages both files pass, 30 of 30.
  No owner's yes by number for merging groups 2 to 4 is recorded on this lane's page. `31` and `41` change a workflow file (`student-runtime-browser-gates.yml`).
  Groups 5 to 9: ledger 0 (each against the group before), off build and lint clean before `69` joined. Owed: those again from group 6 on, and the browser checks of 5 to 9 on this base.
- **Groups 2 to 4 are ONE pull request, and can use #950.** Merge `main` into it; git stops at two record files, `App.jsx.json` and `components/student/StudentDashboardView.jsx.json` in `docs/plans/switch-ledger/src/`. Take `main`'s for both (`git checkout <main> -- <files>`), then `git apply --index 950-join.diff` (sha256 `13f01749aa8b11013f01034f0d1a463fb4023d111efe8450d0a84c6cbed45c66`), and commit. The tree is then the one after `23` below. Then add 31 to 47. Rehearsed. (Alone, group 2 fails CI: with the switch on, a phone loses its way to Tests until group 4.)
- **`71`, one browser driver only, differs from the audited file (audit eleven took the change).** `main` no longer offers a Start for a skill with no practice, so the check that a refused Start says why where the student is looking had no button to press. It now holds back the read of what is ready, as on a slow connection, and waits for that notice; with the style rule it guards taken out, it fails. The count of reads now waits for the late-answer listener, which differed by chance. Earlier: the button named "Save answer".
- **Outside the ledger's records every other patch is, line for line, the one its audit took** (compared by script). `72` and `91` sit next to one import line `main` has added; `main`'s line is kept.
- **Audits:** eleven took the set of 23 December; eight took `46` and `47`. Eleven also took groups 2 to 4 and file `71` as cut on `ec2d0ec5700a`, and matched every checksum and tree. Eleven took this cut on `c87620a6588f` too: groups 2 to 4, `950-join.diff`, the change in `31`, `67` and `68`, and matched every tree and checksum. Eight took `69` (`05-J`), which came after; it moves the trees from group 6 on, and no other file.
- **The records** (`docs/plans/switch-ledger/src/`) are cut for each group against the group before it, because the ledger compares a pull request with the `main` it goes on. Every hunk is in box (b).
- **#1013 is on `main`** (it brought #1005). One hand join, in `41`: `newStudentViewBarText.mjs` keeps `main`'s root size for larger text and this set's five places. `22`, `52`, `61`, `72` and `81` sit beside new lines of `main`'s; their own lines are the same.
- **`31`, one browser driver only, also differs from the audited file (audit eleven took the change).** `main` now gives focus to the work's own heading when an example closes on work that takes no cursor. `newStudentViewQuestion.mjs` expects that, and holds Hint and Tools, the older places, with the heading's mark taken off.
- **New: `67` and `68`**, the frame lane's `SV-2e` and the question lane's `05-G`, held until larger text grew at the page's root on `main`. Without them the new view's words grow twice for a student with larger text. The switch must not go on without them. `69`, the question lane's `05-J`, holds those sizes in a check and keeps a long status whole.
- **Land the groups in order, and check the next one again if `main` moved.** If the switch list or `vite.config.js`'s imports clash, run `slice-patches/make-room.mjs`.
- **The switch must not go on without group 9:** "Practice this skill" on the new assignment page opens no skill until then.

| Group | What | Patches | Size | Tree after |
| --- | --- | --- | --- | --- |
| 2 to 4 | Home, the question frame, the frame and one full screen | 12 | 75 files, 4999 added, 123 removed | `7c1c4cad82794cd777072568aeaac5e06459ff22` |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1970 added, 33 removed | `53c989196f05563d466c95fac417d2fbb59243de` |
| 6 | Late Passes, the way out, live rounds, a refused full screen, larger text once | 9 | 43 files, 1019 added, 105 removed | `ae5b6218933cbbf6c7af195729f5ddb254871ad2` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1429 added, 33 removed | `4b86d3330f5f887a47c6c34eee58026dc9bd5e8a` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `8348acddb580ca2787237940a3ac1f1498d216c7` |
| 9 | The new Home under the first-load limit | 2 | 44 files, 838 added, 227 removed | `c25d808c8cab88f36d62b45c68ebd6363e2ba3bc` |

## Group 2 to 4: Home, the question frame, the frame and one full screen

| File | sha256 | Tree after |
| --- | --- | --- |
| `21-SV-4-1-screen.patch` | `4e5f9d59864e617a47446a6d660ff8eebe73caca25a44871e075a1d35059e8ee` | `dbc479d2c7a5` |
| `22-SV-4-2-mount-after-TV-1.patch` | `4b0bbbf69d4f58cb1d975ab905115d6cdfd2fc4f6f99984f106c3c69dfa64a73` | `48564097ee59` |
| `23-SV-4-2b-estimate.patch` | `3cc70f849f5066549715666de88a22e63d65686e46aa577da1aaad73de143012` | `3d5ea4b77049` |
| `31-05-A-on-SV-4.patch` | `823a5f91d49772d3a18ed2f912eadf1279e368deb9923d27ba4e2af4e038efc1` | `b3b4b27a4c85` |
| `32-05-C-on-SV-4.patch` | `5078f76fe28a14e0d5f7a73c9112fad1530fe21b57b02414a2ef982ae9c94006` | `26a779b9313d` |
| `41-SV-1c-on-05-C.patch` | `c5a12a9c200219255cc3f431359f098030c06f3c10dbdc32efbe1f87ad0ef9d9` | `73b8a91a2469` |
| `42-05-D-one-full-screen.patch` | `9513e823c88f04c30ee84604f26f6939b996c08089f62d038e9e9bb3eabd1cb1` | `b607320fa005` |
| `43-05-E-short-window.patch` | `3c5e5e5fc04998843fd191307b3580068631eb38f4725702015cc04dcf83f1f7` | `e811416504a0` |
| `44-05-F-follow-ups.patch` | `325317d6251093918fa027d2856ad0ec415b4520fc77aa5bb7be7aabda78aa33` | `3152159a671b` |
| `45-05-H-three-owed-checks.patch` | `e15f1ba100c5e90ff6044b40a677742ee72db90b88aaf0419913404a1b312a09` | `c4d2f198b8ec` |
| `46-TOOLS-SHEET-CLOSES-FIRST.patch` | `76288d78a549dddeb6154d271701d8f1112f68f9efbdab0eac352a2a1c436e45` | `6a8c1b804866` |
| `47-05-I-way-on-is-whole.patch` | `082d27eb3ba8f7f695adcd43685c723cbe38ad432b4ceb07413dc3c64a673645` | `7c1c4cad8279` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Tree after |
| --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | `24d34a74f68a` |
| `52-SV-2b-grades.patch` | `3c926ee422417ce19bae2b62c0c6bbf9198736bd12f7467c4600d9d345e3fd33` | `9cc97e4ef471` |
| `53-SV-2b-join-hide.patch` | `b52735e2c91615393da22b5df510b959b581b6ba44336b89c38a9e998dacc0c8` | `53c989196f05` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen, larger text once

| File | sha256 | Tree after |
| --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `b7fce0709f3c02ef6adc762549c8404f8f0e9bb9967c587316daa6a4ded4b315` | `6d16d08fa087` |
| `62-SV-2d-hand-over-the-way-out.patch` | `0ef7dd79e0bac2dc1897435bd53f4288491ba5401736ff60a5368c4a7318e8fe` | `e4c04057c0d7` |
| `63-SV-2f-under-a-live-round.patch` | `8fc2b2096992ce2c4dd2c72aeee4dd4bd97863a85ea7e70b3643530c45e2e2de` | `2c75fc5c5822` |
| `64-T-2-frame-tests.patch` | `5ecc7a2bc18d3fe302cb8aec0b3ebf48498e9f431808eb4a7ec13ccde8818cce` | `8e60f9387ac9` |
| `65-T-3-grades-tests.patch` | `725a1792e22cce7d8ae917b3f2bd32d932413a340a9335fcaa8f7fd1354dbe94` | `3e10ec98657e` |
| `66-SV-2g-full-screen-refused.patch` | `bb8a9b936d08deb9adb4b6fc21c5469b672203fef36a4249ef291bfcca36caa2` | `269941244135` |
| `67-SV-2e-larger-text-once.patch` | `2199082be251166ac3de91cbd6f82374d1b005659aa074def4d83159ad4fcc38` | `d131755c81a3` |
| `68-05-G-larger-text-once.patch` | `e6dd6acc9d1ac40b9b8e920df6d51b0658da69a96ca59fdde8f47f9361038abc` | `a2f216469837` |
| `69-05-J-strip-status-whole.patch` | `03c02fbcd403706e4136346a9ee8b63eae692b6fcdc9d81fa2ae61427b163577` | `ae5b6218933c` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Tree after |
| --- | --- | --- |
| `71-SV-6-1-places.patch` | `06c94b2bfd5182ef634fefea4df6894ed1746885c9c055f849c74503fe96d6cd` | `6ca795e922ba` |
| `72-SV-6-2-mount.patch` | `d54de9c17e5fe54a59b7fe43c2bdfde252ca78aaa9b76d8acc3ac5672d9607fe` | `4b86d3330f5f` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Tree after |
| --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `7bd35ee10069b0b2183ae8769ee55d1440d0638a2a2d2cb3376e44b3898b65e9` | `e420bcff3ea9` |
| `82-SV-6-3-first-load-check.patch` | `6a2bf433a62f35a60ed2a20add43955a831a6d31fbe6cca897fc5fc32288a2a5` | `ffbfa923869d` |
| `83-SV-6-4-live-challenge.patch` | `f42a56a33139ff65235f62dfb0cf175629428991bbaae9841500f82b6345c0dc` | `cd3040afcbb1` |
| `84-SV-6-5-live-challenge-mount.patch` | `955a2988919a20b75539e2b1b402e82cc01f75394eb428dc5ef3baab94fcb90e` | `8348acddb580` |

## Group 9: The new Home under the first-load limit

| File | sha256 | Tree after |
| --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `c5dae72def57949d3cfda0dce33c2154c71a6e429571589f448fc887ba4d723f` | `487a919cd684` |
| `92-SV-4-5-never-mounted-again.patch` | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | `c25d808c8cab` |
