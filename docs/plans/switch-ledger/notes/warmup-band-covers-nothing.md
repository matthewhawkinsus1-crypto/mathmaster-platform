# The yellow Warm-Up band no longer covers Previous, the question list and Next (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** while the Warm-Up is open, a yellow band stays at the top of the lesson. On a laptop, once the page scrolled, it lay over Previous, the question list, Next and the rest of that row.

**What changes:** in Classwork and the other sections the band is pinned above that row, a little shorter, so nothing is covered. On the Warm-Up itself the band is gone: the time left is already in that row, as it is on a phone.

**What does not:** the band on Home and every other screen, phones, when a Warm-Up opens and closes, and the warnings at two minutes and thirty seconds.

Held by `warmupBand` in `tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs`.
