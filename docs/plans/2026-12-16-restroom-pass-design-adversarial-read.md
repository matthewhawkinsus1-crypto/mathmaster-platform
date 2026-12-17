# The restroom pass for districts: an adversarial read of the design (2026-12-16)

The audit lane's read of `docs/plans/2026-12-16-restroom-pass-district-design.md` on `claude/lane-restroom-pass` at `d5e6c6178` (design only, no code), asked by the lead. It is read against the owner's conditions (district on every pass record from its first write, through the existing writer; behind an off switch; nothing on first load; a named list of new functions; rules only at his deploy) and his visibility decision (teacher: own class; school administrator: own school; district administrator: counts, no names; student: own; families: nothing). The code it names was read on the spine at `311c81322`. Nothing was built or run: these are findings for the lane, not a verdict.

Each finding says what is wrong, where the design says it, what in the code shows it, and the smallest change to the design.

## In short

The design is careful and most of its claims about the code are right. Thirteen things should change before it is approved. The five that matter most:

1. A pass record can carry a **guessed** district and still pass the design's guard (F1).
2. The "no limits apply" mark can be read off the pass record itself by the student, a shared teacher and a school administrator (F2).
3. Retention deletes the mark, in the summer and, in days mode, in the middle of the year (F3).
4. The nightly job as described runs for the current district only, and does nothing where the pass is off, so a second district's records, and any district's after it switches the pass off, are never deleted (F4).
5. The district counts can single out one class and its teacher, and can be differenced by date (F5).

## Findings

### F1. HIGH. "Carries its district" can mean a district that was guessed

- **The design** (4.1): the pass is available only while `stampNewWrites` is on, and `passStamper` refuses a record that comes back without `district`.
- **The code:** the stamp's district is `requestDistrict(auth)`. With `requestDistrictFromAccount` off (as shipped) that is `callerDistrictId(auth)` (`functions/shared/districtTenancy.mjs:441-452`), and a caller whose sign-in carries no district is read as **the current district's** unless `claimRequired` is on (`:284-289`). `issueDistrictClaim` is off as shipped, so today no sign-in carries one.
- **So:** with stamping on and nothing else, every pass is stamped the current district's, whoever wrote it. The guard checks that a district is present, not that it was known. In a second district whose accounts do not yet carry the label, each pass would be written with the first district's name: present, wrong, and exactly the record that "needs fixing later". This is finding A2's shape (a district decided by its own absence).
- **Change:** `restroomPassAvailable` also requires that the district is known and not assumed: the caller's sign-in carries it (`issueDistrictClaim` on and the claim present), or the request wrapper read it from the account's own record (`requestDistrictFromAccount`). And every writer checks that three districts agree before it writes: the stamp's, the class record's and the student's roster row's. A test writes a pass as a caller with no label and sees it refused.

### F2. HIGH. The mark can be read off the pass record

- **The design** (4.2): `restroomPassRequests` holds `countsTowardLimit`, `tier` and `notNowCount`, "for the teacher's screen". The student reads their own open request live through the rules (section 10). A shared teacher reads history through `listClassRestroomPasses`, a school administrator through `listSchoolRestroomPasses`. 7.1 says none of the three ever sees the mark.
- **Why it leaks:** a rule grants a whole document, never some of its fields. A `regular` pass with `countsTowardLimit: false` is a marked student's pass (emergencies and teacher-given passes have their own `kind`). So the student's own device holds the mark the design says they never see, and anyone who can open the browser's tools can read it. The two list functions leak it the same way unless each strips those fields, and the design does not say they do; the school view promises only that it "shows kind, never the mark".
- **Change:** keep `countsTowardLimit`, `tier` and `notNowCount` off the record the student can read (on the status record, or a teacher-only document beside the request). Name, in section 9, the exact fields each list function returns. A test builds a marked student's history and checks that the student's, the shared teacher's and the school administrator's answers are identical to an unmarked student's with the same passes.

### F3. HIGH. Retention deletes the mark

- **The design** (8.2, step 3): the nightly job deletes "every request and student status record whose school year has passed its `deleteOn`, or that is older than N days in `days` mode".
- **So:** the mark lives on the status record. In `days` mode with, say, 30 days, a student with a health need loses "no limits apply" a month after it was set, and is limited again with nobody having decided it. In `schoolYear` mode the same happens every July 1, silently.
- **Change:** separate the mark's life from the counts'. The weekly counts follow the retention setting. The mark stays until its teacher removes it, the student leaves the class, or the class ends; if it must end with the school year, the teacher is told and asked. Never by `days`. A test runs the job in `days` mode and checks the mark survives.

