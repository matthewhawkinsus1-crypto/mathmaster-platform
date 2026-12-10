# Lane status: privacy, security and commercial documents

Branch `claude/lane-privacy-security-docs`, cut from `claude/district-platform-phase2`.
This lane writes documents (under `docs/commercial/` and `docs/security/`) and read-only scripts. It changes no program code.

Last updated: 2026-12-10.

Continued by a successor session from 2026-12-10 (taken over at commit bc7d8940).

## Found: needs the lead's attention

Nothing here was fixed; this lane does not change program code. Most serious first.

1. **AI requests are not screened.** *(Half closed after the 13:19 merge: a district can now turn AI off, `aiAssist`, `functions/shared/districtFeatures.mjs:39`, refused at `functions/authoringFunctions.js:255` and `functions/entry.js:207`; the documents say so.)* The three functions that call an AI provider send whatever text a signed-in teacher's browser supplies (`functions/authoringFunctions.js:327`, `:342`, `authorAssignmentWithAI` and `repairAssignmentQuestionWithAI`; `functions/entry.js:209`, `authorHonorsAssignmentWithGemini`). The program itself builds that text from lesson content only, and a test holds that; but a teacher's free-text note, or a student's name written into a question, goes to the provider as typed. What remains: the free text is not screened. Not a leak the program causes.
2. **Closed, confirmed 2026-12-10 after merging the lead branch:** the Gemini path's AI audit records are now stamped with a district (`functions/entry.js:252` and `:313` write `assignmentAiAudit` through `stamp(...)`). Kept here so the numbering below stays stable.
3. **Teachers' Google Classroom permissions (OAuth refresh tokens) are stored as plain fields** in `teacherIntegrations/{uid}.googleTokens` (`saveTeacherTokens`, `functions/lib/classroom.js:164-189`). The collection is server-only in the rules (`firestore.rules:2593`) and Google encrypts the database at rest, so this is not open; but anyone with database access in the Google console can read working tokens to teachers' Classroom and Drive. A security questionnaire asks about this ("is sensitive data encrypted in storage beyond the provider's default"). Low urgency, worth a decision.
4. **The district's conduct form is public.** *(Updated after the 13:19 merge: the form's id is no longer a constant in the tracker; it is the setting `disciplineForm` in the district's profile data, `functions/shared/districtProfileData.mjs:128-129`, and a new district has none, `functions/shared/districtProfile.mjs:115`.)* Known (decision D5). The form accepts a response from anyone who has the link, by the district's own design; the platform posts student names and numbers to it without signing in (`functions/lib/disciplineFormBatch.js:204`).
5. **Gaps a questionnaire will ask about (not defects):** no Firebase App Check on callables; no automated dependency or secret scanning in CI (`.github/` has none); no region set for Cloud Functions in code (it is the default, `us-central1`).
6. *(The lead is correcting this.)* **Document mismatch:** the strategy document (area 12) says the accessibility statement is "not written". A draft VPAT exists: `docs/accessibility/VPAT_2.5_WCAG_MathMaster.md` (draft of 2026-10-25, unsigned, no screen-reader pass).
7. *(Decided by the lead 2026-12-10: stays a failing test.)* **Heads-up, new fail-closed test:** `tests/platform/outboundServices.test.mjs` fails when program code names an outside address that is not in `scripts/lib/outboundServices.mjs`, or a data-receiving service that `docs/commercial/subprocessors-and-data-flows.md` does not name. A lane that adds a connector host in the district profile is recognised automatically; a host written anywhere else needs one catalogue line. Say so if this is unwelcome and it can be softened to a report.

## Needs the owner

**All of these, and every other lane's owner questions, are now on one page: `docs/commercial/owner-decisions.md` (30 questions, grouped, five quickest first).** The table below is this lane's own part of it.

