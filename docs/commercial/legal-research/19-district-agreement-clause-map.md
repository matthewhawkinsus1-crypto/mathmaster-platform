# 19. The district data agreement, clause by clause

*Research record, 23 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.*

The accessibility rule, and **one ranked list of the gaps that would stop a signature**, are in [20-accessibility-rule-map.md](20-accessibility-rule-map.md). Which version to expect, and why not to sign Exhibit E, are in [03-district-data-agreement.md](03-district-data-agreement.md).

## Short answer

- **What the software does with student data mostly fits the agreement.** It is used to run the service, not sold and not used for advertising. One student, or a whole district, can be deleted.
- **What stops a signature today is mostly paper and people, not code.** There is no chosen security framework, no incident plan in force, no named contact, no signed confidentiality promises, no service providers' terms on file and no insurance on record.
- **Three things need a yes from the owner or an engineer, not only paper:** daily backups (the older Texas form asks for them), a rehearsed export and deletion, and separation between districts before a second district.
- **The agreement can be signed with written exceptions.** They go in Exhibit H. Doing so cancels the offer to other districts (Exhibit E), which page 03 already says to hold back.

## How to read this page

**Which text.** The main text is the Texas form **TX-NDPA v1r6** with its Texas addendum, **Exhibit G**. I read it inside an agreement signed in 2026. Differences are shown for the older Texas form, **Version 2.0** (approved September 2023), and for the national form, **Version 2.2**. The consortium's Texas page gave an error, so I **could not verify** which form is current. **The district's own copy is the one that counts.**

**How much is quoted.** Each row quotes the exact words that create the duty. The whole form is under its publisher's copyright, so it is linked and not copied out here.

- v1r6: <https://sdpc.a4l.org/agreements/2026-02-17_3083_18867_signed_agreement_file.pdf>
- Version 2.0, a district's published copy: <https://resources.finalsite.net/images/v1718907424/midlandisdnet/cvjkmdl5jihx8ciod5y8/dpapreview.pdf>
- Version 2.2, marked "for information, not for use": <https://files.a4l.org/privacy/NDPA/NDPA_v2-2_STANDARD_WEB.pdf>

**Marks on every claim**

- **[SOURCE]**: verified from source. The words were compared by a script with the document opened.
- **[CODE]**: read in code, a rule or a test on `main` at `e9327740c`.
- **[RECORD]**: read in a document or decision log in this repository. That shows what was written down, not that it is true today.
- **[NOT VERIFIED]**: I could not confirm it. A fact only the owner knows is marked this way.

**Verdicts:** **Met**, **Partly**, **Not met**, **Can't tell**, or **Term** (a promise or legal term that no software can meet; the question is whether to accept it).

**About the tests named here.** The last finished run on `main` when I looked was at `44403d0d1`, seven commits earlier. Its rules, deletion and export jobs passed. The run for `e9327740c` was still waiting. **[CODE]** for the tests; the run results were read from the repository's checks page.

## Opening terms

| Term | Exact words | Verdict | What shows it, and what is missing | What a district will ask for |
| --- | --- | --- | --- | --- |
| How long it lasts | "This DPA shall stay in effect for three (3) years." [SOURCE] | Term | v2.0: "for no less than three (3) years" [SOURCE]. It can outlast the sales contract. | A signature |
| Notices | "given via e-mail transmission, or first-class mail, sent to the designated representatives" [SOURCE] | **Not met** | No company contact is named in the documents [RECORD]. | A name, title, address, phone and watched email |
| Texas addendum | "incorporated by reference into this DPA in their entirety" (when the box is ticked) [SOURCE] | Term | Expect it ticked in Texas. See Exhibit G below. | Agreement to Exhibit G |

## Article I: Purpose

| Clause | Exact words | Verdict | What shows it, and what is missing | What a district will ask for |
| --- | --- | --- | --- | --- |
| I.1 School official | "Provider shall be under the direct control and supervision of the LEA, with respect to its use of Student Data" [SOURCE] | **Partly** | Each district has feature switches, `functions/shared/districtFeatures.mjs` [CODE]. The district cannot yet see the administrators' log for itself [RECORD]. | How the district directs and checks use |
| I.2 Data provided | "LEA shall provide Student Data as identified in the Schedule of Data" [SOURCE] | **Partly** | The stored data is listed kind by kind in `docs/commercial/data-map.md`, kept in step by `tests/platform/districtDataMap.test.mjs` [CODE]. The agreement's own table is not filled in. A first draft is below. | A finished Exhibit B |
| I.3 Definitions | "definitions used in this DPA shall prevail over terms used in any other writing" [SOURCE] | Term | Our own terms and privacy page must not contradict it. | Nothing extra |

