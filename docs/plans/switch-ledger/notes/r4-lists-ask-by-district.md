# R4: the role-wide lists ask by district

R4 is the fourth of the seven switch-on changes (R1 to R7). It is stacked on R3. The lead ordered "Cut R2, R3 and R4" on 2026-12-19. Cutting R4 is not a yes to merge or release it.

**The owner's yes.** R4 is step 5 of the January order, in the first school week, before the rules check districts. The owner says yes at its release. It has no G number, and the yes is not given yet. R4 is held until it is.

**What changes.** `QUERIES_ASK_BY_DISTRICT` in `src/platform/district/browserCarriesDistrict.js` ships on. The production build (`vite.config.js`) turns it into the constant `globalThis.__QUERIES_ASK_BY_DISTRICT__`. The seven role-wide lists (`docs/plans/2026-12-13-district-queries-plan.md`, rows 1-5, 7 and 8) then ask `where('district', '==', <the token's district>)`, and only when the token carries one. Session hydration waits for the token to be read first.

**Who sees it.** Nobody, if every record those lists read carries `district`. A record without one, or with an empty one, drops out of the list with no error. Rows 7 and 8 need their composite indexes (in `firestore.indexes.json` since #805) built first. The emulator does not check indexes. Row 8's "could not load" screens are built (below).

**The one named exception to the measure (the integrator's ruling, 27 December).** The measure: while one district is known, whoever works today still does. R2 serves a record with no label; R4's seven lists cannot, because Firestore cannot ask for "mine or missing". So R4 stays as built and is held by the count.
- What it would hide is listed by name in `tests/rules/helpers/r4Hides.mjs`. `tests/rules/listsAsBeforeR4.test.mjs` measures each list with R4 off and on, over every label a record can carry: exactly that list, and nothing for a sign-in from before R2.
- `tests/platform/r4HidesByName.test.mjs` fails if any other query in `src/` starts to ask by district, or if a collection those lists read is missing from the steps below.
- **The other way, not taken:** ask by district only once the rules' flag is on. The measure would hold in full, but the filter, the indexes and the rules would all start at the same moment, and lists open then would be refused.

**R4's release steps** (on top of the January order's step 5):
1. **The day of the release, before it.** Run the labelling again (`scripts/backfill-district.mjs --execute`, one collection a run) for `classes`, `studentAssignmentOverrides`, `assignments` and `grades`: the last two outside class hours. Then count, that same day: readiness line 3 must read READY for each of the four. **One record left in any of them: STOP.** An earlier day's count does not do.
2. **Straight after the site is out,** count the four again. A tab older than the server's labelling can still have written a record with none. Not zero: run the labelling again.
3. **The next day,** the same count again, and the labelling again if it is not zero.
4. **Every school day after that,** until the rules check districts, line 3 is read.

Labelling a record brings it back to the lists: a lesson at once on an open page, a class, a student or a control at the latest when the page is reloaded.

**How a hidden record shows itself.** No error and no message: something is missing.
- A teacher: a lesson is missing from their lists, or a class is missing though its students are still on the roster.
- A student: a lesson their class was given is missing, for the whole class. One they already worked on is still there.
- The administrator: a student is on the sign-in list and missing from other pages, or a student's excuse or extra time does not show.

**The support line:** "Is a class, a lesson or a student missing since the update? Nothing is deleted. Tell us which one, and reload the page after we write back." Whoever answers runs the count for that collection (`scripts/backfill-district.mjs --count`). If it is not zero, they run the labelling and ask for a reload. If it is zero, the cause is something else.

**The first load.** Measured exactly (`npm run budget:exact`'s build, in bytes, gzip), on next main with the promoted rules (`3e95be0f4`), R4 (row 8's screens included) against R3: sign-in 137,716 → 137,756 (+40); the student's Home 666,475 → 666,730 (+255); the teacher's Home 787,118 → 787,393 (+275). All three stay within the baseline.

**The browser journeys with both switches on (gap 15 of the terminal prompts).** Run on this tree, 2026-12-26 and 27: every student and teacher journey of `.github/workflows/student-teacher-journeys.yml`, and `npm run test:district-switches-browser:emulator` (new: the real app signed in on the emulators beside a made-up second district, under today's rules and under the district's rules enforced). What broke, and is mended here:
- a refused mastery read (above, row 8's My Math Path): main's newer journey asked for main's line on a student's page;
- a journey that added its own lessons to the fake school without a district, which the teacher's list then left out: the harness's server writes are stamped now, as the server's are.

**R4 must be live before any second district becomes active.** This is a hard line, not a preference. Measured on R2 and R3 without R4, under today's rules, the journey fails: the first district's browsers list and keep the second district's lesson and class, and the administrator's Action Center is refused ("That record belongs to another district"). The order is R4, then the rules and their flag, then the second district's record.

What it found, and what mended it: before R2's last commits, the server's `listSignInAccess` answered the root administrator with every district's students, classes and staff, so a second district's names were on that administrator's pages. No switch of the browser's reaches a server list. R2 now holds that list to the caller's own district (`a35347c67`), and with R2 merged the journey finds nothing of the second district, on any page or in any answer, for the student, the teacher or the administrator.

A draft saved as a student logs out goes out after the sign-out, so with no district. The rules refuse any write with no sign-in, today as before, so no such record is stored.

**What came onto main after the cut (`d9b7ad8b57e4` to `7205e19b4`).** Every Firestore list in `src/` was listed again and held against the rules' inventory (`tests/rules/helpers/districtListQueries.mjs`). No new list runs over a whole collection by role, so the seven sites stand, and no new composite index is needed. The lists that are new or changed go by their owner, and are accepted as they are:
- a teacher's own review of one assignment (`src/platform/preflight/assignmentQuestionReviewStore.js:53`, inventory row 44);
- a student's own answers waiting for the teacher (`src/platform/student/myLateAnswersStore.js:9`, row 45);
- a teacher's open questions, now also counted live (`src/platform/teacher/nextView/waitingReads.js:99`, row 12, the same query);
- a teacher's pending reward requests, which no longer name the class (`src/platform/rewards/classRewardsClient.js:72`, row 22). The inventory still named the class, so the rules test asked a narrower list than the app does. It asks the app's now;
- a student's held evidence, under the roster row (`src/platform/history/evidencePersistence.js:12`), which the parent row's rule covers.

**Box.**
- The switch line is box (a): the January order's step 5, on the owner's yes at release.
- The comment that said the switch ships off is box (c), a comment only.

**The undo** is a release with it off. Off is still proven: in node nothing defines the constant, so every site reads off, and `queriesAskByDistrict.test.mjs` still pins each off branch to today's query.

**A class without `district`, and its students (the restroom lane's switched-on harness; the lead's question, 2026-12-19).** Under R4 an unstamped class leaves the teacher's class list, which asks by district (row 4), and its students' controls go with it. Its students are still listed in the teacher's roster: row 6 asks `grades` by `assignedTeacherEmail`, not by district. So the teacher sees students whose class is missing.

**This is intended, not a gap in R4.** Decision B (`docs/plans/2026-12-13-district-queries-plan.md`, "The decision: B") checks the district on a list only in the role-wide branches. Owner-tied lists, "the teacher's own, by `authorizedTeacherEmails`, `teacherOfRecord` or `assignedTeacherEmail`", go by the owner fields alone. The same page, "Its sites": "Row 6 is owner-tied in the draft and stays as today". `docs/plans/2026-12-13-owner-tied-lists.md`, "The roster row's create": "That freed the roster list (row 6)". The draft rules agree: `teachesStudent()` uses `ownerTiedInCallerDistrict()`, which passes any `list`.

**The real gap is the unstamped class, and R4 already requires it closed:** readiness line 3 READY for `classes` (with `assignments`, `grades` and `studentAssignmentOverrides`), read after a school day. With line 3 at zero, no class leaves the list and the case cannot arise. No fix goes into R4.

**Two stale sentences found while answering.** Neither is changed here, because both belong to other lanes.
- The queries plan, condition 1, still says "Row 6 asks by district under this plan anyway". That contradicts "Its sites", and the code: row 6 has no switch.
- The draft rules' comment above `ownerTiedInCallerDistrict()` still lists "the roster's assignedTeacherEmail" among the branches that keep the full check. That has not been true since the roster row's create was held to its creator.

**Row 8: a list that fails to load says so (the owner's wording, 2026-12-19).** A list whose query fails (an index missing or still building) never leaves a student an empty or silently frozen list, or Firestore's own text. The owner's sentence, verbatim, is one constant, `STUDENT_WORK_LOAD_FAILED` (`src/platform/student/studentErrorWords.js`): "We couldn't load your work. Check your connection and try again. If it keeps happening, tell your teacher."
- **The live assignment listener** (`src/app/shell/useAssignmentListeners.js`) keeps the list it had, still logs, and shows the sentence on every student screen as a `role="alert"` notice (`src/app/student/studentShellViews.jsx`). Never in a teacher's preview. The next snapshot clears it, and so does signing out.
- **My Math Path** passes its mastery failure through `studentErrorSentence`, with the sentence as the fallback. Since the first cut, main already uses `studentErrorSentence` there, so R4 changes the fallback alone; off, it is main's own "Mastery data is unavailable." A teacher's view of the page keeps that line with the switch on: the owner's sentence says "tell your teacher".
- **The sign-in read** is unchanged. It already fails safe: "MathMaster could not load your account … Return to sign in and try again" (`SessionGate`), or the offline sentence.
- **Off:** as today. The code paths are dropped from the off build.
- **Tests:** `tests/platform/studentWorkLoadFailed.test.mjs`, 7 tests. Fourteen mutations, run again on main `7205e19b4`'s code, each turning a test red.
- **`scripts/app-hook-ledger.mjs`** (not in CI) reports the listener effect's code as changed, because it now calls the setter. App has 132 effects before and after, none moved.
- **The ledger:** the hunks are box (b), behind `QUERIES_ASK_BY_DISTRICT`.
- **Left as they are (for the owner):**
  - A class that really had no assignments shows the notice above its empty list.
  - When offline, My Math Path shows the offline sentence instead.
- **As first cut, before the re-cut on main `7205e19b4`** (kept as the record of that cut):
  - **Off:** the App chunk grew by 133 bytes raw (under 0.1 KB gzip).
  - **First load, on (`npm run budget:exact`):** sign-in 133.7 KB, unchanged; student 691.1 → 691.3 KB; teacher 803.4 → 803.5 KB.
  - **Tests and ledger:** 6 tests in `tests/platform/studentWorkLoadFailed.test.mjs`, ten mutations, each turning a test red; the 13 hunks were box (b).
  - **Also left for the owner then, and no longer so:** a teacher viewing a student's My Math Path also read "tell your teacher" (the teacher's view now keeps the plain line, above); My Math Path's practice-history error showed the raw message, outside row 8 (on main it now goes through `studentErrorSentence`).
