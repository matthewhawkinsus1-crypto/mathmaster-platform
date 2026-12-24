# 21. Our own public statements, checked

*Research record, 23 December 2026. Written by an AI assistant that is not a lawyer. This is not legal advice.*

## Short answer

- **Most of what we say holds up.** This page lists only the 68 sentences that do not, or not fully. 17 of them need the owner. The rest are plain corrections. A few points that need technical detail went to the lead instead.
- **Nothing here has been changed.** No statement below has been edited, and none of the drafts is published.
- **Fix these five first.** A family or a privacy officer would notice them:
  1. "Other students cannot see your child's grades or work." Classmates can see Class Points announcements.
  2. "Nothing else stores them." Copies can be on devices and in district systems.
  3. A teacher sees "only" their own students. **A former teacher keeps access to some of a student's records.**
  4. The outside services page leaves out lesson import, which sends text to OpenAI when it is on.
  5. "The school district's MathMaster administrator." There is one administrator account for the whole platform.
- **What we can say today** is on one page: [What we can truthfully say](../signing-pack/what-we-can-truthfully-say.md).

**Marks.** [CODE]: read in the code, rules, tests or the generated data map on `main` at `e9327740c`. [RECORD]: written in a document in this repository, or in the owner's answers. [NOT VERIFIED]: not confirmed. [CODE] shows what the code does, not what the live site is running. No outside source was needed, so nothing here is marked as verified from a source.

**Owner?** "No" means a correction of fact. The owner still approves anything before it is published.

**What I read:** the Privacy, Terms and Contact pages; the family and leader guides, second cut; the state rubric map (I found nothing to change in it, and did not check its counts); the outside services page; the data map; the export and deletion page; the security overview, questionnaire and policies; both accessibility reports; the sales checklist; and the privacy, support and device rows of the claims ledger.

## Privacy, Terms and Contact pages

These three pages are built and switched off (branch `claude/lane-public-pages`). The Id is the one the page uses.

