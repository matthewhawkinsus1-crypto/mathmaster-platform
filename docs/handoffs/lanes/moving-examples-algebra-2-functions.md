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
| 01 | `86abeb32e726` | `3f35a2030bf2` | 34 | 41 | Right, no change asked. TAKE waits only for the suite's counts, now sent. |
| 02 | `59eae53c76a3` | `6597e21ae569` | 35 | 42 | Right, no change asked. TAKE waits only for the suite's counts, now sent. |
| 03 | `904c4d15d0d3` | `621b97292c6b` | 59 | 49 | Right, no change asked. TAKE waits only for the suite's counts, now sent. |
| 04 | `9461bc9c4c7a` | `b4795df276dd` | 71 | 68 | Right, no change asked. TAKE waits only for the suite's counts, now sent. |

199 examples, 200 questions. The start is the tree `6dfb800e415c`. Every cut before these is withdrawn.

- The checker: 0 faults in all ten files, on the first lane's 01 and on its 01 to 10 (tree `bbfc6333b9b3`). Ledger 0 after each cut.
- With the switch off the built site is the base's, byte for byte (746 files). First load 0 / 0 / 0.
- Played on the sealed rig (`946e22f43098`, "proved") with the first lane's 02: every step of every example, at 1366 by 768 and 360 by 740, and again for each one changed since.
- By script, then by reading: every problem against its working, every written answer against the answer checked, and no checked line uses a function whose rule is not written out.
- Every question tried with 90 made-up assignments as well as 30 made-up students, and each example's equations compared with every question of the same student.
- **The owner's answer ME1:** written examples wait for their audit, his own yes and a Spanish-speaking teacher's read. **No Spanish-speaking teacher has read the Spanish.**
- Whole suite on `b4795df276dd`: 26,153 tests, 26,151 passed, 0 failed, 2 skipped by themselves. `tests/tools`: 2,174 of 2,174. **Not run:** Safari, Firefox.

## For the first lane

- The checker did not compare a problem's numbers with its working. It has my script for that, and one that varies the assignment.
- A question can borrow the card of an earlier question on its skill. The player then shows only that card, and the checker refuses the plan that names it. Two questions wait for that.
- A half-open interval such as `$(-2, 4]$` is drawn wrongly on the board, and no check sees it. Written `\left(-2, 4\right]` it is right.
- Fractions in lines set one under the other touch each other. I give each its own step.
- A matrix written after `=` is broken onto two lines by the phone rule in 02. I write `A \colon`.
- A letter in front of a bracket, `x(x + 2)`, is read as a function, so a true line is refused. I write `x \cdot (x + 2)`.
- The browser walk calls an example "not watched" when its problem has an exponent or a fraction. I watched them with a local copy that does not.
