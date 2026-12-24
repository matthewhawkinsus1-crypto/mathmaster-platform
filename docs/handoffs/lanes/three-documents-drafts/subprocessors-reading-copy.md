# Where data goes (the subprocessors page): reading copy for the owner

**This is a draft for the owner. It is not legal advice, and nobody who wrote it is a lawyer.** Nothing here is approved, sent or merged. The patch is `slice-patches/DOC-SUBPROCESSORS.patch`.

- **Today's words:** `docs/commercial/subprocessors-and-data-flows.md` on `main` at `df50a21a8c9c63e1d60e53d56339f216e6e459f3`. The same file, byte for byte, is on `claude/lane-public-pages` (`6ecf4c27c289`) and `claude/district-platform-phase2` (`3721b7f24ae0`).
- **How to read it:** Part 1 is the short answer. Part 2 is the page with every new or changed sentence marked. Part 3 shows the old sentence beside each new one, with the file and line behind it. Part 4 lists what the code sends to each service. Part 5 has the questions for you, and Part 6 what could not be checked.
- **[NEW 4]** starts a sentence that was not on the page. **[CHANGED 4]** starts one whose words changed. The number is its row in Part 3. The patch holds the same words without the marks.
- Nothing was called: every line comes from reading the code.

## Part 1. The short answer

**The page's list of services is right. No service receives data that the page does not name.** What was wrong or missing is what is sent, when, and which services are on.

**What the page names that the code does not use today**

1. **Google Gemini.** The page said any teacher can start it. It ships off, behind two locks.
2. **A Google Analytics id.** The page said one is configured. It was removed, and a test keeps it out.

**What the code does that the page left out**

1. **"Create from my lesson"** (off for every district in the code, with no screen): a teacher's lesson PDF is stored at Google, and its text goes to OpenAI after code takes out names it recognises.
2. **Three flows run without a teacher's press each time:** Classroom grades, the district's conduct form, and gradebook scores once a teacher turns on automatic sync.
3. **Staff data:** the page listed only students' data.
4. **A teacher's password-reset email** is sent by Google's sign-in service.
5. **The principal's report** in the email draft names several students at once.
6. **Web links a teacher adds** to a student's supports open other companies' sites.

**Where the page said more than the code does**

1. A test was said to hold every AI request. It holds two of the six.
2. Google sign-in was called a profile setting. The setting exists, but no sign-in code reads it.
3. "Nothing else stores them": grades sent to Classroom or the gradebook stay there.

## Part 2. The page, with every new or changed sentence marked

<!-- the page starts here -->

# Where data goes: outside services and data flows

**[CHANGED 1]** **Status:** DRAFT for the owner and counsel. It is not legal advice, and nobody who wrote it is a lawyer. Written 2026-12-10; read again against the code on `main` at `df50a21a8c9c` on 2026-12-24.
**Who this is for:** a district's privacy officer or IT director, and whoever fills in Exhibit A and B of a privacy agreement.
**How it was made:** the list of services is produced by a read-only script that reads the program code (`node scripts/list-outbound-services.mjs`; **[CHANGED 2]** its output of 2026-12-12 is in [`generated/outbound-services.md`](../../../commercial/generated/outbound-services.md); run again on 2026-12-24 it named the same services). What each service receives was read by hand, with the file and line given. A test (`tests/platform/outboundServices.test.mjs`) fails if the code names an outside address that is not in the script's catalogue, or a service that is not in this document.

Line numbers are those of the day of writing and will drift; the function named beside each is the lasting reference.

---

## The conclusions first

1. **All student records are stored in one place: Google's Firebase / Google Cloud**, in the platform's own project. **[CHANGED 3]** The platform keeps its own records nowhere else. **[NEW 3]** Copies it has sent out, such as a grade in Google Classroom, stay in the system they went to (section 2). **[NEW 3]** Work a student has not sent yet waits on the student's own device.
2. **No advertising, analytics, tracking or error-reporting service receives anything.** The code contains none. **[CHANGED 4]** The web app carries no Google Analytics id, and a test fails if one comes back (`tests/platform/siteClaimsNoTracking.test.mjs:27-33`, `:60-64`); the browser loads only Firebase's sign-in, functions and database modules (`src/firebaseApp.js:22-24`, `src/firebase.js`). Crash counts go to the platform's own database, with no student identity (`functions/shared/crashReport.mjs:13-31`).
3. **[CHANGED 5]** **AI: one provider, OpenAI, is used today, for teachers writing assignments.** **[NEW 5]** Code for a second, Google Gemini, is present and is off unless an operator turns it on (section 3). **[CHANGED 5]** Claude (Anthropic) is planned to replace both (owner's direction, 2026-12-11; not built). **[CHANGED 5]** **No student record is sent to an AI provider by the program.** What is sent is the lesson plan a teacher typed, the assignment's questions, and the teacher's free-text instruction. **[CHANGED 6]** The program never reads a roster, a grade, a student's work or an accommodation into an AI request. **[NEW 6]** Tests hold that for two of the requests (repairing one question, and drafting from a lesson PDF); the others were checked by reading the code. **One honest limit:** a teacher can type anything into the free-text box, including a student's name, and the server does not screen it. **A district can now turn AI off:** the switch `aiAssist` is off for a new district and on for the current one; with it off, the server refuses before anything is sent. See section 3.
4. **[CHANGED 7]** **Student data does leave the platform in five ways, all to systems the district itself already uses.** **[NEW 7]** A teacher sets up or starts each one. **[NEW 7]** After that, three run without another press: grades to Google Classroom, conduct reports to the district's form, and, when a teacher has turned on automatic sync, scores to the gradebook:
   - grades and assignments to **Google Classroom**, through the teacher's own Google account;
   - grades to the **district gradebook** (TEAMS), typed in by a browser extension in the teacher's own signed-in tab;
   - family messages through the **district messaging system** (SchoolStatus) and the gradebook's email, the same way;
   - discipline incidents (student ID, first and last name, class period, violation) to **the district's own Google Form**;
   - **[CHANGED 8]** an email draft opened in the teacher's **own school mailbox** (Outlook on the web, or the mail program on the teacher's device if they choose that).
   Each of these is a switch or a connector in the district's profile, off for a new district unless its profile turns it on, except the email draft, which is core.
5. **A district has not been told about any of this in writing yet**, because no agreement exists. This document is the list an agreement needs. Nothing was found going to a service that is not on this list.

---

## A picture of the flows

Drawn from the conclusions above and the tables below; it adds nothing they do not say. Solid arrows carry student data; dotted arrows carry none. **[CHANGED 9]** Every arrow leaving the platform is set up or started by a teacher, and each except the email draft is a switch or a connector a district's profile can leave off.

```mermaid
flowchart LR
  subgraph People["People"]
    S["Students"]
    T["Teachers"]
  end
  subgraph Google["Google Firebase / Google Cloud: the only place records are stored"]
    P["MathMaster: sign-in, database, server code, lesson-notes files"]
  end
  S -->|"sign-in, work, answers"| P
  T -->|"classes, assignments, grades"| P
  GS["Google sign-in"] -->|"email, name, account id"| P
  P -->|"assignments and each student's grade (teacher's own Google account)"| GC["Google Classroom and Drive"]
  GC -->|"course list and class roster"| P
  P -->|"student ID, name, period, violation"| GF["The district's own Google Form"]
  P -->|"scores and family messages, typed by the extension in the teacher's own signed-in tab; the servers never contact these systems"| DG["District gradebook and messaging system"]
  DG -->|"attendance and gradebook averages, read the same way"| P
  P -->|"a filled-in email draft"| OL["The teacher's own school mailbox"]
  P -.->|"lesson plan, questions, teacher's typed note, built in the teacher's browser and passed on unchanged: no student record from the program"| AI["AI provider today: OpenAI (Google Gemini: built, off; planned: Claude, from Anthropic)"]
```

