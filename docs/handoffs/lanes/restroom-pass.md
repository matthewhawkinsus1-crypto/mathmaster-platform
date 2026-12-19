# Lane: restroom pass

Branch `claude/lane-restroom-pass`, cut from the spine `claude/district-platform-phase2` at `311c8132`. Lead: the district-platform lead session.

**Design only.** No app code, functions, rules, indexes, tests or build configuration. The owner said: "a design document with screen pictures and the list of records, for my review. No code until I approve it."

It builds on pull request #775 (`docs/plans/2026-12-10-restroom-pass-design.md` on `claude/restroom-pass-design-20261210`, head `530638e6`). #775 was read and not changed or commented on.

## Done

- `docs/plans/2026-12-16-restroom-pass-district-design.md`:
  - a plain summary;
  - screen pictures;
  - the list of records, with who writes and reads each and how its district is stamped at first write;
  - the neutral pass record and the `hallPass` connector slot;
  - the switch per district and per school, core now and paid by a setting, and its ledger row;
  - visibility for the five audiences, small-number protection and sharing;
  - retention as a per-district setting, deletion with the student and the district;
  - the named list of server functions;
  - the rules change in words;
  - the first-load proof;
  - the build plan;
  - the open questions.
- `docs/plans/assets/restroom-pass/`: 11 static mock-up pages and `mock.css`, loaded by nothing in the app, and 33 pictures, each page at 1366 × 768, 1440 × 900 and 390 × 844. Every picture was looked at before committing. Overflow and cut-off text found on the phone were fixed: the class picker, the label over the navigation, and the full-length admin pages. Made-up names only.

## Revised after the audit's read (2026-12-17)

The audit lane read the design (`docs/plans/2026-12-16-restroom-pass-design-adversarial-read.md` on `claude/lane-rostering-designs` at `7f896d61c`) and found 13 things, F1 to F13. Each was checked against the code before it was acted on.

- **All 13 are fixed in the design.** F10's shared deletion query, which is existing code, is recorded for the identity work. The design's new section "Changed after the audit's read" has one line per finding.
- **The five high ones:**
  - F1: availability needs a known district, and each writer checks that the stamp, the class and the roster row agree;
  - F2: the student reads a new ticket, the counts and tier moved off the request, and the list functions' fields are named;
  - F3: the mark is its own record, never deleted by retention;
  - F4: the nightly job has its own list of every district, names `district` in every query, and deletes even where the pass is off;
  - F5: three floors, fixed whole weeks, the median rounded, once hidden hidden for the year, totals of shown cells only.
- **Function list:**
  - `saveRestroomPassSettings` is removed;
  - `restroomPassState` is widened to teachers;
  - the return fields are named;
  - the actions that keep working when the pass is off are marked;
  - new and listed: the operator script `scripts/set-district-restroom-pass.mjs`;
  - existing functions that change: `setTeacherAccess`, `combineStudentAccounts` (its list only) and `scripts/district-readiness.mjs`.
- **Pictures:** the district counts and district settings pages were redrawn.

## Revised after the audit's second read (2026-12-17)

The second read (the section "Second read", at `4ab044c79`) found F1 to F13 closed, and seven smaller things opened by the fixes (S1 to S7), plus three notes. Each was checked against the code, and each is fixed. They are added to "Changed after the audit's read", with one more found by the lane: the counts picture broke its own floor.

- **S1:** `restroomPassState` makes the three-district check, so no button is offered that will refuse.
- **S2:** it returns no weekly count, so a marked student's answer equals an unmarked student's in a class with no limit.
- **S3:** a mark is never deleted on a class mismatch. The job uses `classIdsOfStudent`, flags the mark, and deletes only after 14 days.
- **S4:** `combineStudentAccounts` copies the mark to the kept account, and refuses while a pass is open.
- **S5:** the job's list is the districts the server knows.
- **S6:** district counts come in fixed four-week blocks, with no overlap, so nothing needs to be stored and holidays hide nothing. This is your new question N15.
- **S7:** a close with stamping off writes no outbox entry; the nightly job writes it once stamping is back on.
- **The three notes:**
  - the ticket's rule compares districts, so N1's narrower choice now needs the label on the sign-in;
  - N14 states the cost of every Home asking the server;
  - an open pass belongs to the current teacher.
- **Picture redrawn:** the district counts page.

## Revised after the audit's third read (2026-12-17)

The verdict, in the section "Third read" at `31898f4f4` on `claude/lane-rostering-designs`: **approve with changes.** Each change was checked against the code or the roles lane's plan before it was made.

