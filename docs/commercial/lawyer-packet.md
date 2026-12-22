# Questions for our lawyer

**From:** the owner of MathMaster Learning LLC. **Prepared:** 22 December 2026. **Status:** a list of questions and facts. **It gives no legal advice and reaches no legal conclusion.**

**The product, in a paragraph.** MathMaster is a website where Texas students do math homework, practice and tests, and teachers see the results. A **district** is a school district that uses it. The **operator** is the owner, who runs the servers and the data tools. The **root administrator** is the one account with full access; today it belongs to the current district. A feature behind a **switch** that is off is not visible to anyone. **Main** is the current copy of the program code; the last release the owner reported (21 December 2026) is slightly older.

**How to read "Today".** File and line numbers for program code are on main at `3df8f1daf`. Document references are on the working branch `claude/district-platform-phase2` at `dd04ed431`. Nothing was checked on the live system. The family page, agreement wording and questionnaire quoted here are **drafts, not published or sent**, as far as the repository shows. "Qn" is a numbered question to the owner; the answers are in `owner-decisions.md`.

## At a glance

Dates: district separation goes live **Thursday 14 January 2027** at the earliest, the demo district (made-up people, for training) **Friday 15 January**, and nothing is built before **Friday 8 January**. I found no recorded decision that makes any answer below a condition of 14 or 15 January.

| # | Question, short | Urgency | What it blocks |
| --- | --- | --- | --- |
| 1 | Is the handwriting we already keep "biometric"? | **Ask now** (live today) | The "no biometric data" answer to districts; handwriting solver |
| 2 | Are our drafts fit to give to families and districts? | **Before any goes out** | Every district document |
| 3 | The Texas data agreement: version, export, deletion, offer to other districts | Before a second district signs | Signing |
| 4 | Must the agreement name student goals and reflections? | Before goals are turned on | Turning goals on |
| 5 | May a district's data export contain goals administrators may not see? | Before goals are turned on, or a district gets an export | Export wording |
| 6 | Is our T-TESS wording acceptable? | Before goals are turned on, or sales material | Printed line; marketing |
| 7 | Handwriting samples kept on a student's device | Before that feature is built | "Teach me your handwriting" |
| 8 | Consent to collect handwriting samples, especially under 18 | Before samples are collected (could be 11 January) | Testing the handwriting reader |
| 9 | AI companies and Google's terms in the agreement | Before a second district signs | Agreement's list of services |
| 10 | Breach costs, insurance, staff checks, vendor forms | Before a second district signs | Signing; two questionnaire answers |
| 11 | Children's consent and other Texas laws | Before any district document | Family page; agreement |
| 12 | Emptying a district: dates on certificates, legal holds | Before the first real district record is made | Deletion promises |
| 13 | Real names on the classroom game screen | Before the family page is published | Family page wording |
| 14 | Should we promise an accessibility standard by contract? | Before a district asks | Questionnaire answer |
| 15 | Using data across districts to improve the product | No date; before any such use | That use |
| 16 | Public claims, other companies' test names, our web address name | Before a public sales site | The site |

---

## 1. Handwriting we already keep

**Question.** Is a saved picture or line drawing of a student's handwriting a "biometric identifier" or other specially protected data, under Texas law or the federal children's privacy rule?

**Why it came up.** The handwriting solver design (22 December 2026) found that the platform already stores handwriting, while our checklist says no biometric data is collected.

**Today.**
- The **Scratchpad** is a drawing pad over a question. When a student presses Save, a flat picture of each page is stored with the student's record, up to four pages per question (`src/ScratchpadOverlay.jsx:21`, `:57-75`; `src/app/student/scratchpadControls.js:149-153`; `src/platform/student/scratchpadPages.js:33`).
- The **graphing tool** also keeps freehand lines drawn on a graph, as point positions with no timing or pressure, saved with the student's work (`functions/shared/toolMath/graphWorkspace/graphWorkspaceModel.mjs:64-65`, `:349-353`, `:366`; `src/InteractiveGraphWorkspace.jsx:298-309`).
- The pictures have **no expiry date**: "Kept until the district's data is deleted at the end of its contract" (`docs/commercial/data-map.md:92`). Deleting one student deletes that student's pictures (`functions/accountsFunctions.js:99`).
- Nothing in the program reads the handwriting. I found no use of camera, microphone or fingerprint in the app, server or browser add-ons.

