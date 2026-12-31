# Moving examples for My Math Path

**Status:** 37 examples and the card that offers them. **Off.** Not on any list yet. The design is [here](../../../docs/plans/2026-12-30-moving-examples-in-my-math-path-design.md). The owner's yes to the card: Q890, Q891.

| Patch | sha256 | Tree after it | What it is |
| --- | --- | --- | --- |
| `01-MOVING-EXAMPLES.patch` | `3cf46d77a8b7330cb37042575e06bae33a1c9c44d2248e1fb9d5b0587cfabd7b` | `3235250c4d6c` | 37 examples for ten standards: data, tests, a browser check. New files only |
| `02-CARD-UNDER-THE-HINT.patch` | `a35065cfb5c90dbaeaa0f0e35458af47d5eb0b601c953bf3fbe9049f53c8c7a5` | `a38ca1120500` | the card, behind `PATH_MOVING_EXAMPLES`, off |

The first cut, `b4115241947f` (ten examples), is withdrawn.

**They go on after** the lanes lead's track 13 `01` and `05` (the form and the checker) and our patch 13. They were cut on the tree after patch 13 with track 13's 01 to 05 and lane 13b's three, their ledger records left out. They will be cut again on the real line once track 13 has a place.

**The audit of the first ten:** all ten answers right; three changes owed, all wording. All three are made, and four phrases of the Spanish.

**Checked**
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

**Audit of this cut:** both, take, nothing owed. It read the six mended steps and looked at all seven changed screens. Its condition was a clean whole run. What ran is said above: the one red is mended and green on its own; the whole run was not repeated on the new cut.

**Not done:** on the new cut, the whole run, the first-load bytes and the 62 card checks were not run again. A Spanish-speaking teacher has not read the Spanish, which is held back. Not tried by hand: a question with several boxes in a signed-in session, and a student with Translate.
