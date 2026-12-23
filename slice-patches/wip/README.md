# Drafts, kept so they are not lost

**Nothing may apply these files.** The audit may read them. They are not delivered: the table says what each still waits for.

## The current files: all on main `dc8f618d28a3`, in this order

**This table replaces every tree and sha256 further down for A1 to B6.** Main's #946 changed the same functions, so seven were cut again. The older files are in this branch's history and fit only main `480698680928` to `0d0883f236ff`.

Base tree `b37019eb21590450b7625f5476b7ff85884978aa`. Each patch goes on the one before it.

| Patch | File | Tree it gives | sha256 of the file |
|---|---|---|---|
| A1 | re-cut | `47e369b00d426da3de71feaeec338fc1a6cfa5ca` | `bcf1c87c6c315a3b3fee3c15415fe1988d092097c3c1a7c149cb8ec14e727cde` |
| A2 | re-cut | `7a6bff6654c0fa3fe9510e8c157e37e1431505da` | `1b218d79230a09f81d6f3ee5b890303d00423ef333e8caa5c9fc08e2977e2b5b` |
| A3 | the same file | `d8b00be8a3ee860869e7e168efc3c19438e3cafb` | `b426ca804dff43840f8123064b445bdd4f7cd7f1fe4b3c29ffc1d5684f26c3d9` |
| A4 | re-cut | `4ed5afed6318cf9c13cbed352faccf171bb9b213` | `6a3ab12f0ef9f1675af2a9fd84979d56e0fced3c100d23ab462e6394319839ee` |
| B1 | the same file | `b408b8498784caf0eb1a2789562f97b25392ff22` | `33e8f1882b43cea49a016c6b20eb0cdb134c3190300fa85860b189cbf4180f5e` |
| B2 | re-cut | `ebdefd2ad82ded7cda264f5c0548d6727b844dc2` | `8e4ed6daefa769e99c360482ef97f8490d3bd451d3f0a3dc6de50206e4153d9c` |
| B3 | re-cut | `c22a4a77076c038ac0c2c95b701d52c1eea036a6` | `7097dfb9d3a05dd8df565672dca2f163af362040fdd61ce37f6fbd7bcf402314` |
| B4 | re-cut | `8e19366a60e9148f0073f59644b2b7f50e1ef33f` | `7bb3c659f811234709c5dc293c9ce712819f4d31d370c8430ef238a8d700b359` |
| B5 | re-cut | `34057652c62f8036c2aae60c0c3e1b4fdcb3357b` | `a182e541e296d46c7cf52fee891aa90720e744c609497f8388dbeadf1ce2f995` |
| B6 | the same file | `716a35965eb8c9e21be7b52f1d42f30945aa7e73` | `ae99971128522075b81d40d831c26d64d1e3db329880240988241cd708295ec5` |

- **What changed in the code: one name.** The changed lines of all ten together are the same as before, except that B3's new argument goes on `sameValueAsProducts`, main's new name for that function. The rest is where the lines sit, and the ledger records.
- **A4 also applies on A1 alone.**

### The same files on main `c31cb695c453`

Every file above, and both ledger joins, apply here unchanged, with the same sha256. The switch ledger passes for each patch and on every landing route. Base tree `f1f3c37a2a5fcf82981e07cae70ddbf71d32d3f6`.

| On | Tree it gives |
|---|---|
| A1 | `c47032a87121323d7479cef30d2100fb8208c1d2` |
| A2 | `56f0aa70199678562ae40b3e63ef7ec66d2cb79b` |
| A3 | `c9bbd71ecdec7a6c8d97dc76b8f9175abac30ab4` |
| A4 | `616c036224f426fcfe4b87f61b7715a325161515` |
| B1 | `a168d9f4b3095d585f7139af42acf743afb49c9c` |
| B2 | `c0eaeb12f5cb657d7718dfcf3ae1e2699480198d` |
| B3 | `101d3f260e2fd9a882ab7258f8337c81d8d91bff` |
| B4 | `6965f39bdb44830c4a4f61cf7cf3220178fdf485` |
| B5 | `ac82d0f1b92e7b4b97453fbdea759ae3845f0745` |
| B6 | `24537c574c3cccf3fc3c9bfbf99b5ede3c57e60f` |
| B6 without A4 | `3dc08e6b46cb427330bb5eef639a2f6d30a7b5d7` |
| Join A1 to B6, with A4 | `5926111cf70e5702426bc4235d41fbed52829dd4` |
| Join A1 to B6, without A4 | `25e140d1b83464adc40a4a5cac2393e94b6bc972` |
| Join B1 to B6, with A4 | `4456994ef145d110efea801cb6cf37d5f067269c` |
| Join B1 to B6, without A4 | `a660ccfae961452eb2bff0babed06a8d174c54b2` |

### How each patch meets #946

#946 wraps the comparisons so that a swapped capital, or another function's value, is refused. Each patch was laid on main's file, never the other way round. #946's own tests are not edited and pass on the whole stack.

| Patch | Inside a wrapped function | Beside one |
|---|---|---|
| A1 | `sameSimplestRadicalForm` | `radicalFormMiss` |
| A2 | `sameValue`, `samePolynomialEquationRelation` | `sameRationalExpression`, `sameNonnegativeRadicalExpression` |
| A3 | none | none |
| A4 | `sameSimplestRadicalForm` | `radicalFormMiss` |
| B1 | none | none |
| B2 | `sameValue` | none |
| B3 | `sameValue`, `samePolynomialEquationRelation` | none |
| B4 | `sameValue` | none |
| B5 | `sameValue`, `sameCommutativeModelEquation` | none |
| B6 | none | none |

Each patch with a function in the table has one new test, in its own test file. It names the functions, and shows that a capital-letter answer and a function-notation answer still get #946's verdict with the change in. `sameCommutativeModelEquation`, `sameRationalExpression` and `sameNonnegativeRadicalExpression` have the capital-letter case only. `radicalFormMiss` has no new test: it only words a refusal, and #946's own test covers it.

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
| A1 to B6 | yes | `716a35965eb8c9e21be7b52f1d42f30945aa7e73` | `7f6b9170816ec34598b0c4345d8fb91a5f8219a9` |
| A1 to B6 | no | `285b23ac53da9705d0a29a858d6bb9440fbca2f9` | `148af73d7b348bbd8a63b1976ccc058a5c2da951` |
| B1 to B6 | yes | `716a35965eb8c9e21be7b52f1d42f30945aa7e73` | `bac3a1c7ab36afdd642c3b6975b7148957190946` |
| B1 to B6 | no | `285b23ac53da9705d0a29a858d6bb9440fbca2f9` | `4f69f172c4aa81e56986d4140d76b57997ecd38c` |

**Neither fits another shape.** If only some of B1 to B6 are taken, or one of these files changes on main first, make the join again: `docs/handoffs/lanes/checker-findings-build/ledger-join.py` shows how these were made.
