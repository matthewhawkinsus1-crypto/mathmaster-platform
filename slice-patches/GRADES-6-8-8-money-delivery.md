# GRADES-6-8-8-money: delivery note

60 questions for the 12 money standards that had none: five each for 6.14A, B, D, E, F, G, H, 7.13B, C, D and 8.12E, F. Written from the state standard alone (Q363). **Switched off:** each is marked inactive, which the server skips, and no bank holds one. Drafts and one test; no app or server code.

- **Base:** patch 7 as recut (`d31e239a7015`). Lands after it: the test uses patch 6's shared checks.
- **Head:** `b8db5aac15c4`; **tree:** `07f3dc0ae31a`. `git am` on the base gives the same tree.
- **sha256:** `9acba2b9af9be48dc117acbcb51d79e80edce06c4e6fe6b3d79e98cec6088ba5`.

## The questions

Each standard has five, stepping from recall to a harder problem. 44 of the 60 have a number to work out. The other 16 are choices.

| | How it works |
|---|---|
| Sorting (9 of the 12 standards) | One short statement at a time: "It has a credit limit. Which card is this?" 10 or 11 statements each. |
| Tables | Made-up banks, budgets, salaries and costs. Each says it is made up where a student could take it for real. |

**Before turning on:** a person checks the facts in `docs/handoffs/lanes/grades-6-8-money-facts.md`.

**What they do not do:** the state says "explain" and "create" in several of these. A choice covers that only in part. 7.13D uses a made-up city, not a real estimator.

## What ran

- **Answers:** 30 draws of each (60 for sorting), worked out separately from what the student sees and marked by the My Math Path grader, with wrong answers too.
- **Words:** short plain sentences, every sum true, and each explanation ends in its own keyed answer.
- **Planted faults:** 30, all caught.
- **On screen:** all 60 at 390 wide. That caught two faults the test had missed: "27 {,} 000" for 27,000, and tables too wide for a phone. Both are fixed and the test now holds them. Nine also at 1366, eight at 320 in dark mode with 150% text; there the wide tables scroll sideways. Not tried with a real screen reader.
- **Lint** and the **switch ledger:** pass. No built file changes, so no build was run.
- **Full platform suite:** queued after patches 6 and 7; added here when it ends.