| What | Recommendation, in one line |
| --- | --- |
| Where is the database (Firestore) and the file bucket located? | Read it in the Firebase console and tell the lead; every questionnaire asks, and the repository cannot say. |
| Which terms cover each AI key (OpenAI, Gemini): plan, retention, use of content, location? | Confirm both keys are on paid API plans whose terms say content is not used to improve the provider's products; keep a dated copy. If either is on a free tier, stop using it until changed. |
| Are database backups or point-in-time recovery switched on, and for how long? | Turn on scheduled backups with a stated lifetime (for example 30 days) so the 60-day deletion promise can be honest. |
| Which Google Cloud terms / data processing addendum are accepted for the project? | Accept the current Cloud Data Processing Addendum under a company account, and keep a copy. |
| Counsel | Every document in `docs/commercial/` and `docs/security/` marks its legal statements "for counsel". None should go to a district before that review. |

## Done

All under `docs/commercial/` unless shown. Every one is a DRAFT for the owner and counsel.

- **Lead's request of 21:32 done: `docs/plans/2026-12-10-browser-district-module-design.md`**, the one browser module the first load pays for once. Every first-load reader of the time zone, passing score, period and term words and student-ID format, counted two ways (text and imports; the ID format has none). Recommends two parts: the district as one property in `toSession` (no file, nothing new on the sign-in path) and one Home module (settings copy plus the accessor, one path function for the later per-district path). Item 16 does not ride on it (it would pull about 0.8 KB onto the sign-in path); it belongs to the identity design's alias call. Estimates marked, with the trial build that would measure them. Gates at `963055aa`: four shards 20,574 tests, 0 failures.
- **Lead accepted the module design (22:00).** Decisions B1 to B6 recorded in the design (settings from `districts/{id}/settings/policy`, one GET permission at stage B with rules cases and the matrix regenerated; import `sharedSettingsDocs.mjs`; the class-period word joins the profile, the student-ID format does not; the `functions/shared` defaults stay). The first-load spend is the owner's: **question 37** on `owner-decisions.md`, recommendation yes; the sales checklist kept in step.

