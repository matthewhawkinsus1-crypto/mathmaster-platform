# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 08:25 UTC on 2026-12-22, by the integrator `session_01CM3eFmViZa1oFVoRnsQaUK`. Lanes lead's board read at `9c9acaeac`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| Q189 | Integrator | May today's student view stop drawing the student navigation while a secure exam (a practice test or a course Test) is running? Today a student can press Grades mid-test and leave with nothing asked and no integrity event. | Yes. | A small patch by the frame lane; its merge is asked by number when audited. |
| Q190 | Integrator | The five rules for reading trig, log and sum answers in the new courses (radians or degrees said by the question; both sides accepted where one is undefined; unreduced exact values accepted by default; bare arguments read only when there is one meaning; an unread answer uses no try and on a Test is held for the teacher): accept? | Yes to all five. | The new courses' grading of trig, log and sum answers. |
| Q183 | Integrator | After a worked example closes on Graph a line and Step by step, should the keyboard land on the heading of the work instead of on Hint (both student views)? | Yes. | A small patch by the accessibility fixes lane. |
| Q184 | Integrator | For support records made before the "Larger text" fix, may the Support Evidence Report say "Larger text: partly provided. Buttons were larger; the question was not." instead of "provided"? No stored record is changed. | Yes. | The report's wording; nothing ships with it before the answer. |
| Q185 | Integrator | Merge #900 (a reopened graphing calculator draws its lines again; one line; no switch) when its checks are green? | Yes. | The STAAR colour set, which lands after it. |
| Q186 | Integrator, from the lanes lead | A copy of the class goal page without students' names shows no numbers, skills or levels when the class has fewer than 10 students, when only 1 or 2 students have set a goal, or when every student is on the same line; it says "Too few students to show numbers without names." Is 10 the number? | Yes, 10. | The goal page's copy without names. |
| Q187 | Integrator, from the lanes lead | 23 of the demo Library's 27 lessons hold the same six graphing-systems questions whatever their title. Remove them, or fill them with real lessons? | Remove them now; fill later as real lessons are written. | What a visitor sees in the demo Library. |
| Q188 | Integrator, from the lanes lead | Which Algebra II lesson should be first in the real demo district's Library, which starts empty? | The owner's choice; none recommended. | The demo district's first lesson. |
| LC-1 to LC-20 | Integrator | The Live Challenge game design's twenty proposals (`docs/plans/2026-12-22-live-challenge-game-design.md` on `claude/lane-live-challenge-game-design`, "All the questions, on one page"): accept each as the lane recommends? The first to answer is LC-19: may the clock repair and the guessing repair go to a build lane now, switched off? | Yes to all as the lane recommends: LC-7 option (b); LC-18 not now; LC-15 later. The integrator has not re-measured the lane's numbers. | Every timed Live Challenge; the first click-to-compute game (Move It); Live Challenge for grades 6 to 8. |
| Q181 | Integrator | Should "Hide grade" in the new student view also cover My Path's "Grade so far" and Test Cycle scores? | Yes. | The student view places lane builds it into its slice. |
| Q182 | Integrator | Merge #899 (Live Challenge sound: music and the end-of-round announcer on the teacher's computer, effects on each student's; no switch) when its checks are green? | Yes. Listen once in a real room before it is released. | Nothing else. |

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
