# 12. Emptying a district: dates, certificates and legal holds

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

- **May a certificate carry a date typed as an earlier date than the true one?** For a real district: **never. Confidence: high.** For the made-up demo district: no law I read is broken if nobody relies on it, but the zero-day wait is far better, and any fallback must be labelled on the certificate itself. **Confidence: medium-high.**
- **Do we need a way to stop deletion under a legal hold?** **Yes. Confidence: high.** It can be a simple required step, not a big feature.

## The question

Is it acceptable for a deletion certificate to state an end date that was typed back-dated (demo district only), and do we need a way to stop deletion when data is under a legal hold?

## The platform facts

Re-read on this branch:

- The end-date tool refuses only future dates: `scripts/lib/districtEndMark.mjs:121`.
- The certificate prints "The district's contract ended: ..." from the typed date, next to the **true** start and finish times and the operator: `scripts/lib/districtPurge.mjs:203`. So a back-dated certificate contains one false line among true ones.
- There is no hold field, and the way-back design says so too.
- Approved, from the decisions page: a zero-day wait for the demo district (Q121); as a fallback, back-dating by 31 days "noted on the certificate" (Q122); refusing a back-dated date for a real district (Q138). I found no field in the certificate for a note.

## The authorities

**Texas Penal Code §37.10, tampering with a governmental record.** It is an offence if a person

> "makes, presents, or uses any record, document, or thing with knowledge of its falsity and with intent that it be taken as a genuine governmental record" [S15, VERIFIED]

A governmental record includes

> "anything belonging to, received by, or kept by government for information" [S15, VERIFIED]

It is also an offence if a person

> "intentionally destroys, conceals, removes, or otherwise impairs the verity, legibility, or availability of a governmental record" [S15, VERIFIED]

with an exception for lawful destruction, which

> "includes compliance with the provisions of Subtitle C, Title 6, Local Government Code." [S15, VERIFIED]

**That local-records law stops destruction in two cases:**

> "a local government record the subject matter of which is known by the custodian to be in litigation may not be destroyed until the litigation is settled" [S14, VERIFIED]

> "a local government record subject to a request under Chapter 552, Government Code, may not be destroyed until the request is resolved" [S14, VERIFIED]

**FERPA adds a third:**

> "shall not destroy any education records if there is an outstanding request to inspect and review the records under this section" [S30, VERIFIED]

**The court-made duty to keep evidence.** The Texas Supreme Court:

> "a duty arises only when a party knows or reasonably should know that there is a substantial chance that a claim will be filed and that evidence in its possession or control will be material and relevant to that claim" [S60, VERIFIED]

A substantial chance means

> "litigation is more than merely an abstract possibility or unwarranted fear" [S60, VERIFIED]

The same court still treated that decision as the rule in 2020 [S61, VERIFIED]. Federal courts have a matching rule for lost electronic information:

> "If electronically stored information that should have been preserved in the anticipation or conduct of litigation is lost because a party failed to take reasonable steps to preserve it" [S44, VERIFIED]

**Destroying evidence on purpose** once a person knows that "an investigation or official proceeding is pending or in progress" is a separate crime, Penal Code §37.09 [S15, VERIFIED].

**False deletion statements in a contract setting.** The State's petition against a school-software company includes a claim about data said to be deleted "when it was not" [S68, VERIFIED as an accusation, not a ruling].

**Certificates are recommended, with dates and method:**

> "The plan should include both a timeline and methodology for destroying the data. Providing certification of data destruction is a best practice." [S71, VERIFIED]

## The reasoning

### Back-dating

**Real district.** *Rule:* §37.10 punishes making or using a false record meant to be taken as a genuine governmental record, and "governmental record" includes something **received by** government for information. *Application:* a deletion certificate handed to a school district is a document the district receives for information, and then it is a governmental record. Whoever signs it, knowing the end date is false, is in or near the words of the offence. *Counter-arguments:* (a) our certificate is a company's document, and "genuine governmental record" may mean only documents that purport to come from government; (b) the date may be harmless. I found no case on either point, so the reach is **unsettled**. *Weighing:* nothing is gained by testing it. The contract, the consumer law and plain honesty all point the same way.

