# R2: each sign-in given its district, and each request in its caller's own record's district

R2 is the second of the seven switch-on changes (R1 to R7). It is stacked on R1 (`d17e41243`, draft pull request #830). The lead ordered "Cut R2" on 2026-12-19. Cutting R2 is not a yes to merge or release it.

**The owner's go-ahead is G4** ("Switch on the district label on every sign-in", `docs/commercial/owner-decisions.md`). G4 has not been asked yet. The lead recommends yes, when asked. R2 is held until the owner says yes. G4's wording names the sign-in label. It does not name the second switch, `requestDistrictFromAccount`, which the design turns on with it (`docs/plans/2026-12-10-district-claims-design.md`). The question put to the owner should name both.

**What changes.** `functions/shared/districtTenancy.mjs` ships two more switches on:

- `issueDistrictClaim`: every sign-in path adds `district` to the claims it writes, once. This writes to sign-in accounts as people sign in.
  - **Not every existing account gets it at sign-in (audit four, 2026-12-19).** A Google student whose token already says `role: 'student'` with a `studentId` returns at the top of `resolveSignedInRole`, before the branch that labels a linked student. The browser asks `resolveSignedInRole` only for a token with no role or a teacher's (`src/auth/AuthProvider.jsx`), so it is not asked for that student at all. Such students get `district` only from the one-time claims pass (`scripts/backfill-district-claims.mjs`, G5), not at sign-in. The PIN sign-in, teachers, the administrator, and a Google student's first link do get it at sign-in. So the condition `token.district !== wanted.district` in the linked-student branch is never what decides; audit four's mutation M13 of it is equivalent. G4's question should say this, and G5 must follow G4.
- `requestDistrictFromAccount`: a request from a caller with no label reads their own staff record or roster row once (kept a minute per server instance) and is in that record's district. A trigger is in its record's district, through the record's anchor (its class).

**Who sees it.** With one district, nobody, if every class and staff record is already stamped (readiness lines 3 and 14). If one is not, a trigger for a record whose class has no district does not run, and `listClasses` leaves that class out. So the backfill comes first.

**Box.**
- The two switch lines are box (a): G4, held until the owner's yes.
- The comment above them is box (c): a comment only.

**The undo** is a release with both switches off. Labels already written stay, and nothing needs them while `claimRequired` and the rules' flag are off. The off path stays proven: every test that pinned "off as shipped" now stands R2's two switches in as off as well, through `standInDistrictTenancyForTest`, beside a check of what ships. Every table is unchanged byte for byte.
