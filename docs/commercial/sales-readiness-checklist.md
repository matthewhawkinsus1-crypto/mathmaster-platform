# Sales readiness checklist

**Status:** DRAFT for the owner. Written 2026-12-10.
**What it is:** the questions a district's purchasing office, privacy officer, IT director and curriculum lead will ask (strategy document, area 12, and the questionnaires in this folder), each with today's honest answer, the document that backs it, and what is still missing.

## The conclusions first

- **Ready to say yes to today:** no ads, no selling, no trackers; a complete written list of where data goes; role-based access that is tested; tested and traceable releases; Google Classroom and one district gradebook; Texas standards content; a draft accessibility report.
- **The three things that stop a second district, in order:** (1) district separation is not enforced, (2) the administrator account belongs to the first district, (3) there is no signed privacy agreement, and two of its promises (export, deletion) have no tools yet.
- **The cheap gaps that make a first impression:** no privacy notice, no security contact, no stated backups, no price. None is engineering.
- **Do not answer "yes" to anything marked No or Planned below.** A district that finds one overstated answer stops believing the rest.

## Privacy

| They will ask | Today's honest answer | Backed by | Still missing |
| --- | --- | --- | --- |
| Will you sign our data privacy agreement (the Texas standard one)? | **Planned: yes**, subject to the owner's decision and counsel's review. | Decision Q11; `texas-privacy-agreement-checklist.md` | The owner's decision; counsel; Exhibits A and B filled in; export and purge tools. |
| Do you sell student data or advertise to students? | **No.** There is no advertising or tracking code. | `subprocessors-and-data-flows.md`, conclusions 2; `generated/outbound-services.md` | A published privacy notice saying so. |
| Who are your subprocessors? Where is our data? | Google (Firebase), United States, for storage. Nothing else stores student records. | `subprocessors-and-data-flows.md` | The database region confirmed by the owner; Google's terms on file. |
| What data do you collect? | Listed, by category. | `subprocessors-and-data-flows.md`, section 1; `privacy-at-a-glance-draft.md` | A field-by-field schedule in the agreement's Exhibit B format. |
| Do you use AI? Does student data go to it? | **Yes, for teachers writing assignments. The program sends lesson content, not student records.** A teacher's free text is not screened. A district cannot turn it off yet. | `subprocessors-and-data-flows.md`, section 3 | The AI switch (planned); the providers' terms confirmed. |
| Can we get our data out? Is it deleted when we leave? | **One student can be deleted today. Whole-district export and deletion: planned, not built.** | `../security/policies/data-retention-and-deletion-DRAFT.md`; decision Q11 | Both tools (priorities, items 25 and 26); backups with a stated lifetime. |
| Who at your company can see our students? | **Today: one administrator account, which can see everything.** Planned: no standing access, one district at a time, logged where you can see it. | `../security/policies/staff-access-DRAFT.md`; decisions Q1 and Q4 | The owner's decisions; the build. |
| What happens if there is a breach? | **A draft plan:** notice to the district within 72 hours of confirmation. | `../security/policies/incident-response-DRAFT.md` | Adoption; a named contact; insurance. |
| Parental consent, students under 13? | Handled through the district, as its agreement provides. | `privacy-at-a-glance-draft.md`, counsel's note | **Counsel.** |

## Security

