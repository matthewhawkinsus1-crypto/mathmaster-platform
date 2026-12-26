# The landing set, in pull-request-sized groups

Cut on **`main` `2b184350a`** (the third set is in, #1015), 26 December. Plain `git apply --index`, in this order, one group per pull request. The switch `NEW_STUDENT_VIEW` stays off.

- **STATUS: GROUPS 2 TO 4 (`21` TO `47`) WAIT ONLY FOR AN AUDIT OF THE MOVED CI STEPS; 5 TO 9 ARE CHECKED, NOT YET AUDITED ON THIS BASE.** The owner said yes to merging groups 2 to 4, switched off, with the two workflow changes (Q560, as the lead passed it on). Audit eleven: TAKE on the cut before this one (its page, round 124).
  **Cut again on 26 December for one reason: the CI steps moved.** `31`, `41`, `52` and `71` each add one browser check to CI. They were at the end of `pass3-student-screens-2`, which took 26 of its 35 minutes on #1015; Question (about 8.5 minutes here) and Frame (2) would have run it over. They are now at the end of `pass3-student-screens`, which took 9. Beside that only one comment, in `newStudentViewFrame.mjs`, changed. Audit eleven took the cut before this one (`1d0c8fcc1`); this move is not read yet.
  The results below were run on that cut; no file under `src/` changed on `main` or here since. Run again on this one: ledger 0 for each group, and 394 CI and workflow tests.
  Run on groups 2 to 4 here: ledger 0, lint 0, off build identical (825 files); full suite 24,659 tests, 24,657 pass, 2 skipped, none red (13 that commit with git were run apart, see below); `polish-screens` 59 of 59; Screens 78, Question 289, Frame 100, SecureTest 193, BarText, `blankSubmit`. The browser checks ran before the new Home test was added, the one difference from this tree.
  Groups 5 to 9 here: each one's ledger 0, lint 0, off build identical (825 files) and every student-view browser check passes at the end of each group (group 9: Places, Screens, BarText, Frame 128, Grades 139, SecureTest 193, Question 298). `polish-screens` 59 of 59 on the whole set. Full suite on the whole set: 24,748 tests, 24,746 pass, 2 skipped, none red (the same 13 run apart).
- **One test on `main` calls the live project.** `lateAnswersOnResults.test.mjs` opens Firestore and calls `getMyTeamsGrades`, with no sign-in and no data. It needs a stand-in. The full suite was run with no outside network for that reason, so the 13 tests that make signed commits were run apart: 47 of 47 in their three files.
- **Groups 2 to 4 are ONE pull request of their own, after the third set merges; not #950.** (Alone, group 2 fails CI: with the switch on, a phone loses its way to Tests until group 4.)
- **`71`, one browser driver only, differs from the audited file (audit eleven took the change).** `main` no longer offers a Start for a skill with no practice, so the check that a refused Start says why where the student is looking had no button to press. It now holds back the read of what is ready, as on a slow connection, and waits for that notice; with the style rule it guards taken out, it fails. The count of reads now waits for the late-answer listener, which differed by chance. Earlier: the button named "Save answer".
- **Outside the ledger's records every other patch is, line for line, the one its audit took** (compared by script). `72` and `91` sit next to one import line `main` has added; `main`'s line is kept.
- **Audits:** eleven took the set of 23 December; eight took `46` and `47`. Eleven also took groups 2 to 4 and file `71` as cut on `ec2d0ec5700a`, and matched every checksum and tree. Eleven took this cut on `c87620a6588f` too: groups 2 to 4, `950-join.diff`, the change in `31`, `67` and `68`, and matched every tree and checksum. Eight took `69` (`05-J`), which came after; it moves the trees from group 6 on, and no other file.
- **The records** (`docs/plans/switch-ledger/src/`) are cut for each group against the group before it, because the ledger compares a pull request with the `main` it goes on. Every hunk is in box (b).
- **What this base changed (audit eleven took `21` to `47`; `53`, `81` and `91` are not read yet).**
  - `21`: #1014 made a list row open by a press on the row itself, and took away the button stretched over it. The new Home's rows used that button, so its row now does the same. New node test in `studentNextHome.test.mjs`.
  - `22`, `23`: `newStudentViewScreens.mjs` keeps #1014's `rowPress`, now for Assignments and for Home, beside `homeJourney`. `31`: `ciAreas.mjs` keeps both sides' lines.
  - `53`: the corner "Hide" on the phone's Home is placed by `.svn-prow + *`, because #1014's test reads any placed `.svn-button` rule as one in a table row. The look is the same.
  - `81`, `91`: import lines and the list of checks, both sides kept; `91` also carries the new Home test.
- **New: `93` and `94`.** Today's Home and Grades say when a student's late answers wait for the teacher (the third set). `93` (the frame lane's `SV-2h`, audit eleven took it) says it on the new Grades; `94` (the screens lane's `SV-4-6`, audit eleven took it) **is owner-gated**: about 40 bytes more in the student's first load with the switch on; the question is on `docs/handoffs/lanes/student-view-screens.md`. It says it on the new Home. The switch must not go on without them.
- **`31`, one browser driver only, also differs from the audited file (audit eleven took the change).** `main` now gives focus to the work's own heading when an example closes on work that takes no cursor. `newStudentViewQuestion.mjs` expects that, and holds Hint and Tools, the older places, with the heading's mark taken off.
- **New: `67` and `68`**, the frame lane's `SV-2e` and the question lane's `05-G`, held until larger text grew at the page's root on `main`. Without them the new view's words grow twice for a student with larger text. The switch must not go on without them. `69`, the question lane's `05-J`, holds those sizes in a check and keeps a long status whole.
- **If the teacher settings lane's Warm-Up follow-up (`ca58905a5b12`) lands before groups 2 to 4,** `44` stops at one ledger record, `docs/plans/switch-ledger/src/app/student/assignmentWorkspaceView.jsx.json`. Keep both records; no code clashes. Audit eight found this and got ledger 0 from `07714767a`, tree `1cb36b6b25f8`.
- **Land the groups in order, and check the next one again if `main` moved.** If the switch list or `vite.config.js`'s imports clash, run `slice-patches/make-room.mjs`.
- **The switch must not go on without group 9:** "Practice this skill" on the new assignment page opens no skill until then.

| Group | What | Patches | Size | Tree after |
| --- | --- | --- | --- | --- |
| 2 to 4 | Home, the question frame, the frame and one full screen | 12 | 75 files, 5015 added, 125 removed | `2b774bf14720476caf71a9de2828e8f3fe9fd471` |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1970 added, 33 removed | `986af5ee56b5e7c4fb72a4e66ca1fbfaecdf4364` |
| 6 | Late Passes, the way out, live rounds, a refused full screen, larger text once | 9 | 43 files, 1019 added, 105 removed | `ae01498afd831a28183d9133c7d3a0bbf49e78fa` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1429 added, 33 removed | `1c69d9f485cd3245d00c565414253256f87872a8` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `6ca50c619bc1e8970333d5279804b86523853625` |
| 9 | The new Home under the first-load limit | 4 | 56 files, 1096 added, 250 removed | `62f784d7346c22be67244bf9e81846f62a1caa53` |

## Group 2 to 4: Home, the question frame, the frame and one full screen

| File | sha256 | Tree after |
| --- | --- | --- |
| `21-SV-4-1-screen.patch` | `3b1a6a4dc9ae051c41d571e2a2f9d6d4effcf8b28c581db0e59d182d9848a11d` | `73e52ff4c361` |
| `22-SV-4-2-mount-after-TV-1.patch` | `6fb517215cb8df86089fb3d5a69f7db43202478de7d41b3856227de1e41eb01e` | `cc042e7b61ea` |
| `23-SV-4-2b-estimate.patch` | `e93e1464dc1abc694185571f20254a3ca49c93d80b2404ed25f2f8959a8190aa` | `98de3346ecd3` |
| `31-05-A-on-SV-4.patch` | `4cc650b5292843e755ddcae9369d42d42e26214a998c41439a4b3539c6cb09a0` | `5483a7803294` |
| `32-05-C-on-SV-4.patch` | `d3fbc4600ac8d53aef8617c6779e88146cdd53ad2bb5e48b95971e8bde5d540b` | `da47b1baeeca` |
| `41-SV-1c-on-05-C.patch` | `a65798435ab2f4a5e18b627588c449e94cb7a44bf9c592c046ac1598886cbd51` | `f48a788aab7d` |
| `42-05-D-one-full-screen.patch` | `21bf94b124ea6eb9f381150f81a13384d1e5cf63ab5d957209372265e7d11028` | `ec15322b4c89` |
| `43-05-E-short-window.patch` | `a282d3b359b6f1464feb6d04ec791ffdb776f2bd0ccb9ff159fb2479d5215034` | `ba3df2fd04f3` |
| `44-05-F-follow-ups.patch` | `8ff10d64a0580a00878e2faafd82f655486ca797c3bb37c6275da87a881edfc5` | `2d09f8951c09` |
| `45-05-H-three-owed-checks.patch` | `40f9f9e30a67af399b6ec68d0e3475526235e612fa9767ba83996ae076628ed8` | `23d9d552aaa0` |
| `46-TOOLS-SHEET-CLOSES-FIRST.patch` | `76288d78a549dddeb6154d271701d8f1112f68f9efbdab0eac352a2a1c436e45` | `2bd638c55a46` |
| `47-05-I-way-on-is-whole.patch` | `082d27eb3ba8f7f695adcd43685c723cbe38ad432b4ceb07413dc3c64a673645` | `2b774bf14720` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Tree after |
| --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | `1c16d9b6c789` |
| `52-SV-2b-grades.patch` | `e3fee43231d01e1b4bbdb4223fa473e2000d7dd62ecfcf88421ea8d07e8cd718` | `39d1bc1232b0` |
| `53-SV-2b-join-hide.patch` | `744262f927913906a99e1c3a41455618bef3e54ba33bb1ee4325e3c5fb3a4a46` | `986af5ee56b5` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen, larger text once

| File | sha256 | Tree after |
| --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `fe129073f34fe8a11704c015de46280bbeebe3726db35535fb9570cc3723530e` | `2648195403e7` |
| `62-SV-2d-hand-over-the-way-out.patch` | `7ac67088967249fd84e53229ea45ba3522fc84b3eb9479d330f0b1e0f7a6c41e` | `be277a3c38ac` |
| `63-SV-2f-under-a-live-round.patch` | `727c4ef0c621ec42f54f311fe82ea7e8262010dc1230d604f7f71cfec820dff1` | `487fa9a8c990` |
| `64-T-2-frame-tests.patch` | `af36e87b58112513cc1ab94e74becbadf3960bd8003b4baa537c41bdd3190f3c` | `ce2575bda5f7` |
| `65-T-3-grades-tests.patch` | `9b5c1c3dd11f55b4b752f8f2c8834e86f8aa508845464552b5e9ab599fbbaa07` | `01dcfe5ae4ca` |
| `66-SV-2g-full-screen-refused.patch` | `1e4c500eeb5fa0f01343887a8c9e964f82913979f85ef64301ee0e35b720c86e` | `2a95ead4c2b1` |
| `67-SV-2e-larger-text-once.patch` | `89e87959c56bd1f813f621e4f0a8f07dd55bbea61424d04296778f831e1c8a35` | `57a1adf1bff2` |
| `68-05-G-larger-text-once.patch` | `e6dd6acc9d1ac40b9b8e920df6d51b0658da69a96ca59fdde8f47f9361038abc` | `1f684a821d29` |
| `69-05-J-strip-status-whole.patch` | `03c02fbcd403706e4136346a9ee8b63eae692b6fcdc9d81fa2ae61427b163577` | `ae01498afd83` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Tree after |
| --- | --- | --- |
| `71-SV-6-1-places.patch` | `c4bea628d100da00cba27ba594fc03a6bcbf205b18d2dc883bae6404039974d8` | `f1e9bed68260` |
| `72-SV-6-2-mount.patch` | `a166d1e7885cf877541aac244de0e0776d21bf6730d2c035e531e848afffe340` | `1c69d9f485cd` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Tree after |
| --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `92d72f0eccd1e6781c924441e847a16e8e26d7b92648beb33771657698a87557` | `f07cad872d54` |
| `82-SV-6-3-first-load-check.patch` | `6a2bf433a62f35a60ed2a20add43955a831a6d31fbe6cca897fc5fc32288a2a5` | `ac0b654aecf3` |
| `83-SV-6-4-live-challenge.patch` | `f42a56a33139ff65235f62dfb0cf175629428991bbaae9841500f82b6345c0dc` | `0b5cb7d01c7d` |
| `84-SV-6-5-live-challenge-mount.patch` | `cc6ec9d7cc592d505666aab50448c0baa828d534e460e74607d75201c0cd534a` | `6ca50c619bc1` |

## Group 9: The new Home under the first-load limit

| File | sha256 | Tree after |
| --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `69c6b29c7b1bd27acd3b7132e14d3c8078266acf55699a95ca5d940bcb8eeb2c` | `575d3d8e1aa1` |
| `92-SV-4-5-never-mounted-again.patch` | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | `44325a1e86d1` |
| `93-SV-2h-late-answers-on-grades.patch` | `c96c8f1c17de1e10ea9c6ed85bcb0da03ea49c74d27d322a6a08f1a5c65567c2` | `a4d0730ff5dc` |
| `94-SV-4-6-late-answers-on-home.patch` | `ac779113edc97ce94e1ea04cc8b3039f2f4bfd842a3076e62e75e08dc4d7c5d7` | `62f784d7346c` |
