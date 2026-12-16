# Restroom pass: design

**Design only. No code, no rules, no deploy.** Written 2026-12-10 against `main` at `2b3f604c`
and, read-only, the district-platform branches as they stood that day
(`claude/district-platform-phase2` at `f3585185`, `claude/lane-district-switches` at `fcb23df1`,
`claude/lane-privacy-security-docs` at `03b6be2c`). Nothing in those branches was changed.

**Timing.** Finals are December 14 to 18, 2026. Nothing from this design ships before finals.
The build starts only after the owner answers section 15, most likely over winter break, with a
pilot in one class in January 2027.

Every student name in this document is made up.

---

## 1. Summary

A student asked for a restroom pass inside MathMaster, so asking is one click. The district has
no digital pass system. The owner wants a simple version:

- A student presses a button to ask. Before asking, the student can see how long the line is.
- A timer applies the district's rule: no passes in the first 20 minutes or the last 20 minutes
  of class, and none in the lunch periods (3rd and 6th).
- A teacher can set a weekly limit so nobody has to keep count.
- The teacher approves. The platform records when the student left and came back.
- After 5 minutes the teacher is reminded. After a longer time the platform can ask the teacher
  whether to pause that student's passes.
- The records become evidence the teacher can look at later.

**What this design adds to that, and why:**

1. **An Emergency button that always works.** It skips the line, the time windows, the weekly
   limit and any pause, tells the teacher at once, and is logged. Every screen also says:
   "You can always ask your teacher in person."
2. **A private "no limits apply" mark** for a student with a 504 plan, an IEP or a medical need.
   The teacher sets it. The platform stores no reason.
3. **The platform never takes passes away by itself.** It may ask the teacher. Only the teacher
   decides, and the teacher can undo it. A pause turns the button off; it never means "may not
   go". The student asks in person, and Emergency stays on.
4. **Restroom records are treated as sensitive.** Only the class's teachers see them. They never
   reach families, grades, other students, points, or anything automatic about discipline.
5. **Classmates see the line as numbers, not names**, and never how long anyone has been out.
6. **It is a district feature switch** (`restroomPass`) with its policy as district and teacher
   settings, in the shape the district-platform project already uses, so it can be built as one
   more lane under that project's lead.

**Added by the owner on 2026-12-10: pass tiers (section 19).** Each student gets one pass per
school week and holds at most 2. A pass is Bronze, Silver or Gold. A week without a pass moves
the student's lowest pass up one tier. A higher pass goes ahead of a lower one in the line, and a
Gold pass may be used as a second pass in a week. Weeks with no school, read from the district
calendar the platform already has, give no passes. When a class turns tiers on, they replace the
plain weekly limit. They wait for a campus administrator like the limit does (section 16,
question 11).

**Added by the owner, second (2026-12-10): section 20.** Students may get in line during the
first 20 minutes. They are told they are in line and that passes open when the first 20
minutes end. The teacher is not interrupted until then; at that moment a pop-up opens on the
teacher's screen with the line. After that, every new request opens the same pop-up. An approved
pass shows a running timer on the student's screen. When the student comes back, "I'm back"
asks the teacher to clear the pass, so the teacher does not forget. A pass is used only when
the teacher approves it. A district that uses Securly for passes gets a connector, and
MathMaster's own pass is then off for that district.

### The seven firm rules

These are fixed. Every later section follows them.

| # | Rule |
| --- | --- |
| R1 | **A student's real need is never blocked.** The Emergency path skips the line, the time windows, the weekly limit and any pause, alerts the teacher at once, and is logged. The platform is never the only way out: a student can always ask the teacher in person, and every pass screen says so. |
| R2 | **A student with a 504 plan, IEP or medical need can be marked by the teacher as having no limits.** The platform stores the mark and never the reason. No free-text field exists anywhere in this feature. |
| R3 | **A pause (revocation) is never automatic.** The platform may ask; only the teacher decides; the teacher can undo it at any time. |
| R4 | **Restroom records are sensitive** (how often someone goes can reflect a medical condition). They are visible to the class's teachers only: never to families, never in grades, never to other students, never in automated discipline. Section 9.5 says how long they are kept and how they are deleted. |
| R5 | **Other students see at most the line**, never how long a classmate has been out. A nudge to waiting students never names or times the student who is out. |
| R6 | **Pausing passes and tracking patterns stay off until a campus administrator has cleared them** (section 16). Many districts do not allow denying restroom access. This document draws no legal conclusion. |
| R7 | **Nothing here messages a student's family, and nothing here contacts anyone outside the classroom.** |

---

## 2. A minimal first version, and what comes later

The owner asked for a simple version. This is the smallest one that is safe.

### First version (the January pilot)

| In | Why it cannot wait |
| --- | --- |
| The Restroom pass button and panel for students | The feature itself |
| The line, shown as numbers | The owner's idea; costs nothing extra |
| The timer: no-pass minutes at the start and end, and no-pass periods | The district's policy |
| Emergency | R1 |
| "You can always ask your teacher in person." on every screen | R1 |
| The teacher's list: Approve, Not now, Back, Give a pass | The feature itself |
| The teacher's alert: a pop-up with the line, and a chime, on any MathMaster teacher screen (section 20.3) | Without it the line stalls |
| Time out, and the 5-minute reminder to the teacher | The owner's request |
| The "no limits apply" mark | R2 |
| An optional weekly limit per class, or the pass tiers of section 19 (each off unless the teacher turns it on, and only after section 16) | Small, and asked for |
| Deleting records: at the end of the year, with a deleted student, with a district's data | R4: no record without its deletion path |
| The district switch and settings | So it fits the district project from day one |

### Later, each its own step

| Later | Waits for |
| --- | --- |
| "Today is different": change today's times, open passes now, or close them for the day | Useful, not required to start (a changed bell schedule already works, section 10) |
| A class view for the projector: the timer and the line as numbers | Pilot feedback |
| A phone page for the teacher (approve from a phone in a pocket) | Pilot feedback |
| The longer-absence question and the pause, with undo | **A campus administrator (R6)** |
| Records in the student case review, and pattern signals | **A campus administrator (R6)** |
| A nudge to waiting students when a request has gone unanswered | The owner's decision 3 |
| Approve automatically when nobody is out and nobody is waiting | Pilot feedback; the owner's choice |
| A district administrator's own screen for the settings | The district project's own admin screen (its decision D7) |

---

## 3. Words used here

| Word | Meaning |
| --- | --- |
| Pass | One approved trip out of the room. |
| Request | A student's ask. It becomes a pass when the teacher approves. |
| Line | The requests that are waiting, in order. |
| Open window | The part of a period when passes may be asked for: after the no-pass minutes at the start, before the no-pass minutes at the end. |
| No-pass period | A period with no passes at all (the lunch periods). |
| Pause | The teacher turns the pass button off for one student until a date. The owner's word was "revoke". "Pause" is what the screens say, because the student can still ask in person. |
| No limits apply | The teacher's private mark on a student (R2). The words "exempt", "504", "IEP" and "medical" never appear on a student's screen. |

---

## 4. What the student sees

The button is **Restroom pass**, on the student's Home, only when the student's class has the
feature on. It opens a small panel. Every state of the panel ends with the same line:

> You can always ask your teacher in person.

and every state has the **Emergency** button.

All words are short and plain (about a grade 9 reading level or below). `12`, `2`, `4`,
`Monday` and `Jan 29` are examples.