## Article II: Ownership and access

| Clause | Exact words | Verdict | What shows it, and what is missing | What a district will ask for |
| --- | --- | --- | --- | --- |
| II.1 The district owns the data | "is and will continue to be the property of and under the control of the LEA" [SOURCE] | Term | Nothing in the code claims ownership. Our terms of service are not published, so there is nothing to compare [RECORD]. | Terms of service that agree |
| II.2 Parents | "no later than forty five (45) days from the date of the request" [SOURCE], or sooner if state law says so | **Partly** | District staff can see and correct records in the product [RECORD]. The export tool, `scripts/export-district-data.mjs`, covers a whole district [CODE]. I found no tool that hands over **one** student's full record. Parents have no login ([page 17](17-parent-login-26-006.md)). v2.0 allows 28 days, v2.2 allows 30. | A written procedure and a contact |
| II.3 Separate account | "transfer, or provide a mechanism for the LEA to transfer" a student's own content to an account the student made [SOURCE] | **Not met** | I found no such mechanism. A student can download a worksheet [CODE], which is not the same. It is due only "at the request of the LEA" [SOURCE]. | Usually nothing until asked. Offer a file export by hand. |
| II.4 Police and government requests | "notify the LEA in advance of a compelled disclosure" [SOURCE] | **Not met** | A search of the documents and server code found no procedure [CODE]. v2.0 is stricter: "within 1 business day" [SOURCE]. | A one-paragraph procedure |
| II.5 Subprocessors | "written agreements with all Subprocessors", protecting data in a manner "no less stringent than the terms of this DPA" [SOURCE] | **Can't tell** | The services are listed, and `tests/platform/outboundServices.test.mjs` fails if the code reaches an unlisted one [CODE]. **The accepted terms are not on file** [RECORD]. | The list, and proof of each company's terms |

**v2.0 is stricter on II.5.** Every subprocessor is named in Exhibit F. We either have the agreements or "indemnify and hold harmless the LEA" for what they do. We must also "periodically conduct or review compliance monitoring" [SOURCE]. No monitoring is on record [RECORD].

**The service list needs one update.** It says OpenAI and Google Gemini are used for writing lessons and repairing questions, and that Anthropic is planned [RECORD]. The code on `main` still calls only OpenAI and Gemini [CODE]. The newer "create from my lesson" feature sends a teacher's lesson text to OpenAI after code removes names, emails and ID numbers (`functions/lib/lessonDraftRun.js`, `functions/lib/lessonModelClient.js`) [CODE]. It is behind a switch, off for every district unless the owner turns it on (`functions/shared/districtServerFeatures.mjs`) [CODE]. The list, last changed 12 December, does not mention it.

## Article III: The district's own duties

The district must give data lawfully, publish its yearly notice, protect passwords, and tell us of any break-in it learns of. **Nothing here is ours to meet.** One line needs a contact on our side: "LEA shall notify Provider promptly of any known unauthorized access." [SOURCE] A district needs an address to write to, and none is named [RECORD].

## Article IV: Our duties

| Clause | Exact words | Verdict | What shows it, and what is missing | What a district will ask for |
| --- | --- | --- | --- | --- |
| IV.1 Obey the law | "comply with all applicable federal, state, and local laws" [SOURCE] | **Can't tell** | Too wide to prove from code. Known open points are in pages 02, 04, 09, 11 and 17. | A signature |
| IV.2 Authorized use | "used for no purpose other than the Services outlined in Exhibit “A”" [SOURCE] | **Partly** | No advertising or tracking service is in the code (`outboundServices.test.mjs`) [CODE]. The repair request carries lesson content only (`tests/platform/assignmentAiStudentDataBoundary.test.mjs`) [CODE]. What a teacher types in a free-text box is passed on as typed [RECORD]. | An Exhibit A that lists every feature, AI help included |
| IV.3 People | "an appropriate confidentiality agreement from each employee or agent with access to Student Data" [SOURCE] | **Not met** | None on record [RECORD]. A draft acceptable-use policy exists, not in force. | Signed agreements, or a statement that they exist |
| IV.4 No disclosure, no sale | "Provider will not Sell Student Data to any third party." [SOURCE] | **Met** | No sale or advertising path in the code [CODE], and the owner has ruled against selling [RECORD]. Data goes to Google Classroom, the gradebook and messaging when a teacher or a district setting sends it. | A list of those flows, stated to be at the district's direction |
| IV.5 De-identified data | "agrees not to attempt to re-identify De-Identified Student Data" [SOURCE] | **Met**, as far as I can tell | The checklist says none is produced [RECORD]. The code also keeps health counts for the platform. I did not trace each one [NOT VERIFIED]. | Usually nothing |
| IV.6 Deletion | "within sixty (60) days of the date of said request" [SOURCE] | **Partly** | One student: `permanentlyDeleteStudent` (`functions/accountsFunctions.js:3180`), tested in `tests/integration/studentDeletion` [CODE]. A district: `scripts/purge-district-data.mjs`, tested with the export in `tests/integration/districtExportPurge` [CODE]. The default wait is 30 days (`functions/shared/districtRecord.mjs:66`) [CODE]. **The district tools have not been run on real data** [RECORD]. | A completed Exhibit D and a written confirmation |
| IV.7 No advertising | "prohibited from using, disclosing, or selling Student Data to" enable "Targeted Advertising" [SOURCE] | **Met** | As IV.2 and IV.4. Personal practice paths are allowed: "adaptive learning or customized student learning" [SOURCE]. | A signature |

