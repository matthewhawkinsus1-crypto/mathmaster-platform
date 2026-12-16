# The permanent deletion learns the outside-ids lookup: the design

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Why now.** The break rehearsal's KG3 (`docs/plans/2026-12-13-break-rehearsal-findings.md`): after a deletion or the purge, the one thing left naming a student is their entry in `outsideIds/`. Today nothing in production writes an entry, so it bites nobody. The roster import (the connectors lane's `docs/plans/2026-12-13-roster-import-design.md`) will be the first writer. **The deletion must learn entries before the import ships.**

**Already decided, and kept.**
- **O8 of the outside-ids design** (`docs/plans/2026-12-10-outside-ids-lookup-design.md`): the permanent deletion deletes every entry whose `record` is the student, in the same run, and the change lands with the first writer.
- **The test that must land with it:** `tests/integration/outsideIds/outsideIdsLifecycle.test.mjs`. It turns itself on when another backend file calls `linkOutsideId`, or when the lookup switch is on.
- **The pin:** the deletion suite pins `outsideIds` in `LEFTOVERS`, and the rehearsal pins KG3. Both turn red when this lands.

This design settles what O8 left open. The two that matter most:
- **Where in the deletion the entries go.** Not first.
- **What else names the student once the entries are gone.** The store's own audit lines, which the kept-records sweep does not find.

## What it does, in one line

A new stage, `outsideIds`, deletes every entry pointing at the student, whatever its status, district or system. It runs after the audit entry, with the identity records, and before the roster row. The kept-records sweep also learns the store's audit lines. The import refuses to link to a student, or to resolve one, while the student's roster row carries the deletion mark.

## D1. What is deleted

**Every entry with `record.kind == "student"` and `record.id == studentId`:**
- **Active and retired alike.** A retired entry keeps its pointer by design ("so a report can still say what an old id meant"), so it names the student as much as an active one.
- **Any district and any system.** A student id is ours and global. An entry in another district pointing at this student is a wrong link, but it still names them.

**The query:**
- **One student:** `outsideIds.where("record.id", "==", studentId)`, then `record.kind === "student"` checked in code.
  - Equality only, so no composite index is needed. The design already has the store ask "every entry pointing at one record of ours" this way (its "Indexes" paragraph).
  - The kind is checked in code, not in the query, so a class or a teacher with the same id is never deleted.
- **The batch:** `where("record.id", "in", <up to 30 ids>)`, one query per 30 students.

**The read it costs:** one query per student, or per 30 in the batch, even when nothing is found (an empty query is billed as one read). Plus a delete per entry.

**No switch.**
- **The lookup switch does not mark when entries exist.** With the switch off the store refuses writes, but entries made while it was on stay. A deletion that asked the switch first would leave them.
- **So the stage always asks.**
- **With no entries it writes nothing.** Today's deletion is unchanged apart from that one read.

## D2. Where in the deletion: with the identity records, not first

**The stage goes in `finishPermanentDeletion`, before the roster row:**
1. after `audit`;
2. beside `identityRecords`;
3. as its own stage, `outsideIds`, so the stop-before-each-stage tests cover it by themselves (`functions/lib/studentDeletionStages.js` generates them from the list).

**Why not first:**
- **While the deletion runs, a nightly import may run.** If the student's entries went first, the import would meet the district's id for this student, find no entry, and do what it does for a new student: create one.
  - That is a second account, made in the middle of the deletion, holding the student's name.
  - The deletion would not delete it: it has another id.
- **With the entries kept to the end, the import finds them.** Each points at a roster row that carries the deletion mark (`permanentDeletionStartedAt`, written first, `functions/shared/studentDeletionMark.mjs`). D3 makes the import stop there.

**Running it again:** a deletion stopped after this stage finds no entries the second time, and goes on. The stage is safe to repeat, as every stage is.

## D3. What the import and the store must do with a marked student

These are requirements on the roster-import design and the store, not on the deletion.

1. **Resolving.** An outside id whose entry points at a student whose roster row carries the mark is treated as **"being deleted":**
   - it is skipped;
   - it is listed in the import's report by key (never by the outside id);
   - nothing is created, linked or changed for it.
2. **Linking.** `linkOutsideId` already reads our record in its transaction (`ours`). It must also refuse a student whose row carries the mark: `failed-precondition`, "That student is being deleted. Nothing was linked." One line, in the transaction that already reads the row.
3. **Re-pointing and retiring, when built:** the same refusal for a marked target.

## D4. After the deletion, the district's system still lists the student

This is the one decision that belongs to the owner. **The next import meets an outside id with no entry, and creates a new, empty student.** For example: the district asked for the deletion, but its system was not changed.