| # | State | The student reads | Buttons |
| --- | --- | --- | --- |
| S1 | Class not in session | **Class is not in session.** Passes work during your class period. | Emergency |
| S2 | No-pass minutes, start of class | **Passes open in 12 min.** No passes in the first 20 minutes of class. You can get in line now. (Section 20.2; after joining, S25.) | Get in line, Emergency |
| S3 | No-pass minutes, end of class | **Passes are closed for the rest of class.** No passes in the last 20 minutes. Class ends in 14 min. | Emergency |
| S4 | No-pass period (lunch) | **No passes this period.** This is a lunch period. Please go at lunch. | Emergency |
| S5 | Class too short today for any open window | **No passes this period.** Class is short today. | Emergency |
| S6 | Open, nobody waiting | **Passes are open.** No one is waiting. | Ask to go, Emergency |
| S7 | Open, a line | **Passes are open.** 3 people are waiting. You would be number 4. | Ask to go, Emergency |
| S8 | Waiting | **You are number 2 in line.** Stay in your seat until this says "Go now". | Leave the line, Emergency |
| S9 | Waiting, first | **You are next.** Stay in your seat until this says "Go now". | Leave the line, Emergency |
| S10 | Approved, out | **Go now.** Your pass started at 10:42. A timer counts up from 0:00 (section 20.4). Come straight back. Press "I'm back" when you sit down. | I'm back |
| S11 | Back | **Welcome back.** Your teacher will clear your pass. Then: **Your pass is closed.** (Section 20.5; S26.) | (closes itself once cleared) |
| S12 | Teacher pressed "Not now" | **Not right now.** Your teacher will tell you when. You are still in line. | Leave the line, Emergency |
| S13 | Weekly limit reached | **You have used your 2 passes this week.** New passes start Monday. If you need to go, ask your teacher. (With pass tiers on, section 19.7 has this state's words.) | Emergency |
| S14 | Paused by the teacher | **Your teacher has paused your passes until Jan 29.** If you need to go, ask your teacher. | Emergency |
| S15 | No limits apply | The same as S6. After "Ask to go" the student reads S10 at once. Nothing on the screen says why. | Ask to go, Emergency |
| S16 | Emergency, asking | **Emergency?** You can go now. Your teacher will be told right away. | Go now, Cancel |
| S17 | Emergency, out | **Go now.** Your teacher has been told. Press "I'm back" when you sit down. | I'm back |
| S18 | Class ended while waiting | **Class is over.** Your request was closed. | (closes itself) |
| S19 | Teacher closed passes for today | **No passes on MathMaster today.** Ask your teacher. | Emergency |
| S20 | The platform cannot be reached | **The pass button is not working right now.** Ask your teacher in person. | (none; the in-person line stays) |
| S21 | Bell times for today are not known | The same as S6 or S7: the timer is off and the teacher decides each request (section 10.4). | Ask to go, Emergency |

Notes:

- **A student sees their own time and nobody else's.** S10 shows when their own pass started.
  Nothing shows how long a classmate has been out.
- **The countdown in S2 and S3** is worked out on the student's device from the bell schedule it
  already holds, corrected by the server's clock. The server checks again when the student
  presses the button; the server's clock decides.
- **S13 and S14 never say "denied".** Both point to the teacher in person.
- **S15 looks like S6** to anyone looking over the student's shoulder.
- **Leaving the line** needs no reason and leaves no mark against the student.
- **The Emergency button** asks once (S16) so a slip of the finger is not logged as an
  emergency. It does not ask why.

---

## 5. What the teacher sees

The teacher has one small panel, **Restroom passes**, for the class in session. It opens from an
alert, from the class page, or from Home.

The names below are made up.

| # | State | The teacher reads | Buttons |
| --- | --- | --- | --- |
| T1 | Class not in session | **No class in session.** Passes work during a class period. | Settings |
| T2 | No-pass minutes, start | **Passes open in 12 min** (first 20 minutes). | Give a pass |
| T3 | No-pass minutes, end | **Passes are closed** (last 20 minutes). Class ends in 14 min. | Give a pass |
| T4 | No-pass period | **No passes this period** (lunch period). | Give a pass |
| T5 | Class too short today | **No passes this period.** Class is too short today for the district's no-pass minutes. | Give a pass |
| T6 | Open, nobody waiting, nobody out | **Passes are open.** No one is waiting. No one is out. | Give a pass |
| T7 | A request | **Waiting (2).** 1. Avery T. 2. Sam R. (With pass tiers on, each row also shows its tier: "1. Avery T. (Gold)", section 19.5.) | Approve, Not now (on each row) |
| T8 | Someone is out | **Out (1).** Avery T., out 3 min. | Back |
| T9 | Out 5 minutes | **Out 5 minutes: Avery T.** | Back, Still out |
| T10 | Out a longer time | **Out 12 minutes: Avery T.** If you are worried, follow your campus steps for a student who has not come back. | Back, Remind me in 5 min |
| T11 | Student pressed "I'm back" | A pop-up: **Avery T. says they are back.** 6 min. Clear the pass? (Section 20.5.) | Clear, Clear and approve the next student, Not back yet |
| T12 | Weekly limit reached | On the roster row: **Used 2 of 2 this week.** The student cannot ask on MathMaster until Monday. (With pass tiers on: **Holds: Gold, Bronze. Used 1 this week.**, section 19.7.) | Give a pass |
| T13 | Paused | On the roster row: **Passes paused until Jan 29.** | Turn passes back on |
| T14 | No limits apply | On the roster row, to the teacher only: **No limits apply.** | Remove the mark |
| T15 | Emergency | **Emergency pass: Sam R. left at 10:47.** | Back |
| T16 | After a long pass, if the pause is turned on (section 7.3) | **This pass lasted 14 minutes. Pause this student's passes?** Talk with the student first. A long pass can have a good reason. | No, keep passes on; Pause passes... |
| T17 | Choosing a pause | **Pause for:** 1 week, 2 weeks, 3 weeks. The student can still ask you in person, and Emergency stays on. | Pause, Cancel |
| T18 | Bell times for today are not known | **Today's bell times are not set, so the timer is off.** You decide each request. | Set today's times |
| T19 | Teacher closed passes for today | **Passes on MathMaster are off for today.** Students are told to ask you. | Turn back on |
| T20 | Class ended with someone still out | **Class ended. Avery T. was not marked back.** The record says "not marked back". No time is saved. | Mark back at 11:05, Leave as is |

Notes:

- **Give a pass** lets the teacher issue a pass to any student at any time, in any state. It is
  how an in-person ask is recorded, and it is never blocked by the timer, the limit or a pause.
  The teacher chooses whether it counts toward the weekly limit (default: it does not).
- **Not now** has no text box. It keeps the student in line (S12).
- **How many can be out at once** is a class setting (default 1). When that many are out,
  Approve asks: "1 student is already out. Approve anyway?"
- **The class settings** are one short form per class: on or off, the weekly limit, how many may
  be out at once, the reminder minutes, and (later) the nudge and the pause.
- **Setting the "no limits apply" mark** is on the student's row. The form has one sentence
  ("Use this for a student whose plan or health need means pass limits must not apply. MathMaster
  does not ask why and does not store a reason.") and no text box.

### 5.1 A class view for the projector (later)

A separate page the teacher can put on the projector. It shows no names and no times out:

> **Restroom passes**
> Open in 12:30 · Waiting: 2 · Out: 1
> You can always ask your teacher in person.

Its use is the timer: students stop asking "can I go yet?" in the first 20 minutes. It is fetched
only when opened.

---

## 6. How the teacher is alerted while teaching

The teacher is at the board, not looking at MathMaster. If no alert reaches them, the line
stops, and students go back to raising a hand. A second problem: the teacher's screen is often
on the projector, so an alert that shows a name shows it to the whole class.

MathMaster has no push notifications today (no service worker, no messaging service). Adding
them is a separate, larger piece of work and is not proposed here.

| Option | What it is | For | Against |
| --- | --- | --- | --- |
| A | **A chime and a small banner on every teacher screen.** The banner shows a count, never a name: "Restroom: 1 waiting". Names are only inside the panel the teacher opens. | Works on the device already in use. Safe on a projector. No new permission. | The MathMaster tab must be open on the teacher's device. A muted laptop makes no sound. |
| B | **A phone page.** The teacher opens a small MathMaster page on a phone and leaves it on. It vibrates and chimes, and Approve and Back are one press. | The teacher approves from anywhere in the room. Names never reach the projector. | Needs the teacher's own phone and a screen that stays awake. One more thing to open. |
| C | **Desktop notifications from the browser.** | Shows even when another tab is in front. | Needs a permission; shows a pop-up on a projected screen; school devices often block it. |
| D | **Approve automatically** when nobody is out, nobody is waiting, the window is open and the limit is not reached. The teacher is told. | The line never waits for the teacher. | The owner asked for teacher approval. A student leaves without the teacher knowing first. |
| E | **The class view on the projector** (section 5.1). The count is always in sight. | No sound needed. No names. | Uses the projector, which the lesson usually needs. |

**Changed by the owner (section 20.3):** the first version opens a pop-up with the line on the
teacher's screen, not only a banner with a count. Names in it follow decision 20.

**Recommendation: A in the first version; B next; E with it; D only if the pilot shows the line
stalling and the owner chooses it. Not C.**

Details of A:

- One chime for a new request. A different, more urgent sound for an Emergency pass, and the
  banner says "Restroom: emergency pass used". Still no name.
- The chime sounds once more at the reminder minutes (5) and at the longer time. It does not
  repeat every minute: an alert that never stops is an alert that gets muted.
- The browser tab's title shows the count, "(1) MathMaster", so a glance at the tab bar is
  enough.
- The banner and the chime work on every teacher tab, in both the classic and the new teacher
  view.
- A teacher setting, "Show names in the alert", is off by default and says why: "Leave this off
  if your screen is ever on the projector."

---

## 7. The 5-minute reminder and the longer absence

### 7.1 At the reminder minutes (default 5)

- **The teacher** sees T9 and hears one chime.
- **The student who is out** sees nothing new (their device is on their desk).
- **Students who are waiting** see nothing about the student who is out (R5). Their own screen
  still says "You are number 1 in line."

### 7.2 Should waiting students be told, and asked to remind the teacher?

The owner was unsure. There are two different reasons a line stops, and they need different
answers.

| Why the line is not moving | Tell waiting students? |
| --- | --- |
| **The teacher has not answered a request.** Nobody is out, or fewer are out than the class allows. | **Yes, this is safe.** It says nothing about any classmate. After 3 minutes the first student in line reads: "Your teacher may not have seen your request. You can raise your hand." |
| **A student is out and has not come back**, and the class allows one out at a time. | **No.** Any message that appears only when a classmate has been gone "a long time" is a message about that classmate's time out, even with no name on it. The room can see whose seat is empty. The teacher already has the reminder (7.1). |

**Recommendation:** the first kind of nudge, to the first student in line only, off until the
owner turns it on (decision 3). Never the second kind. The first kind is worked out on the
student's own device from "how long have I been first, and is the class's out-count below its
limit"; it needs no timer on the server.

### 7.3 At the longer time, and the question about pausing passes

The owner asked that after a longer time the platform ask the teacher whether to revoke the
student's restroom privileges for the next 3 weeks.

**What the design fixes (R3, R1):**

- The platform only **asks**. No pause ever starts by itself.
- It asks **after the student is back**, not while the student is out. While a student is out
  for a long time the right question is "is this student all right?", and T10 says so. A
  decision about consequences made while the student is missing is made without the student.
- It **never asks** after an Emergency pass, for a student marked "no limits apply", or for a
  pass the teacher gave by hand.
- The question (T16) reminds the teacher to talk with the student first, and its first button
  is "No, keep passes on".
- A pause **turns off the button, not the restroom**. The student reads S14: ask your teacher.
  Emergency stays on. Give a pass still works.
- The teacher can **undo** a pause at any time (T13), and the undo is recorded.
- The length is the teacher's choice up to the district's maximum (3 weeks in the owner's
  district's settings).
- **The whole pause feature is off** unless the district's setting `revocationAllowed` is on,
  and that setting stays off until an administrator has cleared it (R6, section 16).

**Options for when to ask:**

| Option | When the platform asks | Cost |
| --- | --- | --- |
| a | After any pass longer than the longer time (default 10 minutes) | Asks often. One slow day raises the question about a student with no pattern. |
| b | **After a pass longer than 15 minutes, or the second pass over 10 minutes in the same two weeks** | Asks rarely; asks about a pattern, not a bad day. Recommended. |
| c | Never ask. The teacher can pause from the student's row when they choose. | Simplest and safest. The teacher gets no prompt, so nothing "keeps track" for them. |

**Recommendation: b**, and only after section 16 is cleared. Until then, c without the pause
button: the first version has the reminders (T9, T10) and no pause at all.

### 7.4 When nobody marks the student back

If class ends with a pass still open, the pass closes as **"not marked back"** (T20). No length
is saved and it is left out of every time calculation. A forgotten button must not turn into a
record that a student was gone for 50 minutes.

---

## 8. Emergencies

The owner was unsure how emergencies should work. Options:

| Option | How it works | For | Against |
| --- | --- | --- | --- |
| 1 | **Go now.** One confirm ("Emergency? You can go now."), then the student goes. The teacher is alerted at once. No approval. | Never blocks a real need (R1). Simple. | A student can misuse it. |
| 2 | Emergency goes to the top of the teacher's list and still needs Approve. | The teacher stays in control. | If the teacher is not looking, a real emergency waits. That breaks R1. |
| 3 | A set number of emergencies per student per term. | Limits misuse. | A limit on emergencies is a block on a real need. That breaks R1. |
| 4 | No Emergency button; the student asks in person. | Nothing to misuse. | Then the platform's timer and limits are a wall with no door on the screen where the student is looking. |

**Recommendation: option 1.**

- It skips the line, the no-pass minutes, the no-pass periods, the weekly limit and any pause.
- It is logged as an emergency pass, with its times, like any pass.
- It **does not** count toward the weekly limit, never raises the pause question, and never
  feeds anything automatic.
- **Misuse is handled by the teacher, as a conversation.** The teacher's list shows which passes
  were emergencies. The platform does not count them against the student, cap them, or flag the
  student.
- An Emergency pass does not appear in the line the class sees. The out-count goes up by one,
  as it does for any pass.

**A student marked "no limits apply"** gets the same "Go now" from the ordinary button (S15),
with the ordinary chime. For the class it is indistinguishable from an ordinary approved pass.
Whether such a student should instead wait for Approve is open question Q1 (section 14) and decision 9.

---

## 9. Data model

### 9.1 Principles

- **Every write goes through the server** (callables on the Admin SDK), as for the Late Pass and
  class rewards. No browser writes any of these collections, not even the root administrator's.
  A browser that could write a request could skip the timer; one that could write a status could
  lift its own pause or read someone's mark.
- **No free text anywhere.** No reason, no note, no "why". A field that cannot hold a medical
  reason cannot leak one (R2).
- **What the class can read holds no names and no times out** (R5).
- **Every record carries its district**, through the district project's `stamp(place, record)`
  (`functions/shared/districtTenancy.mjs`), like every other backend write.

### 9.2 Collections

Four collections. All are a district's data.

**`restroomPassClassPolicies/{classId}`**: a class's settings. One document per class.

| Field | What |
| --- | --- |
| `enabled` | The teacher turned the pass on for this class. |
| `weeklyLimit` | A whole number, or null for no limit. Never above the district's maximum. |
| `maxOutAtOnce` | Default 1. |
| `reminderMinutes`, `longAbsenceMinutes` | Within the district's bounds. |
| `nudgeWaiting` | Decision 3. Default false. |
| `today` | `{ dateKey, period, mode }` where mode is `closed`, `openNow` or `times` (with `start` and `end`). It applies to that date and period only, so it ends by itself. |
| `authorizedTeacherEmails`, `updatedAt`, `updatedBy`, `district` | As elsewhere. |

Read: the class's teachers, and the class's own students (single read only), as
`latePassClassPolicies` is read today. It holds nothing about any student.

**`restroomPassBoards/{classId}`**: what the class may see, live. One document per class,
overwritten each period. No history.

| Field | What |
| --- | --- |
| `dateKey`, `period` | Which meeting this is. |
| `waiting` | An ordered list of line tokens: random strings, one per waiting request. A student finds their own token (from their own request) in the list; its place is their number. A token says nothing about whose it is. |
| `outCount` | How many are out now, of any kind. A number only. |
| `maxOutAtOnce` | Copied from the class's settings, for the nudge (7.2). |
| `updatedAt`, `district` | |

Read: the class's teachers and the class's own students. Never a name, a student id or a time
out. If the owner chooses first names in the line (decision 2), each entry would also carry a
first name; that is the only change.

**`restroomPassRequests/{requestId}`**: one request and the pass it became. This is the record.

| Field | What |
| --- | --- |
| `classId`, `studentId`, `dateKey`, `period`, `weekKey` | Where and when. |
| `kind` | `regular`, `emergency` or `teacherGiven`. A pass by a student with the mark is stored as `regular` (see the note below). |
| `status` | `waiting`, `out`, `back`, `left` (the student left the line), `closedAtBell`, `notMarkedBack`. Section 20 adds `backClaimed` (the student pressed "I'm back"; the teacher has not cleared it yet) and `closedAtWindowEnd` (still in line when the last 20 minutes began). |
| `open` | True while `waiting` or `out`. What the live listeners ask for. |
| `lineToken` | The random token on the board. |
| `requestedAt`, `approvedAt`, `backAt` | Server times. |
| `backMarkedBy` | `teacher` or `student`. |
| `outSeconds` | Set when the student is back. Absent for `notMarkedBack`. |
| `countsTowardLimit` | True only for an approved `regular` pass, and a `teacherGiven` one the teacher chose to count. |
| `notNowCount` | How many times the teacher pressed Not now. |
| `authorizedTeacherEmails`, `deleteAfter`, `district` | Who may read; when it is deleted (9.5). |

Read: the class's teachers (through `authorizedTeacherEmails`, the field the ledger and the Late
Pass already use), and the student, their **own open request only**. A student cannot list their
past passes from a browser. Their count for this week comes from the server (`restroomPassState`).

Note: a student can read their own open request, so a request never says that its student has
the mark. That fact lives only on the teacher-only status record, and the teacher's screens join
the two. The rule for the lane: nothing a student's browser can read says the student has the
mark.

**`restroomPassStudentStatus/{classId}__{studentId}`**: what is true of one student in one class.
**Teachers only.**

| Field | What |
| --- | --- |
| `noLimits`, `noLimitsSetAt`, `noLimitsSetBy` | The mark (R2). No reason. |
| `pausedUntil` | A date, or null. |
| `pauses` | A list: `{ from, until, by, undoneAt, undoneBy }`. The pause and its undo (R3). |
| `weekKey`, `usedThisWeek` | The weekly count, kept here so a request needs no query. |
| `authorizedTeacherEmails`, `deleteAfter`, `district` | |

Read: the class's teachers. No student reads it. A student learns "paused" or "limit reached"
from the server's answer, in the words of S13 and S14.

### 9.3 Who writes: the callables

One new domain module, `functions/restroomPassFunctions.js`, loaded by `functions/index.js` like
the others. The rules of the feature are pure and shared, in `functions/shared/restroomPass.mjs`
(the windows, the settings resolver, who may ask, the week key, every sentence on the screens).
The database work is in `functions/shared/restroomPassStore.mjs`, each change one transaction.

| Callable | Who | What |
| --- | --- | --- |
| `restroomPassState` | Student | The panel's state: which of S1 to S21, the times, the student's count this week. Reads only. |
| `requestRestroomPass` | Student | Ask to go, or Emergency. Checks the window with the server's clock, the limit, a pause, the mark. Writes the request, the board and the status in one transaction. |
| `leaveRestroomPassLine` | Student | Leave the line. |
| `markRestroomPassBack` | Student | "I'm back": stops the timer and asks the teacher to clear (section 20.5). |
| `decideRestroomPass` | Teacher | Approve, Not now, Back, Clear, Clear and approve the next student, Not back yet, Give a pass. |
| `saveRestroomPassClassPolicy` | Teacher | The class's settings and "today is different". Refuses values outside the district's bounds. |
| `setRestroomPassStudentStatus` | Teacher | Set or remove the mark; pause; undo a pause; remove a record made by mistake. |
| `loadStudentRestroomEvidence` | Teacher | Later (section 13). Reads only. |
| `tidyRestroomPasses` | Scheduled, nightly | Closes anything left open, clears boards, deletes what has passed its `deleteAfter`. |

Each callable checks who is calling, then `requireDistrictFeature('restroomPass', request.auth)`,
then does its work, in that order (the district project's decision D6). The scheduled job asks
`districtFeatureEnabled('restroomPass')` and does nothing when it is off.

No timer runs on the server during class. The reminder (T9, T10) is worked out on the teacher's
device from `approvedAt`; the nudge on the student's device from the board. A pass left open is
closed by the next action in that class or by the nightly job.

A request is one transaction of about 5 reads (the class, the bell schedule, the class's
settings, the board, the student's status) and 3 writes.

### 9.4 Rules and indexes

**Rules:** four new `match` blocks in `firestore.rules`, each
`allow create, update, delete: if false`. Reads:

| Collection | Read |
| --- | --- |
| `restroomPassClassPolicies/{classId}` | `get`: the class's teacher, or a student of that class (the existing `classRewardClassTeacher` and `classRewardClassStudent` checks). `list`: nobody but the root administrator. |
| `restroomPassBoards/{classId}` | The same. |
| `restroomPassRequests/{id}` | A teacher in `authorizedTeacherEmails`; or the student who owns it **and** `open == true`. |
| `restroomPassStudentStatus/{id}` | A teacher in `authorizedTeacherEmails`. Nobody else. |

`classRewardClassStudent` reads the student's grade record to learn their class, so each student
listener costs one extra read when it starts.

When the district project's rules enforcement lands (its item 12), these four blocks take the
same district check as every other block. They are new "granting permissions" for its isolation
matrix: three role-wide reads and one owner-tied read.

**Emulator tests**, a new `tests/rules/restroomPassRules.test.mjs`, at least:

- No browser creates, changes or deletes a document in any of the four collections: not a
  student, not a teacher, not the root administrator.
- A student of the class reads the class's settings and board; a student of another class does
  not; nobody lists either collection.
- A student reads their own open request; not their own closed one; not a classmate's, open or
  closed; and cannot list requests by class.
- A student cannot read any status record, including their own.
- The class's teacher reads requests and status for their class; another teacher does not.
- A record that carries `district` is refused by no rule (the district project's
  `districtStampRules` pattern).

**Indexes** (`firestore.indexes.json`), three composites on `restroomPassRequests`:

1. `authorizedTeacherEmails` (array-contains) + `open`: the teacher's live list, one listener
   for all their classes.
2. `studentId` + `open`: the student's own open request.
3. `studentId` + `classId` + `requestedAt` (descending): the evidence read (later).

The nightly job's `deleteAfter` filter uses the automatic single-field index.

### 9.5 How long records are kept, and how they are deleted

| What | Kept |
| --- | --- |
| The board | Overwritten every period. No history exists. |
| Requests and passes | **Until the end of the school year, then deleted.** Each record is written with `deleteAfter` = the last day of the school year plus 30 days (from `functions/shared/schoolYearCalendar.mjs`). The nightly job deletes what has passed it. |
| A student's status (the mark, pauses, the count) | The same. The mark is entered again each year: plans change, and a mark that lives forever is one nobody reviews. |
| A class's settings | Kept while the class exists. Holds nothing about a student. |

Also:

- **A record made by mistake** can be removed by the teacher. It is deleted, not hidden, and the
  weekly count is put right.
- **When a student is deleted,** the existing student-deletion path removes their requests and
  status. This is part of the first build step that creates the collections, not a later one.
- **When a district's data is deleted or exported,** the four collections are included because
  they are in the tenancy inventory as a district's (section 11.4).
- The district may set a **shorter** time (`recordRetentionDays`); it cannot set a longer one
  than the school year.

The other choice, keeping records for 60 or 90 days, is in decision 8.

### 9.6 What live updates cost, for a class of 30 for one period

Live Challenge puts each player's row in its own document, because 30 students answer at the
same second and one shared document would be fought over. A restroom line changes a few times a
period, one student at a time, so one board document per class is enough, and it is the cheapest
shape to listen to.

**Who listens:**

- A student listens to the board and to their own open request **only while the pass panel is
  open or they are in line or out**. Home does not listen.
- The teacher has one listener for all their open requests (index 1) and reads the board for
  the class in session.

**Changes in one period.** With a 90-minute period and 20 no-pass minutes at each end, the open
window is 50 minutes. One out at a time at about 6 minutes each is at most about 8 passes. Each
pass changes the board about 3 times (asked, approved, back): about 25 board changes.

| Case | Document reads in one period |
| --- | --- |
| Expected: about 8 students open the panel; each sees a few changes | 100 to 200 |
| Worst: all 30 keep the panel open all period: 30 × 25 changes, plus 30 starts, plus 30 rule reads | about 800 to 1,000 |
| The teacher: 8 requests × 3 to 4 changes, plus the board | about 60 |

Plus about 60 writes and about 60 callable runs per period (state, ask, approve, back).

**For one teacher, six classes a day, worst case:** about 6,000 reads a day, about one million a
school year. At Firestore's published prices (a few cents per 100,000 reads; the project's own
region and price were not looked up for this design) that is under one dollar a year per
teacher. The callable runs are the larger part and are still small: a few hundred a day.

A student's Home costs one read per visit when the feature is on for the district (section 12).

---

## 10. The timer: how the windows are worked out

### 10.1 From the bell schedule that already exists

`resolvePeriodWindow({ schedule, classPeriod, nowValue, timeZone })` in
`functions/shared/classSchedule.mjs` already answers "when does this class's period start and end
today". The deadline finalizer and the discipline tracker use it. It reads the one saved
schedule (`settings/classSchedule`), which students' devices already load.

```
window      = resolvePeriodWindow(schedule, the class's period, now, the district's time zone)
passesOpen  = window.startMs + noPassStartMinutes
passesClose = window.endMs   - noPassEndMinutes
```

- Before `passesOpen`: S2. After `passesClose`: S3. Between: open.
- The class's period is in `settings.restroomPass.noPassPeriods`: S4, whatever the time.
- `passesClose <= passesOpen` (the period is shorter than the two no-pass stretches together):
  S5.
- No window, because the class does not meet now: S1.

The same pure function runs in the student's browser (for the countdown) and on the server (for
the decision). The server's clock decides. The browser shows the server's time by measuring the
difference once when the panel opens.

### 10.2 Days with a changed schedule

Finals, early release and pep-rally days are already entered as a **modified schedule for that
date** (`modifiedSchedules[dateKey]`), and `resolvePeriodWindow` already puts a modified day
ahead of the A/B day. So the timer follows a changed day with no new code, **as long as the
changed day has been entered** on the Schedule screen.

| Day | What happens |
| --- | --- |
| Finals with long periods, entered | The 20 minutes are counted from the day's own start and end. |
| Early release with 40-minute periods, entered | 20 + 20 leaves no open window: S5 and T5. Emergency and Give a pass still work. An administrator may want a different rule for short days (section 16). |
| A period that does not meet that day | S1. |
| A changed day that nobody entered | The timer uses the ordinary times and is wrong. The teacher sees the times in T2 and can fix them: Set today's times (10.3), or the Schedule screen. |
| A day off in the school calendar | S1. For pass tiers, a whole week with no school day gives no pass and no upgrade (section 19.6). |

### 10.3 "Today is different": the teacher's override

From the panel, for the class in session, for today only:

| Choice | What it does |
| --- | --- |
| **Set today's times** | The teacher types this period's real start and end for today. The 20-minute rule is then counted from them. |
| **Open passes now** | Opens the window for the rest of this period, up to the no-pass minutes at the end. |
| **No passes on MathMaster today** | S19: students are told to ask the teacher (a test day, a substitute, a lab). Emergency stays on. |

Each is stored on the class's settings with the date and the period, so it ends by itself. Each
is recorded with who chose it. None changes the district's setting.

"Set today's times" does not write the shared bell schedule: that one document moves every
class's Warm-Up and DOL deadlines, and a pass panel must not be able to do that.

### 10.4 When the bell times are not known

Friday's A/B day is chosen by the teacher that morning. Until it is, `resolvePeriodWindow`
returns nothing, and the platform cannot say whether a class is in session.

**The timer then turns off; it does not lock.** Students can ask (S21), the teacher reads T18,
and the teacher decides each request. The teacher approves every pass anyway, so nothing is lost
by this, and a student is not locked out because a setting was not chosen (R1). No-pass periods
still apply: they are named by period, not by time.

### 10.5 Tests the timer needs

Run in `TZ=UTC` and in the district's time zone, as the platform's other date tests are: the
minute before and after each edge; the week of a clock change; a modified day; a period too
short; an undesignated Friday; an override that has expired; a class whose period is a no-pass
period; a student whose device clock is 10 minutes wrong.

---

## 11. How it plugs into the district project

Read against `docs/architecture/district-plugins.md` and `docs/handoffs/lanes/district-switches.md`
on the lead's and the switches lane's branches. By that project's own triage ("would other
districts benefit?"), this is **core behind a feature switch**, with its policy as **settings**.
It needs no connector and no outside service, so the privacy lane's outbound-services test has
nothing new to list.

### 11.1 The switch

In `functions/shared/districtFeatures.mjs`:

```js
restroomPass: Object.freeze({ requires: null, label: 'Restroom pass' }),
```

Off for every district until its profile turns it on. In
`functions/shared/districtFeatureGate.mjs`, `DISTRICT_FEATURE_FUNCTIONS.restroomPass` lists the
eight callables and the nightly job of section 9.3; the existing test then holds that each one
checks the switch.

Three levels decide whether a student sees the button:

1. **The district** has the switch `restroomPass` on.
2. **The teacher** turned it on for the class (`restroomPassClassPolicies/{classId}.enabled`).
3. The student is in that class.

### 11.2 The settings

One setting, an object, in `PLATFORM_DEFAULT_PROFILE.settings`, checked by its own
`restroomPassProblems(value)` as `disciplineForm` is by `disciplineFormProblems`. **The
platform's defaults restrict nothing**; a district writes only what it overrides.

| Field | Platform default | The owner's district would set | Who may change it |
| --- | --- | --- | --- |
| `noPassStartMinutes` | 0 | 20 | District |
| `noPassEndMinutes` | 0 | 20 | District |
| `noPassPeriods` | none | `Period 3`, `Period 6` | District |
| `weeklyLimitDefault` | none | none (decision 4) | District sets the default; the teacher sets the class's |
| `weeklyLimitAllowed` | true | to be cleared (section 16) | District |
| `passTiersAllowed` | **false** | to be cleared (section 16, question 11) | District; the teacher turns tiers on per class (section 19) |
| `maxOutAtOnceDefault` | 1 | 1 | District default; teacher per class |
| `reminderMinutes` | 5 | 5 | District default; teacher within 3 to 10 |
| `longAbsenceMinutes` | 10 | 10 | District default; teacher within 8 to 20 |
| `revocationAllowed` | **false** | false until cleared (section 16) | District only |
| `revocationMaxWeeks` | 3 | 3 | District only |
| `patternEvidence` | **false** | false until cleared (section 16) | District only |
| `recordRetentionDays` | none (the school year, 9.5) | none | District; shorter only |

- **The district's minutes and periods are the district's.** A teacher cannot shorten them in
  the class's settings. A teacher has the override for one day (10.3) and Give a pass, and both
  are recorded.
- **One pure resolver,** `resolveRestroomPassPolicy({ district, classPolicy })`, in
  `functions/shared/restroomPass.mjs`, gives the values in force for a class. It takes the
  district's setting as a parameter with the profile as its default, as the architecture asks, so
  a test can pass another district's.
- The district's facts go in the one file that may hold them (`districtProfileData.mjs`), and
  nothing in program logic names a district. This document names none either.
- The setting sits in the district's **settings** document, the one a district's own
  administrator may change (decision D7 of that project); the switch sits in the platform's part
  of the record.
- A profile that gives `settings.restroomPass` with the switch off is refused, as
  `disciplineForm` is without `disciplineTracker`.

### 11.3 The browser

- **A teacher's and a student's first load get no copy of this switch.** The pass's own later
  file asks `laterScreenOn('student.restroomPass')` / `laterScreenOn('teacher.restroomPass')`
  from `src/platform/district/districtLaterScreens.js`, the module made for switches that only
  later screens ask about (`aiAssist` is its example). Its header's two conditions apply: it
  imports nothing, and it must be imported only from files that are already fetched later.
- **No screen named in `src/app/lazyScreens.js` imports the gate.** That file is in a student's
  first load. A screen there is told by its parent.
- When the browser carries its district (that project's item 10), the copies go and the switch
  comes with the sign-in.

### 11.4 The new teacher view, and the classic one

The new view (`src/platform/teacher/nextView/teacherPlaces.js`, behind "Try the new teacher
view", off by default; the open draft pull request #766 adds Setup's "Class settings" list)
builds its places from the switches: a tab names the feature it `needs`.

| Where | What |
| --- | --- |
| The alert and the panel | **Both views.** A small dock the teacher's workspace mounts, fetched later (section 12). A teacher on the classic view must get the alert too. |
| New view, Class place | The panel is opened from the class page, and from Home's "needs you" list as one line: "Restroom: 1 waiting". No name in the line. |
| New view, Setup, Class settings (#766) | One more row, "Restroom pass", for the class's settings. `classSettingsModel.js` is in #766; this row is added after #766 merges, not inside it. |
| New view, Find | The words "restroom pass bathroom hall pass". |
| Classic view | The class's settings open from the panel's own Settings button. No new sidebar entry. |

`teacherPlaces.js` reads `CURRENT_DISTRICT_SWITCHES`, which is in a teacher's first load. The
pass does not need a place of its own (it is a panel, not a tab), so it adds nothing there. If a
later step does want a tab, the switch joins that copy for about 20 bytes, and that is the
lead's to allow.

**Files #766 also touches:** `TeacherWorkspace.jsx`, `newViewScreens.jsx`, `teacherPlaces.js`.
The lane building this merges after #766, or takes care with those three.

### 11.5 What the privacy lane's documents must add

- **The tenancy inventory** (`tests/platform/tenancy/tenancyInventory.mjs`): the four collections
  as `district`. The export and the purge then include them without further work.
- **The data map's notes** (`scripts/lib/districtDataMapNotes.mjs`, which generates
  `docs/commercial/data-map.md`):

| Collection | What one record is | Student data | Other personal or sensitive data | Kept how long |
| --- | --- | --- | --- | --- |
| `restroomPassClassPolicies` | A class's restroom pass settings. | none | teacher email | While the class exists. |
| `restroomPassBoards` | The live line for one class this period: how many are waiting and how many are out. No student is named. | none | none | Overwritten every period. |
| `restroomPassRequests` | One restroom request and the pass it became: when asked, approved and back, and whether it was an emergency. | ID, activity | **sensitive: how often and how long a student leaves for the restroom**; teacher email | Deleted automatically after the school year ends. |
| `restroomPassStudentStatus` | One student's restroom pass standing in one class: a teacher's mark that no limits apply (no reason stored), any pause and its undo, this week's count. | ID | **sensitive: the mark can reflect a disability or health need**; teacher email | Deleted automatically after the school year ends. |

- **The privacy agreement and the plain-language notice** (the lane's Exhibit B, the
  subprocessors and data-flows page, `privacy-at-a-glance-draft.md`): a new category of student
  data, "restroom pass records", used only for running the class; seen only by the class's
  teachers; sent to no outside service; never used for grading, discipline decisions made by
  software, or messages to families; kept for the school year. Whether these are education
  records, and what a family may ask to see, is for counsel and the district (section 16), not
  for this document.
- **`docs/commercial/owner-decisions.md`:** the decisions of section 15, as one group.
- **The security questionnaire answers:** "does the product hold health-related data?" The
  honest answer becomes: it holds no health data and no reasons; it holds restroom pass times and
  a no-reason mark, treats both as sensitive, and a district may leave the feature off.

---

## 12. First-load cost

The budget (`scripts/check-first-load-budget.mjs`, `scripts/first-load-baseline.json`): each
path may grow at most 8,192 bytes gzip over its baseline.

| Path | Baseline | Ceiling | Measured (by the district lanes, 2026-12-10) | Room |
| --- | --- | --- | --- | --- |
| studentHome | 701,435 | 709,627 | 705,695 on the district branch | about 3.9 KB |
| teacherHome | 820,484 | 828,676 | 828,423 to 828,656 on `main` and #766 | **a few hundred bytes at most on `main`** |
| teacherHome | 820,484 | 828,676 | 820,509 on the district branch | about 8 KB, which the lead made on 2026-12-10 and plans to spend on its own items 13 and 10 |

A teacher's Home includes a student's Home, so a byte added to the student's is added to both.

**Estimate, and how it stays near zero:**

| What | Where it loads | Cost in a first load |
| --- | --- | --- |
| The student's panel, its words, its listeners | Its own later file, fetched after Home has drawn | 0 |
| The student's entry: "does my district have it, does my class have it?" | A tiny later file, fetched after Home has drawn. It checks the district switch, then reads the class's settings once (one read), and only then fetches the panel. | 0 |
| The one line in the student's Home that starts that fetch | studentHome | **about 0.1 to 0.2 KB**, including the later file's name in the list of files |
| The teacher's dock, panel, chime, settings form | Its own later file, fetched after Home has drawn, only when the district switch is on | 0 |
| The one line in the teacher's workspace that starts that fetch | teacherHome | **about 0.1 to 0.2 KB** |
| The class view and the phone page | Fetched only when opened | 0 |
| The pure rules (`restroomPass.mjs`) | With the later files | 0 |

**Total estimate: studentHome up to +0.2 KB; teacherHome up to +0.4 KB** (the student's line
plus its own). Target: under 0.5 KB on teacherHome, measured as the switches lane measures, file
by file with the hashes blanked, because the check itself moves by tens of bytes from build to
build.

**Ways to reach zero,** for the lane to try in this order:

1. Start the fetch from a file that is already fetched later on every Home visit, if one exists
   (the lane checks with `--report`). Then nothing joins a first load.
2. For teachers on the new view, start it from `newViewScreens.jsx`, which is fetched with the
   new view. Zero for the new view; the classic view still needs its one line.

**What this means for scheduling:** on `main` today the teacher's first load has no room for
even 0.4 KB. This feature can only be built on top of the lead's room-making change, and its
0.4 KB comes out of the 8 KB the lead plans to spend. That is the lead's to grant (see the note
in the pull request).

In a district with the switch off, a student's device fetches the tiny entry file (about 1 KB,
after Home has drawn), sees the switch is off, and reads nothing.

---

## 13. Evidence and patterns (later, and only after section 16)

The owner asked that students' restroom patterns be tracked and put in evidence.

### 13.1 What the record is

The requests themselves (9.2): the date, the period, when asked, when approved, when back, who
marked it, whether it was an emergency or given by the teacher, and how many times the teacher
pressed Not now. Nothing else is stored. There is no reason and no note.

### 13.2 Where a teacher sees it

- **On the student's row in the pass panel:** this week's count, and a list of this term's
  passes.
- **In the Student Case Review** (`src/platform/caseReview/`), as one more section beside
  "Conduct records", read through a read-only callable (`loadStudentRestroomEvidence`), as
  conduct records are read through `loadStudentConductEvidence`. It follows that section's rules:
  a count is what was recorded, never a rating of the student; no record is not evidence that
  nothing happened.

**Where it does not go.** The section is on the screen only. It is **left out of the case
review's print, CSV and JSON export** in its first form, because an exported case review can
travel to a meeting or a family, and R4 says these records do not. It never feeds the narrative
facts, the attention summary, the next-steps draft, "Message a family", the progress brief, the
failure notices, the Discipline Tracker, the principal's report, grades, or points.

### 13.3 Pattern signals that are reasonable

Each is a plain count over a stated window, shown with the records behind it:

| Signal | Example wording |
| --- | --- |
| How often | "7 passes in 12 class meetings since Jan 11." |
| How long | "Usual time out: 6 minutes. 2 passes were longer than 10 minutes." |
| When in the period | "5 of 7 passes started in the first 10 minutes passes were open." |
| What was happening | "4 of 7 passes started while a DOL was open." (from the class's own timeline, a fact about time, not about intent) |
| Class time missed | "About 45 minutes of class time across 7 passes." |
| Emergencies | "2 emergency passes." Stated, never rated. |
| Not marked back | "1 pass was not marked back. No time was recorded for it." |

### 13.4 What must not be inferred, shown or built

- **No health conclusion of any kind.** Not a condition, not a guess at one, not "may need to
  see the nurse".
- **No motive.** Not "avoiding work", "avoiding the DOL", "skipping", "meeting someone". The
  signal "4 of 7 started while a DOL was open" stays a count. What it means is for the teacher
  and the student to talk about.
- **No label and no score.** Not "frequent", "excessive", "abuse", "at risk", a colour, or a
  rank.
- **No ranking against classmates.** No "more than 90% of the class".
- **No pattern signals at all for a student marked "no limits apply".** Their passes are
  recorded (the teacher must know who is out of the room) and listed, and nothing is counted up.
- **No automatic flag.** A pattern never puts a student in a queue, on Home's "needs you" list,
  or in an alert.
- **No reward for not going.** No points, badge, pass or praise for unused passes or short
  trips. A reward for not using the restroom is a penalty for a student who must.
- **A missing record is not evidence.** In-person passes are recorded only if the teacher used
  Give a pass. "0 passes" means "none recorded here".
- **`notMarkedBack` is not a length.**

The existing narrative guard (`src/platform/caseReview/narrativeGuard.js`) gets a contract test
that no restroom field reaches a narrative fact.

---

## 14. Risks and open questions

### Risks

| Risk | What the design does |
| --- | --- |
| **The teacher does not see requests; the line stalls.** | Chime and count on every teacher screen; later the phone page and the class view; the nudge for an unanswered request; and always "ask in person". The pilot will show whether this is enough. |
| **The teacher's screen is on the projector.** | Alerts show a count, never a name. Names are only inside the panel. The class view has no names. |
| **Students misuse Emergency.** | Logged and shown to the teacher; handled by a conversation. Deliberately not capped (R1). |
| **A student has no device, or it is flat.** | Ask in person; the teacher uses Give a pass. |
| **A friend presses "I'm back" on an open Chromebook.** | A student-marked return says so (T11), and the teacher can press Not back yet. |
| **A student walks out without approval.** | The platform cannot stop that and does not try. The teacher can record it with Give a pass. |
| **A substitute has no MathMaster account.** | The teacher sets "No passes on MathMaster today" beforehand; otherwise students read "ask your teacher" when no one approves. Paper is the fallback. A sub never sees records. |
| **The timer is wrong on a day nobody entered.** | The teacher sees the times it is using and can set today's (10.3). |
| **A wrong device clock.** | The server's clock decides; the browser shows the server's time. |
| **Tracking chills real need.** A student who knows every trip is recorded may avoid going. | Records are for the teacher only; no labels, no ranking, no rewards for not going; the mark for students who need it; the year-end deletion. Section 16 asks an administrator about tracking at all. |
| **The mark is itself sensitive.** | Teacher-only, no reason, never on a student-readable document, deleted each year. |
| **Denying restroom access may not be allowed.** | The pause and the weekly limit only turn off a button; in person and Emergency always work; both stay off until cleared (R6). |
| **A family or an office asks for the records.** | Not decided here. Section 16. |
| **Stepping on the district project.** | Section 11 and the note in the pull request list every shared file. This design changed none of them. |
| **First-load bytes.** | Section 12. Needs the lead's room. |
| **Co-taught and multi-class students.** | Open question Q5 below. |

### Open questions

- **Q1. Does a "no limits apply" student need Approve?** The design says no: they get "Go now"
  at once (S15). The other choice, top of the list and still approved, keeps the teacher in
  control and can make a student with a health plan wait. Many such plans say the student may
  leave without asking. Recommended: no approval.
- **Q2. Should the mark be suggested from the support profile?** MathMaster already holds
  supports and accommodations for some students. A later step could show the teacher "This
  student has a support profile. Do pass limits apply?" It must stay a question to the teacher,
  never automatic, and must not copy any reason. Not in the first version.
- **Q3. One out at a time, or more?** Default 1, a class setting. Some campuses want one of each
  restroom. The owner's choice per class.
- **Q4. Does the week start on Monday?** Assumed: Monday to Sunday in the district's time zone.
  (For pass tiers, section 19.6 settles it and skips weeks with no school day.)
  On an A/B schedule a class meets two or three times a week, so "per week" is not the same
  number of chances each week.
- **Q5. A student in two of the same teacher's classes, or a class with two teachers.** Limits,
  pauses and the mark are per class here. The district project's `rosterMembership` (a student's
  classes as a list) is the right thing to ask once it is on `main`; until then a student has one
  class (`grades/{studentId}.classId`). Co-teachers read through `authorizedTeacherEmails`.
- **Q6. Other passes.** Nurse, water, office, locker. The same machinery would carry them. Not
  designed here; the names of collections say "restroom" on purpose, so a later general "pass"
  feature is a decision, not an accident.
- **Q7. Does the student see their own history?** The design shows only this week's count.
  Showing a student their own list is harmless to others, and makes the record feel more like
  surveillance. Left out until asked for.
- **Q8. Who can turn the district's setting?** Until the district project has an administrator's
  screen, the district's values are in its checked-in profile and change by a code change.

---

## 15. DECISIONS FOR THE OWNER

Each has a recommended default. If you answer "accept all", the defaults are what gets built.

1. **Emergencies.**
   **Recommended:** an Emergency button that lets the student go at once, after one confirm,
   with no approval, no cap, and an immediate alert to you. Logged. Never counted against the
   weekly limit and never a reason for the pause question.
   **The other choice** (emergency requests still wait for Approve, or are capped): a student
   with a real emergency can be stuck behind a screen while you are teaching. The design's first
   firm rule forbids that, so choosing it means not building the timer and limits at all.

2. **The line: first names, or numbers only?**
   **Recommended:** numbers only. "3 people are waiting. You are number 2."
   **The other choice** (first names): the class sees who asks and, over weeks, how often. That
   is exactly the information this design treats as sensitive, and it can be photographed. What
   names would give you: students can see the order is fair. Numbers give most of that.

3. **A nudge to waiting students.**
   **Recommended:** yes, but only this one, and only to the first student in line, when a
   request has had no answer for 3 minutes and nobody is holding the line up by being out:
   *"Your teacher may not have seen your request. You can raise your hand."*
   Never a message about the student who is out.
   **The other choice** (tell waiting students the previous student has been out a long time):
   everyone can see whose seat is empty, so the message times a named classmate in all but
   words. **No nudge at all** costs little: students raise a hand anyway.

4. **The weekly limit.**
   **The owner's direction (2026-12-10): 1 pass a week, with pass tiers (section 19).** Section
   19.10 lists the tier choices that are still open. The text below is the earlier
   recommendation, kept for a class that does not turn tiers on.
   **Recommended:** no limit set by the district. Each teacher may set one per class. For your
   pilot class: none for the first two weeks (decision 12), then 2 a week. Emergency passes, teacher-given passes and students marked "no limits
   apply" never count. Clear it with an administrator first (section 16).
   **The other choice** (1 a week): simple and strict; expect more Emergency presses and more
   in-person asks, which puts the counting back on you. **No limit at all:** you keep count by
   eye, as now, but the record still does it for you.

5. **When the platform asks about pausing passes, and for how long.**
   **Recommended:** not in the first version. After an administrator clears it: ask only after
   the student is back, after one pass over 15 minutes or the second pass over 10 minutes in two
   weeks; you choose 1, 2 or 3 weeks; you can undo it; the student can still ask in person and
   Emergency stays on.
   **The other choice** (ask after every pass over 10 minutes, with 3 weeks as the only length):
   it asks about students who had one bad day, and gives you only the heaviest answer. **Never
   asking** costs you the prompt; you could still pause from the student's row.

6. **Pattern evidence.**
   **Recommended:** not in the first version. After an administrator clears it: counts only
   (section 13.3), on the screen only, in the case review, never exported, never a label, none
   for a student marked "no limits apply".
   **The other choice** (labels such as "frequent", class comparisons, exports): a wrong label
   on a student with an unknown health need is the worst outcome this feature can produce, and
   it would be on paper.

7. **Who besides the teacher of record can see the records.**
   **Recommended:** only teachers of that class (the teacher of record and a co-teacher on the
   class). Not the student's other teachers, not counselors, not campus administrators, not
   families. You can show a record to someone in person.
   **The other choice** (all of a student's teachers, or an administrator's view): more eyes on
   sensitive records, a new role in the rules, and a question about who may ask for them that
   section 16 has not answered yet.

8. **How long records are kept.**
   **Recommended:** until the end of the school year, then deleted automatically. A student's
   "no limits apply" mark is entered again each year.
   **The other choice** (60 or 90 days): less sensitive data on hand; you lose the semester-long
   view that a pattern conversation needs. **Keeping them longer than the year:** not offered.

9. **A student marked "no limits apply": approve, or go at once?**
   **Recommended:** go at once, with the ordinary chime to you.
   **The other choice** (still needs your Approve): you stay in control, and a student whose plan
   says they may leave when they need to is made to wait.

10. **How you are alerted.**
    **The owner's direction (2026-12-10): a pop-up with the line (section 20.3).** Whether it
    shows names is decision 20. The text below is the earlier recommendation.
    **Recommended:** a chime and "Restroom: 1 waiting" (no name) on every teacher screen in the
    first version; a phone page and a projector class view next.
    **The other choice** (names in the alert): faster for you, and the name is on the projector
    whenever your screen is. It is offered as a setting, off by default.

11. **Approve automatically when nobody is out and nobody is waiting.**
    **Recommended:** no, to start. You asked to approve. Revisit after the pilot.
    **The other choice:** the line never waits for you, and a student can leave before you know.

12. **Where the pilot starts.**
    **Recommended:** one class, in January, with the timer, the line, Emergency and the mark,
    and no weekly limit for the first two weeks, so you see real use before choosing a number.
    **The other choice** (all classes at once): any wording or alert problem reaches 150
    students on the first day.

---

## 16. NEEDS A CAMPUS ADMINISTRATOR

This document draws no legal conclusion. Many districts do not allow denying a student restroom
access, and what a teacher may record or keep differs by district. Before the items marked
below are turned on, the owner should ask a campus administrator:

1. **May a teacher pause or take away a student's restroom passes at all?** If yes, for how
   long, and who must be told? (Blocks: the pause, decision 5.)
2. **May a teacher set a weekly limit on restroom passes?** What must be left outside it?
   (Blocks: the weekly limit, decision 4.)
3. **Is "no passes in the first 20 and last 20 minutes, and none in the lunch periods" written
   policy as the teacher understands it?** What happens on a short day, when 20 + 20 leaves no
   time at all?
4. **May a teacher keep a record of each student's restroom trips,** and review it for
   patterns? For how long? (Blocks: pattern evidence, decision 6. The first version already
   records passes; if even that needs clearing, it is cleared before the pilot.)
5. **If a family, a counselor or the office asks for these records, what is the answer?** Are
   they part of the student's record? (For the administrator and, through the district project,
   for counsel.)
6. **How does a teacher learn which students have a plan or health need that covers restroom
   access,** and is a private mark in a teacher's tool acceptable for them? Should the nurse or
   a case manager be asked?
7. **Does the campus require a paper pass, a hall pass or a sign-out sheet as well?** A pass on
   a Chromebook is not something a student carries in the hallway.
8. **What should a teacher do when a student has not come back?** The platform reminds the
   teacher; the campus's own steps decide what happens next.
9. **May these records be used in a discipline referral or a family conference?** The platform
   never does this by itself; the question is what the teacher may do with them.
10. **Does a new kind of student record in the platform need the district's approval** under
    its agreement for the platform?
11. **May the platform reward a student for weeks without a restroom pass?** The reward is a
    better place in the line, and a second pass in a week. A reward for not going can lead a
    student to wait when they should not. Tiers are also a limit of 1 pass a week, so question 2
    applies too. (Blocks: pass tiers, section 19.)

---

## 17. Build plan: PR-sized steps for one lane

Built as one lane under the district-platform lead, on a branch cut from the lead's branch
(merge only, never rebase, as the lanes do). Each step is one pull request. Nothing merges or
deploys without the owner, through the coordinator, as every release does. Every step runs the
gate in AGENTS.md: the four shards of `npm run test:platform`, `npm run test:rules`, lint, both
builds, the first-load check, and `node scripts/functions-manifest.mjs --compare`.

**Step 0. Decisions (no code).** The owner answers section 15. The owner talks to a campus
administrator about section 16. The lead schedules the lane and grants the first-load bytes.

**Step 1. The switch, the setting and the rules of the feature.**
- Adds: `restroomPass` to `DISTRICT_FEATURES`; an empty function list in the gate's table;
  `settings.restroomPass` with `restroomPassProblems`; `functions/shared/restroomPass.mjs`
  (windows, resolver, who may ask, week key, every sentence of sections 4 and 5).
- Off for every district. No collection, no function, no screen.
- Tests: the profile and feature-table tests; the timer tests of 10.5 in two time zones; the
  resolver refuses a class setting outside the district's bounds; every student sentence is
  checked for the in-person line; the pass-tier tests of section 19.9; each test is broken once
  to see it fail.
- Deploys: nothing visible. Shared code only.

**Step 2. The records and the server.**
- Adds: the four collections' rules; three indexes; the inventory and data-map entries;
  `restroomPassStore.mjs`; the callables of 9.3 except the evidence read; the nightly job; the
  student-deletion path.
- Tests: `tests/rules/restroomPassRules.test.mjs` (9.4) in the emulator; each callable in the
  harness, including: refused before the window opens by the server's clock; Emergency accepted
  in every state; a paused student refused and an Emergency accepted; a marked student never
  refused; the weekly count; two requests at the same instant keep one order; a pass left open
  is closed as "not marked back" with no length; every write is stamped; every callable refuses
  with the switch off; the nightly job deletes only what is past `deleteAfter`; with tiers on, a
  pass is spent only on Approve and returned when the student leaves the line or the bell rings,
  and a request for a tier the student does not hold is refused.
- Deploys: indexes, then the named functions, then rules, in the release tool's order. The
  switch is still off, so nothing a person sees changes.

**Step 3. The student's side.**
- Adds: the entry file and the panel (S1 to S21, S22 to S24 of section 19.7, and S25 to S27 of
  section 20), with the count-up timer, fetched later.
- Tests: the panel's model for every state; a browser journey in the test school at phone and
  Chromebook widths; the accessibility ratchet (keyboard, screen reader names, the countdown
  not announced every second); the first-load check, file by file with hashes blanked.
- Deploys: Hosting.

**Step 4. The teacher's side.**
- Adds: the dock, the chime, the panel (T1 to T15, T18 to T20), the class's settings form, the
  mark, Give a pass; the new view's entry points (after #766); with tiers on, the tier on each
  row of the line and the passes held on the roster row (section 19.7); the pop-up (T21, T22)
  and Clear (section 20).
- Tests: the panel's model; a journey with a student and a teacher in the test school; no name
  in the banner or the tab title; the first-load check.
- Deploys: Hosting. Then the district's profile turns the switch on and the owner turns one
  class on. **This is the pilot.**

**Step 5. Today is different, the class view, the phone page.**
- Tests: an override ends at the end of its period; the class view's source holds no name and
  no time out; the phone page at 390 wide.
- Deploys: the policy callable and Hosting.

**Step 6. The longer-absence question and the pause.** Only after section 16, items 1 and 2.
- Tests: never asked while the student is out, after an Emergency, for a marked student, or
  with `revocationAllowed` off; a pause cannot exceed the district's weeks; undo restores the
  button and is recorded; Emergency and Give a pass work during a pause; rules cases for the
  status record.
- Deploys: functions, Hosting; then the district's setting.

**Step 7. Evidence and patterns.** Only after section 16, items 4 and 9.
- Adds: `loadStudentRestroomEvidence`; the case review's section; the signals of 13.3.
- Tests: the section is absent from print, CSV and JSON; no restroom field reaches a narrative
  fact, the attention summary or a family message (contract tests on the guard); no signals for
  a marked student; "not marked back" is in no time total; the callable refuses another class's
  teacher.
- Deploys: one function, Hosting; then the district's setting.

---

## 18. What this design touched

One file: this document. No app code, functions, rules, indexes, tests or build configuration.
No branch of the district project was changed, and none of its handoff or status files.

The owner's pass tiers (section 19) and second addition (section 20) were added on 2026-12-10,
to this file only.

---

## 19. Pass tiers: the owner's addition (2026-12-10)

The owner added this after reading the design. A class that turns tiers on uses them in place
of the plain weekly limit (decision 4). Section 19.1 is the owner's rules. The rest of this
section fits those rules into the design. Where the owner has not chosen yet, the text says
**Recommended**, and section 19.10 lists those choices again.

### 19.1 The owner's rules

1. A student gets 1 pass a week.
2. A student who used a pass the week before gets a less preferred pass.
3. If a week ends with no pass used, one of the student's passes is upgraded, the lowest first.
4. Passes have tier names. In the line, a higher pass always goes ahead of a lower one. An
   upgraded pass puts the student at the top of the line.
5. A student may use whichever pass they hold.
6. The highest tier lets a student use 2 passes in a week.
7. Breaks give no extra passes, so the district calendar decides what counts as a week.

The owner asked: should a student be able to hold up to 2 passes? **Recommended: yes**
(section 19.3).

### 19.2 The tiers

| Tier | Place in the line | Use in a week |
| --- | --- | --- |
| **Gold** | Ahead of every Silver and Bronze pass | Not limited: a Gold pass can be used even after the week's pass |
| **Silver** | Ahead of every Bronze pass | 1 Bronze or Silver pass a week |
| **Bronze** | Behind every Gold and Silver pass | 1 Bronze or Silver pass a week |

- Within a tier, students go in the order they asked.
- **Recommended names: Bronze, Silver, Gold.** Every student already knows the order, so no
  screen has to explain it.
- **Recommended: three tiers.** Because a student holds at most 2 passes, it already takes 4
  weeks without a pass to reach two Gold passes. More tiers would take longer to earn and longer
  to explain.
- The most anyone can use on MathMaster in one week is 2: two Gold passes, or a Gold pass and
  the week's other pass. Emergency, Give a pass and "no limits apply" are outside this count, as
  before.

### 19.3 Holding passes: at most 2

**Recommended: a student holds at most 2 passes.**

- Nobody can save up a stack and spend it in one week, for example before a break or at the end
  of a term.
- The reward stops. After 4 weeks without a pass there is nothing more to earn, so no student
  has a reason to keep putting off a trip (see section 19.11).
- The student's screen shows two pass slots and nothing more.

**The other choice** (no cap): by spring a student could hold 8 Gold passes and use them all in
one week.

### 19.4 The weekly step

At the start of each school week, the week before is settled, in this order:

1. **If the student used no pass that week,** their lowest pass moves up one tier: Bronze to
   Silver, or Silver to Gold. A student holding two Gold passes stays as they are.
2. **The new week's pass:** a student holding fewer than 2 passes gets a Bronze pass.

The owner's rule 2 (a student who used a pass gets a less preferred pass) follows from this.
**Recommended:** every new pass starts at Bronze, and only a week without a pass moves a pass up.
So a student who goes every week always holds a Bronze pass, while a student who has not gone
holds Silver or Gold.

The other way to write rule 2 makes a new pass Silver, or Bronze after a week with a pass. That
reaches two Gold passes in 2 weeks instead of 4, so most of a class would hold Gold most of the
time and Gold would stop meaning much. It is also one more rule to explain.

An example, for one made-up student:

| School week | Starts the week with | During the week | Ends the week with |
| --- | --- | --- | --- |
| 1 | Bronze (new) | No pass | Silver |
| 2 | Silver, Bronze (new) | No pass | Silver, Silver |
| 3 | Silver, Silver (full, so no new pass) | No pass | Gold, Silver |
| 4 | Gold, Silver | No pass | Gold, Gold |
| Thanksgiving break | No school: nothing changes | | Gold, Gold |
| 5 | Gold, Gold | Uses both (Gold is not limited) | none |
| 6 | Bronze (new) | Uses it | none |
| 7 | Bronze (new) | No pass | Silver |

**What spends a pass, and what counts as a week without one:**

| What happened | Spends a pass? | Can the week still earn the upgrade? |
| --- | --- | --- |
| The teacher approved the student's request | Yes, the pass the student chose | No |
| The student left the line, the teacher said Not now until the bell, or class ended while the student waited | No. The pass is given back | Yes |
| Emergency | **No** (R1) | **Recommended: no.** Nothing is taken, but the week does not earn the upgrade; otherwise Emergency becomes the fastest way to Gold. |
| Give a pass, with the teacher choosing "Use one of their passes" | Yes, the lowest | No |
| Give a pass, the default | No | Yes |
| A student marked "no limits apply" | Never. Tiers do not apply; the student goes at once (S15) | Not applicable |
| A week with a pause in force (later, section 7.3) | Not applicable | No. A pause must never earn a reward. |

**Where a student starts. Recommended:** with one Bronze pass, on their first school week in the
class or the first week of the school year. Passes carry over a break without changing.

### 19.5 Choosing a pass, and the line

- **Choosing.** The student presses Ask to go. If they hold two passes of different tiers, the
  panel asks which one to use (S22). With one pass, or two of the same tier, it does not ask.
- **Spent on Approve, not on asking.** While the student waits, the pass is held, not spent.
  Approve spends it. Leaving the line gives it back, so a student who wants to switch passes can
  leave the line and ask again.
- **A higher pass goes first, as the owner said.** A Gold pass that arrives goes ahead of every
  Silver and Bronze pass in the line, including a student who has already read "You are next".
  The student who is moved back sees the new number and one sentence: "Someone with a higher pass
  is ahead of you." The sentence never says who.
  **Risk:** in a busy period, a Bronze pass can wait until the bell. The pass is then given back
  (S18). If the pilot shows this happening, one small guard fixes it: nobody moves ahead of a
  student who is already next (decision 17).
- **Classmates never see a tier.** The board (`restroomPassBoards`) stays a list of tokens and
  holds no tiers; the server places each new token in tier order. If tiers were on the board, a
  class could connect a "Bronze" with the student who just pressed the button, and a Bronze pass
  held week after week means that student goes every week (R4, R5).
- **The teacher sees each tier** on the rows of the line (T7): "1. Avery T. (Gold) 2. Sam R.
  (Bronze)". The teacher can still approve in any order, as before.

### 19.6 The school calendar

**The district's 2026-27 calendar is already in the platform:**
`functions/shared/schoolYearCalendar.mjs`, shared by the browser and the server. It lists
breaks, holidays, staff days and early-release days, and the deadline code already reads it.
Tiers read the same file, so this year needs no new calendar.

- **A school week** runs Monday to Sunday in the district's time zone (Q4). It counts if it has
  at least one day students attend: a day inside the school year's first and last day, not a
  weekend, a break, a holiday or a staff day. Early-release days are school days.
- **A week with no school day is skipped.** It gives no new pass and no upgrade. Passes are kept,
  not lost. In 2026-27 these are:

  | Week of | Why |
  | --- | --- |
  | Oct 12, 2026 | Fall break |
  | Nov 23, 2026 | Thanksgiving break |
  | Dec 21 and Dec 28, 2026 | Winter break (two weeks) |
  | Mar 15, 2027 | Spring break |

- **Short weeks need no rule of their own this year.** Every other week of 2026-27 has at least
  3 school days. Checked against the file: the week of Jan 4, 2027 has 3 (Jan 4 and 5 are staff
  days), and it counts. That is when the pilot would start.
- **Outside the school year, no week counts** (before Aug 10, 2026 and after May 21, 2027). This
  rule is needed: the file lists no closures outside its own year, so without it every summer
  week would look like a school week and give passes.
- **Next school year.** The 2027-28 dates must be added to the same file before August 2027.
  Until then no week counts: the tiers stop giving passes rather than give them over the summer,
  and the teacher's panel reads: "This year's school calendar is not in MathMaster yet, so no new
  passes are given."
- **Other districts.** The file holds one district's dates. The district project already plans
  to move the school-year calendar into each district's settings (its priorities list, item 13,
  and its decision D7). Tiers read the calendar through one function that takes the calendar as a
  parameter, so that move changes one line, and tests can pass a made-up calendar.
