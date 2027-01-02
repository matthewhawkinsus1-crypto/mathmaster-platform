# 17. How long to keep parent and student records, and whether to delete after 30 days

*Research record, 2 January 2027. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [17-sources.md](17-sources.md).

## The question

How long may or must the platform keep a parent's name, email address and sign-in dates, and a student's records, after (a) a school year ends, (b) a student leaves, or (c) a district's contract ends? Is deletion 30 days after the year or the contract ends lawful and sensible? What must the district agreement say? Do a district's own records-retention duties bind a vendor?

## Short answer, and how sure

- **No law read sets a number of days or years for a vendor.** The federal school-records law (FERPA) leaves it to the district; Texas law sets a ceiling of 60 days **after a district asks**, unless the contract says otherwise; the federal children's rule (COPPA) says "not indefinitely" and requires a written, posted policy with a timeframe. **Confidence: high.**
- **Deleting 30 days after the contract ends is lawful if, and only if, the district has agreed to it in writing.** Under the Texas version 2.0 form the vendor "shall not destroy Data except as permitted by LEA", so an automatic purge with no written permission would break that form. With permission, 30 days is shorter than every default read (60 days) and is sensible, provided the district is offered its export first, is asked about legal holds, and gets a dated notice afterwards. **Confidence: high on the texts; medium-high on "sensible".**
- **Deleting 30 days after each school year ends, while the contract continues, is not unlawful in itself but should not be the default.** The records are the district's; it may owe parents access to them and may have its own retention periods. Make it a choice the district signs for (a "Directive for Disposition"), not a rule the platform imposes. **Confidence: medium-high.**
- **When one student leaves:** act on the district's instruction, within the contract's time and never later than 60 days after the request. **Confidence: high.**
- **A parent's name, email and sign-in dates** are, on the better reading, covered by the same Texas law and the same agreement as the student's records, and should follow the same clock, with one stated exception: short security logs. **Confidence: medium** (inference from definitions).
- **District retention duties bind the district, not the vendor, by their words.** They reach the vendor through the contract. One Texas criminal provision about private possession of local government records uses broad words; no case applying it to a vendor was found. **Confidence: medium; this is the unsettled point.**

## The sources, quoted

**FERPA (the federal school-records law) and its guidance.** The vendor holds records as a "school official" only while it

> "(2) Is under the direct control of the agency or institution with respect to the use and maintenance of education records; and" [S17.1, VERIFIED]

and its staff may use them "only for the purposes for which the disclosure was made" [S17.1, VERIFIED]. Records are education records when "Maintained by an educational agency or institution or by a party acting for the agency or institution" [S17.1, VERIFIED], and personally identifiable information includes "The name of the student's parent or other family members" [S17.1, VERIFIED]. The one destruction rule in the regulation:

> "(e) The educational agency or institution, or SEA or its component shall not destroy any education records if there is an outstanding request to inspect and review the records under this section." [S17.1, VERIFIED]

The Department of Education's privacy centre says plainly that there is no federal retention period:

> "FERPA does not provide any specific requirements for educational agencies and institutions regarding disposition or destruction of the data they collect or maintain themselves, other than requiring them to safeguard FERPA-protected data from unauthorized disclosure, and not to destroy any education records if there is an outstanding request to inspect or review them." [S17.2, VERIFIED]

> "FERPA's school official exception leaves it to the educational agency or institution to establish specific terms for the protection of and direct control over the maintenance of the PII from education records (including its eventual destruction)." [S17.2, VERIFIED]

It tells districts to write into agreements that data "must be destroyed when no longer needed for the specific purpose for which it was provided, including any copies of the PII that may reside in system backups, temporary files, or other storage media." [S17.2, VERIFIED] And it tells vendors: "You should also have a plan for data destruction once your contracted function is complete." "The plan should include both a timeline and methodology for destroying the data." "Providing certification of data destruction is a best practice." [S17.3, VERIFIED]

**Texas Education Code, chapter 32, subchapter D** (the student-information law that binds "operators" directly):

> "If a school district requests the deletion of a student's covered information under the control of the school district and maintained by the operator, the operator shall delete the information not later than the 60th day after the date of the request, or as otherwise specified in the contract or terms of service, unless the student or the student's parent consents to the operator's maintenance of the covered information." [S17.4, VERIFIED]

"Covered information" includes information "created by or provided to an operator by a student or the student's parent in the course of the student's or parent's use" of the service [S17.4, VERIFIED]. An operator may use covered information "to ensure legal and regulatory compliance" and to protect "the security of the website, online service, online application, or mobile application" [S17.4, VERIFIED].

**COPPA rule (children under 13), as now in force:**

> "An operator of a website or online service shall retain personal information collected online from a child for only as long as is reasonably necessary to fulfill the specific purpose(s) for which the information was collected." [S17.5, VERIFIED]

