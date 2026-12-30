# Lane 13d: moving examples, Algebra 2 Honors functions and systems

## Counted, 30 December: 249 questions

| | Questions |
| --- | --- |
| Can be written now (lines, moves, checks, points and straight lines) | 206, less those the checker refuses |
| Wait for a curve (V, parabola, root, 1/x, exponential, log) | 31 |
| Wait for a number line | 11 |
| Left out by choice: any example would answer it | 1 (`L3`, warm-up 2) |

**Wait for a curve:** L1 day 1, classwork 4 and 5, practice 3 and 4. L1 day 2, warm-up 1, classwork 1 to 3, practice 1 and 2. L2 day 1, warm-up 1 and 2, classwork 1 to 7, practice 3 to 5. L2 day 2, classwork 2 and 4, practice 1 and 2. DOL2 review, classwork 1, practice 1. Thanksgiving, `tgp-u1-6`, `tgp-u2-1`, `tgp-u2-2`.

**Wait for a number line:** L1 day 1, warm-up 1 to 3, classwork 1 and 2, practice 1 and 2. L1 day 2, warm-up 2. Thanksgiving, `tgp-u1-1` to `tgp-u1-3`.

**Refused by the checker, left out:** L4, classwork 3 and practice 2 (the area model). One of their answers is the number 2, and any product like theirs writes an exponent 2, which the guard reads as that answer.

## Patches (`slice-patches/moving-examples-algebra-2-functions/`)

**01**, `69d72a7b6502`, tree `6dfb800e415c` to `e1f71e9002cf`: L3, L4, L1 days 1 and 2. 34 examples, 41 questions.

- On its own tree: the plan checks 12 of 12, `switchLedger` 14 of 14, ledger 0. With the first lane's 02 beside it, the checker there: 0 faults.
- Played on the sealed rig (`946e22f43098`, proved) with the first lane's 02: every step of all 34, at 1366 by 768 and 360 by 740. I looked at pictures of 12 of them. That found half-open intervals drawn wrongly, which no check sees; mended.
- **Not run:** the whole unit suite, a build, first load, Safari, Firefox. No Spanish-speaking teacher has read the Spanish.
- **Audit:** waiting for the auditor's id.

## For the first lane

- `$(-2, 4]$` and `$[-3, 9)$` are drawn wrongly on the board. Written `\left(-2, 4\right]` they are right. The browser walk passes either way.
- A matrix equation written with `=` is broken onto two lines by the phone rule in 02. I write `A \colon`.
- The browser walk calls an example "not watched" when its problem has an exponent or a fraction. I watched them with a local copy.
