# Moving examples, lane 13c: Algebra 2 polynomials and radicals

**All eight lessons are cut. Not audited, not READY.** The owner's answer ME1: written examples wait for their audit, his own yes and a Spanish-speaking teacher's read.

**Base:** `225bf1b91d` with its trial 02 to 60 (`0dfd339e0660`), then 01 to 10 of `slice-patches/moving-examples/` as pushed at `69a312daad`: tree `8b8b101641a3`. **They need that 05 and 06:** the form reads `4x(x - 7)`, and a power is no longer taken for a number. `git apply --index`, in this order:

| Patch | sha256 | Tree after | Examples | Questions |
| --- | --- | --- | --- | --- |
| `01-ALGEBRA-2-1-FACTORING` | `9252912eeb6e` | `6d382c93c44b` | 43 | 54 of 58 |
| `02-ALGEBRA-2-2-REMAINDER-AND-FACTOR` | `09076ff306ea` | `e13755611c1f` | 49 | 55 of 55 |
| `03-ALGEBRA-2-3-RADICAL-EXPRESSIONS` | `cffb1ea5241e` | `b0b4214eda9e` | 38 | 51 of 54 |
| `04-ALGEBRA-2-4-RATIONAL-EXPONENTS` | `e576918b6b97` | `ad5bd8380cbc` | 40 | 47 of 50 |
| `05-ALGEBRA-2-5-RADICAL-EQUATIONS` | `c765e017e359` | `04247a5d4d07` | 40 | 73 of 79 |
| `06-ALGEBRA-2-HONORS-L1-NTH-ROOTS` | `95ee6a8da1ab` | `90dfbc7e0f32` | 30 | 31 of 32 |
| `07-ALGEBRA-2-HONORS-L2-RADICAL-OPERATIONS` | `8d7115d7b641` | `3413c16d9fdf` | 30 | 29 of 30 |
| `08-ALGEBRA-2-HONORS-L3-RATIONAL-EXPONENTS` | `72483f99524f` | `b85bfb7d2712` | 26 | 26 of 28 |

**In all:** 296 examples for 366 of the 386 questions. Some lessons use the same example, so there are 254 different problems to solve. Whole sums: `SHA256SUMS`.

- **Data only.** Each patch adds one plan file and its ledger record. No code, no test changed. Nothing a student can see: the switch, `MOVING_EXPLANATIONS`, is off.
- **For the auditor, before the working:** `node scripts/check-moving-examples.mjs algebra2/1-factoring --problems`. Then `--working`. The other names are the file names.

**The first lane's 03 to 10 move once more.** These eight are stated again on its new end. The examples themselves change only if its new checker or the auditor asks.

## Left out, 20

| Questions | Why |
| --- | --- |
| Sorting boards: `fp-cw-6`, `fp-p-11`, `fph-cw-10`, `rx-cw-10`, `rx-p-12`, `rxh-cw-11`, `re-cw-9`, `re-p-12`, `reh-cw-10`, `srh-cw-10` (in two lessons), `a2r1-cw-2`, `a2r2-cw-1` (13) | cards that move to a group |
| `fp-wu-2` (1) | an area model |
| `srh-cw-3` (two lessons) | a curve: the picture is the question |
| `srh-cw-8` (two lessons), `a2r3-wu-3`, `a2r3-p-8` (4) | no example found that teaches it and leaves the question whole |

## Ran on the end tree `b85bfb7d2712`

- All eight rebuilt from the files with `git apply --index`: the same trees. Only `algebra2/` files change. Ledger 0 after each, from `8b8b101641a3`.
- `movingExamples*`, `switchLedger` and `ciPlan`: 77 of 77. Lint: no error, and nothing said of these files.
- The checker with all ten of the first lane's files: 0 faults in all eight.
- **Switch off: the built site is the base's, byte for byte,** 746 files. The build's own time and commit stamps were held the same for both.
- Every step drawn at a phone's width on the sealed rig (`946e22f43098`, "proved"): nothing wider than its frame.
- Every example compared with every question of its lesson over 90 made-up assignments, exit tickets and warm-ups too, by a matcher of my own that reads roots, fractions and powers; and every question that asks for words read by eye beside its example. For a few questions a few made-up students find no example safe for them, and see today's instead, as the player is meant to do.
- **Running:** the whole unit suite with `tests/tools`. **Held until the first lane's new 06, as the lanes lead asks:** the walk with movement at both sizes, my own and the first lane's new one. On the cut before (`609cf45c89a0`, seven lessons) the walk passed: 252 examples played to the end on a laptop and on a phone.
- **Not run:** Safari, Firefox, the other browser jobs, the emulator suites, the launch line's posted end. No Spanish-speaking teacher has read the Spanish.
- **Withdrawn:** the sums pushed at `b932816ef`, `026d7d8bd` and `695435d97`.
