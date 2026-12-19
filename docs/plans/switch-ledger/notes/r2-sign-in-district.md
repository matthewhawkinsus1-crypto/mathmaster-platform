# R2: each sign-in given its district, and each request in its caller's own record's district

R2 is the second of the seven switch-on changes (R1 to R7). It is stacked on R1 (`d17e41243`, draft pull request #830). The lead ordered "Cut R2" on 2026-12-19. Cutting R2 is not a yes to merge or release it.

**The owner's go-ahead is G4** ("Switch on the district label on every sign-in", `docs/commercial/owner-decisions.md`). G4 has not been asked yet. The lead recommends yes, when asked. R2 is held until the owner says yes. G4's wording names the sign-in label. It does not name the second switch, `requestDistrictFromAccount`, which the design turns on with it (`docs/plans/2026-12-10-district-claims-design.md`). The question put to the owner should name both.

**What changes.** `functions/shared/districtTenancy.mjs` ships two more switches on:

- `issueDistrictClaim`: every sign-in path adds `district` to the claims it writes, once. This writes to sign-in accounts as people sign in.
  - **Not every existing account gets it at sign-in (audit four, 2026-12-19).** A Google student whose token already says `role: 'student'` with a `studentId` returns at the top of `resolveSignedInRole`, before the branch that labels a linked student. The browser asks `resolveSignedInRole` only for a token with no role or a teacher's (`src/auth/AuthProvider.jsx`), so it is not asked for that student at all. Such students get `district` only from the one-time claims pass (`scripts/backfill-district-claims.mjs`, G5), not at sign-in. The PIN sign-in, teachers, the administrator, and a Google student's first link do get it at sign-in. So the condition `token.district !== wanted.district` in the linked-student branch is never what decides; audit four's mutation M13 of it is equivalent. G4's question should say this, and G5 must follow G4.
- `requestDistrictFromAccount`: a request from a caller with no label reads their own staff record or roster row once (kept a minute per server instance) and is in that record's district. A trigger is in its record's district, through the record's anchor (its class).

**A student's district is their class's (audit four's verdict; the lead's ruling, 2026-12-19).** A teacher can write a roster row's `district` from a browser (the "KNOWN GAP" in `tests/rules/districtStampRules.test.mjs`). Only the server can write a class's `district`: `tests/rules/classDistrictServerOnly.test.mjs` proves this for every role below root administrator, under today's rules and the draft. So with either R2 switch on, wherever a student's own record decides a district, the district comes from the student's class: `studentRecordFromClass` in `functions/lib/districtRequest.js`. That covers the wrapper's read of the caller's own record, the PIN sign-in, a linked Google student's sign-in and `linkGoogleAccount`. It reads the same anchor, and keeps the same reads for a minute, as a grade's trigger. It fails safe and never guesses:
- A student in no class, whose class is missing or has no district, or whose classes disagree, is refused: "This student's class is not assigned to a district yet. Ask your teacher."
- With `refuseInactiveDistrict` on (gap 12, off as shipped), a student whose class's district is not active is refused as such: "Your district cannot use MathMaster right now. Please contact your school." This check comes before the unknown-district check, as `signInClaimsFor` orders them for a teacher.
- A student whose class names a district the platform does not know is refused as any record naming one is: "This account is not assigned to a district." (`accountDistrictId`, the same code and words).
- A roster row that names another district than its class is refused: "This student's roster record and class name different districts. Ask your teacher."
- With both switches off, the record is used as read and no class is read. The roster read keeps its three-field mask.

**A failed read of the caller's own record answers `unavailable` (audit four's addendum).** The answer is "Your account's record could not be read just now. Try again.", not "This account is not assigned to a district." Nothing is kept, so the next call reads again. A refusal from `studentRecordFromClass` reaches the caller as it is. With `requestDistrictFromAccount` off, nothing is read, so nothing changes.

**Who sees it.** With one district, nobody, if every class, class code and staff record and every student is already stamped and in a stamped class (readiness lines 3, 12, 14 and 16). If not:
- a trigger for a record whose class has no district does not run. That covers the grade triggers, Classroom sync included;
- `listClasses` leaves that class out;
- a student in a class with no district cannot sign in.
So the backfill comes first, and readiness lines 3, 12, 14 and 16 must read READY before the release. Line 16 ("roster in a class without a district") is its own patch on main (`slice-patches/LINE16.patch`).

**What G4's question to the owner should say.**
- R2 turns on two switches: the label on every sign-in (`issueDistrictClaim`) and each request read in its caller's own record's district (`requestDistrictFromAccount`).
- With R2 on, a class with no district stops its grade triggers, Classroom sync included, and its students cannot sign in. So readiness lines 3, 12, 14 and 16 must be READY first.
- Google-linked students who are already signed in get the label only by linking again or through the claims backfill (G5), so G5 follows G4.

**It depends on the faults lane's UNISSUED-DISTRICT** (#839, merged; on main at `0b74d2ebecd7`), the up-front refusal, in three functions, of a label naming a district the platform has not issued. R2 does not repeat it. Release R2 only on a main that has #839.

**Box.**
- The two switch lines are box (a): G4, held until the owner's yes.
- The comment above them is box (c): a comment only.
- The server changes for a student's district from their class, and for the `unavailable` answer, are box (b): they do nothing unless an R2 switch is on.

**The undo** is a release with both switches off. Labels already written stay, and nothing needs them while `claimRequired` and the rules' flag are off. The off path stays proven: every test that pinned "off as shipped" now stands R2's two switches in as off as well, through `standInDistrictTenancyForTest`, beside a check of what ships. Every table is unchanged byte for byte.
