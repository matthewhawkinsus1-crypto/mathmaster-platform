# Lane status: privacy, security and commercial documents

Branch `claude/lane-privacy-security-docs`, cut from `claude/district-platform-phase2`.
This lane writes documents (under `docs/commercial/` and `docs/security/`) and read-only scripts. It changes no program code.

Last updated: 2026-12-10.

Continued by a successor session from 2026-12-10 (taken over at commit bc7d8940).

## Found: needs the lead's attention

Nothing here was fixed; this lane does not change program code. Most serious first.

1. **AI requests are not screened, and a district cannot turn AI off.** The three functions that call an AI provider send whatever text a signed-in teacher's browser supplies (`functions/authoringFunctions.js:324`, `:339`, `authorAssignmentWithAI` and `repairAssignmentQuestionWithAI`; `functions/entry.js:206`, `authorHonorsAssignmentWithGemini`). The program itself builds that text from lesson content only, and a test holds that; but a teacher's free-text note, or a student's name written into a question, goes to the provider as typed. There is no AI switch in `functions/shared/districtFeatures.mjs`. The strategy document already queues the switch; a privacy agreement will need it, or a plain statement that AI cannot be declined. Not a leak the program causes; a promise the platform cannot yet make.
2. **Closed, confirmed 2026-12-10 after merging the lead branch:** the Gemini path's AI audit records are now stamped with a district (`functions/entry.js:249` and `:310` write `assignmentAiAudit` through `stamp(...)`). Kept here so the numbering below stays stable.
3. **Teachers' Google Classroom permissions (OAuth refresh tokens) are stored as plain fields** in `teacherIntegrations/{uid}.googleTokens` (`saveTeacherTokens`, `functions/lib/classroom.js:109-133`). The collection is server-only in the rules (`firestore.rules:2566`) and Google encrypts the database at rest, so this is not open; but anyone with database access in the Google console can read working tokens to teachers' Classroom and Drive. A security questionnaire asks about this ("is sensitive data encrypted in storage beyond the provider's default"). Low urgency, worth a decision.
4. **The district's conduct form is public and its id is in program code** (`functions/shared/disciplineTracker.mjs:203`). Known (decision D5). The form accepts a response from anyone who has the link, by the district's own design; the platform posts student names and numbers to it without signing in (`functions/lib/disciplineFormBatch.js:181`).
5. **Gaps a questionnaire will ask about (not defects):** no Firebase App Check on callables; no automated dependency or secret scanning in CI (`.github/` has none); no region set for Cloud Functions in code (it is the default, `us-central1`).
6. *(The lead is correcting this.)* **Document mismatch:** the strategy document (area 12) says the accessibility statement is "not written". A draft VPAT exists: `docs/accessibility/VPAT_2.5_WCAG_MathMaster.md` (draft of 2026-10-25, unsigned, no screen-reader pass).
7. **Heads-up, new fail-closed test:** `tests/platform/outboundServices.test.mjs` fails when program code names an outside address that is not in `scripts/lib/outboundServices.mjs`, or a data-receiving service that `docs/commercial/subprocessors-and-data-flows.md` does not name. A lane that adds a connector host in the district profile is recognised automatically; a host written anywhere else needs one catalogue line. Say so if this is unwelcome and it can be softened to a report.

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
2. **Waiting:** nothing planned is built on this branch yet; the AI switch is on the switches lane. When a planned item is built (AI switch, per-district export, purge, staff-access entry, district separation), change "Planned" to what is true in every document: search `docs/commercial/` and `docs/security/` for "planned".
3. **Waiting** for the district's version of the agreement (v1r6 or v2.0). Fill Exhibit B of the privacy agreement as a table, field by field, from `tests/platform/tenancy/tenancyInventory.mjs` and the data-flows document, once the district's version of the agreement is known.
4. **Done 2026-12-10.** A drawn data-flow diagram to go with `subprocessors-and-data-flows.md`.
5. **Waiting** for the owner's contact address (owner-decisions question 16). A one-page published privacy notice from `privacy-at-a-glance-draft.md`, once the owner supplies the contact and the facts marked OWNER.
6. **Done 2026-12-10.** Re-check the two unconfirmed research points (Texas version-2 agreement; the accessibility rule's status after June 2026) and update `docs/commercial/sources/`.

### Needs the lead

0. **The AI switch (`aiAssist`) is built on `claude/lane-district-switches` and not yet on the lead branch.** This lane's documents still say "planned" for it, which is true of this branch. When it merges, finding 1's second half and every "AI switch (planned)" line change (mechanical item 2); `owner-decisions.md` question 22 already says it is built but not merged.
1. Everything under "Found: needs the lead's attention" above, items 1 to 4 in particular.
2. Whether the new fail-closed test for outside addresses (item 7 above) stays as a failing test or becomes a report.
3. Correcting the strategy document's "accessibility statement: not written" (a draft exists).
4. Passing the "Needs the owner" table to the owner.

## Research used (collected 2026-12-10)

Sources are cited in each document. Re-checked by the successor session on 2026-12-10 (mechanical item 6, done): **a Texas version 2.0 agreement exists** (approved September 2023, drafted by the Texas Student Privacy Alliance) beside v1r6, which the 2026 signed agreements use; the Texas checklist now says so and that its clauses were not read from the v2.0 text. The Department of Justice's accessibility dates (2027-04-26 and 2028-04-26) remain the latest found; nothing newer was found. Notes in `docs/commercial/sources/`.
