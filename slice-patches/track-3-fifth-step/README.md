# Track 3, a sleek, consistent look: the launch list's fifth step

**PROVISIONAL, by the integrator's word of 30 December, 17:00 UTC: this will be cut ONCE more.** The end under it moves tonight (Plane Space 12 to 14, four simpler lines, the calculator mend, and the new teacher view as the standard as a step of its own before this one). Do not build on these trees. The joins, the audits' words and the runs below are the evidence for that cut.

**Use this folder. It takes the place of `../track-sleek-look-on-launch-line/`.** Cut 30 December 2026 by the integrator's ruling of 15:40 UTC: its own step, after the fourth, without contacts and without rows 34 to 36, with row 76 in it. The owner's yes to landing it in the launch releases: Q706; to X6, the Move to Folder sentence, the bytes and row 76: Q710. Each merge, release and switch is its own yes. Applied nowhere by this lane.

## How to build it

| Step | What | Tree after |
| --- | --- | --- |
| 1 | the launch line at `3c48a26ae7e4`, then its `slice-patches/launch-trial-other-side/` 02 to 61, `git apply --index` in file-name order: **the fourth step's end.** Its README's own tree is `20f132861af7`, on `6d31bab28`; built that way here too, and the two differ only under `docs/handoffs/` and `slice-patches/` | **base** `c6e8e9b791d18888f6b1752fc6754a69767899de` |
| 2 | `0001` to `0103`, `git am` in file-name order | website end `856c258a5353db393b539eaaa296b4975b92b752` |
| 3 | `step-2/01` to `04` | `d9adaaf38a7c`, `5e3b71b66fed`, `89d8d245eca0`, **step 2's end** `0d255d0ea0c8244852c2b75f37b4e3c64aa14203` |
| 4 | `SERVER-01` to `23` (no 22) | `69a725c721c20d10d7100a39c9a56d540ba45b65` |
| 5 | `T-ROW-76-20c` | **THE END** `af1c704c6df746f5496f27676e91878c7a77e91c` |

Built again from these files in a fresh checkout: these trees. Hashes: `SHA256SUMS`. Ledger from `9c9f13f819e7`: 0 on the base, step 2's end, after SERVER and at the end.

**`workflow-OWNER-GATED/` is NOT in the end.** The four change CI, and each is the owner's yes by number. They apply on the end in order: `161905a44b6f`, `7c44fe375dc5`, `9e8be5235aef`, `eae15c3cb90a`. The end is green without them. 03 and 04 go together.

| File | What it does | Minutes it adds |
| --- | --- | --- |
| WORKFLOW-01 | the check that a student's Learning Profile fits a phone runs in job `teacher-new-view` | under 2 (93 to 105 seconds here) |
| WORKFLOW-02 | Gate Rider by mouse and by keyboard runs in job `pass3-student-screens-2`, the switch forced on for the test only | about 9 (552 seconds here) |
| WORKFLOW-03 | that job becomes two, side by side: `pass3-student-screens-2` and the new `pass3-student-screens-3`. Every check runs once, as before. The new name is for the list of required checks | none waited for; one more machine, a few minutes of setting up |
| WORKFLOW-04 | the tests that hold which job runs what, for 03 | none |

## What an audit must read: every line outside the ledger that is not the audited cut's

By program, file by file, against `../track-sleek-look-on-launch-line/`: 130 of 133 are the same.

| File | What is different | Kind |
| --- | --- | --- |
| `0052` | one line of `ParentContactCenter.jsx`: the visitor set's title, `centerTitle()`, and our sentence below it, "All classes. Contacts follow a student who changes class." | a real join |
| `SERVER-01` | the exports line of `assignmentContentVersion.js` holds the blank-submit lane's name and ours. In `authoringFunctions.js` its check on who marks a question stands before our line on the exit ticket's timing | lines side by side |
| `SERVER-08` | **two tests, no product line.** An author is now told of any field nothing reads (trial 57k). Off, a `gateRider` block brings exactly that one true sentence, and the test expects exactly it; a new case holds that with the switch on nobody is told so. Two breaks, both red | a real change |

`0029`, `SERVER-07` and `SERVER-08`'s imports stopped on neighboring lines; joined, their own lines are the audited ones. `WORKFLOW-04` the same. **Records only:** 0028, 0057, 0079, 0084, 0085, 0094, 0096, 0097, SERVER-02. The missing-numbers rule of 57k needs nothing from Gate Rider: its grader already refuses to mark a question whose gates are missing. `LiveChallengeArenaProjector.jsx` is not touched by this line.

**The numbers are the old ones.** Not here: `0092` and `SERVER-22` (the "Practice" spelling on the launch line and row 76 replace them), `0082` (nothing left in it). **No switch but Gate Rider's (`SERVER-06` to `21`), off.**

**Audit one, 30 December, 17:41 UTC: 0052, SERVER-01 and SERVER-08, TAKE.** The end and every tree before it rebuilt; only those three differ outside the ledger; the contacts sentence is true without the contacts patch; the order in `authoringFunctions.js` does not matter; the test is stricter than before. Row 76's file it has not read: that is the student-screen polish audit's, TAKE on `f799722c7a25`, and its lines are the same here. The other files hold the lines audits one, two and three and the student-screen polish audit took.

## Ran, on `af1c704c6df7` itself unless a row says otherwise

| What | Result |
| --- | --- |
| own test files and every one near the joins, with the workflow tests | 1,851 of 1,851 |
| first load, sign-in / student Home / teacher Home, gzip bytes | base 133,820 / 629,041 / 758,579; end **0 / -120 / -2,026** |
| Gate Rider off: the site built without and with `SERVER-06` to `21` | all 748 files byte for byte the same |
| **the whole suite**, ended by 17:31 UTC | 26,407 tests, 26,405 pass, **0 fail**, 2 skipped; `tests/tools` 2,210 of 2,210; lint 0 |
| `npm run build` and `check-first-load-budget.mjs` | exit 0; under the baseline on all three pages |
| browser jobs, teacher side | `browser-accessibility-keyboard-and-names` and `teacher` PASS; the other five and CI's 48 emulator suites not run: they wait for the last cut |
| browser jobs, student side, by row 39's lane | `pass3-student-journeys` 8 of 8, `question-editor`, `step-algebra-operand` PASS; `pass3-student-screens-2` 21 of 22, RED on `blankSubmit.mjs`; `pass3-student-journeys-2` not started |
| **`blankSubmit.mjs` on the base `c6e8e9b791d1`, WITHOUT this line,** three rounds, 18:15 to 18:27 UTC | **RED 3 of 3, the same way:** the inverse tool, in all three views; it waits for a number box, and trial 57h made it a text box. **The base's own red** |
| `grabTheGraph.mjs` alone, three rounds on each | base 3 of 3 PASS (61 to 71 seconds); this end 3 of 3 PASS (68 to 70). Row 39's lane has seen it red now and then on its machine; not seen here |

**What goes after it** (rows 30 and 39's lanes, and the review page, PF1): tried on this end; every stop is a ledger record, no code. Each needs its records cut again here.