| Where | The sentence today | What is wrong | Use instead | Mark | Owner? |
| --- | --- | --- | --- | --- | --- |
| P-04 to P-06 | "and a record that a message was sent to the family." | **Too narrow.** The list leaves out questions a student types to the teacher, points and rewards, the text of messages to families, and absence dates. | Add: "questions the student types to the teacher; points and rewards; messages to the family and notes of contacts; and the dates of an absence when a deadline was moved for it." | [CODE] data map | No |
| P-07 | "If a student signs in with a school Google account: that account's email address." | **Too narrow.** Linking a class to Google Classroom also copies the school name and email onto the student's record, even for a student who signs in with a PIN (`src/ClassroomManagerV2.jsx:765`). | "If a student signs in with a school Google account, or the teacher links the class to Google Classroom: that account's name and email address." | [CODE] | No |
| P-09 | "No home address, no photos of the student, no location, no payment details." | **Unprovable.** The product has no box for these, but a person can type an address into a note. | "MathMaster does not ask for a home address, a photo of the student, a location or payment details." | [CODE] | No |
| P-15 | "Sale of student information:" | **Blank.** The owner gave the answer on 23 December. The code cannot show it. It is the company's promise. | "MathMaster does not sell student information." | [RECORD] | Yes: confirm the final words |
| P-18 | "The school district's MathMaster administrator." | **False.** There is one administrator account for the whole platform, not one for each district (`functions/shared/rolePolicy.mjs`). | "The MathMaster administrator account, which runs the platform and can open every student's records." | [CODE] | Yes |
| P-20 | "are shared with the student's teacher or teachers of record." | **Keep as it is.** A former teacher keeps access to some of a student's records. | Keep these words. Do not write "only", and do not use the stronger sentence, until the owner's rule of 23 December ("No former teacher access to student records") is live. | [CODE] and [RECORD] | No |
| P-21 | "Class lists, assignments and answer keys are shared" | **Unclear.** "Class lists" can be read as lists of students. What is shared is the list of classes: name, period, course and teacher email. | "The list of classes (not the students in them), assignments and answer keys are shared among the platform's teachers." | [CODE] | No |
| P-22 | "Other students cannot see a student's grades or work, except in the two classroom activities described next." | **False.** There is a third case. When a teacher announces Class Points, classmates see a first name with a last initial, the points and the reason (`firestore.rules:2565`). | "Other students cannot open a student's grades or work. Classmates may see some of it in three classroom activities described next." Then add: "When a teacher announces Class Points, classmates see the student's first name and last initial, the points and the reason." | [CODE] | Yes: the owner is choosing this sentence |
| P-28 | "Messages to families go through the district's messaging system or the teacher's school email." | **Too narrow.** Failing-grade notices go through the gradebook's own email. | "... the district's messaging system, the gradebook's own email, or the teacher's school email." | [CODE] | No |
| P-34 | "The AI companies MathMaster uses:" | **Blank.** On `main`, teacher help goes to OpenAI. The one tool that uses Google's AI has two locks, both off as written (`functions/lib/honorsAiBuilder.js`). | "OpenAI, when a district has AI help turned on." Name Google only if that tool is turned back on. | [CODE] The live setting: [NOT VERIFIED] | Yes |
| P-39 | "are deleted there." | **Incomplete.** It does not say that backups and server logs last longer. | Add: "MathMaster's backups and server logs expire on their own schedule." | [CODE] data map | Yes: the number of days |
| P-47 | "Grades go to the gradebook and to Google Classroom under the teacher's own sign-in." | **Incomplete.** Once a teacher links an assignment, the server sends scores to Classroom by itself, also on a timer (`syncGradeToClassroom`, `queueClassroomGradeCheckpoints`). | Add: "After a teacher links an assignment to Google Classroom, scores can be sent there automatically." | [CODE] | No |
| T-12 | "It is tested in Chrome at Chromebook and phone sizes." | **Slightly wide.** The tests run in Chromium, the open version Chrome is built on. No test uses an iPad, Safari or Firefox. | "Automated tests run in Chromium, the base of Chrome, at Chromebook and phone sizes. It has not been tested in Safari or Firefox." | [CODE] | No |
| T-14 | "this is not a statement that every page conforms today." | **Incomplete.** True, but it leaves out the fact districts ask for first. | Add: "No one has yet tested MathMaster with a screen reader." | [RECORD] | Yes |
| C-06 | "stop and tell your district's MathMaster administrator the same day." | **Sends people to nobody.** A district has no administrator of its own in MathMaster. | "... stop and tell your school and MathMaster the same day: [contact]." | [CODE] | Yes: the contact |

## Family guide, second cut

The Spanish page says the same things, so it needs the same changes, checked by a fluent reader.

| Where | The sentence today | What is wrong | Use instead | Mark | Owner? |
| --- | --- | --- | --- | --- | --- |
| Who can see it? | "Your child, your child's math teacher or teachers, and the MathMaster administrator account, which runs the platform." | **Too narrow.** A family reads this as the whole list, but classmates can see some things in class activities. | Keep the sentence. Add: "In some class activities, classmates may see a name with points or a score." | [CODE] | Yes |
| What is kept? | "and notes of contacts and messages with your family." | **Too narrow.** It leaves out questions the child types to the teacher, points and rewards, and the school Google email. | Add: "questions your child types to the teacher, points and rewards, and the school Google email if one is used." | [CODE] data map | No |
| Are there ads? | "MathMaster does not sell student information." | **Code cannot show it.** It is the owner's promise, given on 23 December. | Keep. | [RECORD] | Already answered |

## Leader guide, second cut

The rest of this guide agreed with what I checked.

| Where | The sentence today | What is wrong | Use instead | Mark | Owner? |
| --- | --- | --- | --- | --- | --- |
| Before you start | "There are two kinds of account: student and teacher." | **Contradicts itself.** The next section describes a third thing, the administrator account. | "There are two kinds of account, student and teacher, and one administrator account that runs the platform." | [CODE] | No |

