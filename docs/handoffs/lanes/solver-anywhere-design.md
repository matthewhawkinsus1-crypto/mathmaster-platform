# Lane: the solver on any question (DESIGN ONLY)

Branch: `claude/lane-solver-anywhere-design`, cut from `main` `0d98233056b03db7fdeea55a601d1b518bde6fb8`.
Reports to the integrator lead (`session_01L3q7PSFDwqr47go616HEWT`). Changes nothing under `src/`, `functions/`, `tests/`, `scripts/`, rules.

Deliverable: `docs/plans/2026-12-20-solver-on-any-question-design.md` and static HTML mock-ups in
`docs/plans/2026-12-20-solver-on-any-question-design/`. Must fit the accepted substitution design
(`docs/plans/2026-12-20-solver-typed-substitution-design.md` on `claude/lane-solver-substitution-design`, section 6).

## SLICE 2 READY FOR AUDIT: SOLVER-SUPPORT-2-SETUP-CHECK (2026-12-20 17:46 UTC)

| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-2-SETUP-CHECK.patch` on this branch, 4 commits, sha256 `de05d99ef3984a1755de0c881c9af27d8d7edeb36b72e01ac4288bd25cf7ea77` |
| Base | `main` `e281c2f33` (cut alone; slice 1's patch applies cleanly on top of it, tree `4db9881ede5d`) |
| Head | `a6cc098d7336ed91f731c708b3af96ebb8c36aaf` (local `build/solver-support-setup`) |
| Tree | `2831b017c1cda592556515c21188220f89355f90` (reproduced by `git am` on a fresh `e281c2f33`) |
| Files | `src/platform/algebra/solverSupport/setupCheck.js` (new, 267 lines), `tests/platform/solverSupportSetupCheck.test.mjs` (new, 17 tests), `docs/plans/switch-ledger/src/platform/algebra/solverSupport/setupCheck.js.json` (one entry, box b), `docs/plans/switch-ledger/notes/solver-support-slice2.md` (its own file, so it never collides with slice 1's notes) |
| Imported by | nothing (a test pins it) |
| lint | exit 0; no finding in either new file |
| ledger | exit 0: 1 hunk, (b), none unexplained |
| test:platform | on this head: exit 0, **21,580 tests, 21,577 pass, 0 fail, 3 skipped** |
| build | `vite build` (that is `npm run build`) with the fixed stamp, exit 0, inside the comparison |
| First load, byte-exact | same tool and method as slice 1, against a clean `e281c2f33`: signIn, studentHome and teacherHome identical in raw and gzip (431525 / 2172516 / 2519070 raw), **0 files differ** |
| Mutations | each of the 15 refusal and readability lines removed in turn turns a test red (this includes the step-solver reader line and the linear net, each with its own case) |
| Server functions | none |
| Integrator territory | none changed. It **reads** `functions/shared/algebra/latexToExpression.mjs`, `safeMath.mjs`, `serverGrading/stepAlgebraRouting.mjs` and `src/platform/algebra/typedSide.js` (which reads `serverGrading/stepAlgebraEquivalence.mjs`); nothing under `serverGrading` changes |

**What it does.** `checkSolverSetup(typed, letter)` gives exactly one of four outcomes for what the student typed (MathInput's LaTeX or plain text):

- **unreadable**, in the step solver's own words (`unreadableSidesMessage`, naming the side);
- **refused**, with a named reason: no or several `=`; an inequality or an absolute value (S5); no letter (never evaluated); the letter not in the equation; squared (S11, until LATEX-EXPONENT; `b^2`, `(b)^2` and `b^2` all refused); a cube or higher power (S6); under a root; in an exponent; inside a function; in a denominator; times itself (`x·x`, `(x−2)(x−3)`, `x(x+1)`); not linear (the last net);
- **choose**, when there are several letters and none is picked for the student;
- **ready**, with the equation the board will open on (single letters, a product written before a bracket) and the workspace the router picks.

No sentence ever says right, wrong or correct (a test reads every sentence). A side the hardened parser reads but the step solver could not hold (`3!`) is unreadable, never refused. An entry past 4,000 characters is unreadable, and is not slow.

**Known limit, on purpose:** `f(x) = 2x + 3` reads as f times x. Function notation is not on any solving item, and the student sees the equation drawn as the board holds it before they start.

**Next:** I wait for your audit of slices 1 and 2. Then slice 4 (the Pre-Flight setting) on `main`, kept small in the files #852 is changing, as you ruled. Slices 0 and 3 wait for the integrator's go-ahead.

## SLICE 1 READY FOR AUDIT: SOLVER-SUPPORT-1-RESOLVER (2026-12-20 17:09 UTC)

| | |
| --- | --- |
| Patch | `slice-patches/SOLVER-SUPPORT-1-RESOLVER.patch` on this branch, 5 commits, sha256 `be61998cad9788dfdd20af488d82cf7588f7f8a92bf21e33258dab238b0a448c` |
| Base | `main` `e281c2f33` |
| Head | `46fbe2d7593349fb25c738456c87df147a9e851b` (local `build/solver-support-resolver`, not pushed as a branch) |
| Tree | `99742986b5796388dc4a1bb7f27ed5b13b9e441b` (reproduced by `git am` of the patch on a fresh `e281c2f33`) |
| Files | `src/platform/policies/solverSupportPolicy.js` (new, 171 lines), `tests/platform/solverSupportPolicy.test.mjs` (new, 16 tests), `docs/plans/switch-ledger/src/platform/policies/solverSupportPolicy.js.json` (one entry, box b), `docs/plans/switch-ledger/notes/solver-support.md` |
| Imported by | nothing (a test fails the day a file under `src/` or `functions/` imports it) |
| lint | `npm run lint` exit 0; no finding in either new file |
| ledger | `npm run ledger:switches` exit 0: 1 hunk, (b) loaded by nothing, none unexplained |
| test:platform | on `1bf045e7` (this head minus the re-boxed ledger record, which is documents only): exit 0, **21,579 tests, 21,576 pass, 0 fail, 3 skipped**. On this head: `switchLedger`, `solverSupportPolicy` and `courseCalculatorRule` re-run, 46 of 46 |
| build | `vite build` (that is `npm run build`) with the fixed stamp, exit 0, inside the comparison below |
| First load, byte-exact | the housekeeping lane's `slice-patches/tools/first-load-exact-compare.mjs` (from `claude/lane-integrator-housekeeping`), run against a clean `e281c2f33`. signIn 19 → 19 files, raw 431525 → 431525, gzip 136889 → 136889; studentHome 193 → 193, raw 2172516 → 2172516, gzip 707116 → 707116; teacherHome 232 → 232, raw 2519070 → 2519070, gzip 820793 → 820793. **0 files differ (names normalised)** |
| Mutations | each of the resolver's 12 refusal lines removed in turn: every one turns a test red. Dropping `course` turns the grade 6/7 case red |
| Server functions | none, new or changed |
| Integrator territory | none (reads `functions/shared/questionRuntimePolicy.mjs` and `src/platform/policies/calculatorPolicy.js`, changes neither) |

**What it does.** `solverSupportOffer(context)` answers "may Solve it step by step be offered here?" by an allow-list. Anything missing, unknown or unreadable means no, each with a named reason. Every condition must hold:

- the district switch is on: `districtFeatureOn`, passed in, default `false` (slice 0 will supply it);
- the assignment's `toolPolicy.solverSupport` is exactly `true`;
- the host is `assignment`;
- the role is `classwork` or `practice`;
- the runtime mode resolves to `practice` (a missing mode resolves to secure, so it is refused);
- verdicts are not withheld (`false`, exactly);
- the standard is on `SOLVING_SUPPORT_STANDARDS` (by `assessedConstruct` or a `texas:` key);
- the item is not one of the six T5 exclusions;
- the item is not on `SOLVER_SUPPORT_NOT_CARRIED_YET` (8 families the solver cannot reach yet, each named);
- it is a plain typed-response question (no tool type, not multiple choice, and no inequality answer until T6);
- `resolveCalculatorPolicy` says `available` for this student and question. This is called, not copied, with the course passed by name.

**Reach on the banks with every switch on** (pinned by a test): Algebra I 16, grade 8 2, grade 7 4, grade 6 4. These are exactly the design's counts.

**Found by the full suite, fixed here:** `courseCalculatorRule.test.mjs` ("no screen that asks a calculator resolver leaves out the course") caught my first cut. It spread the inputs, so the course was not visible to the contract. The resolver now passes `course` by name.

**Next:** slice 2 (the set-up check) is built and its gates are running; its row follows. I wait for your audit before you take either.

## BUILD PLAN for the solver as a support (sent to the lanes lead 2026-12-20 16:14 UTC; waiting for the go; nothing built)

The owner said YES on Q65 (T1 to T7, T9); Q66 (T8) is unanswered, so nothing is built for it. Base for the first slice: `main` `e281c2f33`. Each slice is cut alone, gated, and given its own audit. Two switches: a **district feature `solverSupport`**, off for every district, and the assignment's `toolPolicy.solverSupport` (default `false`). With the district switch off, every screen and every answer is byte-identical to `main`.

| # | Slice | Files | Existing server function changed? | First load | Tests |
| --- | --- | --- | --- | --- | --- |
| 0 **(I: district* files)** | The district switch | `functions/shared/districtFeatures.mjs` (`solverSupport`, `requires: null`), `districtProfileData.mjs` (off for every district), `districtFeatureGate.mjs` (no callable), `src/platform/district/districtProfile.js` / `districtLaterScreens.js` (if a screen key is needed) | No | **Open point:** one feature entry is a few dozen bytes in whichever chunk already holds `DISTRICT_FEATURES`. If `npm run budget:exact` shows it on a first-load chunk, I ask for a ruling. The alternative is a build constant, which is not per district | A stored record without the feature reads it as off and stays valid (`districtRecord`, `districtRecords`, readiness: AGENTS "District records"). Every profile is off. An unknown key still throws |
| 1 | The resolver (pure) | `src/platform/policies/solverSupportPolicy.js`; `SOLVING_SUPPORT_STANDARDS` and the excluded-family list (T5) | No | 0: imported only from the lazy QuestionEngine chunk | One row per condition, each red when removed: district off; assignment off; role is only `classwork` or `practice` (`warmup`, `review`, `corrections`, `dol`, `quiz`, `test` no); secure mode; `verdictsWithheld`; Live Challenge; simulation; Recovery; Path; an item that is already a solver question; grade 6/7 without and with the calculator accommodation (calls `resolveCalculatorPolicy`); grade 8 without a calculator; the 6 pinned excluded items; 6.10B and 7.11B |
| 2 | The set-up check (pure) | `src/platform/algebra/solverSupport/setupCheck.js` (reads the engine, changes none of it) | No | 0 (lazy) | Every family of the first page's 4(c). The section 5 carried/refused cells on generated items. Squared set-ups are refused (S11) until LATEX-EXPONENT; cubes are refused; no letter is refused and never evaluated; unreadable goes through `typedSideReadable` (#841) |
| 3 **(attempt records: to the owner before it is opened; asks the integrator's go-ahead, because `attemptPolicy.mjs` is imported by `serverGrading/stepAlgebraStepVerification.mjs`)** | The record `solverSupportUsed` | `functions/shared/attemptPolicy.mjs` (three normalisers; folded into `isMathematicallyIndependent`), `functions/shared/attemptEvidenceEvent.mjs` (usedFlags row, `true`), `functions/shared/practiceMastery.mjs` (`MATH_SUPPORT_KEYS`), `src/platform/mastery/evidenceClassification.js`, `src/platform/supports/supportUseMemory.js` | **Yes, what they store (never what they grade), only when a device sends the flag:** `ingestStudentSubmissions`, `finalizeStudentResponseCheckpoints`, `sweepStudentResponseCheckpoints`, `expediteCheckpointsOnSectionClose` (checkpoint finalizer), and `advanceSectionRecovery` (the Recovery gate reads practice evidence). Proven with `node scripts/functions-manifest.mjs --compare main`, and today's fixtures byte for byte the same without the flag | 0 | With the flag absent: fixtures identical. With it present: not independent; score and status unchanged; `SUPPORTED_CREDIT` 0.75; not an independent success (`masteryRule`); `attemptWasIndependent` false. A mutation test for the independence formula and for `MATH_SUPPORT_KEYS` |
| 4 | The teacher's setting | `src/platform/contract/assignmentSchemaV5.js` (`toolPolicy.solverSupport: false`), `preflightV5Review.js`, `LessonPreflightModal.jsx` (lazy screen) | No | 0 (Pre-Flight is lazy; checked) | Default false; old assignments read false; round-trip; locked off with no Classwork or Practice section, or with the district off; the teacher's Recovery warning words (mock-up 14) |
| 5 | The panel and "Solve it step by step" | `src/platform/algebra/solverSupport/SolverSupportPanel.jsx` (`lazy()`), `QuestionEngine.jsx` (the button by the answer box, the result strip, the sentences) | No | **0**: `lazy()` from a button inside the already-lazy QuestionEngine; `check-first-load-budget.mjs` shows no change | Off: today's screen. Hints off; level 5; no worked example; `onStepGrade` null; no tries spent. The flag is set at the first submitted move, once per attempt, never on open, set-up, Start or close. The sentences appear before the first move. The panel imports no answer or grading module. **T7 gate:** a test fails if the button can render while `attemptPolicy` does not fold the flag into independence. Browser drivers at 1366 and 390. A 100 ms budget at 4x CPU on 390 px, for Start to the board and for a move to its verdict. **After 0 to 4 are on `main`, and #850** |
| 6 | The teacher's view | `src/platform/caseReview/attemptAnalysis.js`, `studentCaseReview.js`, `src/platform/history/evidenceTimelineService.js`, the gradebook response cell's supported mark | No | 0 (lazy teacher screens) | "Solved with the solver" shows only when the flag is set, where a hint's mark shows |
| 7 (later) | Lift S11 once LATEX-EXPONENT is on `main` | `setupCheck.js` (one rule) | No | 0 | Squared set-ups carried; A.8A square-root-property reached |

**Not in any slice:** `firestore.rules` and indexes (no new collection: the flag is a field of an existing attempt record); `functions/shared/serverGrading/`; `functions/gradingFunctions.js`; `src/platform/grading/`; the grader components; `districtTenancy.mjs`. No new server function.

**The solver design lane** (`claude/lane-solver-substitution-design`):
- **Reused:**
  - #850 (no shake): the panel's refusals follow its rule (shake only on a mistake), so slice 5 comes after #850.
  - Its accepted rules, which the resolver calls rather than copies: grades 6 and 7 follow the calculator rule; never where verdicts are withheld; never in a secure mode, Live Challenge or a simulation.
- **Not reused:** the typed-substitution engine. Support mode has no givens: the student writes the whole equation, so no substitution step is needed. It stays its own pull request.
- **Replaced:** its slice 9 ("solver on any question": `SOLVER_ON_ANY_QUESTION`, `toolPolicy.solver`, `scratchSolverPolicy.js`) is not built. The owner's Q44 and Q65 chose this design.

## Status

- 2026-12-20 17:46 UTC: slice 2 (SOLVER-SUPPORT-2-SETUP-CHECK) ready for audit, row above. Waiting for the audit of 1 and 2.
- 2026-12-20 17:09 UTC: slice 1 (SOLVER-SUPPORT-1-RESOLVER) ready for audit, row above. Slice 2 built, gates running.
- 2026-12-20 16:14 UTC: build plan sent to the lanes lead (above); waiting for the go. Nothing built.
- 2026-12-20: **support page revised for the audit (CHANGES)**, section 9 of that page: the real cost said to student and teacher (0.75 mastery credit, no independent success, Practice answers do not count toward the Recovery gate; practiceMastery MATH_SUPPORT_KEYS in slice 5); flag set at the first submitted move, not at Start (T9); exclusion rule for named-error and property-revealing items (A.8A error-pm, A.5B error-negative-division, A.7B check-factor, A.3F classify-parallel, plus 8.8C special-case and flawed-step); counts 16 / 1 / 4 / 14; set-up warning lines; slice 3 no longer waits for SOLVER-PARSE-MEMO, has a 100 ms interaction budget at 4x CPU on 390 px; T7 a test gate. Mock-ups 12-14 updated. Next: the integrator takes it to the owner.
- 2026-12-20: **owner answered** (S1, S2, S4-S7, S11 accepted; A to D not built yet; Q44/S8 YES: the solver as a support on solving questions). **Second page written:** `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions.md` with mock-ups 11-14 in `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions/` (390 px: no sideways scroll). Roles from `activityPolicies.mjs`: classwork and practice only; the student sets up; hints off, level 5 Open, no worked example; an attempt with the solver is a supported attempt (score unchanged, not independent: consistent with the worked example; S4 stays for the narrow tool only); Algebra I solving items: 35 = 18 carried, 2 after LATEX-EXPONENT, 11 refused (5 inequalities via T6), 4 already solver questions. Slices 1-7; slice 5 (the record, integrator's) must be live before the button. T1-T7 recommended, T8 (per-student accommodation) put apart. Next: the audit.
- 2026-12-20: **second audit round answered**: W offered only when the field is final (15 form-demanding items pinned as a fixture in slice G); the Algebra I sentence narrowed to single-number items, A.6A projectile item named as first S8 candidate; W's value said plainly; S9 = G only with S10's first parts or not at all; an honest view on A to D alone. Mock-ups 08 and 10 updated. Next: the integrator takes it to the owner.
- 2026-12-20: **revised for the integrator's audit (TAKE AS A DESIGN WITH CHANGES)**, all six points answered (page section 9). Reproduced the square-root fault (LaTeX `b^{2}=64` refused, `b^2=64` taken) and the cube routing in node; grade 6 recounted to 14; Algebra I bank read (245 items): no item where solving is only a means; the wider option W (solver after the student's own equation is checked) reaches 34 items, 22 carried, 1 scored part; recommendation: slices A to D first (switch off), then G (W). E/F and S3 deferred with S8. New S9 to S11. Mock-ups 09 (Pythagorean with Simplify) and 10 (option W) added, 08 updated; all 11 pages at 390 px have no sideways scroll. Next: the integrator's answer.
- 2026-12-20: **design page and mock-ups pushed** (head: see the commit that carries this line; the integrator is told the sha). Page `docs/plans/2026-12-20-solver-on-any-question-design.md`; 8 static HTML mock-ups plus `index.html` and `mock.css` in `docs/plans/2026-12-20-solver-on-any-question-design/`, checked in a browser at 1600 and 390 wide (no sideways scroll on the phone). Findings: no free solver exists today; squared set-ups (the accepted mock-up's own `150π = π(5)²h`) route to the relation workspace, so the panel must open what the router picks; `V = πr²h` for r is refused by the engine's square root; level 1 auto-simplifies and the strategic hint names the next move, so both are off in scratch. Questions S1 to S7 with recommendations, S8 put apart. Engine claims checked in node against main with the engine's own functions; nothing run in a browser against the real solver. Checks: `ciPlan` + `switchLedger` tests give the same 30 pass / 7 fail with and without this lane's files (the 7 are this container's shallow history and build flags, not the lane). Next: wait for the audit session's read; answer its findings on the page.
- 2026-12-20: started. Read AGENTS.md, two-leads.md, the lead page's latest State sections, the substitution design. Next: read the code (solver, mounts, tool policy, engine families), write the page and mock-ups.

## How to resume

Fetch this branch; read this file and the page; continue from "Next".
