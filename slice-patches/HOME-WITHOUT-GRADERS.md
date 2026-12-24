# HOME-WITHOUT-GRADERS: delivery note

A student's Home no longer downloads the marking code. It comes with the first question instead, as the rest of the question screen does. No switch. Nothing a student or teacher sees changes, and no mark changes.

**It needs the owner's word before it merges.** On 4 November 2026 the owner decided: "The response checkpoint's grading imports stay." (`docs/handoffs/NOVEMBER_BUILD_2026-11.md`, line 19; the reason is in `REMAINING_WORK_2026-10.md`: "the code that saves a student's answer would load later, which changes what happens on a Chromebook that goes offline first".) This patch keeps that reason: every line that saves an answer is still on Home and waits for nothing. It does change the decision.

- **Asked for by:** the integrator, 24 December 2026, to land before rows 40 and 573, the bracket fix and BLANK-SUBMIT.
- **Base:** `df50a21a8c9c63e1d60e53d56339f216e6e459f3`, tree `1219022437d207805610eaa78e33c4acf79bf1bd`: main.
- **Patch:** `slice-patches/HOME-WITHOUT-GRADERS.patch` (3 commits).
- **Head commit:** `23ff6fc2ac507030935bcc8656a34537f5335a9f`; **tree:** `c50b7f30ab4f00be4e87e86ce3a0555dd25f5462`.
- **sha256:** `1048ef8f899bf7d0577284f8ae1c1149da30be6ccf3a6d25c51d92d1011094e0`.

## Sizes, on main df50a21a8

| | Downloaded, before | after | As written, before | after |
|---|---|---|---|---|
| Sign-in | 137,042 bytes (133.8 KB) | 136,990 (133.8) | 431,876 | 431,747 |
| Student Home | 707,041 (690.5) | 672,394 (656.6) | 2,170,790 | 2,073,942 |
| Teacher Home | 821,754 (802.5) | 787,439 (769.0) | 2,519,860 | 2,423,755 |

The baseline file is not touched.

## What moved

`responseCheckpoint.js` uses three helpers that shared a file with the graders. They are now in `functions/shared/ordinaryResponse.mjs`, which imports no grader; `ordinaryResponseGrading.mjs` gives out the same names. Four files import the new one: `responseCheckpoint.js`, `gradingSupport.mjs`, `literalWorkspace.mjs` and `workflowStageWork.mjs`.

**Not a plain move: a pair's key.** To know whether a `system` or `orderedPair` question can be marked, the helper asks whether its key can be read, and only the graders' reader knows for a key like `(1/2, 3)`. Two plain numbers are now judged on the spot. Any other key goes to the same reader, which `answerUtils.mjs` puts in `pairKeyReader.mjs` as it loads.

**The one difference.** Before any question has loaded the graders, a key nobody can read, such as `(1, x)`, is not refused yet. The browser asks only with a question open, when they have loaded; and the server asks again before it marks. `questionFamilyGrading.mjs` and `serverMarkedSections.mjs` (Pre-Flight) now import the reader themselves, so they answer as before.

## Proof that nothing else changed (old code against new)

| Asked | Comparisons | Different |
|---|---|---|
| Can it be marked? 54,606 committed questions, graders not loaded | 109,212 | 0 |
| The same, with 11,760 made-up questions, graders loaded | 132,732 | 0 |
| What is saved, and is it blank | 530,928 | 0 |
| System, pair and table marks | 929,124 | 0 |
| Is a workflow's table finished | 36 | 0 |

With the graders not loaded, 9,090 of the made-up comparisons differ. In all 9,090 no reader can read the key: the difference above.

| Check | Result |
|---|---|
| `homeWithoutGraders.test.mjs`: Home reaches none of nine grading files, and still holds the four that save | pass |
| Planted faults | 13 of 13 red |
| Browser: the save line, 1366 and phone widths | 93 pass |
| Browser: a Warm-Up closes on unfinished work and is reopened | 141 pass |
| Lint, switch ledger | 0, 0 |
| Four guards that read the grading files by name (`showTheStep`, `followThroughParts`, `attemptSignalsNeverGrade`, `answerFormRules`) | they read the two new files too. The first full run failed on `showTheStep`, which looked for the response builder in its old file; the other three had passed over the moved code in silence. A fault in the new files turns each red |
| Full platform suite | 22,901 tests, 22,899 pass, 0 fail, 2 skipped |

**Cannot leave Home by this road:** the tools' declarations (`gradingManifest.mjs`), which say whether the server can mark a tool's work before it is saved.