- **No nightly job.** The weekly step runs when the student's status is next read (by
  `restroomPassState` or a request). It rolls forward over each week since `weekKey`, skipping
  weeks with no school day. A student who never opens the panel costs nothing, and no request
  needs an extra read.

### 19.7 What the screens say

The student's screens (section 4), with tiers on:

| # | State | The student reads | Buttons |
| --- | --- | --- | --- |
| S6, S7 | Open | As before, and one more line: **Your passes: Gold, Bronze.** | Ask to go, Emergency |
| S8 | Waiting, after a higher pass arrived | **You are number 2 in line.** Someone with a higher pass is ahead of you. | Leave the line, Emergency |
| S22 | Choosing a pass | **Which pass?** Gold: you would be number 1. Bronze: you would be number 3. When nobody is waiting: **No one is waiting, so either pass puts you first.** | Use Gold, Use Bronze, Cancel |
| S23 | Holds no pass | **You have no passes right now.** Your next pass comes Monday. If you need to go, ask your teacher. | Emergency |
| S24 | Used this week's pass, holds no Gold (replaces S13) | **You have used your pass for this week.** You can use your Silver pass next week. If you need to go, ask your teacher. | Emergency |

- "Monday" is the first school day of the next week that counts. After winter break it reads
  "Jan 6".
