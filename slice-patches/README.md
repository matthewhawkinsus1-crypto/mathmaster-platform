# Mastered needs a harder question right: the two patches

The page: `docs/handoffs/lanes/mastered-needs-right.md`. Base of both: `main` `7410a50b033d7c2dadf547167e5f23cfffb4bc1f`. They are independent, share no file, and also apply cleanly to `main` `d542afea7`.

| Patch | sha256 | Tree on the base |
|---|---|---|
| `01-mastered-needs-harder-right.patch` | `20302508272907cd48bee83250c63b7000c89e3cdd50795720516a00202e08e6` | `4cc6568f7066c207c662e560ac84d5e7f0c4b523` |
| `02-count-mastered-without-harder-right.patch` | `e7a495bd6d03bd12525885a5d2c01b2ec929182567bc57979a8f960609bea89d` | `ff2ec5a99010d4ecc1a8a9e5e99a0b091e570ee0` |
| both, in order | | `2aaaa07644e3644c130f0621541fe7296689c6a8` |

To check: `git apply --index <patch>` on the base, then `git write-tree`.

## Results, on the tree with both

| Check | Result |
|---|---|
| `npm run -s test:platform` | exit 1: 22,103 pass, **1 fail** (`switchLedger.test.mjs`: the two switches had no row in the switch table). The rows are now in patch 1 and that file passes, 14 of 14. The full rerun on the final tree is in progress; its result will replace this line |
| Emulator, 15 mastery, Path, goal and grade suites, as shipped | exit 0: 85 pass, 0 fail |
| The same, both switches forced on | 84 pass, 1 fail. The failure is our own test of the shipped state: it expects 86 Mastered and, with the rule forced on, gets 86 Secure |
| Switch ledger, base `7410a50b033d` | exit 0: 17 hunks, all box b |
| Off is `main`, byte for byte | 4,000 answer sequences, 30,003 answers: the same digest as `main` |
| Rule broken on purpose | 18 of 18 breaks caught |
| Count tool broken on purpose | 14 of 14 breaks caught (one by a run that never ended) |
| Lint | exit 0, warnings only |
| Build and first load | both build; sign-in 133.6 KB, student 690.9 KB, teacher 801.9 KB, the same as the base. One chunk is 148 bytes larger before compression: two unused argument names |

**Not run:** `npm run test:rules` (no rule or collection changes), the whole `tests/integration` folder, the browser journeys, `npm run build:firebase`. **Not proved:** imports made at run time, in the grade trace.

The count tool has been run on made-up students only. No production project was read or written.