1. `subprocessors-and-data-flows.md`: every outside service and what it receives, with file and line. Its list of services comes from `scripts/list-outbound-services.mjs` (read-only; logic in `scripts/lib/outboundServices.mjs`; test `tests/platform/outboundServices.test.mjs`; output of the day in `generated/outbound-services.md`).
2. `docs/security/security-overview.md`
3. `security-questionnaire-answers-draft.md` (K-12CVAT Lite 4.1, plus HECVAT 4 accessibility, AI and privacy questions)
4. `docs/security/soc2-readiness.md`
5. `docs/security/policies/`: incident response, retention and deletion, staff access, acceptable use (each one page, DRAFT)
6. `privacy-at-a-glance-draft.md` (families and teachers)
7. `sales-readiness-checklist.md`
8. `teks-staar-alignment-summary.md` (counted from the repository's data)
9. `texas-privacy-agreement-checklist.md`
10. `owner-decisions.md`: every decision waiting on the owner across all lanes and the lead's log, in plain words, grouped "Yes or no today", "Needs a lawyer", "Needs a conversation with a company", "Can wait until the first new district". Asked for by the lead on 2026-12-10. `sales-readiness-checklist.md` now points each OWNER item to its numbered decision.

### Done by the successor session (2026-12-10)

- **Second merge, 13:19 spine `f6ae2342` (merge `dce4ee07`), with all five lanes in.** No new outside service. 28 line references remapped by their text; the conduct-form row rewritten (the form is now the profile setting `disciplineForm`). Everything the lanes built that the documents called planned is now described as built, with its limits: the AI switch `aiAssist` (off for a new district, on for the current one); whole-district export and purge (operator tools, tested on a local database, never used live; sign-in accounts and stored files not deleted); Classroom behind `lmsSync`; the `csv-export` grade file; the roster-file reader (reports, writes nothing). `owner-decisions.md` gains question 31 (real names in class games, raised by the lead; checked in the code: code names by default, the teacher may choose names, only the room's teacher and invited students can read the board).
- **Gates at `67313855`** (spine `f6ae2342` merged, all documents updated): platform shards 1/4 5,138 tests (2 skipped), 2/4 5,168 (1 skipped), 3/4 5,014, 4/4 5,015: **0 failures**. The 44 test files that read `docs/` pass on their own (606/606). `outboundServices.test.mjs` 9/9.
- **Spine `8fcff481` merged (merge `16ca4c70`), items A to D of the new lead's 13:53 message done:** (A) `owner-decisions.md` gains "Go-aheads the engineering work will ask you for, in order", G1 to G8, from the four design documents' "Order" tables and the lead's hand-off, saying none is asked for today; (B) security overview, SOC 2 map, questionnaire and sales checklist describe the `districts` rules block (server-only, `firestore.rules:2620-2623`), the three layers as designed, token sealing, App Check, scanning and region; (C) no lane document quotes a collection count, so nothing was stale (the data map says 159: 145 a district's, 14 the platform's); (D) question 33, pull request #766. Also question 32 (GitHub secret scanning). **Two of the lead's statements were not yet true of the code and are written as planned:** token sealing (no sealing code in the repository) and the nightly dependency check (no such workflow). They change to "built, not switched on" when they arrive.
- **Spine `f3585185` merged (merge `e3426441`), the lead's last push for now:** every sign-in's labels go through one function (`functions/lib/districtClaims.js`), with the switch `issueDistrictClaim` off (`functions/shared/districtTenancy.mjs:60`). The documents now say the sign-in label is built and switched off. Eight line references remapped; no new outside service.
- **Gates on the final tree (spine `f3585185` merged, documents as of `fc4638bc`):** platform shards 1/4 5,147 tests, 2/4 5,042, 3/4 5,141 (2 skipped), 4/4 5,028 (1 skipped): **0 failures**. The later commit `03b6be2c` changes documents only; the 44 test files that read `docs/` pass on it (606/606), and `outboundServices.test.mjs` 9/9. **Ready to merge.**
- **Lead's item A done (asked 16:43, at the owner's direction): the rules' permissions sorted.** `docs/plans/2026-12-10-rules-permissions-sorted.md`, generated by `scripts/list-rules-permissions.mjs` (read-only; logic `scripts/lib/rulesPermissions.mjs`), guarded by `tests/platform/rulesPermissions.test.mjs` (fails when firestore.rules gains or loses an `allow` the table lacks; mutation-checked six ways: no owner ties, no ternary split, no helper expansion, comments counted as queries, a table row removed, inline allows skipped; each red). Result: 252 `allow`, 123 nobody, 24 owner-tied, 21 role-wide, 84 mixed; 11 role-wide reads or lists, 7 on district records; **5 browser query sites** on district records (4 for `assignments`, 1 for `classes`). Five points for the lead in the document. Lint clean for the three files. Spine `2f46d89d` merged (merge `f4893f1d`): G5's tool `scripts/backfill-district-claims.mjs` noted as built, never run.
- **Lead's item B done: `docs/commercial/cost-per-district-measurement.md`.** What the platform is billed for (six Google products, Cloud Logging, two AI providers), what in the code drives each (every open assignment writes the grade record every 30 s and wakes two 1 GiB functions; teacher view listens to the whole assignments collection unfiltered; 3 to 6 records and 6 to 13 function runs per graded answer; about 179,000 scheduled runs a month), the console pages and numbers for one month's cost per student, and what cannot be known until usage is split by district. No prices quoted: each price page is named. Code facts traced by a search agent and the main ones re-checked by hand (`useAssignmentListeners.js:65-66`, `livePresence.js:21`, `App.jsx:3083-3088`, `classroomGradeTriggerCapacity.js:21-24`, `authoringFunctions.js:99-101`, `assignmentAi.js:9`).
- **Spine `7c869348` merged (merge `1a3ae9b8`, `npm ci` in both functions folders):** question 34's server patches are made in the lock files (versions checked in both lock files) and the documents say so, "not yet released"; the lead's fix to this lane's sorter (district checks read as checks, `DISTRICT_CHECK_HELPERS`) is merged and passes. Four shards at `fc96e9a9`: 20,566 tests, 0 failures.
- **Spine `b0f7cfc3` merged (fast-forward; the lead branch already held this lane's head):** 32 line references remapped (two ranges corrected by hand, `firestore.rules:9-48` and `:1642-1683`), the browser design's 21 rule references remapped and its six key-list rows re-read from the new rules. Step 0 of the browser design is built (`districtKeyIsCallers`, `firestore.rules:39-42`; each of the six key lists permits `district` only as the caller's own claim); the design, overview and questionnaire say so. The request wrapper now runs 14 functions and never refuses; the guard is installed nowhere.
- **Spine `0cae7639` merged (merge `984b615d`):** the settings design is now in the repository and the owner's page cites it; the request wrapper (`functions/lib/districtRequest.js`) is built and attached to nothing, like the guard, and the security overview says so. Four shards at `9b63c0b2`: 20,516 tests, 0 failures.
- **Owner answered the open questions (19:11 UTC, "Lets take you recommendation on all open questions", checked in the lead's session record).** Recorded: 34 yes (server patches), 36 yes (main class's section), the settings point (teachers keep editing bell schedule and grading periods during the move); 32, 33, 35 stay open; one plain sentence above the go-aheads says this approved no write to the live system. Spine `49684b6c` merged (merge `45593901`): the dependency check, the advisories document and the isolation matrix are now here, and the documents say "built" for them.
- **Owner's page upkeep (lead, 18:43):** questions 34 (server dependency patches), 35 (the mastery table on a phone), 36 (one grade, two sections); the three further owner answers of 2026-12-10 recorded with their times after checking them in the lead's session record (16:42, 16:45, 17:38 UTC). Security overview and questionnaire: the counting server guard built and attached to nothing; the nightly dependency check and the isolation matrix described as built on their lanes and not yet merged here (true of this branch); the agreed release order. Spine `c3d53962` merged (merge `5e135ed7`); four shards at `8eb26467`: 20,491 tests, 0 failures.
- **Lead's decisions on design C recorded (17:58):** the five views and step 0 accepted, written into the design as "decided by the lead, 2026-12-10"; the `studentListScoped` question is on the owner's page as "Still with you" item 10, a console lookup, with what each answer means.
- **Lead's items C, D, E done (asked 17:29).** C: `docs/plans/2026-12-10-browser-carries-district-design.md`, the draft design for item 10 (the district on the session, the five query sites and their indexes, every browser create into a district collection, the whole writes, the release order with a rules-first step, old tabs). D: its "Questions for the lead", with a view on each of the five points. E: "The three things that drive cost" box at the top of the cost document. **Finding sent to the lead (17:40, final list 18:05):** the backfill design's list of four browser whole-write collections is incomplete; eight rewrite an existing record at a fixed id (adds `walkthroughSessions`, `studentResponseCheckpoints`, `studentWorkspaceDrafts`, `assignmentQuestionReviews`), found two ways, with the method for a test. Six create rules list their keys and must permit `district` before any browser create carries it. Gates at `9f462f0e`: four shards 20,481 tests, 0 failures.
- **Gates for item A at `ae655568`:** four shards 20,407 tests, 0 failures; pushed after them.
- **The owner's answers are on the page.** Confirmed by the new lead (14:47) and checked in the previous lead's session record: the owner typed "show me the owner decisions page and your recommendations" at 14:11 UTC and "accept all" at 14:15 UTC, from the claude.ai web app. `owner-decisions.md` now has an answer under each of questions 1 to 31, a "Still with you" list (4, 13, 16, 17, 18, 25, 26, 27, the lawyer for 20 to 24 and 31), G1 and G2 "accepted, not yet run" in the owner's order (12 before 11), and 32, 33 and G3 to G8 still open (added after the owner answered). The deletion wait is 30 days in every document, with the code's default still 60 noted until it changes. Sales checklist in step. Done after merging spine `14390270` (merge `6b4671af`): the page cites the decision log, section 7; G1 and G2 point at `docs/plans/2026-12-10-district-go-ahead-runbooks.md`; the code's default wait is now 30 days (`functions/shared/districtRecord.mjs:64`), so the "still 60" notes are gone. The backfill tool and the sign-in-and-file deletion step arrived with spine `0bb8e2cf` (merge `2460097b`): every document now says "built, never run" for both (`scripts/backfill-district.mjs`, `scripts/purge-district-accounts.mjs`, each a dry run unless told otherwise). **Gates at `827580a8`:** shards 1/4 5,132 (2 skipped), 2/4 5,157 (1 skipped), 3/4 5,171, 4/4 4,928: **20,388 tests, 0 failures**; document tests 606/606; outbound 9/9. Ready to merge. Token sealing arrived with spine `b3a0b1ce` (merge `1d559f9e`) and now reads "built and switched off" everywhere. Still planned until it lands: the nightly dependency check (switches lane).
- **Lead's answers received 13:53 (new lead session).** Decided: the fail-closed test for outside addresses stays a failing test (item 7 closed); the strategy document's accessibility line is corrected on the spine (item 3 of "Needs the lead" closed). The lead's other answers (token sealing, App Check, dependency scanning, secret scanning) and next items A to D wait for the next spine push, so each can be checked against the code before it is written down.

- Merged `claude/district-platform-phase2` (merge 8c758df6). `outboundServices.test.mjs` passes (9 of 9).
- Mechanical item 1: service list regenerated; every line reference into a file the merge changed was mapped by its text and updated (entry.js, lib/auth.js, lib/classroom.js, functionsCommon.js, accountsFunctions.js, lib/disciplineFormBatch.js; moved 1 to 4 lines). The merge added district stamps and built nothing the documents call planned.
- Finding 2 (Gemini audit records not stamped) confirmed closed after the merge.
- `owner-decisions.md` written; sales checklist brought into step.
- Mechanical item 6: research re-checked (see "Research used").
- Mechanical item 4: a drawn data-flow diagram (Mermaid) added to `subprocessors-and-data-flows.md`, "A picture of the flows", from facts already in that document. Not rendered here (no renderer could be fetched); GitHub draws it.

## State at handover (2026-12-10)

- **Everything in the brief is written and pushed.** Nothing is half done. The brief is in `privacy-security-docs-brief.md` beside this file.
- **Gates for the script:** `npm run lint` shows nothing for the three new files; platform shards 1/4, 2/4, 3/4 and 4/4 all passed (0 failures) on the final version of the script. The test was mutation-checked three ways: removing a service from the catalogue, stopping unclassified addresses being reported, and removing a service's entry from the document each made it fail.
- **Not done on purpose:** the lead branch was not merged again after the gates ran, so the pushed head is exactly what was tested. The successor's first step is the daily merge (`git fetch origin claude/district-platform-phase2 && git merge --no-edit origin/claude/district-platform-phase2`), then `node --test tests/platform/outboundServices.test.mjs`, then item 1 of "Mechanical" below.
- One thing to know about this container: a platform shard can hang if the session is paused mid-run; stop it and run that shard again.

## House style settled in this lane

- **Conclusions first.** Every document opens with "The conclusions first" in a few lines the owner can read alone.
- **"Exists" and "planned" are never mixed.** A thing is described in the present tense only if the code does it today. Anything decided and not built says **Planned**. A thing the repository cannot show (a console setting, an account's terms) says **OWNER** or "not recorded in the repository".
- **Questionnaire answers are one of Yes / Partially / No / Planned**, and a No is written as No.
- **Evidence is a file and line**, with the function's name beside it because line numbers drift.
- **Legal statements** sit in a "for counsel" note or a "Legal notes" section, each with its source and "read 2026-12-10". They report what the source says; they never say the platform complies.
- **Every document is marked DRAFT** in its first lines, with who must review it.
- Plain words, short sentences, no dashes used as punctuation, British spellings as the surrounding plans use. The current district is named only where needed; say "the current district" or "the district gradebook (TEAMS)".
- Policies are one page each and separate "what is true today" from "what is planned".

## Facts already established (do not re-derive)

- Student records are stored only in Google Firebase / Google Cloud. Server code runs in `us-central1` by default. The database's region is not in the repository.
- No analytics, advertising, tracking or error-reporting service is used. Analytics is configured but never initialised.
- Two AI providers: OpenAI (`functions/lib/assignmentAi.js`, three callables in `functions/authoringFunctions.js`) and Google Gemini (`functions/lib/geminiAssignmentAi.js`, one callable in `functions/entry.js`). The text sent is built in the browser by five builders that read lesson content only; the server passes it on unchanged and unscreened; `store: false` is set for OpenAI; no per-district AI switch exists.
- Student data leaves, at a teacher's request, to: Google Classroom and Drive (grades out, rosters in), the district gradebook and messaging system (through the browser extension in the teacher's own tab), the district's Google Form (conduct reports, posted by the server), and an Outlook draft in the teacher's own mailbox.
- Five secrets, all in Secret Manager (names in `functions/lib/config.js`).
- A draft VPAT exists: `docs/accessibility/VPAT_2.5_WCAG_MathMaster.md`.
- Standards counts and practice-bank coverage are in `docs/commercial/teks-staar-alignment-summary.md`, with how they were counted.
- Research with links and dates: `docs/commercial/sources/`.

## What is left

### Mechanical: any model can do this

1. **Done 2026-12-10 after merge 8c758df6; repeat after each later merge.** After other lanes merge: `node scripts/list-outbound-services.mjs --check > docs/commercial/generated/outbound-services.md`, and fix any line reference in `subprocessors-and-data-flows.md` that has drifted (search it for "functions/" and compare with the code).
2. **Done 2026-12-10 for everything merged at the 13:19 spine** (AI switch, export, purge, Classroom switch, grade file, roster reader); repeat when district separation, the staff-access entry or the sign-in and file deletion step is built. When a planned item is built (AI switch, per-district export, purge, staff-access entry, district separation), change "Planned" to what is true in every document: search `docs/commercial/` and `docs/security/` for "planned".
3. **Waiting** for the district's version of the agreement (v1r6 or v2.0). Fill Exhibit B of the privacy agreement as a table, field by field, from `tests/platform/tenancy/tenancyInventory.mjs` and the data-flows document, once the district's version of the agreement is known.
4. **Done 2026-12-10.** A drawn data-flow diagram to go with `subprocessors-and-data-flows.md`.
5. **Waiting** for the owner's contact address (owner-decisions question 16). A one-page published privacy notice from `privacy-at-a-glance-draft.md`, once the owner supplies the contact and the facts marked OWNER.
6. **Done 2026-12-10.** Re-check the two unconfirmed research points (Texas version-2 agreement; the accessibility rule's status after June 2026) and update `docs/commercial/sources/`.

### Needs the lead

0. *(Closed: the AI switch merged at the 13:19 spine and every document now says so.)*
1. Everything under "Found: needs the lead's attention" above, items 1 to 4 in particular.
2. Whether the new fail-closed test for outside addresses (item 7 above) stays as a failing test or becomes a report.
3. Correcting the strategy document's "accessibility statement: not written" (a draft exists).
4. Passing the "Needs the owner" table to the owner.

## Research used (collected 2026-12-10)

Sources are cited in each document. Re-checked by the successor session on 2026-12-10 (mechanical item 6, done): **a Texas version 2.0 agreement exists** (approved September 2023, drafted by the Texas Student Privacy Alliance) beside v1r6, which the 2026 signed agreements use; the Texas checklist now says so and that its clauses were not read from the v2.0 text. The Department of Justice's accessibility dates (2027-04-26 and 2028-04-26) remain the latest found; nothing newer was found. Notes in `docs/commercial/sources/`.
