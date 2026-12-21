# Calculator technique trainings: slice 1 (design section 10, items 1 to 6)

Design: `docs/plans/2026-12-17-staar-calculator-technique-trainings.md`, approved by the owner on 2026-12-19, with the design's own recommendations on decisions D1 to D9. These are five patches on `main` at `f3156b0b3927023562dc2a7988ade0728235befc`, to apply in this order: **T1, T2, T4, T5, T3**. Each one is a single commit made with `git format-patch`. Apply them with `git am`. Applied in order on `f3156b0b3`, each gives exactly the tree listed below.

> **State: re-cut on `main` `f3156b0b3` (2026-12-21), for the pull request the owner approved (Q86, Q87 and Q90), switched off. Every gate is green on all five heads.**
> - The re-cut is conflicts only; no behaviour changed. T1, T2, T4 and T5 add exactly the same lines as on `e281c2f33`.
> - T1, `vite.config.js`: `main` added the `NEW_STUDENT_VIEW` switch's import and define in the same two places. Both are kept, `main`'s first.
> - T3: `main` now has its own `docs/plans/switch-ledger/src/QuestionEngine.jsx.json`. T3's two entries join `main`'s, in key order, instead of opening a new file.
> - The gate table and byte numbers below are this cut's.
>
> Audit four's verdict: TAKE WITH CHANGES on the first cut; then, on this cut, **TAKE, nothing owed** (its row at `c92adcdac` on `claude/lane-audit-four`). Noted, not owed: a shadowed filter replacing the one listed clause inside `gradingFunctions.js` itself would still pass the index test.

Everything sits behind one switch, `CALCULATOR_TECHNIQUES` in `functions/shared/learningDesignSwitches.mjs`, and the switch is **off as shipped**. While it is off:

- no technique item can be assigned or graded;
- nothing changes for anyone;
- the browser build is byte for byte `main`'s;
- the server refuses the one new function before it reads anything.

TEKS codes in this work (A.5A for G1) are named from memory. They are **to be checked against TEA's text**.

## The patches

