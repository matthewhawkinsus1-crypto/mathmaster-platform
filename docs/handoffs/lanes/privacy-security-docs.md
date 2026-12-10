# Lane status: privacy, security and commercial documents

Branch `claude/lane-privacy-security-docs`, cut from `claude/district-platform-phase2`.
This lane writes documents (under `docs/commercial/` and `docs/security/`) and read-only scripts. It changes no program code.

Last updated: 2026-12-10.

## Found: needs the lead's attention

Nothing here was fixed; this lane does not change program code. Most serious first.

1. **AI requests are not screened, and a district cannot turn AI off.** The three functions that call an AI provider send whatever text a signed-in teacher's browser supplies (`functions/authoringFunctions.js:324`, `:339`, `authorAssignmentWithAI` and `repairAssignmentQuestionWithAI`; `functions/entry.js:204`, `authorHonorsAssignmentWithGemini`). The program itself builds that text from lesson content only, and a test holds that; but a teacher's free-text note, or a student's name written into a question, goes to the provider as typed. There is no AI switch in `functions/shared/districtFeatures.mjs`. The strategy document already queues the switch; a privacy agreement will need it, or a plain statement that AI cannot be declined. Not a leak the program causes; a promise the platform cannot yet make.
2. **The Gemini path's audit records are not stamped with a district.** `functions/entry.js:246` and `:307` write `assignmentAiAudit` directly; the OpenAI path uses `districtStamp` (`functions/authoringFunctions.js:277`, `:180`). For the data track.
3. **Teachers' Google Classroom permissions (OAuth refresh tokens) are stored as plain fields** in `teacherIntegrations/{uid}.googleTokens` (`saveTeacherTokens`, `functions/lib/classroom.js:108-131`). The collection is server-only in the rules (`firestore.rules:2566`) and Google encrypts the database at rest, so this is not open; but anyone with database access in the Google console can read working tokens to teachers' Classroom and Drive. A security questionnaire asks about this ("is sensitive data encrypted in storage beyond the provider's default"). Low urgency, worth a decision.
4. **The district's conduct form is public and its id is in program code** (`functions/shared/disciplineTracker.mjs:203`). Known (decision D5). The form accepts a response from anyone who has the link, by the district's own design; the platform posts student names and numbers to it without signing in (`functions/lib/disciplineFormBatch.js:179`).
5. **Gaps a questionnaire will ask about (not defects):** no Firebase App Check on callables; no automated dependency or secret scanning in CI (`.github/` has none); no region set for Cloud Functions in code (it is the default, `us-central1`).
6. **Document mismatch:** the strategy document (area 12) says the accessibility statement is "not written". A draft VPAT exists: `docs/accessibility/VPAT_2.5_WCAG_MathMaster.md` (draft of 2026-10-25, unsigned, no screen-reader pass).
7. **Heads-up, new fail-closed test:** `tests/platform/outboundServices.test.mjs` fails when program code names an outside address that is not in `scripts/lib/outboundServices.mjs`, or a data-receiving service that `docs/commercial/subprocessors-and-data-flows.md` does not name. A lane that adds a connector host in the district profile is recognised automatically; a host written anywhere else needs one catalogue line. Say so if this is unwelcome and it can be softened to a report.

## Needs the owner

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

## In progress

Nothing. The backlog is finished.

## Next (if this lane is picked up again)

- Re-run `node scripts/list-outbound-services.mjs --check > docs/commercial/generated/outbound-services.md` after the lanes merge, and re-read section 3 of the data-flows document if any AI code changed.
- When the AI switch, export, purge or staff-access entry is built, change "planned" to what is true in each document (search the two folders for "planned").
- Exhibits A and B of the privacy agreement, once the owner names the version the district will send.

## Research used (collected 2026-12-10)

Sources are cited in each document. Two things could not be confirmed and are marked where used: whether Texas has moved to a version-2 standard agreement (signed agreements seen in 2026 are TX-NDPA v1r6), and the status of the Department of Justice's web accessibility rule after June 2026.