**What a deletion does not reach by itself.** Sign-in accounts and stored files need a second tool (`scripts/purge-district-accounts.mjs`). Backups and server logs expire on their own schedule. Copies in the district's own systems are the district's [RECORD]. When one student is deleted, contact, conduct and audit records are kept unless the district asks for those too [RECORD]. **Say all of this before signing.**

**Stricter in v2.0**

- "shall not destroy Data except as permitted by LEA" [SOURCE]. **Partly met:** the tool requires an ended contract and a verified export first [RECORD]. Get the district's written yes each time.
- Any requested part of the data "within five (5) business days" [SOURCE]. **Not met as a routine:** the tool exists, no one has rehearsed it on real data.
- Deletion must leave files "completely overwritten and are unrecoverable", and "simple file deletions" do not count [SOURCE]. **Can't tell:** we do not control the disks. Do not sign a certificate with those words until Google's terms on deletion are on file (page 03).
- No use of data "for the development of commercial products or services, other than as necessary to provide the Service to LEA" [SOURCE]. Keep student data out of any product research.

## Article V: Security and breach

| Clause | Exact words | Verdict | What shows it, and what is missing | What a district will ask for |
| --- | --- | --- | --- | --- |
| V.1 Where data is kept | "Provider will provide a list of the locations where Student Data is stored" [SOURCE] | **Can't tell** | Server code runs in `us-central1` (`functions/index.js:63`) [CODE]. **The database's own location is not recorded** [RECORD]. | One line naming the locations |
| V.2 Audit | "allow the LEA to audit the security and privacy measures" once a year on "ten (10) business days’ notice" [SOURCE] | **Not met** | No self-assessment, outside test or evidence folder is on record [RECORD]. Refusing is "a material breach" [SOURCE]. | A self-assessment, at least |
| V.3 Security in general | "administrative, physical, and technical safeguards" [SOURCE] | **Partly** | See the next table. | Exhibit F, plus a questionnaire |
| V.3 Framework | "implement an adequate Cybersecurity Framework based on one of the nationally recognized standards" [SOURCE] | **Not met** | None is chosen [RECORD]. Exceptions "must be detailed in an attachment to Exhibit “H”" [SOURCE]. | The name of one framework |
| V.3 Security contact | "contact information of an employee who LEA may contact" [SOURCE] | **Not met** | Blank in every draft [RECORD]. | A name, email and phone |
| V.4 Breach notice | "within seventy-two (72) hours of confirmation of the incident" [SOURCE] | **Partly** | The draft plan says 72 hours, but it is "Not in force" and there are no automatic alerts [RECORD]. v2.0: "within 24 hours" of a reasonable suspicion [SOURCE]. | The owner approved 24 hours from suspicion, weekends included, on 24 December 2026, once a backup person is named. **Still needed: that name** |
| V.4(3) Written plan | "have a written incident response plan" and give "a summary" on request [SOURCE] | **Not met** | A draft exists: `docs/security/policies/incident-response-DRAFT.md`. It has no named lead [RECORD]. | The summary |

**The safeguards, one by one (clause V.3, and v2.0 V.1)**

