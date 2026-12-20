# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 08:30 UTC on 2026-12-20. Builder board read at `83448e61b`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| Q65 | Integrator (the solver as a support on solving questions, your Q44 yes; `claude/lane-solver-anywhere-design` at `3e845e963`, page `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions.md`; audited, its changes made) | **The design** (the lane's T1 to T7 and T9): a teacher turns it on per assignment, for Classwork and Independent Practice sections only, off by default; the student presses "Solve it step by step" and always writes the equation themselves; the result is shown, never copied; hints and worked examples are off inside it; wrong moves are still refused. **What it costs the student, said to them before their first move and to the teacher at the switch:** the question keeps its points, but counts three quarters toward mastering the skill, is not an independent success, and does not count toward unlocking Recovery. Opening it, looking and closing costs nothing; it counts from the first move. Never offered on questions that ask to correct a named error or that the solver's own moves would answer (6 questions pinned). The solver says it checks moves, not the equation. In Algebra I it can carry 16 of the solving questions today. Inequalities later. | **Yes to the design, and yes to building it switched off**, one audited slice at a time; the slice that records "solved with the solver" touches attempt records and comes to you before it is opened. | The build. |
| Q63 | Integrator (Solver Race, found while fixing variety; measured by the audit) | **Live Challenge already leaves the difficulty level a teacher chose, today, in some races.** When a level runs out of different equations, the race quietly takes rounds from a neighbouring level instead of repeating one. Share of rounds from outside the chosen level in a 10-round race: literal equations 60 to 90% at every level; absolute-value equations and inequalities at Challenge 90 to 95%; mixed Challenge 30%; every other type and level 0%. You answered "no borrowing" (Q47) for the new variety rule, and it does not borrow; this older behaviour is separate and is not changed. | **Leave it as it is for now, and fix the cause: give those thin levels more equations** (numeric literal equations, which you already accepted, and more structures at Challenge), as the next Solver Race slice. Stopping it today would bring back the exact repeats you complained about. | The next Solver Race slice. |
| Q64 | Integrator (Solver Race variety, my ruling, yours to overturn) | **Removing the giveaway `x/6 = 9/6` at Foundation.** The fix first wrote it as `x/6 = 3/2`, which adds a fraction step that Foundation did not have. I ruled: at Foundation the right side is a whole number (`x/6 = 3`), so there is no giveaway and no new step; at Advanced the fraction in lowest terms stays, where a real step is fair. | **Keep my ruling** unless you want Foundation students multiplying by fractions. | Nothing; it is being built this way. |

## Waiting on you, with no recommendation (yours alone)

| # | From | Question | What I can tell you | What waits on it |
| --- | --- | --- | --- | --- |
| Q66 | Integrator (the lane's T8) | Should the solver ever be a per-student accommodation, possibly on tests? | It needs a district and state policy answer first (what STAAR and a district's accommodation rules allow); nothing is designed for it. | Nothing now. |
| Q49 | Integrator (goal setting, set apart) | Three decisions left that are yours or your lawyer's: (a) is goal setting part of the core product or a paid extra; (b) may it be marketed as T-TESS evidence, and in what words; (c) must the district data agreement name student goals and reflections as data elements. (You accepted my lean on the other two on 2026-12-20: (d) a district never sees goal data by teacher, counts only; (e) the weekly Path does not lean toward a student's goal now, not before a pilot.) | (a) to (c) do not hold up building it switched off; (b) and (c) must be settled before a district uses it. | Turning it on for any district. |

## ACTION

| # | What it is | Recommendation |
| --- | --- | --- |
| Q62 | **ACTION.** Open a pull request for the first half of the Step Algebra speed-up: a worked example is prepared only when it is wanted (opened by the student, opening by itself, or once the question is closed), not on every arrival; and the test that measures this is repaired. No grading code. On an ordinary Step Algebra question the page's busy stretch falls from 200 to 275 ms to 95 to 157 ms; all 922 worked examples come out byte for byte the same. "Try a similar one" shows its content about 25 ms later inside the loading state it already shows. The question where the example opens by itself stays slow; that waits for the profile. Audited TAKE; rebuilt by me; whole suite 21,567 passed, 0 failed; first load within baseline; merges cleanly on `main` `e281c2f33`. | **Yes, open it** (its merge, like the others, after the release). |
| Q61 | **ACTION, four merges, each its own yes by number, each when its checks are green, none before the release (you chose to release first).** (a) #853, the test fixes; (b) #850, the solver no-shake slice; (c) #851, the deleted-student fixes; (d) #852, the answer-checker fixes. | **Yes to each when green, after the release; #853 first.** |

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

Q56 (option A of Q41 held back; a profile first), Q57 (#850 opened), Q58 (#851 opened), Q59 (#852 opened), Q60 (#853 opened), all at 07:33 UTC on 2026-12-20; Q44 (a teacher may turn the solver on for questions that measure solving, for practice and classwork only, never tests: yes; it needs its own short design); Q47 (no borrowing from a neighbouring difficulty band for now); the order of work: release first, then merge; Q55 (#849 merged at 05:22 UTC on 2026-12-20), Q54 (#849 opened at 04:50 UTC on 2026-12-20), Q51 (complex-number answers simplified, as a box setting, held back on screen with no try lost: yes), Q52 ("as a fraction" as a box setting, held back on screen; `1` stays right for 100/100: yes), Q53 (the Path answer box gets the lesson boxes' stop for `f(x) =`: yes), Q50 (#848 merged at 04:06 UTC on 2026-12-20; issue #841 closed), Q45 (#848 opened at 02:21 UTC on 2026-12-20), Q42 (the seven rules for a free solver: yes), Q43 (do not build the free solver yet; Q44 first), Q46 (Live Challenge L1, L3 to L6 yes; L2 no points and no badge for now), Q48 (the goal-setting design: yes, built switched off, its first slice asked by number), Q40 (#847 merged at 01:06 UTC on 2026-12-20), Q41 (the Step Algebra slowdown: option A, the solver remembers what it parsed; to build, then shown to you before it is opened), Q29 (write the 25 grade 6 to 8 questions, after the checker fixes), Q30a to Q30f (the answer checker: all six recommendations), Q32 to Q39 (the solver design: all eight). Q23 to Q28 (the student view's six design questions, recommendations accepted), Q17 (yes: the roster create rule stays as it is; a tracing check later), Q22 (yes: 8.12(D) in the first batch of new questions), Q4 (the readiness list, sent), Q21 (yes: the plan covers the 2025 advanced courses as a second pass), Q1 (no grade 6 to 8 students use the platform; no live grade 6 or 7 questions), Q2, Q5 to Q11 (recommendations accepted). Two leads in force; build lanes start without you; new and existing server functions built without asking first (named at pull-request time); the two AIs are on separate usage; "Start the UI build"; merge #842 (done), #844 (done), #843 (when green).
