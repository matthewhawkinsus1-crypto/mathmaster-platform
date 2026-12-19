# Lane challenge-solver-faults: status

Branch `claude/lane-challenge-solver-faults`. Nothing here is a pull request, a merge or a deploy. The work is one stacked chain of six commits on main `33782fbd13e634fb070afce3ce4dc6ddcfe4c880`, each applying on the one before; a patch per commit is in `slice-patches/` (`git am` them in order). The lane branch carries the patch files and this page; the chain's commits are the ones named below. One shared ledger note, `docs/plans/switch-ledger/notes/challenge-solver-faults.md`, has a section per commit.

## The chain

| # | Change | Patch | Base | Commit | Tree | sha256 | Ledger box |
| - | ------ | ----- | ---- | ------ | ---- | ------ | ---------- |
| 1 | A correct solve counts (FAULT1) | `CHAIN-1-FAULT1.patch` | `33782fbd13e634fb070afce3ce4dc6ddcfe4c880` | `f2d8597fd66fcf9ae221edda30d7225c30fcf9dc` | `bcdcd90865dd9cf19cdc755d68854aeb34f7fbb1` | `27bec5b1a9b4dc90b51887f7827c9823a23f66cab912cbe746772908f4b97afb` | d |
| 2 | Never the same equation twice in a row (FAULT2) | `CHAIN-2-FAULT2.patch` | `f2d8597fd66fcf9ae221edda30d7225c30fcf9dc` | `64a61826c6c9f8a69e5e3e1fd8033c7ec61a2208` | `246245a19d34018478979f77a962ad0045ad833e` | `3c34c5b2ed7a645e0312b8c4f2db6c0100f144891b1c4d2f86e29a6f0159998d` | d |
| 3 | Solved form for inequalities (INEQSOLVED) | `CHAIN-3-INEQSOLVED.patch` | `64a61826c6c9f8a69e5e3e1fd8033c7ec61a2208` | `b9f22eb1df6ad802ba0a64e613c367552659d285` | `852994020590545ea63553532483edcbde269239` | `1f2b819cfe70f640f57ce99e9f2c6e5f7773e50aafe4edc2467a73c7ee2b1141` | a |
| 4 | Submit by itself when the variable is isolated (FAULT3) | `CHAIN-4-FAULT3.patch` | `b9f22eb1df6ad802ba0a64e613c367552659d285` | `b595eda719ccc0258ca2969eb981ff2ef7ec9f18` | `4a4e1a3401af3744975b3e2819260248869725fa` | `6a4ae17844bab0e6b8bc94c951d2a81f62f19cbb28ae75e9f52dd7f7d94184dd` | d |
| 5 | A click without a drag is not a wrong answer (FAULT4) | `CHAIN-5-FAULT4.patch` | `b595eda719ccc0258ca2969eb981ff2ef7ec9f18` | `ca68d1790b7aa90138b70a817d76005690d4b88c` | `da153eb6b7089c00d94a2bf93b5e856fca250e6f` | `01be16288ad2e09ec728b7cf3c74ef16e09fc56a944a153ef94a0f9442b0b0a7` | d |
| 6 | Can't Be Determined only off the graph (FAULT5) | `CHAIN-6-FAULT5.patch` | `ca68d1790b7aa90138b70a817d76005690d4b88c` | `f8db09677cd9cba2a04a4d1ce83d31835c6688ce` | `4b095d6448ddcc2695e870cc3bcebfe14c31a5ef` | `bae9dfb7f6e5eb39e8eab2b1a666e1118648e5f27189f40af1a414863ac3f539` | a |

Order note: INEQSOLVED is commit 3, ahead of auto-submit, so an unisolated inequality (`2*x < 10`) is never sent for a student.

## What each was, and what the audits changed

