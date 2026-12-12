# District platform: decision log

**Date:** 2026-12-09
**What this is:** every open question from the tenancy design (Q1–Q12), the plug-in inventory (D1–D8) and the phase-2 report (its eight "decisions needed"), each either decided or handed to the owner with a recommendation.

**Who decided:** the owner delegated the engineering and strategy questions to the platform's lead engineer on 2026-12-09. Every entry in sections 2 to 4 is marked **decided (delegated by the owner, 2026-12-09)**. The owner can overturn any of them; each entry says what that would cost.

**Not delegated:** five questions are legal, commercial or about students' privacy. They are in section 1, each with a recommendation the owner can accept or decline in one line, and a note on how the code is built so that either answer is cheap.

**The rule used to choose:** when two options were close, the one that keeps the most doors open won. "Reversible" below means what it would cost to change the answer later.

---

## 0. Summary

### Decided by the owner on 2026-12-10 (section 1, and section 7 for the full list)

The owner was shown every question on `docs/commercial/owner-decisions.md` with a recommendation for each and answered "accept all" (2026-12-10, in the previous lead's session; the second lead read that transcript before recording this). The five below are therefore **decided as recommended**, with one number changed: deletion is a 30-day wait, not 60.

| # | Question | Recommendation, in one line |
| --- | --- | --- |
| Q1 | Whose account is the platform administrator | A company-owned account with a hardware key, before any second district signs. |
| Q2 | Business timing | Promise no second district a start date earlier than the day isolation is enforced; a separate copy of the platform is the bridge if one must start sooner. |
| Q4 | Platform staff access to student data | No standing access: one district at a time, every entry written to that district's own log, access ends by itself; a district may require its approval each time. |
| Q11 | Contracts, retention, deletion | Sign the standard national agreement (Texas version) with each district; export on request; delete within 60 days of contract end and confirm in writing. Counsel to review. |
| Q9c / D2 | Which features are product, paid or district-only | Core and the discipline tracker included; each connector to a district's outside system is a paid option; nothing is "one district only". |

### Decided (sections 2 to 4)

| # | Decision, in one line | Reversible? |
| --- | --- | --- |
| Q12 / D1 | The current district's permanent id is `tx-desoto`. It is a label, never read for meaning. | Free until the first record is stamped; a full rewrite after. |
| Q3 | Each district's library, test question bank and modeling labs are its own. A shared library is a separate collection districts copy from, later. | Cheap toward sharing; sharing cannot be undone. |
| Q5 | New student accounts get an opaque generated id (`s-` + 20 characters). Existing accounts keep theirs. | Free until the first new-style account; then permanent for those accounts. |
| Q6 | Several district admins per district; they may appoint others in their own district; no campus admin in version 1, but every class and student carries its school from the start. | Cheap (a policy table). |
| Q7 | One person, one district in version 1. A move between districts is a new account. The "active district" mechanism is the path to more later. | Cheap to widen later. |
| Q8 | A district's sign-in address is `/d/{name}`; the name is an alias that can change; a class code is the fallback; no public picker. | Cheap (aliases). |
| Q9 (engineering half) | Every district-specific feature is a switch or a connector, off for a new district until its profile turns it on. | Cheap. |
| Q10 / D8 | Texas standards only for now, as content. No program logic may assume Texas; the standards set is a profile setting. | Cheap now; expensive if logic starts assuming Texas. |
| D3 | Google Classroom is a connector, not core. The platform default stays "no LMS". | One line. |
| D4 | One extension per district, built from its profile. `extensions/mathmaster` is the survivor; `extensions/teams-sync` gets no new work. | Cheap. |
| D5 | The discipline tracker works with no district form. The form is an optional setting of the tracker. | Cheap. |
| D6 | A callable for a switched-off feature refuses (`failed-precondition`); a scheduled job does nothing. Confirmed. | One function. |
| D7 | The platform edits connectors, capabilities and switches. A district's own admin may edit its policy settings, and nothing else. | Cheap before the screen is built. |
| R4 | The classification of the collections and functions the tenancy table did not name is confirmed as recorded. | Cheap until stamping. |
| R5 | Which function is behind which switch is confirmed as recorded; "Message a family" is core and only its text channel is behind `familyMessaging`. | One table. |
| R6 | The count of direct database calls stays a measurement until server enforcement starts, then becomes "may only go down". | Free. |
| R7 | A district's short name is a field of its profile, not worked out from its full name. The combined extension is composed per connector when a second messaging vendor exists. | Cheap. |
| R8 | Yes: from merge on, a change that adds a collection or a function must say whose it is. | One test. |
| R9 | The field on a record that says whose it is, and the claim, is `district`, not `districtId` (which already means a student's district-issued number). | Free until the first stamp. |

(R1, R2 and R3 of the phase-2 report are D6, Q12 and Q3.)

---

## 1. For the owner: recommendations

Each can be answered "accept" or "decline". None blocks the build queue: the code is being built so that either answer is a setting or a short list, not a redesign.

### Q1. Whose account is the platform administrator

**Recommendation.** Create an account the company owns (not a district's) and make it the platform administrator before a second district signs. Protect it with a hardware security key. The current administrator's district account becomes an ordinary admin of its own district.

**Why.** Today the one account that can do everything belongs to a customer district's Google Workspace. That district's IT staff can reset its password or suspend it. With one district that risks that district's own data. With two it is a path from one customer's IT department into another customer's student records, and a suspended account leaves the platform with no administrator.

**If you decline.** The platform keeps working for one district. No second district should be onboarded.

**Built so either is cheap.** The administrator will be a short allow-list in code, not one constant. Adding the company account is a one-line change and a deploy; nothing else moves. Nothing in the data track depends on which account it is.

**What only the owner can do.** Choose the domain and create the account.

### Q2. Business timing

**Recommendation.** Do not promise any second district a start date earlier than the day isolation is enforced and tested with a made-up second district (item 22 of the priorities). If a district must start sooner, give it its own separate copy of the platform (its own Google project) as a bridge, and move it in later.

**Why.** Until enforcement is on, a single forgotten check would show one district's students to another. A separate copy cannot leak that way. It costs a second deployment to look after, which is acceptable for one district and not for ten.

**Built so either is cheap.** The platform already runs from one district profile per deployment, so a separate copy is a profile and a deploy, with no code branch. Because every record will carry its district id, records from a separate copy can be merged into the shared platform later without renaming anything.

### Q4. Platform staff access to student data

**Recommendation.** Platform staff have no standing access to any district's students. To help a district, a platform administrator enters that one district; the entry is written to that district's own audit log, where its admin can see it; the access ends by itself after a set time. A district that wants more can require that its own admin approves each entry first.

**Why.** Districts' privacy agreements allow a vendor's staff to touch student data only to provide the service, and expect a record of it. "One district at a time, logged where the district can see it" is the lightest arrangement that meets that. Approval-each-time is safer still but slows support when a teacher is stuck mid-lesson, so it is offered as a district's choice, not forced on all.

**If you decline** (for example: approval every time, for every district): it is the same mechanism with the stricter mode as the default.

**Built so either is cheap.** The access mode is a field of the district's record (`audited` or `approvalRequired`), read by the one function that lets an administrator enter a district. The rules never contain an identity that can read every district, whichever mode is chosen.

### Q11. Contracts, retention, deletion

**Recommendation.**
1. Use the standard national student data privacy agreement in its Texas version with each district, through the Texas Student Privacy Alliance, instead of writing a new contract per district.
2. Promise two things in it: a district can have all of its data exported at any time on request; when a contract ends, its data is deleted within 60 days and the deletion is confirmed in writing.
3. Offer separate storage only as a priced option.
4. Have counsel review all of this before the first signature. The periods and the wording are a legal matter; the list above is an engineering view of what is practical to honour.

**Why.** Districts in Texas increasingly ask for the standard agreement by name and many will sign nothing else. Export and deletion are asked for in almost every one. Promising them is only honest once the tools exist, so they are in the build queue (priorities, items 25 and 26) and neither exists today.

**Built so either is cheap.** Export and purge are driven by the same list that says which collections belong to a district, and by the district id on each record. A different retention period is a number in the district's record. Separate storage remains possible because every record carries its district (see the strategy document, "own storage or region").

### Q9 (commercial half) and D2. Which features are product, paid or district-only

**Recommendation.**
- **Included for every district:** everything that is core (lessons, practice, My Math Path, secure tests, grading, Live Challenge, teacher tools, "Message a family" by email), sign-in with Google or ID and PIN, rosters kept by hand, and the discipline tracker.
- **Paid options, per outside system:** gradebook sync and what rides on it (the student gradebook card, attendance, failure notices), family texting through a district's messaging system, Google Classroom or another LMS, single sign-on, automatic rostering.
- **District-only:** nothing. If one district pays for something to be built, it is built as a connector or a switch and can be sold to the next district.

**Why.** Connectors are where the real per-district cost is: each outside system has to be built, watched and fixed when the vendor changes a page. Core costs the same however many districts use it. The discipline tracker needs no outside system and is the kind of thing a sales conversation remembers.

**Built so either is cheap.** Every item above is already a switch or a connector in the district's profile, so "included" or "paid" is a commercial fact about which switches a district's profile has on. No code knows a price. Engineering has decided only that each is switchable (Q9 below).

---

## 2. Tenancy questions

### Q12 (and D1). The permanent id of the current district

**Decision.** `tx-desoto`. Status: **decided (delegated by the owner, 2026-12-09)**.

**Options weighed.**
1. `tx-desoto`: a short readable name.
2. The state's own district number.
3. A random id with no meaning.

**Why.** The id appears in every log line, every console query and every support conversation for the life of the platform, so a readable one saves real time. The danger of a readable id is that code starts reading meaning out of it ("starts with `tx`, so Texas"), and that a district that renames or merges is stuck with an old name. Both are answered by a rule, which is now tested: **the id is a label and nothing reads meaning from it.** The state, the state's district number, the display name and the sign-in address are separate fields of the district's record and can all change; the id never does. A state number was rejected because it ties the id to one state's numbering and to an outside body that can renumber. A random id keeps slightly more doors open but costs readability every day, to protect against a rename that the rule above already makes harmless.

**Format for every district id:** lowercase letters, digits and hyphens; given by the platform, never by the district; never reused.

**Reversible?** Free today: nothing stores the id. From the first stamped record it is permanent in practice: changing it means rewriting every record and every user's sign-in claims, the same size of job as the first backfill.

**Changed to match.** `functions/shared/districtProfileData.mjs` no longer calls the id provisional; a test holds that no program file takes a district id apart.

### Q3. Who owns the libraries and question banks

**Decision.** Each district's assignment library is private to it. `examQuestionBank` and `modelingLabDefinitions` belong to the district whose teachers wrote them. A shared MathMaster library, when there is one, is a separate read-only collection that the platform publishes and a district **copies from**; a district's copy is then its own. Status: **decided (delegated by the owner, 2026-12-09)**.

**Options weighed.** (1) District-owned, shared library later by copying. (2) Platform-owned banks every district reads and any teacher edits, as today. (3) Platform-owned with per-district overlays.

**Why.** These collections hold answer keys, and today any teacher can edit them. Shared, one district's teacher could change or read another district's test. And the door only opens one way: something private can be published later by copying it; something shared cannot be made private again once another district has built on it. Copying, not linking, means a platform update never changes a test a district has already given.

**Reversible?** Toward sharing: cheap, a new collection and a copy tool. Away from sharing: not possible in practice. That is the reason for this choice.

**Changed to match.** The inventory classifies both as a district's; nothing is "undecided" any more. The undecided scope stays in the inventory's vocabulary for the next new collection whose owner is unclear.

### Q5. Account ids for new students

**Decision.** A new student account gets an id the platform generates: `s-` followed by 20 lowercase letters and digits. It means nothing. The number the district gave the student is stored as a field (`sisStudentId`) from the first write. No existing account is renamed. Status: **decided (delegated by the owner, 2026-12-09)**.

**Options weighed.** (1) Opaque generated id. (2) Readable `{district}.{number}`.

**Why.** A district's number gets mistyped, reissued and changed. Baked into the account's id it also lands in the sign-in identity, the logs and the Classroom links, and cannot be corrected without orphaning the student's history: the platform has lived this once already (`docs/STUDENT_DISTRICT_ID.md`). An opaque id makes the number an ordinary correctable field. It is also what every rostering standard expects: the outside system's id is something you look up, not something you are.

**Reversible?** Free until the first account is created this way (it is behind item 15, not built). After that those accounts keep their ids for good; the format for later accounts can still change.

### Q6. District admins

**Decision.** A district may have several admins. The platform appoints the first; a district admin may appoint and remove teachers and other admins **in their own district**, and every such change is written to the district's audit log. There is no campus-level admin in the first version, but every class and student record carries its school from the day stamping starts, so one can be added later without touching old records. Status: **decided (delegated by the owner, 2026-12-09)**.

**Options weighed.** One admin per district; several appointed only by the platform; several who can appoint each other; campus admins from the start.

**Why.** One admin is a single point of failure the day that person is ill or leaves. Making the platform appoint every admin turns the company into a help desk for every staffing change in every district. Campus admins are a real need in large districts, but a new kind of permission is expensive to get right and nobody has asked yet; carrying the school id now is the cheap part that cannot be added afterwards without a backfill.

**Reversible?** Cheap. Who may appoint whom is one policy table (`rolePolicy.mjs`).

### Q7. People in two districts

**Decision.** In the first version one person belongs to one district. A student or teacher who moves between two customer districts gets a new account in the new one. Status: **decided (delegated by the owner, 2026-12-09)**.

**Options weighed.** One district per person; membership of several from the start.

**Why.** Membership of several districts touches every permission check, and the only people who need it in year one are platform staff, who are already handled by "one active district at a time" (Q4). That same mechanism, a person's sign-in carrying one active district with a controlled switch between them, is exactly what a shared-services teacher would use later. So the door is open and nothing is built for it. A student's record following them to a new district is a data-sharing act between two districts and belongs with export (Q11), not with sign-in.

**What this must not foreclose.** No new collection may be keyed by a person's email alone on the assumption that an email means one district. New identity records are keyed by district and identity together (strategy document, "SSO").

**Reversible?** Cheap to widen later; nothing has to be undone.

### Q8. How students reach their district's sign-in

**Decision.** Each district has a sign-in address of the form `/d/{name}`. The name is an **alias** kept in the district's record: a district can have several, they can change, and each points at the permanent id. A class code is the fallback for a student who arrives at the bare address (codes are unique across the platform, so a code identifies the district), after which the device remembers. There is no public list of districts to pick from. Until a second district is live, the bare address keeps meaning the current district, so nothing changes for it. Status: **decided (delegated by the owner, 2026-12-09)**.

**Options weighed.** A path (`/d/name`); a subdomain (`name.mathmaster…`); a picker.

**Why.** A path works today with no certificates, no DNS and no change to Google sign-in's list of allowed addresses. A subdomain or a district's own web address is the same idea with more setup, and because the name is an alias, either can be added later as one more alias for a district that wants its own branding. A picker publishes the customer list and invites a student to choose the wrong district.

**Reversible?** Cheap. Aliases are data; adding subdomains later removes nothing.

### Q9 (engineering half). District-specific features

**Decision.** Gradebook sync, the student gradebook card, the attendance mirror, failure notices, family messaging and the discipline tracker each stay a switch in the district's profile, off for a new district until its profile turns it on, and refused by the server when off. Anything that talks to an outside system goes through a connector. Which of them is included or paid is the owner's (section 1). Status: **decided (delegated by the owner, 2026-12-09)**.

**Why.** It is the only arrangement under which the commercial answer can change without a code change.

**Reversible?** Cheap. Moving a feature into core is deleting its switch.

### Q10 (and D8). Texas only

**Decision.** For now the platform's content is aligned to Texas standards only, and no work is spent on another state's. But Texas is treated as **content, not logic**: the standards set is a setting in the district's profile (`standardsSet`, today `tx-teks`), a district's state is a field, and program logic may not assume either. Status: **decided (delegated by the owner, 2026-12-09)**.

**Options weighed.** Texas forever; build a multi-state standards model now; Texas now with the assumption kept out of logic.

**Why.** There are roughly 1,200 districts in Texas; the first years of growth do not need another state. A multi-state model built before a second state's content exists would be a guess. What would be expensive later is not missing content but Texas baked into logic: a grading rule keyed to a STAAR category, a report that assumes TEKS codes have a certain shape.

**What this means for new work.** A piece of content names the standards set it is aligned to. A screen takes its wording for standards from the content. This is a rule for new code, enforced in review today; the strategy document lists the check to add.

**Reversible?** Cheap now. It gets more expensive with every module that assumes Texas, which is why the rule starts now.

---

## 3. Plug-in decisions

### D1. The district id

See Q12.

### D2. Product, paid or district-only

Not delegated. See section 1. The engineering half is Q9.

### D3. Is Google Classroom a connector or core

**Decision.** A connector, filling the `lms` slot. The platform default stays "no LMS": a new district gets Classroom because its profile says so. Status: **decided (delegated by the owner, 2026-12-09)**.

**Why.** Districts that use Canvas or Schoology exist in Texas, and the standard way to connect to those (LTI 1.3) is a second filling of the same slot. If Classroom were core, every Classroom screen would have to be un-assumed later. As a connector, the cost today is that the Classroom screens need their gates (priorities, item 18) before a district without Classroom is onboarded.

**Reversible?** One line to make it the default for new districts if every customer turns out to use it.

### D4. The two TEAMS extensions

**Decision.** One extension per district, written by the build script from the district's profile. `extensions/mathmaster` (the combined one) is the line that continues. `extensions/teams-sync` gets no new features and is deleted once it is confirmed that no classroom has it installed. Status: **decided (delegated by the owner, 2026-12-09)**.

**Why.** Two near-identical extensions mean every fix is made twice or, worse, once. The combined one already carries everything the other does.

**One fact still needed, not a decision.** Which of the two is installed on teachers' machines today. Until that is known nothing is deleted; the decision is only where new work goes.

**Reversible?** Cheap: both are still in the repository.

### D5. The discipline tracker without a district form

**Decision.** The tracker records incidents and messages families with no form at all. A district's Google Form is an optional setting of the tracker (the form's id, its fields and options), which moves out of program code into the district's profile. Status: **decided (delegated by the owner, 2026-12-09)**.

**Options weighed.** The form is part of the feature; the form is an optional setting; the form is a connector slot of its own.

**Why.** Requiring a form would make the tracker unsellable to a district that reports conduct some other way. A slot is the right shape only when there are two different systems to post to, and today there is one form. A setting is the smallest thing that removes the district's form from the code, and it can be promoted to a slot the day a district wants incidents posted to its student information system.

**Reversible?** Cheap. Setting to slot is the usual path.

### D6. What the server does when a feature is off

**Decision.** A callable behind a switched-off feature refuses with `failed-precondition` and the sentence "This is not turned on for your district.", after it has checked who is calling and before it reads or writes anything. A scheduled job behind one does nothing and says nothing. Status: **decided (delegated by the owner, 2026-12-09)**; this confirms what phase 2 built provisionally.

**Options weighed.** Refuse; answer empty.

**Why.** An empty answer looks like "no data", and a screen would show an empty gradebook where the truth is "your district does not have this". Refusing is also the safer failure: an old browser tab or an installed extension gets a clear error after a switch is turned off, where an empty answer could be taken as "nothing to send" by something that then clears its own state. Checking the caller first means a stranger learns nothing about what a district has switched on.

**Reversible?** One function (`requireDistrictFeature`).

### D7. Who may edit a district's profile

**Decision.** Two tiers, which will be two separate records so the database rules can enforce the line:
- **The platform only:** which connector fills each slot, a connector's facts and capabilities (for example whether extra-credit writes are allowed), and the feature switches.
- **The district's own admin:** policy settings (time zone, passing score, the names it uses for a term and for its gradebook, periods per day, the calendar).

Until the profile is a database record it stays a checked-in file changed by code review, which is stricter than either tier. Status: **decided (delegated by the owner, 2026-12-09)**.

**Why.** Capabilities are safety settings: one wrong value writes wrong grades into a district's official gradebook. Switches are commercial. Neither belongs in a district's hands. Policy values are the district's own business, and a platform that needs a support ticket to change a bell schedule does not scale past a few districts.

**Reversible?** Cheap until the editing screen exists (item 17). Moving a field between tiers later is a small migration.

### D8. Texas only

See Q10.

---

## 4. The phase-2 report's "decisions needed"

### R1. The refusal

See D6.

### R2. The district id

See Q12.

### R3. The question banks

See Q3.

### R4. Collections and functions the tenancy table did not name

**Decision.** Confirmed as recorded in `tests/platform/tenancy/tenancyInventory.mjs`, under one rule for now and later: **a collection whose documents are about a person, a class, a student or a teacher's own settings is a district's; a collection that describes the shared question bank or the platform's own health is the platform's; when in doubt it is a district's**, because a district collection is filtered and a platform one is not. So `pathBankReleases` and `pathContentReleases` are the platform's, and `authThrottle`, `oauthStates`, `classroomPushQueue`, the audit collections and the new `familyOutreachSettings` are a district's. The 11 platform functions and the 5 that run before a district is known are confirmed. Status: **decided (delegated by the owner, 2026-12-09)**.

**Reversible?** Cheap until records are stamped: it is a list. After stamping, moving a collection from platform to district needs a backfill of that one collection.

### R5. Which functions sit behind which switch

**Decision.** Confirmed as recorded in `functions/shared/districtFeatureGate.mjs`: the long-game notices setting under the student gradebook view; the teacher's outlook and "view as student" under gradebook sync; the case review's read of conduct records behind no switch. Added on 2026-12-09: **"Message a family" is core and behind no switch; only its text channel is behind `familyMessaging`** (section 5). Status: **decided (delegated by the owner, 2026-12-09)**.

**Reversible?** One table and a test.

### R6. Turning the direct-database-call count into a limit

**Decision.** Not yet. It stays a reported measurement until the change that first moves server code onto the district scope (priorities, item 11). In that change it becomes a limit that may only go down, set at whatever the count is that day. Status: **decided (delegated by the owner, 2026-12-09)**.

**Why.** A limit set today would fail every open change that adds one ordinary database call, before there is anything to use instead. A limit is fair only once the replacement is in use.

**Reversible?** Free.

### R7. Extension build details

**Decision.** (a) A district's short name, the word used in an extension's wording, is a field of its profile (`shortName`), not worked out by removing "ISD" from its full name. (b) The combined extension is assembled per connector, so a district with one gradebook vendor and a different messaging vendor gets both halves; this is built when a second messaging connector exists. Status: **decided (delegated by the owner, 2026-12-09)**.

**Why.** Working a name out of another name fails on the first charter network or county office. A field cannot be wrong in that way.

**Reversible?** Cheap.

### R8. Fail-closed tests for everyone

**Decision.** Yes. From the day this merges, a change that adds a collection, a rules block or a Cloud Function fails the suite until it says whose data that is, and a function that reads like a district feature must be behind a switch or say why not. Status: **decided (delegated by the owner, 2026-12-09)**.

**Why.** This is the only protection that does not depend on someone remembering. The cost is one line per new collection or function, and the failing test names the file and the line to add. It caught "Message a family" the day it merged, as intended.

**Reversible?** Delete one test. Not recommended.

### R9. The name of the field that says whose a record is (added 2026-12-09, found while building)

**Decision.** The field on each record, and the claim on each sign-in, is `district` (for example `district: "tx-desoto"`). It is not `districtId`. Status: **decided (delegated by the owner, 2026-12-09)**.

**What was found.** The tenancy design calls the field `districtId`. But on this platform "district ID" already means something else: the number a district gives a student. Teachers see it under that name, the code passes it around under that name, and the records kept when two student accounts are combined (`studentAccountMerges`) store that number in a field called `districtId`.

**Options weighed.** (1) Keep `districtId` and deal with the clash: rewrite the old merge records before they can be stamped, and live with one name meaning two things in the accounts code. (2) Give the new field a name of its own.

**Why.** With one name for two things, a backfill would overwrite a student's number in an audit record with the district's id, a query by district would skip those records, and every reader of the accounts code would have to work out which meaning a line has. A different name costs one constant today, because nothing has been stamped and no sign-in carries the claim. `tenantId` was rejected: it is the sign-in system's own word for separate user pools, which this design deliberately does not use.

**Reversible?** Free today. Permanent from the first stamped record, like the id itself (Q12).

**Changed to match.** `DISTRICT_FIELD` in `functions/shared/districtScope.mjs`; a test holds that it is not the name already taken. Where the tenancy design and earlier documents say `districtId`, read `district`.

---

## 5. Follow-up (c): does "Message a family" texting belong behind `familyMessaging`?

**Recommendation, and what was done.** Yes for texting, no for the rest.

- "Message a family" as a whole is **core**. An email leaves from the teacher's own mail and needs nothing from the district. Every district should have it.
- Its **text channel** goes out through the district's family messaging system (SchoolStatus today). A district without such a system cannot send one. So that one channel is behind the `familyMessaging` switch: the screen is not offered "Text", a draft has no text version, and the server refuses a send.

**Nothing changes for the current district:** its switch is on, so it is offered both channels exactly as before. The tests hold this both ways (the current district gets text and email; a district with the switch off gets email only and a refused text).

**One thing left for later.** "Message a family" keeps its own small table of district choices (`functions/shared/familyOutreachDistrict.mjs`: the time zone, the pass mark, what a family calls the gradebook). Those are the same facts the district profile holds. Folding that table into the profile is item 5d in the priorities.

---

## 6. What changed in the code and documents because of this log

- `functions/shared/districtProfileData.mjs`: the id is no longer provisional (Q12); `shortName` added (R7).
- `functions/shared/districtFeatureGate.mjs`: no longer provisional (D6, R5); `familyOutreach` excused with its reason.
- `tests/platform/tenancy/tenancyInventory.mjs`: the two undecided collections are a district's (Q3); the classification is no longer provisional (R4).
- `docs/plans/2026-12-08-district-platform-priorities.md`: provisional defaults removed; the data track (items 6 to 9) is back in the build queue; new items for export, purge and the outreach table.

---

## 7. Decided by the owner, 2026-12-10

"Accept all", to the recommendations on `docs/commercial/owner-decisions.md` (numbers are that page's). What that means for the engineering work:

| Page # | Decided | Where it lands |
| --- | --- | --- |
| 13 (Q1) | The platform's master account becomes company-owned, with a hardware key, before any second district. | The owner creates the account; the administrator allow-list gains it in a one-line change then. |
| 14 (Q2) | No start date for a second district before separation is switched on and tested with a made-up district; sooner means a separate copy. | Unchanged plan. |
| 15 (Q4) | No standing staff access: a logged, time-limited entry into one district, visible to its admin; a district may require approval per entry. | `staffAccess.mode` in the district's record (default `audited`); item 17. |
| 9, 20 to 23 (Q11) | The standard Texas agreement; export on request; **a 30-day wait, deleted on day 30, backups gone by day 60**; counsel reviews the whole folder. | `DEFAULT_PURGE_AFTER_END_DAYS` is 30 from 2026-12-10. |
| 19 (Q9, D2) | Core included for every district; every link to a district's outside system is a paid option; nothing is one-district-only. | Already how switches and connectors are built. |
| 10 | Build the step that deletes a district's sign-in accounts and stored files. | Built dry-run on the export lane; never run. |
| 5, 4 | An export is delivered as an encrypted archive to a place the district controls, password by phone. A deletion is run by the owner or one named person, a second person reading the dry run. | The operator's steps (export lane). |
| 8, 2, 30 | A new district gets the grade file export by default once its screen takes its words from the connector; a grade file never carries a student's name; the roster link stays report-only. | Connectors lane. |
| 1, 3, 6, 7 | The accessibility answers (dark-theme readouts lightened; the list beside the mastery wheel is its accessible version; three dialogs close on Escape when nothing is typed; the newer report is the buyer's after a human screen-reader test). | Accessibility lane. 1 and 6 change what is seen: each is its own small reviewed change. |
| 28, 31 | Copy-only AI buttons stay; code names stay the default in Live Challenge and the family notice says a teacher may show names. | No code change. |
| 29 | No price yet: measure what a district costs to run first. | A task for the lead to scope (strategy, area 11). |
| **12, then 11** | **Write the current district's record; then turn on the district stamp for new records.** These are the first two steps that write to production. | The owner's yes covers exactly these two, in this order, and nothing after them (no backfill, no claims). Neither is done. Each is a runbook handed to the coordinator: `docs/plans/2026-12-10-district-go-ahead-runbooks.md`. |

**Still needing the owner's own hands** (accepted, not done): a named person for deletions (4); the company account, domain and key (13); a contact email (16); what backups are on (17); where the database and files are located (18); both AI accounts on paid no-training terms (25); the ClassLink, Clever and Edlink conversations (26); the screen-reader reviewer (27); the lawyer (20 to 24, 31).

