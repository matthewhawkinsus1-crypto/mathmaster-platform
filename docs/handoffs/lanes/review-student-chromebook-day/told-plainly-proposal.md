# Proposal: tell only the student it happened to (finding 2)

Not cut. It needs a change in `src/app/student`, which a build lane holds, and it adds to the first load.

**Today.** An exit ticket or Warm-Up answer that reaches the server after the close is recorded as `recovered-after-close`
and not graded. The rule stays (Q155). The student's screen reads that record and then throws it away:
`DISPLAYED_CHECKPOINT_OUTCOMES` in `src/app/student/assignmentRuntimeHelpers.js:137` lists three results and this is not one
of them. So the student sees the closed notice and nothing about the answer.

BELL-OFFLINE-ANSWER-WORDS tells everyone "If you were offline when it closed, an answer you had not submitted **may** not
have been turned in." It must say "may", because that screen does not know.

**Proposed.** Add `recovered-after-close` to that list, and its sentences. Only the student whose answer arrived late would
read, in the small gray line under the question:

| Closed by | The student reads |
| --- | --- |
| The clock (exit ticket or Warm-Up) | "Time is up. Your answer reached MathMaster after the close, so it was not turned in. Tell your teacher if you finished it in time." |
| The teacher (exit ticket) | "Your answer reached MathMaster after your teacher closed the exit ticket, so it was not turned in. Tell your teacher if you finished it in time." |

**What it needs**

1. The list: one more entry.
2. `dolCloseCopy.js`: the two sentences in `RECEIPT_TEXT`. Without them the exit ticket would say "Checking whether your
   latest completed response was recorded." for ever.
3. `assignmentWorkspaceView.jsx`, about line 1636: the Warm-Up's text ends in a catch-all, "No completed response was
   available to submit", which would be false here. It needs its own case before the entry is added.
4. When the student sees it: the screen reads the results when the assignment opens, and a few times after an exit ticket
   closes (`dolReceiptRefresh.js`). A device that comes back later than that learns it on the next opening. A Warm-Up has no
   second reading at all.

**Cost.** Both files load with Home, so this adds to the first load: expect the same size as the first cut of the words
(+152 bytes compressed for a student). That makes it the owner's question.

**Not checked.** Whether the teacher's page shows the late answer. The server list it goes to was read; the page was not
opened. Do not promise "your teacher can still see it" until someone has.
