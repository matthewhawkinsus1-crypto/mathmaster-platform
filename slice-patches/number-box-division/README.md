# An unworked division as an answer (Q928)

One patch, a pull request of its own, **after Monday's list**. The owner has said yes to building it. It goes to an audit, then back to the owner for its merge.

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `UNWORKED-DIVISION.patch` | `261cd45ad920` (Monday's end tree with `19e`) | `278099bdacd66db41a52e4486946915aa6e422ab` | `eba46c2091ae8f30b1e2be1fc1ff82eb6ce7233fcbb7e919f4b398ee9805e9e8` |

It also applies with `kept-after-sign-out/` before it.

**What a student sees:** in a number box, a division that works out to a whole number, or that holds a decimal, is to be worked out first. The box says "Write the value, not the calculation. Work it out, then enter the number." and holds the button, so no try is spent. A secure test has no button for each question: there the box says the entry cannot be marked right as it stands.

**What stays:** a real fraction, an answer written like the key, and a box its author opts out with `"allowArithmetic": true`.

**My Math Path, Tests and Live Challenge** now say that sentence for every calculation, as a lesson does.

**"Write 43/100 as a decimal"** asks for a decimal (`"answerForm": "decimal"`, a new setting any question may use). Its question family moves to version 2, and reaches students when the question bank is next loaded.

**No stored work is regraded.**

## For the owner

1. Digital SAT number boxes follow the rule too, though the real test takes a fraction that is not reduced. Keep it so, or leave those boxes out?
2. Three other questions ask for a decimal and are not changed: 6.4E "ratio to decimal", 6.4E "percent to decimal" and 6.5C "equal part count". Give them the setting too?

## Checks, 2 January

- `tests/platform/numberBoxDivision.test.mjs`: 12 of 12, in all five graders and the teacher's simulation. Written first, and failing without the change.
- Switch ledger clean on `261cd45ad920`. Lint clean.
- First load (sign-in / student Home / teacher Home, compressed): 0 / +1 / +1 bytes.
- `tests/platform/kSweep_v5AssignmentBanks.test.mjs` and `numberBoxArithmetic.test.mjs` expected the old rule in places, and now expect this one.
- Running on this cut: every right answer of every question against the tree before it, the real-browser check of the boxes, and the whole platform suite.