1. **Rules in both files.** `firestore.rules` and `firestore.rules.district-draft` get the blocks in one pull request, with the draft's manifest and both isolation tables regenerated. The owner is told that the next release of anything carries them (`scripts/lib/releasePlan.mjs` deploys the rules whenever they differ).
2. **Option A.** Functions 11 to 13 use the roles lane's `requireDistrictAdmin` and `requireSchoolAdmin` and join their named lists. `schoolAdmin` and `schoolAdminOf` are the roles lane's, and so is the `setTeacherAccess` change. Step 6 names the slices it waits for: steps 1 and 2, and section 5. The pass's school field is `school`, and the roles lane's D4 sentence is repeated to the owner.
3. **Row 10** now says "every district the server knows".
4. **The operator script** opens the database through `scripts/lib/districtDataCli.mjs` and writes through `scripts/lib/districtRecordWriter.mjs`.

Also added: a one-page "What you are approving" at the top of the design.

## The build (the owner approved the design on 2026-12-17: "Approve restroom design")

**Base:** the spine at `9db86548d`, merged into this branch as `d1217760` (confirmed by the lead). The lead's rules hold:
- no pull request, merge, deploy or rules deploy;
- nothing to production;
- no function beyond the thirteen named;
- functions 11 to 13 and anything `schoolAdmin` wait for the roles lane;
- the two later functions are not built;
- nothing joins the first load, proved at each step.

### Step 1: the switch, the setting, the offer, the pure rules, the neutral record

**What it adds:**
- **The switch.** `DISTRICT_FEATURES.restroomPass`, off for every district, with its ledger row. Its function list in `districtFeatureGate.mjs` is empty.
- **The setting.**
  - `settings.restroomPass`, default `null`.
  - Its check is `restroomPassSettingsProblems`, in `functions/shared/restroomPassSettings.mjs`, which imports nothing.
  - It is refused while the switch is off.
- **The offer.** `FEATURE_OFFERS` (`restroomPass: 'core'`) and `entitlementProblems` in `districtRecord.mjs`.
- **The pure rules,** in `functions/shared/restroomPass.mjs`:
  - `restroomPassAvailable`: the switch, `stampNewWrites` and `claimRequired` all on;
  - `restroomPassOnForClass`;
  - the class's choices within the district's bounds;
  - the timer;
  - every student sentence, each ending with the in-person line;
  - weeks, limits and tiers;
  - the retention cut-off;
  - the district counts in fixed four-week blocks with the floors.
- **The neutral record,** in `functions/shared/hallPassRecord.mjs`.
- **Two small changes to shared files.**
  - `periodWindow` in `classSchedule.mjs`, so the timer names no single-class field (`singleClassGuard.test.mjs` caught the first version).
  - `SERVER_ASKED_SWITCHES` in `districtLaterScreens.js`: no browser copy holds the switch.

No collection, function, rule, index or screen.

