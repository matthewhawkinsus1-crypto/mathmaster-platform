# MathMaster security overview

**Status:** DRAFT for the owner. Written 2026-12-10 from the code on branch `claude/district-platform-phase2`.
**Who this is for:** a district's IT director or security reviewer. It says what the platform does today. Where something is planned and not built, it says "planned".
**What it leaves out on purpose:** secrets, keys, internal addresses and anything that would help an attacker. Asking for more detail under a confidentiality agreement is reasonable.

---

## The conclusions first

**What is solid today**

- Nobody reads or writes anything without signing in. What a signed-in person may do is decided by claims that only the server can set, and enforced twice: by database rules and by the server's own checks.
- A teacher sees only the students in classes they teach. A student sees only their own record.
- Students' PINs are stored only as salted scrypt hashes, and repeated wrong guesses lock the account for a time.
- Answer keys and secure tests are kept on the server; grading that matters is done by the server.
- Secrets are in Google Cloud Secret Manager, never in the code.
- Every change is tested by an automated suite of about 2,170 test files plus database-rules tests before it can merge, and only a commit that passed those checks on the main branch can be released. Every running server function reports which commit it was built from.
- No advertising, tracking or analytics service is present (see `docs/commercial/subprocessors-and-data-flows.md`).

**What is not there yet (stated plainly)**

