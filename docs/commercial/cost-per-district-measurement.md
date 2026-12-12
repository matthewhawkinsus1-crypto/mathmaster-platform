# What one district costs to run: how to measure it

**Status:** DRAFT for the owner. Written 2026-12-10 from the code on branch `claude/lane-privacy-security-docs`, with the lead branch merged at `b3a0b1ce`. It answers owner-decisions question 29 ("no price until the cost of running a district is measured") with a method, not a number.
**No prices in this document.** Where a unit price matters, it names the provider's price page to read on the day. Prices change, and none here is quoted from memory.

> **The three things that drive cost**
>
> 1. **Open assignments save every 30 seconds.** While a student has an assignment open, their time on task is saved every 30 seconds, and each save starts two Google Classroom grade checks, which usually find nothing to send. *To reduce it:* save less often, or let the Classroom check be skipped when only the time changed. *The risk:* time on task is less exact if a Chromebook dies mid-lesson, and a Classroom grade must still go out every time it should.
> 2. **Every teacher screen watches every assignment.** A teacher's screen listens to the whole list of assignments in the database, not only their own classes', so every change to any assignment is sent to every open teacher screen. *To reduce it:* listen only to the assignments the teacher needs; part of this comes with the district work anyway. *The risk:* screens that browse other teachers' assignments (the shared library) must still find them.
> 3. **Timed jobs run about 179,000 times a month.** Fourteen jobs run on a clock, three of them every minute, whether or not there is anything to do. *To reduce it:* run them less often, or only in school hours. *The risk:* clean-up happens later: a Live Challenge round closes later, a student's last answer is finalised later, Classroom catches up more slowly.
>
> Each is a design of its own; none is recommended here. Measure first (section 3), then decide which is worth it.

## The conclusions first

- **One month's real bill is already in the Google Cloud console.** Section 3 lists the pages to open and the numbers to copy down. Today there is one district, so the whole bill is that district's bill: **cost per student per month = one month's total ÷ the number of students.** That is one division, and it can be done today.
- **The bill comes from six Google products and two AI providers.** Most of it is expected to be the database (Firestore) and the server code (Cloud Run functions). The AI providers bill separately, on their own accounts, not on the Google bill.
- **Three things in the program drive most of the database use**, counted from the code in section 2:
  1. every open student assignment writes to the student's grade record every 30 seconds, and every such write wakes two functions;
  2. every open teacher view listens to the *whole* assignments collection, unfiltered;
  3. each graded answer writes 3 to 6 records and leads to about 6 to 13 function runs.
  These are facts about the code, not measured costs. Section 3 says how to see what they cost.
- **What cannot be known yet:** with two districts on the same platform, the bill cannot be split between them. That needs the district label on records and sign-ins (go-aheads G1 to G5), and then usage counted by district (section 4).

## 1. What the platform is billed for

