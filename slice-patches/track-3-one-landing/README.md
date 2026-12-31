# Track 3's fifth step as ONE landing: the switch ledger, both ways

Asked by the lanes lead, 31 December 2026. `node scripts/switch-ledger.mjs --base <parent>` on one commit holding the whole tree:

| One commit of | (a) on the commit of `d2941fbe7e47` | (b) on main `23f5bdcca`, the end in the same landing |
| --- | --- | --- |
| `48cb80b8d047`, the step without the tests-only file | **FAILS**: 8 hunks with no record, 11 records gone | passes |
| `aba2c5f81edc`, THE END | **FAILS**, the same | passes |
| `fbd4a48088fa`, with T2 | **FAILS**, the same | passes |
| the tests-only file alone, on the step before it | passes | not asked |
| T2 alone, on THE END | passes | not asked |

## The file for way (a) only

`RECORDS-ONLY-FOR-LANDING-ON-D2941FBE.patch`, sha256 `08f79dc49efa772828a2acb9869150b39a197791c322db6eeb20ab4a1463f77d`, put on after THE END, in the same commit. **It is for landing on the posted end `d2941fbe7e47`. With it, way (b) fails; do not use it there.**

| On | Tree after | Way (a) |
| --- | --- | --- |
| `aba2c5f81edc`, THE END | `33cb8bf4282a7f4248e7b04d1a0f75cfb1e14127` | passes |
| `48cb80b8d047` | `e91cf27c535d` | passes |
| THE END, then T2 (`4a960d7435a3`) | `a8ac3260428d` | passes |
| THE END, then the keypad patch (`b3fa0cc64b9b`) | `33333f8aeaeb` | passes |

**What it does:** twelve record files, nothing else. Where this step and the launch list changed the same lines, the end holds one joined record, counted from main. From `d2941fbe7e47` only this step's part of those lines is new. So each of eight places gets a record with this step's own words and box, taken from the joined one, and the twelve records of the launch list that the join had taken over or dropped are back as they stand on `d2941fbe7e47`. None of that base's records is lost or reworded.

Two boxes are Gate Rider's own, `b` (`submissionIngestion.mjs`, `toolSchemas.js`); the other six are `a`.

**Ran:** the ledger as in both tables; `switchLedger.test.mjs` and the other ledger test, green. No product line and no test changes, so nothing else was run.

**If the base moves to the line with main `666581f983f9`:** the rehearsed end `59d3ef35798a` as one commit passes from that main and FAILS from the rehearsed base `f9a45395a971`. A file for it is cut when a base is posted.

**Audit one, 31 December 2026, 08:46 UTC: TAKE,** for landing on `d2941fbe7e47` and nowhere else. If the base moves, this file does not go with it.
