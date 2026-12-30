# Moving examples, lane 13c: Algebra 2 polynomials and radicals

**Not audited, not READY.** Seven lessons are cut again, with other numbers and words in many examples. The eighth is a draft: it waits for a small mend in the checker. **All eight will be cut once more on the first lane's next 05**, so these sums are for keeping, not for a verdict.

**Base:** `225bf1b91d` with its trial 02 to 60 (`0dfd339e0660`), then track 13's first lane's 01 to 05: tree `311f45cf8d69`. **Not on 01 alone:** the form reads `4x(x - 7)` only since 05. `git apply --index`, in this order:

| Patch | sha256 | Tree after | Examples | Questions |
| --- | --- | --- | --- | --- |
| `01-ALGEBRA-2-1-FACTORING` | `efb78c812611` | `67781a1665c8` | 43 | 54 of 58 |
| `02-ALGEBRA-2-2-REMAINDER-AND-FACTOR` | `0518c4bc8cee` | `3f4bbf7b2375` | 46 | 52 of 55 |
| `03-ALGEBRA-2-3-RADICAL-EXPRESSIONS` | `5a9dc6f6e35f` | `183370c03c21` | 37 | 51 of 54 |
| `04-ALGEBRA-2-4-RATIONAL-EXPONENTS` | `c87557704fd5` | `ddaf6c94f3b2` | 40 | 47 of 50 |
| `05-ALGEBRA-2-HONORS-L1-NTH-ROOTS` | `a9a323115669` | `1a2dbcfb368b` | 30 | 31 of 32 |
| `06-ALGEBRA-2-HONORS-L2-RADICAL-OPERATIONS` | `9bcda1c5f208` | `ac5aa4bb92af` | 30 | 29 of 30 |
| `07-ALGEBRA-2-HONORS-L3-RATIONAL-EXPONENTS` | `a8e388e61d4a` | `609cf45c89a0` | 26 | 26 of 28 |
| draft: `drafts/5-radical-equations.js.txt` | not cut | none | 40 | 73 of 79 |

**In all:** 292 examples for 363 of the 386 questions. Some lessons use the same example, so there are 250 different problems to solve. Whole sums: `SHA256SUMS`.

- **Data only.** Each patch adds one plan file and its ledger record. No code. Nothing a student can see: the switch, `MOVING_EXPLANATIONS`, is off.
- **For the auditor, before the working:** `node scripts/check-moving-examples.mjs algebra2/1-factoring --problems`. Then `--working`. The other names are the file names.

## Left out, 23

| Questions | Why |
| --- | --- |
| Sorting boards: `fp-cw-6`, `fp-p-11`, `fph-cw-10`, `rx-cw-10`, `rx-p-12`, `rxh-cw-11`, `re-cw-9`, `re-p-12`, `reh-cw-10`, `srh-cw-10` (in two lessons), `a2r1-cw-2`, `a2r2-cw-1` (13) | cards that move to a group |
| `fp-wu-2` (1) | an area model |
| `srh-cw-3` (two lessons) | a curve: the picture is the question |
| `rfh-cw-5`, `rfh-p-4`, `rfh-p-10` (3) | long division: waits for the first lane's next 05 |
| `srh-cw-8` (two lessons), `a2r3-wu-3`, `a2r3-p-8` (4) | no example found that teaches it and leaves the question whole |

## Ran on the end tree `609cf45c89a0`

- All seven rebuilt from the files with `git apply --index`: the same trees. Only `algebra2/` files change. Ledger 0 after each, from `311f45cf8d69`.
- `movingExamples*`: all pass. `switchLedger`, `ciPlan` and lint ran on the cut before (`5b9507d3534b`): 66 of 66, no error.
- The checker, 01's and 02's: 0 faults in all eight (the draft on a private copy of the mend).
- Every step drawn at a phone's width on the sealed rig (`946e22f43098`, "proved"): nothing wider than its frame.
- Every example compared with every question of its lesson over 90 made-up assignments, exit tickets and warm-ups too, by a matcher of my own that reads roots, fractions and powers; and every question that asks for words read by eye beside its example.
- **Not run on this cut yet:** the walk with movement at both sizes (starts again on the final cut), the whole unit suite with `tests/tools`, the switch-off build compared, Safari, Firefox. No Spanish-speaking teacher has read the Spanish.
- **Withdrawn:** the sums pushed at `b932816ef` and `026d7d8bd`.

## What the draft waits for

`lettersIn` in `movingExamplesCheck.mjs` takes the letters of `sqrt` for letters of the problem after a number, as in `6sqrt(x + 4)`, and walks each one. One step then takes up to half a minute. With that one line mended (on a private copy), all 40 examples pass in two seconds. Sent to the first lane.
