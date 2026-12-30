# Moving examples, Algebra 2 Honors: functions and systems (track 13, lane 13d)

**NOT APPLIED. Plan data only:** no code, no test, no switch of its own. Behind `MOVING_EXPLANATIONS`, off.

**Base:** `225bf1b91d` with its trial 02 to 60 (`git apply --index`, file-name order), then the first lane's `01-PLAN-FORM-AND-CHECKER.patch` (`10461c354bd9`): tree `6dfb800e415c`. Then, in this order, each one plain diff:

| Patch | sha256 | Tree before | Tree after | Examples | Questions |
| --- | --- | --- | --- | --- | --- |
| `01-INVERSES-OPERATIONS-RELATIONS.patch` | `671c6bf3efb91a409f64914d4e604d7e0767711b3c7a596e79a0acc1f812d3cf` | `6dfb800e415c` | `c31f56916af9` | 34 | 41 |
| `02-MATRICES-AND-TRANSFORMATIONS.patch` | `2b3e95feb405ba62e843d557d41b088c9a473a148ba3e5359ddc2b105dd4abdb` | `c31f56916af9` | `7bf3531fcd0d` | 35 | 42 |
| `03-ABSOLUTE-VALUE-AND-REVIEW.patch` | `08bbccb1c4072b1231cf358cffb5094a76a8ed730fa7b995a3a12a8d28ff9613` | `7bf3531fcd0d` | `b9b982c2f80d` | 58 | 49 |
| `04-THANKSGIVING-PACKET.patch` | `5167c788fa2c8617690ea178f6df24354fc4ca567f0ede36fdabf2d61c97549d` | `b9b982c2f80d` | `a83d807f2251` | 71 | 68 |

**The auditor starts here** (problems only, no working):

```
for u in module1-l3 module1-l4 module1-l1-day1 module1-l1-day2; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 01
for u in module1-t2-l3 module1-l2-day1 module1-l2-day2; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 02
for u in module1-l1-bridge dol2; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 03
for u in thanksgiving; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 04
```

**Withdrawn:** 01 `69d72a7b6502`, and 01 `c8405d944890` (one problem did not match its working; mended); 02 `8be37385dd39` (two of its examples mended).

What ran, and what is left out: `docs/handoffs/lanes/moving-examples-algebra-2-functions.md`. Which examples, and how, stays in messages.
