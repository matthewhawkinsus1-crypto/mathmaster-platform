# All 21 patches together, on the main that is coming (24 December)

A trial, not a cut to merge. The order is the integrator's.

- **Base:** `df50a21a8`, then #928, #954, #988, #990 (its after-988 cut), #955, #960, #962, #961. Tree `23102ebe3fa2`. The trees after #954, #988 and #990 are the ones their lanes published.
- **On it:** TEST-QUESTIONS-APART-2, -3, -4, then the eighteen. End tree `f37f1bf6f61c`. Ledger 0 after each, lint 0, build 0.
- **#934 is not in it.** An earlier trial had #934 and #990, without #988, #955 and #961: end tree `e39584653a52`, also clean (23,167 tests, 0 fail).

**Full run on `f37f1bf6f61c`: clean.** 23,206 tests, 23,204 pass, 0 fail, 2 skipped. With the emulator: My Math Path 53 of 53, callable isolation 5 of 5, rules 481 of 481, challenge finish 753 of 753, callable boundaries 132 of 132, student deletion 78 of 78. It ran in two parts, on the same tree: a time limit stopped the first after the rules.

**What the final cut needs.** No program code clashes.

| Patch | What clashes |
| --- | --- |
| TEST-QUESTIONS-APART-2 | two ledger lists, and `docs/commercial/data-map.md`. That page is generated: run `node scripts/generate-district-data-map.mjs`, never pick a side |
| TEST-QUESTIONS-APART-3 | three ledger lists |
| TEST-QUESTIONS-APART-4 | one ledger list |
| LESSON-LINKS | two ledger lists |

`trial.sh` does it all and stops at any clash it does not know. `joinledger.py` joins a ledger list three ways, by key, so an entry one side removed stays removed. The paths in the script are this lane's scratch folder.
