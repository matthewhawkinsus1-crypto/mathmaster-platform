# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 18:37 UTC on 2026-12-19. Builder board read at `ba47b512e`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| Q4 | Builder | Which standards are "readiness" for grades 6, 7 and 8. You sent the TEKS themselves on 2026-12-19 (`docs/reference/teks/`): that settles every standard's wording and code, but that document does not mark readiness or supporting. | **Either** send TEA's "assessed curriculum" page for each of grades 6, 7 and 8 (one short document per grade), **or** say "rank without it" and the gaps are ranked by how many questions and tools each standard has. | Ranking the grade 6 to 8 gaps. Nothing else waits. |
| Q17 | Integrator | The roster rules "create half": may a browser create a student's roster record with a district on it at all? | Not formed yet: the integrator owes you a recommendation after reading the design question on the readiness lane's branch. | Nothing is built on it. |
| Q21 | Integrator | The document you sent also holds three courses adopted in 2025: Grade 6 and Grade 7 Middle School Advanced Mathematics, and Grade 8 Advanced with Algebra I (§111.29 to §111.31). The grades 6 to 8 review covered the 2012 courses only. Should the plan cover the advanced courses too? | **Yes, as a second pass after the 2012 courses,** and ask the district which of its campuses run them and from which year. | The scope of the grades 6 to 8 plan. |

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

## Answered today (2026-12-19), for reference

Q1 (no grade 6 to 8 students use the platform; no live grade 6 or 7 questions), Q2, Q5 to Q11 (recommendations accepted). Two leads in force; build lanes start without you; new and existing server functions built without asking first (named at pull-request time); the two AIs are on separate usage; "Start the UI build"; merge #842 (done), #844 (done), #843 (when green).
