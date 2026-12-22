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
- "Then you are done unless PA9 is a yes; keep the lane open."

## Questions for the owner

PA1 to PA9, each with a recommendation, are in section 7 of the design. The short form is "yes to all".

## Needed from the integrator, only if PA9 is a yes

By file: `functions/shared/districtFeatures.mjs`, `src/platform/district/districtProfile.js`, and the student page under `src/components/teacher/next/`. Also a ruling on the switch: `districtProfile.js` is in the teacher's first load, so an "off" switch there adds bytes. No file has been touched.

## Polish notes (raised only, nothing changed)

1. An account-linking check is missing; details with the lanes lead.
2. **The student goal design's line "Only you and your teacher can read this"** (section 4.1, `claude/lane-goal-setting-design`) is not true if a parent asks the school. The legal research record (its question 4) suggests other words. Fix before goals are switched on.
3. **The Progress brief** (`src/platform/teacher/parentContactCenter.js`) sits in Parent Contact and has a copy button, but can carry integrity actions, support history and contact notes. A line saying "for you, not for the family" would help. Its class-median line is not fed by today's screen, so it prints "not shown".
4. **`docs/authentication.md`** says any teacher may read `grades/{studentId}`. The rules now limit it to the student's own teacher and administrators (`firestore.rules`, `match /grades/{studentId}`).
