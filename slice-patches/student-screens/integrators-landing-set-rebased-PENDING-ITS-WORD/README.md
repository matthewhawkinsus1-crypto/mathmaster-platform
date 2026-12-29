# THE INTEGRATOR'S LANDING SET (new student view, groups 5 to 9), RE-BASED: A TRIAL, PENDING ITS WORD

Not this lane's work and not on track 3's line. The 22 patches are `claude/lane-student-view-places`, `slice-patches/landing/` 51 to 94. `NEW_STUDENT_VIEW` stays false.

**Cut on** `c7d76ab2144f` with row 30 (`3df37aa325fb`), 29 December 2026. First rebuilt on their own base `331d9694e526`: every tree is the one their README names.

- **`whole-set/`, all 22, in order:** end tree `c598a71bf65ba53eeddebb444babd1c1c63371ee`. Platform tests that name these screens: 303 files, 3,463 of 3,463.
- **Without the first-load work, as the lanes lead asked:** 51 to 72 from `whole-set/`, then `as-asked/` 83 and 84, then 93 from `whole-set/`: end tree `2079f00f6bf4732165229ff2fa4fbf249e8c9d25`. 300 files, 3,430 of 3,430. 81, 82, 91 and 94 are out, and 92 too, because it needs 91. Their README says the switch must not go on without group 9.
- **Every added and removed line outside the ledger's records is theirs** (compared by script). Two conflicts, both in `tests/platform/newStudentViewFold.test.mjs` (52 and 81): the base's newer lines about 37 arguments are kept, and the patch's list of lines goes in.
- **With the switch off the built site is the same byte for byte,** for both: 830 files, none differs.
- **Not done:** the ledger from the base in one step (their records are cut group by group, so rows a later group rewrote stand as "gone", and some hunks need a row), the split of `.github/` (52, 71) and `vite.config.js` (81, 91) into files of their own, the browser checks, the whole suite, an audit.

| `whole-set/` | sha256 |
| --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `118e5e3a5371bfa66f832e2547d03277b7444528d38f777cc82d209b870a87a7` |
| `52-SV-2b-grades.patch` | `419e5401639f0b3501b24e673e4d8b33c72fa80890e4abd7c9e65371288473c5` |
| `53-SV-2b-join-hide.patch` | `6b0a89f26746d8f5f5b2f7cff470e2bc4aea06dca86bed3c955ad2392d18a261` |
| `61-SV-2c-late-passes.patch` | `d2dab938d1f10aec9060e0930af930cdf702ac40daaf0b2436d6d6c76a3431f5` |
| `62-SV-2d-hand-over-the-way-out.patch` | `36d014dcf485c047b07a928b803898e502ae5195acaecb8e23ccaec07a14e157` |
| `63-SV-2f-under-a-live-round.patch` | `a1a296980cb871e5df077424f1aa1628024f50ddf3ec2e817c7244743e31f2c5` |
| `64-T-2-frame-tests.patch` | `63344df45f8d2a7c75a001158bd52812054ee8f8bfc9bdb2c00b316bcb27d952` |
| `65-T-3-grades-tests.patch` | `112138e201b817ae9ded72d7024a95178729835a985b5c5235f3a655e53515c3` |
| `66-SV-2g-full-screen-refused.patch` | `c580baf0856484f154616b7d409476def6cac251caad048ab69fc2e1532ff871` |
| `67-SV-2e-larger-text-once.patch` | `2589cd9ebc1a0f182d0d59e7f3d585de265186c2add7b0ad906eacbee1b4970c` |
| `68-05-G-larger-text-once.patch` | `e6dd6acc9d1ac40b9b8e920df6d51b0658da69a96ca59fdde8f47f9361038abc` |
| `69-05-J-strip-status-whole.patch` | `2a337c071189aacca62c7a707a7a436ba06460a305661bb5a97e90189e4305e1` |
| `71-SV-6-1-places.patch` | `d3322360b501feb41c5dc4967d00def2f3d31ddfcbe37c36142c4b15ca8f7265` |
| `72-SV-6-2-mount.patch` | `fdbedb892550b56560b8a0ef94c11d6b54de7b6ebc7c083bfb32a783222171a5` |
| `81-SV-4-3-home-on-demand.patch` | `51aa764a6f68963075d042ac966688cc14c83ed1420669d1d4aa002f0d7348ae` |
| `82-SV-6-3-first-load-check.patch` | `7bc7b65c60f1e8c115791ff8b5920e330cdef36be489a2f3a94fd9178080fc7f` |
| `83-SV-6-4-live-challenge.patch` | `ee895545df3ee47cc14dd78ecc2f659526f60f67235e102aa0c8ec6e5938c7f7` |
| `84-SV-6-5-live-challenge-mount.patch` | `fb2acfd52c435204e1129329fb96d0d13eb5d2c280166c26233931f5f6c1f278` |
| `91-SV-4-4-first-load.patch` | `45be68d67108532dc52a2c5b51fca4bb38c8ea3f414219eea98a3c23d1f99def` |
| `92-SV-4-5-never-mounted-again.patch` | `ef6d25a7bc237ae96b1a3b2c4cad0306ebaf8721b8aeafa5a8fd416962ab0500` |
| `93-SV-2h-late-answers-on-grades.patch` | `c96c8f1c17de1e10ea9c6ed85bcb0da03ea49c74d27d322a6a08f1a5c65567c2` |
| `94-SV-4-6-late-answers-on-home.patch` | `079e8f74777109ff0e21f4010d4c8695cbebf88c3fec0d44536d3056123750be` |

| `as-asked/` | sha256 |
| --- | --- |
| `83-SV-6-4-live-challenge.patch` | `e1e55c46f87c6105983394dfeed43fecc58ea7789a2a334a7c653cf70238f7bc` |
| `84-SV-6-5-live-challenge-mount.patch` | `ec909b97568427d4d5fde2a8fd651aed018057902cd335eb66062e5b93007cb9` |
