# Moving examples, Algebra 2 Honors: functions and systems (track 13, lane 13d)

**NOT APPLIED. Plan data only:** no code, no test, no switch of its own. Behind `MOVING_EXPLANATIONS`, off.

**Base:** `225bf1b91d` with its trial 02 to 60, then the first lane's `01-PLAN-FORM-AND-CHECKER.patch` (`10461c354bd9`): tree `6dfb800e415c`. Apply with `git apply --index`, in this order:

| Patch | sha256 | Tree before | Tree after | Examples | Questions |
| --- | --- | --- | --- | --- | --- |
| `01-INVERSES-OPERATIONS-RELATIONS.patch` | `69d72a7b6502562cd2866585ebdc21535c164c5d6d2654cf973d1c3a379f6888` | `6dfb800e415c` | `e1f71e9002cf` | 34 | 41 |

**The auditor starts here** (problems only, no working):

```
for u in module1-l3 module1-l4 module1-l1-day1 module1-l1-day2; do node scripts/check-moving-examples.mjs algebra2-honors/$u --problems; done
```

What ran, and what is left out: `docs/handoffs/lanes/moving-examples-algebra-2-functions.md`.
