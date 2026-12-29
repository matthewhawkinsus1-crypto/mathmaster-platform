# Track 1, the demo: the line

Switch: `DEMO_FRONT` (`src/platform/demo/demoFrontSwitch.js`), off as shipped. The build makes it `globalThis.__DEMO_FRONT__`.

**Order.** On `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`), first track 2's end with piece 3, tree `52129c8e3dc37d334884b4c4ea6ecda3482ee113`. Then:

| # | Patch | Needs | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| 1 | `01-DEMO-TEACHER-FIVE-MINUTES.patch` | the base alone is enough | `12aba4e36cc9a1e850797b195b206a735113eac514c9fe0fa218dc5c5fdacc1f` | `c09fb081e811d80ff46295789df2198ce039b72d` (alone on the base: `261eee55f918e9f07c36e92b47a4485e05fa4d02`) |
| 2 | `02-VITE-SWITCH-LINE.patch`, for the integrator to place | track 2's end | `4263c75fc79cb765d7235be0b52ae7cc3fb26ed1f6c47d26d0bf78fb5aefdb28` | `382650e5732e33dc5a8ce989377186f61229c7c0` |
| 3 | `03-DEMO-IN-FRONT-MENUS.patch` | **track 2's end**: it changes a line piece 3 added | `39c1f30ce280784ea60c3a58855daa2430649aa117bc1519830f0e028d722db2` | `f27b2034fa4c9be566f6c438d6213ae37d67b3e4` |

**End tree: `f27b2034fa4c9be566f6c438d6213ae37d67b3e4`.** Patch 1 without patch 2 is safe: the constant is undefined, which is off.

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
| track 2's end | 138,273 / 663,040 / 789,258 (the 53 are track 2's) |
| this line's end | 138,273 / 663,040 / 789,258, so 0 added here |

Measured before one comment and one note were reworded; no code line differs.

## What ran

- `demoTeacherTour.test.mjs` and `demoInFrontMenus.test.mjs`: 9 of 9. Eighteen breaks were made by hand, one at a time, and each turned a test red. One of them was first made wrongly and passed; made again, it went red. Seventeen were made before the guide was put behind a lazy import and the tests were split into two files, and were not repeated on the last cut.
- Switch ledger from the base in one step: exit 0 for patch 1 alone and for the whole line.
- Lint, `validate:authoring-v5`, the two assignment-source audits, `audit:theme-colors`, `release:path:verify`: exit 0, on the first cut of these patches.
- `demoTeacherTourJourneys.mjs`, sealed rig ("proved"), CI's fonts: all green in the classic view, the new view at 1366x768 and a phone, on the base with this work's earlier cut, not yet on the end tree.
- No existing check was edited.

## Owed

- The whole platform suite and `tests/tools` on the end tree: running.
- The browser walk on the end tree, and CI's browser jobs that open a changed screen.
- `audit:answer-acceptance` and the seeds' `--check` scripts on the end tree.
- The new browser check in a CI job (a WORKFLOW patch).
- The audit's word.
- The class's names, to be the made-up school's own (lane 1b).

**A check that will need a change when the switch is turned on, not now:** `newTeacherViewParityJourneys.mjs:242` looks for a tab named "Demo" under Setup.
