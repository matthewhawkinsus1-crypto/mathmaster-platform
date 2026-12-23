# Polish top twenty: status

Newest first. Rows are numbered as on the polish walk (`docs/handoffs/lanes/polish-walk.md` on `claude/lane-polish-walk`). Base: main `5f52032a5`. Made-up people and the made-up demo school only; nothing from production was read or written.

## 2026-12-23: first set cut, NOT DELIVERED YET

The full platform suite on the seven together is still running. Do not audit or take these until this page says delivered. Every one waits for the owner's yes. Base of each: `5f52032a5`. Server functions touched: none.

| Patch (`slice-patches/polish-top-twenty/`) | Rows | sha256 | Tree after |
| --- | --- | --- | --- |
| `projector-whole-letters.patch` | 34, 35 | `ca54f9a28b9a72811ab9e99ce7d29d3654063671b926e764c5119399dcf41bb8` | `2e7b750a4d236cdf112134bedb212feec3226fea` |
| `tied-medal.patch` | 36 | `0155ab2450c8544e2bb6bfa05a5df60690a5a31fcd807ca26572b56759039657` | `58aa99b62cf20509fc9dd10e0a2315dbbc38114b` |
| `inspector-question.patch` | 333 | `512c2e0d540d01c78f28eee854c10a8d00c451ac09c305afbed2731b02645243` | `877ba0bef61370e720e3537b3476bf3bafe415c5` |
| `integrity-box-aligned.patch` | 320 | `d686ecfcbe73b403d6e76cd2fab5446d3661486bce3cc84d08cc6293728f4add` | `bd16ce4e90b83043ab24ef0158e5742528c2b064` |
| `live-teaching-buttons.patch` | 50 | `ba49baca17a693a779e46713450ebd907c5a49580fb8f919b345fe7d852b4e45` | `80826c3450832dd5d01d6739cbeb43dbb44ffad3` |
| `section-shares-add-up.patch` | 339 | `7f84d9e960bcf22b876713b256eeabdac9a9a96843634fe67901343c9f552dae` | `950c03d66f109a0aeed296e167af2d6a186944b7` |
| `no-skip-link-on-paper.patch` | 153 | `8672ce7d32c5b7ff33d47592f357f11aaa72f589419c666ad2991b0c2565046a` | `0eca5eaf5f49db3354ce5695df598bea2109640e` |

Browser checks: `slice-patches/polish-top-twenty/checks/check.mjs` (red on main, green with the patches). Pictures: `pictures/`, before above, after below.

## 2026-12-23: the 20 rows, and row 334

- row 334: reproduced
- Seen on main, on made-up data: 137, 50, 333, 352, 320, 53, 321, 36, 35, 34, 162, 143, 159, 160, 152, 161, 165, 339, 153. Row 163 is read in the code only.
- Row 161 needs no patch: the live project already leaves that tab out. Reserve 153 takes its place.
- Held for an answer: 352, 137, 162, 163.
- Reserves: 56, 342, 341.
- Left out on purpose: 351 (the content fixes lane has a patch), 37 (with the owner), 157 and 338 (their files already carry patches from several lanes).

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
