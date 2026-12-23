# Patches of the whole-bank checker lane

Bases: `main` is `e9327740c`. Hashes are sha256. Nothing here is ready to merge until it is audited.

| Patch | Base (tree) | Tree after | sha256 | State |
|---|---|---|---|---|
| `WHOLE-BANK-CHECKER.patch` | main, then SECURE-TEST-FACTORED-FORM-ACCEPTED, then SECURE-TEST-FACTOR-BOX-KEY (`cb73304e0ba8`) | `acb3cb8b7b23` | `26d70388881e59bd7a24e3e5d0d8b61d3d612d941d5691560d28b393cb8f5742` | audit two: TAKE WITH CHANGES; both made here, back with the audit. Nothing visible changes. **It adds five names to a safety test's list, so it needs a yes that is not this lane's** |
| `ASVAB-1-ACROSS-A-BRACKET.patch` | main (`d66b9a01062e`) | `dd2569aee814` | `cd2942f8bb35a7c41f63bcab22dbb9850d99c06aa35b81d8e987be163332eee7` | audit two: TAKE, on the owner's yes |
| `ASVAB-2-SECOND-DRUM.patch` | on ASVAB-1 | `3bed4319d67c` | `66ace9a426a9c30a2eb3eeeec105082e3a9c6ae297aac2bee077f4f4075bc4a0` | audit two: TAKE, on the owner's yes |
| `ASVAB-3-FRACTION-QUOTIENT.patch` | on ASVAB-2 | `04ffd1ffa446` | `c03350d075084adc9f3929596e322090fe7fde31f3aa7fc14a35b485a933540a` | audit two: TAKE, on the owner's yes |
| `ASVAB-5-LEAST-NEGATIVE.patch` | on ASVAB-3 | `739e482c0cf9` | `306e088be88e2f9bb8f3bf8a14ab4e6bd7f10f04c9edefde7488a1e75238117f` | audit two: TAKE, on the owner's yes |
| `ASVAB-6-ANGLE-BESIDE.patch` | on ASVAB-5 | `28db99d470b6` | `8ff0a56f818b7a87aa9c84d1da226e6cf91d7a8aae208985ea500a3aaefec9b5` | audit two: TAKE, on the owner's yes |
| `ASVAB-FIVE-OVER-CONTENT-FIXES.patch` | content-fixes 1 to 13, cut of 01:50 (`cc8be8faccdf`) | `986a3054afb9` | `606283a70be3a60877aa7a828935f5f26da53156ad61f0498e740d33266a7064` | **instead of** the five above, when those patches are on. Waits for the owner's yes |
| `DRAFT-FOR-CONTENT-FIXES-4-EXPLANATIONS.patch` | CONTENT-FIXES-3-WORDING (`f03cd40c369f`) | `7fef553dced1` | `bf038aec29b3297cd763b2fa9869c882299c27a92acd02a1188181f389f9ceb4` | a draft for the content-fixes lane, not a delivery |

`WHOLE-BANK-CHECKER.since-audit.diff` is only what changed since the audit read it. It is for reading, not for applying. It leaves out two data files: the key record (two lines written again) and the list of known faults (two lines taken out).

There is no ASVAB-4: those questions belong to the content-fixes lane.

**Landing order.** SECURE-TEST-FACTORED-FORM-ACCEPTED, then SECURE-TEST-FACTOR-BOX-KEY (both on `claude/lane-answer-checker-survey`), then WHOLE-BANK-CHECKER. Without the first two the checker's own test is red. The ASVAB patches can go before or after all three.

- **Server functions touched:** none by name. The ASVAB patches change the seed file that the functions deploy carries. The checker reads and calls the server's grader and changes none of it.
- **What each does, before and after:** [the five ASVAB questions](../docs/plans/whole-bank-asvab-fixes.md), [the checker](../docs/platform/WHOLE_BANK_CHECK.md), [the draft](../docs/plans/content-fixes-4-replacement.md).
- **After an ASVAB patch lands beside the checker,** run `node scripts/check-whole-bank.mjs --accept-keys`, read what it prints (two answers it cannot work out, two it can), and commit the record. Until then the platform suite is red. Take the fixed lines out of `scripts/whole-bank-known-faults.json`.

## What ran

Tree A is `main` with the five ASVAB patches and the checker on. Tree B is the content-fixes stack with ASVAB-FIVE-OVER-CONTENT-FIXES on, without the checker.

| Gate | Tree A | Tree B |
|---|---|---|
| Full platform suite, four shards | **22,195 tests, 22,193 pass, 0 fail, 2 skipped** | 22,466 tests, 22,459 pass, 5 fail, 2 skipped |
| Lint | exit 0 | exit 0 |
| Build | exit 0 | not run |
| First load, names held still | sign-in, student home and teacher home: 0 bytes, no file changed. Within the baseline | not run |
| Switch ledger | exit 0 for each patch on its own base | exit 0 |

- **Tree A took two goes.** The first run had two failures. One was mine: a 16-word sentence in ASVAB-6, where the limit is 15. It is shorter now. The other was this clone's short git history, which I fetched. Shards 2 and 4 were run again in full, and are the counts above. Shards 1 and 3 were not run again after that one sentence changed.
- **Tree B's five.** One was the history. The other four fail the same way on the content-fixes stack without my patch. They are listed for that lane on [the status page](../docs/handoffs/lanes/whole-bank-checker.md). The long sentence was in this run too, inside one of those four. After it was shortened I ran those four test files and the ASVAB tests, not the whole suite.
- **Each patch's own test was run without its fix, and was red.**
- **The checker by itself on `main`:** `--mode ci` exits 0, with every fault it finds on the known list. On the content-fixes stack it exits 1, for two faults of that lane's: patch 4's solution and `7_3A`.
- **Not done:** nothing was tried in a browser, and nothing was read from production. The draft for content-fixes has had its own test and the lesson tests, not the full suite.
- **After the runs, one line of the checker's page changed** (it says who did the reading). No code and no test changed with it.