| What is asked | Verdict | Today |
| --- | --- | --- |
| Only the right people see data | **Partly** | Database rules limit a teacher to the students they teach (`firestore.rules:174` and `:198`) and refuse everything not named (`:2850`) [CODE]. Rules tests: `tests/firestore-rules.test.mjs`. One administrator account can read everything [RECORD]. |
| Server functions check who is calling | **Met** for the checks read | `requireTeacher`, `requireRootAdmin`, `requireStudent` in `functions/functionsCommon.js:503`, `:562`, `:590` [CODE]. I did not trace every function on this pass [NOT VERIFIED]. |
| Districts kept apart | **Not met** | The switches are all off (`functions/shared/districtTenancy.mjs:53`) [CODE]. It does not matter with one district. **It must be on before a second.** |
| Passwords to an industry standard. v2.0 names "Article 4.3 of NIST 800-63-3" as an example [SOURCE] | **Partly** | Student PINs of 4 to 8 digits are stored only as salted hashes, and guessing locks the account (`functions/lib/auth.js`) [CODE]. I did not open the NIST text, so whether a PIN meets it is [NOT VERIFIED]. No second step is required of staff by the platform [RECORD]. |
| "All employees with access to Data shall pass criminal background checks" (v2.0) [SOURCE] | **Not met** | The owner has decided to do it. None is on record [RECORD]. |
| "periodic security training" (v2.0) [SOURCE] | **Not met** | None on record [RECORD]. |
| Encryption when sent and stored | **Partly** | HTTPS, and Google's own encryption of stored data, are described in `docs/security/security-overview.md` [RECORD]. I did not test the live site [NOT VERIFIED]. |
| "backed up at least daily" (v2.0) [SOURCE] | **Not met** by its words | Continuous recovery for the last 7 days is on. Scheduled daily backups are off [RECORD, 12 December]. The owner accepted daily backups kept 14 days. **Turn them on, or ask the district to accept 7-day recovery in writing.** No rehearsed restore is recorded. |
| "periodic risk assessments" with a summary on request (v2.0) [SOURCE] | **Not met** | None on record. A nightly check of outside code packages runs (`dependency-advisories-nightly.yml`) [CODE]. It is useful evidence, not a risk assessment. |
| A record of administrator actions | **Partly** | `writeAdminAudit` (`functions/functionsCommon.js:674`), and no browser can read or change that log (`firestore.rules:2766`) [CODE]. Ordinary viewing is not recorded [RECORD]. |

**Different in v2.2.** We ourselves must do "a security audit or assessment no less than once per year, and upon a Data Breach" and share the report on 10 days' notice [SOURCE]. **Not met.**

## Article VI and Exhibit E: The offer to every other district

"be bound by the terms of Exhibit “E” to any other LEA who signs the acceptance" [SOURCE]. **Term. Do not sign it yet.** It lets any Texas district accept the same promises, and district separation is off. If anything is changed in Exhibit H, Exhibit E is "null and void" anyway [SOURCE].

## Article VII: Legal terms

| Clause | Exact words | What it means for us |
| --- | --- | --- |
| VII.1 Ending it | "Either party may terminate this DPA and any service agreement or contract if the other party breaches any terms" [SOURCE] | **Term.** Any broken promise can end the sale. This is why false "yes" answers cost more than honest exceptions. |
| VII.2 After it ends | "the Provider shall destroy all of LEA’s Student Data pursuant to Article IV, section 6" [SOURCE] | **Partly met**, as IV.6. |
| VII.3 and VII.4 Which paper wins | "the terms of this DPA shall apply and take precedence" [SOURCE] | **Term.** A limit in our own terms will not override it. A limit has to be in Exhibit H. |
| VII.5 Severability | An unenforceable part does not cancel the rest (my summary) | **Term.** Ordinary. |
| VII.6 Law and court | "THE LAWS OF THE STATE OF THE LEA", in courts "FOR THE COUNTY OF THE LEA" [SOURCE] | **Term.** For us, Texas either way. |
| VII.7 Selling the company | Notice "no later than sixty (60) days after the closing date" [SOURCE] | **Term.** The buyer must take on the promises. |
| VII.8 Authority | "Each party represents that it is authorized to bind" everyone who may reach the data [SOURCE] | **Can't tell.** The person signing must be able to bind the company, and any helper with access must be covered. |
| VII.9 Waiver | Not using a right does not lose it (my summary) | **Term.** Ordinary. |

**Extra in v2.0:** we warrant that the district may use our materials "free and clear of claims of any nature by any third Party" and "indemnify the District for any related claims" [SOURCE]. Pages 05, 06 and 16 cover the open points on content and names.

## Exhibit G: The Texas addendum

