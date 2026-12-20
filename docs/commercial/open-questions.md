# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 00:20 UTC on 2026-12-20. Builder board read at `4ff94e962`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| Q29 | Builder | The grades 6 to 8 review is finished and audited. Should the first batch of 25 new questions be written now? They go in the question bank files only; no tool, grader or screen changes. (4 more, for plotting points in grade 6, are left out because nothing grades them fairly yet.) | **Yes, after the answer-checker survey's fixes are decided,** so the new "write the equation" questions are written to what the checker will accept. They are written under the seven authoring rules on the grading-check page, and no grade 6 to 8 student sees them until a release. | The grade 6 to 8 build lane. |

## The answer checker (survey audited; `docs/plans/2026-12-19-answer-checker-survey.md` on `claude/lane-answer-checker-survey` at `24be2f67`)

980 questions run through the real checker with 22,853 student-style answers. No fix is built until you answer. One yes to "Q30" accepts all six; or answer a letter at a time.

| # | Question | Recommendation |
| --- | --- | --- |
| Q30a | A right answer ending in a full stop is marked wrong (one behaviour, 835 questions). | **The checker ignores one trailing full stop.** One small change; no right answer becomes wrong. |
| Q30b | Three absolute-value inequalities are refused with the sides swapped (`15 ≥ |5x+10|`). | **Fix in the checker,** as swapped sides are already accepted for other inequalities. |
| Q30c | Five questions refuse another letter when the question names none. | **Fix the questions:** name the letter in the wording. |
| Q30d | Eight expression or "write the function" questions accept an unfinished or wrong-form answer, or refuse a right one. | **Fix the questions:** a number or choice answer where a form is wanted; for the cubic, list the forms a teacher takes. |
| Q30e | 28 graph questions can mark a wrong answer right: 4 accept a line that is not the asked line; 24 accept a typed slope or intercept 0.25 off. 13 also accept a plotted point one fine grid step off. | **Fix the 4 lines and tighten typed numbers in the checker; leave the plotted points** (less than a pixel of hand movement on those graphs). |
| Q30f | 46 questions need a teacher's judgement (mostly rearranged equations and lines in another form). | **Read the ten-minute list on the survey page** and mark any you want changed. |

Both patches (checker; questions) are audited and shown to you before either is opened. Stored grades are never re-graded.

## ACTION

| # | What it is | Recommendation |
| --- | --- | --- |
| Q31 | **ACTION.** Open the ledger history filing as a pull request (578 entries of 36 merged pull requests filed into history; documents and one list of fingerprints; audit TAKE; rebuilt on `main` `870565b4e`, tree `98455f2349fd`). | **Yes.** No app code; it tidies the record and prevents a later conflict. |

## The solver: typed substitution, and the solver on any question (design audited; `docs/plans/2026-12-20-solver-typed-substitution-design.md` on `claude/lane-solver-substitution-design` at `77a16fa2`, with 24 pictures)

Everything is behind two switches that are off. Approving the design does not turn anything on.

| # | Question | Recommendation |
| --- | --- | --- |
| Q32 | Parentheses every time? (`2(3) + 5`, not `2·3 + 5`.) | **Yes.** A missing pair is a mistake only when it changes the meaning (`2−3` for x = −3); otherwise a reminder with no shake. Inside a function's own parentheses the student types `f(−2)`. |
| Q33 | Several x's: type each box, or type once and fill the rest? | **Type each** (your "more work"). |
| Q34 | The "Given" chip that shows the value to substitute. | **Shown by default; a question can turn it off** where finding the value is the skill (a table, a graph, a word problem). |
| Q35 | Where the scratch-pad solver may appear: grade 8 volume, surface area and Pythagorean questions (17 items); the same strands in grades 6 and 7 for students with the calculator accommodation only (18 each); never on "find the unknown" reverse questions; Algebra I none for now. | **Yes, leaving out 6.8C** ("write equations"). The list changes only with your yes. |
| Q36 | Confirm: the scratch-pad solver never appears on a DOL, quiz or test before release. | **Confirm.** |
| Q37 | Should a teacher see that a student opened the scratch-pad solver? | **Yes,** as a support use with no mathematics in it, in a later slice. |
| Q38 | Build the "no shake for a non-mistake" fix now, alone, ahead of the rest? It changes live behaviour: an empty box, an unreadable entry or an unfinished step no longer shakes; a wrong factorisation still does. | **Yes.** It is small and is what students feel today. |
| Q39 | The scratch-pad solver in My Math Path. | **Not now;** decide after a grading period of use in assignments. |


## ACTION questions: not asked yet, each will be asked by its number when it is ready

You accepted "wait" on each of these on 2026-12-19. That is not a yes to any of them.

| # | What it is | It is ready to ask when |
| --- | --- | --- |
| Q3 | The purge of the pre-launch test data. | The dry run's report is in front of you ("We can wait for the dry run"). |
| Q12 | Releasing what is merged (about 81 minutes). | `main`'s checks are green on the exact commit, issue #841 is settled, and the two release pages are refreshed. |
| Q13 | #840, the rules promotion: merge, release, flag. | The day before its own release; re-merged with `main` first. |
| Q14 | Go-ahead G4 for R2. | Readiness lines 3, 12, 14 and 16 read READY on a real run. |
| Q15 | Turn on `LATE_PASS_FINISH`. | After the release that carries it; one switch at a time. |
| Q16 | Turn on `FOLD_LOOK_ALIKE_CHARACTERS`. | As Q15, on a different day. |

## Hands-on items you accepted, no deadline this week

Q18: the 2027-28 school-year dates when the district publishes them. Q19: the live-site look in a private window, the build-image cleanup policy, the 30-day retention choice. Q20: one packet to counsel before the first district agreement is signed.

## Answered today (2026-12-19), for reference

Q23 to Q28 (the student view's six design questions, recommendations accepted), Q17 (yes: the roster create rule stays as it is; a tracing check later), Q22 (yes: 8.12(D) in the first batch of new questions), Q4 (the readiness list, sent), Q21 (yes: the plan covers the 2025 advanced courses as a second pass), Q1 (no grade 6 to 8 students use the platform; no live grade 6 or 7 questions), Q2, Q5 to Q11 (recommendations accepted). Two leads in force; build lanes start without you; new and existing server functions built without asking first (named at pull-request time); the two AIs are on separate usage; "Start the UI build"; merge #842 (done), #844 (done), #843 (when green).