## Privacy at a glance

An older draft. The three pages above replace most of it. **Do not publish this one.** Its other changes are in [wording-changes.md](wording-changes.md).

File: `docs/commercial/privacy-at-a-glance-draft.md` on `main`. The number is the line.

| Where | The sentence today | What is wrong | Use instead | Mark | Owner? |
| --- | --- | --- | --- | --- | --- |
| 38 | "Other students cannot see your child's grades or work." | **False.** Same as P-22. | Use the P-22 wording. | [CODE] | Yes |
| 42 | "and only when the teacher sends it:" | **Too wide.** Classroom scores and conduct reports can be sent on a timer after the teacher sets them up. | "Only to systems your school district already uses, after a teacher or the district sets it up:" | [CODE] | No |
| 62 | "You cannot see other teachers' students." | **Too wide.** A former teacher keeps access to some of a student's records. | "The class pages show the students you teach now. A former teacher keeps access to some of a student's records." | [CODE] | Yes |
| 68 | "or Google's Gemini for Honors repairs" | **Out of date.** That tool is off on `main`. | Take out the words about Gemini. | [CODE] | No |

## Outside services page

This is the page a district's privacy officer will check first.

File: `docs/commercial/subprocessors-and-data-flows.md` on `main`. The number is the line.

| Where | The sentence today | What is wrong | Use instead | Mark | Owner? |
| --- | --- | --- | --- | --- | --- |
| 13 | "Nothing else stores them." | **False.** Copies also sit in the browser on a device, in files teachers download, and in the district's own systems. | "Google is the only company that stores the records for us. Copies can also be on a user's device, in files a teacher downloads, and in district systems the data was sent to." | [CODE] | No |
| 14 | "Google Analytics is configured with an id but is never switched on" | **Out of date.** The id was removed on 11 December. | "Google Analytics is not configured." | [CODE] | No |
| 15 | "two providers are used today" | **Out of date.** Gemini is off on `main`. **Lesson import is missing.** | "One AI company, OpenAI, is used on `main` for teacher help. A second path, to Google's Gemini, is built and turned off." | [CODE] The live setting: [NOT VERIFIED] | No |
| 16 | "and all started by a teacher:" | **Too wide.** The server also sends Classroom scores and conduct forms on a timer. | "each set up or started by a teacher. After that, Classroom scores and conduct forms can be sent automatically." | [CODE] | No |
| 23 | "Nothing was found going to a service that is not on this list." | **Out of date.** Lesson import was added later. It uses a listed company for a use this page does not describe. | Add the lesson import text below, then date the sentence. | [CODE] | No |
| 59 | "The file is lesson notes." | **Out of date.** The same storage also holds PDFs uploaded for lesson import, when that is on. A teacher could upload one with student information. | "Lesson notes, and PDFs a teacher uploads for lesson import (off today). The program puts no student records in them." | [CODE] | No |
| 89 | ""Build inside MathMaster": drafting a whole assignment" | **Incomplete.** Lesson import is not named. | Add: "drafting questions from a PDF a teacher uploads (built, off for every district)." | [CODE] | No |
| 94 | "Exactly one piece of text per request, built in the teacher's browser" | **Too wide.** For lesson import the server builds the text from the uploaded PDF, and may ask up to three times. | Start with: "For the five uses below,". Then add the lesson import text. | [CODE] | No |
| 112 | "counts and status only" | **Too wide.** Lesson import keeps the PDF, the teacher's note and the draft for 30 days. | Add: "Lesson import is different: it keeps the PDF, the note and the draft for 30 days." | [CODE] | No |
| 175 | "The script proves the **list of services** is complete." | **Too strong.** It finds addresses written in the code. It cannot find a new use of a service already on the list. That is how lesson import was missed. | "The script finds every outside address written in the code. It cannot see a new use of a service already listed." | [CODE] | No |

