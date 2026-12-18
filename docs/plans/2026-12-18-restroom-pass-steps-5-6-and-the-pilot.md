# Restroom pass: what steps 5 and 6 need from the server, and what the smallest pilot still lacks

A design page for the owner, written on the lead's order of 2026-12-18. **Nothing here is built.** It reads the design (`docs/plans/2026-12-16-restroom-pass-district-design.md`, sections 5, 7, 9 and 12), the roles lane's plan (`docs/plans/2026-12-17-district-admin-build-plan.md` on `claude/lane-roles-district-admins`) and the road to January (`docs/plans/2026-12-18-done-and-left.md`) against the spine at `ae512cb4a`, which holds steps 1 to 4 with T1 to T4.

## In short

- **Step 5 (the hall pass slot) needs nothing new from the server.** It has no new function, input, answer field, rule or index. It adds a seventh connector slot, "hall pass", whose only choice is "none". With "none", no pass record leaves MathMaster and nothing extra is written. Building it now only reserves the slot. Whether to build it now, or with the first real hall pass connector, is yours. Either way, nobody sees a difference.
- **Step 6 (the administrator views) needs three new functions and one new answer field.** The functions are the three named in the design since 16 December: the school's passes, sharing a class, and the district's counts. Their exact inputs and answers are below, for your yes. The answer field is the teacher's "Shared with you" list. No new rule and no new index are needed: both indexes the views read are already in the file from step 2.
- **Step 6 cannot start yet.** It needs the roles lane's gates:
  - the district administrator's gate is built on that lane's branch, but not merged;
  - the school administrator role and its gate are not built anywhere.
- **The smallest pilot (one class in one district) needs neither step 5 nor step 6.** What it still lacks is all outside the pass's code:
  - steps 1 to 4 on main;
  - three deploys: the functions, the rules and the indexes;
  - three platform switches: stamping, the district on every sign-in, and the claim check;
  - one release that lets browsers ask;
  - the district's own switch;
  - one teacher turning on one class.
- **The claim check is the date that decides.** The road puts it on Tue 19 Jan at the earliest. The pass cannot start anything before it, unless you choose the narrower option in N1 (section 3.2). That option is a code change, not built.

## 1. Step 5: the hall pass slot ("none" only)

What the design asks (sections 5.2 and 5.3): the slot and its contract, with "none" only. The pass hands its record to the slot, and with "none" nothing is written. The outbox and the job that sends records wait for the first real connector (design function 14).

### 1.1 The named list

| Kind | New? | What | Who gains what |
| --- | --- | --- | --- |
| Server function | **None** | `sendHallPassRecords` (function 14) stays "later", with the first real connector | Nobody |
| Callable input | **None** | | Nobody |
| Answer field | **None** | | Nobody |
| Rule | **None** | `hallPassOutbox` is already closed to every browser (`allow read, write: if false`, step 2) | Nobody |
| Index | **None** | | Nobody |
| Changed shared code | Yes, no new name | `DISTRICT_SLOTS.hallPass = { key: 'adapter', label: 'Hall pass system' }`; `PLATFORM_DEFAULT_PROFILE.hallPass = { adapter: 'none' }`; `CONNECTOR_SLOTS.hallPass`, contract version 1: capabilities `passRecordsOut`, `emergencyFlag` and `transport`, all false or `none` in "none"; one operation, `sendPassRecord(record)`, whose "none" sends nothing and answers "not sent". No connector is added to the catalogue. | Nobody: every district is "none" |
| Changed store | Yes, no new name | When a pass starts, ends or is cancelled, the store asks the district's `hallPass` slot. With "none" it writes nothing: no outbox entry and no field on the request. | Nobody |

### 1.2 What it would hold, and its tests

- **Nothing leaves.** No outside address is added. `tests/platform/outboundServices.test.mjs` stays unchanged, and a test holds that, with "none", no outbox entry is written and no field is added.
- **The slot lists.** `tests/platform/districtProfile.test.mjs` and `tests/platform/districtConnectors.test.mjs` gain `hallPass`, each with its reason. No check is loosened.
- **Stored district records.** A district record stored without a `hallPass` section must read as "none". A test pins it, so no stored record needs a change.
- **The neutral record** (`functions/shared/hallPassRecord.mjs`) is already built and tested (step 1). Step 5 does not change it.
- **Decisions it leaves open:** N9 (Securly) and N13 (emergencies to an outside system). Step 5 sends nothing, so it answers neither.

## 2. Step 6: the administrator views and "Shared with you"

### 2.1 The named list

**New server functions** (named in design section 9 since 16 December; the exact inputs and answers below are new, for your yes):

