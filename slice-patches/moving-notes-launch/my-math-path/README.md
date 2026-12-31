# Moving examples for My Math Path

**Status:** 37 examples and the card that offers them. **Off.** Not on any list yet. The design is [here](../../../docs/plans/2026-12-30-moving-examples-in-my-math-path-design.md). The owner's yes to the card: Q890, Q891.

| Patch | sha256 | Tree after it | What it is |
| --- | --- | --- | --- |
| `01-MOVING-EXAMPLES.patch` | `f005e70d7b064afed179eb61d127e9840ee1c3ae6181fef516aedef56465fd62` | `c57d868157b4` | 37 examples for ten standards: data, tests, a browser check. New files only |
| `02-CARD-UNDER-THE-HINT.patch` | `b2cad77effdecfd57e77698c464aef22d4038be78a23fc668b1bb6d7582ec517` | `af83bf4ae4a9` | the card, behind `PATH_MOVING_EXAMPLES`, off |

The first cut, `b4115241947f` (ten examples), is withdrawn.

**They go on after** the lanes lead's track 13 `01` and `05` (the form and the checker) and our patch 13. They were cut on the tree after patch 13 with track 13's 01 to 05 and lane 13b's three, their ledger records left out. They will be cut again on the real line once track 13 has a place.

**The audit of the first ten:** all ten answers right; three changes owed, all wording. All three are made, and four phrases of the Spanish.

**Audit of 31 December: both patches here, take, nothing owed. Its one condition, a clean whole run, is met.** 02 was take with changes twice before: the page must not show an example that is the student's own problem, and a test must hold that. The first two tries (`5167f3550a1a`, `6f7780f9e71d`, withdrawn) missed that problem in the bank's own wording. This 02 compares numbers: where every number of the example's problem is in the question, the example is not shown. The test asks it in the bank's own words. Over 341,964 questions the bank draws, no student loses the example. It cannot see a problem that is the same but written with other numbers, such as 15 squared for 225. The bank test above all keeps answers safe.

**This cut** takes the place of `3cf46d77a8b7` and `a35065cfb5c9`, now withdrawn. Two things changed:

1. **The card would have gone dark on track 13's new end.** Its patch 06 shows no written example where it cannot tell a question's answer. A My Math Path page is never sent the answer, so there the lookup found nothing for anyone. A test of ours would have gone red at the join. Now the lookup only makes sure an example is not the student's own problem. That an example gives no answer away is held by the test over the question bank, which has the answers.
2. **That test is stricter.** Every number a student is asked for is looked for in all an example draws and says, the 1 of "put 1 in for x" and powers aside. Five examples changed: new numbers in three, a shorter problem in two of the five, one reworded step.

**Fonts:** the screens told of below were first measured in a stand-in font, since the site's mathematics fonts had not loaded. All 436 were played again with the right fonts. Two were too wide on a phone, both opening pages of a polynomial example, and are mended.

**Ran on this cut:** the changed examples on a laptop and a phone, and the 62 card checks, all green. The example test with 30,000 draws of each family, green on this base and on track 13's newest end (01 to 12, tree `17d7849718ee`). Two breaks made on purpose each go red. 225 near tests. Ledger clean. Switched off, the built site differs from the base by one unused `null` in a file loaded later; first load within its baseline. **The whole run is clean:** 26,250 platform tests, 26,248 pass, 0 fail, 2 skipped; 2,174 tools tests, all pass. It ran on tree `297c1f8557c4`, with 02 as `5167f3550a1a`. Since then only the lookup, its test and its ledger record changed; that test and 225 near tests are green on this cut. The auditor counts this run.

**Checked, on the cuts before**
- Track 13's checker: no fault in the mathematics, the words or the Spanish's numbers. A second test works out most of the lines that checker leaves to a person.
- No example's answer shares a number with any student's: each family drawn 30,000 times. That look found two examples to change, and they were changed.
- Every screen of all 37, on a laptop and a small phone: 436 screens. Two faults only a person could see, fractions running into each other and a line that broke badly, were mended in four examples, and those four played again.
- The card on the real My Math Path screen, by mouse and keyboard, 62 checks: on, off, on a retention check, with no hint, when its file cannot be fetched, and with less motion.
- 11 breaks made on purpose each go red.
- First load: 0 bytes off; on, 109 on student Home and teacher Home.
- 1,782 near tests pass. The switch ledger is clean.

**Audit of the cut before, 31 December:** the card, take. The examples, take with changes: six steps drew the same line twice. They are mended in this cut (old sums `a84f5c07af5a` and `d8044f631b70`, withdrawn), and a new test refuses such a step. The audit also ran the real server functions on an emulator: a try after the hint is always counted as helped.

**One announcement:** the card says nothing by itself to a screen reader. It is a plain section with two buttons.

**Answer boxes only:** a question answered in a tool has no card yet. That needs H-TOOL in the line first.

**Whole run, platform tests:** 26,249 tests, 1 red, 2 skipped, on the cut before this one. The red one was right: a browser check took a screenshot in a way that drops touch on a phone. It is mended in 02 (`e87605b239cb` is withdrawn), and that test file is green on the new cut. Between the two cuts only that check, the six steps, one Spanish word and one test file changed.

**Whole run, tools tests:** 2,174 pass, 0 fail, on the same cut before this one.

**Audit of the cut before this one:** both, take, nothing owed. It read the six mended steps and looked at all seven changed screens. Its condition was a clean whole run. What ran is said above: the one red is mended and green on its own; the whole run was not repeated on the new cut.

**Before the switch goes on:** the bank test reads the seed file. A question changed live in the bank, and not in the seed, would not be seen. The auditor asks that the test can also read the live bank's report at each bank release.

**Not done:** A Spanish-speaking teacher has not read the Spanish, which is held back. Not tried by hand: a question with several boxes in a signed-in session, and a student with Translate.
