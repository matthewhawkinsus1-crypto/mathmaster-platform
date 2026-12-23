# Proposed wording changes

*Research record, 22 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.*

**Update, 23 December:** [page 21](21-public-statements-check.md) checks every public statement again and wins where the two differ. In particular, do not use "teachers are told not to type them in": no screen says so.

**None of these changes has been made.** Each row gives the file, the line on this branch (`4e8e9bd`), the present words and the proposed words. "Q" is the question file with the reasons. Items in [square brackets] are facts someone must fill in. Paths are under `docs/` unless shown in full.

## `commercial/2026-12-11-site-claims-ledger.md`

**Line 29** (question 16)

- Old: student records stored … in the United States and nowhere else
- New: (site sentence) Student records are stored with Google. Where your district turns them on, some information also goes to systems the district already uses, such as the gradebook, Google Classroom and the district's own forms.
- Why: The ledger marks the old sentence NOT TRUE. Quoted here from the ledger; the site text itself is not in this repository's documents.

## `commercial/data-export-and-deletion.md`

**Line 22** (question 5)

- Old: **Every record in every collection that belongs to a district.**
- New: **Every record in every collection that belongs to a district, including records that school administrators cannot see on their own screens, such as students' learning goals.** Sign-in accounts, stored files and backups are separate (section 5).
- Why: So nobody is surprised.

**Line 168** (question 5)

- Old: a copy of all District data held in the Provider's database,
- New: a copy of all District data held in the Provider's database, including records that the product shows only to students and their teachers (for example learning goals and reflections),
- Why: The district owns the records; say what the copy holds.

**Line 170** (question 3)

- Old: Within [N] days after the end of this agreement, and after the District has confirmed receipt of its data or declined a copy, the Provider will delete all District data from its live database and from sign-in and file storage, and will give the District written confirmation stating what was deleted and when. Copies in routine backups are overwritten or expire within a further [B] days and are not used for any purpose other than disaster recovery in that time.
- New: After this agreement ends, the Provider gives the District a copy of its data. When the District confirms in writing that it has the copy and that the data may be destroyed, the Provider deletes the District's data from its live database, sign-in accounts and file storage within 30 days, and in any case aims to finish within 60 days after the agreement ends. The Provider will not delete the data without that written confirmation. Backup copies made by the Provider expire within [B] days after the deletion and are used only for disaster recovery until then. Google, which stores the data for the Provider, may keep remaining copies in its own systems for up to 180 days under its published terms. The Provider then sends a written certificate stating what was deleted and when.
- Why: Permission first; true about Google's copies.

**Line 183** (question 3)

- Old: Deleted from live systems on day 30 after the contract ends; backups expire by day 60.
- New: Deleted from live systems no earlier than day 30 after the contract ends, and only with the district's written permission; our own backups expire by day 60. Google's remaining copies may last up to 180 days under its terms.
- Why: Same.

## `commercial/privacy-at-a-glance-draft.md`

**Line 17** (question 1)

- Old: answers, steps, scratch work, attempts
- New: answers, steps, handwritten or drawn scratch work, attempts
- Why: Names what is kept.

**Line 22** (question 1, 2)

- Old: No home address, no photos, no location, no payment details.
- New: No home address, no photos of your child, no location, no payment details. We do not collect fingerprints, face scans or voice recordings.
- Why: "No photos" is unclear beside saved pictures of written work.

**Line 22** (question 2)

- Old: During a live class activity a teacher may briefly view a student's work screen inside MathMaster; those images are deleted automatically.
- New: During class a teacher may briefly see the question a student is working on and the student's work on it. That view is not a picture or video of your child or their device, and it is removed automatically soon after it ends.
- Why: The view is data, not images.

**Line 38** (question 13)

- Old: In class games a student is given a game name for the shared screen; the teacher chooses whether game names or real names are shown.
- New: In class games students appear under made-up game names unless the teacher chooses to show names. If names are shown, classmates in the game and anyone who can see the classroom screen can read them, next to the score. If you do not want your child's name shown, tell the teacher.
- Why: Says plainly what can happen.

**Line 40** (question 2)

- Old: On Google's cloud services (Firebase) in the United States.
- New: On Google's cloud services (Firebase). [Add "in the United States" only after the owner has read the location in the Firebase console and written it down.]
- Why: The location is not recorded anywhere.