| They will ask | Today's honest answer | Backed by | Still missing |
| --- | --- | --- | --- |
| How is our data kept apart from other districts'? | **It is not yet; there is one district.** The design is written and partly built; no second district shares the database until it is enforced and tested. A separate copy of the platform is the bridge for a district that must start sooner. | Tenancy design; decision Q2; `../security/security-overview.md`, gap 1 | The data track. |
| Can you fill in our security questionnaire? | **Yes, honestly, with many No answers on company-level items.** | `security-questionnaire-answers-draft.md` | The owner's items; counsel. |
| SOC 2? | **No.** A readiness map exists; Google's own report covers the hosting layer. | `../security/soc2-readiness.md` | Year-3 purchase, or when a district makes it a condition. |
| A penetration test? | **No.** | | Buy one before the second district. |
| Cyber insurance? | **OWNER.** None on record. | | A policy. *For counsel: the Texas agreement's Exhibit G makes the provider pay the district's breach costs.* |
| How do people sign in? MFA? | Google sign-in (with whatever the district's Google enforces), or student ID and PIN with lockout. No MFA of the platform's own. | `../security/security-overview.md`, section 2 | Hardware key on the administrator (Q1). |
| Encryption? | In transit: yes. At rest: Google's default. PINs hashed. | same, section 1 | |
| Backups and disaster recovery? | **Not stated. No rehearsed restore.** | same, section 8 | Switch on, record, rehearse once. |
| How are changes controlled? | Every change passes an automated gate; only a tested commit is released; each release is traceable. | `AGENTS.md`; `docs/ci.md` | |

## Integrations

| They will ask | Today's honest answer | Backed by | Still missing |
| --- | --- | --- | --- |
| Rostering and single sign-on through ClassLink or Clever? | **No.** Rosters by hand or with a class code; Google sign-in. Connectors are planned (year 2 to 3). | Strategy, areas 2 and 4 | The connectors. |
| Does it work with our LMS? | **Google Classroom: yes.** Canvas, Schoology and others (LTI): planned. | `docs/google-classroom-sync.md`; strategy, area 3 | LTI 1.3. |
| Does it work with our gradebook? | **One gradebook (TEAMS), through a browser extension in the teacher's own signed-in tab.** It is built for one district's setup. Another gradebook is new work, priced as a connector. | `extensions/mathmaster/README.md`; decision Q9 | A file export for other gradebooks (planned next). |
| Does it need anything installed? | The site: no. Gradebook sync and family texting: a Chrome extension on the teacher's computer, **installed by hand today**, not from the Chrome Web Store. A district's IT will ask how it is distributed and what it can reach. | `extensions/mathmaster/manifest.json` | A managed, per-district build and a store listing or a force-install policy. |
| Lockdown browser? | The platform's own secure test session. No outside lockdown tool. | Strategy, area 5 | |

## Product, access and content

| They will ask | Today's honest answer | Backed by | Still missing |
| --- | --- | --- | --- |
| Alignment to TEKS and STAAR? | Content is tagged to Texas standards. | `teks-staar-alignment-summary.md` | A curriculum lead's review of the summary. |
| Accessibility statement (VPAT)? | **A draft exists** for the student product, unsigned and unpublished; it states that no screen reader has been used to test. | `docs/accessibility/VPAT_2.5_WCAG_MathMaster.md` | A human screen-reader review; a qualified sign-off; a contact; the teacher product. *For counsel: federal accessibility dates for public schools are now 2027-04-26 (larger entities) and 2028-04-26 (smaller); districts will write the standard into contracts.* |
| Spanish for families and students? | **Partly.** Students can have authored or built-in translations of directions and read-aloud supports where they exist. Family messages are English only. | `src/platform/language/translationProviders.js`; `functions/shared/familyOutreachDistrict.mjs:59` | Family messages in Spanish. |
| Supports for students with IEPs, 504 plans, emergent bilinguals? | Yes: per-student supports and accommodations, recorded as evidence. | `docs/IEP_SUPPORT_EVIDENCE_DESIGN.md` | |
| Devices? | Any modern browser: Chromebooks, laptops, tablets, phones. | VPAT draft, product description | |

## Commercial

| They will ask | Today's honest answer | Backed by | Still missing |
| --- | --- | --- | --- |
| Price per student? A pilot? | **OWNER.** Not set. | Strategy, area 11; decision Q9 (which features are included or paid) | Cost per district; the owner's decision. |
| Uptime, support hours, a status page? | **None stated.** Health is recorded internally; nothing is public. | `docs/architecture/platform-health-crash-reporting.md` | A support address and hours; a status page; an uptime target only once it has been measured. |
| References? | One district. | | |
| Who are you? How long in business? Are you registered as a Texas vendor? | **OWNER.** | | Company facts; W-9; any purchasing cooperative or vendor registration the district uses. *For counsel:* Texas government contracts carry required vendor certifications; purchasing will send them. |
| Do your staff have background checks? | **OWNER.** | `../security/policies/staff-access-DRAFT.md` | *For counsel.* |
| Training for our teachers? | Teacher guides exist in the repository for some features; no training programme. | `docs/RECOVERY_V2_TEACHER_GUIDE.md` | An onboarding guide. |

## Before the first sales conversation (a short list)

1. Owner answers Q1, Q2, Q4, Q11 and Q9 in the decision log.
2. A contact address for privacy, security and accessibility.
3. Counsel reads this folder.
4. The database region, the backup setting and the AI providers' terms are written down.
5. A one-page privacy notice is published.
6. A price, or a pilot offer.