1. **A correct solve counts.** Not about step count: `gradeSolverRaceRelation` read the answer side only if it was a plain number, so `x = (20-5)/3` was wrong. A letterless chunk with an operator is now read as its value (12 significant figures, a division by zero is no value, literal equations not folded). Audit-confirmed; the audit's near-miss pin is in (`x = (20-4.988)/3` refused; two significant figures turns it red).
2. **Same equation back to back.** 721 repeats in 6,000 simulated plans, all in literal races of 15 or 20 rounds. `previous` is passed by both planner branches and the swap (the swap also passes the round it replaces). Audit changes folded in: the swap test now fails on the old last resort (the first draw is the neighbour), the mixed branch's `previous` is pinned (and the test says why a behaviour case cannot reach it), and the swap excludes the replaced round.
3. **Solved form for inequalities** (owner's decision, 17 Dec). Linear inequality answers and each branch of an absolute-value inequality answer count only when the variable is isolated; arithmetic on the other side still counts; either side may hold the variable with the direction right. Only the Solver Race grader changes (pinned: Inequality Rush, assignments and Path graders are untouched). The "established full answer" pin and the absolute-value `or_closed` full-credit pin are rewritten to the new rule, and say so. The workspace's "complete" already required a solved relation, so the screen never said "solved" for `2*x < 10` (tests hold it, an OR branch included).
4. **Auto-submit.** Audit changes folded in: an explicit tool list (step algebra only), a positive verdict only (complete AND `isCorrect === true`; a fake tool is never sent), the button's own refusals as one shared predicate (scaffold guards included), a 500 ms visible "Solved — sending your answer…" moment that an edit cancels, and a browser driver (`tests/browser/liveChallengeAutoSubmit.mjs`) for solved → note → one send, unsolved not sent, a screen that did not ask unchanged, a failed send keeps Submit. The delay: long enough to see the finished answer and still Undo, short against a round of a minute or more. The owner will want to look at it live.
5. **Click without a drag.** A press is a drag after 6 px of travel. A click arms tap-to-place, which already says what to do next, keys included; I removed my own note so the student reads that one. Browser driver (`tests/browser/stepSolverClickNotDrag.mjs`, red on main): a click and a 3 px wobble do not shake, Enter does not, a 60 px drag onto nothing still does.
6. **Can't Be Determined.** The between-grid-lines variant is gone; pastEdge runs from Easy up for solution questions. Audit changes folded in: the settings check refuses a question none of the chosen kinds can ask (a teacher's sentence, with a test, and a test that the table matches the generator's catalogue), and a pin on `SYSTEMS_GENERATOR_VERSION` 2. Release note in the ledger note: a live room at the release refuses to issue or grade.

## Seen, left alone, and proposed (not built)

- FAULT2 variety, proposed: (a) more literal-equation structures with a numeric parameter (the family has ten shapes and three letter sets); (b) avoid the same structure kind twice running when the family has others; (c) wider numbers by band, so challenge is not just one more step; (d) remember a class's last game's keys, so game 2 does not open on game 1's equations. What governs variety today: 56 catalogue structures (linear 14, literal 10, inequality 8, absolute equation 8, absolute inequality 8), the band plan (first 40% foundation, to 70% developing, then advanced, last round challenge), numbers drawn from the room seed, and uniqueness only inside one match.
- A Systems Rush room open at a release: the smallest option that lets it finish on its old version is to keep the old generator as a frozen copy (`systemsGeneratorV1.mjs`, verbatim, ~850 lines) and have `liveChallengeFunctions.js` (the `{ version, generate, publicQuestion }` at the systems rules loader) pick the generator by the room's stored `generatorVersion`. Cost: one duplicated file to carry until no room can still be on version 1. Not built; the lead's word first.

## Gates

**The chain's tip** (`f8db09677cd9cba2a04a4d1ce83d31835c6688ce`, re-cut on main `33782fbd1` with audit two's changes: INEQSOLVED pins `x < 10 - x` and an OR branch with x on both sides; auto-submit browser driver now drives a Solver Race catalogue inequality and Undo cancelling the send; the FAULT5 note names the read-only open-room check): `npm run test:platform` **21327 tests, 21324 pass, 0 fail, 3 skipped**; `npm run build` ok; `npm run build:firebase` ok; `npm run lint` warnings only, none from the changed files; `npm run ledger:switches` clean. Every earlier commit of the chain, in its own checkout: lint warnings only and the ledger clean. The first full run of the tip found two source pins on the Submit button's old expression (`followThroughParts.test.mjs`, `typedEntryScreens.test.mjs`); they were rewritten to the behaviour they protected (the shared predicate) and commits 4 to 6 were re-cut, which is why their hashes differ from the first message.