**Written about it.** "No biometric data is collected: no camera, microphone or fingerprint use." (`texas-privacy-agreement-checklist.md:42`). "The math work your child does: answers, steps, scratch work, ..." (`privacy-at-a-glance-draft.md:17`; the word "handwriting" is not used).

**Waiting on the answer.** Whether the checklist line and family page stand; whether the pictures need an end date or a consent. The design recommends asking now (its question H10, not yet answered). The design notes that Texas lists "a retina or iris scan, fingerprint, voiceprint, or record of hand or face geometry" and does not name handwriting; it read search summaries, not the law itself. The planned handwriting solver would read **what** was written, never **who** wrote it.

**Urgency.** Ask now. It concerns data held today, with or without the new feature.

## 2. Review of all our privacy, security and accessibility drafts

**Question.** Please read these drafts before any goes to a district or family: is anything wrong, missing or promised too strongly?

**Why.** Q20 (accepted 10 December 2026): one review of the whole folder before the first sales conversation. It covers `docs/commercial/`, `docs/security/` (including four draft policies) and the accessibility reports.

**Today.** All are drafts. Points I noticed while checking:
- The family page says of a teacher's live view of a student's screen that "those images are deleted automatically" (`privacy-at-a-glance-draft.md:22`). In the code the view is not a picture: it is the question and the student's work as data (`src/platform/liveSpotlight.js`), removed after it expires (`functions/platformFunctions.js:269`).
- It says the district can ask to delete a student's records (`:52`). A one-student deletion exists (`functions/accountsFunctions.js`); I did not check that it now removes every kind of record.
- How long audit logs and departed students' records are kept is left to "OWNER and counsel" (`docs/security/policies/data-retention-and-deletion-DRAFT.md:31-32`).

**Written about it.** "DRAFT. Not published. For the owner and counsel to review before any family or teacher sees it." (`privacy-at-a-glance-draft.md:3`).

**Waiting on it.** Sending any document to a district. **Urgency.** Before the first sales conversation.

## 3. The student data agreement with a district

**Question.** Which Texas version of the standard Student Data Privacy Agreement should we sign, can we keep its promises about export and deletion, and should we sign its "general offer" (Exhibit E) that lets any other Texas district take the same terms?

**Why.** Q21 and Q9 (accepted 10 December 2026): use the Texas standard agreement, export on request, delete on day 30 after the contract ends with backups gone by day 60, all subject to the lawyer.

**Today.**
- Two Texas versions are in use (v1r6 and a version 2.0 of September 2023). Our checklist was written from v1r6 and the national text, **not** from the Texas version 2.0.
- Tools exist that copy all of one district's database records into files and then delete them (`scripts/export-district-data.mjs`, `scripts/purge-district-data.mjs`). A third removes sign-in accounts and stored files. **None has been used on the live system** (`data-export-and-deletion.md`, sections 1 and 4).
- The default wait is 30 days (`functions/shared/districtRecord.mjs:66`). How long backups last has not been recorded. The database's location has not been confirmed.
- Texas law and the agreement text as noted by us mention deletion within 60 days of a district's request (`sources/2026-12-10-privacy-law-and-agreements.md`).

**Written about it.** "Within [N] days after the end of this agreement ... the Provider will delete all District data from its live database and from sign-in and file storage" (`data-export-and-deletion.md:170`).

**Waiting on it.** Signing with a second district. Our recommendation is not to sign Exhibit E until district separation is enforced and the promises can be kept for every district. **Urgency.** Before a second district signs.

## 4. Student goals in the data agreement

**Question.** Must the district data agreement name students' learning goals, their weekly reflections and anything they type about a goal as data we collect? Who decides whether students may type their own words: the district or the teacher?

**Why.** Q49(c), still open. Q128 (22 December 2026): the typed-words setting stays with the district until the owner or his lawyer settle the data agreement.

**Today.**
- Goal setting lets a student aim for a level on one math skill. **It cannot be used today:** the server part is on an unmerged branch (`claude/lane-goal-setting-build`), the student's screen is not built, and the switch is off (`functions/shared/districtFeatures.mjs:50`).
- As designed, it stores the goal, a weekly look-back chosen from fixed lists (with an optional short teacher note), and, only if a district allows it, up to 140 characters in the student's own words, deleted when the goal ends (`scripts/lib/districtDataMapNotes.mjs:1105-1127`). The typed-words setting is off (`functions/shared/districtProfile.mjs:124`).

