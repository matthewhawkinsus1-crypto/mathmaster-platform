# Polish top twenty: status

Newest first. Rows are numbered as on the polish walk (`docs/handoffs/lanes/polish-walk.md` on `claude/lane-polish-walk`). Base: main `5f52032a5`. Made-up people only, in the in-memory test school on main and on single screens drawn from made-up data (not the demo school, which is not on main); nothing from production was read or written.

## 2026-12-23: second set cut, NOT DELIVERED YET

The full platform suite on these five together (tree `1e76ca89e51317d29894ef175c146a2f549ba3f7`) is still running. Do not audit them until this page says delivered. Files, words and pictures: `slice-patches/polish-top-twenty/second-set/`.

| Patch | Rows | sha256 | Tree after |
| --- | --- | --- | --- |
| `demo-plain-words.patch` | 143 | `6a3cad0f69270c0861cf6e1a8dac262fc7cce5ae69f8b430c83aed27b009efc3` | `a2880aa7f6be7b85f809056ac7ff1eaf8c56df0f` |
| `path-coverage-words.patch` | 152, 160 | `7816ec453a4e58aa1c5450044c83859a7d8066158d465889f2864cd0d0a6b75b` | `1b6220a561fc2a8b8e97d4a302426a868eebf4a0` |
| `this-week-for-a-teacher.patch` | 321 | `07ae2d16f93b57487849a254838da079b9fb02a7780263e03660ff9f090a6271` | `8b16e7adb2e85ad865c0f2fd812ed1dca7799e6b` |
| `classes-before-repairs.patch` | 159 | `8ff5ef139263489ee01e5bda7c598bdd5cc8b9ddfe90799da2ecacd8965656e7` | `25022f49f48cdcbfb7bb2461ffaf951235dab2bf` |
| `graded-means-finished.patch` | coordinator's first hour, rank 17 | `3410730305015963d0918ce670f95336e2df8ae713baf8cd5e78e565a4518c5a` | `7605379194d5d955d1c05dec22d6a76ea629ca8f` |

What ran on the five together: browser checks red on main, green with the patches, outside hosts blocked; each new test red with its fix removed; switch ledger exit 0 for each; lint, build and first-load budget clean; first load by content, names held still, 0 bytes on all three, no first-load file changed.

## 2026-12-23: five patches delivered for audit; one held as a draft

**For audit:** the five below that are not `inspector-question`. **Held, a finished draft:** `inspector-question.patch` (row 333), because the integrator's Grab the Graph lane has that row now.

**Full platform suite, on all six together** (tree `b7b714efad20bd584f82c48fc95eb7ed56b5e4d7`), alone, four shards, two at a time, exit 0 each: 22,135 tests, 22,133 passed, 0 failed, 2 skipped (shards 5,393 / 5,753 / 5,481 / 5,508). The two skipped are the two real-callable tests in `tests/platform/retroactiveAccommodationEmulator.test.mjs`, which run only inside the Firestore emulator; run there on the exact five, both pass. No test skipped for want of history. It was not run again on the five.

**The exact five** (tree `924496bbbe1238b795ce773f9e8ef574cabfec39`): lint exit 0; build and first-load budget within baseline; first load by content, names held still: sign-in 0, student home 0, teacher home 0 bytes. The one first-load file they change is `index.css`.

Every patch waits for the owner's yes. Base of each: `5f52032a5`. Server functions touched: none.

| Patch (`slice-patches/polish-top-twenty/`) | Rows | sha256 | Tree after |
| --- | --- | --- | --- |
| `projector-whole-letters.patch` | 34, 35 | `ca54f9a28b9a72811ab9e99ce7d29d3654063671b926e764c5119399dcf41bb8` | `2e7b750a4d236cdf112134bedb212feec3226fea` |
| `tied-medal.patch` | 36 | `0155ab2450c8544e2bb6bfa05a5df60690a5a31fcd807ca26572b56759039657` | `58aa99b62cf20509fc9dd10e0a2315dbbc38114b` |
| `inspector-question.patch` | 333 | `512c2e0d540d01c78f28eee854c10a8d00c451ac09c305afbed2731b02645243` | `877ba0bef61370e720e3537b3476bf3bafe415c5` |
| `integrity-box-aligned.patch` | 320 | `d686ecfcbe73b403d6e76cd2fab5446d3661486bce3cc84d08cc6293728f4add` | `bd16ce4e90b83043ab24ef0158e5742528c2b064` |
| `section-shares-add-up.patch` | 339 | `9d5ea2fd1d83ad356623ce0fa64dd273a20f6779c90331d30f71b0f4d3e3a4ec` | `7815b02e8c1e6854080caae997edbf0b4a4ec347` |
| `no-skip-link-on-paper.patch` | 153 | `8672ce7d32c5b7ff33d47592f357f11aaa72f589419c666ad2991b0c2565046a` | `0eca5eaf5f49db3354ce5695df598bea2109640e` |

**Withdrawn: the row 50 patch.** Its file, `src/app/student/assignmentWorkspaceView.jsx`, is the integrator's, and this lane cut and pushed it without the go-ahead. Do not take it from this branch's history. Claim only: the seven buttons of the `aria-label="Live Teaching"` bar (lines 928 to 947 on main).

**Made-up pages only, and blocked.** The checks refuse to open a page until they have seen real Firebase hosts refused, two ways. This lane's first walks were made before that rule reached it, with no block. The same screens were opened again with it: they tried no outside request.

Browser checks: `slice-patches/polish-top-twenty/checks/check.mjs` (red on main, green with the patches). Pictures: `pictures/`, before above, after below.

## 2026-12-23: the 20 rows, and row 334

- row 334: reproduced. The integrator's lane builds it. The script: `polish-top-twenty/row-334/`.
- Seen on main, on made-up data: 137, 50, 333, 352, 320, 53, 321, 36, 35, 34, 162, 143, 159, 160, 152, 161, 165, 339, 153. Row 163 is read in the code only.
- Row 161 needs no patch: the live project already leaves that tab out. The walk saw it because a test school is not the live project, and there the tab is still shown. Reserve 153 takes its place.
- Held for an answer: 50, 352, 137, 162. Row 163 stops with the integrator.
- Reserves: 56, 342, 341.
- Left out on purpose: 351 (the content fixes lane has a patch), 37 (with the owner), 157 and 338 (their files already carry patches from several lanes).

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
