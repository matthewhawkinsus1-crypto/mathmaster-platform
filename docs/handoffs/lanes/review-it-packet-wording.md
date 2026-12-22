# IT packet review: proposed wording

Old text and new text for each finding in [review-it-packet.md](review-it-packet.md). Proposals only; no document was edited. Where an old text is in brackets or is a table label, the new text is an addition or instruction. Privacy, retention and legal wording is for counsel.

## 1. `commercial/privacy-at-a-glance-draft.md` :62

**Old:** You cannot see other teachers' students.

**New:** You see the students in the classes you teach, and keep access to the work they did while you taught them. Today some shared screens can show you, or let you change, information about students in other classes (shared assignments, test cycles on a shared or moved class, and the Classroom grade monitor). Treat anything you see about a student you do not teach as confidential.

## 2. `security/security-overview.md` :14

**Old:** A teacher sees only the students in classes they teach. A student sees only their own record.

**New:** A teacher sees the students in classes they teach, and those they taught when the work was done. Some shared screens (test cycles, shared assignments, the Classroom grade monitor) currently reach students of other classes; closing those is open work.

## 3. `commercial/privacy-at-a-glance-draft.md` :42

**Old:** Only to systems your school district already uses, and only when the teacher sends it

**New:** Only to systems your school district already uses. Once your school has connected them, grades and conduct reports can be sent automatically on a schedule; messages to families are sent by a teacher.

## 4. `commercial/subprocessors-and-data-flows.md` :16

**Old:** Student data does leave the platform in five ways, all to systems the district itself already uses, and all started by a teacher

**New:** Student data leaves the platform in five ways, all to systems the district already uses. A teacher connects each one; after that, gradebook, Classroom and conduct-form sends can run on a schedule with no further action.

## 5. `commercial/privacy-at-a-glance-draft.md` :38

**Old:** Other students cannot see your child's grades or work.

**New:** Other students cannot open your child's grades or work. A class may see your child's first name and last initial with class points they earned, a game standing, or a piece of work your child has agreed to show.

## 6. `commercial/privacy-at-a-glance-draft.md` :52

**Old:** **How long we keep it.** For as long as the school district uses MathMaster.

**New:** Most records are kept while your school district uses MathMaster. Some are removed sooner (questions to a teacher after one year; live classroom status within minutes). When the district's contract ends, we delete its records as the agreement says; that is done by us, not automatically.

## 7. `commercial/privacy-at-a-glance-draft.md` :20

**Old:** If your child signs in with a school Google account: that account's email address.

**New:** If your child's class uses Google sign-in or Google Classroom: the school Google account's name, email address and account number.

## 8. `commercial/security-questionnaire-answers-draft.md` :188

**Old:** AI assistance is a district switch, off for a new district; with it off the server sends nothing to either provider.

**New:** AI features are district switches, off for a new district: one for authoring help and one for drafting from an uploaded lesson. With both off the server sends nothing to an AI provider. (Or make `aiLessonImport` require `aiAssist`: a code change, not made here.)

## 9. `commercial/subprocessors-and-data-flows.md` :13

**Old:** **All student records are stored in one place: Google's Firebase / Google Cloud**, in the platform's own project. Nothing else stores them.

**New:** MathMaster's own records are stored in Google's Firebase / Google Cloud. Copies also exist on students' devices until sent, and in the district systems MathMaster sends to.

## 10. `commercial/data-export-and-deletion.md` :96

**Old:** Clears when the student signs out or the browser's data is cleared.

**New:** Stays in the browser until it is sent or the browser's data is cleared. Signing out does not remove it.

## 11. `commercial/security-questionnaire-answers-draft.md` :54

**Old:** The administrator is checked by claim and by a server-side identity pin, and its actions are audited.

**New:** The administrator is checked by claim and by a server-side identity pin. Administration actions made through the server are logged; edits made directly from the screens (for example a grade or deleting an assignment) are not all logged.

## 12. `commercial/security-questionnaire-answers-draft.md` :58

