# Answer history: slice patches (captures C1 and C2)

Four stacked patches cut on `main` at `0e2ed7cd5`. Each applies to the one
before it (`git apply --binary`). Applied to its base, each gives exactly the
tree below; that was checked with a separate index.

| Patch | What it is | Base | Head | Tree | sha256 of the patch |
| --- | --- | --- | --- | --- | --- |
| `answer-history-A.patch` | The `studentAnswerHistory` collection, its rules, registrations, the switch writer `setStudentDataCaptureSwitch`, deletion, purge, export and combining accounts. Nothing writes the collection yet. | `0e2ed7cd5` (main) | `1982700c9` | `4485e1345` | `f44c105e9278692fe5562e408fe13b725de9199b912d594c644e906f8597ac9a` |
| `answer-history-B.patch` | C1: every attempt's answer on assignments, written after the answer is saved. | `1982700c9` | `95d480114` | `b12525e26` | `1f940f53ddf990a3439c7b273089b6c4c9ace9a137652916da3475ff7e58687d` |
| `answer-history-C.patch` | C2: every attempt's answer on My Math Path, written after the answer is saved. | `95d480114` | `5703a1c8c` | `7721f66cc` | `773532ec8570ecebc145faebb37294d08e4a82706184419cc4f9f8a6ee695529` |
| `answer-history-D.patch` | `reduceStudentAnswerHistory`: the nightly reduction of school years that have ended. | `5703a1c8c` | `e6c4d7abb` | `b025b670b` | `fbafb1e7118ae0bc88226ca5d656a09f4b6b5f0619090d63ebb73e69b47c10b8` |

Heads B, C and D contain merge commits: a field was added to B after C and D
were cut, and it was merged up rather than rebased. The patches are plain tree
diffs, so this does not matter for applying them.

## Off as shipped

Two things must both be on before anything is written:
- district stamping (`stampNewWrites`, off as shipped; #830 turns it on);
- the capture's own switch, `platformFlags/studentDataCapture`, which has
  `assignmentAnswerHistory` and `pathAnswerHistory`. Each is on only when it
  is exactly `true`.

While stamping is off, the writer reads nothing at all, not even the switch.
The switch is read at most once a minute per server instance. A read that
fails counts as off.

**The district stamp is only real once stamping is on (#830).** That is why
turning a capture on is refused while stamping is off
(`setStudentDataCaptureSwitch`, tested). So no record can ever be written
without its district. Turning a capture off is never refused.

A history failure never fails the student's answer. The history is written in
its own small transaction after the answer's transaction has committed (best
effort). A failure is logged as "answer history missed". A resent submission
adds nothing.

**Proof that off is byte for byte today's:**
- `tests/integration/studentAnswerHistoryCapture.test.mjs` (C1): a wrong
  answer, a right answer and a teacher's grade decision;
- `tests/integration/myPathJourney/pathAnswerHistory.test.mjs` (C2): one My
  Math Path session.

Each runs the same work twice from the same start: once with this code, once
with the history writer replaced by functions that do nothing, which is the
code before the capture. Every document and every response is identical,
apart from clock values and ids the server makes up. The switch is ON in the
database during that test. When a mutation makes the writer ignore
stamping-off, both tests go red.

## Nothing is added to the first load

`npm run build` on head D and on `main` give the same 736 files with the same
contents. The only differences are the build time and commit id written into
`buildInfo`, and the order of entries in the Vite manifest. `check:first-load`
is within its baseline.

## Functions

`node scripts/functions-manifest.mjs --compare origin/main` on head D shows
exactly two added functions, `setStudentDataCaptureSwitch` and
`reduceStudentAnswerHistory`. No other function is added, removed or changed
in its definition.

## Unchanged on purpose

Each is byte for byte the same as on `main` (compared on head D):
- `expediteCheckpointsOnSectionClose` (`functions/gradingFunctions.js:519-560`)
  only marks checkpoints as due: `candidateFinalizeAt: dueAt` at line 549.
  The finalizer then grades them, and patch B captures the answer there
  (`finalizeOneResponseCheckpoint`).
- `recordClosedPractice` (`functions/gradingFunctions.js:1782-1785`, handler
  `functions/lib/reviewMyWork.js:617`) grades nothing on the server. Lines
  608-610 say why: the closed work's copy "marks each try right or wrong and
  shows the worked solution, all in the browser".
- `reauthorizeStudentRecords` (`functions/accountsFunctions.js:121-262`) only
  moves who may read a record from the browser (lines 157-159: "only the
  access list moves"). The history has no browser reader, so it has no list
  to move.

## Fields

Each attempt keeps:
- `attemptNumber`, `occurredAt`, `source` and `submissionId`;
- `response`: at most 2 KB, as normalised stable JSON, plus
  `responseTruncated` and `oversize`;
- `isCorrect` and `score` (0 to 100);
- `misconceptionCodes` (at most 8) and `chosenOption`;
- `hintUsed` and `elapsedSeconds`.

Two differences from the inventory:
- The inventory names `hintsRevealed`, but the server only records whether a
  hint was used, not how many. The record keeps `hintUsed` (true or false).
- `elapsedSeconds` is the server's bounded time on the question. It is null
  for Recovery and My Math Path, which do not record per-question time.

## Keeping and reducing

Each record keeps the first attempt always, then the latest nine.

After a school year ends, `reduceStudentAnswerHistory` (nightly, once per
district) cuts each of that year's records to its first attempt and clears
the grade decisions. The year's end comes from one function,
`schoolYearEndDate`. Today it knows one year, 2026-27, which ends
2027-05-21.
- **There is no per-district year end.** Every district uses the same date
  (the function takes the district and ignores it today).
- Up to and including 2027-05-21 the job reads nothing. This is tested with
  a clock and in the emulator.
- A record made after 2027-05-21 has no school year. It is kept whole until
  the next year's end date is added.

## Gates

Each of A, B, C and D was gated in its own worktree:
- `npm run lint`;
- `npm run ledger:switches` (every hunk boxed, none unexplained);
- `npm run build` and `npm run check:first-load`;
- the functions manifest compare;
- every step of the CI job "Tool tests, audits, builds and lint";
- `npm run test:platform`, which had 0 failures on each. The 2 skipped tests
  are `main`'s own tests that need the emulator.

Emulator suites:

| Head | Suites (all green) |
| --- | --- |
| A | student deletion 46/46, student purge 29/29, district export and purge 6/6, account merge 5/5, callable isolation 5/5, callable boundaries 80/80, rules 399/399 |
| B | capture 4/4, callable isolation 5/5, callable boundaries 80/80 |
| C | capture 4/4, My Math Path journey 12/12, callable isolation 5/5, callable boundaries 80/80 |
| D | capture and reduction 6/6, My Math Path journey 12/12, student deletion 46/46, student purge 29/29, district export and purge 6/6, account merge 5/5, callable isolation 5/5, callable boundaries 80/80, rules 399/399 |

Mutations: 18 deliberate breaks, and every one turned tests red:
- the writer ignoring stamping-off (unit tests, and the C1 and C2 emulator
  proofs);
- turning a capture on allowed while stamping is off;
- the switch cached for ever;
- a failed switch read counting as on;
- a history failure thrown at the answer;
- the first attempt dropped;
- the reduction ignoring the year end (unit test and emulator);
- a truthy switch value counting as on;
- the 2 KB limit removed;
- a resent submission recorded twice;
- deletion forgetting the collection;
- combining accounts not copying the history;
- the tenancy inventory forgetting the collection;
- either rules file letting a signed-in user read the history.
