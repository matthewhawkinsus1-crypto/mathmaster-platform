# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 19:35 UTC on 2026-12-19. Builder board read at `b9c8dd2d7`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| Q23 | Builder | The new student view: is a setting on one device (opened by a special link) acceptable as the way you and a teacher look at it before any class has it? | **Yes.** It shows the new view only on that device, and the switch itself stays off in every release until you say otherwise. | How you are shown the frame. Slices 0 to 1c do not wait. |
| Q24 | Builder | Which class is the pilot? | **Decide when the frame is ready to look at,** not now. The pilot is switched on by district, which needs #830 (stamping) first. | Nothing yet. |
| Q25 | Builder | "Hide grade": for the visit only, or remembered on the device? Today it lasts one visit to Grades. | **For the visit, on every screen at once** (the builder's and the integrator's). A student who hides grades on a shared Chromebook and forgets may think they are gone. | The Grades slice (2b). |
| Q26 | Builder | Should a teacher's preview of a student's work show the new view? | **Not until the new view is on for that teacher's class.** A teacher sees what most students see. | Slice 1a's rule (it leaves previews on today's view, which matches this). |
| Q27 | Builder | The home-screen icon and app name (the "manifest"): it cannot be switched per student. | **Only when the new view goes on for the district,** and after the platform address is settled. | Slice 7, last. |
| Q28 | Builder | Two layout choices: (a) Work View as the normal question layout, later, as its own design? (b) For a student with the "declutter" accommodation, the frame leaves out the breadcrumb, the points chip, the count badges and all but one notice. | **(a) Yes, later, as its own design:** it touches the engine every grader sits in. **(b) Yes to that list,** shown to a teacher who has such a student before the frame merges. | (b) slice 1b. |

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

Q17 (yes: the roster create rule stays as it is; a tracing check later), Q22 (yes: 8.12(D) in the first batch of new questions), Q4 (the readiness list, sent), Q21 (yes: the plan covers the 2025 advanced courses as a second pass), Q1 (no grade 6 to 8 students use the platform; no live grade 6 or 7 questions), Q2, Q5 to Q11 (recommendations accepted). Two leads in force; build lanes start without you; new and existing server functions built without asking first (named at pull-request time); the two AIs are on separate usage; "Start the UI build"; merge #842 (done), #844 (done), #843 (when green).