**Old:** errors shown to users carry no internal detail

**New:** errors shown to users are written for the user (one administration refusal names the administrator's address).

## 13. `commercial/security-questionnaire-answers-draft.md` :96

**Old:** **Not applicable to company hardware:** no data is kept on company media

**New:** The only copies on company equipment are district exports made to hand data back, kept on an encrypted disk and deleted once the district confirms receipt. No written media policy yet.

## 14. `commercial/security-questionnaire-answers-draft.md` :125

**Old:** the only entry points are Google-hosted HTTPS endpoints, each of which checks the caller

**New:** The entry points are Google-hosted HTTPS endpoints. Each checks its caller, except sign-in and a public build-information function. Lesson-notes files can be opened by anyone holding their link.

## 15. `commercial/data-export-and-deletion.md` :93

**Old:** The same separate tool can delete them

**New:** The same tool can delete lesson notes. Uploaded lesson files are removed by the 30-day job, not by this tool.

## 16. `commercial/data-map.md` main copy :27

**Old:** aiLessonImports ... No automatic expiry. Kept until the district's data is deleted at the end of its contract.

**New:** Deleted automatically after 30 days, file and record (purgeExpiredLessonImports).

## 17. `commercial/data-map.md` main copy :140

**Old:** studentAnswerHistory ... No automatic expiry.

**New:** Cut to the first attempt automatically after the school year ends; otherwise kept until deletion.

## 18. `security/security-overview.md` :54

**Old:** A person who does not tick "remember me" is signed out when the browser closes

**New:** A person who does not tick "remember me" is signed out when the browser closes, except a student who opened MathMaster from Google Classroom, whose sign-in can last up to two hours. There is no automatic sign-out after inactivity.

## 19. `security/security-overview.md` :13

**Old:** Nobody reads or writes anything without signing in.

**New:** No student record can be read or written without signing in. A build-information function and linked lesson-notes files are open.

## 20. `security/policies/data-retention-and-deletion-DRAFT.md` :33

**Old:** | Sign-in lockout records | Short-lived by design | |

**New:** The lock lasts minutes; the record of failed attempts is kept until the student or the district is deleted.

## 21. `commercial/texas-privacy-agreement-checklist.md` :38

**Old:** The district can see and correct records itself in the platform.

**New:** The district's teachers can see their students' records; corrections a teacher cannot make are made through us until district administrator accounts exist.

## 22. `commercial/texas-privacy-agreement-checklist.md` :42

**Old:** No biometric data is collected: no camera, microphone or fingerprint use.

**New:** No camera, microphone or fingerprint is used. Students' handwritten scratch work is saved as pictures. (Counsel to say how this is described before the word biometric is used.)

## 23. `commercial/teks-staar-alignment-summary.md` :40

**Old:** The data links each expectation to the earlier-grade expectations it builds on

**New:** Every Algebra I and Algebra II content expectation is linked to the earlier skills it builds on; some Grade 7 and 8 expectations are; Grade 6 has none. In My Math Path, a gap in a required earlier skill sends the student back to it and then returns them.

## 24. `commercial/teks-staar-alignment-summary.md` :20

**Old:** so a student who retries meets a new version

**New:** a family produces many versions with different numbers; retries on one question keep the same numbers, and a new version appears when the pattern is asked again.

## 25. `commercial/teks-staar-alignment-summary.md` :32

**Old:** carry their standards, course, section roles and DOK, and are checked before publishing

**New:** Assignments carry course and section roles and can carry standards and DOK for each question; Preflight checks do not require them.

## 26. `accessibility/accessibility-conformance-report-draft.md` :55

**Old:** an automated check that already runs on every change to the product

**New:** an automated check that runs on pull requests that change application code once they are marked ready, and on the main branch.

## 27. `accessibility/accessibility-conformance-report-draft.md` :68-70

**Old:** The product contains no prerecorded audio or video.

**New:** Live Challenge plays prerecorded announcer phrases, music and effects; there is no video. (1.2.1 needs a new rating judgement.)

## 28. `accessibility/accessibility-conformance-report-draft.md` :75

**Old:** Nothing plays by itself.

**New:** Read Aloud plays only when asked. Game sound follows the teacher's game and can be muted. A short tone marks the end of a walkthrough timer.

## 29. `accessibility/accessibility-conformance-report-draft.md` :73

**Old:** One student tool (Systems Workspace) refers to "the purple point" and "the green shaded area"

**New:** Two student tools (Systems Workspace and Graphing) name a colour (check Graphing's second cue before claiming one).

## 30. `accessibility/accessibility-conformance-report-draft.md` :84

**Old:** each takes focus when it opens, keeps Tab and Shift+Tab inside

**New:** Five dialogs keep focus inside; the account menu closes on Escape or when Tab leaves it.

## 31. `accessibility/accessibility-conformance-report-draft.md` :79

**Old:** extra time on secure exams and exit tickets, shown to the student as "Includes your extended time"

**New:** extra time on secure exams (shown as "Includes your extended time") and on exit tickets.

## 32. `accessibility/accessibility-conformance-report-draft.md` :143

**Old:** On each screen state, in each size, Tab was pressed from the first control to the last.

**New:** 170 of the 172 states were walked; the two pop-ups are tested separately.

## 33. `accessibility/accessibility-conformance-report-draft.md` :139

**Old:** all 47 question types

**New:** 47 question scenes (44 question types).

## 34. `accessibility/accessibility-conformance-report-draft.md` :129

**Old:** the new view's 33 screens (66 readings) have no target under 24 by 24 pixels without room around it ... [CI]

**New:** Tag the new view's target size, text size, reflow and spacing as measured by hand.

## 35. `commercial/privacy-at-a-glance-draft.md` :48

**Old:** MathMaster sends that tool the lesson and the question, not your child's name, work or grades.

**New:** MathMaster sends that tool the lesson and the question a teacher is working on, not your child's record. (Before lesson upload is turned on, add: if a teacher uploads a lesson file, its text is sent after names we can recognise are removed.)

## 36. `commercial/subprocessors-and-data-flows.md` :94

**Old:** There are five places that build it

**New:** There are five places that build it from the screen. A sixth, lesson upload (off for every district), reads the teacher's PDF on the server, removes names and numbers it can recognise, and sends the remaining text to OpenAI; the file is deleted after 30 days.

## 37. `commercial/subprocessors-and-data-flows.md` :59

**Old:** **No.** The file is lesson notes.

**New:** Lesson notes, and (where lesson upload is on) the PDF a teacher uploads, which could contain student information although the screen says not to; it is deleted after 30 days.

## 38. `commercial/subprocessors-and-data-flows.md` :14

**Old:** Google Analytics is configured with an id but is never switched on (`src/firebaseApp.js:36-39`

**New:** Google Analytics is not configured or loaded.

## 39. `commercial/security-questionnaire-answers-draft.md` :161

**Old:** Cloud Functions run in the provider's default region, `us-central1` (not set in code).

**New:** Cloud Functions are set in code to run in `us-central1`.

## 40. `commercial/security-questionnaire-answers-draft.md` :161

**Old:** A nightly dependency check is built (`.github/workflows/dependency-advisories-nightly.yml`) and runs once it reaches the main branch

**New:** A nightly check of published dependency advisories runs on the main branch. (HLCH-03: Partially.)

## 41. `commercial/security-questionnaire-answers-draft.md` :34

**Old:** Two promises in it (export on request, deletion within 60 days of contract end) depend on tools that are queued and not built.

**New:** Two promises in it (export on request, deletion after contract end) depend on tools that are built and tested and have never been used on the live system.

## 42. `commercial/security-questionnaire-answers-draft.md` :69

**Old:** **No.** The log exists; a district-facing view is planned with district administration.

**New:** Partially. The platform administrator can see the latest 40 entries of the administration log. There is no view for a district's own administrator in general.

## 43. `commercial/security-questionnaire-answers-draft.md` :59

**Old:** runs 187 functions (named in `tests/platform/districtRequestCoverage.test.mjs`)

**New:** runs the server's functions (named in `tests/platform/districtRequestCoverage.test.mjs`) without refusing anyone

## 44. `commercial/data-export-and-deletion.md` :81

**Old:** **The district's account record has no "contract ended on" field yet.**

**New:** The district's account record holds the contract end date; a separate tool records it.

## 45. `commercial/data-export-and-deletion.md` :22

**Old:** Today that is 145 of the platform's 159 collections

**New:** Today that is 156 of 170 collections (see the data map).

## 46. `commercial/data-map.md` :9

**Old:** **174 collections** in all: **160 belong to a district** and **14 belong to the platform**.

**New:** Send a district only the data map generated from the code that district is running (main's copy today), never this branch's.

## 47. `security/security-overview.md` :18

**Old:** about 2,170 test files

**New:** Remove the counts and line numbers from anything a district reads; name functions and files.

## 48. `security/policies/data-retention-and-deletion-DRAFT.md` :37

**Old:** Counts and status only; the text sent is not stored by the platform

**New:** Counts and status only for authoring requests. For an uploaded lesson, the file and the draft are kept 30 days.

## 49. `commercial/sales-readiness-checklist.md` :10

**Old:** **The cheap gaps that make a first impression:** no privacy notice, no security contact, no stated backups, no price.

**New:** no privacy notice, no stated backups, no price.

## 50. `commercial/lawyer-packet.md` :59

**Old:** The family page says of a teacher's live view of a student's screen that "those images are deleted automatically"

**New:** Remove the bullet (corrected 22 December).

## 51. `commercial/teks-staar-alignment-summary.md` :42

**Old:** digital SAT mathematics (664 items)

**New:** digital SAT mathematics (663 question families). Each entry is a pattern that produces versions with different numbers.

## 52. `commercial/teks-staar-alignment-summary.md` :53

**Old:** Deeper audits of the Algebra I alignment are in the repository root (`TEKS_FIDELITY_V2_ALGEBRA1_AUDIT.md`

**New:** Delete the sentence.

## 53. `commercial/2026-12-11-site-claims-ledger.md` :101

**Old:** No completeness test.

**New:** Deletes the student's account and learning records; contact, family-message, conduct, merge and audit records are kept unless the district asks.

## 54. `commercial/cost-per-district-measurement.md` :34

**Old:** One use only: the lesson-notes PDF a teacher attaches in Google Classroom

**New:** Two uses: lesson-notes PDFs, and uploaded lessons (off today; deleted after 30 days).

## 55. `accessibility/accessibility-conformance-report-draft.md` :76

**Old:** a misplaced point in one tool can only be removed with Undo

**New:** Delete the example, or name a limit that has been re-measured.

## 56. `accessibility/accessibility-conformance-report-draft.md` :114

**Old:** one teacher dialog still starts at level 3, and the Math Tools Lab has two level-1 headings

**New:** Delete the clause and re-judge the Teacher rating.

## 57. `accessibility/accessibility-conformance-report-draft.md` :106

**Old:** which wait for the owner's answer before it is merged

**New:** and applies to all six question types that picture draws.

## 58. `accessibility/accessibility-conformance-report-draft.md` :116

**Old:** Graph descriptions and tool hints are English only

**New:** Under an authored Spanish translation most graph descriptions are given in Spanish; an author's own description and tool hints stay English.

## 59. `accessibility/accessibility-conformance-report-draft.md` :67

**Old:** a lesson a teacher imports is not checked for this

**New:** lesson review warns when such a question has no description; it does not block.

## 60. `accessibility/accessibility-conformance-report-draft.md` :148

**Old:** 27 checks.

**New:** 28 checks (27 pass, 1 for a person to judge).

## 61. `accessibility/accessibility-conformance-report-draft.md` :23

**Old:** **Blank, for the owner.** The address a district writes to about accessibility.

**New:** Put the company contact address.

## 62. `commercial/security-questionnaire-answers-draft.md` :171

**Old:** A draft conformance report exists, dated 2026-10-25, for the student product.

**New:** A draft report dated 2026-12-10 covers student and teacher screens; an older student draft holds its evidence. Unsigned, unpublished, no screen-reader testing.

## 63. `accessibility/VPAT_2.5_WCAG_MathMaster.md` :37

**Old:** axe's own contrast verdicts in dark held to a baseline of today's (four nodes

**New:** held to an empty baseline.

## 64. `commercial/privacy-at-a-glance-draft.md` :36

**Old:** The small number of people who run MathMaster, only to keep it working.

**New:** The people who run MathMaster can see all records so that they can operate and support it. Also: a teacher who taught your child earlier can still see the work from that time.

## 65. `commercial/subprocessors-and-data-flows.md` :15

**Old:** The program never reads a roster, a grade, a student's work or an accommodation into an AI request, and a test holds that.

**New:** The program never reads a roster, a grade, a student's work or an accommodation into an AI request; a test holds that for the question-repair request.

## 66. `commercial/security-questionnaire-answers-draft.md` :109

**Old:** Not by the platform's own storage

**New:** Server code runs in the United States. The database, file storage, backup and log locations are to be confirmed from the cloud console before this is answered.

## 67. `commercial/teks-staar-alignment-summary.md` :42

**Old:** original questions written to each test's published framework

**New:** Keep only if the owner vouches for it in writing.

## 68. `accessibility/accessibility-conformance-report-draft.md` :67

**Old:** 19 math boxes all named

**New:** Use 9, or cite the run that found 19.

## 69. `accessibility/accessibility-conformance-report-draft.md` :72

**Old:** The order in the page is the order on screen on the screens read.

**New:** A keyboard walk reached every control it visited; visual order was not measured.

## 70. `accessibility/accessibility-conformance-report-draft.md` :117

**Old:** One navigation in the same place on every screen of each view. | [sweep]

**New:** Tag it [code], or add the check.

## 71. `accessibility/accessibility-conformance-report-draft.md` :115

**Old:** finds no keyboard stop out of sight

**New:** finds none; the check does not detect a control squeezed out of view.

## 72. `commercial/privacy-at-a-glance-draft.md` :16-19

**Old:** What we keep about your child (the list)

**New:** Add: pictures of scratch work your child writes or draws; questions your child sends a teacher; whether your child left the screen during class work or a test; technical information about the device when something fails to save; and grades and averages we read from the district gradebook.

## 73. `commercial/privacy-at-a-glance-draft.md` :79

**Old:** We keep your name, school email, your classes, your settings, and a record of administrative actions and AI requests you make

**New:** We also keep the permission you gave MathMaster to use your Google Classroom, any files or screenshots you upload, and the notes and messages you write in it.

## 74. `commercial/security-questionnaire-answers-draft.md` :66

**Old:** Google sign-in carries the district's own Google Workspace protections, including its multi-factor policy.

**New:** Google sign-in carries the district's Google Workspace protections. Teachers may also use an email and password, which has no second factor. Students without Google use an ID and PIN, with a 10-minute lock after 8 wrong attempts.

## 75. `commercial/security-questionnaire-answers-draft.md` :198

**Old:** One student can be permanently deleted today.

**New:** One student can be permanently deleted today; contact, family-message, conduct, account-merge and audit records are kept unless the district asks for them too. There is no one-student export tool yet.

## 76. `commercial/teks-staar-alignment-summary.md` :36-37

**Old:** (performance levels and STAAR presentation)

**New:** MathMaster performance levels are instructional estimates, not official STAAR classifications or scale scores. The STAAR-style screen is set in the assignment file; there is no teacher switch.

## 77. `accessibility/accessibility-conformance-report-draft.md` :65-121

**Old:** (limits a district should be told)

**New:** Add a "Not covered by this report" section with that list.
