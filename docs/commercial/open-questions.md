# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 16:03 UTC on 2026-12-20, by the integrator `session_01CM3eFmViZa1oFVoRnsQaUK`. Lanes lead's board read at `654420dad`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| Q77 | Lanes lead (the solver design; not yet put to you, it goes with the solver's later slices) | The solver design's slice 9 (the solver on any question) overlaps the "solver as a support" design (Q65). Which design is followed? | To come with the row that needs it | The solver's slice 9 |
| Q76 | Lanes lead (goal setting S1b; not yet put to you, it goes with S1b) | With goals on, combining two student accounts deletes the retired account's typed goal words, and undoing the combine does not bring them back. Acceptable? | To come with S1b. It follows your 17 December decision on combined accounts; the no-undo part is new | Goal setting S1b |
| Q75 | Lanes lead (goal setting S1b; not yet put to you, it goes with S1b) | With goals switched off, the root-only preview of the pre-production data reset lists three more lines, each with a count of zero. It is a visible change for the root administrator only. Acceptable? | To come with S1b | Goal setting S1b's ledger record |

## Waiting on you, with no recommendation (yours alone)

| # | From | Question | What I can tell you | What waits on it |
| --- | --- | --- | --- | --- |
| Q66 | Integrator (the lane's T8) | Should the solver ever be a per-student accommodation, possibly on tests? | It needs a district and state policy answer first (what STAAR and a district's accommodation rules allow); nothing is designed for it. | Nothing now. |
| Q49 | Integrator (goal setting, set apart) | Three decisions left that are yours or your lawyer's: (a) is goal setting part of the core product or a paid extra; (b) may it be marketed as T-TESS evidence, and in what words; (c) must the district data agreement name student goals and reflections as data elements. (You accepted my lean on the other two on 2026-12-20: (d) a district never sees goal data by teacher, counts only; (e) the weekly Path does not lean toward a student's goal now, not before a pilot.) | (a) to (c) do not hold up building it switched off; (b) and (c) must be settled before a district uses it. | Turning it on for any district. |

## ACTION

| # | What it is | Recommendation |
| --- | --- | --- |
| Q71 | **ACTION.** Open a pull request for the second slice of the typed-substitution work on the solver (the first slice is #850). It adds one new file of pure logic that decides where the boxes go when a student substitutes a value, what a typed box means, and the line it writes. Nothing uses it yet: no screen, no server function calls it, no first-load bytes, nothing a student sees. Audited TAKE; on `main` `e281c2f33` (tree `b3191d269cac`) the whole suite passes, 21,579 passed, 0 failed. | **Yes, open it.** It is inert until a later slice wires it in, and that later slice comes to you on its own. Opening is not merging. |
| Q79 | **ACTION.** Open a pull request that takes Function Investigation out of grade 7 (your Q2). The two grade 7 skills that used it (7.4A and 7.7) now use the Graphing line tool; none is deactivated. Question bank only: no grader, server function or rules file changes. It makes a new My Math Path release, which needs the usual publish step after the release that carries it. Audited (take); rebuilt by the integrator: platform tests 21,564 passed, 0 failed. Not yet viewed in a browser: 7.4A's graph runs to y = 100 and should be looked at on a phone before that release is published. | **Yes** |
| Q70 | **ACTION.** Open a pull request for the foundation of goal setting (your Q48: built, switched off). It adds the security rules for three new goal collections, three database indexes, the first automatic-expiry policy (a student's typed goal words are removed by the database after their date), the district readiness check for it, and a runbook block for the release. No screen, no server function, no first-load bytes; nothing a student or teacher sees, and no district has the switch. Audited TAKE, nothing owed; I rebuilt it on `main` `e281c2f33` (tree `ced929180c6c`): rules tests 258 of 258 and 414 of 414, whole suite 21,568 passed, 0 failed. Merging it would deploy nothing; the rules and the expiry policy reach the live database only in a release you run, and each of those is its own yes. | **Yes, open it.** It is the piece every later goal-setting slice stands on, and opening lets the full checks run on it. Opening is not merging, and it is not a rules deploy. |
| Q73 | **ACTION, four more merges, each its own yes by number, each when its checks are green, none before the release.** (a) #855, student view slice 0 (test harness only); (b) #854, the worked-example speed-up; (c) #857, the two Solver Race fixes; (d) #856, the five Step Algebra grading fixes, only after the three review findings on it are settled. | **Yes to each when green, after the release and after Q61's four.** |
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