> "Personal information collected online from a child may not be retained indefinitely." [S17.5, VERIFIED]

> "At a minimum, the operator must establish, implement, and maintain a written data retention policy that sets forth the purposes for which children's personal information is collected, the business need for retaining such information, and a timeframe for deletion of such information." [S17.5, VERIFIED]

The policy must be in the online notice [S17.5, VERIFIED]. The amendments were "effective June 23, 2025" and "regulated entities have until April 22, 2026 to comply" [S17.6, VERIFIED]; that date has passed. The FTC's staff guidance for schools: "Schools also should ensure operators delete children's personal information once the information is no longer needed for its educational purpose." and, if the operator does not let the school review and delete, "the school cannot consent on behalf of the parent." [S17.7, VERIFIED]

**Texas records law for local governments (which include school districts' records, by the schedule's title):**

> "Local government records created or received in the transaction of official business or the creation or maintenance of which were paid for by public funds are declared to be public property" [S17.8, VERIFIED]

A record may be destroyed if it "is listed on a valid records control schedule and either its retention period has expired" or another listed condition is met [S17.9, VERIFIED]. Retention periods in the State Library's schedules "have the same effect as if prescribed by law" [S17.10, VERIFIED], and the adopted schedules include "Schedule SD: Records of Public School Districts, 3rd Edition." [S17.11, VERIFIED]. Two holds override every schedule: a record "known by the custodian to be in litigation may not be destroyed until the litigation is settled", and a record subject to a public-information request "may not be destroyed until the request is resolved." [S17.9, VERIFIED]. The offences: "An officer or employee of a local government commits an offense" by destroying a record against these rules; and, separately, "a private organization of any other type, or an individual commits an offense if the entity knowingly or intentionally acquires or possesses a local government record." [S17.9, VERIFIED]

**Special education (IDEA):** the district "must inform parents when personally identifiable information ... is no longer needed", and "The information must be destroyed at the request of the parents", though a short permanent record "may be maintained without time limitation." [S17.12, VERIFIED]

**Texas disposal duty for businesses:** "A business shall destroy or arrange for the destruction of customer records containing sensitive personal information ... that are not to be retained by the business" [S17.13, VERIFIED].

**The agreement forms a district is likely to send:**

- Texas version 2.0: "Operator acknowledges LEA's obligations regarding retention of governmental data, and shall not destroy Data except as permitted by LEA." and "Operator shall provide written notification to LEA when the Data has been disposed of." [S17.14, VERIFIED]
- Texas NDPA v1r6: "Upon termination of this DPA, if no written request from the LEA is received, Provider shall dispose of all Student Data after providing the LEA with reasonable prior notice." [S17.15, VERIFIED]
- National form 2.2: at termination the provider shall, "unless directed otherwise by the LEA, dispose of, or delete Student Data ... within sixty (60) days of termination (unless otherwise required by law)." While the agreement runs, data "shall be deleted when directed or permitted by the LEA, according to Provider's standard destruction schedule, or as otherwise required by law." [S17.16, VERIFIED]

## Analysis

**1. Is there a legal minimum or maximum period for the vendor? Text of the law.** No minimum was found in any source read. The maximums are: 60 days after a district's deletion request, unless the contract sets another time (Texas §32.156); "not indefinitely", and only as long as reasonably necessary, for under-13s' information (COPPA §312.10). FERPA has neither, and the Department's guidance says so in terms.

**2. Who decides? Text plus inference.** The text: the vendor must be under the district's "direct control" over "maintenance" of the records, and the guidance reads that as leaving destruction terms to the district. The inference: a vendor that deletes, or keeps, on its own timetable against the district's wishes is stepping outside the condition that lets it hold the records at all. So the number of days belongs in the agreement, chosen or accepted by the district.

**3. Thirty days after the contract ends. Text plus inference.** Nothing read forbids it. The three forms differ: the national form already tells the vendor to delete within 60 days; the Texas NDPA form requires "reasonable prior notice" first; the Texas version 2.0 form forbids destruction "except as permitted by LEA". Thirty days satisfies all three **only if** the district's written permission and the notice are built in. *Best counter-argument:* 30 days is too short for a district that is slow to export, or that is in a dispute; once the data is gone it cannot answer a parent's request or a lawsuit. *Weighing:* keep 30 days as the offer, but start the clock only after the district has been told in writing and offered its export, let the district extend once in writing, and stop the clock for any hold. That is an inference about good practice, not a rule of law.

