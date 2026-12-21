# Questions waiting for the owner

**One list, from both leads.** The integrator keeps this page and is its only writer. It is refreshed whenever the integrator reads the builder lead's board (at least hourly while working) and whenever a question is asked or answered.

**How to answer:** type the number and your answer in the integrator's chat, for example `Q4 yes` or `Q7: gaps 1 and 2`. Several at once is fine. "Go with the recommendations for Q2 to Q9" is fine too, **except for questions marked ACTION**: a merge, a release, a rules change, a switch or anything written to production is answered one by one, by its number.

An answered question leaves this page and goes to `owner-decisions.md` in your words, in the same push.

Last refreshed: 19:02 UTC on 2026-12-20, by the integrator `session_01CM3eFmViZa1oFVoRnsQaUK`. Lanes lead's board read at `eab2151fe`.

## Waiting on you now

| # | From | Question | Recommendation | What waits on it |
| --- | --- | --- | --- | --- |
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
| Q86 | **ACTION.** Open one pull request for the calculator technique trainings, slice 1, switched off (your design approval of 19 December): solve by graphing each side (graded) and test the answer choices (evidence only, never graded), a ten-item teacher-import set, and a teacher's class view. One switch, `CALCULATOR_TECHNIQUES`, off as shipped. **What comes with it:** one new server function, `listClassTechniqueStages`, which refuses everyone while the switch is off; no new collection, index or rules. With the switch off the browser build is byte for byte `main`'s and nothing changes for anyone. Turning it on is one line, a build and a deploy, and is its own later yes. The TEKS code named in it (A.5A) is from memory and is to be checked against TEA's text before it is switched on. Audited (take, nothing owed); rebuilt by the integrator: five trees identical to the lane's; ledger, lint pass; rules 411 of 411; platform tests 21,663 passed, 0 failed. **Answered yes on 2026-12-21; not opened yet:** the patch no longer applies on `main` `f3156b0b3` after the merges, so its lane is re-cutting it with no change of behaviour; it is opened on that yes once rebuilt and run clean by the integrator. | **Yes, open it.** |
| Q89 | **ACTION.** Open student view slice 1b as a pull request, switched off. Re-cut on the new `main` (only three ledger records changed); the integrator's own run: ledger 0, lint 0, platform 21,691 passed, 0 failed; it applies on `main` `32db78572` with the ledger at 0; builder audit TAKE; the switched-off build is identical to `main`'s. With the switch on: sign-in +0.2 KB, student and teacher home +1.2 KB each (the lane's figures); not on for any student before slice 1c. Asked 2026-12-21. | Yes. Opening is not a yes to merge or to the switch. |
| Q95 | **ACTION, a merge: #865**, the tests-only fix for the chance failure in the callable isolation suite (one test-support file, no product code). Opened 2026-12-21 on your yes to Q87. | Yes, when its checks are green. |
| Q94 | **ACTION, a merge: #864**, R5-PRE with R5-PRE2: the fixes that must be on `main` before `claimRequired`; nothing changes while that switch is off. Opened 2026-12-21 on your yes to Q90. | Yes, when its checks are green and the lane's full emulator gate on this `main` has reported. It is not a yes to the switch. |
| Q97 | **ACTION.** Open the district stack as pull requests, each a DRAFT marked HOLD, none to be merged or released before its step of the January order: (a) R1′, district stamping (it replaces the old draft #830, which I would then close); (b) R2; (c) R3; (d) R4; (e) one more for design (C) slices C1, C2, C3 with the administrator readiness line (LINE23B). Re-cut on `main` `f3156b0b3`; audit four TAKE on all, nothing owed; the integrator rebuilt all seven trees and ran the tip: ledger 0, lint 0, rules 0, platform 21,742 passed, 0 failed, challenge-finish 673 of 673. It merges with `main` `32db78572` without conflict. | Yes to opening all five as drafts. Opening is not a yes to merge, release, the backfill or any switch: each of those is asked by its own number at its step. |
| Q96 | **ACTION.** Open one housekeeping pull request that files the 131 switch-ledger entries of the pull requests now on `main` (documents and two lines of one test; no product code), and close #863, which it replaces and which can no longer merge. Rebuilt by the integrator on `main` `32db78572`: ledger 0, its test 14 of 14. | Yes to both. |
| Q85 | **ACTION, one merge: #862**, "Create from my lesson" slice 1, switched off. On 2026-12-21 it was brought up to `main` by one merge commit (seven files conflicted; each keeps both sides; no behaviour changed; the integrator's run: ledger 0, lint 0, rules 0, platform 21,775 passed, 0 failed, lesson-import emulator 6 of 6, storage-rules 8 of 8). Its GitHub checks are running for the first time. #863 is replaced by Q96. | Yes, when its checks are green. |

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
