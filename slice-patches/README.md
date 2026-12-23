# Patches of the whole-bank checker lane

Bases: `main` is `06dfdc163`. Hashes are sha256. Nothing here is ready to merge until it is audited.

| Patch | Base (tree) | Tree after | sha256 | State |
|---|---|---|---|---|
| `WHOLE-BANK-CHECKER.patch` | main (`27839cff8fbb`) | `2cbc9ce13ad4` | `17f769e2ece2a95ee8a16d05bad4a65df281b7631e377199699e4b254b1a21b2` | Nothing visible changes. **It adds five names to a safety test's list, so it needs a yes that is not this lane's** |
| `ASVAB-1-ACROSS-A-BRACKET.patch` | main (`27839cff8fbb`) | `80be2204e834` | `cd2942f8bb35a7c41f63bcab22dbb9850d99c06aa35b81d8e987be163332eee7` | waits for the owner's yes |
| `ASVAB-2-SECOND-DRUM.patch` | on ASVAB-1 | `93b73c66b6e2` | `66ace9a426a9c30a2eb3eeeec105082e3a9c6ae297aac2bee077f4f4075bc4a0` | waits for the owner's yes |
| `ASVAB-3-FRACTION-QUOTIENT.patch` | on ASVAB-2 | `9b4657e5fcf4` | `c03350d075084adc9f3929596e322090fe7fde31f3aa7fc14a35b485a933540a` | waits for the owner's yes |
| `ASVAB-5-LEAST-NEGATIVE.patch` | on ASVAB-3 | `56d3093f07ab` | `306e088be88e2f9bb8f3bf8a14ab4e6bd7f10f04c9edefde7488a1e75238117f` | waits for the owner's yes |
| `ASVAB-6-ANGLE-BESIDE.patch` | on ASVAB-5 | `b096a6200658` | `8ff0a56f818b7a87aa9c84d1da226e6cf91d7a8aae208985ea500a3aaefec9b5` | waits for the owner's yes |
| `ASVAB-FIVE-OVER-CONTENT-FIXES.patch` | content-fixes 1 to 13, cut of 01:50 (`cc8be8faccdf`) | `986a3054afb9` | `606283a70be3a60877aa7a828935f5f26da53156ad61f0498e740d33266a7064` | **instead of** the five above, when those patches are on. Waits for the owner's yes |
| `DRAFT-FOR-CONTENT-FIXES-4-EXPLANATIONS.patch` | CONTENT-FIXES-3-WORDING (`f03cd40c369f`) | `7fef553dced1` | `bf038aec29b3297cd763b2fa9869c882299c27a92acd02a1188181f389f9ceb4` | a draft for the content-fixes lane, not a delivery |

There is no ASVAB-4: those questions belong to the content-fixes lane.

- **Server functions touched:** none by name. The ASVAB patches change the seed file that the functions deploy carries. The checker reads and calls the server's grader and changes none of it.
- **What each does, before and after:** [the five ASVAB questions](../docs/plans/whole-bank-asvab-fixes.md), [the checker](../docs/platform/WHOLE_BANK_CHECK.md), [the draft](../docs/plans/content-fixes-4-replacement.md).
- **After an ASVAB patch lands beside the checker,** run `node scripts/check-whole-bank.mjs --accept-keys`, read what it prints, and commit the record. Take the fixed lines out of `scripts/whole-bank-known-faults.json`.

## What ran

The full run is finishing. This section is filled in when it does.
