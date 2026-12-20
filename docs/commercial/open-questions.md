# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 04:40 UTC on 2026-12-20. Builder board read at `4bd06cdeb`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
| Q51 | Integrator (answer-checker survey, three proposed rules; survey lane at `4e2df6906`; examples re-checked by the audit) | **Complex-number answers must be simplified, on the boxes that ask for one.** Today the box "Simplified complex number" marks the copied prompt `(3+(-9)i)+(3+(0)i)` right, and `5+1+(-9)i`, and `i+i` for `2i`. 7 questions (A2.7A, 5 of them; two lesson questions). Those answers would stop being accepted. | **Yes**, as a setting on those boxes only (never triggered by the letter i, which is a variable elsewhere), and the screen holds the answer back with a sentence ("combine the real parts and the imaginary parts") so the student loses no try. `6-9i` and `-9i+6` stay right. | A small checker slice. |
| Q52 | Integrator (same) | **"As a fraction" means a fraction, on boxes whose own label asks for one.** Today a decimal is marked right on 8 of the 17 boxes that ask for a fraction outright (`0.12` for 12/100; `0.04` for 1/25; `0.25`; `0.008`). | **Yes**, on those boxes only, and the screen holds a decimal back with a sentence ("write it as a fraction") so no try is lost. `12/100` and `3/25` both stay right unless lowest terms is asked. **One part is yours:** on the box whose key is 100/100, should `1` still be accepted? Many teachers count a whole number as a fraction; I would keep accepting it. | The same slice. |
| Q53 | Integrator (same) | **An answer typed with its function name, `f(x) = 2(x+2)(x-1)(x-4)`.** In lessons the screen already stops it before it is sent ("Write only the expression… Leave out the part before '='") and no try is lost. On My Math Path there is no such stop, so it is sent and marked wrong: the one real wrong mark. | **Give the Path answer box the same stop the lesson boxes have.** One screen change, no grading change, the same everywhere. (The other way, accepting the name, changes grading on four surfaces and must refuse a wrong name, `g(x) =`, which the lesson server accepts today.) | A small screen slice. |

## Waiting on you, with no recommendation (yours alone)

| # | From | Question | What I can tell you | What waits on it |
| --- | --- | --- | --- | --- |
| Q49 | Integrator (goal setting, set apart) | Five decisions that are yours or your lawyer's: (a) is goal setting part of the core product or a paid extra; (b) may it be marketed as T-TESS evidence, and in what words; (c) must the district data agreement name student goals and reflections as data elements; (d) may a district ever see goal data by teacher; (e) should the weekly Path ever lean toward a student's goal (it changes what the graded week contains). | (a) to (d) do not hold up building it switched off; (b) and (c) must be settled before a district uses it. (e) is in no proposed release; if ever, a teacher's class setting, off by default, after a pilot. | Turning it on for any district. |
| Q47 | Integrator (the lane's L7) | When a teacher chooses one difficulty band and that band has only one structure of equation, may the race borrow about one round in three from the neighbouring band so students do not see the same structure every round? | It trades the difficulty the teacher chose against variety. Without borrowing, a single-structure band keeps repeating its structure (the numbers change). Not borrowing is what is being built. | Only this choice. |
| Q44 | Integrator | **What you meant the free solver for.** Your words: "allow the solving to a question that is not even asking the student to use the solver. The student could set it up themselves and then use the tools to solve." In Algebra I, the questions where a student would do that are the ones that measure solving. Should a teacher be able to turn the solver on for those, per assignment, as a support (the student still makes every move; the solver refuses a wrong one), never on tests? Or should it stay off wherever solving is what is measured? | This is a teaching decision, not a technical one. If yes, it needs its own short design (which assignments, what the teacher sees, what is recorded as "solved with the solver"). If no, the free solver is a grade 8 tool for now and Q43 stands. | Q43 and the whole direction of this feature. |

## ACTION

| # | What it is | Recommendation |
| --- | --- | --- |
| Q54 | **ACTION.** Open a pull request for the question fixes you accepted as Q30c and Q30d: five questions now name their letter in the prompt; five ambiguous expression questions are reworked (one asks for the exponent as a number, one is a choice of four powers, one asks for the coefficient, one accepts three partly factored forms). Content only, no checker code. A student part-way through a changed question keeps the old version. Audited TAKE; rebuilt by me; whole suite 21,560 passed, 0 failed; merges cleanly on `main` `48dc73cc1`. After a release, the new Path content version needs your publish on the admin release page. | **Yes, open it.** |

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

Q50 (#848 merged at 04:06 UTC on 2026-12-20; issue #841 closed), Q45 (#848 opened at 02:21 UTC on 2026-12-20), Q42 (the seven rules for a free solver: yes), Q43 (do not build the free solver yet; Q44 first), Q46 (Live Challenge L1, L3 to L6 yes; L2 no points and no badge for now), Q48 (the goal-setting design: yes, built switched off, its first slice asked by number), Q40 (#847 merged at 01:06 UTC on 2026-12-20), Q41 (the Step Algebra slowdown: option A, the solver remembers what it parsed; to build, then shown to you before it is opened), Q29 (write the 25 grade 6 to 8 questions, after the checker fixes), Q30a to Q30f (the answer checker: all six recommendations), Q32 to Q39 (the solver design: all eight). Q23 to Q28 (the student view's six design questions, recommendations accepted), Q17 (yes: the roster create rule stays as it is; a tracing check later), Q22 (yes: 8.12(D) in the first batch of new questions), Q4 (the readiness list, sent), Q21 (yes: the plan covers the 2025 advanced courses as a second pass), Q1 (no grade 6 to 8 students use the platform; no live grade 6 or 7 questions), Q2, Q5 to Q11 (recommendations accepted). Two leads in force; build lanes start without you; new and existing server functions built without asking first (named at pull-request time); the two AIs are on separate usage; "Start the UI build"; merge #842 (done), #844 (done), #843 (when green).