| Product | What uses it in MathMaster | Where it shows on the bill | Price page to read |
| --- | --- | --- | --- |
| **Cloud Firestore** (the database) | Every student record, assignment, grade and answer. Billed per document read, write and delete, and per gigabyte stored. | Service "Cloud Firestore" | cloud.google.com/firestore/pricing |
| **Cloud Run functions** (the server code; formerly Cloud Functions, second generation, which the code uses: `firebase-functions/v2`) | 267 functions: 242 called from the browser, 14 on a timer, 8 woken by a database change, 3 web addresses. Billed per call and per second of memory and processor time. None is kept running when idle (no minimum instances is set anywhere in `functions/`). | Services "Cloud Run" and "Cloud Run functions"; also "Cloud Build" and "Artifact Registry" for each release | cloud.google.com/run/pricing (the page cloud.google.com/functions/pricing points there for this generation) |
| **Cloud Scheduler** | The 14 timed jobs (section 2.4). | Service "Cloud Scheduler" | cloud.google.com/scheduler/pricing |
| **Firebase Hosting** | The web app's files, downloaded by every browser. Billed by storage and data sent. | Firebase "Hosting" | firebase.google.com/pricing |
| **Firebase Authentication** | Every sign-in: Google sign-in for teachers and students, and the ID-and-PIN sign-in, which creates a Firebase sign-in account through a custom token (`functions/functionsCommon.js:603`). | Firebase "Authentication" (or "Identity Platform" if it was upgraded) | firebase.google.com/pricing |
| **Cloud Storage** | One use only: the lesson-notes PDF a teacher attaches in Google Classroom (`storeLessonNotesPdf`, `functions/classroomFunctions.js:1081`; up to 8 MiB each, `:1110`). Nothing deletes these files. | Service "Cloud Storage" | cloud.google.com/storage/pricing |
| **Secret Manager** | Five secrets, read when a function that needs one starts (`functions/lib/config.js:3-7`). | Service "Secret Manager" | cloud.google.com/secret-manager/pricing |
| **Cloud Logging** | Server logs. | Service "Cloud Logging" | cloud.google.com/stackdriver/pricing |
| **Anthropic (Claude)**, planned to replace OpenAI and Gemini (owner's direction, 2026-12-11; not built, so not on any bill yet) | Building and repairing assignments for teachers, once it ships. | The Anthropic account's own usage page | anthropic.com/pricing |
| **OpenAI** (not on the Google bill) | Building and repairing assignments for teachers. | The OpenAI account's own usage page | openai.com/api/pricing |
| **Google Gemini API** (on the Google bill only if its key belongs to this project; not shown by the code) | Repairing the Honors-depth part of an assignment. | Service "Generative Language API", or the account that owns the key | ai.google.dev/gemini-api/docs/pricing |

A Realtime Database is configured (`firebase.json`, `database.rules.json`) but nothing in `src/` or `functions/` uses it, so it should cost nothing.

## 2. What in the program drives each cost (counted from the code)

These are counts of what the program does, with where it does it. They are not measured costs. Section 3 turns them into money.

### 2.1 A student with an assignment open

- **Every 30 seconds**, while a student has an ordinary (not practice) assignment open, the browser writes the student's time on task to their grade record and calls one function (`src/App.jsx:3085-3090`; `src/app/student/assignmentActivity.js:63`, `:80`). Each write to a grade record wakes **two** functions, the Google Classroom grade passback (`syncGradeToClassroom`, `functions/classroomFunctions.js:3066`; `syncSectionGradeToClassroom`, `functions/classroomSectionEntry.js:666`), each with 1 GiB of memory (`functions/lib/classroomGradeTriggerCapacity.js:21-24`). They stop early when only time on task changed (`functions/classroomFunctions.js:3082-3146`), but each is still a function run. **Per student, per hour of open assignment: 120 writes and about 360 function runs.**
- **Every 20 seconds**, a presence signal (`src/livePresence.js:21`; `src/App.jsx:3283-3313`). Each one is read by every teacher who has that student on screen (section 2.2).
- **Every 2.5 seconds at most**, while the student's work changes: one saved draft (one read and one write) (`src/platform/persistence/workspaceDraftSync.js:28`).
- **About 14 live connections** to the database per open student app (the student's grade record, their class's assignments, schedule, mastery, invitations, class points and others; `src/app/student/useStudentGradeDocument.js:76`, `src/app/shell/useAssignmentListeners.js:45`, `src/app/student/useStudentClassPoints.js:48-83` and others). Each change to a record a student listens to is one read for that student.

### 2.2 A teacher with the teacher view open

- **The whole assignments collection**, with no filter, on one live connection (`src/app/shell/useAssignmentListeners.js:65-66`). Opening it reads every assignment in the database; afterwards, every change to any assignment is one read for every open teacher view.
- **One live connection per student on the teacher's roster** for presence (`src/app/teacher/useTeacherPresence.js:53-54`). With a student heartbeat every 20 seconds, a teacher with N students online reads about N presence records every 20 seconds.
- **On the grade-heavy tabs** (students, grades, standards, analytics and others): one connection to the roster's grade records, plus one per student for answer details (`src/app/teacher/useTeacherRosterData.js:71`, `:81`). Each student's grade write (every 30 seconds, above) is delivered to that teacher.
- **The Live Class Monitor** adds about one connection per eight students for spotlight requests, and one per student with a raised hand (`src/components/teacher/LiveClassMonitor.jsx:674`, `:333`).

### 2.3 One graded answer

One answer goes to one function, `ingestStudentSubmissions` (`functions/gradingFunctions.js:1049`), one call per answer (`src/services/submissionIngestionService.js:95-96`). It writes **3 to 6 records** in one transaction (`functions/gradingFunctions.js:588-998`): the grade record, a receipt, an evidence event, and sometimes a response record, a checkpoint and a detail record. Around it: up to two status reports (`src/platform/persistence/deviceReportCoordinator.js:59-71`) and the activity write above.

Per answer, counted: **2 to 4 writes to the grade record** (so 4 to 8 grade-passback runs), **1 evidence event** (which wakes the mastery update, `functions/mathPathFunctions.js:3479`, writing 2 to 3 more records), and **1 to 4 function calls** from the browser. In all, about 6 to 13 function runs per answer. Pressing Next adds one more call and one more grade write.

### 2.4 Things that run on a timer, whatever the use

Fourteen scheduled jobs. Each run is one function run and usually a few database reads, even when there is nothing to do.

| Job | How often | Where |
| --- | --- | --- |
| `finalizeStudentResponseCheckpoints` | every minute | `functions/gradingFunctions.js:409` |
| `closeOverdueLiveChallengeRounds` | every minute | `functions/liveChallengeFunctions.js:3286` |
| `drainClassroomPushQueue` | every minute | `functions/classroomSectionEntry.js:1536` |
| `queueClassroomGradeCheckpoints` | every 5 minutes | `functions/classroomFunctions.js:4026` |
| `queueClassroomSectionGradeCheckpoints` | every 5 minutes | `functions/classroomSectionEntry.js:1403` |
| `expireStaleStudentPresence` | every 5 minutes | `functions/platformFunctions.js:143` |
| `deleteExpiredStudentSpotlightFrames` | every 5 minutes | `functions/platformFunctions.js:183` |
| `finalizeAbandonedSecureExams` | every 5 minutes | `functions/testCycleFunctions.js:1279` |
| `submitDisciplineFormsOnSchedule` | every 10 minutes, 07:00 to 18:00 Central | `functions/disciplineFunctions.js:443` |
| `retryLiveChallengeAchievementJobs` | every 15 minutes | `functions/liveChallengeFunctions.js:4925` |
| `publishTeamsSyncTargetsOnSchedule` | every 30 minutes, 06:00 to 22:00 Central | `functions/gradingFunctions.js:4118` |
| `expireAskTeacherQuestions` | daily, 03:17 Central | `functions/mathPathFunctions.js:1845` |
| `prunePlatformHealth` | daily, 03:41 Central | `functions/platformFunctions.js:66` |
| `publishWeeklyPathGrades` | Mondays, 07:00 Central | `functions/mathPathFunctions.js:1878` |

In a 30-day month: the three every-minute jobs run 3 × 60 × 24 × 30 = 129,600 times; the five every-5-minute jobs 5 × 12 × 24 × 30 = 43,200 times; the others about 6,000 together. **Total: about 179,000 scheduled runs a month**, most of which find nothing to do. These jobs run once for the whole platform, not once per district, so with more districts they become a smaller share of each district's cost.

### 2.5 AI

- At most **50 AI builds per teacher per day**, across both providers together, at least 12 seconds apart (`functions/authoringFunctions.js:101-103`; the Honors path shares the same count, `functions/entry.js:217-244`).
- Each answer from the AI is capped at 30,000 output tokens (`functions/lib/assignmentAi.js:9`; `functions/lib/geminiAssignmentAi.js:54`), and each request at 240,000 characters (`functions/lib/assignmentAi.js:8`).
- Each call writes one audit record with its size (`functions/authoringFunctions.js:292`), so the platform's own records can show how many AI calls a month there were.

## 3. One month's real cost, read from the consoles

Do this once, for the last full calendar month. Write each number in the table at the end.

1. **Google Cloud console → Billing → Reports.** Choose the billing account, the last full month, and **Group by: Service**. Copy down each service's cost and the total. Then group by **SKU** to see which line items are largest (for Firestore: "Read Ops", "Write Ops", "Stored Data"; for Cloud Run functions: CPU, memory and requests). Google's guide: docs.cloud.google.com/billing/docs/reports.
2. **Google Cloud console → Billing → Cost table** (optional). The same month, downloadable as a spreadsheet, broken down by project, service and SKU: docs.cloud.google.com/billing/docs/how-to/cost-table.
3. **Firebase console → Firestore → Usage.** Copy the month's document reads, writes and deletes. It is an estimate and may differ from the bill; the bill wins (firebase.google.com/docs/firestore/monitor-usage).
4. **Firebase console → Functions → Usage** (or Cloud console → Cloud Run → each function's metrics). Copy the month's invocations. The largest counts will show which of section 2's drivers matter most.
5. **Firebase console → Authentication → Users.** The number of accounts that have ever signed in, students and teachers together (it does not separate them).
6. **The current district's student and teacher counts.** The number of students enrolled and teachers using MathMaster in that month, from the platform's administrator view or from the district. Use students who actually used it, not the district's total enrolment.
7. **OpenAI's account → Usage**, for the same month. And the account that owns the Gemini key, if it is not this Google project.

| Number | Where | This month |
| --- | --- | --- |
| Google Cloud total | Billing → Reports, group by Service | |
| of which Cloud Firestore | same | |
| of which Cloud Run / Cloud Run functions | same | |
| of which everything else | same | |
| OpenAI total | OpenAI usage page | |
| Gemini total (if billed elsewhere) | that account | |
| Students who used MathMaster | step 6 | |
| Teachers who used MathMaster | step 6 | |

**Cost per student per month = (Google Cloud total + OpenAI total + Gemini total) ÷ students.** Do it for two or three months: school months differ (testing weeks, holidays).

Two cautions. First, the bill can include credits or free allowances that a second district would not get again; Billing → Reports shows costs with and without credits. Second, this is the running cost only: it leaves out people's time, the domain, insurance, the lawyer, and support.

## 4. What cannot be known yet

- **The split between districts.** With one district, the whole bill is that district's. Once two districts share the platform, the bill cannot say which district used what. That needs the district label on every record and every sign-in (go-aheads G1 to G5 on the owner's page), and then a count of use per district, which the strategy document plans ("tag usage by district so the bill can be split", area 11). Until then a second district's cost can only be estimated from its number of students.
- **Shared costs.** The 14 timed jobs, the release builds and the hosted files cost about the same with one district or ten. How to divide them is a pricing choice, not a measurement.
- **The AI cost per district.** The audit records count AI calls per teacher; turning them into money needs the provider's usage page for the same month.

---

*Where this came from: the code as cited; function counts from `node scripts/functions-manifest.mjs`; the console pages from Google's documentation, read 2026-12-10. Page names in consoles change; if one has moved, the Billing → Reports page is the one that matters.*
