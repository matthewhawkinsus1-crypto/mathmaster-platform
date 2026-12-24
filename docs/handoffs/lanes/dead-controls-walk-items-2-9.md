# Controls and sentences that never appear: items 2 to 9, as seen

From the last-three-switches lane, for the teacher view lane (the lead gave that lane these to fix). Nothing is built here and no file was changed.

**How it was seen.** The invented school only (the in-memory teacher harness, `tests/browser/teacherWorkflow/`), on `main` `5083a3cd6aac`, classic teacher view unless a row says otherwise, driven in a browser. "Seen 0 times" means the screen was driven to the state where the app's own rule, run on the same students' full records, says the words should show. `main` has since moved to `498674247c56`; the rows were not walked again on it.

Item 1 is not here: it has its own failing test and fix.

| # | Where | Seen 0 times | On screen today instead | Why (read from code) | Verdict |
| --- | --- | --- | --- | --- | --- |
| 2 | Home, a class chosen | "Behind on this week’s learning path" (the app's own rule on the same 8 students says 8 of 8 behind) | "Live classroom ready" / "Home is using the lightweight live roster so it does not keep every student's historical grade record in memory. Open Students, Weekly Path, Grades, TEKS & Mastery, Analytics, or Exams when you need full academic-history analysis." With All classes it adds "Choose a class above to include this week’s learning-path completion." Choosing the class removes that sentence and adds nothing. | Home is given no weekly rows at all (own cause, not the summary rows) | Never appears; the "Choose a class above…" sentence is untrue |
| 3 | Home | "Working below the course expectation" and the other academic headlines; "Not finishing enough work to read" (the rule on full records says 4 of 8 below) | the same "Live classroom ready…" text | Home holds summary rows, so no profile is built. Engagement: the profile is never given completion, so it always reads on track (read only, not run) | Never appears |
| 4 | Home, Student Support | a suggested group and "Save group" (the rule on full records gives one group of 4) | "Suggested Small Groups / Built from established academic patterns, never from off-task behavior. / No repeated academic pattern is large enough for a suggested group." | same as 3 | The heading shows; a group never does. REWORD: the card is there, its content never is |
| 5 | New view, Grading, To review, "Productivity review and notes" | a review row and "Observed off-task" (classic Home shows the row for the same seeded session: "Devon Mercer … 2 active min of 30 elapsed · 1 answered · 4 focus losses") | "No recent session meets the productivity-review threshold." | session summaries are not subscribed on that tab (own cause) | The fold and heading show; a row never does, with an untrue sentence in its place |
| 6 | Home, Live Class tiles | "Below Level" / "On Level" (Students tab: 4 and 4) | "Establishing Baseline" on 8 of 8; tooltip "No profile has been built for this student yet." | same as 3 | Untrue sentence |
| 7 | Assignments tab | "N student records" on a lesson card (7 students hold records) | "… · progress, grades and live activity in its details" | drawn only with full records; that tab has summaries | Never appears |
| 8 | Assignments, Edit Questions, Full Assignment Audit, review step (root administrator or repairer only) | "Students have already worked on this assignment." | "Student activity status unavailable — proceed cautiously." (7 students have worked on it) | status is "present" only from full rows | Untrue sentence, seen only by a root administrator or repairer |
| 9 | Students tab, a student's page, Assignments | "Practice excused · Pass" | the row's pills read only "Complete · 100%" | that page is not handed the excused list (own cause) | Never appears THERE; it DOES appear in the profile drawer opened from the same roster, so the earlier claim was too wide |

## What the rows share

- **Items 3, 4, 6, 7 and 8 have one cause.** Those screens hold summary rows on tabs that are not full-record tabs, so no profile is built and nothing that needs a student's full record is drawn. Visiting a full-record tab first changes nothing.
- **Items 2, 5 and 9 each have their own cause**, named in the row.
- **Item 9 holds only in part.** The words do appear in the profile drawer opened from the same roster.
- **Items 4 and 5 need rewording as claims:** the card or fold is drawn; its content never is.

## Not walked, and not established

- The new view's Home was not walked.
- The engagement alert was not arranged (read from code only; marked in row 3).
- **Levels come from lesson work on one screen only, and this is already a decision of the owner's (decision 69), not a new finding.** `collectStudentEvidence` (`src/masteryEngine.js:155`) skips a lesson with no flat `questions` list, and a lesson published today keeps its questions in `sections` only. Run on a current-format lesson with three graded questions it gives 0 rows. Decision 69 (A), on `main`, hands the TEKS & Mastery screen alone a copy with the questions read from the sections (`src/platform/mastery/teksDashboardAssignments.js`). Decision 69 (B), every other reader, is not decided: `docs/plans/2026-12-12-decision-69b-assignment-work-in-mastery.md`. So "Establishing Baseline" in row 6 has two causes on a real school: the summary rows, and, where a student's only work is in lessons, (B). A fix to the first will not fill a level that (B) withholds.