**Tests:**
- **New:** `tests/platform/restroomPassStep1.test.mjs`, 27 tests. Seventeen mutations each turn a test red. The one that stayed green at first (one class is enough) got its own case.
- **Changed, each keeping its behaviour** (the lane's ledger notes, `docs/plans/switch-ledger/notes/restroom-pass.md`):
  - `districtRecord.test.mjs`: the newest feature;
  - `districtLaterScreens.test.mjs`, `districtProfile.test.mjs` and `newTeacherViewDistrict.test.mjs`: the third, server-asked category.

### Step 2: the records, functions 1 to 10, the rules and the operator script

**What it adds:**
- **Ten functions,** in `functions/restroomPassFunctions.js`, with their database work in `functions/lib/restroomPassStore.js`. They are `restroomPassState`, `requestRestroomPass`, `leaveRestroomPassLine`, `markRestroomPassBack`, `listMyRestroomPasses`, `decideRestroomPass`, `saveRestroomPassClassPolicy`, `setRestroomPassStudentStatus`, `listClassRestroomPasses` and the nightly `tidyRestroomPasses`. No other.
  - Seven are behind the switch.
  - The three that only close something work with it off.
  - Every write goes through the district writer, made strict: a record without its district is refused.
  - Anything that starts something needs the switch, stamping and the claim check, and the three districts to agree.
- **Eight rules blocks** in both rules files, one section each.
- **Eight indexes.**
- **The deletion:** the four student collections join `permanentlyDeleteStudent`'s list.
- **The merge:** `combineStudentAccounts` copies the "no limits apply" mark and refuses while a pass is open. Pass history stays with the retired account.
- **The inventory and the data map:** the eight collections.
- **Readiness:** line 15.
- **The operator script** `scripts/set-district-restroom-pass.mjs`, writing through the district record writer.

**Tests:**
- **New:**
  - `tests/platform/restroomPassStep2.test.mjs` (23);
  - `tests/platform/setDistrictRestroomPass.test.mjs` (5);
  - `tests/rules/restroomPassRules.test.mjs` (7, emulator);
  - two merge cases in `tests/integration/studentAccountMerge`.
- **Changed:** the tests that list every function, collection or module gain the new names (the lane's ledger notes).

### Audit two's changes to step 1, and the spine's integration I

- **Merged** the spine at `36e4e2940` (integration I, holding `main` `62d65bd54`, #804 to #807). No conflict to resolve.
- **The browser** (the lead's ruling):
  - the setting's full check moved from the district profile to the district record's check;
  - `SERVER_ASKED_SWITCHES` moved to a test helper;
  - `districtLaterScreens.js` is back as before step 1.
  - Of the whole build, one later chunk differs from the spine's, by 383 bytes of the profile's own entries.
- **Tests:**
  - the 7.4 oracle over generated worlds, with differencing (`restroomPassCountsOracle.test.mjs`);
  - A24 and A8 turned red;
  - A25 is an equivalent mutant (the lane's ledger notes).
- **The nit:** `periodWindow` sits below `resolvePeriodWindow`.

### Audit two's read of step 2, with the lead's rulings

- **(4) The ticket's district check is in `firestore.rules` itself** (design section 10, "even before the general district enforcement"). A student whose typed id is the same in another district, or whose sign-in carries no district, is refused the ticket. The isolation table's three ticket cells for district B went from allowed to refused. No other cell changed, and the draft's manifest did not change.
- **A. The operator script refuses a district of the program's own list**, the current one included, before anything is opened. The server reads such a district's switch, schools and retention from `districtProfileData.mjs`, never from its record, so they change only by a release. The design page's pilot step 3 says so now.
- **B. A bug: class history showed no names.** It read `studentName` or `name`, which real roster rows do not have. It now uses the shared `resolveStudentIdentity`, and the tests' roster rows are in the shape `createStudentAccount` writes.
- **C. The merge's two reads name the district** as well as the student. They read in the retired account's roster row's district, and none at all when the row has no district. A same-typed-id student of another district neither blocks the merge nor has a mark copied (emulator).
- **D. Three more tests, each turning its mutation red:**
  - the closing callables get past the switch when it is off (S04);
  - a teacher handed a class does not see the previous teacher's passes (S11);
  - the strict stamper refuses a record without its district, on its own (S03).

### The bugs found and fixed

The first three were found by step 2's own tests before its push, and fixed in the step 2 commit `69d80ca9`. The fourth was found by audit two.
1. **Closing a pass would always have failed in production.** Leaving the line, "I'm back", Back, Clear and Not back yet updated the records and then read the class's line in the same transaction, and Firestore refuses a read after a write. The line is now read first.
2. **"Clear and approve next" left the line wrong.** It approved a copy of the next student's request, so the line still showed that student waiting and nobody out. It now approves the request itself.
3. **The store and the feature gate could disagree about whether the pass is on.** The store read the switch from the district's profile; the gate reads its own answer. They agree in production, but the store now asks the gate.
4. **Class history showed no student names** (audit two's B, above). Fixed in `bb567786`.

### Step 3: the student's side (the lead's go of 2026-12-17, items 1 to 3; item 4 after the owner's answer to N10 the same day)

- **The check first:** `WorkAtAGlance.jsx` is drawn for every student on Home. App's one path to a student's Home passes `onOpenAttention` unconditionally, and the view draws it in its main return. The teacher's simulator does not, so a teacher's preview never asks.
- **The starter:** `RESTROOM_PASS_MAY_ASK = false`, inline in `WorkAtAGlance.jsx`. As shipped: no call, no fetch, no chunk emitted.
- **When true:** one call to `restroomPassState` after Home draws (an "off" answer is kept an hour), and the card's chunk only if the answer is "on".
- **The card:** #775's states, with the words of `restroomPass.mjs`. It follows its own ticket and the class's line live (numbers only), on the server's clock. The timer screen is its own chunk.
- **States not reachable yet:** S18 and S27 ("closed at the bell") need the server to close a request when class ends. Step 2's job closes it that night, so the card never shows them by guess.
- **No new server function, no rule, no index.** `restroomPassState`'s student answer gained the fields the card needs (the lane's ledger notes).
- **Item 4, the student's own passes this year:** the owner answered N10, "A student should be able to see their own history". The card has a "My passes this year" button. It fetches its own chunk and asks `listMyRestroomPasses` (built in step 2) only when pressed, then lists date, period, time out, and pass or emergency, newest first. There is no total, no count and no comparison, and it sits behind the same off constant. No new function, rule or index.
- **Audit two's read of step 3, with the lead's ruling (in the same delta as item 4):**
  - **The browser journeys run in CI:** a job of their own, `restroom-pass-student`, in `student-runtime-browser-gates.yml`. Its area (`scripts/lib/ciAreas.mjs`) gains `tests/browser/restroomPass*` and the accessibility audit; it already had `src/**` and `functions/shared/**`.
  - **The history's heading is exactly its title**, with no number anywhere in the list outside its rows (a count beside it turns the unit test and the browser journey red).
  - **A pass the teacher gave is never an Emergency pass** in the student's answer (unit), or on the timer after a reload (browser).
  - **Pins:** the "off" answer is kept for exactly an hour (asked once, not again within the hour, asked again after; a failed ask keeps nothing). Escape on the timer changes nothing: the timer stays, focus stays in it, and no "I'm back" is sent.
  - **An Emergency pass after a reload:** `restroomPassState`'s existing answer gains one field, `emergency`, true or false, only when the student has an open pass. It is read from the pass record's `kind`, and is the same for a marked student. The card shows S17 ("Your teacher has been told") from it, so a reload no longer drops to S10. No new function, no rule and no index; the ticket the device reads is unchanged. To make the hour testable, the start now fetches the real client lazily, with itself, unless one is given.
- **Pictures:** `docs/plans/assets/restroom-pass/step3/`, each state at laptop and phone size, the history list, an empty year, a failed load, and an Emergency pass after a reload (54).
- **Gate (worktree, before the push), on `710c10a2`** (the lane after audit two's read, the teacher-given-pass pins, and the spine `8b6042449` merged in with no conflicts): lint, the ledger, build and build:firebase pass. The first-load check is within its baseline. The exact build matches the spine `8b6042449` for sign-in, student Home and teacher Home once hashes are blanked; across the whole build only `WorkAtAGlance` differs (2035 to 2266 bytes), and no chunk of the pass is emitted. The functions are identical to the spine's (282). No rules or index file changed. Platform: 21609 pass. Tools: 2000 pass. Browser journeys and accessibility at both sizes: 580 pass. Audit two CONFIRMED it (row `151572767`); the lead took it onto the spine at `9d869dab1`.

### On paper, for the owner (the lead's ask after step 3, 2026-12-18; no code)

- **Turning the pass on for one district:** `docs/plans/2026-12-18-restroom-pass-turning-on-one-district.md`. Not possible before step 4 (the teacher's side). After it: stamping, the claim check, the deploys, one release with `RESTROOM_PASS_MAY_ASK` true, then the district's switch and schools, then one class. Also what is the owner's to decide, day one for a teacher and a student, and the way back.
- **S18 and S27, "closed at the bell":** `docs/plans/2026-12-18-restroom-pass-closed-at-the-bell-proposal.md`. The smallest change touches one existing function, `restroomPassState`: it closes the caller's own waiting request when passes stop, and answers which state to show. No new function, rule or index. Not built.
- **Audit three's read of the two pages (TAKE WITH CHANGES, row `f13d9b33a`) and the lead's rulings, applied:**
  - The way back now says what is true today. With the district's switch off, neither the student nor the teacher has a screen (`restroomPassState` and `listClassRestroomPasses` are refused), so only the nightly job closes a pass that is out, that night.
  - Step 4's design now carries a named requirement, R-CLOSE: a closing-only path with the switch off. Design only.
  - **Turning off always works now** (the lead's ruling B). `--off` is never refused; the receipt keeps the district's whole pass settings exactly; `--on --restore <receipt>` puts them back after the record's own check. It is operator tool only: `scripts/` and its tests, with design 6.2 and `functions/shared` unchanged. The old refusal test in `setDistrictRestroomPass.test.mjs` is replaced by tests of the new rule.
  - The S18 trigger is "waiting while `notInSession`". The board is read before any write. tx-desoto "would be set".
  - Tests of today's behaviour pin what happens when passes stop with a student waiting, and what the closing actions do with the district's own switch off.
- **Found while checking, fixed with the lead's yes:** with the district's switch off, `restroomPassState` is refused rather than answering "off". So the starter's hour-long "off" never applied there, and every Home would have asked. The starter now keeps that refusal (`districtFeatureOff: 'restroomPass'`) as "off" for the hour; any other failure keeps nothing. Browser-only, with a test.

### Step 4: the teacher's side (the owner's word of 2026-12-18, "Build restroom step 4"; on spine `764c3375a`)

- **The named list, before building** (sent to the lead for the owner): step 4 needs **no new function, no rule and no index**. Four parts need new answer fields on the existing `restroomPassState` (the teacher's answer only):
  - T1: every one of the teacher's classes, with whether the pass may be turned on and why not;
  - T2: the policy in force, and what the district allows, for the class settings form;
  - T3: the server's time;
  - T4: the district's school-year start, for the mark's "Still applies?".
  
  T4 was built first; T1 to T3 followed with the owner's word "All four T1 to T4". "Shared with you" moves to step 6, where shares are first written; the design's build plan says so.
- **Built, behind `RESTROOM_PASS_TEACHER_MAY_ASK = false`** (in `RestroomPassTeacherStarter.jsx`, which `DistrictConnectorBridges.jsx` draws, held equal to the student's `RESTROOM_PASS_MAY_ASK`; its own name because the switch ledger lists each constant once):
  - the strip on every teacher screen, both views: quiet, out with the time counting up, the line in amber with who is next, an Emergency in red, "says they are back". On a laptop it sits at the top; on a phone, just above the new view's bottom rail.
  - the chime, and the Names switch: no name anywhere with it off, and never a name in the tab title.
  - the line: Approve, refused over the limit with the server's words and "Approve anyway"; Not now; Clear and approve next.
  - Back, Clear, Not back yet, Give a pass (counted only when chosen), the "no limits apply" mark, and the class's history.
  
  Names come from the roster the teacher's screen already holds. Every change is a step 2 callable; the live reads are the two the rules allow the class's current teacher (open passes, marks; the marks query is now pinned in `tests/rules`).
- **R-CLOSE, by direct reads** (the lead's route and conditions):
  - With the district's switch off, or a class turned off, the teacher's start reads each of the teacher's other classes once (`readOpenRequests`, the rules' own list of open passes). The empty result is kept the hour. It is in the lazy chunk, behind the constant.
  - A class with a student still out is followed only to mark them back; with every class closing, the strip says "The restroom pass is off. Still out: …". There is no line, no Give a pass, no mark and no history.
- **The rules, tightened (the lead's yes):** a class's open passes are read only by its current teacher, signed in to the class's own district (the ticket rule's district check). Before, the email alone was enough, even signed in to another district or with no district. The teacher's queries ask the sign-in's own district, read from its token; with none, nothing is read. **It takes effect only when the owner deploys the rules through the release tool.** `tests/rules/restroomPassRules.test.mjs` pins seven cases: the class's teacher reads; another teacher, the same address in another district (asking this district: refused; asking its own: finds nothing), no district, a student, the administrator and nobody signed in are refused; and a query that does not ask the district is refused.
- **The other four tightened too (the lead's ruling, its own commit):** a class's settings, its line, a student's weekly status and the mark are now read only in the sign-in's own district, by the teacher and the student paths alike. A class's settings and line may still be asked for before they exist; a sign-in with no district is refused. Every such record carries its district from its first write: the strict writer refuses a record without one, pinned through every writer in `restroomPassStep2.test.mjs`. The browser's reads match, so no query is refused: the marks list asks the district, and the student's start reads nothing at all when the sign-in has no district (the card stays off). **It takes effect only when the owner deploys the rules through the release tool.**
- **T4, built (the owner's yes of 2026-12-18, "I approve the t4 teacher changes"):** the teacher's `restroomPassState` answer, with the pass on, names `schoolYear`. It comes from one helper (`markSchoolYear`), shared with the mark's confirm, so the two cannot disagree; pinned across the summer date in the district's time zone. Off, and the student's answer, are unchanged. On the strip, a mark confirmed for an earlier year asks "Still applies?" with "Yes, still applies" (`confirmMark`, a step 2 action); it is never asked without the server's year.
- **T1 to T3, built (the owner's word of 2026-12-18, "All four T1 to T4"; the plan is `docs/plans/2026-12-18-restroom-pass-class-settings-design-note.md`):** new fields on the teacher's `restroomPassState` answer only. No new function, input, rule or index.
  - **T1, `classStates`:** one entry per class whose teacher of record is the caller, in the caller's own district only: `{ classId, enabled, mayTurnOn, why, policy }`. `enabled` is `restroomPassOnForClass`. `mayTurnOn` is the district's school list. `why` is one plain sentence, or null.
  - **T2, `policy` and `allowed`:** each class's settings in force, in exactly the fields `saveRestroomPassClassPolicy` accepts; and the district's rules: whether a weekly limit and passes (tiers) are allowed, the bounds of each number, and the no-pass minutes and periods. A stored setting the district's rules no longer allow reads as the district's own values, off, with a `why`.
  - **T3, `at`:** the server's time. The strip's time out is worked out on it.
  - **Off is today's answer:** with the district's pass unavailable, or none of the teacher's classes able to be turned on, the answer is exactly `{ on: false, classes: [] }`. `schoolYear` (T4) still comes only with a class on. The student's answer is unchanged, and its key set is now pinned.
  - **Never:** another teacher's class, a class of another district or with no district, or anything of a student.
  - **The class settings form**, in More (and, with no class on, the strip's only button): on or off; a weekly limit, only where the district allows one; passes (tiers), only where allowed; how many out at once and the two reminders, each within the answer's bounds; the nudge; "today is different" (closed today, or open now) for the class's period. A class that may not be turned on shows its switch disabled with `why`, and no Save. It saves through `saveRestroomPassClassPolicy` (step 2), and the server's refusal is shown in its own words. After a save the answer is asked again; nothing is kept in the browser.
  - **The quiet strip:** with no class on but one that may be turned on, the strip says "Restroom pass: off for your classes" and offers only Class settings.
  - **One limit to name:** "today is different" uses the device's date (at the server's time). A teacher whose device is set to another time zone than the district's could save it for the wrong day; the server then ignores it. The district's own date would be a fifth field, so it is not added without the lead's word.
- **Tests:**
  - `restroomPassStep4.test.mjs`: no first load reaches the strip; the constant and its branch; the two constants equal; every strip state; Names off; the tab; the teacher's start, with the quiet strip only when a class may be turned on; the callables (step 2's, now with `saveRestroomPassClassPolicy`); the CI wiring; every choice the form offers, in four kinds of district, checked against the server's own check (over a thousand); the clock on the server's time. Mutations turn it red.
  - `restroomPassStep2.test.mjs`: T1 to T3's answer exactly, for a class on, one whose school is off, one whose stored setting the district no longer allows, another teacher's, another district's and one with no district; the key sets pinned, the student's included; another teacher and another district learn nothing; off is today's answer; each class's settings save back unchanged.
  - `tests/browser/restroomPassTeacher.mjs`: 460 checks at both sizes, including R-CLOSE, the class settings (turn a class on and off, a refusal in the server's words, a class that may not be turned on, Tab through the form, axe) and a journey with a student's card on one stand-in server. It runs in CI in the restroom pass job.
- **Pictures:** `docs/plans/assets/restroom-pass/step4/` (43), with the class settings at laptop and phone widths (`class-settings-*`, `strip-settings-only-*`).

### Steps 5 and 6, and the pilot (design only, the lead's order of 2026-12-18)

- `docs/plans/2026-12-18-restroom-pass-steps-5-6-and-the-pilot.md`, for the owner:
  - step 5 needs nothing new from the server;
  - step 6 needs functions 11 to 13, with their inputs and answers named, and one teacher answer field, `sharedWithMe`; no rule and no index;
  - the smallest pilot needs neither step, and lacks only steps outside the pass's code, with the claim check (Tue 19 Jan at the earliest) as the date that decides.
- Nothing built. The turning-on page now records step 4 as on the spine.

## Other work for the lead: the Late Pass (LP1, LP2)

The lead's order of 2026-12-18 covers sections 1 and 2 of
`docs/plans/2026-12-18-five-classroom-faults.md`. The owner said "Accept all
suggestions" at about 16:10 UTC, and "Build finishLatePass" at about 19:15
UTC. Both are built on `main` as patches, not on the spine, and are carried
in `slice-patches/` here.

**LP1, a second Late Pass on one assignment: `slice-patches/LP1.patch`.**

- Base `main` `33782fbd1`, commit `d5c99c54`, tree `34f99f8c4`, sha256
  `a6341c03…`. The patch applies with `git am` and rebuilds that tree.
- It works through the class setting `perAssignment`, 1 or 2. The default
  is 1, the old rule, so every class behaves as today.
- One new input on an existing function: `setLatePassClassPolicy.perAssignment`
  (the lead's yes). The teacher's settings gain the select "Uses on one
  assignment".
- The ledger notes are in `docs/plans/switch-ledger/notes/late-pass-lp1.md`.
- The gate on that tree:
  - lint 0, ledger clean, build 0, first load within baseline,
    build:firebase 0;
  - 268 functions, every definition identical to `main`'s;
  - tools 2000/0, rules 389/0, platform 21,326/0 (3 skipped).
- 22 mutations, 21 red. The green one changes nothing.

Audit two: TAKE, nothing owed (row `9821fc209`).

**LP2, "I'm done" (`finishLatePass`): `slice-patches/LP2.patch`, on `main`.**

- Re-cut on 2026-12-19 on `main` `a53a3ab0` (#821 LP1, #822 and #823
  merged), after audit two's TAKE WITH CHANGES (row `bf5ff48e1`).
- All three changes are made: the ledger is re-recorded on `main`; a test
  that the student comes only from the verified token; a test that a later
  pre-pass cutoff is kept.
- `git am` on `main` gives tree `46fd6019b`; this lane's commit is
  `225f10f6`. sha256 `ff062acb…`.
- The earlier cuts (`f944aa691` on LP1, `4f2eca261` on `3a99478de`) are replaced.
- It is behind `LATE_PASS_FINISH`, false as shipped. Off, it refuses before
  any read, draws no button, and writes nothing.
- The new function is `finishLatePass({ assignmentId })`, as named to the
  lead.
- The ledger notes, with what is and isn't proven for Classroom, are in
  `docs/plans/switch-ledger/notes/late-pass-lp2.md`.
- The gate on that tree:
  - lint 0, ledger clean, build 0, first load within baseline,
    build:firebase 0;
  - against `main` `a53a3ab0`: one function added (`finishLatePass`);
  - tools 2000/0, rules 398/0, platform 21,403/0 (3 skipped);
  - every check in CI's "Tool tests, audits, builds and lint" job that a lane
    gate did not run (17, `audit:theme-colors` among them): all 0;
  - classroom-push-drain emulator 6/0, callable-isolation emulator 5/0.
- 16 mutations; the one that stayed green is closed with a new test case.

## Other work for the lead: R3 and R4 switched on, in CI

The lead's order of 2026-12-19: no CI browser harness defined the two
district switch constants, so CI never ran R3 (the browser carries the
district) or R4 (the role-wide lists ask by district) switched on.

**`slice-patches/DISTRICT-SWITCHES-ON.patch`**, test only.

- Re-cut on 2026-12-19 on the readiness lane's new heads: R1′ `c1437b11` on
  `main` `0b74d2eb`, then R2 `2a08b87a`, R3 `673274cd` and R4 `3fadde65`
  (tree `a99a9f1b`), from `slice-patches/` on
  `claude/lane-first-release-readiness` (`9be88a36`).
- Apply R1 to R4 on `0b74d2eb`, then this. That gives tree `67634e5f9`.
  sha256 `719d9225…`.
- Audit four's change (TAKE WITH CHANGES, row `ada5544c7`) is in: a root
  administrator of district A is driven (check 5b). Their whole grade list
  must ask by district, and audit four's D8 (that filter removed) goes red.

**What it adds:**

- `tests/browser/districtSwitchesOn/`. The real app is built with both
  constants defined true; no committed value changes. Only
  `src/firebaseApp.js` is swapped, for a demo- app on the Auth emulator.
- It runs against the Auth and Firestore emulators with a byte copy of the
  rules. `--rules <file> --enforced` runs another rules file with
  `platformFlags/districtTenancy` enforced.
- A job `district-switches-on` in `student-teacher-journeys.yml`.
- An `AREA_PARTS` entry: it runs alone when only its harness,
  `firestore.rules` or `vite.config.js` changes, and with the whole
  workflow on any change to `src/`.
- `npm run test:district-switches-on:emulator`.
- `tests/platform/districtSwitchesOnHarness.test.mjs`, which holds the
  wiring.

Nothing under `src/` or `functions/` changes.

**What it proves.** District A's teacher and student see A's records, and
nothing of district B or a record with no district. District B's teacher sees
none of A's records. R3's write carries the caller's district, and none
without a claim. Under the promoted rules with enforcement on, district B's
direct read of district A's records is refused.

What it does not prove: under today's rules, B is kept out by the query
filter and by ownership, not by the rules. CI does not run the enforced leg
until RULESPROMO is on `main`. The journey's header says both, and names the
faked callables.

**Gate on `67634e5f9`** (one gate, on the final head):

- lint 0, ledger 0, build 0, first load within baseline, build:firebase 0;
- 269 functions, identical;
- 0 files changed outside the tests, the CI routing, the workflow and
  `package.json`;
- tools 2000/0, rules 400/0, platform 21,509/0 (3 skipped);
- all 17 extra steps of CI's tools job: 0;
- the journey: today's rules 20 ok; the promoted rules, enforced, 22 ok
  (rules sha256 `6e252f14…`; the draft is unchanged on `0b74d2eb`, and R1 to
  R4 touch no rules file); switches built off, it fails, 13 FAIL.

Five mutations, each red: the district filter removed from row 4 (classes),
row 8 (the student's assignments), row 1 (fetchAssignments) or the root
administrator's whole grade list (D8), and R3's field dropped from
`saveTeacherTopicStyle`.

**Found:** under R4, a class with no district and its controls leave the
teacher's lists, but its student stays, because the roster is owner-tied. R4's
notes now say this is intended under decision B. The journey holds it as it
is.

## Owed

- Functions 11 to 13, and anything for `schoolAdmin`, wait until the lead says the roles lane's slices are in.
- The two later functions are not built.
- The teacher's screens wait for the lead's word.

## Open questions for the owner

These are in section 13 of the design.

**From #775, not answered** (the design keeps #775's recommended defaults):
1. Emergencies.
2. Numbers-only line.
3. The nudge.
4. The weekly limit.
5. Pausing.
6. Pattern evidence.

Also not answered: 9 to 23.

**New:**
- N1 (revised): stamping on and districts known rather than assumed (`claimRequired`, or a pass-only check) before the pass is on anywhere, the January pilot included.
- N2: there is no school administrator role (the roles design says "no campus admin in version 1").
- N3: classes do not yet carry a school, so per school is "all" or "none" for now.
- N4: no browser read of pass records for the root administrator.
- N5: the summer delete date, recommended July 1.
- N6 (revised): names for district administrators: recommended never (the setting is dropped).
- N7: log every administrator view.
- N8: how long a share can last.
- N9: #775's Securly rule ("one pass system per district").
- N10: a student's own history list.
- N11 (new): after a hand-over, the new teacher sees only passes taken under them.
- N12 (new): the mark stays at a new school year, and the teacher is asked "Still applies?".
- N13 (new): emergencies told to an outside system only if its connector asks; the teacher's email is sent.
- N14 (new): one Hosting release turns on the first district (`RESTROOM_PASS_MAY_ASK`). After that, about one call per person per hour of use.
- N15 (new): district counts in fixed four-week blocks.

## Checks run before push

**At the first push (`d5e6c617`),** on the tree pushed with the design, with the new files in place and nothing else changed:

- **`npm ci`:** passed.
- **`npm run lint`:** exit 0, warnings only.
- **`npm run test:platform`, the whole suite, which includes every test that reads documents:**
  - **First run:** 17,482 passed, 3 skipped. 335 test files failed for one reason: the backend's own packages (`functions/node_modules`) were not installed in this container ("Cannot find module 'firebase-functions/logger'").
  - **After `npm ci` in `functions/`:** those 335 files were run again, and all 3,847 of their tests passed, 0 failed.

  Neither the design nor the pictures touch anything those tests read.

**After the audit's revision,** on the tree pushed with it (`functions/node_modules` installed this time):

- **`npm run lint`:** exit 0, warnings only.
- **`npm run test:platform`, the whole suite:** 21,379 tests; 21,376 passed, 0 failed, 3 skipped.

**After the second read's revision:**

- **`npm run lint`:** exit 0.
- **`npm run test:platform`, the whole suite:** 21,379 tests; 21,376 passed, 0 failed, 3 skipped.

**After the third read's revision:**

- **`npm run lint`:** exit 0.
- **`npm run test:platform`, the whole suite:** 21,379 tests; 21,376 passed, 0 failed, 3 skipped.

**Step 2,** on the tree pushed with it, in a separate worktree:

- **`npm run lint`:** exit 0, warnings only.
- **`npm run ledger:switches`:** every hunk has a box, none is unexplained, none of this branch's recorded hunks is gone.
- **`node scripts/functions-manifest.mjs --compare 2922726a`:** exactly the ten new functions added. No existing function's definition changed.
- **First load:** `npm run build`, `npm run build:firebase` and `npm run check:first-load` passed ("within baseline").
  - Exact builds of step 1 (`2922726a`) and step 2 were made with a fixed stamp. Sign-in, the student's Home and the teacher's Home are identical file for file once hashes are blanked: 0 bytes changed.
- **`npm run test:platform`, the whole suite:** 21,467 tests; 21,464 passed, 0 failed, 3 skipped.
- **`tests/tools`:** 2,001 tests; 2,000 passed, 0 failed, 1 skipped.
- **The emulator suites:**
  - `npm run test:rules`: 413 passed, 0 failed;
  - the account merge: 6 passed;
  - the student deletion: 50 passed;
  - the student purge: 29 passed;
  - the break rehearsal: 31 passed;
  - the two-district rehearsal: 28 passed;
  - district readiness: 9 passed;
  - the callable isolation tables: they match.
- **The operator script** against the Firestore emulator: on with its schools and retention, then off. The district's settings came back exactly as they were.
