# Track 15, Algebra I hints: two patches, not applied

**OWNER-GATED.** Nothing here is on the line. A student sees no change until the owner says yes, and then only after a further step (below).

Base: `ad2e1ba374aa`, tree `e0e6a530627c`. Apply with `git apply --index`, in this order.

| File | What it changes | Tree after | Reaches a student when |
| --- | --- | --- | --- |
| `1-HINTS-ALGEBRA-1-PATH.patch` | 104 hints in 85 My Math Path families | `1cac5b68139c` | the question bank is published |
| `2-HINTS-ALGEBRA-1-LESSON-3.patch` | two hints on each of 3 questions, in the regular and Honors files of Module 2 Topic 2 Lesson 3 | `c57c2e39be4e` | a teacher imports the lesson again |

They touch no file in common, so either can go alone. No prompt, number, key, accepted answer or grader changes.

- `algebra1-before-and-after.txt`: each old hint, the new one, and why it changed.
- `algebra1-hints.mjs`: the new hints as data; it writes them into the drafts and both copies of the bank.
- `check-hints.mjs`: the count, the check and the auditor's sheet, for any course.

**If PR-10 to PR-12 go in first:** patch 1 was tried on top of them in an earlier cut. Only one switch-ledger record clashed, no family is changed by both, and the hint test passed. Whoever joins them runs `npm run release:path:build` again.
