# The security overview: reading copy for the owner

**This is a draft for the owner. It is not legal advice, and nobody who wrote it is a lawyer.** Nothing here is approved, sent or merged. The patch is `slice-patches/DOC-SECURITY-OVERVIEW.patch`.

- **Today's words:** `docs/security/security-overview.md` on `main` at `df50a21a8c9c63e1d60e53d56339f216e6e459f3`. The same file, byte for byte, is on `claude/lane-public-pages` (`6ecf4c27c289`) and `claude/district-platform-phase2` (`3721b7f24ae0`).
- **How to read it:** Part 1 is the short answer. Part 2 is the page with every new or changed sentence marked. Part 3 shows old and new side by side. Part 4 gives, for each claim, the test that holds it. Part 5 has the questions for you, and Part 6 what could not be checked.
- **[NEW 4]** starts a sentence that was not on the page. **[CHANGED 4]** starts one whose words changed. The number is its row in Part 3. The patch holds the same words without the marks.

## Part 1. The short answer

**Most of the page holds, and a test stands behind most of it.** The rest falls into three groups.

1. **Out of date, and better than the page says.** Secret scanning and push protection are on. The nightly check of software dependencies runs. The database rules' district check is a tested draft.
2. **Said more than the tests show.** "Nobody reads or writes anything without signing in", "Every change", "each of which begins by checking the caller", and a session rule that is different for a student who comes from Google Classroom. These are reworded to what the tests hold.
3. **True as far as anyone read, but no test would notice a change:** how PINs are hashed, HTTPS and encryption at rest, backups, and what the logs leave out. These now say "not verified by a test".

**Do not approve or send this page yet. One matter: detail with the lanes lead.**

## Part 2. The page, with every new or changed sentence marked

<!-- the page starts here -->

# MathMaster security overview

**[CHANGED 1]** **Status:** DRAFT for the owner. It is not legal advice, and nobody who wrote it is a lawyer. Written 2026-12-10; checked claim by claim against the code and tests on `main` at `df50a21a8c9c` on 2026-12-24.
**Who this is for:** a district's IT director or security reviewer. It says what the platform does today. Where something is planned and not built, it says "planned". **[NEW 2]** Where a sentence says "not verified by a test", it was read in the code, in a setting, or in a record, and no automated test would fail if it stopped being true.
**What it leaves out on purpose:** secrets, keys, internal addresses and anything that would help an attacker. Asking for more detail under a confidentiality agreement is reasonable.

---

## The conclusions first

**What is solid today**

- **[CHANGED 3]** Nobody reads or writes a district's records from a browser without signing in. **[NEW 3]** A few server functions answer before sign-in, because they have to: signing in itself, opening a Google Classroom link (which shows an assignment's title and due date), and saying which build is running. What a signed-in person may do is decided by claims that only the server can set, and enforced twice: by database rules and by the server's own checks.
- **[CHANGED 4]** A teacher reads the records of the students they teach now, and keeps the history of work done under them after a student moves. **[CHANGED 4]** A student reads only their own record, never another student's.
- **[CHANGED 5]** Students' PINs are stored only as salted scrypt hashes (not verified by a test). **[CHANGED 5]** Repeated wrong guesses lock sign-in for a time.
- Answer keys and secure tests are kept on the server; grading that matters is done by the server.
- **[CHANGED 6]** The program reads its secrets from Google Cloud Secret Manager; the code holds only their names. **[NEW 6]** GitHub's secret scanning and push protection are on for the repository (read from its settings on 2026-12-24).
- **[CHANGED 7]** Every change must pass an automated check before it can merge: more than 2,600 test files, 64 more for the database rules, and others. **[CHANGED 7]** The release tool refuses a commit that has not passed those checks on the main branch, unless the owner overrides it, and an override is printed. **[CHANGED 7]** Every deployed server function is labelled with the commit it was built from.
- No advertising, tracking or analytics service is present (see `docs/commercial/subprocessors-and-data-flows.md`).

**What is not there yet (stated plainly)**