Two things the picture cannot show (conclusion 3): the AI text is not screened, so a teacher's own note goes as typed; and the AI arrow exists only in a district whose `aiAssist` switch is on.

## 1. The one place records are stored

| Scanner id | Service | What it is for | Student data? | Where processed | Can a district turn it off? |
| --- | --- | --- | --- | --- | --- |
| `firebase` | Firebase and Google Cloud: Authentication, Cloud Firestore, Cloud Functions, Hosting, Secret Manager, Cloud Logging | The platform itself: sign-in, the database, the server code, the web site. | **Yes, all of it.** Names, district-issued student numbers, class and teacher, grades, answers and work, attempt history, learning-support settings (IEP / 504 / emergent-bilingual supports and accommodations), attendance read from the gradebook, discipline incidents, records of contact with families, sign-in PINs (stored only as salted scrypt hashes, `functions/lib/auth.js:134-150`). **[NEW 11]** **It also holds staff data:** teachers' names and school email addresses, the Google account a teacher connected to Classroom and the permission that goes with it, and a log of administrators' actions. **[NEW 11]** **A visitor who has not signed in** loads the web page from Google's hosting; the page itself loads no script or style sheet from any other company. | **[CHANGED 12]** Server code runs in Google's `us-central1` region (United States): the code states that region, and a test holds it for every function (`functions/index.js:63-64`; `tests/platform/functionsRegion.test.mjs:29`). **The database's location is set once in the Firebase console and is not recorded in the repository: the owner must read it there and write it down.** | No. It is the platform. A district that needs physically separate storage gets its own Google project (strategy document, area 8); that is possible but not offered as standard. |
| `firebase-storage` | Cloud Storage for Firebase | Holds the lesson-notes PDF a teacher generates to attach in Google Classroom (`functions/classroomFunctions.js:1197-1250`). **[NEW 13]** Built and switched off for every district: the lesson PDF a teacher uploads for "Create from my lesson", up to 10 MB, deleted with its record after 30 days or when the teacher discards it (`functions/lib/lessonImportStore.js:7-11`, `functions/shared/aiLessonImportPolicy.mjs:12-17`). | **No.** The file is lesson notes. Note: it is reached by a long unguessable link, and anyone who is given the link can open it. **[NEW 14]** An uploaded lesson PDF holds whatever the teacher put in it. | Same project. Bucket location not recorded in the repository. | Yes, by not using the Classroom connector. |

**[CHANGED 15]** Google is the one company that **stores** the district's data on the platform's behalf, so it is a **subprocessor** in the sense a privacy agreement uses. **[NEW 15]** OpenAI also processes text for the platform: what a teacher sends it (section 3). *For counsel: whether the Google Cloud and Firebase terms the owner has accepted (including the data processing addendum) satisfy the agreement's subprocessor clause needs to be confirmed; the repository cannot show which terms were accepted.*

## 2. A district's own systems, reached because the district uses them

These are not vendors the platform chose. They are the district's own systems; **[CHANGED 16]** the platform passes data to them because a teacher asked for it or set it up. *For counsel: whether these belong in the agreement's subprocessor list or are simply "integrations at the district's direction" is a legal characterisation.*

| Scanner id | Service | What is sent, and how | Student data? | Evidence | Can a district turn it off? |
| --- | --- | --- | --- | --- | --- |
| `firebase` (sign-in) | **Google sign-in** | A teacher or student signs in with a Google account. **[CHANGED 17]** Google tells the platform the account's email, name and id, and the address of its picture. **[CHANGED 17]** The platform sends Google nothing about the student. **[NEW 17]** A teacher who signs in with a password can ask for a reset: the address they typed goes to Google's sign-in service, which sends them the email. **[NEW 17]** The Firebase sign-in library can also load Google's own sign-in script in the browser. | Reads the student's school email and name. | `src/auth/authService.js:137-172` | **[CHANGED 18]** Students can use ID and PIN instead. **[CHANGED 18]** There is no working switch for it today: a district's profile has a sign-in setting, but no sign-in code reads it. |
| `google-classroom-drive` | **Google Classroom and Drive**, through each teacher's own Google account (the teacher grants permission once; the permission is held per teacher) | Sent: assignment posts, materials and topics; **each student's grade** for a posted assignment; lesson files saved to the teacher's Drive. **[NEW 19]** Once an assignment is posted, the server sends its grades by itself when they change, through a queue that runs every minute. Read: the teacher's course list and **rosters (student names and email addresses)**. **[NEW 20]** The email address of the Google account a teacher connects is read when they connect it, and kept. | **Yes:** grades out, roster names and emails in. | Permissions asked for: `functions/lib/classroom.js:46-52`. Roster read: `:376-392`. Grade write: `:608-625`. Drive files: `functions/lib/driveResources.js`. | Yes. Classroom is a connector (`lms`), and the platform default is "no LMS" (decision D3). A teacher who never connects sends nothing. Classroom is also behind the switch `lmsSync`: with it off, the server's Classroom functions refuse, its scheduled Classroom jobs do nothing, and the Classroom screens are not shown (`functions/shared/districtFeatures.mjs:34`; on for the current district, `functions/shared/districtProfileData.mjs:158`). |
| `google-forms` | **The district's own Google Form** for conduct reports | The server posts one form response per student per class per day: **student ID, first name, last name, class period, violation categories** (`formResponseBody`, `functions/shared/disciplineTracker.mjs:356-366`; sent at `functions/lib/disciplineFormBatch.js:225-237`). **[NEW 21]** A teacher's tap records the violation; a job that runs every ten minutes of the school day sends the form. **[NEW 21]** The server first reads the form, to check that it has not changed. | **Yes.** | as cited | Yes, twice over: the discipline tracker is a switch (`disciplineTracker`), and the form is a setting of it, `disciplineForm`, which is empty (no form) for a new district (`functions/shared/districtProfile.mjs:118`). With no form the tracker records and messages families and posts nowhere. The current district's form is in its profile data (`functions/shared/districtProfileData.mjs:128-129`). |
| `district-gradebook-frontline-teams` | **The district gradebook (TEAMS)**, reached only by a Chrome extension working in the teacher's own signed-in gradebook tab. The platform's servers never contact the gradebook and hold no gradebook password. | Sent: assignment columns and **each student's score**, matched by district student number; family emails a teacher queues (failure notices), sent with the gradebook's own "email parents". **[NEW 22]** If a teacher turns on automatic sync in the extension, it sends scores every 30 minutes from 6 am to 10 pm Central without another press. Read: **posted attendance**, and the gradebook's averages for the student gradebook view. | **Yes**, both directions. | `extensions/mathmaster/README.md`; server planning `teamsSyncStep` (`functions/gradingFunctions.js:4761`); notices `functions/lib/teamsNoticeOutbox.js:1-30` | Yes. Four switches: `gradebookSync`, `studentGradebookView`, `attendanceMirror`, `failureNotices` (`functions/shared/districtFeatures.mjs:25-28`). The server refuses when a switch is off (decision D6). |
| `district-messaging-schoolstatus` | **The district's family messaging system (SchoolStatus)**, reached the same way: the extension, in the teacher's own signed-in tab, one message at a time while the teacher watches. | Sent: the text of a message to a student's family, addressed by the student's district number. | **Yes.** | `functions/lib/familyMessageOutbox.js:1-32` | Yes: switch `familyMessaging`. |
| `microsoft-outlook` | **The teacher's own school mailbox (Outlook on the web)** | The platform builds a link that opens a new email, already filled in, in the teacher's mailbox. The teacher reviews and sends it. The platform itself sends no email and holds no family email address (`functions/shared/familyOutreachDistrict.mjs:59-68`). | **Yes, in the draft's text** (what the teacher is telling a family or a principal). It passes from the teacher's browser to the teacher's own mail account. **[NEW 23]** The report to a principal names every student with repeated violations in the teacher's classes, with their ID, dates, and family contacts. | `functions/shared/disciplineTracker.mjs:602-610`; `src/platform/teacher/familyOutreachModel.js:171-174` | The address it opens is a district setting; "Message a family" by email is core (decision log, section 5). |

