# SOC 2 readiness map

**Status:** a to-do list for the owner, written 2026-12-10. **This is not an audit and not an opinion on compliance.** Only a licensed CPA firm can issue a SOC 2 report.

## The conclusions first

- **Do not buy an audit yet.** The strategy document calls SOC 2 a year-3 purchase, and that is still right. What a district asks for first is the standard privacy agreement and a filled-in questionnaire; both are answered by the other documents in this folder.
- **What already exists is the hard part to retrofit:** tested access rules, a gate every change passes, releases traceable to a commit, audit logs of administrator actions, an inventory of every data collection and every outside service. Those are engineering, and they are in the repository.
- **What is missing is mostly organisational and cheap:** written policies in force, a named person responsible, a list of who has production access, backups written down, a risk review once a year, vendor terms on file. Roughly two to four weeks of the owner's part-time attention, and little money.
- **Three things cost money:** an outside penetration test, cyber insurance, and eventually the audit itself.
- **Start collecting evidence now**, informally: an auditor for a Type 2 report looks at what was actually done over a period of months, so a folder of dated screenshots and records started today shortens the audit later.

## What SOC 2 is, in three sentences

An independent auditor's report on whether a company's controls meet the AICPA's Trust Services Criteria. The **Security** criteria (the "common criteria", CC1 to CC9) are required; Availability, Confidentiality, Processing Integrity and Privacy are optional additions. A **Type 1** report says the controls were designed properly on one date; a **Type 2** says they also worked over a period, usually three to twelve months, and is what larger customers mean when they ask.

Source: AICPA, *2017 Trust Services Criteria (with Revised Points of Focus, 2022)*. The one-line descriptions below are plain-language paraphrases, not the standard's wording; the document itself is behind a free AICPA login and should be read before anything here is quoted to a customer. Checked 2026-12-10.

**Cost, as estimates only** (figures published by audit firms and compliance-software vendors in 2025 and 2026, who disagree with each other and have something to sell): a Type 1 audit about $5,000 to $20,000; a Type 2 about $7,000 to $60,000; compliance software about $10,000 to $20,000 a year; a small company's first year all-in commonly quoted from about $15,000 to $40,000 or more.

## The map

"Evidence that exists" points into this repository. "Cheapest next step" is the smallest thing that would let an auditor tick the line.

### CC1 Control environment

| Criterion | In plain words | Evidence that exists | Missing | Cheapest next step |
| --- | --- | --- | --- | --- |
| CC1.1 | Commitment to integrity and ethics | The repository's hard rules for anyone working in it (`AGENTS.md`: real student data, slow and correct) | A code of conduct anyone with access signs | Adopt the acceptable use draft; owner and any contractor sign it. |
| CC1.2 | Oversight independent of management | None. One owner. | Any outside oversight | Auditors accept an owner-run company; write one paragraph saying who oversees security and how often it is reviewed. |
| CC1.3 | Who is responsible for what | The decision log names who decided what (`docs/plans/2026-12-09-district-platform-decisions.md`) | A named security lead and privacy contact | Name them (it can be the owner) in a one-page roles document. |
| CC1.4 | Competent people | None on record | Background checks; security training | A yearly one-hour security and student-privacy training with a dated record. Texas districts often ask for background checks of staff who can see student data: **for counsel and the owner.** |
| CC1.5 | People held accountable | Audit log of administrator actions | A statement of consequences in the acceptable use policy | In the draft. |

### CC2 Communication and information

| Criterion | In plain words | Evidence that exists | Missing | Cheapest next step |
| --- | --- | --- | --- | --- |
| CC2.1 | Good information to run controls | Inventory of every collection and function (`tests/platform/tenancy/tenancyInventory.mjs`); inventory of outside services (`scripts/list-outbound-services.mjs`); platform health records | An inventory of accounts and devices | A one-page list: every person and every service account with production access. |
| CC2.2 | Staff know their duties | `AGENTS.md`, `docs/ci.md`, runbooks under `docs/handoffs/` | Policies in force | Adopt the drafts. |
| CC2.3 | Customers and outsiders are told what matters | Draft documents in `docs/commercial/` | A published privacy notice, a security contact address, a way to tell districts about incidents and changes, a status page | Publish the notice and an address; the rest follows the incident plan. |

### CC3 Risk assessment