**Line 48** (question 9)

- Old: MathMaster sends that tool the lesson and the question, not your child's name, work or grades.
- New: MathMaster sends that tool the lesson and the question. It does not add your child's name, work or grades, and teachers are told not to type them in.
- Why: The program does not screen what a teacher types.

**Line 52** (question 2, 11)

- Old: The district can ask us to delete a student's records.
- New: Your school district decides how long. It can ask us to delete a student's records. Some records, such as conduct reports and messages to families, may have to be kept for a time under the district's own rules; the district tells us when those can go too.
- Why: A one-student deletion keeps six kinds of record unless the district asks for them as well.

**Line 54** (question 11)

- Old: we help the school do it.
- New: we help the school do it. Your district decides whether to use MathMaster and asks for your consent where the law requires it.
- Why: Puts the consent duty where §32.1021 puts it.

**Line 54, addition** (question 17)

- Old: the school can do all three, and we help the school do it.
- New: the school can do all three, and we help the school do it. You may also ask your child's school to show you the lessons and practice your child uses in MathMaster.
- Why: True today, and does not suggest that a parent login exists.

## `commercial/sales-readiness-checklist.md`

**Line 20** (question 9)

- Old: Google (Firebase), United States, for storage. Nothing else stores student records.
- New: Google (Firebase) stores student records. [Location: to be confirmed in the console.] AI companies receive lesson content from teachers and are not sent student records by the program.
- Why: Location not confirmed; names the AI services.

**Line 25** (question 3)

- Old: notice to the district within 72 hours of confirmation
- New: notice to the district within 24 hours of suspecting or learning of it
- Why: Same.

**Line 26** (question 11)

- Old: Handled through the district, as its agreement provides.
- New: Texas districts obtain parental consent for classroom software. We give the district a one-page notice to use, and the district authorizes collection in the agreement. We collect only what the service needs, show no advertising and sell nothing.
- Why: Says who does what.

## `commercial/security-questionnaire-answers-draft.md`

**Line 172** (question 14)

- Old: **OWNER and counsel.** Not recommended until a human screen-reader review has been done.
- New: **Not yet as a guarantee.** We test against WCAG 2.1 Level AA, share our dated results and known gaps, and fix blocking problems first. We expect to answer this again after a screen-reader review by a person.
- Why: A guarantee of full conformance would be untrue today.

**Line 201** (question 3)

- Old: (72 hours to the district)
- New: (24 hours to the district)
- Why: Same.

**Line 199** (question 17)

- Old: Through the district, which can see and change it. No parent accounts exist.
- New: Through the district, which can see and change it. Parent logins are not available yet. If your district needs them to meet Texas Education Code §26.006(e), tell us before you sign.
- Why: A district may have its own duty to give parents a login. It should hear about the gap from us first.

## `commercial/texas-privacy-agreement-checklist.md`

**Line 9** (question 3)

- Old: 72-hour breach notice
- New: 24-hour breach notice (the Texas version 2.0; 72 hours in v1r6)
- Why: Version 2.0: "within 24 hours".

**Line 36** (question 3)

- Old: within 72 hours of confirmation, and a written response plan (§5.4; TX v1r6 also 72 hours)
- New: within **24 hours of suspecting or learning of it** under the Texas version 2.0; 72 hours of confirmation under v1r6 and v2.2 §5.4; and a written response plan. We plan for 24 hours
- Why: Meet the stricter text.

**Line 37** (question 3)

- Old: TX v1r6: at termination, after reasonable prior notice.
- New: TX v1r6: at termination, after reasonable prior notice. TX version 2.0: within 60 days of termination, but no destruction "except as permitted by LEA", and a written certificate.
- Why: The day-30 plan needs the district's written permission.

**Line 42** (question 1)

- Old: No biometric data is collected: no camera, microphone or fingerprint use.
- New: No fingerprints, voiceprints, face, eye or hand scans are collected, and the product asks for no camera or microphone. The product does keep students' written math work, including pictures and drawings of their handwriting, as student work. It does not use handwriting to recognize or identify anyone.
- Why: FERPA lists handwriting as an example of a biometric record; the flat sentence could be called untrue.

