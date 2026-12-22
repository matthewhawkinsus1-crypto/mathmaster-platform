# 3. The Texas student data agreement

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

- **Which version:** sign the one the district uses. Prepare for **version 2.0**, because it is stricter. **Confidence: medium.** I found no law that names a version.
- **Can we keep its promises?** Export and deletion, mostly, after three changes: 24-hour breach notice, no automatic deletion without the district's written word, and no promise about Google's leftover copies. **Confidence: high** on the text.
- **Exhibit E (the open offer to all districts):** do not sign it yet. **Confidence: high.**

## The question

Which Texas version should we sign, can we keep its promises about export and deletion, and should we sign the "general offer" that lets any other Texas district take the same terms?

## The platform facts

Re-read on this branch: the default wait is 30 days (`functions/shared/districtRecord.mjs:66`); the export leaves backups out and says so (`scripts/lib/districtExport.mjs:110`); the export copies every record type marked as a district's (`:116`); the purge refuses to run without a complete export. From the packet, not re-verified: none of these tools has been used on the live system, backup life is not recorded, and the database location is not confirmed.

## The authorities

**A district may insist on a state-required form:**

> "may require an operator that contracts directly with the entity to adhere to a state-required student data sharing agreement" [S04, VERIFIED]

That sentence does not say which form. I found nothing in chapter 32 naming v1r6 or version 2.0.

**Version 2.0 (Texas, September 2023) [S80, all VERIFIED]:**

> "When Operator reasonably suspects and/or becomes aware of an unauthorized disclosure or security breach concerning any Data covered by this Agreement, Operator shall notify the District within 24 hours." [S80, VERIFIED]

> "within sixty (60) days of the date of termination and according to a schedule and procedure as the Parties may reasonably agree" [S80, VERIFIED]

> "Operator acknowledges LEA's obligations regarding retention of governmental data, and shall not destroy Data except as permitted by LEA." [S80, VERIFIED]

> "Provider shall certify to the District in writing that all copies of the Data stored in any manner by Provider have been returned to the District and permanently erased or destroyed using industry best practices" [S80, VERIFIED]

> "ensuring that all files are completely overwritten and are unrecoverable. Industry best practices do not include simple file deletions or media high level formatting operations." [S80, VERIFIED]

> "Operator agrees to maintain backup copies, backed up at least daily" [S80, VERIFIED]

> "Operator shall make Data in the possession of the Operator available to the LEA within five (5) business days of a request by the LEA." [S80, VERIFIED]

> "All employees with access to Data shall pass criminal background checks." [S80, VERIFIED]

> "Operator will reimburse the LEA in full for all costs incurred by the LEA in investigation and remediation of any Security Breach caused in whole or in part by Operator or Operator's subprocessors" [S80, VERIFIED]

**The older Texas form (v1r6 with Exhibit G) [S81]:**

> "within seventy-two (72) hours of confirmation of the incident" [S81, VERIFIED]

> "Provider shall dispose of all Student Data after providing the LEA with reasonable prior notice" [S81, VERIFIED]

> "Exhibit 'E' will expire three (3) years from the date the original DPA was signed." [S81, VERIFIED]

**The open offer in version 2.0:** a signed Exhibit E means we agree to

> "be bound by the terms of this DPA to any other Subscribing LEA who signs the acceptance in said Exhibit" [S80, VERIFIED]

**The district's records are public property and have their own destruction rules:**

> "A local government record may be destroyed if: (1) the record is listed on a valid records control schedule and either its retention period has expired" [S14, VERIFIED]

> "'Local government' means a county, including all district and precinct offices of a county, municipality, public school district" [S13, VERIFIED]

**Statutory deletion on request** is within 60 days (S04; quoted in question 2). **Breach law** separately says a holder of someone else's sensitive data must tell the owner

> "immediately after discovering the breach" [S07, VERIFIED]

**Google's copies** may remain for up to 180 days (S90, S91; quoted in question 2).

## The reasoning

**Which version.** *Issue:* is there a legally required form? *Rule:* a district may require a state-required agreement (S04). *Application:* the statute lets the district choose to ask; both Texas forms are in use. We therefore cannot pick for the district. What we can do is build to the stricter one, so either can be signed. *Counter-argument:* version 2.0 is harder on us (24 hours, full reimbursement with no cap, background checks), so we could offer v1r6 first. That is reasonable if the district accepts it, but our own promises should already meet version 2.0, or we would run two sets of rules.

**Breach notice: 24 hours, from suspicion.** The clock in version 2.0 starts when we "reasonably suspect". Ours says 72 hours from confirmation. The 24-hour text wins where it is signed. The statute's "immediately after discovering" also points to speed. *Counter-argument:* a one-person company may not be able to investigate in 24 hours. It does not have to: the clause asks for notice, not a finished report. A first notice can say "we suspect, here is what we know". One weak spot is out of our hands: suppliers may tell us later than that (question 9).

**Automatic deletion on day 30.** *Issue:* can we delete 30 days after the contract ends without asking? *Rule:* version 2.0 says we "shall not destroy Data except as permitted by LEA", v1r6 wants "reasonable prior notice", and Texas records law ties destruction to the district's own schedule. *Application:* an automatic day-30 purge breaks version 2.0 unless the district has given permission. *Counter-argument:* signing an agreement that states day 30 could itself be the permission. That works if the agreement clearly says so, but a separate written "you may delete" at the end is stronger: it proves the district received its copy, and it lets the district check for legal holds (question 12). **So: export, wait for written confirmation, then delete, and aim to finish inside 60 days.**

