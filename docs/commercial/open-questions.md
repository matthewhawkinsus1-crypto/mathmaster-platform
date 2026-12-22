# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 08:25 UTC on 2026-12-22, by the integrator `session_01CM3eFmViZa1oFVoRnsQaUK`. Lanes lead's board read at `9c9acaeac`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| AI-1 | Integrator (built-in AI design, `docs/plans/2026-12-22-built-in-ai-design.md` on `claude/lane-built-in-ai-design`) | May the fix that stops a tool grading its built-in sample be built now, ahead of the rest? | Yes. A lane is already cutting it as a held patch; merging it is asked separately. | The fix. |
| AI-2 | As AI-1 | May your terminal run a read-only count of stored lessons that have this fault? You see the counts first; any grade change is a separate yes. | Yes, once the count tool is audited. | Knowing whether any student was marked wrong. |
| AI-3 | As AI-1 | Do you approve the rest of part A (the AI stays current by itself; every lesson is checked before a teacher sees it)? | Yes. | Slices A2 to A6. |
| AI-4 | As AI-1 | May a teacher publish a question the checks could not solve, by pressing "The answer is right" once for each question? | Yes. | The result screen. |
| AI-5 | As AI-1 | Teacher help: written guides and a search with no AI first, an AI answer only if the search falls short on 100 real questions? | Yes. | All of part B. |
| AI-6 | As AI-1 | Who checks each guide against the real screen? | You, for the first 10. | Showing any guide to a teacher. |
| AI-7 | As AI-1 | After the 100-question test, may teachers' typed help questions go to the AI company? | Decide then. | Slice B4 only. |
| AI-8 | As AI-1 | Student help: written ahead by the AI and approved by the teacher only; nothing a student types goes to an AI? | Yes. It matches your 19 December approval. | All of part C. |
| AI-9 | As AI-1 | May a teacher approve a whole lesson's help with one press, only for help that passed every check? | Yes. | Slice C2. |
| AI-10 | As AI-1 | What is the most a grade 6 or 7 student should work out by hand in one step? Starting point: whole numbers up to 4 digits; multiply or divide by at most 2 digits; decimals to 2 places; denominators up to 12. | Yours to set; the starting point is the lane's. | Help for grades 6 and 7. |
| AI-11 | As AI-1 | May a live student-to-AI conversation be left out completely? | Yes. Look again only if a district asks in writing. | Nothing; a yes saves work. |
| AI-12 | As AI-1 | May the Honors builder (the one function that uses Google's AI) be turned off until it moves to the one company? The legal research flags Google's terms for users under 18; this builder also ignores "pause all AI" and the spending meter. | Yes. It is a change teachers see, so it needs your yes by number. | A small patch. |
| AI-13 | As AI-1 | Is "the mathmasterlearning one" a company account with Anthropic, and is it open? (Tell us only that it exists; never a key.) | Confirm. | Moving every AI function to one company. |
| AI-14 | As AI-1 | What is the most the company will spend on AI in a month? | Start with $25 for each district, the figure already in the code for the lesson import. | Turning any new AI switch on. |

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
