# OWN-LESSON-EXAMPLES

The second half of [OWN-LESSON-QUESTIONS](OWN-LESSON-QUESTIONS.md): examples in comments, test texts and old notes are
replaced with our own. **Its merge needs the owner's own yes**, with the first.

| | |
| --- | --- |
| Base | OWN-LESSON-QUESTIONS, after both its steps, tree `4db7302ec45f` |
| Tree after it | `01f337f3fda0c915aad0682bbf3825d5ea5a6f8f` |
| sha256 | `15dbd5c054fe9782771768730d41c94463fd8c886ffecea19910c6170e6532c3` |
| Files | 47 |
| Applies on the firm base | yes, after OWN-LESSON-QUESTIONS |

## What it does

- Examples in comments of 15 `src/` and `functions/` files. No line that runs changed, but one kind:
- **Three messages a teacher can read** when an imported tool question is refused (`src/tools/toolSchemas.js`) give a new
  example. What is refused is the same.
- 54 texts in `simplifySweepCorpus.json`, each by one of the same shape, and strings in three other test files.
- Two questions of the two new lessons, with their keys.
- Old walkthroughs and findings are shortened. None is deleted.

## Checks

- Audit six: take, nothing owed.
- Full platform suite: 22,896 pass, 0 failed, 2 skipped. `tests/tools`: 2,035 of 2,035.
- Browser: the two lessons' own drivers, `divisionReplay`, `feedbackTeaches` and `afterLastMiss` pass.
- Lint: no new warning. The switch ledger is clean.