| Criterion | In plain words | Evidence that exists | Missing | Cheapest next step |
| --- | --- | --- | --- | --- |
| CC3.1 | Clear objectives | Strategy and priorities documents | Security objectives stated as such | A half-page statement: what the platform promises districts about their data. |
| CC3.2 | Risks identified and analysed | The tenancy design's list of every place that assumes one district; "known gaps" in the security overview | A dated risk register, reviewed yearly | Turn the security overview's gap table into a register with an owner and a date per line. The amended federal children's privacy rule also asks for a yearly risk assessment where it applies (16 CFR 312.8(b); *for counsel*). |
| CC3.3 | Fraud considered | The server sets roles; grades and rewards are server-owned (`firestore.rules:878-888`) | A written note | One paragraph in the register (grade tampering, reward abuse, a student signing in as another). |
| CC3.4 | Changes that affect controls are assessed | Tests fail when a change adds a collection, a function or an outside service without declaring it (decision R8; `tests/platform/outboundServices.test.mjs`) | Nothing major | Keep. This is unusually strong for a company this size. |

### CC4 Monitoring

| Criterion | In plain words | Evidence that exists | Missing | Cheapest next step |
| --- | --- | --- | --- | --- |
| CC4.1 | Controls are checked to be working | CI on every change and on main; nightly test runs that open an issue when they fail (`.github/workflows/nightly-failure-issue.yml`); `scripts/check-live-site.mjs` | A periodic review of access and of the audit log | A calendar reminder every quarter: review who has access, skim the audit log, save a dated note. |
| CC4.2 | Problems are reported and fixed | Handoff documents record incidents and fixes | A tracked list of security findings | Use the repository's issues with a "security" label. |

### CC5 Control activities

| Criterion | In plain words | Evidence that exists | Missing | Cheapest next step |
| --- | --- | --- | --- | --- |
| CC5.1 | Controls chosen to reduce risk | Rules, server checks, tests | The link from each risk to its control | A column in the risk register. |
| CC5.2 | Technology controls | Same; deploy provenance | Nothing major | Keep. |
| CC5.3 | Controls put in place through policy | Engineering rules are written and enforced by tests | Organisational policies | Adopt the drafts. |

### CC6 Logical and physical access

