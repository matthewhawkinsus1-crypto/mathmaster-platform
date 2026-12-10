# Access to student data by platform staff

**DRAFT for the owner and counsel. Not in force. Written 2026-12-10.**
This is decision Q4 written as a policy. The owner has not yet accepted or declined Q4.

## The policy

1. **No standing access.** Nobody at the company can browse a district's students as a matter of course.
2. **One district at a time, for a reason.** To help a district, a platform administrator enters that one district. Each entry has a stated reason (a support request, an incident, a migration the district agreed to).
3. **Written where the district can see it.** Every entry is recorded in that district's own audit log: who, when, why, and when it ended. The district's admin can read it.
4. **It ends by itself.** Access expires after a set time (suggested: 8 hours) and must be asked for again.
5. **A district may require its approval each time.** A district can choose that its own admin must approve each entry first. This is slower when a teacher is stuck mid-lesson, so it is the district's choice, not the default.
6. **Least access.** Staff look only at what the task needs, copy nothing out, and never use real student data for testing, demonstrations or development.
7. **Access is personal.** No shared accounts. Privileged accounts are company-owned and protected with a hardware security key (decision Q1).
8. **Leaving.** Access is removed the day a person stops needing it.

## What is true today (plainly)

- **None of points 1 to 5 is built.** Today there is one administrator account. It can read every student's record at any time, with no time limit and no reason recorded. Its changes are written to an audit log (`adminAuditLog`), which only server code can read or write (`firestore.rules:2579`); its reads are not logged.
- That account belongs to the current district's Google Workspace, not to the company (decision Q1).
- People with access to the project in the Google Cloud console can read the database directly, outside the application and outside its audit log. **OWNER:** list who they are; this list should be as short as possible, each with 2-step verification.
- With one district, whose own employee is the administrator, this is the district looking at its own data. **It must change before a second district's data is in the same database.**

## What is planned

The access mode is a field of each district's record (`audited` or `approvalRequired`), read by the single function that lets an administrator enter a district; the database rules never contain an identity that can read every district (decision Q4, "built so either is cheap"). It is part of the district separation work and is not built.

## Who else can see student data

- **Google**, as the hosting provider, under its cloud terms.
- **Engineers and AI coding assistants working on the code** see the repository, which contains no production data by rule (`AGENTS.md`). They have no production access unless separately given it. **OWNER:** state who holds deploy rights.
- **No one else.** See `docs/commercial/subprocessors-and-data-flows.md`.

## Legal notes (for counsel; sources read 2026-12-10)

- FERPA lets a district treat a vendor as a "school official" only where the vendor is under the district's direct control for the use and maintenance of education records and uses them only for the purpose they were disclosed for (34 CFR 99.31(a)(1)(i)(B), 99.33(a)). The district must use "reasonable methods" to ensure access only to records in which there is a legitimate educational interest (99.31(a)(1)(ii)). A per-district, logged, time-limited entry is designed to let a district show that.
- The Texas version of the standard agreement designates the provider a school official on those conditions (TX Exhibit G, item 3).
- Districts commonly require criminal background checks for vendor staff with access to students or their data. *Counsel to advise what Texas law and each district's contract require.*