**Written about it.** Nothing to families or districts. The draft family page does not mention goals. The owner has approved one sentence on the student's screen saying the teacher sees their goals and may use them as evidence (Q140, wording not yet written).

**Waiting on it.** Turning goal setting on for any district. Building it, switched off, does not wait. **Urgency.** Before a district uses it.

## 5. A district's export would contain goals that administrators may not see

**Question.** When a district is given a copy of its data, may or must it include students' goals, when the product promises that administrators do not see them unless a teacher shares them?

**Why.** Q125 (22 December 2026): administrators do not see goals unless the teacher chooses to share or export them. The goal page design found the export does not follow that rule. Q140(4): settle it in the data agreement; no change until then.

**Today.**
- The export tool copies every record type marked as a district's (`scripts/lib/districtExport.mjs:116`). The three goal record types are marked so (`tests/platform/tenancy/tenancyInventory.mjs:178-180`), so goals, look-backs and typed words **would** be included once any exist. None can be created on main today (item 4).
- Inside the website no browser can read goal records directly (`firestore.rules:1277-1281`). Whoever holds the operator's database access can read them.

**Written about it.** "Every record in every collection that belongs to a district." (`data-export-and-deletion.md:22`). "the Provider will give the District a copy of all District data held in the Provider's database" (`:168`).

**Waiting on it.** Whether the export or that wording changes. **Urgency.** Before goals are turned on, and before any district is given an export after that.

## 6. T-TESS wording

**Question.** May we tell teachers and buyers that they can use this page as evidence for T-TESS (the Texas teacher appraisal system), and in what words?

**Why.** Q49(b). The owner ruled (22 December 2026) that goal setting is a core feature a teacher may use as evidence for T-TESS, and must not be presented as an administration's evaluation tool. Q140(5): one line only, and the lawyer sees it with any sales wording.

**Today.** Not built. I found no T-TESS wording in the program on main.

**Written about it (in a design, not shown to anyone).** "I may use this page as my own evidence, for example for T-TESS. It is not a rating." (`docs/plans/2026-12-22-teacher-goal-evidence-page.md:83-84`). A second idea for another, unbuilt feature: "supports the monitor-and-adjust cycle with a record of decisions and results" (`docs/plans/2026-12-17-recommendations-from-student-data.md:156`), held until the rubric's text is checked.

**Waiting on it.** The printed line and any sales wording. The owner still has to check the current rubric text. **Urgency.** Before goals are turned on or sales material uses T-TESS.

## 7. Handwriting samples kept on the student's own device

**Question.** If a student writes sample digits so the computer can read their writing better, and the samples stay only on that device, does that change the answer to item 1 or need consent?

**Why.** Handwriting solver design, sections 3.3 and 4.2 (22 December 2026). The solver would let a student work an equation by hand and have the steps checked.

**Today.** Not built in MathMaster. A proof of concept exists outside the repository; I have not seen it. The design proposes: optional, saved only if the student presses "Remember on this device", a "Forget" button, removed after 45 days unused, never sent to our servers. It notes that another person using the same device profile could, with effort, find them.

**Written about it.** Proposed only: "Handwriting in hand-solving practice is read on the device and not sent to us".

**Waiting on it.** The owner's yes to keeping samples (H5, recommended "yes, once the lawyer has answered"). **Urgency.** Before that part is built.

## 8. Consent to collect handwriting samples for testing

**Question.** What consent do we need to record people's handwriting to test the reader, especially for anyone under 18, and what must the consent form say?

**Why.** Design sections 3.3, 4.3 and 4.4: the feature should not reach students until tested on at least 30 people, including students.

**Today.** Nothing is collected. The design proposes: adults first, then students with a parent's signed consent, outside class credit; no name, school or birthday; grade band, hand and device recorded; kept privately; removable by number. **Samples used to build the reader would be published** in our public code repository, so consent must cover that. It also asks whether public research collections of handwriting may be used commercially: the licences it saw say non-commercial.

**Written about it.** Nothing. No consent form exists.