*If the district never answers?* The contract gives no clear way out. Keep the data, stop using it, write to the district again, and do not delete. Holding data too long is a contract problem that can be explained. Destroying a public record too early cannot be undone.

**The certificate wording.** Version 2.0 wants files "completely overwritten" and "unrecoverable". We cannot overwrite Google's disks ourselves, so we cannot truthfully certify that. *This is the hardest clause for us.* The honest course is to certify what we did and what Google commits to, and to ask the district to accept that text in the special-terms part of the agreement. *Counter-argument:* other vendors sign as is. That does not make the statement true, and an untrue deletion statement is exactly what the State has sued over (S68, an accusation).

**Whose records are they while we hold them?** One section of the records law deserves care. It says a

> "a private organization of any other type, or an individual commits an offense if the entity knowingly or intentionally acquires or possesses a local government record" [S14, VERIFIED]

and another section forbids passing a record "out of the custody of a local government" to a private organization without state approval (Loc. Gov't Code §202.004(b), read on the same page). *Read literally*, any company that keeps a district's only copy of a record would be at risk. *Counter-argument, which I think is the better one:* districts openly use outside software; chapter 32 regulates private operators that hold student information and lets districts contract with them (S04), which would make no sense if holding it were a crime; and a contractor holding records under the district's control has not taken them out of its custody. But I found no case or agency statement saying so. **Unsettled; low practical risk.** What it means for us: the agreement must say the records stay the district's and stay under its control, the district must be able to get them at any time, and after the agreement ends we must return or destroy them and not simply keep them.

**Backups.** Version 2.0 also requires daily backups. A backup that lives 30 days means deleted data lives 30 more days. That is acceptable if stated.

**Exhibit E.** Signing it means a district we have never met can bind us to the same terms with one signature, including full reimbursement of breach costs. We could face it before the separation between districts is live (14 January 2027 at the earliest), before insurance, and before any tool has been used on real data. *Counter-argument:* the exhibit is a real selling point because it saves each district a negotiation. True, and it can be signed later. There is no advantage in signing early that is worth an open-ended promise.

## Conclusion

Prepare for version 2.0; accept v1r6 if offered; hold back Exhibit E until (a) separation is live, (b) one export and one deletion have been done for real, (c) insurance is in place, and (d) backup life is measured. **Confidence: high** on what the texts say, **medium** on what a district will accept.

## What to write

**Ownership clause** (keep it if the form has one, add it if not):

> District data belongs to the District. The Provider holds it on the District's behalf and under its direction, and the District may obtain a copy at any time.

**Deletion clause** (replaces `data-export-and-deletion.md:170`):

> After this agreement ends, the Provider gives the District a copy of its data. When the District confirms in writing that it has the copy and that the data may be destroyed, the Provider deletes the District's data from its live database, sign-in accounts and file storage within 30 days, and in any case aims to finish within 60 days after the agreement ends. The Provider will not delete the data without that written confirmation. Backup copies made by the Provider expire within [B] days after the deletion. Google, which stores the data for the Provider, may keep remaining copies in its own systems for up to 180 days under its published terms; the Provider cannot read or restore them. The Provider then sends a written certificate stating what was deleted and when.

- *"confirms in writing ... may be destroyed"*: meets "except as permitted by LEA".
- *"aims to finish within 60 days"*: the contract says 60 days; we state the target and why it could slip, which is the district's silence.
- *"[B] days"*: must be measured, not guessed.
- *"Google ... up to 180 days"*: keeps the certificate true. **Check "cannot read or restore" before using it.**

**Breach clause:** "within 24 hours after we suspect or learn of it", in every document.

**If asked about Exhibit E:** "We sign with each district separately for now, so that each one has a tested setup. We expect to offer Exhibit E later."

**Special terms to request (Exhibit H or an addendum):** the Google sentence above; the certificate wording from question 12; the handwriting line from question 1.

## What the platform should do, and not do

- Do not build an automatic day-30 purge. The present tool is run by hand, and that is right.
- Have the tool record that a written confirmation was received (date and who holds it), without storing a person's name in the public repository.
- Do one full rehearsal of export, deletion and certificate before the second district signs.
- Set daily backups with a known life, and write the number down.
- Get background checks for everyone with data access, including the owner (question 10).

## What would change this answer

- The district giving its own form or a newer version than these.
- Google changing its 180-day term.
- A district accepting "deletion on day 30" as advance written permission.

## Open points

- The copies I read were one district's blank version 2.0 and a v1r6 found inside a signed agreement. Compare any form you receive line by line.
- I did not find which version the Texas consortium currently calls standard.
- I did not read the state library's retention schedules or its rules on electronic records. The statute's own list of destruction methods for restricted records ("burning, pulping, or shredding", S14) was plainly written for paper; the rules probably deal with electronic records, and someone should check them.
- Whether the possession offence in §202.009 has ever been applied to a software company: nothing found.
- v1r6's Exhibit G says that adding special terms in Exhibit H cancels Exhibit E (S81, VERIFIED). So asking for our special terms on that form also settles the open offer.
