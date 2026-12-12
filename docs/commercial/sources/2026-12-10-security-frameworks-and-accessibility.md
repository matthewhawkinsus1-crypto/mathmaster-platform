# Source notes: SOC 2, vendor questionnaires, accessibility rule

Collected 2026-12-10 by web research. **Notes of what sources say, not legal or audit conclusions.**

## SOC 2
- Governing text: AICPA, 2017 Trust Services Criteria with Revised Points of Focus (2022), https://www.aicpa-cima.com/resources/download/2017-trust-services-criteria-with-revised-points-of-focus-2022 (free login; **not retrieved**: the one-line criterion summaries in `docs/security/soc2-readiness.md` are paraphrases).
- Common criteria CC1 to CC9 (CC1.1 to 1.5, CC2.1 to 2.3, CC3.1 to 3.4, CC4.1 to 4.2, CC5.1 to 5.3, CC6.1 to 6.8, CC7.1 to 7.5, CC8.1, CC9.1 to 9.2); optional Availability, Confidentiality, Processing Integrity, Privacy.
- Type 1: design at a date. Type 2: operation over a period (commonly 3 to 12 months).
- Costs (vendor and audit-firm marketing figures, 2025 to 2026; they disagree): Type 1 about $5,000 to $20,000; Type 2 about $7,000 to $60,000; software about $10,000 to $20,000 a year. E.g. https://drata.com/blog/soc-2-audit-cost , https://linfordco.com/blog/soc-audit-cost

## HECVAT (EDUCAUSE)
- Current version 4.1.6 per https://www.educause.edu/hecvat (page not fetchable; from search snippets and a workbook copy stamped 4.1.6, © 2025 EDUCAUSE). HECVAT 4 launched early 2025 (https://campustechnology.com/articles/2025/02/11/educause-hecvat-vendor-assessment-tool-gets-an-upgrade.aspx).
- **HECVAT Lite no longer exists separately**; full, lite and on-premises are one file since version 4. Lite's last release was 3.06 (2024-06-18).
- HECVAT 4 sections: start (GNRL, COMP, REQU); organisation (DOCU, THRD, CHNG, PPPR); product (AAAI, DATA); infrastructure (APPL, DCTR, FIDP, HFIH, VULN); IT accessibility (ITAC-01 to 18); case-specific (CONS, HIPA, PCID, OPEM); AI (AIQU, AIGN, AIPL, AISC, AIML, AILM); privacy (PRGN, PCOM, PDOC, PTHP, PCHG, PDAT, PRPO, INTL, DRPV, DPAI).
- The question text is EDUCAUSE's; download the workbook from EDUCAUSE rather than copying it here.

## K-12CVAT (CoSN)
- "K-12 Community Vendor Assessment Tool Lite V4.1", https://www.cosn.org/tools-and-resources/resource/k-12cvat/ ; workbook https://www.cosn.org/wp-content/uploads/2022/11/CoSN-K-12CVAT-Lite-V4.1-2.xlsx (changelog v4.1, 2024-03-01); directions https://www.cosn.org/wp-content/uploads/2024/03/Using-the-K-12CVAT.pdf . Released with SETDA, April 2024. No newer version found.
- About 75 questions, based on HECVAT Lite, old HL-prefixed ids: DOCU-01 to 06, COMP-01 to 09, HLAP, HLAA, HLBC, HLCH, HLDA, HLDB, HLDC, HLDR, HLFI, HLPH, HLPP, HLSY, HLVU. No accessibility, AI or privacy sections. DOCU-06 asks whether the vendor would sign the Student Data Privacy Consortium agreement for the district's state.
- Also seen: 1EdTech TrustEd Apps rubrics (https://1edtech.org/trustedapps/rubric); details and fees not verified.

## Texas programmes
- TX-RAMP (Gov't Code §2054.0593; 1 TAC §202.5): sources apply it to state agencies, universities and community colleges; school districts are not listed. Official text not loadable; treat as "not listed", not "exempt". Cybersecurity functions moved to the Texas Cyber Command (HB 150, 2025).
- 1 TAC chs. 206 and 213 (accessibility): described as applying to state agencies and higher education; applicability sections not read.

## ADA Title II web and mobile rule
- Final rule 89 FR 31320 (2024-04-24), 28 CFR Part 35 subpart H; standard WCAG 2.1 A and AA. https://www.ada.gov/title-ii-web-rule/
- **Interim final rule 91 FR 20902 (2026-04-20), https://www.federalregister.gov/documents/2026/04/20/2026-07663/ : compliance dates moved to 2027-04-26 (population 50,000 or more) and 2028-04-26 (under 50,000 and special district governments).** Verified against the Federal Register text and 28 CFR 35.200 at Cornell LII.
- Population for an independent school district is the Census SAIPE estimate for its area, not enrolment (28 CFR 35.104).
- §35.200(a) covers content provided "directly or through contractual, licensing, or other arrangements": a vendor's product is in scope through the district.
- Exceptions §35.201: archived content; pre-existing documents; third-party content not posted under an arrangement with the entity; individualised password-protected documents; pre-existing social media.
- Open: NFB v. DOJ (D. Md. 1:26-cv-02007, filed 2026-05-21) challenges the extension; no ruling found. No DOJ action after June 2026 found; **re-check before relying on the dates.**
- Re-checked 2026-12-10 (successor session): still nothing found after the interim final rule. A third-party status page (https://www.wcag21aa.org/rule-overview/current-status/, "Last reviewed: 2026-09-08") reports no further DOJ action; the Federal Register page could not be loaded by the fetcher this time. The dates above stand as the latest found; still **re-check before relying on them.**
- VPAT: the ITI template (2.5Rev); a completed one is an Accessibility Conformance Report. HECVAT ITAC-06 asks for one updated within 12 months.