**Waiting on it.** H6 and H8 (who gives samples; the accuracy bar) and the collection step. Collection could start Monday 11 January if the owner says yes (H12, not yet answered). The bar cannot be met without students. Using students' work from the live platform is not proposed.

**Urgency.** Before any sample is collected from anyone under 18.

## 9. AI companies, and Google's terms

**Question.** How should the agreement list the AI companies and Google, and are their terms good enough to meet its requirements for subcontractors?

**Why.** Q22 and Q23 (accepted 10 December 2026). Q46 (11 December): Anthropic's AI is to replace those of OpenAI and Google.

**Today.** The code still calls OpenAI and Google's AI, to help **teachers** write and repair questions (`functions/lib/assignmentAi.js:6`; `functions/lib/geminiAssignmentAi.js:14`). The program does not send student records to them, but whatever a teacher types is passed on unchecked. It is switched on for the current district. Students do not chat with AI. Google stores all the data. Which terms were accepted, and on which accounts, is not on file. Plans for an AI helper for students are not built and would need their own agreement wording, including for under-13s (`docs/plans/2026-12-17-platform-ai-proposal.md`, section F7). The same plans ask whether teachers uploading a publisher's material needs a line in our terms of use.

**Written about it.** "MathMaster sends that tool the lesson and the question, not your child's name, work or grades." (`privacy-at-a-glance-draft.md:48`).

**Waiting on it.** The agreement's list of services. The owner still has to check the AI accounts' terms (Q25). **Urgency.** Before a second district signs.

## 10. Breach costs, insurance, staff checks and vendor paperwork

**Question.** How large is our exposure under the Texas clause that makes the provider pay a district's breach costs, what insurance and staff background checks do we need, and what vendor certifications will a Texas district require?

**Why.** Q24 (accepted 10 December 2026): get an insurance quote before a second district and background-check anyone who can enter a district's data.

**Today.** No insurance on record, no background checks, no security framework chosen, no security assessment done. The breach response plan is a draft with no named contact (`docs/security/policies/incident-response-DRAFT.md`). The agreement text we read asks for notice within 72 hours. Related drafts for your review: staff access and acceptable use (`docs/security/policies/`). A written plan for how staff and AI agents may enter for support also awaits your reading (`docs/plans/2026-12-11-staff-and-agent-entry-design.md`).

**Written about it.** "Cyber insurance? **None yet.**" (`sales-readiness-checklist.md:36`).

**Waiting on it.** Signing; two questionnaire answers. **Urgency.** Before a second district signs.

## 11. Parents' consent, young students and other Texas laws

**Question.** What consent or notice do parents need, and which of these apply to us: the federal children's privacy rule (COPPA, under 13); Texas Education Code §32.1021 and §32.155; the SCOPE Act; TX-RAMP; and the federal school records law (FERPA), including treating us as a "school official"?

**Why.** Marked "for counsel" in `texas-privacy-agreement-checklist.md:43-53` and the draft family page.

**Today.** The platform does not ask parents for consent itself. The owner has said no grade 6 to 8 students use it now; content for those grades exists, so younger students are expected later. No advertising or tracking code was found by our earlier review.

**Written about it.** "Parental consent, students under 13?" "Handled through the district, as its agreement provides." (`sales-readiness-checklist.md:26`, marked "Counsel").

**Waiting on it.** The family page and agreement wording. **Urgency.** Before any district document; before any student under 13.

## 12. Emptying a district: the waiting period, certificates and legal holds

**Question.** Is it acceptable for a deletion certificate to state an end date that was typed back-dated (for our made-up demo district only), and do we need a way to stop deletion when data is under a legal hold?

**Why.** Demo district way-back design (22 December 2026); Q121, Q122 and Q138.

**Today.**
- The deletion tool refuses until 30 days after the contract end date. The tool that records that date accepts **any past date** (`scripts/lib/districtEndMark.mjs:121`), so the wait can be skipped by typing an old one. The certificate then shows that date (`scripts/lib/districtPurge.mjs:203`).
- Approved, **not yet on main**: a zero-day wait for the demo district only; if that is late, the demo district may be back-dated 31 days, "noted on the certificate" (Q122; I found no tool field for such a note); and the tool is to refuse a back-dated date for a real district (Q138), before the first real district record exists.
- **There is no legal hold feature.** A hold today means nobody runs the tools. There is also no tool to load an export back in.

