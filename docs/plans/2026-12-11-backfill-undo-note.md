# The backfill's undo: what --execute must record (a design note for the lead)

**Date:** 2026-12-11. **Status:** a proposal, not built. **From:** the connectors lane, at the lead's request. **Closes:** gap 10 of `docs/plans/2026-12-11-two-district-rehearsal.md` (on `claude/lane-two-district-rehearsal`). **The tool:** `scripts/backfill-district.mjs`, `scripts/lib/districtBackfill.mjs` (the export lane's).

## The gap

The design's undo is "delete the field from the records a report lists". The report lists counts, not records, and a `district` the backfill wrote looks exactly like one a server write added. So nobody can tell which records to take it off, and taking it off every record would also strip the stamps the server wrote on purpose.

## What --execute records

**One list file per run, beside the journal and the report** in the run's `--out` directory: `backfill-stamped.jsonl`, written ahead of each write.

- Before each batch's writes, one line per record about to be stamped: `{"path":"grades/abc","intent":true}`.
- After each write succeeds, one line: `{"path":"grades/abc","stampedAt":"<the write's writeTime>"}`. `update()` returns a `WriteResult` whose `writeTime` is the record's new update time. It is exact, and it is what the undo checks.
- The file is appended and flushed before the journal moves its cursor, so a run that is cut off leaves, at worst, an `intent` with no `stampedAt`: a record that may or may not have been stamped. `--resume` appends to the same file.
- Nothing else is recorded. No field values and no names: a path and a time. **No marker is written on the record itself:** a second field would be a second thing to remove, and a change to every record's shape.
- The report gains three things: `stampedList: { file, lines, sha256 }`. The hash lets the undo refuse a list that was edited after the run.

**Where it lives:** with the run's report, on the operator's machine and then wherever the runbook says the reports are kept. Not in the database: writing it there would be a production write of its own, inside a district's data, with its own purge. **It holds document ids.** For `grades` and some other collections those are student numbers, so the directory is kept the way an export is: not mailed, not in a ticket, and deleted with the run's other files once the district is enforced and an undo is no longer wanted. The runbook says so.

**How large.** A line is the path plus about 60 bytes. A path is the collection plus a 20- to 40-character id, so a line is about 90 to 120 bytes. The list is written per collection per run:

| Records in one collection | List file | Gzipped |
| ---: | ---: | ---: |
| 10,000 | about 1.2 MB | about 0.1 MB |
| 100,000 | about 12 MB | about 1 MB |
| 1,000,000 | about 120 MB | about 10 MB |

The current district's largest collections are not in the repository: the `--count` mode gives the number before a run. Even a million is a file a laptop handles.

## The undo: `--undo --from <run directory>`, dry run by default

The same typing as a run: project typed twice, district, operator, a new `--out`, `--i-understand-this-writes` for the run itself. Before it reads a record, it refuses if:

- the run directory's report is not a backfill report;
- the list's line count or SHA-256 differs from the report's;
- the project, district or collection typed is not the report's.

Then, for each `stampedAt` line, in order and in batches with the backfill's pacing:

1. **The record is gone:** counted as gone. Nothing is done.
2. **Its `district` is not this district** (absent, or another): counted, listed and left. Something since changed it, and it is not the backfill's to touch.
3. **Its update time is not the recorded `stampedAt`:** the record was written since. If stamping was on, that write may have stamped it on purpose. Counted, listed and **left**. The field is never removed from a record anyone has saved since the backfill.
4. **Otherwise** the field is removed with `FieldValue.delete()`, conditional on that update time (`lastUpdateTime`). A record that changes in between fails the condition and becomes case 3. It is not re-read and retried: unlike the backfill, the undo never tries again.

An `intent` line with no `stampedAt` (a run cut off mid-batch) is never acted on. It is listed for a person, with the record's current state. Its stamp, if any, has no exact time to prove it is the backfill's.

The undo writes its own report: counters for each case, and the paths it left, with why.

## What the undo cannot promise, and what the lead decides

- **A stamp the undo leaves (case 3) stays.** After a run with stamping on, most records teachers touch will be left. That is right: the server would have stamped them anyway. The undo restores "as before the backfill" only for records nobody has saved since.
- **Should the undo refuse while stamping is on?** With it on, records saved after the undo gain the stamp again, so an undo then is mostly cosmetic. *Recommendation:* refuse unless stamping is off, as the backfill refuses unless it is on. Yours to decide.
- **Triggers:** removing a field is a write, and `grades` and `assignments` triggers run on it, as on the backfill's. The emulator certification's "no trigger stirs on the real before and after" should cover the undo's writes too, on the same twenty records.
- **Runs before this change** recorded no list, and cannot be undone this way. None has been run yet: the first real backfill should wait for this.
- **Proof, when built:** in the emulator, stamp twenty records; write five of them again after the run; then undo. Fifteen lose the field, five keep it and are listed, and every other document is exactly as it was. Then an edited list is refused, and an `intent`-only line is left. Each claim mutation-checked.