### F4. HIGH. The nightly job, as described, covers one district, and none that has the pass off

- **The design** (8.2): "`tidyRestroomPasses` runs nightly, once for each district (`withEachDistrict`, like `expireAskTeacherQuestions`)... It does nothing where the pass is off."
- **The code:** `expireAskTeacherQuestions` is `withEachDistrict("expireAskTeacherQuestions", undefined, ...)` (`functions/mathPathFunctions.js:1937`), and a list left out is `currentDistrictOnly` (`functions/lib/districtRequest.js:684`). Copied as written, the job runs for the current district alone. And a pass of the job only decides which district it stamps as; its queries find every district's records unless each query filters by `district` (that is what `scopeJobWalks`, off, is about).
- **Also:** "does nothing where the pass is off" means a district that turns the pass off keeps every pass record until its contract ends: the summer deletion never runs for it. The same holds if stamping is turned off again (F9).
- **Change:** the job is handed the list of active districts; every query in it names `district`; the retention step runs whether or not the pass is on (closing and board clearing may stop, deleting may not). Tests: two made-up districts with different retention, each deleted by its own setting and neither by the other's; a district with the pass switched off after a year of use is still emptied on its date.

### F5. HIGH. The district counts can single out a class, and can be differenced

The rule reused from the pilot report (round to 5, hide under 10 students) is the right start. This lane's reads of that report found what it does not cover, and the same gaps are here:

- **(a) One class is a row.** "No class, no teacher is ever a row", but a school where one class has the pass on is a school row about one teacher's class, and school by period is a single class meeting in most schools. The pilot itself is one class (section 12). A class of 25 clears "10 students". Add a second floor: a figure is shown only when it covers at least three classes of at least two teachers, as well as ten students.
- **(b) Dates.** The view takes dates (the audit line records "which dates") and the oracle is to hold "under every combination of filters". Two ranges that differ by one day give that day by subtraction, and a day in one period is one class meeting. Offer fixed whole weeks only, the same weeks for everyone, no free range.
- **(c) The median.** "The usual time out (median)" is one real pass's exact seconds. Round it to the minute and require at least ten passes as well as ten students.
- **(d) The other totals.** 7.4 says the district total leaves out hidden schools. The by-period and by-week figures must leave them out too, or the hidden school is the district's period figure less the shown schools'.
- **(e) Crossing the line.** A cell that reads "fewer than 10" one week and 10 the next says one more student took a pass that week. The pilot report's rule (a group that has been hidden stays hidden for the period of the report) should be stated here.
- **(f) Which students.** For "emergency passes" the ten must be students **with an emergency pass**, not students in the school. As written ("any figure about fewer than 10 different students") it can be read either way, and the other reading prints an emergency count about two children.
- **(g) Someone who holds exact numbers.** A school administrator sees their own school exactly, with names. In a district of two schools the district figure less their own is the other school's, to within the rounding; with several weeks it sharpens (the pilot report's third pass measured this: a holder of exact figures for a part recovers the rest). State who may hold both views, and hide the district total when exactly one school is hidden or shown.
- **`districtAdminSeesNames`:** see F10.

### F6. MEDIUM. A hand-over gives the new teacher the old teacher's history

7.1 gives the class's **current** teacher "that class's history this school year". After a hand-over in February the new teacher reads September to January, which is "what happened in another teacher's class" in the owner's words. The design chose the current teacher to stop the old teacher reading on, which is right; it does not say what the new teacher sees of the time before. Either the history a teacher sees starts at the date they became the class's teacher (the class record's `updatedAt` is not enough: it needs the hand-over date), or this is put to the owner as a question in section 13.

### F7. MEDIUM. The switch in the browser is a checked-in constant

