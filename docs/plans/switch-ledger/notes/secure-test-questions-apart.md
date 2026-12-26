# Secure Test questions stay out of practice and live games: a collection of their own

Box (d), a fix with no switch. The root administrator's import puts a question written for a secure Test in `secureTestQuestions`, which no client reads or writes; every other question goes to the bank as before. Withdrawing one withdraws it there too. A Test looks there first, then in the bank, then in the seed files. Until something is imported, every Test gives what it gives today. The questions already in the bank are not moved or removed. `tests/integration/myPathJourney/secureTestQuestions.test.mjs` drives the real callables; `tests/rules/sharedBankRules.test.mjs` holds the rules.

**A student's deletion.** The log entry `test_questions_removal_started` names the question bank, never a student. So it is on the "no student" side of `TARGET_IS_NO_STUDENT` (`functions/lib/studentKeptRecords.js`), and `studentAuditTargets.test.mjs` fails without it.
