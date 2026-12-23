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

Five more, on main `e9327740ce0d` with A1, A2 and A3 applied, in this order. **Each needs the owner's own yes. B2 to B5 make unfinished answers wrong that are right today.** Their files are ones group A already asked for.

| Draft | What it does | Product files |
|---|---|---|
| **B1:** rest of row 29 | `(-12x^7)` is right for `-12x^7` | `simplifiedPolynomialForm.mjs`, and the list `scripts/grading-parity-real-items-review.json` |
| **B2:** rows 5, M7, M16, M46 | "Solve" no longer takes an unsolved inequality | `answerEquivalence.mjs`, `answerShapeGuard.js` |
| **B3:** rows 78, M84 | A box that asks for an equation no longer takes its solution | `answerEquivalence.mjs` |
| **B4:** row M82 | `49=49` is no longer right for `7^2=49` | `answerEquivalence.mjs` |
| **B5:** point-slope | `y-2=-4x+24` is no longer right for `y-2=-4(x-6)` | `answerEquivalence.mjs` |

| Draft | Tree it gives | sha256 of the file |
|---|---|---|
| B1 | `99136a08e4747a1e6e18736247c000c79feacbf8` | `33e8f1882b43cea49a016c6b20eb0cdb134c3190300fa85860b189cbf4180f5e` |
| B2 | `8e5b71f720951dfb49009042f7ac214a604b3f84` | `bc8638fa5f33801cbf514297500c86b9be26629f7f0b0bed2bc1b809ef2604c1` |
| B3 | `a5003dfcdc61ab26379d43c21883b68188454390` | `c5f4d3896fbed2e029335a458ff5c1273b5ed3b131f2f1e8d3916eb0d6434bf8` |
| B4 | `0dceeed991aa6ad4edc55ddb1069d41da57408d9` | `0779eab0cf6786659cf54696c1ba26ee814ba193c64b87921da01e1a053d50ca` |
| B5 | `2e08c246d929bd96fb2dccec727445bedce8f222` | `15b95828e01b51b819221ca4f0a9a30306deeac56196ed8cd2df1ae609693dec` |

- **The switch ledger passes for each patch against the one before it.** Against main with several applied at once it does not: neighbouring edits join into new hunks. If several go into one pull request, run `node scripts/switch-ledger.mjs --write-pending --prune` there and box the joined hunks.
- **They stack.** B3 uses a helper B2 adds, and B4 and B5 edit the same lines. B1 stands apart: B2 does not need it.
