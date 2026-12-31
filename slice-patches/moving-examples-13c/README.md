# Moving examples, lane 13c: Algebra 2 polynomials and radicals

**All eight lessons are cut. Not READY.** The audit of the examples: TAKE WITH CHANGES (`audit-t13c.md` on `claude/lane-audit-t01`). It has since read the second cut, `b0348c118`, and found it good but for three lines too wide for a phone. Those are mended here, and the ten examples that differ wait for its look. The owner's answer ME1: written examples wait for their audit, his own yes and a Spanish-speaking teacher's read.

**Base:** `225bf1b91d` with its trial 02 to 60 (`0dfd339e0660`), then 01 to 10 of `slice-patches/moving-examples/` as pushed at `dd9d9f109`: tree `bbfc6333b9b3`. **They need that 05 and 06:** the form reads `4x(x - 7)`, and a power is no longer taken for a number. `git apply --index`, in this order:

| Patch | sha256 | Tree after | Examples | Questions |
| --- | --- | --- | --- | --- |
| `01-ALGEBRA-2-1-FACTORING` | `9bbf2223d490` | `724655ad6878` | 43 | 54 of 58 |
| `02-ALGEBRA-2-2-REMAINDER-AND-FACTOR` | `e8b7f8af2cc7` | `0bc60694d88d` | 50 | 55 of 55 |
| `03-ALGEBRA-2-3-RADICAL-EXPRESSIONS` | `cdc9b7abd0c3` | `1eb8d98b67af` | 38 | 51 of 54 |
| `04-ALGEBRA-2-4-RATIONAL-EXPONENTS` | `5d5de02d069e` | `8be1d28f4d8a` | 40 | 47 of 50 |
| `05-ALGEBRA-2-5-RADICAL-EQUATIONS` | `2be868fc35ed` | `896d32b64e8b` | 40 | 73 of 79 |
| `06-ALGEBRA-2-HONORS-L1-NTH-ROOTS` | `4a9a31f7134a` | `f2d2ac24fcd5` | 30 | 31 of 32 |
| `07-ALGEBRA-2-HONORS-L2-RADICAL-OPERATIONS` | `bdffb76d8657` | `1bd342b46cb4` | 30 | 29 of 30 |
| `08-ALGEBRA-2-HONORS-L3-RATIONAL-EXPONENTS` | `bfdef8f6146d` | `b45fa1bb5696` | 26 | 26 of 28 |

**In all:** 297 examples for 366 of the 386 questions. Some lessons use the same example, so there are 255 different problems to solve. Whole sums: `SHA256SUMS`.

- **Data only.** Each patch adds one plan file and its ledger record. No code, no test changed. Nothing a student can see: the switch, `MOVING_EXPLANATIONS`, is off.
- **For the auditor, before the working:** `node scripts/check-moving-examples.mjs algebra2/1-factoring --problems`. Then `--working`. The other names are the file names.

**The first lane's 06 to 10 wait for their audit.** If its word moves them, these eight are stated again. 

## Left out, 20

| Questions | Why |
| --- | --- |
| Sorting boards: `fp-cw-6`, `fp-p-11`, `fph-cw-10`, `rx-cw-10`, `rx-p-12`, `rxh-cw-11`, `re-cw-9`, `re-p-12`, `reh-cw-10`, `srh-cw-10` (in two lessons), `a2r1-cw-2`, `a2r2-cw-1` (13) | cards that move to a group |
| `fp-wu-2` (1) | an area model |
| `srh-cw-3` (two lessons) | a curve: the picture is the question |
| `srh-cw-8` (two lessons), `a2r3-wu-3`, `a2r3-p-8` (4) | no example found that teaches it and leaves the question whole |

## Ran on the end tree `b45fa1bb5696`

- All eight rebuilt from the files with `git apply --index`: the same trees. Only `algebra2/` files change. Ledger 0 after each, from `bbfc6333b9b3`.
- Lint: no error, and nothing said of these files.
- The checker with all ten of the first lane's files: 0 faults in all eight.
- **Switch off: the built site is the base's, byte for byte,** 746 files. The build's own time and commit stamps were held the same for both.
- Every step drawn at a phone's width on the sealed rig (`946e22f43098`, "proved"): no line wider than the frame drawn round it by more than a pixel. The first measure looked at the outer picture alone; the audit found three lines out by 5 to 8 px, and they are shorter now.
- Every example compared with every question of its lesson over 400 made-up students, each with an assignment of their own, exit tickets and warm-ups too, by a matcher of my own that reads roots, fractions and powers; and every question that asks for words read by eye beside its example. For a few questions a few made-up students find no example safe for them, and see today's instead, as the player is meant to do.
- Every test file that names these files, their lessons or the ledger: 59 files, 826 of 826.
- **The whole suite,** on the cut before (`df063f8acc49`; ten examples differ since): `tests/platform` 26,168 tests, 26,165 pass, 2 skipped, 1 fail; `tests/tools` 2,174 of 2,174. The one fail was `districtWrappedTestCycle`, stopped by my own machine for want of memory; alone it passes, 6 of 6. It runs once more on the last base.
- **Held until the first lane's 06 is audited, as the lanes lead asks:** the walk with movement at both sizes, my own and the first lane's new one. On an earlier cut (`609cf45c89a0`, seven lessons) the walk passed: 252 examples played to the end on a laptop and on a phone.
- **Not run:** Safari, Firefox, the other browser jobs, the emulator suites, the launch line's posted end. No Spanish-speaking teacher has read the Spanish.
- **Withdrawn:** the sums pushed at `b932816ef`, `026d7d8bd`, `695435d97`, `95961547a` and `b0348c118`.
