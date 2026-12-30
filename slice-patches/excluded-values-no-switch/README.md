# The excluded-values box reads what a student types: one patch with no switch

**The owner said yes on 30 December (Q758), as the lead passed it on.** It changes marks when it ships.

- **Base:** the after-release set, patches 1 to 10 (tree `36f286413b135420ed17fb39d257f89648e9f9e1`). It needs patch 3 there, ROW-555, which rewrites the same reader.
- **Tree after:** `c4bff630b826335ab47d0182646d582229663636`. **sha256:** `54015cd57167a8544c7bbfd25879e40c1ebd4cdb858d54bd8b64a8e041029796`.

In the Function Operations Lab the whole entry in "Excluded x-value(s)" is read. An entry with no digit and a word or a sign for none in it, English or Spanish, says that nothing is excluded, as a blank does. "x = 2" and "x ≠ 2" are 2. No words on the screen change. Work already marked is not marked again.

| Check | Result |
|---|---|
| `excludedValuesEntries.test.mjs`, new, and the tests of this tool and of ROW-555 | 54 pass |
| Two older tests | changed with the rule: `typedListFractions.test.mjs`, `functionOperationsLabSharedGrading.test.mjs` |
| Planted faults | 7 of 7 red, and 6 of 6 for the last words added |
| Switch ledger against its base, lint | exit 0 |
| Built | first load the same to a tenth of a KB: sign-in 135.0, student Home 647.6, teacher Home 770.8 |
| Full platform suite, this tree | 25,761 tests: 25,759 pass, 2 skipped, none fails |
| Tool tests (`tests/tools`) | 2,170 pass |
| Audit | audit ten TAKE on this cut |
| Emulator | not run |

- **Deploy:** the server marks with the same file, so Functions go with or before Hosting.
- **With patches 9 and 12 of [the unfinished-answer set](../unfinished-answer/README.md):** both change this reader. Keep both; with that switch on, that patch's reader decides. Its test "switch off, as shipped: no mark changes" compares with the older reader and must then compare with this one.
