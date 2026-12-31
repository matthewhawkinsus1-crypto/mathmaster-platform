# Moving examples, Algebra 2 Honors: functions and systems (track 13, lane 13d)

**NOT APPLIED. Plan data only:** no code, no test, no switch of its own. Behind `MOVING_EXPLANATIONS`, off.

**Base:** `225bf1b91d` with its trial 02 to 60 (`git apply --index`, file-name order), then the first lane's `01-PLAN-FORM-AND-CHECKER.patch` (`10461c354bd9`): tree `6dfb800e415c`. Then, in this order, each one plain diff:

| Patch | sha256 | Tree before | Tree after | Examples | Questions |
| --- | --- | --- | --- | --- | --- |
| `01-INVERSES-OPERATIONS-RELATIONS.patch` | `86abeb32e726d89031fcc8a6459b6e1d0b6e44e9a714cd56bce70920a23d2328` | `6dfb800e415c` | `3f35a2030bf2` | 34 | 41 |
| `02-MATRICES-AND-TRANSFORMATIONS.patch` | `59eae53c76a37450aa5b61b10c712f7a1bb0861fd0ff434d842b26410ecc5b75` | `3f35a2030bf2` | `6597e21ae569` | 35 | 42 |
| `03-ABSOLUTE-VALUE-AND-REVIEW.patch` | `904c4d15d0d33dc8cf2ffdebcbf21916afb0ea90bc81464dbbbc80eeb040583c` | `6597e21ae569` | `621b97292c6b` | 59 | 49 |
| `04-THANKSGIVING-PACKET.patch` | `9461bc9c4c7a4a071b35b3887eab7f8f50e1e3f54c294d948d740489db15604e` | `621b97292c6b` | `b4795df276dd` | 71 | 68 |

**The auditor starts here** (problems only, no working):

```
for u in module1-l3 module1-l4 module1-l1-day1 module1-l1-day2; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 01
for u in module1-t2-l3 module1-l2-day1 module1-l2-day2; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 02
for u in module1-l1-bridge dol2; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 03
for u in thanksgiving; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 04
```

**Withdrawn:** 01 `69d72a7b6502`, `c8405d944890`, `671c6bf3efb9`, `a2110591cc16`; 02 `8be37385dd39`, `2b3e95feb405`, `839554c7120c`; 03 `08bbccb1c407`, `03a80a2246e0`; 04 `5167c788fa2c`.

What ran, and what is left out: `docs/handoffs/lanes/moving-examples-algebra-2-functions.md`. Which examples, and how, stays in messages.
