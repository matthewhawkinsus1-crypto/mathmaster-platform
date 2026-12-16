# Checklist: signing the standard privacy agreement with a Texas district

**Status:** DRAFT for the owner and counsel. Written 2026-12-10. **Nothing here is legal advice.** It is a preparation list, with what the sources said on the day they were read. Counsel reviews before anything is signed (decision Q11).

## The conclusions first

- Texas districts use the **Texas version of the National Data Privacy Agreement (TX-NDPA)**, run by the **Texas Student Privacy Alliance**, an initiative of the Texas Education Technology Leaders (TETL). The district usually starts it; the vendor signs; it is filed in the Student Data Privacy Consortium's registry.
- **Signing "Exhibit E" lets every other Texas district adopt the same terms without negotiation.** That is the commercial point of the standard agreement, and also why it must be right the first time.
- **Three promises in it cannot honestly be made today:** export and deletion of a district's data (the tools are built and tested but never used live, and deleting sign-in accounts and stored files is built (`scripts/purge-district-accounts.mjs`, a dry run unless told otherwise with several typed confirmations) and never run), a yearly security assessment against a named framework (none chosen or done), and 72-hour breach notice backed by a plan (a draft only). Each is on a list below.
- **One clause deserves counsel's close attention:** the Texas supplement makes the provider reimburse the district's costs after a breach. That is the reason to have insurance before signing.

## Which version

| Fact | Source, read 2026-12-10 |
| --- | --- |
| Agreements signed by Texas districts in January and February 2026 use **TX-NDPA v1r6**, built on version 1 of the national agreement, with "Supplemental SDPC State Terms for Texas, Version 1.0" as Exhibit G. | Two signed agreements in the SDPC registry (sdpc.a4l.org) |
| The national agreement is now at **version 2.2** (version 2.0 was released 2024-04-24). | Access 4 Learning (a4l.org) release notes and the v2.2 web copy |
| **A Texas version 2.0 exists** ("Data Privacy Agreement (DPA) for Texas K-12 Institutions", "Version 2.0 Agreement Approved: September 2023", drafted by the Texas Student Privacy Alliance), alongside v1r6, which the 2026 agreements above still use. This checklist's clauses were read from v1r6 and national v2.2, **not from the Texas v2.0 text**: before signing, ask the district which version it uses and have counsel read that text. *For counsel; read 2026-12-10.* | A district's published copy of the v2.0 template (`sources/2026-12-10-privacy-law-and-agreements.md`); ask the district, or TxDPA@tetl.org |
| A vendor need not be a member of the consortium to sign, but at least one signing party must be. No vendor signing fee was found; **not confirmed**. | A4L help article; tetl.org |

**Step 0: ask the district which version it will send, and read that one.** The two differ (below).

## What the agreement asks, and where MathMaster stands

Clause numbers are the national version 2.2's unless marked "TX v1r6".

