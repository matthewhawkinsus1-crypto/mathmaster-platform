# Family message creator: a quick message home, with the student's plan

A plan, written 2026-12-08 in a cloud run with no access to live SchoolStatus,
Outlook, TEAMS, Firebase or the owner's browser. The owner's request is below.
Everything after it is the design. The questions at the end each carry a
recommendation; the code that follows this plan **assumes** each one (marked
**ASSUMED**) until the owner says otherwise.

Every name in this document is made up.

## The owner's request

> While fable is working on teacher interface I want a quick message creator
> that will quickly frame messages to parents and send them instantly either
> through school status or an outlook extension. We will build out later but it
> needs to include the recommended plan for the student for focus assignments
> and their due date since we are now generating this info. Let fable decide
> if we should create anything else to supplement this and also where to
> strategically place this with other types of parent contact and even
> expanding on this idea further. As we started building commercialization and
> expanding to other school districts some of these design choices might be
> completed on a per district basis.

## 0. The short version

- **One screen, three steps: who, why, send.** Pick one student or several in a
  class, pick a purpose, and MathMaster drafts one message per student. Each
  draft carries that student's own plan: the next steps MathMaster already
  recommends to the student, each with the day it closes. Edit if you want,
  then send.
- **Two ways out, both in the teacher's own name.**
  - **Text through SchoolStatus**: the message joins the queue the Discipline
    Tracker already uses, and the MathMaster extension sends it from the
    teacher's SchoolStatus. Test mode and the "what was really sent" check stay
    exactly as they are.
  - **Email through Outlook**: MathMaster opens a new Outlook message with the
    subject and text filled in. Outlook adds the teacher's own signature. The
    teacher chooses the recipient, presses Send in Outlook, and tells
    MathMaster it went.
- **The plan is the student's plan.** The steps and dates are read off the same
  server answer the student's "My TEAMS grade" card and the teacher's class
  Outlook get. The browser never works out a grade or a step.
- **Every send is one Parent Contact** for that student: text or email, the
  words that went, and when.
- **It is one component.** It mounts today in Parent Contact, and in the new
  teacher view under Families → Contact and on the student page, with no change
  to the redesign's files (section 4).
- **What differs by district is one settings object** (section 6): which
  channels exist, the length of a text, what the gradebook is called, the
  purposes, the languages, wording a district requires, what is logged.

## 1. What the creator does

```
Message a family                                         Algebra I, Period 3 ▾

1  Who      [Find a student…]   [Below passing: 6]   [Clear]
            ☑ Jordan Avery   64     ☑ Sam Rivera   58     ☐ Taylor Brooks  71 …

2  Why      (•) Plan to raise the grade   ( ) Missing work
            ( ) Good news                 ( ) A note

3  Send by  (•) Text (SchoolStatus)       ( ) Email (Outlook)

┌ Jordan Avery ─────────────────────────────────────────── 312 of 480 ┐
│ Hello, this is Ms. Lane, Jordan's Algebra I teacher. Jordan's grade │
│ is 64 right now, and Jordan can still raise it. Next steps:         │
│ 1) 1. Practice: Two-step equations (closes Fri, Dec 11)             │
│ 2) Unit 3 make-up (closes Wed, Dec 16)                              │
│ 3) Second try: 1. Warm-Up: Two-step equations                       │
│ Tutoring: Tue and Thu, 4:15. Reply with any questions.              │
└──────────────────────────────────────────────── [Reset] [Remove] ───┘
┌ Sam Rivera ─────────────────────────────────────────── … ┐

                                   [Send 2 texts]   one confirm for the batch
```

1. **Who.** One class at a time (the class sets the teacher of record, the
   roster and the gradebook section). Type a name, or press **Below passing**
   to tick every student whose gradebook average is under 70. That list is the
   class Outlook's own (`getClassTeamsOutlook`); nothing is recomputed. Up to
   40 students in one batch.
2. **Why.** Four purposes to start. Each is a template and the Parent Contact
   reason it is logged under:

   | Purpose | What the draft says | Logged as |
   | --- | --- | --- |
   | Plan to raise the grade | the grade now, the next steps with dates, tutoring | Failing grade (below 70) or Academics |
   | Missing work | how many grades are missing, the next steps with dates | Missing work |
   | Good news | a short positive note; the plan is left out unless ticked | Positive contact |
   | A note | greeting and sign-off only; the teacher writes the middle; the plan can be added | Other |

