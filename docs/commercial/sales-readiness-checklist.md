# Sales readiness checklist

**Status:** DRAFT for the owner. Written 2026-12-10; brought into step with `owner-decisions.md` the same day.
**What it is:** the questions a district's purchasing office, privacy officer, IT director and curriculum lead will ask (strategy document, area 12, and the questionnaires in this folder), each with today's honest answer, the document that backs it, and what is still missing.

## The conclusions first

- **Ready to say yes to today:** no ads, no selling, no trackers; a complete written list of where data goes; role-based access that is tested; tested and traceable releases; Google Classroom and one district gradebook; Texas standards content; a draft accessibility report.
- **The three things that stop a second district, in order:** (1) district separation is not enforced, (2) the administrator account belongs to the first district, (3) there is no signed privacy agreement, and two of its promises (export, deletion) have tools that are built but have never been used for real, with the sign-in and file step built and never run.
- **The cheap gaps that make a first impression:** no privacy notice, no security contact, no stated backups, no price. None is engineering.
- **Do not answer "yes" to anything marked No or Planned below.** A district that finds one overstated answer stops believing the rest.
- **The owner answered questions 1 to 31 of `owner-decisions.md` on 2026-12-10.** Every "OWNER" or decision number below refers to that page (shown here as "decision 1" to "decision 52", and the later engineering go-aheads as "G1" to "G8").

## Privacy

| They will ask | Today's honest answer | Backed by | Still missing |
| --- | --- | --- | --- |
| Will you sign our data privacy agreement (the Texas standard one)? | **Planned: yes** (accepted by the owner 2026-12-10, decision 21), subject to counsel's review. | Decision Q11; `texas-privacy-agreement-checklist.md` | Counsel (decisions 20 and 21); Exhibits A and B filled in; export and purge tools. |
| Do you sell student data or advertise to students? | **No.** There is no advertising or tracking code. | `subprocessors-and-data-flows.md`, conclusions 2; `generated/outbound-services.md` | A published privacy notice saying so. |
| Who are your subprocessors? Where is our data? | Google (Firebase), United States, for storage. Nothing else stores student records. | `subprocessors-and-data-flows.md` | The database region confirmed by the owner (decision 18); Google's terms on file (decision 23). |
| What data do you collect? | Listed, by category. | `subprocessors-and-data-flows.md`, section 1; `privacy-at-a-glance-draft.md` | A field-by-field schedule in the agreement's Exhibit B format. |
| Do you use AI? Does student data go to it? | **Yes, for teachers writing assignments. The program sends lesson content, not student records.** A teacher's free text is not screened. **A district can turn AI off** (a switch, off for a new district). | `subprocessors-and-data-flows.md`, section 3 | The providers' terms confirmed (decision 25); both providers named in the agreement (decision 22). |
| Can we get our data out? Is it deleted when we leave? | **One student can be deleted today. Whole-district export and deletion tools are built and tested, and have never been used on the live system. Deleting sign-in accounts and stored files: built (`scripts/purge-district-accounts.mjs`, a dry run unless told otherwise with several typed confirmations) and never run.** | `../security/policies/data-retention-and-deletion-DRAFT.md`; decision Q11 | The sign-in and file step used for real (decision 10); a first real run; backups with a stated lifetime (decision 17); how an export is delivered and who may run a deletion (decisions 4 and 5). |
| Who at your company can see our students? | **Today: one administrator account, which can see everything.** Planned (accepted by the owner 2026-12-10): no standing access, one district at a time, logged where you can see it. | `../security/policies/staff-access-DRAFT.md`; decisions Q1 and Q4 | The company account (decision 13, with the owner); the build. |
| What happens if there is a breach? | **A draft plan:** notice to the district within 72 hours of confirmation. | `../security/policies/incident-response-DRAFT.md` | Adoption; a named contact (decision 16); insurance (decision 24). |
| Parental consent, students under 13? | Handled through the district, as its agreement provides. | `privacy-at-a-glance-draft.md`, counsel's note | **Counsel.** |

## Security