## 3. AI used for writing assignments (the part that matters most)

**Planned: Claude (Anthropic) replaces OpenAI and Gemini.** By the owner's direction of 2026-12-11 (02:18 UTC), recorded as `owner-decisions.md` question 46, MathMaster is replacing OpenAI and Google Gemini with Claude, from Anthropic, for the platform's own AI calls and direct integrations. **[CHANGED 24]** **Not built:** today the code calls OpenAI (`functions/lib/assignmentAi.js`) and still contains the Gemini call, which is off (`functions/lib/geminiAssignmentAi.js`; the table below); nothing in `functions/` or `src/` calls Anthropic. Until the change ships, this section describes what runs; the agreement and the questionnaire name what runs, with Anthropic as the planned replacement. When it ships:

- **What is sent should not change**, only where it goes: the same lesson plan, questions and teacher's typed note, built in the teacher's browser, with no student record from the program ("What is sent", below). Re-read that section against the new code on the day; the outbound-services scanner (section 7) will show the new service and the removal of the old two.
- **The district switch `aiAssist` stays the one way to turn it off**, for the new provider as for the old.
- **Anthropic's terms, as Anthropic's own pages state them (read 2026-12-11; FOR COUNSEL, to be confirmed against the Commercial Terms and the data processing addendum the account accepts):** inputs and outputs of its commercial products, the API included, are not used to train its models by default, unless the customer reports feedback or opts in ([privacy.claude.com, "Is my data used for model training?"](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training)); under the commercial terms Anthropic acts as a processor for the customer ([privacy.claude.com, "Does Anthropic act as a data processor or controller?"](https://privacy.claude.com/en/articles/9267385-does-anthropic-act-as-a-data-processor-or-controller)). **Retention is not settled by those pages:** Anthropic's pages describe a standard retention period for API data and a zero-data-retention arrangement for eligible accounts and models, and they do not all say the same thing about the default ([docs.anthropic.com, "API and data retention"](https://docs.anthropic.com/en/docs/build-with-claude/zero-data-retention)). The owner confirms which arrangement the account has and keeps a dated copy (question 25, now for the Anthropic account).
- **The copy-and-paste route** (below) is not affected: it names ChatGPT, Claude and Gemini as tools a teacher may choose, and MathMaster sends nothing on that route.
- **OpenAI's Codex** still reviews code on GitHub. It sees only the repository, never the platform's data (section 4).


| Scanner id | Provider | Used for | Who can start it |
| --- | --- | --- | --- |
| `openai` | **OpenAI** (API at `api.openai.com`) | "Build inside MathMaster": drafting a whole assignment from a teacher's plan; repairing one question; writing lesson notes and Classroom wording for an existing lesson. | Any signed-in teacher in a district whose `aiAssist` switch is on (`requireTeacher` and `requireDistrictFeature("aiAssist")`, `functions/authoringFunctions.js:280-282`), limited per teacher per day. |
| `openai` | **[NEW 25]** **OpenAI**, a second use: built and off | **[NEW 25]** "Create from my lesson": drafting questions from the text of a lesson PDF a teacher uploads. | **[NEW 25]** Nobody today: its own switch, `aiLessonImport`, is off for every district in the code, and no screen offers it (`functions/shared/districtServerFeatures.mjs:14-19`; `functions/lessonImportFunctions.js:88-94`). |
| `gemini` | **Google Gemini API** (`generativelanguage.googleapis.com`) | One narrow job: repairing the Honors-depth part of an assignment. The server refuses any other request (`functions/entry.js:221-223`). | **[CHANGED 26]** Nobody as shipped: the button is not shown, and the server refuses until an operator turns on a platform setting (`src/services/assignmentAiService.js:15-16`; `functions/entry.js:236`; `functions/lib/honorsAiBuilder.js:22-31`). **[CHANGED 26]** Turned on, it would be the same teachers and limits as OpenAI (`functions/entry.js:212-218`). |

### What is sent

Exactly one piece of text per request, built in the teacher's browser and passed through the server unchanged (`functions/authoringFunctions.js:371` and `:386`; `functions/entry.js:219`). There are five places that build it:

| Screen | What the text contains | Built by |
| --- | --- | --- |
| New assignment, "Build inside MathMaster" | The teacher's plan: course, topic, sections and counts, delivery and PDF choices, any directions the teacher typed; plus the platform's authoring rules. | `buildAssignmentCreatorRequest`, `src/components/teacher/assignmentCreatorPlan.js:118`; called at `src/AssignmentIntakeBase.jsx:164-165` |
| Preflight, "Repair with MathMaster AI" | The assignment's title and course, **one question**, the list of problems the checker found, and the teacher's note. | `buildQuestionRepairRequest`, `src/platform/contract/questionRepairRequest.js:11-75`; `src/components/teacher/LessonPreflightModal.jsx:847-853` |
| Question editor, repair | The same, for the question being edited. | `src/AssignmentQuestionEditorBase.jsx:435-441` |
| Preflight, Honors depth (Gemini) | Title, course and the assignment's sections and questions. | `buildHonorsDepthAiRepairRequest`, `src/platform/contract/honorsDepthAiRepair.js:337-362` |
| Preflight, missing notes and Classroom wording | **[CHANGED 27]** The whole assignment, its answers included, and instructions for the notes. | `publishingRepairRequest`, `src/components/teacher/LessonPreflightModal.jsx:1216-1249` |

**[CHANGED 28]** The program adds no teacher name or email, no user id, no class and no school. **[CHANGED 28]** The only other things in the request are the platform's own fixed instructions, the shape the answer must have, and its API key (`functions/lib/assignmentAi.js:110-164`, `:324`; `functions/lib/geminiAssignmentAi.js:31-61`, `:118`).

**[NEW 29]** **"Create from my lesson" (built, off for every district) is different.** **[NEW 29]** There the server reads the text of the PDF a teacher uploaded, takes out what looks like an email address, a link, a phone number, an ID number or a labelled or listed name, and sends the rest with the course, the kind of work and the teacher's note as typed (`functions/lib/lessonDraftRun.js:98-104`; `functions/shared/lessonRedaction.mjs:8-25`; `functions/shared/lessonDraft.mjs:60-74`). **[NEW 29]** The patterns are imperfect: a name in a picture, or an unusual name in running text, is not caught.

### Can a student's name, work or identifier reach the AI provider?

**By the program: no.**
- None of the five builders reads a roster, a grade, a response or a support profile. They take the plan or the assignment's content.
- The server functions that call the providers read no student collection at all. A test asserts this for the repair function and asserts that a roster, a student id, an IEP flag and a grade sitting next to an assignment in memory do not appear in the request (`tests/platform/assignmentAiStudentDataBoundary.test.mjs`). **[NEW 30]** A second test does the same for the lesson-PDF draft (`tests/platform/lessonDraftFunction.test.mjs:320`). **[NEW 30]** No test covers the other requests (the whole assignment, Honors depth, notes and Classroom wording); they were read by hand on 2026-12-24.
- Each request tells the model not to produce student ids, accommodations, IEP / 504 / EB information, grades or attempts (`questionRepairRequest.js:51`; `LessonPreflightModal.jsx:1237`; `honorsDepthAiRepair.js:406`; `authoringContract.js:686`).
- **[CHANGED 31]** What the platform keeps about each AI call is who asked, when, how long the text was, the provider's status, what it cost and, when it failed, the start of the error message. Not the text (`functions/authoringFunctions.js:323-336`, `:350-360`; `functions/lib/aiSpend.js`). **[NEW 31]** A lesson-PDF draft is kept with its import, for 30 days at most.

**By a person: yes, it is possible, and nothing stops it today.**
- The teacher's free-text boxes (the plan's directions, the repair note) go to the provider as typed. A teacher who writes "make this easier for [a student's name], who has an IEP" has sent that sentence.
- An assignment's own text goes too. If a teacher wrote a real student's name into a word problem, it travels with the question.
- The server accepts whatever text a signed-in teacher's browser sends, up to 240,000 characters (`functions/lib/assignmentAi.js:26-37`). It does not look for names or numbers.

**The copy-and-paste route.** Every AI screen also offers "copy the request" so a teacher can paste it into an outside chat tool of their own choosing (for example `src/AssignmentIntakeBase.jsx:147-158`, whose message names ChatGPT, Claude and Gemini). The platform sends nothing in that case; the teacher does, under whatever account they use. The text is the same as above. A district that bans outside AI tools should know the button exists.

### What the providers do with it

- The OpenAI request sets `store: false`, which asks the provider not to keep the response for later retrieval (`functions/lib/assignmentAi.js:154`, `:566`).
- **Not verifiable from the repository, and needs the owner:** which account and which terms each API key belongs to. This matters. Providers publish different terms for paid and unpaid use of their APIs (retention periods, and whether content may be used to improve their products). The owner should confirm, for each key, the plan it is on, the provider's current data-use and retention terms, and where requests are processed, and keep a dated copy. *For counsel: whether AI providers that receive teacher-written text but no student records must be listed as subprocessors, and whether the agreement's wording on AI needs an addition.*

### Can a district turn AI off?

**Yes, since 2026-12-10.** AI assistance is the district switch `aiAssist` (`functions/shared/districtFeatures.mjs:39`). Like every switch it is off unless a district's profile turns it on; it is on for the current district (`functions/shared/districtProfileData.mjs:159`). With it off, all three AI functions refuse after checking who is calling and before anything is read, reserved or sent (`functions/authoringFunctions.js:282`, `functions/entry.js:218`), and the screens do not draw the controls that call them. One switch turns off both providers together. **[NEW 32]** "Create from my lesson" has a switch of its own, off for every district. **[NEW 32]** The platform's operator can also pause all AI at once.

What stays with AI off: the buttons that only copy a request to the teacher's clipboard, for the teacher to paste into an AI tool of their own. MathMaster sends nothing in that case. Whether those buttons should also go for a district that declines AI is an owner's question (`owner-decisions.md`, question 28).

## 4. Things that might look like outside services and are not

| What | The fact | Evidence |
| --- | --- | --- |
| Read-aloud | Uses the speech voice built into the student's own browser or device (`window.speechSynthesis`). The platform sends the text to no service. Some browsers' voices are themselves online voices supplied by the browser's maker; that is a property of the device the district manages, not of the platform. | `src/platform/language/speechText.js:2392-2400` |
| Translation | No machine translation. Translations are written by people or come from built-in language packs. The code says a translation service would be a privacy decision to make first. | `src/platform/language/translationProviders.js:26-29` |
| Crash reports | Off unless the owner turns them on. When on, a device sends a count in a category (build, kind of error, screen type), rebuilt on the server from fixed word lists so a name, an answer or an id cannot survive. Stored in the platform's own database for 30 days. | `functions/shared/crashReport.mjs:13-31`, `:50-58` |
| Calculators, graphing, math entry, PDFs | **[CHANGED 33]** Libraries that run inside the page (MathLive, JSXGraph, mathjs, html2canvas), and one that reads PDFs on the server (pdfjs-dist). **[CHANGED 33]** As MathMaster uses them they contact nothing. **[NEW 33]** MathLive has a read-aloud feature that can use Amazon's voices, but only on a page that loads Amazon's library, and MathMaster loads none. | script output, "Other packages" |
| Links to College Board, ACT, ASVAB pages | Citations in test-preparation content. Nothing is sent unless a person clicks a link. | `src/platform/ccmr/assessmentStandardReferences.js:28-40` |
| Source code and build tooling (GitHub, the npm registry) | Hold the program's code, never production data. The repository's rules forbid real student data in it. | `AGENTS.md` |
| **[NEW 34]** Links a teacher adds to a student's supports | **[NEW 34]** A teacher can list web addresses among a student's supports. **[NEW 34]** If the student clicks one, their browser opens that site; the platform sends it nothing and hides the page the student came from. | `src/components/student/StudentSupportTools.jsx:74-83`; `functions/shared/supportProfileModel.mjs:111-122` |

### Tools that see only the code

These work on the repository on GitHub and never receive the platform's data: no student, teacher or district record, and no production access. They are not processors of district data, and they are listed here so a reviewer can see the line drawn.

- **OpenAI's Codex** reviews pull requests (the GitHub account `chatgpt-codex-connector[bot]`: 99 of the latest 200 review and pull-request comments, read 2026-12-11). It stays after the switch to Claude.
- **StackBlitz's Bolt** also comments on pull requests (`bolt-new-by-stackblitz[bot]`, 38 of the latest 100 pull-request comments, read 2026-12-11).
- **Claude Code sessions** (Anthropic) write and review code on branches of the repository. Their working rule is no production data and no secret (`AGENTS.md`; each lane's brief).

The rule that keeps them code-only is the repository's own: no secret, no real person's data and nothing from production is committed (`AGENTS.md`). The test data in the repository is made up.

## 5. What the repository cannot tell us (the owner needs to find out and record)

1. The location (region) of the Firestore database and the Storage bucket.
2. Which Google Cloud / Firebase terms and data processing addendum are accepted for the project.
3. For each AI key: the account, the plan, the provider's current retention and data-use terms, and the processing location.
4. **[CHANGED 35]** Whether the backup settings are still as the owner recorded them on 2026-12-12: point-in-time recovery on, keeping 7 days, and scheduled backups off (`owner-decisions.md`, question 64). **[CHANGED 35]** The code cannot show it, and it decides how long "deleted" data can still exist.
5. Whether Google sign-in's consent screen is limited to one Google Workspace (tenancy design, section 1.3 F: unverified).
6. **[NEW 36]** What Google, OpenAI and the district's own systems do with what they receive: the code shows only what is sent.
7. Which of the browser extensions teachers actually have installed (decision D4).

## 6. Legal notes (all need counsel's review)

These are what the sources say, collected on 2026-12-10, not legal conclusions.

- **FERPA.** A vendor can be treated as a "school official" if it performs a service the district would otherwise use employees for, is under the district's direct control for the use and maintenance of education records, and uses and rediscloses the information only as the rules on redisclosure allow (34 CFR 99.31(a)(1)(i)(B), 99.33(a); eCFR text as of 2026-11-01). Passing data to a service outside those purposes is what the list above exists to rule out.
- **Texas Education Code, chapter 32, subchapter D.** An operator may not use covered information for targeted advertising, build a student profile except for a school purpose, or sell or rent it (§32.152). A contract with a third party the operator shares covered information with must prohibit the third party from using it for anything but the contracted service, and require reasonable security (§32.153(d)). Deletion on a district's request is due within 60 days unless the contract says otherwise (§32.156). Source: statutes.capitol.texas.gov, read 2026-12-10.
- **COPPA Rule as amended in 2025** (16 CFR Part 312; 90 FR 16918, published 2025-04-22, effective 2025-06-23, general compliance date 2026-04-22). Before releasing children's personal information to a service provider, an operator must determine the provider can protect it and obtain written assurances (§312.8(c)). The FTC did not adopt its proposed school-authorisation provisions; its existing guidance (COPPA FAQ, section N) says a school may consent for parents where the collection is for the school's use and benefit and no other commercial purpose.
- **The standard agreement** (the Student Data Privacy Consortium's National Data Privacy Agreement; Texas version TX-NDPA v1r6 seen in agreements signed in early 2026; a Texas version 2.0 template, approved September 2023, also exists, and which one a district uses is its choice). It requires subprocessor agreements "no less stringent" than the agreement itself and that subprocessors not sell student data (NDPA v2.2 §2.3), and lists the data elements collected in Exhibit B. This document is the raw material for Exhibits A and B.

## 7. Keeping this document true

- Run `node scripts/list-outbound-services.mjs --check` before a release. It exits with an error when the code names an address nobody has classified.
- When the test `tests/platform/outboundServices.test.mjs` fails on a change, that change added an outside address: classify it in `scripts/lib/outboundServices.mjs`, and if it carries data, add a row here.
- The script proves the **list of services** is complete. It cannot prove **what is sent**; that needs a person to read the code again when a service's code changes. Re-read section 3 whenever anything under `functions/lib/assignmentAi.js`, `functions/lib/geminiAssignmentAi.js` **[CHANGED 38]** , `functions/shared/lessonDraft.mjs`, `functions/shared/lessonRedaction.mjs` or the five request builders changes.

<!-- the page ends here -->

## Part 3. Old words and new words, side by side

| # | Old words | New words | What on `main` supports the new words | Why |
| ---: | --- | --- | --- | --- |
| 1 | **Status:** DRAFT for the owner and counsel. Written 2026-12-10 from the code on branch `claude/district-platform-phase2`. | **Status:** DRAFT for the owner and counsel. It is not legal advice, and nobody who wrote it is a lawyer. Written 2026-12-10; read again against the code on `main` at `df50a21a8c9c` on 2026-12-24. | The commit itself. | Says who wrote it, and which code it now describes. |
| 2 | its output on the day of writing is in [`generated/outbound-services.md`](generated/outbound-services.md)). | its output of 2026-12-12 is in [`generated/outbound-services.md`](generated/outbound-services.md); run again on 2026-12-24 it named the same services). | `node scripts/list-outbound-services.mjs --check`, run 2026-12-24: exit 0, no unclassified address; compared with the generated page. | The generated page is twelve days old; the services did not change, only line numbers and counts. |
| 3 | Nothing else stores them. | The platform keeps its own records nowhere else. Copies it has sent out, such as a grade in Google Classroom, stay in the system they went to (section 2). Work a student has not sent yet waits on the student's own device. | `functions/lib/classroom.js:608-625` (a grade is written into Classroom); `src/platform/performance/durableActionOutbox.js:179` (the store on the device). | "Nothing else stores them" was more than the code shows. |
| 4 | Google Analytics is configured with an id but is never switched on (`src/firebaseApp.js:36-39`; the browser loads only Firebase's sign-in, functions and database modules). | The web app carries no Google Analytics id, and a test fails if one comes back (`tests/platform/siteClaimsNoTracking.test.mjs:27-33`, `:60-64`); the browser loads only Firebase's sign-in, functions and database modules (`src/firebaseApp.js:22-24`, `src/firebase.js`). | `src/firebaseApp.js:26-33` (no measurement id); `tests/platform/siteClaimsNoTracking.test.mjs:60-64`. | The id was removed on 2026-12-11; the old sentence says it is still there. |
| 5 | **AI: two providers are used today, for teachers writing assignments, and Claude (Anthropic) is planned to replace both (owner's direction, 2026-12-11; not built, section 3). No student record is sent to either by the program.** | **AI: one provider, OpenAI, is used today, for teachers writing assignments.** Code for a second, Google Gemini, is present and is off unless an operator turns it on (section 3). Claude (Anthropic) is planned to replace both (owner's direction, 2026-12-11; not built). **No student record is sent to an AI provider by the program.** | OpenAI: `functions/lib/assignmentAi.js:6`, `functions/authoringFunctions.js:308`. Gemini off: `functions/lib/honorsAiBuilder.js:22-31`, `functions/entry.js:236`; test `tests/platform/honorsAiBuilderOff.test.mjs:49`. | The page said two providers are used; the Gemini one ships off since the owner's answer AI-12. |
| 6 | The program never reads a roster, a grade, a student's work or an accommodation into an AI request, and a test holds that. | The program never reads a roster, a grade, a student's work or an accommodation into an AI request. Tests hold that for two of the requests (repairing one question, and drafting from a lesson PDF); the others were checked by reading the code. | `tests/platform/assignmentAiStudentDataBoundary.test.mjs:16`; `tests/platform/lessonDraftFunction.test.mjs:320`. | The test covers one of the five builders this page lists, not all of them. |
| 7 | **Student data does leave the platform in five ways, all to systems the district itself already uses, and all started by a teacher:** | **Student data does leave the platform in five ways, all to systems the district itself already uses.** A teacher sets up or starts each one. After that, three run without another press: grades to Google Classroom, conduct reports to the district's form, and, when a teacher has turned on automatic sync, scores to the gradebook: | Classroom: `functions/classroomFunctions.js:3210`, `functions/classroomSectionEntry.js:1556-1566`. Form: `functions/disciplineFunctions.js:439-448`. Gradebook: `extensions/mathmaster/background.js:36`; tests `tests/platform/mathmasterExtension.test.mjs:35`, `:299`. | "All started by a teacher" hid that three of them run on a timer or on a student's new grade. |
| 8 | an email draft opened in the teacher's **own school mailbox** (Outlook). | an email draft opened in the teacher's **own school mailbox** (Outlook on the web, or the mail program on the teacher's device if they choose that). | `src/platform/teacher/familyOutreachModel.js:171-175`; `src/components/teacher/FamilyMessageCreator.jsx:305`. | A teacher can choose the device's mail program; the page named only Outlook. |
| 9 | Every arrow leaving the platform is started by a teacher, and each except the email draft is a switch or a connector a district's profile can leave off. | Every arrow leaving the platform is set up or started by a teacher, and each except the email draft is a switch or a connector a district's profile can leave off. | As the sentence on the five ways above; switches: `functions/shared/districtFeatures.mjs:24-39`. | Same correction as the sentence on the five ways. |
| 10 | AI["AI providers today: OpenAI and Google Gemini (planned: Claude, from Anthropic)"] | AI["AI provider today: OpenAI (Google Gemini: built, off; planned: Claude, from Anthropic)"] | As the sentence on AI above. | Inside the picture, so it carries no mark there. |
| 11 | (nothing: this is new) | **It also holds staff data:** teachers' names and school email addresses, the Google account a teacher connected to Classroom and the permission that goes with it, and a log of administrators' actions. **A visitor who has not signed in** loads the web page from Google's hosting; the page itself loads no script or style sheet from any other company. | Staff: `functions/lib/classroom.js:165`, `functions/functionsCommon.js:674-685`. Visitor: `firebase.json:51`; `tests/platform/siteClaimsNoTracking.test.mjs:66`. | The page listed only students' data. |
| 12 | Server code runs in Google's `us-central1` region (United States): no region is set in code, which is Cloud Functions' default, and the checked-in example configuration uses that region's address (`functions/env.mathmaster-aleks.example:1-2`). | Server code runs in Google's `us-central1` region (United States): the code states that region, and a test holds it for every function (`functions/index.js:63-64`; `tests/platform/functionsRegion.test.mjs:29`). | `functions/index.js:63-64`, `functions-path-admin/index.js`; `tests/platform/functionsRegion.test.mjs:29`. | The region is now set in code; the old sentence says it is not. |
| 13 | (only the line numbers of the old sentence changed) | Built and switched off for every district: the lesson PDF a teacher uploads for "Create from my lesson", up to 10 MB, deleted with its record after 30 days or when the teacher discards it. | `functions/lessonImportFunctions.js:67`, `:101`, `:109`; off: `functions/shared/districtServerFeatures.mjs:14-19`; tests `tests/platform/lessonImportFunctions.test.mjs:210`, `tests/platform/districtServerFeatures.test.mjs:25`. | A second kind of stored file the page leaves out. |
| 14 | (nothing: this is new) | An uploaded lesson PDF holds whatever the teacher put in it. | `functions/lib/lessonImportFiles.js:11` (the server signs an upload address; the file goes up as the teacher made it). | Honest limit of the new kind of file. |
| 15 | Google is the platform's one true **subprocessor** in the sense a privacy agreement uses (a company that stores or processes the district's data on the vendor's behalf). | Google is the one company that **stores** the district's data on the platform's behalf, so it is a **subprocessor** in the sense a privacy agreement uses. OpenAI also processes text for the platform: what a teacher sends it (section 3). | `functions/lib/assignmentAi.js:6`, `:324`. Whether OpenAI must be listed is for counsel; the research on `claude/district-platform-phase2` (`docs/commercial/legal-research/09-ai-companies-and-google.md`) recommends listing every one. | "One true subprocessor" is a legal conclusion the code does not support. |
| 16 | the platform passes data to them when a teacher asks. | the platform passes data to them because a teacher asked for it or set it up. | As the sentence on the five ways, row above. | Same correction: three of them run without a press each time. |
| 17 | Google tells the platform the account's email, name and id. The platform sends Google nothing about the student. | Google tells the platform the account's email, name and id, and the address of its picture. The platform sends Google nothing about the student. A teacher who signs in with a password can ask for a reset: the address they typed goes to Google's sign-in service, which sends them the email. The Firebase sign-in library can also load Google's own sign-in script in the browser. | Picture: `src/auth/AuthProvider.jsx:57`. Reset: `src/auth/authService.js:186-188`, `src/LoginScreen.jsx:126`. Script: read in the published library, `@firebase/auth` 1.13.4 (the version in `package-lock.json`), not in our code. | Left out: the picture address, the password-reset email, and the script the library loads. |
| 18 | Yes: students can use ID and PIN instead; Google sign-in is a profile setting. | Students can use ID and PIN instead. There is no working switch for it today: a district's profile has a sign-in setting, but no sign-in code reads it. | `functions/shared/districtProfile.mjs:72`, `:262`; read only by the connector list, `functions/shared/districtConnectors.mjs:97`. A search of `src/` and `functions/` found no sign-in code that uses it. | The page said more than the code does. |
| 19 | (nothing: this is new) | Once an assignment is posted, the server sends its grades by itself when they change, through a queue that runs every minute. | `functions/classroomFunctions.js:3210`; `functions/classroomSectionEntry.js:1556-1566`. | When it is sent was not said. |
| 20 | (nothing: this is new) | The email address of the Google account a teacher connects is read when they connect it, and kept. | `functions/classroomFunctions.js:517-526`; test `tests/integration/oauthStateSingleUse.test.mjs:86`. | A piece of staff data the page left out. |
| 21 | (nothing: this is new) | A teacher's tap records the violation; a job that runs every ten minutes of the school day sends the form. The server first reads the form, to check that it has not changed. | `functions/disciplineFunctions.js:439-448`; `functions/lib/disciplineFormBatch.js:114-120`, `:225-237`; tests `tests/platform/disciplineFormBatch.test.mjs:99`, `:143`. | When and how it is sent was not said. |
| 22 | (nothing: this is new) | If a teacher turns on automatic sync in the extension, it sends scores every 30 minutes from 6 am to 10 pm Central without another press. | `extensions/mathmaster/README.md:55-59`; tests `tests/platform/mathmasterExtension.test.mjs:22`, `:35`, `:299`. | The page did not say it can run on a timer. |
| 23 | (nothing: this is new) | The report to a principal names every student with repeated violations in the teacher's classes, with their ID, dates, and family contacts. | `functions/shared/disciplineTracker.mjs:581-599`; test `tests/platform/disciplineTracker.test.mjs:350`. | The report carries several students at once. |
| 24 | **Not built:** today the code still calls OpenAI and Gemini (the table below, `functions/lib/assignmentAi.js`, `functions/lib/geminiAssignmentAi.js`), and nothing in `functions/` or `src/` calls Anthropic. | **Not built:** today the code calls OpenAI (`functions/lib/assignmentAi.js`) and still contains the Gemini call, which is off (`functions/lib/geminiAssignmentAi.js`; the table below); nothing in `functions/` or `src/` calls Anthropic. | `functions/lib/honorsAiBuilder.js:22-31`; a search of `functions/` and `src/` for Anthropic's address found none. | Gemini ships off. |
| 25 | (nothing: this is new) | \| `openai` \| **OpenAI**, a second use: built and off \| "Create from my lesson": drafting questions from the text of a lesson PDF a teacher uploads. \| Nobody today: its own switch, `aiLessonImport`, is off for every district in the code, and no screen offers it (`functions/shared/districtServerFeatures.mjs:14-19`; `functions/lessonImportFunctions.js:88-94`). \| | `functions/lib/lessonModelClient.js:18-38`; tests `tests/platform/lessonImportFunctions.test.mjs:297`, `tests/platform/districtServerFeatures.test.mjs:25`. | A use of OpenAI the page leaves out. |
| 26 | Any signed-in teacher in a district whose `aiAssist` switch is on (`functions/entry.js:202-208`), same limits. \| | Nobody as shipped: the button is not shown, and the server refuses until an operator turns on a platform setting (`src/services/assignmentAiService.js:15-16`; `functions/entry.js:236`; `functions/lib/honorsAiBuilder.js:22-31`). Turned on, it would be the same teachers and limits as OpenAI (`functions/entry.js:212-218`). \| | Tests `tests/platform/honorsAiBuilderOff.test.mjs:49`, `:62`, `:116`. | The page said any teacher can start it. |
| 27 | The assignment's content and instructions for the notes. | The whole assignment, its answers included, and instructions for the notes. | `src/components/teacher/LessonPreflightModal.jsx:1239-1240`. | "Content" did not say that the whole lesson goes. |
| 28 | Nothing else goes with it: no teacher name or email, no user id, no class, no school. The only other thing in the request is the platform's own API key ( | The program adds no teacher name or email, no user id, no class and no school. The only other things in the request are the platform's own fixed instructions, the shape the answer must have, and its API key ( | `functions/lib/assignmentAi.js:110-164`, `:324`; `functions/lib/geminiAssignmentAi.js:31-61`, `:118`. | The server also adds its own fixed instructions and the answer's shape. |
| 29 | (nothing: this is new) | "Create from my lesson" (built, off for every district) is different. There the server reads the text of the PDF a teacher uploaded, takes out what looks like an email address, a link, a phone number, an ID number or a labelled or listed name, and sends the rest with the course, the kind of work and the teacher's note as typed. The patterns are imperfect: a name in a picture, or an unusual name in running text, is not caught. | As cited in the text; the limit is stated in `functions/shared/lessonRedaction.mjs:4-6`; test `tests/platform/lessonDraftFunction.test.mjs:95`. | A sixth request, built on the server, that the page leaves out. |
| 30 | (nothing: this is new) | A second test does the same for the lesson-PDF draft (`tests/platform/lessonDraftFunction.test.mjs:320`). No test covers the other requests (the whole assignment, Honors depth, notes and Classroom wording); they were read by hand on 2026-12-24. | `tests/platform/assignmentAiStudentDataBoundary.test.mjs:16`, `:76`; `tests/platform/lessonDraftFunction.test.mjs:320`. | Says exactly what is tested and what is not. |
| 31 | What the platform keeps about each AI call is counts and status only: who asked, when, how long the text was, the provider's status. Not the text (`functions/authoringFunctions.js:178-179`, `:282-296`). | What the platform keeps about each AI call is who asked, when, how long the text was, the provider's status, what it cost and, when it failed, the start of the error message. Not the text (`functions/authoringFunctions.js:323-336`, `:350-360`; `functions/lib/aiSpend.js`). A lesson-PDF draft is kept with its import, for 30 days at most. | Test `tests/platform/assignmentIntegratedAiWiring.test.mjs:122`; draft: `functions/lib/lessonDraftRun.js:137-140`, `functions/shared/aiLessonImportPolicy.mjs:17`. | Cost and the error message are kept too. |
| 32 | (nothing: this is new) | "Create from my lesson" has a switch of its own, off for every district. The platform's operator can also pause all AI at once. | `functions/shared/districtServerFeatures.mjs:14-19`; pause: `functions/authoringFunctions.js:301`, `functions/entry.js:235`; tests `tests/platform/lessonImportFunctions.test.mjs:124`, `tests/platform/honorsAiBuilderOff.test.mjs:75`. | Two switches the page leaves out. |
| 33 | Libraries that run inside the page (MathLive, JSXGraph, mathjs, html2canvas). They contact nothing. | Libraries that run inside the page (MathLive, JSXGraph, mathjs, html2canvas), and one that reads PDFs on the server (pdfjs-dist). As MathMaster uses them they contact nothing. MathLive has a read-aloud feature that can use Amazon's voices, but only on a page that loads Amazon's library, and MathMaster loads none. | `package.json:110-117`; `functions/package.json:21`; `src/platform/math/mathliveRuntime.js:18-19`; MathLive 0.110.0 as published. | Adds the server's PDF reader, and what MathLive could do. |
| 34 | (nothing: this is new) | \| Links a teacher adds to a student's supports \| A teacher can list web addresses among a student's supports. If the student clicks one, their browser opens that site; the platform sends it nothing and hides the page the student came from. \| `src/components/student/StudentSupportTools.jsx:74-83`; `functions/shared/supportProfileModel.mjs:111-122` \| | As cited in the row (`rel="noopener noreferrer"`). | A way a student can reach an outside site that the page did not name. |
| 35 | 4. Whether Google Cloud backups or point-in-time recovery are switched on for the database, and how long they are kept (this decides how long "deleted" data can still exist; see the retention policy draft). | 4. Whether the backup settings are still as the owner recorded them on 2026-12-12: point-in-time recovery on, keeping 7 days, and scheduled backups off (`owner-decisions.md`, question 64). The code cannot show it, and it decides how long "deleted" data can still exist. | `docs/commercial/owner-decisions.md:394` (a record of what the owner said, not a test). | It has been recorded since this page was written. |
| 36 | (nothing: this is new) | 6. What Google, OpenAI and the district's own systems do with what they receive: the code shows only what is sent. | No code can show it. | The limit of reading code. |
| 37 | 6. Which of the browser extensions | 7. Which of the browser extensions |  | Renumbered. |
| 38 | or the five request builders changes. | , `functions/shared/lessonDraft.mjs`, `functions/shared/lessonRedaction.mjs` or the five request builders changes. | `functions/lib/lessonDraftRun.js:104`. | The sixth request has its own files. |

## Part 4. What the code sends, service by service

"On" means on for the current district in the checked-in profile (`functions/shared/districtProfileData.mjs:151-160`). Every optional switch is off for a new district (`functions/shared/districtProfile.mjs:124`; test `tests/platform/districtProfile.test.mjs:26`).

| Service | What is sent, and about whom | When | From | On or off | File and line |
| --- | --- | --- | --- | --- | --- |
| Firebase and Google Cloud | Every record: students, teachers, administrators, families' contact records | All the time | Browser and server | Always on | `src/firebaseApp.js:26-35`; `functions/index.js:63-66` |
| Google's web hosting | A visitor's request for the page | When the site is opened | Browser | Always on | `firebase.json:46-52` |
| Google sign-in | The sign-in itself; back come email, name, id and picture address (student, teacher, administrator) | At sign-in | Browser | Always offered | `src/auth/authService.js:150-172`; `src/auth/AuthProvider.jsx:57` |
| Google's password-reset email | The email address typed (teacher, administrator) | When asked for on the sign-in screen | Browser | Always offered | `src/auth/authService.js:186-188` |
| Cloud Storage: lesson notes | A notes PDF, with the assignment's id and the teacher's account id | When a teacher makes notes for Classroom | Server | `lmsSync`: on | `functions/classroomFunctions.js:1197-1250` |
| Cloud Storage: lesson upload | A teacher's lesson PDF | When a teacher uploads one | Browser, to an address the server signs | `aiLessonImport`: off everywhere | `functions/lib/lessonImportFiles.js:9-13`; `functions/lib/lessonImportStore.js:51-80` |
| Google Classroom | Posts, topics, materials; each student's grade, by their Google id; read back: courses, and rosters with names and emails | On publishing; then when a grade changes | Server | `lmsSync`: on, and only for a teacher who connected | `functions/lib/classroom.js:376-392`, `:442-472`, `:608-625` |
| Google Drive | The notes PDF, in the teacher's own Drive | When notes are made | Server | As Classroom | `functions/lib/driveResources.js:85-136`; `functions/classroomFunctions.js:1276-1287` |
| The district's Google Form | Student ID, first and last name, class period, violations | Every ten minutes of the school day, for violations a teacher tapped | Server | `disciplineTracker`: on, with the district's form in its profile | `functions/shared/disciplineTracker.mjs:356-366`; `functions/disciplineFunctions.js:444-448` |
| The district's gradebook | Scores by student number; emails to families; read back: attendance and averages | When a teacher runs it, or every 30 minutes once turned on | The teacher's own browser tab (extension) | `gradebookSync`, `studentGradebookView`, `attendanceMirror`, `failureNotices`: on | `extensions/mathmaster/README.md:1-60`; `functions/lib/teamsNoticeOutbox.js:3-24` |
| The district's messaging system | One message to a student's family, by student number | One at a time, while the teacher watches | The teacher's own browser tab (extension) | `familyMessaging`: on | `functions/lib/familyMessageOutbox.js:3-24` |
| Outlook, or the device's mail program | A draft: words about a student, or the principal's report | When a teacher opens it; the teacher sends it | Browser | Always on (core) | `functions/shared/disciplineTracker.mjs:603-610`; `src/platform/teacher/familyOutreachModel.js:171-175` |
| OpenAI: writing and repairing | The plan, a question or the whole assignment, and what the teacher typed | When a teacher presses the button | Server | `aiAssist`: on | `functions/authoringFunctions.js:308-316`, `:366-389` |
| OpenAI: administrator's check | A fixed sentence, about nobody | When the administrator runs the check | Server | Administrator only | `functions/lib/assignmentAi.js:549-582`; `functions/authoringFunctions.js:1821-1825` |
| OpenAI: lesson draft | The text of an uploaded PDF, with recognised names removed, and the teacher's note | When a teacher asks for a draft | Server | `aiLessonImport`: off everywhere | `functions/lib/lessonModelClient.js:18-38`; `functions/lib/lessonDraftRun.js:98-118` |
| Google Gemini | An assignment's questions | Never, as shipped | Server | Two locks, both off | `functions/entry.js:236`; `src/services/assignmentAiService.js:15` |
| The student's own browser voice | Words read aloud go to the device, not to a company we chose | When a student presses read aloud | Browser | Always on | `src/platform/language/speechText.js:2392-2400` |


## Part 5. Questions for you

| # | Question | Our recommendation |
| ---: | --- | --- |
| S1 | Do you approve the new words in Part 2? | Yes, then a lawyer reads sections 1 to 3 before a district does. |
| S2 | Should OpenAI be listed as a subprocessor in an agreement, although no student record is sent to it by the program? | Yes: list it. The agreement's word "data" can cover lesson content and what a teacher types (`docs/commercial/legal-research/09-ai-companies-and-google.md`, on `claude/district-platform-phase2`). For the lawyer. |
| S3 | Should Gemini leave the page completely? | Not yet: leave it as "built, off" until its code is removed. Then take it off this page the same day. |
| S4 | Should the unused sign-in setting be made to work, or taken out of the profile? | Make no promise about it until someone asks. The new words tell the truth either way. |
| S5 | May `docs/commercial/generated/outbound-services.md` be made again on `main`? | Yes, by the integrator, with the command at its top. It is from 2026-12-12; the services are the same. |

## Part 6. What could not be checked

- **The live settings.** Whether an operator has turned on Gemini, "Create from my lesson" or the AI pause in the live database is not in the code.
- **The services' side:** what Google, OpenAI and the district's systems keep, where they process it, and which terms were accepted.
- **Where the database and the file storage are.** The code says so (`functions/index.js:61-62`): these are console settings.
- **The backup settings.** Question 64 records what you said on 2026-12-12; nobody checked the console.
- **What the Firebase library loads in a real browser.** It was read in the published package, not watched on a page.
- **The numbers in "Tools that see only the code"** (comments counted on 2026-12-11) were not counted again.
- **The legal notes** (section 6 of the page) were not read again against the law.

## Line numbers corrected, with no change of words

These are corrected in the patch and not marked in Part 2.

| Was | Now |
| --- | --- |
| `functions/lib/auth.js:135-149` | `functions/lib/auth.js:134-150` |
| `src/auth/authService.js:138-162` | `src/auth/authService.js:137-172` |
| Roster read: `:380-389`. Grade write: `:612-618`. | Roster read: `:376-392`. Grade write: `:608-625`. |
| sent at `functions/lib/disciplineFormBatch.js:205` | sent at `functions/lib/disciplineFormBatch.js:225-237` |
| (`functions/shared/districtProfile.mjs:117`) | (`functions/shared/districtProfile.mjs:118`) |
| `teamsSyncStep` (`functions/gradingFunctions.js:4433`) | `teamsSyncStep` (`functions/gradingFunctions.js:4761`) |
| (`functions/shared/districtFeatures.mjs:24-27`) | (`functions/shared/districtFeatures.mjs:25-28`) |
| `functions/authoringFunctions.js:255-257` | `functions/authoringFunctions.js:280-282` |
| (`functions/entry.js:212-214`) | (`functions/entry.js:221-223`) |
| (`functions/authoringFunctions.js:329` and `:344`; `functions/entry.js:210`) | (`functions/authoringFunctions.js:371` and `:386`; `functions/entry.js:219`) |
| `src/components/teacher/LessonPreflightModal.jsx:793-799` | `src/components/teacher/LessonPreflightModal.jsx:847-853` |
| `src/platform/contract/honorsDepthAiRepair.js:337-360` | `src/platform/contract/honorsDepthAiRepair.js:337-362` |
| `src/components/teacher/LessonPreflightModal.jsx:1157` | `src/components/teacher/LessonPreflightModal.jsx:1216-1249` |
| `functions/lib/geminiAssignmentAi.js:33-62` | `functions/lib/geminiAssignmentAi.js:31-61` |
| (`questionRepairRequest.js:50`; `LessonPreflightModal.jsx:1171`) | (`questionRepairRequest.js:51`; `LessonPreflightModal.jsx:1237`; `honorsDepthAiRepair.js:406`; `authoringContract.js:686`) |
| `src/AssignmentIntakeBase.jsx:148-159` | `src/AssignmentIntakeBase.jsx:147-158` |
| (`functions/authoringFunctions.js:257`, `functions/entry.js:208`) | (`functions/authoringFunctions.js:282`, `functions/entry.js:218`) |
| `src/platform/language/speechText.js:2393-2399` | `src/platform/language/speechText.js:2392-2400` |
