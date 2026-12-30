# Moving examples, Algebra 2 Honors: functions and systems (track 13, lane 13d)

**NOT APPLIED. Plan data only:** no code, no test, no switch of its own. Behind `MOVING_EXPLANATIONS`, off.

**Base:** `225bf1b91d` with its trial 02 to 60 (`git apply --index`, file-name order), then the first lane's `01-PLAN-FORM-AND-CHECKER.patch` (`10461c354bd9`): tree `6dfb800e415c`. Then, in this order, each one plain diff:

| Patch | sha256 | Tree before | Tree after | Examples | Questions |
| --- | --- | --- | --- | --- | --- |
| `01-INVERSES-OPERATIONS-RELATIONS.patch` | `671c6bf3efb91a409f64914d4e604d7e0767711b3c7a596e79a0acc1f812d3cf` | `6dfb800e415c` | `c31f56916af9` | 34 | 41 |
| `02-MATRICES-AND-TRANSFORMATIONS.patch` | `8be37385dd39e59dad8aaf028e3e18f774e3975050995575948ba053bdbbba29` | `c31f56916af9` | `8398e1475a07` | 35 | 42 |

**The auditor starts here** (problems only, no working):

```
for u in module1-l3 module1-l4 module1-l1-day1 module1-l1-day2; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 01
for u in module1-t2-l3 module1-l2-day1 module1-l2-day2; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 02
```

**Withdrawn:** 01 `69d72a7b6502`, and 01 `c8405d944890` (one problem did not match its working; mended). 02 did not change; only the tree under it did.

What ran, and what is left out: `docs/handoffs/lanes/moving-examples-algebra-2-functions.md`. Which examples, and how, stays in messages.
