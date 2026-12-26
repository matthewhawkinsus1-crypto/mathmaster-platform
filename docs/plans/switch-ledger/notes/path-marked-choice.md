# A wrong choice does not carry a tick (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** on My Math Path, the choice a student picks gets a ✓, meaning "you chose this one". When the answer was marked wrong the ✓ stayed, beside "Not yet. Try again.", and told the student they were right (polish walk, row 498). The grade was always correct.

**What changes, for a student on a My Math Path question with choices:** when the answer is checked and the choice is wrong, it shows a red ✗ and a red edge instead of the ✓. A right choice keeps its ✓. If the student then picks another choice, that one has a ✓ again until it is checked. A screen reader hears that the group is not valid. No new words.

**What does not:** what is right, the score, the tries, the feedback and the worked solution are the same. The right choice is still not pointed out among the cards: the worked solution under it gives the answer. Questions on assignments and tests are not touched.

Held by `tests/browser/teacherWorkflow/pathMarkedChoiceJourneys.mjs` and `tests/platform/pathChoiceGroup.test.mjs`.
