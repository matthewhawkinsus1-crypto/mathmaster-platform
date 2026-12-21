# Q92: a marker for error-analysis questions

*For the owner. Design only: nothing here is built. Lane `claude/lane-solver-anywhere-design`, 2026-12-21.*

## In plain words

Some questions ask a student to **find, judge or correct someone else's work**: "Kai made one error. Find it", "Which step is wrong?", "Who is correct?", "Lee got x = 5 for 2x + 3 = 13. What should x be?". The solver must never be offered on these, because it would hand over the correct working the student is meant to find for themselves.

**Today nothing in a question says it is one.** The resolver refuses the built-in ones it knows by name (three items, four copies), plus any question with an equation in an answer label or with a table. A teacher-written or AI-built error-analysis question that has none of those features would still get the button. So would a built-in one copied into another section, because the name list is keyed to the original's place. "Lee got x = 5 …" passes today.

**The proposal:** a field on every question that says, in the author's words, what the student is asked to do with given work. The solver is refused on any question that says "error analysis". Until this exists, **the district switch for the solver stays off for every district.**

## The marker

- **The field:** `studentTask: "errorAnalysis"` on an Assignment V5 question; absent for an ordinary question. One word, set by the author, read by the resolver.
- **Why a new field and not `studentActions`:** `studentActions` already exists, but it is the list of verbs MathMaster composes a question's workflow from (`authoringContract.js`). A new verb there could change how the question is drawn, and the marker must change nothing but the solver.
- **Where it is set:**
  1. **The authoring contract and schema:** the field is defined, kept through import and Pre-Flight, and stored with the question like any other.
  2. **The built-in lessons:** the known items get it (today DOL5 Review q21, both copies). Each lesson's checks require it where the prompt or an answer label asks the student to find, judge or correct given work.
  3. **The lesson builder (teachers):** one plain question when writing an item: "Does the student judge or correct work that is shown to them?" Yes sets the marker.
  4. **AI-built questions:** the AI's instructions ask for the field. Pre-Flight shows a warning, never a block, when a question's wording looks like error analysis and it carries no marker, and the teacher decides.
- **An unmarked (legacy) question:** two choices for the owner.
  - **A. Unmarked means "not error analysis".** Today's behaviour. The gap stays for teacher-written items until they are marked.
  - **B. Recommended: unmarked means "not known".** When a teacher turns the solver on in Pre-Flight, the review lists every question where the button would appear, and the teacher confirms or unticks each one. The solver appears only on confirmed or explicitly unmarked-and-confirmed questions. Fail closed, and it costs the teacher one look per assignment.
- **The resolver** refuses `studentTask: "errorAnalysis"` first, before every other gate. The name list and the structural rules stay as a second net.
- **A section's title is read by nothing today.** A teacher can title a section "Find the error" (`sectionTitle`), and no rule reads it. It belongs with the marker: Pre-Flight's wording warning should read the section title as well as the question's own words. (The audit, 2026-12-21: QuestionEngine's own support texts, such as hints, scaffold, attemptFeedback, solutionReview and supportHints, need no rule; they are supports, and are already recorded as support.)

## Verified, and not

- **Verified in code:**
  - no V5 field marks error analysis today. Across the 1,729 built-in questions, `studentActions` values are workflow verbs (`multipleResponses`, `solveStepByStep`, `readGraph`, …), `interactionMode` is used only as `process`, and no question has `tags`;
  - the resolver's current refusals: the name list `SOLVER_SUPPORT_V5_REFUSED`, the label and table rules, and the tripwire test over the built-in lessons (slice 1b);
  - that the name key does not follow a copied question into another section;
  - that "Lee got x = 5 for 2x + 3 = 13. What should x be?" passes the resolver today (the audit's construction).
- **Not verified:**
  - how the lesson builder and the AI authoring path store an extra question field end to end (not traced);
  - the wording of the teacher-facing question;
  - the cost of the Pre-Flight confirmation list (option B) to teachers.

Each of these would be its own audited slice.
