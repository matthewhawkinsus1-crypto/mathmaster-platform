# Restroom pass for districts: design for the owner's review

**Design only. No code, no rules, no indexes, no deploy.** This is the restroom pass lane's first and only deliverable for now: "a design document with screen pictures and the list of records, for my review. No code until I approve it."

- Written 2026-12-16 on `claude/lane-restroom-pass`, cut from the spine `claude/district-platform-phase2` at `311c8132`.
- It builds on the earlier design in pull request #775 (`docs/plans/2026-12-10-restroom-pass-design.md` on `claude/restroom-pass-design-20261210`, head `530638e6`). That document is called **"#775"** below, and its sections are cited as "#775 §N". This lane did not change #775 in any way.
- Every name in this document and in its pictures is made up. No real student data was used.

---

## 1. In short (plain language)

A student asks for a restroom pass on MathMaster, the teacher approves it, and the student's screen shows a large timer until they are back. The teacher always sees, in a thin strip across the top of every screen, who is out right now and who is waiting. The design from #775 stays: the timer rules, the numbers-only line, the Emergency button that always works, the private "no limits apply" mark, and no free-text box anywhere.

**What is new in this version, from your decisions:**

1. **It is a core feature with a switch for each district and each school.** Both switches are off as shipped. One setting can later turn it into a paid add-on without new code (section 6).
2. **Who sees what (section 7):**
   - A teacher sees their own class's passes.
   - A school administrator sees their school's passes, with names.
   - A district administrator sees counts and patterns with no names. A number about fewer than 10 students is hidden.
   - A student sees their own passes.
   - Families see nothing.
   - A teacher sees another teacher's class only when an administrator shares that one class with them. A share ends on its date.
3. **Records are kept for the school year, then deleted in the summer.** This is a per-district setting; a district's contract can shorten it or set another length (section 8). A pass is also deleted with its student, and exported or deleted with its district.
4. **Each pass has a neutral record:** who, from, to, start, end, approver, status. Nothing from the screens is in it (section 5). The neutral record goes out one way through the existing connector layer, the one built for rostering, as a new kind of connector called "hall pass". Its default is "none", so nothing is sent anywhere. A second hall pass system later is a new connector, not a change to the pass feature.
5. **The layout is settled before the redesign.** It has two pieces: the teacher's always-visible "who is out right now" strip, and the student's one large timer screen. Section 2 shows them at Chromebook, laptop and phone sizes. The phone has its own layout: the strip moves down above the bottom navigation, where a thumb reaches it.

**Your conditions, and where each is met:**

| Your condition | How the design meets it | Where |
| --- | --- | --- |
| "Every pass record carries its district from its first write, through the existing district writer. Nothing is retrofitted later." | Every pass record is written through `districtStampFor(request.auth)` (`functions/lib/districtStamp.js`), the same writer every backend record uses. **That writer adds nothing while the platform's stamping switch (`DISTRICT_TENANCY.stampNewWrites`) is off, and it is off today.** So the pass cannot be turned on in any district until stamping is on. Every pass writer also refuses a record that comes back without a district. No pass record without a district can ever exist, so none ever needs fixing later. | 4.1 |
| "It sits behind a switch that is off. Nothing changes for the current district." | `restroomPass` joins the district feature switches, off for every district, the current one included. The per-school list is empty as shipped. Every new function refuses while the switch is off. Every change the build makes is boxed in the switch ledger as "behind a switch that is off". | 6 |
| "Nothing is added to the first load; its screens load only when opened." | The pass's screens are separate files, fetched only after Home has drawn and only when the switch is on. They are started from files that are already fetched later (the teacher's district bridges, the student's "work at a glance" row). The first-load check's file-by-file report must show the same first-load files and sizes before and after. | 11 |
| "Any new server function is shown to me as a named list before it is built." | Section 9 is that list: 13 functions for the first build, 3 more later, each with one line. None is built before your yes. | 9 |
| "Rules changes take effect only when I deploy the rules." | Section 10 describes the rules change in words only. The lane writes no rules file now. When it is built, it takes effect only at your rules deploy. | 10 |
| "No pull request, merge or deploy without my own yes for that one thing." | This lane pushes only to its branch. Each build step in section 12 is its own slice, opened only on your yes for that slice. | 12 |

**What needs your answer before any code (the full list is in section 13):**

- **Still open from #775, with its recommended defaults kept in this design** (unchanged; not answered by your decisions):
  1. Emergencies: go at once, one confirm, the teacher alerted, never capped or counted.
  2. The line: numbers only, never names.
  3. A nudge to waiting students: only "your teacher may not have seen your request", only to the first in line, after 3 minutes, and never about the student who is out.
  4. Weekly limit: none set by the district; a teacher may set one per class; none in the pilot's first two weeks.
  5. Pausing a student's passes: not in the first version.
  6. Pattern evidence: not in the first version.
- **New, from this design:**
  - Stamping must be on before the pass is on anywhere, the current district included. So the January pilot needs your separate yes to turn stamping on first.
  - No "school administrator" role exists in the platform. The roles design of 2026-12-10 says "no campus admin in version 1". Your visibility decision needs one, so that design is reopened for this.
  - Classes do not yet say which school they belong to. Until they do, the per-school switch can only be "all schools" or "none".
  - Should platform staff (the root administrator) be able to read pass records in the browser? Recommended: no.
  - The day records are deleted each summer: recommended July 1.
  - Whether a district may ever turn names on for district administrators.
  - Whether #775's Securly rule ("one pass system per district") still stands.

---

## 2. Screen pictures

Static HTML mock-ups, screenshotted with the platform's pre-installed browser at a **Chromebook (1366 × 768)**, a **laptop (1440 × 900)** and a **phone (390 × 844)**. The colours are the platform's own (`src/theme/tokens.css`), and the teacher's frame is the new teacher view (`docs/plans/assets/2026-12-07-teacher-view/`). The pages and pictures are in `docs/plans/assets/restroom-pass/`. **Nothing in the app loads them.** On the phone, the administrator and settings pages are shown at full length; every other phone picture is exactly what fits on the screen.

### 2.1 Teacher: the always-visible "who is out right now" strip

The strip sits under the top bar on every teacher screen, in the classic view and the new view alike. It is one line high (52 px) and never covers the lesson. On a phone it moves down, just above the bottom navigation. It shows a count and, by default, first names with last initials. The **Names** switch hides names when the teacher's screen is on the projector; then the strip reads "1 out · 2 waiting" (decision 20 of #775).

**Empty.** Nobody out, nobody waiting. The strip stays, quiet and grey, so the teacher always knows where to look, and **Give a pass** is always one press away.

| Chromebook 1366 × 768 | Laptop 1440 × 900 | Phone 390 × 844 |
| --- | --- | --- |
| ![Teacher strip, empty, Chromebook](assets/restroom-pass/teacher-strip-empty-chromebook.png) | ![Teacher strip, empty, laptop](assets/restroom-pass/teacher-strip-empty-laptop.png) | ![Teacher strip, empty, phone](assets/restroom-pass/teacher-strip-empty-phone.png) |

**One out.** The student's name, the time out counting up, and **Back**.

| Chromebook | Laptop | Phone |
| --- | --- | --- |
| ![Teacher strip, one out, Chromebook](assets/restroom-pass/teacher-strip-one-out-chromebook.png) | ![Teacher strip, one out, laptop](assets/restroom-pass/teacher-strip-one-out-laptop.png) | ![Teacher strip, one out, phone](assets/restroom-pass/teacher-strip-one-out-phone.png) |

**A line waiting.** The strip turns amber and shows how many are waiting and who is next. **See the line** opens the line, which is #775's pop-up (#775 §20.3): **Approve** and **Not now** on each row, in the order students asked. The pop-up also opens by itself when the first no-pass minutes end with people already in line.

