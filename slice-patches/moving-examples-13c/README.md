# Moving examples, lane 13c: Algebra 2 polynomials and radicals

**Not audited, not READY.** Seven lessons are cut. The eighth is a draft: it waits for a small mend in the checker.

**Base:** `225bf1b91d` with its trial 02 to 60 (`0dfd339e0660`), then track 13's first lane's 01 to 05: tree `311f45cf8d69`. **Not on 01 alone:** the form reads `4x(x - 7)` only since 05. `git apply --index`, in this order:

| Patch | sha256 | Tree after | Examples | Questions |
| --- | --- | --- | --- | --- |
| `01-ALGEBRA-2-1-FACTORING` | `796eb2091ad4` | `fd4fcb22a168` | 43 | 54 of 58 |
| `02-ALGEBRA-2-2-REMAINDER-AND-FACTOR` | `1e8bda9d5d16` | `36f3aa7c29c7` | 41 | 52 of 55 |
| `03-ALGEBRA-2-3-RADICAL-EXPRESSIONS` | `c9032eb244e8` | `e6c4e190f597` | 36 | 51 of 54 |
| `04-ALGEBRA-2-4-RATIONAL-EXPONENTS` | `47fc9ab85d8a` | `3bff38f48166` | 40 | 47 of 50 |
| `05-ALGEBRA-2-HONORS-L1-NTH-ROOTS` | `298c42d7cb46` | `717d16a20898` | 30 | 31 of 32 |
| `06-ALGEBRA-2-HONORS-L2-RADICAL-OPERATIONS` | `f1523fa87624` | `e18c7c90ec79` | 30 | 29 of 30 |
| `07-ALGEBRA-2-HONORS-L3-RATIONAL-EXPONENTS` | `44a55dcc645b` | `0c2b1500b377` | 26 | 26 of 28 |
| draft: `drafts/5-radical-equations.js.txt` | not cut | none | 40 | 73 of 79 |

**In all:** 286 examples for 363 of the 386 questions. Some lessons use the same example, so there are 245 different problems to solve. Whole sums: `SHA256SUMS`.

- **Data only.** Each patch adds one plan file and its ledger record. No code. Nothing a student can see: the switch, `MOVING_EXPLANATIONS`, is off.
- **For the auditor, before the working:** `node scripts/check-moving-examples.mjs algebra2/1-factoring --problems`. Then `--working`. The other names are the file names.

## Left out, 23

| Questions | Why |
| --- | --- |
| Sorting boards: `fp-cw-6`, `fp-p-11`, `fph-cw-10`, `rx-cw-10`, `rx-p-12`, `rxh-cw-11`, `re-cw-9`, `re-p-12`, `reh-cw-10`, `srh-cw-10` (in two lessons), `a2r1-cw-2`, `a2r2-cw-1` (13) | cards that move to a group |
| `fp-wu-2` (1) | an area model |
| `srh-cw-3` (two lessons) | a curve: the picture is the question |
| `rfh-cw-5`, `rfh-p-4`, `rfh-p-10` (3) | a number the guard looks for stands in every example of this kind as a power. Asked of the first lane |
| `srh-cw-8` (two lessons), `a2r3-wu-3`, `a2r3-p-8` (4) | an honest example would name the student's own case |

## Ran on the end tree `0c2b1500b377`

- All seven rebuilt from the files with `git apply --index`: the same trees. Only `algebra2/` files change.
- The form's own test: 17 of 17. The player's, `switchLedger` and `ciPlan` together: 49 of 49. Lint 0. Ledger 0 after each patch, from tree `311f45cf8d69`.
- Every step drawn at a phone's width on the sealed rig (`946e22f43098`, "proved"): nothing wider than its frame. That was on the first 02 with my own copy of the bracket mend, not on this end tree.
- **Not run yet:** the walk with movement at both sizes (running), the whole unit suite with `tests/tools`, the switch-off build compared, Safari, Firefox. No Spanish-speaking teacher has read the Spanish.

## What the draft waits for

`lettersIn` in `movingExamplesCheck.mjs` takes the letters of `sqrt` for letters of the problem after a number, as in `6sqrt(x + 4)`, and walks each one. One step then takes up to half a minute. With that one line mended (on a private copy), all 40 examples pass in two seconds. Sent to the first lane.
