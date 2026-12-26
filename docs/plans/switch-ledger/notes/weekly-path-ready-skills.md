# The weekly Path recommends only what it can start (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** "Do this next" and "Recommended for you" could name a skill that has too few practice questions. Pressing Start then answered that the skill "does not have enough published course practice", and lower down the same page called it "Coming soon".

**What changes, for a student on My Math Path:**

- That session's card says "Practice for this skill is being prepared. Your teacher can see when it is ready.", the words the page already uses lower down, and it has no Start button.
- "Do this next" moves to the first session that can be started. The screen after a session offers one of those too.
- If the card offers other skills to swap in, it still does.

**What does not:** which skills MathMaster picks for the week, how many sessions the week asks for, and how the week is graded.

Held by `tests/browser/teacherWorkflow/weeklyPathReadySkills.mjs` in the real app, on a laptop and a phone, and by `tests/platform/pathSessionEnd.test.mjs`.
