# One mend for Monday's release itself (tests only)

Cut on the official list's joined tree `d2be595a9ad9`, and it fits with the demo's two (`7f01064137d2`) as well.
It changes nothing a student or a teacher sees.

| Patch | sha256 |
|---|---|
| `BLANK-SUBMIT-CHECKS-TODAYS-VIEW.patch` | `ec7f89d1a98560d3b38305a6ac67ec05d20380b629455d5b53f1284c98fd2b80` |

**Why.** `tests/browser/blankSubmit.mjs` opens "today's view" by asking for nothing. With the new student view on for
everyone, that opens the new view. So the script stays green and never checks today's view: every one of its pages for
today's view that was looked at drew the new one. The patch asks with `classic=1`, and adds a check that today's own bar
is on the screen.

**Checked on `d2be595a9ad9`.** With the patch: all pass, 16 of 16 on today's own bar. With the new check but without
`classic=1`: 16 fail, so the check does its work. No audit has read it yet.

An earlier page here named two more faults (`newStudentViewPlaces` and `accommodation-review`). They were in an older
copy of the candidate. Both are already mended on the official list, and both pass on `d2be595a9ad9`.
