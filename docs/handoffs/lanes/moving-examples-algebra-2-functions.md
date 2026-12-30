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
| 01 | `a2110591cc16` | `c78d6cf3c082` | 34 | 41 | Right in its last cut; one example changed since. **To be seen again.** |
| 02 | `839554c7120c` | `7a959d576915` | 35 | 42 | Right in its last cut; one example changed since. **To be seen again.** |
| 03 | `03a80a2246e0` | `e7025b5cb008` | 59 | 49 | TAKE WITH CHANGES; the changes are made. **To be seen again.** |
| 04 | `9461bc9c4c7a` | `cad4d9b85174` | 71 | 68 | TAKE WITH CHANGES; the change is made. **To be seen again.** |

199 examples, 200 questions. The start is the tree `6dfb800e415c`. Every cut before these is withdrawn.

- The checker: 0 faults in all ten files, on the first lane's 01 and on its 01 to 10 (tree `bbfc6333b9b3`). Ledger 0 after each cut.
- With the switch off the built site is the base's, byte for byte (746 files). First load 0 / 0 / 0.
- Played on the sealed rig (`946e22f43098`, "proved") with the first lane's 02: every step of every example, at 1366 by 768 and 360 by 740, and again for each one changed since.
- By script, then by reading: every problem against its working, every written answer against the answer checked, and no checked line uses a function whose rule is not written out.
- Every question tried with 90 made-up assignments as well as 30 made-up students, and each example's equations compared with every question of the same student.
- **The owner's answer ME1:** written examples wait for their audit, his own yes and a Spanish-speaking teacher's read. **No Spanish-speaking teacher has read the Spanish.**
- **Being run on the last tree:** the whole suite and `tests/tools`.

## For the first lane

- The checker did not compare a problem's numbers with its working. It has my script for that, and one that varies the assignment.
- A question can borrow the card of an earlier question on its skill. The player then shows only that card, and the checker refuses the plan that names it. Two questions wait for that.
- A half-open interval such as `$(-2, 4]$` is drawn wrongly on the board, and no check sees it. Written `\left(-2, 4\right]` it is right.
- Fractions in lines set one under the other touch each other. I give each its own step.
- A matrix written after `=` is broken onto two lines by the phone rule in 02. I write `A \colon`.
- A letter in front of a bracket, `x(x + 2)`, is read as a function, so a true line is refused. I write `x \cdot (x + 2)`.
- The browser walk calls an example "not watched" when its problem has an exponent or a fraction. I watched them with a local copy that does not.
