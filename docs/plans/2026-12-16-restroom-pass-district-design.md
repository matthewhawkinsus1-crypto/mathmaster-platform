# Restroom pass for districts: design for the owner's review

**Design only. No code, no rules, no indexes, no deploy.** This is the restroom pass lane's first and only deliverable for now: "a design document with screen pictures and the list of records, for my review. No code until I approve it."

- Written 2026-12-16 on `claude/lane-restroom-pass`, cut from the spine `claude/district-platform-phase2` at `311c8132`.
- It builds on the earlier design in pull request #775 (`docs/plans/2026-12-10-restroom-pass-design.md` on `claude/restroom-pass-design-20261210`, head `530638e6`). That document is called **"#775"** below, and its sections are cited as "#775 §N". This lane did not change #775 in any way.
- Every name in this document and in its pictures is made up. No real student data was used.
- **Revised 2026-12-17 after the audit lane's read** (`docs/plans/2026-12-16-restroom-pass-design-adversarial-read.md` on `claude/lane-rostering-designs` at `7f896d61c`). Each finding was checked against the code on the spine before it was acted on. Still design only.

## What you are approving (one page)

The audit's third read: **approve with changes**. The four changes are made in this version. Nothing is built until you say yes.

**Eight new kinds of record.** All are a district's, all are stamped with their district at their first write, and no browser writes any of them.
1. `restroomPassClassPolicies`: one class's pass settings.
2. `restroomPassBoards`: the live line for one class, numbers and random tokens only.
3. `restroomPassRequests`: one request and the pass it became. This is the pass record.
4. `restroomPassTickets`: what the student's own device reads while waiting or out.
5. `restroomPassStudentStatus`: one student's weekly count in one class. Teacher only.
6. `restroomPassMarks`: the "no limits apply" mark. Teacher only, never deleted by the calendar.
7. `restroomPassShares`: an administrator sharing one class's history with one teacher until a date.
8. `hallPassOutbox`: neutral records waiting to go to a connected hall pass system. Built only with the first real connector.

**Fifteen new server functions** (section 9):
- **Thirteen for the first build:**
  - for students: `restroomPassState`, `requestRestroomPass`, `leaveRestroomPassLine`, `markRestroomPassBack`, `listMyRestroomPasses`;
  - for teachers: `decideRestroomPass`, `saveRestroomPassClassPolicy`, `setRestroomPassStudentStatus`, `listClassRestroomPasses`;
  - the nightly job: `tidyRestroomPasses`;
  - for school administrators: `listSchoolRestroomPasses`, `shareRestroomPassClass`;
  - for district administrators: `getRestroomPassDistrictCounts`.
- **Two later, each on its own condition:** `sendHallPassRecords` (the first real connector), `loadStudentRestroomEvidence` (your decision 6).

**Three existing functions that change:**
- `permanentlyDeleteStudent`: through its list of collections only.
- `combineStudentAccounts`: copies the mark to the kept account, and refuses while a pass is open.
- `setTeacherAccess`: appoints school administrators. The roles lane makes that change.

**One new operator script, not a server function:** `scripts/set-district-restroom-pass.mjs`, for staff to turn the pass on or off for a district, choose its schools and set its retention. It has a dry run, a fingerprint typed back and a receipt. It opens the database through `districtDataCli` and writes through the district record writer.

**Five switch levels.** All must be on, and all are off as shipped (6.1):
1. the district's switch;
2. a known district (stamping on, and no district assumed);
3. the school list;
4. the class, turned on by its teacher;
5. the build constant that lets a device ask at all.

**Rules:** eight new blocks, in both rules files, described in section 10. Once on `main`, they ride the next release of anything. They grant nothing while no pass exists.

**Your questions:** section 13. #775's questions 1 to 6 are still open with their defaults; N1 to N15 are new.

## Changed after the audit's read

One line per finding. "Fixed" means the design now says something different. Each was checked in the code first.

| # | Finding | What the design does now | Where |
| --- | --- | --- | --- |
| F1 | A pass could carry a **guessed** district. **Fixed.** Checked: `callerDistrictId` and `accountDistrictId` (`districtTenancy.mjs` lines 259 to 292) both return the current district for a sign-in or record with none, unless `claimRequired` is on. | The pass is available only where the district is **known, not assumed**. Every writer also refuses unless three districts agree: the stamp's, the class record's and the student's roster row's. | 4.1 |
| F2 | The mark could be read off the pass record. **Fixed.** | The student's device now reads only a new **ticket** record that holds nothing that differs for a marked student. The teacher's record holds no count or tier fields. Section 9 names the exact fields each list function returns, and a test holds that a marked and an unmarked student's answers are identical. | 4.2, 7.1, 9 |
| F3 | Retention deleted the mark. **Fixed.** | The mark is its own record, `restroomPassMarks`. It is never deleted by days or by the summer date: only by its teacher, when the student leaves the class, with the student, or with the district. At the new school year the teacher is asked to confirm it, and it stays meanwhile. | 4.2, 8.2 |
| F4 | The nightly job covered one district, and none with the pass off. **Fixed.** Checked: `withEachDistrict(name, undefined, …)` runs `currentDistrictOnly` (`functions/lib/districtRequest.js` line 684). | The job is handed every district that has a record, whether the pass is on or off. Every query in it names `district`. Deleting by retention runs even where the pass is off. | 8.2 |
| F5 | District counts could single out a class, or be found by subtraction. **Fixed, all seven parts.** | A figure needs 10 students, 3 classes and 2 teachers. Only fixed periods are offered, which became four-week blocks after the second read (S6). The median is rounded to the minute and needs 10 passes. Totals add only shown cells. The floor counts the students the figure is about. | 7.4, picture 2.6 |
| F6 | After a hand-over, the new teacher saw the old teacher's history. **Fixed.** Checked: no hand-over date exists on a class. | Each pass records the teacher it was taken under. A teacher's history is the passes taken under them, so a new teacher starts from their first day. Whether a new teacher should see earlier passes is your question N11. | 4.2, 7.1 |
| F7 | The browser's switch was a checked-in constant, and a second importer of `districtLaterScreens.js` would add a first-load file. **Fixed.** Checked: the module's header says exactly that. | The screens ask the server whether the pass is on, after Home has drawn. `districtLaterScreens.js` is not used. A build-wide "may ask" constant, off, keeps every device from asking until the first district is turned on. That one turn-on is a Hosting release; after it, districts and schools are record changes. | 6.4, 11 |
| F8 | The named list was incomplete. **Fixed.** | No new server function was needed. "Names for district administrators" is dropped (recommended), so nothing serves names. Staff changes need a **new operator script**, because `write-district-record.mjs` refuses to change a record that exists. `setTeacherAccess` changes to appoint school administrators. The readiness report gains lines. All four are now listed. | 9, 6.5 |
| F9 | Turning the pass off stranded a student who was out. **Fixed.** | Functions that only close an open pass keep working when the pass or stamping is off: leaving the line, I'm back, Back, Clear, Not back yet, and the nightly close and delete. They change existing records and never create one. | 4.1, 9 |
| F10 | Queries by student id alone could cross districts; account merging was not covered. **Fixed** for the pass. Recorded for the shared deletion. | Every query by student in the pass's own functions also names `district`, and the indexes carry it. The shared deletion's query by `studentId` alone is existing code with the same gap for every collection: recorded for the identity work. Combining accounts leaves pass records with the retired account, listed in `COLLECTIONS_THAT_STAY`, and they are deleted with it. | 8.3, 10 |
| F11 | The neutral record sent `emergency` and the teacher's email outside. **Fixed.** | `emergency` is sent only to a connector that declares it needs it, off by default. The privacy documents say a teacher's email is sent. | 5.1, 8.5 |
| F12 | The board could show that someone skipped the line. **Fixed.** | The board never shows more out than the maximum. A marked student's pass appears on the board as a teacher-given one does: the out-count rises with nobody leaving the line. | 4.2 |
| F13 | `schoolYear` was both stored and "read when deleting". **Fixed.** | `schoolYear` is dropped. The job decides from each record's own start time and that night's setting. | 8.1 |
| Claims table | `classRewardClassStudent` reads the student's single `classId`. **Accepted.** | One line added: a student in a second class (the memberships design) reads only the first, until memberships are built. | 10 |

**The audit's second read** (the section "Second read" of the same document, at `4ab044c79`) found F1 to F13 closed, and seven smaller things opened by the fixes. Each was checked against the code again.