- No screen says a student "lost" a pass or "dropped" a tier. A Bronze pass is still a pass.
- A student marked "no limits apply" sees S6 as everyone does. Their passes are never spent and
  never move.

The teacher's screens (section 5), with tiers on:

| # | Change |
| --- | --- |
| T7 | Each waiting row shows its tier: "1. Avery T. (Gold)". |
| T12 | The roster row reads **Holds: Gold, Bronze. Used 1 this week.** |
| Give a pass | One extra choice: **Use one of their passes** (default off). |
| Class settings | **Pass tiers** on or off. When on, the weekly limit number is not used. |

### 19.8 What changes in the data

| Where | Change |
| --- | --- |
| `restroomPassStudentStatus` | Adds `passes`, a list of at most 2 tiers (for example `['gold', 'bronze']`). `usedThisWeek` becomes `usedTiersThisWeek`, the tiers spent this week. Adds `noUpgradeThisWeek`, set by an Emergency or a pause. `weekKey` is the last week settled. Teachers only, as before: a tier shows how often a student goes. |
| `restroomPassRequests` | Adds `tier`, the pass chosen. It is absent for an Emergency, and for a Give a pass that does not spend one. `countsTowardLimit` is true exactly when a pass was spent. |
| `restroomPassBoards` | **Unchanged.** It holds no tiers. The server keeps the tokens in tier order, then in the order students asked. |
| `restroomPassClassPolicies` | Adds `passTiers` (true or false). When it is true, `weeklyLimit` must be null. |
| `settings.restroomPass` | Adds `passTiersAllowed`: false in the platform default, and "to be cleared" for the owner's district (section 11.2). |
| `restroomPassState` | Also returns the passes held, where each would place the student in the line, and the date of the next pass. |
| `requestRestroomPass` | Takes the chosen tier and refuses a tier the student does not hold. Settles the week first, in the same transaction. |
| `decideRestroomPass` | Approve spends the pass in the same transaction. Give a pass takes `usePass`. |
| `functions/shared/restroomPass.mjs` | Adds the pure functions `settlePassWeeks`, `passWeekCounts`, `passLineOrder` and `mayUsePass`. |

