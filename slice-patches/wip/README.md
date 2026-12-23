# Drafts, kept so they are not lost

**Nothing may apply these files.** The audit may read them. They are not delivered: the table says what each still waits for.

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
| B2 | `f4159c039b59f708d29d5e4d29c9a56225fc593c` | `d83850902fa040af9da4d839cfd49bafe3837f5bd91d4347c01c462cd5cb2948` |
| B3 | `f440fd31f4d34758f98120072c8c4cb1d0504275` | `2b069f43a9a4d53765745a2d33753096148a12d6ca9f954aa1d45a349fe113ea` |
| B4 | `74d7ece85a9a7c86b983846e3340fc702114da3b` | `bd40dc02e239a260dc4645c2fb9350b46b99355895f5ef194f5c55ec23dc183e` |
| B5 | `4ed723ee1ab16c917f8a8e9b2c63eac3449885e7` | `914b91264fee672b6b9be73874e064f968ae40144ec8db1e22bfa75af7f35226` |
| B6 | `45ea8af8849ffeac4563ddaed0d0713ec7564de2` | `6f313641c368a36fa7339b0df34f89722c153b8385eadf71cc2a6a70f5b284ea` |

- **The switch ledger passes for each patch against the one before it.** Against main with several applied at once it does not: neighbouring edits join into new hunks. If several go into one pull request, run `node scripts/switch-ledger.mjs --write-pending --prune` there and box the joined hunks.
- **They stack.** B3 uses a helper B2 adds, and B4 and B5 edit the same lines. B6 needs B2. B1 stands apart: B2 does not need it.