| Chromebook | Laptop | Phone |
| --- | --- | --- |
| ![Teacher strip with a line, Chromebook](assets/restroom-pass/teacher-strip-line-chromebook.png) | ![Teacher strip with a line, laptop](assets/restroom-pass/teacher-strip-line-laptop.png) | ![Teacher strip with a line, phone](assets/restroom-pass/teacher-strip-line-phone.png) |

**Emergency.** The strip turns red at once and uses a different sound. The student did not wait and needed no approval.

| Chromebook | Laptop | Phone |
| --- | --- | --- |
| ![Teacher strip, emergency, Chromebook](assets/restroom-pass/teacher-strip-emergency-chromebook.png) | ![Teacher strip, emergency, laptop](assets/restroom-pass/teacher-strip-emergency-laptop.png) | ![Teacher strip, emergency, phone](assets/restroom-pass/teacher-strip-emergency-phone.png) |

### 2.2 Student: asking

#775's state S7: passes are open, with a line. The line is drawn as circles, numbers only. **Ask to go** and **Emergency** are full width on a phone, and every state ends with "You can always ask your teacher in person."

| Chromebook | Laptop | Phone |
| --- | --- | --- |
| ![Student request, Chromebook](assets/restroom-pass/student-request-chromebook.png) | ![Student request, laptop](assets/restroom-pass/student-request-laptop.png) | ![Student request, phone](assets/restroom-pass/student-request-phone.png) |

### 2.3 Student: the large timer screen

After Approve, the student's whole screen becomes the timer. It counts up from 0:00 (#775 §20.4) and has one big **I'm back** button. Only the student sees it: it is never on the class board or the projector. The timer is worked out on the student's own device from the approval time and the server's clock, so a Chromebook that slept shows the right time when it wakes.

| Chromebook | Laptop | Phone |
| --- | --- | --- |
| ![Student timer, Chromebook](assets/restroom-pass/student-timer-chromebook.png) | ![Student timer, laptop](assets/restroom-pass/student-timer-laptop.png) | ![Student timer, phone](assets/restroom-pass/student-timer-phone.png) |

### 2.4 Emergency (student)

One confirm, so a slip of the finger is not logged as an emergency, then the student goes. The screen never asks why. The teacher's strip turns red (2.1).

| Chromebook | Laptop | Phone |
| --- | --- | --- |
| ![Student emergency, Chromebook](assets/restroom-pass/student-emergency-chromebook.png) | ![Student emergency, laptop](assets/restroom-pass/student-emergency-laptop.png) | ![Student emergency, phone](assets/restroom-pass/student-emergency-phone.png) |

### 2.5 School administrator

What is out right now, and today by class, for one school only, with names. It also lists the **shared classes** (section 7.3): a share names one class, one teacher and an end date, and **End share** stops it at once. The note at the top says the page is recorded each time it is opened. It is reached from Home, not the class bar, because an administrator has no class in session.

| Chromebook | Laptop | Phone |
| --- | --- | --- |
| ![School administrator, Chromebook](assets/restroom-pass/school-admin-chromebook.png) | ![School administrator, laptop](assets/restroom-pass/school-admin-laptop.png) | ![School administrator, phone](assets/restroom-pass/school-admin-phone.png) |

### 2.6 District administrator: counts with no names

Counts only, by school and by period, with no student, class or teacher named. Every count is rounded to 5. Any figure about fewer than 10 students reads "fewer than 10 students" or "not shown" (section 7.4). A small school, such as the made-up Bayside Alternative, is therefore hidden.

| Chromebook | Laptop | Phone |
| --- | --- | --- |
| ![District administrator, Chromebook](assets/restroom-pass/district-admin-chromebook.png) | ![District administrator, laptop](assets/restroom-pass/district-admin-laptop.png) | ![District administrator, phone](assets/restroom-pass/district-admin-phone.png) |

### 2.7 Settings: district

As shipped, everything is off. The district switch, then a switch for each school (which cannot be changed while the district is off), how long records are kept, which hall pass system to send passes to (none), and whether district administrators see names (off). Until the district project has its administrator screen, MathMaster staff change these at the district's written request (section 6.4).

| Chromebook | Laptop | Phone |
| --- | --- | --- |
| ![District settings, Chromebook](assets/restroom-pass/settings-district-chromebook.png) | ![District settings, laptop](assets/restroom-pass/settings-district-laptop.png) | ![District settings, phone](assets/restroom-pass/settings-district-phone.png) |

### 2.8 Settings: school

The school's own switch, inside the district's rules. Emergency is shown as "always on" with no switch. A plain list says who sees pass records.

| Chromebook | Laptop | Phone |
| --- | --- | --- |
| ![School settings, Chromebook](assets/restroom-pass/settings-school-chromebook.png) | ![School settings, laptop](assets/restroom-pass/settings-school-laptop.png) | ![School settings, phone](assets/restroom-pass/settings-school-phone.png) |

### 2.9 What the redesign must reserve

