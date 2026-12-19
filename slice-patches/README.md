# Calculator technique trainings: slice 1 (design section 10, items 1 to 6)

Design: `docs/plans/2026-12-17-staar-calculator-technique-trainings.md`, approved by the owner on 2026-12-19, with the design's own recommendations on decisions D1 to D9. These are five patches on `main` at `0e2ed7cd5`, to apply in this order: **T1, T2, T4, T5, T3**. Each one is a single commit made with `git format-patch`. Apply them with `git am`. Applied in order on `0e2ed7cd5`, each gives exactly the tree listed below; this was checked by applying them in a clean worktree.

Everything sits behind one switch, `CALCULATOR_TECHNIQUES` in `functions/shared/learningDesignSwitches.mjs`, and the switch is **off as shipped**. While it is off:

- no technique item can be assigned or graded;
- nothing changes for anyone;
- the browser build is byte for byte `main`'s;
- the server refuses the one new function before it reads anything.

TEKS codes in this work (A.5A for G1) are named from memory. They are **to be checked against TEA's text**.

## The patches

| Patch | What it does | sha256 of the patch | Commit (head) | Tree |
| --- | --- | --- | --- | --- |
| `T1.patch` | The switch, the technique record (the calculator's state and the named actions of section 2.1, never keystrokes), the calculator's side (the observer bus), the server's refusal while off | `af582ff875a86cea80ea890fb3afd27c7c834f81ecda3c58b342a1493153c693` | `f5c143f1a130052bf6c8d1aac8149e7627ab3cee` | `9be37438ddea0e0bdaa5225589661a31cf59f635` |
| `T2.patch` | G1, solve by graphing each side: its stages, its server grader, the registrations, the item's screen (Learn and Show), its Pre-Flight check, pictures | `919e550c89593d2b0c9b1271895c827d03966ca0816411ef544b7d5c81e52647` | `5c7b0659a45303a4d0e55bbcb3e47a1d6eecaec7` | `f9d125a0c7c3063757fcf2997d9826459d65a999` |
| `T4.patch` | The G1 teacher-import set (ten items) and the compiler's route for it | `42b0bef14aaa12490534a63a738338f888a6f82a35aef54203fafb92b197dd80` | `bf650c3dee3adf3d8f0aaf8430b6ae73af1ccdf4` | `9923a4c270f12678542bb88e8d9e6bad82411b30` |
| `T5.patch` | `listClassTechniqueStages` and the teacher's class view, pictures | `30e7667106ff0dc01d370c37de9a3bf10fdfb93d71a934dfdcc4ea8aae0a8072` | `f01ac930092148029cd10400164e8033c5cd6121` | `e987882a5f662aae29381190b21a399014b8046a` |
| `T3.patch` | G9, test the answer choices, kept as evidence only (never graded) | `8e9de8f372ef217474f627a3a8c455e30b9499fffb8c2634d2d0fed51ae9c07c` | `e3646e792f38959f2073ad2e782c4113dc82dc72` | `b28400f15d391ac46f70991b7879a5c369af7e82` |

Each commit names no model and carries no co-author line and no session link.

The switch ledger has a record for every hunk, at `docs/plans/switch-ledger/`, with notes in `docs/plans/switch-ledger/notes/calculator-techniques.md`:

- T1 has 14 hunks; with T2 the total is 38, with T4 41, with T5 47, and with T3 54.
- Every hunk is box b except one, which is box c. That hunk is in T3, in `attemptPolicy.mjs`: `return {` became `const normalized = {`. It returns the same object, and the build's bytes are unchanged.

## Proof that "off" adds nothing to the browser

Each tree was built with a fixed build identity:

```
VITE_MATHMASTER_GIT_SHA=fixed VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z npx vite build
```

Then every file of `dist/` was hashed. That is 778 files: all of them except `.vite/manifest.json`, which records the local `node_modules` path.

- **For each of the five trees, every file has the same name and the same sha256 as in `main`'s build.** The list compared against is `main-build.sha256`, in this folder (778 lines; sha256 of the list `8b70c09bd8d014859c00beae7665ac000085b6d845ad7554c29c8ef9378d9341`). The gate step `build-fixed` below runs `diff` against it.
- That includes the graphing calculator panel's chunk. While off, the observer calls and their import are folded away.

**First load.** The exact bytes, measured with `scripts/lib/firstLoadBudget.mjs`, are the same on `main` and on the final tree (T3):

| Entry | Bytes, gzip | Files |
| --- | --- | --- |
| signIn | 136,891 | 19 |
| studentHome | 707,089 | 193 |
| teacherHome | 821,921 | 233 |

`check:first-load` reports these as 133.7 KB, 690.5 KB and 802.7 KB, "within baseline".

**How the switch reaches the build.** `vite.config.js` defines `globalThis.__CALCULATOR_TECHNIQUES__` from the constant itself, and `calculatorTechniqueSwitch.test.mjs` holds the two equal. Every browser-side line asks `globalThis.__CALCULATOR_TECHNIQUES__` (the both-sides pattern, accepted in the GO), so the build folds it away. The server and node read the constant.

## The one new server function: `listClassTechniqueStages`

It is the one function the owner approved for this design, and no other function was added. `node scripts/functions-manifest.mjs --compare origin/main` reports "268 at origin/main, 269 here; added listClassTechniqueStages", and nothing else differs.

**While off** it is deployed but refuses everyone, in this order, before it reads anything:

1. A signed-out caller is told to sign in.
2. Everyone else gets "Calculator technique trainings are off."

The callable isolation table records it as refused to all. `touchedBeforeRefusing.expected.json` records 0 reads and 0 writes before it refuses.

**While on**:

- It checks that the caller teaches the class (`requireClassTeacher`).
- It counts per stage across the class's **server-graded** attempts: how many passed and how many did not, with teacher overrides counted beside the verdicts. An attempt graded in the browser is not counted, and a forged record passes no stage.
- It writes nothing, and returns counts only: no student's id, name or answer.
- It runs under `withCallerDistrict` like every callable in the module, and reads at most 200 students (it says when it stops there).

The function inventories were updated only because a function was added, not to loosen anything:

- `districtRequestCoverage.test.mjs`: callables 242 → 243, all of them wrapped; the name was added to WRAPPED, as that test asks.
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

GATE_RESULTS

### Browser journeys

GATE_JOURNEYS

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
