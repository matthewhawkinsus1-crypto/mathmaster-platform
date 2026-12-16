# Security questionnaire: draft answers

**Status:** DRAFT. Not to be sent to a district until the owner has filled in the items marked **OWNER** and counsel has read it.
**Written:** 2026-12-10, from the code on branch `claude/district-platform-phase2`.

**Which questionnaire.** The questions follow CoSN's **K-12 Community Vendor Assessment Tool (K-12CVAT) Lite, version 4.1** (workbook changelog dated 2024-03-01; cosn.org/tools-and-resources/resource/k-12cvat), which is the K-12 adaptation of EDUCAUSE's HECVAT Lite. It is the form a Texas district is most likely to send. Part 2 adds the accessibility, AI and privacy questions from **HECVAT 4.1.6**, because districts increasingly ask them and the K-12 form has none. (HECVAT Lite no longer exists as a separate form: since HECVAT 4, early 2025, there is one questionnaire.) Question wording is the tools' own, shortened in places.

**How to read the answers.** Yes / Partially / No / Planned, as of today. "Planned" means decided and not built. A "No" is written as No. The evidence column points into this repository; a district is never sent the repository, so each answer also has to stand as a sentence.

**The pattern a reviewer will see.** The application's own controls (who can read what, tested changes, traceable releases, no trackers) answer well. The company's organisational controls (written policies in force, an incident team, insurance, an outside test, a SOC 2 report) mostly answer No, because the company is very small and these have not been set up. Most of the No answers are paperwork and purchases, not engineering.

---

## Part 1: K-12CVAT Lite 4.1

### General

| ID | Question | Answer |
| --- | --- | --- |
| GNRL-01 to 03 | Vendor, product, description | Vendor: MathMaster Learning LLC. Product: MathMaster, a web platform for secondary mathematics: lessons and practice, an adaptive practice path, secure tests, grading, live class games, and teacher tools. |
| GNRL-04 | Link to the product privacy notice | **No.** None is published. A plain-language draft is in `docs/commercial/privacy-at-a-glance-draft.md`. |
| GNRL-05 to 08 | Vendor contact | `contact@mathmasterlearning.org`, one address for privacy, security and accessibility (decision 16). **OWNER:** a contact name, title and phone number where a form asks for them. |
| GNRL-09 | Vendor data zone | United States. Server code runs in Google Cloud `us-central1`. **OWNER:** confirm the database's region in the Firebase console. |

### Documentation

| ID | Question | Answer | Evidence / note |
| --- | --- | --- | --- |
| DOCU-01 | Undergone an SSAE 18 (SOC) audit? | **No.** | Readiness list: `docs/security/soc2-readiness.md`. |
| DOCU-02 | Completed the Cloud Security Alliance self-assessment (CAIQ)? | **No.** | |
| DOCU-03 | CSA STAR certification? | **No.** | |
| DOCU-04 | Conform with an industry security framework? | **No** formal conformance. | Recommended: adopt the CIS Controls (Implementation Group 1) or the NIST Cybersecurity Framework as the stated target; the standard privacy agreement asks the vendor to name one. |
| DOCU-05 | Compliant with FISMA? | **No.** Not applicable to this product; not claimed. | |
| DOCU-06 | Would you sign the Student Data Privacy Consortium agreement for our state? | **Planned: yes, on the owner's decision.** | Decision Q11 recommends signing the Texas version with each district, after counsel's review. Two promises in it (export on request, deletion within 60 days of contract end) depend on tools that are queued and not built. |

### Company overview