**4. Thirty days after each school year, during the contract. Inference.** The law does not forbid a district from choosing this. But three texts point against making it automatic: the Texas form's "shall not destroy Data except as permitted by LEA"; the FERPA bar on destroying records while a parent's request to see them is outstanding; and the district's own retention periods, which have the force of law for the district. A vendor cannot know, on a fixed date, whether a request, a hold or a retention period applies. *Counter-argument:* keeping less data is safer, and the guidance praises minimising. *Weighing:* offer a yearly clean-up as a district choice with a signed instruction each year, and otherwise keep records under the district's control for the contract term. For under-13s the written policy must still state a timeframe, so a line such as *until the district directs, and in any case no later than [30] days after the agreement ends* should be written down.

**5. A student who leaves. Text of the law.** Delete on the district's request, within the contract time, at most 60 days (§32.156). The statute's exception, where "the student or the student's parent consents" to the operator keeping the data, is not a route the platform needs; do not build on it.

**6. The parent's name, email and sign-in dates. Inference, partly unsettled.** The Texas definition of covered information reaches information "provided to an operator by a student or the student's parent", and FERPA counts a parent's name as identifying the student. So the cautious reading treats the parent's account as part of the district's data, deleted on the same clock as the child's records. COPPA's definition is narrower (information "that the operator collects online from the child"), so a parent's own sign-in is probably outside COPPA; that does not matter if the Texas reading is followed. Sign-in dates serve security, which Texas law expressly allows; keeping a short, access-limited security log past deletion of the account is defensible if the agreement says so and the log is then deleted on a stated date. Whether a parent who leaves could ask the vendor directly to delete their own account data is **unsettled** on the texts read; route the request through the district.

**7. Do the district's retention duties bind the vendor? Text, inference, and one unsettled point.** *Text:* the duties are written for local governments, their custodians, officers and employees; the destruction offence names "an officer or employee of a local government". A vendor is none of these. *Inference:* the duties reach the vendor by contract, and the Texas form says so expressly. The district, not the vendor, must decide whether the platform's copy is the record it must keep or a working copy of something held elsewhere; the vendor's job is to hand over a complete export before deleting. *Unsettled:* §202.009 makes it an offence for a "private organization of any other type" to knowingly possess a local government record. Read literally that could describe any vendor hosting district data, which cannot be what is meant, since districts lawfully outsource; but no case was found either way, and the retention periods in Schedule SD could not be opened (NOT VERIFIED). This is the point for an attorney. The practical protection is the same on any reading: hold the data only under a signed agreement, return it on request, and never keep it after the district says delete.

**8. Backups and proof. Inference from guidance.** The guidance asks for destruction of copies "in system backups". If backups cannot be purged at once, the agreement and the notice must say how long they persist and that they are not restored except for disaster recovery. The notice of deletion should state true dates only (see memo 12).

## What the agreement should say

A retention and deletion clause, in plain words:

> 1. The District decides how long its data is kept. The Provider keeps District data only while this Agreement is in force and only to provide the service.
> 2. **When a student or parent leaves.** On the District's written instruction the Provider deletes that person's data within [30] days.
> 3. **At the end of a school year.** The Provider deletes nothing on its own. The District may give a written instruction to delete or archive a year's classes.
> 4. **When the Agreement ends.** The Provider tells the District in writing, offers a complete export, and asks whether any legal hold, open records request or parent request applies. Unless the District answers that one does, or asks in writing for more time, the Provider deletes all District data [30] days after that notice. The District gives its permission for that deletion by signing this Agreement.
> 5. **Holds.** If the District tells the Provider of a hold, deletion stops for the data named until the District lifts it in writing.
> 6. **Backups.** Copies in backups are overwritten within [N] days of deletion and are not restored in the meantime except to recover from a failure.
> 7. **What is kept.** Security logs needed to protect the service are kept for [N] days and then deleted. Data that no longer identifies anyone may be kept.
> 8. **Proof.** The Provider sends a dated written notice stating what was deleted and when.

Also: post the written retention policy, with these timeframes, in the online privacy notice (required for under-13s' information). Fill "[N]" only with numbers that have been checked on the live system.

## What a licensed attorney should confirm

1. Whether §202.009 of the Local Government Code, or any retention period in Local Schedule SD, applies to the vendor's hosted copy of a district's records, and whether the clause above is enough protection.
2. That advance permission in clause 4 satisfies "shall not destroy Data except as permitted by LEA" in the Texas version 2.0 form, or whether a signed Exhibit D is needed each time.
3. Whether a parent's own account data is "covered information" and an education record, so that it follows the district's instructions and not the parent's.
4. How long security logs may be kept after deletion, and how to describe them truthfully.
5. Whether the 60-day statutory period can be shortened to 30 by contract without exposing the company when a deletion runs late.
6. The retention wording of the posted COPPA policy, once under-13s use the service.

## Looked for and not found, or could not open

- Local Schedule SD itself (the retention periods for school districts): could not be opened. NOT VERIFIED.
- A court opinion applying §202.009, §32.156 or the schedules to a software vendor: none opened, none cited.
- Later amendments in the 2027 Texas session: not yet possible to check.
