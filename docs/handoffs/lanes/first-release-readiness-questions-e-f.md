# Break calendar, lead questions E and F: answers from the code

Questions from `docs/plans/2026-12-21-break-calendar.md` (section 6, "Questions for the lead") on the spine, `claude/district-platform-phase2`. Answered from the code on the stack's draft heads: R1 `claude/pr-district-r1` (1fa582942fbb), R2 `claude/pr-district-r2` (fb7600a53471), R3 `claude/pr-district-r3` (6e2c8fa433fd). This note changes no code.

**How to read the marks.** *Read* means I read the code or page and give the line. *Checked with git* means I confirmed it with a git command, such as a diff between two heads. I ran **no** test, emulator or script for this note. Nothing here was run against any project.

## E. May re-rostering start right after the purge, before R2?

**Short answer: yes, by the code.** Suppose the administrator creates a real student after R1 is live and the first district record exists, but before R2. That student ends up with nothing missing that R2 or the planned claims backfill does not later give. The one condition is that R1 really is live when each student is created. A row made before R1 is not stamped. The step-8 backfill would then have to label it.

**1. The student's records are stamped when they are made, under R1 alone.** *Read.*
- `createStudentAccount` is wrapped in `withCallerDistrict` (`functions/accountsFunctions.js:868`). It gets its stamp once (`:998`, `districtStampFor(request.auth)`). It then writes all three of its records through that stamp in one batch:
  - the roster row `grades/{id}` (`:999`);
  - the sign-in key `studentAliases/{key}` (`:1019`);
  - the audit line (`:1024`).
- With R2 off, the stamp's district is `callerDistrictId(auth)`. That is the path `districtStamper` → `requestDistrict` → `callerDistrictId` (`functions/shared/districtTenancy.mjs` on R2: `:468` and `:507-511`). The administrator's sign-in has no district label. So `callerDistrictId` gives the current district (`districtTenancy.mjs:276-289` on R1). `stampNewWrites` is on in R1 (`:56`).
- The "Paste a list" screen sends each row to the same `createStudentAccount` (`src/components/admin/PastedRosterDialog.jsx:137`). It is stamped the same way. Its switch `PASTED_LIST_ROSTERING` is still off in R1 (`src/platform/admin/pastedRosterSwitch.js:10`); that is question A, not this one.
- After the batch, `inviteStudentToClassLiveChallengeSafely` runs (`:1061`). I did not follow what it writes. *Not read.*
- So the student's records do not need the step-8 backfill, and no backfill would label them differently. The step-8 backfill is for rows made before R1.

**2. Creating a student makes no sign-in account and gives no label.** *Read.*
- `createStudentAccount` writes no Auth account and no claims; nothing between `:868` and `:1072` calls `createUser` or `assignClaims`.
- The student's sign-in account is made at their **first** sign-in, in `studentSignIn`. If the account does not exist, it is created (`:578`). Then come `assignClaims(uid, claims, record)` (`:573` or `:579`) and `mintSignInToken(uid, claims, record)` (`:582`). `record` is the stamped roster row.
- Both functions go through `signInClaimsFor` (`functions/functionsCommon.js:595-604`). That is `signInClaims` (`districtTenancy.mjs:324-343` on R1). With `issueDistrictClaim` off (R1, `:63`) it returns the claims as given, with no label. With it on (R2) it adds `district` from the record (`accountDistrictId(record)`, `:337-342`).
- So the label depends only on **when the student first signs in**, not on when they were created. First sign-in after R2: they get the label at once, from the stamped row. Every later sign-in re-writes the claims the same way (`:573`).

**3. A student who signs in between creation and R2.** *Read.*
- That student's account gets claims with no label. The claims backfill gives it one. It is planned for step 11, after R3 (critical path page, step 11; demo page, step 11).
- The backfill takes any account with a role and no district. It reads the account's own record (`grades/{studentId}` for a student), and sets `signInClaims(claims, record)`: every claim kept, plus `district`. See `scripts/lib/districtClaimsBackfill.mjs`, header lines 9-35 and `recordPathFor`.
- The stamped row is what it reads, so it gives the right district. The one-hour wait before the nine collections (step 12) covers that student's open sign-in.
- **Not verified:** whether a session that began from a custom token keeps the token's own label-less claims past the hourly refresh. The code comment at `functions/functionsCommon.js:599-601` says "Claims inside the token win over the account's for as long as that session lasts". A signing-in student in the break is the only case this touches. After the purge there are no students, and first sign-ins are 5 January, after R2. The way out is the same as for every account today: sign in again.