1. **District separation is not enforced.** The platform serves one district. Keeping districts apart is designed in three layers, none switched on: (1) a district label on every record (built, switched off, `functions/shared/districtTenancy.mjs:55`) and on every sign-in (built, switched off, `functions/shared/districtTenancy.mjs:62`; every sign-in now goes through one function, `functions/lib/districtClaims.js`); (2) a server guard that first only counts records from the wrong district or with no district, then refuses them (the counting guard is built and installed nowhere: `functions/lib/districtGuard.js`, and nothing calls `installDistrictGuard`; the wrapper that records whose request is running, `functions/lib/districtRequest.js`, **[CHANGED 8]** now runs 278 of the 281 functions, named in `tests/platform/districtRequestCoverage.test.mjs`, and never refuses anyone: each function's own checks decide exactly as before (`functions/lib/districtRequest.js:16-24`); refusing is designed); **[CHANGED 9]** (3) a district check in the database rules behind a switch (written as a draft, `firestore.rules.district-draft`, and tested; not in the rules in use). The record that describes each district is already locked to server code only (`firestore.rules:2824-2828`). Designs: `docs/plans/2026-12-10-district-*-design.md`. **What today's rules allow across districts is measured** by an emulator test, the district isolation matrix (built: `tests/rules/districtIsolationMatrix.test.mjs`, in `npm run test:rules`; findings in `docs/plans/2026-12-10-rules-isolation-today.md`): **[CHANGED 10]** 448 requests on a district's records, across 65 collections, are allowed whichever district the sign-in carries. **[CHANGED 10]** A different person of another district reaches the first district's records in 28 cases, all through rules open to a whole role (`assignments`, `modelingLabDefinitions`, `assignmentKeys`, `classes`, `grades` create). Release order agreed for the browser's part (`docs/plans/2026-12-10-browser-carries-district-design.md`, section 5): a rules release that only permits the `district` key, then the browser change, inert, then the owner's go-aheads G1 to G7. Until it is enforced and tested with a made-up second district, a second district must not share this database (decision Q2).
2. **The one all-powerful administrator account belongs to a customer district's Google Workspace**, not to the company (decision Q1, with the owner).
3. **No multi-factor requirement of the platform's own.** Sign-in with Google inherits whatever the district's Google Workspace enforces; the platform does not check it. **[NEW 11]** *(Not verified by a test.)*
4. **No independent security test** (penetration test) and no SOC 2 report.
5. **[CHANGED 12]** **Backups:** the owner recorded on 2026-12-12 that point-in-time recovery is on, keeping 7 days, and that scheduled backups are off. **[NEW 12]** Nothing in the code checks it. *(Not verified by a test.)*
6. **No written incident response plan in force**, no named security contact, no cyber insurance on record. Drafts are in `docs/security/policies/`.
7. **[CHANGED 13]** **Software dependencies** are checked every night against published advisories, not on each change (`.github/workflows/dependency-advisories-nightly.yml`, `scripts/check-dependency-advisories.mjs`). **[NEW 13]** It fails when a serious advisory is added to the number already recorded, and it passed on each of the three nights before 2026-12-24. Its findings are in `docs/security/dependency-advisories-2026-12-10.md`; the server patches were accepted by the owner (question 34) and are made, in the lock files only: `npm audit` now finds no high or critical advisory in either server codebase (`docs/security/dependency-advisories-2026-12-10.md`, "What was done"); the web app's six remain, all in code a browser never receives, until a major Firebase upgrade; the fixes reach the live system only through a release; **[CHANGED 14]** GitHub's secret scanning and push protection are a repository setting, approved by the owner on 2026-12-10 (`owner-decisions.md` question 32) and on (read from GitHub on 2026-12-24).
8. **Platform staff access:** today the administrator can read every record. "One district at a time, logged where the district can see it" is the decided direction (Q4) and is planned, not built.

---

## 1. Where it runs

- Google Firebase and Google Cloud: Authentication, Cloud Firestore (database), **[CHANGED 15]** Cloud Functions (server code, 281 functions in the main codebase), Hosting (the web site), Secret Manager, Cloud Storage (lesson PDFs only).
- **[CHANGED 16]** Server code runs in Google's `us-central1` region, which the code states and a test holds for every function (`functions/index.js:63-64`; `tests/platform/functionsRegion.test.mjs:25`). **The database's region is not recorded in the repository** (owner to confirm).
- Google operates the data centres, networks, disks and physical security. The platform has no servers of its own. Google's own audit reports (SOC 2, ISO 27001) cover that layer; they are Google's, not MathMaster's.
- **[CHANGED 17]** Encryption: Firebase Hosting and Google's APIs provide HTTPS for the traffic, and Google encrypts data at rest by default; both are Google's doing, as Google describes them. **[NEW 17]** *(Not verified by a test.)* The platform adds its own encryption in one place (the launch links placed in Google Classroom, AES-256-GCM, `functions/lib/linkToken.js`). **It does not add its own encryption to individual fields in the database.** **[NEW 18]** One exception is built and off: see "Teachers' Classroom permissions" in section 5.

## 2. How people sign in

| Who | How | Notes |
| --- | --- | --- |
| Teacher | Google account, or email and password | Must be on the teacher list kept by the administrator (`teacherDirectory`). Checked again by the server at every session start. |
| Student | School Google account, linked once with a class code | |
| Student | Student ID and a 4 to 8 digit PIN the student sets once with a class code | For students without Google accounts. |
| Administrator | Google or email and password | One fixed account; see "known gaps". |

Source: `docs/authentication.md`.

- **PINs** are never stored. The server keeps a scrypt hash with a salt for each student (`functions/lib/auth.js:134-150`) and compares in constant time. **[NEW 19]** *(Not verified by a test.)*
- **Guessing is slowed.** Eight wrong attempts lock that student ID's sign-in for ten minutes (`functions/lib/auth.js:34-35`). **[NEW 20]** A test holds the eight tries and the ten minutes (`tests/platform/studentSignInIdNotOnRoster.test.mjs:145`, `:301`). **[NEW 20]** It counts wrong class codes; no test tries eight wrong PINs in a row. A PIN is short, so the lock, not the hash, is the real protection, and the code says so.
- **[CHANGED 21]** **Sessions.** A person who does not tick "remember me" is signed out when that browser tab closes (`src/auth/authService.js:134`). **[NEW 21]** *(Not verified by a test.)* **[NEW 21]** A student who comes in from Google Classroom is different: they stay signed in on that browser for up to two hours, so each new Classroom link does not ask again (`src/auth/classroomSession.js:1`). There is no automatic sign-out after a period of inactivity. **[NEW 22]** *(Not verified by a test.)*
- **Single sign-on through ClassLink or Clever, and SAML:** planned (strategy, area 4). Not built.
- **Multi-factor:** none of the platform's own. Google sign-in carries the district's Google Workspace policy.

## 3. Who can read what

**[CHANGED 23]** Today authorization comes from four claims on the signed-in person's token: `role` (teacher or student), `studentId`, and two administrator flags. **[NEW 23]** The rules also know a district label and two more administrator labels, and none of them is given to anyone as shipped. **Only server code can set them** (`docs/authentication.md`, "Authorization comes from custom claims"). **[NEW 24]** A test holds that only two places in the server code write them (`tests/platform/districtSignInClaims.test.mjs:154`). The browser cannot assert a role.

Two layers enforce them:

1. **Database rules** **[CHANGED 25]** (`firestore.rules`, about 2,900 lines), which Google applies to every read and write from a browser.
2. **[CHANGED 26]** **Server functions**, which check the caller (`requireTeacher`, `requireStudent`, `requireRootAdmin` in `functions/functionsCommon.js:503-599`) and then any narrower condition (for example that the teacher teaches this student). **[NEW 26]** Tests hold this for the administrator's functions and for the functions they call with the wrong person; no single test covers every function.

| Data | Student | Teacher | Administrator |
| --- | --- | --- | --- |
| A student's record (name, grades, work, supports) `grades/{studentId}` | Their own only | Only students in classes they are teacher of record for (`firestore.rules:174-177`, `:991`) | All |
| Work history, evidence, scratch work | Their own | Teachers named on the record: the one it happened under and the current one (`firestore.rules:179-206`) | All |
| Live presence (who is working now) | **[CHANGED 27]** None to read | Only their current students (`firestore.rules:210-214`, `:1433-1434`) | **[CHANGED 27]** All |
| Sign-in records: PIN hashes, lockouts, account links, the teacher list | None | None | Through server functions only. No browser reads them (`firestore.rules:2806-2810`). |
| Teachers' Google Classroom permissions | None | None | None from a browser (`firestore.rules:2797`) |
| Conduct records, family messages | None | Through server functions, their own classes | Through server functions |
| Answer keys | None | **Any teacher** (see gaps) | All |
| Assignments library, class list, shared settings | Read what they are assigned | **Any teacher reads all** (see gaps) | All |

What a student's own device may change in its record is limited to named fields; grades, test results, identity and teacher overrides cannot be changed from a browser (`firestore.rules:497-504`, `:992-1000`).

**[CHANGED 28]** Rules are tested against Google's database emulator (`npm run test:rules`, 64 rule test files plus the main rules suite), and CI runs them on every pull request that changes more than documents. **[NEW 28]** A test fails when a collection in the rules has no case of its own and no stated reason.

## 4. Protecting tests and grades

- Answer keys are split away from the assignment a student's browser receives; secure tests are served question by question from the server (`functions/lib/secureExam*.js`).
- The server grades. Where the browser grades for speed, the server's result is the one recorded (`docs/handoffs/GRADE_TRUST_BOUNDARY_2026-10-03.md`).

## 5. Secrets

- Five secrets exist, all in Google Cloud Secret Manager and bound only to the functions that need them (`functions/lib/config.js:3-7`): the Google sign-in client id and secret for Classroom, the key that encrypts launch links, and one API key for each AI provider. **[NEW 29]** *(Not verified by a test.)*
- **[CHANGED 30]** No secret is meant to be in the repository, and GitHub's scanning looks for one on every push. **[NEW 30]** *(Not verified by a test.)* The web app's Firebase configuration is in the code; that is normal for Firebase and is an identifier, not a secret: access is decided by the rules above.
- **Teachers' Classroom permissions** (Google OAuth tokens) are stored in the database, readable only by server code. They are protected by Google's at-rest encryption but not separately encrypted by the platform. **Sealing them in the application is built and switched off (`SEAL_TEACHER_TOKENS = false`, `functions/lib/classroom.js:73`; AES-256-GCM with a key from the secret store, `functions/shared/tokenSealing.mjs`); the key does not exist yet; records already stored are re-sealed by `scripts/seal-teacher-tokens.mjs` (a dry run unless told otherwise), never run.** Creating the key and switching it on is the owner's go-ahead G8. **[NEW 31]** Tests hold that it is off, and that it works when it is on (`tests/platform/teacherTokenSealing.test.mjs:63`, `:90`).
- Rotation: no schedule is written down. Planned as part of the SOC 2 preparation list.

## 6. How changes are made and released

- **[CHANGED 32]** **Review and tests.** Changes come as pull requests. **[CHANGED 32]** GitHub refuses to merge one until the required check, "CI gate", has passed; it runs the platform test suite, the database-rules tests, lint and both builds, and for finished pull requests the browser tests for the areas changed (`AGENTS.md`, `docs/ci.md`). A push to main runs everything.
- **Who writes whose data must be declared.** A change that adds a database collection or a server function fails the tests until it says whether the data belongs to a district or to the platform (decision R8). A change that adds an outside service fails until it is listed (`tests/platform/outboundServices.test.mjs`).
- **Release.** Only a clean copy of the current main branch whose checks passed can be deployed; every deploy path runs `scripts/check-deploy-provenance.mjs` first, and an override is printed, never silent (`AGENTS.md`, "Deploy").
- **Traceability.** Each deployed function carries the commit it was built from; a public read-only function reports it, and the release stops if the running code is not the commit being released. Each release writes a report with the commands to roll back.
- **Honest limits.** The team is very small, so "review" is the automated gate plus the owner; there is no second human approver required by policy. **[NEW 33]** *(Not verified by a test.)* There is one production environment and no separate staging copy; testing before release is done in emulators and automated browsers.

## 7. What is logged and audited

- **Administrator actions** (adding or removing a teacher, changing a class or a student's teacher, permanent deletion, migrations) are written to `adminAuditLog` with who, what, the target and the time (`writeAdminAudit`, `functions/functionsCommon.js:674-685`). **[NEW 34]** Tests hold this for teacher access and permanent deletion; none checks that every administrator action is written. Server-only; a browser cannot read or alter it. **[NEW 34]** When a student is permanently deleted, the entries about them stay without the student's name or id.
- **Other records kept:** **[CHANGED 35]** each AI authoring call (who, when, size, cost, outcome; never the text the teacher sent), assignment deletions and repairs, merged student accounts, contacts with families, and changes to a student's learning path.
- **Server logs** go to Google Cloud Logging. The code avoids putting assignment content or AI prompts in logs. **[NEW 36]** *(Not verified by a test.)* Some log lines carry a student id for diagnosis. Log retention is Google's default unless changed in the console (**not recorded in the repository**).
- **Not there:** a log of every sign-in that a district can view; sign-in events are in Firebase's own records, not in a district-facing report. A district's own view of its audit log is planned with district administration.
- **Crash reporting** is off unless the owner turns it on, and carries no identity (`functions/shared/crashReport.mjs`).

## 8. Backups and recovery

**Known:** **[CHANGED 37]** Google says it stores Firestore data redundantly. A student's work is saved to the server as they go and the design of that is documented (`docs/handoffs/STUDENT_PERSISTENCE_V3_OPERATIONS.md`). Releases can be rolled back from their reports.

**[CHANGED 38]** **Recorded, not tested:** on 2026-12-12 the owner recorded that point-in-time recovery is on, keeping 7 days, and that scheduled backups are off (`docs/commercial/owner-decisions.md`, question 64). **[CHANGED 38]** Whether a restore has ever been rehearsed is not recorded on `main`. **[CHANGED 38]** Until it is, the honest answer to "do you have tested backups?" is **no**. This also matters for deletion: a deletion promise must say how long deleted data can remain in backups.

## 9. Deleting and exporting

- **[CHANGED 39]** **One student** can be permanently deleted by the administrator through a server function that deletes the student's own records, takes them out of shared ones, deletes their sign-in and writes an audit entry; it requires typing an exact confirmation (`permanentlyDeleteStudent`, `functions/accountsFunctions.js:3220`). **[NEW 39]** Records of contact with the family, family messages, conduct records and records of combined accounts are kept unless the district asks for them to go too.
- **A whole district's export and deletion:** Built on 2026-12-10 as tools an operator runs, **never yet used on the live system**: `scripts/export-district-data.mjs` (reads only; one file per collection, with a manifest of counts and checksums) and `scripts/purge-district-data.mjs` (deletes; writes a deletion certificate). **[CHANGED 40]** Both are dry runs unless told otherwise, and both are tested on made-up districts against a local test database (`npm run test:district-export-purge:emulator`; `tests/platform/districtPurge.test.mjs:476`, `tests/platform/districtExport.test.mjs:391`). With one district they treat every record as that district's and say so in the manifest (`scripts/lib/districtExport.mjs:21-26`); a second district needs the district label on every record first. **Deleting sign-in accounts and stored files:** built (`scripts/purge-district-accounts.mjs`, a dry run unless told otherwise with several typed confirmations) and never run. Decision Q11 (export on request, deletion after contract end) and the waiting period were accepted by the owner on 2026-12-10: deleted from live systems 30 days after the contract ends and from backups within 60 (the owner's answer of 2026-12-10, `owner-decisions.md` question 9; the tool's default is 30 days, `functions/shared/districtRecord.mjs:66`; decision log section 7; *the wording is for counsel*).

## 10. Known gaps, in order of importance

| # | Gap | Why it matters | Status |
| --- | --- | --- | --- |
| 1 | District separation not enforced | With two districts in today's database, any teacher could read every district's assignments, answer keys, class list and settings (tenancy design, section 1.3 B). | Designed in three layers (label, server guard counting first, rules behind a switch); the labels on records and on sign-ins are built and switched off; **[CHANGED 41]** the counting server guard is built and installed nowhere, and the request wrapper runs 278 of the 281 functions without refusing anyone; the rules accept a `district` key only as the caller's own (`firestore.rules:112-115`), and with no claims issued nobody can write it; **[CHANGED 42]** refusing is designed, and the rules check is a tested draft that is not in use; today's cross-district reach is measured by the isolation matrix. No second district before it is enforced and tested (Q2). |
| 2 | Administrator is one account in a customer's Google Workspace | That district's IT can reset or suspend it; with two districts it is a path between customers. | Owner's decision Q1: a company-owned account with a hardware key. |
| 3 | Standing staff access | The administrator can read all students. | Q4: one district at a time, logged, time-limited. Planned. |
| 4 | **[CHANGED 43]** Backups kept 7 days, and no rehearsed restore on record | Recovery and deletion promises depend on it. | **[CHANGED 43]** Recorded 2026-12-12: point-in-time recovery on, 7 days; scheduled backups off. |
| 5 | No incident plan in force, no security contact | Agreements require notice of a breach within 72 hours. | Draft policy written; owner to adopt. |
| 6 | No outside security test | Larger districts ask. | Buy one before or with the second district. |
| 7 | AI free text is not screened | See the data-flows document, section 3. A district can turn AI off (`aiAssist`, built 2026-12-10). | Acceptable use guidance for teachers; a screen for names is not planned. |
| 8 | Classroom tokens not separately encrypted | Database access in the console exposes them. | Sealing built, switched off; the key and the switch are go-ahead G8. |
| 9 | **[CHANGED 44]** Dependencies checked nightly only; no App Check; no inactivity sign-out | Standard questionnaire items. | **[CHANGED 45]** Dependency check: runs nightly. Server patches made (lock files; no high or critical left on the server), not yet released; the web app's remain (six: 1 critical, 5 high, all in Firebase code a browser never receives, per `docs/security/web-app-firebase-upgrade-assessment.md`; Firebase 13 would clear them but needs Node 24 and about 11.5 KB more first load, so it is recommended with a planned move to Node 24, not on its own) (question 34). **[CHANGED 46]** Secret scanning and push protection: on (question 32; read 2026-12-24). App Check: planned with its own design, because switching it on can lock out old browser tabs and the gradebook extension. |

## 11. Legal notes (for counsel; sources read 2026-12-10)

- The standard privacy agreement used in Texas (TX-NDPA v1r6, as seen in agreements signed in 2026) requires notice to the district within 72 hours of a confirmed breach and lets the district audit security once a year. The national version 2.2 also asks the vendor to follow one of a list of security frameworks (for example the NIST Cybersecurity Framework or the CIS Controls) and to have a security assessment at least once a year (§5.2, §5.3).
- Texas Education Code §32.155(a) requires an operator to maintain "reasonable security procedures and practices".
- The amended federal children's privacy rule (16 CFR 312.8(b), compliance date 2026-04-22) requires a written information security program with a named coordinator and a risk assessment at least once a year, where the rule applies.
- Texas Business & Commerce Code §521.053: a company holding data it does not own must notify the owner immediately after discovering a breach.

None of these is a statement that MathMaster complies; they are what the list above is measured against.

<!-- the page ends here -->

## Part 3. Old words and new words, side by side

| # | Old words | New words | What on `main` supports the new words | Why |
| ---: | --- | --- | --- | --- |
| 1 | **Status:** DRAFT for the owner. Written 2026-12-10 from the code on branch `claude/district-platform-phase2`. | **Status:** DRAFT for the owner. It is not legal advice, and nobody who wrote it is a lawyer. Written 2026-12-10; checked claim by claim against the code and tests on `main` at `df50a21a8c9c` on 2026-12-24. | The commit itself. | Says which code it now describes. |
| 2 | (nothing: this is new) | Where a sentence says "not verified by a test", it was read in the code, in a setting, or in a record, and no automated test would fail if it stopped being true. | This reading. | Explains the new mark. |
| 3 | - Nobody reads or writes anything without signing in. | - Nobody reads or writes a district's records from a browser without signing in. A few server functions answer before sign-in, because they have to: signing in itself, opening a Google Classroom link (which shows an assignment's title and due date), and saying which build is running. | `tests/rules/securityRules.test.mjs:793`, `tests/firestore-rules.test.mjs:438-442`, `tests/rules/serverOnlyCollectionsRules.test.mjs:123`. Before sign-in: `functions/classroomFunctions.js:2982-3001`; `tests/platform/functionsDeployProvenance.test.mjs:186`; `tests/platform/launchRedirectsTouchNothing.test.mjs:45`. | "Anything" was not true: these functions answer first. |
| 4 | - A teacher sees only the students in classes they teach. A student sees only their own record. | - A teacher reads the records of the students they teach now, and keeps the history of work done under them after a student moves. A student reads only their own record, never another student's. | `tests/rules/securityRules.test.mjs:165-191`, `:341`, `:355`, `:741`. | A former teacher keeps the older work, and a test holds that. |
| 5 | - Students' PINs are stored only as salted scrypt hashes, and repeated wrong guesses lock the account for a time. | - Students' PINs are stored only as salted scrypt hashes (not verified by a test). Repeated wrong guesses lock sign-in for a time. | Hashes: `functions/lib/auth.js:134-150`, code only. Lock: `tests/platform/studentSignInIdNotOnRoster.test.mjs:145`. | A test pins the lock. None would fail if the hashing changed. |
| 6 | - Secrets are in Google Cloud Secret Manager, never in the code. | - The program reads its secrets from Google Cloud Secret Manager; the code holds only their names. GitHub's secret scanning and push protection are on for the repository (read from its settings on 2026-12-24). | `functions/lib/config.js:3-7`; for the two AI keys, `tests/platform/assignmentIntegratedAiWiring.test.mjs:16`, `:25`; the setting: GitHub's own answer for the repository, not a test. | No test proves "never" for the whole repository. The scanning is now on. |
| 7 | - Every change is tested by an automated suite of about 2,170 test files plus database-rules tests before it can merge, and only a commit that passed those checks on the main branch can be released. Every running server function reports which commit it was built from. | - Every change must pass an automated check before it can merge: more than 2,600 test files, 64 more for the database rules, and others. The release tool refuses a commit that has not passed those checks on the main branch, unless the owner overrides it, and an override is printed. Every deployed server function is labelled with the commit it was built from. | Counted on `main`: `tests/platform` 2,485, `tests/tools` 144, `tests/rules` 64. Merge rule: GitHub ruleset "main: CI gate must pass", active (read 2026-12-24). `tests/platform/deployProvenance.test.mjs:108`, `:157`, `:203`; `tests/platform/functionsDeployProvenance.test.mjs:172`. | New counts; "only" left out the override; one function reports the commit, all carry the label. |
| 8 | now runs 187 functions, named in `tests/platform/districtRequestCoverage.test.mjs`, | now runs 278 of the 281 functions, named in `tests/platform/districtRequestCoverage.test.mjs`, | `tests/platform/districtRequestCoverage.test.mjs:182-197` (253 of 253, 8 of 9, 16 of 16 and 1 of 3). | New count, held by the test. |
| 9 | (3) a district check in the database rules behind a switch (designed). | (3) a district check in the database rules behind a switch (written as a draft, `firestore.rules.district-draft`, and tested; not in the rules in use). | `tests/rules/districtIsolationMatrixEnforced.test.mjs:75`. | It has moved on from a design to a tested draft. |
| 10 | 446 requests on a district's records, across 66 collections, are allowed whichever district the sign-in carries, and a different person of another district reaches the first district's records in 34 of them, all through rules open to a whole role (`assignments`, `examQuestionBank`, `modelingLabDefinitions`, `assignmentKeys`, `classes`, `grades` create). | 448 requests on a district's records, across 65 collections, are allowed whichever district the sign-in carries. A different person of another district reaches the first district's records in 28 cases, all through rules open to a whole role (`assignments`, `modelingLabDefinitions`, `assignmentKeys`, `classes`, `grades` create). | The checked-in table `tests/rules/districtIsolationMatrix.expected.json`, added up by the test's own summary (`tests/rules/helpers/districtIsolationMatrix.mjs`); held by `tests/rules/districtIsolationMatrix.test.mjs:67`. | The counts moved with the rules. The findings page of 2026-12-10 has the old ones. |
| 11 | (nothing: this is new) | *(Not verified by a test.)* | No test found. | A fact about Google's service; the code has no check of its own. |
| 12 | 5. **Backups:** whether they are switched on, and for how long they are kept, is not recorded anywhere in the repository. | 5. **Backups:** the owner recorded on 2026-12-12 that point-in-time recovery is on, keeping 7 days, and that scheduled backups are off. Nothing in the code checks it. *(Not verified by a test.)* | `docs/commercial/owner-decisions.md:394` (question 64). | It has been recorded since. |
| 13 | 7. **No automated scanning of software dependencies** for known vulnerabilities in the build pipeline. A nightly check of published advisories is built (`.github/workflows/dependency-advisories-nightly.yml`, `scripts/check-dependency-advisories.mjs`); it runs once it reaches the main branch, since scheduled jobs run only from there. | 7. **Software dependencies** are checked every night against published advisories, not on each change (`.github/workflows/dependency-advisories-nightly.yml`, `scripts/check-dependency-advisories.mjs`). It fails when a serious advisory is added to the number already recorded, and it passed on each of the three nights before 2026-12-24. | `tests/platform/dependencyAdvisories.test.mjs:33`, `:70`; the last three runs on GitHub, read 2026-12-24. | The check now runs; the old words say it does not yet. |
| 14 | GitHub's secret scanning and push protection are a repository setting, approved by the owner on 2026-12-10 (`owner-decisions.md` question 32) and not yet switched on: planned. | GitHub's secret scanning and push protection are a repository setting, approved by the owner on 2026-12-10 (`owner-decisions.md` question 32) and on (read from GitHub on 2026-12-24). | GitHub's own answer for the repository, 2026-12-24. | They are on now. |
| 15 | Cloud Functions (server code, about 250 functions), Hosting (the web site), Secret Manager, Cloud Storage (lesson PDFs only). | Cloud Functions (server code, 281 functions in the main codebase), Hosting (the web site), Secret Manager, Cloud Storage (lesson PDFs only). | `tests/platform/districtRequestCoverage.test.mjs:190-195`. | New count. |
| 16 | - Server code runs in Google's `us-central1` region (the default; no other region is set in code). | - Server code runs in Google's `us-central1` region, which the code states and a test holds for every function (`functions/index.js:63-64`; `tests/platform/functionsRegion.test.mjs:25`). | `functions/index.js:63-64`; `tests/platform/functionsRegion.test.mjs:25`. | The region is now set in code. |
| 17 | - Encryption: all traffic is HTTPS, provided by Firebase Hosting and Google's APIs. Data at rest is encrypted by Google by default. | - Encryption: Firebase Hosting and Google's APIs provide HTTPS for the traffic, and Google encrypts data at rest by default; both are Google's doing, as Google describes them. *(Not verified by a test.)* | No test. The hosting settings are in `firebase.json:47-113`. | "All traffic" is a claim about Google's service that no test of ours checks. |
| 18 | (nothing: this is new) | One exception is built and off: see "Teachers' Classroom permissions" in section 5. | `functions/lib/classroom.js:73`; `tests/platform/teacherTokenSealing.test.mjs:63`. | Points at the one that is built. |
| 19 | (nothing: this is new) | *(Not verified by a test.)* | `functions/lib/auth.js:134-150`: code only. | No test would fail if either changed. |
| 20 | (nothing: this is new) | A test holds the eight tries and the ten minutes (`tests/platform/studentSignInIdNotOnRoster.test.mjs:145`, `:301`). It counts wrong class codes; no test tries eight wrong PINs in a row. | `tests/platform/studentSignInIdNotOnRoster.test.mjs:145-169`, `:290-325`; one wrong PIN is counted, `:84`. Both kinds of guess use one counter, `functions/lib/auth.js:173-197`. | Says exactly what the test does. |
| 21 | - **Sessions.** A person who does not tick "remember me" is signed out when the browser closes (`src/auth/authService.js:134`). | - **Sessions.** A person who does not tick "remember me" is signed out when that browser tab closes (`src/auth/authService.js:134`). *(Not verified by a test.)* A student who comes in from Google Classroom is different: they stay signed in on that browser for up to two hours, so each new Classroom link does not ask again (`src/auth/classroomSession.js:1`). | `tests/platform/classroomStudentSession.test.mjs:18`, `:44`; `src/auth/authService.js:79-106`; `src/auth/AuthProvider.jsx:110`. | The old sentence is not true for a student who comes from Classroom. |
| 22 | (nothing: this is new) | *(Not verified by a test.)* | Search of `src/auth/` and `src/app/`. | A search of the sign-in code found none; no test says so. |
| 23 | Authorization comes from four claims on the signed-in person's token: `role` (teacher or student), `studentId`, and two administrator flags. | Today authorization comes from four claims on the signed-in person's token: `role` (teacher or student), `studentId`, and two administrator flags. The rules also know a district label and two more administrator labels, and none of them is given to anyone as shipped. | `firestore.rules:33-107`; `tests/platform/districtSignInClaims.test.mjs:46`; `tests/platform/platformRoles.test.mjs:56`. | The rules have learned more labels, all switched off. |
| 24 | (nothing: this is new) | A test holds that only two places in the server code write them (`tests/platform/districtSignInClaims.test.mjs:154`). | `tests/platform/districtSignInClaims.test.mjs:154`. | The claim is pinned; the page did not say so. |
| 25 | (`firestore.rules`, about 2,600 lines) | (`firestore.rules`, about 2,900 lines) | `firestore.rules` has 2,898 lines. | New count. |
| 26 | 2. **Server functions**, each of which begins by checking the caller (`requireTeacher`, `requireStudent`, `requireRootAdmin` in `functions/functionsCommon.js:489-585`), and then any narrower condition (for example that the teacher teaches this student). | 2. **Server functions**, which check the caller (`requireTeacher`, `requireStudent`, `requireRootAdmin` in `functions/functionsCommon.js:503-599`) and then any narrower condition (for example that the teacher teaches this student). Tests hold this for the administrator's functions and for the functions they call with the wrong person; no single test covers every function. | `tests/platform/rolePolicy.test.mjs:58`, `:171`; `tests/platform/districtFeatureGate.test.mjs:222`; `tests/integration/callableBoundaries/refusedBeforeReading.test.mjs:75`; `tests/integration/callableBoundaries/responseInspectorBoundaries.test.mjs:224-289`. | "Each ... begins by" is more than the tests show, and a few functions answer before sign-in. |
| 27 | \| Live presence (who is working now) \| \| Only their current students (`firestore.rules:109-115`) \| \| | \| Live presence (who is working now) \| None to read \| Only their current students (`firestore.rules:210-214`, `:1433-1434`) \| All \| | `firestore.rules:1433-1434`; `tests/rules/securityRules.test.mjs:363`; `tests/rules/districtIsolationMatrix.test.mjs:67`. | The administrator can read it; the table left the cell empty. |
| 28 | Rules are tested against Google's database emulator (`npm run test:rules`, 34 rule test files plus the main rules suite), and CI runs them on every pull request. | Rules are tested against Google's database emulator (`npm run test:rules`, 64 rule test files plus the main rules suite), and CI runs them on every pull request that changes more than documents. A test fails when a collection in the rules has no case of its own and no stated reason. | 64 files in `tests/rules`; `.github/workflows/full-platform-suite.yml:129-130`; `tests/platform/ciPlan.test.mjs:218-226`; `tests/platform/firestoreRulesCollectionCoverage.test.mjs:195`. | New count; a change to documents alone runs the light checks. |
| 29 | (nothing: this is new) | *(Not verified by a test.)* | `functions/lib/config.js:3-7`, `:60-63`. | Read in the code; no test lists which function holds which secret. |
| 30 | - No secret is in the repository. | - No secret is meant to be in the repository, and GitHub's scanning looks for one on every push. *(Not verified by a test.)* | GitHub's own answer for the repository, 2026-12-24. | A flat "no secret" cannot be shown by a test. |
| 31 | (nothing: this is new) | Tests hold that it is off, and that it works when it is on (`tests/platform/teacherTokenSealing.test.mjs:63`, `:90`). | `tests/platform/teacherTokenSealing.test.mjs:63`, `:90`; `tests/platform/tokenSealing.test.mjs:23`. | The claim is pinned; the page did not say so. |
| 32 | - **Review and tests.** Every change is a pull request. One required check, "CI gate", must pass before merge; | - **Review and tests.** Changes come as pull requests. GitHub refuses to merge one until the required check, "CI gate", has passed; | GitHub ruleset "main: CI gate must pass", active, read 2026-12-24; `tests/platform/ciWorkflow.test.mjs:66`, `:261`. | The rule on GitHub requires the check. The rest is how the team works. |
| 33 | (nothing: this is new) | *(Not verified by a test.)* | GitHub ruleset, read 2026-12-24. | A fact about how the company works; the GitHub rule asks for no approver. |
| 34 | (nothing: this is new) | Tests hold this for teacher access and permanent deletion; none checks that every administrator action is written. When a student is permanently deleted, the entries about them stay without the student's name or id. | `tests/platform/adminAuthority.test.mjs:115`; `tests/integration/studentDeletion/studentDeletion.test.mjs:435`, `:1497`; browser: `tests/firestore-rules.test.mjs:445-457`, `tests/rules/securityRules.test.mjs:801`. | Says which actions a test covers, and what a deletion does to the log. |
| 35 | - **Other records kept:** each AI authoring call (who, when, size, outcome; never the text), | - **Other records kept:** each AI authoring call (who, when, size, cost, outcome; never the text the teacher sent), | `tests/platform/assignmentIntegratedAiWiring.test.mjs:122`; `functions/authoringFunctions.js:323-336`. | Cost is kept too. |
| 36 | (nothing: this is new) | *(Not verified by a test.)* | `functions/authoringFunctions.js:197-211`. | A habit of the code that no general test holds. |
| 37 | Google stores Firestore data redundantly. | Google says it stores Firestore data redundantly. | Google's own description; no test. | It is Google's claim, not ours. |
| 38 | **Not known from the repository:** whether scheduled database backups or point-in-time recovery are switched on, how long they are kept, and whether a restore has ever been rehearsed. Until that is written down, the honest answer to "do you have tested backups?" is **no**. | **Recorded, not tested:** on 2026-12-12 the owner recorded that point-in-time recovery is on, keeping 7 days, and that scheduled backups are off (`docs/commercial/owner-decisions.md`, question 64). Whether a restore has ever been rehearsed is not recorded on `main`. Until it is, the honest answer to "do you have tested backups?" is **no**. | `docs/commercial/owner-decisions.md:394`. | Part of it has been recorded since. |
| 39 | - **One student** can be permanently deleted by the administrator through a server function that removes the student's records across collections, revokes their sign-in and writes an audit entry; it requires typing an exact confirmation (`permanentlyDeleteStudent`, `functions/accountsFunctions.js:2656`). | - **One student** can be permanently deleted by the administrator through a server function that deletes the student's own records, takes them out of shared ones, deletes their sign-in and writes an audit entry; it requires typing an exact confirmation (`permanentlyDeleteStudent`, `functions/accountsFunctions.js:3220`). Records of contact with the family, family messages, conduct records and records of combined accounts are kept unless the district asks for them to go too. | `tests/integration/studentDeletion/studentDeletion.test.mjs:420`, `:435`, `:66-81`; `tests/platform/adminAuthority.test.mjs:65`. | What is kept was not said. |
| 40 | Both are dry runs unless told otherwise, and both are tested against a local test database (`npm run test:district-export-purge:emulator`). | Both are dry runs unless told otherwise, and both are tested on made-up districts against a local test database (`npm run test:district-export-purge:emulator`; `tests/platform/districtPurge.test.mjs:476`, `tests/platform/districtExport.test.mjs:391`). | `tests/integration/districtExportPurge/districtExportPurge.test.mjs:80`, `:198`; `tests/platform/districtPurge.test.mjs:476`; `tests/platform/districtExport.test.mjs:391`. | Says the districts are made up, and names the tests. |
| 41 | the counting server guard is built and installed nowhere, and the request wrapper runs 187 functions without refusing anyone; | the counting server guard is built and installed nowhere, and the request wrapper runs 278 of the 281 functions without refusing anyone; | `tests/platform/districtGuard.test.mjs:322`; `tests/platform/districtRequestCoverage.test.mjs:182-197`. | New count. |
| 42 | refusing and the rules check are designed, not built; | refusing is designed, and the rules check is a tested draft that is not in use; | `tests/rules/districtIsolationMatrixEnforced.test.mjs:75`. | As in the first list. |
| 43 | \| 4 \| Backups unstated \| Recovery and deletion promises depend on it. \| Owner to switch on and record. \| | \| 4 \| Backups kept 7 days, and no rehearsed restore on record \| Recovery and deletion promises depend on it. \| Recorded 2026-12-12: point-in-time recovery on, 7 days; scheduled backups off. \| | `docs/commercial/owner-decisions.md:394`. | It has been recorded since. |
| 44 | \| 9 \| No dependency scanning; no App Check; no inactivity sign-out \| | \| 9 \| Dependencies checked nightly only; no App Check; no inactivity sign-out \| | `.github/workflows/dependency-advisories-nightly.yml`. | The nightly check runs now. |
| 45 | Dependency check: built, runs nightly once on main. | Dependency check: runs nightly. | GitHub's list of its runs, read 2026-12-24; `tests/platform/dependencyAdvisories.test.mjs:70`. | It runs now. |
| 46 | Secret scanning and push protection: approved by the owner (question 32), not yet switched on. | Secret scanning and push protection: on (question 32; read 2026-12-24). | GitHub's own answer for the repository, 2026-12-24. | They are on now. |

## Part 4. Each claim, and what holds it

"Pinned" means a test on `main` fails if it stops being true. **This table leaves something out on purpose. One matter: detail with the lanes lead.**

| Section | Claim | What holds it | What was done |
| --- | --- | --- | --- |
| Top | A browser reads and writes no district record without sign-in | `tests/rules/securityRules.test.mjs:793`; `tests/firestore-rules.test.mjs:438-442` | Reworded; pinned |
| Top | What a person may do is decided by claims only the server sets | `tests/platform/districtSignInClaims.test.mjs:154`; `tests/platform/rolePolicy.test.mjs:79`, `:93` | Kept; pinned |
| Top | A teacher reads their own students; a student their own record | `tests/rules/securityRules.test.mjs:165-205`, `:341`, `:741` | Reworded; pinned |
| Top | PINs only as salted scrypt hashes | `functions/lib/auth.js:134-150` | Reworded; **not verified by a test** |
| Top | Wrong guesses lock sign-in | `tests/platform/studentSignInIdNotOnRoster.test.mjs:145`; for Google accounts, `tests/integration/securityReview20261128.test.mjs:108` | Kept; pinned |
| Top | Secrets are read from Secret Manager | `functions/lib/config.js:3-7`; two of the five: `tests/platform/assignmentIntegratedAiWiring.test.mjs:16`, `:25` | Reworded; partly pinned |
| Top | Tests before merging; checks before releasing | `tests/platform/ciWorkflow.test.mjs:66`, `:261`; `tests/platform/deployProvenance.test.mjs:108`, `:139`, `:203` | Reworded; pinned |
| Top | Every function carries its commit | `tests/platform/functionsDeployProvenance.test.mjs:172` | Reworded; pinned |
| Top | No advertising, tracking or analytics | `tests/platform/siteClaimsNoTracking.test.mjs:48`, `:55`, `:60` | Kept; pinned |
| Not there yet, 1 | District labels are built and off | `tests/platform/districtSignInClaims.test.mjs:46`; `functions/shared/districtTenancy.mjs:53-75` | Kept; pinned |
| Not there yet, 1 | The counting guard is installed nowhere | `tests/platform/districtGuard.test.mjs:322`, `:336` | Kept; pinned |
| Not there yet, 1 | The wrapper refuses nobody | `tests/platform/districtRequestCoverage.test.mjs:182`; `functions/lib/districtRequest.js:16-24` | Reworded (new count); pinned |
| Not there yet, 1 | The district record is for server code only | `tests/rules/districtRecordRules.test.mjs:101`, `:116` | Kept; pinned |
| Not there yet, 1 | What today's rules allow across districts | `tests/rules/districtIsolationMatrix.test.mjs:67` | Reworded (new counts); pinned |
| Not there yet, 2, 4, 6 | The one administrator account; no outside test or SOC 2 report; no plan in force | No code can show it | Kept; **not verified by a test** |
| Not there yet, 3 | No multi-factor requirement of the platform's own | Searched for, not found | Kept; **not verified by a test** |
| Not there yet, 5 | Backups | `docs/commercial/owner-decisions.md:394` | Reworded; **not verified by a test** |
| Not there yet, 7 | Dependencies are checked nightly; server code has no high or critical advisory | `tests/platform/dependencyAdvisories.test.mjs:33`, `:62`, `:70`; `scripts/dependency-advisories-baseline.json` | Reworded; pinned |
| Not there yet, 8 | The administrator can read every record | `tests/rules/securityRules.test.mjs:205` | Kept; pinned |
| 1 | Region | `tests/platform/functionsRegion.test.mjs:25` | Reworded; pinned |
| 1 | HTTPS, and encryption at rest | Google's description of its service | Reworded; **not verified by a test** |
| 1 | Classroom links are encrypted (AES-256-GCM) | `functions/lib/linkToken.js:4-32`; good and bad links: `tests/platform/launchRedirectsTouchNothing.test.mjs:45` | Kept; the behaviour is pinned, the cipher is read in the code |
| 2 | A teacher must be on the list, and is asked again at every start | `tests/platform/unverifiedTeacherSignInsReport.test.mjs:274`; `tests/integration/callableBoundaries/unverifiedTeacherSignIn.test.mjs:52-70` | Kept; pinned |
| 2 | A Google account is linked once, with a class code | `tests/integration/securityReview20261128.test.mjs:93`, `:101`, `:108` | Kept; pinned |
| 2 | A PIN is 4 to 8 digits | `functions/lib/auth.js:29`, `:114-123` | Kept; read in the code, no test |
| 2 | One fixed administrator account | `tests/platform/adminAuthority.test.mjs:14`, `:26`; `tests/platform/rolePolicy.test.mjs:86` | Kept; pinned |
| 2 | PINs compared in constant time | `functions/lib/auth.js:144-150` | Kept; marked **not verified by a test** |
| 2 | Eight tries, ten minutes | `tests/platform/studentSignInIdNotOnRoster.test.mjs:145`, `:301` | Kept; pinned |
| 2 | When a session ends | `src/auth/authService.js:130-134`; Classroom: `tests/platform/classroomStudentSession.test.mjs:18`, `:44` | Reworded; partly pinned |
| 2 | No sign-out for inactivity; ClassLink, Clever and SAML not built | Searched for, not found | Kept; **not verified by a test** |
| 3 | A student's record: who reads it | `tests/rules/securityRules.test.mjs:165-212`, `:741` | Kept; pinned |
| 3 | Work history: the teacher then and the teacher now | `tests/rules/securityRules.test.mjs:312-355` | Kept; pinned |
| 3 | Live presence | `tests/rules/securityRules.test.mjs:363` | Reworded; pinned |
| 3 | Sign-in records and the teacher list: no browser | `tests/firestore-rules.test.mjs:445-457`; `tests/rules/securityRules.test.mjs:801` | Kept; pinned |
| 3 | Teachers' Classroom permissions, conduct records, family messages: no browser | `tests/rules/serverOnlyCollectionsRules.test.mjs:123` | Kept; pinned |
| 3 | A student's device can change only named fields, and no grade | `tests/rules/gradeAuthorityRules.test.mjs:183-497`; `tests/platform/gradeDocumentAuthority.test.mjs:59-103` | Kept; pinned |
| 4 | Secure tests are run by the server; the browser gets states and no answers | `tests/platform/secureExamServerNavigation.test.mjs:43`, `:75`, `:226`; `tests/rules/securityRules.test.mjs:829` | Kept; pinned |
| 4 | The server's mark is the one recorded | `tests/integration/callableBoundaries/serverDecidesEveryMark.test.mjs:76-128`; `tests/integration/callableBoundaries/replacementVerdictIngestion.test.mjs:71` | Kept; pinned |
| 5 | Five secrets, each bound where needed | `functions/lib/config.js:3-7`, `:60-63` | Kept; marked **not verified by a test** |
| 5 | Classroom permissions: server only; sealing built and off | `tests/rules/serverOnlyCollectionsRules.test.mjs:123`; `tests/platform/teacherTokenSealing.test.mjs:63`, `:90`; `tests/platform/teacherTokenReseal.test.mjs:174` | Kept; pinned |
| 6 | A new collection, function or outside service must be declared | `tests/platform/tenancyInventory.test.mjs:130`, `:205`; `tests/platform/outboundServices.test.mjs:44`, `:52` | Kept; pinned |
| 6 | What can be deployed; an override is printed | `tests/platform/deployProvenance.test.mjs:28-60`, `:157`, `:203` | Kept; pinned |
| 6 | A release stops if the running code is another commit; its report says how to roll back | `tests/platform/releasePlan.test.mjs:269`; `tests/platform/releaseReadinessFollowUps.test.mjs:206` | Kept; pinned |
| 7 | Administrator actions are logged; no browser reads the log | `tests/platform/adminAuthority.test.mjs:115`; `tests/firestore-rules.test.mjs:445-457` | Reworded; partly pinned |
| 7 | AI calls are logged without the text | `tests/platform/assignmentIntegratedAiWiring.test.mjs:122` | Reworded; pinned |
| 7 | Server logs avoid lesson text and prompts | Read in the code | Kept; marked **not verified by a test** |
| 7 | Crash reports are off, and carry nobody's identity | `tests/platform/platformHealthService.test.mjs:83`, `:130`; `tests/platform/crashReportScrubbing.test.mjs:127` | Kept; pinned |
| 8 | Backups and restores | `docs/commercial/owner-decisions.md:394` | Reworded; **not verified by a test** |
| 9 | Deleting one student | `tests/integration/studentDeletion/studentDeletion.test.mjs:420`, `:435`; `tests/platform/adminAuthority.test.mjs:65` | Reworded; pinned |
| 9 | Exporting and deleting a district | `tests/integration/districtExportPurge/districtExportPurge.test.mjs:80`, `:198`; `tests/integration/districtExportPurge/accountsPurge.test.mjs:111` | Reworded; pinned |
| 9 | The 30-day wait | `tests/platform/districtPurge.test.mjs:143`, `:236` | Kept; pinned |
| 11 | Legal notes | Not code | Kept; not read again |

## Part 5. Questions for you

| # | Question | Our recommendation |
| ---: | --- | --- |
| O1 | Do you approve the new words in Part 2? | Not until the one matter above is settled. Then yes. |
| O2 | Should "not verified by a test" stay in the copy a district reads? | Yes. It is honest, and a careful reviewer will ask. |
| O3 | May we ask for small tests that hold the PIN hashing, eight wrong PINs in a row, and the list of which function holds which secret? | Yes. They are short, change nothing a person sees, and would remove three of the marks. |
| O4 | Will you look in the Google console and write down the backup settings and the database's location, with the date? | Yes. Both are on your list already, and every questionnaire asks. |
| O5 | Should the security questionnaire and the SOC 2 page get the same corrections? | Yes, in one later patch. They repeat some of the old sentences, and were not changed here. |

## Part 6. What could not be checked

- **The live system.** Which rules, switches and settings are really in force there is not in the code.
- **Google's side:** encryption, redundancy, data centres, its audit reports, and how long logs are kept.
- **GitHub's settings** (the merge rule, secret scanning, push protection, the nightly runs) were read on 2026-12-24. They can be changed without a change to the code.
- **The rules and server tests were read, not run here.** GitHub ran them on this same `main` and they passed: run 51521541943.
- **The numbers of the isolation table** were added up from the checked-in table with the test's own summary, not measured again.
- **Whether the server patches of 2026-12-10 have been released.** The page still says they have not; no record of it was looked for beyond `main`.
- **The legal notes** (section 11) were not read again against the law.
- **The other documents this page points to** were not checked.

## Line numbers corrected, with no change of words

These are corrected in the patch and not marked in Part 2.

| Was | Now |
| --- | --- |
| `functions/shared/districtTenancy.mjs:53` | `functions/shared/districtTenancy.mjs:55` |
| `functions/shared/districtTenancy.mjs:60` | `functions/shared/districtTenancy.mjs:62` |
| (`districtRequest.js:15-22`) | (`functions/lib/districtRequest.js:16-24`) |
| (`firestore.rules:2620-2624`) | (`firestore.rules:2824-2828`) |
| (`functions/lib/auth.js:135-149`) | (`functions/lib/auth.js:134-150`) |
| (`firestore.rules:75-78`, `:878`) | (`firestore.rules:174-177`, `:991`) |
| (`firestore.rules:99-107`) | (`firestore.rules:179-206`) |
| (`firestore.rules:2602-2621`) | (`firestore.rules:2806-2810`) |
| (`firestore.rules:2593`) | (`firestore.rules:2797`) |
| (`firestore.rules:878-888`) | (`firestore.rules:497-504`, `:992-1000`) |
| `functions/shared/districtRecord.mjs:64` | `functions/shared/districtRecord.mjs:66` |
| (`firestore.rules:39-42`) | (`firestore.rules:112-115`) |