**Demo district.** The people are made up. No government receives the certificate, no one is misled, and nothing real is deleted. I see no law broken by typing an old date in order to test a tool. But: (a) the file would exist, look exactly like a real certificate, and state something untrue; (b) training people to type a false date is how it happens one day on a real district; (c) the same tool would have to keep accepting old dates. *Counter-argument:* the fallback has been rehearsed and is quick, and it was approved with a note. That is acceptable **only** if the note is on the certificate, not in a separate place. Since the tool has no field for one, either add the field or mark the file by hand before it is saved.

**One caution on Q138.** "Refuse any back-dated date for a real district" goes slightly too far. Contracts do end before someone records it, and then the **true** date is in the past. If the tool refuses it, the operator must type a false *later* one. Better: accept a past date for a real district only when the operator types the reference of the signed document that shows it (not a person's name), and print that reference on the certificate.

### Holds

*Issue:* does anything today stop a purge that the law forbids? *Rule:* three separate bans (litigation, open-records request, a parent's request to see records), plus the evidence duty, which starts **before** any lawsuit is filed. *Application:* the district is the custodian and will usually know first. We may hold the only complete copy. Under our own planned timing, records could go within 30 days of the contract ending, which is just when disputes arise. The tool asks nothing about this. *Counter-argument:* a small company with one operator can simply remember. The law does not require software, and until now "nobody runs the tools" has worked. But the reason to record it is proof: if a record is missing later, the question will be what we did to check.

*Does handing back an export solve it?* Partly. The district then has the information. But an export is not the same as the live record (no audit trail from other systems, no backups), and a legal hold may say "keep it as it is". So an export is a help and not a reason to go ahead.

*Our own evidence.* If **we** are in a dispute with a district or a parent, or expect one, we must keep what is relevant, even if the contract says delete. Then: stop, tell the district in writing, and keep it apart, unused.

## Conclusion

True dates only; label the demo; ask about holds before every purge and write the answer down. **Confidence: high**, except the reach of the Penal Code (unsettled) and the demo fallback (medium-high).

## What to write

**Deletion certificate, real district:**

> 1. Agreement ended on: [date], as shown in [document reference].
> 2. The District confirmed in writing that it received its copy, and gave permission to delete, on: [date].
> 3. The District stated that none of this data is under a legal hold, an open-records request or a pending request by a parent or student to see records: [date].
> 4. Deletion began: [time]. Deletion finished: [time].
> 5. What was deleted: database records, sign-in accounts, stored files (counts attached).
> 6. What was not deleted, and why: [list].
> 7. Copies in the Provider's backups expire on or before: [date]. The Provider's storage company may keep remaining copies in its own systems for up to 180 days under its published terms.
> 8. This certificate describes deletion through the storage company's tools. The Provider does not have physical control of the storage and does not certify how the disks were overwritten.

- *Line 3* makes the district, who knows, say so.
- *Lines 4 and 7* give real dates for real events.
- *Line 8* keeps us from certifying "completely overwritten" (question 3).
- **Avoid** "all copies everywhere", "permanently destroyed" and "irrecoverable".

**Demo district, if the fallback is ever used** (top of the certificate, not a footnote):

> PRACTICE DISTRICT. NO REAL PEOPLE. The end date below was typed as an earlier date to skip the waiting period for a test. It is not the date any agreement ended. Do not use this as a sample of a real certificate.

**Agreement:**

> The District will tell the Provider in writing before deletion if any data must be kept because of a lawsuit, an investigation, an open-records request or a request to see records. The Provider will not delete that data until the District releases it in writing. If the Provider must keep data for a legal claim of its own, it will tell the District, keep only what it needs, and use it for nothing else.

## What the platform should do, and not do

- Build the demo's zero-day wait (Q121) and retire the back-dating fallback.
- Add a required step to both purge tools: a typed answer that the district has released any hold, printed on the certificate, with a written reference.
- Add a "hold" mark on the district record that makes the purge tools refuse, with the date and who asked for it by role.
- Change Q138's rule as described above.
- Do not run any purge if a complaint, a records request or a lawyer's letter has arrived and not been closed.
- Apply the same question to **one-student** deletions.

## What would change this answer

- A Texas court or Attorney General opinion on whether a vendor's certificate is a "governmental record".
- A district's retention schedule requiring some records for a longer time than we hold them.

## Open points

- I did not read the state library's schedules or rules on destroying electronic records.
- Later history of the cases was not checked beyond the 2020 opinion.
