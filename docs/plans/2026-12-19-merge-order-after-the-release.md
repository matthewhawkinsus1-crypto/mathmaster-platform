# The merge order after the release: what conflicts, the order with the fewest re-cuts, and what is re-cut whatever the order

**Written 2026-12-19 by the two-district rehearsal lane. Read only: nothing here was pushed except this page. Every merge below was tried in a scratch worktree, never on a branch.**

**Updated the same day for `main` `0599165035177687df1b71317884c0eb54443909` (#815 merged; the first release is live on `33782fbd1`).** Section A is the answer for that `main`. Sections 0 to 7 were written on `33782fbd1` and still hold, with two changes: #815 (FAULT1) is no longer a unit, so the faults chain is FAULT2 to FAULT5; and section A names one new re-cut that #815's merge caused (INEQSOLVED's ledger records). The conflict pairs of section 1 were run again on `059916503`: the same pairs, the same files, nothing new and nothing gone.

## A. Where each unit stands on `main` 059916503

Every unit was tried again on `059916503`. The patches in the three lanes' branches are byte for byte the ones I tried before (the roles lane's and the classroom lane's branches moved on since, but not their patches).

| Unit | Applies on `059916503`? | Needs a re-cut? |
|---|---|---|
| **#811** (R) | yes, clean; ledger exit 0 | no |
| **#816** | yes, clean; ledger exit 0 | no |
| **#818** | yes, clean; ledger exit 0 | not alone. **With the roles chain it needs the two test edits of section 1b** |
| **#819** | yes, clean; ledger exit 0 | not alone. With the roles chain: `vite.config.js` and records (section 1) |
| **#820** | yes, clean; ledger exit 0 | no |
| **#821** | yes, clean; ledger exit 0 | not alone. With the roles chain or CF2: records (section 1) |
| **faults FAULT2** | yes, clean; ledger exit 0 | no |
| **faults INEQSOLVED** | applies clean, **but `ledger:switches` fails after it** (1 recorded hunk gone, 1 hunk without a box) | **yes, its records.** See below |
| **faults FAULT3, FAULT4, FAULT5** | apply clean on INEQSOLVED; the same ledger failure carries through them | no more than INEQSOLVED's; FAULT3 also meets #819's record (section 1) |
| **roles chain**: A2a, B1 to B7, C1 to C3, N1, W2, S (on #811) | all 14 apply clean in order; the chain alone passes the ledger (exit 0) | not alone. Against #818, #819, #821 and CF2 as in section 1 |
| **CF1** | yes, clean | no, but CF2 to CF4 conflict with it in the notes file |
| **CF2, CF3, CF4** | each applies clean alone on `059916503` | the notes file, and for CF2 two records (section 1); CF4 also needs its switch row (section 1c) |
| **LP2** | not built, nothing to try | section 5 |

**The new re-cut: INEQSOLVED's ledger records.** The faults chain was cut as one stack, FAULT1 first. In the chain's records, one hunk of `functions/shared/solverRaceEquivalence.mjs` (+346,31) carries both FAULT1's change and INEQSOLVED's, as one entry. Now that #815 is merged, that hunk is split: FAULT1's part is on `main`, and `main` has FAULT1's entry in its record. After INEQSOLVED, the record still holds an entry for a hunk that no longer exists (`GONE`, key `22d4b21a3ebc65d7`) and the new, smaller hunk has no box. The code applies untouched; the lane has to run `npm run ledger:switches -- --write-pending --prune`, box the one new hunk, and say why in its notes. FAULT2 does not touch this record, so it is not affected. FAULT3 to FAULT5 inherit the failure until INEQSOLVED is re-cut.

**The order, with #815 merged:** FAULT2, INEQSOLVED (re-cut), FAULT3, FAULT4, FAULT5, then #820, #816, the roles chain (#811, then its 14 patches), #818 (record, and the two test edits), #819 (`vite.config.js`, record), #821 (records), CF1, CF2 (records, notes), CF3 and CF4 (notes; CF4's row). That is the order of section 3 with #815 taken out: **seven units need a re-cut** (INEQSOLVED, #818, #819, #821, CF2, CF3, CF4), and none is a roles patch.

**Run on this order, in one scratch tree on `059916503`** (the faults patches, #820, #816, #811, the 14 roles patches, #818, #819, #821, CF1 to CF4, with the section 1 resolutions and the two test edits of section 1b; 43 commits): lint exit 0; build exit 0; first-load within the baseline (studentHome 691.1 KB, teacherHome 803.4 KB gzip); manifest identical (268 against 268). `ledger:switches` exit 1 for the one reason above (INEQSOLVED's records, not a merge); 413 hunks, none unexplained. Whole `npm run test:platform`: 21,451 tests, 21,448 passed, **1 failed**, 2 skipped. The one failure is CF4's missing switch row (section 1c: `FOLD_LOOK_ALIKE_CHARACTERS` has no row in the switch table); with the two test edits of section 1b the two other failures of the first run are gone. The suite does not run `ledger:switches`, so INEQSOLVED's records do not show in it; they show only in the command.

## The short answer

- **With #815 first, the order that needs the fewest re-cuts is:** #815 and the rest of its faults chain, then #820 and #816, then the whole roles chain (#811 to S), then #818, #819, #821, and the classroom faults (CF1 to CF4). Six units need a re-cut in that order, and none of them is a roles patch (one line of one roles test changes, section 1b). Section 3 has the count for the other orders.
- **Most re-cuts in that order are mechanical:** a switch-ledger record where both sides added lines next to each other ("keep both", the rule in AGENTS.md), or the shared classroom-faults notes file. The only textual conflict in a code file is `vite.config.js`, between #819 and the roles chain's last patch S (two adjacent imports and two adjacent `define` lines; keep both).
- **Two collisions are not textual, and a merge does not show them.** #818 (removing the dead first `requireClassTeacher`) and the roles chain's B1 (which changes the live one) merge clean but turn two tests red: the roles test that counts the address checks of today's administrator, and #818's own new test, whose stub does not know the question B1 adds. Two small test edits settle both (section 1b). I found them only by running the combined tree.
- **One failure is not a merge problem:** CF4 alone on `main` already fails `switchLedger.test.mjs` (its switch `FOLD_LOOK_ALIKE_CHARACTERS` has no row in the switch table). Section 1c.
- **No two of the seven open pull requests conflict with each other** (section 1). All the conflicts are between a pull request and a chain, or inside a chain of patches that were each cut on `main` alone.
- **I built the whole recommended order in one scratch tree** (section 4): 44 commits on `main`. Lint exit 0; `ledger:switches` exit 0, 413 hunks in 73 files, none unexplained; `build` exit 0; first-load within the baseline (studentHome 691.0 KB, teacherHome 803.4 KB gzip; the lane trees without these units read 690.0 and 802.2); the functions manifest 268 against 268, every definition identical. The whole platform suite is reported at the end of section 4.

## 0. What was compared

| Unit | What it is | Where it is | Files vs `main` | Applies alone on `main` |
|---|---|---|---|---|
| #811 (R) | roles lane, slice R: the rules let in a district administrator | PR head `a7e73bb72` | 25 | yes |
| roles chain | R, then A2a, B1 to B7, C1 to C3, N1, W2, S (15 patches, stacked) | `claude/lane-roles-district-admins`, `slice-patches/A2b/*` and `A3/*` (the re-cut chain from R `bad077635`) | 136 | yes, all 15 in order |
| #815 (FAULT1) | a correct solve counts | PR head `d7930709f` | 4 | yes |
| faults chain | FAULT1 (#815), FAULT2, INEQSOLVED, FAULT3, FAULT4, FAULT5 (6 stacked patches) | `claude/lane-challenge-solver-faults`, `slice-patches/CHAIN-1` to `CHAIN-6` | 37 | yes, all 6 in order |
| #816 | A4 script 2, a district's two messaging switches | PR head `26d9b9238` | 14 | yes |
| #818 (DEADFN) | removes a dead first declaration in `functionsCommon.js` | PR head `de5b79f5d` | 4 | yes |
| #819 (NOCALC) | no calculator for grades 6 and 7, with the teacher line | PR head `0e16155fb` | 30 | yes |
| #820 (AFFECTED) | a local command that lists the tests a change can reach | PR head `5ab1b3ad0` | 3 | yes |
| #821 (LP1) | a second Late Pass on one assignment | PR head `d5c99c546` | 26 | yes |
| CF1, CF2, CF3, CF4 | the classroom faults, four patches each cut on `main` alone | `claude/lane-classroom-faults`, `slice-patches/CF*` | 11, 12, 9, 5 | yes, each alone |
| LP2 | "I'm done" (`finishLatePass`), behind `LATE_PASS_FINISH` | **not built yet** (the lane says it is "in its gate now"; no patch is pushed) | n/a | section 5 |

Checks that the patches are what the lanes say: the faults chain's six trees equal the six trees in its table (`bcdcd9086`, `246245a19`, `852994020`, `4a4e1a340`, `da153eb6b`, `4b095d644`); the four CF trees equal their table's (`91cda5903`, `61708fcbc`, `3d0a1a7f3`, `620943e22`); the roles chain's R is the same tree as #811 (`545261061`); the DEADFN patch is #818's tree (`dc9ecc08c`); #820's and #819's PR heads are the patches' tips (AFFECTED, NOCALC with its teacher line).

**What none of these units does:** none adds or removes a function in `functions/` (the manifest stays at 268, every definition identical), so no count or list that pins the function set is touched by any of them, except `tests/platform/tenancy/tenancyInventory.mjs`, which the roles chain edits for `platformAuditLog` only (two lines, no function name). LP2 will change that (section 5).

## 1. What conflicts with what

Method: each unit (a pull request, or the tip of a chain) was made a commit on `main`; every pair was merged with `git merge-tree` (a three-way merge that writes nothing), and the files both touch were listed. A conflict is a textual conflict that the merge cannot settle; "overlap" is a file both change that does merge.

**The seven open pull requests among themselves: no file overlaps at all, and every pair is clean.** (#811, #815, #816, #818, #819, #820, #821: zero shared files, including the switch-ledger files.)

**Every conflicting pair (11 units, 55 pairs; these are all of them):**

| Pair | File | What the conflict is | Settled how |
|---|---|---|---|
| roles chain x #818 | `docs/plans/switch-ledger/functions/functionsCommon.js.json` | the record of the same source file: both added entries; first in the chain at A2a. The code in `functionsCommon.js` merges (different lines) | keep both entries |
| roles chain x #819 | `vite.config.js` | **code**: both add an import and a `define` entry next to each other (`DISTRICT_ADMIN_SCREENS` from slice S; `COURSE_CALCULATOR_RULE` from #819). First in the chain at S | keep both imports and both `define` lines (done in the scratch tree; the build passes) |
| roles chain x #821 | `docs/plans/switch-ledger/functions/rewardsFunctions.js.json`, `.../shared/rewardActionStore.mjs.json` (first at B6), `.../src/App.jsx.json` (first at S) | records. The code merges: B6's hunks in `rewardsFunctions.js` are in `awardClassPoints`, `reverseClassPointAward` and `rewardTeacher`; LP1's is in `setLatePassClassPolicy`, far from them | keep both entries |
| roles chain x CF2 | `docs/plans/switch-ledger/src/App.jsx.json`, `.../src/auth/AuthProvider.jsx.json` | records, first at S. `App.jsx` and `AuthProvider.jsx` themselves merge | keep both entries |
| #821 x CF2 | `docs/plans/switch-ledger/src/App.jsx.json` | the same record | keep both entries |
| faults chain x #819 | `docs/plans/switch-ledger/src/QuestionEngine.jsx.json` | the record; first at FAULT3 (auto-submit), FAULT4 and FAULT5 inherit it. `QuestionEngine.jsx` itself merges | keep both entries |
| CF1 x CF2, CF1 x CF3, CF1 x CF4, CF2 x CF3, CF2 x CF4, CF3 x CF4 | `docs/plans/switch-ledger/notes/classroom-faults.md` | each patch adds the same notes file as a new file with its own text | the later one appends its section |

**Pairs that share files and merge clean (listed because they can still need a test run):** the roles chain and the faults chain share `functions/liveChallengeFunctions.js` and its ledger record (B5 against FAULT2): different functions, auto-merged, no conflict. The roles chain and #819 share `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` (roles A2a, C2 and S; #819): different rows, auto-merged.

### 1b. Merges that are clean in text and still turn a test red (found by running the combined tree)

**#818 (DEADFN) and the roles chain's B1.** #818 removes the dead first declaration of `requireClassTeacher` in `functionsCommon.js`; B1 changes the live one (it asks `districtAdminOfRecordFor(request)`). Git merges them with no conflict, and two tests fail:

1. **`tests/platform/districtAdminOfRecord.test.mjs`** (B1's file) counts the address checks of today's administrator and lists the dead copy as "kept: dead code, shadowed" (`requireClassTeacher: [KEPT.shadowed, EXTENDED]`, and 56 sites in all). With the dead copy gone it finds 1 and 55. Edit: `requireClassTeacher: [EXTENDED]` and `55`.
2. **`tests/platform/functionsNoRedeclaredFunctions.test.mjs`** (#818's own new test) builds `requireClassTeacher` alone from its source text with a fixed list of the names it uses. B1's version uses `districtAdminOfRecordFor`, which that list lacks, so the call throws (`Cannot read properties of undefined (reading 'classSnapshot')`). Edit: add `districtAdminOfRecordFor` to the list, stubbed as `async () => () => false`.

I made both edits in the scratch tree: the two files pass, 9 of 9. **Whichever of the two merges second is re-cut for these:** if #818 goes after the roles chain, #818 carries edit 2 and a one-line change to a roles test (edit 1); if #818 goes first, B1 carries both.

### 1c. A failure that is not a merge problem: CF4

`main` with CF4 alone, no other unit, fails `tests/platform/switchLedger.test.mjs` ("every switch the code ships has a row in the ledger"): CF4's switch `FOLD_LOOK_ALIKE_CHARACTERS` has no row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`. CF4's own page says its whole suite had not been run when it was cut. It needs the row before it merges, in any order. That document is also edited by #819 and by the roles chain (A2a, C2, S), so the row will land next to rows those add: the merge of the text is automatic, but run the test after.

**Everything else is clean and shares nothing:** #816 and #820 conflict with nothing and share no file with anything (#816 is the only one that edits `package.json` and the workflow, and nothing else does). CF1, CF3 and CF4 conflict with nothing but each other's notes file.

## 2. The units that touch the same files, by file (for whoever re-cuts)

| File | Touched by |
|---|---|
| `docs/plans/switch-ledger/functions/functionsCommon.js.json`, `functions/functionsCommon.js` | roles A2a, B1, B2, C2; #818 |
| `docs/plans/switch-ledger/src/QuestionEngine.jsx.json`, `src/QuestionEngine.jsx` | #819; faults FAULT3 |
| `vite.config.js` | roles S; #819 |
| `docs/plans/switch-ledger/functions/rewardsFunctions.js.json`, `.../shared/rewardActionStore.mjs.json` | roles B6; #821 |
| `docs/plans/switch-ledger/src/App.jsx.json`, `src/App.jsx` | roles S; #821; CF2 |
| `docs/plans/switch-ledger/src/auth/AuthProvider.jsx.json`, `src/auth/AuthProvider.jsx` | roles S; CF2 |
| `functions/liveChallengeFunctions.js` and its record | roles B5; faults FAULT2 (auto-merges) |
| `docs/plans/switch-ledger/notes/classroom-faults.md` | CF1, CF2, CF3, CF4 |

## 3. The order that needs the fewest re-cuts

**The rule.** A conflict is symmetric: whichever of the two merges second is the one re-cut. So the number of units re-cut is at least the size of the smallest set that covers every conflicting pair (a vertex cover), and an order achieves it only if the covered units all come after the others. The pairs are the table in section 1 with each chain as one unit.

- The CF notes file makes CF1 to CF4 a complete group of four: three of the four must be re-cut in any order (only the notes file; section 6 says how to make this zero).
- The rest of the pairs (the roles chain with #818, #819, #821 and CF2; #821 with CF2; the faults chain with #819) are covered by either {roles chain, #819, CF2} or {#818, #819, #821, CF2}.
- Either way the smallest is 5 or 6 units; which one is cheaper depends on what a "re-cut" costs, and a re-cut of the roles chain is not like the others. It is 15 stacked patches, each one audited; a re-cut of A2a, B6 or S changes the base of every patch after it.

**Recommended order, with #815 first (the owner's word): put the roles chain before everything it conflicts with.** Re-cuts: 6 units, all of them leaf pull requests or patches, and none is a roles patch. The other way round (roles last) needs 4 + 3 = 7 re-cuts, three of them roles patches with a rebase of the ones after them.

| # | Unit | Merges clean after the ones before it? | If not: what is re-cut |
|---|---|---|---|
| 1 | **#815** (FAULT1) | yes (first) | none |
| 2 | faults chain: FAULT2, INEQSOLVED, FAULT3, FAULT4, FAULT5 | yes, each on the one before | none |
| 3 | **#820** (AFFECTED) | yes | none |
| 4 | **#816** | yes | none |
| 5 | **roles chain**: #811 (R), A2a, B1 to B7, C1 to C3, N1, W2, S | **yes, all 15 after 1 to 4** (tried: no conflict, no change to any patch) | none |
| 6 | **#818** (DEADFN) | no | the record `functionsCommon.js.json`: keep both entries; **and two test edits (section 1b)**: its own `functionsNoRedeclaredFunctions` test must stub `districtAdminOfRecordFor`, and the roles chain's `districtAdminOfRecord` test must drop its shadowed-copy entry (56 to 55) |
| 7 | **#819** (NOCALC) | no | `vite.config.js` (keep both imports and both `define` entries) and the record `QuestionEngine.jsx.json` |
| 8 | **#821** (LP1) | no | three records: `rewardsFunctions.js.json`, `rewardActionStore.mjs.json`, `src/App.jsx.json` |
| 9 | **CF1** | yes | none |
| 10 | **CF2** | no | records `src/App.jsx.json`, `src/auth/AuthProvider.jsx.json`, and the notes file (append) |
| 11 | **CF3** | no | the notes file (append) |
| 12 | **CF4** | no | the notes file (append); and **its own missing switch row (section 1c)**, whatever the order |
| 13 | **LP2**, once built | not yet known; section 5 | |

Units 1 to 5 can swap places among themselves (#820 and #816 conflict with nothing and share no file with anything; the faults chain and the roles chain are clean in both orders). Units 6 to 12 can come in any order among themselves, except that CF2 re-cuts the same `src/App.jsx.json` record as #821 whichever of the two is second.

**The count in each order (units re-cut / patch files re-cut):**

| Order | Units re-cut | Of which a roles patch |
|---|---|---|
| **roles chain early (above)** | #818, #819, #821, CF2, CF3, CF4 = 6 | none |
| roles chain last, #815 first | #819, CF2, CF3, CF4, and in the chain A2a (the #818 record), B6 (the #821 records), S (#819, #821, CF2) = 7 patches | 3, plus the rebase of every roles patch after A2a |

## 4. The recommended order, built end to end (what I ran)

In a scratch worktree on `main` `33782fbd1`, the sequence in section 3 in full, never pushed: the six faults patches by `git am --3way`; #820 and #816 by merge; #811 by merge, then the 14 roles patches (A2a to S) by `git am --3way`; then #818, #819 and #821 by merge with the resolutions of section 1; then CF1 to CF4 by `git am --3way` with the same resolutions. 44 commits on `main`.

- The faults chain, #820, #816, #811 and all 14 roles patches applied with no conflict.
- #818, #819, #821 and CF2, CF3, CF4 needed the resolutions listed in section 3. (My first pass over CF3 went wrong for a reason of mine, not CF3's: CF2's `git am` was still open when it started. Applied again on its own, CF3 conflicts only in the notes file.)
- **lint: exit 0.**
- **`npm run ledger:switches` against `33782fbd1`: exit 0, 413 hunks in 73 files, none unexplained, none without a box.** (It also lists `main`'s own live entries that have not been moved to `on-main/` yet, as it does on `main` today; that fails nothing.)
- **`npm run build`: exit 0. `check:first-load`: within the baseline** (studentHome 691.0 KB gzip, teacherHome 803.4 KB gzip; the lane trees without these units read 690.0 and 802.2).
- **`functions-manifest --compare 33782fbd1`: 268 against 268, every definition identical.**
- **Whole `npm run test:platform` on this tree: 21,451 tests, 21,446 passed, 3 failed, 2 skipped.** The three failures are two collisions between #818 and the roles chain (section 1b: the `districtAdminOfRecord` count, and `functionsNoRedeclaredFunctions`), and CF4's own missing switch row (section 1c). With the two test edits of section 1b, the two files pass (9 of 9 tests), run again on that tree. I did not run the whole suite again after the edits, and CF4's row is not written, so the suite is not shown green on this tree.

What this does not show: the Firestore emulator suites, the rules tests and the browser drivers were not run on the combined tree; each chain's lane ran them on its own tree. The rules draft and the isolation tables change only in #811 and the roles chain, so nothing of the other units meets them in `firestore.rules`.

## 5. LP2 ("I'm done", `finishLatePass`): not built, so this is a prediction

The lane's page says LP2 is built on LP1 behind `LATE_PASS_FINISH` (off) and is "in its gate now"; there is no patch and no commit to try. From what LP2 is:

- **It must be applied after LP1 (#821)**, and it conflicts with everything LP1 conflicts with, for the same files: the roles chain at B6 (the `rewardsFunctions.js.json` and `rewardActionStore.mjs.json` records) and at S (`src/App.jsx.json`), and CF2 (`src/App.jsx.json`), unless it is cut after them.
- **It adds one function** (`finishLatePass`), the only unit here that does. That changes the callable count and list lines in `tests/platform/districtRequestCoverage.test.mjs`, `tests/platform/tenancy/tenancyInventory.mjs` and the functions manifest, which no unit in the table touches (the roles chain's two lines in `tenancyInventory.mjs` are elsewhere in that file). So LP2 will collide on those lines with anything else that adds a function: **the restroom pass on the spine adds ten**, and its integration onto `main` will touch the same lines, so LP2 and the restroom pass should not be cut against each other; whichever merges second is re-cut for those count lines.
- Cut it on the tip of the order above (after 12) and it needs no re-cut for the records of the other units; if it is cut on LP1 alone, expect the same three records as #821.

## 6. Which patches need a re-cut whatever the order

Each conflicting pair costs one re-cut of the second one. These pairs cost one whatever the order, so these units cannot all be clean:

1. **CF1 to CF4 (the notes file): three of the four, in any order.** It is mechanical, but it is three re-cuts. **Zero if the lane sends the four as one series with the notes file written once** (the page says each was cut on `main` alone, so each creates the file): that removes six of the pairs.
2. **The roles chain against #818, #819, #821 and CF2: one side of each.** If the chain goes first (the order above), the four small ones are re-cut; if it goes last, three of its patches are (A2a, B6, S) and #819's `vite.config.js` hunk still needs the same resolution, on S.
3. **#821 against CF2** (`src/App.jsx.json`): one of the two, whichever is second.
4. **The faults chain against #819** (`QuestionEngine.jsx.json`): one of the two. The chain's FAULT3 to FAULT5 are the ones touching it; #819 is a single pull request, so re-cutting #819 is cheaper than three patches. (If #819 went before the chain, the chain's FAULT3 would be the one re-cut and FAULT4 and FAULT5 inherit it.)

Neither #816 nor #820 needs a re-cut in any order; #815 and CF1 need none in the order above.

5. **#818 against the roles chain's B1: two test edits** (section 1b), one side of the pair, whatever the order.
6. **CF4's switch row** (section 1c): not a pair, but CF4 cannot merge without it.

**What is mechanical and what is not.** Every item in 1 to 4 except one is "keep both entries" in a switch-ledger record or "append the section" in a notes file, the two cases AGENTS.md names (two lanes boxing neighbouring lines: keep both). The one that is code is `vite.config.js` (#819 and slice S), and it too is "keep both". Items 5 and 6 are test edits, not merges. After every re-cut run the ledger again (`npm run ledger:switches`), because a hunk's key follows its text, and run the whole suite, because 5 is only found that way.

## 7. What was not checked

- The patches' own gates (rules, emulator, browser) on the combined tree: not run, see section 4. And the whole platform suite was run once, before the two test edits and CF4's row; it is not shown green after them.
- The spine-side units (the restroom pass, the lead's integration packages): not part of this question; the spine is not `main`, and `main` is frozen at `33782fbd1`.
- LP2: not built; section 5 is a prediction from its description, not a trial.
- Whether the owner wants this order: it is a recommendation, and the first merge (#815) is the owner's.