**Emulator and browser, run on the lane (this container runs the Firestore emulator and Chromium):** `npm run test:rules` 389 of 389 (earlier lane tree). `tests/integration/systemsRush.test.mjs` 13 of 13 (on the earlier FAULT5 tree; it passes with the new reading-guide wording). Browser drivers: `liveChallengeAutoSubmit.mjs` (new) clean, `stepSolverClickNotDrag.mjs` (new; red on main) clean, `systemsRushScreens.mjs` all passed, `stepAlgebraStructureTools.mjs` clean. Live Challenge emulator suites on the chain's tip: launch 10 of 10, finish 656 of 656. `tests/browser/liveChallengeGame.mjs` is red on unmodified main in this container (the same 5 FAIL lines with and without the changes), so it is counted neither way.

**DEADFN** (its own patch, `slice-patches/DEADFN.patch`: base `f27e5a596b76f9d25d32e1751a20c610b0ee1a0b`, commit `5a6a0e8ee3d17456fba2829df0b0b22ad44c0e37`, tree `5011ea8d73140b127d1e6b54aacc15243f2cfb8c`, sha256 `ec1bf891488e485523f5c32e6076487612e5d2e35ddf5855de59e191139fb869`, box c): manifest identical (268 functions, every definition the same); its own tests, lint and ledger pass; whole suite on its own tree: **21299 tests, 21296 pass, 0 fail, 3 skipped**; build ok.

