# R4: the role-wide lists ask by district

R4 is the fourth of the seven switch-on changes (R1 to R7). It is stacked on R3. The lead ordered "Cut R2, R3 and R4" on 2026-12-19. Cutting R4 is not a yes to merge or release it.

**The owner's yes.** R4 is step 5 of the January order, in the first school week, before the rules check districts. The owner says yes at its release. It has no G number, and the yes is not given yet. R4 is held until it is.

**What changes.** `QUERIES_ASK_BY_DISTRICT` in `src/platform/district/browserCarriesDistrict.js` ships on. The production build (`vite.config.js`) turns it into the constant `globalThis.__QUERIES_ASK_BY_DISTRICT__`. The seven role-wide lists (`docs/plans/2026-12-13-district-queries-plan.md`, rows 1-5, 7 and 8) then ask `where('district', '==', <the token's district>)`, and only when the token carries one. Session hydration waits for the token to be read first.

**Who sees it.** Nobody, if every record those lists read carries `district`. A record without it drops out of the list silently. So R4 needs readiness line 3 READY for `assignments`, `classes`, `grades` and `studentAssignmentOverrides`, read after a school day. From the day R4 goes on until the rules check districts, line 3 is read every school day. Rows 7 and 8 need their composite indexes (in `firestore.indexes.json` since #805) built first. The emulator does not check indexes. Row 8's "could not load" screens are the owner's wording and are not built.

**The first load.** Measured with `npm run budget:exact`, R4 against R3: sign-in and student unchanged; the teacher's 803.3 → 803.4 KB gzip, within the baseline.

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
