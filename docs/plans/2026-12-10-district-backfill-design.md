# Stamping the records that already exist: the backfill (priorities item 9, first half)

**Date:** 2026-12-10
**Status:** designed; to be built dry-run-first. **Nothing here is run against production by anyone but the owner's say-so, one collection at a time.**
**Reads with:** priorities sections 7 to 9 (how new records are stamped, the trigger proof, the rules), the decision log (R9: the field is `district`).

## What it is, in one paragraph

Stamping (item 7) puts `district` on every record the server creates from the day its switch is turned on. The backfill puts the same field on the records that were already there. It adds one field to a record and changes nothing else. It is the only step of the whole programme that writes to every record, so it is built to be slow, countable, stoppable and repeatable.

## Decisions

| # | Decision | Why |
| --- | --- | --- |
| B1 | **One collection per run.** The command names the collection. There is no "all". | A person can check one collection's counts before starting the next. A mistake stops at one collection. |
| B2 | **Three modes.** With nothing typed: the plan from the inventory, no database touched. `--count`: reads only (how many records each collection has, how many already carry the district). `--execute`: writes. | The order "smallest first" needs counts, and counting must not need write access or the courage to type `--execute`. |
| B3 | **It refuses to write unless stamping of new records is on** in the checkout being run. | While new records arrive unstamped, a backfill never finishes; it would be run "to completion" and silently not be complete. This also means nobody can run it by accident today: the switch is off. |
| B4 | **It refuses to write unless the district's own record exists, says `active`, and is the only district record.** | "Every unstamped record belongs to this district" is true only while there is one district. The day a second record exists, an unstamped record's owner is unknown and the tool must not guess. |
| B5 | **It only ever adds the field to a record that has none.** A record that already says this district is counted and left. A record that says another district **stops the run**. | The stamp never moves a record between districts (the same rule as `stampDistrict`). |
| B6 | **Each write is conditional on the record being exactly as it was read** (`lastUpdateTime`). A record that changed in between is read again once; one that was deleted is counted as gone. | So the tool can never write over a change it did not see, even one that sets `district`. |
| B7 | **Only top-level records of a district's collections.** No subcollection record, no platform collection, no fixed-name document (`settings/*`, `disciplineStatus/*`), not the district's own record. The tool asks the same function the stamp asks (`placeIsStamped`), **and** the collection must be listed in the tenancy inventory as a district's: a name nobody has classified is refused (added 2026-12-10, raised by the export lane). | One rule for new records and old ones, held by one test; and it fails closed on a collection nobody has said belongs to a district. |
| B8 | **The four collections the browser writes whole are refused until the browser carries the district** (item 10): `presence`, `helpAcknowledgements`, `liveSpotlightFrames`, `teacherPreferences`. They need `--browser-carries-district`, and they go last. | A stamp on these is lost at the browser's next save (priorities section 9). Stamping them early would produce a count that says "done" and is not. Three of the four empty themselves within minutes or days; `teacherPreferences` is one record per teacher and is picked up by one late pass. |
| B9 | **`grades` and `assignments` go after every other collection, in small batches with a pause, outside class hours.** | They are the two collections with triggers. The proof (section 8) says a stamp makes each trigger start and return, and costs one read per assignment. That is still two function starts per student record, and every open teacher screen that listens to those records is told of each change. |
| B10 | **Paced, in order of record id, with a journal.** A batch size and a pause between batches; after each batch the journal file records the last id done and the counters. A run that is cut off is continued with `--resume` and the same journal. Running a finished collection again changes nothing. | Stoppable at any moment with nothing half-done: each record is either stamped or not. |
| B11 | **A record that cannot be stamped is counted with its reason and left**, and the run ends "not complete". | The one known cause: a record so close to the database's size limit that one more field does not fit (a student with a very long gradebook). It must be seen, not retried. |
| B12 | **Every run writes a report**: project, district, collection, who ran it, the tool's commit, start and end, and the counters (seen, stamped, already stamped, changed and re-read, gone, could not be stamped). A collection is "complete" when a `--count` afterwards shows none without the field. | The owner's go-ahead for the next collection is given on the last one's report. |

**Correction, 2026-12-10 (found by the privacy lane): B8's list of four is incomplete.** It was derived from rules that list a record's keys. The browser also writes other top-level records whole, where no rule refuses the save and a stamp simply disappears at the next save: at least `walkthroughSessions`, `studentResponseCheckpoints`, `studentWorkspaceDrafts`, and possibly `assignmentReviewScreenshots`. The full list is being settled (the browser-carries-district design, section 4) and will be held by a test that reads the browser's code; the backfill tool's refusal list follows it. Until then, do not treat a backfill of those collections as lasting.

## The order of a real backfill (for the day it is approved)

1. The owner approves turning stamping on; it is deployed; a day passes with new records arriving stamped.
2. The district's record is written (`scripts/write-district-record.mjs --execute`).
3. `--count` over everything: the order is smallest collection first, then `assignments`, then `grades`.
4. One small collection, `--execute`; its report is read; `--count` again. Then the next. The first few are done one per day.
5. `assignments` and `grades`, outside class hours, in batches.
6. After the browser carries the district (item 10): the four collections of B8.

**Undo.** A stamp is removed by deleting the one field from the records a report lists. Nothing reads the field until server enforcement (item 11) is turned on, so until then a stamp is inert and removal is safe. The tool does not include an "undo" mode: it is written if it is ever needed, against a report.

## What is checked before it is ever run for real

- Platform tests on a stand-in database: every decision above, each with a test that fails when the behaviour is broken.
- **An emulator run of ten records** (the last check priorities section 8 asks for): ten `grades` and ten `assignments` records, shaped like real ones, in the Firestore emulator; the real tool stamps them; for every record it changed, each shipped trigger is handed the real before and after from the emulator, with the database it is given counting every touch and every outside call refused. Passing means: the ten differ from before by `district` and nothing else, no other record changed, no trigger wrote anything or called Google, and a second run changes nothing.

## Costs to plan for

- **Writes:** one per record. For the current district this is in the tens of thousands, a few dollars at most.
- **Function starts:** two per `grades` record and four per `assignments` record (each starts and returns), plus one read per assignment. Measured in the emulator run on 2026-12-10: for a version-5 assignment that one read is all, and nothing is written even when its old answer-key copy has no stamp. For an older assignment the answer-key trigger opens a transaction (two reads) and rewrites the copy if the copy was already out of date. `--count` on `assignments` tallies the older ones, read-only, so the number is known before that collection is run.
- **Time:** minutes per small collection; `grades` and `assignments` are paced on purpose and may take an evening.
- **Screens:** an open teacher or student screen that listens to a record is told it changed. The record's visible content did not, so nothing moves; this is the reason for "outside class hours".

## Not in this tool

- **The sign-in claims** (the second half of item 9): a different system (the account list, not the database) with its own design, `2026-12-10-district-claims-design.md`.
- **Turning stamping on, writing the district's record, and every `--execute`:** the owner's go-ahead, each on its own.