| Device | Teacher | Student |
| --- | --- | --- |
| Chromebook and laptop (1366 wide and up) | One full-width row of **52 px** directly under the top bar, on every teacher screen, above the page's own content. It must not scroll away. Nothing else may be pinned in that row. | Room for a full-screen layer over everything, including the student's top bar, for the timer. Room for a pass card of at most 560 px in the middle of the screen. |
| Phone (390 wide) | A row of at least **54 px** directly above the bottom navigation, pinned. The page's last content must be able to scroll clear of it (padding of 54 px + the navigation). | The pass card fills the screen; its buttons sit at the bottom, full width. The timer is full screen. |
| Both | The strip's colour (grey, amber, red) is its own; the redesign's palette must keep three distinguishable states with text that clears 4.5:1 contrast on each. The **Names** switch is part of the strip. | The timer is a `role="timer"` that is **not** announced every second to a screen reader (#775 §17, step 3). |

---

## 3. What is carried over from #775, and what changed

Everything in #775 that is not listed under "Changed" below is **carried over unchanged** and is part of this design by reference. That includes:

- the seven firm rules R1 to R7 (#775 §1), and the minimal first version (#775 §2);
- the 21 student states and 20 teacher states, with their exact words (#775 §4, §5), and the student states S22 to S27 (#775 §19.7, §20);
- the alert options (#775 §6), the reminders (#775 §7), Emergency (#775 §8);
- the timer worked out from the bell schedule, changed days and "today is different" (#775 §10);
- evidence and what must never be inferred (#775 §13);
- the risks (#775 §14), the campus-administrator questions (#775 §16);
- pass tiers (#775 §19) and the early line, the pop-up, the timer, clearing and Securly (#775 §20).

| #775 section | Changed? | What changed, and why |
| --- | --- | --- |
| §1 R4 "visible to the class's teachers only" | **Changed** | Your decision 2 widens it: the class's current teacher; a school administrator for their school; a district administrator as counts with no names; a student for their own passes; never families. A teacher sees another teacher's class only through an administrator's share. Section 7. |
| §1 R7 "nothing contacts anyone outside the classroom" | **Narrowed** | One exception, your decision 4: the neutral record may go out one way to a hall pass system the district connects. Default: none. Section 5. |
| §9.1 "every record carries its district through `stamp(place, record)`" | **Made firm** | The pass is unavailable while stamping is off, and a writer refuses an unstamped record (section 4.1). #775 assumed stamping would be on. |
| §9.2 records | **Changed** | `restroomPassRequests` gains `schoolId` and `schoolYear`; `deleteAfter` is replaced by the district's retention setting, read by the nightly job (8.2). `restroomPassStudentStatus` gains a `studentId` field so the existing deletion finds it (8.3). Teachers' reads follow the class's current teacher, not the `authorizedTeacherEmails` history (7.1). New: `restroomPassShares` (7.3) and `hallPassOutbox` (5.3). Section 4. |
| §9.3 callables | **Changed** | Nine became thirteen for the first build: a student's own history, a teacher's class history, the school view, sharing and district counts. Section 9. |
| §9.4 rules | **Changed** | Six blocks instead of four, and no browser read by the root administrator. Section 10. |
| §9.5 retention | **Changed** | Your decision 3: a per-district setting, default "this school year, deleted in the summer". Section 8. |
| §11.1 the switch | **Changed** | Per district **and per school**, and offered as core with a setting that can make it paid (decision 1). Section 6. |
| §11.5 privacy documents | **Extended** | The rows of #775 §11.5 stand. The neutral record and its connector add one line: "sent only to a hall pass system the district connects, one way". Section 8.5. |
| §12 first-load cost | **Changed** | #775 estimated up to 0.4 KB. Your condition is zero, so the screens start from files that are already fetched later. Section 11. |
| §15 decisions 7 and 8 | **Answered** | 7 by your decision 2; 8 by your decision 3. |
| §15 decisions 1 to 6 | **Not answered** | Kept with #775's recommended defaults, listed again in section 13.1. |
| §15 decisions 9 to 12, §19.10 (13 to 19), §20.10 (20 to 23) | **Not answered** | Kept with #775's recommended defaults (13.2). Decision 23 (Securly) is touched by your decision 4 (13.3, N9). |
| §17 build plan | **Changed** | Re-cut into the steps of section 12, with the neutral record, the slot, the administrator views and the settings as steps of their own. |

---

## 4. The list of records

**Words.** A *record* is one document in the database. A *collection* is all the records of one kind. *Writes it* means which server function creates or changes it; no browser writes any of these. *Reads it* means who may see it, and through what.

### 4.1 How each record gets its district at its first write

The existing district writer is `districtStampFor(auth)` in `functions/lib/districtStamp.js`. It wraps `districtStamper(auth)` and `stampDistrict(place, record, districtId, options)` in `functions/shared/districtTenancy.mjs` (lines 391 to 486). A writer uses it exactly as the Late Pass and class rewards do today:

```js
// functions/lib/classRewardStore.js:133, today
transaction.set(catalogRef, stamp(catalogRef, document, { stored: catalogSnap }));
// functions/shared/latePassStore.mjs:760, today
transaction.set(policyRef, districtStamp(policyRef, policy, { stored: policySnap }));
```

What the writer does, as read in the code:

- It takes the place being written to and decides from the path whether to stamp. Every new collection below is top-level and not in `COLLECTIONS_NOT_STAMPED`, so every one is stamped.
- The district comes from `requestDistrict(auth)`: the caller's sign-in, or the district of the scheduled job's pass inside `withEachDistrict`.
- With `{ stored }` it refuses to move a record from one district to another.
- **While `DISTRICT_TENANCY.stampNewWrites` is off (as shipped), it returns the record unchanged.** A pass written today would therefore have no district.

So the design adds two guards, and together they make "carries its district from its first write" always true:

1. **The pass is not available while stamping is off.** One pure function, `restroomPassAvailable({ features, tenancy })`, answers true only when the district's `restroomPass` switch is on **and** `stampNewWrites` is on. Every pass function asks it, in place of the plain switch check. The district record's readiness report says why the pass is unavailable ("needs stamping on"). With stamping off, the pass reads as off, whatever its own switch says.
2. **No unstamped pass record can be written.** The pass's store wraps the writer: `const stampPass = passStamper(await districtStampFor(request.auth))`. `passStamper` stamps, then refuses (`failed-precondition`) any record that comes back without `district`. A test runs every pass writer with stamping off and checks that each refuses and writes nothing.

`stampNewWrites` itself is not touched by this lane. Turning it on is your separate yes, with its own three conditions written in `districtTenancy.mjs` lines 9 to 25.

### 4.2 The collections

There are six collections, all a district's, all stamped, and none written by a browser.

- Four are #775's, changed as described in section 3.
- `restroomPassShares` is new, for your decision 2.
- `hallPassOutbox` is new, for decision 4, and is written only when the district connects a hall pass system.

Settings are not a collection of their own: they live in the district's record (6.2).

#### `restroomPassClassPolicies/{classId}`: one class's pass settings

| Field | What | Written by |
| --- | --- | --- |
| `classId`, `schoolId` | Which class, and its school once classes carry one (6.3). | `saveRestroomPassClassPolicy` |
| `enabled` | The teacher turned the pass on for this class. Default false. | same |
| `weeklyLimit`, `maxOutAtOnce`, `reminderMinutes`, `longAbsenceMinutes`, `nudgeWaiting`, `passTiers` | As #775 §9.2 and §19.8, each within the district's bounds. | same |
| `today` | "Today is different" for one date and period (#775 §10.3). | same |
| `updatedAt`, `updatedBy` | When and which teacher. | same |
| `district` | Stamped at its first write (4.1). | same, through the writer |

**Reads it:** the class's current teacher and the class's own students (single document only).

**Holds nothing about any student.**

#### `restroomPassBoards/{classId}`: the live line, numbers only

| Field | What |
| --- | --- |
| `dateKey`, `period` | Which class meeting. |
| `waiting` | An ordered list of random tokens, one per waiting request. A student finds their own token, and its place is their number. A token says nothing about whose it is. |
| `outCount`, `maxOutAtOnce` | Numbers only. |
| `updatedAt`, `district` | `district` stamped at its first write. |

**Written by:** `requestRestroomPass`, `leaveRestroomPassLine`, `decideRestroomPass`, `markRestroomPassBack`, and the nightly `tidyRestroomPasses`.

**Reads it:** the class's current teacher and students.

**No name, no student id, no time out, no tier.** It is overwritten every period and keeps no history.

#### `restroomPassRequests/{requestId}`: one request and the pass it became. This is the pass record.

| Field | What |
| --- | --- |
| `classId`, `schoolId`, `studentId` | Where and who. `schoolId` is empty until classes carry a school. |
| `dateKey`, `period`, `weekKey`, `schoolYear` | When. `schoolYear` is the retention year, as `2026-27` (8.1). |
| `kind` | `regular`, `emergency` or `teacherGiven`. |
| `status` | `waiting`, `out`, `backClaimed`, `back`, `left`, `closedAtWindowEnd`, `closedAtBell`, `notMarkedBack` (#775 §9.2, §20.8). |
| `open` | True while `waiting`, `out` or `backClaimed`. |
| `lineToken` | The token on the board. |
| `requestedAt`, `approvedAt`, `backClaimedAt`, `clearedAt` | Server times. |
| `approvedBy`, `clearedBy` | Teacher email, or `none` for an emergency. |
| `outSeconds` | Set when cleared. Absent for `notMarkedBack`. |
| `countsTowardLimit`, `tier`, `notNowCount` | As #775 §9.2 and §19.8. These are for the teacher's screen and never go out (5.1). |
| `updatedAt` | When the record last changed. |
| `district` | Stamped at its first write. |

**Written by:** `requestRestroomPass` (creates it), `leaveRestroomPassLine`, `markRestroomPassBack`, `decideRestroomPass`, `setRestroomPassStudentStatus` (removing a mistaken record), and the nightly job (close, and delete by retention).

**Reads it:**
- the class's current teacher, live, through the rules;
- the student, their own **open** request, live, through the rules;
- the student, their own whole history, through `listMyRestroomPasses`;
- a teacher the class is shared with, through `listClassRestroomPasses`;
- the school's administrators, through `listSchoolRestroomPasses`;
- district administrators, as counts only, through `getRestroomPassDistrictCounts`.

Nobody else. Families never.

Note: there is no `authorizedTeacherEmails` on this record, unlike #775. That field keeps every teacher a class ever had, so after a hand-over the old teacher would still read the class's passes. That breaks "a teacher shouldn't see what happened in another teacher's class". The rules ask the class's **current** teacher instead (section 10).

#### `restroomPassStudentStatus/{classId}__{studentId}`: one student's standing in one class

| Field | What |
| --- | --- |
| `classId`, `studentId` | `studentId` is stored as a field, so the existing student deletion finds the record by a query (8.3). |
| `noLimits`, `noLimitsSetAt`, `noLimitsSetBy` | The "no limits apply" mark (#775 R2). No reason is stored. |
| `pausedUntil`, `pauses` | Later, only after section 13.1 decision 5. |
| `weekKey`, `usedThisWeek` / `passes`, `usedTiersThisWeek`, `noUpgradeThisWeek` | The weekly count, or the tiers (#775 §19.8). |
| `schoolYear`, `updatedAt` | |
| `district` | Stamped at its first write. |

**Written by:** `setRestroomPassStudentStatus`, and the request and decide functions for the weekly count.

**Reads it:** the class's current teacher only. Never the student: it holds the mark. Never a school or district administrator: the mark can reflect a disability or a health need, and their views do not need it. The school view shows "kind" (pass or emergency), never the mark.

#### `restroomPassShares/{shareId}`: NEW, an administrator shares one class with one teacher

| Field | What |
| --- | --- |
| `classId`, `schoolId` | The one class shared. |
| `teacherEmail` | The teacher it is shared with. |
| `grantedBy`, `grantedAt` | Which school administrator, and when. |
| `endsOn` | A date, at the latest the end of the school year (8.1). |
| `endedAt`, `endedBy` | Set when ended early. |
| `district` | Stamped at its first write. |

**Written by:** `shareRestroomPassClass` (create, end). The nightly job deletes shares past `endsOn`.

**Reads it:** no browser. Teachers learn of their shares through `listClassRestroomPasses`, and administrators through `listSchoolRestroomPasses`.

**Holds no student.**

#### `hallPassOutbox/{entryId}`: NEW, neutral records waiting to go to a connected hall pass system

| Field | What |
| --- | --- |
| `record` | The neutral pass record (5.1), as it will be sent. |
| `studentId` | Copied from `record` so the student's deletion finds it. |
| `adapter` | Which connector it is for. |
| `state`, `attempts`, `notBefore`, `leaseUntil`, `lastError` | As the existing Classroom push queue (`functions/lib/classroomPushQueue.js`). |
| `createdAt`, `district` | `district` stamped at its first write. |

**Written by:** the pass's own writers, in the same transaction as the change, **only when the district's hall pass connector is not "none"**. The drain `sendHallPassRecords` delivers each entry and then deletes it.

**Reads it:** no browser.

**Built only with the first real connector** (12, later step). Until then the collection does not exist.

### 4.3 What also changes, though it is not a new collection

| Where | What | Who writes it |
| --- | --- | --- |
| The district's record, platform part | `features.restroomPass` (off), and `entitlements.restroomPass` (6.4) | MathMaster staff |
| The district's record, settings part (`settings.restroomPass`) | the policy of #775 §11.2, plus `schoolsOn`, `keepRecords`, `districtAdminSeesNames` (6.2, 8.1) | MathMaster staff now; the district's administrator later (D7) |
| `adminAuditLog` (existing, a district's) | One line each time a school or district administrator opens a pass view: who, which school or district, which dates. No student id. | `listSchoolRestroomPasses`, `getRestroomPassDistrictCounts`, `shareRestroomPassClass` |
| `tests/platform/tenancy/tenancyInventory.mjs` | Six entries, each `'district'` | the build |
| `scripts/lib/districtDataMapNotes.mjs` and `docs/commercial/data-map.md` | Six notes (8.5) | the build |
| `functions/lib/admin.js` `STUDENT_QUERY_COLLECTIONS` | `restroomPassRequests`, `restroomPassStudentStatus`, later `hallPassOutbox` (8.3) | the build |

---

## 5. The neutral pass record, and how it goes out

### 5.1 The record

It is a plain description of a trip out of the room, in words any hall pass system uses. It is built by one pure function, `neutralPassRecord(request, context)`, in a new file `functions/shared/hallPassRecord.mjs`. That file has no database code and no screen code, in the way `functions/shared/rosterContract.mjs` is for rostering. It is versioned: `HALL_PASS_RECORD_VERSION = 1`. A change to its fields is a new version, never a quiet edit.

| Field | Meaning | Values |
| --- | --- | --- |
| `contract` | The version of this shape | `1` |
| `passId` | MathMaster's id for the pass | text |
| `district` | Whose record it is | the district id |
| `school` | The school | school id, or empty |
| `who` | The student | `{ id }`: MathMaster's student id; the outside system's id only once outside ids are on (`OUTSIDE_ID_SWITCHES.lookup`, off) |
| `from` | Where they left | `{ kind: 'class', classId, period }` |
| `to` | Where they went | `{ kind: 'restroom' }` (other kinds, such as nurse or office, are a later version, #775 Q6) |
| `start` | When they left | time, UTC |
| `end` | When they came back | time, UTC, or empty |
| `approver` | Who let them go | `{ kind: 'teacher', email }`, or `{ kind: 'none' }` for an emergency |
| `status` | Where it stands | `active`, `ended`, `endedUnconfirmed` (never cleared), `cancelled` (left the line, closed at the bell) |
| `emergency` | Whether it was an emergency | true or false |

**Never in it, because these belong to the screens or are sensitive:**
- the line, its tokens and anyone's place in it;
- tiers, the weekly count, Not now;
- the "no limits apply" mark and any pause;
- the words on any screen;
- the teacher's names setting;
- anything about other students.

A test builds the record from a request that carries all of those and checks each one is absent. A second test checks that the file imports nothing from the pass's screens or store.

### 5.2 The connector: a new slot, "hall pass", default none

The connector layer (`functions/shared/districtProfile.mjs` `DISTRICT_SLOTS`; `functions/shared/districtConnectors.mjs` `CONNECTOR_SLOTS`; `functions/shared/districtConnectorCatalog.mjs`) has one slot for each kind of outside system: identity, rostering, gradebook, messaging, LMS, lockdown. This design adds a seventh, **`hallPass`**:

- `DISTRICT_SLOTS.hallPass = { key: 'adapter', label: 'Hall pass system' }`.
- `PLATFORM_DEFAULT_PROFILE.hallPass = { adapter: 'none' }`. As shipped, every district is "none", the current one included.
- `CONNECTOR_SLOTS.hallPass`, contract version 1:
  - capability `passRecordsOut` (true or false), and `transport` (`api`, `file` or `none`);
  - one operation, `sendPassRecord(record)`, whose "none" sends nothing and answers "not sent".
- **One way, by design.** The contract has no operation that reads anything back, so no outside system can change a MathMaster pass. Today the connector layer has no direction field (the connector lane's design states direction only through capability names such as `gradePassback`), so the contract says it in its capability name and its operations. Two-way would be contract version 2: a decision taken only when a real district asks for a specific product.
- **A second system is a new connector in the catalogue,** with its own id, its own outside address (which `tests/platform/outboundServices.test.mjs` then requires in `docs/commercial/subprocessors-and-data-flows.md`), and its own agreement. The pass feature does not change.
- The pass feature never names a product. It hands `neutralPassRecord(...)` to `connectorFor('hallPass').sendPassRecord`, and nothing else.

The tests that hold the slot list will change, as the connector lane's research found: `tests/platform/districtProfile.test.mjs` (the slot list, the slots that default to none, the section list) and `tests/platform/districtConnectors.test.mjs` (contract shape; the slots equal `DISTRICT_SLOT_IDS`). Each gains `hallPass` and the reason, never a looser check.

### 5.3 How a record leaves

The platform has no general outbox; each existing queue is its own. This follows the server-side one, the Classroom grade push (`functions/lib/classroomPushQueue.js`, drained by `drainClassroomPushQueue` under `withEachDistrict`):

1. When a pass starts, ends or is cancelled, the same transaction that changes the request adds one `hallPassOutbox` entry, **if and only if** the district's `hallPass` adapter is not `none`. With `none`, nothing is written: not an empty entry, not a field.
2. `sendHallPassRecords`, a scheduled job every few minutes, runs once per district (`withEachDistrict`). It takes a lease, sends each entry through the connector, and deletes it when the outside system accepts it. On a temporary failure it waits longer each time (`notBefore`). After a fixed number of tries it marks the entry failed, and the district's readiness report shows it.
3. With `none`, the job finds nothing and does nothing. It is listed under the `restroomPass` switch, so it does not run at all where the pass is off.

**Not built in the first steps.** The record and the slot (with "none" only) are built and tested. The outbox and the drain wait for the first real connector, as #775 already said for Securly. So the first build sends nothing anywhere and lists no new outside service.

---

## 6. The switch

### 6.1 Four levels, all of which must be on

| Level | Where it lives | As shipped |
| --- | --- | --- |
| 1. The district | `features.restroomPass` in the district's record. `DISTRICT_FEATURES.restroomPass = { requires: null, label: 'Restroom pass' }` in `functions/shared/districtFeatures.mjs`. | **Off** for every district, the current one included (`districtProfileData.mjs`). |
| 2. Stamping (4.1) | `DISTRICT_TENANCY.stampNewWrites` | **Off** |
| 3. The school | `settings.restroomPass.schoolsOn`: a list of school ids, or the word `all` | **`[]`**: no school |
| 4. The class | `restroomPassClassPolicies/{classId}.enabled`, set by the teacher | No record, which reads as off |

One pure function, `restroomPassOnForClass({ features, tenancy, settings, classRecord, classPolicy })`, answers for a class. Every function and screen asks it, and nothing asks the levels one by one. A test tries all 16 combinations and finds it on only when all four are on.

### 6.2 The settings, `settings.restroomPass`

This is #775's table (#775 §11.2), unchanged, plus three fields:

| Field | Platform default | Who changes it |
| --- | --- | --- |
| `schoolsOn` | `[]` | The district (staff today) |
| `keepRecords` | `{ mode: 'schoolYear', deleteOn: '07-01' }` (8.1) | The district, within its contract |
| `districtAdminSeesNames` | `false` | The district, only after your yes (N6) |

`restroomPassSettingsProblems(value)` checks the whole object, as `disciplineFormProblems` does for `disciplineForm`. A record that stores the setting with the switch off is refused. Following AGENTS.md "District records":

- a district record written before this feature existed does not store `restroomPass`, reads it as off, and stays valid;
- readiness notes it as information on line 1;
- no existing setting may require the new feature.

### 6.3 Per school

Two things the per-school switch needs do not exist yet:

- **Classes do not say which school they belong to.** School records exist (`functions/shared/schools.mjs`, `functions/lib/schoolStore.js`), but behind `SCHOOL_SWITCHES.records`, off. The planned class field `school` is not built (schools design, 2026-12-10).
- **That design's S7 says per-school settings must not be built yet.** Your decision 1 asks for exactly that, for this feature. This design keeps the school list inside the district's own `settings.restroomPass` (one object, one owner) rather than adding a school settings layer for the whole platform. It does not build the class `school` field itself.

Until classes carry a school, `schoolsOn` can only usefully be `all` or `[]`: a class with no school is on only under `all`. The school pages of section 2.5 and 2.8 wait for school records, the class field, and the school administrator role (7.2). Open question N2.

### 6.4 Core now, paid later, by a setting

Your decision: "Not a paid tier for now; build it so that can change with a setting."

- A small table on the server, `FEATURE_OFFERS = { restroomPass: 'core' }`, next to the district record's checks (`functions/shared/districtRecord.mjs`). It is not in the browser's light switch file, so no first-load bytes.
- **`core`:** staff may turn `features.restroomPass` on for any district on request, at no charge.
- **`paid`:** the district record's check also requires `entitlements.restroomPass: true` in the platform's part of the record, which staff set from a signed order. A record with the switch on and no entitlement is refused, and readiness says why.
- Moving from core to paid is one word in that table, and it is your decision. Districts already on would need their entitlement set in the same change, or they would be refused. The test for this table holds that rule.

Who turns it on: the district switch is in the platform's part of the record (district project decision D7), so only MathMaster staff turn it on, on the district's written request. The school list and the retention choice are in the district's settings part. A district administrator may change those once the district project's administrator screen exists; until then staff change them.

### 6.5 In the switch ledger

The ledger is `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` and `npm run ledger:switches`, held by `tests/platform/switchLedger.test.mjs`. That test finds every `DISTRICT_FEATURES` entry and fails until it has a row in "The switches".

- **One new row**, added in the build's first step:

  `| DISTRICT_FEATURES.restroomPass | functions/shared/districtFeatures.mjs (today's district: districtProfileData.mjs) | off | the restroom pass: its functions refuse, its screens are never fetched | districtFeatureGate.test.mjs, restroomPassSwitch.test.mjs |`

- **No new `*_SWITCHES` object.** Stamping already has its row, and the school list is a setting, not a switch.
- **Every hunk the build adds under `functions/` and `src/`** is boxed **(b), behind a switch that is off** (`DISTRICT_FEATURES.restroomPass`), in `docs/plans/switch-ledger/<source file>.json`. The lane's reasons go in `docs/plans/switch-ledger/notes/restroom-pass.md`, written with `npm run ledger:switches -- --write-pending`. The test that proves "off reads, writes and changes nothing" is named on each.
- **The few changes to shared files are boxed (c), no behaviour change for today's district,** each with its test:
  - the new slot with `none`;
  - the deletion list;
  - the inventory;
  - one later-screen id in `src/platform/district/districtLaterScreens.js`, with its copy `LATER_DISTRICT_SWITCHES.restroomPass: false`.

---

## 7. Who sees what

### 7.1 The five audiences

| Audience | Sees | Never sees | How |
| --- | --- | --- | --- |
| **A teacher** | Their own class's line, who is out, and that class's history this school year; the "no limits apply" mark on their own students | Any other teacher's class, unless shared (7.3); the class after it is handed to another teacher | Live: the rules ask `classes/{classId}.teacherOfRecord`, the class's **current** teacher (the existing `classRewardClassTeacher` check, `firestore.rules` around line 1297). History: `listClassRestroomPasses`, which checks the same or a live share. |
| **A school administrator** | Their school's passes, with names: who is out now, today and earlier, by class; the shares (7.3) | The "no limits apply" mark; another school; anything in a family's view | `listSchoolRestroomPasses`, `shareRestroomPassClass`. No browser rule. Each view writes an `adminAuditLog` line. |
| **A district administrator** | Counts and patterns, with no names, by school, period and week, with small numbers hidden (7.4) | Any name, student id, class or teacher | `getRestroomPassDistrictCounts` only. Names need `districtAdminSeesNames`, off, and your yes (N6). |
| **A student** | Their own open request live; their own passes this year as a list (date, period, out, back, minutes, emergency or not) | Anyone else's request, time out or tier; their own "no limits apply" mark (the list looks the same with or without it) | Live: the rules, own open request only. History: `listMyRestroomPasses`. |
| **Families** | Nothing | Everything | No rule, no function. A test holds that no family-facing module (Message a family, the family delivery engine, failure notices, the progress brief) imports any pass module, and that no pass field reaches `narrativeGuard.js` facts (#775 §13.4). |

**Platform staff.** The root administrator reads most collections in the browser today (for example `latePassUses`). For these six collections the design gives **no browser read to the root administrator**: pass history can reveal a medical condition, and staff do not need it to run the platform. Support reads go through the district project's planned `enterDistrict`, which is time-limited and logged. Open question N4.

### 7.2 Roles: what exists and what is missing

These are facts read in the code:

- **Today a sign-in is a student, a teacher, or the one root administrator** (`resolveSignedInRole`, `functions/accountsFunctions.js`; `ROOT_ADMIN_EMAIL`, `functions/shared/rolePolicy.mjs`).
- **There is no school administrator and no district administrator in the code.** The roles design (`docs/plans/2026-12-10-roles-and-staff-access-design.md`) plans a `districtAdmin` sign-in, given by a `roles` list on the staff record `teacherDirectory/{email}`. It says **"no campus admin in version 1"** (its Q6).
- **A class has exactly one teacher** (`teacherOfRecord`). There is no co-teacher (memberships design, not built).

So:

- The district administrator's counts wait for the `districtAdmin` role, steps 0 to 2 of the roles design.
- The school administrator's view and sharing need a role the roles design deferred: **`schoolAdmin`**. The proposal is a `roles` entry `schoolAdmin` with a `schools` list on the same staff record, read on the server (never a sign-in claim, as the schools design asks), and appointed by a district administrator. That reopens the roles design's Q6, which is yours to decide (N2).
- Until those exist, the teacher and student parts work on their own. The administrator pages are not built.

### 7.3 Sharing one class with another teacher

Your words: "A teacher shouldn't see what happened in another teacher's class unless an administrator shares it."

- Only a school administrator of that class's school can share. They choose one class, one teacher (who must be on the school's staff), and an end date.
  - The end date is at the latest the end of the school year (8.1). The default is 2 weeks.
  - The page offers no reason box. The audit line records who, which class, to whom, and until when.
- A share gives **read-only** access to that class's history, through `listClassRestroomPasses`. It shows no live line and no strip, gives no Approve, and never shows the mark.
- The teacher sees the shared class in a short "Shared with you" list, with its end date.
- **End share** stops it at once. The nightly job deletes ended and expired shares.
- A co-teacher who needs the live line and the mark is a different thing: that needs the memberships design (co-teachers), not a share.

### 7.4 District counts with no names, and small numbers

This reuses the platform's own printing rule, the pilot report's (`functions/shared/pilotReport.mjs`: `SMALL_GROUP = 10`, `FEWER_THAN_TEN`, `NOT_SHOWN`, `ROUND_TO = 5`, `roundToFive`). It does not invent a second one.

- **Figures shown:**
  - passes;
  - emergency passes;
  - the usual time out (median), by school;
  - passes by period, by week and in total.
  
  No class, no teacher and no student is ever a row.
- **Every count is rounded to 5,** and any share is worked out from the rounded counts.
- **Any figure about fewer than 10 different students** reads "fewer than 10 students" for a count, or "not shown" for a time.
- **The district total leaves out the hidden cells,** and says "not shown: 1 school". A hidden number can therefore never be found by subtraction.
- **Weeks and periods:** a week or a period about fewer than 10 students is not shown, so a small class meeting alone in a period cannot be singled out.
- **The "no limits apply" mark is never counted,** and nothing tells the passes of marked students apart.
- **The function answers only the figures,** never the records behind them. The test is the pilot report's oracle pattern (`tests/platform/pilotReportPrintingRule.test.mjs`): built data with one student in a small school, checked absent from every printed figure, and checked absent under every combination of filters.

---

## 8. How long records are kept, and how they are deleted

### 8.1 The district's setting

`settings.restroomPass.keepRecords` takes one of two forms:

| Form | Meaning | Default |
| --- | --- | --- |
| `{ mode: 'schoolYear', deleteOn: 'MM-DD' }` | Keep this school year's passes, and delete them all on `deleteOn` in the summer after it. The school year runs from one `deleteOn` to the next, in the district's time zone. | **Yes**, with `deleteOn: '07-01'` (N5) |
| `{ mode: 'days', days: N }` | "As the district's contract says": delete each pass N days after it started. N is 1 to 365. | No |

- A district can always shorten what it keeps.
- Keeping passes longer than one school year is not offered, as in #775 decision 8.
- The setting is read when deleting, not stored on each record, so changing it changes what is kept from that night on. No record is ever rewritten for it.
- Each record carries `schoolYear` (as `2026-27`), set at its first write from `deleteOn`, so the nightly job can find a whole year in one query.
- Why a fixed summer date, and not the calendar's last day: the school-year calendar (`functions/shared/schoolYearCalendar.mjs`) holds one district's one year today. Its move into each district's settings is planned (district plugin inventory item 7) and not built. A fixed date works for every district now, and a district can choose the date.

### 8.2 The nightly job

`tidyRestroomPasses` runs nightly, once for each district (`withEachDistrict`, like `expireAskTeacherQuestions` in `functions/mathPathFunctions.js`). It does nothing where the pass is off. In order:

1. It closes anything left open (`notMarkedBack`, or "not cleared" keeping the student's time, #775 §20.8) and clears the boards.
2. It ends shares past their end date.
3. It deletes, for its district:
   - every request and student status record whose school year has passed its `deleteOn`, or that is older than N days in `days` mode;
   - every share whose school year has ended.
   
   It deletes in batches, with a cursor, and counts what it deleted in the district's readiness report. It never deletes a class's settings, which hold no student.

A test runs it with a made-up clock either side of 1 July, in UTC and in the district's time zone. It checks that nothing is deleted a minute early and everything is deleted a night later.

### 8.3 With the student

The existing deletion (`permanentlyDeleteStudent`, `functions/accountsFunctions.js`; its stages in `functions/lib/studentDeletionStages.js`) deletes, for each name in `STUDENT_QUERY_COLLECTIONS` (`functions/lib/admin.js`), every record whose `studentId` field is the student's.

- The design adds `restroomPassRequests`, `restroomPassStudentStatus` and, with the first connector, `hallPassOutbox`. It needs no new stage.
- This is why the status record stores `studentId` as a field, although its id already contains it. The direct-id list deletes only records whose id *is* the student's id.
- The board holds tokens and no student, so the deletion coverage test is told it "holds nothing about one student". The shares hold no student either.
- Pass records are **not** "kept records" (`functions/lib/studentKeptRecords.js`, decision 60): they go with the student.
- **Tests:**
  - `tests/platform/studentDeletionCoverage.test.mjs` needs a seed for each collection in `tests/integration/studentDeletion/studentDeletionSeed.json`, built with the writers' own builders (`tests/platform/studentDeletionSeedShapes.test.mjs`);
  - the emulator suite `tests/integration/studentDeletion/studentDeletion.test.mjs` then fails if any pass record of the student survives;
  - the student purge and break-rehearsal suites read the same seed.

### 8.4 With the district

The district export and purge (`scripts/export-district-data.mjs` and `scripts/purge-district-data.mjs`; `scripts/lib/districtExport.mjs` and `districtPurge.mjs`) walk every collection the tenancy inventory marks `district`, and take each record whose `district` is the district's.

- Six inventory entries are all that is needed, plus the stamp that section 4.1 guarantees.
- `tests/platform/tenancyInventory.test.mjs` fails until the six are classified. `tests/platform/districtExport.test.mjs` then holds that they are exported, and `districtPurge.test.mjs` that they are deleted.
- A district's purge after its contract ends (`retention.purgeAfterEndDays`, `functions/shared/districtRecord.mjs`) therefore takes its passes too, whatever the yearly setting.
- **What a connected outside system received is not deleted by MathMaster.** That copy is under the district's own agreement with that system. The privacy documents say so (8.5).

### 8.5 The privacy documents

- The data map rows of #775 §11.5 stand, plus three new rows (in `scripts/lib/districtDataMapNotes.mjs`, regenerated into `docs/commercial/data-map.md`; `tests/platform/districtDataMap.test.mjs` holds every inventory entry has one):
  - `restroomPassShares`: an administrator's share of one class's pass history with one teacher, with an end date; holds no student;
  - `hallPassOutbox`: neutral pass records waiting to be sent to the district's connected hall pass system; holds the student's id and pass times; deleted once sent;
  - the retention line for requests and status changes to "this school year, deleted on the district's summer date, or as its contract says".
- The category "restroom pass records" (#775 §11.5) adds: seen by the class's teacher, the school's administrators, and the district's administrators as counts only; sent outside MathMaster only to a hall pass system the district connects, one way.

---

## 9. The named list of new server functions (for your yes)

None is built before your yes to this list. Each is listed under the `restroomPass` switch in `DISTRICT_FEATURE_FUNCTIONS` (`functions/shared/districtFeatureGate.mjs`). Each checks who is calling, then `restroomPassAvailable` (4.1), then works, in that order (the district project's D6). They live in one new module, `functions/restroomPassFunctions.js`, loaded by `functions/index.js` like the other domains.

**For the first build (13):**

| # | Function | Who calls it | What it does, in one line | Step |
| --- | --- | --- | --- | --- |
| 1 | `restroomPassState` | Student | Tells the student's screen which state to show (open, closed, in line, out…) and their count this week; reads only. | 2 |
| 2 | `requestRestroomPass` | Student | Asks to go, gets in line, or takes an Emergency pass, checked against the server's clock and the rules. | 2 |
| 3 | `leaveRestroomPassLine` | Student | Takes the student out of the line, leaving no mark. | 2 |
| 4 | `markRestroomPassBack` | Student | "I'm back": stops the timer and asks the teacher to clear the pass. | 2 |
| 5 | `listMyRestroomPasses` | Student | The student's own passes this school year, and nobody else's. | 2 |
| 6 | `decideRestroomPass` | Teacher | Approve, Not now, Back, Clear, Clear and approve next, Not back yet, Give a pass. | 2 |
| 7 | `saveRestroomPassClassPolicy` | Teacher | Saves one class's settings and "today is different", within the district's bounds. | 2 |
| 8 | `setRestroomPassStudentStatus` | Teacher | Sets or removes "no limits apply", and removes a record made by mistake. | 2 |
| 9 | `listClassRestroomPasses` | Teacher | One class's pass history, for its current teacher or a teacher it is shared with. | 2 |
| 10 | `tidyRestroomPasses` | Nightly job | Closes leftovers, clears boards, ends expired shares, deletes by the district's retention. | 2 |
| 11 | `listSchoolRestroomPasses` | School administrator | Their school's passes with names (no mark), and its shares; logged. | 6 |
| 12 | `shareRestroomPassClass` | School administrator | Shares one class's history with one teacher until a date, or ends a share; logged. | 6 |
| 13 | `getRestroomPassDistrictCounts` | District administrator | Counts and patterns with no names, small numbers hidden; logged. | 6 |

**Later, each only when its condition is met (3):**

| # | Function | Who | What | Waits for |
| --- | --- | --- | --- | --- |
| 14 | `saveRestroomPassSettings` | District or school administrator | Changes the district's or the school's pass settings within bounds. | The district project's administrator screen (D7); until then staff change the record |
| 15 | `sendHallPassRecords` | Scheduled job | Sends waiting neutral records to the district's connected hall pass system, one way, then deletes them. | The first real hall pass connector |
| 16 | `loadStudentRestroomEvidence` | Teacher | Counts for the case review (#775 §13). | Your decision 6 and the campus administrator |

**Existing functions changed (no new name):**
- `permanentlyDeleteStudent` and its batch learn the new collections through the deletion list only (8.3).
- The functions manifest (`node scripts/functions-manifest.mjs --compare`) shows the new names and no other change.

---

## 10. What would change in the security rules (description only)

No rules file is written now. When built, the change is six new `match` blocks in `firestore.rules`, and it takes effect **only when you deploy the rules**.

- **No browser writes anything** in any of the six collections. Every block is `allow create, update, delete: if false`, for students, teachers and the root administrator alike. Every change goes through the functions of section 9, which check the timer, the limits and the switch.
- **`restroomPassClassPolicies/{classId}` and `restroomPassBoards/{classId}`:**
  - `get` by the class's current teacher (`classRewardClassTeacher(classId)`) or a student of that class (`classRewardClassStudent(classId)`);
  - `list` by nobody.
- **`restroomPassRequests/{id}`:**
  - `get` and `list` by the current teacher of `resource.data.classId`, and only where the query names the class and `open == true`;
  - `get` by the student whose `studentId` it is, only while `open == true`.
  
  History never comes through the rules: it comes through the functions.
- **`restroomPassStudentStatus/{id}`:** `get` by the current teacher of `resource.data.classId` only. Never the student.
- **`restroomPassShares/{id}` and `hallPassOutbox/{id}`:** no browser read at all.
- **No `rootAdmin()` read** on requests, status, shares or the outbox (7.1, N4).
- **When the district project's rules enforcement lands, each block takes the same district check as every other block.** For its isolation matrix the four blocks that grant a read are new granting permissions:
  - policies and boards: reads by the class's teacher and students;
  - requests: a read tied to the class's teacher and to the student who owns it;
  - status: a read tied to the class's teacher.

  Shares and the outbox grant nothing.
- **Emulator tests** in a new `tests/rules/restroomPassRules.test.mjs`:
  - no browser writes;
  - a student of another class is refused;
  - a student cannot read their own closed request, a classmate's request, or any status record;
  - the class's previous teacher (after a hand-over) is refused;
  - the root administrator is refused;
  - nobody lists boards or policies;
  - a stamped record is refused by no rule (the `districtStampRules` pattern).
- **Indexes** (`firestore.indexes.json`), for the build, not now:
  1. requests by `classId` + `open`, for the teacher's live strip;
  2. by `studentId` + `open`, for the student's own open request;
  3. by `studentId` + `requestedAt`, for the student's history;
  4. by `classId` + `requestedAt`, for class history;
  5. by `schoolId` + `requestedAt`, for the school view;
  6. by `district` + `schoolYear`, for deletion and counts.

---

## 11. Proof by design that nothing joins the first load

**How the check works.** `scripts/check-first-load-budget.mjs`, with `scripts/lib/firstLoadBudget.mjs`:
- It reads the production build's file list and follows **static imports only** from the sign-in page, the student's Home, and the teacher's Home (`TEACHER_HOME_KEYS`: the teacher kit, `TeacherWorkspace.jsx`, the sidebar, `TeacherHome.jsx`, the class bar).
- A dynamic `import()` is not followed: it is a later download.
- Each path may grow at most 8 KB over `scripts/first-load-baseline.json`.

Your condition is stricter than the budget: **nothing**, not "within 8 KB".

**Where the pass's code starts, so that it starts from a file that is already fetched later:**

| Side | Started from | Why that adds nothing |
| --- | --- | --- |
| Teacher (the strip, the line, the timer clock, the class settings) | Inside `src/app/teacher/DistrictConnectorBridges.jsx` | That file is already its own chunk (`src/app/lazyScreens.js`). `TeacherWorkspace` already mounts it on every teacher screen, in the classic and the new view, "a moment after the workspace first draws". One line inside it fetches the strip's own chunk, so the bytes go into a chunk that is already outside the first load. |
| Student (the button on Home, the pass card, the timer screen) | Inside `src/components/student/WorkAtAGlance.jsx` | It is already fetched later by `StudentDashboardView.jsx` (`lazy(() => import('./WorkAtAGlance.jsx'))`), on the student's Home. Step 3 first confirms, with `--report`, that it is drawn for every student on Home. If it is not, step 3 stops and asks you before taking another route. |
| Both: "is it on?" | `laterScreenOn('teacher.restroomPass')` and `laterScreenOn('student.restroomPass')`, from `src/platform/district/districtLaterScreens.js` | That module is for switches only later screens ask about. It imports nothing and is imported only by later files (its test, `districtLaterScreens.test.mjs`, holds both). `CURRENT_DISTRICT_SWITCHES` (the teacher's first-load copy) gains nothing. |

- **Off means not fetched.** With the switch off, the one line in each starter returns before `import()` is reached, so the pass's chunks are never requested.
- **With the switch on,** they arrive after Home has drawn: the strip about a second later, and the student's card only when the student opens it.
- **The pure rules** (`functions/shared/restroomPass.mjs`, `hallPassRecord.mjs`) are imported only by those later chunks and by the server.

**How it is proved at each step, not estimated:**
1. `npm run build`, then `node scripts/check-first-load-budget.mjs --report`, before and after.
2. The lists of first-load files must match, and so must their raw sizes, once the content hashes in file names are blanked. That is how the rules lane compared builds; a changed later chunk changes its hashed name inside a first-load file without changing its length.
3. A new test walks `staticClosure` from each first-load key and fails if any file whose name contains `restroomPass`, `RestroomPass` or `hallPass` is reached.

---

## 12. Build plan (after your yes; each step behind the off switch)

Each step is one slice, cut on `main` as every lane's slice is. Each runs the full gate before it is offered:
- all four shards of `npm run test:platform`;
- `npm run test:rules` where rules change;
- `npm run lint`;
- both builds;
- the first-load check of section 11;
- `npm run ledger:switches`;
- `node scripts/functions-manifest.mjs --compare`.

Every new test is broken once on purpose to see it fail. No step turns the switch on: that is your separate yes, for one district.

| Step | What | Tests, at least | Waits for |
| --- | --- | --- | --- |
| 0 | Your answers to section 13; the campus administrator's to #775 §16. | none | you |
| 1 | The switch (`DISTRICT_FEATURES.restroomPass`, off) and its ledger row; `settings.restroomPass` with its problems check; `FEATURE_OFFERS`; the pure rules in `functions/shared/restroomPass.mjs` (#775's timer, words and tiers, plus `restroomPassAvailable`, `restroomPassOnForClass`, the retention cut-off); the neutral record `hallPassRecord.mjs`. No collection, function or screen. | the 16 switch combinations; stamping off means unavailable; core and paid; a stored record without the feature stays valid; #775 §10.5 and §19.9 timer and tier tests in two time zones; every student sentence ends with the in-person line; the neutral record carries none of the screen fields | step 0 |
| 2 | The records and the server: functions 1 to 10; the six inventory entries (the outbox listed as not yet created); data map notes; the deletion list and seeds; the rules and indexes as files (live only at your deploy). | `tests/rules/restroomPassRules.test.mjs`; every function refused with the switch off **and** with stamping off; every writer refuses an unstamped record; Emergency accepted in every state; the window by the server's clock; two requests at one instant keep one order; the nightly job's retention either side of the summer date in two time zones; student deletion removes every pass record (emulator); export and purge include them | step 1 |
| 3 | The student's side: the entry, the pass card (#775 S1 to S27) and the timer screen, fetched later. | each state's model; a browser journey at 390 × 844 and 1366 × 768; the accessibility ratchet (keyboard, names, the timer not announced each second); section 11's proof | step 2 |
| 4 | The teacher's side: the strip (every teacher screen, both views), the line, the chime, Give a pass, the class settings, the mark; history and "Shared with you". | the strip's states; no name in the strip with **Names** off, nor in the tab title; a journey with a teacher and a student; a previous teacher refused; section 11's proof | step 3 |
| 5 | The `hallPass` slot with `none` only, its contract v1, and the pass handing records to it (with `none`: nothing written). | slot and contract tests updated with reasons; with `none` no outbox write and no outside address; the outbound-services test unchanged | step 2 |
| 6 | The administrator views: functions 11 to 13, the school page, sharing, the district counts. | the small-number oracle (7.4); no mark in the school view; a share ends on its date and on End share; a teacher of another school cannot be shared to; every view logged | the `districtAdmin` role (roles design steps 0 to 2), the `schoolAdmin` role (N2), classes carrying a school (N3) |
| 7 | The settings screens (2.7, 2.8) and function 14. | bounds enforced on the server; school switch refused while the district is off | the district project's administrator screen (D7) |
| Later | Function 15 with the first real connector; the pause and function 16 (#775 steps 6 and 7). | as #775 §17 | a real district's request; your decisions 5 and 6 and the campus administrator |

**The pilot:** after steps 1 to 4, with stamping on (your yes), the switch on for one district (your yes), `schoolsOn: all` and one class enabled by its teacher. This is #775 decision 12.

---

## 13. Open questions for the owner

### 13.1 From #775, NOT answered by your decisions. Recommended defaults kept in this design.

1. **Emergencies.** Recommended: an Emergency button that lets the student go at once after one confirm. No approval, no cap, the teacher alerted at once, logged, never counted. (#775 §15.1)
2. **The line: numbers only, or first names?** Recommended: numbers only. (#775 §15.2)
3. **A nudge to waiting students.** Recommended: only "Your teacher may not have seen your request. You can raise your hand." It goes to the first in line, after 3 minutes with no answer, and only when nobody out is the reason. Never a message about the student who is out. (#775 §15.3)
4. **The weekly limit.** Recommended: none set by the district; a teacher may set one per class; none in the pilot's first two weeks; your tiers (#775 §19) if you keep them. Emergencies, teacher-given passes and marked students never count. (#775 §15.4)
5. **Pausing a student's passes.** Recommended: not in the first version. After a campus administrator clears it: ask only after the student is back, 1 to 3 weeks, undo at any time. (#775 §15.5)
6. **Pattern evidence.** Recommended: not in the first version. After clearance: counts only, on screen, never exported, no labels, none for a marked student. (#775 §15.6)

### 13.2 Also carried over from #775, not answered, defaults kept

- 9: a marked student goes at once.
- 10: the alert; with your decision 5, the strip is now the alert.
- 11: no automatic approval.
- 12: the pilot in one class.
- 13 to 19: the tier choices.
- 20 to 22: names in the pop-up with a hide switch; the line closed in the last 20 minutes; the student's "I'm back" time counts.

#775 §16 (the campus administrator's 11 questions) stands unchanged.

### 13.3 New, from this design

- **N1. Stamping first.** The pass cannot be on anywhere until `stampNewWrites` is on (4.1). That is your separate yes, with its own conditions, and it comes before the January pilot. Recommended: accept, and plan stamping's yes ahead of the pilot.
- **N2. A school administrator role.** None exists, and the roles design says "no campus admin in version 1". Your visibility decision needs one.
  - Recommended: a `schoolAdmin` entry with a list of schools on the staff record, appointed by a district administrator, read on the server only.
  - The school pages wait for it.
- **N3. Classes do not yet carry a school.** Until they do, the per-school switch is only "all schools" or "none". Recommended: accept for the pilot; build the class's `school` field in the schools design's own slice, not in this lane.
- **N4. Platform staff and pass records.** Recommended: no browser read by the root administrator. Support goes through the planned, logged `enterDistrict`.
- **N5. The summer delete date.** Recommended: July 1, which the district can change. A contract may set a number of days instead.
- **N6. Names for district administrators.** Recommended: the setting exists and is off, and turning it on needs your yes and the district's written request. The other choice: do not offer it at all.
- **N7. The school administrator sees names.** As your decision says, with each view logged and the mark never shown. Confirm that logging each view is wanted.
- **N8. How long a share can last.** Recommended: you choose the date, 2 weeks by default, never past the end of the school year.
- **N9. Securly (#775 decision 23).** #775 proposed that a district using Securly turns MathMaster's own pass off ("one pass system per district"). Your decision 4 makes a second system an outbound connector for now. Recommended: the `hallPass` slot carries one-way records out only; "replace MathMaster's pass" is decided with a real district that asks.
- **N10. Pass history for the student.** Your decision says "a student sees their own". Recommended: this school year's list (date, period, minutes, emergency or not), with no counts against anyone and no comparison. #775 Q7 had left it out.

---

## 14. What this lane changed

- This document.
- The mock-up pages and their pictures in `docs/plans/assets/restroom-pass/`: 11 static HTML pages, one stylesheet and 33 PNG pictures, loaded by nothing in the app.
- The lane's status file, `docs/handoffs/lanes/restroom-pass.md`.

No app code, functions, rules, indexes, tests or build configuration. #775 and its branch were not changed or commented on.