## Data map

This page is made by a script. Change the notes in `scripts/lib/districtDataMapNotes.mjs`, not the page.

| Where | The sentence today | What is wrong | Use instead | Mark | Owner? |
| --- | --- | --- | --- | --- | --- |
| `aiLessonImports` | "Kept 30 days, then the file and the record are deleted." | **Contradicts itself.** The "Kept how long" box in the same row says there is no automatic expiry. A daily job does delete them (`purgeExpiredLessonImports`). | In that box: "30 days, then deleted by a scheduled job." | [CODE] | No |
| Stored files | "Lesson-notes PDFs a teacher publishes to Google Classroom are kept as files" | **Incomplete.** It leaves out PDFs uploaded for lesson import. | Add: "PDFs uploaded for lesson import, kept 30 days." | [CODE] | No |
| Outside AI services | "Student records are not." | **Too strong.** A teacher can type or upload student information. | "The program does not add student records. It cannot stop a teacher from typing or uploading them." | [CODE] | No |

## Export and deletion page

File: `docs/commercial/data-export-and-deletion.md` on `main`. The number is the line.

| Where | The sentence today | What is wrong | Use instead | Mark | Owner? |
| --- | --- | --- | --- | --- | --- |
| 15 | "Nothing is deleted that was not handed back first." | **Unprovable.** The tool checks that a full export exists. It cannot know that the district received it. | "Nothing is deleted unless a complete export was made first. A person must confirm that the district has it." | [CODE] | No |
| 22 | "145 of the platform's 159 collections" | **Out of date.** The data map now says 156 of 170. | "156 of 170", or leave the number to the data map. | [CODE] | No |
| 73 | "the fingerprint of the export that was handed back first" | **Unprovable.** Same as line 15. | "the fingerprint of the export made first". **The printed certificate uses the same words and needs the same fix.** | [CODE] | No |
| 81 | "has no "contract ended on" field yet" | **Out of date.** The field exists (`endedAt`, `functions/shared/districtRecord.mjs`). | Take the bullet out. | [CODE] | No |
| 93 | "lesson-notes PDFs a teacher published to Google Classroom" | **Incomplete.** The separate file tool looks only at lesson notes, not at lesson import PDFs (`scripts/lib/districtAccountPurge.mjs`). | Add a row: "PDFs uploaded for lesson import: deleted after 30 days, not by the tool." | [CODE] | No |

## Security overview

A district's IT director is the reader.

File: `docs/security/security-overview.md` on `main`. The number is the line.

| Where | The sentence today | What is wrong | Use instead | Mark | Owner? |
| --- | --- | --- | --- | --- | --- |
| 13 | "Nobody reads or writes anything without signing in." | **Too wide.** Two things need no sign-in: the page that says which version is running, and a lesson-notes PDF for anyone holding its link. | "Student records cannot be read or changed from a browser without signing in." | [CODE] | No |
| 14 | "A teacher sees only the students in classes they teach. A student sees only their own record." | **Too wide.** A former teacher keeps access to some of a student's records. Classmates can see a Class Points announcement. | "The student list and gradebook show a teacher the students they teach now. A former teacher keeps access to some of a student's records. A student opens only their own record." | [CODE] | Yes |
| 18 | "only a commit that passed those checks on the main branch can be released" | **Too wide.** A person can override the check, and the override is printed. | "The release tool refuses a commit that has not passed, unless a person overrides it. The override is printed." Drop the number of tests, which keeps changing. | [CODE] | No |
| 23 | "now runs 187 functions" | **Out of date.** The test now says 202. | Take the number out. | [CODE] | No |
| 27 | "is not recorded anywhere in the repository" | **Out of date.** It was recorded on 12 December: recovery to any point in the last 7 days is on, daily backups are off. | "The database can be restored to any point in the last 7 days, as recorded on 12 December. Daily backups were off that day. No restore has been practised." | [RECORD] Today's setting: [NOT VERIFIED] | Yes: check the console |
| 29 | "No automated scanning of software dependencies" | **Out of date.** The nightly check now runs on `main`. Its last three runs passed, the latest on 22 December. | "A nightly check looks for published problems in the packages we use." | [CODE] | No |
| 36 | "Cloud Storage (lesson PDFs only)" | **Incomplete.** See lesson import. | "Cloud Storage (lesson PDFs, including those uploaded for lesson import when it is on)" | [CODE] | No |
| 104 | "**Administrator actions**" | **Too wide.** Some administrator changes are not logged. | "Many administrator actions". The leader guide already says this well. | [RECORD] audit nine | No |

