# Lane: the solver on any question (DESIGN ONLY)

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
Branch: `claude/lane-solver-anywhere-design`, cut from `main` `0d98233056b03db7fdeea55a601d1b518bde6fb8`.
Reports to the integrator lead (`session_01L3q7PSFDwqr47go616HEWT`). Changes nothing under `src/`, `functions/`, `tests/`, `scripts/`, rules.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
Deliverable: `docs/plans/2026-12-20-solver-on-any-question-design.md` and static HTML mock-ups in
`docs/plans/2026-12-20-solver-on-any-question-design/`. Must fit the accepted substitution design
(`docs/plans/2026-12-20-solver-typed-substitution-design.md` on `claude/lane-solver-substitution-design`, section 6).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

## SLICE 3b: AUDIT TAKE (lanes lead, 04:05 UTC). The lead's checks passed: suite 21,590 passed and 0 failed, rules 414, finish 670/670 (one re-run for the #853 interference). A ready row on the lead's board at `873bc1c94`; do not touch that patch. **Hold slice 5 until slice 4's verdict;** nothing merges until the release is reported.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**The lead's question: the third skipped test in my platform runs.** It is `tests/platform/kGrading_classroomRegradePlan.test.mjs:507`, "the stored shapes and the old verdicts are the pre-K code's own". It is skipped with "commit 4dc216e is not in this clone": it checks its fixtures against that old commit (`PRE_K_COMMIT`, `tests/platform/helpers/classroomRegradeFixtures.mjs:34`), and this container's clone is shallow (`git rev-parse --is-shallow-repository` is `true`; `git cat-file -t 4dc216e` fails). It is the environment, not the slice: the same three skips appear in every one of my runs (3a, 3b and slice 4). The other two are `real callable transaction: approved grade, canonical export, receipt, reversal and denial agree` and `real callable uses canonical Challenge credit without attempts and preserves a fully waived missing grade`, which are presumably the two your runs also skip.

