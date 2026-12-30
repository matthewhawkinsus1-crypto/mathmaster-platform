# Moving examples, Algebra 2 Honors: functions and systems (track 13, lane 13d)

**NOT APPLIED. Plan data only:** no code, no test, no switch of its own. Behind `MOVING_EXPLANATIONS`, off.

**Base:** `225bf1b91d` with its trial 02 to 60 (`git apply --index`, file-name order), then the first lane's `01-PLAN-FORM-AND-CHECKER.patch` (`10461c354bd9`): tree `6dfb800e415c`. Then, in this order, each one plain diff:

| Patch | sha256 | Tree before | Tree after | Examples | Questions |
| --- | --- | --- | --- | --- | --- |
| `01-INVERSES-OPERATIONS-RELATIONS.patch` | `c8405d9448908a49f6f9b5f6e8ef4dea33dd30099e95f61c403a6e0f6d4d34db` | `6dfb800e415c` | `10313384a790` | 34 | 41 |

**The auditor starts here** (problems only, no working):

```
for u in module1-l3 module1-l4 module1-l1-day1 module1-l1-day2; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done   # 01
```

**Withdrawn:** 01 `69d72a7b6502`.

What ran, and what is left out: `docs/handoffs/lanes/moving-examples-algebra-2-functions.md`. Which examples, and how, stays in messages.
