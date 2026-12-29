# Track 1, the demo: the line

Switch: `DEMO_FRONT` (`src/platform/demo/demoFrontSwitch.js`), off as shipped. The build makes it `globalThis.__DEMO_FRONT__`.

**The owner's yes, 29 December 2026 (lanes lead's board):** DM1, Demo Experience right after Home for every teacher, under that one name; DM2, the five-minute guide in place of the "Guided Presentation", in the words of `docs/handoffs/lanes/track-demo/TEACHER-FIVE-MINUTES.md`. It is a yes to the words and to building, switched off. It is not a yes to a merge, a release or turning it on. A changed sentence, other than the made-up names, is a new question.

**Order.** On `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`), first track 2's nine patches, tree `e5b67bb346d00a47420ae89b5a1e5b8194704459` (`slice-patches/track-first-day/` on `claude/lane-new-teacher-first-day` at `bb1058190d8f`). Then:

| # | Patch | Needs | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| 1 | `01-DEMO-TEACHER-FIVE-MINUTES.patch` | the base alone is enough | `12aba4e36cc9a1e850797b195b206a735113eac514c9fe0fa218dc5c5fdacc1f` | `c945f31a97322fe17940123a362b6cfd79d16067` (alone on the base: `261eee55f918e9f07c36e92b47a4485e05fa4d02`) |
| 2 | `02-VITE-SWITCH-LINE.patch`, for the integrator to place | track 2's end | `4263c75fc79cb765d7235be0b52ae7cc3fb26ed1f6c47d26d0bf78fb5aefdb28` | `d4c759ac3f151b78ba70dd7b2f2b118f9df0f6f9` |
| 3 | `03-DEMO-IN-FRONT-MENUS.patch` | **track 2's end**: it changes a line piece 3 added | `39c1f30ce280784ea60c3a58855daa2430649aa117bc1519830f0e028d722db2` | `99e7899b89f00514a5ab2b97776c4c712380e43f` |

**End tree: `99e7899b89f00514a5ab2b97776c4c712380e43f`.** The same three files give `f27b2034fa4c` on track 2's earlier end `52129c8e3dc3`.

Patch 1 without patch 2 is safe: the constant is undefined, which is off.

## What changes with the switch on

- Demo Experience is right after Home in the classic menu and in the new view, under that one name.
- It opens on a guide of five steps, six presses from the menu to its end (seven on a phone, where More comes first).
- The guide takes the place of the four-step "Guided Presentation". "Look around on your own" opens today's demo.

Only what a teacher can do today is shown. The plan said "give practice to the students who missed it"; MathMaster has no way to assign a lesson to picked students, so the guide assigns it to the class.

## What changes with it off

Nothing a person sees. Two unused rules stay in the new view's own stylesheet, 57 bytes compressed, outside every first load.

## First load, gzip bytes (`measure.mjs`; sign-in / student Home / teacher Home)

| | |
| --- | --- |
| base | 138,273 / 663,040 / 789,205 |
| track 2's earlier end, `52129c8e3dc3` | 138,273 / 663,040 / 789,258 (the 53 are track 2's) |
| these three on it | 138,273 / 663,040 / 789,258, so 0 added here |

Measured before one comment and one note were reworded; no code line of these patches differs. Not yet measured on the new end.

## What ran

- `demoTeacherTour.test.mjs` and `demoInFrontMenus.test.mjs`: 9 of 9. Eighteen breaks were made by hand, one at a time, and each turned a test red. One of them was first made wrongly and passed; made again, it went red. Seventeen were made before the guide was put behind a lazy import and the tests were split into two files, and were not repeated on the last cut.
- Switch ledger from the base in one step: exit 0 for patch 1 alone and, on track 2's earlier end, for the whole line.
- Lint, `validate:authoring-v5`, the two assignment-source audits, `audit:theme-colors`, `release:path:verify`: exit 0, on the first cut of these patches.
- `demoTeacherTourJourneys.mjs`, sealed rig ("proved"), CI's fonts: all green in the classic view, the new view at 1366x768 and a phone, on the base with this work's earlier cut, not yet on the end tree.
- No existing check was edited.

## Owed

- The whole platform suite and `tests/tools` on the end tree: running.
- The browser walk on the end tree, and CI's browser jobs that open a changed screen.
- First load and the ledger on the new end tree.
- `audit:answer-acceptance` and the seeds' `--check` scripts on the end tree.
- The audit's word.
- A row for `DEMO_FRONT` in the table of switches (`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`): with the names, in one cut.
- The class's names, to be the made-up school's own (lane 1b).

**A check that will need a change when the switch is turned on, not now:** `newTeacherViewParityJourneys.mjs:242` looks for a tab named "Demo" under Setup.

## WORKFLOW, for the integrator to place, on any tree that holds patch 3

`WORKFLOW-03-DEMO-TEACHER-TOUR.patch`, sha256 `26f5367cade9ed38b102944d7b746043b77ed193a16d0304ea5da06d4f73a22f`. It adds the browser walk to the job `honors-ccmr` of `student-teacher-journeys.yml` (two steps today, a limit of 20 minutes, the same server) and its row to `pass3BrowserDriversInCi.test.mjs`. With it, that test, `ciWorkflow` and `ciPlan`: 168 of 168.
