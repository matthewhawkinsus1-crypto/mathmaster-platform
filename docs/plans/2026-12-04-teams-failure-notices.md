# Failure notices to parents, sent through TEAMS

A plan, written 2026-12-04 in a cloud run with no access to live TEAMS, live
Firebase or the owner's browser. The owner's request and decisions are below.
Everything after them is the design. The questions at the end each carry a
recommendation; the code that follows this plan **assumes** each
recommendation (marked *assumed*) until the owner says otherwise.

## The owner's request

> I want to create in the parent contact a way to send failure notices to
> parents from TEAMS. In TEAMS it has an Email Parents and Email Students
> button. I want the platform to be able to automatically go in and draft a
> message for each class of students that are failing, or just a class-wide
> communication, but this would mostly be for failing students. It would send
> to the parents through TEAMS, then the platform documents the communication
> for each student that the communication was sent for.

## The owner's decisions (2026-12-04)

- **Who:** students whose **TEAMS average is below 70**: the average TEAMS
  shows, as MathMaster last read it (the number on the student's own TEAMS
  card, `functions/shared/myTeamsGrades.mjs`, `LOW_GRADE_BELOW`). The teacher
  can untick any student before sending.
- **One general message per class**, teacher-editable, with a saved default.
  TEAMS's Email Parents screen can **attach each student's own TEAMS grade**
  to their family's email, and it auto-selects students with failing grades.
  So MathMaster never puts a grade, or anything about another student, in the
  text. TEAMS attaches each family's own grade.
- A **class-wide message** (every family in the class, no grade attached) is
  the second use. Designed for, built second.
- **Documented:** one Parent Contacts record per student the email actually
  went to.

## For the owner: what the teacher will see

**Parent Contact → Failure notices.**

1. Choose a class. MathMaster lists the students whose TEAMS average is below
   70: name, TEAMS average, when TEAMS was last read, and the last time you
   contacted their family. Everyone is ticked. Untick anyone you do not want to
   send to.
2. A student who already got a failure notice in the last 7 days has a yellow
   note: "Failure notice sent Mon 11/30". They stay ticked; the confirm repeats
   how many.
3. The message: a subject and a body, already filled with your saved default.
   Change it for this class if you want, and press **Save as my default** to
   keep it for next time. It says nothing about any one student: TEAMS attaches
   each family's own grade.
4. **Send through TEAMS.** A confirm: "Send the failure notice for Period 3 to
   7 families through TEAMS? TEAMS attaches each student's own grade." Nothing
   is sent before you press **Send**.
5. Then the status, which updates by itself: *Waiting for the extension* →
   *Sending in TEAMS* → *Sent to 7 families* (or *Not sent*, with the reason,
   or *Check TEAMS*, below).
6. In Chrome, the MathMaster TEAMS Sync extension sends it: open its page and
   press **Send queued emails**. It opens the class's **Email Parents** screen
   in TEAMS, selects exactly the students you approved, fills the subject and
   body, turns on the attached grade, and presses Send once.
7. Each student it went to gets a Parent Contacts record: Email, "Failing
   grade", the subject and the message, "Sent through TEAMS with the student's
   grade attached", their TEAMS average then, and the class period.

**Class-wide message** (second): the same screen, **Message to every family**:
every student in the class is ticked, no grade is attached, and each record's
reason is "Academics".

**If TEAMS might have sent it but the extension did not see it**, the status is
**Check TEAMS**. Look at TEAMS's sent mail. Then press **It was sent** (the
records are written) or **Send again**. MathMaster never sends it again by
itself.

## The flow

```
teacher                     MathMaster server                 extension (teacher's Chrome)        TEAMS
-------                     -----------------                 ----------------------------        -----
open Failure notices  ───►  prepareTeamsNotices
                            (roster × TEAMS copy, < 70,
                             recent notices, default text)
untick, edit, Send    ───►  queueTeamsNotices
                            checks again, one job per
                            TEAMS section: queued
                                                         ◄──  claim (lease 5 min)
                                                              open Email Parents for the section ──►
                                                              set selection = approved list     ──►
                                                              set subject, body, attach grade   ──►
                                                              read back the screen              ◄──
                                                              refuse if anything differs
                                                         ◄──  start  ("about to press Send")
                                                              press Send once                   ──►
                                                              read the confirmation             ◄──
                                                         ◄──  report sent (+ selected at Send)
                            sent: one parentContactLogs
                            record per recipient, same
                            transaction
status updates        ◄───  listTeamsNotices (polled)
```