- **The design** (11, 6.4): screens ask `laterScreenOn('teacher.restroomPass')` from `districtLaterScreens.js`, with `LATER_DISTRICT_SWITCHES.restroomPass: false`; staff turn the pass on for a district in the district's record.
- **The code:** `LATER_DISTRICT_SWITCHES` is a copy of the **current district's** switches, held equal to `districtProfileData.mjs` by its test, and compiled into the build (`src/platform/district/districtLaterScreens.js:27-31`). So turning the pass on in a district's record shows no screen: it takes a code change and a Hosting release, and the constant cannot say "on for district B, off for A", nor anything per school.
- **Also:** that module's own header says it must be imported by one later file only: "Imported by two screens directly it would become a new file, and every first load lists the files it may fetch later." The design imports it from two (the teacher's bridges, the student's row). That would add a file to the first-load lists, which section 11's own proof ("the lists of first-load files must match") then fails.
- **Change:** the screens learn whether the pass is on from the server, after Home has drawn (`restroomPassState` for the student; one field on what the teacher's bridges already fetch), and the constant is at most a build-wide "never ask" for today. Say plainly in 6.4 which step is a record change and which is a release.

### F8. MEDIUM. The named list of functions is not complete

The owner's condition is a named list before anything is built. Missing from section 9:

- what serves **names to a district administrator** when `districtAdminSeesNames` is on (function 13 "answers only the figures"). Either a named function, or drop the setting (N6's second choice, which F5 argues for);
- how **MathMaster staff change** `features.restroomPass`, `schoolsOn` and `keepRecords` "until the administrator screen exists": which existing tool, or a new one;
- how a **school administrator is appointed** (the roles design's `setTeacherAccess` would have to change; it is an existing function that changes, and belongs in the "existing functions changed" list);
- the **readiness report**'s new lines (4.1, 5.3, 8.2 each add one): a script, not a function, but it is a change to shared code that is not in 6.5's list of shared-file changes.

### F9. MEDIUM. "Emergency always works" against "every function refuses"

Every pass function asks `restroomPassAvailable` first and refuses when stamping or the switch is off. If either is turned off while a student is out, `markRestroomPassBack` and the teacher's Clear refuse, the board keeps "1 out", and the nightly job "does nothing". The design should say that functions which only **close** an open pass (back, clear, leave the line, the nightly close and delete) keep working when the pass is off, and only the ones that start something refuse.

### F10. MEDIUM. Queries by student id alone cross districts

The student's own reads and indexes 2 and 3 are by `studentId`; the deletion finds pass records with `where("studentId", "==", studentId)` and nothing else (`functions/accountsFunctions.js:2902-2910`). A student id is what a district types; two districts can hold the same one (the identity design of 2026-12-10 exists because of this). Then one student's history lists the other's passes, and deleting one deletes both. The deletion's query is existing code and every collection in its list shares the gap; but this is a new collection and the owner asked that nothing be retrofitted. Every by-student query in the pass's own functions also names `district`, and the design records that the deletion's shared query is not district-scoped, for the identity work.

Also for the deletion: `combineStudentAccounts` (`functions/accountsFunctions.js:3740`) is not mentioned. After a merge, passes written under the retired id are found by neither id's later deletion unless the merge moves or deletes them. Say which.

### F11. MEDIUM. What the neutral record tells an outside system

`emergency: true` and the approving teacher's email leave MathMaster in every record (5.1). How often a child takes an emergency pass is close to health information, and the design keeps the mark in for exactly that reason. Make `emergency` a field a connector must ask for, off by default, and say in 8.5 that a teacher's email is sent.

### F12. LOW. The board can show that someone skipped the line

A class's students read `outCount` and `maxOutAtOnce` (4.2). If a marked student goes at once (#775 decision 9, default kept) the count can pass the maximum, or rise with nobody having left the line, on every classmate's device. State that the board never shows more than the maximum and that a marked student's pass looks, on the board, like a teacher-given one.

### F13. LOW. `schoolYear` is stored, and the setting is "read when deleting"

8.1 says both that the setting is "read when deleting, not stored on each record" and that each record carries `schoolYear`, "set at its first write from `deleteOn`". A district that moves its date in March has records labelled by the old boundary. Say that the job decides from the record's dates and the setting of that night, and that `schoolYear` is only the index it searches by, or drop one of the two sentences.

## The design's claims about the code

Read on the spine at `311c81322`.

**Right:** `districtStampFor` and that it returns the record unchanged while `stampNewWrites` is off; `districtTenancy.mjs` lines 391 to 486 and the three conditions at lines 9 to 25; the two quoted lines (`classRewardStore.js:133`, `latePassStore.mjs:760`), word for word; `classRewardClassTeacher` at `firestore.rules:1297`, which asks the class's current `teacherOfRecord` against the verified email; the root administrator's browser read of `latePassUses`; `STUDENT_QUERY_COLLECTIONS` and that the deletion queries it by the `studentId` field; the pilot report's constants; the six connector slots; `DISTRICT_FEATURES` and `DISTRICT_FEATURE_FUNCTIONS`; `DistrictConnectorBridges.jsx` as its own chunk, mounted on every teacher screen; `WorkAtAGlance.jsx` fetched later by `StudentDashboardView.jsx`; the 8 KB allowance; `SCHOOL_SWITCHES.records` and `OUTSIDE_ID_SWITCHES.lookup`, both off; "no campus admin in version 1" (the roles design) and "per-school settings" under what must not be built yet (the schools design, S7).

**Wrong or incomplete:**

| Claim | What the code says |
| --- | --- |
| The nightly job runs "once for each district (`withEachDistrict`, like `expireAskTeacherQuestions`)" | That job runs for the current district only: its list is left out, which is `currentDistrictOnly` (F4) |
| The writer's district "comes from the caller's sign-in" | From the sign-in when it carries one; otherwise the current district is assumed, until `claimRequired` (F1) |
| `districtLaterScreens.js` "is imported only by later files", so two new importers add nothing | True of today's one importer; the module's header says a second direct importer makes it a new file that every first load lists (F7) |
| Turning the district's switch on is a change to its record | For the server, yes. The screens' switch is a constant in the build (F7) |
| `classRewardClassStudent(classId)` lets "a student of that class" read | It reads the student's single `classId`; a student placed in a second class (the memberships design) reads only the first. True today, worth one line |

## Not checked

The 33 pictures and 11 mock-up pages; #775 itself beyond the sections this design changes; the owner's open questions, which are his.

---

## Second read: the revision at `7f480d45b` (2026-12-17)

A short read of the difference `d5e6c6178..7f480d45b` only, asked by the lead: is each of F1 to F5 closed, and did the fixes open anything new. The new claims about the code were checked on the spine at `311c81322`; all of them hold (`callerDistrictId` and `accountDistrictId` at `districtTenancy.mjs:259-292`, `currentDistrictOnly` at `districtRequest.js:684`, `COLLECTIONS_THAT_STAY` in `studentAccountMerge.mjs:191`, `write-district-record.mjs` refusing a record that exists and differs, the pilot report's rule at `pilotReport.mjs:316`).

### F1 to F5

| | Closed? | Why |
| --- | --- | --- |
| F1, a guessed district | **Yes** | Availability now needs `claimRequired` on (or the pass-only check of N1, the same rule), so neither reader of a district can fall back to the current one; and every writer needs the stamp, the class and the roster row to name one district. See S1 for one consequence |
| F2, the mark read off the record | **Yes for the records.** One answer still differs: S2 | The student reads a ticket of five fields, none of which differs for a marked student; the count and tier fields are on the teacher-only status record; each list function's fields are named |
| F3, retention deletes the mark | **Yes for retention.** Two new ways to lose it: S3, S4 | The mark is its own record, outside retention, kept in force across the school year until the teacher answers |
| F4, the job's reach | **Yes for the list and the queries.** One condition unstated: S5 | Its own list of districts, every query naming `district`, deletion running with the pass off |
| F5, the counts | **Yes, all seven parts.** Rule 4 needs one more decision: S6 | Three floors, fixed weeks, the rounded median with ten passes, totals of shown cells only, no total under three shown schools |

F6 to F13 were read too and are closed as written, with S7 on F9.

### What the fixes opened

**S1. LOW. A button that is offered and then refuses.** The three-district check runs inside the writer. A student whose roster row is not stamped yet (a backfill missed it) is shown Ask to go and Emergency by `restroomPassState`, presses Emergency, and is refused. For Emergency that is the worst moment to learn it. `restroomPassState` should make the same three-district check for the caller and answer "ask your teacher in person" when it fails, and readiness should count the classes and roster rows that would be refused.

**S2. MEDIUM. `restroomPassState` returns "their count this week".** A marked student's passes never count. So after three passes their own screen reads 0 this week where a classmate's reads 3: the mark, shown to the student by the one function the F2 fix did not list. Section 9 says "no answer differs for a marked student" and gives function 1 this count in the same table. Either the student's count is of passes taken (the same for both), or it is not returned at all and the screen shows only what is left of a limit when a limit exists for that student. Add function 1 to the marked-and-unmarked test.

**S3. MEDIUM. The nightly job deletes a mark when "the roster row's class differs".** Two cases end a protection with nobody deciding:
- a student moved out of the class by mistake, or for a day, and moved back: the mark is gone the next morning;
- a student in two classes (the roster row's `classIds`; the reader is `classIdsOfStudent`, `functions/shared/rosterMembership.mjs:22`): the mark in the second class fails "the row's class differs" every night.

Use `classIdsOfStudent`, and do not delete on the first night: flag the mark "student no longer in this class" for its teacher and delete it after a stated wait (two weeks, say), or when the class ends.

**S4. MEDIUM. Combining two accounts drops the mark.** Pass records "stay with the retired account" (8.3). The mark is keyed by class and student id, so after a merge the kept account has none, and the student is limited again from that day. History may stay; the mark has to move to the kept id in the merge (or the merge's dry run must say "this student has a 'no limits apply' mark that will not carry over" and the teacher be told). The same for an open pass at the moment of a merge.

**S5. MEDIUM. The job's list is wider than the districts the server will run for.** The list is "every district that has a district record, in any status but purged". `withEachDistrict` gives no pass to a district the server does not know, logs it and fails the job at the end (`functions/lib/districtRequest.js`, its header and the `unknown` check). With `knownDistrictsFromRecords` off (as shipped) a district is known only if it is in the checked-in list, so a second district that exists only as a record gets no pass, and the job fails every night. "A second district is covered from its first day" is true only with that switch on. Either availability also requires the district to be one the server knows (then no pass record can exist that the job cannot reach), or the design says the job's reach depends on `knownDistrictsFromRecords` and readiness reports any district with pass records and no nightly pass.

**S6. MEDIUM. "Once hidden, hidden for the year" needs a place to live, and hides almost everything.**
- Where is "this cell failed in week 6" kept? It is not in the eight collections. Worked out again each time from the pass records, it changes when retention deletes them (`days: 30` forgets week 6 in week 11, and the cell prints again), which reopens the subtraction the rule closes. Kept, it is a ninth record, which belongs in sections 4, 8 and 10 and in the inventory.
- As written, any whole week below a floor hides the cell for the rest of the year. The first week of use, a holiday week and a testing week all fail the floors in most schools, so in practice every school is hidden by October and the view is empty. That may be acceptable, but the owner should be told it is the likely outcome. A narrower rule that still blocks subtraction: a range is shown for a cell only if the range passes the floors **and** so does every difference between it and the other two ranges; a week with no passes at all is not a failure.

**S7. LOW. Closing a pass with stamping off, where a connector is on.** F9's fix lets the closing actions work with the pass or stamping off because "they update records that already exist... never create one". 5.3 says the same transaction that ends a pass **adds** a `hallPassOutbox` entry when a connector is connected. With stamping off that is a new record with no district, which guard 3 refuses, so the close fails after all. Say that with stamping off the close goes through and no outbox entry is written (and what the outside system is then told), or that the entry reuses the district of the request it describes.

**Three smaller notes.**
- **The ticket's rule** grants the student "whose `studentId` it is". Until the rules enforce districts, two districts with the same typed student id read each other's tickets (class id and status). Availability already guarantees the sign-in carries a district, so the block can compare `resource.data.district` with the caller's own label now, rather than waiting for the general enforcement.
- **After the first turn-on, every Home asks the server.** `RESTROOM_PASS_MAY_ASK` true means every teacher's and student's Home, in every district, calls `restroomPassState` once after it draws, the districts with the pass off included. N14 says "no device asks until you choose"; it should also say what it costs after: one function call for each Home load, platform-wide. If that matters, the answer can ride on something the screen already fetches.
- **A hand-over while a student is out** (F6's fix): the open pass names the old teacher, who is no longer the class's teacher, and the new teacher's history starts with passes taken under them. Say that an open pass is read and cleared by the class's current teacher whatever its `teacherEmail`.

Nothing here reopens a condition of the owner's. S2 to S4 touch the mark, which is the part of this design with the most to lose.

## Third read, against the owner's five conditions (2026-12-17)

The design at `2640d7bce` on `claude/lane-restroom-pass`. A design only: the lane's own commits change files under `docs/` and nothing else. Nothing was run.

**Verdict: APPROVE WITH CHANGES.** S1 to S7 and the three notes of the second read are closed in the text. The four changes below are about what has moved on `main` and the spine since the design was written, not about the pass itself.

### The five conditions

| # | The owner's condition | Does the design meet it | Where |
| --- | --- | --- | --- |
| 1 | Every pass record carries its district from its first write, through the existing district writer | Yes. Every one of the eight record kinds is written only by a server function, through `districtStampFor`, with three guards: the pass is unavailable while stamping is off or a district could be assumed; the class, the roster row and the stamp must name the same district; a record that comes back without a district is refused. With stamping off, nothing new is created (a close is an update, and the outbox entry waits) | 4.1, 5.3 |
| 2 | Behind a switch that is off | Yes. Five levels, each off as shipped: the district's feature, a known district, the school list, the class, and a build constant that stops any device from even asking | 6.1 |
| 3 | Nothing added to the first load | Yes by design, and proved at each build step, not estimated: both starters sit inside files that are already fetched later, and a test walks the first-load files for any pass file | 11 |
| 4 | Any new server function shown as a named list first; rules take effect only on his deploy | Yes, with change 1 below. The list is in section 9 and is copied below. The rules are described, not written | 9, 10 |
| 5 | No pull request, merge or deploy without his yes | Yes. The page says so and the branch holds documents only | 12, 14 |

### The records (eight kinds, all new, all stamped with their district)

1. `restroomPassClassPolicies`: one class's pass settings.
2. `restroomPassBoards`: the live line for one class, numbers and random tokens only.
3. `restroomPassRequests`: one request and the pass it became. This is the pass record.
4. `restroomPassTickets`: what the student's own device reads while waiting or out.
5. `restroomPassStudentStatus`: one student's weekly count in one class. Teacher only.
6. `restroomPassMarks`: the "no limits apply" mark. Teacher only.
7. `restroomPassShares`: an administrator sharing one class's history with one teacher until a date.
8. `hallPassOutbox`: neutral records waiting to go to a connected hall pass system.

No browser writes any of them.

### The new server functions (fifteen names, for the owner's yes)

For the first build, thirteen: `restroomPassState`, `requestRestroomPass`, `leaveRestroomPassLine`, `markRestroomPassBack`, `listMyRestroomPasses` (student); `decideRestroomPass`, `saveRestroomPassClassPolicy`, `setRestroomPassStudentStatus`, `listClassRestroomPasses` (teacher); `tidyRestroomPasses` (nightly job); `listSchoolRestroomPasses`, `shareRestroomPassClass` (school administrator); `getRestroomPassDistrictCounts` (district administrator).

Later, each on its own condition, two: `sendHallPassRecords`, `loadStudentRestroomEvidence`.

Also new and not a server function: the operator script `scripts/set-district-restroom-pass.mjs`. Existing functions that change: `permanentlyDeleteStudent`, `combineStudentAccounts`, `setTeacherAccess`.

### The four changes

1. **The rules go in two files, and ride the next release.** Section 10 names `firestore.rules` only. While the draft file exists, a rules change goes into both files in one pull request, with the draft's manifest and both isolation tables regenerated (the promotion proposal's rule, which slice R follows). And "takes effect only when you deploy the rules" needs one more sentence for the owner: the release script deploys the rules whenever they differ from what is live, so once the eight blocks are on `main` the next release of anything carries them. They grant nothing while no pass record exists, but he should hear it.
2. **Line the administrator functions up with option A as it is now being built.** The owner chose option A on 17 December, after this design. Functions 11 to 13 and the change to `setTeacherAccess` should be gated by the roles lane's own gates (a district administrator of the request's own district, read from the sign-in's own label), each new administrator function should be on one of that lane's named lists, and `schoolAdmin` should be added to the staff roles there, not separately here. Step 6 already waits for the roles work; say which slices.
3. **One line of the function list still has the old wording.** Row 10 says the nightly job runs "for every district with a record". Section 8.2 was corrected to "every district the server knows" (S5). The list is what the owner approves, so it should say the same.
4. **The operator script should open the database the way the other operator tools do** (`scripts/lib/districtDataCli.mjs`, which checks the project first) and write the district's record through the existing district record writer. The design gives it a dry run, a fingerprint and a receipt, and does not say how it opens or writes.
