# Lane 13d: moving examples, Algebra 2 Honors functions and systems

**Auditor:** the Algebra II hints auditor. Its verdicts are on `docs/handoffs/lanes/audit-t15b.md`, branch `claude/lane-audit-t15b`.

## The count: 249 questions

| | Questions |
| --- | --- |
| Can have an example now | 202 |
| Wait for a drawing kind: a curve | 31 |
| Wait for a drawing kind: a number line | 11 |
| Refused by the checker | 4 |
| Left out by choice | 1 |

## Patches (`slice-patches/moving-examples-algebra-2-functions/`, each NOT APPLIED)

**01**, `671c6bf3efb9`, tree `6dfb800e415c` to `c31f56916af9`: 34 examples, 41 questions. **The auditor's verdict on the cut before, `c8405d944890`: TAKE WITH CHANGES, one change:** one problem gave a number its own working did not. Mended, and sent again. (`69d72a7b6502`, the first cut, had wordings that pointed at what another question of the same lesson asks.)

- Since then every problem of all four batches is compared with its working, and every written answer with the answer checked, by a script and by reading what it found. Nothing else was wrong.

- The checker: 0 faults, with and without the first lane's 02. Ledger 0.
- Played on the sealed rig (`946e22f43098`, "proved") with the first lane's 02: every step of all 34, at 1366 by 768 and 360 by 740.
- **No Spanish-speaking teacher has read the Spanish.**
- **Still to run before READY:** the whole suite and `tests/tools`, a build with the switch off against the base, first load, and every test that names a changed file.

**02**, `8be37385dd39`, not changed, only the tree under it, tree `c31f56916af9` to `8398e1475a07`: 35 examples, 42 questions. **Sent to the auditor.** The checker: 0 faults. Ledger 0. On its own tree the plan checks pass 15 of 15 and `switchLedger` 14 of 14. Every step of all 35 played as above. The same is still to run, and the Spanish is as unread.

**Seen with all four batches in, before later changes to wording and numbers only:** with the switch off the built site is the base's, byte for byte (746 files), and first load is 0 / 0 / 0.

Batches 3 and 4 are written and being played.

## For the first lane

- The checker did not compare a problem's numbers with its working. It has my script for that, and one that varies the assignment.
- A half-open interval such as `$(-2, 4]$` is drawn wrongly on the board, and no check sees it. Written `\left(-2, 4\right]` it is right.
- Fractions in lines set one under the other touch each other. I give each its own step.
- A matrix written after `=` is broken onto two lines by the phone rule in 02. I write `A \colon`.
- A letter in front of a bracket, `x(x + 2)`, is read as a function, so a true line is refused. I write `x \cdot (x + 2)`.
- The browser walk calls an example "not watched" when its problem has an exponent or a fraction. I watched them with a local copy that does not.
