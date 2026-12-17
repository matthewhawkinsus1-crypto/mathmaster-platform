# Path 3, the first step: training classes inside the first district

**Date:** 2026-12-17. **For:** the owner, who does every step himself as the administrator. **By:** the demo-district-early lane. **Status:** a runbook, documents only. Nothing here has been run. **Revised** after the first audit's read (`a2e61c334`, TAKE WITH CHANGES): four additions, marked (1) to (4). Then the second audit's notes: three more, marked (5) to (7).

**What this is.** The owner chose Path 3 ([the demo district before January](2026-12-17-demo-district-before-january.md)):
- from **28 December**, training happens inside the first district, with made-up classes and students;
- about **25 January**, the separate demo district follows.

This page is the first step only. It uses **the product's own existing screens and functions**: no new tool, no switch, no rules change. The demo people writer (`scripts/write-demo-people.mjs`) is **not** used here. It refuses every district but the separate demo district.

**Read this first, in plain words:** a training teacher inside the first district can read every real teacher's assignments and answer keys, as any teacher can today. So **training accounts go only to the district's own staff**, never to a prospect or a visitor.

---

## Before you start

| # | What | Why |
|---|---|---|
| B1 | **The made-up id block is agreed** with whoever issues the first district's student ids. For example, 900000000 to 900009999 (nine digits) | Student ids are keys for the whole platform. A made-up id that a real student later needs would be refused at re-rostering ("That student ID already exists") |
| B2 | **The training teachers' Google accounts exist** on a domain you control, named for this step only (for example `train-1@…`, `train-2@…`) | Teachers sign in with Google. **Never reuse these addresses for the separate demo district later:** one account belongs to one district, and nothing moves it |
| B3 | **The purge question is settled.** Either the production purge has run on your yes, or you accept that the training students sit beside the fall's students until it does (then a whole-district purge removes them too, and you create them again) | The purge's whole-district plan takes every student, made-up or not |
| B4 | **A short private list** of who gets a training account and which made-up id each trainee "as a student" is handed. Keep it to yourself; no PIN is ever on it (decision 71) | Who has access is your call |

## The steps (all in the app, as the administrator)

| # | Step | Where | Notes |
|---|---|---|---|
| T1 | Give each training teacher access | **Sign-in access → "Teacher accounts" → "Grant teacher access"** (`setTeacherAccess`) | One training address at a time |
| T2 | Create each training class | **Classes → "Create class"** (`saveClass`; `src/components/admin/ClassesAdmin.jsx:379`) | **The name begins "TRAINING — "**, for example "TRAINING — Algebra I". Pick a course, a level and a period. Its teacher is a **training** account, never a real teacher |
| T3 | Create the spare made-up students in it | **Sign-in access → "Create student account"** (`createStudentAccount`; `src/SignInAccess.jsx:303`) | **Id:** the next number from the agreed block. **Name:** made up, first and last; the screen refuses an id, an email or a placeholder as a name. **Class:** the training class. No PIN is set: the trainee chooses one at first sign-in |
| T4 | (When it exists) the pasted-list screen | The same screen, once another lane's pasted-list screen is built and switched on for the root administrator | It calls the same `createStudentAccount` once per row, after showing what it will create. Until then, T3 one at a time |
| T5 | The training teacher signs in and issues the class code | The teacher's own class screen (`issueClassJoinCode`, which needs only a teacher) | |
| T6 | A trainee "as a student" signs in with the made-up id, the class code, and a PIN they choose | The sign-in page | |
| T7 | Live Challenge | The training teacher hosts; trainees join | Works today with every switch off |

## Never, in a training class

- **No real student, and no real student id.**
- **No family contact:** no parent name, phone or email. Leave every family field empty, so no family message has anyone to go to.
- **No discipline record.**
- **No Google Classroom link.** Never link a training class to a Classroom course, so no grade is pushed anywhere.
- **No account for anyone outside the district's staff.**

## Where the made-up people WILL show up (said plainly)

These are the first district's own records until they are removed. So they appear wherever the first district's records appear:

| Where | What you will see |
|---|---|
| **The administrator's student and account lists** (Sign-in access) | Every made-up student, beside the real ones |
| **The administrator's counts** of students, classes and teachers | Counted with the real ones |
| **The Classes list** | The "TRAINING — " classes |
| **The audit log** (the administrator's "recent actions", `listAdminAuditLog`) | One entry for each teacher granted, class created and student created |
| **The readiness report and the backfill's counts** (the operator tools) | Counted with the first district's records, and labelled with the first district when the backfill runs |
| **Any teacher's view of all assignments** (the rules today let any teacher list every assignment and read every answer key) | The training teachers' assignments, to every teacher; and every real teacher's, to the training teachers |
| **A whole-district purge** | Included, like every other student |

**Where they do NOT show up:**
- a real teacher's roster: the roster asks by the class's teacher, and only training accounts teach training classes;
- Google Classroom: no training class is linked;
- family messages: no contact is written;
- the pilot report: it is off.

## Removing them, step by step

Do these in order, when training is over (or before the separate demo district opens).

**Before R1, two things you need (the audit's (2) and (4)):**

- **R1 cannot run against production today (5).** The commit live in production is `7a5d4732a` (Release 12; the owner checked both parts on 2026-12-17, the decisions page). That commit does not contain `scripts/purge-students.mjs` at all. And the tool refuses unless your checkout is exactly the deployed commit. So R1 needs, first, **a release of a commit that contains the tool** (`node scripts/release-firebase.mjs`, the plan, then `--execute`). Then you run R1 from a clean checkout of that released commit. The same release is the first step of every path in [the demo district before January](2026-12-17-demo-district-before-january.md) (day 1).
- **A clean checkout of exactly the commit the deployed functions run (2).** The purge's run asks the deployed functions which commit they run. It refuses unless your checkout is exactly that commit, with nothing uncommitted and no untracked file (`scripts/purge-students.mjs`, through `scripts/lib/deploymentVouches.mjs`). So check out the commit the release tool names as live, `node scripts/release-firebase.mjs --whats-live`, and run R1 from there, changing nothing in it.
- **A managed export, and where its step is written down (4).** The purge's run asks for the export's name (`--managed-export`) and records it. The step is written down in two places:
  - **"1. The managed export (Google's, not a MathMaster tool)"** in `docs/plans/2026-12-12-fresh-start-runbook-DRAFT.md`: in the Google Cloud console, or `gcloud firestore export gs://<bucket>/<folder> --project <live-project-id>`, writing down the operation name and the `gs://` path;
  - **"A. Save evidence, then back up", step 2,** of `docs/plans/2026-12-12-fresh-start-break-plan.md`.

  The purge tool cannot check Google's export: it records what you typed.

| # | Step | How | Notes |
|---|---|---|---|
| R1 | **Remove each training class's students** | `node scripts/purge-students.mjs --project <project> --confirm-project <project> --district <first district> --class <training class id> --delete-kept-records --out <new directory>` (THE PLAN: it deletes nothing). **Read the names, not only the counts (1):** open the plan file the plan step writes in your `--out` (`student-purge-plan.json`), which names every student it will delete. A real student placed in a training class by mistake is deleted with the rest, kept records included, and only the export brings them back. Then the same command with `--execute --plan <sha256> --i-understand-this-deletes --operator "<your full name>" --operator-email <your email> --managed-export "<the export's name>" --kept-records-confirmation "DELETE KEPT RECORDS OF <n> STUDENTS"`. Then the plan's command **without `--delete-kept-records`** (the tool refuses that flag with `--verify`: the plan already records it), with `--verify --plan <sha256>`: every line PASS | The forms are copied from the tool's own header (`scripts/purge-students.mjs`). `--delete-kept-records` also removes the audit entries that name each made-up student. **While the first district's rows carry no district** (before the backfill labels them), add `--assume-current-district` to the plan and the run. **After the backfill has labelled them** (the break plan's step F 23), run R1 **without** the flag: the rows carry the first district, and the plan finds them by it (6). The flag is refused once **any** second district has a record, the demo district's or a real one's (#800). So if the rows are still unlabelled, remove the training students before any second district's record is written (6). Like every purge, it asks for a managed export. The `--class` plan is the same code path the break rehearsal ran ("a plan by class killed and resumed") |
| R2 | **Delete each training class** | Classes → the class → **"Delete"** (`setClassStatus` with `delete`) | Refused while any student remains, so R1 comes first. The deletion is audited |
| R3 | **Switch off each training teacher** | Sign-in access → Teacher accounts → revoke access (`setTeacherAccess` with `active: false`) | Their sign-in account is disabled and its tokens revoked. Their staff record stays, marked inactive: no tool deletes a staff record |
| R4 | **Check** | The administrator's lists show no made-up student and no "TRAINING — " class. `--verify` from R1 shows every line PASS | |

**What stays after removal, named (the audit's (3)):**
- **the class codes** issued in T5 (`classJoinCodes`). Deleting the class does not remove its codes, and **a code stays marked `active: true`** (7). It still lets nobody in: any use of a code whose class is gone is refused with "That class code is no longer active" (`resolveJoinCodeMembership`, `functions/functionsCommon.js`).
  - **No existing screen or tool can retire it.** The only thing that sets a code `active: false` is issuing a new code for the same class (`issueClassJoinCode`), which needs the class to exist and not be archived.
  - So, **before R2**, the training teacher (or you) can issue one more code for the class. That retires the old codes but leaves the new one active. Retiring the last code needs a tool that is not built. The leftover code opens nothing;
- **the class's own settings records**, kept under its id, which deleting the class does not remove;
- **the Live Challenge rooms and reports** of T7, which are the training teacher's. The made-up students' own Live Challenge records go with R1;
- **the training teachers' sign-in accounts**, disabled by R3, not deleted;
- **the audit entries of the removal itself**: the purge's, the class deletion's, and the access revocations;
- **the managed export, which holds the made-up people until 30 June 2027,** when the owner deletes it (his decision of 2026-12-12).

**And, as before (accepted):**
- the training teachers' **assignments, answer keys and settings**, as inert first-district content holding no student data. No tool removes one teacher's content;
- their **inactive staff records**;
- the **audit entries** for the classes and teachers (the students' entries go with R1's `--delete-kept-records`).

If you want those gone too, that needs a per-teacher content removal, which is not built and would need the audit.