**4. What the student's own browser writes.** *Read.* This is the same for every student, not only one made before R2.
- Before R3, the browser writes no `district` (`src/platform/district/browserCarriesDistrict.js:8-19`; R3 turns it on, `:43`).
- So drafts and other browser-written records from any student's sign-in before R3 carry none. They are what the "nine collections" backfill (step 12) is for.
- The date a student was created changes nothing here. It only matters whether they sign in before R3.

**5. What R2's own checks need.** *Read.*
- R2's "needs first" is readiness line 14 READY "and covers the staff records (classes, `classJoinCodes`, `teacherDirectory`)" (critical path page, step 9). Roster rows are not on line 14.
- So students made before R2 neither help nor block line 14.
- They do count in readiness line 3 for `grades` and `studentAliases`. Stamped as in point 1, they read READY there.

**What the page's own reason allows.** The critical path page (step 5) gives two reasons for "after step 9": the stamp comes from R1, and the label comes from R2 *at first sign-in*. The code agrees with both. But neither reason needs the *creation* to wait for R2. Only first sign-in must come after R2, or be covered by the claims backfill.

**Risks of starting early (for the lead to weigh, not code).**
- **(a)** If R2 is held back, every student is still made. Nothing has to be undone. A mistaken row is still purged with `purge-students --students-file` (critical path page, step 5).
- **(b)** If R1 is turned back after students are made, rows made while it was off are unstamped. The step-8 backfill must then be run again before R2.
- **(c)** The demo page's step 9a also says to have "a made-up class of a real class's size" sign in first. That is a check on the sign-in path. It fits after R2 whichever day the rows are made.

## F. What does "the night after R2" gate?

**Short answer: by the code it gates nothing in R3. It is a watch on R2 itself.** R3 could follow R2 the same day. Whether it should is a choice about attributing a fault, not a dependency in the code. It also needs the lead's question B (two releases in one day) answered yes.

**1. Where the night comes from.** *Read.*
- The break plan, step 27: "let the scheduled jobs run for a day" (`docs/plans/2026-12-12-fresh-start-break-plan.md:97`).
- The demo page puts that night in R2's row, in the "how long" column: "2 to 3 hours, then **overnight**". The row's check-it-took column is G 27's made-up class (`docs/plans/2026-12-17-demo-district-before-january.md:199`). Its table of waits says: "G 27 'let the scheduled jobs run for a day': **Stays (one night)**. Some jobs run only on their own schedule" (`:227`).
- The critical path page lists the night as the last item of R2's "needs first" (step 9). That reads as a precondition of R2 itself, which cannot be right: a night *after* R2 cannot be needed *before* R2.
- R3's own row needs only "Step 9 live" (critical path page, step 10). The demo page says "R2 live, so new sign-ins carry the label" (`demo page :201`).
- **So by the pages, the night is R2's own check that it took. No page names it as R3's precondition.** The calendar's reading, that it gates R3, is a choice that keeps the "one release, then look" rhythm.

**2. What R3 needs, by the code.** *Read; the file list checked with git.*
- R3's change (`git diff --stat` from R2 to R3) is only the browser and the build: `src/platform/district/browserCarriesDistrict.js`, `src/firebase.js`, `vite.config.js`, one test, and ledger and notes. No function, rule or job changes.
- The one thing R3 reads is the label in the signed-in person's own token: `user.getIdTokenResult()` then `result.claims.district` (`browserCarriesDistrict.js:119-121`). With no label it adds nothing: "no district, no field, never a guess" (`:17-18`).
- So R3 needs R2's `issueDistrictClaim` live, so that new sign-ins carry the label. It reads nothing a scheduled job writes, and waits on no job's period.

**3. What the night watches.** *Read.*
- In R2, the jobs' passes run under `requestDistrictFromAccount`.
- `requestDistrict` (`districtTenancy.mjs:467-478` on R2) gives a pass its own district from the request context. Outside any request, it falls back to `callerDistrictId` as before.
- Some jobs run only at their own hour. So a fault R2 caused in one of them would show only after it ran. That is the night's purpose.
- It watches R2. R3 does not touch the jobs, and it would not change what the jobs do that night.

**4. If R2 has to be turned back after R3 is out.** *Read.*
- R3's records carry `district` only while the token has one. After R2 is turned back, new tokens have no label, so the browser adds none.
- The rules in force today accept records with and without `district` (R3's notes, `docs/plans/switch-ledger/notes/r3-browser-carries-district.md`, "Who sees it"; `tests/rules/browserCarriesDistrictRules.test.mjs`). So R3 being live does not block turning R2 back.
- The cost of the same day is diagnosis. A fault seen the next morning could be R2's or R3's. Only R2 touches the server, so it is the likelier one.

**What I would tell the calendar.** The night after R2 gates **reading the jobs' records the next morning**, the check that R2 took. R3 may go the same evening if two releases a day are allowed (question B). If they are not, R3 is the next day anyway, and the night costs nothing extra.
