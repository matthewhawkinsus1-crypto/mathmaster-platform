# Where data goes: outside services and data flows

**Status:** DRAFT for the owner and counsel. Written 2026-12-10 from the code on branch `claude/district-platform-phase2`.
**Who this is for:** a district's privacy officer or IT director, and whoever fills in Exhibit A and B of a privacy agreement.
**How it was made:** the list of services is produced by a read-only script that reads the program code (`node scripts/list-outbound-services.mjs`; its output on the day of writing is in [`generated/outbound-services.md`](generated/outbound-services.md)). What each service receives was read by hand, with the file and line given. A test (`tests/platform/outboundServices.test.mjs`) fails if the code names an outside address that is not in the script's catalogue, or a service that is not in this document.

Line numbers are those of the day of writing and will drift; the function named beside each is the lasting reference.

---

## The conclusions first

1. **All student records are stored in one place: Google's Firebase / Google Cloud**, in the platform's own project. Nothing else stores them.
2. **No advertising, analytics, tracking or error-reporting service receives anything.** The code contains none. Google Analytics is configured with an id but is never switched on (`src/firebaseApp.js:36-39`; the browser loads only Firebase's sign-in, functions and database modules). Crash counts go to the platform's own database, with no student identity (`functions/shared/crashReport.mjs:13-31`).
3. **AI: two providers are used today, for teachers writing assignments, and Claude (Anthropic) is to replace both (owner's direction, 2026-12-11). It is built and switched off: nothing is sent to it (section 3). No student record is sent to either by the program.** What is sent is the lesson plan a teacher typed, the assignment's questions, and the teacher's free-text instruction. The program never reads a roster, a grade, a student's work or an accommodation into an AI request, and a test holds that. **One honest limit:** a teacher can type anything into the free-text box, including a student's name, and the server does not screen it. **A district can now turn AI off:** the switch `aiAssist` is off for a new district and on for the current one; with it off, the server refuses before anything is sent. See section 3.
4. **Student data does leave the platform in five ways, all to systems the district itself already uses, and all started by a teacher:**
   - grades and assignments to **Google Classroom**, through the teacher's own Google account;
   - grades to the **district gradebook** (TEAMS), typed in by a browser extension in the teacher's own signed-in tab;
   - family messages through the **district messaging system** (SchoolStatus) and the gradebook's email, the same way;
   - discipline incidents (student ID, first and last name, class period, violation) to **the district's own Google Form**;
   - an email draft opened in the teacher's **own school mailbox** (Outlook).
   Each of these is a switch or a connector in the district's profile, off for a new district unless its profile turns it on, except the email draft, which is core.
5. **A district has not been told about any of this in writing yet**, because no agreement exists. This document is the list an agreement needs. Nothing was found going to a service that is not on this list.

---

## A picture of the flows

Drawn from the conclusions above and the tables below; it adds nothing they do not say. Solid arrows carry student data; dotted arrows carry none. Every arrow leaving the platform is started by a teacher, and each except the email draft is a switch or a connector a district's profile can leave off.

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
  P -.->|"lesson plan, questions, teacher's typed note, built in the teacher's browser and passed on unchanged: no student record from the program"| AI["AI providers today: OpenAI and Google Gemini (built, switched off, sent nothing: Claude, from Anthropic)"]
```

Two things the picture cannot show (conclusion 3): the AI text is not screened, so a teacher's own note goes as typed; and the AI arrow exists only in a district whose `aiAssist` switch is on.

## 1. The one place records are stored

| Scanner id | Service | What it is for | Student data? | Where processed | Can a district turn it off? |
| --- | --- | --- | --- | --- | --- |
| `firebase` | Firebase and Google Cloud: Authentication, Cloud Firestore, Cloud Functions, Hosting, Secret Manager, Cloud Logging | The platform itself: sign-in, the database, the server code, the web site. | **Yes, all of it.** Names, district-issued student numbers, class and teacher, grades, answers and work, attempt history, learning-support settings (IEP / 504 / emergent-bilingual supports and accommodations), attendance read from the gradebook, discipline incidents, records of contact with families, sign-in PINs (stored only as salted scrypt hashes, `functions/lib/auth.js:135-149`). | Server code runs in Google's `us-central1` region (United States): no region is set in code, which is Cloud Functions' default, and the checked-in example configuration uses that region's address (`functions/env.mathmaster-aleks.example:1-2`). **The database's location is set once in the Firebase console and is not recorded in the repository: the owner must read it there and write it down.** | No. It is the platform. A district that needs physically separate storage gets its own Google project (strategy document, area 8); that is possible but not offered as standard. |
| `firebase-storage` | Cloud Storage for Firebase | Holds the lesson-notes PDF a teacher generates to attach in Google Classroom (`functions/classroomFunctions.js:1117-1135`). | **No.** The file is lesson notes. Note: it is reached by a long unguessable link, and anyone who is given the link can open it. | Same project. Bucket location not recorded in the repository. | Yes, by not using the Classroom connector. |

Google is the platform's one true **subprocessor** in the sense a privacy agreement uses (a company that stores or processes the district's data on the vendor's behalf). *For counsel: whether the Google Cloud and Firebase terms the owner has accepted (including the data processing addendum) satisfy the agreement's subprocessor clause needs to be confirmed; the repository cannot show which terms were accepted.*

## 2. A district's own systems, reached because the district uses them

These are not vendors the platform chose. They are the district's own systems; the platform passes data to them when a teacher asks. *For counsel: whether these belong in the agreement's subprocessor list or are simply "integrations at the district's direction" is a legal characterisation.*

| Scanner id | Service | What is sent, and how | Student data? | Evidence | Can a district turn it off? |
| --- | --- | --- | --- | --- | --- |
| `firebase` (sign-in) | **Google sign-in** | A teacher or student signs in with a Google account. Google tells the platform the account's email, name and id. The platform sends Google nothing about the student. | Reads the student's school email and name. | `src/auth/authService.js:138-162` | Yes: students can use ID and PIN instead; Google sign-in is a profile setting. |
| `google-classroom-drive` | **Google Classroom and Drive**, through each teacher's own Google account (the teacher grants permission once; the permission is held per teacher) | Sent: assignment posts, materials and topics; **each student's grade** for a posted assignment; lesson files saved to the teacher's Drive. Read: the teacher's course list and **rosters (student names and email addresses)**. | **Yes:** grades out, roster names and emails in. | Permissions asked for: `functions/lib/classroom.js:46-52`. Roster read: `:380-389`. Grade write: `:612-618`. Drive files: `functions/lib/driveResources.js`. | Yes. Classroom is a connector (`lms`), and the platform default is "no LMS" (decision D3). A teacher who never connects sends nothing. Classroom is also behind the switch `lmsSync`: with it off, the server's Classroom functions refuse, its scheduled Classroom jobs do nothing, and the Classroom screens are not shown (`functions/shared/districtFeatures.mjs:34`; on for the current district, `functions/shared/districtProfileData.mjs:158`). |
| `google-forms` | **The district's own Google Form** for conduct reports | The server posts one form response per student per class per day: **student ID, first name, last name, class period, violation categories** (`formResponseBody`, `functions/shared/disciplineTracker.mjs:356-366`; sent at `functions/lib/disciplineFormBatch.js:205`). | **Yes.** | as cited | Yes, twice over: the discipline tracker is a switch (`disciplineTracker`), and the form is a setting of it, `disciplineForm`, which is empty (no form) for a new district (`functions/shared/districtProfile.mjs:117`). With no form the tracker records and messages families and posts nowhere. The current district's form is in its profile data (`functions/shared/districtProfileData.mjs:128-129`). |
| `district-gradebook-frontline-teams` | **The district gradebook (TEAMS)**, reached only by a Chrome extension working in the teacher's own signed-in gradebook tab. The platform's servers never contact the gradebook and hold no gradebook password. | Sent: assignment columns and **each student's score**, matched by district student number; family emails a teacher queues (failure notices), sent with the gradebook's own "email parents". Read: **posted attendance**, and the gradebook's averages for the student gradebook view. | **Yes**, both directions. | `extensions/mathmaster/README.md`; server planning `teamsSyncStep` (`functions/gradingFunctions.js:4433`); notices `functions/lib/teamsNoticeOutbox.js:1-30` | Yes. Four switches: `gradebookSync`, `studentGradebookView`, `attendanceMirror`, `failureNotices` (`functions/shared/districtFeatures.mjs:24-27`). The server refuses when a switch is off (decision D6). |
| `district-messaging-schoolstatus` | **The district's family messaging system (SchoolStatus)**, reached the same way: the extension, in the teacher's own signed-in tab, one message at a time while the teacher watches. | Sent: the text of a message to a student's family, addressed by the student's district number. | **Yes.** | `functions/lib/familyMessageOutbox.js:1-32` | Yes: switch `familyMessaging`. |
| `microsoft-outlook` | **The teacher's own school mailbox (Outlook on the web)** | The platform builds a link that opens a new email, already filled in, in the teacher's mailbox. The teacher reviews and sends it. The platform itself sends no email and holds no family email address (`functions/shared/familyOutreachDistrict.mjs:59-68`). | **Yes, in the draft's text** (what the teacher is telling a family or a principal). It passes from the teacher's browser to the teacher's own mail account. | `functions/shared/disciplineTracker.mjs:602-610`; `src/platform/teacher/familyOutreachModel.js:171-174` | The address it opens is a district setting; "Message a family" by email is core (decision log, section 5). |

## 3. AI used for writing assignments (the part that matters most)

**Anthropic (Claude) is built and switched off. It is not in use, and nothing is sent to it.** By the owner's direction of 2026-12-11 (`owner-decisions.md`, question 46), Claude, from Anthropic, is to replace OpenAI and Google Gemini for the platform's own AI calls. The code for it was added in December 2026 (`functions/lib/anthropicModel.js`, the one place that calls it). Until it is switched on, today's two providers answer, as in the table below.

- **Two locks keep it off:** a line of code, `ANTHROPIC_KEY_BOUND` in `functions/lib/config.js`, without which no server function can read an Anthropic key; and the server's own setting, `platformSettings/aiProvider`. Turning it on needs both, and the owner's own yes (`docs/plans/switch-ledger/notes/provider-move.md`).
- **If it is switched on, every AI request a teacher makes goes to Anthropic instead of OpenAI or Gemini:** building an assignment, writing notes and Classroom wording, repairing one question, the Honors-depth repair, and drafting an assignment from a lesson file. Sent: MathMaster's fixed instructions, the lesson plan or question, and whatever the teacher typed. From a lesson file, also its text, after the program takes out the names, email addresses and phone numbers it finds. It may not find every one.
- **Not sent by the program:** a roster, a grade, a student's work, a support or accommodation, the teacher's name or email, the school or the district.
- **The limit is the same as today:** the teacher's own words go as typed. A teacher who types a student's name sends it.
- **How long Anthropic keeps it:** the model now named in the code is one whose requests Anthropic keeps for at least 30 days and may review for safety. The quotes, their dates and the other choice are in `docs/plans/2026-12-22-built-in-ai-design.md`, "Which Anthropic model". The owner has not chosen yet.

When it is switched on, this page must be changed on the same day, and a district told as its agreement requires:

- **What is sent should not change**, only where it goes: the same lesson plan, questions and teacher's typed note, built in the teacher's browser, with no student record from the program ("What is sent", below). Re-read that section against the new code on the day; the outbound-services scanner (section 7) will show the new service and the removal of the old two.
- **The district switch `aiAssist` stays the one way to turn it off**, for the new provider as for the old.
- **Anthropic's terms, as Anthropic's own pages state them (read 2026-12-11; FOR COUNSEL, to be confirmed against the Commercial Terms and the data processing addendum the account accepts):** inputs and outputs of its commercial products, the API included, are not used to train its models by default, unless the customer reports feedback or opts in ([privacy.claude.com, "Is my data used for model training?"](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training)); under the commercial terms Anthropic acts as a processor for the customer ([privacy.claude.com, "Does Anthropic act as a data processor or controller?"](https://privacy.claude.com/en/articles/9267385-does-anthropic-act-as-a-data-processor-or-controller)). **Retention is not settled by those pages:** Anthropic's pages describe a standard retention period for API data and a zero-data-retention arrangement for eligible accounts and models, and they do not all say the same thing about the default ([docs.anthropic.com, "API and data retention"](https://docs.anthropic.com/en/docs/build-with-claude/zero-data-retention)). The owner confirms which arrangement the account has and keeps a dated copy (question 25, now for the Anthropic account).
- **The copy-and-paste route** (below) is not affected: it names ChatGPT, Claude and Gemini as tools a teacher may choose, and MathMaster sends nothing on that route.
- **OpenAI's Codex** still reviews code on GitHub. It sees only the repository, never the platform's data (section 4).


| Scanner id | Provider | Used for | Who can start it |
| --- | --- | --- | --- |
| `openai` | **OpenAI** (API at `api.openai.com`) | "Build inside MathMaster": drafting a whole assignment from a teacher's plan; repairing one question; writing lesson notes and Classroom wording for an existing lesson. | Any signed-in teacher in a district whose `aiAssist` switch is on (`requireTeacher` and `requireDistrictFeature("aiAssist")`, `functions/authoringFunctions.js:255-257`), limited per teacher per day. |
| `anthropic` | **Anthropic** (Claude; API at `api.anthropic.com`). **Not in use: switched off** | Nothing today. Switched on, every use in the two rows around this one, and drafting from a lesson file. | Nobody today. Switched on, the same teachers, under the same `aiAssist` switch and daily limits, and a monthly limit for each district. |
| `gemini` | **Google Gemini API** (`generativelanguage.googleapis.com`) | One narrow job: repairing the Honors-depth part of an assignment. The server refuses any other request (`functions/entry.js:212-214`). | Any signed-in teacher in a district whose `aiAssist` switch is on (`functions/entry.js:202-208`), same limits. |

### What is sent

Exactly one piece of text per request, built in the teacher's browser and passed through the server unchanged (`functions/authoringFunctions.js:329` and `:344`; `functions/entry.js:210`). There are five places that build it:

| Screen | What the text contains | Built by |
| --- | --- | --- |
| New assignment, "Build inside MathMaster" | The teacher's plan: course, topic, sections and counts, delivery and PDF choices, any directions the teacher typed; plus the platform's authoring rules. | `buildAssignmentCreatorRequest`, `src/components/teacher/assignmentCreatorPlan.js:118`; called at `src/AssignmentIntakeBase.jsx:164-165` |
| Preflight, "Repair with MathMaster AI" | The assignment's title and course, **one question**, the list of problems the checker found, and the teacher's note. | `buildQuestionRepairRequest`, `src/platform/contract/questionRepairRequest.js:11-75`; `src/components/teacher/LessonPreflightModal.jsx:793-799` |
| Question editor, repair | The same, for the question being edited. | `src/AssignmentQuestionEditorBase.jsx:435-441` |
| Preflight, Honors depth (Gemini) | Title, course and the assignment's sections and questions. | `buildHonorsDepthAiRepairRequest`, `src/platform/contract/honorsDepthAiRepair.js:337-360` |
| Preflight, missing notes and Classroom wording | The assignment's content and instructions for the notes. | `publishingRepairRequest`, `src/components/teacher/LessonPreflightModal.jsx:1157` |

Nothing else goes with it: no teacher name or email, no user id, no class, no school. The only other thing in the request is the platform's own API key (`functions/lib/assignmentAi.js:110-164`, `:324`; `functions/lib/geminiAssignmentAi.js:33-62`, `:118`).

### Can a student's name, work or identifier reach the AI provider?

**By the program: no.**
- None of the five builders reads a roster, a grade, a response or a support profile. They take the plan or the assignment's content.
- The server functions that call the providers read no student collection at all. A test asserts this for the repair function and asserts that a roster, a student id, an IEP flag and a grade sitting next to an assignment in memory do not appear in the request (`tests/platform/assignmentAiStudentDataBoundary.test.mjs`).
- Each request tells the model not to produce student ids, accommodations, IEP / 504 / EB information, grades or attempts (`questionRepairRequest.js:50`; `LessonPreflightModal.jsx:1171`).
- What the platform keeps about each AI call is counts and status only: who asked, when, how long the text was, the provider's status. Not the text (`functions/authoringFunctions.js:178-179`, `:282-296`).

**By a person: yes, it is possible, and nothing stops it today.**
- The teacher's free-text boxes (the plan's directions, the repair note) go to the provider as typed. A teacher who writes "make this easier for [a student's name], who has an IEP" has sent that sentence.
- An assignment's own text goes too. If a teacher wrote a real student's name into a word problem, it travels with the question.
- The server accepts whatever text a signed-in teacher's browser sends, up to 240,000 characters (`functions/lib/assignmentAi.js:26-37`). It does not look for names or numbers.

**The copy-and-paste route.** Every AI screen also offers "copy the request" so a teacher can paste it into an outside chat tool of their own choosing (for example `src/AssignmentIntakeBase.jsx:148-159`, whose message names ChatGPT, Claude and Gemini). The platform sends nothing in that case; the teacher does, under whatever account they use. The text is the same as above. A district that bans outside AI tools should know the button exists.

### What the providers do with it

- The OpenAI request sets `store: false`, which asks the provider not to keep the response for later retrieval (`functions/lib/assignmentAi.js:154`, `:566`).
- **Not verifiable from the repository, and needs the owner:** which account and which terms each API key belongs to. This matters. Providers publish different terms for paid and unpaid use of their APIs (retention periods, and whether content may be used to improve their products). The owner should confirm, for each key, the plan it is on, the provider's current data-use and retention terms, and where requests are processed, and keep a dated copy. *For counsel: whether AI providers that receive teacher-written text but no student records must be listed as subprocessors, and whether the agreement's wording on AI needs an addition.*

### Can a district turn AI off?

**Yes, since 2026-12-10.** AI assistance is the district switch `aiAssist` (`functions/shared/districtFeatures.mjs:39`). Like every switch it is off unless a district's profile turns it on; it is on for the current district (`functions/shared/districtProfileData.mjs:159`). With it off, all three AI functions refuse after checking who is calling and before anything is read, reserved or sent (`functions/authoringFunctions.js:257`, `functions/entry.js:208`), and the screens do not draw the controls that call them. One switch turns off both providers together.

What stays with AI off: the buttons that only copy a request to the teacher's clipboard, for the teacher to paste into an AI tool of their own. MathMaster sends nothing in that case. Whether those buttons should also go for a district that declines AI is an owner's question (`owner-decisions.md`, question 28).

## 4. Things that might look like outside services and are not

| What | The fact | Evidence |
| --- | --- | --- |
| Read-aloud | Uses the speech voice built into the student's own browser or device (`window.speechSynthesis`). The platform sends the text to no service. Some browsers' voices are themselves online voices supplied by the browser's maker; that is a property of the device the district manages, not of the platform. | `src/platform/language/speechText.js:2393-2399` |
| Translation | No machine translation. Translations are written by people or come from built-in language packs. The code says a translation service would be a privacy decision to make first. | `src/platform/language/translationProviders.js:26-29` |
| Crash reports | Off unless the owner turns them on. When on, a device sends a count in a category (build, kind of error, screen type), rebuilt on the server from fixed word lists so a name, an answer or an id cannot survive. Stored in the platform's own database for 30 days. | `functions/shared/crashReport.mjs:13-31`, `:50-58` |
| Calculators, graphing, math entry, PDFs | Libraries that run inside the page (MathLive, JSXGraph, mathjs, html2canvas). They contact nothing. | script output, "Other packages" |
| Links to College Board, ACT, ASVAB pages | Citations in test-preparation content. Nothing is sent unless a person clicks a link. | `src/platform/ccmr/assessmentStandardReferences.js:28-40` |
| Source code and build tooling (GitHub, the npm registry) | Hold the program's code, never production data. The repository's rules forbid real student data in it. | `AGENTS.md` |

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
4. Whether Google Cloud backups or point-in-time recovery are switched on for the database, and how long they are kept (this decides how long "deleted" data can still exist; see the retention policy draft).
5. Whether Google sign-in's consent screen is limited to one Google Workspace (tenancy design, section 1.3 F: unverified).
6. Which of the browser extensions teachers actually have installed (decision D4).

## 6. Legal notes (all need counsel's review)

These are what the sources say, collected on 2026-12-10, not legal conclusions.

- **FERPA.** A vendor can be treated as a "school official" if it performs a service the district would otherwise use employees for, is under the district's direct control for the use and maintenance of education records, and uses and rediscloses the information only as the rules on redisclosure allow (34 CFR 99.31(a)(1)(i)(B), 99.33(a); eCFR text as of 2026-11-01). Passing data to a service outside those purposes is what the list above exists to rule out.
- **Texas Education Code, chapter 32, subchapter D.** An operator may not use covered information for targeted advertising, build a student profile except for a school purpose, or sell or rent it (§32.152). A contract with a third party the operator shares covered information with must prohibit the third party from using it for anything but the contracted service, and require reasonable security (§32.153(d)). Deletion on a district's request is due within 60 days unless the contract says otherwise (§32.156). Source: statutes.capitol.texas.gov, read 2026-12-10.
- **COPPA Rule as amended in 2025** (16 CFR Part 312; 90 FR 16918, published 2025-04-22, effective 2025-06-23, general compliance date 2026-04-22). Before releasing children's personal information to a service provider, an operator must determine the provider can protect it and obtain written assurances (§312.8(c)). The FTC did not adopt its proposed school-authorisation provisions; its existing guidance (COPPA FAQ, section N) says a school may consent for parents where the collection is for the school's use and benefit and no other commercial purpose.
- **The standard agreement** (the Student Data Privacy Consortium's National Data Privacy Agreement; Texas version TX-NDPA v1r6 seen in agreements signed in early 2026; a Texas version 2.0 template, approved September 2023, also exists, and which one a district uses is its choice). It requires subprocessor agreements "no less stringent" than the agreement itself and that subprocessors not sell student data (NDPA v2.2 §2.3), and lists the data elements collected in Exhibit B. This document is the raw material for Exhibits A and B.

## 7. Keeping this document true

- Run `node scripts/list-outbound-services.mjs --check` before a release. It exits with an error when the code names an address nobody has classified.
- When the test `tests/platform/outboundServices.test.mjs` fails on a change, that change added an outside address: classify it in `scripts/lib/outboundServices.mjs`, and if it carries data, add a row here.
- The script proves the **list of services** is complete. It cannot prove **what is sent**; that needs a person to read the code again when a service's code changes. Re-read section 3 whenever anything under `functions/lib/assignmentAi.js`, `functions/lib/geminiAssignmentAi.js`, `functions/lib/anthropicModel.js` or the five request builders changes.
