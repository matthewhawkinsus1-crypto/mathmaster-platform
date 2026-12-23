# Drafts, kept so they are not lost

**Nothing may apply these files.** The audit may read them. They are not delivered: the table says what each still waits for.

## The current files: all on main `dc8f618d28a3`, in this order

**This table replaces every tree and sha256 further down for A1 to B6.** Main's #946 changed the same functions, so seven were cut again. The older files are in this branch's history and fit only main `480698680928` to `0d0883f236ff`.

Base tree `b37019eb21590450b7625f5476b7ff85884978aa`. Each patch goes on the one before it.

| Patch | File | Tree it gives | sha256 of the file |
|---|---|---|---|
| A1 | re-cut | `a18ac43bfe86d6fff03950cf5427b1c34e5f3945` | `becb531118916fc4e0d1517e1fd63e6e17231c38f3d00880537a725bc4c31942` |
| A2 | re-cut | `f3b59d88954fb83f132ee762b1552d2cc6c38ec3` | `409d4d21a87bfa27b1655aa3524cd44665fc90dd5354875c3a1f8741ed196f6b` |
| A3 | the same file | `4dffc201445218769331451c6688cda03d49f672` | `b426ca804dff43840f8123064b445bdd4f7cd7f1fe4b3c29ffc1d5684f26c3d9` |
| A4 | re-cut | `f8e63697b8c628332adbec1201ed2b9a50632d25` | `13cf942d1fa79bcef186fc9b1ee79a8e89c3a10a9dabad248a7e90ec65c3b26f` |
| B1 | the same file | `079549322f8ace1899830972ac29db2e8151c64b` | `33e8f1882b43cea49a016c6b20eb0cdb134c3190300fa85860b189cbf4180f5e` |
| B2 | re-cut | `2f2fced2acd6490b7ef75d905b9f2967380715f7` | `d5fbaa2c2a5a2ef53e6f707e408b5799dc709b84873b43172a1f6d870417a15b` |
| B3 | re-cut | `203a038aa363152203bdb6a982146b53deebcbaf` | `a0536770217148583a0011a8d7aca564b1d889ccb82c3d19b0684faa455808f1` |
| B4 | re-cut | `7d5d4f2690a33047f9e06b9916b91616967dff61` | `d814c2b2d5c07c8d8163d0455e463ed7b4944da18007cd0647ae5af881a70a34` |
| B5 | re-cut | `58a2c7dea708820a9d7b4b81cbd68dec0626b22a` | `4d583cffb72ba8abcdda649d89fcc4e620f37f0346a3ba7e6e94d958988c4b73` |
| B6 | the same file | `72fdcfcf4d8247437b1dfed25024e089e9f117b8` | `ae99971128522075b81d40d831c26d64d1e3db329880240988241cd708295ec5` |

- **What changed in the code: one name.** The changed lines of all ten together are the same as before, except that B3's new argument goes on `sameValueAsProducts`, main's new name for that function. The rest is where the lines sit, and the ledger records.
- **A4 also applies on A1 alone.**

