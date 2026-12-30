# Moving examples, Algebra 2 Honors: functions and systems (track 13, lane 13d)

**NOT APPLIED. Plan data only:** no code, no test, no switch of its own. Behind `MOVING_EXPLANATIONS`, off.

**Base:** `225bf1b91d` with its trial 02 to 60 (`git apply --index`, file-name order), then the first lane's `01-PLAN-FORM-AND-CHECKER.patch` (`10461c354bd9`): tree `6dfb800e415c`. Then, in this order, each one plain diff:

| Patch | sha256 | Tree before | Tree after | Examples | Questions |
| --- | --- | --- | --- | --- | --- |
| `01-INVERSES-OPERATIONS-RELATIONS.patch` | `a2110591cc16f1b3d29e4cfcf78cb140a8fe2b8f321a9bf1138762eb9da1bef7` | `6dfb800e415c` | `c78d6cf3c082` | 34 | 41 |
| `02-MATRICES-AND-TRANSFORMATIONS.patch` | `839554c7120c7efc7562f86ebf141abf9160bda79de19737232f5f9814960cd0` | `c78d6cf3c082` | `7a959d576915` | 35 | 42 |
| `03-ABSOLUTE-VALUE-AND-REVIEW.patch` | `03a80a2246e08016ff090c612f68c51812ac6d4b2d6805fcfd866619a4a0c9b3` | `7a959d576915` | `e7025b5cb008` | 59 | 49 |
| `04-THANKSGIVING-PACKET.patch` | `9461bc9c4c7a4a071b35b3887eab7f8f50e1e3f54c294d948d740489db15604e` | `e7025b5cb008` | `cad4d9b85174` | 71 | 68 |

**The auditor starts here** (problems only, no working):

```
for u in module1-l3 module1-l4 module1-l1-day1 module1-l1-day2; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 01
for u in module1-t2-l3 module1-l2-day1 module1-l2-day2; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 02
for u in module1-l1-bridge dol2; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 03
for u in thanksgiving; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 04
```

**Withdrawn:** 01 `69d72a7b6502`, `c8405d944890`, `671c6bf3efb9`; 02 `8be37385dd39`, `2b3e95feb405`; 03 `08bbccb1c407`; 04 `5167c788fa2c`.

What ran, and what is left out: `docs/handoffs/lanes/moving-examples-algebra-2-functions.md`. Which examples, and how, stays in messages.