| It asks | Today | To do before signing |
| --- | --- | --- |
| **Exhibit A:** describe the products and services. | Not written. | One page: what MathMaster is, and each optional connector. |
| **Exhibit B:** a schedule of every kind of student data collected (version 2.1 onward marks each "required" or "optional"). | Categories are listed in `subprocessors-and-data-flows.md` and `privacy-at-a-glance-draft.md`. | Fill the agreement's own table from those, field by field. Check it against the collections in `tests/platform/tenancy/tenancyInventory.mjs`. |
| Use data only to provide the service; no targeted advertising; no profiling beyond the service; no sale (§4.7; Texas Education Code §32.152). | **Met.** No advertising or tracking code exists. | Keep the outbound-services test in place. |
| **Subprocessors** bound by written terms no less strict than the agreement, including no sale (§2.3; Texas Education Code §32.153(d)). | Google (Firebase) stores the data. AI providers receive lesson content. Terms accepted are **not on file**. | Owner: put Google's and each AI provider's current terms on file. Counsel: do they satisfy the clause; must AI providers be listed. |
| **Data location.** TX v1r6: stored in the United States "where required by applicable law". v2.2 §5.1: list any countries outside the United States. | Server code in a US region; **database region not recorded**. | Owner: confirm in the Firebase console. |
| **Security:** follow at least one named framework (Exhibit F: for example NIST Cybersecurity Framework, CIS Controls, ISO 27000) (§5.3). | **None chosen.** | Choose one (suggested: CIS Controls, first implementation group) and record the gaps; see `../security/soc2-readiness.md`. |
| **Security assessment** at least yearly and after a breach, with a report to the district on 10 days' notice (v2.2 §5.2). TX v1r6: the district may audit once a year on 10 business days' notice. | **None done.** | An outside assessment before the second district; at minimum a written self-assessment against the chosen framework. |
| **Breach notice** to the district within 72 hours of confirmation, and a written response plan (§5.4; TX v1r6 also 72 hours). | **Draft plan only.** No named contact. | Adopt `../security/policies/incident-response-DRAFT.md`; name the contact. |
| **Disposal** of data within 60 days of a written request, and (v2.2 §4.6) within 60 days of termination. TX v1r6: at termination, after reasonable prior notice. Texas Education Code §32.156: 60 days from a district's request unless the contract says otherwise. | One student can be deleted. **No whole-district deletion or export used live yet.** The export and purge tools are built and tested; deleting sign-in accounts and stored files is built (`scripts/purge-district-accounts.mjs`, a dry run unless told otherwise with several typed confirmations) and never run. Backup lifetime unknown. | Run the sign-in and file step once when it is first needed; the waiting period is settled at 30 days (`owner-decisions.md` question 9); state the backup lifetime. |
| **Parents' requests** to see or correct records: answer the district within 30 days (v2.2 §2.2). | The district can see and correct records itself in the platform. | A contact and a one-paragraph procedure. |
| **De-identified data:** no re-identification; limits on passing it on. | None is produced. | Say so. |
| **Employees and access:** staff bound to confidentiality; access only as needed. | One administrator account with full access, belonging to the first district. | Decisions Q1 and Q4; `../security/policies/staff-access-DRAFT.md`. |
| **Texas Exhibit G, item 1:** "Student Data" is widened to "LEA Data": all data the district provides or the provider collects. | Teachers' data is in scope too. | Read Exhibit B with that in mind (teacher emails, Classroom permissions, audit records). |
| **Exhibit G, item 2:** comply with Texas law, naming Texas Education Code chapter 32 and Texas Government Code chapter 560 (biometric identifiers). | No biometric data is collected: no camera, microphone or fingerprint use. | Say so. |
| **Exhibit G, item 3:** the provider is a FERPA "school official" under the district's direct control. | Matches how the platform is used. | *Counsel.* |
| **Exhibit G, item 6:** the provider **reimburses and indemnifies** the district for breach costs: notification, credit monitoring, legal fees, fines. | **No insurance on record.** | Owner: cyber liability insurance. *Counsel: the size of this exposure.* |
| **Exhibit E:** the general offer to every other Texas district. In version 2 it is part of the standard agreement; in v1r6 it is optional and expires three years from signature, and is only available if the agreement is unchanged (changes go in Exhibit H). | | Owner and counsel: sign Exhibit E only when the promises above are kept for every district, not just the first. **Recommendation: not until district separation is enforced** (decision Q2), because Exhibit E invites districts the platform cannot yet hold. |

## Other Texas and federal points for counsel (sources read 2026-12-10)

- **Texas Education Code §32.1021** (added 2023): the Texas Education Agency adopts standards for school software, including direct and informed parental consent for a student's use of a software application, with exceptions. The agency issued standards by letter on 2023-11-30. How districts apply this to instructional software is theirs to say; ask the district what it needs from the vendor.
- **Texas Education Code §32.155(b) to (g)** (effective 2023-09-01): provisions about the state's unique student identifier and a state data-sharing agreement for operators "approved by the agency". Whether this reaches MathMaster: *counsel*.
- **Texas Business & Commerce Code chapter 509** (the 2023 "SCOPE Act") says it does not apply to an operator regulated by Education Code chapter 32, subchapter D that primarily provides education services (§509.002(b)). *Counsel to confirm.*
- **Texas Business & Commerce Code §521.053:** notice to the data's owner immediately after discovering a breach; separate time limits for notice to individuals (60 days) and to the Attorney General (30 days, 250 or more residents).
- **TX-RAMP** (the state's cloud security programme): the sources found apply it to state agencies, universities and community colleges; school districts are not listed. Not confirmed from the official text.
- **COPPA Rule as amended** (16 CFR Part 312; general compliance date 2026-04-22): a written information security programme, written assurances from service providers, a written and published retention policy, where the rule applies. The Federal Trade Commission did not adopt a school-authorisation rule; its guidance says a school may consent for parents where the use is for the school's benefit and no other commercial purpose. *Counsel: how this applies when students under 13 use the platform.*
- **FERPA** rule changes were reported as planned by the Department of Education in 2026; no proposed rule was found in the Federal Register as of the date above.

## The order to do it in

1. Owner decides Q11, Q1 and Q4.
2. Gather the facts only the owner has: company name (MathMaster Learning LLC, known since 2026-12-16) and signer, contact address (`contact@mathmasterlearning.org`, known since 2026-12-16), database region, backups, provider terms, insurance.
3. Draft Exhibits A and B from the documents in this folder.
4. Choose the security framework; write the self-assessment.
5. Adopt the four policies.
6. Counsel reviews the district's version against this list.
7. Sign with the first district **without** Exhibit E, or with it only if counsel and the owner accept the exposure.
8. Sign Exhibit E once district separation, export and purge are built and tested.
