# Lane 13d: moving examples, Algebra 2 Honors functions and systems

**Auditor:** the Algebra II hints auditor. Its verdicts are on `docs/handoffs/lanes/audit-t15b.md`, branch `claude/lane-audit-t15b`.

## The count: 249 questions

| | Questions |
| --- | --- |
| Can have an example now | 200 |
| Wait for a drawing kind: a curve | 31 |
| Wait for a drawing kind: a number line | 11 |
| Refused by the checker | 4 |
| Left out by choice | 1 |
| Wait for the first lane: the checker and the player disagree about a card | 2 |

## Patches (`slice-patches/moving-examples-algebra-2-functions/`, each NOT APPLIED)

| | sha256 | Tree after | Examples | Questions | Auditor |
| --- | --- | --- | --- | --- | --- |
| 01 | `671c6bf3efb9` | `c31f56916af9` | 34 | 41 | One change asked, made and seen. **The whole suite is owed.** |
| 02 | `2b3e95feb405` | `7bf3531fcd0d` | 35 | 42 | TAKE WITH CHANGES: two examples, both mended. **To be seen again.** |
| 03 | `08bbccb1c407` | `b9b982c2f80d` | 58 | 49 | Sent |
| 04 | `5167c788fa2c` | `a83d807f2251` | 71 | 68 | Sent |

198 examples, 200 questions. The start is the tree `6dfb800e415c`.

- The checker: 0 faults in all ten files. Ledger 0 after each cut.
- Played on the sealed rig (`946e22f43098`, "proved") with the first lane's 02: every step of every example, at 1366 by 768 and 360 by 740, and again for each one changed since.
- By script, then by reading: every problem against its working, every written answer against the answer checked, and no checked line uses a function whose rule is not written out.
- Every question tried with 60 made-up assignments as well as 30 made-up students. One question has no safe example for 1 assignment in 60; today's example stays there.
- **The owner's answer ME1:** written examples wait for their audit, his own yes and a Spanish-speaking teacher's read. **No Spanish-speaking teacher has read the Spanish.**
- **Being run on the last tree:** the whole suite and `tests/tools`, the build with the switch off against the base, and first load.

## For the first lane

- The checker did not compare a problem's numbers with its working. It has my script for that, and one that varies the assignment.
- A question can borrow the card of an earlier question on its skill. The player then shows only that card, and the checker refuses the plan that names it. Two questions wait for that.
- A half-open interval such as `$(-2, 4]$` is drawn wrongly on the board, and no check sees it. Written `\left(-2, 4\right]` it is right.
- Fractions in lines set one under the other touch each other. I give each its own step.
- A matrix written after `=` is broken onto two lines by the phone rule in 02. I write `A \colon`.
- A letter in front of a bracket, `x(x + 2)`, is read as a function, so a true line is refused. I write `x \cdot (x + 2)`.
- The browser walk calls an example "not watched" when its problem has an exponent or a fraction. I watched them with a local copy that does not.
