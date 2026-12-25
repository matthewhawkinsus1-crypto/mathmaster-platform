# Place 7, third part: three pull requests

**One step is by command.** In the second pull request, after `1-OWN-LESSON-QUESTIONS.patch` and in the same commit:

```
git rm teacher-import-jsons/algebra2-honors-module2/L1_Operations_on_Polynomials.json teacher-import-jsons/algebra2-honors-module2/L2_Dividing_Polynomials.json
```

Without it every tree from there on differs.

**Base:** main `ec2d0ec5700a` with [`place-7-second`](../place-7-second/README.md) in, small decimals and then empty answers:
tree `91fc4cd254debc9da7bd9863390335b967f411d3`. Each patch goes on the one above it, with `git apply --index`.

## First: `1-late-answers` (the owner's yes: Q527). Audit seven: TAKE

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `1-LATE-ANSWERS-ON-LISTS` | `e32cf74fb91556d7748f8d4395befc66385c4040b6430d552b5132b13b85011c` | `6d79e16a2858f9e3e4bf08f91bc5c58a9064e771` |
| `2-PRACTICE-WHILE-LATE-ANSWERS-WAIT` | `3f82ed27308cd3bf9dd240914dcac1d7f7983c5fffaf428baf56cc4b85305a0a` | `155c9526a419917d4ae2cd93bef1bca68a8daa7a` |

**A few bytes more than the yes named.** It named 249 on student Home and 246 on teacher Home. Measured again on this
base it is **255 and 259**. The earlier figures were taken before the last fix the audit asked for.

## Second: `2-own-lessons` (Q528). Audit six: TAKE

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `1-OWN-LESSON-QUESTIONS` | `d3f4f83aea3826e1f856d07b1378dd250e9b09b9207742f93101fde447dc308b` | `f6cb3f097c8c9ead0f8028e21714b60dc4d7df19` |
| `2-OWN-LESSON-EXAMPLES` | `4bc2d2db1da8f00f523fa5d3c6f324488f980ec18dd61459cd0cd15c05a4ccb1` | `a64176621abfdd9156e8bc929ee4ef76cb7bed1b` |

Two lessons' questions and examples are replaced with our own.

## Third: `3-blank-records` (Q529, switch off). Audit ten: TAKE

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `1-BLANK-ATTEMPTS-COUNT` | `659c7c9a2fa49fc25e03e490c600cc70310f688b33f7b0c9c286cd8dfe5c3a34` | `297bb10c8f6974750cd91a96cdb5971d98a58447` |
| `2-TEST-BLANK-IS-UNANSWERED` | `7842505fe682a3c083b5f206c2cf7a6529bae4e24bcfa419d8d553995d6c4fee` | `faf8a2128abc0d8837bfc09191541afd5efa8df8` |

Running the count on real data, and turning the switch on, are separate yeses.

## What changed from the audited cuts

Ledger records, and one test file: `worksheetPrintsNoAnswer.test.mjs` came to main after OWN-LESSON-QUESTIONS was cut and
counts lesson files. It now reads our own test lessons too. Its minimums are unchanged.

## Checks

| | First | Second | Third |
| --- | --- | --- | --- |
| Switch ledger over the set in one step | exit 0 | exit 0 | exit 0 |
| CI job `polish-screens` | 54 of 54 | 54 of 54, before the change to that one test file | 54 of 54 |
| Tests lost | none (1 reworded, 14 more) | none (18 reworded, 1 more) | none (7 more) |

On the end tree:

- `tests/tools`: 2,105 of 2,105. The 459 nearest platform files: 5,437 tests, with one failure, the test file above; it
  passes since the change.
- Emulator: callable 153, lesson import 6, count of empty attempts 2. All pass.
- Browser: the two lessons' own drivers, `studentHomeToday` and `feedbackTeaches` pass.
- No full platform suite was run.

| First load, bytes downloaded | Base | First | Second | Third |
| --- | --- | --- | --- | --- |
| Sign in | 137,243 | 137,243 | 137,237 | 137,238 |
| Student Home | 664,724 | 664,979 (+255) | 664,988 | 664,979 |
| Teacher Home | 781,198 | 781,457 (+259) | 781,478 | 781,466 |