Unchanged: no new collection, index or outside service, and no change to read costs (the status
document is already read on every request). First-load cost is unchanged too: everything is in
the later files and on the server. The data map's existing "restroom pass records" category
covers tiers. Tiers never reach grades, Class Points, families or discipline (R4).

### 19.9 Tests

Pure tests (step 1), each broken once to see it fail:

- A week without a pass moves the lowest pass up, Bronze before Silver. Two Gold passes stay.
- A student holding 2 gets no new pass. A student holding none after a week with a pass gets a
  Bronze.
- Running the example in section 19.4 week by week gives exactly its rows.
- Bronze and Silver: 1 a week. A Gold pass can be used after the week's pass. A request for a
  tier the student does not hold is refused.
- Emergency spends nothing and earns no upgrade. Give a pass spends one only when the teacher
  chose it.
- Leaving the line, Not now until the bell, and the class ending all give the pass back, and
  the week can still earn the upgrade.
- A marked student's passes never change.
- The line goes Gold, Silver, Bronze, then the order students asked. Two requests at the same
  instant keep one order.
- **Against the real 2026-27 file:** the weeks of Oct 12, Nov 23, Dec 21, Dec 28 and Mar 15 give
  nothing. The week of Jan 4 counts. A status last settled during finals week and read on Jan 6
  gets exactly one step, for the week of Dec 14, and one new pass if it holds fewer than 2.