| ID | Question | Answer | Evidence / note |
| --- | --- | --- | --- |
| COMP-01, 02 | Background, ownership, time in this product area | **OWNER.** | The repository shows the platform in classroom use since at least September 2026. |
| COMP-03 | Existing K-12 customers? | **Yes: one** Texas district. | |
| COMP-04 | A cybersecurity incident that disrupted availability for more than 8 hours? | **OWNER to confirm.** None is recorded in the repository. | |
| COMP-05 | A security event in the last 5 years affecting privacy, operations, data or customers? | **OWNER to confirm.** One thing a reviewer should be told: before real sign-in was added, an early version had no authentication (`docs/authentication.md`, "What changed, and why"). The owner should state whether real student data was in it at the time. | Operational incidents (for example student work not saving on 2026-09-14) are documented in `docs/handoffs/`; they were availability and correctness problems, not disclosures. |
| COMP-06 | A formal risk management and cybersecurity program? | **No.** | Drafts of the first policies: `docs/security/policies/`. |
| COMP-07 | Dedicated customer support and product management? | **No** dedicated staff. The owner supports the district directly. | |
| COMP-08 | Dedicated software and systems development teams? | **Partially.** Development is by the owner with AI coding assistants under an automated test gate; there is no separate team. | `AGENTS.md`, `docs/ci.md` |
| COMP-09 | Anything else that helps the assessment | See `docs/security/security-overview.md`: the platform runs entirely on Google Firebase with no servers of its own; access is enforced by tested database rules and server checks; every release is traceable to a tested commit. | |

### Application and service security

