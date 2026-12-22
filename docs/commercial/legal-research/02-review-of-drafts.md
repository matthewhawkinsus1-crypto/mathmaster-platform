# 2. Are our privacy, security and accessibility drafts fit to send?

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.* Labels and source numbers are explained in [sources-log.md](sources-log.md).

## Short answer

**Not yet. Confidence: high.** The drafts are honest in tone and mostly right. I found eleven places where a sentence is untrue, promises more than we can keep, or conflicts with a contract a district may hand us. All are fixable by wording. The exact old and new text is in [wording-changes.md](wording-changes.md).

## The question

Is anything in the drafts wrong, missing or promised too strongly, before any goes to a district or family?

## The platform facts

I read the documents below and compared them with the law in the log and, where I could, with the code on this branch (`4e8e9bd`): the family page, the agreement checklist, the export and deletion page, the sales checklist, the questionnaire answers, three policies, the data map, the site claims ledger and the T-TESS line. Nothing was checked on the live system. I did not re-test the accessibility reports.

Two facts have moved since the packet was written:

- **Deleting one student.** The packet did not check this. The current test (`tests/integration/studentDeletion/studentDeletion.test.mjs:48-75`) shows that a deletion removes or anonymises the student's own records, but **by default keeps six kinds**: parent contact logs, family messages, the admin audit log, account merges and their parts, and discipline incidents. A district can ask for those to be deleted too. I read the test; I did not run it.
- **The live view.** It is data, not a picture (`src/platform/liveSpotlight.js`). The clean-up runs every five minutes (`functions/platformFunctions.js:194` on this branch).

## The authorities

**A false statement about what a product does is actionable under the Texas consumer law, and a school district can count as a consumer:**

> "representing that goods or services have sponsorship, approval, characteristics, ingredients, uses, benefits, or quantities which they do not have or that a person has a sponsorship, approval, status, affiliation, or connection which the person does not" [S08, VERIFIED]

> "'Consumer' means an individual, partnership, corporation, this state, or a subdivision or agency of this state who seeks or acquires by purchase or lease, any goods or services" [S08, VERIFIED]

**The State has used it against a school-software company over privacy statements.** Its petition accuses the company of making

> "false and misleading representations in its Data Privacy Agreements with schools" [S68, VERIFIED as an accusation, not a ruling]

and says it

> "falsely, misleadingly, and deceptively represented to Texas schools, their teachers, Texas school-aged children and their parents that their exfiltrated PII, SPI, and PHI was deleted when it was not" [S68, VERIFIED as an accusation, not a ruling]

**A deletion request has a legal clock:**

> "the operator shall delete the information not later than the 60th day after the date of the request, or as otherwise specified in the contract or terms of service, unless the student or the student's parent consents to the operator's maintenance of the covered information" [S04, VERIFIED]

**The Texas agreement, version 2.0, has a shorter breach clock than our drafts say:**

> "When Operator reasonably suspects and/or becomes aware of an unauthorized disclosure or security breach concerning any Data covered by this Agreement, Operator shall notify the District within 24 hours." [S80, VERIFIED]

**Google's own promise about old copies is longer than ours:**

> "as soon as reasonably practicable and within a maximum period of 180 days" [S91, VERIFIED]

## The reasoning

**The test used for each sentence:** (1) Is it true today? (2) If it is a promise, can we keep it every time, including when a supplier is slow? (3) Would a careful district reader understand it the way we mean it? A sentence that fails any of these should change, because the law above looks at what was said, not at what was intended.

*Counter-argument:* families want short, warm sentences, and careful wording can bury the point. That is a fair concern. It is met by making a sentence narrower, not longer: "answers, steps and handwritten work" is no harder to read than "scratch work".

### The eleven findings

| # | Where | The problem | What to do |
|---|---|---|---|
| 1 | Checklist :42, "No biometric data is collected" | Unsafe because FERPA names handwriting | Question 1 wording |
| 2 | Family page :22, "those images are deleted automatically" | They are not images | "that view shows their work, not a picture or video of your child, and is removed automatically soon after it ends" |
| 3 | Family page :52, "can ask us to delete a student's records" | True, but six kinds are kept unless the district says otherwise | Say that the district decides about records it must keep |
| 4 | Family page :40, "in the United States" | The database's location is not confirmed anywhere | Confirm it first. Until then leave the words out |
| 5 | Checklist :9 and :36, incident policy, sales checklist: 72 hours | Version 2.0 says 24 hours from suspicion | Adopt 24 hours as our own standard (question 3) |
| 6 | Export and deletion page :170, :182-183; retention policy :9: backups gone by day 60 | Google may hold remnants up to 180 days | Promise only what we control (question 3) |
| 7 | Retention policy :19, "Works", for one-student deletion | Too short for what the test shows | "Works. Six kinds of record are kept unless the district asks for them too" |
| 8 | Checklist :49, says the agency "issued standards by letter" under §32.1021 | The letter we read lists only duties for handing devices to students | Say so, and add the consent point (question 11) |
| 9 | Checklist :53, TX-RAMP "Not confirmed" | Now read: the law binds state agencies (question 11) | Replace |
| 10 | Family page, game names | The four display choices, and the fact that a public screen may show a real name, are not spelled out | Question 13 wording |
| 11 | Export and deletion page :22, "Every record in every collection" | Goals are not mentioned, and backups and files are separate | Question 5 wording |

### What is missing from the drafts

- **A written security program and a posted retention schedule.** Both are COPPA Rule duties if we collect from children under 13 (question 11). The retention policy is a draft with "OWNER and counsel" gaps.
- **How long backups last.** Not recorded. No deletion date can be promised without it.
- **Who the direct notice goes to** when a district agrees on parents' behalf (question 11).
- **The AI services**, with a plain statement that they are not sent student records (question 9), as long as that stays true. The drafts already admit that free text is not screened.

### What I would leave alone

The drafts' habit of saying "not confirmed" and "draft" is worth keeping. So is the staff-access policy's admission that one account can read everything and that reads are not logged. A buyer may dislike it, but failing to disclose a known fact in order to win a sale is itself on the Texas list:

> "failing to disclose information concerning goods or services which was known at the time of the transaction if such failure to disclose such information was intended to induce the consumer into a transaction into which the consumer would not have entered had the information been disclosed" [S08, VERIFIED]

If a district asks who can see its data, the answer must include that account.

## Conclusion

Do not send the family page, checklist or questionnaire until findings 1 to 7 are fixed. **Confidence: high** that those sentences need changing; **medium** that the list is complete, because I read documents and code, not the live system.

## What to write

See [wording-changes.md](wording-changes.md). Three general rules for every future document:

1. **"We do not" only for things the program cannot do today.** Otherwise "we do not today".
2. **No number without a source.** Every hour, day and percentage should match either the contract or a measurement.
3. **Say who decides.** Most rights belong to the district or the parent. "Your district decides" is shorter and safer than a promise by us.

## What the platform should do, and not do

- Measure and write down: the database location, the backup setting and how long copies live.
- Decide the two "OWNER and counsel" retention periods with the first district, because the records are the district's (question 3).
- Keep the claims ledger. When a sentence changes, change it in every document on the same day.

## What would change this answer

- A district using v1r6 rather than version 2.0 (finding 5 softens to 72 hours).
- Confirmation of the database location (finding 4 goes away).
- Any change to which records a one-student deletion keeps.

## Open points

- I did not re-check every row of the questionnaire against the code.
- Whether the six kept record types are ones a district *must* keep depends on the district's retention schedule, which I did not read.