3. **The draft**, one per student, built on the server:
   - **Greeting**: who is writing and for which class, the student's first name.
   - **Where the grade is**: the gradebook average as MathMaster last read it.
     Never the projected or "best possible" number (question 3).
   - **The plan**: the student's first steps in the "Biggest boost" order, each
     with the day it closes. Three in a text, five in an email. A step with a
     limit says so in an email ("counts up to 70").
   - **Help**: the teacher's tutoring times, from the teacher's settings.
   - **Sign-off**: the teacher's name as they sign it, from settings.
4. **Edit.** Each draft is a text box with a live count. A text that is too long
   cannot be sent. **Reset** brings the server's draft back.
5. **Send.** One confirm for the batch: "Send 2 texts to the families of Jordan
   Avery and Sam Rivera?" Nothing leaves before that press.

### Text: SchoolStatus

- The message is queued in `familyMessages`, the queue the Discipline Tracker
  uses (`functions/lib/familyMessageOutbox.js`). It is a second **kind** of
  message there (`kind: 'outreach'`); the claim, start, report and release
  steps, the leases, "never handed out twice", the 3-day expiry and the
  off / test / live switch are the same code.
- The MathMaster extension takes it while the creator (or the Discipline
  Tracker) is open, exactly as today. No extension change.
- One text to each parent or guardian, 480 characters at most (owner
  2026-11-27).
- **Test mode stays.** In `test`, only the test students can be queued, and the
  extension asks the teacher to confirm each message in its panel.
- **The sent check stays.** A message is `sent` only when the extension saw
  SchoolStatus show it; a Parent Contact is written in that same transaction.
  A message that may have gone out is `unknown`, and the teacher chooses
  **It was sent** or **Send again**.
- The creator shows each queued message's state: Waiting, Sending, Sent,
  Not sent (why), Check SchoolStatus.

**Not verified:** the SchoolStatus path has never run end to end on the real
site (no test student; paste, Send and the sent status are unchecked). This
plan adds nothing to that risk and removes none. The switch should stay `off`
or `test` until the owner has seen one test text arrive.

### Email: Outlook

**Chosen: a filled-in Outlook compose window that the teacher sends.**
MathMaster opens `…/mail/deeplink/compose?subject=…&body=…` in Outlook on the
web (or a `mailto:` link, a teacher setting). Outlook is already signed in as
the teacher.

| Path | Why / why not |
| --- | --- |
| **Compose link (chosen)** | Works today for any teacher with school Outlook. Needs no admin consent, no stored mail password, no extension. Outlook adds the teacher's own signature, image included, so MathMaster never holds the signature. The teacher sees the exact email and presses Send. |
| Extension that fills Outlook's page | Could fill the recipient and press Send, but it reads a page Microsoft changes often, and it could not be tested from this run. Worth doing only once the compose link has shown what is missing. |
| Microsoft Graph (`Mail.Send`) | The best long-term path for a district that approves it: MathMaster sends as the teacher and knows it went. It almost always needs the district's admin to consent, which a teacher cannot give. A per-district channel for later (section 6). |

What the compose link cannot do, said plainly:

- **It does not know the parent's address.** MathMaster holds no family email
  or phone today. The teacher types the name in Outlook's To box (question 2).
- **It does not know the email was sent.** So after Outlook opens, the draft
  shows **I sent it** and **I did not send it**. Only **I sent it** writes the
  Parent Contact. This is the email's "confirm what was actually sent" step.
- A link can only carry so much text, so an email draft stops at 1,500
  characters. **Copy message** is always there as a second way.
- **Not verified:** that the compose link opens with the signature in the
  owner's Outlook. If it does not, `mailto:` is one setting away.

### The log

Each send writes one `parentContactLogs` record, with the fields a hand-typed
contact has, so the history, the CSV export and the principal report read it
like any other:

- method `text` or `email`; reason from the purpose;
- notes: how it went out and **the words that were sent**;
- outcome: "Family message sent" (test mode says so);
- time: when SchoolStatus confirmed it, or when the teacher pressed I sent it.