| ID | Question | Answer | Evidence / note |
| --- | --- | --- | --- |
| HLAP-01 | Supports permission levels (role-based access) for end users? | **Yes.** Student, teacher, administrator, set only by the server. | `docs/authentication.md`; `firestore.rules:9-48` |
| HLAP-02 | Additional controls for privileged users? | **Partially.** The administrator is checked by claim and by a server-side identity pin, and its actions are audited. There is no enforced multi-factor or hardware key yet. | `functions/functionsCommon.js:548-560`; decision Q1 |
| HLAP-03 | Can employees access protected data remotely? | **Yes.** The administrator account can reach all data from any signed-in browser; there is no office network. | Q4 plans time-limited, logged access. |
| HLAP-04 | Is an audit log of access maintained? | **Partially.** Administrator actions and several kinds of change are logged. Ordinary reads (a teacher opening a student's record) are not logged by the application. | `writeAdminAudit`, `functions/functionsCommon.js:650` |
| HLAP-05 | Willing to share system and data-flow diagrams? | **Yes.** | `docs/commercial/subprocessors-and-data-flows.md`; a drawn diagram is not made yet. |
| HLAP-06 | Tested for input validation, with appropriate error messages? | **Yes.** Rules validate the shape of what a browser may write; server functions validate their inputs; errors shown to users carry no internal detail. | `firestore.rules`; `tests/rules/` |
| HLAP-07 | Is district data segmented from other organisations' data, demonstrably? | **No (not yet needed, not yet built).** One district uses the platform. Separation by district is designed in three layers (a label on every record and sign-in, a server guard, a database-rules check behind a switch); the record and sign-in labels are built and switched off; the counting server guard is built and installed nowhere (`functions/lib/districtGuard.js`), and the wrapper that records whose request is running runs 187 functions (named in `tests/platform/districtRequestCoverage.test.mjs`) without refusing anyone (`functions/lib/districtRequest.js`); refusing and the rules check are designed. It is not enforced. What today's rules allow across districts is measured by an emulator test (`tests/rules/districtIsolationMatrix.test.mjs`). | `docs/plans/2026-12-07-district-tenancy-design.md`; decision Q2 |
| HLAP-08 | A quality multi-tenant environment with good reporting? | **Planned.** | as above |

### Authentication, authorization and accounting

| ID | Question | Answer | Evidence / note |
| --- | --- | --- | --- |
| HLAA-01 | Strong authentication including MFA, with more for privileged accounts? | **Partially.** Google sign-in carries the district's own Google Workspace protections, including its multi-factor policy. The platform does not require or verify MFA. Students without Google use an ID and PIN, with lockout after 8 wrong attempts. | `functions/lib/auth.js:34-35`, `:135-149` |
| HLAA-02 | Standards-based single sign-on (SAML, OAuth, ClassLink)? | **Partially.** Google sign-in (OAuth / OpenID Connect) today. ClassLink, Clever and SAML are planned. | strategy, area 4 |
| HLAA-03 | External authentication for servers and infrastructure? | **Yes.** There are no servers to log in to; infrastructure is administered through Google accounts in the Google Cloud console. **OWNER:** confirm who has console access and that 2-step verification is on for each. | |
| HLAA-04 | Can district staff see audit logs of their users' actions? | **No.** The log exists; a district-facing view is planned with district administration. | decision Q6 |

### Business continuity

| ID | Question | Answer |
| --- | --- | --- |
| HLBC-01 | A documented business continuity plan? | **No.** |
| HLBC-02 | A communication plan for affected clients? | **No.** The incident response draft contains one. |
| HLBC-03 | Reviewed annually? | **No.** |
| HLBC-04 | Regular failover or recovery tests? | **No.** Google provides the redundancy of the hosting layer; the company has not rehearsed a recovery. |

### Change management

| ID | Question | Answer | Evidence / note |
| --- | --- | --- | --- |
| HLCH-01 | A documented, followed change management process, including emergency changes? | **Yes.** Every change passes an automated gate before merge; only a tested commit on the main branch can be released; an emergency override exists and is always printed. | `AGENTS.md` ("Deploy"), `docs/ci.md`, `scripts/check-deploy-provenance.mjs` |
| HLCH-02 | Will the district be told of changes that affect security or availability? | **No process yet.** Planned with a status page and release notes. | |
| HLCH-03 | A policy for known vulnerabilities and zero-day risks until patched? | **No.** Dependencies are pinned by lockfiles, but nothing scans them for known vulnerabilities. | cheapest fix in `docs/security/soc2-readiness.md` |

### Data

| ID | Question | Answer | Evidence / note |
| --- | --- | --- | --- |
| HLDA-01 | Is our data logically separated from other customers'? | **Not yet applicable; planned.** One customer today. | see HLAP-07 |
| HLDA-02 | Encrypted in transport? | **Yes.** HTTPS everywhere, provided by Firebase Hosting and Google APIs. | |
| HLDA-03 | Encrypted in storage? | **Yes**, by Google's default encryption at rest. PINs are stored only as salted hashes. The platform does not add field-level encryption of its own. | `functions/lib/auth.js:135-149` |
| HLDA-04 | Do backups ever leave the United States? | **OWNER.** Whether backups exist, and where, is not recorded. | |
| HLDA-05 | A media handling process (end of life, sanitisation)? | **Not applicable to company hardware:** no data is kept on company media; Google handles disks. No written policy on staff laptops. | |
| HLDA-06 | Is institution data visible in system administration tools? | **Yes.** The administrator's screens and the Google Cloud console show student data. | Q4 |

### Database

| ID | Question | Answer |
| --- | --- | --- |
| HLDB-01 | Does the database encrypt specified data elements in storage? | **Partially.** The whole database is encrypted at rest by Google. Individual elements are not separately encrypted, except that PINs are hashed. Teachers' Google Classroom permissions are stored in a server-only collection, encrypted at rest by the provider, not sealed by the application. Application-level sealing is built and switched off (`SEAL_TEACHER_TOKENS = false`, `functions/lib/classroom.js:73`; AES-256-GCM with a key from the secret store, `functions/shared/tokenSealing.mjs`); the key does not exist yet; records already stored are re-sealed by `scripts/seal-teacher-tokens.mjs` (a dry run unless told otherwise), never run. |

### Datacenter

| ID | Question | Answer |
| --- | --- | --- |
| HLDC-01 | Will any institution data leave the United States? | **Not by the platform's own storage** (subject to the owner confirming the database region). AI providers receive lesson content, not student records; where they process it depends on the providers' terms (**OWNER**). |
| HLDC-02 | Does the company own the data centre? | **No.** Google Cloud. |
| HLDC-03 | Does the hosting provider have a SOC 2 Type 2 report? | **Yes**, Google Cloud publishes one. It covers Google's layer, not MathMaster's. |

### Disaster recovery

| ID | Question | Answer |
| --- | --- | --- |
| HLDR-01 | A disaster recovery plan? | **No.** |
| HLDR-02 | Recovery locations outside the United States? | **No** recovery location is defined. |
| HLDR-03 | Reviewed annually? | **No.** |

### Firewalls and monitoring

| ID | Question | Answer |
| --- | --- | --- |
| HLFI-01 | A web application firewall or stateful firewall? | **No** WAF of the company's own. There is no network to firewall: the only entry points are Google-hosted HTTPS endpoints, each of which checks the caller. |
| HLFI-02 | A firewall change policy? | **Not applicable** (no firewall). |
| HLFI-03 | Automated threat monitoring and notification? | **No.** Errors are logged in Google Cloud Logging; nobody is alerted automatically. |
| HLFI-04 | 24x7x365 monitoring and response? | **No.** |

### Physical security

| ID | Question | Answer |
| --- | --- | --- |
| HLPH-01 | Physical security controls and policies? | Google's, for the data centres. The company has no premises holding data. |
| HLPH-02 | May employees keep customer data on personal devices or remove it? | **No policy today.** A draft is in the acceptable use policy; in practice data is viewed in a browser and the repository forbids copying production data into it. |

### Policies, procedures and processes

| ID | Question | Answer |
| --- | --- | --- |
| HLPP-01 | Can you share the security organisation chart, mission and policies? | **No**; there is no security unit. Draft policies exist. |
| HLPP-02 | Are security principles designed into the product lifecycle? | **Yes.** New data and new functions must declare their owner; access rules are tested; new outside services fail the build until listed; releases are traceable. |
| HLPP-03 | A formal incident response plan with severity levels? | **No**, a draft only (`docs/security/policies/incident-response-DRAFT.md`). |
| HLPP-04 | A documented information security policy? | **No.** |

### Systems management

| ID | Question | Answer |
| --- | --- | --- |
| HLSY-01 | Network and administrative segmentation? | **Partially.** Administration is through Google Cloud's own access controls, separate from the application. There is one production project and no separate staging project. |
| HLSY-02 | Hardened standard configurations for servers and devices? | **Not applicable** to servers (none). **No** standard for staff devices. |
| HLSY-03 | Are company mobile devices encrypted? | **OWNER.** |

### Vulnerability scanning

| ID | Question | Answer |
| --- | --- | --- |
| HLVU-01 | A third-party security assessment in the last year? | **No.** |
| HLVU-02 | Applications scanned for vulnerabilities? | **No** security scanner. The automated suite tests access rules and behaviour, not vulnerabilities. |
| HLVU-03 | Systems scanned? | Google's, by Google. Nothing of the company's own. |
| (gap) | Dependency and secret scanning; App Check? | **No, all three today.** A nightly dependency check is built (`.github/workflows/dependency-advisories-nightly.yml`) and runs once it reaches the main branch; the server patches it called for are made in the lock files (no high or critical advisory left in either server codebase; the web app's remain until a major Firebase upgrade (six: 1 critical, 5 high, all in Firebase code a browser never receives, per `docs/security/web-app-firebase-upgrade-assessment.md`; Firebase 13 would clear them but needs Node 24 and about 11.5 KB more first load, so it is recommended with a planned move to Node 24, not on its own); not yet released) (owner's question 34); GitHub secret scanning and push protection are a repository setting, approved by the owner on 2026-12-10 (`owner-decisions.md` question 32) and not yet switched on: planned; Firebase App Check is planned with its own design. Cloud Functions run in the provider's default region, `us-central1` (not set in code). |

---

## Part 2: questions from HECVAT 4.1.6 that districts also ask

### Accessibility (ITAC)

| ID | Question | Answer | Evidence / note |
| --- | --- | --- | --- |
| ITAC-05, 06 | Link to an accessibility statement or VPAT; updated within 12 months? | **Partially.** A draft conformance report exists, dated 2026-10-25, for the student product. It is unsigned, not published, and says itself that no screen reader has been used to test the product. | `docs/accessibility/VPAT_2.5_WCAG_MathMaster.md` |
| ITAC-07 | Will you agree contractually to WCAG 2.1 AA? | **OWNER and counsel.** Not recommended until a human screen-reader review has been done. | |
| ITAC-08 | Does the solution substantially conform to WCAG 2.1 AA? | **Not established.** Automated checks pass on the screens tested; that is not conformance. | same file, "Evaluation methods" |
| ITAC-09 | A documented process for reporting and tracking accessibility issues? | **No** public route. | |
| ITAC-11 | A third-party expert audit? | **No.** | |
| ITAC-12 | A documented process for verifying conformance? | **Partially.** Automated accessibility checks run in CI and may not get worse. | `.github/workflows/accessibility-certification.yml`, `scripts/accessibility-baseline.json` |
| ITAC-17 | Can all functions be performed with the keyboard alone? | **Partially.** A keyboard sweep is documented with its open items. | `docs/accessibility/KEYBOARD_SWEEP.md` |
| ITAC-18 | Does it rely on a separate "accessibility mode" or overlay? | **No.** | |

*For counsel:* the Department of Justice's rule under Title II of the ADA requires public entities' web content and apps, including those provided through contracts, to meet WCAG 2.1 AA. An interim final rule published 2026-04-20 (91 FR 20902) moved the dates to **2027-04-26** for entities with a population of 50,000 or more and **2028-04-26** for smaller ones; for an independent school district the population is the Census estimate for the district's area, not its enrolment (28 CFR 35.104, 35.200). A lawsuit challenging the extension was filed in May 2026 and its outcome was not found. Districts will pass this obligation to vendors by contract. Checked 2026-12-10; check again before relying on the dates.

### Artificial intelligence (AI tab)

| ID | Question | Answer | Evidence / note |
| --- | --- | --- | --- |
| REQU-04 | Does the solution have AI features? | **Yes**, for teachers only: drafting and repairing assignment content. Students do not interact with an AI model. Grading is not done by an AI model. | `docs/commercial/subprocessors-and-data-flows.md`, section 3 |
| AI data security | Is institutional data sent to an AI provider? Used to train models? | The program sends lesson content and the teacher's typed instructions to OpenAI or Google Gemini today; **planned** (owner's direction, 2026-12-11): Claude, from Anthropic, replaces both, with the same content and no student record. Anthropic's pages say API content is not used for training by default (FOR COUNSEL; `subprocessors-and-data-flows.md` section 3). It sends no student record. Free text is not screened. Whether the providers may use the content depends on the terms of the accounts in use (**OWNER** to confirm and keep a dated copy). | same |
| AI policy | Can the institution turn AI features off? | **Yes.** AI assistance is a district switch, off for a new district; with it off the server sends nothing to either provider. | `aiAssist`, `functions/shared/districtFeatures.mjs:39`; refusal at `functions/authoringFunctions.js:257` and `functions/entry.js:208` |
| AI oversight | Is AI output reviewed by a person before it reaches students? | **Yes.** Generated content passes the platform's automated checks and the teacher reviews it before publishing. | `src/components/teacher/LessonPreflightModal.jsx` |

