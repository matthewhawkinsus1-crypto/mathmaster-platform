# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 08:25 UTC on 2026-12-22, by the integrator `session_01CM3eFmViZa1oFVoRnsQaUK`. Lanes lead's board read at `9c9acaeac`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| Q208 | Integrator | Merge #924 when green? It stops a student leaving a secure Test in the new student view, and hides the navigation during a practice test in today's view (the fault live since 7 October; behaviour accepted at Q189). It adds 5 bytes to the student first load as written (9 fewer as downloaded). | Yes, 5 bytes included. | Blocks any release of main; today's practice tests stay leavable until it is live. |
| Q207 | Integrator | Merge #923 (moving explanations for equations and graphs, a step back, and interactive guided notes with blanks; five patches, every switch off, nobody sees a change) when green? | Yes. | The mastery patches and the platform wording patch land on top of it. |
| Q203 | Integrator, from the lanes lead | Merge #922 ("Assign to class" from the Library, with a class selected, today opens Assignments with no class or date boxes; with the fix the lesson opens with its dates, a box for each class, Save Dates and Cancel) when green? | Yes. | The first-hour teacher stack builds on it. |
| Q204 | Integrator, from the lanes lead | One box of the Algebra II Honors polynomials and radicals secure test ("Is x + 3 a factor of P(x)?") can never be marked right: a student who drew it lost about 2.2 points of 100. (1) Do you want to know which students drew it, by a read-only search you run yourself, so their mark can be looked at by hand? (2) Merge the data fix when audited and gated, so the next sitting is right? | Yes to both. No regrade by the product; any change to a mark is the teacher's, by the existing "set grade" form. | The next sitting of that test. |
| Q205 | Integrator, from the lanes lead | Recovery turn-in (Q196): (a) a Recovery that was held and then given a replacement question: at close, turn in the answers to the questions the student now has, replacement included; (b) Recoveries already open on release day close the old way; (c) the lane's wording table for the gradebook and Home (for example "Incorrect · 0%" in place of "67% credit" on a wrong question; "Closed. 3 of 19 answered, 100% correct on those. The 16 unanswered questions count as 0."). | Yes to (a) and (b); (c) when the pictures are in. | The Recovery build. |
| Q206 | Integrator, from the lanes lead | The goal evidence copy without names, in a class of 10 or more where every student is on the same line: use "Numbers are left out because they would describe every student."? And show the small-numbers sentence beside "Include students" while "No" is chosen, so a teacher is not surprised by a copy with no numbers? | Yes to both. | Not before 8 January. |

## Waiting on you, with no recommendation (yours alone)

| # | From | Question | What I can tell you | What waits on it |
| --- | --- | --- | --- | --- |
| Q66 | Integrator (the lane's T8) | Should the solver ever be a per-student accommodation, possibly on tests? | It needs a district and state policy answer first (what STAAR and a district's accommodation rules allow); nothing is designed for it. | Nothing now. |

## ACTION

| # | What it is | Recommendation |
| --- | --- | --- |

## ACTION questions: not asked yet, each will be asked by its number when it is ready

You accepted "wait" on each of these on 2026-12-19. That is not a yes to any of them.

| # | What it is | It is ready to ask when |
| --- | --- | --- |
| Q3 | The purge of the pre-launch test data. | The dry run's report is in front of you ("We can wait for the dry run"). |
| Q13 | #840, the rules promotion: merge, release, flag. | The day before its own release; re-merged with `main` first. |
| Q14 | Go-ahead G4 for R2. | Readiness lines 3, 12, 14 and 16 read READY on a real run. |
| Q15 | Turn on `LATE_PASS_FINISH`. | After the release that carries it; one switch at a time. |
| Q16 | Turn on `FOLD_LOOK_ALIKE_CHARACTERS`. | As Q15, on a different day. |

## Hands-on items you accepted, no deadline this week

Q18: the 2027-28 school-year dates when the district publishes them. Q19: the live-site look in a private window, the build-image cleanup policy, the 30-day retention choice. Q20: one packet to counsel before the first district agreement is signed.

## Answered on 2026-12-19 and 2026-12-20, for reference

Q12 (the second release: the owner is ready to deploy and asked for the terminal agent's prompt at about 19:50 UTC on 2026-12-20; his yes to the deploy itself is typed in that terminal at the plan's section 4); Q83 (#862 opened) and Q84 (#863 opened), both at about 19:46 UTC on 2026-12-20; Q82 (absolute value in Solver Race: label those focuses as Algebra II and leave them available; no new absolute-value equations in Algebra I levels; accepted at 19:39 UTC on 2026-12-20); Q56 (option A of Q41 held back; a profile first), Q57 (#850 opened), Q58 (#851 opened), Q59 (#852 opened), Q60 (#853 opened), all at 07:33 UTC on 2026-12-20; Q44 (a teacher may turn the solver on for questions that measure solving, for practice and classwork only, never tests: yes; it needs its own short design); Q47 (no borrowing from a neighbouring difficulty band for now); the order of work: release first, then merge; Q55 (#849 merged at 05:22 UTC on 2026-12-20), Q54 (#849 opened at 04:50 UTC on 2026-12-20), Q51 (complex-number answers simplified, as a box setting, held back on screen with no try lost: yes), Q52 ("as a fraction" as a box setting, held back on screen; `1` stays right for 100/100: yes), Q53 (the Path answer box gets the lesson boxes' stop for `f(x) =`: yes), Q50 (#848 merged at 04:06 UTC on 2026-12-20; issue #841 closed), Q45 (#848 opened at 02:21 UTC on 2026-12-20), Q42 (the seven rules for a free solver: yes), Q43 (do not build the free solver yet; Q44 first), Q46 (Live Challenge L1, L3 to L6 yes; L2 no points and no badge for now), Q48 (the goal-setting design: yes, built switched off, its first slice asked by number), Q40 (#847 merged at 01:06 UTC on 2026-12-20), Q41 (the Step Algebra slowdown: option A, the solver remembers what it parsed; to build, then shown to you before it is opened), Q29 (write the 25 grade 6 to 8 questions, after the checker fixes), Q30a to Q30f (the answer checker: all six recommendations), Q32 to Q39 (the solver design: all eight). Q23 to Q28 (the student view's six design questions, recommendations accepted), Q17 (yes: the roster create rule stays as it is; a tracing check later), Q22 (yes: 8.12(D) in the first batch of new questions), Q4 (the readiness list, sent), Q21 (yes: the plan covers the 2025 advanced courses as a second pass), Q1 (no grade 6 to 8 students use the platform; no live grade 6 or 7 questions), Q2, Q5 to Q11 (recommendations accepted). Two leads in force; build lanes start without you; new and existing server functions built without asking first (named at pull-request time); the two AIs are on separate usage; "Start the UI build"; merge #842 (done), #844 (done), #843 (when green).
