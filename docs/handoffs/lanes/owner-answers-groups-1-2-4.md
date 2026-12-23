# What each lane may now build: groups 1, 2 and 4

**23 December 2026. From the legal research lane, at the integrator's request.**

**The owner's words, about 03:45 UTC:** "Accept 261-271 and group 1,2,4". Recorded on `docs/commercial/owner-decisions.md`, branch `claude/district-platform-phase2`, commit `9038c3d7e`. The questions are in `docs/commercial/owner-questions-2026-12-23.md` on `claude/lane-legal-research`.

**True of every section below:**

- Only the recommendation is accepted. **No pull request, merge, release, rules deploy, switch or production write is granted.** Each is still asked by number.
- The rules in `docs/handoffs/two-leads.md` still apply: both leads check a design before a build starts, and a reserved file needs the integrator's go-ahead by name.

## 1. Answer keys lane (`claude/lane-answer-keys-design`): group 1

| Question | Accepted | What you may do |
| --- | --- | --- |
| 1.1 | The two published secure Tests are held until they have new numbers | Nothing to build. Do not name the Tests in this repository |
| 1.2 | New secure Test questions live only in the closed database (option E) | Build option E: the server also looks in `examQuestionBank`, and a loading script that is a dry run by default and refuses an item that fails its checks |
| 1.3 | Lesson files and Path banks move to a private place after that | Not yet. It is its own project, after 1.2 |
| 1.4 | The repository stays public for now | Nothing to build |

**Not granted:** loading anything into production; creating the small private repository for the master copy; the small check that refuses new secure items in this repository, which was not in the question. New numbers must never be written in this repository. Group 3 (answers off the student's device) is **not answered**, so none of it may be built.

## 2. Recovery lane (`claude/lane-recovery-turn-in-build`): group 2

| Question | Accepted | What you may do |
| --- | --- | --- |
| 2.1 | The words of cut 1 | Cut 1 stands, with 2.2 |
| 2.2 | Wording B: "Time is up. No result has reached this page yet. Your original score stands for now." | Use `cut-1-WORDING-B-no-result-yet.patch` (`84a13778…7512`). Drop wording A |
| 2.3 | A turned-in Recovery opens again when a teacher gives more time after closing | Build the second grading cut your page describes: saved answers kept, and the score never lower. It needs its own audit, and the integrator's go-ahead for the grading files |
| 2.4 | The words of cut 2 | Cut 2 stands |
| 2.5 | Wording B: "No lesson open" | Use `cut-3-WORDING-B-no-lesson-open.patch` (`13c096d7…6037`). Drop wording A |
| 2.6 | The words of cut 4 | Cut 4 stands, on cut 2 |

**Check first:** the lanes lead's 03:25 UTC run on main `44403d0d1fe9` names the wording A patches for cuts 1 and 3. The accepted ones are both wording B. All four together with B gave tree `9b06fad59178` on `06dfdc16382a`.

## 3. Coordinator reports lane (`claude/lane-coordinator-reports-design`): 4.1 to 4.5

| Question | Accepted | What you may do |
| --- | --- | --- |
| 4.1 (EV1) | Teachers' screens count today's lessons | Build choice B, behind its own switch, off |
| 4.2 (EV2) | SAT, ACT and TSIA2 cards stay blank until exam-style questions are answered | Part of the same build |
| 4.3 (EV3) | My Math Path and the student's wheel stay as they are | Do **not** build choice C. Test that they do not change |
| 4.4 (EV4) | Only our own level words, such as "On Level" | Part of the same build |
| 4.5 (CR1) | A sample "District view" on a made-up district | Build slice 1 only, switched off. It reads no student record and stores nothing |

**Still needed:** the integrator's go-ahead for `src/app/teacher/TeacherWorkspace.jsx`, by name. Bring the first-load bytes to 0, or bring the exact figure to the owner. CR2 to CR7 were not asked and are not granted.

**Tell the evidence screens lane** (`claude/lane-demo-evidence-screens`): it was holding its CCMR exam-name fix until EV1 was answered. EV1 is now yes. That fix itself was not one of the questions.

## 4. Demo sample lane (`claude/lane-demo-sample-work`): 4.6

| Question | Accepted | What you may do |
| --- | --- | --- |
| 4.6 (your question 8) | Algebra I, Period 5 becomes an Honors class | Build it in slice 2, in the **preview school only**. The owner's video school does not change |

**Also settled:** your question 1 (decision 69 B) is answered by 4.1 and 4.3. Teachers' screens will count lessons. My Math Path and students' bands will not change.

**Not answered:** your questions 2 to 7 (group 5). The files under `scripts/` still need the integrator's word.
