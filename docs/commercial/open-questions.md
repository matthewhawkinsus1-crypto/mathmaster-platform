# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 07:35 UTC on 2026-12-20. Builder board read at `83448e61b`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| Q56 | Integrator | **Hold back option A of Q41 (the solver remembering what it parsed).** It was built and measured: the count of parses falls from 302 to 32, inside its budget, but the time does not change in any measurable way, because one parse takes about three millionths of a second. My recommendation of it rested on the count, and was wrong on the time. | **Hold it; do not ship it.** It would put a memory into the shared algebra engine every grader uses, for a counter and no gain a student can feel. A profile of where the time really goes comes first. The audited first half of the speed-up (the worked example prepared only when wanted) does give a measurable gain and goes ahead. | What is built next for the slow case. |

## Waiting on you, with no recommendation (yours alone)

| # | From | Question | What I can tell you | What waits on it |
| --- | --- | --- | --- | --- |
| Q49 | Integrator (goal setting, set apart) | Five decisions that are yours or your lawyer's: (a) is goal setting part of the core product or a paid extra; (b) may it be marketed as T-TESS evidence, and in what words; (c) must the district data agreement name student goals and reflections as data elements; (d) may a district ever see goal data by teacher; (e) should the weekly Path ever lean toward a student's goal (it changes what the graded week contains). | (a) to (d) do not hold up building it switched off; (b) and (c) must be settled before a district uses it. (e) is in no proposed release; if ever, a teacher's class setting, off by default, after a pilot. | Turning it on for any district. |
| Q47 | Integrator (the lane's L7) | When a teacher chooses one difficulty band and that band has only one structure of equation, may the race borrow about one round in three from the neighbouring band so students do not see the same structure every round? | It trades the difficulty the teacher chose against variety. Without borrowing, a single-structure band keeps repeating its structure (the numbers change). Not borrowing is what is being built. | Only this choice. |
| Q44 | Integrator | **What you meant the free solver for.** Your words: "allow the solving to a question that is not even asking the student to use the solver. The student could set it up themselves and then use the tools to solve." In Algebra I, the questions where a student would do that are the ones that measure solving. Should a teacher be able to turn the solver on for those, per assignment, as a support (the student still makes every move; the solver refuses a wrong one), never on tests? Or should it stay off wherever solving is what is measured? | This is a teaching decision, not a technical one. If yes, it needs its own short design (which assignments, what the teacher sees, what is recorded as "solved with the solver"). If no, the free solver is a grade 8 tool for now and Q43 stands. | Q43 and the whole direction of this feature. |

## ACTION

| # | What it is | Recommendation |
| --- | --- | --- |
| Q60 | **ACTION.** Open a pull request for the fixes to two tests that can fail by chance (both came in with #843; one turned `main` red once, on 19 December). Tests only: no product file changes. One test counted records another test file may be writing; the other failed about 1 run in 17 when a random id had no digit in it; and a third commit removes a fault that would have started failing other tests on 22 May 2027. No assertion is weakened. Audited TAKE; rebuilt by me on `main` `e281c2f33`; its two emulator suites 664 of 664 and 12 of 12. | **Yes, open it.** |
| Q59 | **ACTION.** Open a pull request for the answer-checker fixes you accepted as Q30a, Q30b and Q30e. It changes what is marked right, with no switch, so it is shown to you first. On the 22,853 surveyed answers exactly 5,525 verdicts change: 5,198 answers ending in one full stop become right (835 questions); 15 absolute-value inequalities written the other way round (`5 > |x|`) become right; 300 typed numbers a quarter off on graph questions stop being accepted; wrong pairs of points on 4 Graphing line questions stop being accepted. Nothing is re-graded; a draft saved before the release and finished after it is marked by the new rules. Audited three times, TAKE; rebuilt by me; whole suite 21,579 passed, 0 failed; the answer-acceptance audit 29,789 known-right spellings, 0 refused; first load within baseline; merges cleanly on `main` `e281c2f33`. | **Yes, open it.** |
| Q58 | **ACTION.** Open a pull request for the two deleted-student fixes. They change three existing server functions, with no switch (a fix to live behaviour, so shown to you first): `linkClassroomRosterBatch` (a teacher linking a class roster), `linkGoogleAccount` (a student's first Google sign-in) and `linkStudentToClassroom`. If a student is being deleted, or has just been deleted, at that moment, the link is refused and nothing is written; before, a link could land during the deletion and leave pieces of the deleted student behind. For everyone else nothing changes: the audit ran 13 real calls on `main` and on the fix and every stored record and sign-in claim was identical. Audited TAKE; rebuilt by me; whole suite 21,561 passed, 0 failed; its emulator suite 16 of 16; merges cleanly on `main` `e281c2f33`. It also adds one step to a CI job. A third, smaller gap is being fixed separately. | **Yes, open it.** |
| Q57 | **ACTION.** Open a pull request for the solver's no-shake slice (your Q32 to Q39 design, slice 1): the Step Algebra solver no longer shakes for an entry that is empty or cannot be read; a real mistake still shakes; every refusal still counts toward "Answer without this step" exactly as today. No grading code, not behind a switch (it is the visible change you asked for). Audited TAKE; rebuilt by me; whole suite 21,569 passed, 0 failed; first load within baseline; merges cleanly on `main` `e281c2f33`. | **Yes, open it.** |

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

Q55 (#849 merged at 05:22 UTC on 2026-12-20), Q54 (#849 opened at 04:50 UTC on 2026-12-20), Q51 (complex-number answers simplified, as a box setting, held back on screen with no try lost: yes), Q52 ("as a fraction" as a box setting, held back on screen; `1` stays right for 100/100: yes), Q53 (the Path answer box gets the lesson boxes' stop for `f(x) =`: yes), Q50 (#848 merged at 04:06 UTC on 2026-12-20; issue #841 closed), Q45 (#848 opened at 02:21 UTC on 2026-12-20), Q42 (the seven rules for a free solver: yes), Q43 (do not build the free solver yet; Q44 first), Q46 (Live Challenge L1, L3 to L6 yes; L2 no points and no badge for now), Q48 (the goal-setting design: yes, built switched off, its first slice asked by number), Q40 (#847 merged at 01:06 UTC on 2026-12-20), Q41 (the Step Algebra slowdown: option A, the solver remembers what it parsed; to build, then shown to you before it is opened), Q29 (write the 25 grade 6 to 8 questions, after the checker fixes), Q30a to Q30f (the answer checker: all six recommendations), Q32 to Q39 (the solver design: all eight). Q23 to Q28 (the student view's six design questions, recommendations accepted), Q17 (yes: the roster create rule stays as it is; a tracing check later), Q22 (yes: 8.12(D) in the first batch of new questions), Q4 (the readiness list, sent), Q21 (yes: the plan covers the 2025 advanced courses as a second pass), Q1 (no grade 6 to 8 students use the platform; no live grade 6 or 7 questions), Q2, Q5 to Q11 (recommendations accepted). Two leads in force; build lanes start without you; new and existing server functions built without asking first (named at pull-request time); the two AIs are on separate usage; "Start the UI build"; merge #842 (done), #844 (done), #843 (when green).
