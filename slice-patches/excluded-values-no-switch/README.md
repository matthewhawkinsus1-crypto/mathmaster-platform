# The excluded-values box reads what a student types: one patch with no switch

**Not placed.** It changes marks when it ships, so it waits for the owner (Q758).

- **Base:** the after-release set, patches 1 to 10 (tree `36f286413b135420ed17fb39d257f89648e9f9e1`). It needs patch 3 there, ROW-555, which rewrites the same reader.
- **Tree after:** `96951f64e072d07968681cf38c15f5a2b7fe5c55`. **sha256:** `bf347d42bdf3152bf80a81f5a80eb00d312272a7978db4f07f8290525b36cafb`.

In the Function Operations Lab the whole entry in "Excluded x-value(s)" is read. "none", "nothing", "N/A", "no restrictions", "not applicable" and the like say that nothing is excluded, as a blank does. No words on the screen change. Work already marked is not marked again.

| Check | Result |
|---|---|
| `excludedValuesEntries.test.mjs`, new, and the tests of this tool and of ROW-555 | 54 pass |
| Two older tests | changed with the rule: `typedListFractions.test.mjs`, `functionOperationsLabSharedGrading.test.mjs` |
| Planted faults | 7 of 7 red |
| Switch ledger against its base, lint | exit 0 |
| Built | first load the same to a tenth of a KB: sign-in 135.0, student Home 647.6, teacher Home 770.8 |
| Full platform suite, tool tests, emulator | not run on this tree |

- **Deploy:** the server marks with the same file, so Functions go with or before Hosting.
- **With patches 9 and 12 of [the unfinished-answer set](../unfinished-answer/README.md):** both change this reader. Keep both; with that switch on, that patch's reader decides. Its test "switch off, as shipped: no mark changes" compares with the older reader and must then compare with this one.