| Draft | Product files | Go-ahead by file | The owner's yes |
|---|---|---|---|
| **A1:** rows 9, 33, 13 | `simplestRadicalFormEquivalence.mjs`, `answerShapeGuard.js` | **Not named yet**, either one | Asked, no answer yet |
| **A2:** row 11, on top of A1 | `answerEquivalence.mjs` | Named (the integrator's page, 23 December, 01:10 UTC) | Asked, no answer yet |
| **A3:** row 29, on top of A2 | `simplifiedPolynomialForm.mjs` | **Not named yet** | A question of its own |

A3 also edits a list, `scripts/grading-parity-real-items-review.json`, which is not named yet either.

They can be taken in order and stopped after any one. A2 and A3 each also apply on main alone, but they were only tested in order.

All on main `06dfdc16382ae98600e629f895a98d22be0fb378`:

| Draft | Tree it gives | sha256 of the file |
|---|---|---|
| A1 | `de98cb348a111535fcffca5679c2957f553f2aeb` | `3d7b4b42f5af2781cc6b029e55225b21cb4b6c6876d0a7d7edc04c67e06a58aa` |
| A2 | `e2473db75351696d93330bc3fc5e7eb52ca271c5` | `cd1257abc16a85760f141d7581af1d7abb4fc11ae175f5b1627584902f1660e8` |
| A3 | `784bb30ae5afdbe1ba374c696cf09b8897a42d52` | `b426ca804dff43840f8123064b445bdd4f7cd7f1fe4b3c29ffc1d5684f26c3d9` |

What they do and what ran: `docs/handoffs/lanes/checker-findings-build.md`.

**A4, held, on A1 alone** (main `2e9ff54b9927` with A1; it also applies over all nine). The rule enforced: equivalent radical forms are graded alike. One product file, `simplestRadicalFormEquivalence.mjs`, not named yet. It needs the owner's yes.

| Draft | Base tree | Tree it gives | sha256 of the file |
|---|---|---|---|
| A4 | `902c8cf4dcff8726a4b1e2fc5adc00bfb10243f0` | `7df02d02f5f69106a97f0496cfd447146c481125` | `df15dd2e9bf8f3c8392890d8ce2a1f55bf3e1cd08f9619ac428ac4ea9df96682` |

## Group B, held

Six more, on main `e9327740ce0d` with A1, A2 and A3 applied, in this order. **Each needs the owner's own yes. B2 to B5 make unfinished answers wrong that are right today.** The files of B1 to B5 are ones group A already asked for. **B6's file is new and needs naming.**

| Draft | What it does | Product files |
|---|---|---|
| **B1:** rest of row 29 | `(-12x^7)` is right for `-12x^7` | `simplifiedPolynomialForm.mjs`, and the list `scripts/grading-parity-real-items-review.json` |
| **B2:** rows 5, M7, M16, M46 | "Solve" no longer takes an unsolved inequality | `answerEquivalence.mjs`, `answerShapeGuard.js` |
| **B3:** rows 78, M84 | A box that asks for an equation no longer takes its solution | `answerEquivalence.mjs` |
| **B4:** row M82 | `49=49` is no longer right for `7^2=49` | `answerEquivalence.mjs` |
| **B5:** point-slope | `y-2=-4x+24` is no longer right for `y-2=-4(x-6)` | `answerEquivalence.mjs` |
| **B6:** row 5, practice | "Practice one like this" no longer shows an unsolved inequality as a match. Ungraded | `src/platform/supports/workedExample/practiceLikeThis.js` |

| Draft | Tree it gives | sha256 of the file |
|---|---|---|
| B1 | `99136a08e4747a1e6e18736247c000c79feacbf8` | `33e8f1882b43cea49a016c6b20eb0cdb134c3190300fa85860b189cbf4180f5e` |
| B2 | `2c81d5c29a6b28f109d5b51c968059345f2111f1` | `6019d02bccae0b4cdce752dcf4021648bb8a854f58ab8d158ed603da86cbed8d` |
| B3 | `2ab7794cea31aef4bd69a170629b7f2704347bad` | `2e22414692905d3f4300d8be9b83d9346748079e5892a71d296e6f357b604356` |
| B4 | `45961fccb0e4017c38b59e50ddd56d7b2bf86a7d` | `d4268e25c1a861385ec5dfc82edc019763ac2c4430736fb275816eee975184ba` |
| B5 | `c31f782cb4a4e79d66e5ee61ab6daa8092316cfe` | `418273519705765f47b3d63b40088c07bcd32af053e69a960fee0536e4b275a6` |
| B6 | `a2bc86053184b497ae0ebf0467055102f5bc4d04` | `ae99971128522075b81d40d831c26d64d1e3db329880240988241cd708295ec5` |

- **The switch ledger passes for each patch against the one before it.** With several of group B in one pull request it does not: neighbouring edits join into new hunks. The two join patches below hold the records for that. Take one, by the landing route, and never both.
- **They stack.** B3 uses a helper B2 adds, and B4 and B5 edit the same lines. B6 needs B2. B1 stands apart: B2 does not need it.

## Ledger joins, held: records only, no product code

Made on main `dc8f618d28a3`. Each goes on last, over B6, in the same pull request. Each is the same file with or without A4.

| Join | For | Changes | sha256 of the file |
|---|---|---|---|
| `CHECKER-FINDINGS-LEDGER-JOIN-A1-TO-B6` | A1 to B6 in one pull request | 6 records in, 16 out, in the records of `answerEquivalence.mjs` and `simplifiedPolynomialForm.mjs` | `132f2c2bd83c07cd0988fa6941dce43e47c29c8f31cb141d049a7efbd09cb041` |
| `CHECKER-FINDINGS-LEDGER-JOIN-B1-TO-B6` | B1 to B6 in one pull request, after group A has landed | 3 records in, 9 out, in the record of `answerEquivalence.mjs` | `ac6cf3b2b49f1e76d601b70cb7263ef581b9b33541b8f045065f0dc0ce197052` |

| Join | A4 in the stack | Base tree | Tree it gives |
|---|---|---|---|
| A1 to B6 | yes | `72fdcfcf4d8247437b1dfed25024e089e9f117b8` | `dba7a203080589a79af8588c6122dd59931bf67a` |
| A1 to B6 | no | `7339850d93463df7e6fceb14b38a70b603cf44be` | `d3811b83bdd68a2323f7f2188148501105061236` |
| B1 to B6 | yes | `72fdcfcf4d8247437b1dfed25024e089e9f117b8` | `45b692246de5777ef2f5649eccb24a46dbf988f0` |
| B1 to B6 | no | `7339850d93463df7e6fceb14b38a70b603cf44be` | `66959f40f9468a3185d3013cf5cbf7ab0829f15c` |

**Neither fits another shape.** If only some of B1 to B6 are taken, or one of these files changes on main first, make the join again: `docs/handoffs/lanes/checker-findings-build/ledger-join.py` shows how these were made.
