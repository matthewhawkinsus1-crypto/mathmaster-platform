# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 23:35 UTC on 2026-12-21, by the integrator `session_01CM3eFmViZa1oFVoRnsQaUK`. Lanes lead's board read at `9c9acaeac`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |

## Waiting on you, with no recommendation (yours alone)

| # | From | Question | What I can tell you | What waits on it |
| --- | --- | --- | --- | --- |
| Q66 | Integrator (the lane's T8) | Should the solver ever be a per-student accommodation, possibly on tests? | It needs a district and state policy answer first (what STAAR and a district's accommodation rules allow); nothing is designed for it. | Nothing now. |
| Q49 | Integrator (goal setting, set apart) | Three decisions left that are yours or your lawyer's: (a) is goal setting part of the core product or a paid extra; (b) may it be marketed as T-TESS evidence, and in what words; (c) must the district data agreement name student goals and reflections as data elements. (You accepted my lean on the other two on 2026-12-20: (d) a district never sees goal data by teacher, counts only; (e) the weekly Path does not lean toward a student's goal now, not before a pilot.) | (a) to (c) do not hold up building it switched off; (b) and (c) must be settled before a district uses it. | Turning it on for any district. |

## ACTION

| # | What it is | Recommendation |
| --- | --- | --- |
| Q114 | **ACTION, a merge: #876**, R5-PRE3 (the permanent-delete batch refuses a run started for no district before anything is read or written, once `claimRequired` is on; it does nothing while that switch is off). Opened on your yes to Q112. Clean; 21 checks passed, 12 skipped (browser certifications that do not apply), none failed. | Yes. |
| Q115 | **ACTION, open a pull request: SOLVER-RACE-AV-LABEL** (Q82, which you accepted), the second Solver Race fix, now that #875 is on `main`: one new shared file `functions/shared/solverRaceCourse.mjs` and small changes to four teacher Live Challenge screens, with its tests. Audited TAKE; rebuilt by the integrator on `main` `d65260fb4b86` as tree `bef20c070cee`; the integrator's run of the same code on the previous `main`: ledger 0, lint 0, platform 21,966 passed, 0 failed, 2 skipped. Merging would be asked separately. | Yes. |
| Q116 | **ACTION, a merge: #877**, the Graph the Line launch test's diagnostics, tests only. Opened on your yes to Q113. Both pages of checks: 14 passed, 14 skipped (path-filtered), none failed; the emulator job that holds that suite ran and passed. | Yes. |
| Q117 | **ACTION, close #840 and open its replacement as a DRAFT:** the rules promotion's final cut on `main` `09b0271d9281` (the rostering draft rules, the promotion of the district rules, and their tests; 53 files). Fourth audit TAKE, nothing owed. Rebuilt by the integrator as tree `c7052b6bb22a`: ledger 0, lint 0, rules 426 of 426 (and 258 of 258), platform 21,957 passed, 0 failed, 2 skipped. A draft, held like #869 to #873; no rules deploy; merging and releasing it are separate questions, in the January order. | Yes. |
| Q118 | **ACTION, open a pull request: FORM-AND-PATH-SHAPE-GUARD**, the answer-checker lane's cut (your Q53 and the answer-form rules you approved on 2026-12-20): Path's typed box gets the same equals-sign guard the lesson boxes have (an answer typed as `y=…` or `f(x)=…` in an expression or number box is held back with the lesson box's sentence before a try is spent); no grading changes. 80 files; no new callable, no rules; nothing added to the first load. It rebuilds the Path course release (the same 9 documents changed, none added or removed), so after the next release the "publish" step names that release's id, not `course-path-v2-9b384eb9b572eec5`. Audited TAKE; rebuilt by the integrator on `main` `d65260fb4b86` as tree `8e004017cbdd`: ledger 0, lint 0, platform 21,992 passed, 0 failed, 2 skipped. Merging would be asked separately. | Yes. |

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