## Security questionnaire

File: `docs/commercial/security-questionnaire-answers-draft.md` on `main`. The number is the line.

| Where | The sentence today | What is wrong | Use instead | Mark | Owner? |
| --- | --- | --- | --- | --- | --- |
| 23 | "United States." | **Unproven.** The server code runs in the United States. The database location has not been written down. | "Server code: United States. Database: [read it in the console]." | [CODE] and [NOT VERIFIED] | Yes |
| 34 | "depend on tools that are queued and not built" | **Out of date.** The tools are built and tested on made-up data. They have never been used on real data. | Say exactly that. | [CODE] | No |
| 58 | "errors shown to users carry no internal detail" | **Unprovable.** I found no test that covers every error. | Take these words out. | [NOT VERIFIED] | No |
| 86 | "nothing scans them for known vulnerabilities" | **Out of date.** The nightly check runs. | "A nightly check finds published problems. There is no written policy for how fast we fix them." | [CODE] | No |
| 96 | "no data is kept on company media" | **Unprovable.** Exports, downloads and the browser all put data on a computer. | "Policy, not yet in force: no student data on company computers except a district's own export, encrypted." | [NOT VERIFIED] | Yes |
| 188 | "off for a new district; with it off the server sends nothing to either provider" | **Too wide.** The second half is true. The first half needs district sign-ins, which are not switched on. | "AI can be turned off for a district. A new district must be checked before it starts." | [CODE] | No |
| 196 | "Stored only with Google (Firebase)." | **Too wide.** Same as the outside services page, line 13. | "Google is the only company that stores it for us." | [CODE] | No |

## Policies, checklist and claims ledger

| Where | The sentence today | What is wrong | Use instead | Mark | Owner? |
| --- | --- | --- | --- | --- | --- |
| Retention policy, 11 | "Nothing is kept "just in case"." | **Too wide.** Most student records have no end date during a contract, even after a student leaves. | "Most records are kept until the contract ends or the district asks for deletion." | [CODE] | Yes: a time limit for students who left |
| Staff access policy, 19 | "Its changes are written to an audit log" | **Too wide.** Some are not. | "Many of its changes are written to an audit log" | [RECORD] audit nine | No |
| Sales checklist, 39 | "Not stated. No rehearsed restore." | **Out of date.** See the security overview, line 27. | Use that wording. | [RECORD] | No |
| Claims ledger, P2 | "No function sets a region" | **Out of date.** The code now names `us-central1`. | "The server code runs in us-central1. The database location is a console setting." | [CODE] | No |
| Claims ledger, P9 | "It leaves Test Cycle records and plans" | **Out of date.** Deletion now removes those. It keeps contact logs, family messages, conduct records, account merges and audit entries. | Use the data map's words. | [CODE] | No |
| Claims ledger, P6 | "teachers are told not to type student inf" | **False.** No screen says so. | "MathMaster does not check what a teacher types." | [CODE] | Yes: add the warning to the screen |

## Accessibility reports

Neither may go to a district yet, and both say so. The [accessibility map](20-accessibility-rule-map.md) has the full list of gaps.

