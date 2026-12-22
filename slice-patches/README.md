# Mastered needs a harder question right: the three patches

The page: `docs/handoffs/lanes/mastered-needs-right.md`. Everything is behind two switches, both off.

## Use these: `recut/`

The integrator ruled that the moving-explanations stack lands first, so all three are cut again on `main` `53cb8403c` with MOVING-EQUATIONS, MOVING-GRAPHS, MOVING-BACK and NOTES-CLOZE applied, in that order. The cut waits for `main` to move; if that stack changes, these are checked again. Apply all three, in order.

| Patch in `recut/` | What | sha256 | Tree | Tree if WRITING-STANDARD is in as well |
|---|---|---|---|---|
| (the base) | | | `224d96fcd2634bb481636096ff75abac6d8fb181` | `2ee0c2ef683974472c23076ec2a1ab85a7d3fa66` |
| `01-mastered-needs-harder-right` | The rule | `87143bb29f6cfdf88825716520d442de575b76babd40e10091d558d013f57f62` | `c6224c8b627b2849ad9b49f99a44bcbe9df23cef` | `1378dd4da459e57bbd101279d14aca52d03278f2` |
| `02-count-mastered-without-harder-right` | The read-only count | `0afc3b0597f4f1107aaad0ad1ad969de670aa2000e268aea9f950b7287132e59` | `05749b78127a8c6ece76ef19dbfabc523e7f1a9f` | `c9666be7b70b8e0ab82a6c81e3dd6513b2df2507` |
| `03-assignment-average-secure-at-most` | Q167, and its count | `ec9ea80b5cb16110b3dddc98baec8d399ee64def744d45169824c38b0c9ca28e` | `920ea2a653cbd69d2d0a9c6052c7a09731eb1148` | `b9cfb36af09d47364da1ef7292f47153f25bd01c` |

01 and 02 add and remove the same lines as the audited cut, except that the two switches' ledger entry now sits beside the stack's. The trees are `git write-tree` after `git apply --index`.

**Take 03 with 01.** 01 alone adds 23 to 34 bytes to the first load (two argument names). 03 takes them out again.

## Results on the re-cut tree, all three applied

| Check | Result |
|---|---|
| `npm run -s test:platform` | RUNNING; this line will be replaced |
| Emulator, 15 mastery, Path, goal and grade suites, as shipped | exit 0: 85 pass, 0 fail |
| The same, both switches forced on | 83 pass, 2 fail. Both are our own tests of the shipped state: one expects 86 Mastered, and the other seeds its records with the shipped scorer |
| Switch ledger, against the stack | exit 0: 32 hunks, all box b |
| Build, switches off | Every built file is byte for byte the stack's. First load unchanged |
| Build, switches on | Carries the rule (read in the built file) |
| Off is `main`, byte for byte | The scorer: 4,000 sequences, 30,003 answers. Every reader of the better of the two records: 600 made-up students |
| Broken on purpose | 43 of 43 caught: 18 in the rule, 25 in the assignment average and its count |
| Lint | exit 0, warnings only |

For 01 and 02 alone, on the old base: `npm run -s test:platform` exit 0, 22,104 tests, 22,102 pass, 2 skipped, 0 fail. The 14 faults planted in 02's first count were all caught as well.

**Not run:** `npm run test:rules` (no rule or collection changes), the whole `tests/integration` folder, the browser journeys, `npm run build:firebase`. **Not proved:** imports made at run time, in the grade trace. The count tool has been run on made-up students only. No production project was read or written.

## The audited cut, kept for reference

`01-` and `02-` beside this file, on `main` `7410a50b033d7c2dadf547167e5f23cfffb4bc1f`: sha256 `20302508272907cd48bee83250c63b7000c89e3cdd50795720516a00202e08e6` and `e7a495bd6d03bd12525885a5d2c01b2ec929182567bc57979a8f960609bea89d`; tree with both `2aaaa07644e3644c130f0621541fe7296689c6a8`.
