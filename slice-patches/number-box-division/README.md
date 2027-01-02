# An unworked division as an answer (Q928)

One patch, a pull request of its own, **after Monday's list**. The owner has said yes to building it. It goes to an audit, then back to the owner for its merge.

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `UNWORKED-DIVISION.patch` | `261cd45ad920` (main since 2 January, `f53ee8e72f1d`) | `1c119c6473498d7dd6a3546e59ba54678c23a91f` | `cc8f2232d516d8a0605af4afabcef81a1fc0ffe7595e8d17a694005786a67ec0` |

This is the third cut. The second (`23bc5729f393`) was taken by audit seven; the third changes one test beside it, `misconceptionEvidence.test.mjs`, whose right slope was typed as an unworked division.

The second came after audit seven's hold on the first (`eba46c2091ae`): a question read back from where it is stored now still says how its key is written, and the teacher's Path preview says it too.

It also applies with `kept-after-sign-out/` before it.

**What a student sees:** in a number box, a division that works out to a whole number, or that holds a decimal, is to be worked out first. The box says "Write the value, not the calculation. Work it out, then enter the number." and holds the button, so no try is spent. A secure test has no button for each question: there the box says the entry cannot be marked right as it stands.

**What stays:** a real fraction, an answer written like the key, and a box its author opts out with `"allowArithmetic": true`.

**My Math Path, Tests and Live Challenge** now say that sentence for every calculation, as a lesson does.

**"Write 43/100 as a decimal"** asks for a decimal (`"answerForm": "decimal"`, a new setting any question may use). Its question family moves to version 2, and reaches students when the question bank is next loaded.

**No stored work is regraded.**

**A slope is a number box too:** a student who types rise over run, and whose slope is a whole number, is asked to work it out.

## For the owner

1. Digital SAT number boxes follow the rule too, though the real test takes a fraction that is not reduced. Keep it so, or leave those boxes out?
2. Three other questions ask for a decimal and are not changed: 6.4E "ratio to decimal", 6.4E "percent to decimal" and 6.5C "equal part count". Give them the setting too?

## Checks, 2 January

- `tests/platform/numberBoxDivision.test.mjs`: 14 of 14, in all five graders and the teacher's simulation. Written first, and failing without the change.
- Switch ledger clean on `261cd45ad920`. Lint clean.
- First load (sign-in / student Home / teacher Home, compressed): 0 / +1 / +1 bytes.
- `tests/platform/kSweep_v5AssignmentBanks.test.mjs` and `numberBoxArithmetic.test.mjs` expected the old rule in places, and now expect this one.
- Every question of every bank, stored and sent again: 53,178 number boxes, and none holds back its own key.
- On the first cut: no right answer became wrong in the sweep of every question, and the real-browser check of the boxes, on a Chromebook and a phone, was green. The mend changes no grader and no screen.
- The whole platform suite on the second cut: 1 failed, the test the third cut mends; every other green. With the mend that file is 14 of 14.
- Step Algebra's structure tools and the fraction template, in a real browser: green.
- Audit seven: TAKE, for this cut.

**When it goes out:** best while no test is open. A test answer typed before the release and graded after it follows the new rule.