### Privacy

| Question | Answer | Evidence / note |
| --- | --- | --- |
| Do you sell or rent student data, or use it for advertising? | **No.** There is no advertising or tracking code in the product. | script output `docs/commercial/generated/outbound-services.md` |
| Is data shared with third parties? | Stored only with Google (Firebase). Passed, at a teacher's request, to systems the district already uses (Google Classroom, the district gradebook, the district messaging system, the district's own form). | data-flows document |
| A published privacy policy? | **No.** | |
| A data retention and deletion policy? | **Draft.** One student can be permanently deleted today. Whole-district export and deletion tools are built and tested but have never been used on the live system; deleting sign-in accounts and stored files is built (`scripts/purge-district-accounts.mjs`, a dry run unless told otherwise with several typed confirmations) and never run. | `functions/accountsFunctions.js:2656`; decision Q11 |
| Can parents see or correct their child's data? | Through the district, which can see and change it. No parent accounts exist. | |
| A named privacy officer? | **No. OWNER.** | |
| A breach notification process? | **Draft** (72 hours to the district). | incident response draft |

---

## What turns the most No answers into Yes, cheapest first

1. Name a security and privacy contact and an address. (An hour.)
2. Adopt the four draft policies after counsel's review. (Days.)
3. Switch on database backups and record their lifetime; write down the database region. (An hour.)
4. Turn on GitHub's free dependency and secret scanning. (An hour; a repository setting, no program change.)
5. Company-owned administrator account with a hardware key (decision Q1), and 2-step verification confirmed for every Google Cloud console user.
6. Publish a privacy notice and the accessibility statement after a human screen-reader review.
7. Cyber liability insurance (**OWNER**; districts and the Texas agreement's indemnity clause make this practical rather than optional. *For counsel.*)
8. An outside penetration test before the second district.
9. SOC 2, later (see the readiness map).
