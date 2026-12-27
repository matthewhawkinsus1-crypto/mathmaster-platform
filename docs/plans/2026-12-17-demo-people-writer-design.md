# The demo people writer: the design

**Date:** 2026-12-17. **By:** the demo-district-early lane, for the lead and the owner. **Status:** DESIGN ONLY. No code is written until the owner says yes. It is item 1 of section 2 of [the demo district before January](2026-12-17-demo-district-before-january.md) (called "the page" below).

**On `main` (2026-12-19, the people-writer lane).** The tool was cut onto `main` from the spine with three differences, each because `main` lacks a spine-only piece:
- a spare student's roster row has no `classJoinedAt`: `main`'s `createStudentAccount` does not write it (that field is F2, spine only; both write it now);
- the shapes are pinned against what `setTeacherAccess`, `saveClass` and `createStudentAccount` really write, in the emulator (`tests/integration/demoPeopleWriter/demoPeopleShapes.test.mjs`), not through `realShapes.mjs` (spine only);
- the way back is rehearsed on the emulators (`demoPeopleWayBack.test.mjs`; the operator steps: [the people writer and its way back](2026-12-19-people-writer-and-its-way-back.md)).

The rest of this page is the design as it was approved, and its references to `realShapes.mjs` and `classJoinFields` describe the spine.

**What it is for.** Today nothing can put a teacher, a class or a student into the demo district:
- `saveClass`, `createStudentAccount` and `setTeacherAccess` are root-administrator-only;
- each one stamps the caller's district, which is the first district (KG15 (3); `functions/accountsFunctions.js:1107-1108`, `:843-844`, `:2074-2075`);
- a student's Google link never creates a roster row (`functions/classroomFunctions.js:334-339`).

Both rehearsals stand in for the missing tool by writing B's people by hand, "as a rostering connector would" (`tests/integration/breakRehearsal/breakRehearsal.test.mjs:1548-1557`). This tool is that hand-writing, made into an operator tool with the guards every other operator tool has.

**What it is not:**
- not a server function;
- not the seeder (no assignments, no student work);
- not the roster import (no spreadsheet, no course map, no explicit-district change to the creation functions);
- not for a real district. It refuses everything outside the demo district's made-up ids and demo domain.

**Revised 2026-12-17** after the audit's read (`docs/plans/2026-12-17-demo-district-early-adversarial-read.md`, second half, on `claude/lane-rostering-designs` at `4db9ec13b`). Its verdict: **take with changes** (W1 to W8). The lead's rulings are applied below, each marked with its finding.

**Preconditions to building it** (W1, W6, W7):
- the district record's `demo: true` field exists (the page, section 2, item 2);
- the made-up name lists live outside `tests/`. A file under `scripts/` may not import from `tests/`. Today the lists are `FIRST` and `LAST` in `tests/browser/teacherWorkflow/fixture.js:60-61`; they move to the one content module of the demo design, section 1, at a path both may read;
- the owner has agreed the nine-digit id block with whoever issues the first district's student ids.

**Name:** `scripts/write-demo-people.mjs`, with its logic in `scripts/lib/demoPeopleWriter.mjs`. Both names are proposals.

---

## 1. What it writes