**NOCALC** (its own patch, `slice-patches/NOCALC.patch`: base `f27e5a596b76f9d25d32e1751a20c610b0ee1a0b`, base `33782fbd13e634fb070afce3ce4dc6ddcfe4c880` (take-away-only and the owner's no-class reading folded in), commit `e66602c579bf14b9bfa875862609895c54d80a8b`, tree `94bacbec516181d6f8d69bae04a801b6a160c549`, sha256 `ebafdbce631e3ea4e267a320e948ce74d8ad577b6adcb64f6070a0e7fbe1b984`, box a, ships ON): its own tests 13 of 13 (the mutations red), ledger clean, first load measured (studentHome 689.9 to 690.3 KB gzip, 193 to 194 files; teacherHome 802.0 to 802.5, 233 to 234). With the switch off the build is not byte-identical (the context and the `course` argument stay); the page's note says so. Whole suite on the patch's own tree: **21317 tests, 21314 pass, 0 fail, 3 skipped**; build ok. (The earlier cut's first run found one real gap, a missing row for the new switch in the switch ledger document (`switchLedger.test.mjs`); the row is added and the patch re-cut.

## First task (calculator, grades 6 and 7)

Answered by message; NOCALC is the next patch after this chain (the lead's ruling: ships switched on, one folded constant, both states tested), then DEADFN.

## Later additions

- **Emulator suites on the chain tip f8db09677cd9cba2a04a4d1ce83d31835c6688ce (pushed head a7c8d228):** live-challenge launch 10 of 10, challenge-finish 656 of 656, callable-isolation 5 of 5.
- **NOCALC teacher line** (owner-approved wording, 2026-12-18), its own commit on e66602c579bf14b9bfa875862609895c54d80a8b: `slice-patches/NOCALC-2-teacher-line.patch`, commit `0e16155fb735ad7ba8cf635da5e7c37f3d104c84`, tree `162043e3deafd43e6f3dba344762d1c736532f6b`, sha256 `a4a6e93635e6848abbab5056b689f3c42b3a32b7eb475ffb86492a76b019eee4`. Whole suite on that tree: 21318 tests, 21315 pass, 0 fail, 3 skipped; build ok; first load unchanged by the commit (studentHome 690.5 KB, teacherHome 802.6 KB gzip, with and without it); lint warnings only, none new; ledger clean.

## AFFECTED: tests affected by this change (local command)

Patch `slice-patches/AFFECTED.patch`, one commit on main `33782fbd13e634fb070afce3ce4dc6ddcfe4c880`.

- Commit `5ab1b3ad0d7f5b97b3c75a03a46859a1532ec341`, tree `cf0c8b9b4ea6ee9a691be1e336b490c26ebb3141`
- sha256 `cf3d231087673a9a0fa728f1d76ebf9c8c1f68be2783d1e2359c600a5d0b01d0`
- Scripts and one test file only. No product code, no CI change, no package.json change.
- Use: `node scripts/tests-affected.mjs --base origin/main` (also `--files`, `--run`, `--why`, `--direct`, `--json`).
- Wide changes (shared graders, rules, build or package files) print WHOLE SUITE REQUIRED. It never replaces the whole-suite gate.
- Known gap, named in the test: `calculatorDriversWaitForFocus.test.mjs` reads browser drivers by behaviour, not path.
- Gate: whole test:platform 21,307 tests / 21,304 pass / 0 fail / 3 skipped; lint (no warnings from the new files), ledger, build pass. Its first full run found one real failure (every script must import the operator load guard first); fixed by adding the import, rule untouched.
- Not run: browser drivers (none apply), emulator suites (no product code changed).

## Re-cut of CHAIN-2..6 on main 3a99478de11e3172e45e239c7159c1fd93d65752 (tree 4807bc9d, after #815, #821, #822)

CHAIN-1 is merged as #815; its patch file is kept for history only. Each step applied with git am --3way and its tree is the one below. Steps 3-6 were re-cut on this base: the solverRaceEquivalence ledger record is re-boxed as a (inequality only), and the QuestionEngine ledger file is a keep-both of the NOCALC records and mine, sorted by key. The ledger was run at every step 3-6 (clean).

| Step | Patch | tree after | sha256 |
| --- | --- | --- | --- |
| 2 | CHAIN-2-FAULT2.patch | 4f7087feaa050e20868183cde093eb62a3fa3cc5 | 9745c4052ad24311f6a771297a54f0f0e9bf833856c5fc16e7faba15259c739e |
| 3 | CHAIN-3-INEQSOLVED.patch | d3f231ae49207485c4b871fedbba13831a1fc9f3 | 3cdb3e51f2d4b82044646ad97f03d73ecf33c33e132a7f09bacb26cbbd406922 |
| 4 | CHAIN-4-FAULT3.patch | fcf81477cfd954007cfe0084e22117dfe7f961df | dc706bfd73d21fe63ec69eaf59b757f946b2694432d168a5ceef20e9747e3c65 |
| 5 | CHAIN-5-FAULT4.patch | 63bd05a7c5c79784e6d97c45d6c51cb21f3e139b | 70b649f99788691c4f3d9e181458d593c75db7985918d4ade06023580904f10c |
| 6 | CHAIN-6-FAULT5.patch | 0082e09bee0a9d8254ffd8bccc8e493164da026c | 64881b17cb3ae292155feb904934a32a245175385e778a3bfa3a841635d61e4d |

Gate on the head (tree 0082e09b): whole test:platform 21,391 tests / 21,388 pass / 0 fail / 3 skipped; build and ledger pass; lint warnings only. Not re-run on the re-cut: emulator suites and browser drivers (the product code is the same as in the earlier gated chain; only ledger JSON differs at steps 3-4). An earlier run failed the ledger key-order test; fixed by sorting.

## Fixes on top of the open PRs #826, #827, #828 (red CI: theme colors, then the phone-round journey)

Each patch is two commits (git am onto the PR's current head, no rewrite): (1) the sending status uses `var(--mm-success-text)` with no hex fallback (`audit:theme-colors` was 1, baseline 0), with its switch-ledger record re-keyed (box d); (2) the `phone-round` journey in `tests/browser/liveChallengeShellQa.mjs`, and the pin on it in `tests/platform/liveChallengePhoneHoldsDrivers.test.mjs`.

Root cause of the journey failure: it read "Points banked this round" after the last step and then pressed Submit. The line first appears when the equation reaches `x = ...`, which is also when the 500 ms auto-send timer starts; on a slow runner the verdict came first and took the line away. The student sees the line from that step until the verdict (about half a second plus the round trip), and then "Correct!". Not a product loss. The journey now holds each phone's answer on its way to the server, reads the line and writes the +1,000 maximum over it while no verdict has come back, counts the held calls (sent by itself, once, no Submit press), then lets them go and waits for the verdict and the line going. Every earlier check stays. The pin was rewritten to that behaviour and goes red if the sent-once check, the route, or the release is broken.

| PR | applies on | patch | sha256 | tree after |
| --- | --- | --- | --- | --- |
| #826 | 637ddecaa | FIX-826-theme-token-and-journey.patch | ff014b70dbe96b08493694af88aab39c240d420f5ffea17b6626bd1bac2652b1 | 604ea49df835e63aeda2a19eb0a3682023d75d67 |
| #827 | d90783b1f | FIX-827-theme-token-and-journey.patch | a8f35dc81fefa0e28243c40520a6992c8a826a73d5b18c60690ac5d68e0622a3 | c58010d1b24b04f9d7db76f1f7876a81128b34dc |
| #828 | 4f1a1b37a | FIX-828-theme-token-and-journey.patch | f5c206089097e0bf7456f8b7761bb3f7cdeefdca87a589b0734d0d835ae60821 | 929c94a1b54ac309fc27a91cb3334f4093698a37 |

Gate on the #828 result (tree 929c94a1): whole test:platform 21,391 / 21,388 pass / 0 fail / 3 skipped. Every step of the "Tool tests, audits, builds and lint" job (22 steps incl. audit:theme-colors, answer-acceptance, ledger, build, build:firebase, lint) passes; the script is kept in my gate from now on. Browser: whole liveChallengeShellQa.mjs (every scenario) no findings; liveChallengeChoiceKeyboard, liveChallengeAutoSubmit, stepSolverClickNotDrag, stepAlgebraReplay, stepNotQueued, stepAlgebraFirstOperand, workflowStepEnter, closedQuestionEnter, submitNotQueued, unansweredChoiceGates, showTheStep, systemsRushScreens, algebra2RadicalStepAlgebra all pass. check-family-version-bumps passes. Not run: the other workflows the planner names for these files (accessibility, interactive-capability, path-tool contract, question-family cases, work-view, theme certification beyond audit:theme-colors, student-teacher journeys, option-b class-rewards/teaching/projector-privacy). QuestionEngine auto-send is off unless a caller sets the prop, so those exercise unchanged paths, but they were not run here.

## A sign-in that names a never-issued district is refused before three callables write (readiness lane's find in R2)

Found by the readiness lane cutting R2. With `requestDistrictFromAccount` on, three callables wrote first and were refused after, or answered "internal", when the caller's sign-in names a district the platform never issued. Reproduced on main 0e2ed7cd5 (a root administrator or teacher with an unissued district, with R1+R2's switches on; with the switches as shipped all three answer, and the pinned tables say so):

- `manageAssignmentLifecycle` (archive): the assignment was archived, then the clock hold's stamp refused. One write before the refusal.
- `managePlatformHealthReporting` (set): the setting changed, then the audit line was refused: the change stood with no line.
- `migrateStudentAssignmentOverrides` (a real backfill): answered "internal" ("That change could not be saved") instead of a permission refusal; the error translation did not recognise the district refusal.

Fix (the lead's ruling: only with `requestDistrictFromAccount` on; switch off, every pinned cell is identical): `refuseUnissuedDistrict(auth)` in `functions/lib/districtStamp.js`, called first in each of the three right after its own role check. It asks `requestDistrict()` and gives its refusal as the same permission-denied "This account is not assigned to a district.". No new function, manifest identical, no behaviour change for a known district.

| Base | Patch | commit | tree after | sha256 |
| --- | --- | --- | --- | --- |
| main 0e2ed7cd52d1f534ad5f91dc0218500cdf1b3b8d | UNISSUED-DISTRICT.patch | d3998164b5ac51b0749dfc7acedc698f953233e5 | 4ba815eaa989ddb619f963159526e8b81dca710c | d71e4e6a3f319bb8547b55d37ec868b3811dd7d074dff7848a5d8e7075815ba3 |

Tests: `tests/platform/unissuedDistrictRefusedFirst.test.mjs` (10 tests). On main with the fix taken out, the four refusal tests are red (the writes, the missing audit line, "internal"); the six others (known district answered with the same writes; switch off, an unissued district answered exactly as before) are green both ways. Mutations, each red: refuse even with the switch off (3 red); never refuse (4 red); health refuses after the write (3 red); the migration drops its call (1 red). Two source-text pins read the import line and had to learn the new name: `districtStamping.test.mjs` (rewritten to the behaviour: the stamp is fetched from districtStamp; breaking that import once goes red, 2 red) and `helpers/functionsBackendSource.mjs` (the stamp-removed text also drops the early refusal, so every other text contract sees what it saw before).

Gate: whole test:platform 21,393 tests / 21,390 pass / 0 fail / 3 skipped; all 22 steps of the "Tool tests, audits, builds and lint" job pass (ledger: 7 hunks, 4 box b, 3 box c, 0 unexplained, note `docs/plans/switch-ledger/notes/challenge-solver-faults-unissued-district.md`; build, first-load budget, build:firebase, lint 0 errors); emulator suites test:callable-isolation:emulator, test:callable-boundaries:emulator and test:rules exit 0, the isolation tables and the touched-before-refusing table unchanged. Not run: browser drivers (no screen changed).

### UNISSUED-DISTRICT, audit four's two changes (UNISSUED-DISTRICT-2.patch)

Two commits on top of d3998164 (no amend), `git am --3way`. It also applies on main 1a5ef9f30 after UNISSUED-DISTRICT.patch (tree 12158581002f6d02d38798f5266a7e796919b635 there).

| After | commit | tree | sha256 of the patch |
| --- | --- | --- | --- |
| d3998164 (base 0e2ed7cd5) | 51b8401af1d8495195ba14713fca45bd6f9ab021 | 472bd1c548e29eb4492fed7614862f812e649c04 | 44f1bd273f4e506a0c35c0237e5d04992389767f61d884bce2178bfe103ad7db |

1. The ledger. Audit four was right: on d3998164 `npm run ledger:switches` exits 1 (six records "gone"). My pin rewrite made `withoutDistrictStamp` strip the three calls and three imports, and the ledger reads the code through `withoutDistrictWiring`, so it could not see the lines it had boxed. Now `withoutDistrictStamp` keeps the early refusal (a combined import loses only `districtStampFor, `), and a separate `withoutEarlyDistrictRefusal` strips it for the text contracts only (`withoutDistrictContractWiring`, used by `functionsBackendSource`, `functionsDeclaration`, `functionsModuleDefining`, `callableSource`, `topLevelFunction`). The three import records were re-keyed (their text changed; box c). Ledger on the committed head: exit 0, 7 hunks, 4 box b, 3 box c, 0 unexplained.
   How my report said it passed when it did not: two things. The 22-step gate (which has the ledger) ran on the first commit, before I changed the helper for the failing pins. After the helper change I ran the ledger once and filtered its output to the two lines "without a box" and "unexplained", both 0; the "GONE" lines and the exit code were not read. Rule from now: the ledger is run after the last commit of a round, on the committed head, and its exit code is read (`npm run ledger:switches; echo $?`), not a grep of its summary. The gate script prints PASS or FAIL from the exit code, and is re-run after any change to a helper, a pin or a ledger file, not only after product code.
2. The caller list. `unissuedDistrictRefusedFirst.test.mjs` now holds every call of `refuseUnissuedDistrict` in `functions/*.js` to exactly `manageAssignmentLifecycle`, `managePlatformHealthReporting` and `migrateStudentAssignmentOverrides` (and none in `lib/` or `shared/`); adding a call to `setStudentAssignmentControls` goes red (1 red).

Gate on 51b8401af: whole test:platform 21,394 tests / 21,391 pass / 0 fail / 3 skipped; all 22 steps of the CI tools job pass, the ledger included (exit 0, read as above). Product code is unchanged since d3998164, so the emulator suites run on it (isolation, boundaries, rules: exit 0) were not re-run.

## AI LESSON IMPORT, FIRST SLICE: the plan (before any code; the lead, 2026-12-19)

Source: `docs/plans/2026-12-17-platform-ai-proposal.md` on the spine (`claude/district-platform-phase2`), sections F1, F2 items 1-5 and 20-22, F3, F4, F5 "smallest first slice", F6. Cut on main 94ba51c2b in `slice-patches/`. Four new functions, no other: `startLessonImport`, `draftAssignmentFromLesson`, `discardLessonImport`, `purgeExpiredLessonImports`. Patches: **A** foundation + the three functions that call no model; **B** `draftAssignmentFromLesson` (+ the page's changes to `authorAssignmentWithAI`, `repairAssignmentQuestionWithAI`, `assignmentAiSelfTest`); **C** `storage.rules` alone, labelled a rules/deploy-target change.

**Where the page and the lead's message differ, or leave a gap (the page wins; the lead decides the rest):**
1. The page lists no function to set a budget or the kill switch (`setDistrictAiBudget`, `setPlatformAiKillSwitch` are items 14 and 17, not approved now). I read both from documents (`aiUsageBudgets/{district}`, `platformSettings/aiKillSwitch`) that no browser can write and no function of this slice writes; a missing budget reads as a fixed default in server configuration, a missing kill switch as "allowed". The owner or an operator script sets them. No new function.
2. "Demo district only": main has one checked-in profile (tx-desoto) and no demo record yet. The switch `aiLessonImport` is per district and off for every district whose profile does not say on; I will not hard-code a district name. It is on only where the owner turns it on in that district's record. Tell me if you want a code-level allow-list too.
3. The page says no PDF library exists and none is chosen. Reading a text-layer PDF needs one: I propose `pdfjs-dist` (legacy build), pinned, imported only inside the draft function. A new dependency of `functions/`; say no and I stop at the text step.
4. The provider is the owner's (decision 46, not on the page). Patch B calls the model through an injected client; its default is today's existing provider call (`functions/lib/assignmentAi.js`), no provider change in this slice.
5. `aiLessonImport` in `DISTRICT_FEATURES` (shared with the browser's screen gates) adds a few dozen bytes to the first load. I will report the exact bytes from `check:first-load`; if you want literally zero, the switch is kept server-side only until the screen exists.
6. Signing an upload URL needs the functions' service account to be allowed to sign (Token Creator on itself): a deploy-time setting for the owner, not code. Named in patch C's note.

**Records (all written only by the server, each with `district` from its first write through the district stamp; each added to the tenancy inventory before its writer; browsers write nothing):**
- `aiLessonImports/{importId}`: `district`, `teacherUid` (no email), `status` (created, uploaded, drafting, drafted, failed, discarded), `course`, `kind`, `note` (≤ 500 chars), `file` {`path`, `contentType` (application/pdf), `maxBytes`}, `createdAt`, `expiresAt` (+30 days), `draft` (B: the questions, each `checked` or `needsYourLook` with the reason and its source page). A teacher reads only their own; rules cases in `tests/rules/`.
- `aiUsageLedger/{id}`: `district`, `part` ("import"), `tier`, tokens in/out/cached, cost (whole micro-dollars), `outcome`, `teacherUid`. No text, no email. Root-administrator read only.
- `aiUsageMonths/{district_YYYY-MM}`: `reservedMicros`, `settledMicros` for reserve-then-settle in one transaction. `aiUsageBudgets/{district}`, `platformSettings/aiKillSwitch`: read by the helper, written by no function here.

**Functions (who may call; each checks caller, kill switch, then the district's switch, before reading or writing anything):**
- `startLessonImport` (A): a signed-in teacher (a student, or no sign-in, is refused first). In: `course`, `kind`, `note?`, `fileName`, `contentType` (must be application/pdf), `sizeBytes` (≤ 10 MB). Does: refuses if the teacher already has 5 open imports; creates the record; asks the injected signer for a **V4 signed PUT URL**: one object `lessonImports/{district}/{importId}/lesson.pdf`, content type fixed, `x-goog-content-length-range: 0,<max>`, 10 minutes. Out: `importId`, `uploadUrl`, `expiresAt`.
- `discardLessonImport` (A): the teacher who owns it. Deletes the file and the draft now (status `discarded`, a tombstone with no content); another teacher's, another district's or a missing id answers the same "not found".
- `purgeExpiredLessonImports` (A, scheduled daily, once per district via the job wrapper): deletes files and drafts whose `expiresAt` has passed, that district only. A failure on one record is logged and does not stop the rest.
- `draftAssignmentFromLesson` (B): the owning teacher. Reserves the maximum cost first (refuses cleanly if it does not fit; 20 drafts a week per teacher); reads the uploaded PDF on the server (text layer, ≤ 10 pages, else a plain refusal); removes names, emails and ID-like numbers by fixed patterns; calls the model through the injected client; compiles with `compileAuthoringIntentV5`; the math engine checks keys for two actions only (solve an equation, solve a linear system), everything else "needs your look"; at most two repair rounds; stores the draft; settles the reservation and writes one ledger line. Nothing is saved, published or assigned. The draft opens in today's Preflight (the browser step comes with a later patch; the slice's first release is the server half).
- Changes (B): `authorAssignmentWithAI` and `repairAssignmentQuestionWithAI` build their request from structured fields on the server, are metered, and stop writing `teacherEmail` to the audit record; `assignmentAiSelfTest` is unchanged except for the single provider call path. Each follows the page's section 0.1, step 2, and is described again in B's own plan note before I cut it.

**Sent to the model:** the fixed instructions and schema; the PDF's text (≤ 10 pages) after name/email/ID removal; the course and kind; the teacher's note. **Never sent:** any roster, grade, student work, accommodation, student id or name; the teacher's name, email or uid; the district id; page images (none in this slice). A test builds the request from a file holding invented student data and asserts none of it is present, and extends `assignmentAiStudentDataBoundary`.

**The ledger:** reserve-then-settle in one transaction against the district's month and the teacher's weekly count; settle to the provider's real usage, refund a failure that never reached the model; one `aiUsageLedger` line per request. The 80% email and the district's usage page are later (they need functions not in the four).

**Tests (no network, no key, anywhere):** the switch off: every one of the four refuses with the district switch message, after the caller check, touching nothing, and a table pins that nothing else changed (first-load bytes, manifest apart from the four names, isolation tables for the four rows only); the switch on in one district and off in another; signed-URL options (path, type, length range, 10 minutes) by an injected signer; per-district isolation (district B never reads or discards district A's import) in the emulator; stamped records; inventory fail-closed; rules cases (a teacher reads own only, nobody writes); reserve-then-settle under concurrency (emulator); purge deletes only expired records of its district; the draft path with a fake model (valid draft, invalid draft repaired, still invalid kept "needs your look", over 10 pages refused, model failure refunds); `DISTRICT_FEATURE_FUNCTIONS` lists the four; each failing test broken once on purpose.

**Gate per patch:** `npm run lint`, `ledger:switches` (exit code read), the whole `test:platform` once on each final head, the 22-step CI job script, `build`, `check:first-load` (bytes reported), the emulator suites the touched areas name (isolation, boundaries, rules, plus the new import suite), then audit four. Browser drivers: none in A and B (no screen).
