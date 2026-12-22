# Lane: student goal setting (DESIGN ONLY)

Branch `claude/lane-goal-setting-design`, cut from `main` 0d98233056b03db7fdeea55a601d1b518bde6fb8.
Reports to the integrator (session_01L3q7PSFDwqr47go616HEWT). Design only: no product code, tests, rules or functions.

## Status (2026-12-20)
- **Done:** the design page `docs/plans/2026-12-20-student-goal-setting-design.md` (sections 1 to 9, questions G1 to G16);
  mock-ups under `docs/plans/2026-12-20-student-goal-setting-design/` (01 student laptop, 02 student phone, 03 teacher,
  04 evidence export; 05 campus/district was removed on 2026-12-22, the owner's Q129; light and dark; checked at 1440 px and 375 px with no sideways scroll);
  `research-notes.md` there (T-TESS rubric quotes read from TEA's PDF dated 4/22/2024; research sources with how each was checked).
- **Builds on** `docs/plans/2026-12-17-student-goal-setting.md` (on `claude/district-platform-phase2`); its records and D-answers are kept unless the new page says otherwise.
- **Checks:** docs only. `npm run test:platform` was started on this branch; it had 11,944 passing and 0 failing when a container restart cut it off, so the suite was not run to the end.
- **Integrator's audit (2026-12-20): TAKE AS A DESIGN WITH CHANGES, eight changes. All eight made in one revision:** worked-example plan corrected against the code (assignments only; "before my next question"); ladder uses MASTERY_STATUS words; clicks counted honestly (4 in the pictured week) with a batched reply; typed words in their own record `studentGoalWords` with a time-to-live `expireAt` plus deletion in every settling write (Firestore TTL deletes documents, not fields); the Path leaning moved to the set-apart list; zero calls where the feature is off (`districtScreenOn`) and bounded reads with named indexes; per-teacher data set apart, G15 depends on the student view lane; the WWC sentence cited to the guide PDF's printed page 19 (PDF page 25), opened and read.
- **From the build (integrator's audits of S1):** section 3.5b, "A goal belongs to its class, and ends where a week starts"; a goal's end is from 21 days up to 28; the week is the platform's single America/Chicago week time zone, shared with the mastery history, and a district outside Central time needs a per-district `WEEK_TIME_ZONE` for both (a later design point).
- **2026-12-22, the owner's Q125 to Q129:** the administrators' counts are out of the plan. The teacher's evidence page has its own design on `claude/lane-goal-setting-build`: `docs/plans/2026-12-22-teacher-goal-evidence-page.md`.
- **Next:** the build is on `claude/lane-goal-setting-build` (status file `docs/handoffs/lanes/goal-setting-build.md` there).

## Head
The head sha is the last commit on this branch (`git log -1 origin/claude/lane-goal-setting-design`); the report to the integrator names it.

## How to resume
`git fetch origin claude/lane-goal-setting-design && git checkout claude/lane-goal-setting-design`; read this file, then the design page.
Screenshots for checking the mock-ups are not kept; render the HTML with Playwright (light and dark colour schemes) to look.