| # | Function | Who may call it | Input | Answer (nothing else leaves) | Who gains what |
| --- | --- | --- | --- | --- | --- |
| 11 | `listSchoolRestroomPasses` | A school administrator of that school, through the roles lane's `requireSchoolAdmin(request, school)`. That gate also lets a district administrator of the district, and staff inside an entry into it, through. | `{ school, day }`: one school id, and one date of this school year (default today) | `{ school, day, outNow, passes, shares }`:<br>- `outNow`: who is out right now, each with the student's name, the class, the teacher and the start;<br>- `passes`: that day's passes, each with the student's name, the class, the teacher, the date, the period, the start, the end, the minutes, and pass or emergency;<br>- `shares`: the school's live shares, each with the class, the teacher and the end date.<br><br>Never the mark, a count or a tier. | The school administrator learns, with names, who in their own school used the pass, one day at a time. This is your decision "school administrators see their school". Each call would write one `adminAuditLog` line: who, which school, which day (N7, your yes still open). |
| 12 | `shareRestroomPassClass` | A school administrator of the class's school (`requireSchoolAdmin`) | `{ action: 'share', classId, teacherEmail, endsOn }` or `{ action: 'end', shareId }` | `{ shareId, endsOn }` or `{ shareId, endedAt }` | One teacher may read one class's history, read only, through `listClassRestroomPasses` (function 9, built), until the end date. Refused when:<br>- the teacher is not on the school's staff in the same district;<br>- the teacher is the class's own teacher;<br>- the date is past the end of the school year (the default is 2 weeks, N8).<br><br>It writes `restroomPassShares/{shareId}`, carrying its district from its first write, and one `adminAuditLog` line. |
| 13 | `getRestroomPassDistrictCounts` | A district administrator of the sign-in's own district, through the roles lane's `requireDistrictAdmin` | `{ block }`: the number of one finished four-week block, or `'year'` | `{ blocks, figures }`:<br>- `blocks`: the finished blocks, each with its number, start and end;<br>- `figures`: the design's 7.4 figures only: passes, emergency passes and the usual time out, by school, by period and by week. Each is rounded to 5, or "not shown", with the totals saying how many schools are not shown. | The district administrator learns counts with no names, under the 7.4 floors (10 students, 3 classes, 2 teachers). The one-class pilot shows nothing here. Each call writes one `adminAuditLog` line naming the block. |

**A new answer field on an existing function** (the same pattern as T1 to T4):

| Function | Field | What it holds | Who gains what |
| --- | --- | --- | --- |
| `restroomPassState`, the teacher's answer only | `sharedWithMe: [{ classId, className, endsOn }]` | The classes shared with this teacher that have not ended, in the sign-in's own district. Present only when one exists; otherwise the answer is exactly what it is today. | The teacher learns which classes were shared with them, each class's name, and the end date. Their history already comes through function 9. The student's answer does not change. |

The alternative is a fourth new function, for example `listRestroomPassSharesWithMe`. I recommend the field: it adds no name, and the teacher's start already asks `restroomPassState`.

**The log lines.** That functions 11 to 13 write one `adminAuditLog` line per call is N7's recommendation (design 13.3). Your yes to it is still open.

