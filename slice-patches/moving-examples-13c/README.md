# Moving examples, lane 13c: Algebra 2 polynomials and radicals

**READY, all eight lessons, on track 13's 01 to 21.** The auditor: TAKE on all eight, nothing owed (`audit-t13c.md` on `claude/lane-audit-t01`, read at `a83d99803`; the patches have not moved since). **READY is for the files, not for students:** by the owner's answer ME1 the switch stays off until his own yes and a Spanish-speaking teacher's read.

**Base:** `225bf1b91d` with its trial 02 to 60 (`0dfd339e0660`), then 01 to 21 of `slice-patches/moving-examples/` as pushed at `75dd434000`: tree `fcb982075cc0`. `git apply --index`, in this order:

| Patch | sha256 | Tree after | Examples | Questions |
| --- | --- | --- | --- | --- |
| `01-ALGEBRA-2-1-FACTORING` | `573a86825c62` | `2fbd1bcf2f00` | 43 | 54 of 58 |
| `02-ALGEBRA-2-2-REMAINDER-AND-FACTOR` | `2b09c26b833f` | `271f80d18670` | 52 | 55 of 55 |
| `03-ALGEBRA-2-3-RADICAL-EXPRESSIONS` | `0f9a6921078c` | `c088731f0295` | 38 | 51 of 54 |
| `04-ALGEBRA-2-4-RATIONAL-EXPONENTS` | `b1f08c7594d6` | `cd0164c87fb1` | 41 | 47 of 50 |
| `05-ALGEBRA-2-5-RADICAL-EQUATIONS` | `9b83898c8a82` | `d46c61befaf7` | 42 | 73 of 79 |
| `06-ALGEBRA-2-HONORS-L1-NTH-ROOTS` | `84e879bb0f60` | `2f8d0f0a5c48` | 30 | 31 of 32 |
| `07-ALGEBRA-2-HONORS-L2-RADICAL-OPERATIONS` | `839f3a041e1b` | `ea84116ebe72` | 30 | 29 of 30 |
| `08-ALGEBRA-2-HONORS-L3-RATIONAL-EXPONENTS` | `6625aec3abde` | `3c3f89c41702` | 27 | 26 of 28 |

**In all:** 303 examples for 366 of the 386 questions. Some lessons use the same example, so there are 261 different problems to solve. Whole sums: `SHA256SUMS`.

- **Data only.** Each patch adds one plan file and its ledger record. No code, no test changed. Nothing a student can see: the switch, `MOVING_EXPLANATIONS`, is off.
- **For the auditor, before the working:** `node scripts/check-moving-examples.mjs algebra2/1-factoring --problems`. Then `--working`. The other names are the file names.

## Left out, 20

| Questions | Why |
| --- | --- |
| Sorting boards: `fp-cw-6`, `fp-p-11`, `fph-cw-10`, `rx-cw-10`, `rx-p-12`, `rxh-cw-11`, `re-cw-9`, `re-p-12`, `reh-cw-10`, `srh-cw-10` (in two lessons), `a2r1-cw-2`, `a2r2-cw-1` (13) | cards that move to a group |
| `fp-wu-2` (1) | an area model |
| `srh-cw-3` (two lessons) | a curve: the picture is the question |
| `srh-cw-8` (two lessons), `a2r3-wu-3`, `a2r3-p-8` (4) | no example found that teaches it and leaves the question whole |

## Ran on the end tree `3c3f89c41702`

- All eight rebuilt from the files with `git apply --index`: the same trees. Ledger 0 after each, from `fcb982075cc0`.
- The checker: 0 faults in all eight.
- **The check at 400 made-up students,** with track 13's 22 to 24 applied in scratch (`--times=400`): 0 faults in all eight. Of 400 askings, one question found no safe example once and one four times, inside the lanes lead's limit of 1 in 100; a student then sees today's example. Every other question: none.
- Every step drawn at a phone's width on the sealed rig ("proved"), with the real fonts: no line wider than the frame drawn round it by more than a pixel.
- **The ledger in one step,** from `fcb982075cc0` to the end tree with all files in one merge, and again in one single commit: `node scripts/switch-ledger.mjs --base <track 13's end>`, exit 0 both times. No records-only file is needed.
- **The whole suite:** `tests/platform` 26,207 tests, 26,205 pass, 0 fail, 2 skipped; `tests/tools` 2,174 of 2,174.
- Lint: no error, and nothing said of these files.
- **Switch off: the built site is the base's, byte for byte,** 746 files. The build's own time and commit stamps were held the same for both.
- **The walk with movement, laptop and phone:** the auditor played all 303 on the sealed rig, 606 of 606 watches passed. The first lane's walk, run here as a second look: all eight lessons passed, 606 of 606 again, with the real fonts loaded and nothing drawn from outside.
- **Not run:** Safari, Firefox, the other browser jobs, the emulator suites, the launch line's posted end. No Spanish-speaking teacher has read the Spanish.
- **Withdrawn:** the sums pushed at `b932816ef`, `026d7d8bd`, `695435d97`, `95961547a`, `b0348c118` and `c607feb09`.