**Written about it.** The 30-day wording in item 3. Nothing about holds.

**Waiting on it.** The deletion wording. The design says it could not settle whether the demo's zero wait needs a lawyer. **Urgency.** Before the first real district record is made.

## 13. Real names on the classroom game screen

**Question.** What should the agreement and family notice say about a teacher showing students' real names in class games?

**Why.** Q31 (accepted 10 December 2026): code names stay the default; the notice says a teacher may show names; the lawyer words it.

**Today.** Code names by default. A teacher may choose full or partial names, which invited students and anyone seeing a projected screen can read (`src/components/liveChallenge/LiveChallengeTeacher.jsx:379`, `:1374-1377`).

**Written about it.** "In class games a student is given a game name for the shared screen; the teacher chooses whether game names or real names are shown." (`privacy-at-a-glance-draft.md`, "Who can see your child's information").

**Waiting on it.** That sentence. **Urgency.** Before the family page is published.

## 14. Accessibility promises in a contract

**Question.** Should we agree by contract to the accessibility standard (WCAG 2.1 AA), and which federal dates apply to districts that buy from us?

**Why.** The security questionnaire marks it "OWNER and counsel" (`security-questionnaire-answers-draft.md:172`).

**Today.** Automated checks run; no person has tested with a screen reader or signed the report (Q27). Our notes give federal compliance dates of April 2027 and April 2028 by size of district, with a court challenge open (`sources/2026-12-10-security-frameworks-and-accessibility.md`).

**Written about it.** "Not recommended until a human screen-reader review has been done."

**Waiting on it.** That questionnaire answer. **Urgency.** Before a district asks.

## 15. Using data across districts to improve the product

**Question.** May we use data with identities removed, or counts about questions, from several districts to improve our content, and in what contract words?

**Why.** The owner's stated wish (17 December 2026); four options and draft wording are in `docs/plans/2026-12-17-recommendations-from-student-data.md`, section 9. Sharing anything beyond counts about questions waits for counsel.

**Today.** Not built. The draft retention policy says the platform makes no de-identified data sets.

**Written about it.** "The platform does not currently produce or keep de-identified data sets for its own use." (`data-retention-and-deletion-DRAFT.md`, "De-identified data").

**Waiting on it.** Any such use. **Urgency.** No date.

## 16. Public claims, test names and our web address

**Question.** Are our planned public claims safe, may we name other companies' tests in selling practice for them, and is there any risk in our technical address containing "aleks", the name of another company's math product?

**Why.** A check of a draft public site (11 December 2026); and decision 66 (12 December), which records "the lawyer's question about the back-end name".

**Today.**
- The site check found some claims untrue or unprovable, for example that student records are stored in the United States "and nowhere else" (`2026-12-11-site-claims-ledger.md`, P2). I did not check whether the site is published.
- The site counts practice "SAT", "ACT", "TSIA2" and "ASVAB"; our ledger calls these third-party marks (row S10).
- Students and teachers see `mathmaster-aleks` in the web address and Google sign-in (`docs/plans/2026-12-08-retire-aleks-name.md`, section 2). A new address works, but the old one is still the main one. **The exact question for the lawyer is not written down** in the plan that decision points to.

**Waiting on it.** Publishing the site. **Urgency.** Before publishing.

---

## Left off on purpose

- **Q66** (may the equation solver be a per-student accommodation, possibly on tests?) needs a district and state testing-policy answer first. Ask your lawyer only if you want their view.
- **Q13 to Q16** are release and switch approvals, not legal questions.

## What I could not verify

- Anything on the live system: what is deployed beyond the owner's report, live switch settings, backups, database location, AI account terms, insurance.
- The text of any law, rule or agreement. Legal points come from our notes of 10 December 2026 and the designs; some of those rest on search summaries. The Texas version 2.0 agreement has not been read against our checklist.
- The handwriting proof of concept, which is not in the repository.
- Whether freehand lines also reach the teacher's live view or other copies of the work.
- That no other part of the program collects biometric data: I searched for camera, microphone, screen capture and fingerprint sign-in calls only.
- Whether the deletion tools remove everything on a real district: they have never been used live.
- Line numbers cited from other pages (the site check, the designs) were not all re-checked.
- Whether any draft has already been shown to a district outside the repository.