## The states (the family-message state machine, unchanged)

| State | Meaning | Comes back by itself? |
| --- | --- | --- |
| `queued` | the teacher pressed Send through TEAMS | expires after 3 days → `cancelled` |
| `claimed` | the extension took it; nothing in TEAMS can have gone | lease 5 min → `queued` |
| `sending` | the extension said it is about to press Send | lease 5 min → **`unknown`**, never `queued` |
| `sent` | TEAMS confirmed it; Parent Contacts records written in the same transaction | final |
| `failed` | certainly not sent (a student not found in TEAMS, TEAMS refused) | teacher: Send again |
| `unknown` | Send may have been pressed and the result was not seen | teacher: It was sent / Send again |
| `cancelled` | teacher cancelled before Send, a student left the class, too old, or the class changed teacher | teacher: Send again |

The one mistake this must not make quietly is a second email to a family. So,
as for SchoolStatus: once `sending`, a job is never handed out again by
itself; only the teacher's **Send again** queues it.

**One job per TEAMS section.** Email Parents is per TEAMS section, and an
inclusion class has two (`15000/01`, `15000-I/01`). One press of *Send through
TEAMS* makes one job per section that has an approved student, usually one.
Each job is one press of TEAMS's Send. The teacher sees them together under the
class.

**One active job per class.** While a class has a job that is `queued`,
`claimed`, `sending` or `unknown`, a new one for that class is refused: "A
failure notice for this class is still being sent. Wait for it, or cancel it."
That is the server's guard against two jobs for the same families.

## The switch

