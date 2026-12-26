# Home and the class page speak to a teacher (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** the foot of Home, the page every teacher opens first, read "Live classroom ready. Home is using the lightweight live roster so it does not keep every student's historical grade record in memory…". The class page had a box like it. Both explain how the program loads, not what a teacher can do.

**What changes, on today's teacher view:**
- Home: "Needs your attention. No alerts right now. Students who are falling behind are not checked on Home: open Students to see them." When there are alerts, that last sentence stands above them. The new teacher view already uses the same words.
- The class page: "Class right now. This page shows who is here now. For grades, gaps and past work, open the full Gradebook."

**What does not:** what each page loads, checks or lists.

Held by `tests/platform/teacherMemoryFootprint.test.mjs` and `tests/browser/teacherWorkflow/plainHomeWordsJourneys.mjs`.
