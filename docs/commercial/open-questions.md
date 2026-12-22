# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 08:25 UTC on 2026-12-22, by the integrator `session_01CM3eFmViZa1oFVoRnsQaUK`. Lanes lead's board read at `9c9acaeac`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |

## Waiting on you, with no recommendation (yours alone)

| # | From | Question | What I can tell you | What waits on it |
| --- | --- | --- | --- | --- |
| Q66 | Integrator (the lane's T8) | Should the solver ever be a per-student accommodation, possibly on tests? | It needs a district and state policy answer first (what STAAR and a district's accommodation rules allow); nothing is designed for it. | Nothing now. |

## ACTION

| # | What it is | Recommendation |
| --- | --- | --- |
| Q150 | **Open MIDNIGHT-WAIT-STEP-LIMIT as a pull request, and merge it when green** (one workflow file: the Live Challenge finish step's limit goes from 10 minutes to 45 and its job's from 20 to 60, because three suites wait on the real clock, up to 34 minutes, for Chicago's midnight; no test changed). It is what turned #885's job red. Audit four: TAKE, nothing owed. My check on `main` `d9b7ad8b57e4`, tree `42af9d7b5533`: the diff read line by line, ledger 0, the 273 tests that read the workflows pass. Cost: a real hang in that step now takes 45 minutes to stop. | Yes to both; first of the openings, since it protects the others' runs. |
| Q147 | **Open SERVER-KEY-FORM-CHECK as a pull request, and merge it when green** (the server checks an answer-key form before a lesson's seed import is processed; no new function; the lanes lead's READY row; audit TAKE). Tree `f7a90280c3dd` on `main` `d9b7ad8b57e4`; its ledger check against `main` exit 0 in my run. | Yes to both. It goes first of the three. |
| Q148 | **Then open SIGNIN-AFTER-MARK as a pull request, and merge it when green** (a fix inside sign-in for a student marked deleted; no new function; audit TAKE, nothing owed). Tree `ad95bee00cb8` after Q147; ledger against its parent exit 0. | Yes to both, after Q147 has merged. |
| Q149 | **Then open goal setting S1, S1b and S1c as THREE pull requests, one after another, and merge each when green** (three new server functions for a student's own goal: `getMyGoal`, `setMyGoal`, `suggestMyGoals`; functions 268 become 271; everything behind the `studentGoals` switch, off; no screen uses them yet; audit TAKE on all three). Three and not one because the ledger check passes for each slice against its parent and fails for the three taken together. Final tree `2a5ea3bacca0`. My own run on the whole stack of five (Q147 to Q149): lint 0, platform 22,067 tests, 22,065 passed, 0 failed, 2 skipped. | Yes. Merging is not turning on: the switch stays off and nothing deploys. |
| Q146 | **Open the demo way back as ONE pull request, and merge it when green** (four patches: DEMO-ZERO-DAY-WAIT, DEMO-WAY-BACK-WORDING, DEMO-WAY-BACK-REUSE, and END-DATE-NOT-BACKDATED, your Q138). Operator tools, their tests and pages only; nothing under `src/` or `functions/`. Audit five: TAKE on all four, nothing owed; it found no route for a real district to skip its 30 days. My own run on `main` `d9b7ad8b57e4`, tree `09298bf35c86`: ledger 0, lint 0, platform 22,041 tests, 22,039 passed, 0 failed, 2 skipped. | Yes to both. |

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
