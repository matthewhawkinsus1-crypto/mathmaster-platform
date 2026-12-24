# Deleting students and the purge: where things stand

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-13. **For:** the owner's break plan (`docs/plans/2026-12-12-fresh-start-break-plan.md`). **By:** the audit lane.
**What this covers:** the permanent deletion of one student or a batch (`permanentlyDeleteStudent`, `permanentlyDeleteStudents`), and the operator's purge tool that runs the batch for a district (`scripts/purge-students.mjs`).
**How it was tested:** everything was run on made-up data, in the Firestore and Auth emulators or with stand-ins. Nothing has been run against a real project.
**Details:** the full record is in `docs/plans/2026-12-11-student-deletion-trace.md` (the deletion) and `docs/plans/2026-12-11-operator-tools-safety-audit.md` (the purge).

## In one paragraph

The deletion has been attacked hard, and it holds. One student was seeded into all 104 places that can hold a student's data. After a deletion, nothing names them except the records the owner chose to keep (decision 60) and one lookup that nothing writes yet. (The rehearsal of 2026-12-23 found that this was not so for earlier Live Challenge games, some sync records and the audit entries that list several students. The deletion now clears those too, and audit entries are kept without the student.) A deletion stopped at any of its 15 stages finishes when it is run again. A dry run says what a real run will do, in the same counts. The purge tool had four faults and then three more. All are fixed except the last one, which is fixed on the rule's side and waits for the tool to use it. **Before a real purge, three things still have to land:**
- the tool passes the plan's row creation times (P1c);
- the `--verify` step;
- the deletion learns the outside-ids lookup, before anything writes one.

## What was attacked, and what held

- **Leftovers.** One made-up student who used every feature: 104 seeded records, plus two sign-in accounts. After the deletion, the whole database, every sign-in account and every log line from the run were searched for that student. Their own work is deleted. Shared class records keep their totals under "A deleted student". Parent contact logs, family messages, and conduct records are kept, counted in the receipt, and deleted when the district asks (decision 60); audit entries are kept without the student. A new collection cannot be added without the suite seeding it or saying why it holds nothing about a student.
- **Classmates.** Every classmate's entry in a shared record is unchanged, field for field.
- **Stopped part-way.** The suite stops a run just before each of the 15 stages, runs it again, and checks the result in full. One receipt per student, one audit entry.
- **The receipt.** It is random, so a student id cannot be turned back into the receipt.
- **Dry run equals real run.** Both count by collection, each document once. Both equal what actually changed in the database.
- **Who can run it.** Only the root administrator. No district and no teacher can.
- **The purge tool:**
  - it refuses a second run;
  - a plan must match its run in scope, kept records, project and vouch;
  - a student added since the plan is refused;
  - a run killed at any point resumes and finishes.

## What was found, and how it was fixed

| | What could go wrong | State |
|---|---|---|
| **P1** | A run killed between the rule finishing a student and the tool writing that down could never be resumed. | **Fixed.** A resume sends that student to the rule, which answers "not found" and counts them finished. |
| **P1b** (first written as P1′) | The P1 fix went too far. On a resume, a student who had *moved* to another class or district since the plan was deleted anyway. | **Fixed** (connectors lane, `4f51fe380`), with the rule as a second line (the batch's `expectedScope`). The tool reads the student's roster row. No row means "finished"; a row outside the plan's scope is refused, and nothing is deleted. |
| **P1c** | A *returning* student: planned, deleted some other way (or finished just before a kill), then re-enrolled with the same id before the run. Their new row is in scope, so it was deleted. | **Fixed in the rule** (`41dd4aa91`, on this lane's branch, not yet on the spine). The rule now takes each planned row's creation time and refuses a row created since the plan. **Open in the tool:** the plan must record the times and pass them on every call (connectors lane, next head). |
| **P2** | The district-wide plan stopped on the roster's connection-test row. | **Fixed.** The row is left out and counted. |
| **P3** | The dry run and the receipt used different names for their counts, so "the run did what the plan said" could not be checked. | **Fixed.** Both count by collection. |
| **P4** | `--checkout-vouched-by` let a live run be vouched for by another project's deployment. | **Fixed.** Live project ids are refused by name before any network call, redirects are not followed, and only the exact "no function here" page counts. |
| **KG3 / K1** | A district's status copies (family-messaging test lists) were missed when the district had no record document (KG3). The first fix read every district's copies and removed *another district's* student who had the same district number (K1). | **Fixed.** Each student's own district's copies are read by path. Another district's lists are never read. |
| **F1** | Taking a deleted student out of pilot membership lists looked only in the default district, so a pilot elsewhere kept the student's id. | **Fixed** (`d708425d2`). Every district that has pilots is checked. |

## What is still not defended

**Before a real purge:**

Two items that stood here are built and on the district branch since `fbe56ae4d` (15 December), held by the break rehearsal: the plan carries row creation times and a recreated plan is refused (P1c), and `--verify --plan <sha>` is the read-only check after each run. Neither is on `main` or released yet; a purge is run only from a released checkout that carries them.

1. **The outside-ids lookup.** The deletion does not delete a student's outside-ids entries. Nothing writes them today. The roster import will be the first writer, so the deletion must learn them first (`docs/plans/2026-12-13-deletion-learns-outside-ids-design.md`).

**Small, open on the tool:**
- An unstamped row in another district's class is planned under "no district means this district" (Q3). This is low risk today, because new rows are stamped.
- A student the rule refuses as out of scope makes the receipt say "incomplete" without saying why (Q6). Nothing is deleted, but the receipt does not explain it.
- A failed read of a roster row stops the run with the raw error, not "nothing was deleted" (Q1).
- `--project` is not checked as a project id.
- No test catches the check "the journal is of another plan" if it is removed. That is not destructive.

**Outside what MathMaster can delete. Say these, don't promise them:**
- Firestore backups and point-in-time recovery. A restore brings deleted students back, so the deletion must be run again after any restore.
- Cloud Logging lines written before the deletion that print a student id. They expire with the log retention (30 days by default).
- Google Classroom, TEAMS, SchoolStatus and the district's Google Form. These are the district's own systems.
- School browsers' local cache and downloaded files.
- Receipts made before the receipt was random can be recomputed from a student id. They exist only where a permanent deletion was ever run in production.

**Known limits of the counts:**
- After a failed student and a resume, the rule's totals can fall short of the plan (KG21). Nothing is left behind, but the check is `asPlanned` plus the search, not the totals.
- A retried transaction is counted from its last attempt. No test retries one.