- No week before Aug 10 or after May 21 counts, so the summer gives nothing. A date past the
  file's last year gives nothing, and the teacher's panel says the calendar is missing.
- In `TZ=UTC` and in the district's time zone, Sunday night to Monday morning settles exactly
  once, including the week of a clock change.
- No tier is ever on the board, and `restroomPassState` never returns another student's tier.

### 19.10 Decisions for the owner (tiers)

Numbered after section 15. "Accept all" builds the recommended choices.

13. **Hold at most 2 passes.** Recommended: yes (section 19.3).
    **The other choice:** no cap, and a stack spent in one week.
14. **Tier names.** Recommended: Bronze, Silver, Gold.
15. **The tier of a new pass.** Recommended: always Bronze (section 19.4).
    **The other choice:** Silver, unless the student used a pass the week before. Two Gold
    passes in 2 weeks instead of 4.
16. **An Emergency week.** Recommended: no pass is spent, and that week earns no upgrade.
    **The other choice:** the week still earns the upgrade, so Emergency becomes the fastest way
    to Gold, and you see more Emergency passes.
17. **A Gold pass may move ahead of a student who is already next.** Recommended: yes, as you
    said. Add the guard (nobody moves ahead of the student who is next) only if the pilot shows
    Bronze passes waiting until the bell.