| Criterion | In plain words | Evidence that exists | Missing | Cheapest next step |
| --- | --- | --- | --- | --- |
| CC6.1 | Access is protected by design; encryption | Claims set only by the server; rules tested in an emulator (`npm run test:rules`); HTTPS; Google's encryption at rest; PINs hashed with scrypt (`functions/lib/auth.js`) | **District separation not enforced.** No field-level encryption of teachers' Classroom tokens. No inventory of production access. | The data track (three layers designed; the record and sign-in labels built and switched off). Tokens: sealing built and switched off (go-ahead G8). Write the access list. |
| CC6.2 | People are registered and removed properly | Teachers are added and removed by the administrator, audited (`teacherDirectory`; `writeAdminAudit`) | A written joiner / leaver step for company staff and for Google Cloud and GitHub access | A five-line checklist. |
| CC6.3 | Least privilege | Teacher sees only own classes; sensitive collections are server-only (`firestore.rules:2545-2628`) | The administrator sees everything, permanently; any teacher reads all assignments and answer keys | Decisions Q1 and Q4; the rules tightening in the data track. |
| CC6.4 | Physical access | Google's data centres (Google's own SOC 2 report) | Nothing of the company's | Keep a copy of Google's current report (available to customers in Google's compliance reports manager). |
| CC6.5 | Data destroyed when equipment is retired | Google's | A sentence on staff laptops | In the acceptable use draft. |
| CC6.6 | Protected from outside threats | Every entry point checks the caller; sign-in lockout (`functions/lib/auth.js:34-35`) | Firebase App Check; multi-factor on privileged accounts | Hardware key on the administrator and on Google Cloud and GitHub owners (Q1). App Check is a queued engineering item to consider. |
| CC6.7 | Data protected in transit and when moved | HTTPS; no email sent by the platform; the list of outside services | A rule about exporting data to laptops | In the acceptable use draft. |
| CC6.8 | Malicious software prevented | Lockfiles pin dependencies; a lockfile install check (`scripts/check-lockfile-install.mjs`) | **Dependency vulnerability scanning; secret scanning** | Turn on GitHub's Dependabot alerts and secret scanning (free repository settings; no program change). |

### CC7 System operations

| Criterion | In plain words | Evidence that exists | Missing | Cheapest next step |
| --- | --- | --- | --- | --- |
| CC7.1 | New vulnerabilities and configuration changes are detected | Deployed functions report their commit; release stops on a mismatch (`AGENTS.md`) | Vulnerability scanning | As CC6.8. |
| CC7.2 | Unusual activity is noticed | Google Cloud Logging; platform health records; crash counts when turned on | **Alerts.** Nobody is paged. | Two or three Google Cloud alert policies (error rate, failed sign-ins spike) that email the owner. |
| CC7.3 | Events are judged to be incidents or not | Informal | A written severity scale | In the incident response draft. |
| CC7.4 | Incidents are handled by a plan | Informal practice shown in handoff documents | **A plan in force** | Adopt the draft; do one table-top run and save the notes. |
| CC7.5 | Recovery from incidents | Release rollback steps in every release report (`scripts/release-firebase.mjs`) | **Backups stated and a restore rehearsed** | Switch on Firestore scheduled backups; restore once into a scratch project; save a dated note. |

### CC8 Change management

| Criterion | In plain words | Evidence that exists | Missing | Cheapest next step |
| --- | --- | --- | --- | --- |
| CC8.1 | Changes are authorised, tested, approved and tracked | Pull requests; one required check; full run on main; deploy only from a tested commit of main; overrides printed; release reports (`AGENTS.md`, `docs/ci.md`, `scripts/check-deploy-provenance.mjs`) | A second human approval is not required by policy; no separate staging environment; branch protection settings are not visible in the repository | Screenshot the branch protection settings and keep them as evidence. State in the policy that the automated gate plus the owner's approval is the control. An auditor may ask for more as the team grows. |

### CC9 Risk mitigation

| Criterion | In plain words | Evidence that exists | Missing | Cheapest next step |
| --- | --- | --- | --- | --- |
| CC9.1 | Prepared for business disruption | The platform can be redeployed from the repository; a separate copy per district is possible (decision Q2) | A continuity plan; insurance; what happens if the owner is unavailable | One page: who else can deploy and reach the consoles, and how. Cyber insurance quote. |
| CC9.2 | Vendors' risks are managed | The complete list of outside services and what each receives (`docs/commercial/subprocessors-and-data-flows.md`) | The vendors' terms and reports on file; a yearly look | A folder with Google's and each AI provider's current terms, dated. The amended children's privacy rule asks for written assurances from providers that receive children's data (16 CFR 312.8(c); *for counsel*). |

### Optional categories, briefly

| Category | Worth adding to a first audit? | Where things stand |
| --- | --- | --- |
| Availability (A1) | Later. | No uptime target, no public status page, backups unstated, no recovery test. |
| Confidentiality (C1) | Yes, with Security: it is what districts care about. | Data inventory exists; one student can be deleted; whole-district export and deletion tools built and tested, never used live; retention policy is a draft. |
| Processing integrity (PI1) | No. | Though the platform's grading tests and audits would be strong evidence. |
| Privacy (P1 to P8) | Not at first. The privacy agreement covers this ground for districts. | No published notice; no parent access route except through the district. |

## An order of work

**This month, almost free**
1. Name the security lead and the privacy contact. The contact address exists since 2026-12-16: `contact@mathmasterlearning.org`.
2. Write the access list: who can reach the Google Cloud and Firebase consoles, GitHub, and the administrator account. Confirm 2-step verification for each.
3. Switch on database backups; record region, schedule and lifetime.
4. Turn on GitHub dependency alerts and secret scanning (secret scanning and push protection: approved by the owner on 2026-12-10 (`owner-decisions.md` question 32) and not yet switched on: planned; the nightly dependency check is built).
5. Adopt the four draft policies after counsel's review.
6. Start an evidence folder (outside the repository): dated screenshots of settings, the access list, each quarterly review.

**Before a second district**
7. Company-owned administrator with a hardware key (Q1).
8. District separation enforced and tested (the data track).
9. Alerts to the owner; one restore rehearsal; one incident table-top.
10. An outside penetration test.
11. Cyber insurance.

**When a district makes it a condition, or in year 3**
12. A readiness assessment, then a Type 1, then a Type 2 over the following months.

## A note on what the standard privacy agreement asks instead

The national agreement (version 2.2, §5.3 and Exhibit F) asks the vendor to follow at least one named security framework, for example the NIST Cybersecurity Framework or the CIS Controls, and (§5.2) to have a security assessment at least once a year. It does not ask for SOC 2. Choosing the CIS Controls at their first level as the stated target is the cheapest honest answer, and nearly everything in the list above counts toward it. *For counsel: confirm against the Texas version actually offered by the district (agreements seen in 2026 use TX-NDPA v1r6, built on version 1).*