**Changed 2026-12-05 (review of #701): TEAMS notices have their own switch**,
`disciplineStatus/teamsNotices`, `off` / `on` only. Default, a missing
document and any other value are `off`. It is server-only (the
`disciplineStatus/*` rule already forbids every client read and write). The
root administrator turns it from Parent Contact → Failure notices, after a
confirm (callable `setTeamsNoticeSwitch`).

Why not SchoolStatus's switch (`disciplineStatus/familyMessaging`), as first
assumed (Q1): that document does not exist in production, so both channels
were off, and turning it on for one would have turned on the other.

**There is no test mode.** TEAMS has no test recipients: a "test" send emails
the real parents on file. A test mode can come back only if a real test
student exists whose family email in TEAMS is the owner's (Q2, still open).

- `off`: nothing can be queued, and the extension is given nothing.
- `on`: every approved student.

The switch is checked when the teacher queues, again when the extension
claims (a job queued before it was turned off waits, **held**, not lost),
inside `start` immediately before Send, at Send again, and by the extension
before it claims anything.

## What the server checks (the browser only offers)

At **queue** (`queueTeamsNotices`):
- the caller is the class's **teacher of record** (not even the root
  administrator: it goes out from that teacher's TEAMS under their name);
- the switch; in test mode each student is on the test list;
- each approved student is on the class roster, has a valid district ID that
  no other student shares, is in a linked TEAMS section's copy, and for a
  failure notice has a numeric TEAMS average **below 70** in that copy,
  recomputed here, not taken from the browser;
- the subject (1–150 characters) and body (1–4000), plain text, and **no
  student's full name or district ID from this class** in either;
- no active job for the class;
- the number of families the teacher confirmed equals the number the server
  will send to. If the list changed since the screen loaded (a new TEAMS read),
  nothing is queued: "The list changed. Look again before sending."

At **claim**: the switch, the class's teacher of record, each student still on
the roster, the job's age. A student who left the class cancels the job
("Send again" re-checks everyone).

At **start**: the claim is this attempt's and alive, and the switch, read
inside the transaction.

At **report**: the attempt holds the job; `sent` must name the district IDs
TEAMS had selected when Send was pressed.

## What the extension does (the adapter)

`extensions/teams-sync/lib/teamsEmailRunner.js`, one job at a time, using an
adapter for TEAMS's Email Parents screen (`lib/teamsEmailAdapter.js`). The
adapter is an interface until the screen is mapped:

| Method | Does | Returns |
| --- | --- | --- |
| `where()` | which TEAMS page is open | `{ page: 'signin' \| 'emailParents' \| 'gradebook' \| 'other', sectionRef }` |
| `openEmailParents({ sectionRef })` | open the section's Email Parents screen | `{ ok, reason }` |
| `readScreen()` | read the whole screen | `{ sectionRef, students: [{ sis, selected }], subject, body, attachGrade, canSend }` |
| `setSelection({ sisIds })` | tick exactly these, untick everyone else | — |
| `setMessage({ subject, body })` | fill subject and body | — |
| `setAttachGrade({ on })` | the "attach the student's grade" option | — |
| `pressSend()` | press Send, once | — |
| `readConfirmation()` | what TEAMS says after Send | `{ seen, sentTo: [sis] \| null, familyCount \| null, reason }` |
| `leave()` | leave the screen without sending | — |

Per job:
1. Claim. None: stop.
2. Open Email Parents for the job's TEAMS section.
3. Every approved district ID must be on TEAMS's list. One missing: **failed**,
   "Not in TEAMS: 1500123", nothing typed.
4. Set the selection to exactly the approved list (in test mode the server has
   already cut it to test students), fill subject and body, set attach-grade
   (on for a failure notice, off for class-wide).
5. **Read the screen back.** Selection, subject, body and attach-grade must
   equal what MathMaster sent, exactly. TEAMS auto-selects failing students: any
   extra student still ticked means **failed**, "TEAMS also had N students
   selected", nothing sent.
6. Test mode: wait for the teacher to confirm in the extension page.
7. `start`. Refused: leave, never press Send.
8. Press Send once (`pressSendOnce`, the only place it is pressed).
9. Read TEAMS's confirmation. Seen: report **sent** with the selection read in
   step 5 and any recipient list TEAMS showed. Not seen: report **unknown** and
   stop the run.

It takes the TEAMS lock (`lib/teamsLock.js`), so it never runs during a grade
sync or an attendance read. Its log has job ids, section refs and counts, never
names, emails or message text.

## The data

`teamsNoticeJobs/{jobId}` (server-only). `jobId` = hash(class | section | press
time | teacher). One per TEAMS section per press.

```
schemaVersion 1
kind              'failure' | 'classWide'
teacherOfRecord   email
classId, classLabel, classPeriod, sectionRef
batchId           the press it came from (one per press, shared by its sections)
students          [{ studentId, name, sis, average, readAt }]  approved, in order
attachGrade       true for failure
subject, body
mode              'test' | 'live' when queued
state, reason, attempt { attemptId, runnerId, claimedAtMs, sendingAtMs, leaseUntilMs }
queuedAtMs, queuedByEmail, sentAtMs
confirmation      { selectedAtSend: [sis], sentTo: [sis] | null, familyCount, note }
recipients        [studentId]   who records were written for
unexpectedDistrictIds [sis]     TEAMS had selected, not approved (should be none)
parentContactIds  [id]
history           last 20 state changes
```

`teamsNoticeSettings/{teacherEmail}` (server-only): `{ failure: { subject,
body }, classWide: { subject, body }, updatedAtMs }`.

**Parent Contacts** (`parentContactLogs/teamsNotice_{jobId}_{n}`, n = the
student's place in the job): the same fields as a teacher's own record, so the
list, the export and the principal report read it as any other:

| Field | Value |
| --- | --- |
| `method` | `email` |
| `category` | `failingGrade` (new: "Failing grade") for a failure notice; `academics` for class-wide |
| `occurredAt` | when the extension reported sent (or the teacher pressed It was sent) |
| `notes` | "Sent through TEAMS with the student's grade attached. TEAMS average 64 (read Thu 12/3 2:10 PM). Subject: … Message: …" |
| `outcome` | "Failure notice sent through TEAMS" (test mode: "… (test mode)") |
| `classId`, `classPeriod`, `studentId`, `studentName` | from the job |
| extra | `source: 'teamsNotice'`, `noticeJobId`, `teamsAverage`, `teamsReadAt`, `emailSubject`, `emailBody` |

The document id makes a replay idempotent: a second report of the same job is
refused (the job is no longer `sending`), and writing the same id twice
overwrites the same record. `unknown` and `failed` write nothing.

**Recipients** are the approved students TEAMS reported as sent to (its
recipient list when it shows one, otherwise its selection at Send). A district
ID TEAMS sent to that was not approved is kept on the job and shown in red:
"TEAMS also emailed 1 family you did not choose (district ID …). Record that
contact yourself." It should never happen: the extension refuses before Send
when the selection differs.

**New Firestore rules** (owner deploys `firestore:rules`):

```
match /teamsNoticeJobs/{jobId} { allow read, write: if false; }
match /teamsNoticeSettings/{teacherEmail} { allow read, write: if false; }
```

and `failingGrade` added to `parentContactLogs`' category list, so a teacher
can also choose "Failing grade" when they log a contact by hand.

## The callables (new domain module `functions/parentNoticeFunctions.js`)

| Callable | Who | Does |
| --- | --- | --- |
| `prepareTeamsNotices({ classId, kind })` | teacher of record | the list, the default text, the class's recent jobs |
| `saveTeamsNoticeDefault({ kind, subject, body })` | any teacher, own | saves the default |
| `queueTeamsNotices({ classId, kind, studentIds, subject, body, familyCount })` | teacher of record | the checks above; creates the jobs |
| `listTeamsNotices({ classId })` | teacher | the teacher's own jobs, last 14 days |
| `resolveTeamsNotice({ jobId, action })` | the job's teacher | `cancel`, `requeue` (Send again), `markSent` (It was sent) |
| `teamsNoticeOutbox({ action, ... })` | teacher (through the extension) | `status`, `claim`, `start`, `report`, `release` |

The extension reaches `teamsNoticeOutbox` through the teacher's open MathMaster
tab (`window.mathmasterTeamsNotices`, installed while Parent Contact is open),
as the SchoolStatus extension does through the Discipline Tracker.

## What is logged

- Server (`logger.info`): queued (teacher, class, kind, mode, job count, family
  count), reported (job id, state, recipient count). Never names, emails or the
  message.
- Extension log: job ids, section refs, counts and outcomes only.
- The job's `history` (20 entries): each state change, who, when, why.

## Pull requests

1. This plan.
2. Server: the pure rules (`functions/shared/teamsNotices.mjs`), the queue
   (`functions/lib/teamsNoticeOutbox.js`), the callables, the rules, the
   Parent Contacts record. Unit tests with a Firestore stand-in; rules tests.
3. Teacher screen (stacked on 2): Parent Contact → Failure notices.
4. Extension runner (stacked on 2): the runner, the adapter interface, a fake
   Email Parents screen, the panel section, the bridge. Version 0.6.0. **The
   real page driver waits for the map** of TEAMS's Email Parents screen
   (`docs/plans/2026-12-04-teams-email-parents-map.md`). Until then the
   extension says "TEAMS's Email Parents screen is not mapped yet. Nothing was
   sent." and releases the job.

## What the TEAMS map must confirm

1. Email Parents opens per **section** from the gradebook or the section list,
   and a URL or control identifies the section on that screen.
2. Its student list shows each student's **district ID** (or something that
   maps to it without the name).
3. Each student can be ticked and unticked one by one, and the screen shows
   which are ticked.
4. It **auto-selects failing students** when it opens: which, and whether that
   can be cleared.
5. The **attach grade** option: its label, that it attaches each student's own
   grade only to that student's family, and which grade (the marking-period
   average, the same as the gradebook's Avg?).
6. Subject and body fields: plain text or rich text, length limits, whether a
   line break survives.
7. One email per family, or one email to every selected family together (BCC
   or To)? **If one email goes to all families with each other's addresses
   visible, this plan must stop**: that would share families' addresses.
8. Which parents and guardians get it (all with an email, or only the primary
   contact), and whether a student with no guardian email is skipped or makes
   the send fail.
9. What TEAMS shows after Send: a message, a count, a list, a sent-mail page.
   Can the recipients be read back by district ID?
10. Whether a send can be undone or is queued in TEAMS (sent later), and
    whether it appears in a sent log the teacher can check (for *Check
    TEAMS*).
11. Whether Email Parents is the same screen for every marking period, and if
    the attached grade follows the open marking period.
12. Any confirm dialog TEAMS shows before it sends.

## What the TEAMS map settled (added after it landed, same day)

The read-only map (`docs/plans/2026-12-04-teams-email-parents-map.md`, branch
`claude/teams-email-parents-map-20261204`) answered most of the list above,
and the extension PR builds the real driver from it:

- **Two steps**, opened from the gradebook's **Email Parents** button as a
  popup (the extension opens the same address in its own tab): **Select
  Parents**, then **Submit Email**.
- Select Parents lists **one row per parent or guardian**, with the student's
  district ID (`studentid`), the email, and a group: scheduled or **dropped**.
  "Failing parents" preselects rows TEAMS calls failing from its own **cycle
  average**. The driver chooses "No selection", then clicks exactly every
  parent row of the approved students that is scheduled and has an email, and
  reads it back. An approved student with no such row fails the email before
  anything is typed.
- Submit Email lists the selected parents by name (checked against the
  selection), a subject, a rich-text body (the message goes in as escaped
  paragraphs), and the attachment as a **report**: "Individual Progress Report
  (Secondary)" for a failure notice, "No Report" for a class-wide message.
  "Copy Teacher on All Emails?" is set to **No** (owner, Q13: Yes floods the
  inbox).
- **The owner confirmed (2026-12-04):** TEAMS sends **one email per parent**,
  and each parent gets only their own student's report and cannot see who else
  was emailed. The Secondary report is the student's **current TEAMS grade,
  assignment by assignment**.
- **What TEAMS shows after Send** (the owner's real send, 2026-12-04): the
  same form, reloaded, with **"Email was sent!"**, and Send still enabled. The
  extension counts an email as sent only on that line (writing the Parent
  Contacts records at once), and closes the tab straight after. Anything else
  is **"Check TEAMS"** and waits for the teacher's It was sent or Send again.
- **The report is a link**, not an attachment: TEAMS ends each parent's email
  with a link to that student's own progress report. The default notice says
  so, and names no course (the owner teaches more than Algebra I).
- **Not seen yet:** how TEAMS shows a partial failure (one bad address). Any
  error line after Send makes the email "Check TEAMS".

## Questions for the owner

**Answered 2026-12-04: the owner took every recommendation below, except Q13
(Copy Teacher is No: TEAMS sends the teacher one copy per parent email, which
floods the inbox).** Q2 (a TEAMS test student whose family email is the
owner's) and Q15 (one supervised first send) are still to do.

1. **Same switch as SchoolStatus, or its own?** First assumed the same.
   **Changed 2026-12-05 (review of #701): its own**, off / on
   (`disciplineStatus/teamsNotices`). SchoolStatus's document does not exist in
   production, and one switch for both meant turning one on turned on the
   other. See *The switch*.
2. **Which students does test mode send to?** **Removed 2026-12-05:** TEAMS
   has no test recipients, so a test send emails the real parents. It comes
   back only if a TEAMS test student exists whose family email is yours.
3. **The 7-day warning: warn only, or untick?** Recommend **warn, stay
   ticked** (you said all ticked), and the confirm says "2 of them got one in
   the last 7 days". *Agreed.*
4. **Re-check grades at send time?** If TEAMS is read again between your
   press and the extension's Send, and a student is now at 70 or above:
   recommend **send anyway** (you approved the list; TEAMS attaches the current
   grade, so the family sees the real number). *Agreed.* The alternative is to
   drop that student silently, which is worse.
5. **How old may the TEAMS reading be?** Recommend showing the read time and a
   yellow note when it is older than 3 school days ("Run a Preview in the
   extension first"), but not blocking. *Agreed.*
6. **Category:** a new reason, **"Failing grade"**, for failure notices; class-
   wide messages are "Academics". *Agreed.*
7. **Signature:** the default ends with your name from Discipline Tracker
   settings (or your Google name). *Agreed.*
8. **Start sending from MathMaster?** Recommend **no**: as with SchoolStatus,
   you press *Send queued emails* in the extension's page, so a send never
   happens in a TEAMS tab you are not looking at. *Agreed.*
9. **A student TEAMS cannot find** (not on the section, or no guardian email):
   first recommended that the whole job fail before Send. **Changed
   2026-12-05, assumed:** the owner's real sends (2026-12-04, 8 sections)
   showed that failing students who dropped the class, or have no parent
   email, are simply not among TEAMS's emailable rows, and failing the whole
   section for them is worse. Now the extension **skips** those students,
   sends to the rest, writes Parent Contacts only for students actually sent
   to, and MathMaster names the skipped ones with why ("not on TEAMS's
   roster" / "no parent email in TEAMS") on the job, so you can call those
   families. Nobody left: the email fails before anything is typed. Not
   silent: the names are on the screen.
10. **Inclusion classes:** one email per TEAMS section, under one press.
    *Agreed.*
11. **Class-wide records:** one Parent Contacts record per student for a class-
    wide message too (you asked for one per student). *Agreed.*
12. **Default text:** below. Change it once on the screen and save it.
13. **Copy yourself on every email** (TEAMS's "Copy Teacher on All Emails?")?
    I recommended yes. **Owner: No.** TEAMS sends the teacher one copy per
    parent email, which floods the inbox.
14. **TEAMS's "failing" is its cycle average; MathMaster's list is the
    marking-period average** it read from the gradebook (the Avg column). They
    can differ for a student near 70. MathMaster selects exactly your ticked
    list either way. Is the Avg column the right number, or should the list use
    the cycle average? Recommend **Avg** (what students see on their TEAMS card)
    until you say otherwise. *Agreed.*
15. **The first real send** should be one supervised test email to a test
    student, to see TEAMS's answer after Send. Until then every send needs
    your It was sent.

### The default failure notice (teacher-editable)

> **Subject:** *(empty: TEAMS's own, "From: <teacher> Course:<course>/<section>
> - <title>". The owner kept it on every real send, 2026-12-04; the extension
> types a subject only when you write one in MathMaster.)*
>
> Dear Parent or Guardian,
>
> I am writing because your child currently has a failing average (below 70)
> in my class. A link to their TEAMS progress report, with their current grade
> assignment by assignment, is at the end of this email.
>
> Here is how your child can raise it:
> - On the Grades page in MathMaster they can see their TEAMS grade and their
>   next steps: the assignments that would raise it the most.
> - Come to tutoring. Ask me for the times.
> - Ask questions in class when something is unclear.
>
> Please look at the progress report with your child. Reply to this email with
> any questions.
>
> Thank you,
> *(your name)*

A teacher's own message (dates, tutoring times, Late Passes) is better: write
it once on the screen and press **Save as my default**.

## Changes after the code review (2026-12-05, #701)

- A send TEAMS confirmed ("Email was sent!") is never left as *Check TEAMS*
  for want of a report: the extension retries the report, keeps it in
  `chrome.storage.local` until MathMaster takes it, and replays it on the next
  run or when its page opens. The bridge (`window.mathmasterTeamsNotices`) is
  installed on every teacher screen, not only inside Failure notices.
- *Send again* asks first when it could email a family twice (an unknown
  email; or a failed or cancelled one after a newer email for the class went
  to the same families); the server refuses it without that confirmation.
- Parent Contacts are dated when Send was pressed, also for *It was sent*.
- The 7-day warning also counts failure notices logged by hand (category
  academics with "failure notice" in the outcome or notes, or source
  `teamsFailureNotice`).
- `failed` is accepted only before `start`; anything after it is `unknown`.
