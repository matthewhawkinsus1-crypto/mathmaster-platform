# Lane: foundation gaps (design only)

Branch: `claude/lane-foundation-gaps-design`. Base: `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3`. Changes nothing under `src/`, `functions/`, `tests/`, `scripts/` or the rules.

## Delivered: the design (07:40 UTC, 24 December 2026)

| | |
|---|---|
| File | `docs/plans/2026-12-24-foundation-gaps-design.md` |
| Commit | `98b6688c0eb7d28056714025d4eabff75a3939fc` |
| sha256 | `80269533d23ee9fc2988796c127d9b839df53cdb8a7496e18fa5cc58a992344e` |
| Base | `df50a21a8c9c63e1d60e53d56339f216e6e459f3` (still the head of `main` when checked at 07:37 UTC) |

**In one paragraph.** The 0 on "Foundation gaps" is a default that no code ever replaces. The number can be worked out from the score per skill and the skill map, with no new stored field,
index, rule or server function for a first version. For many students the honest answer will be "Not checked yet", because lessons hardly ever ask an earlier-grade question.
The first slice proposed is one teacher-only card on one student's Learning Profile, reading one more record. The old input must not be reused: at 2 or more it also changes a student's level and week.

**What ran.** Throwaway scripts, kept outside the repository, ran the real scoring, profile, planner and alert code on five made-up students; counted the links in the skill map; and counted skill tags in the lesson files and the question bank.

**What did not run.** The platform suite, lint, build, emulators and browser checks: nothing but two pages of text changed. No page of the app was opened. No live record was read. Read costs are worked out from the code, not measured.

## Questions for the owner

The full before-and-after for each is in section 9 of the design. The lanes lead gives them their Q numbers. Questions 1 to 6 are needed before building.

| No. | Question | Before | After | Recommendation |
|---|---|---|---|---|
| 1 | Build it, starting with the one-student card? | The 0 tile is coming off | One teacher-only card | Yes, the first slice only |
| 2 | What counts as a gap? | No definition | An earlier-grade skill the course builds on, under 70% if required, 60% if helpful | Yes, as written |
| 3 | Least evidence? | None asked for | 4 counted questions on the skill | 4 |
| 4 | When may we say "blocking"? | Said with no check | Required for this week's work, and the student is weak on this week's skill too | Yes, both |
| 5 | The words a teacher reads | "0, none blocking current work" | "Not checked yet", "Not enough to tell", "None found in the 3 earlier-grade skills checked, of 29", "may be holding back this week's work" | Yes; never a bare 0 |
| 6 | Should students or families see it? | A student does not see the tile | Teachers only | Teachers only |
| 7 | Should an old gap expire? | Not applicable | It stays, with the date of the last answer | Keep it, show the date |
| 8 | May it change a student's level or practice? | The old input would, if filled in | Information only | No, not now |
| 9 | The alert "Prerequisite gaps are blocking grade-level work" | It can never appear | Left as it is; new words when the class view is built | Leave it for now |
| 10 | What does another district see? | A fixed 0 | The same card, from its own students and its own calendar | Yes, the same card |
| 11 | Who reviews the skill map? | Nobody has signed it off, as far as the file says | A mathematics teacher reads the 21 "required" links into earlier grades | Yes, before teachers see the card |
| 12 | A button to send a short check? | None | A later design | Yes to a design, after the first slice |

## Polish notes

Read in the code only; neither was seen on a screen.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Home, the "needs attention" list | The learning alerts (below level, reasoning, retention, earlier-grade gaps) can never be listed, because the list is only built on screens that do not load students' full records. Home's own text does say academic history is not checked there. | no | teacher, administrator | `src/app/teacher/useTeacherAnalytics.js:96`, `src/app/screenScopes.js:43-46` | none |
| Analytics, suggested groups | "Intensive support" can never have a student in it: it depends only on the number that is always 0. An empty group reads as "nobody needs this". | yes | teacher, administrator | `src/platform/teacher/instructionalGroups.js:96-104` | none |
