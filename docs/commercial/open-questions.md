# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 02:30 UTC on 2026-12-20. Builder board read at `4bd06cdeb`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| Q46 | Integrator (Live Challenge Step Algebra findings, `claude/lane-challenge-step-algebra-design` at `f26e45ffe`, audited: all four findings reproduced) | **First, a fact: none of the 17 to 19 December Live Challenge fixes has reached your classes yet; the next release carries them.** Then the lane's L1 to L6: (L1) a correct answer with arithmetic left (`x = (20-5)/3`), inequalities included, counts for full credit; (L2) no points for a shorter solve, at most a private "Shortest road" badge on the student's own screen; (L3) more variety: never the same structure twice in a row, no right side that gives the answer away, later numeric literal equations and a memory of the class's last race; one equation per round for the whole room stays; (L4) in Live Challenge only, the answer is sent the moment the variable is alone and right, with no graph, interval or candidate stage; (L5) the systems "cannot be determined" lines stay as on `main` (they meet off the graph, visibly converging), not changed to look nearly parallel; (L6) old-version systems rounds are not flagged in reports, nothing is rewritten. | **Yes to L1, L3, L4, L5, L6; L2: no points, and no badge for now.** The fixes for L1, L4 and the first part of L3 are being built already, because they are faults you reported; each is shown to you before it is opened. | The later parts of L3; whether L5 needs a change. |
| Q42 | Integrator (solver-on-any-question design, `claude/lane-solver-anywhere-design` at `2f4b7af15`, audited) | **The rules for a free solver, if one is built** (the design's S1, S2, S4 to S7, S11): in grade 8 only where the calculator is available to that student on that question; the result is shown beside the answer box and never copied in, the student types the answer; using it does not count against "worked independently", like the calculator; first version one equation only (no inequalities, absolute value or systems); a squared letter among other letters, or any cube, is refused before the student starts; no district switch at first, it is set per assignment; squared set-ups refused until the square-root fix is on `main`. | **Yes to all seven.** | Nothing is built on them until Q43. |
| Q43 | Integrator | **Whether to build the first version now.** What the design found: we do not have this today. Built safely, the first version reaches 17 grade 8 questions (and 32 grade 6 and 7 questions for students with a calculator accommodation) and **no Algebra I question**, because every Algebra I question that needs an equation solved is itself measuring solving. The one widening found ("Solve my equation" after the student's own equation is marked, design's S9 and S10) helps scored work on a single question unless new question parts are written. | **Do not build it yet.** No grade 6 to 8 student uses the platform today, so the first version would reach nobody. Answer Q44 first; the design is kept and loses nothing by waiting. (The lane's own view differs: build the four small slices switched off, since every answer to Q44 except "never" needs them. Both are reasonable.) | The four build slices; they also wait for the Step Algebra speed-up and the square-root fix. |

## Waiting on you, with no recommendation (yours alone)

| # | From | Question | What I can tell you | What waits on it |
| --- | --- | --- | --- | --- |
| Q47 | Integrator (the lane's L7) | When a teacher chooses one difficulty band and that band has only one structure of equation, may the race borrow about one round in three from the neighbouring band so students do not see the same structure every round? | It trades the difficulty the teacher chose against variety. Without borrowing, a single-structure band keeps repeating its structure (the numbers change). Not borrowing is what is being built. | Only this choice. |
| Q44 | Integrator | **What you meant the free solver for.** Your words: "allow the solving to a question that is not even asking the student to use the solver. The student could set it up themselves and then use the tools to solve." In Algebra I, the questions where a student would do that are the ones that measure solving. Should a teacher be able to turn the solver on for those, per assignment, as a support (the student still makes every move; the solver refuses a wrong one), never on tests? Or should it stay off wherever solving is what is measured? | This is a teaching decision, not a technical one. If yes, it needs its own short design (which assignments, what the teacher sees, what is recorded as "solved with the solver"). If no, the free solver is a grade 8 tool for now and Q43 stands. | Q43 and the whole direction of this feature. |

## ACTION

| # | What it is | Recommendation |
| --- | --- | --- |
| Q45 | **ACTION.** Open a pull request for the fix to issue #841 (the nightly grader finding that blocks a release): five lines in the typed-answer guard and its test. An answer ending in a stray backslash, such as `\frac72+\`, is now treated as unfinished whether or not there are spaces round it; before, the screen and the padded form disagreed. No answer accepted today is refused. Audited TAKE; rebuilt on `main` `0d9823305` (tree `57a81ea10e59`); whole suite 21,561 passed, 0 failed. Opening is not merging: the merge is asked separately when its checks are green. | **Yes, open it.** |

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

## Answered on 2026-12-19 and 2026-12-20, for reference

Q40 (#847 merged at 01:06 UTC on 2026-12-20), Q41 (the Step Algebra slowdown: option A, the solver remembers what it parsed; to build, then shown to you before it is opened), Q29 (write the 25 grade 6 to 8 questions, after the checker fixes), Q30a to Q30f (the answer checker: all six recommendations), Q32 to Q39 (the solver design: all eight). Q23 to Q28 (the student view's six design questions, recommendations accepted), Q17 (yes: the roster create rule stays as it is; a tracing check later), Q22 (yes: 8.12(D) in the first batch of new questions), Q4 (the readiness list, sent), Q21 (yes: the plan covers the 2025 advanced courses as a second pass), Q1 (no grade 6 to 8 students use the platform; no live grade 6 or 7 questions), Q2, Q5 to Q11 (recommendations accepted). Two leads in force; build lanes start without you; new and existing server functions built without asking first (named at pull-request time); the two AIs are on separate usage; "Start the UI build"; merge #842 (done), #844 (done), #843 (when green).