## THE AUDIT ON THE d65260fb CHAIN, AND WHAT IT OWES (lanes lead, 22 Dec, 00:04 to 04:54 UTC; received at 04:58)
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Verdicts:** slices 0, 1, 2, 3a and 4 are TAKE. 3b is TAKE WITH A DELTA. 1b is TAKE WITH ONE CHANGE.
- The audit read 1b's last five commits ((a), (b), (c)) only now. The earlier TAKE was the 14-commit delta 3. (a) and (b) are right; (c) is right for ∝ and wrong for invisible characters after a TeX sign.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Slice 0's ORDER NOTE, for its row:**
- A district record rewritten by code that knows `solverSupport` stores `solverSupport: false`, and code from before slice 0 then calls that record invalid ("Unknown feature switch").
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- So records are rewritten only after the functions carrying slice 0 are deployed, and the functions are not rolled back past slice 0 afterwards.
- Cosmetic, to fix when slice 0 is next touched: `notes/solver-support-slice0.md` still says it was cut on `e281c2f33` + GOALS-0.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**THE S1 TRAP, for the re-stack (goal setting S1 lands first; slice 0 is recut on the main that has it, when the lead says):**
- Slice 0's cut carries the old empty `studentGoals: []` as context. Resolving the conflict by taking slice 0's side whole would UNGATE the three goal callables (`getMyGoal`, `setMyGoal`, `suggestMyGoals`).
- The recut must keep `studentGoals: [the three names]` and add `solverSupport: []`.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- Ledger rows go in key order (`dcc12d8b…` before `f9a22be2…`), and both readiness tests are kept.
- Slice 0 gets a test that pins that `studentGoals`' list is non-empty, so the trap turns a test red.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**For the re-stack, from the audit's trial on main `3df8f1da` (the ledger filing #883 is in):**
- 1, 2 and 4 apply as they are.
- 3a needs its records re-made (`submissionIngestion.mjs.json`; one commit passes through `attemptPolicy.mjs.json`), and so does 3b (`gradingFunctions.js.json`).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 0 needs `districtFeatureGate.mjs.json` re-made and, with S1 under it, real joins in the gate, `districtReadiness.test.mjs` and the switch table.
- **1b's closing test is red on today's main:** #879 made the answer screen read `answerForm` on a field. List it as unable to carry work (it can only name one of two set forms; the words shown are the platform's own), one line with its reason in the note.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**What was owed, now done** (gates running from 05:05):
1. **SOLVER-SUPPORT-3B-DELTA** on 3b's head `8e5a99f9`: 2 commits, head `8fc3771f`, tree `1bfa81eb2268`, sha256 `55fd7c38e4f0c90eaaef44ea81a64deaf5370aa2c65666e3fbd21d3cb663dc35`.
   - The admission reads the role from the stored question first.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
   - Four pins: builder role; emulator technique hold, with nothing logged, for an admitted and a malformed flag; builder finished record; emulator DOL claimed as Classwork.
   - The golden is byte-identical. Mutations 5 of 5 red, each by its own behavioural pin.
   - Ledger: 3a's row `1499a43d` is re-keyed as `cef74509`. `--check` against main and against 3a's parent: exit 0, nothing unboxed, nothing gone. Against the delta's own parent: exit 0, with one unboxed and one gone row reported in that shared file, as explained in the notes.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
2. **4 re-stacked** on the delta: head `949cf903`, tree `afaa5f3cfedd`, sha256 `d4ff85cd…6a53`. Its diff is byte-identical, ledger included. Ledger `--check --base 8fc3771f` exit 0.
3. **1b re-stacked, with its one change** (an invisible character read as a space, never removed; the three labels pinned, red without the fix; the row re-keyed `101b7a7f` → `3194d840`): 21 commits, head `9bb03d4a`, tree `07f4b1580d9b`, sha256 `3a7f9f4b8866b8939ee33dc1cc70a2cba7a5b52f8bfcb697730977a69f90c624`.
   - 50 of 50 tests pass; the count is unchanged (19 / 11).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
   - Ledger `--check --base 949cf903` exit 0.

The patches are in `slice-patches/final-d65260fb/` (`FINAL-ROWS.txt` lists the corrected chain). 0, 1, 2, 3a and 3b are unchanged.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Plan rulings (04:49 UTC):**
- pr-16: the narrow rule `promptHoldsInequality` is kept in the resolver (18, not 19).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- q13: OPEN, to the integrator for the owner.
Both are recorded in the plan.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
## THE PLAN WORK AFTER THE RECUT (the lanes lead's rulings of 17:02 UTC on 21 Dec): ALL FOUR ITEMS DONE (04:58 UTC, 22 Dec)

All four are in `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions/after-q91-q92-design-plan.md`.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

1. **Story questions.**
   - The 8 are tabled one by one: lesson, id, prompt, what the student writes, what is drawn.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
   - Finding: **pr-16 should stay refused.** Its prompt holds the inequality, so typing it with "=" gives the answer. The old item gate refused it for that; the proposal is to keep that narrow rule in the resolver (`promptHoldsInequality`), giving 18, not 19.
   - **q13 (both copies)** is a graph-reading item; whether to keep it is the owner's call.
   - The fate of `solverSupportItem.js` and its tests is stated.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
2. **The smaller always-loaded part, measured in scratch:** raw ≤ 0 on all three pages with 0 new first-load files.
   - Variant g is −22 / −22 / +0, only way D's App changing.
   - Variant f is −15, with `testCyclePreflight` +7.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
   - QuestionEngine +2.45 KB raw; the entry chunk 21.3 KB, lazy.
   - The scratch diff is under `slice-patches/wip/`; nothing is cut.
3. **The marker traced:**
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
   - M1's strip is `copyCommon`'s key list (`authoringIntentV5Core.js:241`).
   - A repair that omits the key unmarks the question (`platformOwnedFields.js:43-55`).
   - #862's lesson import rejects extra keys.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
   - M4: nothing constrains `toolPolicy`'s keys (`firestore.rules:2132-2139`).
   - M6 is a CLIENT change (`authoringContract.js`), not a callable.
   - No slice touches the integrator's list, except M5 if it needs a new screen id.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
4. **The 218 ms traced:** a first Start is 203 ms (after fix 1), a second Start on the same page 73 ms. About 130 ms is first use: half of it is mathjs simplify's first run, and React's first mount is another large share. A warm-up before Start is the design; not built.

## THE FINAL RECUT: ON MAIN `d65260fb4b86` (the lead's word, 22:34 UTC). Built at 22:36; EVERY GATE GREEN at 04:46 UTC on 22 Dec
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

| Cut | Head | Tree | sha256 | test:platform | Emulator suites (one at a time) |
| --- | --- | --- | --- | --- | --- |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 0 | `c39fdf15e40b` | `32488f39e6f9` | `13ac3dbe9c40acffbb747988ea5685ad1efcb1f1b069e4133d8170996c2f8493` | 21,961 / 0 fail | |
| 1 | `f397154e8285` | `8d95ac81de62` | `26b657796cda2814e78bb1dcfcdae24b72e0cd75a04e8e5e667bce7d14519d52` | 21,981 / 0 | |
| 2 | `90ca2f51e618` | `cee5169cc05b` | `3ebbe9c701f7e9a1765d3f68626c4e2b26ad0917b24add49b13f292c062ae56d` | 22,007 / 0 | |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 3a | `ada70f8a3bb7` | `f6560c310062` | `04fb022624dc36b98d9f2b9df55cbfc3dc46976981ad96e9a0d9dda6110053e5` | 22,023 / 0 | rules 414/0; challenge-finish 668/0; callable-boundaries 80/0; callable-isolation 5/0 |
| 3b | `8e5a99f93cc3` | `e15d1c9c4242` | `6b6e3cbc763ee278626c3a779dfd6c0c7c4602eadaabb6acef568f8b5c5ab59c` | 22,028 / 0 | rules 414/0; challenge-finish 671/0; callable-boundaries 80/0; callable-isolation 5/0 |
| 4 | `f2ea4ee3609c` | `d0787938bbb0` | `5db5474252d0546ce2229962b74cbe1d0d92fb0bc2f3ab6ff15bc1bec25e673b` | 22,037 / 0 | |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 1b | `204575e64aad` | `6e6925883ab5` | `86fce7283667de44ed1834d08d0d30788380637b6bfb7bb02400f5b19f0cc502` | 22,066 / 0 | |

**Every cut:**
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- lint 0; build:firebase 0; first-load budget within baseline;
- functions manifest identical to `d65260fb`;
- first load against its parent: raw +0 on all three pages, 0 files differing in content;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- ledger `--check --base <parent's head>` exit 0.

No answer-history failure.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**The worker restart:** the session's worker restarted at about 03:47 UTC, during cut 1b. Its lint had finished (exit 0); its platform suite was re-run from the start at 03:53, followed by the rest of its gates.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**The stray process:** at 00:37 a stray test process of mine was found and killed. It had looped since 08:36 UTC on 21 Dec, from a second-delta mutation run, and wrote nothing. It cost runs a core, not results.

Main moved under the 9899965b chain. In order:
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- #868 merged at 16:49 (main `ac744965`, tree identical to `9899965b`'s);
- #867 at 18:05;
- #866 at 19:11 (`ce4c0e42`);
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- #862 at 20:32 (`09b0271d`);
- then #874 and #875: main `d65260fb4b86cd62c34f55a128e2282b074ec09a`, tree `36e8cfa94363`. **This is the final base for tonight.**

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
The 9899965b chain's green gates stand as proof of the code on that base. Functions dependencies were reinstalled for `d65260fb` (`npm ci`; `pdfjs-dist` 4.10.38 is new with #862).

**The chain:** in `slice-patches/final-d65260fb/`; base, head, tree and sha256 for each are in `FINAL-ROWS.txt`. Each patch is on the previous head and reproduces its tree. Heads:
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 0 `c39fdf15`, 1 `f397154e`, 2 `90ca2f51`, 3a `ada70f8a`, 3b `8e5a99f9`, 4 `f2ea4ee3`, 1b `204575e6`.

**Per cut:**
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- **1, 2, 3b, 4, 1b** apply unchanged: the same patch-id as the 9899965b chain outside `docs/plans/switch-ledger/`.
- **0:** the code applies plainly. Its added and removed lines are identical; only the context changed under #862. The ledger record `districtFeatureGate.mjs.json` is joined: #862's 5 rows + ours = 6.
- **3a:** the added and removed lines are identical. Three import-line conflicts with #866 (`learningDesignSwitches.mjs` and `testTheAnswerChoices.mjs` imports on the same lines) were resolved by keeping #866's lines, then 3a's. `attemptPolicy.mjs` ends identical to main, as 3a intends. Ledger records joined: `attemptPolicy.mjs.json` is main's own again; `submissionIngestion.mjs.json` holds #866's rows + ours.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- **3b:** `gradingFunctions.js.json` holds main's 3 rows (#864's 2, #866's 1) + our 18.
- **Ledger:** `--check --base <parent's head>` exits 0 for all seven, each in its own checkout.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Semantics** (the full answers are in the 22:37 message):
- Slice 0's `solverSupport` belongs in `DISTRICT_FEATURES` (it has screens), not #862's `SERVER_ONLY_FEATURES`.
- #866's `listClassTechniqueStages` is off the ingest path.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- #866's technique hold returns before 3a's stamps.
- 3a's byte-for-byte golden holds unchanged (16/16), so the switch-off output equals the new main's.
- Slice 4's files are untouched by main; #866's technique Pre-Flight only reads `toolPolicy.calculator`.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

## THE CHAIN TO BE OPENED: ON #868's HEAD `9899965b3f63` (the switch-ledger filing, on main `c451f27e`). Built at 17:01 UTC; EVERY GATE GREEN at 22:31 UTC

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Patch (`slice-patches/chain-9899965b/`) | Commits | Base | Head | Tree | sha256 |
| --- | --- | --- | --- | --- | --- |
| 0 district switch | 3 | `9899965b` | `69f56143` | `1d75b876c561` | `9da68a8c44137624e5ae804a57019afaf1ee7b390c02ceb89b16acaaa287e9e0` |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 1 resolver | 7 | `69f56143` | `36aa0a2f` | `ce7549a018a2` | `1c3667fc77ef3ecb9b80b3f77ecc88c48a407fb559b541175f3742ee3fda3ef3` |
| 2 set-up check | 11 | `36aa0a2f` | `7e08e080` | `91565e426633` | `9f5bd296df2f831f6aaded64e4f9fd16d0d2cac13fcd91349bf6a3376adbf3d1` |
| 3a record | 9 | `7e08e080` | `a75bb7eb` | `b401b26f75ec` | `de61e4457a7f30f9f9af53a1d51480e6e64dbdf66bc98ba6bd39cd17a25a26c3` |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 3b caller | 6 | `a75bb7eb` | `70ddc653` | `58e91d5f1f32` | `5e2f4787b9067687288832a6c31579507b065e0f81ffce9479cde8aa57dc4b59` |
| 4 Pre-Flight setting | 3 | `70ddc653` | `33375f3b` | `6adc01484555` | `8c2f1d59de0fc6497b79a0dee757623fff597740f927d974c36ed7f726beabf2` |
| 1b (with (a)(b)(c)) | 19 | `33375f3b` | `b162b99f` | `37e132d8976c` | `785829ae6c9741b053c069163a092f93bc579bd034ab53c4a142dd999763c066` |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Gates per cut** (lint 0; build:firebase 0; first-load budget within baseline; functions manifest identical to `9899965b`; first load against its parent raw +0 on all three pages with 0 files differing in content; ledger `--check --base <parent's head>` exit 0):

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Cut | test:platform | Emulator suites |
| --- | --- | --- |
| 0 | 21,746 / 0 fail | |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 1 | 21,766 / 0 | |
| 2 | 21,792 / 0 | |
| 3a | 21,808 / 0 | rules 414/0; challenge-finish 668/0; callable-boundaries 80/0; callable-isolation 5/0 |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 3b | 21,813 / 0 | rules 414/0; challenge-finish 671/0; callable-boundaries 80/0; callable-isolation 5/0 |
| 4 | 21,822 / 0 | |
| 1b | 21,851 / 0 | |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

No answer-history failure in any run.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Main moved again while the gates ran: `d65260fb`** (seen at 22:31 UTC).
- #868 is merged.
- Also merged: #862 (lesson import), #866, #874, #875 and others.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- On `d65260fb`, slice 0's second commit does not apply plainly. ONE add/add: `docs/plans/switch-ledger/functions/shared/districtFeatureGate.mjs.json`, which main re-added (#862's merge, `2d21d12c`). Joining the rows in key order would settle it, as for `gradingFunctions.js.json`. **Not rebuilt: awaiting the lead's word.**

The lanes lead's 16:16 and 16:45 messages (received at 16:58):
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- #865 and #864 (R5-PRE) merged at about 15:50 UTC: main `c451f27ec1bf1a0a81fcde3cc6d143cdc4362b54`.
- Next to land is #868, the switch-ledger filing (branch `claude/pr-switch-ledger-filing`, head `9899965b3f63e39105e57310b94f172ce4555433`).
- The chain on its head is what will be opened. The `f3156b0b` recut stays as the "same change" proof.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**The chain:** 0 → 1 → 2 → 3a → 3b → 4 → 1b (with (a)(b)(c)), each `git am -3` on the previous head. The patches are in `slice-patches/chain-9899965b/`; base, head, tree and sha256 for each are in `CHAIN-ROWS.txt`. Every patch reproduces its tree.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Code is identical to the `f3156b0b` recut outside `docs/plans/switch-ledger/`, cut by cut.** The same `git patch-id --stable` of `git diff parent head -- . ':!docs/plans/switch-ledger'`, and the same text with line numbers stripped:
- 0 `8ac45ade`, 1 `5b80473a`, 2 `9676fd82`, 3a `0b38b7f3`, 3b `ace632af`, 4 `2f8c3892`, 1b `96f86491`.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Ledger records against the filing:**
- Of the live records on the old base, only slice 0 modifies any. `districtFeatureGate.mjs.json`, `districtFeatures.mjs.json` and `districtLaterScreens.js.json` were deleted by the filing; slice 0 now ADDS each with only its own rows (1, 1 and 2). `pathToolContracts.mjs.json` is net-unchanged by slice 0.
- 3b's `functions/gradingFunctions.js.json` (which #864 also added) is joined in key order: #864's 2 rows + our 18 = 20.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Ledger check per cut:** `node scripts/switch-ledger.mjs --check --base <parent's head>`, each run in that cut's own checkout, exits 0 for all seven, with none unboxed, none (e) and none gone.
- The script's default run is the check; `--check` is accepted and ignored.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- `--head` does not switch which ledger files it reads, hence one checkout per cut.

**#864 against 3b:**
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- No text overlap in `ingestStudentSubmissions`.
- In behaviour, 3b's district read (caught, so off) runs just before #864's `refuseUnissuedDistrict`. For an unissued caller with claimRequired on, that is one extra read before the refusal; same outcome, nothing written.
- #864's `districtTenancy.mjs` change only adds an export; slice 0's gate is untouched.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

## THE OWNER ANSWERED Q91 AND Q92 (recorded by the integrator on the decisions page at about 10:10 UTC; relayed by the lanes lead at 11:07 UTC)

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- **The owner's words, as recorded:** "I accept your recommendations to open questions". The lead read the record and did not see him type it.
- **Q91:** story questions ARE admitted to the solver support, with the warning as written. That is 8 more questions; pr-9 and pr-10 stay refused by name. On the byte cost NEITHER way is chosen: the estimate for the smaller always-loaded part comes first.
- **Q92:** yes to the marker design for error-analysis questions. The district switch stays off until the marker exists.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- **Next:** the design-only plan is at `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions/after-q91-q92-design-plan.md`. The lead reads it and rules before any build. Slice 5 stays parked.

## SLICE 1b DELTA-3: AUDIT TAKE, NOTHING OWED (lanes lead, 10:45 UTC)
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

- Tree `caac375e` both ways; the same 11; 16 audit mutations red; first load +0.
- The heading, placeholder, caption, candidate-label, stimulus and label items are all refused. The two wording-only items are still offered (the marker's job, Q92).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- QuestionEngine's own texts (hints, scaffold, attemptFeedback, solutionReview, supportHints) need no rule: they are supports, already recorded as support.
- `sectionTitle` belongs with the marker; that sentence is now in the Q92 note.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
## MAIN MOVED AGAIN (lanes lead, 12:33 UTC)

- #857 (Solver Race fixes) merged at 12:30:44 UTC: main `32db78572d2947bcaffb4c42465f97160b7b6a2f`. Since then, main is at `c451f27e` (seen at 16:17 UTC).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- The recut stays on `f3156b0b`. Each cut is checked to apply on `32db7857`.

## THE AUDITED STACK RECUT ON MAIN `f3156b0b` (2026-12-21 16:13 UTC). Rows true against main; NOT a step towards opening
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Main moved** (lanes lead, 10:16 and 10:30 UTC):
- The second release is done; production serves `e281c2f33c48`.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- Between 10:14 and 10:20 UTC, #853, #850, #851, #852, #855, #854, #856, #858 (GOALS-0), #859, #860 and #861 were merged.
- main is `f3156b0b3927023562dc2a7988ade0728235befc`. Both of this stack's old parents (#858 and #850) are on it.
- A failure in pathAnswerHistory or the answer-history reduction and capture tests is no longer the known chance failure. None occurred in any run below.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**The new recipe:** main `f3156b0b` + the patches below, in this order, each `git am` on the previous head. There are NO hand-resolved conflicts. GOALS-0 and #850 are no longer in the recipe (they are on main). The patches are in `slice-patches/recut-f3156b0b/`; the audited patches in `slice-patches/` are untouched.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Patch | Commits | Base | Head | Tree | sha256 |
| --- | --- | --- | --- | --- | --- |
| `SOLVER-SUPPORT-0-DISTRICT-SWITCH.patch` | 3 | `f3156b0b` (main) | `85cba312` | `ef8247b6f6d3` | `2a3ed35edb6c86e2fe2a4f2748360792d55cd0e817a8ac07a0b573d276be8ade` |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| `SOLVER-SUPPORT-1-RESOLVER.patch` | 7 | `85cba312` | `0097f032` | `1e616dc372d8` | `a6a46755a9acc98d719f3d10e50522f20fa6efe2d14a3ebf990c50ec5098d60d` |
| `SOLVER-SUPPORT-2-SETUP-CHECK.patch` | 11 | `0097f032` | `4f278cbe` | `6a8cd589c127` | `6ec23d14a7d8c17a150863805ac708a5028c7befa2bf6602fb24159c86fdaa41` |
| `SOLVER-SUPPORT-3A-RECORD.patch` | 9 | `4f278cbe` | `a271089e` | `dceada0b9ebb` | `f6bdf9eb8a3455859809309eaf41751940776b019a7fcd9da4897817d7cd0328` |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| `SOLVER-SUPPORT-3B-CALLER.patch` | 6 | `a271089e` | `568ac536` | `8e3bfba95b1e` | `4b2ca50ddd0a07cae713bc6f8ff02247a0c9ac39c6678e3b0fe227ebe3e37752` |
| `SOLVER-SUPPORT-4-PREFLIGHT-SETTING.patch` | 3 | `568ac536` | `ba30acaa` | `b54ee7a72ada` | `be92f83c60c6c08a120d86dbc66b06ce303d7677d1a5725b078d95b97fa521b3` |
| `SOLVER-SUPPORT-1B-V5-QUESTIONS.patch` (whole, through delta 3, plus the audit's three small things (a)(b)(c) as 5 commits at the end) | 19 | `ba30acaa` | `549dfa4a` | `84083c642299` | `54a8f9fb90143517159227285b5304fa92288b0a96196ce33738615cf0b9e1c3` (supersedes `3552f89f`, sent at 16:14 without them) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

Full hashes: base, head and tree in `slice-patches/recut-f3156b0b/RECUT-ROWS.txt` (each reproduced by `git am` on a fresh base).

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**What changed against each old patch, hunk by hunk.** The comparison is per file, with hunk headers and index lines stripped.
- **Every cut applies unchanged** (the same hunks, line numbers aside, in every file) **except slice 2's notes.**
- **Slice 2** is now cut on slice 1, so the old add/add in `notes/solver-support.md` is gone. Its first notes commit appends slice 2's block (after one blank line) to slice 1's notes file, and its later commit renames that file to `solver-support-slice2.md`, as it always did. The result is the audited result: the old base `9e95cae0` also has no `solver-support.md`, and its `solver-support-slice2.md` holds slice 1's notes too.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- I kept it faithful to what was audited. Separating the two notes files is a docs-only change, if wanted.
- The bases differ, and that is all: slice 0 was on GOALS-0 `b7274281`; slices 1 and 2 were each on `e281c2f3`; 3a and 4 were on slice 0 `d708b75e`; 1b was on `9e95cae0`. All now chain.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Gates per cut** (each on its own head):

| Cut | lint | test:platform | build:firebase | first-load budget | functions manifest vs main | first load vs its base | ledger (`--base` = its base) | emulator suites |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 21,660 / 0 fail | 0 | within baseline | 272, identical | raw +0, 0 files differ (gzip +1/+11/+27: hash names only) | 4 hunks: (b) 1, (c) 3 | |
| 1 | 0 | 21,680 / 0 | 0 | within | identical | +0, 0 differ | 1 hunk (b) | |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 2 | 0 | 21,706 / 0 | 0 | within | identical | +0, 0 differ | 1 hunk (b) | |
| 3a | 0 | 21,722 / 0 | 0 | within | identical | +0, 0 differ | 15 hunks (b) | rules 414/0; challenge-finish 667/0; callable-boundaries 80/0; callable-isolation 5/0 |
| 3b | 0 | 21,727 / 0 | 0 | within | identical | +0, 0 differ | 18 hunks (b) | rules 414/0; challenge-finish 670/0; callable-boundaries 80/0; callable-isolation 5/0 |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 4 | 0 | 21,736 / 0 | 0 | within | identical | +0, 0 differ | 4 hunks (b) | |
| 1b (with (a)(b)(c)) | 0 | 21,765 / 0 | 0 | within | identical | +0, 0 differ | 5 hunks (b) | |

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
No ledger re-box was needed at any cut.

**1b's three small things (the audit, 10:47 UTC)**, as separate commits at the end of 1b: (a) unreadable; (b) the scan widened; (c) zero-width characters and ∝. Then the notes and a re-box. Mutations: 9 of 9 red. The recount: **still 11, the same list.** Details are in the 1b notes.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**On main `32db7857` (#857)**, with plain `git am` and no three-way: every cut applies cleanly. Head trees: 0 `5dbe2bfd2d6b`, 1 `46ec21bb838c`, 2 `cfe7e022f478`, 3a `b9b00d628920`, 3b `7f236b7bbbf9`, 4 `e57f49b7d37c`, 1b `24b0ace890eb`.
- **#857's files** (`stepAlgebraWorkspaceGrading.mjs`, `MultiRelationAlgebraCore.jsx`, `pathToolContracts.mjs`, `solverRace*.mjs`, `inequalityRepresentationPolicy.mjs`) are reached by **neither the set-up check (15 modules) nor the resolver (9)**, nor by the parked panel's own graph (16).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- The step board the panel mounts (`StepByStepAlgebraCore`, 226 modules, handed in by the host) reaches two of them: `stepAlgebraWorkspaceGrading` and `inequalityRepresentationPolicy`.
- So the differential was re-run on `32db7857` with the stack applied: `checkSolverSetup` over the 5,834 cases is **identical**.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Neighbours now on main, checked for a semantic clash:**
- **#850** on main is content-identical to `eaa98027` (the commit our old base used).
- Of the new merges, only **#858** (GOALS-0, slice 0's old base) shares files with the stack.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- **#854** touches `QuestionEngine.jsx`. The parked slice 5's `QuestionEngine.jsx` and `assignmentWorkspaceView.jsx` hunks still apply cleanly on the recut head. The only conflict is the add/add in the ledger record file `QuestionEngine.jsx.json`, as before. #854's own change (the worked example played when wanted) shares no state with the solver block.
- **#856** and **#859** change `stepAlgebraEquivalence`, `algebraRelationFoundation` and `typedSubstitution`. Slice 2's set-up check reaches the first two, so I ran a differential: `checkSolverSetup` over every equation-like piece of every built-in prompt and field label, each with each of its letters and with none. 5,834 cases, old base against new: **identical**.
- Neither PR changes any prop the panel hands the step board (`onStateChange`, `onSlip`, `onWorkStepsChange`, `onEquationChange`, `embedded`, `showPrompt`, `hintsAllowed`, `workspaceDifficulty`).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- Slice 4 against FORM-AND-PATH-SHAPE-GUARD: that is not on main; nothing to do.

Slice 5 stays parked. No slice 6. Nothing is opened until the owner answers Q91 and Q92.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

## SLICE 1b THIRD DELTA READY FOR AUDIT: SOLVER-SUPPORT-1B-DELTA-3 (2026-12-21 10:38 UTC)

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| | |
| --- | --- |
| Delta 3 | `slice-patches/SOLVER-SUPPORT-1B-DELTA-3.patch`, 3 commits on the second delta's head `5ab96851`, sha256 **`a78e91c36f6cbc471dbd3e0a36cdb0cd683ec163aed09e251f18ebcdbe0485e7`** |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Whole 1b, recut | `slice-patches/SOLVER-SUPPORT-1B-V5-QUESTIONS.patch`, 14 commits on `9e95cae0`, sha256 **`fbd15092366892bd568863919eb87d6bafb307eee15fc29f704c7abfcee0e0ea`**. It supersedes `36d20258…a4a6`. Deltas 1 and 2 stay as they are |
| Head / tree | `246de74827a362be75e840d247cb8eae6b792dcb` / **`caac375ec37a5b4c6d1aa7541c79353b1b2eaf06`**, reproduced both ways |
| 1. Heading | `question.heading` (the h2, `MultiAnswerGrader.jsx:547`) goes through the sign test (`drawnTextHoldsEquation`); one present but not a string refuses (`drawnTextNotText`). Kai's item is refused. 0 built-in questions carry a heading |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 2. Placeholder | `field.placeholder` is read (`answerFormatHints.js:261-262`, drawn at `MultiAnswerGrader.jsx:500` and `:522`). My census: 44 fields in 23 questions (the lead counted 24); none admitted. Also, a field with `options`, `choices` or a `checkpoint` refuses (`fieldDrawsMore`), an empty list included |
| 3 and 5. Graphs and figures | Read WHOLE: every string anywhere inside `graph`, `visual`, `figure` and each candidate graph (its id, label and graph), plus `graphTitle`. That covers caption, curve and point labels, axis labels and units, `equationLatex`, highlight label, Read-aloud texts, and vertex, angle and ray labels. The walk is bounded (depth 12, 5,000 leaves); past either, unknown means no. The 2 admitted questions with a figure and graph pass (neither is among the 11). This corrects my delta-2 note, which said no admitted question carried a figure |
| 4. Signs | Entities are decoded, then NFKC; the relation block U+2241–U+2277, ∼ ∽ ⋚–⋝ ⩵ ⩶ ⩽ ⩾ ꞊; the TeX relation family (`\doteq \sim \simeq \cong \lesssim \coloneqq \ll \not` …); the HTML relation family (`&les; &leqslant; &nlt; &lE; &cong; &colone; &NotEqual;` …). **A run of signs is one sign:** NFKC makes ⩵ "==", and "x == 3", "x = = 3" and "x <= 3" were passing before. A 100 KB text is read in milliseconds |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 6. The class | Closed by a **source-pinned test**. It enumerates every `question.` / `field.` / candidate property, destructuring included, read by MultiAnswerGrader, QuestionVisual and the 11 modules they hand a question or field to. That set must equal a commented list (each entry RULE, or why it cannot carry work), and each RULE is probed against the resolver. A second pin covers every module the two screen files load. A new drawn property or a new import turns it red (mutation-checked). What it cannot see is stated in the notes: a renamed parameter or computed key inside an already-listed module; and QuestionEngine's own texts outside this screen (hints, scaffold, solutionReview, attemptFeedback, supportHints, sectionTitle), listed as open. The allow-list view, in three lines in the notes: it is the safer long-term shape; it would keep all 11 but drop 2 of the 19 admitted and the `numericTolerance` fields; and every benign new key would have to be added by hand |
| 7. Recount | **Still 11, the same list.** Shape tally unchanged (19 / 296 / 4 / 34); no instanced question refused; `structuralOnListed === 4` over all eight structural reasons |
| Tests / mutations | V5 file: 27 tests (47 with slice 1's), all passing. Mutations **20 of 20 red**: heading not read; graphTitle not read; drawn non-string allowed; placeholder not read; options, choices and checkpoint allowed; graph, visual, figure and candidateGraphs each not walked; walk stops at arrays; no depth bound; no size bound; no NFKC; a run of signs not one sign; the Unicode range cut; the TeX sim, cong and doteq family dropped; the entity list cut back; the screen draws a new question property; the screen draws a new field property; the screen loads a new module |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Gates on this head | lint 0; ledger 3 hunks, all (b); test:platform **21,680 pass, 0 fail, 3 skipped**; build:firebase 0; first load byte-exact against `9e95cae0`: all three pages raw +0, gzip +0, 0 files differ |

Slice 5 stays parked. Its work-in-progress patch is on `5ab96851` and is not rebased (not for audit).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

## SLICE 1b SECOND DELTA: AUDIT TAKE WITH ONE CHANGE (lanes lead, 09:54 UTC)

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- Both routes give `b5bc707d`; the recount gives the same 11; 15 audit mutations are red; no slow regex; the first load is +0.
- The required change is the third delta above.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
## SLICE 5: PARKED, NOT CUT (lanes lead's ruling, 08:31 UTC). For the owner (with Q91) and the integrator

**State, kept as work in progress, NOT a ready patch:**
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- `slice-patches/wip/SOLVER-SUPPORT-5-WIRING.WIP-NOT-FOR-AUDIT.patch`: 11 commits on 1b's head `5ab96851`, sha256 `3eb90803…6465`. It holds way (D)'s commit, the wiring, fix 1 (the host hands the panel its step board) and the architecture-guard host entry.
- `slice-patches/wip/SOLVER-SUPPORT-5-OPTION-E.WIP-NOT-FOR-AUDIT.diff`: option (e) as a working-tree diff over that head, measured only, sha256 `34950791…e05b`.
- No gate run is in progress.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**The fact for Q91:** wiring it costs either about 0.5 KB on every first load (a) or about 20 KB on every question open (e).

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
All numbers are raw / gzip bytes, measured against 1b's head `37d413ac`. The panel code is the same since then; the second 1b delta changes no first-load byte.

| Option | signIn | studentHome | teacherHome | New first-load files | QuestionEngine chunk (lazy; every question open) | Fetched only when the cheap checks pass | Lead's ruling |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| --- | --- | --- | --- | --- | --- | --- | --- |
| (a) everything behind one dynamic import (fix 1 included) | +47 / +19 | +520 / +391 | +571 / +435 | 1 (`questionRuntimePolicy`, split out of `testCyclePreflight`: −7,418 there, +7,494 as its own file) | +1,921 / +412 | `solverSupportEntry` 18,189 / 7,147, plus `assignmentAiService` (already its own chunk) | refused: adds to the first load |
| (b) (a) plus one codeSplitting pin in the build config | +0 / +0 | +386 / +116 | +434 / +149 | 0 (but `algebraAstEngine`, `stepAlgebraEquivalence` and `typedSide` split into new lazy chunks, named in the preload lists) | about +1.9 KB | as (a) | dropped: not zero, and fragile |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| (e) only the district flag behind `import('./services/assignmentAiService.js')`; resolver, set-up check and panel static in QuestionEngine | +0 / +3 | −15 / +27 | −15 / +52 | 0 (way (D)'s −22 in App; +7 in `testCyclePreflight` for one more export; renamed export letters in five importers) | **+19,981 / +6,878** | `assignmentAiService` 3,664 only | the owner's trade |

**Timing (the 100 ms budget).** This was measured on a production build of the harness at 390 px with 4× CPU slowdown, median of 9, before fix 1:
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- Start → board: 218 ms.
- A move on the panel's board: 146 ms, against 161 ms for the native step solver's move.
- So there is no regression, but the 100 ms budget is not met by the board itself.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- Fix 1 changes only where the board's code is loaded from (it is already in QuestionEngine), not its rendering. It has not been re-timed.

**Checked, not built:**
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- **(ii) The entry's graph outside QuestionEngine's chunk graph** (read from the build's own chunk graph at `e914d7e6`): only the five new modules (`solverSupportPolicy.js`, `setupCheck.js`, `solverSupportItem.js`, `SolverSupportPanel.jsx`, `solverSupportEntry.js`), plus `assignmentAiService.js` and `districtLaterScreens.js` (already their own chunk). Every module that was split (`questionRuntimePolicy`, `algebraAstEngine`, `stepAlgebraEquivalence`, `typedSide`) is ALREADY in QuestionEngine's graph. The bundler splits them anyway because it groups modules by the set of entries that reach them. It does not credit modules the importer has already loaded: its avoidRedundantChunkLoads pass removes chunk loads, not module splits.
- **(i) A smaller always-loaded part under (e)** (only the cheap checks and the button in QuestionEngine; the panel, set-up check and resolver behind the dynamic import; the shared modules handed in by the host):
  - It would avoid the split only if the entry statically reached NO existing module.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
  - The resolver (slice 1) imports `questionRuntimePolicy`, `activityPolicies`, `classModel` and `calculatorPolicy`. The set-up check (slice 2) imports `algebraAstEngine`, `typedSide`, `stepAlgebraEquivalence` and the parser modules.
  - Handing those in would mean rewriting slices 1 and 2 (both TAKE) to take their dependencies as arguments. Short of that, the entry still reaches them and they split, as (a) and (b) showed.
  - Estimate: it would reach about +0 on the first load and keep QuestionEngine near +2 KB. The cost is reopening two audited slices and a dependency-injection shape in both.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

## SLICE 1b SECOND DELTA READY FOR AUDIT: SOLVER-SUPPORT-1B-DELTA-2 (2026-12-21 09:48 UTC)

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| | |
| --- | --- |
| Delta 2 | `slice-patches/SOLVER-SUPPORT-1B-DELTA-2.patch`, 4 commits on the first delta's head `37d413ac`, sha256 **`9666d71adec92b0aaeb0208963fddcd4ec2980f1a844471b6b06bf6cfcada183`** |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Whole 1b, recut | `slice-patches/SOLVER-SUPPORT-1B-V5-QUESTIONS.patch`, 11 commits on `9e95cae0`, sha256 **`36d20258c814da14e8f81d7b90e542905294964b441d552d4e466f416132a4a6`**. It supersedes `31e90592…b49c`. The first delta's patch (`6e815659…3ac3`) stays as it is |
| Head / tree | `5ab968513a61ca9b1ec60f0d991a06c7b675b423` / **`b5bc707d718af488de349b551057224f0767e93d`**, reproduced both ways (`git am` on a fresh `37d413ac`, and on a fresh `9e95cae0`) |
| 1. Stimulus | Any truthy `question.stimulus` refuses, with the reason `carriesStimulus`. It is drawn at `MultiAnswerGrader.jsx:559` (`PathQuestionStimulus`). Tested with steps, a table, panels, `{}`, a string and an array. The audit's "Find the mistake in Maya's work" is now refused. 0 of 1,729 built-in questions carry one |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 2. Signs | The look-alikes ＝ ﹦ ⩽ ⩾ ≦ ≧ ≈ ≡; the TeX commands `\le \leq \leqq \leqslant \ge \geq \geqq \geqslant \ne \neq \lt \gt \approx \equiv`; and the HTML entities `&lt; &gt; &le; &ge; &ne; &equals;` in any case, with their decimal and hex numeric forms and `&amp;` escaping to any depth. Expression content is any letter or digit in any script (θ, full-width ２) |
| 3. TeX | Each command counts only as a whole word. `\left`, `\leftarrow`, `\leftrightarrow`, `\neg` and `\gets` are not signs, so "3\left(x+1\right)" passes. With a real sign added, it refuses. Both directions are tested |
| 4. Field text | Each of `label`, `prompt` and `id` that is present is read (`MultiAnswerGrader.jsx:57`, `:63`, `:180`) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 5. Non-strings | A label, prompt or id that is present but is not a string refuses, with the reason `fieldTextNotText`. Arrays are not joined |
| 6. Over-refusals | "w (w > 0)", "a ≠ 0", "units = cm" and an HTML tag in a label are left failing closed and listed in the notes. None occurs in the built-in lessons |
| 7. Carriers | Each was checked against the render path (`QuestionEngine.jsx:2874` → `MultiAnswerGrader` → `QuestionVisual`). **Drawn, so refused:** `table` (`QuestionVisual.jsx:32`; `displayTable.js:33` reads only `question.table`), `matrices` (`:36`, drawn `:72`–`:83`) → `carriesTable`; `mathDisplay` and `supportingMath` (`:31`, drawn `:47`–`:71`) → `carriesMathDisplay`. **Not drawn, so not refused and listed in the notes:** `tableData`, `tables`, `figure.table` (the figure model never reads it), and a field's own `table`. A source test pins those four. **Open for you:** `figure` itself is drawn (`QuestionVisual.jsx:38`, a geometry drawing) and is not refused. No admitted question carries one, so refusing it would cost nothing |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 8. Recount | Instanced by the platform's own generator: **still 11, the same list**. The shape tally is unchanged (19 / 296 / 4 / 34). No instanced question is refused by the new rules. The tripwire still pins `structuralOnListed === 4` over every structural reason, so the rules cost none of the 11 |
| Tests / mutations | `solverSupportPolicyV5.test.mjs`: 20 tests (40 with slice 1's), all passing. Mutations, **16 of 16 red**: stimulus check removed; stimulus only with `steps`; look-alikes dropped; entities not decoded; `&amp;` decoded once; numeric entities not decoded; the TeX lookahead removed; `leqq`/`geqq` dropped; only the label read; id not read; non-strings allowed; non-string label read through `String()`; matrices allowed; mathDisplay allowed; supportingMath allowed; ASCII-only content |
| Gates on this head | lint 0; ledger 3 hunks, all (b) (`--base 9e95cae0`); test:platform **21,673 pass, 0 fail, 3 skipped**; build:firebase 0; first load byte-exact against `9e95cae0`: all three pages raw +0, gzip +0, 0 files differ |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

Slice 5 is rebased on `5ab96851` (11 commits; clean). It is still held for the ruling below, and its row goes only after this delta is taken.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
## SLICE 5 FIRST LOAD: RULED (lanes lead, 08:29 UTC)

- (a) and (c) refused.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- (b) was allowed to be tried and measured only. My measurement crossed the ruling: one pin reached +386 / +434 raw with 0 new first-load files. That fails condition 7, so (b) is STOPPED and nothing is cut.
- Option (e) was sent at 08:29 and awaits the lead's ruling.
- The architecture-guard edit is accepted as an intended allow-list edit, provided the mutation (a second unlisted host turns the test red) is shown in the row.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

## SLICE 1b FIRST DELTA: AUDIT TAKE WITH ONE CHANGE (lanes lead, 07:49 UTC)

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- Both routes give tree `f2eaaf32`; the recount gives the same 11; 13 audit mutations are red; the first load is +0.
- The required change is the second delta above.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
## SLICE 5: HELD FOR A RULING ON THE FIRST LOAD (2026-12-21 08:29 UTC). Sent to the lanes lead at 08:27 and 08:29

Slice 5 is rebased on 1b's delta head `37d413ac`. The local branch `build/solver-support-panel-4` (scratch worktree wt8, never pushed) is at head `037d8ca1`.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**What the gates found at `c51bc89e`:**
- lint 0; build:firebase 0; functions manifest identical (272).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- test:platform 21,680 pass, **1 fail**: the architecture guard's list of step-solver hosts. The panel is now added there on purpose, with its comment (`037d8ca1`).
- First load against `37d413ac`: **NOT byte-exact**. studentHome +1,078 raw, teacherHome +1,081, signIn +92, and 2 new files.
- Cause: the bundler (rolldown) gives each module the set of entries that reach it. The new dynamic entry reached the step solver's whole graph through the panel, so shared modules were split out of first-load chunks.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Fix 1 (`cbe5aa65`).** The host hands the panel its board, as it already does for ShowTheStep (`QuestionEngine.jsx:187`).

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**The options, measured.** (b) and (e) were built in scratch only, and nothing in them is committed. Each is raw / gzip, against `37d413ac`.

| Option | studentHome first load | teacherHome first load | signIn | New first-load files | QuestionEngine chunk (lazy) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| --- | --- | --- | --- | --- | --- |
| (a) fix 1, all behind the dynamic entry | +520 / +391 | +571 / +435 | +47 / +19 | 1 (`questionRuntimePolicy` split out of `testCyclePreflight`) | +1,921 / +412 |
| (b) one codeSplitting pin in the build config (not my territory) | +386 / +116 | +434 / +149 | +0 / +0 | 0 (but `algebraAstEngine`, `stepAlgebraEquivalence` and `typedSide` split instead) | about +1.9 KB |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| (e) only the district flag behind a dynamic import of `assignmentAiService.js`; resolver, set-up check and panel static in QuestionEngine | −15 / +27 | −15 / +52 | +0 / +3 | 0 (way D's −22, +7 in `testCyclePreflight`, renamed exports) | **+19,981 / +6,878, for every student, switch on or off** |

In (a), the entry chunk (fetched only after the cheap checks pass) is 18,189 / 7,147.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Recommendation:** (e) if "the first load gains zero bytes" binds; otherwise (a).

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**The cut is held for the lead's ruling.** The gates are re-running on `037d8ca1`. The diff for (e) is kept at `scratchpad/cfg/variant-e.diff` (scratch only).

## SLICE 1b DELTA READY FOR AUDIT: SOLVER-SUPPORT-1B-DELTA (2026-12-21 07:44 UTC)
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

| | |
| --- | --- |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Delta patch | `slice-patches/SOLVER-SUPPORT-1B-DELTA.patch`, 2 commits on 1b's head `48cc6aa6`, sha256 **`6e815659518428b36301b0eb30386ee51288c91e8f947431a19b5a14f3513ac3`** |
| Whole 1b, recut | `slice-patches/SOLVER-SUPPORT-1B-V5-QUESTIONS.patch`, 7 commits on `9e95cae0`, sha256 **`31e905921cf29cc3b97957ee2a473f81cc6cfa01c9c9f586ded7a87d755cb49c`**; supersedes `60557052…0edf` |
| Head / tree | `37d413ac79807aa480c7fb6d7bd730f8e8bde925` / **`f2eaaf329ebda506f5e487a319a7af4a25b0e2fb`** (reproduced both ways: the delta by `git am` on a fresh `48cc6aa6`, the whole by `git am` on a fresh `9e95cae0`) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 1. Two more by name | `practice|m3l1h-pr-9` ("Parameters") and `practice|m3l1h-pr-10` ("Build an equation"), with the reasons beside them: their equations are in the answer labels |
| 2. Tripwire | Reads the answer-field labels and the prompt; the wording adds "infinitely many", "no solution" and "solution type". It also pins that, on the built-in lessons, the structural rules touch only questions already on the list (q21 by its table, pr-9 and pr-10 by their labels): **they cost none of the 11**. A test only |
| 3. Structural refusals (runtime, fail closed) | `labelHoldsEquation`: a relation sign (`= < > ≤ ≥ ≠ \le \ge \ne`) with a letter or digit on both sides of it, in any answer label (reason `labelHoldsEquation`). Tested both ways: "w =", "x =", "k =", "= x", "The value of x + y", "JK (units)", "Answer", empty and "< 5 >" pass; "4(2x − k) = 8x − 12 has … when k =", "x + 2 < 7 when x is", "y ≥ 3 for", "2x \le 9 when", "a = b" and "1=1" refuse; one equation label among bare ones refuses. A question with a truthy `table` refuses (reason `carriesTable`). No wording heuristics at runtime |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 4. Hardening | `type` must be exactly the string `multiAnswer` (`' multiAnswer '`, `'multiAnswer '`, `'MultiAnswer'` and `['multiAnswer']` refuse). Any truthy `secure` refuses (`1`, `'yes'`, `'false'`, `{}`, `[]`); falsy passes |
| 5. Base recipe | In the row above: slice 1's block, ONE BLANK LINE, slice 2's block (else tree `77b54938`) |
| 6. Notes for the owner | The key does not follow a copy into another section; of the audit's three constructed OFFERED items, the label rule now stops the label-equation one, and the "which step is wrong" and "who is correct" items still pass unless they carry a table; "Lee got x = 5 for 2x + 3 = 13. What should x be?" still passes, and only the marker closes it; the systems precision (the check accepts one of the item's two-letter equations as given and solves for the chosen letter in terms of the other: usable without substituting, but no answer handed over) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 7. Recount after the delta | **Still 11, the same list**: dol5-review q08, q10, q20, q23; the Honors copy's q08, q20, q23; m3l1h-pr-15; m3t2l1h-pr-16; m3t2l2h-pr-15, pr-16. That is 5 single-equation and 6 systems items. Shape tally: admitted 19, notATypedResponse 296, excludedItem 4, role 34 |
| Tests / mutations | `solverSupportPolicyV5.test.mjs`, 13 tests (33 with slice 1's). Mutations 9, all red: label rule removed; table rule removed; label right side only; label left side only; label "=" only; secure only `=== true`; type trimmed and coerced; pr-9 off the list; tripwire wording dropped. The last cannot be isolated: with pr-9 off the list, the label rule refuses it at runtime too |
| Gates on this head | lint 0; ledger 3 hunks, all (b); test:platform **21,666 pass, 0 fail, 3 skipped**; build:firebase 0; first load byte-exact against the base: all three pages raw +0, gzip +0, 0 files differ |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

## SLICE 1b: AUDIT TAKE WITH ONE CHANGE (lanes lead, 06:25 UTC); the owner's Q91 and Q92 (06:21 UTC)

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**The integrator (05:30 UTC):** the reach and the error-analysis gap are with the owner as **Q91 and Q92**. Nothing of slices 0 to 5 is opened before the owner answers. Way (D) and its re-pin are accepted on the lead's conditions.

**The design documents for the owner (design only, each under two pages):**
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- Q91: `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions/q91-story-items-what-the-check-tells-a-student.md`. What the set-up check would tell a student about their own equation on a story item, sentence by sentence. It never says whether the equation is right; every sentence is verified against the code.
- Q92: `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions/q92-error-analysis-marker.md`. A `studentTask: "errorAnalysis"` marker: authoring, the built-in lessons, the lesson builder, AI-built questions, and two choices for an unmarked legacy question (B recommended: the teacher confirms the list in Pre-Flight). The district switch stays off until it exists.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**The audit's counts** were confirmed by its own run: 353 / 34 / 185 / 111 / 23 / 13 / 11 in 5 lessons. Correction: **of the 13, 7 are single-equation and 6 are systems items; of the 11, 5 single and 6 systems** (dol5-review-q10; q23 in both copies; m3t2l1h-pr-16; m3t2l2h-pr-15; pr-16). The notes are corrected.

**The change (built as a delta on `48cc6aa6`, row below):**
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- `m3l1h-pr-9` and `pr-10` refused by name (equations in their answer labels);
- the tripwire reads labels, and its wording adds "infinitely many", "no solution" and "solution type";
- structural runtime refusals: an equation or relation in an answer label, and a table;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- hardening: the type exactly `multiAnswer`, and any truthy `secure` refuses;
- the owner's points in the notes;
- the recount re-run: still 11, the same list.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**The base recipe, exactly:** the add/add in `docs/plans/switch-ledger/notes/solver-support.md` is resolved as **slice 1's block, ONE BLANK LINE, slice 2's block**. Without the blank line, the tree is `77b54938`, not `dc6c894e3e0f`.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
## SLICE 1b READY FOR AUDIT: SOLVER-SUPPORT-1B-V5-QUESTIONS (2026-12-21 06:16 UTC)

The resolver also reads an assignment's own question shape (Assignment V5), failing closed. This follows the lanes lead's ruling (b) of 05:01 and the rulings of 05:04. Slice 1 is not recut, and its tests are untouched and green.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

| | |
| --- | --- |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Patch | `slice-patches/SOLVER-SUPPORT-1B-V5-QUESTIONS.patch`, 5 commits, sha256 **`60557052330f07a06c9cd4a4404e17c756177d1d58fc729088f7fbb6ec680edf`** |
| Base | **`9e95cae0`, tree `dc6c894e3e0f`** (0 to 4 with GOALS-0, plus #850; how it is built is in the slice 5 section below). This base rather than slice 1's head, because slice 5, which wires 1b, sits on it, and the recount uses slice 2's set-up check |
| Head / tree | `48cc6aa632f1` / **`ae6bbfc8c6d40807db8ea1c76a32d39282014308`** (reproduced by `git am` on a fresh `9e95cae0`) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Code | `src/platform/policies/solverSupportPolicy.js` only. A question with a `type` other than the bank's `response` is read in the V5 shape (`isAssignmentV5Question`, `v5SolvingStandardOf`, `v5QuestionRefusal`); the bank's reading is unchanged beside it. It is offered only if all of these hold: a solving standard from `standard` or `alignments` (the shared `SOLVING_SUPPORT_STANDARDS`); `multiAnswer` (`SOLVER_SUPPORT_V5_TYPES`) with every answer field `number` (`SOLVER_SUPPORT_V5_INPUT_PROFILES`; the others dropped, with the reasons in the notes); not secure; its own role Classwork or Practice; its family not on the bank's excluded or not-yet lists; and not on `SOLVER_SUPPORT_V5_REFUSED`. Every other type is refused: an unknown type, an unknown profile, mixed fields, and every solver or workspace type |
| Error analysis | The DOL5 Review q21 item ("Kai … made one error") is refused by name in both copies, keyed by section id + question id (the lesson files carry no lesson id), with the reason beside each. **Tripwire test:** the resolver over all 57 built-in lessons; it fails if an admitted question reads like error analysis (the wording of the bank's excluded families) and is not on the list. The durable fix, an authoring marker, is proposed in the notes and not built |
| The recount | In the notes, per lesson. Built-in lessons: **353** questions with a solving standard (16 lessons, all Algebra I). Refused: role 34, type 185, input profile 111. Admitted by shape: **23**. Of these, 13 hold an equation the set-up check carries and 10 hold none (stories). With q21 (2 copies) refused by name, **11** show the button, in 5 lessons. Against the design's bank numbers (16 / 1 / 4 / 14): the design counted My Math Path's bank, and assignments store the V5 shape. My Math Path and secure exams (`RichQuestionRuntime`) are not wired by slice 5 |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| For the owner (in the notes) | The story items: what admitting them would mean (the set-up check never compares the student's equation with the question or the key, so the student learns nothing from the panel about whether their equation is right), with the 10 items listed. The error-analysis marker proposal. **The risk, stated plainly: a teacher-written or AI-built error-analysis item with these properties would pass**, because those assignments go through the same gates with no marker to refuse on. The 4 systems items kept: the student writes the one equation (the substitution stays theirs) |
| Tests / mutations | `tests/platform/solverSupportPolicyV5.test.mjs`, 10 tests. Mutations: 15 on the V5 reading and 4 on the refused list, all red. The tripwire's real failure mode is red too: with the list emptied, the item leaks and both tests fail |
| Gates on this head | lint 0; ledger 2 hunks, all (b) (loaded by nothing on this base); test:platform **21,663 pass, 0 fail, 3 skipped**; build:firebase 0; first load byte-exact against the base: all three pages raw +0, gzip +0, 0 files differ |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

## SLICE 5: BUILDING ON WAY (D), and HELD on a finding in the resolver's question gate (2026-12-21 04:59 UTC)

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Base** (for the audit to reproduce): start at `3519ab57` (= `d708b75e` + 3a + 3b). Apply with `git am -3`: `SOLVER-SUPPORT-1-RESOLVER.patch`, then `SOLVER-SUPPORT-2-SETUP-CHECK.patch` (one add/add conflict in `docs/plans/switch-ledger/notes/solver-support.md`, which both slices create; resolved by keeping both sections), then `SOLVER-SUPPORT-4-PREFLIGHT-SETTING.patch`, then #850's one commit (`git format-patch -1 eaa98027d24d`). Result: `9e95cae0`, tree **`dc6c894e3e0f`**. The focused solver tests (67) pass on it.

**Commit 1 (way D), done** (branch `build/solver-support-panel`: `829635d0` code and tests, `433a125f` its ledger records; two commits because nothing is amended):
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- the screen passes `assignmentToolPolicy={assignment?.toolPolicy}`; QuestionEngine reads the calculator through `assignmentCalculatorModeFrom` (`src/platform/policies/assignmentToolPolicy.js`);
- **byte-exact against the base's build: signIn raw +0 (gzip +1); studentHome raw −22 (gzip −6); teacherHome raw −22 (gzip +10, from hash names); one file differs, `App-HASH.js` 298,243 → 298,221**;
- the five calculator test files pass, 37 of them in the two re-pinned files;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- ledger 5 hunks, all (c).

The two re-pinned assertions, before and after:
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

| File | Before | After |
| --- | --- | --- |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| `assignmentCalculatorSetting.test.mjs` | `assert.match(engineElement, /assignmentCalculatorMode=\{assignment\?\.toolPolicy\?\.calculator \|\| null\}/);` | `assert.match(engineElement, /assignmentToolPolicy=\{assignment\?\.toolPolicy\}/);` + added `assert.doesNotMatch(engineElement, /assignmentCalculatorMode=/, …)` |
| `assignmentCalculatorSetting.test.mjs` | `assert.match(engine, /^\s*assignmentCalculatorMode = null,$/m, 'QuestionEngine takes the prop');` | `assert.match(engine, /^\s*assignmentCalculatorMode: assignmentCalculatorModeProp = null,$/m, 'QuestionEngine takes the prop');` + added `assert.match(engine, /^\s*assignmentToolPolicy = null,$/m, …)` |
| `graphingCalculatorPromptPreflight.test.mjs` | `assert.match(engine, /assignmentCalculatorMode=\{assignment\?\.toolPolicy\?\.calculator \|\| null\}/);` | `assert.match(engine, /assignmentToolPolicy=\{assignment\?\.toolPolicy\}/);` + added `assert.doesNotMatch(engine, /assignmentCalculatorMode=/, …)` |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

The memo assertions (`assignmentCalculatorMode,` in the memo, and its dependency list) are untouched and still hold.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
Strictness (condition 1). Each mutation was applied to the base and run against the OLD assertions, then to the head and run against the NEW ones. Every mutation that turns the old red turns the re-pinned assertions alone red:

| Mutation | Old assertions on the base | New re-pinned assertions alone on the head |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| --- | --- | --- |
| the screen passes another value | red | red |
| the screen passes nothing | red | red |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| a non-null default at the screen | red | red |
| a second calculator input at the screen | red | red |
| a non-null default in the engine | red | red |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| the memo stops re-resolving on it | red | red |

Head-only seams, all red with the new tests: both props at the screen; a non-null toolPolicy default; the engine bypassing the helper; the helper reading another key; the old prop winning over the toolPolicy; an empty toolPolicy falling back to the old prop.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

The new file `tests/platform/assignmentToolPolicyProp.test.mjs` holds:
- the behaviour test: `resolveCalculatorPolicy` gives the same result for absent, null and `{}` toolPolicy, a toolPolicy with no calculator key, and every stored mode, through both props, over 5 roles and 3 question shapes;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- the precedence (the toolPolicy wins);
- that the Recovery runner's three sites and the harness still pass the old prop.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**The wiring is written (held, committed on the branch as work in progress, not cut):**
- `solverSupportCandidate.js`: the cheap checks (the setting is a plain `true`, the student scope, no assessment context, the role and activity policy Classwork or Practice and not secure, a course);
- `solverSupportEntry.js`, fetched by dynamic `import()` only when they pass; it imports `SOLVER_SUPPORT_STUDENT_OFFERED` from `assignmentAiService.js`, the resolver and the panel;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- `SolverSupportPanel.jsx`: the two sentences first, the set-up, Start, the board at level 5 with no hint and no grading, and the result shown, not copied;
- the flag rides on the attempt's `supportUsage` at the first submitted move (`onWorkStepsChange` with a step, or `onSlip`), keyed to the attempt count;
- `2f(x)` is now refused as function notation in `setupCheck.js`, with its test moved to the notation list.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**THE FINDING (why it is held).** The resolver's question gates (slice 1, accepted) read the path bank's item shape. `solvingStandardOf` reads `assessedConstruct` and `alignmentKeys`. `isTypedResponseQuestion` wants `type` `response` (or none) with `responseFields`. QuestionEngine's assignment questions are the V5 shape: `standard` and `alignments`; types `multiAnswer` (with `answerFields`), `stepAlgebra`, `systemsWorkspace` and others. Measured on all 57 built-in lessons (1,729 questions, through the import, Pre-Flight and `getStoredAssignmentQuestions`, as an assignment holds them): **the resolver finds a solving standard on 3 questions, and 0 pass its typed-response gate. So on every built-in lesson the button would never appear.** Read by the V5 fields, **353** of those questions carry a solving standard (319 in Classwork or Practice). By type: `multiAnswer` 148, `stepAlgebra` 93 (already a solver), `systemsWorkspace` 62, `responseFormats` 14, `system` 10, `figureMatch` 10, `intervalNumberLine` 10, `contextInterpretation` 5, `expressionMeaning` 1. The design's counts (16 / 1 / 4 / 14) came from the bank, where this shape holds; QuestionEngine does not render the bank's `response` type (My Math Path and secure exams do, through `RichQuestionRuntime`).

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Needs the lead's ruling** (slice 1 is accepted, "do not touch"). The resolver would have to read the V5 assignment shape too:
- the standard from `standard` and `alignments`;
- a typed response as `multiAnswer` with an `answerFields` entry whose `inputProfile` is number, expression, equation, set or orderedPair;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- types that are already a solver or a workspace (`stepAlgebra`, `systemsWorkspace`, `system`, `algebra`, …) still refused;
- the excluded and not-carried-yet lists keyed to the V5 family ids as well.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
The reach on real assignments, and so what the owner was told, would then need recounting.

## SLICE 5, WAY (D) MEASURED: replace the calculator prop with the whole `toolPolicy` (2026-12-21 04:48 UTC). HELD: condition 2 needs a ruling
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

The lead's (D): at `assignmentWorkspaceView.jsx:1545`, `assignmentCalculatorMode={assignment?.toolPolicy?.calculator || null}` becomes `assignmentToolPolicy={assignment?.toolPolicy}`, and lazy QuestionEngine derives both values. The prototype (the base `92198d63`, 2 files, +4/−2):
- workspace view: the one line replaced;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- QuestionEngine: it takes `assignmentToolPolicy = null` and still the old prop (renamed inside). `const assignmentCalculatorMode = assignmentToolPolicy ? (assignmentToolPolicy.calculator || null) : assignmentCalculatorModeProp;` gives exactly the old value for an absent, null or empty toolPolicy and for each stored mode.

| Condition | Result |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| --- | --- |
| 1. Hosts and readers | **Hosts:** `assignmentWorkspaceView.jsx:1545` (first load; replaced); `SectionRecoveryRunner.jsx:528`, `:898` and its pinned engine at `:280` (**lazy**, `lazyScreens.js:67`: it keeps the old prop, and the solver is never offered in Recovery); `tests/browser/assignmentGraphingCalculatorMain.jsx:60` (a browser harness, keeps the old prop). **Readers:** QuestionEngine only (`:350`, `:1349`, `:1352`). The resolver's own input `resolveCalculatorPolicy({ assignmentCalculatorMode })` (`calculatorPolicy.js:253`) and the Pre-Flight mirror (`graphingCalculatorPromptPreflight.js:112`) are untouched. QuestionEngine keeps accepting the old prop, because the Recovery runner and the harness pass it, and a host that passes neither gets `null` as today |
| 2. Calculator unchanged; existing calculator tests untouched and green | **Behaviour: unchanged by construction**, and testable as asked. **Tests: two existing calculator tests are source pins of the old line, and turn red** (63 of 65 pass in the five calculator test files): `tests/platform/assignmentCalculatorSetting.test.mjs:251` and `:254`–`:257` ("the student assignment screen forwards…": the regex for the old prop in the workspace element, and the destructured `assignmentCalculatorMode = null,` in QuestionEngine); `tests/platform/graphingCalculatorPromptPreflight.test.mjs:230` ("the mirror holds": the same regex). **(D) cannot keep them untouched:** they pin the text (D) replaces. The edit would be the regexes for the new spelling, plus a pin that QuestionEngine reads only `.calculator` of the toolPolicy for the calculator, so the mirror's guard against a second calculator input stays meaningful |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 3. First load, byte-exact against slice 4 | **signIn raw +0 (gzip +1); studentHome raw −22 (gzip −23); teacherHome raw −22 (gzip −17). One file differs: `App-HASH.js` 298,243 → 298,221.** Passes (raw ≤ 0) |
| 4. Re-renders | `QuestionEngine` is `memo(lazy(…))` (`lazyScreens.js:25`), so props compare by identity. `assignment` is `activeAssignmentData = activeRuntimeRepair?.assignment`, a `useMemo` on the raw snapshot (`App.jsx:2575`), so its `toolPolicy` is the same object until the assignment snapshot changes. When it changes, `lessonQuestions` (`activeQuestions`, memoised on the same value, `App.jsx:2584`) changes too, so QuestionEngine re-renders then already. **No extra re-render** |
| 5. lessonSupports | Not explored |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Held for the lead:** conditions 1, 3, 4 and 5 pass. Condition 2 passes for behaviour, but not for "existing tests untouched": two source-pin assertions in two existing calculator tests must be re-pinned. If the lead allows that edit, I build slice 5 on (D). If not, (A) (+58 raw / +18 gzip) goes to the owner as measured.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
## SLICE 5: STOPPED ON RULING A, the measured first-load change, for the owner (2026-12-21 04:46 UTC)

The lanes lead's rulings (04:50 UTC by the lead's clock):
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- **A (b):** read the setting on the lazy side, with no first-load change, no new read and no new listener; otherwise stop and report the smallest first-load change, in bytes, for the owner.
- **B (a), narrowed:** the student gate is exported from `assignmentAiService.js`, reached by dynamic `import()` only after the cheap checks pass.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**What I found.** Nothing on the lazy side holds the assignment's `toolPolicy`:
- `QuestionEngine` (lazy) receives `assignmentId`, the question, `lessonSupports` and `assignmentCalculatorMode`, never `toolPolicy`.
- No context or module store holds the student's assignments; they live in `App`'s state from the class-assignments listener (`studentAssignmentScope.js`).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- The Firestore SDK's local cache does hold the document, but no code reads it (`getDocFromCache` is used nowhere).

**Measured, byte-exact against slice 4's build** (`flexact.mjs`, the base `92198d63`):
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

| Way | Change | First load |
| --- | --- | --- |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| (A) **one line in `src/app/student/assignmentWorkspaceView.jsx`** (in the App chunk), after `assignmentCalculatorMode=…` at :1545: `assignmentSolverSupport={assignment?.toolPolicy?.solverSupport === true}` | 1 line | **App chunk only: raw +58, gzip +18** (studentHome and teacherHome; signIn +0). One file's content differs |
| (B) read the cached document on the lazy side (`getDocFromCache(doc(db, 'assignments', id))` in QuestionEngine) | 3 lines in a lazy file | **raw +868 / +863, gzip +153 / +166**, 15 and 19 files differ: the SDK function joins the shared Firestore code, and the minified names shift across the chunks |

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
So **(A) is the smallest first-load change: +58 raw / +18 gzip in `App-HASH.js`.** Per the ruling it goes to the owner through the integrator; nothing is built on it. The Recovery runner passes nothing (never offered there). Another way would change accepted slices: Pre-Flight could also write the setting into a field the host already passes, such as `lessonSupports`. That would mean recutting 3a and 4, so I have not explored it.

## SLICE 4: AUDIT TAKE, nothing owed (lanes lead, 04:42 UTC; tree `fcb225e7fb4a` reproduced, the lead's checks running). Do not touch that patch.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

The audit's facts, recorded; no recut is needed for any of them:
1. The test file has 9 tests (the row is corrected).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
2. Merge order: slice 0 with GOALS-0 lands before or with slice 4 (in the row).
3. The ledger join with FORM-AND-PATH-SHAPE-GUARD is in key order, not appended (in the row; my resolution sorted by key).
4. On-then-off leaves `draft.toolPolicy = {}`, so Escape asks before closing, the same as the calculator setter.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
5. Locked over a stored `true` saves `true` back. An optional later wording: "(saved on; it has no effect here)".
6. Design page line 153 is punctuated differently from mock-up 14; the code follows the mock-up.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
## SLICE 5 (the wiring): DESIGN NOTES ONLY, files listed for the lead before any code (2026-12-21 04:44 UTC)

The lead's go for slice 5 is notes only: the list of files, and whether any is under `functions/` or in the integrator's territory. The lead reads the integrator's page and rule before anything is built.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Files slice 5 would touch:**

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| File | What | First load | Territory |
| --- | --- | --- | --- |
| `src/platform/algebra/solverSupport/SolverSupportPanel.jsx` (new) | The panel: the set-up check (slice 2), then `StepByStepAlgebraCore` or `MultiRelationAlgebraCore` as the router picks; hints off, level 5, no worked example, `onStepGrade` null, no tries spent; the two sentences before the first move; the result line | 0: `lazy()` from QuestionEngine | Mine |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| `src/QuestionEngine.jsx` | Calls the resolver (`solverSupportOffer`, slice 1) with the course from `useRuleCourse()`, which is `ruleCourseFor({ user })` through `CourseRuleContext` exactly as the calculator rule reads it (`QuestionEngine.jsx:1343`). Draws the "Solve it step by step" button by the answer box. Sets `solverSupportUsed: true` in the attempt's `supportUsage` at the panel's first submitted move, once per attempt, through the `supportUsage` that `attemptSupportUsageFrom` already spreads first (`QuestionEngine.jsx:1458`), so `supportUseMemory.js` (first load) is not changed | 0: QuestionEngine is lazy (`QuestionEngineGate.jsx`, `app/lazyScreens.js:25`) | **Not in the integrator's list.** But it is the device side of the record: what it sets is exactly what 3a's admission reads, so I flag it |
| **Open point A:** how the assignment's setting reaches QuestionEngine | QuestionEngine is given `assignmentId`, not `toolPolicy`. Its host for assignments, `src/app/student/assignmentWorkspaceView.jsx:1545`, already passes `assignmentCalculatorMode={assignment?.toolPolicy?.calculator \|\| null}`. A matching prop for the solver setting there is one line, but **that view is imported statically by `App.jsx`: it is in the first load**, so the prop costs some bytes in the App chunk. Options: (a) that one prop, with a ruling on the bytes; (b) pass nothing new: QuestionEngineGate (lazy) reads the setting from the assignment the host already holds, if one can reach it without a first-load change (to be checked); (c) another way the lead prefers. The Recovery runner (`SectionRecoveryRunner.jsx`) passes nothing, so the solver is never offered in Recovery | (a) adds first-load bytes | Mine |
| **Open point B:** the student-side district gate | `laterScreenOn('student.solverSupport')` lives in `districtLaterScreens.js`, whose test allows exactly one importer (`assignmentAiService.js`), because a second importer makes it its own file, and every first load lists the files it may fetch later. Options: (a) export the student gate from `assignmentAiService.js` as slice 4 did, which pulls the teacher's AI service chunk into the student's QuestionEngine graph (later bytes, not first load); (b) a ruling to allow a second importer, if the byte-exact compare shows no first-load change; (c) the lead's choice | 0 if (a) | Mine |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Tests | `tests/platform/solverSupportPanel.test.mjs` (offer and refusal per condition through QuestionEngine; the flag at the first submitted move only, once, never at open, set-up, Start or close; the panel imports no answer or grading module; the **T7 gate**: the button cannot render unless both builders stamp the record, `withSolverSupportRecord`, pinned by source); browser drivers at 1366 and 390 (mock-ups 11 to 13) and the 100 ms budget at 4x CPU on 390 px | n/a | Mine |

**Not touched:** nothing under `functions/` (3a and 3b already store the flag; `practiceMastery.mjs` is not needed, because the stored `isMathematicallyIndependent: false` already keeps the attempt out of the Recovery gate); no rules or indexes; no `district*` file; nothing in `functions/shared/serverGrading`, `functions/gradingFunctions.js`, `src/platform/grading` or the grader components; `supportUseMemory.js` and `evidenceClassification.js` (first load) unchanged.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**The open points for slice 5 that stand:**
1. `2f(x)` is read as a product (open point 1 of slice 2, above).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
2. The exact course id, through `ruleCourseFor`, with a fail-closed test for an old course spelling.
3. A Test Cycle and a secure exam get no solver, end to end.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Depends on:**
- #850 (no shake for a step that is not a mistake): **open, not merged** (checked 04:44 UTC).
- Slices 0 to 4 on `main`.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

## SLICE 4 READY FOR AUDIT: SOLVER-SUPPORT-4-PREFLIGHT-SETTING (2026-12-21 04:03 UTC)

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
The teacher's switch in Pre-Flight. Cut on `d708b75e` (main `e281c2f33` + GOALS-0 + slice 0), not on 3a/3b.

| | |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-4-PREFLIGHT-SETTING.patch`, 3 commits, sha256 **`e7304e6676c0f22e6a78000ac62aa9bccd159c2214f0d1da85809a8abea2d16a`** |
| Head / tree | `92198d6366adb92a939aff7f651c02a1d576d294` / **`fcb225e7fb4a4d751a9a45a8d794c096113c9ff0`** (reproduced by `git am` on a fresh `d708b75e`) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Code | New: `src/components/teacher/SolverSupportSetting.jsx` (94 lines). `LessonPreflightModal.jsx`: **+2 lines, 2 hunks**: `@@ -84,0 +85` the import, and `@@ -1865,0 +1867` the one render line after the Calculator fieldset. `assignmentAiService.js`: **+3 lines, 1 hunk** (`@@ -9,0 +10,3`): `SOLVER_SUPPORT_OFFERED = laterScreenOn('teacher.solverSupport')`, read there so `districtLaterScreens.js` keeps its one importer (its test holds that). The preflight model (`preflightV5Review.js`) and the schema are untouched |
| Default and old assignments | Stored as `toolPolicy.solverSupport: true` only when the teacher turns it on. The schema writes no default, so an assignment saved without it carries no key and reads off; only a plain `true` is on. Turning it off removes the key, except over an assignment stored on, which is saved `false` |
| Lock | Drawn only when the district switch is on (off for every district). Then it is locked (shown, disabled, "(locked off: this assignment has no Classwork or Independent Practice section)", and shown off even over a stored true) unless the assignment has a Classwork or Independent Practice section |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Switch off = base | **Byte for byte against the base tree** (`d708b75e`, a one-time comparison): the stored V5 (`buildPreflightReviewedAssignmentV5` + `canonicalV5PersistencePatch`) of **all 57 built-in lessons** (`teacher-import-jsons`) by sha256, and the review's **whole server-rendered markup** (`LessonPreflightModal`) for three lessons, one of them the only built-in lesson with no Classwork or Practice section: **all identical**. In the committed tests (same tree, so no lesson edit breaks them): untouched and on-then-off save the same bytes with no key; on adds only the key (calculator choice kept); the review draws nothing of it |
| Recovery warning | Mock-up 14's text, word for word, with "in Independent Practice they do not count toward unlocking Recovery" marked |
| Server | **No server change.** Assignments are saved by the client (Firestore). No callable, rule or function reads or validates `toolPolicy` on save, so nothing to stop for. The record (slice 3) reads only a plain `true`, and applies its own role and secure checks. Functions manifest: 272/272 identical |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Tests / mutations | `tests/platform/solverSupportPreflight.test.mjs`, **9 tests** (corrected by the audit; the row first said 10); mutations 10/10 red (off stores false, truthy reads on, locked shows a stored on, practice not a role, district gate removed, not disabled, warning reworded, the calculator dropped, the modal forcing it on, the service forcing it on) |
| Gates | lint 0; ledger 4 hunks, all (b) (`--base d708b75e`); test:platform on this head **21,577 pass, 0 fail, 3 skipped**; build:firebase 0; first load byte-exact against slice 0: 0 files differ in content, raw +0 on all three pages (gzip +4 / −3 / −10: hash names only) |
| With 3a and 3b | Applies cleanly by `git am -3` on 3b's head `3519ab57` (not tested there) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| **Merge order** (from the audit) | `laterScreenOn` throws for an unknown key, so slice 4 without slice 0 makes `assignmentAiService.js` throw on import, and with it `AssignmentIntakeBase`, `AssignmentQuestionEditorBase` and `AssignmentAiHealth`. **Slice 0 (with GOALS-0) must land before or with slice 4** |
| Against FORM-AND-PATH-SHAPE-GUARD | Tree `f03d3b0f10ec` reproduced (#852's head `b7edad65c` + that patch, sha256 `221443a2…83f8`). The code applies cleanly, `LessonPreflightModal.jsx` included (both hunks). **One conflict**: `docs/plans/switch-ledger/src/components/teacher/LessonPreflightModal.jsx.json`, which both cuts add. It is resolved by joining the rows **in key order** (not appended): 8 from that cut, 2 from this one, no key shared |

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
## SLICE 3a: AUDIT TAKE (lanes lead, 01:29 UTC, on sha256 `fd9b2062…b9b9`, tree `bbfb6547e786`). A ready row; do not touch that patch.

The lead's own checks pass: ledger 0 with `--base` at slice 0, lint, build, build:firebase, first load within baseline, platform suite 21,585 passed and 0 failed, rules 414, challenge-finish 667 of 667, callable-boundaries 80, callable-isolation 5.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**The missing-attempt failure is explained and is not this lane's.** The reduction test's job, run with fake clocks, cuts the capture test's record when both run in parallel on one emulator. Pull request #853 closes it (forced reproduction: `main` red 5 of 5, #853 green 5 of 5).

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**3b** received (sha256 `5c7a702c…0b6e`, tree `6ca0ef06f258`); it is with the lead's audit as grading code.

## SLICE 4 GO (lanes lead, 02:44 UTC): the teacher's Pre-Flight setting
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

Base `d708b75e` (main + GOALS-0 + slice 0), not on 3a/3b; say whether it also applies with them. Conditions:
- default false, and old assignments read false;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- locked (shown, not settable) unless the role is Classwork or Practice AND the district switch is on;
- switch off: the Pre-Flight screen and the stored assignment are byte-identical to `main` for every assignment (built-in lessons: stored V5 documents by sha256, and the modal's DOM for a sample);
- the Recovery warning text as designed;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- zero first-load bytes, byte-exact;
- no server function changes (if the server must validate `toolPolicy.solverSupport` on save: STOP and tell the lead).

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
Collision: `LessonPreflightModal.jsx` and the preflight model are also changed by FORM-AND-PATH-SHAPE-GUARD (`claude/lane-answer-checker-survey`, sha256 `221443a2…83f8`). Keep the diff in those files minimal, list the exact hunks, and try a three-way apply against that cut's tree `f03d3b0f10ec`.

## SLICE 3b READY FOR AUDIT: SOLVER-SUPPORT-3B-CALLER (2026-12-21 02:43 UTC)
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

The caller, in `functions/gradingFunctions.js` (the integrator's file, go-ahead 20:54 UTC). A patch on 3a's head `062475a9`.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-3B-CALLER.patch`, 6 commits, sha256 **`5c7a702cfa821691dab15e618711fa0c3890231f1615f3718e7696ae33bb0b6e`** |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Head / tree | `3519ab57fd204ff04771ec24a80c5041240c7547` / **`6ca0ef06f2586688ca92afd4a221ddedeceb7d9c`** (reproduced by `git am` on a fresh `062475a9`) |
| Code | `gradingFunctions.js` +22/−5, nothing else under `functions/` or `src/`. `ingestStudentSubmissions` and `sweepStudentResponseCheckpoints` read `districtFeatureEnabled("solverSupport", request.auth).catch(() => false)` once per request. The scheduled `finalizeStudentResponseCheckpoints` reads it once per run with no caller, inside `withEachDistrict` (the district is read as the stamp reads it; two districts: every no-argument read is the walked district's, the known issue of the no-argument stamp calls). `ingestOneSubmission` and `finalizeOneResponseCheckpoint` take `solverSupportDistrictOn = false` and hand it only to their builder. An ignored flag is logged once, after the transaction commits: `logger.info("solver-support-flag-ignored", descriptor)`. The descriptor is reset at the top of the transaction body, so a retry logs its own last attempt only |
| (a) switch off = `main` | The switch is off for every district, so the builders store `main`'s documents (3a's golden, 639 scenarios). In the emulator, through the real callers, every flag variant stores its control's documents. Functions manifest against `e281c2f33`: 272/272, every definition identical. `districtWrappedGrading` (41 callables, every caller, the whole database compared) unchanged |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| A refusal found and fixed | The first gate run caught a behaviour change. Reading the switch with `request.auth` made a sign-in naming an unknown district refused (permission-denied) by ingest and the sweep, where `main` answers it; ingest's no-input case also changed from invalid-argument to permission-denied for that student. Now a read the district rules refuse is off, never a refusal of the call. `districtWrappedGrading` passes again, and its earlier failure is the mutation |
| (b) no query clause | The diff adds no `.where(`, `.collection(`, `.doc(` or `.get(` (pinned: no line naming the solver support reads anything). The `studentsOfClassFilter` clause is not in this base; 3b's hunks are the argument pass-through and the log call only |
| (c) the cost of the read | **None.** `districtFeatureEnabled` reads the district profile in memory: 0 Firestore read calls, counted in the emulator by wrapping the read methods. An ingest of one submission makes **6 read calls with the switch off and 6 with it on**. Limit, stated: a read added on both sides would not show in that parity count, so the source test pins the three read lines character for character |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| (d) recovery | `applyWorkspaceDraftRecovery` passes nothing; pinned by a source test, and 3a's golden shows the recovered draft stores `main`'s documents with the switch and the setting on |
| S4 in the emulator | Switch on (the gate's test stand-in), setting on: a Classwork right answer with the plain flag stores exactly `supportUsage.solverSupportUsed: true` and `isMathematicallyIndependent: false` on the grade record beyond its control. On the evidence event it stores exactly those two plus `performance.isMathematicallyIndependent` and the telemetry row. Status, attempts, credit and score are unchanged. Setting off, or a malformed flag: the control's documents, and one log line each with reason (`assignmentOff`, `malformed`), assignment, student, question index, question id and attempt index, never the answer |
| Tests / mutations | `tests/platform/solverSupportCaller.test.mjs` (5) and 3 new emulator tests (6 in the suite). Unit mutations 8/8 red: ingest reads with no auth, ingest does not pass, builder not given, finalizer forced on, no reset, log removed, sweep from the request, recovery passes it. Emulator mutations 3/3 red: switch not passed, log removed, a read behind the switch (8 reads against 6) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Gates on this head | lint 0; ledger 18 hunks, all (b) (`--base 062475a9`); test:platform **21,589 pass, 0 fail, 3 skipped**; build:firebase 0; test:rules 414/0; test:challenge-finish **670 pass, 0 fail**; callable-boundaries 80/0; callable-isolation 5/0; manifest 272/272 identical; first load byte-exact against 3a: all three pages raw +0, gzip +0, 0 files differ |

## SLICE 3a READY FOR AUDIT: SOLVER-SUPPORT-3A-RECORD (2026-12-21 00:27 UTC)
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

The record of an attempt made with the solver as a support. **It stores nothing new today:** no caller passes the district switch until 3b, and the switch is off. Cut on `main` `e281c2f33` + GOALS-0 + slice 0 (`d708b75e`); it does not apply on bare `main`.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-3A-RECORD.patch`, 9 commits, sha256 **`fd9b2062dea4ef075e3a58e850058909df99f38bf965283adf247eedfa17b9b9`** |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Head / tree | `062475a992efe6426a06354fb2eb5758fb947945` / **`bbfb6547e7866d6eadcd461e6483414a1c1117a3`** (reproduced by `git am` on a fresh `d708b75e`) |
| Code | `functions/shared/solverSupportRecord.mjs` (new, server-only, imports nothing): `admitSolverSupportFlag`, `withSolverSupportRecord`, `withSolverSupportEvidence`, `solverSupportIgnoredDescriptor`. `submissionIngestion.mjs` and `responseCheckpointFinalizer.mjs`: one admission, one stamp on the stored record, one on the evidence event, and the descriptor in the return. The input `solverSupportDistrictOn` defaults to false. Nothing else under `functions/` or `src/` changes |
| Zero first-load bytes | The first byte-exact compare found +358 raw (attemptPolicy and others) and then +287 (the App chunk, from `attemptEvidenceEvent.mjs`). Both were fixed: `attemptPolicy.mjs`, `attemptEvidenceEvent.mjs`, `practiceMastery.mjs` and every `src/` file are `main`'s text, and the stamps happen in the server-only builders. **Byte-exact against slice 0: signIn, studentHome, teacherHome raw +0, gzip +0, 0 files differ** |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| What an admitted attempt costs (3b on) | The stored `isMathematicallyIndependent: false` already gives mastery 0.75 (`SUPPORTED_CREDIT`), no independent success, not counted for the Recovery gate (`attemptWasIndependent` reads it), and "Supported attempt" for the teacher. Each is tested both ways. The Recovery gate's own key and the device side move to slices 5/6 |
| Golden | 639 scenarios through both builders: 4 roles × 4 assignments × 9 flags × 2 answers × 2 builders, plus a recovered draft per role and flag, plus the recorders. Made on `main` `e281c2f33`. Switch not passed or off: 0 differ. Switch on: exactly the admitted Classwork/Practice, setting-on, not-secure, plain-true scenarios differ, in exactly the listed fields; no score, status, attempt count or credit moves |
| Recovered draft (lead's ask) | Per role and flag, with the switch and the setting on, the stored output equals `main`'s golden. The recovery envelope is pinned as `record: null` with no `supportUsage`. Its mutation is red |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| The in-transit edge | Confirmed by the integrator as a stated, logged consequence: a flag that is not admitted is dropped and the work kept (refusing the submission would lose a student's work). The descriptor names where and why |
| Emulator suite | `tests/integration/solverSupportRecord.test.mjs` (own prefix, class and assignment). Real `ingestStudentSubmissions` (setting off and on) and `sweepStudentResponseCheckpoints`: every flag variant stores its control's documents |
| Tests / mutations | 16 unit tests; all 14 mutations on the record and builder lines red, plus 4 on the evidence stamp |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Gates on this head | lint exit 0; ledger 15 hunks, all (b) (`--base d708b75e`); test:platform **21,584 pass, 0 fail, 3 skipped**; build:firebase 0; test:rules 414/0; test:challenge-finish **667 pass, 0 fail**; callable-boundaries 80/0; callable-isolation 5/0; functions manifest against `e281c2f33`: 272/272, every definition identical |
| The earlier finish failure | On `15dfaf47` one test failed: `tests/integration/studentAnswerHistoryCapture.test.mjs:191`, "stamping and the switch on: both attempts are kept, the wrong one first, with the district, and the teacher's decision beside them". Assertion `deepEqual` on `record.attempts`: only `[1, false, '7', 'submission']` was found, and `[2, true, '9', 'submission']` was missing. It ran as part of `test:challenge-finish`, where node runs every `tests/integration/*.test.mjs` file in parallel on one emulator; outside it, only my own short unit-test and mutation runs in other worktrees were running, with no emulator (slice 2's suite was waiting for these gates). It passed alone on that head, and it passed in this head's full run. Base runs without 3a (the lead's ask), 2026-12-21 00:52 UTC: on `d708b75e` (main + GOALS-0 + slice 0), the file alone **3/3 green** (4 pass, 0 fail each) and the whole `test:challenge-finish` **3/3 green** (664 pass, 0 fail each). With 3a (`062475a9`): the file alone **3/3 green**, and the full suite once green (667/0). Since the failure it passed in 11 runs (4 of them full): once alone on `15dfaf47`, plus the nine runs above and this head's full gate run. One failure in 12 runs; it was never reproduced, with or without 3a, so it cannot be told apart from a shared-emulator chance failure. 3a's builders store `main`'s documents for that test's envelopes (no flag: the golden's `none` scenarios) |

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
## SLICE 2: AUDIT TAKE, nothing owed (lanes lead, 23:32 UTC, on sha256 `6ce3fd2f…b44f`, tree `33895445e30d`). Do not touch that patch.

**Open points for slice 5 (the wiring), not a recut now:**
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
1. **A coefficient before function notation.** `2f(x) = 10` is read as the product 2·f·x. The audit thinks a student most likely means two times f at x, and would refuse a digit-preceded `f`, `g` or `h` applied to a lone letter or number, with the both-readings sentence. Left as built: no bank solving item uses function notation, and the student must first choose x from [f, x]. The lanes lead decides it with the owner's view when slice 5 comes. **The one-line change it would be:** drop `0-9` from the lookbehind of `FUNCTION_NOTATION` in `src/platform/algebra/solverSupport/setupCheck.js`, so `(?<![A-Za-z0-9.\\)])` becomes `(?<![A-Za-z.\\)])`. The test case `'y=2f(x)'` then moves from the products list to the notation list.
2. **Wording nit.** A bare `sqrt x = 3` gets the sentence that names sin and log. When the file is next touched, a bare root gets its own first half (for example "The solver can't solve when a letter is under a root written as sqrt.").

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
## SLICE 3b: GO-AHEAD RECEIVED (integrator, its lead page 20:54 UTC; relayed by the lanes lead 21:49 UTC)

YES: I cut it, in `functions/gradingFunctions.js`, as its own small patch on top of 3a, audited by the lanes lead. The integrator's conditions, each to be proved in the row:
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- (a) with `solverSupport` off for the district, every path stores and answers exactly what `main` does (a golden per function; the functions manifest stays at 272);
- (b) it adds NO query clause. The calculator-techniques lane pins that file's one `where(...studentsOfClassFilter(classId))` call site, so expect one recut on whichever merges second. 3b's diff is the argument pass-through and the log call only;
- (c) the delivery states the cost of the `districtFeatureEnabled` read per request, counted in the emulator test;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- (d) `applyWorkspaceDraftRecovery` passes nothing, pinned by a test.

The lanes lead adds:
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- emulator S4 (admitted) lands with 3b;
- the ignored-flag log line carries assignment, student, question, attempt index and the failed condition, and no answer text;
- the scheduled paths read the district as the stamp does, with the one sentence on two districts.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

Order: the slice 2 row, then the 3a row, then 3b on 3a's head.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Built** on the new 3a head (branch `build/solver-support-caller-2`, `524149b0`): 21 lines added and 5 removed in `gradingFunctions.js`; `tests/platform/solverSupportCaller.test.mjs` (5 tests); emulator S4, the log line and the read count added to `tests/integration/solverSupportRecord.test.mjs`. All 8 mutations red; ledger 18 hunks, (b). Gates follow 3a's; the row follows.

## SLICE 2 RE-CUT FOR THE SECOND AUDIT DELTA: SOLVER-SUPPORT-2-SETUP-CHECK (2026-12-20 23:29 UTC)
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

Audit on `51f0e0b2`: TAKE WITH ONE CHANGE. The lanes lead narrowed its own function-notation ruling (20:18 UTC). Made as new commits on `b9845795e9d0` (no rebase). **Supersedes `7148df88…e6ff736`.**

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-2-SETUP-CHECK.patch`, 11 commits, sha256 **`6ce3fd2f627051a0378ab3bc9e4164049cad7a066d4968474f4fa5d1ccf2b44f`** |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Head / tree | `35cfde7e7781bde9c0675e3135b79e95f1d73f79` / **`33895445e30dbf41d4c88459d3cd438f32afe616`** (reproduced by `git am` on a fresh `e281c2f33`) |
| 1. Function notation narrowed | Only `f`, `g` or `h` applied to a bracket holding one letter or one number, and not preceded by a letter, a digit, `.`, `)` or `\`. Every other letter(letter) or letter(number) is a product. Ready or choose: `A = l(w)` (equation `A = l*(w)`), `d = r(t)`, `y = m(x) + b`, `y = a(2)`, `y = x(3)`, `y = a(b)`, `y = m (x)`, `y = m\left(x\right)`. Products: `af(x)`, `2f(x)`, `2.f(x)`, `(2)f(x)`, `(a)g(t)`. Still notation: `f(x)`, `g (2)`, `3+h(t)`, `f\left(x\right)` |
| 2. Its sentence | "If you mean f times x, write f*x. If f(x) is function notation, write the expression it stands for in place of f(x): the solver can't read function notation." It uses the letters typed, and no value |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 3. Bare runs | When the match is a bare run (no backslash, no bracket), the sentence adds: "If sinx means letters multiplied, put * between them: s*i*n*x." It names the whole run typed and uses `*`. `\sin x`, `sin(x)`, `\log(x)`, `sin{x}` and `\ln x` keep the plain sentence |
| 4. sqrt, cbrt, abs | Bare only: `sqrtx`, `absx`, `cbrtx`, `sqrt x`, `abs x`, `3sqrt2x`, `cbrt8` are refused as `inFunction` with no letters offered. `\sqrt{x}` and `sqrt(x)` stay `underRoot`, `\sqrt{2}x = 4` stays READY, and `\sqrt x` stays unreadable as before |
| 5. Converted once | The notation check reads the same converted texts as the tree. The test pins one `latexToExpression(` call site (a timing test flakes under load), and putting back the second conversion turns it red. On `"f" + 50,000 spaces + "(x) = 1"`, the check now costs about one conversion (1.16 s against 1.03 s for the bare conversion, measured under load). `latexToExpression` is unchanged |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 6. Middle dot | U+00B7 is read as `*` in this reader only: `2·x = 6` gives the equation `2*x = 6` |
| Tests | 27 (was 20), all pass |
| Mutations | All 18 on new lines red (notation letter set, the three lookbehind classes, both sentence halves, the hint, `*` vs `·`, the bracket and command exclusions, the whole run, each of sqrt/cbrt/abs, the backslash lookbehind, the bracket lookahead, the bare-root use, the middle dot, the second conversion). One control on a pre-existing line survives (the `COMMAND_FUNCTIONS` replace) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| lint | `npm run lint` exit 0 |
| ledger | exit 0, 1 hunk, (b) loaded by nothing |
| test:platform | on this head: exit 0, **21,586 pass, 0 fail, 3 skipped** |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| build / first load | `build:firebase` exit 0. Byte-exact against `e281c2f33`: signIn, studentHome and teacherHome raw +0, gzip +0, 0 files differ |

## SLICE 3b PLAN (the caller, `functions/gradingFunctions.js`: the integrator's file; NOT written until its go-ahead) (2026-12-20 20:17 UTC)
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

3a is built and stores nothing new, whatever a device sends: the input `solverSupportDistrictOn` defaults to false, and no caller passes it (a test in 3a holds that no backend file names it). 3b is the few lines that pass it, plus the log line. **With `solverSupport` off for every district (today), 3a + 3b store exactly what `main` stores**: the switch is read as false, and the goldens prove it.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
The paths that store through the two builders, read on `main` `e281c2f33`:

| Function | Path | 3b's change, exactly |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| --- | --- | --- |
| `ingestStudentSubmissions` (:1081) | `ingestOneSubmission` (:592) → `ingestion.buildIngestedAttempt` (:846) | Read once per request, at :1081: `const solverSupportDistrictOn = districtFeatureEnabled("solverSupport", request.auth);` (`districtFeatureEnabled` is already imported, :92). Pass it in the call at :1147. `ingestOneSubmission` gains the argument `solverSupportDistrictOn = false` and passes it to `buildIngestedAttempt`. After the build, and only when present: `if (built.solverSupportIgnored) logger.info("solver-support-flag-ignored", built.solverSupportIgnored);` |
| `applyWorkspaceDraftRecovery` (:3572) | `ingestOneSubmission` (:3727) | **Passes nothing, so false.** Recovered drafts never admit a flag, and the work is stored as today. Recovery is not one of the two roles, and the draft is the device's own copy |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| `finalizeStudentResponseCheckpoints` (:422, scheduled) | `finalizeOneResponseCheckpoint` (:178) → `buildCheckpointFinalization` (:310) | `finalizeOneResponseCheckpoint` gains `solverSupportDistrictOn = false`, passes it to the builder, and logs the descriptor as above. The caller at :472 passes `districtFeatureEnabled("solverSupport")`: no caller here, so the district is read as the stamp reads it |
| `sweepStudentResponseCheckpoints` (:3089) | `finalizeOneResponseCheckpoint` (:3149) | Passes `districtFeatureEnabled("solverSupport", request.auth)`: the teacher's district |
| `expediteCheckpointsOnSectionClose` (:519) | only sets `candidateFinalizeAt`; the scheduled finalize stores | none |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| `advanceSectionRecovery` (:1240) | reads stored practice evidence (`attemptWasIndependent`) | none (3a already counts the key) |

**Two districts with request-district off (one sentence, not a fix):** every no-argument read, which includes the scheduled finalize, reads the CURRENT district's switch. A second district's checkpoint would be admitted or refused by the current district's switch, until requests carry their district. That is the known issue of the 98 no-argument stamp calls.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Emulator S4 in 3b:** the same suite with the switch set through `districtFeatureGate`'s test switches (`switchesForTest`) and the assignment's setting on. A Classwork or Practice attempt with a plain flag stores exactly the listed fields beyond its control: `supportUsage.solverSupportUsed: true`, `isMathematicallyIndependent: false`, and on the evidence event the telemetry row. Dol, test and secure assignments still store the control's documents and log the reason.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**S5 / S6 as built in 3a.**
- **S5:** a malformed flag (`"true"`, `1`, an object, `false`, `null`) is treated as ABSENT: removed, with reason `malformed`. A flag on an attempt the server grades wrong is the plain flag: admitted only under the four conditions, and with 3a never. Sent twice is the same as once. Never a crash, never a partial write: the emulator suite sends each variant through the real ingest twice and through the sweep, and compares every document.
- **A flag "on the wrong question id":** the flag rides on its own envelope, so it applies only to the question that envelope names. An envelope whose question id does not match the server's question is refused by the existing ingestion check before any record is built (`submissionIngestion.mjs:179-180`), with or without a flag.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- **S6** (a flag on an assignment in another district's class): moot while request-district is off. The caller's district is the one district, and there is no second district's class to send from.

## NOTE FOR SLICE 5 (the wiring), from the slice 1 audit (2026-12-20 20:17 UTC)
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

The resolver's course gate wants the exact course id. The caller must pass the class's course the way the calculator path already does (`ruleCourseFor`, `functions/shared/courseCalculatorRule.mjs`). A class whose stored course is an old spelling then fails closed: no solver. Slice 5 has one test for it. Also carried: the Test Cycle warning (refused only through its secure mode and role; an end-to-end test that a Test Cycle and a secure exam get no solver).

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Times:** the times in this file's rows come from `date -u` and are right. The times I typed by hand into my messages at 19:40, 20:28 and 21:00 were wrong, about an hour ahead. From now on every message time comes from `date -u`.

## SLICE 2 RE-CUT FOR THE AUDIT DELTA: SOLVER-SUPPORT-2-SETUP-CHECK (2026-12-20 20:15 UTC)
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Re-cut at 2026-12-20 20:17 UTC for one notes line** (what a student reads for `cost`; documents only): sha256 **`7148df88795c562300d7dd16ef3e1c69cb12cc6e69effeadfa9249785e6ff736`**, head `b9845795e9d0`, tree **`3dd79a908f8d21287592f327b8539c42a38c657b`**, ledger 0. This supersedes `51f0e0b2…a231` below.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
Audit: TAKE WITH ONE CHANGE, plus one ruled in, on sha256 `de05d99e…ea77`. Made as new commits on `a6cc098d7336` and the notes commit `f83ef485` (no rebase).

| | |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-2-SETUP-CHECK.patch`, 8 commits, sha256 **`51f0e0b29f8bd05ab43b02be9bd4c0c9e24eba4ec57ac08dc2682f7b8608a231`** |
| Head / tree | `531447a921264fd08bf725e75381e793b44a9217` / **`a59ef265ee4f292088859b8f4f6f4c14bb1d55fc`** (reproduced by `git am` on a fresh `e281c2f33`) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 1. Functions without brackets (owed) | A function name standing as a function is read **before** the letters are split, and refused as `inFunction`. That covers the command (`\sin`, `\log`…) and the bare name before a space, a letter, a digit, a brace, a bracket or a backslash. Cases refused with no letters offered: `\sin x = 1`, `\log x = 2`, `\ln x = 1`, `\cos x + 2x = 1`, `2\sin x = 1`, `\tan x = x`, `sin x = 1`, `\sin(x) = 1`, `\log(x) = 2`, `lnx = 2`. **Letters plainly meant as letters stay letters:** `s·i·n·x = 1` written with signs, and `s i n x = 1` with spaces, are READY. **The price, stated:** `cost = 5n` (c·o·s·t typed as one run) is refused. Its sentence names no letter ("…an equation with a function such as sin or log in it yet"), because the word is found before any letter is read |
| 2. Function notation (ruled in) | A single letter applied directly to a bracket that holds one letter or one number is refused as `functionNotation`, naming it: "Write the expression that f(x) stands for in place of f(x): the solver can't read function notation." Refused: `f(x) = 11`, `h(x) = 3x`, `g(t) = 5`, `f(2) = 2x`, `f\left(x\right) = 11`. Still products: `2(x)`, `a(x+1)`, `(x)(3)`, `2a(b+1)`, `\pi(5)^{2}h` |
| 3. Sentences | `\leqslant`, `\geqslant`, `⩽`, `⩾`, `≦` and `≧` are now refused as `inequality`. `x^{1/2}` and `x^{\frac{1}{2}}` are refused as `underRoot`: any power strictly between 0 and 1, read by evaluating a letter-free exponent. `x^{-1}` is refused as `inDenominator` (any negative power). `x^{2-1}` stays READY |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Tests | 20 (was 17): 3 new tests hold every case above, both ways |
| Mutations | All 6 new rules red when removed: the function word, function notation, a negative power, a fractional power, `\leqslant`-type commands, and the slanted signs |
| lint | exit 0, no finding in the slice's files (one unneeded `\[` escape in the function-word class was removed in the last code commit; same pattern) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| ledger | exit 0, 1 hunk, (b) |
| test:platform | on `94065981` (this head minus the escape fix and its re-box): exit 0, **21,583 tests, 21,580 pass, 0 fail, 3 skipped**. On this head: `solverSupportSetupCheck` and `switchLedger`, 34/34 |
| build / first load | `vite build` exit 0; byte-exact against `e281c2f33`: all three pages identical, 0 files differ (on `94065981`; the escape fix is in a file nothing imports) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

## SLICE 1 RE-CUT FOR THE AUDIT DELTA: SOLVER-SUPPORT-1-RESOLVER (2026-12-20 19:33 UTC)

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
Audit: TAKE WITH ONE CHANGE, on sha256 `be61998c…448c`. Made as new commits on `46fbe2d7593349fb25c738456c87df147a9e851b` (no rebase).

| | |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-1-RESOLVER.patch`, 7 commits, sha256 **`8302a99cd3a15ca8b14556951d2d21cd4d1bec0287aacdc2d5f92b792929066a`** |
| Head / tree | `08a656bf49be605d70dbe8861db1f029bed55052` / **`523407e54725ba43c87444f301ef8bb7c74aff06`** (reproduced by `git am` on a fresh `e281c2f33`) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| The delta | `0c2e2859` (code and tests), `08a656bf` (re-box; the audit's Test Cycle warning in the notes) |
| 1. Course | A missing, empty or unknown course refuses (`COURSE_UNKNOWN`). Only an id on the platform's own list passes, `functions/shared/classModel.mjs` `COURSES`, exactly as spelled, and it is passed through. A student with no class gets no solver. Tests: grade 6 and grade 7 items with course null, absent, `''`, `"Grade 7"`, `"grade 7"`, `" grade7"`, `"grade9"`, `"geometry"` and `7` all refuse. The reach test now passes each bank's **own** course with the rule on. With the accommodation: Algebra I 16, grade 8 2, grade 7 4, grade 6 4. Without it: grade 7 **0** and grade 6 **0** (Algebra I 16 and grade 8 2 are unchanged), all asserted |
| 2a. Families | Compared trimmed and in any case on both sides (`MathMaster:A.5B:…`, padded ids and upper-case ids are still excluded; the not-carried list likewise) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 2b. Two gates | The calculator's `activityPolicy` must itself be `classwork` or `practice` and not `secure: true` (`ACTIVITY_NOT_ALLOWED`). Test, quiz, DOL, review, corrections and warm-up policies, a `secure` practice policy, `{}`, `null` and a string all refuse while role and mode say practice |
| 3. Roles | Matched to the platform's reader: `normalizeActivityRole` (`functions/shared/activityPolicies.mjs:146`, trimmed and lower case), called with **no fallback**, so an unknown role is not quietly made Classwork. `' Practice '` and `'CLASSWORK'` pass; `'homework'`, `' test '` and `''` refuse |
| Mutations | All six new rules are red when removed: course, activity gate, secure only, family case, role exact, role falling back to Classwork. The 12 earlier refusals are unchanged and still red |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| lint | exit 0, no finding in the new files |
| ledger | exit 0, 1 hunk, (b) |
| Focused | `solverSupportPolicy`, `courseCalculatorRule` and `switchLedger`: 50/50 |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| test:platform | exit 0: **21,583 tests, 21,580 pass, 0 fail, 3 skipped** (run alone; the earlier attempt beside slice 0's suite hit my 50-minute limit with 0 failures) |
| build / first load | `vite build` exit 0; byte-exact against `e281c2f33`: all three pages raw and gzip identical, 0 files differ |

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Slice 2 re-cut** for the warning only (one documents-only commit, `f83ef485`: the audit's Test Cycle warning added to `notes/solver-support-slice2.md`; no code changed): sha256 **`b77cc0872a44af66d48f5b53c7d5d3b6025397683fb60006cb913e311d0ab669`**, head `f83ef4853535c36b8c293db4472be280fa290e88`, tree **`c7bd0e686fcb70e4e610f127486c74ba81056acd`** (reproduced), ledger 0.

## SLICE 0 READY FOR AUDIT: SOLVER-SUPPORT-0-DISTRICT-SWITCH (2026-12-20 18:53 UTC)
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

Rulings recorded (lanes lead, 17:10 UTC; integrator's lead page, 17:05 UTC section): **Q77 confirmed** (Q65 chooses this design; the other lane's slice 9 is not built). Slice 0: go-ahead to cut, with the integrator's conditions. Slice 3: go-ahead to build as a patch, not to open; it goes to the owner first; the plan is below, sent before any code. Order: 1 (audit), 2, 0, then the slice 3 plan, then 4.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-0-DISTRICT-SWITCH.patch`, 3 commits, sha256 `c91ec3f780886c534b1809419c6ff59fb8d4f7baa1b4774f179e43db947f4a1b` |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Base | `main` `e281c2f33` + GOALS-0 (`slice-patches/GOALS-0.patch` on `claude/lane-goal-setting-build`, sha256 `1e27409a…5e88`, applied with `git apply`; tree `ced929180c6c`, as named) |
| Head | `d708b75efd83b8253dc773b8ff1cc32ce3473e85` |
| Tree | `d3b579a9b0a0d2bc039f4bd336156fe4fb123140` (reproduced: GOALS-0 then this patch, on a fresh `e281c2f33`) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| On bare `main` | **does NOT apply**: every edit sits beside GOALS-0's `studentGoals` lines. A bare-`main` variant would only move the anchors; I can cut it if #858 is not to land first |
| Product files | `functions/shared/districtFeatures.mjs` (+7: `solverSupport`, `requires: null`), `functions/shared/districtFeatureGate.mjs` (+4: `solverSupport: []`, no callable), `src/platform/district/districtLaterScreens.js` (+7: the later copy `solverSupport: false`, and the screens `student.solverSupport` and `teacher.solverSupport`). **Not changed:** `districtProfileData.mjs` (no profile stores it, so it reads off) and `districtProfile.js` (the first-load copy of the switches; the switch is later-only, as `newTeacherViewDistrict.test.mjs` now lists). Nothing else in those files moves |
| Tests | `districtProfile` (pinned off), `districtLaterScreens` (both screens off), `districtRecord` (the newest four ids, and solverSupport off in the current record), **`districtReadiness` (new: a record stored before solverSupport reads it off, stays valid, and line 1 says "features not stored, read as off: solverSupport")**, and the four "every switch but the off ones" lists (`districtConnectors`, `districtWithoutTeamsWalkthrough`, `gradebookContract`, `newTeacherViewDistrict`) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Readiness | solverSupport needs no line of its own: it stores nothing and has no deletion policy (studentGoals' line 14 is about its typed words' time-to-live). The readiness report already carries any feature a record does not store as `info` on line 1, and the new test pins it for solverSupport. If you want a line of its own, say what it should judge |
| Switch table | `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` gains the `DISTRICT_FEATURES.solverSupport` row. `switchLedger.test.mjs` failed without it, and passes with it |
| lint | exit 0. The two findings in touched test files already exist on `main` (an unused `info` parameter) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| ledger | `node scripts/switch-ledger.mjs --base <GOALS-0 commit b72742817d36>` exit 0: 4 hunks. (c) the switch entry, off for every district; (c) the empty gate list; (c) the later copy; (b) the two screen ids nothing asks yet. **Computed against `main` + GOALS-0**, which is what `main` will be once #858 merges: against bare `main` the ledger merges these lines with GOALS-0's into one hunk per file, and re-boxing them would rewrite GOALS-0's records. Notes: `notes/solver-support-slice0.md` |
| test:platform | exit 0: **21,571 tests, 21,568 pass, 0 fail, 3 skipped**. The 592 district tests and the ledger and gate tests pass on their own as well |
| build | `vite build` exit 0, inside both comparisons |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| **First load, byte-exact** (the housekeeping lane's tool) | **slice 0 against `main` + GOALS-0:** signIn, studentHome and teacherHome raw +0, **0 files differ in content** (names normalised); gzip −5 / −2 / −2, from content-hash names only. **GOALS-0 against bare `main`, the number you asked for:** raw +0, 0 files differ in content; gzip +1 / +20 / +42, also from hash names only. So **neither the `studentGoals` entry nor the `solverSupport` entry reaches a first-load file's content**. `DISTRICT_FEATURES` is not in a first load. Only the content hashes of later chunks change, and first-load files name those chunks, so gzip moves by a few bytes either way. Nothing to keep off |
| Server functions | none new, none changed |

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
## SLICE 3 PLAN (the record `solverSupportUsed`): exact stored fields and the proof plan, BEFORE any code

Built as a patch only. It is NOT opened: it goes to the owner first. The lanes lead's audit reads `attemptPolicy.mjs` as grading code.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

### Exact stored fields (nothing else is written anywhere)

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Where | Field | When | Otherwise |
| --- | --- | --- | --- |
| A question record (`grades/{studentId}`, through `normalizeQuestionRecord`, `recordQuestionStep` and `recordQuestionAttempt` in `functions/shared/attemptPolicy.mjs`) | `supportUsage.solverSupportUsed: true`, and `supportUsage.isMathematicallyIndependent: false` | only when an **admitted** flag arrives (see "Admitted" below). The field is written by a conditional spread, like `spotTheMistakeUsed` (:14), so it is never written as `false` | **absent**: the record is byte-identical to `main`'s |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| An attempt evidence event (`buildAttemptEvidenceEvent`, `functions/shared/attemptEvidenceEvent.mjs`) | `supportUsage.solverSupportUsed: true` (conditional), `isMathematicallyIndependent: false`, and one `supportTelemetry` row `{ stage: 'used', supportType: 'solverSupport', reducesMathematicalIndependence: true }` | the same | absent; the event is byte-identical |

**Not changed:**
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- `supportUsageByAssignment`: `mergeSupportUsage` merges accommodations only;
- `studentAnswerHistory`: it stores the response only;
- every other collection;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- no new collection, no rules change, no index.

**Computed from the stored record, not stored:**
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- `practiceMastery.mjs` `MATH_SUPPORT_KEYS` gains `solverSupportUsed`, so `attemptWasIndependent` is false and the attempt does not count toward the Recovery gate;
- `src/platform/mastery/evidenceClassification.js` gains it in `MATH_SUPPORT_FLAGS` and `'solverSupport'` in its telemetry types, so the attempt reads "Supported attempt";
- mastery reads the stored `isMathematicallyIndependent: false` (`masteryScoring.mjs:104-111`, through `mathematicalIndependence`), so it credits 0.75 and the attempt is not an independent success. `functions/lib/mathPath.js` is not changed: its `mathematicalIndependence` already honours a stored `false`.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Device side** (in this slice, wired to nothing): `src/platform/supports/supportUseMemory.js` `attemptSupportUsageFrom` takes `solverSupportUsed` and folds it into `isMathematicallyIndependent`.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
### Admitted, or ignored and logged (the device is not trusted)

One pure function in a new file, `functions/shared/solverSupportRecord.mjs`: `admitSolverSupportFlag({ supportUsage, assignment, activityRole, runtimeMode, districtFeatureOn })`.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- **It keeps the flag only when all of these hold:** the district switch is on; the server's copy of the assignment says `toolPolicy.solverSupport === true`; the question's role is `classwork` or `practice`; the runtime mode is not secure.
- **Otherwise** it returns `supportUsage` with the key removed, and the caller logs `solver-support-flag-ignored` with the assignment id, the question index and the reason. No student text is logged.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
It is called at every point where a device's `supportUsage` enters storage:
- `functions/shared/submissionIngestion.mjs`, the three places (:720, :744, :781);
- `functions/shared/responseCheckpointFinalizer.mjs`, where a checkpoint's `supportUsage` is finalised (:403, :481).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**The district for a scheduled finalizer** (no caller): it is read the way the stamp reads it, from the stored record's `district` when stamping is on, else the current district. With the switch off for every district, every flag is ignored today.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**One edge for your ruling:** a teacher turns the setting off while a submission made WITH the solver is still queued. That flag is then ignored, and the attempt is stored as independent. Ignoring is your rule (2); the alternative would trust a flag the device could only use against itself.

### Existing server functions whose STORED output can change (only with an admitted flag)
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

`ingestStudentSubmissions`, `finalizeStudentResponseCheckpoints`, `sweepStudentResponseCheckpoints`, `expediteCheckpointsOnSectionClose` and `advanceSectionRecovery`. The last one reads practice evidence, through `practiceMastery`. None changes what it grades. `node scripts/functions-manifest.mjs --compare main` will list exactly the functions whose code changes, and the row will name them.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
### Proof plan

1. **Byte for byte, per function, in the emulator.** A new suite, `tests/integration/solverSupportRecord/`, built on the existing harness that runs the callables as written. Seeded with **fixed ids and a fixed clock, never masking patterns**: the #843 `sessionId` flake came from a mask that matched only ids with a digit.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
   - For each of the five functions, scenario **S0** (no flag) writes documents, and these are compared byte for byte with a **golden** produced by the same suite run on `main` `e281c2f33`. The command to regenerate it is in the suite's header, and the golden is checked in.
   - Then **S1** (flag, district off), **S2** (flag, assignment setting off) and **S3** (flag, role `test`, and a secure mode) must store exactly S0's golden, byte for byte, and must log `solver-support-flag-ignored` with its reason.
2. **Admitted, S4** (everything on): the stored documents differ from S0 in exactly the fields of the table above, and nothing else. A structural diff asserts the list.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
3. **No number moves except Q65's**, each with its own test:
   - score, status, points and attempt count are identical with and without the flag (`recordQuestionAttempt`, `recordQuestionStep`);
   - the gradebook projection and `gradeEntryStorage` outputs are identical;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
   - `classPointRewards`, `latePassStore`, `myTeamsPassFacts` and `rewardActionStore` outputs are identical on a fixture sweep (each imports `attemptPolicy`);
   - mastery credits **0.75 of a right answer** (`masteryScoring`);
   - a flagged success does **not** add an independent success (`masteryRule`);
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
   - `attemptWasIndependent` is false, so the Recovery gate does not count it (`practiceMastery` and `assignmentPracticeEvidence`);
   - `evidenceClassification` says "Supported attempt".
4. **Mutations:** each new line, removed in turn, turns a test red: the conditional spread, the independence term, `MATH_SUPPORT_KEYS`, each admission condition and each call site.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
5. **The T7 gate test** (it fails if the feature can be on while `attemptPolicy` does not fold `solverSupportUsed` into `isMathematicallyIndependent`) lands with this slice, so slice 5 cannot be turned on without it.
6. **Gates:** lint, ledger (every hunk boxed: (b) for the code that only an admitted flag reaches; the call sites (c) with the byte-identity suite as their test), `test:platform`, `test:rules` (unchanged; it is run to show it), the new emulator suite, build, the byte-exact first load and `functions-manifest --compare main`.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Integrator territory touched:** none by the list. `attemptPolicy.mjs` is read as grading code by your audit, as you ruled. `submissionIngestion.mjs` and `responseCheckpointFinalizer.mjs` are the ingestion and finalizing paths that grading leans on, so I flag them for the same reading.


- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
## SLICE 2 READY FOR AUDIT: SOLVER-SUPPORT-2-SETUP-CHECK (2026-12-20 17:46 UTC)

| | |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-2-SETUP-CHECK.patch` on this branch, 4 commits, sha256 `de05d99ef3984a1755de0c881c9af27d8d7edeb36b72e01ac4288bd25cf7ea77` |
| Base | `main` `e281c2f33` (cut alone; slice 1's patch applies cleanly on top of it, tree `4db9881ede5d`) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Head | `a6cc098d7336ed91f731c708b3af96ebb8c36aaf` (local `build/solver-support-setup`) |
| Tree | `2831b017c1cda592556515c21188220f89355f90` (reproduced by `git am` on a fresh `e281c2f33`) |
| Files | `src/platform/algebra/solverSupport/setupCheck.js` (new, 267 lines), `tests/platform/solverSupportSetupCheck.test.mjs` (new, 17 tests), `docs/plans/switch-ledger/src/platform/algebra/solverSupport/setupCheck.js.json` (one entry, box b), `docs/plans/switch-ledger/notes/solver-support-slice2.md` (its own file, so it never collides with slice 1's notes) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Imported by | nothing (a test pins it) |
| lint | exit 0; no finding in either new file |
| ledger | exit 0: 1 hunk, (b), none unexplained |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| test:platform | on this head: exit 0, **21,580 tests, 21,577 pass, 0 fail, 3 skipped** |
| build | `vite build` (that is `npm run build`) with the fixed stamp, exit 0, inside the comparison |
| First load, byte-exact | same tool and method as slice 1, against a clean `e281c2f33`: signIn, studentHome and teacherHome identical in raw and gzip (431525 / 2172516 / 2519070 raw), **0 files differ** |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Mutations | each of the 15 refusal and readability lines removed in turn turns a test red (this includes the step-solver reader line and the linear net, each with its own case) |
| Server functions | none |
| Integrator territory | none changed. It **reads** `functions/shared/algebra/latexToExpression.mjs`, `safeMath.mjs`, `serverGrading/stepAlgebraRouting.mjs` and `src/platform/algebra/typedSide.js` (which reads `serverGrading/stepAlgebraEquivalence.mjs`); nothing under `serverGrading` changes |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**What it does.** `checkSolverSetup(typed, letter)` gives exactly one of four outcomes for what the student typed (MathInput's LaTeX or plain text):

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- **unreadable**, in the step solver's own words (`unreadableSidesMessage`, naming the side);
- **refused**, with a named reason: no or several `=`; an inequality or an absolute value (S5); no letter (never evaluated); the letter not in the equation; squared (S11, until LATEX-EXPONENT; `b^2`, `(b)^2` and `b^2` all refused); a cube or higher power (S6); under a root; in an exponent; inside a function; in a denominator; times itself (`x·x`, `(x−2)(x−3)`, `x(x+1)`); not linear (the last net);
- **choose**, when there are several letters and none is picked for the student;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- **ready**, with the equation the board will open on (single letters, a product written before a bracket) and the workspace the router picks.

No sentence ever says right, wrong or correct (a test reads every sentence). A side the hardened parser reads but the step solver could not hold (`3!`) is unreadable, never refused. An entry past 4,000 characters is unreadable, and is not slow.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Known limit, on purpose:** `f(x) = 2x + 3` reads as f times x. Function notation is not on any solving item, and the student sees the equation drawn as the board holds it before they start.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Next:** I wait for your audit of slices 1 and 2. Then slice 4 (the Pre-Flight setting) on `main`, kept small in the files #852 is changing, as you ruled. Slices 0 and 3 wait for the integrator's go-ahead.

## SLICE 1 READY FOR AUDIT: SOLVER-SUPPORT-1-RESOLVER (2026-12-20 17:09 UTC)
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

| | |
| --- | --- |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Patch | `slice-patches/SOLVER-SUPPORT-1-RESOLVER.patch` on this branch, 5 commits, sha256 `be61998cad9788dfdd20af488d82cf7588f7f8a92bf21e33258dab238b0a448c` |
| Base | `main` `e281c2f33` |
| Head | `46fbe2d7593349fb25c738456c87df147a9e851b` (local `build/solver-support-resolver`, not pushed as a branch) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Tree | `99742986b5796388dc4a1bb7f27ed5b13b9e441b` (reproduced by `git am` of the patch on a fresh `e281c2f33`) |
| Files | `src/platform/policies/solverSupportPolicy.js` (new, 171 lines), `tests/platform/solverSupportPolicy.test.mjs` (new, 16 tests), `docs/plans/switch-ledger/src/platform/policies/solverSupportPolicy.js.json` (one entry, box b), `docs/plans/switch-ledger/notes/solver-support.md` |
| Imported by | nothing (a test fails the day a file under `src/` or `functions/` imports it) |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| lint | `npm run lint` exit 0; no finding in either new file |
| ledger | `npm run ledger:switches` exit 0: 1 hunk, (b) loaded by nothing, none unexplained |
| test:platform | on `1bf045e7` (this head minus the re-boxed ledger record, which is documents only): exit 0, **21,579 tests, 21,576 pass, 0 fail, 3 skipped**. On this head: `switchLedger`, `solverSupportPolicy` and `courseCalculatorRule` re-run, 46 of 46 |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| build | `vite build` (that is `npm run build`) with the fixed stamp, exit 0, inside the comparison below |
| First load, byte-exact | the housekeeping lane's `slice-patches/tools/first-load-exact-compare.mjs` (from `claude/lane-integrator-housekeeping`), run against a clean `e281c2f33`. signIn 19 → 19 files, raw 431525 → 431525, gzip 136889 → 136889; studentHome 193 → 193, raw 2172516 → 2172516, gzip 707116 → 707116; teacherHome 232 → 232, raw 2519070 → 2519070, gzip 820793 → 820793. **0 files differ (names normalised)** |
| Mutations | each of the resolver's 12 refusal lines removed in turn: every one turns a test red. Dropping `course` turns the grade 6/7 case red |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| Server functions | none, new or changed |
| Integrator territory | none (reads `functions/shared/questionRuntimePolicy.mjs` and `src/platform/policies/calculatorPolicy.js`, changes neither) |

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**What it does.** `solverSupportOffer(context)` answers "may Solve it step by step be offered here?" by an allow-list. Anything missing, unknown or unreadable means no, each with a named reason. Every condition must hold:

- the district switch is on: `districtFeatureOn`, passed in, default `false` (slice 0 will supply it);
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- the assignment's `toolPolicy.solverSupport` is exactly `true`;
- the host is `assignment`;
- the role is `classwork` or `practice`;
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- the runtime mode resolves to `practice` (a missing mode resolves to secure, so it is refused);
- verdicts are not withheld (`false`, exactly);
- the standard is on `SOLVING_SUPPORT_STANDARDS` (by `assessedConstruct` or a `texas:` key);
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- the item is not one of the six T5 exclusions;
- the item is not on `SOLVER_SUPPORT_NOT_CARRIED_YET` (8 families the solver cannot reach yet, each named);
- it is a plain typed-response question (no tool type, not multiple choice, and no inequality answer until T6);
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- `resolveCalculatorPolicy` says `available` for this student and question. This is called, not copied, with the course passed by name.

**Reach on the banks with every switch on** (pinned by a test): Algebra I 16, grade 8 2, grade 7 4, grade 6 4. These are exactly the design's counts.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**Found by the full suite, fixed here:** `courseCalculatorRule.test.mjs` ("no screen that asks a calculator resolver leaves out the course") caught my first cut. It spread the inputs, so the course was not visible to the contract. The resolver now passes `course` by name.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
**Next:** slice 2 (the set-up check) is built and its gates are running; its row follows. I wait for your audit before you take either.

## BUILD PLAN for the solver as a support (sent to the lanes lead 2026-12-20 16:14 UTC; waiting for the go; nothing built)
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

The owner said YES on Q65 (T1 to T7, T9); Q66 (T8) is unanswered, so nothing is built for it. Base for the first slice: `main` `e281c2f33`. Each slice is cut alone, gated, and given its own audit. Two switches: a **district feature `solverSupport`**, off for every district, and the assignment's `toolPolicy.solverSupport` (default `false`). With the district switch off, every screen and every answer is byte-identical to `main`.

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| # | Slice | Files | Existing server function changed? | First load | Tests |
| --- | --- | --- | --- | --- | --- |
| 0 **(I: district* files)** | The district switch | `functions/shared/districtFeatures.mjs` (`solverSupport`, `requires: null`), `districtProfileData.mjs` (off for every district), `districtFeatureGate.mjs` (no callable), `src/platform/district/districtProfile.js` / `districtLaterScreens.js` (if a screen key is needed) | No | **Open point:** one feature entry is a few dozen bytes in whichever chunk already holds `DISTRICT_FEATURES`. If `npm run budget:exact` shows it on a first-load chunk, I ask for a ruling. The alternative is a build constant, which is not per district | A stored record without the feature reads it as off and stays valid (`districtRecord`, `districtRecords`, readiness: AGENTS "District records"). Every profile is off. An unknown key still throws |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 1 | The resolver (pure) | `src/platform/policies/solverSupportPolicy.js`; `SOLVING_SUPPORT_STANDARDS` and the excluded-family list (T5) | No | 0: imported only from the lazy QuestionEngine chunk | One row per condition, each red when removed: district off; assignment off; role is only `classwork` or `practice` (`warmup`, `review`, `corrections`, `dol`, `quiz`, `test` no); secure mode; `verdictsWithheld`; Live Challenge; simulation; Recovery; Path; an item that is already a solver question; grade 6/7 without and with the calculator accommodation (calls `resolveCalculatorPolicy`); grade 8 without a calculator; the 6 pinned excluded items; 6.10B and 7.11B |
| 2 | The set-up check (pure) | `src/platform/algebra/solverSupport/setupCheck.js` (reads the engine, changes none of it) | No | 0 (lazy) | Every family of the first page's 4(c). The section 5 carried/refused cells on generated items. Squared set-ups are refused (S11) until LATEX-EXPONENT; cubes are refused; no letter is refused and never evaluated; unreadable goes through `typedSideReadable` (#841) |
| 3 **(attempt records: to the owner before it is opened; asks the integrator's go-ahead, because `attemptPolicy.mjs` is imported by `serverGrading/stepAlgebraStepVerification.mjs`)** | The record `solverSupportUsed` | `functions/shared/attemptPolicy.mjs` (three normalisers; folded into `isMathematicallyIndependent`), `functions/shared/attemptEvidenceEvent.mjs` (usedFlags row, `true`), `functions/shared/practiceMastery.mjs` (`MATH_SUPPORT_KEYS`), `src/platform/mastery/evidenceClassification.js`, `src/platform/supports/supportUseMemory.js` | **Yes, what they store (never what they grade), only when a device sends the flag:** `ingestStudentSubmissions`, `finalizeStudentResponseCheckpoints`, `sweepStudentResponseCheckpoints`, `expediteCheckpointsOnSectionClose` (checkpoint finalizer), and `advanceSectionRecovery` (the Recovery gate reads practice evidence). Proven with `node scripts/functions-manifest.mjs --compare main`, and today's fixtures byte for byte the same without the flag | 0 | With the flag absent: fixtures identical. With it present: not independent; score and status unchanged; `SUPPORTED_CREDIT` 0.75; not an independent success (`masteryRule`); `attemptWasIndependent` false. A mutation test for the independence formula and for `MATH_SUPPORT_KEYS` |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 4 | The teacher's setting | `src/platform/contract/assignmentSchemaV5.js` (`toolPolicy.solverSupport: false`), `preflightV5Review.js`, `LessonPreflightModal.jsx` (lazy screen) | No | 0 (Pre-Flight is lazy; checked) | Default false; old assignments read false; round-trip; locked off with no Classwork or Practice section, or with the district off; the teacher's Recovery warning words (mock-up 14) |
| 5 | The panel and "Solve it step by step" | `src/platform/algebra/solverSupport/SolverSupportPanel.jsx` (`lazy()`), `QuestionEngine.jsx` (the button by the answer box, the result strip, the sentences) | No | **0**: `lazy()` from a button inside the already-lazy QuestionEngine; `check-first-load-budget.mjs` shows no change | Off: today's screen. Hints off; level 5; no worked example; `onStepGrade` null; no tries spent. The flag is set at the first submitted move, once per attempt, never on open, set-up, Start or close. The sentences appear before the first move. The panel imports no answer or grading module. **T7 gate:** a test fails if the button can render while `attemptPolicy` does not fold the flag into independence. Browser drivers at 1366 and 390. A 100 ms budget at 4x CPU on 390 px, for Start to the board and for a move to its verdict. **After 0 to 4 are on `main`, and #850** |
| 6 | The teacher's view | `src/platform/caseReview/attemptAnalysis.js`, `studentCaseReview.js`, `src/platform/history/evidenceTimelineService.js`, the gradebook response cell's supported mark | No | 0 (lazy teacher screens) | "Solved with the solver" shows only when the flag is set, where a hint's mark shows |
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
| 7 (later) | Lift S11 once LATEX-EXPONENT is on `main` | `setupCheck.js` (one rule) | No | 0 | Squared set-ups carried; A.8A square-root-property reached |

**Not in any slice:** `firestore.rules` and indexes (no new collection: the flag is a field of an existing attempt record); `functions/shared/serverGrading/`; `functions/gradingFunctions.js`; `src/platform/grading/`; the grader components; `districtTenancy.mjs`. No new server function.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

**The solver design lane** (`claude/lane-solver-substitution-design`):
- **Reused:**
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
  - #850 (no shake): the panel's refusals follow its rule (shake only on a mistake), so slice 5 comes after #850.
  - Its accepted rules, which the resolver calls rather than copies: grades 6 and 7 follow the calculator rule; never where verdicts are withheld; never in a secure mode, Live Challenge or a simulation.
- **Not reused:** the typed-substitution engine. Support mode has no givens: the student writes the whole equation, so no substitution step is needed. It stays its own pull request.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- **Replaced:** its slice 9 ("solver on any question": `SOLVER_ON_ANY_QUESTION`, `toolPolicy.solver`, `scratchSolverPolicy.js`) is not built. The owner's Q44 and Q65 chose this design.

## Status
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

- 2026-12-22 04:58 UTC: the plan work after the recut is done (all four items; section above). Slice 5 is parked; nothing is opened. HOLDING for the lead's and the integrator's rulings.
- 2026-12-22 04:46 UTC: the FINAL recut on main `d65260fb` has every gate green on all seven cuts (section above). Slice 5 is parked. Next: the plan work, per the lead's 17:02 rulings.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 2026-12-21 22:46 UTC: the FINAL recut on main `d65260fb` is built (section above); its gates are running, reported per cut. Slice 5 is parked.
- 2026-12-21 22:31 UTC: the chain on `9899965b` has every gate green (section above). Main is now `d65260fb`, where slice 0 meets one ledger add/add. Not rebuilt; holding.
- 2026-12-21 17:02 UTC: the chain on #868's head `9899965b` is built (section above); its gates are running, one cut at a time. Slice 5 is parked.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 2026-12-21 16:13 UTC: the audited stack is recut on main `f3156b0b` (section above; every gate green). Slice 5 is parked. HOLDING.
- 2026-12-21 10:38 UTC: the 1b third delta is ready for audit (row above). Slice 5 is parked. HOLDING.
- 2026-12-21 09:49 UTC: slice 5 PARKED as work in progress (section above; not a ready patch); the 1b second delta is with the audit. HOLDING: no slice 6.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 2026-12-21 09:48 UTC: the 1b second delta is ready for audit (row above). Slice 5 is rebased on it (local `e914d7e6`) and held for the ruling on option (e).
- 2026-12-21 08:29 UTC: slice 5 held for a ruling on the first load (section above); the gates are re-running on `037d8ca1`.
- 2026-12-21 07:44 UTC: the 1b delta is ready for audit (row above). Slice 5 is rebased on it (`c51bc89e`); its gates are starting.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 2026-12-21 06:48 UTC: 1b audit TAKE WITH ONE CHANGE recorded; the delta is built and its gates are running. The Q91 and Q92 design documents are written (paths above). Slice 5 will be rebased on the new 1b head, then its row sent.
- 2026-12-21 06:16 UTC: slice 1b ready for audit (row above), with the lead's 05:04 rulings applied. Slice 5 is rebuilt on 1b: functionally green in the browser at 1366 and 390. Its timing budget is being measured on a production build of the harness.
- 2026-12-21 04:59 UTC: slice 5 commit 1 (way D) done: raw −22, calculator unchanged, strictness table. The wiring is written but HELD: the resolver's question gate (slice 1) reads the bank's shape, and on all 57 built-in lessons 0 questions pass it, so the button would never appear. Ruling needed.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 2026-12-21 04:48 UTC: (D) measured: raw −22 on both homes, no extra re-render. It needs two existing calculator source-pin tests re-pinned (63 of 65 green). Held for the lead's ruling.
- 2026-12-21 04:46 UTC: slice 5 stopped on ruling A. Nothing lazy holds the setting. Smallest first-load change measured: one prop, +58 raw / +18 gzip in the App chunk; the cache read is +868 / +153. To the owner through the integrator; nothing built.
- 2026-12-21 04:44 UTC: slice 4 TAKE recorded, with the audit's six facts (row corrected: 9 tests; merge order; key-order join). Slice 5 design notes written (files, territory, two open points on bytes and the gate); no code. Waiting for the lead's read.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 2026-12-21 04:10 UTC: 3b TAKE recorded; slice 5 held until slice 4's verdict. The third skip is named (above): a shallow-clone skip, not the slice.
- 2026-12-21 04:03 UTC: slice 4 ready for audit (row above). Waiting: 3b's audit and slice 4's.
- 2026-12-21 02:50 UTC: 3a TAKE recorded, with the flake's cause (#853). Slice 4 go recorded; building.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 2026-12-21 02:43 UTC: slice 3b ready for audit (row above), all gates green on the final head. Next: slice 4 (the Pre-Flight setting), after the audits of 3a and 3b.
- 2026-12-21 00:52 UTC: the lead's flake runs done (in the 3a row). 3b's emulator suite green (6/6; 3 emulator mutations red); 3b full gates running on its final head.
- 2026-12-21 00:27 UTC: slice 3a ready for audit (row above), all gates green on the final head, first load byte-identical. The flake runs (base without 3a) and 3b's emulator run are under way.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 2026-12-20 23:40 UTC: slice 2 audit TAKE recorded, with two open points for slice 5 (above). Asked for the studentAnswerHistoryCapture failure: exact case and three runs each on the base without 3a; queued after the 3a gates.
- 2026-12-20 23:29 UTC: slice 2 re-cut for the second audit delta (row above, final head, all gates green). 3b go-ahead recorded and 3b built on the new 3a head. Slice 3a: its full gates on `15dfaf47` were green apart from two things. The byte-exact first load showed +287 raw in the App chunk, from `attemptEvidenceEvent.mjs`, which the device loads; that file is `main`'s again and the builders stamp the evidence event (`withSolverSupportEvidence`; 639 scenarios identical to the previous cut, switch on and off). And one answer-history emulator test failed in the full run but passed alone (a shared-emulator flake, to be confirmed). Gates re-running on `062475a9`; the 3a row follows, then 3b's.
- 2026-12-20 20:17 UTC: rulings recorded (slice 0 TAKE; slice 1 TAKE; the 3a/3b split agreed). The 3b plan and the slice 5 note are above. Slice 2 re-cut for the `cost` notes line. Slice 3a's full gates are running.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 2026-12-20 20:15 UTC: slice 2 re-cut for the audit delta (row above). Slice 3a built: builder golden and emulator suite green, full gates running (the row follows). Waiting for the ruling on 3b (the caller in gradingFunctions.js).
- 2026-12-20 19:33 UTC: slice 1 re-cut for the audit delta (row above), suite green. Slice 2 re-cut with the warning in its notes only. Waiting: the audit of 1 (delta), 2 and 0, and your go on the slice 3 plan.
- 2026-12-20 18:53 UTC: slice 0 (SOLVER-SUPPORT-0-DISTRICT-SWITCH) ready for audit, and the slice 3 plan (fields and proof) sent before code; rows above. Slice 1's audit delta is built, and its full suite is re-running alone (the first re-run ran beside slice 0's suite and hit my 50-minute limit with 0 failures).
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 2026-12-20 17:46 UTC: slice 2 (SOLVER-SUPPORT-2-SETUP-CHECK) ready for audit, row above. Waiting for the audit of 1 and 2.
- 2026-12-20 17:09 UTC: slice 1 (SOLVER-SUPPORT-1-RESOLVER) ready for audit, row above. Slice 2 built, gates running.
- 2026-12-20 16:14 UTC: build plan sent to the lanes lead (above); waiting for the go. Nothing built.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 2026-12-20: **support page revised for the audit (CHANGES)**, section 9 of that page: the real cost said to student and teacher (0.75 mastery credit, no independent success, Practice answers do not count toward the Recovery gate; practiceMastery MATH_SUPPORT_KEYS in slice 5); flag set at the first submitted move, not at Start (T9); exclusion rule for named-error and property-revealing items (A.8A error-pm, A.5B error-negative-division, A.7B check-factor, A.3F classify-parallel, plus 8.8C special-case and flawed-step); counts 16 / 1 / 4 / 14; set-up warning lines; slice 3 no longer waits for SOLVER-PARSE-MEMO, has a 100 ms interaction budget at 4x CPU on 390 px; T7 a test gate. Mock-ups 12-14 updated. Next: the integrator takes it to the owner.
- 2026-12-20: **owner answered** (S1, S2, S4-S7, S11 accepted; A to D not built yet; Q44/S8 YES: the solver as a support on solving questions). **Second page written:** `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions.md` with mock-ups 11-14 in `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions/` (390 px: no sideways scroll). Roles from `activityPolicies.mjs`: classwork and practice only; the student sets up; hints off, level 5 Open, no worked example; an attempt with the solver is a supported attempt (score unchanged, not independent: consistent with the worked example; S4 stays for the narrow tool only); Algebra I solving items: 35 = 18 carried, 2 after LATEX-EXPONENT, 11 refused (5 inequalities via T6), 4 already solver questions. Slices 1-7; slice 5 (the record, integrator's) must be live before the button. T1-T7 recommended, T8 (per-student accommodation) put apart. Next: the audit.
- 2026-12-20: **second audit round answered**: W offered only when the field is final (15 form-demanding items pinned as a fixture in slice G); the Algebra I sentence narrowed to single-number items, A.6A projectile item named as first S8 candidate; W's value said plainly; S9 = G only with S10's first parts or not at all; an honest view on A to D alone. Mock-ups 08 and 10 updated. Next: the integrator takes it to the owner.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
- 2026-12-20: **revised for the integrator's audit (TAKE AS A DESIGN WITH CHANGES)**, all six points answered (page section 9). Reproduced the square-root fault (LaTeX `b^{2}=64` refused, `b^2=64` taken) and the cube routing in node; grade 6 recounted to 14; Algebra I bank read (245 items): no item where solving is only a means; the wider option W (solver after the student's own equation is checked) reaches 34 items, 22 carried, 1 scored part; recommendation: slices A to D first (switch off), then G (W). E/F and S3 deferred with S8. New S9 to S11. Mock-ups 09 (Pythagorean with Simplify) and 10 (option W) added, 08 updated; all 11 pages at 390 px have no sideways scroll. Next: the integrator's answer.
- 2026-12-20: **design page and mock-ups pushed** (head: see the commit that carries this line; the integrator is told the sha). Page `docs/plans/2026-12-20-solver-on-any-question-design.md`; 8 static HTML mock-ups plus `index.html` and `mock.css` in `docs/plans/2026-12-20-solver-on-any-question-design/`, checked in a browser at 1600 and 390 wide (no sideways scroll on the phone). Findings: no free solver exists today; squared set-ups (the accepted mock-up's own `150π = π(5)²h`) route to the relation workspace, so the panel must open what the router picks; `V = πr²h` for r is refused by the engine's square root; level 1 auto-simplifies and the strategic hint names the next move, so both are off in scratch. Questions S1 to S7 with recommendations, S8 put apart. Engine claims checked in node against main with the engine's own functions; nothing run in a browser against the real solver. Checks: `ciPlan` + `switchLedger` tests give the same 30 pass / 7 fail with and without this lane's files (the 7 are this container's shallow history and build flags, not the lane). Next: wait for the audit session's read; answer its findings on the page.
- 2026-12-20: started. Read AGENTS.md, two-leads.md, the lead page's latest State sections, the substitution design. Next: read the code (solver, mounts, tool policy, engine families), write the page and mock-ups.
- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.

## How to resume

- 2026-12-22 05:06 UTC: the audit's 3B-DELTA built and 1b's one change made, with 4 and 1b re-stacked (section above); their gates are running from 05:05. Slice 5 is parked.
Fetch this branch; read this file and the page; continue from "Next".