A given message can only ever write one record (the record's id is made from
the message's id).

## 2. Where the plan in a message comes from

```
planMyTeamsGrades (functions/shared/myTeamsGrades.mjs)
  └─ getMyTeamsGrades            the student's own card
  └─ getStudentTeamsGrades       the teacher's "View as student"
  └─ getClassTeamsOutlook        the teacher's class list
  └─ familyOutreach (new)        the draft of a family message
```

The new callable asks for a student's answer through the same function "View
as student" uses, Late Pass steps included, and hands it to a pure module
(`functions/shared/familyOutreach.mjs`) that only **words** it:

- the steps are `moves`, in the server's `paths.impact` order;
- a step's date is its `closes`;
- the grade is `average`; the missing count is the items with status `missing`.

It adds, multiplies and ranks nothing. A test checks that the steps and dates
in a draft are the ones on that student's card, in the same order.

When there is no plan to show (class not linked to the gradebook, no row for
the student, a district ID to check), the draft is made without one and the
screen says why in the teacher's words. The reason never goes in the message.

### Words a family reads

- Plain sentences, about a 7th-grade reading level. First name only.
- Only this student. The server refuses a message that names another student
  of the class by first and last name.
- No internal terms. The drafts never say #Count, route, Recovery door or
  Sync, and never show an ID. A second try is called "Second try: <the grade
  it raises>". The gradebook is called what the district setting says ("the
  gradebook").
- A Late Pass step, when the student's own steps have one, reads "Use a Late
  Pass to reopen <lesson>". Nothing is ever said about unused passes.
- The screen warns (it does not block) if the teacher's own edit adds one of
  the internal terms.

## 3. Where it lives among the kinds of parent contact

Four ways a teacher reaches a family, one log:

| Kind of contact | Tool | Goes out by | Who writes it |
| --- | --- | --- | --- |
| Conduct today (tardy, device, …) | Discipline Tracker | SchoolStatus text | drafted from the taps |
| A whole class's failing students | Failure notices | TEAMS Email Parents | one message per class; TEAMS attaches each grade |
| **One student or a few, any reason, with their plan** | **Message a family (new)** | **SchoolStatus text or Outlook email** | **drafted per student, teacher edits** |
| A call, a conference, a note sent some other way | Record contact | nothing is sent | the teacher logs it |

**Today's screens:** Parent Contact gets a third view beside Contacts and
Failure notices: **Message a family**. It is its own lazy chunk.

**The new teacher view** (PR #749's plan): Families → Contact is the same
workspace tab (`parentContacts`), so the creator is already there. The plan's
other entry points mount the same component (section 4):

- the student page's **Contact family** button;
- a row of the class Outlook ("who is 1 to 3 steps from passing?") → message
  that family their plan;
- Families → Contact's to-do list ("follow-ups owed") → message.

## 4. How it is built, and how the redesign mounts it

```
functions/shared/familyOutreachDistrict.mjs   the per-district settings (data)
functions/shared/familyOutreach.mjs           purposes, wording, checks (pure)
functions/lib/familyOutreach.js               reads and writes around them
functions/gradingFunctions.js                 exports.familyOutreach (who may ask)
functions/lib/familyMessageOutbox.js          + the 'outreach' kind in the queue

src/platform/teacher/familyOutreachModel.js   the screen's own logic (pure)
src/platform/teacher/familyOutreachStore.js   the callable
src/components/teacher/FamilyMessageCreator.jsx   the screen (lazy)
```

One callable, `familyOutreach`, teacher of record only, with actions:
`open` (settings, the district's choices, recent messages), `saveSettings`,
`draft`, `sendTexts`, `logEmail`.

**Mounting it** (for the redesign):

```jsx
const FamilyMessageCreator = lazy(() => import('.../components/teacher/FamilyMessageCreator.jsx'));

<FamilyMessageCreator
  classes={classes}            // the teacher's classes
  students={students}          // the roster rows the workspace already holds
  initialClassId={classId}     // optional: the top-bar class
  initialStudentIds={[id]}     // optional: "Contact family" on a student page
  initialPurpose="plan"        // optional
/>
```

It needs nothing else from the workspace: it loads its own settings, drafts
and message states through its callable, and installs the extension's bridge
while it is open. It imports nothing from `components/teacher/next/` and the
redesign PRs need no edit to carry it; when Families → Contact is rebuilt
(phase 4), render the component there and pass the top-bar class.

**Firestore.** One new server-only collection, `familyOutreachSettings`
(the teacher's sign-off name, tutoring times and email choice), with
`allow read, write: if false`. **The owner deploys rules.** No new index: the
queue's existing queries are reused.

## 5. What to add around it, and how far this goes

Built now (the quick version): the creator, both channels, the log, the
per-district settings object, the teacher's settings.

Next, in the order I would build them:

1. **Who needs a message (a to-do list).** "Below 70, a plan of 1 to 3 steps,
   no contact in 14 days." Read from the class Outlook and the contact log.
   One press opens the creator with those students ticked. This is the
   redesign's Families → Contact to-do.
2. **Did it work?** A week after a message, show beside the contact whether
   the steps in it were done and where the grade went. It turns the log into
   evidence ("contacted Dec 8; 2 of 3 steps done; 64 → 71") for a parent
   conference, an intervention meeting or a failure-notice record.
3. **Family addresses.** The gradebook's Email Parents list already has each
   parent's address. The TEAMS extension can read the list for a class into a
   server-only store, so an email opens with To filled in. No address would
   ever be in the repository or shown to another family.
4. **Spanish, then other languages.** A district setting. The fixed words are
   translated once and reviewed by a person; assignment names stay as the
   student sees them. The teacher picks a family's language per student, and
   it is remembered.
5. **The student sees it too.** A line on the student's card: "Your teacher
   sent your family your plan on Dec 8." Same plan, three readers.
6. **Good news, found for the teacher.** "Up 10 points since the last read",
   "finished every step". One press, a positive note. Most contact home is bad
   news; this changes the ratio at almost no cost.
7. **A weekly round.** Fridays: the to-do list, drafted, waiting for one press.
   Still never automatic: the teacher always presses Send.
8. **More ways out, per district.** Microsoft Graph or Gmail where the district
   consents; the gradebook's own email for one student; the district's
   messaging tool (ParentSquare, Remind, TalkingPoints, …); a printed letter.
   Each is one more channel in the district settings and one sender.
9. **For a campus or a district.** Contact-log reports by class, by reason and
   by week; "every failing student had a documented contact before the grade
   posted", which many districts require.

What I would not build: messages that send by themselves, and anything that
puts one student's information in another family's message.

## 6. What is per district

One data object, `functions/shared/familyOutreachDistrict.mjs`. Today there is
one profile, the default; a district's own profile overrides any part of it.
Nothing here is in the code paths as a constant.

| Setting | Default now | Why it differs |
| --- | --- | --- |
| `gradebook.familyName` | "the gradebook" | what families call it (a portal's name) |
| `gradebook.passing` | 70 | the passing mark |
| `channels.text` | on, through SchoolStatus, 480 characters, one text per guardian | another district has another tool, another length, or none |
| `channels.email` | on, Outlook compose link, 1,500 characters, teacher enters the recipient | Gmail, Graph with consent, or the gradebook's email |
| `purposes` | plan, missing work, good news, note | a district may add or remove one |
| `plan.stepsInText`, `plan.stepsInEmail` | 3, 5 | taste |
| `plan.showAverage` | yes | some districts do not put a grade in a text |
| `languages` | English | Spanish and others, once reviewed |
| `requiredWording.text`, `.email` | none | a line a district requires in every message |
| `logging.keepBody` | yes | whether the log keeps the words or only that it was sent |
| `batchMax` | 40 | |

Per teacher (never constants in code): the name they sign with, their tutoring
times, and whether email opens in Outlook on the web or the default mail app.

Not per district, on purpose: the teacher presses Send; one family sees one
student; every send is logged.

## 7. Questions for the owner

Each has my recommendation. The code assumes it.

| # | Question | Recommendation (**ASSUMED**) |
| --- | --- | --- |
| 1 | Outlook: a filled-in compose window you send yourself, an extension that fills Outlook's page, or Microsoft Graph? | The compose window now. Graph later for a district whose admin consents. |
| 2 | MathMaster has no parent email addresses. Type the recipient in Outlook for now? | Yes for now. Next: read the addresses from the gradebook's Email Parents list with the extension (section 5, item 3). |
| 3 | Put the grade number in the message? | Yes: the gradebook average as last read. Never the projected or best-possible number: a family reads an estimate as a promise. |
| 4 | How many steps? | 3 in a text, 5 in an email, in the "Biggest boost" order the student sees first. |
| 5 | Keep the full words of each message in the Parent Contact log? | Yes. |
| 6 | Who can send? | Only the class's teacher of record: the message goes out under their name from their own SchoolStatus or Outlook. |
| 7 | May a family message mention a Late Pass? | Only when it is one of the student's own steps, as "Use a Late Pass to reopen …". Never what happens to unused passes. |
| 8 | Spanish? | Not in the first version. It needs a person to review the wording once. |
| 9 | Should Good news include the plan? | No, unless you tick "Add the plan". |
| 10 | SchoolStatus has still not been checked live. Keep the switch on test until one test text has arrived? | Yes. Email does not depend on it. |
| 11 | The compose link should bring your Outlook signature. If it does not in your Outlook, switch to the default mail app (`mailto:`)? | Yes; it is a setting on the screen. |

## 8. What this plan could not verify

- SchoolStatus end to end (as above).
- The Outlook compose link in the owner's tenant: that it opens signed in, with
  the signature, and takes 1,500 characters.
- Real data: every test and screenshot uses made-up students.

## 9. Build order

1. This plan.
2. **SERVER CHANGE**: the settings, the wording, the callable, the queue's
   second kind, the log. Tests. One rules line.
3. The screen, in Parent Contact → Message a family. Tests and fixture
   screenshots.
4. Later, each its own PR: the to-do list, "did it work?", family addresses,
   Spanish.
