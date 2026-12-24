# GRADES-6-8-8-money: delivery note

60 questions for the 12 money standards that had none: five each for 6.14A, B, D, E, F, G, H, 7.13B, C, D and 8.12E, F. Written from the state standard alone (Q363). **Switched off:** each is marked inactive, which the server skips, and no bank holds one. Drafts and one test; no app or server code.

- **Base:** patch 7 as recut (`d31e239a7015`). Lands after it: the test uses patch 6's shared checks.
- **Head:** `f6f8a63b1567`; **tree:** `9b2522e9be0d`. `git am` on the base gives the same tree.
- **sha256:** `5acdfd42939fb0751e85e137de66625cfc0d075510ba452bd3d87b544742c591`.

## The questions

Each standard has five, stepping from recall to a harder problem. 45 of the 60 have a number to work out. The other 15 are choices.

| | How it works |
|---|---|
| Sorting (9 of the 12 standards) | One short statement at a time: "It has a credit limit. Which card is this?" 10 or 11 statements each. |
| Tables | Made-up banks, budgets, salaries and costs. Each says it is made up where a student could take it for real. |

**Before turning on:** a person checks the facts in `docs/handoffs/lanes/grades-6-8-money-facts.md`.

**What they do not do:** the state says "explain" and "create" in several of these. A choice covers that only in part. 7.13D uses a made-up city, not a real estimator.

## Recut after audit ten (24 December)

6.14A `feature-match` had an unfair key: for a student who often loses the card, it took the bank with the cheapest new card, though that bank could cost more in a year. It now gives a balance and a number of ATM visits, and asks which bank the student can use for the lowest fees, and what they are. The cheapest bank of all always asks for more money than the student has. The test also holds each sorting statement to being asked once.

## Recut after audit eight (24 December)

- **8.12E `good-and-bad`:** the debit card's statement was also true of a check. It now says the money leaves right away.
- **6.14A `fee-waived`:** the balance now gets that low "every month", which is what the answer charges for.
- **7.13D:** three questions divided by 2,080 hours a year by hand. They now use the hours in a month (120 or 160).
- Two sentences reworded (6.14H, 7.13B).
- **Left as it is:** amounts are written both 1400 and 27,000. The app's math text cannot draw a comma in a number.

## What ran

- **Answers:** 30 draws of each (60 for sorting), worked out separately from what the student sees and marked by the My Math Path grader, with wrong answers too.
- **Words:** short plain sentences, every sum true, and each explanation ends in its own keyed answer.
- **Planted faults:** 35, all caught.
- **On screen:** all 60 at 390 wide. That caught two faults the test had missed: "27 {,} 000" for 27,000, and tables too wide for a phone. Both are fixed and the test now holds them. Nine also at 1366, eight at 320 in dark mode with 150% text; there the wide tables scroll sideways. Not tried with a real screen reader.
- **Lint** and the **switch ledger:** pass. No built file changes, so no build was run.
- **Full platform suite:** queued after patches 6 and 7; added here when it ends.