| # | Finding | What the design does now | Where |
| --- | --- | --- | --- |
| S1 | A button could be offered and then refused (an unstamped roster row). **Fixed.** | `restroomPassState` makes the same three-district check for the caller. When it fails, the student reads "The pass button is not working right now. Ask your teacher in person." (#775 S20), never a button that will refuse. Readiness counts the classes and roster rows that would be refused. | 4.1, 9 |
| S2 | `restroomPassState` returned "count this week", which is 0 for a marked student. **Fixed.** | It returns no count. When a class has a weekly limit, it says what is left of it. A marked student's answer is exactly what an unmarked student gets in a class with no limit. Function 1 joins the marked-and-unmarked test. | 9 |
| S3 | The nightly job deleted a mark when the roster row's class differed. **Fixed.** Checked: `classIdsOfStudent` (`functions/shared/rosterMembership.mjs` line 22). | The job uses `classIdsOfStudent` and never deletes on a mismatch. It flags the mark "student no longer in this class" for its teacher and deletes it only after 14 days with the student still out of the class, or when the class itself is deleted. If the student comes back, the flag clears. | 8.2 |
| S4 | Combining two accounts dropped the mark. **Fixed.** | The merge copies the mark to the kept account, as it copies work. The dry run says so. It refuses while the retired account has an open pass ("wait until the pass is closed"). This changes `combineStudentAccounts` itself, not just a list. | 8.3, 9 |
| S5 | The job's list was wider than the districts the server will run for. **Fixed.** Checked: `withEachDistrict` gives no pass to an unknown district and fails the job (`districtRequest.js`, the `unknown` check). | The list is the districts the server knows: the program's own list, plus active records once `knownDistrictsFromRecords` is on. A pass can only be written in a district the server knows (`callerDistrictId` refuses any other). A district that stops being known while it holds pass records is a readiness line, and its contract-end purge still takes them. | 8.2 |
| S6 | "Once hidden, hidden for the year" had nowhere to live, and would hide nearly every school. **Fixed with a simpler rule.** | The district view now shows **fixed blocks of four school weeks**, the same blocks for everyone. A block is shown only once it is over, and only if it passes the floors. The year is the sum of the blocks shown. No two figures overlap, so nothing can be found by subtracting one from another. No ninth record is needed, and a holiday week only makes its block smaller. | 7.4, picture 2.6, N15 |
| S7 | Closing a pass with stamping off, where a connector is on, would create an unstamped outbox entry. **Fixed.** | With stamping off, the close goes through and no outbox entry is written. The request is marked `sendPending` (an update). The nightly job writes the entry once stamping is back on, stamped at its own first write. Until then the outside system still shows the pass open; readiness counts those. | 5.3 |
| Note 1 | The ticket's rule should compare districts now. **Fixed.** | The ticket block also requires `resource.data.district` to equal the caller's own `district` label. So N1's narrower choice now needs the label on the sign-in (`issueDistrictClaim` on), not only on the account record. | 10, N1 |
| Note 2 | After the first turn-on, every Home asks the server. **Fixed.** | N14 now says what it costs: one function call per Home load, platform-wide, cut to about one per person per hour by keeping the answer for an hour. | 11, N14 |
| Note 3 | A hand-over while a student is out. **Fixed.** | An open pass is read and cleared by the class's current teacher, whatever its `teacherEmail`. | 10 |
| T1 | The rules go in two files, and ride the next release (third read, change 1). **Fixed.** | Section 10 says both files in one pull request, with the manifest and both isolation tables regenerated, and tells you the next release of anything carries them. | 10 |
| T2 | Line up with option A (third read, change 2). **Fixed.** | Functions 11 to 13 use the roles lane's gates and named lists. `schoolAdmin` and `schoolAdminOf` are the roles lane's. Step 6 names the slices it waits for. Field names follow that plan (`school`). | 7.2a, 9, 12 |
| T3 | Row 10 still said "every district with a record" (third read, change 3). **Fixed.** | It says "every district the server knows", as 8.2 does. | 9 |
| T4 | How the operator script opens and writes (third read, change 4). **Fixed.** | It opens the database through `scripts/lib/districtDataCli.mjs` and writes through `scripts/lib/districtRecordWriter.mjs`. | 6.4, 9 |
| Lane | Found while redrawing: the counts picture showed an emergency figure of 5 for one school, which cannot come from 10 different students. **Fixed.** | That cell now reads "not shown", and the emergency total says it covers 2 schools. | picture 2.6 |

---

## 1. In short (plain language)

A student asks for a restroom pass on MathMaster, the teacher approves it, and the student's screen shows a large timer until they are back. The teacher always sees, in a thin strip across the top of every screen, who is out right now and who is waiting. The design from #775 stays: the timer rules, the numbers-only line, the Emergency button that always works, the private "no limits apply" mark, and no free-text box anywhere.

**What is new in this version, from your decisions:**

1. **It is a core feature with a switch for each district and each school.** Both switches are off as shipped. One setting can later turn it into a paid add-on without new code (section 6).
2. **Who sees what (section 7):**
   - A teacher sees their own class's passes.
   - A school administrator sees their school's passes, with names.
   - A district administrator sees counts and patterns with no names, in fixed four-week blocks. A figure about fewer than 10 students, 3 classes or 2 teachers is hidden.
   - A student sees their own passes.
   - Families see nothing.
   - A teacher sees another teacher's class only when an administrator shares that one class with them. A share ends on its date.
3. **Records are kept for the school year, then deleted in the summer.** This is a per-district setting; a district's contract can shorten it or set another length (section 8). A pass is also deleted with its student, and exported or deleted with its district.
4. **Each pass has a neutral record:** who, from, to, start, end, approver, status. Nothing from the screens is in it (section 5). The neutral record goes out one way through the existing connector layer, the one built for rostering, as a new kind of connector called "hall pass". Its default is "none", so nothing is sent anywhere. A second hall pass system later is a new connector, not a change to the pass feature.
5. **The layout is settled before the redesign.** It has two pieces: the teacher's always-visible "who is out right now" strip, and the student's one large timer screen. Section 2 shows them at Chromebook, laptop and phone sizes. The phone has its own layout: the strip moves down above the bottom navigation, where a thumb reaches it.

**Your conditions, and where each is met:**

| Your condition | How the design meets it | Where |
| --- | --- | --- |
| "Every pass record carries its district from its first write, through the existing district writer. Nothing is retrofitted later." | Every pass record is written through `districtStampFor(request.auth)` (`functions/lib/districtStamp.js`), the same writer every backend record uses. **That writer adds nothing while the platform's stamping switch (`DISTRICT_TENANCY.stampNewWrites`) is off, and it is off today.** It also **assumes** the current district for a sign-in that carries none. So the pass cannot be turned on in any district until stamping is on **and** the district is known rather than assumed. Every pass writer also refuses unless the stamp, the class and the student's roster row name the same district. No pass record without a district, or with a guessed one, can ever exist, so none ever needs fixing later. | 4.1 |
| "It sits behind a switch that is off. Nothing changes for the current district." | `restroomPass` joins the district feature switches, off for every district, the current one included. The per-school list is empty as shipped. Every new function refuses while the switch is off. Every change the build makes is boxed in the switch ledger as "behind a switch that is off". | 6 |
| "Nothing is added to the first load; its screens load only when opened." | The pass's screens are separate files, fetched only after Home has drawn and only when the server says the pass is on. They are started from files that are already fetched later (the teacher's district bridges, the student's "work at a glance" row), with no shared module between the two. The first-load check's file-by-file report must show the same first-load files and sizes before and after. | 11 |
| "Any new server function is shown to me as a named list before it is built." | Section 9 is that list: 13 functions for the first build and 2 later, each with one line. It also lists one new operator script and the existing functions that change. None is built before your yes. | 9 |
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
  - Stamping must be on, and districts must be known rather than assumed, before the pass is on anywhere, the current district included. So the January pilot needs your separate yeses for those first (N1).
  - No "school administrator" role exists in the platform. The roles design of 2026-12-10 says "no campus admin in version 1". Your visibility decision needs one, so that design is reopened for this.
  - Classes do not yet say which school they belong to. Until they do, the per-school switch can only be "all schools" or "none".
  - Should platform staff (the root administrator) be able to read pass records in the browser? Recommended: no.
  - The day records are deleted each summer: recommended July 1.
  - Names for district administrators: recommended never (the setting is dropped).
  - Whether #775's Securly rule ("one pass system per district") still stands.
  - After the audit: what a new teacher sees after a hand-over (N11), the mark at a new school year (N12), the emergency flag sent outside (N13), and one Hosting release to turn on the first district (N14).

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

Counts only, by school and by period, with no student, class or teacher named. Figures come in fixed blocks of four school weeks, the same blocks for everyone, never a free range of dates. Every count is rounded to 5, and the usual time out to the minute.

A block is shown only once it is over, and only when it is about at least 10 students, 3 classes and 2 teachers. Otherwise it reads "not shown". The year so far is the sum of the blocks shown. Totals add only the figures that are shown, and say how many schools are left out (section 7.4). A small school, such as the made-up Bayside Alternative, is therefore hidden, and so are lunch periods.

*Revised after the audit (F5, and S6 in its second read).*

| Chromebook | Laptop | Phone |
| --- | --- | --- |
| ![District administrator, Chromebook](assets/restroom-pass/district-admin-chromebook.png) | ![District administrator, laptop](assets/restroom-pass/district-admin-laptop.png) | ![District administrator, phone](assets/restroom-pass/district-admin-phone.png) |

### 2.7 Settings: district

As shipped, everything is off. The page shows:

- the district switch;
- a switch for each school, which cannot be changed while the district is off;
- how long records are kept;
- which hall pass system to send passes to (none);
- a line saying district administrators never see names (the setting was dropped after the audit, F5 and F8).

Until the district project has its administrator screen, MathMaster staff change these at the district's written request, with a new operator script (section 6.4).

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
| §9.1 "every record carries its district through `stamp(place, record)`" | **Made firm** | The pass is unavailable while stamping is off or a district can be assumed. A writer refuses an unstamped record, and refuses unless the stamp, the class and the roster row name the same district (section 4.1). #775 assumed stamping would be on. |
| §9.2 records | **Changed** | Section 4:<br>- `restroomPassRequests` gains `school` and `teacherEmail` (the teacher it was taken under).<br>- `deleteAfter` is replaced by the district's retention setting, read by the nightly job (8.2).<br>- The count and tier fields move off the request onto the teacher-only status record.<br>- `restroomPassStudentStatus` gains a `studentId` field so the existing deletion finds it (8.3), and loses the mark.<br>- Teachers' reads follow the teacher a pass was taken under, not the `authorizedTeacherEmails` history (7.1).<br>- New: `restroomPassTickets` (what the student's device reads, F2), `restroomPassMarks` (the mark, with its own life, F3), `restroomPassShares` (7.3) and `hallPassOutbox` (5.3). |
| §9.3 callables | **Changed** | Nine became thirteen for the first build: a student's own history, a teacher's class history, the school view, sharing and district counts. Two more come later. Section 9. |
| §9.4 rules | **Changed** | Eight blocks instead of four. The student reads a ticket, not the request. No browser read by the root administrator. Section 10. |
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

- **It stamps by path.** It takes the place being written to and decides from the path whether to stamp. Every new collection below is top-level and not in `COLLECTIONS_NOT_STAMPED`, so every one is stamped.
- **It does not move records.** With `{ stored }` it refuses to move a record from one district to another.
- **Off, it adds nothing.** While `DISTRICT_TENANCY.stampNewWrites` is off (as shipped), it returns the record unchanged, so a pass written today would have no district.
- **Its district can be a guess (the audit's F1, checked).** The district is `requestDistrict(auth)`. With `requestDistrictFromAccount` off, that is `callerDistrictId(auth)`. With it on, it is the account record's `accountDistrictId(record)`. Both return **the current district** for a sign-in or record that names none, unless `claimRequired` is on (`districtTenancy.mjs` lines 259 to 292). Today no sign-in carries a district (`issueDistrictClaim` is off). So with stamping on and nothing else, every pass would be stamped as the current district's, whoever wrote it: present, but possibly wrong.

So the design adds three guards. Together they make "carries its district from its first write" mean the **right** district, always.

1. **The pass is not available while stamping is off, or while a district can be assumed.**
   - One pure function, `restroomPassAvailable({ features, tenancy })`, answers true only when all of these hold:
     - the district's `restroomPass` switch is on;
     - `stampNewWrites` is on;
     - `claimRequired` is on, so neither `callerDistrictId` nor `accountDistrictId` can fall back to the current district.
   - Every function that **starts** something asks it, and with any of the three off the pass reads as off.
   - The district record's readiness report says which of the three is missing.
   - Where `claimRequired` cannot be on yet, there is a narrower choice for you (N1): a pass-only check that refuses a caller unless their sign-in carries a district, or the request wrapper read one that their own account record actually stores. That is the same rule as `claimRequired`, applied to the pass's functions alone.
2. **Three districts must agree before any write.** In the same transaction, the writer reads three records:
   - the class record (`classes/{classId}`);
   - the student's roster row (`grades/{studentId}`);
   - for a teacher's call, the staff record (`teacherDirectory/{email}`).

   It refuses (`failed-precondition`, nothing written) unless the stamp's district, the class's `district` and the roster row's `district` are the same, and none is missing. So a pass can never join a student of one district to a class of another, and a class or roster row that has not been stamped yet blocks the pass instead of being guessed.
3. **No unstamped pass record can be written.** The pass's store wraps the writer: `const stampPass = passStamper(await districtStampFor(request.auth))`. `passStamper` stamps, then refuses any record that comes back without `district`.

**Tests:**
- every pass writer is run with stamping off, and with `claimRequired` off, and each refuses and writes nothing;
- a caller with no district on their sign-in is refused;
- a class stamped for district A with a student stamped for district B is refused;
- a class or roster row with no district is refused.

**The screen never offers a button that will refuse (the audit's S1).** `restroomPassState` makes the same three-district check for the caller before it offers Ask to go or Emergency. When it fails, the student reads "The pass button is not working right now. Ask your teacher in person." (#775 S20), and the teacher's strip says the class cannot use the pass and why. The district's readiness report counts the classes and roster rows that would be refused, so staff can fix them before a student meets one.

**What keeps working when the pass is off (the audit's F9).**
- Functions that only **close** something that is already open keep working when the switch, stamping or `claimRequired` is turned off again. Otherwise a student who is out would be stranded and the board would read "1 out" for ever. These are:
  - leaving the line;
  - "I'm back";
  - the teacher's Back, Clear and Not back yet;
  - the nightly close and delete.
- They **update** records that already exist and carry their district. They never create one, so no record is written without a district.
- Everything that **starts** something refuses: asking, Emergency, Approve and Give a pass. With the switch off, Emergency is not on the screen at all, and the student asks in person as today.

`stampNewWrites` and `claimRequired` are not touched by this lane. Each is your separate yes, with its own conditions (`districtTenancy.mjs` lines 9 to 25 for stamping; the claims design for `claimRequired`).

### 4.2 The collections

There are eight collections, all a district's, all stamped, and none written by a browser.

- Four are #775's, changed as described in section 3.
- `restroomPassTickets` and `restroomPassMarks` are new, after the audit (F2, F3).
- `restroomPassShares` is new, for your decision 2.
- `hallPassOutbox` is new, for decision 4. It is written only when the district connects a hall pass system.

Settings are not a collection of their own: they live in the district's record (6.2).

#### `restroomPassClassPolicies/{classId}`: one class's pass settings

| Field | What | Written by |
| --- | --- | --- |
| `classId`, `school` | Which class, and its school once classes carry one (6.3). | `saveRestroomPassClassPolicy` |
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
| `outCount` | How many are out, **never more than `maxOutAtOnce`** (the audit's F12). |
| `maxOutAtOnce` | Copied from the class's settings. |
| `updatedAt` | |
| `district` | Stamped at its first write. |

**Written by:** `requestRestroomPass`, `leaveRestroomPassLine`, `decideRestroomPass`, `markRestroomPassBack`, and the nightly `tidyRestroomPasses`.

**Reads it:** the class's current teacher and students.

**No name, no student id, no time out, no tier.** It is overwritten every period and keeps no history.

**A marked student's pass on the board** looks exactly like a teacher-given pass or an emergency: the out-count rises and nobody leaves the line. A classmate cannot tell the three apart.

#### `restroomPassRequests/{requestId}`: one request and the pass it became. This is the pass record. Teacher and server only.

| Field | What |
| --- | --- |
| `classId`, `school`, `studentId` | Where and who. `school` is empty until classes carry a school. |
| `teacherEmail` | The class's teacher when the pass was asked for. A teacher's history is the passes taken under them (7.1; the audit's F6). |
| `dateKey`, `period`, `weekKey` | When. |
| `kind` | `regular`, `emergency` or `teacherGiven`. A marked student's pass is `regular`. |
| `status` | `waiting`, `out`, `backClaimed`, `back`, `left`, `closedAtWindowEnd`, `closedAtBell`, `notMarkedBack` (#775 §9.2, §20.8). |
| `open` | True while `waiting`, `out` or `backClaimed`. |
| `lineToken` | The token on the board. |
| `requestedAt`, `approvedAt`, `backClaimedAt`, `clearedAt` | Server times. |
| `approvedBy`, `clearedBy` | A teacher's email. For an emergency, `none`. For a marked student who goes at once, the class's teacher, as their standing approval. |
| `outSeconds` | Set when cleared. Absent for `notMarkedBack`. |
| `updatedAt` | When the record last changed. |
| `district` | Stamped at its first write. |

**Moved off this record (the audit's F2):** `countsTowardLimit`, `tier` and `notNowCount` are no longer here. For a `regular` pass, "did not count" meant "marked". They now live on the teacher-only status record (below), keyed by request.

**Written by:**
- `requestRestroomPass` creates it;
- `leaveRestroomPassLine`, `markRestroomPassBack` and `decideRestroomPass` change it;
- `setRestroomPassStudentStatus` removes a record made by mistake;
- the nightly job closes it and deletes it by retention.

**Reads it:**
- through the rules, the teacher the pass was taken under, live, for their own class's open passes;
- through a function, never whole, only the named fields of section 9: the student (`listMyRestroomPasses`), a teacher the class is shared with (`listClassRestroomPasses`), the school's administrators (`listSchoolRestroomPasses`), and district administrators as counts only (`getRestroomPassDistrictCounts`).

**The student's device never reads this record.** It reads its ticket (next).

#### `restroomPassTickets/{requestId}`: NEW, what the student's own device reads live

The student needs a live record ("Go now" the moment the teacher approves). A rule grants a whole document, never some of its fields. So the student gets a document holding only what their screen needs, and **nothing that differs for a marked student**:

| Field | What |
| --- | --- |
| `classId`, `studentId` | Whose. |
| `status` | The same words as the request. |
| `lineToken` | To find their place on the board. |
| `goAt` | When the pass started, for the timer. |
| `district` | Stamped at its first write. |

- **Written by:** the same transaction as every change to its request.
- **Deleted:** when the request closes. A closed pass has no ticket.
- **Reads it:** the student whose `studentId` it is, and nobody else in a browser.

#### `restroomPassStudentStatus/{classId}__{studentId}`: one student's counts in one class. Teacher only.

| Field | What |
| --- | --- |
| `classId`, `studentId` | `studentId` is stored as a field, so the existing student deletion finds the record by a query (8.3). |
| `weekKey`, `usedThisWeek` / `passes`, `usedTiersThisWeek`, `noUpgradeThisWeek` | The weekly count, or the tiers (#775 §19.8). |
| `thisWeek` | For each of this week's requests: `{ counted, tier, notNow }`, the fields moved off the request (F2). Cleared as the week settles. |
| `pausedUntil`, `pauses` | Later, only after section 13.1 decision 5. |
| `updatedAt` | |
| `district` | Stamped at its first write. |

**Moved off this record (the audit's F3):** the "no limits apply" mark (next).

**Written by:** the request and decide functions.

**Reads it:** the current teacher of the class only. Never the student, never a shared teacher, never an administrator.

#### `restroomPassMarks/{classId}__{studentId}`: NEW, the "no limits apply" mark, with its own life

| Field | What |
| --- | --- |
| `classId`, `studentId` | Whose. `studentId` is a field, for the deletion. |
| `setAt`, `setBy` | When and which teacher. **No reason, ever** (#775 R2). |
| `confirmedForYear` | The school year the teacher last confirmed it for (8.2). |
| `district` | Stamped at its first write. |

**Written by:** `setRestroomPassStudentStatus`.

**Deleted only when:**
- its teacher removes it;
- the student is no longer in the class (the nightly job checks the roster row);
- the student is deleted;
- the district's data is deleted.

**Never** deleted by the summer date or by days (8.2).

**Reads it:** the current teacher of the class only.

**Nothing any other audience receives is different for a marked student.** A test builds two students with the same passes, one marked and one not, and checks that the student's, the shared teacher's, the school administrator's and the district's answers are identical.

#### `restroomPassShares/{shareId}`: NEW, an administrator shares one class with one teacher

| Field | What |
| --- | --- |
| `classId`, `school` | The one class shared. |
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
| `createdAt` | |
| `district` | Stamped at its first write. |

**Written by:** the pass's own writers, in the same transaction as the change, **only when the district's hall pass connector is not "none"**. The drain `sendHallPassRecords` delivers each entry and then deletes it.

**Reads it:** no browser.

**Built only with the first real connector** (12, later step). Until then the collection does not exist.

### 4.3 What also changes, though it is not a new collection

| Where | What | Who writes it |
| --- | --- | --- |
| The district's record, platform part | `features.restroomPass` (off), and `entitlements.restroomPass` (6.4) | MathMaster staff, with the new operator script (9) |
| The district's record, settings part (`settings.restroomPass`) | The policy of #775 §11.2, plus `schoolsOn` and `keepRecords` (6.2, 8.1). `districtAdminSeesNames` was dropped after the audit. | MathMaster staff now; the district's administrator later (D7) |
| `adminAuditLog` (existing, a district's) | One line each time a school or district administrator opens a pass view: who, which school or district, which weeks. No student id. | `listSchoolRestroomPasses`, `getRestroomPassDistrictCounts`, `shareRestroomPassClass` |
| `tests/platform/tenancy/tenancyInventory.mjs` | Eight entries, each `'district'` | the build |
| `scripts/lib/districtDataMapNotes.mjs` and `docs/commercial/data-map.md` | Eight notes (8.5) | the build |
| `functions/lib/admin.js` `STUDENT_QUERY_COLLECTIONS` | `restroomPassRequests`, `restroomPassTickets`, `restroomPassStudentStatus`, `restroomPassMarks`, later `hallPassOutbox` (8.3) | the build |
| `functions/shared/studentAccountMerge.mjs` `COLLECTIONS_THAT_STAY` | One row: pass records stay with the retired account (8.3) | the build |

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
| `approver` | Who let them go. The teacher's school email leaves MathMaster in every record (said in 8.5). Without `emergencyFlag`, an emergency also carries the class's teacher, so it does not show by its approver either. | `{ kind: 'teacher', email }`; `{ kind: 'none' }` only for an emergency sent to a connector with `emergencyFlag` |
| `status` | Where it stands | `active`, `ended`, `endedUnconfirmed` (never cleared), `cancelled` (left the line, closed at the bell) |
| `emergency` | Whether it was an emergency. **Sent only to a connector whose catalogue entry declares it needs it** (capability `emergencyFlag`, false by default; the audit's F11). Otherwise the field is left out, and an emergency pass reads as an ordinary one. How often a child takes an emergency pass is close to health information. | true or false, or absent |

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
  - capabilities `passRecordsOut` and `emergencyFlag` (each true or false, false in "none"), and `transport` (`api`, `file` or `none`);
  - one operation, `sendPassRecord(record)`, whose "none" sends nothing and answers "not sent".
- **One way, by design.** The contract has no operation that reads anything back, so no outside system can change a MathMaster pass. Today the connector layer has no direction field (the connector lane's design states direction only through capability names such as `gradePassback`), so the contract says it in its capability name and its operations. Two-way would be contract version 2: a decision taken only when a real district asks for a specific product.
- **A second system is a new connector in the catalogue,** with its own id, its own outside address (which `tests/platform/outboundServices.test.mjs` then requires in `docs/commercial/subprocessors-and-data-flows.md`), and its own agreement. The pass feature does not change.
- The pass feature never names a product. It hands `neutralPassRecord(...)` to `connectorFor('hallPass').sendPassRecord`, and nothing else.

The tests that hold the slot list will change, as the connector lane's research found: `tests/platform/districtProfile.test.mjs` (the slot list, the slots that default to none, the section list) and `tests/platform/districtConnectors.test.mjs` (contract shape; the slots equal `DISTRICT_SLOT_IDS`). Each gains `hallPass` and the reason, never a looser check.

### 5.3 How a record leaves

The platform has no general outbox; each existing queue is its own. This follows the server-side one, the Classroom grade push (`functions/lib/classroomPushQueue.js`, drained by `drainClassroomPushQueue` under `withEachDistrict`):

1. When a pass starts, ends or is cancelled, the same transaction that changes the request adds one `hallPassOutbox` entry, **if and only if** the district's `hallPass` adapter is not `none`. With `none`, nothing is written: not an empty entry, not a field.
   - **With stamping off** (a pass closed after stamping was turned off again, 4.1), no entry is created, because it would be a new record with no district. The close still goes through. The request is marked `sendPending: true`, which is an update.
   - The nightly job writes the entry once stamping is back on, stamped at its own first write, so nothing is ever fixed later.
   - Until then the outside system still shows the pass as open. Readiness counts such passes (the audit's S7).
2. `sendHallPassRecords`, a scheduled job every few minutes, runs once per district (`withEachDistrict`). It takes a lease, sends each entry through the connector, and deletes it when the outside system accepts it. On a temporary failure it waits longer each time (`notBefore`). After a fixed number of tries it marks the entry failed, and the district's readiness report shows it.
3. With `none`, the job finds nothing and does nothing. It is listed under the `restroomPass` switch, so it does not run at all where the pass is off.

**Not built in the first steps.** The record and the slot (with "none" only) are built and tested. The outbox and the drain wait for the first real connector, as #775 already said for Securly. So the first build sends nothing anywhere and lists no new outside service.

---

## 6. The switch

### 6.1 Five levels, all of which must be on

| Level | Where it lives | As shipped |
| --- | --- | --- |
| 1. The district | `features.restroomPass` in the district's record. `DISTRICT_FEATURES.restroomPass = { requires: null, label: 'Restroom pass' }` in `functions/shared/districtFeatures.mjs`. | **Off** for every district, the current one included (`districtProfileData.mjs`). |
| 2. A known district (4.1) | `DISTRICT_TENANCY.stampNewWrites` **and** `DISTRICT_TENANCY.claimRequired` (or the pass-only check of N1) | **Off** |
| 3. The school | `settings.restroomPass.schoolsOn`: a list of school ids, or the word `all` | **`[]`**: no school |
| 4. The class | `restroomPassClassPolicies/{classId}.enabled`, set by the teacher | No record, which reads as off |
| 5. The browser may ask | `RESTROOM_PASS_MAY_ASK`, a build-wide constant in the pass's two starter files (11) | **`false`**: no device even asks the server |

One pure function, `restroomPassOnForClass({ features, tenancy, settings, classRecord, classPolicy })`, answers levels 1 to 4 for a class. Every function and screen asks it, and nothing asks the levels one by one. A test tries every combination and finds it on only when all are on.

Level 5 is only "may the browser ask". It never decides for a district.

### 6.2 The settings, `settings.restroomPass`

This is #775's table (#775 §11.2), unchanged, plus two fields:

| Field | Platform default | Who changes it |
| --- | --- | --- |
| `schoolsOn` | `[]` | The district (staff today) |
| `keepRecords` | `{ mode: 'schoolYear', deleteOn: '07-01' }` (8.1) | The district, within its contract |

**`districtAdminSeesNames` is dropped** (the audit's F5 and F8). District administrators never see names, so there is no setting to get wrong and no function to serve names. If you want names for them one day, that is a new design with its own function and its own yes (N6).

`restroomPassSettingsProblems(value)` checks the whole object, as `disciplineFormProblems` does for `disciplineForm`. A record that stores the setting with the switch off is refused. Following AGENTS.md "District records":

- a district record written before this feature existed does not store `restroomPass`, reads it as off, and stays valid;
- readiness notes it as information on line 1;
- no existing setting may require the new feature.

### 6.3 Per school

Two things the per-school switch needs do not exist yet:

- **Classes do not say which school they belong to.** School records exist (`functions/shared/schools.mjs`, `functions/lib/schoolStore.js`), but behind `SCHOOL_SWITCHES.records`, off. The planned class field `school` is not built (schools design, 2026-12-10).
- **That design's S7 says per-school settings must not be built yet.** Your decision 1 asks for exactly that, for this feature. This design keeps the school list inside the district's own `settings.restroomPass` (one object, one owner) rather than adding a school settings layer for the whole platform. It does not build the class `school` field itself.

Until classes carry a school, `schoolsOn` can only usefully be `all` or `[]`: a class with no school is on only under `all`. The school pages of section 2.5 and 2.8 wait for school records, the class field, and the school administrator role (7.2). Open question N2.

### 6.4 Core now, paid later, by a setting; and what is a release and what is a record change

Your decision: "Not a paid tier for now; build it so that can change with a setting."

- A small table on the server, `FEATURE_OFFERS = { restroomPass: 'core' }`, next to the district record's checks (`functions/shared/districtRecord.mjs`). It is not in the browser's light switch file, so no first-load bytes.
- **`core`:** staff may turn `features.restroomPass` on for any district on request, at no charge.
- **`paid`:** the district record's check also requires `entitlements.restroomPass: true` in the platform's part of the record, which staff set from a signed order. A record with the switch on and no entitlement is refused, and readiness says why.
- Moving from core to paid is one word in that table, and it is your decision. Districts already on would need their entitlement set in the same change, or they would be refused. The test for this table holds that rule.

**Who turns it on, and how.**
- The district switch is in the platform's part of the record (district project decision D7), so only MathMaster staff turn it on, on the district's written request.
- The school list and the retention choice are in the district's settings part. A district administrator may change those once the district project's administrator screen exists; until then staff change them.
- Staff use a **new operator script**, `scripts/set-district-restroom-pass.mjs`. It is a script, not a server function. The existing `scripts/write-district-record.mjs` writes a record once from its profile, and refuses if a record already exists and differs, so it cannot change a live district. The new script follows that tool's safeguards: a dry run that prints the change and a plan fingerprint, `--execute` only with the fingerprint and project typed back, and a receipt. It changes only `features.restroomPass`, `entitlements.restroomPass`, `settings.restroomPass.schoolsOn` and `settings.restroomPass.keepRecords`. Listed in section 9.
  - **How it reaches the database, as the other operator tools do:** it reads its command line and opens the database through `scripts/lib/districtDataCli.mjs`, which reads arguments strictly and opens the database only when told to, for the project typed back. It writes the district's record through the existing district record writer, `scripts/lib/districtRecordWriter.mjs`, never with its own database calls.
  - **What that means:** the record keeps the writer's own checks, and a change the record's checks refuse (for example the switch on with no entitlement, when the offer is paid) is refused before anything is written.

**Which step is a release, and which is a record change (the audit's F7).**

| Change | How | Release needed? |
| --- | --- | --- |
| Turning the pass on for the **first** district ever | Set `RESTROOM_PASS_MAY_ASK = true` in the two starter files (one Hosting release), then the record change below | **Yes, once.** Until then no device asks the server, so a district with the pass off costs no function call. |
| Turning it on or off for any district, after that | The operator script changes the district's record | No. Screens ask the server after Home draws (`restroomPassState`, 11). |
| Turning a school on or off | The operator script changes `schoolsOn` | No |
| Turning a class on or off | The teacher, in the class's settings | No |

The browser never holds a copy of any district's or school's switch. `src/platform/district/districtLaterScreens.js` and its `LATER_DISTRICT_SWITCHES` are **not used**. They are a compiled copy of the current district's switches, and a second importer would add a file to every first load (the audit's F7, checked against the module's own header).

### 6.5 In the switch ledger

The ledger is `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` and `npm run ledger:switches`, held by `tests/platform/switchLedger.test.mjs`. That test finds every `DISTRICT_FEATURES` entry, and every top-level true/false constant in `functions/` and `src/`, and fails until each has a row in "The switches".

**Two new rows, added in the build's first steps:**

- `| DISTRICT_FEATURES.restroomPass | functions/shared/districtFeatures.mjs (today's district: districtProfileData.mjs) | off | the restroom pass: its functions refuse to start anything, its screens are never fetched | districtFeatureGate.test.mjs, restroomPassSwitch.test.mjs |`
- `| RESTROOM_PASS_MAY_ASK | the two starter files (11), held equal by a test | off | let a teacher's or student's browser ask the server whether the pass is on, after Home has drawn | restroomPassStarters.test.mjs: off, no import() is reached and no function is called |`

**Boxes for the build's changes:**

- **No new `*_SWITCHES` object.** Stamping and `claimRequired` already have their rows, and the school list is a setting, not a switch.
- **Every hunk the build adds under `functions/` and `src/`** is boxed **(b), behind a switch that is off** (`DISTRICT_FEATURES.restroomPass`, or `RESTROOM_PASS_MAY_ASK` for the two starter lines), in `docs/plans/switch-ledger/<source file>.json`. The lane's reasons go in `docs/plans/switch-ledger/notes/restroom-pass.md`, written with `npm run ledger:switches -- --write-pending`. The test that proves "off reads, writes and changes nothing" is named on each.
- **The changes to shared files are boxed (c), no behaviour change for today's district,** each with its test:
  - the new slot with `none`;
  - the deletion list;
  - the account-merge list (`COLLECTIONS_THAT_STAY`);
  - the inventory;
  - the readiness report's new lines (`scripts/district-readiness.mjs`, for 4.1, 5.3 and 8.2);
  - (`setTeacherAccess` learning `schoolAdmin` is the roles lane's change, boxed in its ledger, not here.)

## 7. Who sees what

### 7.1 The five audiences

| Audience | Sees | Never sees | How |
| --- | --- | --- | --- |
| **A teacher** | Their own class's line and who is out; the history of the passes taken **under them** (`teacherEmail`), this school year; the "no limits apply" mark on their own students | Any other teacher's class, unless shared (7.3). After a hand-over: the old teacher sees nothing more of the class, and the new teacher sees nothing from before they took it (the audit's F6; N11). | Live: the rules ask `classes/{classId}.teacherOfRecord`, the class's **current** teacher (the existing `classRewardClassTeacher` check, `firestore.rules` line 1297), and the request's `teacherEmail`. History: `listClassRestroomPasses`, which checks the same, or a live share. |
| **A school administrator** | Their school's passes, with names: who is out now, today and earlier, by class; the shares (7.3) | The "no limits apply" mark; another school; anything in a family's view | `listSchoolRestroomPasses`, `shareRestroomPassClass`. No browser rule. Each view writes an `adminAuditLog` line. |
| **A district administrator** | Counts and patterns, with no names, by school and period, in fixed four-week blocks, with small groups hidden (7.4) | Any name, student id, class or teacher, ever: the names setting was dropped (6.2) | `getRestroomPassDistrictCounts` only. |
| **A student** | Their own open pass live (its ticket); their own passes this year as a list (date, period, out, back, minutes, emergency or not) | Anyone else's pass, time out or tier; their own "no limits apply" mark: nothing the student's device receives differs for a marked student (4.2, the audit's F2) | Live: the rules, own ticket only (`restroomPassTickets`). History: `listMyRestroomPasses`, with the fields named in section 9. |
| **Families** | Nothing | Everything | No rule, no function. A test holds that no family-facing module (Message a family, the family delivery engine, failure notices, the progress brief) imports any pass module, and that no pass field reaches `narrativeGuard.js` facts (#775 §13.4). |

**Platform staff.** The root administrator reads most collections in the browser today (for example `latePassUses`). For these eight collections the design gives **no browser read to the root administrator**: pass history can reveal a medical condition, and staff do not need it to run the platform. Support reads go through the district project's planned `enterDistrict`, which is time-limited and logged. Open question N4.

### 7.2 Roles: what exists and what is missing

These are facts read in the code:

- **Today a sign-in is a student, a teacher, or the one root administrator** (`resolveSignedInRole`, `functions/accountsFunctions.js`; `ROOT_ADMIN_EMAIL`, `functions/shared/rolePolicy.mjs`).
- **There is no school administrator and no district administrator in the code.** The roles design (`docs/plans/2026-12-10-roles-and-staff-access-design.md`) plans a `districtAdmin` sign-in, given by a `roles` list on the staff record `teacherDirectory/{email}`. It says **"no campus admin in version 1"** (its Q6).
- **A class has exactly one teacher** (`teacherOfRecord`). There is no co-teacher (memberships design, not built).

So:

- **Since this was first written, you chose option A** (17 December), and the roles lane is building it (`docs/plans/2026-12-17-district-admin-build-plan.md` on `claude/lane-roles-district-admins`). This design follows that plan and adds no role of its own (7.2a).
- The district administrator's counts wait for the `districtAdmin` role, steps 0 to 2 of the roles design.
- The school administrator's view and sharing need a role the roles design deferred: **`schoolAdmin`**. The proposal is a `roles` entry `schoolAdmin` with its own `schoolAdminOf` list on the same staff record (a teacher's `schools` already means "where I teach"), read on the server (never a sign-in claim, as the schools design asks), and appointed by a district administrator. The roles lane builds it (7.2a). That reopens the roles design's Q6, which is yours to decide (N2).
- Until those exist, the teacher and student parts work on their own. The administrator pages are not built.

### 7.2a How the pass uses the roles lane's work (option A)

- **Gates.** `getRestroomPassDistrictCounts` uses `requireDistrictAdmin`. `listSchoolRestroomPasses` and `shareRestroomPassClass` use `requireSchoolAdmin(request, school)`. Each joins that gate's **named list**, which the roles lane's test holds equal to the gate's callables. The pass writes no administrator check of its own.
- **The role.** `schoolAdmin` joins the staff roles **in the roles lane**, with its own field `schoolAdminOf`. A school administrator who teaches no class signs in as `schoolStaff`, which the rules grant nothing and which only the school views accept.
- **Who appoints.** A district administrator of that district, through `setTeacherAccess`. That is the roles lane's change.
- **The class's school.** It is `classes/{id}.school`, set by `saveClass` (the roles lane, behind `SCHOOL_SWITCHES.records`). A pass records the class's `school` when it starts.
- **Words to repeat to you (the roles lane's D4):** "With 'all schools' on, a pass started in a class that has no school yet is seen by its teacher and counted for the district, but no school administrator ever sees it."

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

This starts from the platform's own printing rule, the pilot report's: `functions/shared/pilotReport.mjs` (`SMALL_GROUP = 10`, `FEWER_THAN_TEN`, `NOT_SHOWN`, `ROUND_TO = 5`, `roundToFive`; "a class that drops under 10 stops printing from that week on", line 316). It does not invent a second rule. It adds what the audit showed that rule does not cover here (F5, parts a to g).

**The figures shown:**
- passes;
- emergency passes;
- the usual time out (median);
- each by school, by period across the district, by week, and in total.

No class, no teacher and no student is ever a row. There is no school-by-period figure, because in most schools that is one class meeting.

**The rules every figure must meet:**

1. **(a) Three floors, not one.** A figure is shown only when the passes behind it come from at least **10 different students**, at least **3 classes** and at least **2 teachers**. A school where one class has the pass on is therefore not shown, whatever its size. So the January pilot, one class, shows nothing in this view.
2. **(f) The floor counts the students the figure is about.** For "emergency passes" that means 10 students **who took an emergency pass**, not 10 students in the school. Each figure's floor is checked on its own.
3. **(b) Fixed four-week blocks, nothing else.** The school year is cut into blocks of four weeks, Monday to Sunday, counted from the first Monday after the district's summer date (`deleteOn`, 8.1). The blocks are the same for every person and every district.
   - The view shows **one block at a time**, chosen from a list of the blocks that are over. A block still running is never shown.
   - "School year so far" is the sum of the blocks shown, labelled with how many blocks it covers.
   - No free dates, no single week, no single day. The audit line records which block was asked.
4. **(e) No two figures overlap (the audit's S6, replacing "once hidden, hidden for the year").** Every figure is either one whole block, or a sum of shown blocks. So a figure can never be subtracted from another to uncover a smaller one. Each block of each cell (a school, or a period) is checked against the floors on its own.
   - A block that fails is "not shown", and the year's sum leaves it out and says so.
   - A holiday week or a testing week only makes its block smaller. It never hides the school for the rest of the year.
   - Nothing is stored: every figure is worked out from the pass records each time, by the same rule.
   - **In plain words, for the owner:** "The district view shows restroom passes in four-week blocks. A school's block appears once the four weeks are over, and only if at least 10 students, 3 classes and 2 teachers are behind it. The year's figure adds up the blocks that appeared. Nobody can choose other dates, so no one can work out a small group by comparing two figures."
   - **Two limits, stated plainly.**
     - In `days` retention mode, a block is shown only while none of its passes has been deleted, so the figures cover only what is still kept.
     - When a student is deleted, their passes leave the blocks. The rounding to 5 and the floors keep that change small, but it is not zero.
5. **(c) The usual time out** is rounded to the whole minute, and shown only when it rests on at least **10 passes** as well as the three floors.
6. **Rounding.** Every count is rounded to 5, and any share is worked out from the rounded counts (the pilot report's rule).
7. **(d) Totals add only what is shown.** The district total, each period's figure and each week's figure add only the schools that are shown, and say so: "3 schools shown, 1 not shown". A hidden school can never be found as a total less the shown schools.
8. **(g) Someone who also holds exact numbers.** A school administrator sees their own school exactly. Because every total is a sum of shown schools only (rule 7), their exact figure taken from a total reveals only schools that are shown anyway. In a district with fewer than 3 schools shown, the view shows **no district total and no period figures**, only the schools' own rows. A person may hold both roles; nothing they can subtract is about a hidden school.

**Other protections:**
- **The "no limits apply" mark is never counted,** and nothing tells the passes of marked students apart.
- **The function answers only the figures,** never the records behind them.

**The tests** follow the pilot report's oracle pattern (`tests/platform/pilotReportPrintingRule.test.mjs`). Built data must not reveal any of these, in any figure, or in any difference between two figures (two blocks, or a block and the year's sum):
- one student in a small school;
- one class that is the only one with the pass on;
- one student's emergency passes;
- one week's passes in a cell that was hidden earlier.

A mutation of each rule above must turn a test red.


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
- **The job decides each night from each record's own start time (`requestedAt`) and that night's setting** (the audit's F13). Nothing about retention is stored on a record, so a district that moves its date in March has no record labelled by the old date, and no record is ever rewritten. (The `schoolYear` field of the first version is dropped.)
- In `schoolYear` mode, the cut-off is the most recent `deleteOn` that has passed. Everything that started before it is deleted.
- Why a fixed summer date, and not the calendar's last day: the school-year calendar (`functions/shared/schoolYearCalendar.mjs`) holds one district's one year today. Its move into each district's settings is planned (district plugin inventory item 7) and not built. A fixed date works for every district now, and a district can choose the date.
- **Retention covers the pass records and the counts:**
  - requests;
  - tickets, of which none is left once a pass closes;
  - status records;
  - shares;
  - the outbox.

  **It does not cover the "no limits apply" mark** (8.2).

### 8.2 The nightly job

`tidyRestroomPasses` runs nightly, one district at a time, through `withEachDistrict`, **with its own list of districts** (the audit's F4, checked). The other jobs pass `undefined` as their list, which is `currentDistrictOnly` (`functions/lib/districtRequest.js` line 684): the one current district while `knownDistrictsFromRecords` is off. The pass's job passes a list function instead: **every district the server knows**, that is, the program's own list, plus every active district record once `knownDistrictsFromRecords` is on.
- This matches exactly what `withEachDistrict` will run: it gives no pass to a district the server does not know, and fails the job (the audit's S5, checked).
- A pass record can only be written in a district the server knows: `callerDistrictId` refuses any other. So a district has pass records only if the job can reach it.
- If a district stops being known while it holds pass records (its record suspended, or the records switch turned off), readiness reports "pass records with no nightly pass". Its contract-end purge (8.4) still takes them.

**Every query in it names `district`,** whatever `scopeJobWalks` says, so a pass of the job for district A never touches district B's records.

**In order, for each district:**

1. **Close and clear.** Only where the pass is on: it closes anything left open (`notMarkedBack`, or "not cleared" keeping the student's time, #775 §20.8), deletes those passes' tickets, and clears the boards. Where the pass was switched off during a class, this step also runs, once, to close what was open (4.1, F9).
2. **Shares.** It ends shares past their end date.
3. **Marks.** It never deletes a mark because of a class mismatch on one night (the audit's S3).
   - It asks `classIdsOfStudent` (`functions/shared/rosterMembership.mjs` line 22), so a student in two classes keeps both marks.
   - A mark whose student is in none of the classes it names is flagged "student no longer in this class" for its teacher.
   - The mark is deleted only after **14 days** with the student still out of the class, or when the class itself is deleted. If the student comes back within the 14 days, the flag clears and nothing was lost. At the first night of a new school year (after `deleteOn`), it flags every mark "confirm for this year". The teacher sees "Still applies?" on the student's row; the mark **stays in force** until the teacher removes it. A protection is never ended by the calendar (the audit's F3).
4. **Delete by retention.** This step runs **whether or not the pass is on, and whether or not stamping is on.** A district that stopped using the pass is still emptied on its date. It deletes:
   - every request and status record that started before the cut-off (8.1);
   - every share past its school year;
   - every outbox entry older than the cut-off.

   It never deletes marks, and never a class's settings, which hold no student. It deletes in batches, with a cursor, and counts what it deleted in the district's readiness report.

**Tests:**
- two made-up districts with different settings (one `schoolYear` on 07-01, one `days: 30`): each is deleted by its own setting and neither by the other's;
- a made-up clock either side of 1 July, in UTC and in the district's time zone: nothing is deleted a minute early, and everything a night later;
- a district whose pass was switched off after a year of use is still emptied on its date;
- in `days` mode, a mark set 200 days ago survives;
- a mark whose student was moved out and back within a week survives;
- a mark in the second of two classes survives;
- a mark whose student left the class 14 days ago is deleted, and not a day sooner.

### 8.3 With the student

The existing deletion (`permanentlyDeleteStudent`, `functions/accountsFunctions.js`; its stages in `functions/lib/studentDeletionStages.js`) deletes, for each name in `STUDENT_QUERY_COLLECTIONS` (`functions/lib/admin.js`), every record whose `studentId` field is the student's (`accountsFunctions.js` lines 2902 to 2909).

- The design adds `restroomPassRequests`, `restroomPassTickets`, `restroomPassStudentStatus`, `restroomPassMarks` and, with the first connector, `hallPassOutbox`. It needs no new stage.
- This is why the status record and the mark store `studentId` as a field, although their ids already contain it. The direct-id list deletes only records whose id *is* the student's id.
- The board holds tokens and no student, so the deletion coverage test is told it "holds nothing about one student". The shares hold no student either.
- Pass records are **not** "kept records" (`functions/lib/studentKeptRecords.js`, decision 60): they go with the student.
- **Across districts (the audit's F10, checked).** The shared deletion's query is by `studentId` alone. A student id is what a district types, so two districts can hold the same one. That gap is in existing code and covers every collection in the list. It is **recorded here for the identity work**, not changed by this lane. The pass's **own** functions never query by student alone: every by-student query also names `district`, and the indexes carry it (10).
- **Combining two student accounts** (`combineStudentAccounts`, `functions/accountsFunctions.js` line 3740). Work is copied to the kept account, and some collections stay with the retired one (`COLLECTIONS_THAT_STAY`, `functions/shared/studentAccountMerge.mjs`). - **Pass history** joins that list as **staying with the retired account**, as discipline incidents do. It is history of that id, not work, and deleting the retired account later deletes it by its id. A test in `studentAccountMerge.test.mjs` holds the row.
- **The mark moves** (the audit's S4). The merge copies every `restroomPassMarks` record of the retired id to the kept id, as it copies work, and the dry run lists it: "this student has a 'no limits apply' mark in Algebra I, Period 2; it will carry over". Otherwise the student would be limited again from the day of the merge.
- **An open pass blocks the merge.** The merge refuses while the retired account has an open pass: "wait until the pass is closed".
- This changes `combineStudentAccounts` itself, not only a list (9). Tests: a marked student's merge leaves the kept account marked; a merge during an open pass is refused and changes nothing.
- **Tests:**
  - `tests/platform/studentDeletionCoverage.test.mjs` needs a seed for each collection in `tests/integration/studentDeletion/studentDeletionSeed.json`, built with the writers' own builders (`tests/platform/studentDeletionSeedShapes.test.mjs`);
  - the emulator suite `tests/integration/studentDeletion/studentDeletion.test.mjs` then fails if any pass record or mark of the student survives;
  - the student purge and break-rehearsal suites read the same seed.

### 8.4 With the district

The district export and purge (`scripts/export-district-data.mjs` and `scripts/purge-district-data.mjs`; `scripts/lib/districtExport.mjs` and `districtPurge.mjs`) walk every collection the tenancy inventory marks `district`, and take each record whose `district` is the district's.

- Eight inventory entries are all that is needed, plus the stamp that section 4.1 guarantees.
- `tests/platform/tenancyInventory.test.mjs` fails until the eight are classified. `tests/platform/districtExport.test.mjs` then holds that they are exported, and `districtPurge.test.mjs` that they are deleted.
- A district's purge after its contract ends (`retention.purgeAfterEndDays`, `functions/shared/districtRecord.mjs`) therefore takes its passes and marks too, whatever the yearly setting.
- **What a connected outside system received is not deleted by MathMaster.** That copy is under the district's own agreement with that system. The privacy documents say so (8.5).

### 8.5 The privacy documents

The data map rows of #775 §11.5 stand. These rows are added or changed, in `scripts/lib/districtDataMapNotes.mjs`, regenerated into `docs/commercial/data-map.md`. (`tests/platform/districtDataMap.test.mjs` holds that every inventory entry has one.)

- **`restroomPassTickets`:** what a student's own device shows of their open pass; deleted when it closes.
- **`restroomPassMarks`:**
  - a teacher's "no limits apply" mark for one student in one class, with no reason;
  - sensitive: it can reflect a disability or health need;
  - kept until the teacher removes it or the student leaves the class;
  - confirmed by the teacher each school year.
- **`restroomPassShares`:** an administrator's share of one class's pass history with one teacher, with an end date. It holds no student.
- **`hallPassOutbox`:**
  - neutral pass records waiting to be sent to the district's connected hall pass system;
  - holds the student's id, pass times and the teacher's email;
  - deleted once sent.
- **The retention line for requests and status changes to:** "this school year, deleted on the district's summer date, or as its contract says".

The category "restroom pass records" (#775 §11.5) adds:
- seen by the teacher the pass was taken under, the school's administrators, and the district's administrators as counts only;
- sent outside MathMaster only to a hall pass system the district connects, one way;
- each record sent includes the student's id, the pass's times and the approving teacher's school email;
- whether it was an emergency is sent only to a system that declares it needs it (the audit's F11).

---

## 9. The named list of new server functions (for your yes)

None is built before your yes to this list. Each is listed under the `restroomPass` switch in `DISTRICT_FEATURE_FUNCTIONS` (`functions/shared/districtFeatureGate.mjs`). They live in one new module, `functions/restroomPassFunctions.js`, loaded by `functions/index.js` like the other domains.

**The order each one checks, in the district project's D6 order:**
1. Who is calling.
2. `restroomPassAvailable` (4.1). That covers the switch, stamping and a known district.
3. That the three districts agree.
4. Then it works.

**What changes when the pass is off (the audit's F9).** A function, or an action of one, that only closes something already open skips step 2 and works with the pass off: function 3, function 4, function 6's Back, Clear and Not back yet, and function 10's close and delete. The gate's test (`districtFeatureGate.test.mjs`) is told which actions those are, by name, so a new action that starts something cannot slip into that list unnoticed.

**For the first build (13).** Each line ends with exactly what the function returns. Nothing else leaves it, and no answer differs for a marked student (the audit's F2).

| # | Function | Who calls it | What it does, in one line | Step |
| --- | --- | --- | --- | --- |
| 1 | `restroomPassState` | Student or teacher | Says whether the pass is on for the caller, and which screen state to show, after the same three-district check as a write (S1). **Student:** the state and the times; when the class has a weekly limit, what is left of it. A marked student's answer is exactly an unmarked student's in a class with no limit (S2). **Teacher:** which of their classes have it on (`classes`); with one of their classes able to be turned on, each of their own classes in their own district with whether it is on, whether it may be turned on, why not, and its settings (`classStates`, T1 and T2), the district's pass rules for the class settings (`allowed`, T2) and the server's time (`at`, T3), the owner's word of 2026-12-18; otherwise exactly `{ on: false, classes: [] }`; and, with the pass on for one of them, `schoolYear`, the date the district's current school year began, as the mark's confirm writes it (T4, the owner's yes of 2026-12-18), so the mark's yearly "Still applies?" asks the server's own question. Reads only. | 2 |
| 2 | `requestRestroomPass` | Student | Asks to go, gets in line, or takes an Emergency pass, checked against the server's clock and the rules. **Returns:** the ticket. | 2 |
| 3 | `leaveRestroomPassLine` | Student | Takes the student out of the line, leaving no mark. Works with the pass off. | 2 |
| 4 | `markRestroomPassBack` | Student | "I'm back": stops the timer and asks the teacher to clear the pass. Works with the pass off. | 2 |
| 5 | `listMyRestroomPasses` | Student | The student's own passes this school year. **Returns per pass:** date, period, start, end, minutes, emergency yes or no. | 2 |
| 6 | `decideRestroomPass` | Teacher | Approve, Not now, Back, Clear, Clear and approve next, Not back yet, Give a pass. Back, Clear and Not back yet work with the pass off. | 2 |
| 7 | `saveRestroomPassClassPolicy` | Teacher | Saves one class's settings and "today is different", within the district's bounds. | 2 |
| 8 | `setRestroomPassStudentStatus` | Teacher | Sets, confirms or removes "no limits apply", and removes a pass recorded by mistake. | 2 |
| 9 | `listClassRestroomPasses` | Teacher | One class's pass history: the passes taken under the caller, or, for a teacher it is shared with, the shared class's. **Returns per pass:** student's name, date, period, start, end, minutes, pass or emergency. Never the mark, the count or the tier. | 2 |
| 10 | `tidyRestroomPasses` | Nightly job | For every district the server knows, pass on or off: closes leftovers, clears boards, ends expired shares, checks marks, deletes by the district's retention. | 2 |
| 11 | `listSchoolRestroomPasses` | School administrator | Gated by the roles lane's `requireSchoolAdmin(request, school)`, and on that gate's named list. Their school's passes and its shares; logged. **Returns per pass:** student's name, class, teacher, date, period, start, end, minutes, pass or emergency. Never the mark, the count or the tier. | 6 |
| 12 | `shareRestroomPassClass` | School administrator | Gated by `requireSchoolAdmin` for the class's school, and on its named list. Shares one class's history with one teacher until a date, or ends a share; logged. | 6 |
| 13 | `getRestroomPassDistrictCounts` | District administrator | Gated by the roles lane's `requireDistrictAdmin` (a district administrator of the request's own district, read from the sign-in's own label), and on that gate's named list. Counts with no names under the rules of 7.4, for one finished four-week block or the sum of the blocks shown; logged. **Returns:** only the figures of 7.4. | 6 |

**Later, each only when its condition is met (2):**

| # | Function | Who | What | Waits for |
| --- | --- | --- | --- | --- |
| 14 | `sendHallPassRecords` | Scheduled job | Sends waiting neutral records to the district's connected hall pass system, one way, then deletes them. | The first real hall pass connector |
| 15 | `loadStudentRestroomEvidence` | Teacher | Counts for the case review (#775 §13). | Your decision 6 and the campus administrator |

**Changed in this list after the audit's read (F8, F7, F2, F9):**

| Change | Why |
| --- | --- |
| **Removed:** `saveRestroomPassSettings` (was 14, "later") | Settings change through the new operator script below until the district project's administrator screen exists. That screen's own design names its functions, so a function named here now would be a guess. |
| **Not added:** a function serving names to district administrators | The `districtAdminSeesNames` setting is dropped (6.2), so there is nothing to serve (F8, first point). |
| **Widened:** `restroomPassState` also answers a teacher | Screens now ask the server whether the pass is on, instead of a compiled copy (F7). One function answers both, so no new name is added. |
| **Changed (second read):** `restroomPassState` returns no weekly count, and checks the three districts | S2: the count was 0 for a marked student. S1: a button must not be offered that will refuse. |
| **Return fields named** for 5, 9, 11 and 13 | So it is checkable that none returns the mark (F2). |
| **Marked:** which actions keep working when the pass is off | F9 |

**Not a server function, but new, and listed for your yes:**
- **`scripts/set-district-restroom-pass.mjs`,** the operator script MathMaster staff use to turn the pass on or off for a district, set its schools and set its retention (6.4). It has a dry run, a plan fingerprint typed back, and a receipt. It opens the database through `scripts/lib/districtDataCli.mjs` and writes through the district record writer (`scripts/lib/districtRecordWriter.mjs`).

**Existing code that changes (no new name):**
- **`permanentlyDeleteStudent`** and its batch learn the new collections through the deletion list only (8.3).
- **`combineStudentAccounts`** (revised after the second read, S4):
  - pass history joins `COLLECTIONS_THAT_STAY`;
  - the function itself now copies the "no limits apply" mark to the kept account, and refuses while the retired account has an open pass (8.3).
- **`setTeacherAccess`** (`functions/accountsFunctions.js` line 2073) learns to appoint a **school administrator** (`roles: ['schoolAdmin']`, with the schools in `schoolAdminOf`).
  - **That change is the roles lane's, not this lane's** (its plan, section 5, behind `ROLE_SWITCHES.schoolAdmins`, off): a district administrator of that district appoints, through `setTeacherAccess`, written to the district's log.
  - It is counted here because step 6 cannot work without it.
- **`scripts/district-readiness.mjs`** gains lines for:
  - why the pass is unavailable (4.1);
  - entries waiting in the outbox (5.3);
  - what the nightly job deleted (8.2).
- **The functions manifest** (`node scripts/functions-manifest.mjs --compare`) shows the new names and, from step 6, `setTeacherAccess` changed.

---

## 10. What would change in the security rules (description only)

No rules file is written now. When built, the change is eight new `match` blocks, and it takes effect **only when the rules are deployed**.

- **Two files, one pull request.** While the district draft `firestore.rules.district-draft` exists, the eight blocks go into **both** `firestore.rules` and the draft, in the same pull request. The draft's manifest (`scripts/district-rules-draft-manifest.mjs`) and both isolation tables (`scripts/generate-district-isolation-matrix.mjs`) are regenerated in that pull request too. This is the promotion proposal's rule, which slice R of the roles lane follows.
- **What "only when deployed" means in practice, for you.** The release tool deploys the rules whenever `firestore.rules` differs from what is live (`scripts/lib/releasePlan.mjs`). So once the eight blocks are on `main`, **the next release of anything carries them**, not only a release you make for the pass. They grant nothing while no pass record exists, which is true until the switch is on in a district. You should still know it before saying yes to that pull request.

**Writes.** No browser writes anything in any of the eight collections. Every block is `allow create, update, delete: if false`, for students, teachers and the root administrator alike. Every change goes through the functions of section 9, which check the timer, the limits, the switch and the district.

**Reads, block by block:**

- **`restroomPassClassPolicies/{classId}` and `restroomPassBoards/{classId}`:**
  - `get` by the class's current teacher (`classRewardClassTeacher(classId)`, `firestore.rules` line 1297) or a student of that class (`classRewardClassStudent(classId)`). That check reads the student's single `classId`: a student placed in a second class (the memberships design, not built) reads only the first, until memberships are built;
  - `list` by nobody.
  - Only in the sign-in's own district: the sign-in must carry a district, and a record that exists must carry the same one. A record not written yet may be asked for, so the student's card can follow its class's line from the start (tightened 2026-12-18, build step 4).
- **`restroomPassRequests/{id}`:** `get` and `list` by the class's current teacher, only where the query names the class and `open == true`, and only in the sign-in's own district: the sign-in must carry a district and the record's must equal it, as the ticket's rule does (tightened 2026-12-18, build step 4, the lead's ruling; it takes effect when the owner deploys the rules). An open pass is the current teacher's whatever its `teacherEmail` says, so a hand-over while a student is out leaves the new teacher able to see the pass and clear them (the audit's note 3). **No student read.** History never comes through the rules: it comes through the functions.
- **`restroomPassTickets/{id}`:** `get` by the student whose `studentId` it is, **and** only where `resource.data.district` equals the caller's own `district` label. Two districts that typed the same student id cannot read each other's tickets, even before the general district enforcement (the audit's note 1). Nobody else in a browser.
- **`restroomPassStudentStatus/{id}` and `restroomPassMarks/{id}`:** `read` (`get`, and `list` by one class and the district; the browser lists only the marks) by the current teacher of `resource.data.classId` only, in the sign-in's own district (tightened 2026-12-18, build step 4). Never the student.
- **`restroomPassShares/{id}` and `hallPassOutbox/{id}`:** no browser read at all.
- **No `rootAdmin()` read** on requests, tickets, status, marks, shares or the outbox (7.1, N4).

**Every block that grants a read now compares the reader's district with the record's** (2026-12-18, build step 4, the lead's ruling). It takes effect when the owner deploys the rules through the release tool. Every record carries its district from its first write (the strict writer, pinned in `restroomPassStep2.test.mjs`). **When the district project's rules enforcement lands,** each block takes the same district check as every other block. For its isolation matrix, the six blocks that grant a read are new granting permissions:
- policies and boards: reads by the class's teacher and students;
- requests, status and marks: reads tied to the class's current teacher;
- tickets: a read tied to the student who owns it.

Shares and the outbox grant nothing.

**Emulator tests,** in a new `tests/rules/restroomPassRules.test.mjs`:
- no browser writes;
- a student of another class is refused;
- a student cannot read any request, their own included, nor a classmate's ticket, any status record or any mark;
- the class's previous teacher (after a hand-over) is refused;
- the class's new teacher cannot read a request taken under the previous teacher;
- the root administrator is refused;
- nobody lists boards or policies;
- a stamped record is refused by no rule (the `districtStampRules` pattern).

**Indexes** (`firestore.indexes.json`), for the build, not now. Every by-student index also carries `district` (the audit's F10):
1. requests by `classId` + `open`, for the teacher's live strip;
2. tickets by `district` + `studentId`, for the student's own open pass;
3. requests by `district` + `studentId` + `requestedAt`, for the student's history;
4. requests by `classId` + `teacherEmail` + `requestedAt`, for class history;
5. requests by `district` + `school` + `requestedAt`, for the school view;
6. requests by `district` + `requestedAt`, for deletion and counts.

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
| Both: "is it on?" | The server, not the browser (revised after the audit, F7). Each starter holds its own copy of the build-wide constant `RESTROOM_PASS_MAY_ASK`, written inline in the starter, with no shared module. A test holds the two copies equal. Only when it is true does the starter call `restroomPassState`, after Home has drawn, and fetch the pass's chunk only if the answer is "on". | **`districtLaterScreens.js` is not used.** Its header says a second direct importer would make it a file of its own that every first load lists, and the audit checked that. A module shared by the two starters would do the same, so there is none. `CURRENT_DISTRICT_SWITCHES` (the teacher's first-load copy) gains nothing. |

- **Off means not asked and not fetched.**
  - With `RESTROOM_PASS_MAY_ASK` false (as shipped), the starter line returns at once: no function call and no `import()`.
  - With it true and the district's pass off, the starter makes one call (`restroomPassState`) after Home has drawn, the answer is "off", and nothing is fetched.
- **With the pass on,** the chunks arrive after Home has drawn: the strip about a second later, and the student's card only when the student opens it.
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
| 1 | The switch (`DISTRICT_FEATURES.restroomPass`, off) and its ledger row; `settings.restroomPass` with its problems check; `FEATURE_OFFERS`; the pure rules in `functions/shared/restroomPass.mjs` (#775's timer, words and tiers, plus `restroomPassAvailable`, `restroomPassOnForClass`, the retention cut-off, the small-number rules of 7.4); the neutral record `hallPassRecord.mjs`. No collection, function or screen. | every switch combination; stamping off, or `claimRequired` off, means unavailable; core and paid; a stored record without the feature stays valid; #775 §10.5 and §19.9 timer and tier tests in two time zones; every student sentence ends with the in-person line; the neutral record carries none of the screen fields, and `emergency` only with `emergencyFlag`; the 7.4 oracle on built data | step 0 |
| 2 | The records and the server: functions 1 to 10; the eight inventory entries (the outbox listed as not yet created); data map notes; the deletion and account-merge lists and seeds; the rules and indexes as files (live only at your deploy). | `tests/rules/restroomPassRules.test.mjs`; every function that starts something is refused with the switch off, with stamping off, and with `claimRequired` off; closing actions keep working with each off; every writer refuses an unstamped record, a caller with no district, and three districts that disagree; a marked and an unmarked student's answers are identical in functions 1, 5 and 9; Emergency accepted in every state; the window by the server's clock; two requests at one instant keep one order; the nightly job across two districts and either side of the summer date in two time zones; the mark survives retention; student deletion removes every pass record and mark (emulator); export and purge include them | step 1 |
| 3 | The student's side: the starter in `WorkAtAGlance.jsx` (with `RESTROOM_PASS_MAY_ASK` false), the pass card (#775 S1 to S27) and the timer screen, fetched later. | each state's model; a browser journey at 390 × 844 and 1366 × 768; the accessibility ratchet (keyboard, names, the timer not announced each second); section 11's proof; with the constant false, no call and no fetch | step 2 |
| 4 | The teacher's side: the starter in `DistrictConnectorBridges.jsx`, the strip (every teacher screen, both views), the line, the chime, Give a pass, the class settings, the mark and its yearly "Still applies?"; history. ("Shared with you" moved to step 6, 2026-12-18: a share is first written by `shareRestroomPassClass` there, and no browser may read `restroomPassShares`, so step 4 had nothing to show.) | the strip's states; no name in the strip with **Names** off, nor in the tab title; a journey with a teacher and a student; a previous teacher refused; a new teacher sees nothing from before; section 11's proof; the two constants equal | step 3 |
| 5 | The `hallPass` slot with `none` only, its contract v1 (`passRecordsOut`, `emergencyFlag`), and the pass handing records to it (with `none`: nothing written). | slot and contract tests updated with reasons; with `none` no outbox write and no outside address; the outbound-services test unchanged | step 2 |
| 6 | The administrator views: functions 11 to 13, the school page, sharing, the district counts, each on the roles lane's gate and named list; and the teacher's "Shared with you" (moved here from step 4). How the teacher's browser learns which classes are shared with them is decided here, with function 12; a shared class's history already comes through `listClassRestroomPasses`. | the 7.4 oracle against the real function, blocks and the year's sum, differencing; no mark in the school view; a share ends on its date and on End share; a teacher of another school cannot be shared to; every view logged | The roles lane's slices (its plan `docs/plans/2026-12-17-district-admin-build-plan.md`, option A):<br>- step 1 (the platform list, the predicates, the labels);<br>- step 2 (the gates `requireDistrictAdmin` and the named lists, `districtAdminGates`);<br>- section 5 (`requireSchoolAdmin`, `schoolAdminOf`, `schoolStaff`, the class's `school` through `saveClass`, `listDistrictSchools`, `ROLE_SWITCHES.schoolAdmins`).<br><br>Each is merged and its switch on in that district. |
| 7 | The settings screens (2.7, 2.8); until then, the operator script `scripts/set-district-restroom-pass.mjs` (built with step 2, so staff can turn on the pilot). | the script's dry run changes nothing; a fingerprint from another plan is refused; bounds enforced; school switch refused while the district is off | the district project's administrator screen (D7) for the screens |
| Later | Function 14 with the first real connector; the pause and function 15 (#775 steps 6 and 7). | as #775 §17 | a real district's request; your decisions 5 and 6 and the campus administrator |

**Step 4 requirement R-CLOSE: a way back with the district's switch off** (added 2026-12-18, the lead's ruling on audit three's read of the turning-on page; design only, step 4 is not approved to build).
- **What must hold:** with the district's switch off, **or with one class turned off by its teacher**, a teacher can still see the students of their classes who are out, and mark them back (Back, Clear, Not back yet). Nothing new can be asked, approved or given.
- **Why:** the closing functions already skip the switch (`districtFeatureGate.test.mjs`, and the store tests with the district's own switch off in `restroomPassStep2.test.mjs`). But the teacher's only reads, `restroomPassState` and `listClassRestroomPasses`, are refused with the switch off, so there is no strip to press Back on. And with the district on but one class turned off, the teacher's answer (`teacherState`) keeps only the classes where the pass is on (`restroomPassOnForClass`), so that class, and a student still out in it, drop off the strip (audit three's note on the confirmed pages). Today only the nightly job closes such a pass, that night (`docs/plans/2026-12-18-restroom-pass-turning-on-one-district.md`, section 5).
- **How it is met is step 4's choice, on the owner's list before it is built.** For example: the teacher's part of `restroomPassState` answers a closing-only state with the switch off, listing only passes that are out in the teacher's classes, and offering no start. That changes an existing function, not a new one.
- **Tests at least:** with the switch off, and with one class turned off, the strip shows the out students and Back closes them; Approve, Give a pass and a student's Ask stay refused; with nothing out, nothing is shown.

**The pilot**, after steps 1 to 4, needs each of these, in order:
1. Stamping on, and districts known rather than assumed (your yeses, N1).
2. One Hosting release with `RESTROOM_PASS_MAY_ASK` true (your yes, N14).
3. The switch on for one district (your yes). **Corrected in the build (audit two's read of step 2, finding A):** for a district in the program's own list, the current one included, the server reads the district's switch, schools and retention from `functions/shared/districtProfileData.mjs`, never from its record, so the switch, `schoolsOn` and `keepRecords` change only by a reviewed release of that file. The operator script refuses such a district, before anything is written, and says so. It is for a district kept as a record (`knownDistrictsFromRecords` on).
4. `schoolsOn: all` (in the same place as the switch), and one class enabled by its teacher.

This is #775 decision 12.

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

- 9: a marked student goes at once. On the board it looks like a teacher-given pass (4.2).
- 10: the alert; with your decision 5, the strip is now the alert.
- 11: no automatic approval.
- 12: the pilot in one class. The district counts view shows nothing for one class (7.4).
- 13 to 19: the tier choices.
- 20 to 22: names in the pop-up with a hide switch; the line closed in the last 20 minutes; the student's "I'm back" time counts.

#775 §16 (the campus administrator's 11 questions) stands unchanged.

### 13.3 New, from this design (revised after the audit's read)

- **N1. A known district before the pass is on (revised, F1).** The pass cannot be on anywhere until two things hold:
  - stamping (`stampNewWrites`) is on;
  - a district can no longer be assumed for a sign-in that carries none (`claimRequired` on).

  Each is your separate yes, with its own conditions, and both come before the January pilot.
  - Recommended: accept, and plan both ahead of the pilot.
  - The narrower choice: sign-ins carry their district (`issueDistrictClaim` on), and the pass's own functions refuse any caller whose sign-in has none. This lets the pass start before `claimRequired` is on for the whole platform. The label must be on the sign-in itself, not only on the account record, because the ticket's rule compares it (10).
- **N2. A school administrator role.** None exists, and the roles design says "no campus admin in version 1". Your visibility decision needs one.
  - Recommended: a `schoolAdmin` entry with a list of schools on the staff record, appointed by a district administrator through `setTeacherAccess`, read on the server only.
  - The school pages wait for it.
- **N3. Classes do not yet carry a school.** Until they do, the per-school switch is only "all schools" or "none". Recommended: accept for the pilot; build the class's `school` field in the schools design's own slice, not in this lane.
- **N4. Platform staff and pass records.** Recommended: no browser read by the root administrator. Support goes through the planned, logged `enterDistrict`.
- **N5. The summer delete date.** Recommended: July 1, which the district can change. A contract may set a number of days instead. Either way, the "no limits apply" mark is not deleted by it (F3).
- **N6. Names for district administrators (revised, F5 and F8).**
  - Recommended now: **never**. The setting is dropped, so no function serves names and the counts view cannot be turned into a names view by a setting.
  - The other choice: keep a setting, off, which would need its own function and its own yes.
- **N7. The school administrator sees names.** As your decision says, with each view logged and the mark never shown. Confirm that logging each view is wanted.
- **N8. How long a share can last.** Recommended: you choose the date, 2 weeks by default, never past the end of the school year.
- **N9. Securly (#775 decision 23).** #775 proposed that a district using Securly turns MathMaster's own pass off ("one pass system per district"). Your decision 4 makes a second system an outbound connector for now. Recommended: the `hallPass` slot carries one-way records out only; "replace MathMaster's pass" is decided with a real district that asks.
- **N10. Pass history for the student.** Your decision says "a student sees their own". Recommended: this school year's list (date, period, minutes, emergency or not), with no counts against anyone and no comparison. #775 Q7 had left it out.
- **N11. After a hand-over (new, F6).** Recommended: a teacher's history is the passes taken under them, so a new teacher sees nothing from before they took the class. The other choice: the new teacher sees the whole year. That is "what happened in another teacher's class" unless an administrator shares it, which they still can.
- **N12. The mark at a new school year (new, F3).** Recommended: it stays in force, and the teacher is asked "Still applies?". The other choice, #775's "entered again each year", ends a protection on a date nobody chose.
- **N13. Telling an outside system about emergencies (new, F11).** Recommended: only to a connector that declares it needs it; off by default. The teacher's school email is sent in every record; confirm that is acceptable.
- **N14. One release to turn on the first district (new, F7).** Turning the pass on for the first district ever needs one Hosting release that sets `RESTROOM_PASS_MAY_ASK` true. After that, districts, schools and classes change with no release. Recommended: accept. It means no device asks the server about passes until you choose.
  - **What it costs after that:** every teacher's and student's Home, in every district, calls `restroomPassState` once after it draws, including districts with the pass off.
  - Each device keeps the answer for an hour, so that is about one call per person per hour of use. At a few thousand users that is a few thousand small calls a day.
  - If that matters, the answer can later ride on something the Home screen already fetches.
- **N15. How the district counts are cut (new, the audit's S6).** Recommended, in plain words: "The district view shows restroom passes in four-week blocks. A school's block appears once the four weeks are over, and only if at least 10 students, 3 classes and 2 teachers are behind it. The year's figure adds up the blocks that appeared. Nobody can choose other dates, so no one can work out a small group by comparing two figures."
  - The other choice, any dates you like, lets two overlapping figures be subtracted to show one class or one day.
  - The earlier rule, "once hidden, hidden for the year", would have hidden most schools after one holiday week.

---

## 14. What this lane changed

- This document.
- The mock-up pages and their pictures in `docs/plans/assets/restroom-pass/`: 11 static HTML pages, one stylesheet and 33 PNG pictures, loaded by nothing in the app. After the audit's read, the district administrator's counts page and the district settings page were redrawn (F5 and F8).
- The lane's status file, `docs/handoffs/lanes/restroom-pass.md`.

No app code, functions, rules, indexes, tests or build configuration. #775 and its branch were not changed or commented on.