18. **When tiers start in the pilot.** Recommended: in week 3, after the two weeks with no limit
    (decision 12), with everyone starting with one Bronze pass.
    **The other choice:** from the first day, so you never see real use without a limit.
19. **A fresh start.** Recommended: a student starts with one Bronze pass when they join the
    class or at the start of the school year, and passes carry over breaks without changing.
    **The other choice:** everyone starts over each semester. Simpler to explain, but a student
    who saved all fall loses it in January.

### 19.11 The risk, and what keeps it small

A reward for not going can lead a student to wait when they should not. That is why tiers wait
for a campus administrator (section 16, question 11), as the weekly limit does. What keeps the
risk small:

- Emergency and asking in person always work and never spend a pass (R1).
- The "no limits apply" mark (R2) takes a student out of tiers entirely.
- The reward stops at two Gold passes, after 4 weeks (section 19.3).
- Tiers are never shown to classmates (section 19.5). They never reach grades, Class Points,
  families or discipline (R4). A tier is not a score.
- No screen says a student lost anything.

---

## 20. The owner's second addition (2026-12-10): the early line, the pop-up, the timer, clearing, Securly

### 20.1 The owner's rules

1. A student who asks during the first 20 minutes is put in line and told that passes open
   when the first 20 minutes end.
2. When students start asking, a pop-up opens on the teacher's screen with the list. Requests
   made during the first 20 minutes open it when that window ends.
3. An approved pass shows a timer on the student's computer.
4. When the student comes back, they ask the teacher to clear the pass and mark them returned,
   so the teacher does not forget.
5. A pass is used only when the teacher approves it.
6. Some districts use Securly for passes. MathMaster should be able to plug into it, so the
   student sends the request from MathMaster and it goes through Securly.

### 20.2 Getting in line during the first 20 minutes

- **S2 changes:** the student can press **Get in line**. Nothing is approved before the window
  opens. The district's rule is about leaving the room, not about asking.
