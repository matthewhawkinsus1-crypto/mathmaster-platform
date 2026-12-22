# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 08:25 UTC on 2026-12-22, by the integrator `session_01CM3eFmViZa1oFVoRnsQaUK`. Lanes lead's board read at `9c9acaeac`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| Q219 | Integrator, from the STAAR and T-TESS wording lane | The state says the last STAAR is spring 2027 (grades 3 to 8) and December 2027 (end of course). A words-only patch changes what teachers read in six places, for example "Estimates are not official STAAR scores." becomes "Estimates are not official state test scores." No grade, calculator rule, lesson name or saved record changes. Table: `slice-patches/STAAR-WORDS-before-after.md` on `claude/lane-staar-ttess-wording`. May it be audited and opened as a pull request? The merge is asked by number. | Yes. | What a visiting coordinator reads about the state test. |
| Q215 | Integrator, from the lanes lead | The warning a student reads at 2 minutes and at 30 seconds on a secure Test says "When time ends, your test is turned in with the answers you have entered." An answer entered but not saved is not turned in. Change it to "When time ends, your test is turned in with the answers it has saved."? Every student sees it; one line. | Yes. | Secure Tests. |
| Q216 | Integrator, from the lanes lead | The goal evidence page prints "I may use this page as my own evidence, for example for T-TESS. It is not a rating." The state is replacing T-TESS. The lane suggests dropping the example. | Print "I may use this page as my own evidence for my appraisal. It is not a rating." It keeps the purpose you named and outlives the rubric's name. It goes in at the January restack. | Goal setting, the core feature. |
| Q217 | Integrator, from the lanes lead | A closed Warm-Up tells the student "Your teacher closed the Warm-Up for this class. Your saved work is available for review, but no new submission is allowed." Change the first sentence to "The Warm-Up is closed for this class."? The rest stays. Audited patch; the lane owes a before and after picture. | Yes, opened as a pull request once the picture is in; the merge is asked by number. | Warm-Up. |
| Q218 | Integrator, from the lanes lead | The solver as a support ("Solve it step by step"): seven parts are built, audited and off. (a) May the student's button be finished for your preview only, with the district switch still off for every district? (b) Is 16 the right set of questions: 11 that print the equation, 5 story questions, the locker-plans and delivery-driver questions still refused? Page: `docs/plans/2026-12-22-solver-support-owner-page.md` on `claude/lane-solver-anywhere-design`. | (a) Yes, preview only. (b) Yes, 16, with both refusals kept. | The solver, a support no teacher or student can see yet. |
| Q214 | Integrator, from the blank-submit lane | Two visible fixes, with audit ten now: (1) five tools stop praising a part that is empty, wrong or not asked (no mark or try changes); (2) Submit stays closed until something is entered, and the server refuses an empty response with no try, grade or evidence spent. Together with two patches nobody sees as shipped, they add 1,444 downloaded bytes to the student first load. May they be opened as pull requests when audited, with that growth? Each merge is asked by number. | Yes. | Every tool question a visitor tries. |
| Q213 | Integrator, from the teacher view lane | The new teacher view stack (24 patches, audit nine: take once its full suite passes; the lane's own: 22,116 passed, 0 failed, 2 skipped; no first-load growth). (1) May the patches that change what teachers already in the new view see go in (new view only; Classic unchanged)? (2) Make the new view the default now? Home would download 17,468 bytes more than Classic. (3) Five sentences shown to every district still name TEAMS; rewording them adds a few bytes to every student's first load: change or leave? | (1) Yes; the merge itself is asked by number when the pull request is open. (2) Not yet. (3) Change them, with the exact bytes brought to you before the merge. | The new teacher view is what a visiting teacher is shown. |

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
