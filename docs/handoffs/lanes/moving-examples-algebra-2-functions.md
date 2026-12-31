# Lane 13d: moving examples, Algebra 2 Honors functions and systems

**Auditor:** the Algebra II hints auditor. Its verdicts are on `docs/handoffs/lanes/audit-t15b.md`, branch `claude/lane-audit-t15b`.

## The count: 249 questions

| | Questions |
| --- | --- |
| Have an example, with 05 | 190 |
| Wait for a drawing kind: a curve | 31 |
| Wait for a drawing kind: a number line | 11 |
| A matrix answer the program cannot read, so no example would show | 12 |
| Refused by the checker | 4 |
| Left out by choice | 1 |

## Patches (`slice-patches/moving-examples-algebra-2-functions/`, each NOT APPLIED)

| | sha256 | Tree after | Examples | Questions | Auditor |
| --- | --- | --- | --- | --- | --- |
| 01 | `86abeb32e726` | `3f35a2030bf2` | 34 | 41 | **TAKE, switch off** (`d279eb72e`) |
| 02 | `59eae53c76a3` | `6597e21ae569` | 35 | 42 | **TAKE, switch off** (`d279eb72e`) |
| 03 | `904c4d15d0d3` | `621b97292c6b` | 59 | 49 | **TAKE, switch off** (`d279eb72e`) |
| 04 | `9461bc9c4c7a` | `b4795df276dd` | 71 | 68 | **TAKE, switch off** (`d279eb72e`) |
| 05 | `4c07ef047022` | `c0077e796f91` | 193 in all | 190 in all | **TAKE, switch off** (`89818ec6b`) |
| 06 | `4d1e01ed88f1` | `e5cd2e05c288` | ledger records only | | **TAKE, for one landing only** |

Every cut before these is withdrawn. 01 to 04 start from the tree `6dfb800e415c`. **05 goes on top of the four and needs the first lane's 01 to 21** (`75dd434000`, tree `fcb982075cc0`). It makes the examples keep the checker's newer rules. **Do not place the four on the newer checker without it.**

**06 is only for one landing.** When 01 to 05 go in by one merge, their records must be those of whole new files: 06 makes them so. With it the ledger is 0 from the first lane's end tree and from `9c9f13f819e7`. When 05 lands in a merge of its own, leave 06 out.

**05, what ran:**

- The checker: 0 faults in all ten files, and with the first lane's 22 and `--times=400` too. Most askings with no safe example: 4 of 400 and 3 of 400, two questions of the DOL2 review; every other question 0. (The limit is 1 in 100.)
- Ledger 0. With the switch off the built site is the base's, byte for byte (746 files). First load 0 / 0 / 0.
- Whole suite on `c0077e796f91`: 26,209 tests, 26,207 passed, 0 failed, 2 skipped by themselves. `tests/tools`: 2,174 of 2,174.
- Played on the sealed rig at both sizes, with the mathematics' own fonts, on the first lane's 17 or later. **Not run:** Safari, Firefox.

**01 to 04, what ran, on their own tree:**

- The checker: 0 faults in all ten files, on the first lane's 01 and on its 01 to 10 (tree `bbfc6333b9b3`). Ledger 0 after each cut.
- With the switch off the built site is the base's, byte for byte (746 files). First load 0 / 0 / 0.
- Played on the sealed rig (`946e22f43098`, "proved") with the first lane's 02: every step of every example, at 1366 by 768 and 360 by 740, and again for each one changed since.
- By script, then by reading: every problem against its working, every written answer against the answer checked, and no checked line uses a function whose rule is not written out.
- Every question tried with 90 made-up assignments as well as 30 made-up students, and each example's equations compared with every question of the same student.
- **The owner's answer ME1:** written examples wait for their audit, his own yes and a Spanish-speaking teacher's read. **No Spanish-speaking teacher has read the Spanish.**
- Whole suite on `b4795df276dd`: 26,153 tests, 26,151 passed, 0 failed, 2 skipped by themselves. `tests/tools`: 2,174 of 2,174. **Not run:** Safari, Firefox.

## A written example that would open by itself where nothing does today

**21 questions**, counted with the app's own functions on `c0077e796f91`, 20 made-up assignments, the same each time. All are the second Classwork question of a skill. **With track 13's 26 (`bf560f9d01cc`, tree `773d6556d93e`): 0.** The 50 questions of mine that open an example today still open one.

01 to 06 go on top of it unchanged (tree `60d1164cddc8`). There: the checker 0 faults in all ten files, the ledger 0 from `9c9f13f819e7`, and 96 of 96 moving-example and ledger tests. The table is the count without 26.

| Lesson | Questions |
| --- | --- |
| Lesson 1 bridge | 1 |
| Lesson 1, day 2 | 1 |
| Lesson 2, day 2 | 1 |
| Lesson 3 | 1 |
| Lesson 4 | 1 |
| Thanksgiving packet | 16 |
| The other four | 0 |

## For the first lane

- The checker did not compare a problem's numbers with its working. It has my script for that, and one that varies the assignment.
- A question can borrow the card of an earlier question on its skill. Mended by the first lane; the two questions are in 05.
- A half-open interval such as `$(-2, 4]$` is drawn wrongly on the board, and no check sees it. Written `\left(-2, 4\right]` it is right.
- Fractions in lines set one under the other touch each other. I give each its own step.
- A matrix written after `=` is broken onto two lines by the phone rule in 02. I write `A \colon`.
- A letter in front of a bracket, `x(x + 2)`, is read as a function, so a true line is refused. I write `x \cdot (x + 2)`.
- The browser walk calls an example "not watched" when its problem has an exponent or a fraction. I watched them with a local copy that does not.