| Where | The sentence today | What is wrong | Use instead | Mark | Owner? |
| --- | --- | --- | --- | --- | --- |
| Conformance report, 22 | "It runs in a browser on Chromebooks, laptops, tablets and phones" | **Unproven.** Tests cover a laptop size and a phone size in Chromium. No tablet and no Safari. | "Tested in Chromium at laptop and phone sizes. Not tested on iPad or in Safari or Firefox." | [CODE] | No |
| Conformance report, 55 | "an automated check that already runs on every change to the product" | **Too wide.** A change runs the browser checks for the areas it touches. The full set runs on `main` or when asked for. | "an automated check that runs on `main`, and on a change that touches that area" | [RECORD] | No |
| Conformance report, whole | "Measured at commit `57734fe4`" | **Out of date.** The product has changed many times since 12 December, when this draft was last edited. | Measure again on the released version before signing. | [CODE] | Yes: the reviewer |
| Conformance report, whole | "Every "Supports" below" | **Incomplete.** The report does not cover PDFs we make, or lessons a teacher brings in. | Add: "This report does not cover PDF files or content that teachers add." | [RECORD] page 20 | No |
| October report, 33 | "laptops, iPads and phones" | **Unproven.** No iPad was used. | Same as above. | [CODE] | No |
| October report, 109 | "in the dark theme it reports 4" | **Out of date.** The list of accepted dark-theme failures is now empty. | Take the four out after measuring again. | [CODE] | No |

## Text to add to the outside services page

**Lesson import** (called "Create from my lesson"). Everything here is [CODE] unless marked.

> **Lesson import. Built, and off for every district.** A teacher uploads a lesson as a PDF. MathMaster's server reads the text and removes email addresses, web links, phone numbers, ID numbers and lines that label a name. It then sends the cleaned text, the course and the teacher's note to OpenAI, which drafts questions. **The note is sent as typed. It is not cleaned.** The teacher reviews them.
>
> **The cleaning is not perfect.** It can miss a name in an ordinary sentence. Teachers should not upload a file, or type a note, with student information in it.
>
> **Kept for 30 days:** the PDF, the note and the draft. Then a scheduled job deletes them. MathMaster also keeps a record of the size and cost of each request, without its text.

Where: `functions/lib/lessonDraftRun.js`, `functions/lib/lessonModelClient.js`, `functions/shared/lessonRedaction.mjs`, `functions/lessonImportFunctions.js`. The switch is `aiLessonImport` in `functions/shared/districtServerFeatures.mjs`.

**What is missing about OpenAI.** Four facts are not in the repository, and only the owner can find them:

| Question | Why a district asks | Mark |
| --- | --- | --- |
| Which account and plan is the key on? | The terms depend on it | [NOT VERIFIED] |
| Which terms were accepted, and when? | The agreement needs terms at least as strict as ours | [NOT VERIFIED] |
| How long does OpenAI keep what we send? | Our code asks it not to store the answer (`store: false`). That is not the same as keeping nothing. | [CODE] for the setting, [NOT VERIFIED] for the rest |
| In which country is it processed? | The agreement asks where data goes | [NOT VERIFIED] |

**Before turning lesson import on:** save the terms, add this text, put it in Exhibit A, clean the note the same way as the file, and show the warning on the upload screen. No upload screen exists on `main` yet [CODE].

## Corrections to our own earlier pages

- [wording-changes.md](wording-changes.md) and [page 09](09-ai-companies-and-google.md) proposed "teachers are told not to type them in". **No screen says that** [CODE]. Use "MathMaster does not check what a teacher types" until one does.
- Page 09 called Google's AI the most urgent item. On `main` it now has two locks, both off [CODE]. Whether that version is live is [NOT VERIFIED].
- The signing pack said the code calls OpenAI and Gemini. It is corrected.

## Not verified

- What the live site is running, and any setting held in the database or the console.
- The school's own use: what teachers really type into notes.
- The made-up numbers and pictures in the guides, which another check covers.
