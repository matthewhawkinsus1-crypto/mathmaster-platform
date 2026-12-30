# The excluded-values box reads what a student types: one patch with no switch

**Not placed.** It changes marks when it ships, so it waits for the owner (Q758).

- **Base:** the after-release set, patches 1 to 10 (tree `36f286413b135420ed17fb39d257f89648e9f9e1`). It needs patch 3 there, ROW-555, which rewrites the same reader.
- **Tree after:** `77b419c32c8a1819554ecb30b8eb1b9f580b1b32`. **sha256:** `39dde461d3125b28c590e2fd1f4346df80d686f708b5de82fff2097c8591fb7c`.

In the Function Operations Lab the whole entry in "Excluded x-value(s)" is read. An entry with no digit and a word or a sign for none in it, English or Spanish, says that nothing is excluded, as a blank does. "x = 2" and "x ≠ 2" are 2. No words on the screen change. Work already marked is not marked again.

| Check | Result |
|---|---|
| `excludedValuesEntries.test.mjs`, new, and the tests of this tool and of ROW-555 | 54 pass |
| Two older tests | changed with the rule: `typedListFractions.test.mjs`, `functionOperationsLabSharedGrading.test.mjs` |
| Planted faults | 7 of 7 red, on this cut |
| Switch ledger against its base, lint | exit 0 |
| Built | first load the same to a tenth of a KB: sign-in 135.0, student Home 647.6, teacher Home 770.8 |
| Full platform suite, tool tests, emulator | not run on this tree |

- **Deploy:** the server marks with the same file, so Functions go with or before Hosting.
- **With patches 9 and 12 of [the unfinished-answer set](../unfinished-answer/README.md):** both change this reader. Keep both; with that switch on, that patch's reader decides. Its test "switch off, as shipped: no mark changes" compares with the older reader and must then compare with this one.
