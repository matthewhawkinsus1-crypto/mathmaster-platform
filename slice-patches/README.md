# Answer history: slice patches (captures C1 and C2)

## Current: ONE patch on `main` `51c80e807` (the lead's order, round 3)

| Patch | Base | Head | Tree | sha256 of the patch |
| --- | --- | --- | --- | --- |
| `answer-history-ONE.patch` (the whole stack, A2 to E plus the page test, as one commit) | `51c80e807` (main) | `b75fbd7aa` | `7df713336` | `61273ce759a10327d12e5b2f89e5fe29305934f84d092ca3f54e1332d47d2909` |

It is 41 files, 2,836 lines added and 150 removed. Applied to its base with
`git apply --binary`, it gives exactly the tree above; that was checked with
a separate index.

**What is new since round 2:** the delta is
`answer-history-F-delta.patch` (sha256
`98fa2208345f5aba5587b7d10dc16a593450bd68a4240eb992e54b9f64ffbcff`, from
`75987f79e` to `b6da9eada`). It is one emulator test in
`tests/integration/studentAnswerHistoryReduction.test.mjs` with a page size of
2. Two records that no year covers fill the first page, and the record behind
them, whose year has ended, is still reached and reduced. With the cursor
(`startAfter`) removed, the test goes red. Nothing else changed.

**The gate, on `b75fbd7aa` only. All green:**
- lint, the switch ledger, the build, the first-load budget, every step of
  the CI job "Tool tests, audits, builds and lint", and
  `npm run build:firebase`;
- the functions manifest: compared with `main`, the only added functions are
  `setStudentDataCaptureSwitch` and `reduceStudentAnswerHistory`;
- `npm run test:platform`: 21,535 tests, 21,533 passed, 0 failed, 2 skipped
  (`main`'s own tests that need the emulator);
- emulator suites, all 0 failed:
  - capture and reduction 8/8;
  - My Math Path journey 12/12;
  - student deletion 46/46 and student purge 29/29;
  - district export and purge 6/6;
  - account merge 7/7;
  - callable isolation 5/5 and callable boundaries 80/80;
  - district jobs 15/15;
  - rules 399/399.

---

## Round 2: re-cut on `main` `d97f8bc6c` (superseded by the one patch above)

These replace the first cut (kept below for the record). Each patch applies to
the one before it (`git apply --binary`). Applied to its base, each gives
exactly the tree below; that was checked with a separate index.

| Patch | What it is | Base | Head | Tree | sha256 of the patch |
| --- | --- | --- | --- | --- | --- |
| `answer-history-A2.patch` | A, re-cut. The only change from A: the merge of one switch-ledger file (`docs/plans/switch-ledger/functions/accountsFunctions.js.json`), since `main` added its own entries. | `d97f8bc6c` (main) | `3b21e490a` | `3bf2ca2d6` | `598d607dd673459ef911559dd7fe79bb230a11caead7d5f9303bf62db702113d` |
| `answer-history-B2.patch` | B, byte for byte (same sha256 as B). | `3b21e490a` | `e9c4eb828` | `66b2ac635` | `1f940f53ddf990a3439c7b273089b6c4c9ace9a137652916da3475ff7e58687d` |
| `answer-history-C2.patch` | C, byte for byte (same sha256 as C). | `e9c4eb828` | `855db4660` | `5a905da8f` | `773532ec8570ecebc145faebb37294d08e4a82706184419cc4f9f8a6ee695529` |
| `answer-history-D2.patch` | D, re-cut (the same changes; the ledger context moved). | `855db4660` | `5704b6379` | `b9818dc14` | `9faf879e3ed3903417d6cc3b6b131bf34cf7c3427e0303b51ece3265d439fc97` |
| `answer-history-E.patch` | The delta for audit four's two owed items, plus the callable count on today's `main`. | `5704b6379` | `75987f79e` | `62871fcef` | `7c3cf9db7af38224945a540805fc90666fa7297c3a8768e89d05b3b099d45266` |

### What E changes

1. **A record made when no known year covered its date is no longer kept
   whole for ever.** Such a record is written with no school year. Each night
   the reduction now asks again, from the date of the record's first attempt
   (its creation if it has none), through `schoolYearForRecord`:
   - while no year covers it, the record is left whole and counted as
     `unknown`;
   - once that year is added to the table, the year is written onto the
     record (`filled`);
   - when that year ends, the record is reduced, the same night if the year
     has already ended when it is found.

   Tested with a stand-in table (`standInSchoolYearEndsForTest`), with a clock
   (the audit's case: made 2027-06-10, answered again 2027-09-01) and in the
   emulator with the real query. The cost: while such records exist and no
   year covers them, each night reads them again, at most 10 pages of 300 per
   district.
2. **The limits are pinned as numbers.** One test checks 2,048 bytes and 10
   attempts as literal values, and by behaviour (25 attempts keep 1 and
   17 to 25). The audit's mutation, raising the byte limit to 4096, now goes
   red, as do the attempt limit set to 11 and the reduction no longer asking
   again.
3. **Small fixes:**
   - the store's header names the right test file;
   - the callable count in `districtRequestCoverage` is 244, because
     today's `main` has 243.

### Gate, on the final head `75987f79e` only

- **All green:** lint, the switch ledger, the build, the first-load budget,
  every step of the CI job "Tool tests, audits, builds and lint" and
  `npm run build:firebase`.
- **Functions manifest:** compared with `main`, the only added functions are
  `setStudentDataCaptureSwitch` and `reduceStudentAnswerHistory`.
- **`npm run test:platform`:** 21,518 tests, 21,516 passed, 0 failed. The 2
  skipped tests are `main`'s own tests that need the emulator.
- **Emulator suites, all 0 failed:**
  - capture and reduction 7/7;
  - My Math Path journey 12/12;
  - student deletion 46/46 and student purge 29/29;
  - district export and purge 6/6;
  - account merge 7/7;
  - callable isolation 5/5 and callable boundaries 80/80;
  - district jobs 15/15;
  - rules 399/399.

---

## First cut, on `main` `0e2ed7cd5` (superseded by the re-cut above)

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
- A record made after 2027-05-21 has no school year. In this first cut it
  was never reduced, even after a later year was added (audit four's owed
  item 1). E fixes that: see the top of this page.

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