| They will ask | Today's honest answer | Backed by | Still missing |
| --- | --- | --- | --- |
| How is our data kept apart from other districts'? | **It is not yet; there is one district.** Three layers are designed (a district label on records and sign-ins, a server guard, a database-rules check behind a switch); the record and sign-in labels are built and switched off; the rest is designed. No second district shares the database until it is enforced and tested. A separate copy of the platform is the bridge for a district that must start sooner. | Tenancy design; decision Q2; `../security/security-overview.md`, gap 1 | The data track, which waits on the owner's go-aheads G1 to G7 (G1 and G2 are decisions 11 and 12); the start-date promise (decision 14). |
| Can you fill in our security questionnaire? | **Yes, honestly, with many No answers on company-level items.** | `security-questionnaire-answers-draft.md` | The owner's items; counsel. |
| SOC 2? | **No.** A readiness map exists; Google's own report covers the hosting layer. | `../security/soc2-readiness.md` | Year-3 purchase, or when a district makes it a condition. |
| A penetration test? | **No.** | | Buy one before the second district. |
| Cyber insurance? | **None yet.** A quote is to be got before a second district (decision 24, accepted 2026-12-10). | | A policy. *For counsel: the Texas agreement's Exhibit G makes the provider pay the district's breach costs.* |
| How do people sign in? MFA? | Google sign-in (with whatever the district's Google enforces), or student ID and PIN with lockout. No MFA of the platform's own. | `../security/security-overview.md`, section 2 | Hardware key on a company-owned administrator account (decision 13). |
| Encryption? | In transit: yes. At rest: Google's default. PINs hashed. Teachers' Classroom permissions: sealing in the application is built and switched off. | same, section 1 | The sealing, and its key (G8). |
| Backups and disaster recovery? | **Not stated. No rehearsed restore.** | same, section 8 | Switch on, record, rehearse once (decision 17). |
| How are changes controlled? | Every change passes an automated gate; only a tested commit is released; each release is traceable. | `AGENTS.md`; `docs/ci.md` | |

## Integrations

| They will ask | Today's honest answer | Backed by | Still missing |
| --- | --- | --- | --- |
| Rostering and single sign-on through ClassLink or Clever? | **No.** Rosters by hand or with a class code; Google sign-in. A reader for the standard roster file (OneRoster CSV) is built and reports what would change; it writes nothing yet (decision 30). ClassLink and Clever connectors are planned (year 2 to 3). | Strategy, areas 2 and 4; `docs/plans/2026-12-10-rostering-and-gradebook-connectors.md` | The connectors; partner conversations with ClassLink, Clever and Edlink (decision 26). |
| Does it work with our LMS? | **Google Classroom: yes.** Canvas, Schoology and others (LTI): planned. | `docs/google-classroom-sync.md`; strategy, area 3 | LTI 1.3. |
| Does it work with our gradebook? | **One gradebook (TEAMS), through a browser extension in the teacher's own signed-in tab.** It is built for one district's setup. Another gradebook is new work, priced as a connector. **For a district with no gradebook system, a grade file export is built** (connector `csv-export`), turned on through the district's profile. | `extensions/mathmaster/README.md`; decision Q9; `functions/shared/gradeExportFile.mjs` | The Grade Export screen taking its words from the connector; whether a new district gets it without asking, and whether a file may carry names (decisions 8 and 2). |
| Does it need anything installed? | The site: no. Gradebook sync and family texting: a Chrome extension on the teacher's computer, **installed by hand today**, not from the Chrome Web Store. A district's IT will ask how it is distributed and what it can reach. | `extensions/mathmaster/manifest.json` | A managed, per-district build and a store listing or a force-install policy. |
| Lockdown browser? | The platform's own secure test session. No outside lockdown tool. | Strategy, area 5 | |

## Product, access and content

| They will ask | Today's honest answer | Backed by | Still missing |
| --- | --- | --- | --- |
| Alignment to TEKS and STAAR? | Content is tagged to Texas standards. | `teks-staar-alignment-summary.md` | A curriculum lead's review of the summary. |
| Accessibility statement (VPAT)? | **A draft exists** for the student product, unsigned and unpublished; it states that no screen reader has been used to test. | `docs/accessibility/VPAT_2.5_WCAG_MathMaster.md` | A human screen-reader review; a qualified sign-off; a contact; the teacher product (decisions 27, 7 and 16). *For counsel: federal accessibility dates for public schools are now 2027-04-26 (larger entities) and 2028-04-26 (smaller); districts will write the standard into contracts.* |
| Spanish for families and students? | **Partly.** Students can have authored or built-in translations of directions and read-aloud supports where they exist. Family messages are English only. | `src/platform/language/translationProviders.js`; `functions/shared/familyOutreachDistrict.mjs:69` | Family messages in Spanish. |
| Supports for students with IEPs, 504 plans, emergent bilinguals? | Yes: per-student supports and accommodations, recorded as evidence. | `docs/IEP_SUPPORT_EVIDENCE_DESIGN.md` | |
| Devices? | Any modern browser: Chromebooks, laptops, tablets, phones. | VPAT draft, product description | |

## Commercial

| They will ask | Today's honest answer | Backed by | Still missing |
| --- | --- | --- | --- |
| Price per student? A pilot? | **Not set.** No price until the cost of running a district is measured (decision 29, accepted 2026-12-10). | Strategy, area 11; decision Q9 (which features are included or paid) | Cost per district measured (method: `cost-per-district-measurement.md`); then a price. The included and paid split is accepted (decision 19). |
| Uptime, support hours, a status page? | **None stated.** Health is recorded internally; nothing is public. | `docs/architecture/platform-health-crash-reporting.md` | A support address (decision 16) and hours; a status page; an uptime target only once it has been measured. |
| References? | One district. | | |
| Who are you? How long in business? Are you registered as a Texas vendor? | **OWNER.** | | Company facts; W-9; any purchasing cooperative or vendor registration the district uses. *For counsel:* Texas government contracts carry required vendor certifications; purchasing will send them. |
| Do your staff have background checks? | **Not yet.** Accepted 2026-12-10: anyone who can enter a district's data will be background-checked (decision 24). | `../security/policies/staff-access-DRAFT.md` | *For counsel.* |
| Training for our teachers? | Teacher guides exist in the repository for some features; no training programme. | `docs/RECOVERY_V2_TEACHER_GUIDE.md` | An onboarding guide. |

## Before the first sales conversation (a short list)

1. ~~The owner answers `owner-decisions.md`~~ Done for every numbered question (1 to 41 on 2026-12-10, 42 to 52 on 2026-12-11). What remains is the page's "Still with you" list (14 hands-on items, among them turning on secret scanning, question 32) and the go-aheads, each asked when its work is ready.
2. ~~A contact address for privacy, security and accessibility (decision 16).~~ Done 2026-12-16: `contact@mathmasterlearning.org`.
3. Counsel reads this folder, including Q11 (decisions 20 and 21).
4. The database region, the backup setting and the AI providers' terms are written down (decisions 17, 18 and 25).
5. A one-page privacy notice is published.
6. A price, or a pilot offer (decision 29).