| Patch | What it does | sha256 of the patch | Commit (head) | Tree |
| --- | --- | --- | --- | --- |
| `T1.patch` | The switch, the technique record (the calculator's state and the named actions of section 2.1, never keystrokes), the calculator's side (the observer bus), the server's refusal while off | `f3d59aad39c3fc378d3556d5e4baf4fa2ecd3e84a0c9465dc0a5571f2400a13e` | `306ffc00bd02c35c0df298e89dd5796f96677493` | `eb3f7dd70371cc610bc22d3ebc52fc8cd14bc9be` |
| `T2.patch` | G1, solve by graphing each side: its stages, its server grader, the registrations, the item's screen (Learn and Show), its Pre-Flight check, its saved-draft restore, pictures | `5559fb2b88454fa9159cd4319c33a2564f49f5008541ebc26212c59a9b6adfd3` | `60d7bb67d748d5fd8a6bcc6b134d2347cb5664cf` | `07cedc46a001d897246794304bde20d8d9307120` |
| `T4.patch` | The G1 teacher-import set (ten items) and the compiler's route for it | `ddbc05ed9aa3eb436d183f2d24017af0d7ae041ef74fd52a3ad8f40992aed242` | `4ce1c2e873d9a249248c9efd40f700041aea641f` | `6778b0d4b817174b41e1adbf5de81981018092b5` |
| `T5.patch` | `listClassTechniqueStages` and the teacher's class view, pictures | `6f72736ae11ddd28235ded0791d7124e0c2b74b77f87e4a69a50be62f332632e` | `df141918f5621a8dfab412b7d09785b6d0f09a17` | `3d0456bdfb8941695cea1416e4b5eeee8b6bae2e` |
| `T3.patch` | G9, test the answer choices, kept as evidence only (never graded) | `9a05ec60859cb15e46a5909164d8ba622977e08e61ed3381cb0b6a1453f024a5` | `69e1c3d84dcd653250b64fedd304117f97c83bbe` | `ebe113abc3fa0526c95810605f0d7edc6ed49439` |

Each commit names no model and carries no co-author line and no session link.

The switch ledger has a record for every hunk, at `docs/plans/switch-ledger/`, with notes in `docs/plans/switch-ledger/notes/calculator-techniques.md`:

- T1 has 14 hunks; with T2 the total is 38, with T4 41, with T5 48, and with T3 55.
- Every hunk is box b except one, which is box c. That hunk is in T3, in `attemptPolicy.mjs`: `return {` became `const normalized = {`. It returns the same object, and the build's bytes are unchanged.

## Proof that "off" adds nothing to the browser

Each tree was built with a fixed build identity:

```
VITE_MATHMASTER_GIT_SHA=fixed VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z npx vite build
```

Then every file of `dist/` was hashed. That is 781 files: all of them except `.vite/manifest.json`, which records the local `node_modules` path.

- **For each of the five trees, every file has the same name and the same sha256 as in `main`'s build.** The list compared against is `main-build.sha256`, in this folder: `main` `f3156b0b3`'s build, 781 lines, sha256 of the list `bb6c9d731199d6bbc696c3a5789816b2b115733a79f458f2ac3ffc7529ba5f7a`. The gate step `build-fixed` below runs `diff` against it.
- That includes the graphing calculator panel's chunk. While off, the observer calls and their import are folded away.

**First load.** The exact bytes, measured with `scripts/lib/firstLoadBudget.mjs`, are the same on `main` and on the final tree (T3):

| Entry | Bytes, gzip | Files |
| --- | --- | --- |
| signIn | 136,888 | 19 |
| studentHome | 707,580 | 193 |
| teacherHome | 821,294 | 232 |

`check:first-load` passes on every head ("within baseline").

**How the switch reaches the build.** `vite.config.js` defines `globalThis.__CALCULATOR_TECHNIQUES__` from the constant itself, and `calculatorTechniqueSwitch.test.mjs` holds the two equal. Every browser-side line asks `globalThis.__CALCULATOR_TECHNIQUES__` (the both-sides pattern, accepted in the GO), so the build folds it away. The server and node read the constant.

## The one new server function: `listClassTechniqueStages`

It is the one function the owner approved for this design, and no other function was added. `node scripts/functions-manifest.mjs --compare origin/main` reports "269 at origin/main, 270 in this checkout; added listClassTechniqueStages", and nothing else differs. The step exits 1 because the lists differ; that one addition is the difference.

**While off** it is deployed but refuses everyone, in this order, before it reads anything:

1. A signed-out caller is told to sign in, before even its input is read (every wrapped callable's proof asks this).
2. Everyone else gets "Calculator technique trainings are off."

The callable isolation table records it as refused to all. `touchedBeforeRefusing.expected.json` records 0 reads and 0 writes before it refuses.

**While on**:

- It checks that the caller teaches the class (`requireClassTeacher`).
- It asks `functions/shared/rosterMembership.mjs` how to find the class's students (`studentsOfClassFilter`: `classId ==` today, `classIds array-contains` once a student's classes are a list). That is what `singleClassGuard.test.mjs` asks new code to do. **The audit should look hardest at this.**
- It counts per stage across the class's **server-graded** attempts: how many passed and how many did not, with teacher overrides counted beside the verdicts. An attempt graded in the browser is not counted, and a forged record passes no stage.
- It writes nothing, and returns counts only: no student's id, name or answer.
- It runs under `withCallerDistrict` like every callable in the module, and reads at most 200 students (it says when it stops there).

The function inventories were updated only because a function was added, not to loosen anything:

- `districtRequestCoverage.test.mjs`: callables 243 → 244 on the new `main`, all of them wrapped; the name was added to WRAPPED, as that test asks.
- `tenancy/tenancyInventory.mjs`: listed as a district function.
- `districtWrappedGrading.test.mjs`: 42 callables. The new one is proved wrapped against unwrapped with its switch on, around its own calls only (`U P P A A A P A A P P`, the same as `getStudentPersistenceRecoveryReport`), and again as shipped, where it answers no caller (`U F F F F F F F F F F`).
- The callable isolation case is driven, not "not yet driven". Its tables (`callableIsolation.expected.json`, `touchedBeforeRefusing.expected.json`, `docs/plans/2026-12-11-touched-before-refusing.md`) were regenerated on the emulators with the repository's generator.

## G9's evidence: what is stored, where, and for how long (T3)

**What.** One small field beside `calculatorUsed` in the attempt's support usage:

```
calculatorTechniqueEvidence: { techniqueId: 'testTheAnswerChoices', choicesChecked: <whole number 1 to 6> }
```

It is a count of how many of a multiple-choice item's numeric choices the question's own graphing calculator shows were tried:

- a table that holds the choice;
- a line `x = choice`;
- a substitution with the choice in brackets, such as `3(4) + 2`.

The bound is enforced in both places, the browser and the attempt policy, and any other field is dropped. No keystroke, no line's text and no answer is stored. If no choice was tried, nothing is stored.

**Where.** Inside the attempt record: `grades/{student}` → `gradesByAssignment[assignment][question].supportUsage`. When the attempt's detail is split out, it is in that record's `responseDetail`, joined back by `hydrateGradeData`. It is **not** copied into:

- the assignment's support summary (`mergeSupportUsage` keeps only modified, accommodations and modifications);
- the attempt evidence event.

**How long.** As long as the attempt itself. **Deletion and export already cover it**, because it lives inside the attempt: no new place holds it.

**Never graded.** The grade is the same with or without it (test). **Never on a secure test:**

- the graphing calculator is not offered under an assessment context;
- secure tests keep only the support fields they name (`secureExamItems.js`, `safeSupportUsage`).

Both are tested.

**While off.** The attempt policy drops the field like any field it does not name. The browser's expression folds to `supportUsage` alone. `calculatorTechniqueAnswerChoicesOff.test.mjs` proves that the submitted envelope and the stored attempt are byte for byte what they are today, through the attempt policy and through the server's ingestion.

## Decisions as built

- **D2, crossings shown on STAAR review practice, not on secure tests: the design's item 2a was found unnecessary.** `calculatorPolicy.js` already shows crossings on practice and classwork and hides them under an assessment or secure context. It already takes the calculator away from grades 6 and 7 unless a student has a calculator accommodation. So `calculatorPolicy.js` is unchanged, and technique items follow the existing rule and never override it. `calculatorTechniquePreflight.test.mjs` proves both rules, and the browser journey shows that a grade 7 class gets no calculator.
- **Never keystrokes.** The record holds only the calculator's state and the named actions of section 2.1, and it is bounded to 12,000 characters of JSON (`techniqueRecord.mjs`).
  - The graphing calculator panel takes one optional input. It is not a literal prop: it is a module-level bus (`techniqueObserverBus.js`) that the panel calls only inside `if (globalThis.__CALCULATOR_TECHNIQUES__)`.
  - It sends a named action, or its state when a line is finished, never while a line is being typed. The browser journey types an equation key by key and asserts that only named actions arrive.
  - The panel's unmount cleanup is exactly `main`'s. The item reads the calculator's state only once it has heard from its own question's calculator, so a calculator left open from another question is never read as this item's.
- **Equal stages; the author may change the weights.** G1 has five equal stages: left side graphed, right side graphed, the window shows the crossing, the crossing read, the answer from the point. **Coached stages earn full credit in Learn mode.** **Show mode is on Practice only**, never on a DOL or a quiz. Pre-Flight blocks:
  - a technique item outside Algebra I;
  - a Learn item outside Warm-Up, Classwork or Practice;
  - a Show item outside Practice;
  - anything on a Test Cycle or with an assessment context;
  - any item whose students would not get the graphing calculator.
- **Alternative valid routes** are accepted and listed per technique in the catalog (`calculatorTechniques/catalog.mjs`).
- **Every record carries its district** from its first write. Technique attempts are written by the existing submission path and the existing district writer, and no new writer was added.
- **Off-state ingestion.** While off, a technique item has no grading declaration, so the server would treat it like an ungraded browser claim. It is held for the teacher (`calculator-techniques-off`) instead. This acts only on an item that names the technique, and none exists on `main`.
- **The tool's loader** sits in its own module (`techniqueToolLoader.js`). The tests that read `toolRegistry.js` as text therefore see exactly what is mounted while off. With the switch on, `calculatorTechniqueRegistration.test.mjs` holds the loader to what every loader is held to.
- **Recovery never deals a technique item.** The set is ten separately written items, not a generated Question Family, and Recovery deals only family versions.
- **Drafts.** A technique item is **not recovered from a saved draft**. That is slice 2 of the design, which is **not built**. The teacher's class view says so: "A technique question is not recovered from a saved draft, so work that never reached the server is not counted."

## The G1 teacher-import set (T4): where it lives and how a teacher imports it

It is at `docs/plans/calculator-techniques/teacher-import/G1_Solve_by_Graphing_Each_Side.json`, with a README beside it. That folder is outside every folder the content gates run Pre-Flight over (`teacher-import-jsons/` and `docs/assignments/`). While off, the file cannot be imported, because the compiler has no tool for its items. No existing test was changed. `calculatorTechniqueImportSet.test.mjs` shows that with the switch on it compiles, passes Pre-Flight with no error and no warning, and every item is graded by the server.

Once the owner turns the switch on, which is their decision:

1. Build and deploy from that commit.
2. Optionally, move the file into `teacher-import-jsons/` so the content gates check it from then on.
3. The teacher opens **Assignments → Create and Assign**, pastes or uploads the file, and reviews it in Pre-Flight like any lesson file.

## Pictures of every new screen (laptop and phone)

The pictures are in `docs/design/calculator-techniques/`:

- **G1 item:** `calculator-technique-learn-{start,calculator,ready,result}-{laptop,phone}.png`, and `calculator-technique-show-{laptop,phone}.png`.
- **The teacher's class view:** `class-stages-{start,counts}-{laptop,phone}.png`.

G9 adds no screen: it is a count kept beside `calculatorUsed`.

## Gates

Each final tree was checked in its own worktree, detached at that patch's commit. Each step was run once, one whole suite at a time, and `tests/rules/*.test.mjs` only through `npm run test:rules`. The steps:

- `lint`
- `ledger:switches`
- `node --test tests/tools/*.test.mjs`
- `build-fixed`: the byte proof above
- `check:first-load`
- `build`
- `build:firebase`
- `functions-manifest --compare origin/main`
- `audit:theme-colors`
- `audit:answer-acceptance`
- every other step of the CI job "Tool tests, audits, builds and lint": release path, the algebra seeds and authority, the DOK and challenge audits, SAT, ACT, TSIA2, CCMR, the TSIA2 seed, the V5 validator, the authoring boundary, the legacy source
- `test:rules`
- `test:platform`

Results on the final heads (`main` `f3156b0b3`), one full gate each:

| Head | Steps | test:platform |
| --- | --- | --- |
| T1 `306ffc00b` | all green | 21,683 pass, 0 fail, 2 skipped (on `main` too: they need the emulator) |
| T2 `60d7bb67d` | all green | 21,725 pass, 0 fail, 2 skipped |
| T4 `4ce1c2e87` | all green | 21,730 pass, 0 fail, 2 skipped |
| T5 `df141918f` | all green; the manifest step exits 1 by design: its one difference is `listClassTechniqueStages` added (272 functions on `main`, 273 here) | 21,752 pass, 0 fail, 2 skipped |
| T3 `69e1c3d84` | all green; the manifest step as T5 | 21,762 pass, 0 fail, 2 skipped |

`build-fixed`: all five builds are 781 files, identical to `main`'s list. `test:rules`: 414 pass, 0 fail on each head. The ledger on T3: 55 hunks, none unexplained, exit 0. The callable isolation emulator suite passed (5 of 5) on the earlier cut's T3 (`51c80e807`) and was not run again on this cut.

### The index test (T5), on the integrator's ruling (a), as amended after the third audit

`gradesIndexExemptions.test.mjs` keeps "every grades query must name its field". The one exception is an exact list, not a rule:

- **`SHARED_FILTER_CALL_SITES`**: each entry is a file and the exact text of its clause. Today it has one entry: `functions/gradingFunctions.js`, `where(...studentsOfClassFilter(classId))`.
- **Each listed site must be found exactly once.** A second copy of it in the same file fails, and so does a list entry that no longer matches anything.
- **For a listed site**, the test calls the real `studentsOfClassFilter` and checks the field it answers against `QUERIED_FIELDS` and the exemptions, as for a literal.
- **Anything else fails "must name its field"**: any other spread, computed field or helper, and the same clause in a file not listed. A new call site is a reviewed edit to the list.

No assertion was removed, and no count was raised. `singleClassGuard.test.mjs` is not touched: its count stays 4.

**Why it changed.** The first version looked for an import line in the file's text, and audit four broke it. Three of its probes passed that version and failed the old test:
- P1: a commented-out import, plus a parameter of that name.
- P2: a real import, shadowed by an inner parameter.
- P3: a commented-out import, plus a destructure from another object.

**Permanent tests that must fail.** P1, P2 and P3 are now tests in the file, with three more cases beside them:
- the control: the listed clause word for word, with a real import, in a file not listed;
- a differently named helper;
- the filter spread into `orderBy`.

There are also tests that the listed clause found a second time fails, and that the listed site passes only because it is listed. The file has 13 tests; all pass.

**Mutations.** Each was put into the tree as a real file or edit, run, and undone, on T5 `fb7fd17bc` (the same test is in T5 `a2917eff9`; only the new callable test was added after it). With nothing changed, both tests pass. "Index" is `gradesIndexExemptions.test.mjs`; "class stages" is `calculatorTechniqueClassStages.test.mjs`, which pins the listed file's import line exactly.

| Mutation | Index | Class stages |
| --- | --- | --- |
| (i) the filter answers an exempted field | red | red |
| (ii) the filter answers a field not in `QUERIED_FIELDS` | red | red |
| (iii) a second, differently named helper | red | pass |
| (iv-a) a literal exempted field, as the old test | red | pass |
| (iv-b) a literal unknown field, as the old test | red | pass |
| (iv-c) a computed field in `where()`, as the old test | red | pass |
| (iv-d) a computed field in `orderBy()`, as the old test | red | pass |
| P1, as a file in `functions/lib` | red | pass |
| P2, as a file in `functions/lib` | red | pass |
| P3, as a file in `functions/lib` | red | pass |
| the control, as a file in `functions/lib` | red | pass |
| a local function of that name | red | pass |
| imported, and also defined locally | red | pass |
| the filter spread into `orderBy()` | red | pass |
| (v) in the listed file, the filter imported from another file | **pass** | red |
| (vi) in the listed file, the filter imported under another name | **pass** | red |

Two things to know about the table:
- **(v) and (vi):** the index test checks the listed site's clause text, not its import. These two are caught by the class-stages test, which asserts the exact import line.
- **The four old cases** fail with the same message the old test gives on `main`.

### `listClassTechniqueStages`, run (T5; audit four's K6, K7 and K8)

`calculatorTechniqueClassStagesCallable.test.mjs` runs the callable as the class's teacher, with the switch on around those calls only, in district A's world from the callable-isolation suite:

| Test | What it checks | Its control |
| --- | --- | --- |
| control | the teacher is answered for the class's own assignment; nothing is written | |
| K6 | an assignment not given to the class is refused (`failed-precondition`), and its title is not in the answer | |
| K7 | a disabled student is not counted | the same student, enabled, is counted |
| K8 | `truncated` is true at 201 students, which count as 200 | at exactly 200, `truncated` is false |

Mutations of the callable, each turning the test red:
- the audience check removed (K6);
- the disabled filter removed (K7);
- `truncated` always false (K8);
- `truncated` set at 200, with `>=` (K8);
- counting 201 students (K8).

### Browser journeys

Run against the stack on an earlier base (`0e2ed7cd5`), and not repeated on `51c80e807`, `e281c2f33` or `f3156b0b3`. With the switch off: `everyQuestionRenders`, `closedQuestionEnter`, `afterLastMiss`, `calculatorKeyboard`, `assignmentMobile`, `hintsThatFit`, `closedVerdictChip`, `phoneToolPanelReach`, `gradeCenterMobile`, `assignmentGraphingCalculator`, `graphingCalculatorDesmos`: all pass. With the switch on: `calculatorTechnique`, `classTechniqueStages`, `calculatorTechniqueAnswerChoices`: all pass. A switch-on build was checked too: the gradebook's chunk loads the class panel's chunk.

### Mutations: each change below turns at least one test red

Each was put into the final tree and then undone:

- The attempt policy keeps G9's evidence while off (either line).
- The evidence is unbounded, or keeps extra fields.
- G9 counts a bare number, or counts a line that contains x.
- The browser's G9 line is not behind the switch.
- The class counts take an attempt graded in the browser, or return a student's id.
- `listClassTechniqueStages` reads before its switch check, or skips the teacher check.
- The item reads a calculator snapshot it has not heard from.
- **A forged record:** the check that the crossing was tapped on the calculator is replaced with `true`. The grader test and the class-stages test go red.

## Work for whoever turns it on (not verified here)

With the switch on, some gates that count registrations may need the tool listed:

- the Math Tools Lab count;
- the mobile profiles;
- server grading coverage and parity.

Turning it on is one line in `learningDesignSwitches.mjs`, then a build and deploy from that commit. That is the owner's decision. Slice 2 (draft recovery) comes after.
