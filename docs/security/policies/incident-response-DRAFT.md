# Incident response policy

**DRAFT for the owner and counsel. Not in force. Written 2026-12-10.**

## Purpose

To make sure that when student data may have been exposed, lost or changed wrongly, the right people know quickly, the harm is stopped, the district is told on time, and a record is kept.

## What counts as an incident

Any event where student or teacher data may have been seen, copied, changed or destroyed by someone who should not have, or become unavailable. Examples: an administrator or teacher account taken over; a rule or code mistake that showed one person another's records; a secret or key exposed; data sent to the wrong outside service; a lost laptop that was signed in.

A lesson that will not load, or grades that did not save, is an **operational** problem. It is handled the same day and written up, but it is not a data incident unless data was exposed or lost.

## Severity

| Level | Meaning | Example | First response within |
| --- | --- | --- | --- |
| 1 | Student data exposed outside the district, or a privileged account compromised | A key leaked; cross-district reading | 1 hour of noticing |
| 2 | Data exposed to the wrong person inside the district, or data lost | A teacher saw another teacher's students | 4 hours |
| 3 | A weakness found, no evidence of use | A rule found to be too open | 2 working days |

## Who

- **Incident lead:** the security lead named by the owner (**OWNER: name and a backup**). Decides the level, runs the response, keeps the record.
- **District contact:** the person each district names in its agreement.
- **Counsel:** told at once for level 1 and 2.

## Steps

1. **Record** the time of noticing and who noticed. Start a written log; keep it outside the affected system.
2. **Contain.** In order of preference: turn off the affected feature (its district switch); revoke the affected account's sign-in; rotate the affected secret in Secret Manager; roll back to the last good release using the release report's rollback steps (`scripts/release-firebase.mjs`).
3. **Preserve evidence.** Do not delete logs or records. Note the running commit (`node scripts/release-firebase.mjs --whats-live`). Export the relevant audit log entries and Cloud logs.
4. **Assess.** Whose data, which fields, how many students, over what period, and whether it was actually accessed.
5. **Notify the district** (see below).
6. **Fix and verify**, through the normal tested release process. An emergency override of the release checks is allowed, is always printed, and is recorded in the log.
7. **Review** within 10 working days: what happened, why, what changes. One page, kept with the log, shared with the district on request.

## Notice

- **To the district: within 72 hours of confirming** that student data was involved, and sooner by phone for level 1. The notice says what happened, when, which data and which students as far as known, what has been done, and who to contact. It is updated as more is learned.
- The company does **not** notify parents, the state or the press itself unless the district asks it to or the law requires it. The district decides how families are told.
- *For counsel (sources read 2026-12-10):* the standard privacy agreement requires notice to the district "within seventy-two (72) hours of confirmation" of a breach and a written response plan (NDPA v2.2 §5.4; the Texas v1r6 text also says 72 hours). Texas Business & Commerce Code §521.053(c) requires a company holding data it does not own to notify the owner "immediately after discovering the breach"; §521.053 also sets a 60-day limit for notice to individuals and a 30-day limit for notice to the Attorney General where at least 250 Texas residents are affected, for breaches of "sensitive personal information" as that law defines it. Texas Education Code §11.175 puts a duty on the **district** to report certain breaches to the Texas Education Agency and to notify parents; the district will need the company's facts quickly to do so. The Texas agreement's Exhibit G makes the provider pay the district's breach costs. Counsel to confirm which duties apply and whether the policy's times should be shorter.

## What exists today and what does not

- **Exists:** audit log of administrator actions; server logs in Google Cloud; releases traceable to a commit with rollback steps; feature switches per district for the connectors; the ability to revoke a person's sign-in and to rotate secrets.
- **Does not exist:** automatic alerts (an incident is noticed by a person, not a monitor); a district-visible audit log; a rehearsed restore from backup; an after-hours rota; cyber insurance. Each is on the SOC 2 readiness list.

## Practice

Once a year, walk through one made-up incident using this page and save the notes.