**Rules: none new.**
- `restroomPassShares` stays closed to every browser (`if false`), as built in step 2. Every share is read on the server.
- The school and district views read on the server only.
- No rule reads the school administrator role (the roles lane's plan, section 5, point 4).

**Indexes: none new.**
- The school's passes read `restroomPassRequests` by district, school and start time.
- The district's counts read them by district and start time.

Both indexes are already in `firestore.indexes.json` from step 2. The share lookups compare equal values only (district, class, teacher), which needs no index of its own. If the emulator asks for one when step 6 is built, it comes back to the lead before it is added.

**Existing code that changes, and is the roles lane's, not this lane's:**

| What | Where it stands on 18 Dec |
| --- | --- |
| `requireDistrictAdmin` and the named lists (`districtAdminGates`) | Built on the roles lane's branch (`7ea7bfd1`), passed by the first audit, **not merged**. It waits behind slice R (#811), step 30 of the road, week of 19 Jan. |
| `requireSchoolAdmin`, `schoolAdminOf`, the `schoolStaff` sign-in, `setTeacherAccess` appointing a school administrator, `ROLE_SWITCHES.schoolAdmins` | **Not built anywhere** (the roles lane's plan, section 5) |
| `classes/{id}.school`, set by `saveClass` behind `SCHOOL_SWITCHES.records`, and a pass for existing classes from a list a person confirms | **Not built** |
| `listDistrictSchools` (the roles lane's F8) | **Not built** |

Functions 11 and 12 join `requireSchoolAdmin`'s named list. Function 13 joins `requireDistrictAdmin`'s. The pass writes no administrator check of its own.

### 2.2 Words to repeat to you (the roles lane's D4)

"With 'all schools' on, a pass started in a class that has no school yet is seen by its teacher and counted for the district, but no school administrator ever sees it." A pass records its class's school when it starts (`school`, built in step 2). A class given its school later does not change the passes it already has.

### 2.3 The screens (no new name; each in its own later chunk)

- **The school page:** today's passes with names, who is out now, and the shares, with Share and End share.
- **The district counts page:** a list of the finished blocks, and the figures.
- **"Shared with you":** a short list in the strip's More, with each end date. It opens the shared class's history.

None of these joins a first load (design section 11).

### 2.4 Tests, at least

- The 7.4 oracle against the real function 13: the blocks and the year's sum, with no figure, and no difference between two figures, revealing a small group.
- No mark, count or tier in the school view.
- A share ends on its date and at End share.
- A teacher of another school, or of another district, cannot be shared to.
- Every view writes its log line.
- The teacher's answer gains `sharedWithMe` only when a live share exists, and only for that teacher. Its keys are pinned, and the student's answer is unchanged.

## 3. The smallest pilot: one class in one district, after step 4

### 3.1 What it still lacks, in order

| # | What | Where it stands on 18 Dec | Whose |
| --- | --- | --- | --- |
| 1 | Steps 1 to 4 with T1 to T4 on main | On the spine at `ae512cb4a`, not on main, and not in the first release (road, "Not on this road") | Your pull request |
| 2 | Deploy the pass's functions and its nightly job | Code only | Your release |
| 3 | Deploy the rules (the eight collections; since step 4, every pass read checks the sign-in's district) and the indexes | Files only. Takes effect only through your release tool | Your release |
| 4 | `stampNewWrites` (road step 16, R1, before Tue 5 Jan) | The switch change is not built | Your yes |
| 5 | `issueDistrictClaim` (road step 18, R2), then label existing accounts and backfill (steps 21 and 22), and teachers reload (step 23) | The switch change is not built. Until a person's sign-in carries its district, the rules let them read no pass record, and the strip and card stay off | Your yes |
| 6 | `claimRequired` (road step 29, **Tue 19 Jan** at the earliest) | The switch change is not built. Until it is on, `restroomPassAvailable` says the pass is unavailable everywhere | Your yes |
| 7 | One Hosting release with `RESTROOM_PASS_MAY_ASK` and `RESTROOM_PASS_TEACHER_MAY_ASK` true (N14) | Both false, held equal by a test | Your yes |
| 8 | The district's switch and `schoolsOn: 'all'`, for tx-desoto in `functions/shared/districtProfileData.mjs` | Not set (off). Changes only by a reviewed release; the operator script refuses that district by design | Your yes, on the district's written request |
| 9 | The pilot class's own records carry the district: the class, each student's roster row, and the teacher's and students' sign-ins | Depends on items 4, 5 and the backfills. The pass refuses a class whose three districts do not agree ("This class cannot use the restroom pass yet") | Staff check: readiness line 15 READY |
| 10 | The class's period named as the bell schedule names it ("Period 1" to "Period 8"), with that day's times known | A fact to check for the chosen class. Without it the window is "times unknown": the timer is off and the teacher decides each request, which still works | Staff check |
| 11 | One teacher turns one class on, with its limits | Built (step 4, the class settings) | That teacher |

**Not needed for the pilot:**
- **Step 5:** with no connector, no record leaves.
- **Step 6:** one class shows nothing in the district counts (7.4), and no school administrator exists yet.
- **Step 7:** the operator script is built; the settings screens come later.
- **A class's school:** `schoolsOn: 'all'` needs none.

### 3.2 The one choice that moves the date (N1)

The pass is available only with both stamping and the claim check on (`restroomPassAvailable`, step 1). On the road, the claim check comes on Tue 19 Jan at the earliest.

- **Recommended:** keep it, and pilot after 19 Jan. No code changes.
- **The narrower choice (N1, offered since 16 Dec):** the pass alone refuses any sign-in that carries no district. It could then start once items 4 and 5 are done, before 19 Jan.
  - This changes `restroomPassAvailable` and the store's district check: a code change, with its own tests and its own yes.
  - The rules already refuse a sign-in with no district on every pass record (step 4), so the browser side needs nothing.

### 3.3 What the pilot runs on, by default, unless you say otherwise

- **#775's open questions (design 13.1 and 13.2):** the recommended defaults. Emergency with one confirm and no cap; numbers only in the line; the gentle nudge as a class setting; no weekly limit in the first two weeks; no pausing; no pattern evidence.
- **"Today is different"** uses the device's date (the lead's ruling, 2026-12-18).
- **At the bell, nothing closes by itself.** A request still waiting when the period ends stays waiting, and Approve refuses it. The nightly job closes it that night. That is today's behaviour, pinned by tests. The closed-at-the-bell change (S18 and S27) is not approved. Pilot teachers should be told.
- **The campus administrator's questions** (#775 §16; step 0 of the design's build plan) are not recorded as answered.

## 4. What this page changed

- This page.
- `docs/plans/2026-12-18-restroom-pass-turning-on-one-district.md`: step 4 is now recorded as on the spine with T1 to T4, the gap R-CLOSE closed is recorded, and the page points here.