1. **District separation is not enforced.** The platform serves one district. Keeping districts apart is designed in three layers, none switched on: (1) a district label on every record (built, switched off, `functions/shared/districtTenancy.mjs:53`) and on every sign-in (built, switched off, `functions/shared/districtTenancy.mjs:60`; every sign-in now goes through one function, `functions/lib/districtClaims.js`); (2) a server guard that first only counts records from the wrong district or with no district, then refuses them (the counting guard is built and installed nowhere: `functions/lib/districtGuard.js`, and nothing calls `installDistrictGuard`; the wrapper that records whose request is running, `functions/lib/districtRequest.js`, now runs 129 functions, named in `tests/platform/districtRequestCoverage.test.mjs`, and never refuses anyone: each function's own checks decide exactly as before (`districtRequest.js:15-22`); refusing is designed); (3) a district check in the database rules behind a switch (designed). The record that describes each district is already locked to server code only (`firestore.rules:2620-2624`). Designs: `docs/plans/2026-12-10-district-*-design.md`. **What today's rules allow across districts is measured** by an emulator test, the district isolation matrix (built: `tests/rules/districtIsolationMatrix.test.mjs`, in `npm run test:rules`; findings in `docs/plans/2026-12-10-rules-isolation-today.md`): 446 requests on a district's records, across 66 collections, are allowed whichever district the sign-in carries, and a different person of another district reaches the first district's records in 34 of them, all through rules open to a whole role (`assignments`, `examQuestionBank`, `modelingLabDefinitions`, `assignmentKeys`, `classes`, `grades` create). Release order agreed for the browser's part (`docs/plans/2026-12-10-browser-carries-district-design.md`, section 5): a rules release that only permits the `district` key, then the browser change, inert, then the owner's go-aheads G1 to G7. Until it is enforced and tested with a made-up second district, a second district must not share this database (decision Q2).
2. **The one all-powerful administrator account belongs to a customer district's Google Workspace**, not to the company (decision Q1, with the owner).
3. **No multi-factor requirement of the platform's own.** Sign-in with Google inherits whatever the district's Google Workspace enforces; the platform does not check it.
4. **No independent security test** (penetration test) and no SOC 2 report.
5. **Backups:** whether they are switched on, and for how long they are kept, is not recorded anywhere in the repository.
6. **No written incident response plan in force**, no named security contact, no cyber insurance on record. Drafts are in `docs/security/policies/`.
7. **No automated scanning of software dependencies** for known vulnerabilities in the build pipeline. A nightly check of published advisories is built (`.github/workflows/dependency-advisories-nightly.yml`, `scripts/check-dependency-advisories.mjs`); it runs once it reaches the main branch, since scheduled jobs run only from there. Its findings are in `docs/security/dependency-advisories-2026-12-10.md`; the server patches were accepted by the owner (question 34) and are made, in the lock files only: `npm audit` now finds no high or critical advisory in either server codebase (`docs/security/dependency-advisories-2026-12-10.md`, "What was done"); the web app's six remain, all in code a browser never receives, until a major Firebase upgrade; the fixes reach the live system only through a release; GitHub's secret scanning and push protection are a repository setting, approved by the owner on 2026-12-10 (`owner-decisions.md` question 32) and not yet switched on: planned.
8. **Platform staff access:** today the administrator can read every record. "One district at a time, logged where the district can see it" is the decided direction (Q4) and is planned, not built.

---

## 1. Where it runs

- Google Firebase and Google Cloud: Authentication, Cloud Firestore (database), Cloud Functions (server code, about 250 functions), Hosting (the web site), Secret Manager, Cloud Storage (lesson PDFs only).
- Server code runs in Google's `us-central1` region (the default; no other region is set in code). **The database's region is not recorded in the repository** (owner to confirm).
- Google operates the data centres, networks, disks and physical security. The platform has no servers of its own. Google's own audit reports (SOC 2, ISO 27001) cover that layer; they are Google's, not MathMaster's.
- Encryption: all traffic is HTTPS, provided by Firebase Hosting and Google's APIs. Data at rest is encrypted by Google by default. The platform adds its own encryption in one place (the launch links placed in Google Classroom, AES-256-GCM, `functions/lib/linkToken.js`). **It does not add its own encryption to individual fields in the database.**

## 2. How people sign in

| Who | How | Notes |
| --- | --- | --- |
| Teacher | Google account, or email and password | Must be on the teacher list kept by the administrator (`teacherDirectory`). Checked again by the server at every session start. |
| Student | School Google account, linked once with a class code | |
| Student | Student ID and a 4 to 8 digit PIN the student sets once with a class code | For students without Google accounts. |
| Administrator | Google or email and password | One fixed account; see "known gaps". |

Source: `docs/authentication.md`.

- **PINs** are never stored. The server keeps a scrypt hash with a salt for each student (`functions/lib/auth.js:135-149`) and compares in constant time.
- **Guessing is slowed.** Eight wrong attempts lock that student ID's sign-in for ten minutes (`functions/lib/auth.js:34-35`). A PIN is short, so the lock, not the hash, is the real protection, and the code says so.
- **Sessions.** A person who does not tick "remember me" is signed out when the browser closes (`src/auth/authService.js:134`). There is no automatic sign-out after a period of inactivity.
- **Single sign-on through ClassLink or Clever, and SAML:** planned (strategy, area 4). Not built.
- **Multi-factor:** none of the platform's own. Google sign-in carries the district's Google Workspace policy.

## 3. Who can read what

Authorization comes from four claims on the signed-in person's token: `role` (teacher or student), `studentId`, and two administrator flags. **Only server code can set them** (`docs/authentication.md`, "Authorization comes from custom claims"). The browser cannot assert a role.

Two layers enforce them:

1. **Database rules** (`firestore.rules`, about 2,600 lines), which Google applies to every read and write from a browser.
2. **Server functions**, each of which begins by checking the caller (`requireTeacher`, `requireStudent`, `requireRootAdmin` in `functions/functionsCommon.js:489-585`), and then any narrower condition (for example that the teacher teaches this student).

| Data | Student | Teacher | Administrator |
| --- | --- | --- | --- |
| A student's record (name, grades, work, supports) `grades/{studentId}` | Their own only | Only students in classes they are teacher of record for (`firestore.rules:75-78`, `:878`) | All |
| Work history, evidence, scratch work | Their own | Teachers named on the record: the one it happened under and the current one (`firestore.rules:99-107`) | All |
| Live presence (who is working now) | | Only their current students (`firestore.rules:109-115`) | |
| Sign-in records: PIN hashes, lockouts, account links, the teacher list | None | None | Through server functions only. No browser reads them (`firestore.rules:2602-2621`). |
| Teachers' Google Classroom permissions | None | None | None from a browser (`firestore.rules:2593`) |
| Conduct records, family messages | None | Through server functions, their own classes | Through server functions |
| Answer keys | None | **Any teacher** (see gaps) | All |
| Assignments library, class list, shared settings | Read what they are assigned | **Any teacher reads all** (see gaps) | All |

What a student's own device may change in its record is limited to named fields; grades, test results, identity and teacher overrides cannot be changed from a browser (`firestore.rules:878-888`).

Rules are tested against Google's database emulator (`npm run test:rules`, 34 rule test files plus the main rules suite), and CI runs them on every pull request.

## 4. Protecting tests and grades

- Answer keys are split away from the assignment a student's browser receives; secure tests are served question by question from the server (`functions/lib/secureExam*.js`).
- The server grades. Where the browser grades for speed, the server's result is the one recorded (`docs/handoffs/GRADE_TRUST_BOUNDARY_2026-10-03.md`).

## 5. Secrets

- Five secrets exist, all in Google Cloud Secret Manager and bound only to the functions that need them (`functions/lib/config.js:3-7`): the Google sign-in client id and secret for Classroom, the key that encrypts launch links, and one API key for each AI provider.
- No secret is in the repository. The web app's Firebase configuration is in the code; that is normal for Firebase and is an identifier, not a secret: access is decided by the rules above.
- **Teachers' Classroom permissions** (Google OAuth tokens) are stored in the database, readable only by server code. They are protected by Google's at-rest encryption but not separately encrypted by the platform. **Sealing them in the application is built and switched off (`SEAL_TEACHER_TOKENS = false`, `functions/lib/classroom.js:73`; AES-256-GCM with a key from the secret store, `functions/shared/tokenSealing.mjs`); the key does not exist yet; records already stored are re-sealed by `scripts/seal-teacher-tokens.mjs` (a dry run unless told otherwise), never run.** Creating the key and switching it on is the owner's go-ahead G8.
- Rotation: no schedule is written down. Planned as part of the SOC 2 preparation list.

## 6. How changes are made and released

- **Review and tests.** Every change is a pull request. One required check, "CI gate", must pass before merge; it runs the platform test suite, the database-rules tests, lint and both builds, and for finished pull requests the browser tests for the areas changed (`AGENTS.md`, `docs/ci.md`). A push to main runs everything.
- **Who writes whose data must be declared.** A change that adds a database collection or a server function fails the tests until it says whether the data belongs to a district or to the platform (decision R8). A change that adds an outside service fails until it is listed (`tests/platform/outboundServices.test.mjs`).
- **Release.** Only a clean copy of the current main branch whose checks passed can be deployed; every deploy path runs `scripts/check-deploy-provenance.mjs` first, and an override is printed, never silent (`AGENTS.md`, "Deploy").
- **Traceability.** Each deployed function carries the commit it was built from; a public read-only function reports it, and the release stops if the running code is not the commit being released. Each release writes a report with the commands to roll back.
- **Honest limits.** The team is very small, so "review" is the automated gate plus the owner; there is no second human approver required by policy. There is one production environment and no separate staging copy; testing before release is done in emulators and automated browsers.

## 7. What is logged and audited

- **Administrator actions** (adding or removing a teacher, changing a class or a student's teacher, permanent deletion, migrations) are written to `adminAuditLog` with who, what, the target and the time (`writeAdminAudit`, `functions/functionsCommon.js:650-660`). Server-only; a browser cannot read or alter it.
- **Other records kept:** each AI authoring call (who, when, size, outcome; never the text), assignment deletions and repairs, merged student accounts, contacts with families, and changes to a student's learning path.
- **Server logs** go to Google Cloud Logging. The code avoids putting assignment content or AI prompts in logs. Some log lines carry a student id for diagnosis. Log retention is Google's default unless changed in the console (**not recorded in the repository**).
- **Not there:** a log of every sign-in that a district can view; sign-in events are in Firebase's own records, not in a district-facing report. A district's own view of its audit log is planned with district administration.
- **Crash reporting** is off unless the owner turns it on, and carries no identity (`functions/shared/crashReport.mjs`).

## 8. Backups and recovery

**Known:** Google stores Firestore data redundantly. A student's work is saved to the server as they go and the design of that is documented (`docs/handoffs/STUDENT_PERSISTENCE_V3_OPERATIONS.md`). Releases can be rolled back from their reports.

**Not known from the repository:** whether scheduled database backups or point-in-time recovery are switched on, how long they are kept, and whether a restore has ever been rehearsed. Until that is written down, the honest answer to "do you have tested backups?" is **no**. This also matters for deletion: a deletion promise must say how long deleted data can remain in backups.

## 9. Deleting and exporting

- **One student** can be permanently deleted by the administrator through a server function that removes the student's records across collections, revokes their sign-in and writes an audit entry; it requires typing an exact confirmation (`permanentlyDeleteStudent`, `functions/accountsFunctions.js:2637`).
- **A whole district's export and deletion:** Built on 2026-12-10 as tools an operator runs, **never yet used on the live system**: `scripts/export-district-data.mjs` (reads only; one file per collection, with a manifest of counts and checksums) and `scripts/purge-district-data.mjs` (deletes; writes a deletion certificate). Both are dry runs unless told otherwise, and both are tested against a local test database (`npm run test:district-export-purge:emulator`). With one district they treat every record as that district's and say so in the manifest (`scripts/lib/districtExport.mjs:21-26`); a second district needs the district label on every record first. **Deleting sign-in accounts and stored files:** built (`scripts/purge-district-accounts.mjs`, a dry run unless told otherwise with several typed confirmations) and never run. Decision Q11 (export on request, deletion after contract end) and the waiting period were accepted by the owner on 2026-12-10: deleted from live systems 30 days after the contract ends and from backups within 60 (the owner's answer of 2026-12-10, `owner-decisions.md` question 9; the tool's default is 30 days, `functions/shared/districtRecord.mjs:64`; decision log section 7; *the wording is for counsel*).

## 10. Known gaps, in order of importance

| # | Gap | Why it matters | Status |
| --- | --- | --- | --- |
| 1 | District separation not enforced | With two districts in today's database, any teacher could read every district's assignments, answer keys, class list and settings (tenancy design, section 1.3 B). | Designed in three layers (label, server guard counting first, rules behind a switch); the labels on records and on sign-ins are built and switched off; the counting server guard is built and installed nowhere, and the request wrapper runs 129 functions without refusing anyone; the rules accept a `district` key only as the caller's own (`firestore.rules:39-42`), and with no claims issued nobody can write it; refusing and the rules check are designed, not built; today's cross-district reach is measured by the isolation matrix. No second district before it is enforced and tested (Q2). |
| 2 | Administrator is one account in a customer's Google Workspace | That district's IT can reset or suspend it; with two districts it is a path between customers. | Owner's decision Q1: a company-owned account with a hardware key. |
| 3 | Standing staff access | The administrator can read all students. | Q4: one district at a time, logged, time-limited. Planned. |
| 4 | Backups unstated | Recovery and deletion promises depend on it. | Owner to switch on and record. |
| 5 | No incident plan in force, no security contact | Agreements require notice of a breach within 72 hours. | Draft policy written; owner to adopt. |
| 6 | No outside security test | Larger districts ask. | Buy one before or with the second district. |
| 7 | AI free text is not screened | See the data-flows document, section 3. A district can turn AI off (`aiAssist`, built 2026-12-10). | Acceptable use guidance for teachers; a screen for names is not planned. |
| 8 | Classroom tokens not separately encrypted | Database access in the console exposes them. | Sealing built, switched off; the key and the switch are go-ahead G8. |
| 9 | No dependency scanning; no App Check; no inactivity sign-out | Standard questionnaire items. | Dependency check: built, runs nightly once on main. Server patches made (lock files; no high or critical left on the server), not yet released; the web app's remain (six: 1 critical, 5 high, all in Firebase code a browser never receives, per `docs/security/web-app-firebase-upgrade-assessment.md`; Firebase 13 would clear them but needs Node 24 and about 11.5 KB more first load, so it is recommended with a planned move to Node 24, not on its own) (question 34). Secret scanning and push protection: approved by the owner (question 32), not yet switched on. App Check: planned with its own design, because switching it on can lock out old browser tabs and the gradebook extension. |

## 11. Legal notes (for counsel; sources read 2026-12-10)

- The standard privacy agreement used in Texas (TX-NDPA v1r6, as seen in agreements signed in 2026) requires notice to the district within 72 hours of a confirmed breach and lets the district audit security once a year. The national version 2.2 also asks the vendor to follow one of a list of security frameworks (for example the NIST Cybersecurity Framework or the CIS Controls) and to have a security assessment at least once a year (§5.2, §5.3).
- Texas Education Code §32.155(a) requires an operator to maintain "reasonable security procedures and practices".
- The amended federal children's privacy rule (16 CFR 312.8(b), compliance date 2026-04-22) requires a written information security program with a named coordinator and a risk assessment at least once a year, where the rule applies.
- Texas Business & Commerce Code §521.053: a company holding data it does not own must notify the owner immediately after discovering a breach.

None of these is a statement that MathMaster complies; they are what the list above is measured against.