**Its input** is one private file (mode 0600, outside the repository; refused otherwise, as `keepOutputPrivate` and `outputPlaceProblem` refuse for every tool's `--out`). The file names:
- the district id;
- the training teachers' emails;
- the classes: name, course, level, period, and which teacher;
- how many spare students each class gets.

The tool makes the student ids and names. Nobody types them, so no real child's name or id can be typed in by mistake:
- **ids** run upward from the start of the made-up range (section 2, guard 9);
- **names** come from the demo school's invented name lists, from their new home outside `tests/` (precondition above; W6).

**Shapes.** Every record has the shape the app's own writer gives it, built by the same shared code wherever that code is shared. Each record gets `district: <demo id>`, set explicitly by the tool. It does not depend on `stampDistrict`, which hands a record back unchanged while `stampNewWrites` is off (`functions/shared/districtTenancy.mjs`, `stampDistrict`). Guard 7 requires `stampNewWrites` on anyway.

The creation functions' literals live in `functions/accountsFunctions.js`. `tests/integration/breakRehearsal/realShapes.mjs` already copies them and pins them against what the callables write in the emulator (the findings, "The records the rehearsals seed"). The tool's builders are a fourth copy of those literals. A platform test holds them equal, field for field, to `realShapes.mjs`, so a change to a callable that the rehearsal pins also fails the tool's test.

| # | Record | Path | Fields (as the app's writer writes them) | Whose shape | `district` |
|---|---|---|---|---|---|
| 1 | A training teacher's staff record | `teacherDirectory/{email}` | `email` (normalized: `authLib.normalizeEmail`), `active: true`, `accessLevel: "teacher"`, `updatedAt`, `updatedBy` (see "The values with no administrator", below) | `setTeacherAccess` (`accountsFunctions.js:2109-2115`); `realShapes.mjs` `teacherRecord`. No `uid`: the first Google sign-in links it, as for any new teacher | demo |
| 2 | A demo class | `classes/{new id}` | `name`, `course`, `courseLevel`, `period`, `status`, `teacherOfRecord`, from `normalizeClassInput` (`functions/shared/classModel.mjs:77-102`); `createdAt`, `createdBy`, `updatedAt`, `updatedBy` | `saveClass` (`accountsFunctions.js:1133-1139`); `realShapes.mjs` `classRecord` | demo |
| 3 | A spare student's roster row | `grades/{id}` | `firstName`, `lastName`, `displayName` (checked by `validateStudentNameInput`, `functions/shared/studentIdentity.mjs:360`); `sisStudentId` = the id; `sisStudentIdVerifiedAt`, `sisStudentIdVerifiedBy`; `classId`, `classPeriod`, `assignedTeacherEmail` (`membershipFieldsFor`); the class-join fields (`classJoinFields`); `status: "active"`; `profile`, `gradesByAssignment`, `assignmentActivity`, `dolGradesByAssignment`, `classworkGradesByAssignment`, `supportUsageByAssignment`, all `{}`; `createdAt`, `createdBy` | `createStudentAccount` (`accountsFunctions.js:963-985`); `realShapes.mjs` `rosterRow` | demo |
| 4 | The id's alias | `studentAliases/{ID KEY}` | `key`, `studentId`, `createdAt` | `createStudentAccount` (`:986-990`). The callable writes it in the same batch as the row. A row without its alias is a shape no writer makes | demo |
| 5 | One audit entry per student, teacher and class | `adminAuditLog/{auto}` | `actorUid: null`, `actorEmail`: the operator's (from `--operator-email`), `action`: `student_account_created`, `teacher_access_granted` or `class_created`, `target`, `details` as the callable's, with `tool: "write-demo-people"` and `plan: <fingerprint>` **inside `details`**, not at the top level, so the entry keeps a shape the writers make (W6) | `createStudentAccount` (`:991-1004`), `setTeacherAccess` (`:2116-2119`), `saveClass` (`writeAdminAudit(db, actor, "class_created", ref.id, { ...record, rostersUpdated })`, about `:1177`). A real tool reuses `writeAdminAudit`'s shape | demo |

**The values with no administrator (W6).** In every callable, `createdBy` and `updatedBy` are the administrator's uid, and `sisStudentIdVerifiedBy` is the actor's email. The tool has no uid.
- `sisStudentIdVerifiedBy`: the operator's email (`--operator-email`).
- `createdBy` and `updatedBy`: `null`, as `actorUid` is in the audit entry.
- **A check for the build:** every reader of `createdBy` and `updatedBy` on `teacherDirectory`, `classes` and `grades` is listed, and each is shown to accept `null`. The readers found so far compare `createdBy` with a teacher's uid on **other** collections (`functions/testCycleFunctions.js:1360`, `:2025`, exam sessions), so a `null` there would mean "nobody", which is the truth.

**Not written:**
- no credential and no PIN (`studentCredentials`), by decision 71. A trainee chooses their own PIN at first sign-in;
- no class code. The training teacher issues it (`issueClassJoinCode` asks only `requireTeacher`, `accountsFunctions.js:666-667`);
- no sign-in account. Each training teacher's Google account is created by Google on the demo domain, and the Firebase account at their first sign-in;
- no assignment, no student work, no Live Challenge record;
- nothing in a platform collection, and nothing in `settings`. **Since 27 December 2026** the first run also creates the demo's own seven settings, at `districts/mathmaster-demo/settings/` (`scripts/lib/demoSettings.mjs`): bells, marking periods, courses by period, folders, pacing, and two empty ones. The district's data purge removes them. A class's period must be 1 to 8, and is stored as "Period 3", the name the bells use.

**How it writes:**
- **Create only.** Every document is written with `create()`, never `set()` or a merge. A document already there is refused before anything is written (guard 11). A rerun can never change a record.
- **Batches: one per class, and at most 100 students a class (W3, chosen).** A class's batch holds the class, its teacher's staff record if this plan creates it, the class's and teacher's audit entries, and for each student a row, an alias and an audit entry. At 100 students that is at most 304 writes, under the repository's own ceiling of 450 a commit (`functions/shared/studentAccountMerge.mjs:71-73`, `MERGE_MAX_WRITES`), itself under Firestore's 500.
  - **Why this, and not several batches a class:** with one batch, a class is all or nothing, so a student can never exist without their class, and the journal records whole classes only. Several batches would need the class and teacher written first and a journal that understands a half-written class. That is more code in an audited tool, for a demo whose training classes are smaller than 100.
  - The journal (guard 6) records each batch once it has committed.

---

## 2. Its guards

Each guard says what it refuses and where the same guard already exists.

| # | Guard | Refuses | As in |
|---|---|---|---|
| 1 | **The operator load guard**, first import (`scripts/lib/operatorLoadGuard.mjs`) | Loading anything the guard does not allow. The tool's own files join the guard's pinned lists, which **needs the audit** | Every operator tool |
| 2 | **The backend decided and printed before anything opens** (`scripts/lib/districtDataCli.mjs`) | A run whose backend (emulator or live) is not the one printed | Every district tool |
| 3 | **`--project` typed, and typed again as `--confirm-project`** | Any default project; two that differ | `write-district-record.mjs`, `purge-students.mjs` |
| 4 | **The dry run.** Without `--execute` it reads only. It prints: counts (teachers, classes, students, aliases, audit entries); the id range used; every refusal below, all at once; and a **plan fingerprint** (sha256 over the plan's documents, the project and the district). It writes the plan to a private `--out` | Nothing: it writes nothing to the project | `write-district-record.mjs` (fingerprint), `purge-students.mjs` (plan file) |
| 5 | **`--execute --plan <fingerprint>`**, with `--operator "<full name>"`, `--operator-email <email>`, and the typed confirmation `WRITE <n> DEMO PEOPLE TO <district>` (n = teachers + students) | A plan that differs from the fingerprint, a missing name or email, a mistyped confirmation, an unknown argument (a mistyped `--execute` never quietly becomes a dry run) | `purge-students.mjs` (`--kept-records-confirmation`), `write-district-record.mjs` |
| 6 | **A journal and `--resume`.** The journal sits in `--out`. Each committed batch is recorded. `--resume` with the same command finishes the rest and never sends a committed batch again. A batch found written but not journaled (a crash between commit and journal) is checked equal to the plan and recorded | A resume whose plan or fingerprint differs; a batch found written that differs from the plan | `purge-students.mjs --resume` (KG1) |
| 7 | **The checkout's switches (W2).** `claimRequired` on, and **`jobWalksReadiness` itself** asked for two active districts (`activeDistricts: 2`, the switches of this checkout with `BROWSER_CARRIES_DISTRICT`), answering ready. That covers `stampNewWrites`, `scopeJobWalks`, `knownDistrictsFromRecords`, `requestDistrictFromAccount`, `issueDistrictClaim` and the browser's switch by the code's own rule (`districtTenancy.mjs`, `jobWalksReadiness`: stamping with two active districts and `scopeJobWalks` off means "every job's pass walks every district's records") | A run before the page's step 17. Readiness judges the checkout, not the deployment (KG11), so this is a check against accidents, as there | `districtRecordWriter.mjs` D2; `jobWalksReadiness` |
| 8 | **The demo district only (W1).** The district id given equals one checked-in constant, `DEMO_DISTRICT_ID`, and its record exists, is valid, is active, carries **`demo: true`**, and is not in the program's own list. **No fallback:** without the `demo` field the tool is not built (precondition), and it refuses any other id whatever its record says | A run for the first district or any real second district, which would otherwise pass guards 8 and 10 and receive staff, classes and students with none of the roster import's checks | `write-district-record.mjs` (the record's own reader) |
| 9 | **Made-up ids only.** A **condition of running** (W7): the owner has agreed the nine-digit block with whoever issues the first district's ids, because the guard can refuse an id that exists, not a real id that will exist after re-rostering. Then: Every student id is digits only (as `createStudentAccount` requires, `:857-862`), inside one checked-in range `DEMO_STUDENT_ID_RANGE`, which the owner decides (section 5). No id may already exist anywhere, in any district: not as a `grades` row (case-insensitive), not as a `studentAliases` key, not as anyone's `sisStudentId` (the same checks as `createStudentAccount`, `:942-960`) | An id outside the range; an id already taken | `createStudentAccount` |
| 10 | **The demo domain only.** Every teacher's email ends in exactly one domain, the demo record's `identity.allowedEmailDomains`. That list must hold exactly one domain, and no other district's record may hold it | Any other address (a trainee's school or personal address above all); a demo record with no domain or several | New. `allowedEmailDomains` exists on every profile (`functions/shared/districtProfile.mjs:76`), and nothing enforces it today |
| 11 | **Nothing overwritten, nobody moved.** Every path in the plan is absent. A teacher email with a staff record in **any** district is refused, since one account is one district (`stampDistrict` refuses a move). A class id that is taken is refused | A plan that would touch a stored record | `stampDistrict` with `{ stored }` (gap 7) |
| 12 | **Enforcement on (the F1 order).** It reads `platformFlags/districtTenancy` and refuses unless `enforced === true`. It also takes `--readiness <report.json>`: the first district's readiness with `--expect enforced=true`, under 30 minutes old, line 7 READY. The report is checked the way the flag tool checks its own (`scripts/lib/districtRulesFlag.mjs`). Like the flag tool, it cannot see which rules are deployed: its receipt says so | Any run before rules enforcement | `set-district-rules-flag.mjs` (`--readiness`) |
| 13 | **A stale plan (W8).** At `--execute`, every path of the plan is read again, and every write is a `create()`: what protects against another writer is that, not any look at other tools. (The first version's "pending receipt in the same folder" claimed more than a folder can show; it is dropped.) Operators still run one district tool at a time, by procedure | A path written by anyone since the dry run | The flag tool's warning (the January page, step 6) |
| 14 | **A receipt that names nobody.** `--out/receipt.json` holds: the counts, the id range, the plan fingerprint, the project, the district, the start and end times, whether it was resumed, and "rules deployment not visible to this tool". It holds no email, no id and no name. The plan file and journal name people: they are private (0600) and stay outside the repository | A receipt with a person in it (a test holds it) | `purge-students.mjs` (KG2) |
| 15 | **Size.** At most 10 teachers, 10 classes, 100 students a class (W3) and 200 students in one plan | A plan that looks like a real district's roster | New |
| 16 | **The deployment (the first audit's change A on the built tool, `a2e61c334`).** At `--execute` against a live project, this checkout must be exactly the commit the deployed functions run, deployed from a clean tree, and clean itself: the purge tool's check (`scripts/lib/deploymentVouches.mjs`, `deploymentVouches` with `readCheckout`). Guard 7 judges the switches of this checkout, and the scheduled jobs that walk the demo's records run the deployed code, so the two must be one. A dry run and the emulators ask nothing | A checkout ahead of (or behind) the release, uncommitted changes, untracked files | `purge-students.mjs` |

**What it never does:**
- write to a district other than the one its record names;
- delete;
- mint a sign-in token;
- write a credential;
- call a server function;
- run against a project whose backend was not printed first.

---

## 3. Its undo

There is no undo of its own. That keeps the tool from having a delete path, which would need its own audit. What it wrote is removed by tools that already exist.

**Since 27 December 2026 (needs its own audit):** `--add` adds people later, and a separate tool, `scripts/undo-demo-people.mjs`, takes one such run back while nobody has used it. This writer still has no delete path. A first run is still taken back only with the whole district. See `docs/plans/2026-12-26-demo-district-rehearsal.md`, gap 6.

| What it wrote | Removed by | What that needs |
|---|---|---|
| Students' rows, aliases, and everything a trainee made as a student (work, sign-ins, the PIN they chose, Live Challenge records) | **Corrected 2026-12-22:** the district's data purge, with the staff records and classes (the next row). `scripts/purge-students.mjs` refuses `mathmaster-demo`, which is not in the program's own list | No managed export: the district's own export is the copy |
| Staff records and classes (and everything the training teachers made: assignments, answer keys) | `scripts/mark-district-ended.mjs`, then `scripts/export-district-data.mjs`, `scripts/verify-district-export.mjs`, `scripts/purge-district-data.mjs` (`--i-understand-this-deletes`) | The demo record carries `retention.purgeAfterEndDays: 0` (Q121), so no wait. Rehearsed (`demoPeopleWayBack.test.mjs`) |
| Audit entries | **Corrected (W5).** Each student's entry has `target: <id>` and `details` with the first and last name. `purge-students` counts them as kept records and keeps them unless `--delete-kept-records` is typed. `purge-district-data` deletes them with everything else of the district. So before the data purge they name the made-up students, and after it they are gone. Harmless for made-up names | Nothing more |
| **Stopping one training teacher** (W5) | **The first district's administrator cannot.** `setTeacherAccess` stamps with `{ stored: existing }` and refuses a record of another district, and this tool is create-only. The only ways: suspend that teacher's Google account on the demo domain (whoever holds the demo domain, the owner by section 5), or purge the whole demo district. Until the district has its own administrator (the roles plan), that is the way | The demo domain's console |
| Writes between the end mark and the purge (W5) | With `refuseInactiveDistrict` off, "ended" does not stop the demo's teachers writing between the export and the purge, so the purge may take records the export does not hold. For made-up people that is acceptable; with `refuseInactiveDistrict` on (the page's R7, D3), it does not arise | Nothing |
| The training teachers' sign-in accounts, and the trainees' | **Corrected 2026-12-22:** `scripts/purge-district-accounts.mjs`, after the data purge, allowed for the demo district only (Q123) | The operator steps: [the people writer and its way back](2026-12-19-people-writer-and-its-way-back.md) |

**Closed 2026-12-22.** The question asked here, about the managed export `purge-students.mjs` requires, does not arise: that tool refuses the demo district.

---

## 4. Its tests

**Pure tests, in `tests/platform/` (CI runs them):**
- the plan builder: from a private-file stand-in, the exact documents, in a fixed order, with the same fingerprint every time;
- each refusal of section 2 that needs no database (9's range, 10's domain, 14's receipt, 15's size);
- the builders' shapes equal to `realShapes.mjs`'s, field for field (section 1);
- no file in the tool's import graph outside the operator load guard's list.

**An emulator suite, `tests/integration/demoPeopleWriter/`**, with its own `npm run` entry and its own step in `.github/workflows/full-platform-suite.yml`, beside the demo district seeder's (`test:demo-district-seed:emulator`). It needs the Functions emulator as well as Firestore and Auth, as the break rehearsal does, because it signs people in. It starts from the break rehearsal's state after the page's step 17, built by that suite's own helpers, not copied:

1. **Refusals, each with nothing written** (a count of every collection before and after):
   - flag not enforced;
   - no demo record;
   - a record in the program's list;
   - an id outside the range;
   - an id taken in the first district;
   - an email off the demo domain;
   - a teacher with a first-district staff record;
   - a switch off in the checkout;
   - a stale readiness report;
   - a wrong fingerprint;
   - a mistyped confirmation.
2. **A dry run writes nothing,** and prints the counts and the fingerprint.
3. **`--execute`** writes exactly the plan. Every record carries the demo district, and the first district's records are byte for byte unchanged.
4. **Cut off after the first batch, then `--resume`:** the rest is written once, and the journal shows each batch once.
5. **Rerun after success:** refused (guard 11), nothing changed.
6. **What the first district's administrator sees (W4):** their class list, their accounts and sign-in screens, the student search and the audit log show nothing of the demo, or, where the code reads the whole collection, the suite pins exactly what shows.
7. **The people work:**
   - a training teacher signs in and sees only their class (`listClasses`);
   - they issue a class code;
   - a spare student signs in with the id and the code, chooses a PIN, and carries the demo district;
   - a first-district teacher's `listClasses` does not show the demo class.
8. **The undo** (corrected 2026-12-22): the end mark, export, verify and `purge-district-data.mjs` remove the students, classes and staff records, and `purge-district-accounts.mjs` removes the sign-in accounts. The first district is unchanged.
9. **The receipt** contains none of the plan's emails, ids or names.

**Mutations, each seen red, then restored:**
- the F1 check removed (step 1's enforcement case goes red);
- the range check removed;
- the domain check removed;
- `create()` replaced by `set(..., { merge: true })` (step 5 goes red: a rerun changes records);
- the district field left off one record kind (step 3 goes red);
- the journal skipping its write (step 4 goes red: a batch sent twice is refused, or the count is wrong);
- the receipt given one email (step 8 goes red).

**Gate before it is handed over:**
- `npm run lint`;
- `npm run test:platform`;
- `node --test tests/tools/*.test.mjs`;
- the new emulator suite;
- `npm run ledger:switches`. No switch hunk is expected: the tool sits under `scripts/`, not `functions/` or `src/`.

Then the audit lane reads it.

---

### What enforcement does not cover (W4)

**Said in the receipt too (the first audit's change C).**
- The tool's audit entries name the demo teachers' addresses (the teacher entries' `target`) and the made-up students (the student entries' `target` and `details`).
- The first district's administrator's audit screen (`listAdminAuditLog`) has no district filter yet, so that administrator sees them until it gains one (A2b, or the server enforcement).
- The receipt's `note` says so in these words.

Guard 12 holds the rules' order. The rules keep demo people out of the first district's **browser** reads. They do not touch **server** reads: callables and jobs run with the Admin SDK and read what their own query asks for. Found by reading, not by a full sweep:
- `listAdminAuditLog` orders the whole audit log by date, with no district in the query (`functions/accountsFunctions.js:2303-2309`). The tool's audit entries (and every demo administrator action) show in the first district's administrator's log.
- `linkGoogleAccount` matches a typed id against the whole roster (`functions/classroomFunctions.js:337`). With `requestDistrictFromAccount` on, a row of another district is answered as "not on the roster" (the audit's SI2), so nothing leaks but the cost of the read.
- `createStudentAccount` reads every roster id (`grades` `.select("mergedInto")`) to refuse a duplicate. That is intended: an id is a platform-wide key.

The emulator suite (test 6) pins what the first district's administrator sees. A full list of whole-collection server reads is not made here. It belongs to the roles lane's work on the administrator (`037d27de9`), which counts 52 server address checks.

## 5. What the owner decides for it

| # | Decision | Recommended |
|---|---|---|
| 1 | Build it (no new server function) | Yes |
| 2 | The made-up id range | A nine-digit block such as 900000000–900009999, **agreed with whoever issues the first district's student ids before the tool is ever run** (a condition, W7) |
| 3 | The demo domain | `demo.mathmasterlearning.org` (the page, section 5) |
| 4 | Who keeps the private input file | The owner |
| 5 | The audit entries name the operator's email | Yes, as every root-administrator action does today |