| Item | Exact words | Verdict | What shows it, and what is missing |
| --- | --- | --- | --- |
| G.1 All data | "extend to all data provided to or collected by the Provider" [SOURCE] | **Partly** | Teachers' data counts too: emails, Classroom permissions, notes. The data map lists it [CODE]. |
| G.2 Texas law | "Texas Education Code Chapter 32, and Texas Government Code Chapter 560" [SOURCE] | **Partly** | Pages 01, 02 and 17. No fingerprints, faces or voices are collected [RECORD]. |
| G.3 School official | "under the direct control of the LEA with respect to the use and maintenance of education records" [SOURCE] | **Partly** | As I.1. |
| G.4 Breach | "The LEA may immediately terminate the Service Agreement if the LEA determines the Provider has breached a material term" [SOURCE] | Term | The district decides. There is no time to put things right in these words. |
| G.5 Whole agreement | Changes need "the signed written consent of both Parties" [SOURCE] | Term | An email promise changes nothing. |
| G.6 **Breach costs** | "reimburse and indemnify the LEA for any and all costs and expenses that the LEA incurs in investigating and remediating the Security Breach" [SOURCE] | **Not covered** | No insurance on record [RECORD]. No upper limit in these words. Page 10. |
| G.7 No changes with E | "Any alterations are only allowed in Exhibit “H”." [SOURCE] | Term | Use Exhibit H for every honest exception. |

**G.6 has been softened by agreement at least once.** In the signed agreement I read, Exhibit H makes that duty subject to limits on liability [SOURCE]. That shows a Texas district has accepted such a change. It does not show that yours will.

## Exhibits to fill in

**Exhibit A, services.** Not written. List every feature a district may switch on, including AI help for teachers, or IV.2 may not cover it.

**Exhibit B, data.** A first draft, from the data map and the code. **The owner must check it against real use before it is sent.**

| Agreement's category | Collected? | Notes |
| --- | --- | --- |
| Technology data (addresses, cookies) | **Yes, details to confirm** | The platform records device and connection notes [CODE]. What Google logs about internet addresses is [NOT VERIFIED]. |
| Use of the application | **Yes** | Work, attempts, time, activity [CODE] |
| Assessment | **Yes** | Quizzes, tests, practice exams, teacher observation notes [CODE] |
| Attendance | **Yes, if switched on** | Absence dates, for deadlines and support [CODE] |
| Communications | **Yes** | Questions to a teacher, logged family contacts, family messages [CODE] |
| Conduct | **Yes, if used** | The discipline tracker [CODE] |
| Birth date, birthplace, gender, ethnicity | **None found** | A search of the server and shared code found no such field [CODE]. A teacher could type one in a note. |
| Language | **Yes, in support plans** | Home or translation language [CODE] |
| Enrollment and schedule | **Yes** | Class, period, teacher; grade level to confirm [NOT VERIFIED] |
| Parent name and contact | **Partly** | Contact logs exist. Sending can use the district's own system [CODE]. |
| Special indicators | **Yes: IEP, 504 and language support details** | Support plans and evidence [CODE]. **This is sensitive. Do not leave it out.** |
| Student email and ID numbers | **Yes** | Google email, district ID, sign-in ID, PIN as a hash [CODE] |
| Student name | **Yes** | [CODE] |
| Student work | **Yes** | Answers, drafts, scratch work [CODE] |
| Grades | **Yes** | [CODE] |
| Transportation, health | **None found** | Tell teachers not to type health details in notes. |
| Physical characteristics such as fingerprints | **None** | [RECORD] |

**Exhibit C, definitions.** Nothing to fill in. **Exhibit D, deletion form.** Usually left blank until a request. **Exhibit F, framework.** One must be named. The draft in this repository suggests CIS Controls, first group [RECORD]. **Exhibit H, exceptions.** Not written. It should hold every "Partly" and "Not met" above that is still true on signing day.

## The reasoning

**1. Why not just sign, as others seem to?** *Rule:* under VII.1 a broken term lets the district end everything, and G.6 moves breach costs to us. *Application:* several terms are not met today. *Counter-argument:* a small company may never be audited, and many vendors probably sign without checking. *Weighing:* the promise is tested on the worst day, after a breach, when everyone reads it. Close the cheap gaps and write down the rest.

**2. Is a named framework too much for a small company?** The words are "based on" a standard, and they allow written exceptions. So a small company can choose one, record what it does and does not do, and attach that. *Counter-argument:* a district's reviewer may want an outside certificate. The words I read do not require one.

**3. Does paper really matter more than code here?** For a **first** district, yes: most "Not met" rows are missing documents. For a **second**, no: separation between districts is code, and it comes first.

## What I could not verify

- Which version the Texas alliance now offers, and which one any particular district will send.
- Every fact outside the repository: database location, provider terms, insurance, checks on people, and the live settings.
- That the live site runs the same code as `main`.

**Confidence:** high on the words of the agreements; medium-high on the code rows; low on anything marked not verified.
