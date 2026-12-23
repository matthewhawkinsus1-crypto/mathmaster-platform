# PRECALCULUS-E3-ENDINGS: delivery note

Two small things asked at audit. Behind `NEW_COURSES`, which ships **off**.

- **Base:** `56de40b82d80a3e0590703af902c9ed1f6048592` (the head of GEOMETRY-A8-AUDIT-FIXES), tree `cd7e9ddcbd1efafe4159d3279bfb2f9356a33c68`.
- **Patch:** `slice-patches/PRECALCULUS-E3-ENDINGS.patch` (2 commits). `git am` on the base gives the same tree.
- **Head commit:** `09f9d16f2592c8325503051cc78acc7ee50f6ffc`; **tree:** `90b27bf9daf635262aea6eb75437fee1abb620e6`.
- **sha256:** `b4b601e85956688889f403b687325f4b1e11613863ebe185992aa05f91b629db`.

1. **Audit ten, on PRECALCULUS-E2:** words that say n is any integer are now read when they end in a full stop, stand in brackets, or have a capital. "n is a whole number" is still not read, on purpose: whole numbers start at 0, so it describes another list.
2. **Audit eight, on NEW-COURSES-BROWSER-CHECKS:** `docs/ci.md` names every file left out of the workflow's area, and says to add the four answer screens before the switches are turned on.

| Pairs that change verdict | Was | Now |
|---|---|---|
| a list of solutions followed by "where n is an integer.", "(n is an integer)", "Where n is an Integer" | not read, no try used | marked as the list alone is: right or wrong |
| anything else | – | unchanged |

| Check | Result |
|---|---|
| Old and new reader on 60,000 random lists, endings and keys | every change is from "not read" to the verdict the list alone gets; none among "even", "= 1", "whole", "not", "positive", "greater than", another letter |
| Planted faults | 5 of 5 red (one was green until a case for it was added) |
| Off build | all 783 files of `dist/` byte for byte the same (all but Vite's own manifest) |
| Full platform suite | 22,285 tests, 22,283 pass, 0 fail, 2 skipped |
| Switch ledger; lint | exit 0; exit 0 |