**Line 49** (question 11)

- Old: The agency issued standards by letter on 2023-11-30.
- New: The agency's letter of 2023-11-30 lists only duties for handing devices to students. Its Parental Rights Handbook (August 2026) says schools "must obtain parental consent prior to allowing a student to use a software application". The duty is the district's; we supply a one-page notice.
- Why: The letter was read; it does not restate consent.

**Line 50** (question 11)

- Old: Whether this reaches MathMaster: *counsel*.
- New: It reaches only an operator the agency has approved or whose product it has adopted. That is not us today. Separately, §32.155(e) lets a district require a state data-sharing agreement by contract.
- Why: Read from the statute.

**Line 51** (question 11)

- Old: *Counsel to confirm.*
- New: Read from the statute on 2026-12-22: confirmed, and two other exits also apply (small business; none of the three social features together).
- Why: Read from the statute.

**Line 53** (question 11, 14)

- Old: Not confirmed from the official text.
- New: Confirmed from the statute (Government Code §2063.408, formerly §2054.0593): it binds "a state agency". A district may still ask for it by contract.
- Why: Read from the statute.

## `security/policies/data-retention-and-deletion-DRAFT.md`

**Line 9** (question 3)

- Old: deleted from live systems 30 days after the contract ends and from backups within 60**, and the deletion is **confirmed in writing**
- New: deleted from live systems 30 days after the contract ends, once the district has confirmed in writing that it may be, and from our own backups within 60**, and the deletion is **confirmed in writing**. Google may keep remaining copies for up to 180 days under its terms
- Why: Same.

**Line 19** (question 2)

- Old: **Works.** The administrator can permanently delete a student: records across collections are removed,
- New: **Works, with a choice.** The administrator can permanently delete a student: the student's own records are removed or anonymised. Six kinds of record a district may have to keep (parent contact logs, family messages, audit entries, account merges and their parts, conduct incidents) stay unless the district asks for them too;
- Why: Matches the current deletion test.

**Line 35** (question 2)

- Old: Live-class screen frames
- New: Live-class views (the question and the student's work, as data; not pictures)
- Why: Accuracy. The line number of the function has also moved (194 on this branch).

**Line 49** (question 15)

- Old: The platform does not currently produce or keep de-identified data sets for its own use.
- New: The platform does not currently produce or keep de-identified data sets for its own use, and does not combine one district's data with another's.
- Why: True today, and what a district will ask. Change it before the practice changes.

## `security/policies/incident-response-DRAFT.md`

**Line 41** (question 3)

- Old: within 72 hours of confirming
- New: within 24 hours of suspecting or confirming
- Why: Same. First notice may be short; it is updated.

## Not a simple swap

| Question | Where | What |
|---|---|---|
| 12 | `scripts/lib/districtPurge.mjs`, the printed certificate | Add: document reference for the end date; date of the district's written permission; the district's statement on holds; backup expiry date; the sentence on Google's copies; the practice-district banner. Text in question 12. |
| 12 | Decision Q138 (`commercial/owner-decisions.md:493`) | Refine: accept a true past date for a real district only with a typed document reference. |
| 8 | `plans/2026-12-22-handwriting-solver-design.md:265` (S1) against `:193` | Make both say: samples from anyone under 18 never go in the public repository; adults' samples only with the separate consent. |
| 4 | Agreement, Exhibit B | Add rows for learning goals, weekly look-backs, students' own words (if on) and handwritten work. Text in question 4. |
| 6 | `plans/2026-12-22-teacher-goal-evidence-page.md:83-84` | Keep the line. Add nothing. If a sales sentence is needed, use the one in question 6. |
| 6 | `plans/2026-12-17-recommendations-from-student-data.md:156` | Do not use "supports the monitor-and-adjust cycle" in anything printed or sold: it echoes the name of a rubric dimension. |
| 17 | Agreement, new clause | Parent access: separate, view-only logins the district controls. Text and conditions in question 17. |
| 17 | `plans/2026-12-22-parent-access-design.md` (branch `claude/lane-parent-access-design`) | The parent account must open the child's lessons and practice, read only, and not just the family report. Section 5 and PA7 can point to question 17. |
| 16 | Any public page naming other companies' tests | Add the non-affiliation line in question 16. |
