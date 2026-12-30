# 57 ASVAB questions and their tables: the boxes of ASVAB-TABLES-ARE-SERVED

Content only. Every hunk under `functions/seeds/` is box **(d), a fix**: these questions refer to a table, and the student did not get it.

**The rule.** The server passes a table on in one shape, `stimulus.table` with `headers` and `rows`. 78 ASVAB questions and every course question are written that way. These 57 kept `columns` and `rows` beside the kind, which the server leaves out. 54 are now in the one shape. In the other three (6.4A, 6.10B, 6.11) the table only repeated the four choices, so it is taken out.

**What changes for a student.** The table appears with the question. The words, numbers and marked answers are the same. In ten of the 54 the table's rows are in a new order: a table keeps the order it was written in, so with the right row always in one place the table would point at it. Across the twelve questions of that kind each row is now right three times. In five of the ten the choices name the row ("Row 3"), and they and the solution follow it. Each family version goes up by one, so an old copy can be told from a new one.

**What holds it.** `tests/platform/pathTableQuestionsServeTheirTable.test.mjs` takes every table question in every Path bank through storing, drawing, issuing and serving, and compares the served table with the written one. It also turns red for a new question whose table lists the choices with the right one in a fixed place.

## Release note

**What ships.** The bank file is inside the functions package; the website does not change.

- **ASVAB simulation** (the secure practice test a teacher sets): it draws from the file in the package, so the functions release is enough.
- **My Math Path**, and a Live Challenge drawn from the bank: they read the stored bank, so after the functions release a root administrator presses **Refresh ASVAB release**.
- **Assignments:** none. Only questions marked as authored for assignments are copied into one, and no ASVAB question is or has been.

A question already on a student's screen, or stored in a session, stays as it was issued. **Marks already given do not change by themselves;** whether to look at them again is the owner's decision.
