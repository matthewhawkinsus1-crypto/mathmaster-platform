# Repairing the server's mastery after the step evidence fault (paper design, for the owner)

Lane `mastery-evidence-fault`, 2026-12-17. Design only: nothing here is built. The code fix (slice MASTERYSTEP) stops new damage; this page is about the damage already stored. Running anything against a real project is the owner's decision.

**Owner's position 2026-12-17: not to be built while the fresh-start purge removes the affected data; revisit only if the purge is delayed or cancelled.**

## What went wrong, in one paragraph

Since pull request #245 (merged 2026-09-14) the server has built an evidence event for every submission it ingests, keyed by the question and the record's attempt number (never less than 1). A Step Algebra step never adds an attempt, and the DOL "new version" replacement (`requestReplacementQuestion` with `clearHistory`, `attemptPolicy.mjs` 670–677) resets the count on a new version. An ordinary replacement keeps the count: its event got a key of its own (the new version, the same attempt number), which the trigger applied as a score of 0 that stands until the next answer on the new version. So a step taken before the first answer, or a replacement, created **attempt 1's key**. The mastery trigger runs only when a key is first created and applies each key once. It applied the step's (or the replacement's) snapshot as attempt 1, and the real attempt 1, written over the same document, was never applied. A step taken after an answer wrote over that answer's document, but did not change mastery.

## What is wrong in the stored data

| Where | What | How many (to be measured) |
|---|---|---|
| `studentMasteryProfiles` rows (one per question and skill) | **A correct first try not counted as correct**: the row holds the step's partial credit (or 0 after a replacement), and the first try is the question's final attempt. A later attempt 2 is a new key and overwrote the row correctly, so only questions answered once are still wrong. | the count's `wrongFirstTry` |
| same | **A first try not correct, after steps or a replacement**: the row may hold the step's credit, not the answer's. Usually the two are close; it cannot be told apart from the record alone in every case. | `firstTryUnsure` |
| same | **A question never answered but counted**: steps (or a replacement) with no answer after them still left a partial-credit "attempt 1" in the skill. | `phantom` |
| `grades/{id}/evidenceEvents` | **An answer's document written over by a later step**: its score, time and supports are the step's. The mastery profile is not affected by this; the evidence readers in the browser (My Math Path, the weekly planner explainer, the roster) and any rebuild from evidence are. | `overwrittenFinal` for final answers; earlier answers cannot be counted |
| `studentMasteryHistory` | Weekly snapshots taken from the wrong rows. Past weeks show the dip on the growth-over-time view. | follows from the rows |
| Growth rewards | Minted from mastery history. A student whose skill should have reached Mastered may not have been paid that reward. | follows from the history |

The browser's own screens for the student (the wheel, skill card, Path map, Recommended, locks, Challenge, retention) read the more favourable of the server row and the assignment record, and the assignment record is right. So those are wrong only where the server side is the higher one for that skill. Screens that read the server row alone: the teacher's Texas Standards dashboard (its "server record" column and CSV), the Path's routing (`submitPathResponse`) and adaptive rigor (`issueNextQuestion`), the weekly freeze inputs, mastery history and growth rewards.

## Step 0, before any repair