- **S25, in line before passes open:** **You are number 2 in line.** The first 20 minutes of
  class are not over yet. Passes open in 12 min. Stay in your seat until this says "Go now".
  Buttons: Leave the line, Emergency.
- **The line's order** is the same as at any other time: tier first if tiers are on (section
  19.5), then the order students asked.
- **The teacher is not interrupted** during the first 20 minutes: no pop-up, no chime. Only the
  tab title shows the count. When the window opens, the pop-up opens with everyone in line, with
  one chime (section 20.3).
- **Lunch periods stay closed** (S4). Nobody can get in line in a period with no passes.
- **The last 20 minutes** (decision 21). **Recommended:** nobody new can get in line (S3, as
  before). Students still in line when the last 20 minutes begin have their requests closed,
  and their passes are not used. **S27:** **Passes are closed for the rest of class.** Your
  request was closed and your pass was not used. If you need to go, ask your teacher. The record
  says `closedAtWindowEnd`. Give a pass and Emergency still work.

### 20.3 The teacher's pop-up

The pop-up replaces the banner as the first version's alert (section 6, option A).

- **When it opens:**
  - When a request arrives while passes are open.
  - When the first 20 minutes end and someone is already in line.
  - When a student presses "I'm back" (section 20.5).
  - At the reminder minutes (T9) and at the longer time (T10).
- **What it shows (T21):** the line in order (with each pass's tier if tiers are on), with
  **Approve** and **Not now** on each row. Who is out, with their time and **Back**. Give a pass.
- **One chime** each time it opens. A different sound for an Emergency pass, as in section 6.
- **Closing it.** The teacher can close it without acting. It then shrinks to the banner
  ("Restroom: 2 waiting"), and the next event opens it again.
- **It appears on every MathMaster teacher screen,** in both the classic and the new view.
  MathMaster has no push notifications (section 6). If the MathMaster tab is not in front, the
  pop-up cannot show over another program. The tab title ("(2) MathMaster") and the chime still
  work. To reach a teacher who is in another program, the later options of section 6 are the
  phone page (B) and browser notifications (C).
- **Names, and the projector** (decision 20). The pop-up has names: the owner asked for the list.
  A teacher whose screen is often on the projector can turn on **Hide names in the pop-up**. The
  pop-up then shows "2 waiting" and a **Show names** button. MathMaster's own projector pages
  never show the pop-up's names.

### 20.4 The timer on the student's screen

- **S10 changes:** after Approve, the student's screen shows **Go now** and a large timer that
  counts **up** from 0:00. A countdown would suggest a deadline, and the teacher already has the
  reminder minutes.
- **The timer is not stored or sent anywhere.** It is worked out on the student's device from
  `approvedAt` and the server's clock. A Chromebook that sleeps while the student is out shows
  the right time when it wakes. No timer runs on the server (section 9.3).
- **The teacher sees the same time** in the pop-up and the panel (T8).
- **Classmates (R5).** The timer is on the student's own screen, usually left at their desk. A
  classmate who looks learns no more than the empty seat and the wall clock already tell them.
  The timer never goes on the class board, the class view or the projector, so R5 still holds.
  If that is not acceptable, the other choice is to show the timer only once the student presses
  "I'm back".

### 20.5 Coming back: the student asks the teacher to clear the pass

1. The student sits down and presses **I'm back**. The timer stops. The time is saved as
   `backClaimedAt`, and the request becomes `backClaimed`.
2. **The teacher's pop-up opens (T22):** **Avery T. says they are back.** 6 min. Clear the pass?
   Buttons: **Clear**; **Clear and approve Sam R.** (when someone is next in line); **Not back
   yet**.
3. **The student reads S26:** **Welcome back.** Your teacher will clear your pass. When the
   teacher clears it: **Your pass is closed.**

- **Clear** marks the student returned (`clearedAt`, `clearedBy`). The time out recorded runs
  from `approvedAt` to the student's own press. A busy teacher's delay does not count against
  the student (decision 22).
- **Not back yet** covers a press by mistake, or a classmate pressing it on an empty desk's
  Chromebook. The timer goes on from `approvedAt`, and the press is discarded. The teacher sees
  the empty seat, so the clear step protects the record.
- **The line keeps moving.** For "how many may be out at once", a student who has pressed "I'm
  back" counts as back. The teacher's one press, Clear and approve, handles both students.
- **If the student forgets to press:** the reminder (T9) and the longer-absence pop-up (T10)
  still come, and the teacher can press Back.
- **If the teacher never clears before the bell:** the record keeps the student's press as the
  time back and says "not cleared". T20 lists it at the end of class. The next time the teacher
  opens MathMaster, the pop-up reads "1 pass from 3rd period was not cleared". Nothing is
  counted against the student.

### 20.6 A pass is used only on Approve

This applies to the plain weekly limit and to tiers alike:

| What happened | Pass used, or counted toward a limit? |
| --- | --- |
| Getting in line, at any time, including the first 20 minutes | No |
| Waiting, Not now, leaving the line | No |
| Closed when the last 20 minutes begin, or at the bell, while waiting | No |
| **The teacher pressed Approve** | **Yes**, once, for the pass the student chose |
| Emergency | Never (R1) |
| Give a pass | Only if the teacher chose "Use one of their passes" |

`countsTowardLimit` and spending a tier (section 19) are set only in the Approve transaction.
The server checks the limit both when the student asks and again on Approve: two students can
ask on one remaining pass, and Approve decides.

### 20.7 Districts that use Securly for passes

**What Securly Pass is, from Securly's public pages (read 2026-12-10).** Securly Pass (formerly
E-hallpass) is a digital hall pass system:

- Students request passes from a device, or from a kiosk.
- A teacher approves the pass. The pass then shows a timer that counts up.
- The district sets limits and restrictions, and there are reports.

It works with Securly's own Classroom product, matching users by email address, and with Clever.
**No public developer interface for creating, approving or ending a pass was found.** So sending
a request from MathMaster through Securly needs Securly's cooperation.

**One district, one pass system.** In a district that uses Securly, MathMaster's own line,
limits, tiers and records are off. Running both would give students two lines, two limits and
two records of the same trip. It would also let a student around the rules the district set in
Securly.

**How it fits the district project.** It is a new slot, a new kind of outside system
(`docs/architecture/district-plugins.md`, "a slot"): `hallPass`, profile field
`hallPass.adapter`.

| Implementation | What it is | Needs |
| --- | --- | --- |
| `none` (default) | No outside pass system. MathMaster's own restroom pass runs, if the `restroomPass` switch is on. This works like `lockdown: none`, where MathMaster's own secure session is core. | Nothing |
| `securly-pass-link` | **Level 1.** In MathMaster, the student's Restroom pass button opens the district's Securly Pass page in a new tab, at the address in the district's profile. MathMaster sends no student data and stores nothing. The request, approval, timer, return and records are all Securly's, under the district's own Securly rules. The teacher approves in Securly, as today. | Only the district's address. Buildable without Securly. |
| `securly-pass` | **Level 2.** The student asks inside MathMaster. MathMaster sends the request to Securly for that student and teacher, and shows the Securly pass and its timer on the student's screen. "I'm back" ends the pass in Securly. The teacher approves in Securly, or in MathMaster's pop-up if Securly's interface allows it. | Securly's cooperation (below) |

**Level 2 needs:**

1. **An interface from Securly** that can create a request, read its state, approve it, end it,
   and tell MathMaster when it changes (or let MathMaster ask).
2. **An agreement with Securly.**
3. **The district's agreement** to data passing between the two: the student's and the
   teacher's school email and the class or room. Matching is by email, as Securly's own
   Classroom integration does.
4. **Updates to the privacy lane's documents:**
   - Securly is listed in the outbound-services list, the data map and Exhibit B.
   - The district's key is kept on the server only.
5. **Securly's rules win.** Tiers and MathMaster's line order do not run on top of Securly
   unless Securly's interface supports priority.

**The owner's step (calendar time, not code):** ask Securly whether a partner interface exists.
This is like the Clever and ClassLink approvals in `docs/commercial/owner-decisions.md`. The
current district has no digital pass system, so nothing here is needed for the January pilot.

### 20.8 What changes in the data and the server

| Where | Change |
| --- | --- |
| `restroomPassRequests` | Adds `backClaimedAt`, `clearedAt`, `clearedBy`. `status` adds `backClaimed` and `closedAtWindowEnd` (section 9.2). |
| `requestRestroomPass` | Accepts a request during the first 20 minutes (still refused in a no-pass period, during the last 20 minutes, or when class is not in session). |
| `markRestroomPassBack` | Sets `backClaimed` and `backClaimedAt`. It no longer closes the pass by itself. |
| `decideRestroomPass` | Adds Clear and "Clear and approve the next student", as one transaction. Not back yet discards `backClaimedAt`. Approve checks the window, the limit and the pass again. |
| `tidyRestroomPasses` (nightly) | A `backClaimed` pass left uncleared is closed as "not cleared", and keeps the student's time. |
| Teacher screens | The pop-up (T21, T22) is one more later-loaded file. The listener that opens it is the one the banner already needed, so the first-load estimate in section 12 is unchanged. |
| District project | A new slot `hallPass` with `none`, and its contract, only when the first district that uses Securly needs it. Until then nothing is added. |

### 20.9 Tests

- Getting in line during the first 20 minutes is accepted. Approve before the window opens is
  refused by the server's clock, except for Emergency and Give a pass.
- The teacher's pop-up does not open during the first 20 minutes, and opens once, with the
  whole line, at the minute the window opens. This is tested in both time zones and on a
  modified day.
- Every new request while passes are open opens the pop-up, and an Emergency uses its own sound.
  With "Hide names in the pop-up" on, no name is in the pop-up or the tab title.
- At the start of the last 20 minutes, every waiting request is closed as `closedAtWindowEnd`,
  and no pass is used or counted.
- The student's timer reads correctly after the device sleeps for 7 minutes, and with the
  device clock 10 minutes wrong.
- After "I'm back", the record waits for Clear. Clear keeps the student's time, and Not back yet
  discards it. Clear and approve moves both students in one transaction. A pass never cleared
  is closed by the nightly job and keeps the student's time.
- A pass is used or counted only in the Approve transaction. Two students who ask on one
  remaining pass: the first Approve takes it, and the second Approve is refused with S13 or S24.
- With `hallPass: securly-pass-link`, the button opens the profile's address. No request,
  board, status or record is written, and no MathMaster callable for passes answers.

### 20.10 Decisions for the owner (second addition)

20. **Names in the teacher's pop-up.** Recommended: yes, first name and last initial, as you
    asked, with **Hide names in the pop-up** for a teacher whose screen is on the projector.
    MathMaster's own projector pages never show them.
    **The other choice:** a count only, and names after a press. Safer on a projector, and one
    more press every time.
21. **Students still in line when the last 20 minutes begin.** Recommended: their requests
    close, their passes are not used, and they are told to ask you.
    **The other choice:** you can still approve them, which lets a pass start inside the
    district's last 20 minutes.
22. **Which time counts as back.** Recommended: the student's "I'm back" press, confirmed by
    your Clear.
    **The other choice:** the time of your Clear, which counts your delay as the student's time
    out.
23. **Securly.** Recommended:
    - Ask Securly now whether a partner interface exists.
    - Build the link (Level 1) when the first district that uses Securly needs it.
    - Never run MathMaster's own pass beside Securly in the same district.

    **The other choice:** build Level 2 without an interface from Securly, by automating its
    web pages. This breaks whenever Securly changes a page, and it is not something a district's
    agreement would cover. Not offered.