| | What | Cost | Verdict |
|---|---|---|---|
| (a) | The deletion's runbook says: remove the student from the district's system first. The import's plan lists every new student for a person to confirm. | Wording, plus the import's existing review | **Recommended** |
| (b) | Keep a "do not re-create" note, keyed by the entry's key | One small record per deleted student | **Rejected.** The key is an unsalted SHA-256 of district, system, kind and outside id (`functions/shared/outsideIds.mjs:130`). A district's student number is often the outside id, and it can be recomputed by trying every number, so the note would be a record of the student, kept after their deletion. |
| (c) | The same note, keyed with a secret held by the platform | A secret, plus its rotation | Possible later; more than the January pilots need |

**Recommendation for the owner:** (a). One line in the deletion's runbook, plus the import showing new students before it creates them.

## D5. The store's audit lines name the student, and the kept-records sweep misses them

**The gap.** Each link, retire or re-point writes one line to `adminAuditLog` (`functions/lib/outsideIdStore.js:198`):
- `recordAfter: { kind: "student", id: <studentId> }`, and `recordBefore` for a re-point;
- the entry's key, which (D4) can be recomputed from the district's number for the student.

**The kept-records sweep does not find those lines.** It finds audit entries by `target`, by the `<studentId>__` range, and by `details.retireStudentId` (`functions/lib/studentKeptRecords.js:44-47`). So:
- **with kept records kept:** these lines are kept, but not counted in `keptRecords`. The receipt understates what is kept.
- **with kept records deleted** (the fresh-start purge): they survive, naming the student. The purge's "nothing names any of them but the kept records" would be false.

**The fix, in the same change as D1:**
- **The sweep learns two finders,** `adminAuditLog.where("recordAfter.id", "==", id)` and `where("recordBefore.id", "==", id)`, each kept only when its `kind` is `"student"`.
- **Kept by default, and counted:** in `keptRecords.adminAuditLog`.
- **Redacted with the kept records,** as every audit entry is (`target` and `details` replaced by the receipt). The redaction must also clear these fields:
  - `recordBefore` and `recordAfter`: set to `deleted-student:<receipt>`;
  - `key`: deleted.

  Today's redaction rewrites `target` and `details` only, so it would leave all three.
- **The deletion writes no audit line per entry it deletes:** such a line would name the key. Its one audit entry counts the entries deleted (`deletedRecords.outsideIds`), as for every other collection.

## D6. Counts, the dry run and the batch

- **Counts:**
  - the deletion's own label: `outsideIds`;
  - by collection: `outsideIds`, through the same recording every write now has (`functions/lib/dryRunWrites.js`). A real run reports it as its dry run does.
- **The dry run:** finds and counts the entries, and writes nothing, as for every finder.
- **The batch:** one `in` query per 30 students, in each student's own stage (the query is the student's, not the class's). The batch contract gains `outsideIds` in its reads per student.

## D7. The tests, and what turns

1. **The lifecycle test** (`tests/integration/outsideIds/outsideIdsLifecycle.test.mjs`) is already written. It turns on with the import's first `linkOutsideId` call and stays red until D1 is built.
2. **The deletion suite:**
   - **Entries in the seed:**
     - the student: one active entry and one retired;
     - another district's entry pointing at the student;
     - a classmate's entry, which must come through untouched;
     - a class entry whose id equals the student's id, which must come through too.
   - **Audit lines in the seed:** an `outsideIdLinked` line and a re-point line naming the student, which must be kept and counted, or redacted.
   - **The pin:** `outsideIds` comes off `LEFTOVERS`, and the trace document is updated.
3. **The stage list** gains `outsideIds`, so the stop-before-the-stage case runs by itself.
4. **The rehearsal's KG3 pin** turns, and the finding is closed.
5. **D3, in the store's own suite:** a link to a marked student is refused, and nothing is written. And in the import's suite: a marked student is skipped and listed by key.
6. **Mutations, each of which must turn the suite red:**
   - the query dropped;
   - only active entries deleted;
   - the kind not checked (the class entry deleted);
   - the stage moved before `audit` (the stop-before-stage case);
   - the sweep's two finders dropped;
   - the redaction leaving `key`;
   - the store's mark check dropped.

## D8. Not here

- **Combining two student accounts** (O8's other half): it re-points the absorbed account's entries. It is a live function the import will meet too, and the lifecycle test holds it. It needs the same D3 refusal for a marked target.
- **The district purge:** it already takes `outsideIds` with the rest of the district (O8, "Purge"). Nothing changes.

## Decisions

| # | Question | Recommendation | Whose |
|---|---|---|---|
| 1 | D2: entries deleted with the identity records, not first | Yes, for the reason in D2 | The lead |
| 2 | D3: the import skips a marked student, and the store refuses to link one | Yes, as requirements on the import design | The connectors lane, with the lead |
| 3 | D4: a student the district's system still lists comes back at the next import | (a): the runbook step, plus the import showing new students first | **The owner** |
| 4 | D5: the store's audit lines are found, kept and redacted as audit entries are | Yes, in the same change | The lead |
| 5 | When | In the change that makes the import's first `linkOutsideId` call, as O8 says. It can be built and tested on this lane before then: with no entries the stage writes nothing, at one read per student. | The lead |
