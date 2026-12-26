# The landing set, in pull-request-sized groups

Groups 2 to 4 are cut on **`main` `2b184350a`**, groups 5 to 9 on **`331d9694e526`, the head of #1016** (groups 2 to 4 and two other changes), 26 December. Plain `git apply --index`, in this order, one group per pull request. The switch `NEW_STUDENT_VIEW` stays off.

- **STATUS: GROUPS 2 TO 4 (`21` TO `47`) ARE ON PULL REQUEST #1016; 5 TO 9 WAIT FOR AN AUDIT.** The owner said yes to 2 to 4, switched off (Q560, as the lead passed it on).
  **Groups 5 to 9, cut again on #1016:** `81` and `91` join one import line in `vite.config.js`. `91` also gives `studentNextHome.test.mjs` the stand-in for Firebase that #1016 gives two other tests: from `91` on, Home asks for TEAMS's grades itself, and that test asked the live project. No test in groups 5 to 9 now reaches outside. 445 changed platform tests pass. Each group: ledger 0, lint 0, off build identical (825 files). Every student-view browser check passes on the end tree. Not run again on this cut: the full suite and `polish-screens`.
  **Cut again on 26 December for one reason: the CI steps moved.** `31`, `41`, `52` and `71` each add one browser check to CI. They were at the end of `pass3-student-screens-2`, which took 26 of its 35 minutes on #1015; Question (about 8.5 minutes here) and Frame (2) would have run it over. They are now at the end of `pass3-student-screens`, which took 9. Beside that only one comment, in `newStudentViewFrame.mjs`, changed. Audit eleven took the cut before this one (`1d0c8fcc1`); this move is not read yet.
  The results below were run on that cut; no file under `src/` changed on `main` or here since. Run again on this one: ledger 0 for each group, and 394 CI and workflow tests.
  Run on groups 2 to 4 here: ledger 0, lint 0, off build identical (825 files); full suite 24,659 tests, 24,657 pass, 2 skipped, none red (13 that commit with git were run apart, see below); `polish-screens` 59 of 59; Screens 78, Question 289, Frame 100, SecureTest 193, BarText, `blankSubmit`. The browser checks ran before the new Home test was added, the one difference from this tree.
  Groups 5 to 9 here: each one's ledger 0, lint 0, off build identical (825 files) and every student-view browser check passes at the end of each group (group 9: Places, Screens, BarText, Frame 128, Grades 139, SecureTest 193, Question 298). `polish-screens` 59 of 59 on the whole set. Full suite on the whole set: 24,748 tests, 24,746 pass, 2 skipped, none red (the same 13 run apart).
- **`lateAnswersOnResults.test.mjs` called the live project; #1016 stops it.** The full suites here ran with no outside network, so the 13 tests that make signed commits were run apart: 47 of 47 in their three files.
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
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1970 added, 33 removed | `477e448e2efe4b0a6f4a55e8deb8d00bf71d1a9f` |
| 6 | Late Passes, the way out, live rounds, a refused full screen, larger text once | 9 | 43 files, 1019 added, 105 removed | `cd0350cb0601ffc2ba145e6900926b4c293e2fb9` |
| 7 | My Path, Recovery, Test Cycle, Tests, Rewards | 2 | 40 files, 1429 added, 33 removed | `dfa9e46082a88051374ba59173aff0da154c458f` |
| 8 | Home on demand, the first-load check, Live Challenge | 4 | 35 files, 805 added, 56 removed | `9b228bc73829e71866762ac8d2a44288ae3938f1` |
| 9 | The new Home under the first-load limit | 4 | 56 files, 1096 added, 250 removed | `5ca8fcfddf28dd8ac62aa33d86943382a33bcb2b` |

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
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | `7783bfc28887` |
| `52-SV-2b-grades.patch` | `e3fee43231d01e1b4bbdb4223fa473e2000d7dd62ecfcf88421ea8d07e8cd718` | `0b5255ebc133` |
| `53-SV-2b-join-hide.patch` | `744262f927913906a99e1c3a41455618bef3e54ba33bb1ee4325e3c5fb3a4a46` | `477e448e2efe` |

