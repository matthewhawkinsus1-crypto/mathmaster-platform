# The outside-ids lookup (`outsideIds`): the collection, its rules and its life

**Date:** 2026-12-10
**Status:** design, **decided by the lead, 2026-12-10** (O1 to O9 as recommended, with the changes recorded in "Decided by the lead" below). Nothing here is built, no collection exists, no rule is changed. The pure module it stands on is built and tested: `functions/shared/outsideIds.mjs` (the key, the entry's shape, the checks).

## Decided by the lead, 2026-12-10

| # | Decision | Reason | The option not taken, and its cost |
| --- | --- | --- | --- |
| O1 | `outsideIds` is a **top-level collection of scope `district`**, stamped like any other; not under `districts/{id}` | The purge keeps `districts/{id}` and everything under it as "no student or teacher data", so student-linked outside ids stored there would outlive day 30 | Under the district's record: the purge and the export both changed to walk it, and the purge's promise re-argued (about a day, and a promise harder to check) |
| O5 | **Re-pointing a link is done in place and audited; the audit line names the key, never the outside id. The audit is enough: no second person** | A re-point moves no data and is undone by re-pointing back | A second person for each re-point: slower support for no data protection gained |
| O8 | **The permanent delete and the account combine learn about entries with the first roster district, not now.** No live function changes for a collection with no entries. A fail-closed test lands in the same change that first writes an entry (O8, "The test that must land with the first entry") | No change to live functions before it does anything | Changing them now: two live functions changed, the four test shards, for code that does nothing until a district has a roster |
| O9 | **A roster export carries random `mm-` ids issued at first export, kept in this lookup under system `mathmaster`. Never a fingerprint of a student number** | A fingerprint of a short number is reversed by trying every number | A keyed fingerprint: a secret per district that can never be rotated |
| Q4 | **A teacher's entry points at an email until teachers get opaque ids: accepted** (O3, "The one place an email is a target") | Teachers are found by email today; the key is never an email, so Q7 holds | Opaque teacher ids first: the identity work moved ahead of the first teacher link |

O2, O3, O4, O6 and O7 stand as recommended.
**Reads with:** `docs/plans/2026-12-10-rostering-and-gradebook-connectors.md` section 4 (why there is one lookup, why its key is a fingerprint: decided there, not re-decided here); the decision log Q5 and Q7; the strategy, areas 2, 3 and 4 (habit b: "outside ids are things we look up"); `docs/handoffs/lanes/connectors-rostering.md` "Needs the lead" item 10 (the ids a roster export carries).
**Written for:** the lead to decide, and the owner to read. The file names are for whoever builds it.

## The question

When another system sends MathMaster an id (a district's student information system naming a student, a class, a school or a course; later a sign-in provider naming a person; later still a learning-management system's launch), MathMaster must turn that id into one of its own records, every time, the same way, without ever using the other system's id as its own. The connectors lane designed the entry and its key as pure code. What is still open is everything about it living in the database: where it is stored, who writes it and when, how a wrong link is corrected, what the rules say, how it is stamped, exported and deleted, and which ids MathMaster hands out when a roster leaves the platform.

## What is already decided, and stands

From the connectors design (section 4) and the built module, kept as they are:

- **An entry has four parts:** the district, our own label for the system that issued the id (`sis`, `google`), the kind of thing it names in the standard's words (`org`, `academicSession`, `course`, `class`, `user`, `enrollment`), and the id exactly as issued.
- **Its key is a fingerprint:** `o1-` and the SHA-256 of the four parts. Only `outsideIdKey` in `outsideIds.mjs` may build it.
- **It points at our record by kind and id** (`{ kind: 'student', id: 's-…' }`), never by where the record is stored.
- **It is retired, never deleted and never quietly pointed elsewhere.**
- **The district's student number (`sisStudentId`) is not in it.** It is an ordinary, correctable field of the student.

## Decisions this design asks for

| # | Question | Recommendation |
| --- | --- | --- |
| O1 | Where the entries live | A top-level collection `outsideIds`, a district's, like `classes` |
| O2 | The document key, and why two districts or two systems can never share one | The fingerprint as built, plus a check on every create that a document already there holds the same four parts |
| O3 | What a document holds | Exactly the built entry; nothing added |
| O4 | Who writes, and when | The server only, through one store module; four kinds of moment, listed below |
| O5 | Making, correcting and removing a link, and what is logged | Create, retire, re-activate, re-point; each one line in the district's audit log naming the key, never the outside id |
| O6 | Rules and the tenancy inventory | `allow read, write: if false`, with emulator cases; inventory scope `district` |
| O7 | The stamp | Born carrying `district`; the stamp confirms it |
| O8 | Export and purge | Exported and deleted with the district by the existing walk; deleted with a student by the permanent delete |
| O9 | Ids a roster export carries | A random id per record, issued once at the first export and kept in this lookup under the system `mathmaster` |

Each is explained below with the options weighed.

---

## O1. Where the entries live

| | Option | For | Against |
| --- | --- | --- | --- |
| a | **A top-level collection `outsideIds`, scope `district`, each entry carrying `district`** (recommended) | It is an ordinary district collection, so everything built for those works on it unchanged: the stamp, the backfill's checks, the export and purge walk, the server guard of the enforcement design, the data map. The key already contains the district, and the field says it in plain view. | One more top-level name. |
| b | Under the district's own record: `districts/{id}/outsideIds/{key}` | The district is in the path, so isolation is by place. | **The purge keeps `districts/{id}` and everything under it** (`scripts/lib/districtPurge.mjs`, "the platform's record that this district existed … holds no student or teacher data"). Outside ids include every student's id in the district's own system, so they would outlive the contract. The export knows only `districts/settings` under the record and would need teaching. The district's record is the platform's to write (decision D7); a roster sync writing under it blurs that line. |
| c | One collection per system (`sisIds`, `googleIds`, …) | Smaller collections. | Six to eight places to get the same rule right, which is what one lookup exists to prevent. A new connector would mean a new collection, rules block and inventory entry. |

**Recommendation: (a).** Option (b) reads as safer and is less safe: the one tool that must delete a district's student-linked data on day 30 would skip it.

## O2. The key, and why it can never collide

The key is built by `outsideIdKey(parts)`: the four parts are checked (no part may be cleaned, guessed or empty), written as one JSON list (`["tx-desoto","sis","user","9877728989-ABF-0001"]`), and that text is fingerprinted.

- **Two districts cannot share a key.** The district is one of the four parts, so the text fingerprinted differs, and so does the fingerprint.
- **Two systems cannot share one**, for the same reason.
- **No join can be confused.** Because the parts are written as a JSON list, `("a-b", "c")` and `("a", "b-c")` are different texts. A key made by gluing the parts with a separator would not have this property; a separator that can also appear in an id is the classic way two ids meet.
- **A fingerprint collision is not trusted, it is checked.** SHA-256 collisions are not a practical risk, but the store's create runs in a transaction: if a document already exists at the key, its four fields must equal the four parts being linked, or the write is refused and logged as an error. That costs nothing (the transaction reads the key anyway, to refuse a second create).
- **No outside id ever appears in a path, a log line or an error message.** A student's number is often used as their id by districts, whatever the standard says.

**Options weighed and set aside** (the connectors design has the full table): a readable key made of the parts (an outside id in every path; `/` is allowed in an id and not in a key; ids issued in sequence crowd one part of the database); a random key with a search on the fields (two syncs at once can both create an entry for the same id).

## O3. What a document holds

Exactly what `outsideIdEntry` builds, and nothing more:

```
outsideIds/o1-3f9c…            (the key)
  district    tx-desoto        the same field every district record carries
  system      sis              our label for who issued the id
  kind        user             the standard's word for what it names
  outsideId   9877728989-ABF-0001
  record      { kind: student, id: s-4f0c… }
  status      active | retired
  linkedAt    2027-01-12T15:04:00Z
  linkedBy    the uid of the person, or the name of the sync ("roster-apply")
  retiredAt   only when retired
```

- **No names, no email, no student number.** An entry is about ids only. If a link needs explaining, the audit line explains it.
- **No history field.** The module refuses fields it does not know. History is the audit log's job (O5), which keeps the entry small and its checks exact.
- **`linkedBy` is a uid, not an email**, as the claims design's journals do.

**The one place an email is a target (decided by the lead, 2026-12-10).** A teacher's record is found by email today (`teacherDirectory/{email}`), so an entry for a teacher points at `{ kind: 'teacher', id: <the teacher's email> }`. This is the only place in the lookup where an email appears, and it is a **target, never a key**: the entry's key is the fingerprint of the four parts, and nothing is found by email through this collection. When teachers get opaque ids (with the identity work, priorities item 15), every teacher entry is re-pointed to the new id in the same migration that gives teachers their ids, one audited re-point per entry (O5), and from then on no entry points at an email.

## O4. Who writes, and when

**The server only.** One store module (say `functions/lib/outsideIdStore.js`) is the only code that reads or writes the collection; a test holds that no other file names it, as the inventory tests do for other server-only collections. Nothing in the browser can read an entry: a screen that needs to show a link asks a callable, which answers with our record and the system's label, not the outside id unless a person asked to see it.

The moments an entry is written, in the order they will be built:

| When | Who | What is written | Built with |
| --- | --- | --- | --- |
| A person links a roster class to one of ours, or maps a roster course to a MathMaster course | A district admin or the platform, in a linking screen | One `class` or `course` entry | "Linking", connectors lane Next item 6 |
| A roster report is applied | The apply step, as the sync | `user`, `class`, `enrollment`, `org` and `academicSession` entries for records it creates or matches | "Applying a report", item 8; the owner's go-ahead |
| A roster is exported in the standard's layout | The export, as `mathmaster` | One entry per exported record, issued once (O9) | Item 5's export, before it is ever shipped |
| A person signs in through ClassLink, Clever or an LMS launch | The sign-in callable | One `user` entry under the provider's label, made by a person or a roster first; sign-in itself never creates the link to a student | Identity work, priorities items 15 and 16 |

**What never writes one:** a report (it only reads, and says "would link"); the browser; a match by name; a match by email for a student.

**A rule for every writer:** a link is made only to a record of ours that exists and carries the same district. The store reads our record in the same transaction and refuses otherwise. That is what stops a link in one district pointing at another district's student even before the server guard is on.

**Added by the lead, 2026-12-11 (fail closed):** a record of ours that carries NO district (every record before the backfill) is refused for linking too ("that record has no district yet"), so the lookup cannot be used before the backfill is complete; the readiness report's backfill lines (`scripts/district-readiness.mjs`) are the check. Only the kinds that have a record today can be linked: a student (`grades/{id}`), a teacher (`teacherDirectory/{email}`, Q4) and a class (`classes/{id}`); every other kind is refused ("no record of ours of kind X exists yet") until its record exists. Built in `functions/lib/outsideIdStore.js`, behind its switch `OUTSIDE_ID_SWITCHES.lookup`, off.

## O5. Making, correcting and removing a link, and what is logged

| Act | What happens to the entry | When it is used |
| --- | --- | --- |
| **Link** | Created, `active`. Refused if any entry is already at the key (O2). | The first time an outside id is matched to our record. |
| **Retire** | `status: retired`, `retiredAt`. The pointer is kept, so a report can still say what an old id meant. | The other system stopped using the id (a re-issue, a record marked for deletion, a class that ended). |
| **Re-activate** | Back to `active`, pointing at **the same** record. | The same outside id comes back for the same thing (a student who left and returned). |
| **Re-point** | `record` is changed in place. Only through its own act, with a reason, never as a side effect of a sync. | A link was wrong (a person linked the wrong class), or two student accounts were combined and the surviving account takes the other's links (`combineStudentAccounts`). |
| **Delete** | Removed. | Only two ways: the district's purge (O8), and the permanent deletion of the one student the entry points at (`permanentlyDeleteStudent`, O8). |

Why re-point in place and not "retire and link again": the key is the four parts, so one outside id has one place to live. A retired entry still occupies it. Re-pointing is therefore one audited change, not a delete and a create.

**What is logged.** Each act writes one line to the district's existing audit log (`adminAuditLog`) in the same transaction: the act, the entry's key, its system and kind, our record before and after, who did it and why. **Not the outside id itself:** the key identifies the entry, and the entry holds the id for anyone with the server's access. A sync that links two thousand students writes one summary line with counts, plus one line per re-point or retire (those are the acts a person may need to explain later).

**What a person sees.** Nothing in version 1 beyond the linking screen's own confirmation ("Period 3 Algebra I is linked to the roster's ALG1-03"). A history screen is not built until a district asks.

## O6. The rules block and the tenancy inventory

**Rules,** beside the other server-only blocks:

```
match /outsideIds/{key} { allow read, write: if false; }
```

The catch-all at the end of the rules already refuses these requests; the explicit block is the platform's habit (it makes the intent reviewable, and the rules suite tests it). Emulator cases in `tests/rules/` (a new file, as `districtRecordRules.test.mjs` is for `districts`): a teacher, a student, an admin and a signed-out visitor are each refused `get`, `list`, `create`, `update` and `delete`; a sign-in that already carries the district is refused too; a collection-group query on `outsideIds` is refused. It must be deployed with `firestore:rules` before the first entry is written.

**Tenancy inventory** (`tests/platform/tenancy/tenancyInventory.mjs`): `outsideIds: 'district'`. The rule of R4 ("documents about a person, a class, a student … are a district's") puts it there without discussion. **Data map** (`scripts/lib/districtDataMapNotes.mjs`): "An id another system (a student information system, a sign-in provider) gave a student, teacher, class, school, course or term, and the MathMaster record it means. Ids only: no names, email or student numbers." The map's page is regenerated in the same change.

**Indexes.** The two questions the store asks are equality-only: every active entry of one district and system (to compare a roster), and every entry pointing at one record of ours (to re-point or delete). Equality-only queries need no composite index. None is added.

## O7. How it is stamped with its district

An entry is born carrying `district`, because the district is one of its four parts. The store still hands every create to the stamp (`stamp(ref, entry)`), as every backend writer does: with stamping off the stamp hands it back unchanged; with stamping on it confirms the field equals the caller's district and refuses otherwise (`stampDistrict` refuses a record that says another district). So there is one field, it cannot disagree with the key, and the stamp proves it is the caller's.

**Nothing to backfill.** The collection does not exist yet; its first entry is already stamped. It is not one of the four collections the browser writes whole.

**A sync has no caller.** The apply step and a scheduled roster pull run as the platform, so they name the district they are working on, as the enforcement design says every scheduled job must.

## O8. Export and purge

- **Export.** Taken by the existing walk, unchanged: a top-level district collection whose documents carry `district`. A district receives its own outside ids back. That is correct: they are the district's data, and they are what a district needs to load its export into another system.
- **Purge.** Deleted by the same walk, unchanged.
- **Permanent deletion of one student** (`permanentlyDeleteStudent`) deletes every entry whose `record` is that student, in the same run. Without this, an entry would keep the student's id from the district's system after the student is gone. Small: one query, a delete per entry.
- **Combining two student accounts** (`combineStudentAccounts`) re-points the absorbed account's entries to the surviving one (O5).
- **When (decided by the lead, 2026-12-10):** both changes are made **with the first roster district**, in the change that first writes an entry, not before. No live function is changed for a collection with no entries.

**The test that must land with the first entry.** So that this cannot be forgotten, the change that first writes an `outsideIds` entry (whichever it is: the linking callable, the apply step, the export) carries a fail-closed test, `tests/platform/outsideIdsLifecycle.test.mjs`, that is red until both functions handle entries:

1. It finds every writer of the collection: every backend file that names `outsideIds` (read with comments left out, through `tests/platform/helpers/functionsBackendSource.mjs`). If there is at least one writer, the two checks below must pass; if there is none, it passes and says so.
2. `permanentlyDeleteStudent`, run through the harness that runs callables as written, on a stand-in database holding a student and two entries pointing at them (and one pointing at another student): afterwards the student's two entries are gone and the other is untouched.
3. `combineStudentAccounts`, the same way: afterwards the absorbed account's entries point at the surviving account, each with one audit line naming the key, and no entry points at the absorbed account.

Because step 1 turns the test on by itself the day a writer appears, a change that adds a writer without teaching the two functions fails the suite.

**The trigger, narrowed (decided by the lead, 2026-12-11):** the store (`functions/lib/outsideIdStore.js`) is built ahead of any caller, and it names `outsideIds`, so "any backend file that names it" would turn the test on, and red, before anything writes an entry, while O8 keeps both live functions unchanged until then. The test therefore turns on when **another backend file calls the store's write (`linkOutsideId`), or the lookup switch is on**. It passes today and says why; the day either happens it is red until both functions handle entries. **Where it lives (decided by the lead, 2026-12-11):** the trigger is pure, in `tests/platform/helpers/outsideIdsLifecycleTrigger.mjs`, tested by `tests/platform/outsideIdsLifecycle.test.mjs`; the two runs are in the emulator suite, `tests/integration/outsideIds/outsideIdsLifecycle.test.mjs`, against the real callables (as `tests/integration/studentAccountMerge` runs `combineStudentAccounts`), because the platform harness (`serverCallableHarness.mjs`) cannot run either callable today. `OUTSIDE_IDS_LIFECYCLE_FORCE_ON=1 npm run test:outside-ids:emulator` forces the trigger on, to see it catch the gap. The test is written now as part of this design and built in that change; it is mutation-checked there (break either function's handling: red).
- **Backups** follow the owner's decision of 2026-12-10 (gone by day 60) like everything else.

## O9. Which ids a roster export carries

The connectors lane wrote an export of MathMaster's roster in the standard's file layout, and found ("Needs the lead", item 10) that the ids in it are unfit to leave the platform: a teacher's **email** as the teacher's id, a student's **account id** (for many students today, their district student number), and enrolment ids joined with `|`, which the standard's CSV rules (letters, digits and `. - _ / @`) do not allow. The lead agreed it stays unshipped until this design says which ids it carries.

| | Option | For | Against |
| --- | --- | --- | --- |
| a | Our own ids as they are | Nothing to build | Personal information in ids (an email, a student number). Refused by a strict reader. Rejected. |
| b | A fingerprint of (district, kind, our id), recomputed at each export, stored nowhere | No writes; the same id every time | **It does not hide what it was made from.** A student number is a short string of digits: anyone holding an export and a list of numbers can fingerprint every number and see which matches. So it carries the student number in all but appearance. Rejected. |
| c | A keyed fingerprint (the same, with a secret per district from the secret store) | No writes; not guessable | Changing the secret changes every id, which breaks every system that loaded an earlier export. Needs a secret per district and a rotation story for a value that must never rotate. |
| d | **A random id per record, issued once at its first export, kept in this lookup under the system `mathmaster`** (recommended) | Carries nothing. Stable across exports for as long as the record lives. When a partner sends one back (a grade keyed by the class id we gave it), the lookup finds our record, the same way it finds any other system's id. | One write per record at the first export; every export after that is a read. |

**Recommendation: (d).** The format: `mm-` followed by 20 lowercase letters and digits, the same shape and randomness as the new student ids of decision Q5, inside the standard's allowed characters. Every list gets one: each user, class, enrolment, and, once they exist, each school, term and course (see the schools design). `system` is `mathmaster`; `kind` is the standard's word; `record` is ours. The entries are exported and purged with the district like the rest.

What the export's other fields carry, so nothing personal rides in an id:

| Field | Carries |
| --- | --- |
| `sourcedId` of every record | The `mm-` id |
| A student's `identifier` | Their district student number (`sisStudentId`), which is what the field is for |
| A teacher's `email` | Their email, in the field meant for it, never as an id |
| `username` | Left empty until a district asks; a sign-in name is not MathMaster's to publish |
| A class's `schoolSourcedId`, `courseSourcedId`, `termSourcedIds` | The `mm-` ids of the school, course and term, once those are records. **Until schools exist, the export is not valid against the standard and stays unshipped** |

**It stays unshipped** in any case until a district asks for it (decision log Q11). This design only fixes what it will carry.

---

## Order of work, and what each step costs

| Step | Visible to the current district | Writes to production | Needs |
| --- | --- | --- | --- |
| 1. The rules block, its emulator cases, the inventory entry and the data-map note | No | No (a rules deploy that changes no behaviour) | The lead |
| 2. The store module, with tests on the stand-in database: link, retire, re-activate, re-point, the collision check, the district check, the audit line, no outside id in any message | No | No | The lead |
| 3. The linking screen and its callable (connectors lane item 6), **with** the permanent delete and the account combine taught about entries and the lifecycle test (O8), all in one change | Only to whoever links, and only for a district on a roster connector: **not the current district**, whose profile names `manual` | Yes, the first entries, for a district that has a roster | The owner's go-ahead for a district that has one; the four test shards, since two live functions change |
| 4. The export's ids (O9) | No | Entries under `mathmaster`, on the first export | A district asking for an export |

**Build cost:** steps 1 and 2 about two days, most of it tests; step 3's share for the two functions and the lifecycle test about a day more. **Running cost:** one read per lookup; a roster comparison is one query per district and system; writes only when a link is made. For a district of 10,000 students the collection holds a few tens of thousands of small entries.

## If this is declined

- **If (b) of O1 is preferred** (under the district's record): the purge and the export must both be changed to walk it, and the purge's statement that it keeps only "a record that holds no student data" must change. Possible, at about a day's work and a promise made harder to check.
- **If (b) or (c) of O9 is preferred:** (c) is workable if the lead accepts that the secret can never be rotated; (b) should not be chosen.

---

## Questions for the lead

**Answered by the lead on 2026-12-10** (see "Decided by the lead" at the top): 1 yes; 2 the audit line is enough; 3 with the first roster district, with the fail-closed test; 4 accepted, with the email named as a target only; 6 decided. Questions 5 and 7 were not answered and stay open, with the recommendations below.

1. **O1:** a top-level `outsideIds` collection of scope `district`, not under `districts/{id}`, because the purge keeps that subtree. Agree?
2. **O5, re-pointing:** in place, audited, never by a sync. Should a re-point of a student's link need a second person, as a deletion does (owner decision 4), or is the audit line enough? I recommend the audit line: a re-point moves no data, and it is reversible by re-pointing back.
3. **O8:** the permanent delete and the account combine are live functions. Is it acceptable that this design's step 3 changes them (behind no switch, since with no entries the new code does nothing), or should that wait for the first district with a roster connector?
4. **Teachers are found by email today** (`teacherDirectory/{email}`), so an entry for a teacher points at `{ kind: 'teacher', id: <email> }`. The entry's own key is not an email, so decision Q7 is kept, but the pointer is one. When teachers get opaque ids (with the identity work), every teacher entry is re-pointed. Accept that now, or should teachers get opaque ids before any teacher entry is written?
5. **The identity work (items 15 and 16):** the connectors design suggested that "this student number in this district is this account" for PIN sign-in could be an entry here. I recommend **not**: a student number is not an outside system's id in the standard's sense (it is the `identifier`, and a person can correct it), and the sign-in key design of the tenancy plan (`studentSignInKeys`) already answers it. The lookup is for ids issued by systems. That lane's to confirm.
6. **O9:** random `mm-` ids issued at first export and kept here under system `mathmaster`. Confirms the answer you gave the connectors lane, with one change from its suggestion: random, not a fingerprint, because a fingerprint of a student number can be reversed by trying every number.
7. **Does an LMS launch get one system label per issuer** (`lti-canvas-<district>`), with the issuer's address kept in the district's connector settings? I recommend yes: our label, never the other system's text, as for every other system.

## What stays the owner's

- **Turning a roster report into changes**, which is what writes most entries (connectors lane, "Needs the owner" 4). Recommendation: not yet, as the owner already answered (decision page item 30: report-only).
- **Linking for a real district** (the first entry written to production). Recommendation: only for a district that is on a roster connector and has asked; not for the current district, which keeps its rosters by hand.
- **Shipping a roster export.** Recommendation: only when a district asks, and only after schools exist, with the ids of O9.
