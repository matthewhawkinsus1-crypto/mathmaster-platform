# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 18:40 UTC on 2026-12-19. Builder board read at `ba47b512e`.

## Answer first: these block work today

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| Q1 | Builder | Are grade 6 to 8 classes in use with students today, or only built? | No recommendation: it is a fact only you know. | Decides how urgent Q2 is, and how a question release for those grades is scheduled. |
| Q2 | Builder | Function Investigation, a tool flagged as a calculator, opens in two grade 7 questions (7.4A, 7.7). The flag does nothing today. Leave it, or take the tool out of grade 7 questions until it is checked? | **Take it out of those two questions until checked.** Your rule is that grades 6 and 7 are no-calculator unless a student has an accommodation, and this is a visible exception to it. If Q1 is "in use", this becomes a fix to schedule, shown to you before it is built. | The grades 6 to 8 plan; possibly a live fix. |
| Q3 | Integrator | **ACTION.** The purge of the pre-launch test data: your yes was expected by Wednesday 23 December. It is planned, with a dry run on `main`, and is not approved to run. | **Wait until the dry run's report is in front of you,** then decide. Nothing is run without your yes at the time. | #830 (stamping) and everything stacked on it; the demo district's dates. |

## Grades 6 to 8 (builder lead's review, audited)

The review: `docs/plans/2026-12-19-grades-6-8-tools-and-live-challenge-review.md` on `claude/lane-grades-6-8-review`. In short: 22 of 676 grade 6 to 8 questions open a tool; of 140 standards the answer type suits 67, suits in part 61, and 12 have no question.

| # | Question | Recommendation |
| --- | --- | --- |
| Q4 | Which standards does TEA mark as readiness for grades 6, 7 and 8? The repository does not hold the list. | Send the list (or say where it is) so the gaps can be ranked by it. Nothing is ranked from memory. |
| Q5 | Allow a graphing tool that only plots what the student places, in grades 6 and 7? | **Yes** (the reviewer's and the integrator's). It computes nothing for the student. |
| Q6 | Keep tools that compute for the student (regression, matrix, system solving) closed to grades 6 and 7? | **Yes, keep them closed.** |
| Q7 | Grade 8: is a calculator allowed in practice for every class, and should the graphing calculator be offered there? | **Follow the state test:** allow it in grade 8, with a per-class teacher switch to turn it off for non-calculator practice. |
| Q8 | Written explanations (eight standards): who scores them, a teacher or the platform? | **A teacher, for now.** The platform collects and shows them. Scoring by AI waits for the AI work and a district's agreement. |
| Q9 | Which gap first: rewriting answer-only questions, more tool questions, or models? | **Rewriting answer-only questions and more tool questions** (the reviewer's recommendation). Models after. |
| Q10 | Open Live Challenge to grades 6 to 8, and in which modes? | **Yes, as a design first.** Start with the modes that need no multiple choice (plotting points, clicking parts of a graph). Today the server treats any other course as Algebra I, so nothing opens until that is designed. |
| Q11 | The 12 financial-literacy standards with no questions: now, later or never? | **Later.** They are not the standards a district buys on. |

## The district work (integrator)

| # | Question | Recommendation |
| --- | --- | --- |
| Q12 | **ACTION.** When to release what is merged? About 81 minutes by the plan; pages `docs/plans/2026-12-19-what-the-next-release-carries.md` and `…-second-release-operator-plan.md`. | **Not yet.** Three things first: `main`'s own checks green on the exact commit, issue #841 (a nightly grader finding) settled, and the two pages refreshed for #842 and #844. The integrator tells you when all three are true. Outside class hours. |
| Q13 | **ACTION.** #840, the rules promotion (a draft, on hold): merge it, release it, and set its flag: three separate yeses. | **Wait.** Merge it the day before its own release, since any later release carries it. It also needs re-merging with `main` after #844. |
| Q14 | **ACTION.** Go-ahead G4 for R2 (it names two switches; readiness lines 3, 12, 14 and 16 must read READY first). | **Wait** until those four lines read READY on a real readiness run. |
| Q15 | **ACTION.** Turn on `LATE_PASS_FINISH`? | **Wait** for the release that carries it, then one switch at a time, on a school day you can watch. |
| Q16 | **ACTION.** Turn on `FOLD_LOOK_ALIKE_CHARACTERS`? | Same as Q15, and not on the same day. |
| Q17 | The roster rules "create half": may a browser create a student's roster record with a district on it at all? The update half is merged (#844). | Not formed yet by this lead: the design question is on the readiness lane's branch and wants a fresh read. Nothing is built. |
| Q18 | The school year's end date after 2027-05-21. A record made after that date has no school year and is never reduced. | **Give the 2027-28 dates when the district publishes them;** until then nothing breaks, the reduction simply waits. |

## Older, still open

| # | Question | Recommendation |
| --- | --- | --- |
| Q19 | The live-site look in a private window after the last release; the build-image cleanup policy; the 30-day retention choice. | Hands-on items; no deadline this week. |
| Q20 | For counsel: sharing options C and D, the AI provider's contract terms, district agreement wording, the T-TESS wording, the TEKS codes check. | Send to counsel as one packet before the first district agreement is signed. |

## Answered today (2026-12-19), for reference

Two leads in force; build lanes start without you; new and existing server functions built without asking first (named at pull-request time); the two AIs are on separate usage; "Start the UI build"; merge #842 (done), #844 (done), #843 (when green).
