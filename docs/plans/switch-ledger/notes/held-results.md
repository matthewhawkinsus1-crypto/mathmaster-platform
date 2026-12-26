# Held Quiz and Test results and the skill record (the Live Challenge lane)

The owner's Q482, accepted 24 December 2026: the results of a Quiz or Test the teacher still holds wait until the release, then count. The switch: `HELD_RESULTS_WAIT` in `functions/shared/learningDesignSwitches.mjs`, **off as shipped**. The server reads it; `vite.config.js` defines `globalThis.__HELD_RESULTS_WAIT__` from it for the build.

## What it does when on

- **Held** is the question's own section (Quiz or Test, by the activity policy) in a lesson that is not released. Open Classwork beside a held Quiz counts at once.
- The evidence record of such an answer is written, whole and under the same id, to `grades/{id}/heldEvidenceEvents`. The grade record, the receipt and the answer history are written as today.
- When the lesson is released, or the question stops being held for any other reason, `countReleasedResults` moves what waits to `evidenceEvents`. The existing skill trigger then counts each once, with the time the student answered.
- The student's teacher sees waiting records where they see counted ones: Students, the gradebook's delivered rigor, the case review, and Practice History in their read-only view of a student's Path. The student cannot read them (`firestore.rules`).
- Skills, goals, Class Points for skills and Path wait with the record. A goal already finished is not reopened.
- Skills and Path are also built from the student's grade record. An entry written there while its question is held is marked `waitsForRelease`, and keeps what the skills read of it before (`functions/shared/heldResults.mjs`). The student's own pages and the week's plan read it that way until the question is no longer held; the student's device marks its own copy the same way. The grade, and what a teacher's pages build from the grade record, read the entry itself. The Path a teacher opens is the student's, so it waits too.
- An entry or record written before it is on has no mark, is not touched, and keeps showing.
- The answer to a question deleted from the lesson waits for the lesson's release, whatever stands in its place.
- **A lesson that is deleted, or never released, never counts its waiting answers.**
- No screen takes a release back. If a lesson's release were taken back by hand, what had counted stays counted, and its marked entries are again read as before.

## Off

Every hunk is box **b**, except the ones below. No answer waits, no page reads more than today, and no word on any page changes, on or off.

Three things are there while it is off, and change nothing anyone sees (box **c**):

- `countReleasedResults` runs on a change to a lesson. It asks one question of the database only when a lesson is released or a question stops being held, and finds nothing. It runs with the switch off so that turning the switch off after use strands no answer.
- The new rule and the new index are for a collection that is empty.
- The lists that follow a student's records (change of teacher, combined accounts, the data map, the district rules draft) name the new collection.

## Before it is turned on

1. The rules and the index (`source.assignmentId`, collection group) are deployed, and the index has finished building.
2. `countReleasedResults` is deployed, and a release has been seen to run it.
3. Then the switch, server and website together. A page built with it on asks for the waiting records, which the old rules refuse.

To go back: turn it off. New answers count at once, as today, and the skills read every entry of the grade record again, marked or not. The records that wait still count at the release; until then a teacher's pages do not list them.

## Tests

- `tests/integration/heldResults.test.mjs` (real functions, Firestore emulator): both writers, a held Quiz beside open Classwork, release, a release delivered twice, answers that cross with the release, released and held again, a section turned into Classwork, moved questions, a move stopped part-way, the switch turned off with answers waiting, right and wrong held answers beside the student's skills and Path, a deleted question, the student's device, the case review before and after, and a finished goal.
- `tests/platform/heldResults.test.mjs`; `tests/rules/heldResultsRules.test.mjs`.
- The combined-accounts, change-of-teacher, student-deletion and purge fixtures now hold a waiting record.