1. **Owner decision 0.1:** deploy the fix (MASTERYSTEP, functions only). Until then, new damage keeps arriving, and a repair would be undone by the next step a student takes.
   **A question in flight at the deploy stays wrong, and belongs to the repair.** A student who took a step before the deploy (its snapshot already created attempt 1's key and was applied) and answers after it: the fix builds the answer's event with that same key, the document already exists, the trigger is not run, and the answer is never applied. The fix stops new cases; it does not reach these. So the count must run after the deploy (not before), and the repair covers every row it finds, whenever the step was taken.
2. The owner runs the count (slice MASTERYCOUNT, `scripts/report-step-evidence-mastery.mjs --project <id> --confirm-project <id>`): counts only, and with `--out` a private list of student id, assignment id, question index, skill and verdict. It is provably read only (no write member is named, a database that throws on every write is used in its test, and the emulator run compared every document before and after).
3. Decide on the numbers. If `wrongFirstTry + phantom` is small, a hand repair of named students is an option; the design below is for any size.

## What can be recovered, and what cannot

**Recoverable: every row that matters for today's mastery.** Mastery scores each question by its final attempt, and the canonical question record (`grades/{id}.gradesByAssignment[a][q]`) is right: its status, credit, attempt count, version, the time of its last attempt, and (in `responseDetail`) its supports. For a row whose final attempt is attempt 1:
- if the kept evidence document is the real answer (its time is the record's `lastAttemptAt`, its result matches the record), re-apply it. `applyMasteryEvent` already replaces a row with the same attempt number and a later time, which the real answer has, so the shared scoring does the arithmetic (sums minus the step's share plus the answer's);
- if a later step wrote over it, build the answer's contribution from the record (score from status and credit, independence from its supports, role weight from the event's own `source.activityRole`, attempt number 1, time `lastAttemptAt`) through the same `masteryEventFacts`, and apply that.

**Removable: phantoms.** A row for a question with no answer on its current version is taken out of the sums, as the Path choice removal did (`scripts/remove-path-choice-misses-from-mastery.mjs`: recorded on the profile as `voidedEvidence`, so the rescoring backfill leaves it out).

**Not recoverable, because only the latest attempt is kept:**
- an earlier attempt's own evidence document written over by a step taken before the next attempt: its score, time and supports are gone. The record holds only the latest attempt, and the Response Inspector evidence is one document per question, overwritten too. It does not change today's mastery (a later attempt is final), but the evidence history for that question is the step's;
- misconception codes on such documents. Today no classifier runs on the question types that take steps (no classifier of any kind, family, tool or ordinary, covers stepAlgebra, algebra or literal; the tool classifiers are `misconceptionClassifiers.mjs` 418–519), so none were lost so far; any added before the fix lands would be;
- past weekly snapshots in `studentMasteryHistory` as they should have been. They could be recomputed from the event order, but they were shown to students and teachers as they are; rewriting the past is not proposed.

## Rows have three writers: the repair must survive the other two

`studentMasteryProfiles` rows are written by the trigger (`applyMasteryEvent`), by the rescoring backfill (`scripts/backfill-mastery-scoring.mjs`: `rescoreProfilesFromEvidence` rebuilds every row from the evidence documents) and by the Path choice removal (a direct delete). A later rescore would rebuild a repaired row from the kept evidence, and where that evidence is a step's snapshot it would put the step back. So the repair also changes the backfill, in the same slice: `scripts/lib/masteryScoringBackfill.mjs` honours `stepEvidenceRepair` as it already honours `voidedEvidence` (lines 164–165): a repaired question's events are replaced by the repaired contribution (or left out, for a removed phantom) before rescoring, with a test that a rescore of a repaired profile changes no repaired row. The alternative, refusing to rescore any repaired profile, is simpler but leaves those students out of any future rescoring; not proposed. The trigger needs no change: after the fix, only a later real answer reaches a repaired row, and it should win.

## The repair tool (proposal)

`scripts/repair-step-evidence-mastery.mjs`, on the same opener (`districtDataCli`) and the same classification as the count (`scripts/lib/stepEvidenceMasteryCount.mjs`), with its decisions in a pure planner like `scripts/lib/masteryScoringBackfill.mjs`.

- **Dry run is the default.** It writes nothing. Standard output is counts only: rows to replace, phantoms to remove, students refused and why, and per skill status before and after (Developing, Approaching, Mastered...). A private JSON outside the repository (`--out`, 0600) lists, per student, each row before and after and each skill's estimate and status before and after, read through the same client code the screens use (`buildUnifiedMasteryProfiles`), as the rescoring backfill does.
- **Refusal rule (product decision 8).** A student is written only if no screen would show them less than today. Replacing a miss with a correct first try only raises. Removing a phantom can lower evidence weight or a status: those students are refused and listed, and the owner decides (remove anyway, or leave the phantom).
- **Execute.** `--execute --project <id> --confirm-project <id> --operator <name>`. One transaction per student: re-read the grades document, the evidence and the profile, re-plan, and write **only** `studentMasteryProfiles/{id}`. The write fails if the profile changed since it was read in the transaction (the trigger may be running); the student is retried once, then reported. Evidence events, their application markers, grades and history are never written.
- **Receipt.** On the profile itself: `stepEvidenceRepair: { version, at, operator, rows: [{ skill, question, before, after }] }` (bounded, as `voidedEvidence` is). And a journal file (JSONL, 0600, outside the repository) with the same entries and the profile's update time after the write.
- **Way back.** `--undo <journal>`: for each entry, restore the row's `before` and its share of the sums, only if the row still equals `after` (unchanged since the repair). Anything else is listed, not touched. The undo writes its own journal.
- **Idempotent.** A row already repaired (`stepEvidenceRepair` names it) is skipped; a second run writes nothing.
- **Tested** as the Path choice removal is: unit tests on the planner, a database that throws on every write for the dry run, and an emulator suite running the real command (dry run changes no document; execute changes only the named rows; undo restores them).

## Decisions for the owner

1. Run the count on the real project (read only)? It needs a viewer role on Firestore.
2. Repair the `wrongFirstTry` rows (only raises numbers)?
3. Phantoms: remove where no screen shows less, remove all, or leave them?
4. History and rewards: leave past weeks as they are (proposed); and whether the next reward sync should pay a Mastered reward the repaired row now earns (it would, unless told not to).
5. Overwritten evidence documents (`overwrittenFinal`): the browser's evidence readers (My Math Path, the weekly planner explainer, the roster) show the step's snapshot for these answers. Repair them (rewrite the final answer's document from the canonical record, marked as rebuilt, with its old content in the journal) or knowingly leave them (proposed for a decision, not a default: the repair invents nothing the record does not hold, but it does rewrite evidence).
6. `firstTryUnsure`: leave (proposed: the step's credit and the answer's are usually close, and the record cannot always say which the row holds), or repair from the record like the others.
