# Data retention and deletion policy

**DRAFT for the owner and counsel. Not in force. Written 2026-12-10.**

## The policy in five lines

1. A district's data belongs to the district. The platform keeps it only to provide the service to that district.
2. A district can have all of its data **exported on request**, at any time during the contract.
3. When a contract ends, the district's data is **deleted within 60 days**, and the deletion is **confirmed in writing**.
4. A district can ask for one student's records to be deleted at any time; that is done within 60 days.
5. Nothing is kept "just in case". No data is sold, and none is used for advertising.

Lines 2 and 3 are decision Q11 (the owner's, with counsel to review).

## What is true today, and what is planned

| Promise | Today | Planned |
| --- | --- | --- |
| Delete one student | **Works.** The administrator can permanently delete a student: records across collections are removed, the sign-in is revoked, and the action is written to the audit log (`permanentlyDeleteStudent`, `functions/accountsFunctions.js:2619`). | A district's own admin doing this for its district. |
| Export a whole district | **Does not exist.** A teacher can export grades; there is no complete export. | A per-district export driven by the list of collections that belong to a district (priorities, item 25). |
| Delete a whole district | **Does not exist.** | A per-district purge, dry-run by default, driven by the same list (item 26). It depends on every record carrying its district, which is in the build queue. |
| Written confirmation | No template. | A one-page certificate: district, date, what was deleted, who ran it. |
| Backups | **Unknown.** Whether Google Cloud backups are on, and how long they are kept, is not recorded. | Backups on, with a stated lifetime. See below. |

**Until export and purge exist, do not sign a promise to perform them by a date the tools cannot meet.** With one district, both can be done by hand by an engineer; say so if asked, and do not call it a product feature.

## How long things are kept during a contract

| Data | Kept | Why |
| --- | --- | --- |
| Student records, work, grades | For the contract's life, unless the district asks for earlier deletion | The district's teachers use prior work and grades through the year and across years. **OWNER and counsel:** whether to delete or archive students who have left a district after a set time (for example one full school year). |
| Audit logs | **OWNER and counsel to set** (suggested: three years, or the contract's life plus one year) | Evidence of who did what |
| Sign-in lockout records | Short-lived by design | |
| Crash-report counts | 30 days; who reported, 2 days (`functions/shared/crashReport.mjs:50-58`) | No identities in them |
| Live-class screen frames | Deleted on a schedule (`deleteExpiredStudentSpotlightFrames`, `functions/platformFunctions.js:182`) | |
| Server logs in Google Cloud | Google's default unless changed (**OWNER:** read and record the setting) | Some lines carry a student id |
| AI authoring records | Counts and status only; the text sent is not stored by the platform | |

## Backups and deletion

A deletion is only as good as the oldest backup. The policy is: **backups are kept for a stated number of days (suggested: 30), and data deleted from the live system disappears from backups when the last backup containing it expires.** The written confirmation to a district says this, with the date. If a backup is restored during that window, the deletion is run again.

## Data in the district's own systems

Grades sent to the district gradebook or Google Classroom, messages sent through the district's messaging system, and incident reports filed on the district's form are **the district's own records in the district's own systems**. Deleting data from MathMaster does not delete them, and the platform cannot.

## De-identified data

The platform does not currently produce or keep de-identified data sets for its own use. If that changes, it is to be written here first. *For counsel:* the standard agreement forbids re-identification and limits passing de-identified data to others.

## Legal notes (for counsel; sources read 2026-12-10)

- Texas Education Code §32.156: on a district's request, an operator deletes a student's covered information "not later than the 60th day after the date of the request, or as otherwise specified in the contract or terms of service", unless the student or parent consents to its being kept.
- National Data Privacy Agreement v2.2 §4.6: disposal within 60 days of a written request and within 60 days of termination. The Texas version seen in 2026 agreements (v1r6) says 60 days from a request and, at termination, disposal after reasonable prior notice; **confirm against the version the district offers**.
- Children's Online Privacy Protection Rule as amended (16 CFR 312.10; compliance date 2026-04-22): where it applies, personal information from children is kept only as long as reasonably necessary for the purpose it was collected for, may not be kept indefinitely, and the operator must have a written retention policy, published in its online notice, stating the purposes, the business need and a timeframe for deletion.
- A district's own records-retention duties under Texas law may require it to keep some records longer than it uses the platform. That is why **export comes before deletion**: the district takes its copy, then the platform deletes.