## Group 6: Late Passes, the way out, live rounds, a refused full screen, larger text once

| File | sha256 | Tree after |
| --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `fe129073f34fe8a11704c015de46280bbeebe3726db35535fb9570cc3723530e` | `d1ff1829e730` |
| `62-SV-2d-hand-over-the-way-out.patch` | `7ac67088967249fd84e53229ea45ba3522fc84b3eb9479d330f0b1e0f7a6c41e` | `633858d2a9cc` |
| `63-SV-2f-under-a-live-round.patch` | `727c4ef0c621ec42f54f311fe82ea7e8262010dc1230d604f7f71cfec820dff1` | `847edf869d0e` |
| `64-T-2-frame-tests.patch` | `af36e87b58112513cc1ab94e74becbadf3960bd8003b4baa537c41bdd3190f3c` | `e8317941ac8c` |
| `65-T-3-grades-tests.patch` | `9b5c1c3dd11f55b4b752f8f2c8834e86f8aa508845464552b5e9ab599fbbaa07` | `eda1b9b182a5` |
| `66-SV-2g-full-screen-refused.patch` | `1e4c500eeb5fa0f01343887a8c9e964f82913979f85ef64301ee0e35b720c86e` | `6d013f6f2471` |
| `67-SV-2e-larger-text-once.patch` | `89e87959c56bd1f813f621e4f0a8f07dd55bbea61424d04296778f831e1c8a35` | `343ca82c7c01` |
| `68-05-G-larger-text-once.patch` | `e6dd6acc9d1ac40b9b8e920df6d51b0658da69a96ca59fdde8f47f9361038abc` | `03e925375ad0` |
| `69-05-J-strip-status-whole.patch` | `03c02fbcd403706e4136346a9ee8b63eae692b6fcdc9d81fa2ae61427b163577` | `cd0350cb0601` |

## Group 7: My Path, Recovery, Test Cycle, Tests, Rewards

| File | sha256 | Tree after |
| --- | --- | --- |
| `71-SV-6-1-places.patch` | `c4bea628d100da00cba27ba594fc03a6bcbf205b18d2dc883bae6404039974d8` | `1aa8ee784594` |
| `72-SV-6-2-mount.patch` | `a166d1e7885cf877541aac244de0e0776d21bf6730d2c035e531e848afffe340` | `dfa9e46082a8` |

## Group 8: Home on demand, the first-load check, Live Challenge

| File | sha256 | Tree after |
| --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `5222b648bbf6ce34b5010082690669ca9323f5570bcd706328e6ef6f0581f6d2` | `0c5257686d2d` |
| `82-SV-6-3-first-load-check.patch` | `6a2bf433a62f35a60ed2a20add43955a831a6d31fbe6cca897fc5fc32288a2a5` | `44d1cde66530` |
| `83-SV-6-4-live-challenge.patch` | `f42a56a33139ff65235f62dfb0cf175629428991bbaae9841500f82b6345c0dc` | `744ed1f48ba4` |
| `84-SV-6-5-live-challenge-mount.patch` | `cc6ec9d7cc592d505666aab50448c0baa828d534e460e74607d75201c0cd534a` | `9b228bc73829` |

## Group 9: The new Home under the first-load limit

| File | sha256 | Tree after |
| --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `2521abd2c8135e2162c1ee9c57c6830b26a4420cdf632055cd8a486d29b04c27` | `95b646ffb4ac` |
| `92-SV-4-5-never-mounted-again.patch` | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | `8709923fd17e` |
| `93-SV-2h-late-answers-on-grades.patch` | `c96c8f1c17de1e10ea9c6ed85bcb0da03ea49c74d27d322a6a08f1a5c65567c2` | `5c24ce369003` |
| `94-SV-4-6-late-answers-on-home.patch` | `ac779113edc97ce94e1ea04cc8b3039f2f4bfd842a3076e62e75e08dc4d7c5d7` | `5ca8fcfddf28` |
