# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 08:25 UTC on 2026-12-22, by the integrator `session_01CM3eFmViZa1oFVoRnsQaUK`. Lanes lead's board read at `9c9acaeac`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| Q242 | Tool-sample lane | Three tools show a real-looking sample inside an empty answer box (Interval Number Line, Polynomial Workshop division, Linear board). May each sample move to a "For example …" line above the box, leaving the box empty? | Yes. | One polish patch; students see it. |
| Q243 | Tool-sample lane | For the four Algebra II tools that now take fractions and roots, may the student read "Write a decimal, a fraction or a square root." by the box? | Yes. | The exact-form patch's one new line. |
| LC-21 | Live Challenge design lane | Should a Live Challenge round stop at five minutes at most? At five, no bank question is cut short at the 45 or 60 second setting and one is cut by 10 seconds at 90; at three minutes 2, 34 and 64 would be. | Yes, five minutes. | LC-19 step 1's switch. |
| LC-22 | Live Challenge design lane | Should the teacher's setting say pace in words, not seconds, with step 1's switch held until that is built? | Yes. | LC-19 step 3. |
| LC-23 | Live Challenge design lane | Should the teacher see "About 10 minutes of questions, 19 at most" before starting? | Yes. | LC-19 step 3. |
| Q240 | Polish fixes lane | In Grades, Details, the first box a teacher is offered is "Academic integrity consequence, Apply 0%". May it move below the student's work, same rule and same button? | Yes: the work first, the consequence after. | One polish patch; every teacher sees it. |
| Q241 | Polish fixes lane | The third batch of polish fixes (seven) adds to the first load, as downloaded: student 121 bytes, teacher 402 bytes. Yes to those bytes? | Yes. | Opening the third batch as a pull request. |
| Q239 | Frame lane (new student view) | When a school's device refuses full screen, the new view's top-bar button disappears on the press, and a keyboard student loses their place. May the button stay, keep focus, and say "Full screen is not available here"? | Yes: the button stays and says so. | A small patch after the landing set; to be in before the new student view is switched on. |
| Q236 | Legal research lane (Q231) | The research on Texas Education Code §26.006(e) says to plan as if it covers the platform (medium confidence), and that the printed family report does not meet it. Should a view-only parent login be designed now, alongside district separation, or wait? | Design now, alongside; design only, building waits for your approval of the design. | The parent access design's order; what the district agreement and the sales answer say. |
| Q237 | Audit eleven (Plane Space) | A Warm-Up question can come back in Section Recovery, where each question takes one answer. Does Section Recovery count as a one-try section for the rule that keeps Plane Space out (Q226)? | Yes, it counts, until the screen-reader words stop naming the answer. | The server rule and Pre-Flight's refusal for Plane Space. |
| Q238 | Tool-sample lane | When an author names no model on a data-analysis or prediction question, the marking uses the closest fit, almost always a curve, even when the question says "line of best fit". Should no name mean a line, or should Pre-Flight ask the author to name the model before publishing? | Pre-Flight asks the author; nothing already stored is regraded. | The tool-sample lane's last marking patch. |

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
