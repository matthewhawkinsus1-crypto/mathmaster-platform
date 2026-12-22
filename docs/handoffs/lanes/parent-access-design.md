# Lane: parent access (design only)

Branch `claude/lane-parent-access-design`, from `main` at `3c11bfcef`. Reports to the lanes lead. Newest first.

## 2026-12-22: the design page is whole

- **Done:** `docs/plans/2026-12-22-parent-access-design.md`. Documents only: no code, no patch, no rules, nothing deployed.
- **Recommends:** a one-page family report the teacher prints, behind a switch, off. No parent account, new collection, rule or callable. Parent logins later, from the district's own list.
- **Checked:** statements about today's product, by reading `main` at `3c11bfcef`. Federal rules at ecfr.gov and Texas statutes on the Legislature's server, read 2026-12-22. Research, not legal advice.
- **Not run:** no tests, build, emulator or browser (documents only). The live system was not looked at. Build days are estimates.

### Raise with the owner early

Texas Education Code §26.006(e) says a district using "any online learning portal" to give students instructional materials must provide login credentials to each student's parent. Whether that covers MathMaster is for an attorney. If it does, parent logins move ahead of the report. This is PA7.

## Verdicts and rulings received

**2026-12-22, about 21:43 UTC, the lanes lead** (on commit `16cace768`):

- "received; a fast and useful page."
- Security findings go to the lanes lead by message only, never into these files.
- PA1 to PA9, with PA7, go on the lead's board for the integrator to number. PA7 is marked as research from the statute's text, not legal advice, with the attorney's question stated.
- The goal design's line "Only you and your teacher can read this" goes to the owner as a wording question before goals are switched on.
- Standing instruction from the owner, relayed about 21:46 UTC: note anything on a screen that lacks commercial polish, one table row each, under `## Polish notes`; do not stop to fix it; made-up data only; never a security weakness.
- "Then you are done unless PA9 is a yes; keep the lane open."

## Questions for the owner

PA1 to PA9, each with a recommendation, are in section 7 of the design. The short form is "yes to all".

## Needed from the integrator, only if PA9 is a yes

By file: `functions/shared/districtFeatures.mjs`, `src/platform/district/districtProfile.js`, and the student page under `src/components/teacher/next/`. Also a ruling on the switch: `districtProfile.js` is in the teacher's first load, so an "off" switch there adds bytes. No file has been touched.

## Polish notes

Found by reading the code and the design. No screen was opened, so no made-up data was used.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Parent Contact, "Record contact", choose a student, press "Generate progress brief" | The brief has a "Copy brief" button and nothing says it is for staff only, yet it can include integrity actions, support history and earlier contact notes | yes | teacher | `src/components/teacher/ParentContactCenter.jsx:98`, `src/platform/teacher/parentContactCenter.js:138` | none (read in code) |
| The same brief | It always prints "Neutral class context: not shown (fewer than 5 values or insufficient data)", because the screen never passes it the class's grades | yes | teacher | `src/platform/teacher/parentContactCenter.js:148` | none (read in code) |
| Student goal setting, the box for a student's own words (design and mock-up only, not built) | "Only you and your teacher can read this", which is not true if a parent asks the school | no, not on a screen yet | student | `docs/plans/2026-12-20-student-goal-setting-design.md:335` on `claude/lane-goal-setting-design` | none (read in the design) |

## Document correction (not a screen)

`docs/authentication.md:133` says any teacher may read `grades/{studentId}`. The rules now allow only the student, the student's own teacher and administrators.
